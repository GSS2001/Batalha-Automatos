'use strict';
/* ===================== ARENA ===================== */
/** kind: 'manual' = o jogador reiniciou/tentou de novo (aplica a regra de persistência "ao reiniciar" da campanha); omitido = início/saída de nível ou ferramentas. */
function restart(kind) {
  CONTENT.campaign.onRestart(kind);
  newWorld();
  selUnit = null;
  selTower = false;
  selTw = null;
  acc = 0;
  $('#over').style.display = 'none';
  syncCtl();
}
$('#btnRestart').onclick = () => restart('manual');
$('#btnAgain').onclick = () => restart('manual');
$('#btnNext').onclick = () => {
  const a = CONTENT.levels.active(),
    rec = CONTENT.levels.recording(),
    md = CONTENT.modes.activeId(),
    n = a && CONTENT.progress.nextAfterWin(a);
  if (n) playLevel(n, rec, md);
};
/* Volta ao contexto de origem do nível: campanha -> tela de níveis; Modo Livre e Modo Personalizado -> sua área (o personalizado, já no modo de origem); demais -> Central. */
const levelKind = () => {
  const c = CONTENT.levels.categoryOf(CONTENT.levels.active());
  return c ? c.kind : null;
};
$('#btnMenu').onclick = () => {
  const k = levelKind(),
    md = CONTENT.modes.activeId();
  exitLevel();
  if (k === 'campaign') setMode('levelmenu');
  else HOME.open(k === 'free' || k === 'custom' ? k : null, md);
};
/* Estado da simulação: 'idle' (não iniciada) | 'running' | 'paused' | 'over'. W.started marca o 1º início da partida atual (newWorld cria W novo, então reinicia em falso). */
const runState = () => (W.over ? 'over' : !W.started ? 'idle' : W.paused ? 'paused' : 'running');
let lastRS = '';
/** Atualiza TODOS os botões .runbtn (Arena e Editor) e o aviso do Editor a partir do estado real; um único ponto evita controles divergentes. */
function syncCtl() {
  const s = (lastRS = runState()),
    run = s === 'running';
  document.querySelectorAll('.runbtn').forEach(b => {
    b.textContent = run ? '⏸ Pausar' : '▶ Iniciar';
    b.classList.toggle('stop', run);
    b.classList.toggle('go', !run);
    b.disabled = s === 'over';
  });
  const rt = $('#edRunTxt');
  if (rt) {
    rt.textContent = { idle: 'Não iniciada', running: 'Em andamento', paused: 'Pausado', over: 'Encerrada' }[s];
    rt.dataset.s = s;
  } // indicador sob o botão do editor
  document.querySelectorAll('.spd').forEach(b => b.classList.toggle('on', +b.dataset.s === speed));
}
/** Chamado a cada quadro: reflete mudanças de estado ocorridas fora dos botões (ex.: fim da partida) sem reescrever o DOM à toa. */
const syncRun = () => {
  if (runState() !== lastRS) syncCtl();
};
/** Botão único: iniciar/retomar (sem reiniciar a partida; só zera o acumulador de tempo) ou pausar. */
function toggleRun() {
  const s = runState();
  if (s === 'over') return;
  if (CONTENT.campaign.pauseLocked()) {
    toast('Leia a mensagem e clique em Próximo para continuar.', true);
    return;
  }
  if (s === 'running') W.paused = true;
  else {
    W.started = true;
    W.paused = false;
    acc = 0;
    last = performance.now();
  }
  syncCtl();
}
$('#btnRun').onclick = $('#bTest').onclick = toggleRun;
document.querySelectorAll('.spd').forEach(
  b =>
    (b.onclick = () => {
      speed = +b.dataset.s;
      syncCtl();
    })
);
/** Seleção por toque/clique simples (arrastos pertencem à câmera). O raio de captura tem um mínimo em pixels de tela para continuar fácil de acertar com a câmera afastada. */
function pickAt(ev) {
  const { x, y } = CAM.toWorld(ev),
    k = 1 / (PX * CAM.z());
  let best = null,
    bd = Math.max(1.2, 16 * k);
  for (const u of W.units) {
    const d = Math.hypot(u.x - x, u.y - y);
    if (d < bd) {
      bd = d;
      best = u;
    }
  }
  selUnit = best;
  selTw = null;
  if (!best)
    for (const tm of TEAMS) {
      const T = W.towers[tm];
      if (Math.hypot(T.x - x, T.y - y) < T.radius + Math.max(0.4, 8 * k)) {
        selTw = tm;
        break;
      }
    }
  selTower = selTw === 'player' && CONTENT.levels.manualProd(); // o painel de produção segue a regra de produção manual; o Inspetor da Torre aparece sempre
  if (selTower) renderProd(true);
}
CAM.onTap = pickAt;
const PROD = [['sword'], ['shield'], ['shotgun'], ['gun', 'pistol'], ['gun', 'mg'], ['sniper'], ['devastator']],
  ICO = { sword: '🗡️', shield: '🛡️', shotgun: '💥', gun: '🔫', sniper: '🎯', devastator: '🚀' };
