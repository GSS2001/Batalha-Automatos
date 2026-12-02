'use strict';
/* ===================== EDITOR ===================== */
const ed = {
  team: 'player',
  key: 'tower',
  sel: new Set(),
  edgeSel: new Set(),
  multi: false,
  area: false,
  pk: '',
  view: { x: 120, y: 40, k: 1 },
  undo: [],
  redo: [],
  issues: [],
  fitted: false,
  flash: null,
  propsOff: false,
  propsFor: null,
  libSession: null
};
/** Conexões selecionadas: conjunto `edgeSel`. `selEdge` é o atalho do código que trata UMA conexão (leitura: a única selecionada, ou null; escrita: null limpa tudo, id seleciona só ela). */
Object.defineProperty(ed, 'selEdge', {
  get() {
    return ed.edgeSel.size === 1 ? [...ed.edgeSel][0] : null;
  },
  set(v) {
    ed.edgeSel = v ? new Set([v]) : new Set();
  }
});
let els = {};
/** A IA/fluxograma do ADVERSÁRIO só pode ser vista e editada com o Modo Desenvolvedor ligado (ou na sessão de edição da IA de um nível, que é do Modo Desenvolvedor). */
const enemyEditable = () => DEV_HOST.active || !!CONTENT.levels.aiSession();
const curP = () => {
  if (ed.libSession) return ed.libSession.prog;
  if (ed.team === 'enemy' && !enemyEditable()) ed.team = 'player';
  return PROGS[ed.team][ed.key];
};
const ws = $('#ws'),
  world = $('#world'),
  nodesBox = $('#nodes'),
  wg = $('#wg');
