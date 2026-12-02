'use strict';
/* ===================== CAMPANHA: EXECUÇÃO DO FLUXOGRAMA =====================
   Estado da tentativa (R) é recriado a cada newWorld(); o progresso confirmado vive em CONTENT.campaignProgress.
   Modelo de execução: "fichas" (tokens) percorrem os blocos. Verificações e objetivos leem o mundo real
   (posições, W.towers, contadores de eventos emitidos por damage()/spawnUnit); nada é aprovado por clique de botão.
   - Evento = contador acumulado por tentativa; "desde a ativação" subtrai um instantâneo tirado quando o bloco/objetivo ficou ativo.
   - Ação executa no máximo cfg.times vezes por tentativa; a ficha segue adiante mesmo com o limite atingido (sem repetição por condição verdadeira).
   - Reinício: o caminho confirmado (trail) é reaplicado sem esperar. Ações transitórias (gerar, mensagem) não são refeitas;
     ações de estado (torre, área) são; "torre destruída" confirmada é reaplicada ao mundo recriado.
   - Limite de segurança: 25 transições por ficha por passo e 500 visitas por bloco, para impedir laços sem espera. */
(function () {
  const clone = o => JSON.parse(JSON.stringify(o)), CP = () => CONTENT.campaignProgress, CH = CAMPAIGN.CHECKS, NT = CAMPAIGN.NT;
  let R = null;
  const key = (ev, team, cls, tt) => ev + '|' + team + '|' + cls + (tt ? '|' + tt : '');
  const itemKey = it => key(CH[it.type].ev, it.team, it.cls, CH[it.type].ev === 'atkTower' ? it.towerTeam : '');

  /** Chamado pelo combate/economia: atkTower, atkUnit, kill, down. Só conta quando há campanha ativa. */
  function emit(ev, d) { if (!R || W.over) return; for (const c of ['any', d.cls]) { const k = key(ev, d.team, c, d.tteam); R.C[k] = (R.C[k] || 0) + 1; } }

  /* ---- leitura do mundo ---- */
  const unitsOf = (team, cls) => W.units.filter(u => u.alive && u.team === team && (cls === 'any' || u.cls === cls));
  function inRegion(u, it) {
    if (it.where === 'point') return Math.hypot(u.x - it.x, u.y - it.y) <= it.radius;
    const T = W.towers[it.where === 'tower_player' ? 'player' : 'enemy']; return Math.hypot(u.x - T.x, u.y - T.y) - T.radius - u.radius <= it.radius; // distância da borda da torre
  }
  const evCount = (it, base) => (R.C[itemKey(it)] || 0) - (it.scope === 'attempt' ? 0 : (base[itemKey(it)] || 0));
  /** Programa do jogador (PROGS.player[prog]) tem bloco `block` alcançável a partir do Início? Segue as ligações e os saltos de Reiniciar Ciclo (mesma adjacência do validador).
      Resultado memorizado por programa + versão (p.version muda a cada edição): a verificação é reavaliada a cada quadro. */
  const progMemo = new Map();
  function progHasBlock(prog, block) {
    const p = typeof PROGS !== 'undefined' && PROGS.player && PROGS.player[prog]; if (!p || !Array.isArray(p.nodes)) return false;
    const mk = prog + '|' + block, m = progMemo.get(mk); if (m && m.p === p && m.v === p.version) return m.r;
    const byId = {}, adj = {}; p.nodes.forEach(n => { byId[n.id] = n; adj[n.id] = []; });
    p.edges.forEach(e => { if (byId[e.from] && byId[e.to]) adj[e.from].push(e.to); });
    const st = p.nodes.find(n => n.type === 'start'); p.nodes.forEach(n => { if (n.type === 'restart') adj[n.id].push(n.p && n.p.to !== 'start' ? n.p.to : (st ? st.id : null)); });
    let r = false; if (st) { const seen = new Set([st.id]), q = [st.id]; while (q.length && !r) { const id = q.shift(); if (byId[id].type === block) r = true; for (const t of adj[id]) if (t && byId[t] && !seen.has(t)) { seen.add(t); q.push(t); } } }
    progMemo.set(mk, { p, v: p.version, r }); return r;
  }
  /** Estado de conclusão de uma etapa (objetivo, Guia, mensagem ou missão). Retorna null quando o alvo é inválido (verificação incompleta). */
  const stepBusy = new Set(); // proteção contra referências circulares entre condições de Guia (A depende de B e B de A)
  function stepDone(id, obj) {
    const n = id && R.N[id]; if (!n || !CAMPAIGN.STEP_TYPES.includes(n.type)) return null;
    if (obj) return n.type === 'mission' && n.cfg.objectives.some(b => b.id === obj) ? !!R.objDone[id + ':' + obj] : null;
    if (n.type === 'mission') return isDone(id);
    if (R.fin[id]) return true;
    if (n.type === 'message' || n.type === 'check') return false; // sem R.fin: ainda não satisfeita
    if (!R.vis[id] || stepBusy.has(id)) return false; // Guia: visitado e com todas as marcações encerradas (clique, tempo ou condição)
    stepBusy.add(id); try { return R.marks.filter(x => x.node === id).every(x => !markLive(x)); } finally { stepBusy.delete(id); }
  }
  /** Verificação individual com o operador NÃO aplicado. Verificação incompleta (alvo inválido) é sempre falsa, mesmo com NÃO (comportamento seguro). */
  function evalItem(it, base, t0) {
    if (it.type === 'step_state') { const d = stepDone(it.ref, it.obj); if (d === null) return false; return (it.stage === 'pending' ? !d : d) !== (it.not === true); }
    return rawItem(it, base, t0) !== (it.not === true);
  }
  function rawItem(it, base, t0) {
    switch (it.type) {
      case 'at_pos': return unitsOf(it.team, it.cls).filter(u => inRegion(u, it)).length >= it.count;
      case 'at_base': return unitsOf(it.team, it.cls).filter(inRepair).length >= it.count; // base = área de reparo da própria torre
      case 'tower_destroyed': return !W.towers[it.towerTeam].alive;
      case 'time_reached': return (it.relative ? W.time - t0 : W.time) >= it.seconds;
      case 'all_enemies_defeated': return Object.keys(W.towers.enemy.spawned).length > 0 && !W.units.some(u => u.alive && u.team === 'enemy'); // exige que ao menos um inimigo já tenha existido
      case 'missions_done': return isDone(it.mission);
      case 'units_alive': { const n = unitsOf(it.team, it.cls).length; return it.cmp === 'lte' ? n <= it.count : n >= it.count; }
      case 'tower_hp': { const T = W.towers[it.towerTeam], pc = T.maxHp ? Math.max(0, T.hp) / T.maxHp * 100 : 0; return it.cmp === 'gte' ? pc >= it.percent : pc <= it.percent; }
      case 'resources_reached': { const r = W.towers[it.towerTeam].res; return it.cmp === 'lte' ? r <= it.amount : r >= it.amount; }
      case 'availability_is': return (it.state === 'disabled') === availOff(it);
      case 'prog_has_block': return progHasBlock(it.prog, it.block);
      default: return evCount(it, base) >= it.count;
    }
  }
  // Condição sem verificações é falsa (every() em lista vazia seria verdadeiro e liberaria o fluxo por engano)
  const evalCond = (c, base, t0) => !c || !Array.isArray(c.items) || !c.items.length ? false : c.combine === 'any' ? c.items.some(it => evalItem(it, base, t0)) : c.items.every(it => evalItem(it, base, t0));
  /** Texto de progresso (ex.: "1/3") para condição única com contagem. */
  function progText(c, base, t0) {
    if (c.items.length !== 1) return null; const it = c.items[0]; if (!(it.count > 1) || it.not === true) return null;
    const cur = CH[it.type].ev ? evCount(it, base) : (it.type === 'units_alive' ? (it.cmp === 'gte' ? unitsOf(it.team, it.cls).length : null) : it.type === 'at_pos' ? unitsOf(it.team, it.cls).filter(u => inRegion(u, it)).length : it.type === 'at_base' ? unitsOf(it.team, it.cls).filter(inRepair).length : null);
    return cur === null ? null : Math.min(cur, it.count) + '/' + it.count;
  }
  const isDone = id => !!(id && (R.done[id] !== undefined || R.st.missions[id]));
  const note = (text, tone, secs) => { R.msgs.push({ text, tone, until: W.time + secs }); if (R.msgs.length > 5) R.msgs.shift(); };
  /** Pop-up central: fila (R.pq) exibida uma mensagem por vez; o tempo corre em segundos reais (popTick), inclusive com a simulação pausada. Quando ativo no bloco, substitui a nota do painel de objetivos. */
  const popup = (text, tone, secs, title, x) => { R.pq.push(Object.assign({ text, tone, title: title || '', secs: secs > 0 ? secs : 4, mode: 'normal', btn: false, min: false }, x)); if (R.pq.length > 8) R.pq.shift(); };
  const say = (cfg, text, tone, secs, title) => cfg.popup ? popup(text, tone, cfg.popupSeconds, title) : note(text, tone, secs); // title: só o bloco Mensagem informa (o campo "title" da Missão é o nome da missão)

  /* ---- efeitos no mundo ---- */
  function towerDown(team) { if (team !== 'enemy') return; const T = W.towers.enemy; if (T.alive) { T.hp = 0; T.alive = false; } } // reaplicação silenciosa (sem evento, sem fim de partida)
  function openObstacle(i, open) {
    W.openObs = W.openObs || new Set(); if (open) W.openObs.add(i); else W.openObs.delete(i);
    W.grid = buildGrid(); for (const u of W.units) { u.path = null; u.repath = 0; } // obriga os robôs a recalcular rotas
  }
  /** Posição de surgimento do bloco: null = torre do time do robô (padrão). Posição em torno de uma torre usa o lado de saída dela; ponto de geração inexistente cai na torre do time, com aviso. */
  function spawnAt(c) {
    const p = c.pos, side = t => t === 'player' ? 1 : -1;
    if (p.mode === 'point') return { x: p.x, y: p.y, spread: p.spread };
    if (p.mode === 'tower_player' || p.mode === 'tower_enemy') { const tt = p.mode === 'tower_player' ? 'player' : 'enemy', Tw = W.towers[tt]; return { x: Tw.x + side(tt) * (Tw.radius + 1.3), y: Tw.y, spread: Math.max(p.spread, 1) }; }
    if (p.mode === 'spawn') {
      const all = CONFIG.map.spawns || [], pts = p.spawn === 'any' ? all : all.filter(s => s.id === p.spawn);
      if (pts.length) { const s = pts[Math.floor(Math.random() * pts.length)]; return { x: s.x, y: s.y, spread: 0, hatch: s.id }; } // sem dispersão: o robô emerge da própria escotilha
      logEv('Campanha: ponto de geração não encontrado no mapa; usando a torre do time.', 'l-warn');
    }
    return null;
  }
  function doSpawn(c) {
    const T = W.towers[c.team], k = CONFIG.classes[c.cls], nm = k.short;
    if (CONTENT.rules.blockReason(c.team, c.cls, c.variant) === 'blocked') { logEv(`Campanha: "${nm}" está bloqueado neste nível e não surgiu.`, 'l-warn'); return; }
    const prog = compiled(PROGS[c.team][c.cls]); if (!prog.valid) { logEv(`Campanha: o programa de "${nm}" (${c.team === 'player' ? 'aliado' : 'inimigo'}) é inválido; os robôs não surgiram.`, 'l-warn'); return; }
    let n = 0; for (let i = 0; i < c.count && unitCount(c.team) < CONFIG.econ.maxUnits; i++, n++) spawnUnit(T, { cls: c.cls, variant: c.variant, prog, at: spawnAt(c) });
    logEv(`Campanha: ${n} ${nm} (${c.team === 'player' ? 'aliado' : 'inimigo'}) surgiram.`, 'sys');
  }
  /* ---- disponibilidade em partida: camada 'campaign' (R.av) por cima do nível/modo; nada é gravado no nível. R.manual: sobreposição da geração manual (null = regra do nível). ---- */
  const availOff = c => c.what === 'manual' ? !CONTENT.levels.manualProd() : CONTENT.rules.isBlocked(c.team, c.what, c.id);
  const availName = c => { if (c.what === 'manual') return 'geração manual de robôs'; if (c.what === 'block') { const b = typeof BLOCKS !== 'undefined' && BLOCKS[c.id]; return 'bloco "' + (b ? b.label : c.id) + '"'; } const e = CONTENT.get(c.what === 'troop' ? 'troop' : 'weapon', c.id); return (c.what === 'troop' ? 'tropa "' : 'arma "') + (e ? e.name : c.id) + '"'; };
  function applyAvail(c, silent) {
    const off = c.op === 'disable';
    if (c.what === 'manual') R.manual = !off; else { R.av[c.team].block[c.what + ':' + c.id] = off; CONTENT.rules.touch(); }
    if (!silent) logEv(`Campanha: disponibilidade alterada — ${availName(c)}: ${off ? 'BLOQUEADO' : 'LIBERADO'}${c.what === 'manual' || c.what === 'block' ? '' : ' (' + (c.team === 'player' ? 'jogador' : 'adversário') + ')'}. Robôs já em campo permanecem.`, off ? 'l-warn' : 'sys');
  }
  function runAction(n, silent) {
    const c = n.cfg;
    if (n.type === 'spawn') { if (!silent) doSpawn(c); }
    else if (n.type === 'resources') {
      const teams = c.team === 'all' ? TEAMS : [c.team], who = c.team === 'all' ? 'todas as torres' : 'torre ' + (c.team === 'player' ? 'aliada' : 'inimiga');
      if (c.op === 'add') {
        if (!silent) teams.forEach(tm => { const T = W.towers[tm], mx = effEcon(T).max, before = T.res; T.res = Math.min(mx, T.res + c.amount); logEv(`Campanha: +${T.res - before} recurso(s) para a torre ${tm === 'player' ? 'aliada' : 'inimiga'}${T.res - before < c.amount ? ' (limitado ao máximo da economia)' : ''}.`, 'sys'); });
      } else if (c.op === 'set_prod') {
        const ov = {};
        if (c.interval !== null && c.interval !== undefined) ov.interval = c.interval;
        if (c.perInterval !== null && c.perInterval !== undefined) ov.amount = c.perInterval;
        if (c.max !== null && c.max !== undefined) ov.max = c.max;
        if (c.team === 'all') {
          W.campEcon = Object.assign(W.campEcon || {}, ov);
          TEAMS.forEach(tm => { const T = W.towers[tm]; if (T.campEcon) for (const k of Object.keys(ov)) delete T.campEcon[k]; });
        } else {
          teams.forEach(tm => { const T = W.towers[tm]; T.campEcon = Object.assign(T.campEcon || {}, ov); });
        }
        teams.forEach(tm => { const T = W.towers[tm], mx = effEcon(T).max; if (T.res > mx) T.res = mx; });
        if (!silent) {
          const pts = [];
          if (ov.interval !== undefined) pts.push(`${String(ov.interval).replace('.', ',')}s/recurso`);
          if (ov.amount !== undefined) pts.push(`${ov.amount} recurso(s)/intervalo`);
          if (ov.max !== undefined) pts.push(`máx. ${ov.max}`);
          logEv(`Campanha: produção de recursos (${who}) — ${pts.join(', ')}.`, 'sys');
        }
      } else {
        teams.forEach(tm => { W.towers[tm].campNoGen = c.op === 'gen_off'; });
        if (!silent) logEv(`Campanha: geração de recursos (${who}) ${c.op === 'gen_off' ? 'desligada' : 'ligada'}.`, 'sys');
      }
    }
    else if (n.type === 'tower_set') { // team 'all' = todas as torres. Ativar o canhão também vence o bloqueio do canhão nas regras do nível (camada da campanha) e o mostra na hora; o programa de defesa, se existir, volta a atacar no mesmo passo.
      const off = c.op === 'disable', who = c.team === 'all' ? 'todas as torres' : 'torre ' + (c.team === 'player' ? 'aliada' : 'inimiga');
      for (const tm of c.team === 'all' ? TEAMS : [c.team]) { const T = W.towers[tm];
        if (c.what !== 'production') { T.campGunOff = off; if (!off) { R.av[tm].block['weapon:towerGun'] = false; CONTENT.rules.touch(); } T.gunOff = off || CONTENT.rules.isOff(tm, 'weapon', 'towerGun'); if (!off && !T.gunOff) { T.cd = 0; T.wag.act = null; } }
        if (c.what !== 'gun') T.campProdOff = off; }
      if (!silent) logEv(`Campanha: ${who} — ${off ? 'desativada' : 'ativada'} (${{ gun: 'canhão', production: 'produção', both: 'canhão e produção' }[c.what]}).`, 'sys'); }
    else if (n.type === 'availability') c.items.forEach(i => applyAvail(i, silent)); // persistente: reaplicado em silêncio ao retomar
    else if (n.type === 'obstacle') { if (CONFIG.obstacles[c.index]) openObstacle(c.index, c.op === 'open'); if (!silent) logEv(`Campanha: área ${c.op === 'open' ? 'liberada' : 'bloqueada'}.`, 'sys'); }
    else if (n.type === 'game_ctl') { if (!silent) { if (c.op === 'pause') W.paused = true; else if (R.pz.n > 0) logEv('Campanha: o jogo continua pausado por uma mensagem.', 'l-warn'); else { W.started = true; W.paused = false; acc = 0; last = performance.now(); } } } // resume = mesmo efeito do botão Iniciar
    else if (n.type === 'message') { if (!silent) { // sem espera: o fluxo já segue; Próximo/minimizar só afetam a janela. Aparência/Próximo/minimizar exigem a janela, mesmo com pop-up desligado
      if (c.popup || c.mode !== 'normal' || c.nextBtn || c.minimizable) popup(c.text, c.tone, c.popupSeconds, c.title, { mode: c.mode, btn: !!c.nextBtn, min: !!c.minimizable }); else note(c.text, c.tone, c.seconds);
      logEv('Campanha: ' + c.text, 'sys'); }
      R.fin[n.id] = 1; } // sem espera: conclui ao ser exibida (não fica pendente à espera do jogador)
  }

  /* ---- estrelas: estado por tentativa (R.stars: posição -> true). Dar/remover é idempotente; no reinício o caminho confirmado reaplica em silêncio. ---- */
  const starCount = () => R.slots.filter(s => R.stars[s]).length;
  function applyStar(n, silent) {
    if (!R.starsOn) return; const c = n.cfg, give = c.op === 'give'; if (give === !!R.stars[c.slot]) return;
    if (give) R.stars[c.slot] = true; else delete R.stars[c.slot]; if (silent) return;
    const t = (give ? '⭐ Estrela conquistada' : '☆ Estrela perdida') + (c.label ? ': ' + c.label : ''); note(t, give ? 'ok' : 'warn', 5); logEv('Campanha: ' + t + '.', give ? 'sys' : 'l-warn');
  }

  /* ---- fichas ---- */
  function addToken(id, bg) { const k = { bg: !!bg, dead: false, node: null, init: false, path: [], m: null, t0: W.time, base: {} }; R.tokens.push(k); goTo(k, id); return k; }
  function goTo(k, id) {
    const n = id && R.N[id]; if (!n) { k.dead = true; return; }
    R.visits[id] = (R.visits[id] || 0) + 1; if (R.visits[id] > 500) { k.dead = true; logEv(`Campanha: bloco "${n.name}" visitado em excesso; ficha encerrada (possível laço).`, 'l-err'); return; }
    if (k.pz) pauseRel(k, false); if (k.ms) { R.gm = R.gm.filter(x => x !== k.ms); k.ms = null; } k.node = id; k.init = false; k.m = null; k.mk = null;
  }
  /** Decisões Sim/Não tomadas (id, porta, instante): o editor de missões pisca a conexão escolhida. */
  const noteBr = (n, br) => { if (br !== 'yes' && br !== 'no') return; const L = R.br || (R.br = []); L.push({ id: n.id, br, t: W.time }); if (L.length > 12) L.shift(); };
  const leave = (k, n, br) => { noteBr(n, br); k.path.push([n.id, br]); goTo(k, n.next[br]); return true; };
  /** Grava o caminho pendente da ficha + este bloco como progresso confirmado. */
  function commit(k, n, br) {
    noteBr(n, br); const T = R.st.trail; for (const [id, b] of k.path.concat([[n.id, br]])) (T[id] = T[id] || []).push(b);
    k.path = []; CP().commit(R.id, R.mode, R.rec); goTo(k, n.next[br]);
  }
  const assume = c => { if (c.combine === 'all' || c.items.length === 1) for (const it of c.items) if (it.type === 'tower_destroyed' && it.not !== true) towerDown(it.towerTeam); }; // item com NÃO nunca é presumido
  const assumeMission = n => n.cfg.objectives.forEach(ob => { if (!ob.optional) assume(ob.cond); });
  function skipMission(k, n) { assumeMission(n); n.cfg.objectives.forEach(ob => { if (!ob.optional) R.objDone[n.id + ':' + ob.id] = 1; }); R.done[n.id] = W.time; R.history.push({ title: n.cfg.title, restored: true }); goTo(k, n.next.out); return true; }

  /** Reaplica o caminho confirmado: retorna true se o bloco foi atravessado sem esperar. */
  function replay(k, n) {
    if (k.bg || n.kind === 'fail') return false;
    if (n.type === 'mission' && R.st.missions[n.id] && !n.cfg.repeat) return skipMission(k, n); // missão concluída não se repete (salvo cfg.repeat)
    const q = R.rq[n.id]; if (!q || !q.length) return false;
    const br = q.shift(); if (!(br in n.next)) return false;
    if (n.type === 'message' || n.kind === 'guide') R.fin[n.id] = 1; // atravessado no reinício: etapa já concluída (a janela/marcação não é refeita)
    if (n.type === 'mission') { if (n.cfg.repeat) return false; return skipMission(k, n); }
    if (n.kind === 'check') { if (br === 'yes') { assume(n.cfg.cond); R.fin[n.id] = 1; } } // reinício: condição já satisfeita continua concluída
    else if (n.kind === 'action') { if (NT[n.type].persistent) runAction(n, true); }
    else if (n.kind === 'star') applyStar(n, true);
    else if (n.type === 'fork') n.next.par.forEach(id => addToken(id, false));
    goTo(k, n.next[br]); return true;
  }

  /** only(n): restringe o avanço aos blocos aceitos (usado por pump() com a simulação parada: só guias, mensagens e controle de jogo andam). */
  function advance(k, only) {
    for (let g = 0; g < 25 && !k.dead && !W.over; g++) {
      const n = R.N[k.node]; if (only && !only(n)) return; if (!k.init) { k.init = true; k.t0 = W.time; k.base = Object.assign({}, R.C); if (replay(k, n)) continue; }
      if (!visit(k, n)) return;
    }
  }
  function visit(k, n) {
    switch (n.kind) {
      case 'mission': return visitMission(k, n);
      case 'check': { const c = n.cfg, ok = evalCond(c.cond, k.base, k.t0); if (ok) { R.fin[n.id] = 1; return leave(k, n, 'yes'); }
        if (c.onFalse === 'branch' || (c.timeout !== null && W.time - k.t0 >= c.timeout)) return leave(k, n, 'no'); return false; }
      case 'action': { const c = n.cfg;
        if (n.type === 'message' && CAMPAIGN.msgWaits(c)) return visitMessage(k, n);
        if (n.type === 'delay') return W.time - k.t0 >= c.seconds ? leave(k, n, 'out') : false;
        if ((R.exec[n.id] || 0) < c.times) { R.exec[n.id] = (R.exec[n.id] || 0) + 1; runAction(n, false); } return leave(k, n, 'out'); }
      case 'star': applyStar(n, false); return leave(k, n, 'out');
      case 'guide': return visitGuide(k, n);
      case 'progress': return visitProgress(k, n);
      case 'fail': {
        if (n.type === 'fail') { k.dead = true; endMatch('enemy', n.cfg.message || R.cp.messages.failure || 'DERROTA. A missão falhou.'); return false; }
        const hit = evalCond(n.cfg.cond, k.base, k.t0);
        // Vigia Condição: sem "repeat" dispara uma vez por tentativa. Com "repeat" a ficha permanece no bloco: cada disparo inicia o ramo "Próximo" em uma ficha de fundo nova
        // e a vigília só rearma quando a condição deixa de valer (borda de subida); a linha de base é refeita no disparo, de modo que condições por contagem "desde" também rearmam.
        if (!hit) { k.low = true; return false; }
        if (n.cfg.repeat === true && k.fired && !k.low) return false;
        if (n.cfg.message) { say(n.cfg, n.cfg.message, 'warn', 6); logEv('Campanha: ' + n.cfg.message, 'l-warn'); }
        if (n.cfg.repeat !== true) { goTo(k, n.next.out); return true; }
        k.fired = true; k.low = false; k.base = Object.assign({}, R.C); k.t0 = W.time; if (n.next.out) addToken(n.next.out, true); return false; }
    }
    k.dead = true; return false;
  }
  /* ---- guia: marcações de elementos da interface. Só orienta o jogador (nenhuma ação do jogo é executada); a marcação encerra por clique (ui-marks.js → uiClick) ou por limite de tempo.
     Com wait=false a ficha segue adiante e a marcação continua ativa até o clique. No reinício, guias do caminho confirmado são atravessadas sem exibir (replay). ---- */
  /** Viva = não encerrada por clique, tempo ou condição (a condição é avaliada aqui, a cada consulta, com o mesmo avaliador das verificações). */
  const markLive = m => { if (!m.done && m.cond && evalCond(m.cond, m.base, m.t0)) m.done = true; return !m.done && (m.until === null || W.time < m.until); };
  function visitGuide(k, n) {
    const c = n.cfg; R.vis[n.id] = 1; // visitado (usado pelo avanço vinculado das mensagens)
    if (!k.mk) { // nova visita: substitui marcação anterior do mesmo bloco (laços) e limita o total ativo
      R.marks.forEach(m => { if (m.node === n.id) m.done = true; });
      k.mk = { id: 'm' + (++R.mid), node: n.id, targets: clone(c.targets), style: c.style, label: c.label, end: c.end, force: c.force || null, cond: c.end === 'click' ? null : clone(c.cond), base: Object.assign({}, R.C), t0: W.time, until: c.timeout === null ? null : W.time + c.timeout, done: false };
      R.marks.push(k.mk); while (R.marks.length > 12) R.marks.shift();
    }
    if (!c.wait) return leave(k, n, 'out');
    if (!markLive(k.mk)) { k.mk.done = true; return leave(k, n, 'out'); }
    return false;
  }
  /* ---- pausa controlada pela campanha: travas por ficha. A restauração do estado anterior é adiada para o fim do passo (settle), assim mensagens
     encadeadas não "piscam" a retomada entre uma e outra, e nenhum outro bloco desfaz a pausa enquanto houver trava. ---- */
  function pauseAcq(k) { if (k.pz) return; k.pz = true; if (R.pz.n === 0 && R.pz.was === null) R.pz.was = W.paused; R.pz.n++; W.paused = true; }
  function pauseRel(k, keep) { if (!k.pz) return; k.pz = false; R.pz.n--; if (keep) R.pz.was = true; }
  function settle() { if (R && R.pz.n === 0 && R.pz.was !== null && !W.over) { W.paused = R.pz.was; R.pz.was = null; } }
  /** Mensagem que espera: janela própria (UIMARKS) com título, texto e Próximo (manual/Dica). Tempo de avanço em segundos REAIS (a simulação pode estar pausada). Dica nunca avança por tempo. */
  function visitMessage(k, n) {
    const c = n.cfg;
    if (c.advance === 'link') { // não prende a ficha: o fluxo segue (ex.: para o Guia) e a janela fecha quando o bloco vinculado concluir (ou em Próximo, se habilitado)
      if ((R.exec[n.id] || 0) >= c.times) return leave(k, n, 'out'); R.exec[n.id] = (R.exec[n.id] || 0) + 1;
      const m = { id: 'g' + (++R.mid), title: c.title, text: c.text, tone: c.tone, mode: c.mode, min: !!c.minimizable, manual: !!c.nextBtn, secs: null, t0: performance.now(), done: false, link: c.link || CAMPAIGN.autoLink(R.N, n), keep: c.pause === 'keep', node: n.id };
      R.gm.push(m); logEv('Campanha: ' + c.text, 'sys'); if (c.pause !== 'none') pauseAcq(m); return leave(k, n, 'out');
    }
    if (!k.ms) {
      if ((R.exec[n.id] || 0) >= c.times) return leave(k, n, 'out'); R.exec[n.id] = (R.exec[n.id] || 0) + 1;
      const manual = c.advance === 'manual'; // manual: Próximo obrigatório; por tempo: Próximo opcional (nextBtn) só dispensa antes do prazo
      k.ms = { id: 'g' + (++R.mid), title: c.title, text: c.text, tone: c.tone, mode: c.mode, min: !!c.minimizable, manual: manual || !!c.nextBtn, secs: manual ? null : c.advanceSeconds, t0: performance.now(), done: false };
      R.gm.push(k.ms); logEv('Campanha: ' + c.text, 'sys'); if (c.pause !== 'none') pauseAcq(k);
    }
    const m = k.ms; if (!m.done && m.secs !== null && performance.now() - m.t0 >= m.secs * 1000) m.done = true;
    if (!m.done) return false;
    R.gm = R.gm.filter(x => x !== m); k.ms = null; R.fin[n.id] = 1; pauseRel(k, c.pause === 'keep'); return leave(k, n, 'out');
  }
  /** Bloco vinculado concluído? Guia: visitado e todas as marcações encerradas (clique, tempo ou condição). Missão: concluída. Vínculo ausente = não trava. */
  function linkDone(id) { const n = id && R.N[id]; if (!n) return true; if (n.kind === 'guide') return !!R.vis[id] && R.marks.filter(x => x.node === id).every(x => !markLive(x)); return isDone(id); }
  /** Fecha as mensagens vinculadas cujo bloco concluiu (ou que receberam Próximo) e devolve a pausa; chamado em step() e pump(). */
  function gmTick() { if (!R) return; for (const m of R.gm.slice()) if (m.link !== undefined && (m.done || linkDone(m.link))) { R.gm = R.gm.filter(x => x !== m); if (m.node) R.fin[m.node] = 1; pauseRel(m, m.keep); } }
  /** Fila do pop-up em segundos REAIS (a simulação pode estar pausada, ex.: aba de programação). Chamada por msg() a cada quadro. */
  function popTick() { if (!R) return; const t = performance.now(); if (R.pcur && t >= R.pcur.until) R.pcur = null; if (!R.pcur && R.pq.length) { const p = R.pq.shift(); R.pcur = { id: ++R.pid, text: p.text, tone: p.tone, title: p.title, mode: p.mode, btn: p.btn, min: p.min, until: t + p.secs * 1000 }; } }
  /** Mensagem exibida agora na janela única (pop-up): espera mais antiga ainda aberta, senão o pop-up temporizado atual, ou null. */
  const msg = () => { if (!R || W.over) return null; popTick(); if (R.gm.length) return R.gm[0]; const q = R.pcur; return q ? { id: 'p' + q.id, title: q.title, text: q.text, tone: q.tone, mode: q.mode, min: q.min, manual: q.btn } : null; }; // pop-up temporizado (sem Próximo) usa a mesma janela; espera tem prioridade
  function msgNext(id) {
    if (R && id[0] === 'p') { if (R.pcur && 'p' + R.pcur.id === id && R.pcur.btn) R.pcur = null; return; } // pop-up sem espera: o fluxo já seguiu, só dispensa a janela (nada é reexecutado)
    const m = R && R.gm.find(x => x.id === id); if (!m || !m.manual || m.done) return; m.done = true; if (m.link !== undefined) { gmTick(); settle(); } else if (W.paused) pump(); }
  const pauseLocked = () => !!R && R.pz.n > 0;
  /** Marcações ativas (lidas pela camada de realce a cada quadro). Vazio ao fim da partida. */
  const marks = () => R && !W.over ? R.marks.filter(markLive) : [];
  /** Interação do jogador com o elemento indicado. Com a simulação parada, pump() faz o fluxo seguir sem esperar o jogador iniciar a partida. */
  function uiClick(id) { const m = R && R.marks.find(x => x.id === id); if (!m || m.done || m.end === 'cond') return; m.done = true; if (W.paused) pump(); } // end 'cond': cliques são ignorados
  /** Avança só as fichas paradas em blocos de guia, mensagem, controle de jogo e Condição (a simulação parada não executa o restante do fluxo).
      Condição apenas lê o estado do jogo/programas e não o altera: avaliada a cada quadro, a ficha segue por "Sim"/"Não" sem o jogador iniciar a partida. Limitação: critérios baseados em tempo (W.time) só mudam com a simulação rodando. */
  function pump() { if (!R || W.over) return; const ok = n => n.kind === 'guide' || n.kind === 'check' || n.type === 'message' || n.type === 'game_ctl'; for (const k of R.tokens.slice()) if (!k.dead) advance(k, ok); R.tokens = R.tokens.filter(k => !k.dead); gmTick(); settle(); }

  function visitProgress(k, n) {
    if (n.type === 'checkpoint') { R.st.steps[n.id] = W.time; R.history.push({ title: n.name, restored: false }); commit(k, n, 'out'); return true; }
    if (n.type === 'fork') { n.next.par.forEach(id => addToken(id, false)); return leave(k, n, 'out'); }
    // finish: só conclui com as missões obrigatórias confirmadas (a conclusão de uma missão intermediária não encerra o nível)
    const miss = R.cp.nodes.filter(x => x.type === 'mission' && !x.cfg.optional && !isDone(x.id)); R.hint = '';
    if (n.cfg.requireAll && miss.length) { R.hint = 'Faltam missões obrigatórias: ' + miss.map(x => x.cfg.title).join(', '); return false; }
    R.finished = true; k.dead = true; endMatch('player', (n.cfg.message || R.cp.messages.success || 'VITÓRIA! Missões do nível concluídas.') + (R.starsOn ? ` ⭐ Estrelas: ${starCount()}/${R.slots.length}` : '')); return false;
  }
  function visitMission(k, n) {
    const c = n.cfg; if (!k.m) k.m = { o: c.objectives.map(() => ({ d: false, a: false, base: null, t: 0 })) };
    const ord = c.order === 'ordered'; let chain = true, req = 0, ok = 0;
    c.objectives.forEach((ob, i) => { const s = k.m.o[i], open = !ord || ob.optional || chain; // opcionais ficam sempre livres; obrigatórios seguem a ordem
      if (open && !s.a) { s.a = true; s.t = W.time; s.base = ord && !ob.optional ? Object.assign({}, R.C) : k.base; }
      if (open && !s.d && evalCond(ob.cond, s.base, s.t)) { s.d = true; R.objDone[n.id + ':' + ob.id] = 1; logEv('Objetivo concluído: ' + (ob.text || ob.id), 'sys'); }
      if (!ob.optional) { req++; if (s.d) ok++; else chain = false; } });
    if (ok < req) return false;
    // conclusão confirmada: só aqui o progresso é registrado
    R.done[n.id] = W.time; R.history.push({ title: c.title, restored: false });
    say(c, c.successMsg || '✔ Missão concluída: ' + c.title, 'ok', 5); logEv('Missão concluída: ' + c.title, 'sys');
    R.st.missions[n.id] = { t: W.time, objs: c.objectives.map(o => o.id) };
    if (c.repeat) return leave(k, n, 'out'); // repetível: registra a conclusão, mas não avança o ponto de retomada
    commit(k, n, 'out'); return true;
  }

  /* ---- ciclo de vida ---- */
  function begin(lv) {
    R = null; if (W) W.camp = null; CONTENT.popLayer('campaign'); CONTENT.rules.touch(); const cp = lv && lv.campaign; if (!cp || !cp.enabled) return;
    const id = lv.id, mode = CONTENT.modes.activeId(), rec = CONTENT.levels.recording(), st = CP().get(id, mode, rec);
    R = { id, mode, rec, cp, N: {}, tokens: [], C: {}, exec: {}, visits: {}, st, rq: clone(st.trail), done: {}, history: [], msgs: [], pq: [], pcur: null, pid: 0, hint: '', finished: false, over: false, warnedEnd: false, marks: [], gm: [], objDone: {}, fin: {}, pz: { n: 0, was: null }, mid: 0, vis: {}, stars: {}, slots: Array.from({ length: cp.stars && Number.isInteger(cp.stars.max) ? cp.stars.max : 3 }, (_, i) => i + 1), starsOn: !!(cp.stars && cp.stars.enabled) };
    R.av = { player: { block: {}, max: {} }, enemy: { block: {}, max: {} } }; R.manual = null; CONTENT.pushLayer('campaign', { rules: R.av }); CONTENT.rules.touch(); // disponibilidade alterada por blocos: camada vence nível e modo, some ao reiniciar
    if (R.starsOn && !CAMPAIGN.starSlots(cp).length) R.starsOn = false; // sem estrela definida (nível salvo como rascunho): recurso inativo
    cp.nodes.forEach(n => R.N[n.id] = n); W.camp = R;
    addToken(cp.start, false); cp.nodes.filter(n => n.type === 'watch').forEach(n => addToken(n.id, true));
  }
  function step() {
    if (!R || W.over) return;
    popTick();
    for (const k of R.tokens.slice()) { if (!k.dead) advance(k); if (W.over) return; }
    R.tokens = R.tokens.filter(k => !k.dead); gmTick(); settle();
    if (!R.finished && !R.warnedEnd && !R.tokens.some(k => !k.bg)) { R.warnedEnd = true; logEv('Campanha: o fluxo terminou sem alcançar "Concluir nível".', 'l-warn'); }
  }
  /** Torre inimiga destruída: em níveis de campanha só encerra a partida se cp.towerEnds; o fluxo decide o fim. A torre do jogador sempre derrota. */
  function holdsTower(t) { if (!R || t.team !== 'enemy' || R.cp.towerEnds) return false; logEv('Torre inimiga destruída!', 'sys'); return true; }
  function onEnd(winner) {
    if (!R) return; R.over = true;
    if (winner === 'player') CP().clear(R.id, R.mode, R.rec); // nível concluído: nova tentativa recomeça a campanha do início
    else if (R.cp.persist.death === 'reset') CP().clear(R.id, R.mode, R.rec);
  }
  const onRestart = kind => { if (R && kind === 'manual' && R.cp.persist.restart === 'reset') CP().clear(R.id, R.mode, R.rec); };
  /** Chamado por levels.stop() ANTES de encerrar modo/gravação (precisa do modo e da flag de gravação ativos). */
  function onStop(id) {
    CONTENT.popLayer('campaign'); CONTENT.rules.touch(); const lv = CONTENT.levels.peek(id), cp = lv && lv.campaign; if (!cp || !cp.enabled) return; const m = CONTENT.modes.activeId();
    if (cp.persist.exit === 'reset') CP().clear(id, m, CONTENT.levels.recording()); CP().drop(id, m); R = null; if (W) W.camp = null;
  }

  /* ---- dados do painel do jogador ---- */
  function hud() {
    if (!R) return null; const ms = [];
    for (const k of R.tokens) if (k.m && !k.dead) { const n = R.N[k.node], c = n.cfg;
      ms.push({ id: n.id, title: c.title, desc: c.description, opt: !!c.optional, objs: c.objectives.map((ob, i) => { const s = k.m.o[i]; return { t: ob.text || ob.id, o: !!ob.optional, s: s.d ? 'done' : s.a ? 'active' : 'pending', p: s.d ? null : (s.base ? progText(ob.cond, s.base, s.t) : null) }; }) }); }
    return { ms, notes: R.msgs.filter(m => m.until > W.time).slice(-2).map(m => [m.tone, m.text]), done: R.history.length, hint: R.hint, stars: R.starsOn ? { got: starCount(), total: R.slots.length } : null };
  }
  /** Estrelas da tentativa (null com o recurso desligado): usado ao registrar a vitória. */
  const stars = () => R && R.starsOn ? { got: starCount(), total: R.slots.length } : null;
  CONTENT.campaign = { begin, step, emit, stars, manualOverride: () => R ? R.manual : null, decisions: () => R ? { id: R.id, list: R.br || [] } : null, holdsTower, onEnd, onRestart, onStop, hud, marks, uiClick, pump, msg, msgNext, pauseLocked, active: () => !!R };
})();