let prodSig = '';
function renderProd(force) {
  if (selTower && !CONTENT.levels.manualProd()) selTower = false; // o nível pode ser trocado/editado com a Torre selecionada
  const box = $('#prodBox');
  box.style.display = selTower ? 'block' : 'none';
  if (!selTower) return;
  const T = W.towers.player,
    sig = T.res + '|' + W.paused + '|' + T.queue.length + '|' + W.over;
  if (!force && sig === prodSig) return;
  prodSig = sig;
  $('#prodList').innerHTML = PROD.map(([c, v], i) => {
    const cf = makeCfg(c, v, 'player'),
      why = CONTENT.rules.blockReason('player', c, v),
      ok = T.res >= cf.cost && !W.over && !why && !loadoutIssue(weaponIdOf(c, v)),
      lk = why === 'blocked';
    if (lk)
      return `<div class="pc off"><div class="pv" style="background:#586079">${ico('lock')}</div><div class="nm"><b>Bloqueado</b></div><button data-i="${i}" disabled>Bloqueado</button></div>`; // sem nome, ícone nem custo
    return `<div class="pc ${ok ? '' : 'off'}" title="${costBreakdown(cf)}"><div class="pv" style="background:${cf.color}">${clsIco(c, v)}</div><div class="nm"><b>${cf.short}${cf.vname ? ' · ' + cf.vname : ''}</b><br><span style="color:var(--mu)">Custo: ${cf.cost}</span></div><button data-i="${i}" ${ok ? '' : 'disabled'}>${why === 'blocked' ? 'Bloqueado' : why === 'max' ? 'Limite' : 'Produzir (' + cf.cost + ')'}</button></div>`;
  }).join('');
  $('#prodNote').textContent = W.paused
    ? 'Simulação pausada: a unidade entra na fila e só é criada ao iniciar.'
    : 'Recursos: ' + Math.floor(T.res);
  $('#prodList')
    .querySelectorAll('button')
    .forEach(
      b =>
        (b.onclick = () => {
          const [c, v] = PROD[+b.dataset.i],
            r = enqueueUnit(W.towers.player, c, v, true);
          if (r !== 'ok')
            toast(
              {
                nores: 'Recursos insuficientes.',
                queue: 'Fila de produção cheia.',
                invalid: 'Programa do robô inválido.',
                blocked: 'Robô bloqueado neste modo.',
                equip: 'Equipamento incompatível (mãos ou autorização).',
                aioff: 'Produção desligada neste modo.',
                campoff: 'Produção desativada pela missão.',
                manualoff: 'Produção manual desativada neste nível.',
                max: 'Limite máximo atingido.',
                over: 'Partida encerrada.'
              }[r],
              true
            );
          renderProd(true);
        })
    );
}
function stateTxt(u) {
  const a = u.ag.act;
  return a ? BLOCKS[a.type].label : 'avaliando';
}
/** Quantidade de robôs produzidos por classe (mesma contagem de T.spawned de antes), como ícone + número. Os ícones são sempre os da classe, mesmo bloqueada. Só reescreve o DOM se mudar. */
const CLS_ICO = { sword: '⚔️', shield: '🛡️', shotgun: '💥', gun: '🔫', sniper: '🎯', devastator: '🚀' },
  cntSig = {};