const PORTX = { out: 0.5, true: 0.25, false: 0.75, stop: 0.75 };
const nact = NodeActions.create(ws, {
  onDelete: () => delSel(),
  onDuplicate: () => dupSel(),
  onCopy: () => copySel(),
  onPaste: () => pasteSel(),
  onCancel: () => cancelSel(),
  onArea: () => toggleArea(),
  onReflow: () => placeActions()
});
function snap() {
  const p = curP();
  return JSON.stringify({ nodes: p.nodes, edges: p.edges, nextId: p.nextId, nextE: p.nextE });
}
function pushUndo() {
  ed.undo.push(snap());
  if (ed.undo.length > 100) ed.undo.shift();
  ed.redo = [];
}
function restoreSnap(s) {
  const p = curP(),
    o = JSON.parse(s);
  p.nodes = o.nodes;
  p.edges = o.edges;
  p.nextId = o.nextId;
  p.nextE = o.nextE;
  changed(true);
}
function changed(noBump) {
  const p = curP();
  if (!noBump) bump(p);
  else bump(p);
  autosave();
  ed.sel = new Set([...ed.sel].filter(i => p.nodes.some(n => n.id === i)));
  ed.edgeSel = new Set([...ed.edgeSel].filter(i => p.edges.some(e => e.id === i)));
  renderEditor();
}
function mutate(fn) {
  pushUndo();
  fn(curP());
  changed();
}
function toWorld(cx, cy) {
  const r = ws.getBoundingClientRect();
  return { x: (cx - r.left - ed.view.x) / ed.view.k, y: (cy - r.top - ed.view.y) / ed.view.k };
}
function applyView() {
  const v = ed.view;
  world.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.k})`;
  ws.style.backgroundPosition = `${v.x}px ${v.y}px`;
  ws.style.backgroundSize = `${24 * v.k}px ${24 * v.k}px`;
  placeActions();
  if (ed.selEdge) drawWires();
}
function fitView() {
  const p = curP(),
    r = ws.getBoundingClientRect();
  if (!p.nodes.length || !r.width) return;
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  p.nodes.forEach(n => {
    const el = els[n.id],
      h = el ? el.offsetHeight : 90;
    x0 = Math.min(x0, n.x);
    y0 = Math.min(y0, n.y);
    x1 = Math.max(x1, n.x + 216);
    y1 = Math.max(y1, n.y + h + 20);
  });
  const k = clamp(Math.min((r.width - 60) / (x1 - x0), (r.height - 60) / (y1 - y0)), 0.3, 1.2);
  ed.view = { k, x: (r.width - (x1 - x0) * k) / 2 - x0 * k, y: 30 - y0 * k };
  applyView();
}
/** Opção de classe/arma do bloco Gerar Robô indisponível para o jogador: aparece como "Bloqueado", sem nome (a opção já selecionada continua visível, mas não pode ser escolhida de novo). */
function lockedOpt(n, s, val) {
  if (ed.team !== 'player' || n.type !== 'spawn') return false;
  if (s.k === 'cls') return CONTENT.rules.robotLocked('player', val);
  if (s.k === 'variant') return CONTENT.rules.robotLocked('player', n.p.cls, val);
  return false;
}
/** Campo de entrada de um parâmetro (compartilhado pelo cartão do bloco e pelo painel de propriedades). */
function paramInputHTML(s, n, p) {
  const sp = typeof resolveParamSpec === 'function' ? resolveParamSpec(s, n, p) : s;
  const v = n.p[sp.k];
  if (sp.t === 'num') {
    const tip = sp.min === 0 ? ' title="0 = padrão da classe"' : '';
    return `<input type="number" data-k="${sp.k}" value="${v}" min="${sp.min}" max="${sp.max}" step="${sp.step || 1}"${tip}>`;
  }
  if (sp.t === 'sel')
    return `<select data-k="${sp.k}">${optsFor(sp, p.ctx)
      .map(o => {
        const lk = lockedOpt(n, sp, o[0]);
        return `<option value="${o[0]}"${o[0] === v ? ' selected' : ''}${lk && o[0] !== v ? ' disabled' : ''}>${lk ? '🔒 Bloqueado' : o[1]}</option>`;
      })
      .join('')}</select>`;
  if (sp.t === 'bands') {
    // quatro faixas independentes (qualquer combinação); bloco antigo em modo numérico mostra só a opção de converter
    if (v === DB.LEGACY)
      return `<select data-k="${sp.k}"><option value="-1" selected>Valor numérico (antigo)</option><option value="conv">Converter para faixas</option></select>`;
    return `<div class="bands" role="group">${DIST_BANDS.map(b => {
      const on = (v & b.bit) !== 0;
      return `<label class="bnd${on ? ' on' : ''}" title="${b.name}: ${bandRangeText(b.bit)}"><input type="checkbox" data-k="${sp.k}" data-bit="${b.bit}"${on ? ' checked' : ''}><span>${b.name}</span><small>${bandRangeText(b.bit)}</small></label>`;
    }).join('')}</div>`;
  }
  if (sp.t === 'spot') {
    const o = [['any', 'Qualquer (aleatório)']].concat(teamSpots(ed.team).map(x => [x.id, (x.name ? x.name + ' · ' : '') + x.id]));
    if (v && !o.some(x => x[0] === v)) o.push([v, v + ' (não encontrado)']);
    return `<select data-k="${sp.k}">${o.map(x => `<option value="${propEsc(x[0])}"${x[0] === v ? ' selected' : ''}>${propEsc(x[1])}</option>`).join('')}</select>`;
  }
  return `<select data-k="${sp.k}">${[['start', 'Início']]
    .concat(
      p.nodes.filter(x => x.id !== n.id && x.type !== 'start').map(x => [x.id, BLOCKS[x.type] ? BLOCKS[x.type].label + ' #' + x.id : x.id])
    )
    .map(o => `<option value="${o[0]}"${o[0] === v ? ' selected' : ''}>${o[1]}</option>`)
    .join('')}</select>`;
}
/** Faixas de distância em uso (não legado): as quatro caixas dividem a linha e não podem ficar dentro de um único <label> (um clique acionaria só a primeira). */
const bandsWide = (s, n) => s.t === 'bands' && n.p[s.k] !== DB.LEGACY;
function paramHTML(n, p) {
  const b = BLOCKS[n.type];
  return (b.params || [])
    .filter(s => paramOn(s, n.p))
    .map(sRaw => {
      const s = typeof resolveParamSpec === 'function' ? resolveParamSpec(sRaw, n, p) : sRaw;
      return bandsWide(s, n)
        ? `<div class="bandsw"><span>${s.l}</span>${paramInputHTML(s, n, p)}</div>`
        : `<label><span>${s.l}</span>${paramInputHTML(s, n, p)}</label>`;
    })
    .join('');
}
/** Bloco bloqueado para o jogador (só o time do jogador é restrito; o adversário e as IAs do desenvolvedor não). */
const lockedBlock = t => ed.team === 'player' && CONTENT.rules.blockLocked(t);
/** Gerar Robô: ícone + nome da classe e, se houver, a variante de arma (ex.: Mosqueteiro · Pistola / Metralhadora). */
function spawnSummary(n) {
  const c = n.p.cls,
    u = CLS_UI[c];
  if (!u) return '';
  const v = c === 'gun' && VAR_UI[n.p.variant] ? VAR_UI[n.p.variant] : null;
  return `<div class="spwn" title="${u.name}${v ? ' · ' + v.name : ''}"><span class="ci">${clsIco(c)}</span><b>${u.name}</b>${v ? `<em>${ico(v.icon)}${v.name}</em>` : ''}</div>${spawnCostHTML(n)}`;
}
/** Custo de recursos do robô selecionado no bloco Gerar Robô (mesma fonte da produção: makeCfg, que já aplica o time e as regras do nível).
    Para o jogador, robô/arma ainda bloqueado não revela o custo (mesma regra do nome e do ícone). */
function spawnCostHTML(n) {
  const c = n.p.cls,
    v = c === 'gun' ? n.p.variant : undefined;
  if (!CLS_UI[c]) return '';
  if (ed.team === 'player' && CONTENT.rules.robotLocked('player', c, v)) return '';
  let cost,
    tip = 'Recursos gastos para gerar este robô';
  try {
    const cf = makeCfg(c, v, ed.team);
    cost = cf.cost;
    tip = costBreakdown(cf);
  } catch (e) {
    return '';
  } // tip: custo-base + equipamentos
  return typeof cost === 'number' ? `<div class="scost" title="${tip}">${ico('coin')}<span>Custo</span><b>${cost}</b></div>` : '';
}
function nodeHTML(n, p) {
  const b = BLOCKS[n.type];
  if (b && lockedBlock(n.type))
    return (
      `<div class="hd"><span class="bi">${ico('lock')}</span><span class="bt">Bloqueado</span><small>#${n.id}</small></div><div class="bd"><small>Ainda não liberado.</small></div>` +
      (b.kind !== 'start' ? '<div class="port in" data-port="in"></div>' : '')
    ); // sem nome, parâmetros, descrição nem saídas
  if (!b) {
    const hasCondEdges = p.edges.some(e => e.from === n.id && (e.port === 'true' || e.port === 'false'));
    const hasStopEdges = p.edges.some(e => e.from === n.id && e.port === 'stop');
    const unkPouts = hasCondEdges
      ? '<div class="pouts"><span class="plab t" title="Verdadeiro">✓ Verdadeiro</span><span class="plab f" title="Falso">✗ Falso</span></div>'
      : hasStopEdges
        ? '<div class="pouts"><span class="plab o" title="Ao terminar">✓ Ao terminar</span><span class="plab s" title="Ao parar">⚡ Ao parar</span></div>'
        : '';
    const unkPorts =
      '<div class="port in" data-port="in"></div>' +
      (hasCondEdges
        ? '<div class="port out" data-port="true"></div><div class="port out" data-port="false"></div>'
        : hasStopEdges
          ? '<div class="port out" data-port="out" data-dual="1"></div><div class="port out" data-port="stop"></div>'
          : '<div class="port out" data-port="out"></div>');
    return (
      `<div class="hd"><span class="bi">${ico('alert')}</span><span class="bt">${propEsc(n.type)} (desconhecido)</span><small>#${n.id}</small></div><div class="bd"><small>Bloco preservado sem remoção.</small></div>` +
      unkPouts +
      unkPorts
    );
  }
  const dualStop = hasStopPort(n, p);
  let pouts = '';
  let ports = '';
  if (b.kind !== 'start') ports += '<div class="port in" data-port="in"></div>';
  if (b.kind === 'cond') {
    pouts =
      '<div class="pouts"><span class="plab t" title="Verdadeiro: saída quando a condição é verdadeira">✓ Verdadeiro</span><span class="plab f" title="Falso: saída quando a condição é falsa">✗ Falso</span></div>';
    ports += '<div class="port out" data-port="true"></div><div class="port out" data-port="false"></div>';
  } else if (b.kind !== 'jump') {
    if (dualStop) {
      pouts =
        '<div class="pouts"><span class="plab o" title="Ao terminar: saída normal ao terminar o bloco">✓ Ao terminar</span><span class="plab s" title="Ao parar: saída imediata quando Parar quando dispara">⚡ Ao parar</span></div>';
      ports +=
        '<div class="port out" data-port="out" data-dual="1" title="Ao terminar: saída normal ao terminar o bloco"></div><div class="port out" data-port="stop" title="Ao parar: saída imediata quando Parar quando dispara"></div>';
    } else {
      ports += '<div class="port out" data-port="out"></div>';
    }
  }
  const sp = n.type === 'spawn' ? spawnSummary(n) : '';
  const kdIcon =
    b.kind === 'cond'
      ? `<span class="kd" title="Condição: duas saídas (Verdadeiro e Falso)">${ico('branch')}</span>`
      : dualStop
        ? `<span class="kd" title="Parar quando ativo: duas saídas (Ao terminar e Ao parar)">${ico('branch')}</span>`
        : '';
  return `<div class="hd" title="${b.label}${b.desc ? ' — ' + b.desc : ''}"><span class="bi">${blockIco(n.type)}</span><span class="bt">${BLOCK_SHORT[n.type] || b.label}</span>${kdIcon}<small>#${n.id}</small></div><div class="bd">${sp}${paramHTML(n, p)}${stopsHTML(n, p, false)}</div>${pouts}${ports}`;
}
/** Ferramentas do editor que dependem do modo desenvolvedor e do contexto:
    - seletor de time: só aparece com o Modo Desenvolvedor (o jogador edita apenas a própria IA);
    - "Forçar a usar essa IA" (só no Modo Desenvolvedor, time do jogador): numa sessão de IA predefinida de um nível liga/desliga `playerAi.enabled` do nível;
      fora de sessão (modo livre) é o botão "IA Padrão (modo livre)" (CONTENT.freeAi). Padrão: desligado;
    - "Restaurar padrão": oculto para o jogador, salvo se o desenvolvedor ligou a IA Padrão do modo livre (o adversário e as sessões de IA do nível, que são do Modo Desenvolvedor, mantêm o botão). */
