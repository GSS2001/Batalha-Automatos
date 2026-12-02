'use strict';
let drag = null,
  pan = null,
  conn = null,
  rub = null;
ws.addEventListener('pointerdown', ev => {
  if (ev.button !== 0) return;
  const po = ev.target.closest('.port.out');
  if (po) {
    const id = po.closest('.node').dataset.id;
    conn = { from: id, port: po.dataset.port, mx: ev.clientX, my: ev.clientY };
    $('#tmp').style.display = 'block';
    connPan();
    ev.preventDefault();
    return;
  }
  if (ev.target.closest('input,select,label,.stops button')) return;
  const ei = ev.target.closest('.eins');
  if (ei) {
    const pl = $('#pal');
    pl.classList.remove('pick');
    void pl.offsetWidth;
    pl.classList.add('pick');
    if ($('#edBody')) $('#edBody').classList.add('pal-open');
    toast('Clique em um bloco da paleta para inseri-lo nesta conexão.');
    ev.preventDefault();
    return;
  } // botão ＋ da conexão selecionada: orienta a escolha na paleta
  const dl = ev.target.closest('.edel');
  if (dl) {
    ed.selEdge = dl.dataset.id;
    ed.sel.clear();
    delSel();
    ev.preventDefault();
    return;
  } // botão ✕ da conexão selecionada
  // Alternar item na seleção: Ctrl/Cmd (mouse) ou qualquer toque com a seleção múltipla ativa (modo ativado por toque longo)
  const touch = ev.pointerType !== 'mouse',
    mod = !touch && MultiSel.isMod(ev),
    tgl = mod || (touch && ed.multi);
  const ne = ev.target.closest('.node');
  if (ne) {
    const id = ne.dataset.id;
    if (mod) {
      ed.sel.has(id) ? ed.sel.delete(id) : ed.sel.add(id);
      refreshSel();
      ev.preventDefault();
      return;
    }
    let tap = null;
    if (touch && ed.multi)
      tap = id; // toque simples alterna ao soltar; arrastar move (o grupo, se o bloco já estiver marcado)
    else if (ev.shiftKey) {
      ed.sel.has(id) ? ed.sel.delete(id) : ed.sel.add(id);
      ed.selEdge = null;
      if (!ed.sel.has(id)) {
        refreshSel();
        ev.preventDefault();
        return;
      }
    } // Shift (comportamento anterior): alterna e, se o bloco continua marcado, arrasta o grupo
    else if (!ed.sel.has(id)) {
      ed.sel = new Set([id]);
      ed.selEdge = null;
    } // bloco já marcado mantém o grupo (blocos e conexões) para mover junto
    refreshSel();
    const p = curP(),
      mv = tap && !ed.sel.has(id) ? [id] : [...ed.sel];
    drag = {
      sx: ev.clientX,
      sy: ev.clientY,
      o: mv.map(i => {
        const n = p.nodes.find(x => x.id === i);
        return [n, n.x, n.y];
      }),
      moved: false,
      touch,
      tap
    };
    ev.preventDefault();
    return;
  }
  const hit = ev.target.closest('.hit');
  if (hit) {
    if (tgl) {
      ed.edgeSel.has(hit.dataset.id) ? ed.edgeSel.delete(hit.dataset.id) : ed.edgeSel.add(hit.dataset.id);
    } else {
      ed.selEdge = hit.dataset.id;
      ed.sel.clear();
    }
    refreshSel();
    return;
  }
  if (touch && ed.multi && ed.area) {
    rub = { x: ev.clientX, y: ev.clientY, add: true };
    ev.preventDefault();
    return;
  } // modo Área: o arrasto desenha o retângulo em vez de mover a tela
  if (mod) {
    rub = { x: ev.clientX, y: ev.clientY, add: true };
    return;
  } // Ctrl+arrastar em área vazia: retângulo que ACRESCENTA à seleção
  if (ev.shiftKey) {
    rub = { x: ev.clientX, y: ev.clientY };
    return;
  }
  if (!(touch && ed.multi)) {
    ed.sel.clear();
    ed.selEdge = null;
    refreshSel();
  } // seleção múltipla por toque: tocar no vazio não desmarca (Cancelar encerra)
  pan = { sx: ev.clientX, sy: ev.clientY, vx: ed.view.x, vy: ed.view.y };
});
/** Linha temporária da ligação em curso, do porto de saída até o ponteiro. */
function connDraw() {
  if (!conn) return;
  const a = portPos(conn.from, conn.port),
    m = toWorld(conn.mx, conn.my);
  if (a) $('#tmp').setAttribute('d', curve(a, m));
}
/** Ao arrastar uma ligação até a borda da área, a vista rola sozinha (enquanto o ponteiro permanecer na zona da borda), revelando blocos fora da tela. */
function connPan() {
  if (connPan.on) return;
  connPan.on = true;
  const tick = () => {
    if (!conn) {
      connPan.on = false;
      return;
    }
    const r = ws.getBoundingClientRect(),
      sx = MultiSel.edgeSpeed(conn.mx, r.left, r.right),
      sy = MultiSel.edgeSpeed(conn.my, r.top, r.bottom);
    if (sx || sy) {
      ed.view.x += sx;
      ed.view.y += sy;
      applyView();
      connDraw();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
/** Conexão sob o centro do bloco arrastado, se ele puder ser encaixada nela: bloco solto (sem nenhuma conexão), com entrada e saída. Distância medida na própria curva (amostragem), em unidades do mundo. */
function insertCandidate(n) {
  const p = curP(),
    el = els[n.id];
  if (!el || !spliceable(n.type) || lockedBlock(n.type) || p.edges.some(e => e.from === n.id || e.to === n.id)) return null;
  const cx = n.x + el.offsetWidth / 2,
    cy = n.y + el.offsetHeight / 2;
  let best = null,
    bd = 46;
  for (const e of p.edges) {
    const w = wg.querySelector(`.wire[data-e="${e.id}"]`);
    if (!w) continue;
    const L = w.getTotalLength();
    for (let t = 0; t <= L; t += 12) {
      const q = w.getPointAtLength(t),
        d = Math.hypot(q.x - cx, q.y - cy);
      if (d < bd) {
        bd = d;
        best = e.id;
      }
    }
  }
  return best;
}
/** Durante o arraste: blocos movidos ficam acima dos demais (classe temporária) e a mensagem da missão sai da frente; tudo volta ao soltar ou cancelar. */
function dragFxStart() {
  drag.fx = true;
  drag.o.forEach(([n]) => els[n.id] && els[n.id].classList.add('dragging'));
  UIMARKS.dragStart();
}
function dragFxEnd() {
  if (!drag || !drag.fx) return;
  drag.fx = false;
  drag.o.forEach(([n]) => els[n.id] && els[n.id].classList.remove('dragging'));
  UIMARKS.dragEnd();
}
window.addEventListener('pointermove', ev => {
  if (drag) {
    const dx = (ev.clientX - drag.sx) / ed.view.k,
      dy = (ev.clientY - drag.sy) / ed.view.k;
    if (drag.touch ? Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) > MultiSel.LP_MOVE : Math.abs(dx) + Math.abs(dy) > 2)
      drag.moved = true; // toque: limiar em px de tela (tremor do dedo não move o bloco nem impede o toque longo)
    if (drag.moved) {
      if (!drag.fx) dragFxStart();
      drag.o.forEach(([n, x, y]) => {
        n.x = Math.round(x + dx);
        n.y = Math.round(y + dy);
        els[n.id].style.left = n.x + 'px';
        els[n.id].style.top = n.y + 'px';
      });
      ed.insE = drag.o.length === 1 ? insertCandidate(drag.o[0][0]) : null;
      drawWires();
      placeActions();
    }
  } else if (pan) {
    ed.view.x = pan.vx + ev.clientX - pan.sx;
    ed.view.y = pan.vy + ev.clientY - pan.sy;
    applyView();
  } else if (conn) {
    conn.mx = ev.clientX;
    conn.my = ev.clientY;
    connDraw();
  } else if (rub) {
    const r = ws.getBoundingClientRect(),
      b = $('#rub');
    b.style.display = 'block';
    b.style.left = Math.min(rub.x, ev.clientX) - r.left + 'px';
    b.style.top = Math.min(rub.y, ev.clientY) - r.top + 'px';
    b.style.width = Math.abs(ev.clientX - rub.x) + 'px';
    b.style.height = Math.abs(ev.clientY - rub.y) + 'px';
  }
});
window.addEventListener('pointerup', ev => {
  if (drag) {
    dragFxEnd();
    const ins = drag.moved && drag.o.length === 1 ? ed.insE : null;
    ed.insE = null;
    if (drag.moved) {
      const p = curP();
      const before = JSON.stringify({
        nodes: p.nodes.map(n => {
          const o = drag.o.find(q => q[0] === n);
          return o ? Object.assign({}, n, { x: o[1], y: o[2] }) : n;
        }),
        edges: p.edges,
        nextId: p.nextId,
        nextE: p.nextE
      });
      ed.undo.push(before);
      ed.redo = [];
      if (ins && spliceEdge(p, ins, drag.o[0][0].id)) {
        changed();
        toast('Bloco inserido na conexão.');
      } else {
        drawWires();
        bump(p);
        autosave();
      }
    } else if (drag.tap) {
      const t = drag.tap;
      ed.sel.has(t) ? ed.sel.delete(t) : ed.sel.add(t);
      refreshSel();
    }
    drag = null;
  }
  if (pan) pan = null;
  if (conn) {
    const el = document.elementFromPoint(ev.clientX, ev.clientY),
      ne = el && el.closest('.node');
    $('#tmp').style.display = 'none';
    const c = conn;
    conn = null;
    if (ne && els[ne.dataset.id]) connect(c.from, c.port, ne.dataset.id);
  }
  if (rub) {
    const b = $('#rub'),
      r = b.getBoundingClientRect(),
      add = rub.add;
    b.style.display = 'none';
    rub = null;
    if (!add) {
      ed.sel = new Set();
      ed.selEdge = null;
    }
    for (const id in els) {
      const q = els[id].getBoundingClientRect();
      if (q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom) ed.sel.add(id);
    }
    if (add && r.width + r.height > 8) {
      const a = toWorld(r.left, r.top),
        z = toWorld(r.right, r.bottom),
        wr = { x0: a.x, y0: a.y, x1: z.x, y1: z.y };
      wg.querySelectorAll('.hit').forEach(h => {
        if (MultiSel.pathHits(h, wr)) ed.edgeSel.add(h.dataset.id);
      });
    } // conexões só entram na área acrescentada (Ctrl/toque); Shift mantém o comportamento anterior (só blocos)
    refreshSel();
  }
});
ws.addEventListener(
  'wheel',
  ev => {
    ev.preventDefault();
    const k0 = ed.view.k,
      k = clamp(k0 * (ev.deltaY < 0 ? 1.1 : 1 / 1.1), 0.3, 2),
      r = ws.getBoundingClientRect(),
      mx = ev.clientX - r.left,
      my = ev.clientY - r.top;
    ed.view.x = mx - ((mx - ed.view.x) * k) / k0;
    ed.view.y = my - ((my - ed.view.y) * k) / k0;
    ed.view.k = k;
    applyView();
  },
  { passive: false }
);
nodesBox.addEventListener('change', ev => {
  const inp = ev.target.closest('[data-k]');
  if (!inp) return;
  const id = inp.closest('.node').dataset.id;
  applyParam(id, inp.dataset.k, paramRaw(inp, id));
});
/** Valor bruto do campo: cada caixa de faixa alterna seu bit na máscara atual do bloco; os demais campos usam o próprio valor. */
function paramRaw(inp, id) {
  if (!inp.dataset.bit) return inp.value;
  const n = nodeById(id);
  return (n.p[inp.dataset.k] | 0) ^ +inp.dataset.bit;
}
/** Grava o parâmetro de um bloco (cartão ou painel de propriedades); valor numérico inválido volta ao padrão. Um passo de desfazer por edição. */
function applyParam(id, k, raw) {
  mutate(p => {
    const n = p.nodes.find(x => x.id === id),
      sRaw = BLOCKS[n.type].params.find(s => s.k === k),
      sp = typeof resolveParamSpec === 'function' ? resolveParamSpec(sRaw, n, p) : sRaw;
    let v = raw;
    if (sp.t === 'num') {
      v = parseFloat(v);
      if (!isFinite(v)) v = sp.def;
      else v = clamp(v, sp.min, sp.max);
    } else if (sp.t === 'bands') {
      if (v === 'conv') {
        const r = legacyBandMask(n.p.op, n.p.v);
        v = r.mask;
        if (!r.exact) toast('Conversão aproximada: revise as faixas selecionadas.');
      } else v = parseInt(v, 10);
      if (!Number.isInteger(v) || v < -1 || v > 15) v = sp.def;
    } // 'conv' preserva op/v no bloco (apenas deixam de ser usados)
    n.p[k] = v;
    if (n.type === 'detected' && k === 'mode') {
      const sVis = BLOCKS.detected.params.find(s => s.k === 'vis'),
        spVis = typeof resolveParamSpec === 'function' ? resolveParamSpec(sVis, n, p) : sVis;
      if (typeof n.p.vis === 'number' && n.p.vis > spVis.max) n.p.vis = spVis.max;
    }
  });
}
$('#pal').addEventListener('dragstart', ev => {
  const it = ev.target.closest('.pi');
  if (it) ev.dataTransfer.setData('text/plain', it.dataset.t);
});
$('#pal').addEventListener('click', ev => {
  const it = ev.target.closest('.pi');
  if (!it) return;
  if (it.classList.contains('lock')) return toast('Bloco bloqueado: avance de nível para liberá-lo.', true);
  paletteAdd(it.dataset.t);
});
ws.addEventListener('dragover', ev => ev.preventDefault());
ws.addEventListener('drop', ev => {
  ev.preventDefault();
  const t = ev.dataTransfer.getData('text/plain');
  if (!BLOCKS[t]) return;
  const w = toWorld(ev.clientX, ev.clientY);
  addNode(t, w.x - 98, w.y - 14);
});
$('#prob').addEventListener('click', ev => {
  const it = ev.target.closest('.is[data-k]');
  if (!it) return;
  const i = ed.issues[+it.dataset.k];
  if (i && i.node && els[i.node]) {
    ed.sel = new Set([i.node]);
    refreshSel();
    const n = curP().nodes.find(x => x.id === i.node),
      r = ws.getBoundingClientRect();
    ed.view.x = r.width / 2 - (n.x + 98) * ed.view.k;
    ed.view.y = r.height / 3 - n.y * ed.view.k;
    applyView();
  }
});
window.addEventListener('keydown', ev => {
  if (mode !== 'editor' || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  const c = ev.ctrlKey || ev.metaKey;
  if (ev.key === 'Delete' || ev.key === 'Backspace') {
    delSel();
    ev.preventDefault();
  } else if (c && ev.key.toLowerCase() === 'z') {
    undo();
    ev.preventDefault();
  } else if (c && ev.key.toLowerCase() === 'y') {
    redo();
    ev.preventDefault();
  } else if (c && ev.key.toLowerCase() === 'd') {
    dupSel();
    ev.preventDefault();
  } else if (c && ev.key.toLowerCase() === 'c' && dupIds().length) {
    copySel();
    ev.preventDefault();
  } else if (c && ev.key.toLowerCase() === 'v' && MultiSel.clip.prog) {
    pasteSel();
    ev.preventDefault();
  } else if (ev.key === 'Escape') cancelSel();
});
function undo() {
  if (!ed.undo.length) return;
  ed.redo.push(snap());
  restoreSnap(ed.undo.pop());
}
function redo() {
  if (!ed.redo.length) return;
  ed.undo.push(snap());
  restoreSnap(ed.redo.pop());
}
$('#bOrg').onclick = () => organizeFlow();
$('#bCopyFlow').onclick = openCopyFlow;
$('#bUndo').onclick = undo;
$('#bRedo').onclick = redo;
$('#bZp').onclick = () => {
  ed.view.k = clamp(ed.view.k * 1.2, 0.3, 2);
  applyView();
};
$('#bZm').onclick = () => {
  ed.view.k = clamp(ed.view.k / 1.2, 0.3, 2);
  applyView();
};
$('#bFit').onclick = fitView;
$('#bNew').onclick = () => {
  const tw = ed.key === 'tower' || ed.key === 'towerGun',
    so = $('#selProg').selectedOptions[0],
    nm = so ? so.textContent : ed.key;
  if (
    confirm(
      `Limpar o fluxograma ${tw ? 'da torre' : 'do robô'} "${nm}"?\n\nTodos os blocos e conexões serão excluídos (resta só o Início).`
    )
  ) {
    mutate(p => {
      p.nodes = p.nodes.filter(n => n.type === 'start');
      p.edges = [];
      ed.sel.clear();
    });
    fitView();
    toast('Fluxograma limpo.');
  }
};
$('#bDef').onclick = () => {
  const blank = ed.team === 'player' && !CONTENT.levels.aiSession() && !CONTENT.freeAi.on(); // o padrão do jogador é vazio, salvo se o desenvolvedor ligou a "IA Padrão (modo livre)"; o modelo também serve ao adversário e à IA predefinida do desenvolvedor
  if (
    confirm(
      blank
        ? 'Limpar este programa? O padrão do jogador é um fluxo vazio.'
        : 'Restaurar o programa padrão? O fluxograma atual será substituído.'
    )
  ) {
    pushUndo();
    const d = blank ? newProg(ed.team, ed.key) : defaultProg(ed.team, ed.key),
      p = curP();
    p.nodes = d.nodes;
    p.edges = d.edges;
    p.nextId = d.nextId || 1;
    p.nextE = d.nextE;
    changed();
    fitView();
  }
};
function openLibPickerModal() {
  if (typeof AI_LIBRARY === 'undefined' || $('#libPickDlg')) return;
  const pCur = curP(),
    isTower = pCur.ctx === 'tower';
  const eligible = AI_LIBRARY.KEYS.filter(k => (isTower ? k === 'tower' || k === 'towerGun' : k !== 'tower' && k !== 'towerGun'));
  let selK = eligible.includes(ed.key) ? ed.key : eligible[0];
  let selL = 1,
    selSrc = 'current';
  const dlg = document.createElement('div');
  dlg.id = 'libPickDlg';
  const escH = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  dlg.innerHTML = `<div class="lpd-card" role="dialog" aria-modal="true" aria-labelledby="lpdT">
    <h3 id="lpdT">Aplicar programação da Biblioteca de IAs</h3>
    <label>Classe / Torre<select id="lpdK">${eligible.map(k => `<option value="${k}"${k === selK ? ' selected' : ''}>${escH(AI_LIBRARY.ENTITY_META[k].name)}</option>`).join('')}</select></label>
    <label>Nível de inteligência<select id="lpdL">${AI_LIBRARY.LEVELS.map(lv => `<option value="${lv}">${escH(AI_LIBRARY.LEVEL_META[lv].short)}</option>`).join('')}</select></label>
    <label>Fonte<select id="lpdS"><option value="current">Biblioteca atual (inclui suas personalizações)</option><option value="factory">Original de Fábrica (código-fonte)</option></select></label>
    <div class="lpd-sum" id="lpdSum"></div>
    <small style="color:var(--mu)">Cria uma cópia independente no fluxograma atual. Editar aqui não altera a Biblioteca padrão.</small>
    <div class="lpd-act"><button type="button" id="lpdCancel">Cancelar</button><button type="button" class="pri" id="lpdApply">Aplicar cópia</button></div>
  </div>`;
  document.body.appendChild(dlg);
  const refresh = () => {
    const info = AI_LIBRARY.entryInfo(selK, selL);
    const pr = selSrc === 'factory' ? info.factoryProgram : info.program;
    const sum = AI_LIBRARY.summarize(pr, selK);
    const lvMeta = AI_LIBRARY.LEVEL_META[selL];
    $('#lpdSum').innerHTML = `<b>${escH(AI_LIBRARY.ENTITY_META[selK].name)} · ${escH(lvMeta.short)}</b>
      <small>${escH(lvMeta.desc)}</small>
      <span>${sum.nodeCount} bloco(s) · ${sum.edgeCount} conexão(ões) · ${sum.stopCount} parada(s) · Origem: <b>${selSrc === 'factory' ? 'Original de Fábrica' : escH(info.originLabel)}</b></span>
      ${sum.highlights.length ? `<small>Principais blocos: ${escH(sum.highlights.join(', '))}</small>` : ''}`;
  };
  refresh();
  $('#lpdK').onchange = e => {
    selK = e.target.value;
    refresh();
  };
  $('#lpdL').onchange = e => {
    selL = +e.target.value;
    refresh();
  };
  $('#lpdS').onchange = e => {
    selSrc = e.target.value;
    refresh();
  };
  const close = () => {
    dlg.remove();
    document.removeEventListener('keydown', onEsc, true);
  };
  const onEsc = e => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };
  document.addEventListener('keydown', onEsc, true);
  dlg.addEventListener('pointerdown', e => {
    if (e.target === dlg) close();
  });
  $('#lpdCancel').onclick = close;
  $('#lpdApply').onclick = () => {
    pushUndo();
    const d = AI_LIBRARY.get(selK, selL, { team: ed.team, source: selSrc });
    const p = curP();
    p.nodes = d.nodes;
    p.edges = d.edges;
    p.nextId = d.nextId || 1;
    p.nextE = d.nextE;
    changed();
    fitView();
    close();
    toast(`Cópia de "${AI_LIBRARY.ENTITY_META[selK].name} · Nível ${selL}" aplicada ao fluxograma.`);
  };
}
if ($('#bLibLoad')) $('#bLibLoad').onclick = openLibPickerModal;
if ($('#bLibSave'))
  $('#bLibSave').onclick = () => {
    if (!ed.libSession || typeof AI_LIBRARY === 'undefined') return;
    const r = AI_LIBRARY.saveCustom(ed.libSession.key, ed.libSession.level, ed.libSession.prog);
    if (!r.ok) return toast(r.error || 'Falha ao salvar na biblioteca.', true);
    ed.libSession.savedSnap = snap();
    syncEdBar();
    toast(
      r.revertedToFactory
        ? 'Fluxograma idêntico ao Original de Fábrica; entrada mantida como padrão.'
        : 'Programação salva na Biblioteca de IAs ✔'
    );
  };
if ($('#bLibReset'))
  $('#bLibReset').onclick = () => {
    if (!ed.libSession || typeof AI_LIBRARY === 'undefined') return;
    const s = ed.libSession;
    if (
      !confirm(
        `Restaurar apenas "${AI_LIBRARY.ENTITY_META[s.key].name} · Nível ${s.level}" para o Original de Fábrica?\nOs demais níveis e classes da biblioteca não serão afetados.`
      )
    )
      return;
    pushUndo();
    AI_LIBRARY.restoreOriginal(s.key, s.level);
    const d = AI_LIBRARY.get(s.key, s.level, { team: 'enemy', source: 'factory' });
    const p = curP();
    p.nodes = d.nodes;
    p.edges = d.edges;
    p.nextId = d.nextId || 1;
    p.nextE = d.nextE;
    s.savedSnap = snap();
    changed();
    fitView();
    toast('Nível restaurado ao Original de Fábrica.');
  };
if ($('#bLibBack')) $('#bLibBack').onclick = () => exitAiLibEditor(false);
if ($('#edLibKey'))
  $('#edLibKey').onchange = e => {
    if (!ed.libSession) return;
    const prev = ed.libSession.key,
      next = e.target.value;
    if (next === prev) return;
    openAiLibEditor(next, ed.libSession.level);
    if (ed.libSession && ed.libSession.key !== next) e.target.value = ed.libSession.key;
  };
if ($('#edLibLv'))
  $('#edLibLv').onchange = e => {
    if (!ed.libSession) return;
    const prev = ed.libSession.level,
      next = +e.target.value;
    if (next === prev) return;
    openAiLibEditor(ed.libSession.key, next);
    if (ed.libSession && ed.libSession.level !== next) e.target.value = String(ed.libSession.level);
  };
/** Programas indisponíveis ao jogador (robô ou canhão bloqueado) aparecem como "Bloqueado", sem nome; o programa em edição continua selecionável. */
function fillProgSel() {
  const s = $('#selProg'),
    R = CONTENT.rules,
    pl = ed.team === 'player',
    lk = (k, f) => pl && k !== ed.key && f();
  const opt = (k, txt, f) => (lk(k, f) ? `<option value="${k}" disabled>🔒 Bloqueado</option>` : `<option value="${k}">${txt}</option>`);
  s.innerHTML =
    '<option value="tower">Torre — produção</option>' +
    opt('towerGun', 'Torre — defesa (arma)', () => R.unavailable('player', 'weapon', 'towerGun')) +
    CLS_KEYS.map(k => opt(k, CLS_UI[k].name, () => R.robotLocked('player', k))).join('');
  s.value = ed.key;
}
$('#selTeam').onchange = e => {
  if (ed.libSession) return;
  ed.team = e.target.value;
  ed.sel.clear();
  ed.undo = [];
  ed.redo = [];
  renderEditor();
  fitView();
};
$('#selProg').onchange = e => {
  if (ed.libSession) {
    const next = e.target.value;
    if (next !== ed.libSession.key) openAiLibEditor(next, ed.libSession.level);
    if (ed.libSession && ed.libSession.key !== next) e.target.value = ed.libSession.key;
    return;
  }
  ed.key = e.target.value;
  ed.sel.clear();
  ed.undo = [];
  ed.redo = [];
  renderEditor();
  fitView();
};
$('#bVal').onclick = () => {
  const i = validate(curP()),
    e = i.filter(x => x.lvl === 'error').length;
  toast(
    e ? `${e} erro(s) impeditivo(s) — veja o painel de problemas.` : i.length ? `Válido, com ${i.length} aviso(s).` : 'Programa válido ✔',
    !!e
  );
};
$('#bSave').onclick = () => {
  const b = new Blob([JSON.stringify(exportData(PROGS), null, 1)], { type: 'application/json' }),
    a = document.createElement('a');
  a.href = URL.createObjectURL(b);
  a.download = 'programas-batalha.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('#bLoad').onclick = () => $('#file').click();
$('#file').onchange = ev => {
  const f = ev.target.files[0];
  if (!f) return;
  if (CONTENT.levels.aiSession()) {
    toast('Conclua a edição da IA do nível antes de importar.', true);
    ev.target.value = '';
    return;
  }
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const o = JSON.parse(rd.result);
      if (usesLockedBlocks(o)) {
        toast('O arquivo usa blocos que ainda estão bloqueados; importação cancelada.', true);
        return;
      }
      const r = importData(o, PROGS);
      if (!r.P) {
        toast(r.errors.join(' '), true);
        return;
      }
      if (!enemyEditable()) r.P.enemy = PROGS.enemy;
      /* fora do Modo Desenvolvedor o arquivo nunca altera a IA do adversário */ PROGS = r.P;
      ed.undo = [];
      ed.redo = [];
      autosave();
      renderEditor();
      fitView();
      toast(r.errors.concat(r.warnings).join(' ') || 'Programas carregados ✔', r.errors.length > 0);
    } catch (e) {
      toast('Arquivo inválido: ' + e.message, true);
    }
  };
  rd.readAsText(f);
  ev.target.value = '';
};
/* depuração ao vivo no editor */
function debugAgent() {
  const p = curP();
  if (!W) return null;
  if (ed.key === 'tower') return W.towers[ed.team].ag;
  if (ed.key === 'towerGun') return W.towers[ed.team].wag;
  if (selUnit && selUnit.alive && selUnit.team === ed.team && selUnit.cls === ed.key) return selUnit.ag;
  for (let i = W.units.length - 1; i >= 0; i--) {
    const u = W.units[i];
    if (u.alive && u.team === ed.team && u.cls === ed.key) return u.ag;
  }
  return null;
}
/* Rastro ao vivo: os elementos coloridos em cada tick ficam em dbgLit, e a limpeza só toca neles (sem varrer o DOM). drawWires recria os fios; os novos nascem sem classes.
   Idade do realce = W.time − instante da visita (faixas age0..age3 de MiniFlow, iguais às do Inspetor). Só vale com a mesma versão do programa em execução. */
let dbgLit = [];
function dbgClear() {
  for (const e of dbgLit) e.classList.remove('run', 'age0', 'age1', 'age2', 'age3', 'tk-t', 'tk-f', 'tk-o', 'tk-s');
  dbgLit = [];
}
function dbgAdd(e, ...c) {
  if (!e) return;
  e.classList.add(...c);
  dbgLit.push(e);
}

/* "Seguir" do editor (desligado por padrão): centraliza suavemente o bloco em execução sem alterar o zoom. Qualquer mudança de ed.view feita por outra origem
   (arrastar, zoom, Ajustar, foco em bloco) é tratada como ação manual e desliga o modo. */
const fol = { on: false, raf: 0, x: 0, y: 0, k: 0, set: false };
function folSet(v) {
  fol.on = v;
  fol.set = false;
  $('#chkFollow').checked = v;
  if (!v && fol.raf) {
    cancelAnimationFrame(fol.raf);
    fol.raf = 0;
  }
}
function folCheck() {
  if (!fol.on || !fol.set) return;
  const v = ed.view;
  if (Math.abs(v.x - fol.x) > 0.5 || Math.abs(v.y - fol.y) > 0.5 || Math.abs(v.k - fol.k) > 1e-4) folSet(false);
}
function folTarget(ag) {
  const n = ag && ag.prog && ag.prog.version === curP().version && ag.cur != null && nodeById(ag.cur),
    el = n && els[n.id];
  if (!el) return null;
  const k = ed.view.k;
  return { x: ws.clientWidth / 2 - (n.x + el.offsetWidth / 2) * k, y: ws.clientHeight / 2 - (n.y + el.offsetHeight / 2) * k };
}
function folFrame() {
  fol.raf = 0;
  folCheck();
  if (!fol.on || mode !== 'editor') return;
  const t = folTarget(debugAgent());
  if (!t) return;
  const v = ed.view,
    dx = t.x - v.x,
    dy = t.y - v.y;
  if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
    v.x = t.x;
    v.y = t.y;
  } else {
    v.x += dx * 0.15;
    v.y += dy * 0.15;
    fol.raf = requestAnimationFrame(folFrame);
  }
  applyView();
  fol.x = v.x;
  fol.y = v.y;
  fol.k = v.k;
  fol.set = true;
}
const folKick = () => {
  if (fol.on && !fol.raf) fol.raf = requestAnimationFrame(folFrame);
};
$('#chkFollow').onchange = e => {
  folSet(e.target.checked);
  folKick();
};