function renderCnt(t, T) {
  const h = CLS_KEYS.map(c => {
    const n = T.spawned[c] || 0;
    return `<span class="cn${n ? '' : ' z'}" title="${CLS_UI[c].name}: ${n}"><i>${clsIco(c)}</i><b>${n}</b></span>`;
  }).join('');
  if (cntSig[t] !== h) {
    cntSig[t] = h;
    $('#cnt-' + t).innerHTML = h;
  }
}
/** HUD a cada quadro: elementos buscados uma única vez e texto/estilo gravados só quando o valor muda (evita reflow sem necessidade). */
const _hudEl = {};
let _overSig = '';
function hudSet(id, v, css) {
  const e = _hudEl[id] || (_hudEl[id] = document.getElementById(id));
  if (e._v === v) return;
  e._v = v;
  if (css) e.style.width = v;
  else e.textContent = v;
}
function updHud() {
  TEAMS.forEach(t => {
    const T = W.towers[t];
    hudSet('hp-' + t, (T.hp / T.maxHp) * 100 + '%', true);
    hudSet('hpt-' + t, `Vida ${Math.ceil(T.hp)}/${T.maxHp}`);
    hudSet('res-' + t, `${Math.floor(T.res)}/${effEcon(T).max}`);
    hudSet('st-' + t, `Gasto ${T.spent} · Fila ${T.queue.length}`);
    renderCnt(t, T);
  });
  const hd = CONTENT.modes.hud(),
    cd = hd && hd.clock !== null,
    s = cd ? Math.ceil(hd.clock) : Math.floor(W.time);
  hudSet('clock', (cd ? '⏱ ' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
  hudSet('lvname', CONTENT.levels.active() ? CONTENT.levels.activeName() + (hd ? ' [' + hd.name + ']' : '') : 'Partida livre');
  hudSet(
    'state',
    { idle: 'Não iniciada', running: 'Em andamento', paused: 'Pausada', over: 'Encerrada' }[runState()] +
      (hd && hd.text ? ' · ' + hd.text : '')
  );
  const al = [];
  TEAMS.forEach(t => {
    if (W.towers[t].err) al.push(`Programa da Torre ${t === 'player' ? 'aliada' : 'inimiga'} inválido: ${W.towers[t].err}`);
  });
  CLS_KEYS.forEach(c => {
    const cp = compiled(PROGS.player[c]);
    if (!cp.valid) al.push(`Programa "${CONFIG.classes[c].short}" inválido: ${cp.issues.find(i => i.lvl === 'error').msg}`);
  });
  const h = al.map(a => `<div>⚠ ${a}</div>`).join('');
  if ($('#alerts').innerHTML !== h) $('#alerts').innerHTML = h;
  if (!W.over) _overSig = '';
  else {
    const win = W.winner === 'player',
      act = CONTENT.levels.active(),
      nx = act && win ? CONTENT.progress.nextAfterWin(act) : null;
    const sig = [win, act, nx, levelKind(), CONTENT.levels.recording(), CONTENT.progress.current()].join('|');
    if (sig === _overSig) return;
    _overSig = sig; // tela de fim já montada: não reescreve a cada quadro
    $('#over').style.display = 'flex';
    $('#overTxt').textContent = win
      ? act && CONTENT.levels.recording() && !CONTENT.progress.current()
        ? '🏆 CAMPANHA CONCLUÍDA'
        : '🏆 VITÓRIA'
      : '💀 DERROTA';
    $('#btnAgain').textContent = act ? (win ? '↻ Repetir nível' : '↻ Tentar de novo') : 'Jogar novamente';
    $('#btnNext').style.display = nx ? '' : 'none';
    $('#btnMenu').style.display = act ? '' : 'none';
    $('#btnMenu').textContent = levelKind() === 'campaign' ? '☰ Menu de níveis' : '← Voltar';
  }
}
let lastLogN = -1,
  lastInsp = 0;
function updSide(now) {
  if (W.log.length !== lastLogN || now - lastInsp > 5000) {
    lastLogN = W.log.length;
    $('#log').innerHTML = W.log
      .slice(-40)
      .reverse()
      .map(l => `<div class="${l.cls}">[${Math.floor(l.t)}s] ${l.msg}</div>`)
      .join('');
  }
  if (now - lastInsp < 120) return;
  lastInsp = now;
  const el = $('#insp'),
    u = selUnit;
  if ((!u || !u.alive) && !selTw) miniPause();
  if ((!u || !u.alive) && selTw) {
    const T = W.towers[selTw],
      pc = T.maxHp ? Math.max(0, Math.min(100, (T.hp / T.maxHp) * 100)) : 0,
      showMini = !(selTw === 'enemy' && !enemyEditable()),
      prod = editBtn(selTw, 'tower', 'Editar programação · produção'),
      def = editBtn(selTw, 'towerGun', 'Editar programação · defesa'),
      w = towerMiniSel(selTw),
      selBtns = showMini
        ? `<div class="mfsel">${['ag', 'wag'].filter((k, i) => i === 0 || towerDefOk(selTw)).map(k => `<button type="button" class="mfw${w === k ? ' on' : ''}" data-w="${k}">${k === 'ag' ? 'Produção' : 'Defesa'}</button>`).join('')}</div>`
        : '',
      topH = `<div class="ih"><span class="ci ${selTw}">${ico('tower')}</span><div><b>Torre</b><small><em class="tm ${selTw}">${selTw === 'player' ? 'Aliada' : 'Inimiga'}</em></small></div></div>${prod}${def}${selBtns}`,
      botH = `<div class="ib hp" title="Vida"><i style="width:${pc}%"></i><span>${ico('heart')}${Math.ceil(T.hp)}/${T.maxHp}</span></div>
      <div class="ir"><span>${ico('clock')}Recursos</span><b>${Math.floor(T.res)}/${effEcon(T).max}</b></div>
      <div class="ir"><span>${ico('flow')}Fila · gasto</span><b>${T.queue.length} · ${T.spent}</b></div>`;
    inspRender(el, showMini ? 'tw-1' : 'tw-0', topH, '', botH, false);
    miniSync(el, 'tw:' + selTw + ':' + w, T[w], PROGS[selTw] && PROGS[selTw][w === 'ag' ? 'tower' : 'towerGun']);
    return;
  }
  if (!u || !u.alive) {
    inspRender(el, 'none', '<div class="ins0">' + ico('target') + '<span>Clique em um robô na arena</span></div>', '', '', false);
    return;
  }
  const t = u.target,
    ag = u.ag,
    cn = ag.cur && ag.prog && ag.prog.nodes[ag.cur],
    cf = u.cfg,
    cu = CLS_UI[u.cls] || { name: cf.name };
  const lbl = ty => BLOCK_SHORT[ty] || BLOCKS[ty].label;
  const showMini = u.team !== 'enemy' || enemyEditable(); // fluxo do adversário só aparece com o Modo Desenvolvedor (o mini revela a estrutura inteira, não só os últimos blocos)
  const pct = (v, m) => Math.max(0, Math.min(100, m ? (v / m) * 100 : 0));
  const bar = (k, ic, v, m) =>
    `<div class="ib ${k}" title="${k === 'hp' ? 'Vida' : 'Escudo'}"><i style="width:${pct(v, m)}%"></i><span>${ico(ic)}${Math.ceil(v)}/${m}</span></div>`;
  const tgt =
    t && t.alive
      ? (t.kind === 'tower' ? 'Torre' : CLS_UI[t.cls].name + ' #' + t.id) + ' · ' + Math.max(0, edgeDist(u, t)).toFixed(1) + ' m'
      : 'nenhum';
  const topH = `<div class="ih"><span class="ci ${u.team}">${clsIco(u.cls, u.variant)}</span><div><b>${cu.name}${cf.vname ? ' · ' + cf.vname : ''}</b><small>#${u.id} · <em class="tm ${u.team}">${u.team === 'player' ? 'Aliado' : 'Inimigo'}</em></small></div></div>
  ${editBtn(u.team, u.cls)}${progUpdateAvailable(u) ? `<button type="button" class="ied iupd" title="Aplica a versão mais recente do programa da classe; o restante do robô é mantido">${ico('flow')}Atualizar programa</button>` : ''}
  ${bar('hp', 'heart', u.hp, u.maxHp)}${u.maxShield ? bar('sh', 'shield', u.shield, u.maxShield) : ''}
  <div class="ir"><span>${ico('target')}Alvo</span><b>${tgt}</b></div>
  <div class="ir"><span>${ico('clock')}Estado</span><b>${stateTxt(u)}${u.defending ? ' (defendendo)' : ''}</b></div>`;
  const midH = `<div class="ifh">${ico('flow')}<b>${ag.prog ? ag.prog.id + ' v' + ag.prog.version : '—'}</b></div>
    <div class="ifc">${cn ? blockIco(cn.type) + '<b>' + lbl(cn.type) + ' #' + cn.id + (BLOCKS[cn.type].kind === 'cond' && ag.lastBr !== undefined ? ' → ' + (ag.lastBr ? 'V' : 'F') : '') + '</b>' : '<b>—</b>'}<small>${ag.act ? 'executando' : 'avaliando'}</small></div>`;
  const botH = `${AREAS.html(u)}
  <details class="mcat" ${inspMore ? 'open' : ''}><summary>Mais detalhes</summary><div class="kv"><span>Dano · alcance</span><span>${cf.dmg}${cf.pellets ? '×' + cf.pellets : ''} · ${cf.range} m · ${cf.cd} s</span><span>Sendo atacado</span><span>${underAttack(u) ? 'sim' : 'não'}${u.dmgT !== null ? ' · há ' + (W.time - u.dmgT).toFixed(1) + ' s' : ''}</span><span>Abates</span><span>${u.kills}</span></div></details>`;
  const ae = document.activeElement,
    typing = ae && ae.matches && ae.matches('input[data-aparam]') && el.contains(ae); // não recria o bloco de áreas enquanto um parâmetro está sendo digitado (perderia o foco)
  inspRender(el, showMini ? 'u-1' : 'u-0', topH, midH, botH, typing);
  miniSync(el, u.id, ag, PROGS[u.team] && PROGS[u.team][u.cls]);
}
/** Atualiza o Inspetor em regiões independentes para que #insMini (e os botões do MiniFlow) nunca sejam removidos do DOM durante os ticks. */
function inspRender(el, modeKey, topH, midH, botH, typing) {
  if (el.dataset.mode !== modeKey) {
    el.dataset.mode = modeKey;
    if (modeKey === 'none') el.innerHTML = '<div class="insp-top" style="display:contents"></div>';
    else if (modeKey === 'tw-1') el.innerHTML = '<div class="insp-top" style="display:contents"></div><div id="insMini"></div><div class="insp-bot" style="display:contents"></div>';
    else if (modeKey === 'tw-0') el.innerHTML = '<div class="insp-top" style="display:contents"></div><div class="insp-bot" style="display:contents"></div>';
    else if (modeKey === 'u-1') el.innerHTML = '<div class="insp-top" style="display:contents"></div><div class="if"><div class="insp-mh" style="display:contents"></div><div id="insMini"></div></div><div class="insp-bot" style="display:contents"></div>';
    else el.innerHTML = '<div class="insp-top" style="display:contents"></div><div class="if"><div class="insp-mh" style="display:contents"></div></div><div class="insp-bot" style="display:contents"></div>';
  }
  const setPart = (sel, h) => { const n = el.querySelector(sel); if (n && n.dataset.h !== h) { n.innerHTML = h; n.dataset.h = h; } };
  setPart('.insp-top', topH);
  setPart('.insp-mh', midH);
  if (!typing) setPart('.insp-bot', botH);
}
/** Mini-fluxograma persistente do Inspetor: o nó é criado uma vez e mantido em #insMini; o desenho só é refeito
    quando muda a unidade ou o programa compilado, e a cada tick apenas classes são atualizadas. */
let _mini = null,
  _miniUnit = null;
function miniSync(el, key, ag, src) {
  // key identifica a origem (unidade ou torre+fluxo); src = programa editável correspondente (geometria opcional)
  const slot = el.querySelector('#insMini');
  if (!slot) {
    if (_mini) _mini.pause();
    return;
  }
  if (!_mini) _mini = MiniFlow.create({ height: 160 });
  if (_mini.el.parentNode !== slot) slot.appendChild(_mini.el);
  if (_miniUnit !== key || _mini.prog !== ag.prog) {
    const reset = _miniUnit !== key;
    _miniUnit = key;
    _mini.setProgram(ag.prog, src, reset);
  } // geometria do editor só vale com a mesma versão (validado em MiniFlow)
  _mini.update(ag);
}
function miniPause() {
  if (_mini) _mini.pause();
  _miniUnit = null;
}
/** Botão "Editar programação" do Inspetor: abre o fluxo do robô/torre no editor. Oculto quando o programa não pode ser editado (robô bloqueado para o jogador; adversário fora do Modo Desenvolvedor). */
function editBtn(team, key, label) {
  if (team === 'enemy' && !enemyEditable()) return '';
  if (
    team === 'player' &&
    (key === 'towerGun'
      ? CONTENT.rules.unavailable('player', 'weapon', 'towerGun')
      : key !== 'tower' && CONTENT.rules.robotLocked('player', key))
  )
    return '';
  return `<button type="button" class="ied" data-team="${team}" data-key="${key}" title="Abrir no editor">${ico('flow')}${label || 'Editar programação'}</button>`;
}
/** Fluxo exibido no mini da Torre: 'ag' (produção) ou 'wag' (defesa). A defesa some quando a arma da Torre está indisponível para o jogador. */
let _twSel = 'ag';
function towerDefOk(tm) {
  return tm !== 'player' || !CONTENT.rules.unavailable('player', 'weapon', 'towerGun');
}
function towerMiniSel(tm) {
  return _twSel === 'wag' && towerDefOk(tm) ? 'wag' : 'ag';
}
$('#insp').addEventListener('change', e => {
  const p = e.target.closest('input[data-aparam]');
  if (p) {
    AREAS.setParam(p);
    lastInsp = 0;
    updSide(performance.now());
  }
}); // ligar/desligar áreas e caminho (preferência do jogador)
/* Ligar/desligar áreas: com o jogo rodando o Inspetor é recriado várias vezes por segundo, e o botão trocado entre o pressionar e o soltar perdia o clique.
   Por isso a troca ocorre ao pressionar (pointerdown); o clique seguinte (ou o acionamento por teclado, sem pointerdown) é tratado sem repetir a troca. */
let areaTog = 0; // nome próprio: toggleArea() já existe em editor-view.js (carregado depois) e sobrescrevia esta função no escopo global
function toggleInspArea(lb) {
  const c = lb.querySelector('input[data-area]');
  if (!c) return;
  const v = !AREAS.isOn(c.dataset.area);
  AREAS.set(c.dataset.area, v);
  c.checked = v;
  lastInsp = 0;
}
$('#insp').addEventListener('pointerdown', e => {
  const lb = e.target.closest('.ial');
  if (lb) {
    areaTog = performance.now();
    toggleInspArea(lb);
  }
});
$('#insp').addEventListener('click', e => {
  const lb = e.target.closest('.ial');
  if (!lb) return;
  e.preventDefault();
  if (performance.now() - areaTog > 700) toggleInspArea(lb);
});
$('#insp').addEventListener('click', e => {
  const up = e.target.closest('.iupd');
  if (up) {
    if (updateUnitProgram(selUnit)) {
      toast('Programa atualizado.');
      lastInsp = 0;
      updSide(performance.now());
    }
    return;
  }
  const b = e.target.closest('.ied');
  if (b) openProgEditor(b.dataset.team, b.dataset.key);
});
$('#bUpdAll').onclick = () => {
  const n = updateAllPrograms();
  toast(n ? `Programação atualizada em ${n} robô(s).` : 'Nenhum robô aliado precisa de atualização.', !n);
  lastInsp = 0;
  updSide(performance.now());
}; // comando geral do Editor de Programação; independente do "Atualizar programa" do Inspetor
/* Seletor Produção/Defesa: troca ao pressionar (o painel é recriado várias vezes por segundo e o clique poderia se perder). */
function pickTowerFlow(e) {
  const b = e.target.closest('.mfw');
  if (!b) return;
  _twSel = b.dataset.w;
  lastInsp = 0;
  updSide(performance.now());
}
$('#insp').addEventListener('pointerdown', pickTowerFlow);
$('#insp').addEventListener('click', pickTowerFlow);
let inspMore = false;
$('#insp').addEventListener('click', e => {
  const sm = e.target.closest('summary');
  if (sm) inspMore = !sm.parentElement.open;
}); // o clique vem antes da troca de estado; o Inspetor é redesenhado várias vezes por segundo e mantém o "Mais detalhes" como o jogador deixou

/* ---------- níveis: iniciar e sair (usado pelo Modo Desenvolvedor e, depois, pela tela de progressão) ---------- */
function playLevel(id, record, modeId) {
  const r = CONTENT.levels.start(id, { record: !!record, mode: modeId });
  if (!r.ok) {
    toast(r.errors[0], true);
    return r;
  }
  restart();
  if (r.warnings && r.warnings.length) toast('IA do nível: ' + r.warnings[0], true);
  return r;
}
function exitLevel() {
  CONTENT.levels.stop();
  restart();
}