/** Cabeçalho compacto: de qual robô/torre é o programa em edição (ícone + nome + time). */
function renderWho() {
  const el = $('#edWho'),
    tw = ed.key === 'tower' || ed.key === 'towerGun',
    u = CLS_UI[ed.key];
  el.innerHTML = `<span class="wi">${tw ? ico('tower') : clsIco(ed.key)}</span><b>${tw ? (ed.key === 'tower' ? 'Torre · produção' : 'Torre · defesa') : u.name}</b><em class="tm ${ed.team}">${ed.team === 'player' ? 'Aliado' : 'Inimigo'}</em>`;
}
/** Centraliza a vista no bloco Início (sempre fácil de achar, mesmo em fluxogramas grandes). */
function centerStart() {
  const s = curP().nodes.find(n => n.type === 'start'),
    r = ws.getBoundingClientRect();
  if (!s) return;
  ed.view.x = r.width / 2 - (s.x + 98) * ed.view.k;
  ed.view.y = r.height / 4 - s.y * ed.view.k;
  applyView();
  const e = els[s.id];
  if (e) {
    e.classList.remove('flash');
    void e.offsetWidth;
    e.classList.add('flash');
  }
}
function syncEdBar() {
  const bar = $('#edLibBar');
  if (!bar) return;
  if (!ed.libSession || !DEV_HOST.active) {
    bar.style.display = 'none';
    return;
  }
  const s = ed.libSession;
  const ent = typeof AI_LIBRARY !== 'undefined' ? AI_LIBRARY.ENTITY_META[s.key] : null;
  const lvMeta = typeof AI_LIBRARY !== 'undefined' ? AI_LIBRARY.LEVEL_META[s.level] : null;
  const dirty = snap() !== s.savedSnap;
  const info = typeof AI_LIBRARY !== 'undefined' ? AI_LIBRARY.entryInfo(s.key, s.level) : null;
  bar.style.display = '';
  const ttl = $('#edLibTitle');
  if (ttl) ttl.textContent = `${ent ? ent.name : s.key} · ${lvMeta ? lvMeta.short : 'Nível ' + s.level}`;
  const kSel = $('#edLibKey'),
    lSel = $('#edLibLv');
  if (kSel && typeof AI_LIBRARY !== 'undefined') {
    if (!kSel.options.length) {
      kSel.innerHTML = AI_LIBRARY.KEYS.map(k => `<option value="${k}">${propEsc(AI_LIBRARY.ENTITY_META[k].name)}</option>`).join('');
    }
    kSel.value = s.key;
  }
  if (lSel && typeof AI_LIBRARY !== 'undefined') {
    if (!lSel.options.length) {
      lSel.innerHTML = AI_LIBRARY.LEVELS.map(v => `<option value="${v}">${propEsc(AI_LIBRARY.LEVEL_META[v].short)}</option>`).join('');
    }
    lSel.value = String(s.level);
  }
  $('#edLibMeta').textContent = `${info ? info.originLabel : 'Biblioteca'} · ${dirty ? 'Não salvo' : 'Salvo'}`;
}
function syncEdTools() {
  renderWho();
  syncEdBar();
  const dev = DEV_HOST.active,
    lt = CONTENT.levels.aiSession(),
    ses = CONTENT.levels.editing(),
    L = CONTENT.levels;
  const inLib = !!(ed.libSession && dev);
  $('#selTeam').style.display = !inLib && (dev || lt) ? '' : 'none';
  $('#selProg').disabled = false;
  const chip = $('#lblForce'),
    chk = $('#chkForce'),
    tx = $('#lblForceTx'),
    show = !inLib && dev && ed.team === 'player';
  chip.style.display = show ? '' : 'none';
  if (show) {
    if (ses && ses.kind === 'playerAi') {
      const lv = L.peek(ses.id);
      chk.checked = !!(lv && lv.playerAi && lv.playerAi.enabled);
      tx.textContent = 'Forçar a usar essa IA';
      chip.title =
        'Ligado: neste nível, robôs e torre do jogador usam esta IA predefinida. Desligado (padrão): vale só o que o jogador criou.';
    } else {
      chk.checked = CONTENT.freeAi.on();
      tx.textContent = 'IA Padrão (modo livre)';
      chip.title =
        'Ligado: no modo livre, perfis novos e fluxos nunca salvos começam com a IA predefinida e o botão "Restaurar padrão" aparece. Desligado (padrão): começam vazios.';
    }
  }
  $('#bDef').style.display = !inLib && (ed.team === 'enemy' || lt || CONTENT.freeAi.on()) ? '' : 'none';
  const bLib = $('#bLibLoad');
  if (bLib) bLib.style.display = !inLib && typeof AI_LIBRARY !== 'undefined' && (dev || lt || CONTENT.freeAi.on()) ? '' : 'none';
  $('#bUpdAll').style.display = inLib ? 'none' : '';
  $('#bCopyFlow').style.display = inLib ? 'none' : '';
  $('#bSave').style.display = inLib ? 'none' : '';
  $('#bLoad').style.display = inLib ? 'none' : '';
}
function renderEditor() {
  if (ed.libSession && !DEV_HOST.active) ed.libSession = null;
  if (ed.libSession) {
    ed.team = 'enemy';
    ed.key = ed.libSession.key;
  }
  const pk = (ed.libSession ? 'lib:' + ed.libSession.level + ':' : '') + ed.team + ':' + ed.key;
  if (ed.pk !== pk) {
    ed.pk = pk;
    ed.multi = ed.area = false;
    ed.edgeSel = new Set();
  } // outro programa: encerra a seleção múltipla
  // Na edição da IA de um nível só o time da sessão (inimigos ou jogador predefinido) pode ser editado
  const lt = ed.libSession ? null : CONTENT.levels.aiSession(),
    st = $('#selTeam');
  if (ed.team === 'enemy' && !enemyEditable()) {
    ed.team = 'player';
    ed.sel.clear();
    ed.undo = [];
    ed.redo = [];
  } // fora do Modo Desenvolvedor o adversário não é editável
  for (const o of st.options) o.disabled = (!!lt && o.value !== lt) || (o.value === 'enemy' && !enemyEditable());
  if (lt && ed.team !== lt) {
    ed.team = lt;
    ed.sel.clear();
  }
  st.value = ed.team;
  fillProgSel(); // programas bloqueados do jogador dependem das regras vigentes
  syncEdTools();
  const p = curP();
  nodesBox.innerHTML = '';
  els = {};
  for (const n of p.nodes) {
    const b = BLOCKS[n.type],
      d = document.createElement('div');
    d.className = 'node c-' + (b ? (lockedBlock(n.type) ? 'lock' : b.cat) : 'x') + (b && lockedBlock(n.type) ? ' locked' : '');
    d.dataset.id = n.id;
    d.dataset.t = n.type;
    d.style.left = n.x + 'px';
    d.style.top = n.y + 'px';
    d.innerHTML = nodeHTML(n, p);
    nodesBox.appendChild(d);
    els[n.id] = d;
  }
  if (ed.flash) {
    ed.flash.forEach(id => els[id] && els[id].classList.add('flash'));
    ed.flash = null;
  }
  applyView();
  drawWires();
  renderProblems();
  refreshSel();
  renderPalette(); // problemas antes da seleção: o painel de propriedades lista os do bloco
  tidyOverlap(); // após o desenho: precisa das medidas reais
}
/** Tamanho real do bloco desenhado (fallback: estimativa). */
const measure = n => {
  const el = els[n.id];
  return { w: el ? el.offsetWidth : 216, h: el ? el.offsetHeight : estH(n) };
};
/** Botão Organizar: reorganiza só as posições (a lógica do programa não muda, por isso a versão não é incrementada). Um passo de desfazer. */
function organizeFlow(quiet) {
  const p = curP();
  if (p.nodes.length < 2) return;
  pushUndo();
  layout(p, measure);
  autosave();
  renderEditor();
  fitView();
  if (!quiet) toast('Fluxograma organizado a partir do Início.');
}
/** Copiar fluxo: substitui o fluxograma atual por cópia independente do fluxo de outro programa do mesmo time e contexto (robô com robô, torre com torre).
    A cópia passa por importData (migrações e limites da CLASSE DE DESTINO, ex.: visão/percepção) e descarta blocos que não se aplicam ao destino (bloqueados, de outro contexto). */