setInterval(() => {
  if (mode !== 'editor') return;
  dbgClear();
  folCheck();
  const ag = debugAgent(),
    p = curP(),
    chip = $('#follow'),
    lf = $('#lblFollow');
  if (!ag) {
    chip.style.display = 'none';
    lf.style.display = 'none';
    return;
  }
  chip.style.display = 'inline-block';
  lf.style.display = 'inline-block';
  chip.textContent = `Acompanhando ${ag.e.kind === 'tower' ? 'a Torre' : 'robô #' + ag.e.id} · v${ag.prog ? ag.prog.version : '?'}${ag.prog && ag.prog.version !== p.version ? ' (versão antiga)' : ''}`;
  if (!ag.prog || ag.prog.version !== p.version) return;
  const now = W.time,
    tr = ag.trail,
    brs = ag.brs || [],
    nd = {},
    wd = {};
  const lastBr = id => {
    for (let i = brs.length - 1; i >= 0; i--) if (brs[i].id === id) return brs[i].br;
    return null;
  };
  const bump = (m, k, a) => {
    if (m[k] === undefined || a < m[k]) m[k] = a;
  };
  for (let i = 0; i < tr.length; i++) {
    const a = MiniFlow.ageIdx(now - tr[i].t);
    if (a < 0) continue;
    bump(nd, tr[i].id, a);
    if (!i) continue;
    const c = p.edges.filter(x => x.from === tr[i - 1].id && x.to === tr[i].id);
    if (!c.length) continue;
    bump(wd, (c.length === 1 ? c[0] : c.find(x => x.port === lastBr(tr[i - 1].id)) || c[0]).id, a); // Verdadeiro e Falso para o mesmo bloco: desempata pela última decisão registrada
  }
  for (const id in nd) dbgAdd(els[id], 'age' + nd[id]);
  for (const id in wd) dbgAdd(wg.querySelector(`.wire[data-e="${id}"]`), 'age' + wd[id]);
  // Decisão das condições e saídas de "Parar quando" nos últimos ~1 s de simulação
  brs.forEach(b => {
    if (now - b.t >= 1) return;
    const c = b.br === 'true' ? 'tk-t' : b.br === 'false' ? 'tk-f' : b.br === 'stop' ? 'tk-s' : 'tk-o',
      e = p.edges.find(x => x.from === b.id && x.port === b.br);
    if (e) dbgAdd(wg.querySelector(`.wire[data-e="${e.id}"]`), c);
    if (els[b.id]) dbgAdd(els[b.id].querySelector(`.port.out[data-port="${b.br}"]`), c);
  });
  if (ag.cur && els[ag.cur]) dbgAdd(els[ag.cur], 'run');
  if (fol.on) {
    const t = folTarget(ag);
    if (t && (Math.abs(t.x - ed.view.x) > 0.5 || Math.abs(t.y - ed.view.y) > 0.5)) folKick();
  }
}, 150);

/* "Forçar a usar essa IA" (sessão de IA predefinida do nível) / "IA Padrão (modo livre)": só existem com o modo desenvolvedor */
$('#chkForce').onchange = e => {
  const on = e.target.checked,
    ses = CONTENT.levels.editing();
  if (ses && ses.kind === 'playerAi') {
    const r = CONTENT.levels.set(ses.id, 'playerAi.enabled', on);
    toast(
      r.ok
        ? on
          ? 'Este nível vai FORÇAR essa IA nos robôs do jogador.'
          : 'Desativado: este nível usa só a IA criada pelo jogador.'
        : r.errors[0],
      !r.ok
    );
  } else {
    CONTENT.freeAi.set(on);
    toast(
      on
        ? 'IA Padrão do modo livre ligada: perfis novos e fluxos nunca salvos começam com ela. Para valer no jogo final, salve os globais (Conteúdo).'
        : 'IA Padrão do modo livre desligada: tudo começa vazio.'
    );
  }
  syncEdTools();
};
DEV_HOST.onActive(() => {
  if (!DEV_HOST.active) {
    ed.libSession = null;
    if (ed.team === 'enemy' && !CONTENT.levels.aiSession()) {
      ed.team = 'player';
      ed.sel.clear();
      ed.undo = [];
      ed.redo = [];
    }
  }
  if (mode === 'editor') {
    renderEditor();
    fitView();
  } else syncEdTools();
});
CONTENT.freeAi.onChange(() => syncEdTools());