function openCopyFlow() {
  const p = curP(),
    tw = p.ctx === 'tower',
    R = CONTENT.rules,
    pl = ed.team === 'player';
  const keys = ['tower', 'towerGun']
    .concat(CLS_KEYS)
    .filter(
      k =>
        (k === 'tower' || k === 'towerGun') === tw &&
        k !== ed.key &&
        PROGS[ed.team][k] &&
        !(pl && (k === 'towerGun' ? R.unavailable('player', 'weapon', 'towerGun') : k === 'tower' ? false : R.robotLocked('player', k)))
    );
  if (!keys.length) return toast('Não há outro fluxo compatível para copiar.', true);
  const nm = k => (k === 'tower' ? 'Torre — produção' : k === 'towerGun' ? 'Torre — defesa (arma)' : CLS_UI[k].name),
    skipped = k => PROGS[ed.team][k].nodes.filter(n => n.type !== 'start' && !pasteOk(n)).length;
  CopyFlowDlg.open({
    title: tw ? 'Copiar fluxo de outro programa da torre' : 'Copiar fluxo de outro robô',
    options: keys.map(k => ({ v: k, label: nm(k) })),
    summary: k => {
      const q = PROGS[ed.team][k],
        sk = skipped(k);
      return (
        `${q.nodes.length} bloco(s) · ${q.edges.length} conexão(ões)` +
        (sk ? ` · ${sk} bloco(s) não aplicável(is) a este programa serão ignorados` : '')
      );
    },
    warn: p.nodes.length > 1 ? 'O fluxo atual será substituído (Ctrl+Z desfaz).' : '',
    onApply: copyFlowFrom
  });
}
function copyFlowFrom(k) {
  const src = PROGS[ed.team][k],
    tgt = curP();
  if (!src || src === tgt) return;
  const keep = new Set(src.nodes.filter(n => n.type === 'start' || pasteOk(n)).map(n => n.id)),
    cl = o => JSON.parse(JSON.stringify(o));
  const raw = {
    format: 'batalha-automatos',
    version: CONFIG.formatVersion,
    programs: {
      [ed.team]: {
        [ed.key]: {
          nodes: src.nodes.filter(n => keep.has(n.id)).map(n => ({ id: n.id, type: n.type, x: n.x, y: n.y, p: cl(n.p) })),
          edges: src.edges.filter(e => keep.has(e.from) && keep.has(e.to)).map(e => ({ id: e.id, from: e.from, port: e.port, to: e.to }))
        }
      }
    }
  };
  const r = importData(raw, PROGS),
    q = r.P && r.P[ed.team][ed.key];
  if (!q || q === tgt) return toast(r.errors.join(' ') || 'Não foi possível copiar este fluxo.', true);
  q.nodes.forEach(n =>
    ((BLOCKS[n.type] || {}).params || []).forEach(s => {
      if (s.t === 'node' && n.p[s.k] !== 'start' && !q.nodes.some(x => x.id === n.p[s.k])) n.p[s.k] = 'start';
    })
  ); // destino de Reiniciar Ciclo removido volta ao Início
  pushUndo();
  tgt.nodes = q.nodes;
  tgt.edges = q.edges;
  tgt.nextId = q.nextId;
  tgt.nextE = q.nextE;
  ed.sel.clear();
  ed.selEdge = null;
  changed();
  fitView();
  toast(
    `Fluxo copiado de "${k === 'tower' ? 'Torre — produção' : k === 'towerGun' ? 'Torre — defesa' : CLS_UI[k].name}" (${q.nodes.length} blocos). Ctrl+Z desfaz.`
  );
}
/** Programas já existentes (salvos, da biblioteca ou do desenvolvedor) com blocos sobrepostos são reorganizados uma vez por sessão, ao serem abertos (medida real). */
const tidied = new WeakSet();
function tidyOverlap() {
  const p = curP();
  if (tidied.has(p) || mode !== 'editor' || !ws.offsetWidth) return;
  tidied.add(p);
  if (AutoLayout.overlaps(p.nodes.map(n => Object.assign({ x: n.x, y: n.y }, measure(n))))) {
    organizeFlow(true);
    toast('Blocos sobrepostos foram reorganizados automaticamente (Ctrl+Z desfaz).');
  }
}
function portPos(id, port) {
  const p = curP(),
    n = p.nodes.find(x => x.id === id),
    el = els[id];
  if (!n || !el) return null;
  const w = el.offsetWidth,
    h = el.offsetHeight;
  if (port === 'in') return { x: n.x + w * 0.5, y: n.y };
  const dual = port === 'out' && (hasStopPort(n, p) || (!BLOCKS[n.type] && p.edges.some(e => e.from === n.id && e.port === 'stop')));
  const px = dual ? 0.25 : PORTX[port] || 0.5;
  return { x: n.x + w * px, y: n.y + h };
}
function curve(a, b) {
  if (b.y < a.y - 30) {
    const cx = Math.max(a.x, b.x) + 110;
    return `M${a.x} ${a.y}C${cx} ${a.y + 70},${cx} ${b.y - 70},${b.x} ${b.y}`;
  }
  /* laço para trás: contorna pela lateral */ const dy = Math.max(40, Math.abs(b.y - a.y) / 2);
  return `M${a.x} ${a.y}C${a.x} ${a.y + dy},${b.x} ${b.y - dy},${b.x} ${b.y}`;
}
/** Ponto da curva de `curve(a, b)` no parâmetro u (usa os mesmos pontos de controle). */
function curvePt(a, b, u) {
  let c1, c2;
  if (b.y < a.y - 30) {
    const cx = Math.max(a.x, b.x) + 110;
    c1 = [cx, a.y + 70];
    c2 = [cx, b.y - 70];
  } else {
    const dy = Math.max(40, Math.abs(b.y - a.y) / 2);
    c1 = [a.x, a.y + dy];
    c2 = [b.x, b.y - dy];
  }
  const v = 1 - u;
  return {
    x: v * v * v * a.x + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b.x,
    y: v * v * v * a.y + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b.y
  };
}
function drawWires() {
  const p = curP();
  let h = '',
    btn = '';
  for (const e of p.edges) {
    const a = portPos(e.from, e.port),
      b = portPos(e.to, 'in');
    if (!a || !b) continue;
    const d = curve(a, b),
      fn = p.nodes.find(x => x.id === e.from),
      dual = e.port === 'out' && fn && (hasStopPort(fn, p) || (!BLOCKS[fn.type] && p.edges.some(x => x.from === fn.id && x.port === 'stop'))),
      cl = e.port === 'true' ? 't' : e.port === 'false' ? 'f' : e.port === 'stop' ? 's' : dual ? 'o' : '',
      mk = cl === 's' ? 'arr-s' : cl === 'o' ? 'arr-o' : 'arr';
    h += `<path class="wire ${cl}${ed.edgeSel.has(e.id) ? ' sel' : ''}${ed.insE === e.id ? ' ins' : ''}" data-e="${e.id}" d="${d}" marker-end="url(#${mk})"/><path class="hit" data-id="${e.id}" d="${d}"/>`;
    if (ed.edgeSel.size === 1 && !ed.sel.size && ed.edgeSel.has(e.id)) {
      const q = curvePt(a, b, 0.4);
      btn = `<g class="edel" data-id="${e.id}" transform="translate(${q.x} ${q.y}) scale(${1 / ed.view.k})"><title>Excluir conexão (Delete)</title><circle r="11"/><text text-anchor="middle" dy="4">✕</text></g>`;
      const q2 = curvePt(a, b, 0.6);
      btn += `<g class="eins" transform="translate(${q2.x} ${q2.y}) scale(${1 / ed.view.k})"><title>Inserir bloco nesta conexão: clique em um bloco da paleta</title><circle r="11"/><text text-anchor="middle" dy="4">＋</text></g>`;
    }
    if (ed.insE === e.id) {
      const q3 = curvePt(a, b, 0.5);
      btn += `<g class="elab" transform="translate(${q3.x} ${q3.y - 26} ) scale(${1 / ed.view.k})"><rect x="-58" y="-11" width="116" height="22" rx="11"/><text text-anchor="middle" dy="4">Inserir aqui</text></g>`;
    }
  } // botão com tamanho fixo na tela (contra-escala do zoom)
  wg.innerHTML = h + btn;
}
function refreshSel() {
  for (const id in els) els[id].classList.toggle('sel', ed.sel.has(id));
  ws.classList.toggle('area', ed.multi && ed.area);
  drawWires();
  renderProps();
  placeActions();
} // redesenha as linhas: destaque e botão ✕ da conexão selecionada
function renderProblems() {
  const p = curP();
  ed.issues = validate(p);
  const box = $('#prob');
  const errs = ed.issues.filter(i => i.lvl === 'error').length,
    ws2 = ed.issues.length - errs;
  for (const id in els) {
    els[id].classList.remove('err', 'warn');
  }
  ed.issues.forEach(i => {
    if (i.node && els[i.node]) {
      if (i.lvl === 'error') els[i.node].classList.add('err');
      else if (!els[i.node].classList.contains('err')) els[i.node].classList.add('warn');
    }
  });
  box.innerHTML =
    `<b>Problemas</b> <small>(${errs} erro(s), ${ws2} aviso(s))</small>` +
    (ed.issues.length
      ? ed.issues
          .map(
            (i, k) =>
              `<div class="is ${i.lvl}" data-k="${k}">${i.lvl === 'error' ? '⛔' : '⚠'} ${i.msg}${i.fix ? `<small>${i.fix}</small>` : ''}</div>`
          )
          .join('')
      : '<div class="is ok">✔ Programa válido.</div>') +
    `<details class="mcat"><summary>Dicas</summary><div class="mcb">Arraste a bolinha inferior de um bloco até outro para ligar. Ctrl+clique marca/desmarca blocos e conexões; Ctrl+arrastar seleciona em área (Shift+arrastar também, só blocos); botão direito abre o menu do bloco. No toque: segure um bloco (ou área vazia) para ativar a seleção múltipla; o botão ▭ Área seleciona por retângulo e Cancelar encerra. Del exclui, Ctrl+D duplica, Ctrl+C/V copia/cola, Ctrl+Z/Y desfaz/refaz. Com um bloco selecionado, clicar num bloco da paleta cria-o logo abaixo, já ligado à saída livre; com uma conexão selecionada (botão ＋), o bloco é inserido no meio dela; arrastar um bloco solto sobre uma linha também o encaixa. O programa só executa sem erros e recomeça no Início ao terminar.</div></details>`;
}
function renderPalette() {
  const p = curP(),
    cx = p.ctx === 'tower' ? 't' : 'r';
  let h = '';
  /* Separação da biblioteca de Torre: "Torre — defesa" não lista blocos de produção (cat 'prod'); "Torre — produção" não lista os blocos
     exclusivos de Torre de percepção/combate (ctx 't' fora de 'prod': Detectar, Alcance/LOS, Atacar). Blocos compartilhados (fluxo, condições) aparecem nos dois.
     Filtro apenas visual: programas já salvos com blocos "fora de lugar" continuam válidos e executam normalmente. */
  const scoped = b => p.ctx !== 'tower' || (ed.key === 'towerGun' ? b.cat !== 'prod' : !(b.ctx === 't' && b.cat !== 'prod'));
  for (const c in CATS) {
    const items = Object.entries(BLOCKS).filter(
      ([k, b]) => b.cat === c && b.ctx.includes(cx) && scoped(b) && k !== 'start' && !lockedBlock(k)
    );
    if (!items.length) continue;
    h +=
      `<h4>${CATS[c]}</h4>` +
      items
        .map(
          ([k, b]) =>
            `<div class="pi c-${c}" draggable="true" data-t="${k}" title="${b.label}${b.desc ? ' — ' + b.desc : ''}"><span class="bi">${blockIco(k)}</span><span class="pt"><b>${BLOCK_SHORT[k] || b.label}</b><small>${b.desc || ''}</small></span></div>`
        )
        .join('');
  }
  // Bloqueados: um grupo único, sem categoria, nome ou descrição (nada revela a função); não arrastáveis.
  const nl = Object.entries(BLOCKS).filter(([k, b]) => k !== 'start' && b.ctx.includes(cx) && scoped(b) && lockedBlock(k)).length;
  if (nl)
    h +=
      '<h4>Bloqueados</h4>' +
      `<div class="pi lock" title="Bloqueado"><span class="bi">${ico('lock')}</span><span class="pt"><b>Bloqueado</b></span></div>`.repeat(
        nl
      );
  $('#pal').innerHTML = h;
}
/** Posição livre para um bloco novo (não sobrepõe os existentes; prefere a área visível). Altura estimada: o bloco ainda não foi desenhado. */
function spotFor(type, x, y) {
  const p = curP(),
    dp = defParams(type);
  let h = 46;
  for (const s of BLOCKS[type].params || []) if (paramOn(s, dp)) h += s.t === 'bands' ? 96 : 26;
  if (BLOCKS[type].stops && curP().ctx === 'robot') h += 24 + 20 * stopInit(type).length;
  if (BLOCKS[type].kind === 'cond' || (BLOCKS[type].stops && curP().ctx === 'robot' && stopInit(type).length)) h += 26;
  const R = p.nodes.map(n => {
      const el = els[n.id];
      return { x: n.x, y: n.y, w: el ? el.offsetWidth : 216, h: el ? el.offsetHeight : 120 };
    }),
    r = ws.getBoundingClientRect(),
    a = toWorld(r.left, r.top),
    b = toWorld(r.right, r.bottom);
  return FreeSpot.find(x, y, 216, h, R, { x0: a.x, y0: a.y, x1: b.x, y1: b.y });
}
/** Insere o bloco `nid` no meio da conexão `eid` (A→B vira A→nid→B). Bloco condicional continua a partir da saída Verdadeiro (a saída Falso fica livre).
    Opera sobre o programa dentro de uma mutação já aberta (um único passo de desfazer). */
function spliceEdge(p, eid, nid) {
  const e = p.edges.find(x => x.id === eid),
    n = p.nodes.find(x => x.id === nid),
    b = n && BLOCKS[n.type];
  if (!e || !n || !b) return false;
  p.edges = p.edges.filter(x => x.id !== eid);
  p.edges.push(
    { id: 'e' + p.nextE++, from: e.from, port: e.port, to: nid },
    { id: 'e' + p.nextE++, from: nid, port: b.kind === 'cond' ? 'true' : 'out', to: e.to }
  );
  return true;
}
/** Bloco novo pode ser encaixado no meio de uma conexão: precisa de entrada e de ao menos uma saída (Reiniciar Ciclo não tem saída). */
const spliceable = t => !!BLOCKS[t] && t !== 'start' && BLOCKS[t].kind !== 'jump';
/** Primeira saída livre (sem conexão) do bloco: Verdadeiro, depois Falso nas condições; `out` nos demais. null se não houver (Reiniciar Ciclo, bloqueado, desconhecido ou saída já ocupada). */
function freePort(n) {
  const b = BLOCKS[n.type], p = curP();
  if (!b || lockedBlock(n.type) || b.kind === 'jump') return null;
  const pts = b.kind === 'cond' ? ['true', 'false'] : hasStopPort(n, p) ? ['out', 'stop'] : ['out'];
  return pts.find(pt => !p.edges.some(e => e.from === n.id && e.port === pt)) || null;
}
/** `link`: { from, port } liga a saída livre ao bloco novo; { edge } encaixa o bloco novo no meio da conexão. Tudo na mesma mutação (um passo de desfazer). */
function addNode(type, x, y, link) {
  if (lockedBlock(type)) return toast('Bloco bloqueado: ainda não foi liberado.', true); // defesa extra: palette, arrastar e clicar já não oferecem blocos bloqueados
  {
    const s = spotFor(type, x, y);
    x = s.x;
    y = s.y;
  }
  let nid = null;
  mutate(p => {
    let id;
    do {
      id = 'n' + p.nextId++;
    } while (p.nodes.some(n => n.id === id));
    const np = defParams(type);
    if (BLOCKS[type].stops && p.ctx === 'robot') np.stops = stopInit(type);
    p.nodes.push({ id, type, x: Math.round(x), y: Math.round(y), p: np });
    ed.sel = new Set([id]);
    ed.flash = new Set([id]);
    nid = id; // ed.flash: pulso aplicado na renderização
    if (link && link.edge) spliceEdge(p, link.edge, id);
    else if (link && link.from) {
      p.edges = p.edges.filter(e => !(e.from === link.from && e.port === link.port));
      p.edges.push({ id: 'e' + p.nextE++, from: link.from, port: link.port, to: id });
    }
  });
  return nid;
}
/** Clique na paleta. Prioridade: (1) conexão selecionada → insere no meio dela; (2) um bloco selecionado com saída livre → cria logo abaixo e liga (o novo fica selecionado, permitindo encadear);
    (3) caso contrário, adiciona no centro da área visível, sem ligação. */