/* ---------- zoom/início acessíveis (barra flutuante em telas pequenas), pinça e menu de contexto (toque e mouse) ---------- */
$('#bStart').onclick = centerStart;
$('#zfP').onclick = () => $('#bZp').click();
$('#zfM').onclick = () => $('#bZm').click();
$('#zfF').onclick = fitView;
$('#zfS').onclick = centerStart;
const tps = new Map();
let pinch = null;
const lp2 = MultiSel.longPress(),
  lpClear = () => lp2.cancel();
const pinchState = () => {
  const [a, b] = [...tps.values()];
  return { d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
};
ws.addEventListener(
  'pointerdown',
  ev => {
    // captura: dois dedos viram pinça (zoom + deslocamento) e cancelam arrasto/ligação em curso
    if (ev.pointerType !== 'touch') return;
    tps.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (tps.size >= 2) {
      dragFxEnd();
      drag = pan = conn = rub = null;
      lpClear();
      $('#tmp').style.display = 'none';
      $('#rub').style.display = 'none';
      if (tps.size === 2) pinch = pinchState();
      ev.stopImmediatePropagation();
    }
  },
  true
);
window.addEventListener('pointermove', ev => {
  lp2.move(ev);
  if (!tps.has(ev.pointerId)) return;
  tps.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (pinch && tps.size === 2) {
    const s = pinchState(),
      r = ws.getBoundingClientRect(),
      k0 = ed.view.k,
      k = clamp((k0 * s.d) / pinch.d, 0.3, 2),
      mx = s.mx - r.left,
      my = s.my - r.top;
    ed.view.x = mx - ((mx - ed.view.x) * k) / k0 + (s.mx - pinch.mx);
    ed.view.y = my - ((my - ed.view.y) * k) / k0 + (s.my - pinch.my);
    ed.view.k = k;
    pinch = s;
    applyView();
  }
});
const upTouch = ev => {
  tps.delete(ev.pointerId);
  if (tps.size < 2) pinch = null;
  lpClear();
};
window.addEventListener('pointerup', upTouch);
window.addEventListener('pointercancel', ev => {
  upTouch(ev);
  if (!pinch) {
    dragFxEnd();
    ed.insE = null;
    drag = pan = conn = rub = null;
    $('#tmp').style.display = 'none';
  }
});

const ctxm = document.createElement('div');
ctxm.id = 'ctxm';
ctxm.style.display = 'none';
ws.appendChild(ctxm);
['pointerdown', 'mousedown', 'touchstart', 'dblclick'].forEach(t => ctxm.addEventListener(t, e => e.stopPropagation()));
const ctxClose = () => {
  ctxm.style.display = 'none';
};
function ctxOpen(x, y, id) {
  if (!ed.sel.has(id)) {
    ed.sel = new Set([id]);
    ed.selEdge = null;
    refreshSel();
  }
  const nd = delIds().length,
    nu = dupIds().length,
    n = nodeById(id),
    locked = n && lockedBlock(n.type);
  ctxm.innerHTML = `<button data-a="props" ${locked ? 'disabled' : ''}>${ico('sliders')}Propriedades</button><button data-a="dup" ${nu ? '' : 'disabled'}>${ico('copy')}Duplicar${ed.sel.size > 1 ? ' (' + ed.sel.size + ')' : ''}</button><button data-a="del" class="danger" ${nd ? '' : 'disabled'}>${ico('trash')}Excluir${ed.sel.size > 1 ? ' (' + ed.sel.size + ')' : ''}</button>`;
  const r = ws.getBoundingClientRect();
  ctxm.style.display = 'flex';
  ctxm.style.left = clamp(x - r.left, 4, Math.max(4, r.width - ctxm.offsetWidth - 4)) + 'px';
  ctxm.style.top = clamp(y - r.top, 4, Math.max(4, r.height - ctxm.offsetHeight - 4)) + 'px';
}
ctxm.addEventListener('click', ev => {
  const b = ev.target.closest('button[data-a]');
  if (!b || b.disabled) return;
  const a = b.dataset.a;
  ctxClose();
  if (a === 'del') delSel();
  else if (a === 'dup') dupSel();
  else if (a === 'props') {
    ed.propsOff = false;
    renderProps(true);
    placeActions();
  }
});
ws.addEventListener('contextmenu', ev => {
  ev.preventDefault();
  if (MultiSel.recentLP()) return;
  const ne = ev.target.closest('.node');
  if (ne) ctxOpen(ev.clientX, ev.clientY, ne.dataset.id);
  else ctxClose();
});
/** Ativa a seleção múltipla por toque: o bloco segurado (se houver) entra na seleção; em área vazia, liga também o modo Área. */
function multiOn(id) {
  const was = ed.multi;
  dragFxEnd();
  drag = pan = null;
  ed.multi = true;
  if (id) ed.sel.add(id);
  else ed.area = true;
  try {
    if (navigator.vibrate) navigator.vibrate(15);
  } catch (e) {}
  refreshSel();
  if (!was) toast('Seleção múltipla: toque em blocos e conexões para marcar/desmarcar. ▭ Área seleciona por retângulo; Cancelar encerra.');
}
ws.addEventListener('pointerdown', ev => {
  // toque longo PARADO em bloco (ou área vazia) ativa a seleção múltipla; mover o dedo (arrasto de bloco/tela) cancela
  if (ctxm.style.display !== 'none' && !ctxm.contains(ev.target)) ctxClose();
  if (ev.pointerType === 'mouse' || ev.button !== 0 || tps.size > 1 || ev.target.closest('input,select,label,.port,.edel,.hit')) return;
  const ne = ev.target.closest('.node'),
    id = ne && ne.dataset.id;
  lp2.start(ev, () => multiOn(id));
});
window.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') ctxClose();
});