function paletteAdd(type) {
  const r = ws.getBoundingClientRect(),
    c = toWorld(r.left + r.width / 2, r.top + r.height / 2),
    p = curP();
  let id = null;
  if (ed.edgeSel.size === 1 && !ed.sel.size) {
    const e = p.edges.find(x => x.id === [...ed.edgeSel][0]);
    if (e) {
      if (!spliceable(type)) return toast('Este bloco não possui saída e não pode ser inserido no meio de uma conexão.', true);
      const a = portPos(e.from, e.port),
        b = portPos(e.to, 'in');
      id = a && b ? addNode(type, (a.x + b.x) / 2 - 98, (a.y + b.y) / 2 - 30, { edge: e.id }) : null;
      if (id) {
        focusNode(id);
        toast('Bloco inserido na conexão.');
        return;
      }
    }
  } else if (ed.sel.size === 1 && !ed.edgeSel.size) {
    const n = nodeById([...ed.sel][0]),
      el = n && els[n.id],
      pt = n && el ? freePort(n) : null;
    if (pt) {
      const dualOut = pt === 'out' && hasStopPort(n, p);
      const dx = pt === 'true' || dualOut ? -110 : pt === 'false' || pt === 'stop' ? 110 : 0;
      id = addNode(type, n.x + dx, n.y + el.offsetHeight + 70, { from: n.id, port: pt });
      if (id) focusNode(id);
      return;
    }
    if (n && n.type !== 'start' && BLOCKS[n.type] && BLOCKS[n.type].kind !== 'jump' && !lockedBlock(n.type))
      toast('A saída do bloco selecionado já está ligada: bloco adicionado sem ligação.');
  }
  id = addNode(type, c.x - 98, c.y - 30);
  if (id) focusNode(id);
}
/** Centraliza a vista no bloco (usado ao adicionar pela paleta, para localizar o bloco novo). */
function focusNode(id) {
  const n = nodeById(id),
    e = els[id],
    r = ws.getBoundingClientRect();
  if (!n || !e) return;
  ed.view.x = r.width / 2 - (n.x + e.offsetWidth / 2) * ed.view.k;
  ed.view.y = r.height / 2 - (n.y + e.offsetHeight / 2) * ed.view.k;
  applyView();
}
function connect(from, port, to) {
  const p = curP(),
    f = p.nodes.find(n => n.id === from),
    t = p.nodes.find(n => n.id === to),
    b = f && BLOCKS[f.type];
  if (!f || !t) return;
  if (from === to) return toast('Um bloco não pode ser ligado a si mesmo.', true);
  if (t.type === 'start') return toast('O bloco Início não possui entrada.', true);
  if (b && b.kind === 'jump') return toast('Reiniciar Ciclo não possui saída.', true);
  if (p.edges.some(e => e.from === from && e.port === port && e.to === to)) return;
  mutate(q => {
    q.edges = q.edges.filter(e => !(e.from === from && e.port === port));
    q.edges.push({ id: 'e' + q.nextE++, from, port, to });
  });
}
/* ---------- ações do bloco selecionado (botões Duplicar/Excluir, atalhos Del e Ctrl+D) ---------- */
const nodeById = id => curP().nodes.find(n => n.id === id);
/** Blocos que a exclusão alcança: o Início é permanente. */
const delIds = () =>
  [...ed.sel].filter(i => {
    const n = nodeById(i);
    return n && n.type !== 'start';
  });
/** Blocos duplicáveis: sem o Início (único por programa) e sem blocos ainda bloqueados para o jogador. */
const dupIds = () =>
  [...ed.sel].filter(i => {
    const n = nodeById(i);
    return n && n.type !== 'start' && !lockedBlock(n.type);
  });
/** Posiciona a barra de ações (coordenadas de tela do #ws; tamanho constante em qualquer zoom). Sem seleção e sem modo múltiplo, oculta.
    A caixa da seleção inclui blocos e conexões; no modo compacto a barra sai da frente dela (ver NodeActions). */
function placeActions() {
  const ids = [...ed.sel].filter(i => els[i] && nodeById(i)),
    eids = [...ed.edgeSel];
  if (!ids.length && !eids.length && !ed.multi) return nact.update(null);
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  const k = ed.view.k;
  const grow = (a, b, c, d) => {
    x0 = Math.min(x0, a);
    y0 = Math.min(y0, b);
    x1 = Math.max(x1, c);
    y1 = Math.max(y1, d);
  };
  ids.forEach(i => {
    const n = nodeById(i),
      e = els[i];
    grow(n.x, n.y, n.x + e.offsetWidth, n.y + e.offsetHeight);
  });
  eids.forEach(id => {
    const w = wg.querySelector(`.hit[data-id="${id}"]`);
    if (w) {
      const q = w.getBBox();
      grow(q.x, q.y, q.x + q.width, q.y + q.height);
    }
  });
  const has = x1 > -1e9,
    wr = ws.getBoundingClientRect(),
    zf = $('#zfab'),
    nd = delIds().length,
    nu = dupIds().length;
  let top = 4,
    left = 190,
    rect = null;
  if (has) {
    top = ed.view.y + y0 * k - 40;
    if (top < 4) top = ed.view.y + y1 * k + 10; // sem espaço acima: apresenta abaixo da seleção
    left = clamp(ed.view.x + x1 * k, 0, Math.max(0, ws.clientWidth - 6));
    rect = {
      left: wr.left + ed.view.x + x0 * k,
      right: wr.left + ed.view.x + x1 * k,
      top: wr.top + ed.view.y + y0 * k,
      bottom: wr.top + ed.view.y + y1 * k
    };
  }
  nact.update({
    left,
    top,
    rect,
    view: { left: wr.left, top: wr.top, right: wr.right - (zf && getComputedStyle(zf).display !== 'none' ? 62 : 0), bottom: wr.bottom },
    count: ids.length + eids.length,
    canDel: nd > 0 || eids.length > 0,
    canDup: nu > 0,
    canCopy: nu > 0,
    canPaste: pasteable().length > 0,
    canCancel: true,
    canArea: ed.multi,
    area: ed.area,
    delTip:
      nd || eids.length
        ? 'Excluir a seleção (Del). Os blocos ligados às conexões excluídas são mantidos.'
        : 'O bloco Início não pode ser excluído.',
    dupTip: nu ? 'Duplicar (Ctrl+D)' : 'Este bloco não pode ser duplicado.'
  });
}
/** Exclui blocos e conexões selecionados: as conexões que tocam blocos excluídos saem junto; conexões selecionadas excluídas isoladamente preservam os blocos ligados.
    Demais conexões permanecem. Uma única entrada no histórico de desfazer. */