/** Abre o fluxo (programa) de um robô/torre no editor: mesma seleção de time + programa dos seletores da barra. Programa do adversário só no Modo Desenvolvedor. Chamado pelo Inspetor da arena. */
/** Guia com "forçar abertura": troca o programa do editor (time aliado) sem mudar de aba da navegação. Programa bloqueado ao jogador ou sessão de edição de IA do nível: não força.
    Fora do modo editor só prepara a seleção (ed.team/ed.key), aplicada quando o jogador abrir o editor. */
function forceProgTab(f) {
  if (!f || f.team !== 'player' || !PROGS.player[f.key] || (ed.team === 'player' && ed.key === f.key)) return;
  const R = CONTENT.rules,
    locked =
      f.key === 'towerGun' ? R.unavailable('player', 'weapon', 'towerGun') : f.key === 'tower' ? false : R.robotLocked('player', f.key);
  if (locked || CONTENT.levels.aiSession()) return;
  ed.team = 'player';
  ed.key = f.key;
  ed.sel.clear();
  ed.selEdge = null;
  ed.undo = [];
  ed.redo = [];
  if (mode === 'editor') {
    renderEditor();
    fitView();
  }
}
function openProgEditor(team, key) {
  if (team === 'enemy' && !enemyEditable()) {
    toast('A IA do adversário só pode ser editada no Modo Desenvolvedor.', true);
    return;
  }
  if (ed.libSession) ed.libSession = null;
  ed.team = team;
  ed.key = key;
  ed.sel.clear();
  ed.selEdge = null;
  ed.undo = [];
  ed.redo = [];
  setMode('editor');
  fitView(); // enter() já desenha o editor; o ajuste de vista precisa da área visível
}
function openAiLibEditor(key, level) {
  if (!DEV_HOST.active || typeof AI_LIBRARY === 'undefined') return;
  if (CONTENT.levels.aiSession()) {
    toast('Conclua a edição da IA do nível antes de editar a Biblioteca.', true);
    return;
  }
  if (
    ed.libSession &&
    snap() !== ed.libSession.savedSnap &&
    !confirm('Há alterações não salvas na sessão atual da Biblioteca. Descartar e abrir outra programação?')
  )
    return;
  const lv = AI_LIBRARY.clampLevel ? AI_LIBRARY.clampLevel(level) : Math.max(1, Math.min(5, +level || 1));
  const prog = AI_LIBRARY.get(key, lv, { team: 'enemy', source: 'current' });
  const savedSnap = JSON.stringify({ nodes: prog.nodes, edges: prog.edges, nextId: prog.nextId, nextE: prog.nextE });
  ed.libSession = { key, level: lv, prog, savedSnap };
  ed.team = 'enemy';
  ed.key = key;
  ed.sel.clear();
  ed.selEdge = null;
  ed.undo = [];
  ed.redo = [];
  setMode('editor');
  fitView();
  if (typeof syncEdBar === 'function') syncEdBar();
}
function exitAiLibEditor(force) {
  if (!ed.libSession) {
    if (DEV_HOST.active && document.getElementById('ailib')) setMode('ailib');
    return;
  }
  const dirty = snap() !== ed.libSession.savedSnap;
  if (!force && dirty && !confirm('Há alterações não salvas nesta programação da biblioteca. Sair sem salvar?')) return;
  ed.libSession = null;
  ed.sel.clear();
  ed.selEdge = null;
  ed.undo = [];
  ed.redo = [];
  if (DEV_HOST.active && document.getElementById('ailib')) setMode('ailib');
  else if (mode === 'editor') {
    renderEditor();
    fitView();
  }
}