function delSel() {
  const ids = delIds(),
    eids = [...ed.edgeSel].filter(id => curP().edges.some(e => e.id === id));
  if (!ids.length && !eids.length) {
    if (ed.sel.size) toast('O bloco Início não pode ser removido.', true);
    return;
  }
  mutate(p => {
    p.nodes = p.nodes.filter(n => !ids.includes(n.id));
    p.edges = p.edges.filter(e => !eids.includes(e.id) && !ids.includes(e.from) && !ids.includes(e.to));
    // Parâmetro que referencia bloco (ex.: destino de "Reiniciar Ciclo") não pode ficar pendente: volta ao Início, destino sempre válido.
    p.nodes.forEach(n =>
      ((BLOCKS[n.type] && BLOCKS[n.type].params) || []).forEach(s => {
        if (s.t === 'node' && ids.includes(n.p[s.k])) n.p[s.k] = 'start';
      })
    );
    ed.sel.clear();
    ed.selEdge = null;
  });
  toast(
    [
      ids.length ? (ids.length > 1 ? `${ids.length} blocos` : 'Bloco') : '',
      eids.length ? (eids.length > 1 ? `${eids.length} conexões` : 'Conexão') : ''
    ]
      .filter(Boolean)
      .join(' e ') + ' excluído(s).'
  );
}
/** Encerra a seleção: limpa blocos/conexões e sai do modo de seleção múltipla (toque). */
function cancelSel() {
  ed.sel.clear();
  ed.selEdge = null;
  ed.multi = ed.area = false;
  refreshSel();
}
function toggleArea() {
  ed.area = !ed.area;
  refreshSel();
  toast(ed.area ? 'Arraste em área vazia para desenhar o retângulo de seleção.' : 'Arrastar volta a mover a tela.');
}
/** Bloco copiável/colável neste programa: existe, não é o Início, está liberado e pertence ao contexto (torre ou robô). Robô/arma ainda bloqueado ao jogador não é colado (mesma regra da biblioteca). */
function pasteOk(n) {
  const b = BLOCKS[n.type];
  if (!b || n.type === 'start' || lockedBlock(n.type) || !b.ctx.includes(curP().ctx === 'tower' ? 't' : 'r')) return false;
  return !(
    ed.team === 'player' &&
    n.type === 'spawn' &&
    CONTENT.rules.robotLocked('player', n.p.cls, n.p.cls === 'gun' ? n.p.variant : undefined)
  );
}
const pasteable = () => {
  const c = MultiSel.clip.prog;
  return c ? c.nodes.filter(pasteOk) : [];
};
/** Copia os blocos selecionados (e as conexões entre eles) para a área de transferência interna; não altera o programa. */
function copySel() {
  const ids = dupIds();
  if (!ids.length) {
    toast('Nada para copiar: o bloco Início não pode ser copiado.', true);
    return;
  }
  const set = new Set(ids),
    cl = o => JSON.parse(JSON.stringify(o));
  MultiSel.clip.prog = {
    src: ed.team + ':' + ed.key,
    nodes: ids.map(i => cl(nodeById(i))),
    edges: curP()
      .edges.filter(e => set.has(e.from) && set.has(e.to))
      .map(cl)
  };
  toast(ids.length > 1 ? `${ids.length} blocos copiados.` : 'Bloco copiado.');
  placeActions();
}
/** Cola os blocos copiados no centro da área visível (deslocados se coincidirem com blocos existentes), com ids novos e as conexões internas.
    Parâmetro que aponta para outro bloco: dentro do grupo aponta para a cópia; fora dele só é mantido ao colar no mesmo programa (e se o alvo ainda existe), senão volta ao Início. */
function pasteSel() {
  const c = MultiSel.clip.prog,
    src = pasteable();
  if (!c) return;
  if (!src.length) {
    toast('Nenhum dos blocos copiados pode ser colado neste programa.', true);
    return;
  }
  const k = ed.view.k,
    view = { x0: -ed.view.x / k, y0: -ed.view.y / k, x1: (ws.clientWidth - ed.view.x) / k, y1: (ws.clientHeight - ed.view.y) / k },
    same = c.src === ed.team + ':' + ed.key;
  const off = MultiSel.pasteOffset(
    src.map(n => ({ x: n.x, y: n.y, w: 216, h: 80 })),
    view,
    curP().nodes.map(n => ({ x: n.x, y: n.y }))
  );
  mutate(p => {
    const map = {};
    src.forEach(o => {
      let id;
      do {
        id = 'n' + p.nextId++;
      } while (p.nodes.some(n => n.id === id));
      map[o.id] = id;
      p.nodes.push({ id, type: o.type, x: o.x + off.dx, y: o.y + off.dy, p: JSON.parse(JSON.stringify(o.p)) });
    });
    Object.values(map).forEach(nid => {
      const n = p.nodes.find(x => x.id === nid);
      ((BLOCKS[n.type] || {}).params || []).forEach(s => {
        if (s.t === 'node') {
          const t = n.p[s.k];
          n.p[s.k] = map[t] || (same && t !== 'start' && p.nodes.some(x => x.id === t) ? t : 'start');
        }
      });
    });
    c.edges
      .filter(e => map[e.from] && map[e.to])
      .forEach(e => p.edges.push({ id: 'e' + p.nextE++, from: map[e.from], port: e.port, to: map[e.to] }));
    ed.sel = new Set(Object.values(map));
    ed.selEdge = null;
    ed.flash = new Set(ed.sel);
  });
  toast(
    src.length > 1
      ? `${src.length} blocos colados.`
      : 'Bloco colado.' + (src.length < c.nodes.length ? ` ${c.nodes.length - src.length} não puderam ser colados neste programa.` : '')
  );
}
/** Duplica os blocos selecionados como instâncias independentes (parâmetros copiados por valor, ids novos). Mantém só as conexões
    entre os próprios blocos copiados; nada é ligado ao restante do fluxo, que continua intacto. */
function dupSel() {
  const ids = dupIds();
  if (!ids.length) {
    if (ed.sel.size) toast('Este bloco não pode ser duplicado.', true);
    return;
  }
  const made = [];
  mutate(p => {
    const map = {};
    ids.forEach(i => {
      const o = p.nodes.find(n => n.id === i);
      let id;
      do {
        id = 'n' + p.nextId++;
      } while (p.nodes.some(n => n.id === id));
      map[i] = id;
      p.nodes.push({ id, type: o.type, x: o.x + 30, y: o.y + 30, p: JSON.parse(JSON.stringify(o.p)) });
    });
    // Destino de "Reiniciar Ciclo" dentro do grupo copiado aponta para a cópia; destinos fora do grupo (ou o Início) são mantidos.
    Object.values(map).forEach(nid => {
      const n = p.nodes.find(x => x.id === nid);
      ((BLOCKS[n.type] || {}).params || []).forEach(s => {
        if (s.t === 'node' && map[n.p[s.k]]) n.p[s.k] = map[n.p[s.k]];
      });
    });
    p.edges
      .filter(e => map[e.from] && map[e.to])
      .forEach(e => p.edges.push({ id: 'e' + p.nextE++, from: map[e.from], port: e.port, to: map[e.to] }));
    ed.sel = new Set(Object.values(map));
    ed.selEdge = null;
    ed.flash = new Set(ed.sel);
    made.push(...ed.sel);
  });
  toast(made.length > 1 ? `${made.length} blocos duplicados.` : 'Bloco duplicado.');
}
