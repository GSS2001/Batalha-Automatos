'use strict';
/* ===================== CAMPANHA: MODELO DO FLUXOGRAMA DE MISSÕES =====================
   Cada nível pode ter uma campanha em lv.campaign (salva junto do nível: exportar/importar/duplicar preservam tudo).
   Este arquivo só define dados, catálogos, normalização e validação; a execução fica em js/core/campaign-runtime.js.

   campaign = { enabled, start, nodes[], towerEnds, stars{enabled,max}, persist{death,restart,exit}, messages{success,failure} }
   nó       = { id, kind, type, name, x, y, cfg{}, next{ out|yes|no: id|null, par: [id] } }
   condição = { combine: 'all'|'any', items: [ { type, ...parâmetros } ] }   (usada por verificações, objetivos e vigias)

   Rascunho: com enabled=false só a estrutura é validada (conexões e referências podem estar incompletas);
   com enabled=true a validação lógica (saídas, referências, alcance, ciclos) também bloqueia o salvamento. */
const CAMPAIGN = (() => {
  const clone = o => JSON.parse(JSON.stringify(o)), isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const inr = (v, r) => typeof v === 'number' && isFinite(v) && v >= r[0] && v <= r[1], int = (v, r) => Number.isInteger(v) && v >= r[0] && v <= r[1];
  const KINDS = { mission: { icon: '🟦', l: 'Missão', color: '#4aa3ff' }, check: { icon: '🟨', l: 'Condição', color: '#f2c94c' }, action: { icon: '🟩', l: 'Ação', color: '#4cd37b' },
    progress: { icon: '🟪', l: 'Progressão', color: '#c77dff' }, star: { icon: '⭐', l: 'Estrela', color: '#ffc83d' }, guide: { icon: '🧭', l: 'Guia', color: '#2dd4bf' }, fail: { icon: '🔴', l: 'Falha', color: '#ff5a6a' } };

  /* ---- verificações reais. ev = evento contado pelo motor (desde a ativação do bloco ou da tentativa); st = estado lido do mundo ---- */
  const EV = { team: 'player', cls: 'any', count: 1, scope: 'since' };
  const CHECKS = {
    at_pos: { l: 'Robô chegou à posição ou área', st: 1, d: { team: 'player', cls: 'any', where: 'tower_enemy', x: 24, y: 12, radius: 6, count: 1 }, k: ['team', 'cls', 'where', 'x', 'y', 'radius', 'count'] },
    at_base: { l: 'Robô está na base', st: 1, d: { team: 'player', cls: 'any', count: 1 }, k: ['team', 'cls', 'count'] },
    attacked_tower: { l: 'Robô atacou uma torre', ev: 'atkTower', d: Object.assign({ towerTeam: 'enemy' }, EV), k: ['team', 'cls', 'towerTeam', 'count', 'scope'] },
    tower_destroyed: { l: 'Torre foi destruída', st: 1, d: { towerTeam: 'enemy' }, k: ['towerTeam'] },
    attacked_enemy: { l: 'Robô atacou um inimigo', ev: 'atkUnit', d: Object.assign({}, EV), k: ['team', 'cls', 'count', 'scope'] },
    killed_enemy: { l: 'Robô matou um inimigo', ev: 'kill', d: Object.assign({}, EV), k: ['team', 'cls', 'count', 'scope'] },
    enemy_eliminated: { l: 'Inimigo foi eliminado (qualquer causa)', ev: 'down', d: Object.assign({}, EV, { team: 'enemy' }), k: ['team', 'cls', 'count', 'scope'] },
    enemies_eliminated: { l: 'Quantidade de inimigos eliminados', ev: 'down', d: Object.assign({}, EV, { team: 'enemy', count: 3, scope: 'attempt' }), k: ['team', 'cls', 'count', 'scope'] },
    robot_died: { l: 'Robô morreu', ev: 'down', d: Object.assign({}, EV), k: ['team', 'cls', 'count', 'scope'] },
    time_reached: { l: 'Tempo determinado atingido', st: 1, d: { seconds: 30, relative: true }, k: ['seconds', 'relative'] },
    all_enemies_defeated: { l: 'Todos os inimigos foram derrotados', st: 1, d: {}, k: [] },
    missions_done: { l: 'Objetivos de uma missão concluídos', st: 1, d: { mission: null }, k: ['mission'] },
    // ---- torre contra robôs: team = TORRE (aliada/inimiga); cls = classe do robô atingido (do time oposto) ----
    tower_attacked_unit: { l: 'Torre atacou um robô', ev: 'towAtk', d: Object.assign({}, EV), k: ['team', 'cls', 'count', 'scope'], h: 'Conta cada dano do canhão da torre escolhida em um robô da classe escolhida (do time oposto).' },
    tower_killed_unit: { l: 'Torre matou um robô', ev: 'towKill', d: Object.assign({}, EV), k: ['team', 'cls', 'count', 'scope'], h: 'Conta os robôs da classe escolhida destruídos pelo canhão da torre escolhida (só o tiro final conta).' },
    // ---- verificações de estado e de eventos adicionais ----
    robot_spawned: { l: 'Robô foi gerado', ev: 'spawn', d: Object.assign({}, EV), k: ['team', 'cls', 'count', 'scope'], h: 'Conta robôs que surgiram (produção da torre, ondas ou blocos "Gerar robôs").' },
    units_alive: { l: 'Robôs em campo (quantidade)', st: 1, d: { team: 'enemy', cls: 'any', cmp: 'gte', count: 1 }, k: ['team', 'cls', 'cmp', 'count'], h: 'Lê quantos robôs vivos há agora. Use "no máximo 0" para "nenhum robô em campo".' },
    tower_hp: { l: 'Vida da torre (%)', st: 1, d: { towerTeam: 'enemy', cmp: 'lte', percent: 50 }, k: ['towerTeam', 'cmp', 'percent'], h: 'Compara a vida atual da torre com a porcentagem da vida máxima.' },
    resources_reached: { l: 'Recursos da torre', st: 1, d: { towerTeam: 'player', cmp: 'gte', amount: 50 }, k: ['towerTeam', 'cmp', 'amount'], h: 'Compara o saldo de recursos atual da torre.' },
    availability_is: { l: 'Disponibilidade está liberada/bloqueada', st: 1, d: { team: 'player', what: 'troop', id: 'sword', state: 'enabled' }, k: ['team', 'what', 'id', 'state'], h: 'Lê o estado atual (inclusive o alterado por blocos "Ativar/desativar disponibilidade").' },
    // Programação do jogador: o fluxograma (prog = Torre produção/defesa ou classe, time aliado) tem um bloco do tipo `block` ALCANÇÁVEL a partir do Início. Útil para pular passos de tutorial de jogadores veteranos.
    prog_has_block: { l: 'Fluxograma já tem o bloco (ligado ao Início)', st: 1, d: { prog: 'tower', block: 'attack' }, k: ['prog', 'block'], h: 'Verdadeiro se o fluxograma do programa escolhido (programação atual do jogador) já contém, ligado ao Início, um bloco do tipo escolhido (os mesmos tipos que o Guia pode marcar). Use a saída \"Sim\" para pular o passo ou mostrar outro texto e \"Não\" para marcar o bloco.' },
    // Estado de outro bloco da missão, por id estável do bloco (ref) e, em Missão, id do objetivo (obj; '' = missão inteira). stage: done (concluída) | pending (ainda não concluída)
    step_state: { l: 'Etapa da missão (objetivo, Guia, mensagem ou condição)', st: 1, d: { ref: null, obj: '', stage: 'done' }, k: ['ref', 'obj', 'stage'], h: 'Lê se um objetivo, uma missão, um Guia, uma mensagem ou uma condição já foi concluído. Condição conta como concluída ao ser satisfeita (saída "Sim"). Mensagem automática conta como concluída ao ser exibida/encerrada; sem alvo válido a verificação é sempre falsa.' }
  };
  const STEP_TYPES = ['mission', 'ui_mark', 'message', 'check']; // blocos cujo estado de conclusão pode ser consultado (check: concluído quando a condição foi satisfeita e o fluxo seguiu por "Sim")
  /* ---- disponibilidade controlável pela campanha. Chave de regra: troop:<classe> | weapon:<id da arma> | block:<bloco de programação> (só jogador) | manual (geração manual de robô, só jogador) ---- */
  const AVAIL = { troop: 'Tropa', weapon: 'Arma (inclui canhão da torre)', block: 'Bloco de programação', manual: 'Geração manual de robô' };
  const availKey = c => c.what === 'manual' ? 'manual' : c.what + ':' + c.id;
  /** Primeiro id válido de cada tipo (usado ao trocar o tipo no editor). */
  function availDefault(what) {
    if (what === 'troop') return CONFIG.classes.sword ? 'sword' : Object.keys(CONFIG.classes)[0];
    if (what === 'weapon') { const l = typeof CONTENT !== 'undefined' ? CONTENT.list('weapon') : []; return l.length ? l[0].id : 'towerGun'; }
    if (what === 'block') return typeof BLOCKS !== 'undefined' ? Object.keys(BLOCKS).find(k => k !== 'start') || '' : '';
    return '';
  }
  const newAvail = () => ({ team: 'player', what: 'troop', id: availDefault('troop'), op: 'disable' }), MAX_AVAIL = 20;
  /** Alvo de disponibilidade válido? (tipo conhecido, id existente; bloco e geração manual só para o jogador) */
  function availOk(c) {
    if (!AVAIL[c.what] || typeof c.id !== 'string' || !TEAMS.includes(c.team)) return false;
    if (c.what === 'manual') return c.team === 'player';
    if (c.what === 'block' && c.team !== 'player') return false;
    return /^[\w.:-]{1,40}$/.test(c.id) && (typeof CONTENT === 'undefined' || !CONTENT.rules || CONTENT.rules.validKey(availKey(c)));
  }
  /** Mensagem que espera (janela própria): avanço por tempo, manual ou Dica. */
  const MSG_MODES = ['normal', 'hint', 'warning']; // aparência da mensagem
  const MSG_MAX = 400; // limite do texto do bloco Mensagem (pop-up/dicas); demais mensagens do fluxo seguem em 160
  const msgWaits = c => !!c && (c.advance === 'time' || c.advance === 'manual' || c.advance === 'link'); // mensagem que usa a janela com espera (pausa se aplica). Aparência (mode) NÃO influencia o avanço
  /** Mensagem que PRENDE a ficha do fluxo (tempo/manual/Dica). No avanço "link" a ficha segue adiante: a janela fecha quando o bloco vinculado conclui. */
  const msgBlocks = c => !!c && (c.advance === 'time' || c.advance === 'manual');
  /** Bloco vinculado automático: primeiro Guia/Missão encontrado seguindo as saídas "out" (até 10 blocos). '' = nenhum. */
  function autoLink(N, n) { let cur = n; for (let i = 0; i < 10; i++) { const id = cur && cur.next && cur.next.out; cur = id && N[id]; if (!cur) return ''; if (cur.kind === 'guide' || cur.kind === 'mission') return cur.id; } return ''; }
  // not: operador NÃO do item (true inverte o resultado da verificação); ausente em dados antigos = false
  const newItem = type => Object.assign({ type, not: false }, clone((CHECKS[type] || { d: {} }).d));
  const newCond = type => ({ combine: 'all', items: [newItem(type || 'at_pos')] });

  /* ---- tipos de bloco. outs = conexões de saída; times = nº máximo de execuções por tentativa (ações) ---- */
  const NT = {
    mission: { kind: 'mission', l: 'Missão', outs: ['out'], cfg: () => ({ title: 'Nova missão', description: '', order: 'ordered', optional: false, repeat: false, successMsg: '', popup: true, popupSeconds: 4, objectives: [] }) },
    check: { kind: 'check', l: 'Condição', outs: ['yes', 'no'], cfg: () => ({ cond: newCond('at_pos'), onFalse: 'wait', timeout: null }) },
    spawn: { kind: 'action', l: 'Gerar robôs', outs: ['out'], persistent: false, cfg: () => ({ team: 'enemy', cls: 'sword', variant: null, count: 1, times: 1, pos: { mode: 'tower', x: 24, y: 12, spread: 2, spawn: 'any' } }) }, // pos.mode: tower (torre do time do robô) | tower_player | tower_enemy | point (X,Y) | spawn (ponto de geração do mapa: id ou 'any')
    resources: { kind: 'action', l: 'Recursos', outs: ['out'], persistent: true, cfg: () => ({ team: 'player', op: 'add', amount: 10, interval: null, perInterval: null, max: null, times: 1 }) }, // op: add (adiciona saldo) | gen_on / gen_off (liga/desliga geração) | set_prod (define produção e limite)
    tower_set: { kind: 'action', l: 'Ativar/desativar torre', outs: ['out'], persistent: true, cfg: () => ({ team: 'enemy', what: 'gun', op: 'disable', times: 1 }) },
    availability: { kind: 'action', l: 'Ativar/desativar disponibilidade', outs: ['out'], persistent: true, cfg: () => ({ items: [newAvail()], times: 1 }) }, // items[]: { team, op: enable|disable, what, id }; what: troop | weapon | block | manual (ver AVAIL); vale só na partida (camada 'campaign'), sem alterar o nível salvo
    obstacle: { kind: 'action', l: 'Liberar/bloquear área', outs: ['out'], persistent: true, cfg: () => ({ index: 0, op: 'open', times: 1 }) },
    message: { kind: 'action', l: 'Exibir mensagem', outs: ['out'], persistent: false, cfg: () => ({ text: '', tone: 'info', seconds: 5, times: 1, popup: true, popupSeconds: 4, title: '', advance: 'none', advanceSeconds: 5, mode: 'normal', minimizable: false, pause: 'none', link: '', nextBtn: false }) },
    // mode = só aparência (normal|hint|warning); advance = comportamento (none|time|manual|link). Próximo é obrigatório só em 'manual'; nos demais é opcional (nextBtn). minimizable: ícone flutuante. pause none|during|keep.
    game_ctl: { kind: 'action', l: 'Pausar / iniciar o jogo', outs: ['out'], persistent: false, cfg: () => ({ op: 'pause', times: 1 }) }, // op: pause | resume (resume também inicia a partida não iniciada; ignorado enquanto uma mensagem mantém a pausa)
    delay: { kind: 'action', l: 'Aguardar', outs: ['out'], persistent: false, cfg: () => ({ seconds: 3 }) },
    checkpoint: { kind: 'progress', l: 'Concluir etapa', outs: ['out'], cfg: () => ({}) },
    fork: { kind: 'progress', l: 'Iniciar em paralelo', outs: ['out', 'par'], cfg: () => ({}) },
    finish: { kind: 'progress', l: 'Concluir nível', outs: [], cfg: () => ({ message: '', requireAll: true }) },
    fail: { kind: 'fail', l: 'Falhar nível', outs: [], cfg: () => ({ message: '' }) },
    watch: { kind: 'fail', l: 'Vigia Condição', outs: ['out'], cfg: () => ({ cond: newCond('robot_died'), message: '', popup: true, popupSeconds: 4, repeat: false }) }
  };
  /* Guia de tutorial: destaca elementos JÁ EXISTENTES da interface (catálogo em js/content/ui-targets.js). Só orienta: não executa ação alguma do jogo.
     targets[] = { id, places: null|[locais] } (1..MAX_UI_TARGETS; a marcação termina quando QUALQUER um é clicado); wait = o fluxo só avança após o clique (false: a marcação segue ativa e o fluxo continua);
     timeout = limite opcional (s) que encerra a marcação sem clique; style = pulse | glow | arrow; label = texto curto junto ao elemento. */
  const MAX_UI_TARGETS = 6, UI_STYLES = { pulse: 'Piscar', glow: 'Brilho', arrow: 'Seta' }, UI_END = { click: 'Somente ao clicar no elemento', either: 'Ao clicar OU quando a condição for verdadeira', cond: 'Somente quando a condição for verdadeira' };
  NT.ui_mark = { kind: 'guide', l: 'Marcar elemento da interface', outs: ['out'], cfg: () => ({ targets: [{ id: 'run', places: null }], wait: true, timeout: null, style: 'pulse', label: '', end: 'click', cond: newCond('at_pos'), force: null }) }; // force: null | { team: 'player', key } = programa a abrir no Editor de Programação quando a marcação ativa; end/cond: encerramento (cond só vale com end != click; é avaliada como nas verificações, desde a ativação do bloco)
  /* Estrelas de pontuação: bloco "star" (op give/remove) atua sobre a estrela de posição `slot` (1..MAX_STARS). O total do nível = posições distintas dadas por blocos "give".
     Só valem com campaign.enabled e campaign.stars.enabled; a posição evita ultrapassar o máximo e permite caminhos alternativos para a mesma estrela. */
  const MAX_STARS = 5;
  NT.star = { kind: 'star', l: 'Dar/remover estrela', outs: ['out'], cfg: () => ({ op: 'give', slot: 1, label: '' }) };
  const starSlots = cp => [...new Set(((cp && cp.nodes) || []).filter(n => n && n.type === 'star' && n.cfg && n.cfg.op === 'give' && int(n.cfg.slot, [1, MAX_STARS])).map(n => n.cfg.slot))].sort((a, b) => a - b);
  const WAITS = ['mission', 'check', 'delay'], PERSIST = { death: ['keep', 'reset'], restart: ['keep', 'reset'], exit: ['keep', 'reset'] };

  const empty = () => ({ enabled: false, start: null, nodes: [], towerEnds: false, stars: { enabled: false, max: 3 }, persist: { death: 'keep', restart: 'keep', exit: 'keep' }, messages: { success: '', failure: '' } });
  const newNode = (type, id, x, y) => { const T = NT[type]; return { id, kind: T.kind, type, name: T.l, x: x || 0, y: y || 0, cfg: T.cfg(), next: nextOf(type, {}) }; };
  const nextId = cp => 'n' + (Math.max(0, ...cp.nodes.map(n => +String(n.id).slice(1) || 0)) + 1);
  function nextOf(type, src) { const o = {}, s = isObj(src) ? src : {}; for (const k of NT[type].outs) o[k] = k === 'par' ? (Array.isArray(s.par) ? s.par.filter(x => typeof x === 'string') : []) : (typeof s[k] === 'string' ? s[k] : null); return o; }

  const normItem = it => { const d = isObj(it) && CHECKS[it.type]; return d ? Object.assign(newItem(it.type), clone(it)) : clone(it); };
  const normCond = c => { const o = isObj(c) ? clone(c) : newCond(); o.items = Array.isArray(o.items) ? o.items.map(normItem) : []; return o; };
  function normNode(n) {
    const T = isObj(n) && NT[n.type], o = clone(n); if (!T) return o;
    o.kind = T.kind; if (typeof o.name !== 'string') o.name = T.l; if (n.type === 'check' && /^Verificação/.test(o.name)) o.name = o.name.replace(/^Verificação/, 'Condição'); // renomeação do bloco (id/tipo 'check' preservados) if (!Number.isFinite(o.x)) o.x = 0; if (!Number.isFinite(o.y)) o.y = 0;
    o.cfg = Object.assign(T.cfg(), isObj(o.cfg) ? o.cfg : {});
    if (n.type === 'availability') { const oc = isObj(n.cfg) ? n.cfg : {}; if (!Array.isArray(oc.items)) o.cfg.items = [Object.assign(newAvail(), ['team', 'what', 'id', 'op'].reduce((a, k) => (oc[k] !== undefined && (a[k] = oc[k]), a), {}))]; for (const k of ['team', 'what', 'id', 'op']) delete o.cfg[k]; o.cfg.items = o.cfg.items.map(i => Object.assign(newAvail(), isObj(i) ? i : {})); } // formato antigo (um item solto no cfg) vira lista
    if (n.type === 'message') { // migração: antigo "hint" (booleano) vira mode; a Dica antiga sempre aguardava Próximo, então none/time viram manual (comportamento preservado)
      const oc = isObj(n.cfg) ? n.cfg : {};
      if (!MSG_MODES.includes(oc.mode)) { o.cfg.mode = oc.hint === true ? 'hint' : 'normal'; if (oc.hint === true && (o.cfg.advance === 'none' || o.cfg.advance === 'time')) o.cfg.advance = 'manual'; }
      delete o.cfg.hint; }
    if (o.cfg.cond !== undefined) o.cfg.cond = normCond(o.cfg.cond);
    if (n.type === 'mission' && Array.isArray(o.cfg.objectives)) o.cfg.objectives = o.cfg.objectives.map((ob, i) => { const b = Object.assign({ id: 'o' + (i + 1), text: '', optional: false }, isObj(ob) ? ob : {}); b.cond = normCond(b.cond); return b; });
    if (n.type === 'spawn' && isObj(o.cfg.pos)) o.cfg.pos = Object.assign({ mode: 'tower', x: 24, y: 12, spread: 2, spawn: 'any' }, o.cfg.pos);
    o.next = nextOf(n.type, o.next); return o;
  }
  function normalize(c) {
    const d = empty(), o = isObj(c) ? clone(c) : {}; const r = Object.assign(d, o);
    r.persist = Object.assign(empty().persist, isObj(o.persist) ? o.persist : {}); r.messages = Object.assign(empty().messages, isObj(o.messages) ? o.messages : {});
    r.stars = { enabled: isObj(o.stars) && o.stars.enabled === true, max: isObj(o.stars) && Number.isInteger(o.stars.max) ? o.stars.max : 3 }; // max: quantidade máxima de estrelas do nível (1..MAX_STARS), definida por nível
    r.nodes = Array.isArray(o.nodes) ? o.nodes.map(normNode) : []; if (r.start === undefined) r.start = null; return r;
  }

  /* ---- validação. struct = formato/limites (sempre); logic = fluxo coerente (só com a campanha ativada); warn = avisos ---- */
  function vCond(c, tag, S) {
    if (!isObj(c) || !['all', 'any'].includes(c.combine) || !Array.isArray(c.items) || !int(c.items.length, [1, 4])) { S.push(tag + ': condição inválida (1 a 4 verificações; "todas" ou "qualquer").'); return; }
    c.items.forEach((it, i) => vItem(it, `${tag} · verificação ${i + 1}`, S));
  }
  let ARENA_CTX = null; // tamanho da arena do nível em validação (definido por validate); sem contexto vale a arena ativa
  const arenaOf = () => ARENA_CTX || CONFIG.arena;
  function vItem(it, tag, S) {
    const d = isObj(it) && CHECKS[it.type]; if (!d) { S.push(tag + ': tipo de verificação inválido.'); return; } const A = arenaOf();
    for (const k of d.k) { const v = it[k], ok = { team: () => TEAMS.includes(v), towerTeam: () => TEAMS.includes(v), cls: () => v === 'any' || !!CONFIG.classes[v], count: () => int(v, [it.type === 'units_alive' ? 0 : 1, 999]), cmp: () => ['gte', 'lte'].includes(v), percent: () => inr(v, [0, 100]), amount: () => int(v, [0, 999]),
      prog: () => v === 'tower' || v === 'towerGun' || !!CONFIG.classes[v], block: () => typeof v === 'string' && /^[\w-]{1,32}$/.test(v) && v !== 'start' && (typeof BLOCKS === 'undefined' || !!BLOCKS[v]),
      what: () => !!AVAIL[v], id: () => typeof v === 'string' && v.length <= 40, state: () => ['enabled', 'disabled'].includes(v),
      scope: () => ['since', 'attempt'].includes(v), where: () => ['point', 'tower_enemy', 'tower_player'].includes(v), x: () => inr(v, [0, A.w]), y: () => inr(v, [0, A.h]),
      ref: () => v === null || (typeof v === 'string' && v.length <= 24), obj: () => typeof v === 'string' && v.length <= 40, stage: () => ['done', 'pending'].includes(v),
      radius: () => inr(v, [0.5, 30]), seconds: () => inr(v, [0, 7200]), relative: () => typeof v === 'boolean', mission: () => v === null || typeof v === 'string' }[k];
      if (!ok()) S.push(`${tag}: parâmetro inválido (${k}).`); }
    if (it.not !== undefined && typeof it.not !== 'boolean') S.push(`${tag}: operador NÃO inválido.`);
    if (it.type === 'availability_is' && !availOk(it)) S.push(`${tag}: disponibilidade inexistente ou não permitida (bloco de programação e geração manual valem só para o jogador).`);
  }
  function vCfg(n, tag, S) {
    const c = n.cfg, str = (v, m) => typeof v === 'string' && v.length <= m, T = n.type;
    if (['mission', 'message', 'watch'].includes(T) && (typeof c.popup !== 'boolean' || !inr(c.popupSeconds, [1, 30]))) S.push(tag + ': pop-up inválido (duração de 1 a 30 s).'); // pop-up central (padrão: desligado)
    if (T === 'mission') {
      if (!str(c.title, 60) || !str(c.description, 240) || !str(c.successMsg, 120) || !['ordered', 'free'].includes(c.order) || typeof c.optional !== 'boolean' || typeof c.repeat !== 'boolean') S.push(tag + ': configuração da missão inválida (título até 60, descrição até 240).');
      if (!Array.isArray(c.objectives) || c.objectives.length > 10) { S.push(tag + ': até 10 objetivos.'); return; }
      const ids = new Set(); c.objectives.forEach((ob, i) => { const t = `${tag} · objetivo ${i + 1}`;
        if (!isObj(ob) || typeof ob.id !== 'string' || !ob.id || ids.has(ob.id) || !str(ob.text, 100) || typeof ob.optional !== 'boolean') S.push(t + ': inválido (id único; texto até 100).'); else { ids.add(ob.id); vCond(ob.cond, t, S); } });
    } else if (T === 'check') {
      vCond(c.cond, tag, S); if (!['wait', 'branch'].includes(c.onFalse) || !(c.timeout === null || inr(c.timeout, [0.5, 7200]))) S.push(tag + ': ação quando falso ou limite de espera inválidos.');
    } else if (T === 'spawn') {
      const k = CONFIG.classes[c.cls], p = c.pos;
      if (!TEAMS.includes(c.team) || !k || !(c.variant === null || (k.variants && c.variant in k.variants)) || !int(c.count, [1, 30]) || !int(c.times, [1, 20])) S.push(tag + ': geração inválida (tropa, variante, quantidade 1–30, vezes 1–20).');
      if (!isObj(p) || !['tower', 'tower_player', 'tower_enemy', 'point', 'spawn'].includes(p.mode) || !(p.spawn === 'any' || (typeof p.spawn === 'string' && /^[\w-]{1,24}$/.test(p.spawn))) || !inr(p.x, [0, arenaOf().w]) || !inr(p.y, [0, arenaOf().h]) || !inr(p.spread, [0, 10])) S.push(tag + ': posição de surgimento inválida.');
    } else if (T === 'resources') {
      if (!(TEAMS.includes(c.team) || c.team === 'all') || !['add', 'gen_on', 'gen_off', 'set_prod'].includes(c.op) || !int(c.times, [1, 20])) S.push(tag + ': bloco de recursos inválido (torre, ação ou vezes 1–20).');
      else if (c.op === 'add' && !int(c.amount, [1, 999])) S.push(tag + ': quantidade inválida (1–999).');
      else if (c.op === 'set_prod') {
        if (!(c.interval === null || inr(c.interval, [0.1, 60])) || !(c.perInterval === null || int(c.perInterval, [1, 50])) || !(c.max === null || int(c.max, [1, 999]))) S.push(tag + ': produção de recursos inválida (segundos 0,1–60; por intervalo 1–50; máximo 1–999).');
        else if (c.interval === null && c.perInterval === null && c.max === null) S.push(tag + ': defina ao menos um campo de produção (segundos por recurso, recursos por intervalo ou limite máximo da partida).');
      }
    } else if (T === 'tower_set') {
      if (!(TEAMS.includes(c.team) || c.team === 'all') || !['gun', 'production', 'both'].includes(c.what) || !['disable', 'enable'].includes(c.op) || !int(c.times, [1, 20])) S.push(tag + ': ativação de torre inválida.');
    } else if (T === 'availability') {
      if (!Array.isArray(c.items) || !int(c.items.length, [1, MAX_AVAIL]) || !int(c.times, [1, 20]) || c.items.some(i => !isObj(i) || !['enable', 'disable'].includes(i.op) || !availOk(i))) S.push(tag + ': disponibilidade inválida (1 a ' + MAX_AVAIL + ' itens; escolha uma tropa, arma, bloco de programação ou geração manual existente; bloco e geração manual valem só para o jogador).');
    } else if (T === 'obstacle') {
      if (!int(c.index, [0, 999]) || !['open', 'close'].includes(c.op) || !int(c.times, [1, 20])) S.push(tag + ': área inválida.');
    } else if (T === 'message') {
      if (!str(c.text, MSG_MAX) || !['info', 'warn', 'ok'].includes(c.tone) || !inr(c.seconds, [1, 60]) || !int(c.times, [1, 20])) S.push(tag + ': mensagem inválida (até ' + MSG_MAX + ' caracteres).');
      if (!str(c.title, 60) || !['none', 'time', 'manual', 'link'].includes(c.advance) || typeof c.link !== 'string' || c.link.length > 40 || typeof c.nextBtn !== 'boolean' || !inr(c.advanceSeconds, [1, 600]) || !((MSG_MODES.includes(c.mode) && typeof c.minimizable === 'boolean') || (c.mode === undefined && typeof c.hint === 'boolean')) || !['none', 'during', 'keep'].includes(c.pause)) S.push(tag + ': título (até 60), aparência, avanço, minimizar ou pausa inválidos.');
      else if (c.pause !== 'none' && !msgWaits(c)) S.push(tag + ': a pausa exige avanço por tempo, manual ou vinculado (senão a mensagem não espera). Para só pausar/iniciar o jogo use o bloco "Pausar / iniciar o jogo".');
    } else if (T === 'delay') { if (!inr(c.seconds, [0.1, 600])) S.push(tag + ': espera de 0,1 a 600 s.'); }
    else if (T === 'game_ctl') { if (!['pause', 'resume'].includes(c.op) || !int(c.times, [1, 20])) S.push(tag + ': controle de jogo inválido.'); }
    else if (T === 'finish') { if (!str(c.message, 160) || typeof c.requireAll !== 'boolean') S.push(tag + ': conclusão inválida.'); }
    else if (T === 'star') { if (!['give', 'remove'].includes(c.op) || !int(c.slot, [1, MAX_STARS]) || !str(c.label, 80)) S.push(`${tag}: estrela inválida (o nível comporta no máximo ${MAX_STARS} estrelas: posição de 1 a ${MAX_STARS}; requisito até 80 caracteres).`); }
    else if (T === 'ui_mark') {
      if (c.force !== null && c.force !== undefined && !(isObj(c.force) && c.force.team === 'player' && (c.force.key === 'tower' || c.force.key === 'towerGun' || !!CONFIG.classes[c.force.key]))) S.push(`${tag}: programa a abrir inválido (Torre ou classe de robô existente).`);
      if (!Array.isArray(c.targets) || !int(c.targets.length, [1, MAX_UI_TARGETS]) || !c.targets.every(t => isObj(t) && UITARGETS.valid(t))) S.push(`${tag}: marcação inválida (1 a ${MAX_UI_TARGETS} elementos existentes da interface; locais válidos para cada um).`);
      if (typeof c.wait !== 'boolean' || !UI_STYLES[c.style] || !str(c.label, 80) || !(c.timeout === null || inr(c.timeout, [1, 7200]))) S.push(`${tag}: estilo, texto (até 80 caracteres) ou limite de tempo (1 a 7200 s) inválidos.`);
    }
    else if (T === 'ui_mark') { if (!UI_END[c.end]) S.push(`${tag}: forma de encerramento inválida.`); else if (c.end !== 'click') vCond(c.cond, tag, S); }
    else if (T === 'fail') { if (!str(c.message, 160)) S.push(tag + ': mensagem de falha até 160 caracteres.'); }
    else if (T === 'watch') { vCond(c.cond, tag, S); if (!str(c.message, 160)) S.push(tag + ': mensagem até 160 caracteres.'); if (c.repeat !== undefined && typeof c.repeat !== 'boolean') S.push(tag + ': opção de repetição inválida.'); }
  }
  const edgesOf = n => { const x = n.next || {}, o = []; for (const k of ['out', 'yes', 'no']) if (typeof x[k] === 'string') o.push(x[k]); return o.concat(Array.isArray(x.par) ? x.par : []); };
  function sccs(ids, adj) {
    let i = 0; const st = [], on = {}, ix = {}, low = {}, out = [];
    const dfs = v => { ix[v] = low[v] = i++; st.push(v); on[v] = true; for (const w of adj[v]) { if (!(w in ix)) { dfs(w); low[v] = Math.min(low[v], low[w]); } else if (on[w]) low[v] = Math.min(low[v], ix[w]); }
      if (low[v] === ix[v]) { const c = []; let w; do { w = st.pop(); on[w] = false; c.push(w); } while (w !== v); out.push(c); } };
    ids.forEach(v => { if (!(v in ix)) dfs(v); }); return out;
  }
  /** Bloco ao qual a mensagem em construção se refere (null = erro global). Lista de mensagens com vetor paralelo `ref`: ref[i] = id do bloco da mensagem i (ou null).
      Mantém o contrato de strings de struct/logic/warn; o editor usa `ref` para realçar o bloco e navegar até ele. */
  let CUR = null;
  const refArr = () => { const a = [], ref = []; a.ref = ref; a.push = m => { ref.push(CUR); return Array.prototype.push.call(a, m); }; return a; };
  function analyze(cp, ctx) { CUR = null; try { return analyzeInner(cp, ctx); } finally { CUR = null; } }
  function analyzeInner(cp, ctx) {
    const S = refArr(), L = refArr(), Wn = refArr();
    if (!isObj(cp) || typeof cp.enabled !== 'boolean' || typeof cp.towerEnds !== 'boolean' || !Array.isArray(cp.nodes) || !(cp.start === null || typeof cp.start === 'string')) return { struct: ['Dados da campanha inválidos.'], logic: [], warn: [] };
    if (!isObj(cp.persist) || Object.keys(PERSIST).some(k => !PERSIST[k].includes(cp.persist[k]))) S.push('Regras de persistência inválidas.');
    if (cp.stars !== undefined && (!isObj(cp.stars) || typeof cp.stars.enabled !== 'boolean' || !(cp.stars.max === undefined || int(cp.stars.max, [1, MAX_STARS])))) S.push(`Configuração de estrelas inválida (quantidade máxima de 1 a ${MAX_STARS}).`);
    if (!isObj(cp.messages) || typeof cp.messages.success !== 'string' || typeof cp.messages.failure !== 'string' || cp.messages.success.length > 160 || cp.messages.failure.length > 160) S.push('Mensagens de conclusão/falha inválidas (até 160 caracteres).');
    if (cp.nodes.length > 80) S.push('Até 80 blocos por nível.');
    const N = {}, nm = n => `"${n.name || n.id}"`;
    for (const n of cp.nodes) {
      CUR = null;
      if (!isObj(n) || typeof n.id !== 'string' || !/^[\w-]{1,24}$/.test(n.id) || N[n.id] || !NT[n.type] || NT[n.type].kind !== n.kind) { S.push('Bloco inválido (id único, tipo e categoria).'); continue; }
      N[n.id] = n; CUR = n.id; const tag = 'Bloco ' + nm(n);
      if (typeof n.name !== 'string' || n.name.length > 40 || !Number.isFinite(n.x) || !Number.isFinite(n.y) || !isObj(n.cfg) || !isObj(n.next)) { S.push(tag + ': nome (até 40), posição ou conexões inválidos.'); continue; }
      vCfg(n, tag, S);
    }
    CUR = null;
    if (S.length) return { struct: S, logic: [], warn: [] };
    const ids = Object.keys(N), nodes = ids.map(i => N[i]);
    // ---- lógica ----
    if (!nodes.length) L.push('A campanha não tem blocos.');
    if (cp.start === null || !N[cp.start]) L.push('Defina um bloco inicial existente.'); else if (N[cp.start].type === 'watch') L.push('O bloco inicial não pode ser uma vigília.');
    for (const n of nodes) { CUR = n.id; const tag = 'Bloco ' + nm(n), T = NT[n.type];
      for (const t of edgesOf(n)) { if (!N[t]) L.push(`${tag}: conexão para bloco inexistente (${t}).`); else if (N[t].type === 'watch') L.push(`${tag}: vigília não pode receber conexões.`); }
      const o = n.next; if (T.outs.includes('out') && !o.out && !(n.type === 'fork' && o.par.length)) L.push(`${tag}: sem saída (bloco sem continuação).`);
      if (n.type === 'check' && !o.yes) L.push(`${tag}: falta a saída "Sim".`);
      if (n.type === 'check' && !o.no && (n.cfg.onFalse === 'branch' || n.cfg.timeout !== null)) L.push(`${tag}: falta a saída "Não".`);
      if (n.type === 'fork' && o.par.length > 4) L.push(`${tag}: até 4 ramos paralelos.`);
      if (n.type === 'mission' && !n.cfg.title.trim()) L.push(`${tag}: a missão precisa de um título.`);
      if (n.type === 'mission' && !n.cfg.objectives.some(b => !b.optional)) L.push(`${tag}: a missão precisa de ao menos um objetivo obrigatório.`);
      if (n.type === 'spawn' && n.cfg.pos.mode === 'spawn' && ctx && Array.isArray(ctx.spawnIds)) { if (n.cfg.pos.spawn !== 'any' && !ctx.spawnIds.includes(n.cfg.pos.spawn)) L.push(`${tag}: o ponto de geração escolhido não existe no mapa do nível.`); else if (!ctx.spawnIds.length) Wn.push(`${tag}: o mapa não tem pontos de geração; os robôs surgirão na torre do time.`); }
      if (n.type === 'obstacle' && ctx && Number.isInteger(ctx.obstacles) && n.cfg.index >= ctx.obstacles) L.push(`${tag}: o obstáculo ${n.cfg.index + 1} não existe no mapa do nível.`);
      const unused = n.type === 'ui_mark' && n.cfg.end === 'click'; // condição de encerramento ignorada neste modo (ver uiClick/visitGuide): não exige alvo válido
      const conds = unused ? [] : n.cfg.cond ? [n.cfg.cond] : n.type === 'mission' ? n.cfg.objectives.map(b => b.cond) : [];
      const own = unused ? [] : n.type === 'mission' ? n.cfg.objectives.map(b => [b.cond, b.id]) : n.cfg.cond ? [[n.cfg.cond, null]] : [];
      for (const [c, oid] of own) for (const it of c.items) if (it.type === 'step_state') { const t = it.ref && N[it.ref];
        if (!t || !STEP_TYPES.includes(t.type)) L.push(`${tag}: a condição de etapa não tem alvo válido (escolha uma Missão, um Guia, uma Mensagem ou uma Condição existente).`);
        else if (it.obj && (t.type !== 'mission' || !t.cfg.objectives.some(b => b.id === it.obj))) L.push(`${tag}: o objetivo escolhido na condição de etapa não existe.`);
        else if (it.ref === n.id && (n.type !== 'mission' || !it.obj || it.obj === oid)) L.push(`${tag}: a condição de etapa não pode depender do próprio bloco/objetivo (nunca seria satisfeita).`); }
      for (const c of conds) for (const it of c.items) if (it.type === 'missions_done' && !(it.mission && N[it.mission] && N[it.mission].type === 'mission')) L.push(`${tag}: "missão concluída" referencia uma missão inexistente.`);
    }
    CUR = null;
    // alcance a partir do início e das vigílias
    const seen = new Set(), walk = id => { if (!N[id] || seen.has(id)) return; seen.add(id); edgesOf(N[id]).forEach(walk); };
    if (N[cp.start]) walk(cp.start); nodes.filter(n => n.type === 'watch').forEach(n => walk(n.id));
    for (const n of nodes) if (!seen.has(n.id)) { CUR = n.id; Wn.push(`Bloco ${nm(n)} é inalcançável a partir do início.`); CUR = null; }
    if (N[cp.start]) { const reach = new Set(), w2 = id => { if (!N[id] || reach.has(id)) return; reach.add(id); edgesOf(N[id]).forEach(w2); }; w2(cp.start);
      if (!nodes.some(n => n.type === 'finish' && reach.has(n.id)) && !cp.towerEnds) L.push('Nenhum bloco "Concluir nível" é alcançável (ou ative "destruir a torre inimiga encerra o nível").');
      for (const n of nodes) if (n.type === 'mission' && !n.cfg.optional && !reach.has(n.id)) { CUR = n.id; L.push(`Missão obrigatória ${nm(n)} é inalcançável: o nível não poderia ser concluído.`); CUR = null; } }
    // estrelas: com a opção ligada exige de 1 a MAX_STARS estrelas alcançáveis; desligada, os blocos são ignorados
    { const on = isObj(cp.stars) && cp.stars.enabled === true, sn = nodes.filter(n => n.type === 'star'), all = starSlots(cp), got = starSlots({ nodes: sn.filter(n => seen.has(n.id)) });
      if (on) {
        if (!all.length) L.push(`Estrelas ativadas, mas nenhum bloco "Dar estrela" foi criado: o nível precisa de 1 a ${MAX_STARS} estrelas.`);
        else if (!got.length) L.push('Estrelas ativadas, mas nenhum bloco "Dar estrela" é alcançável a partir do início.');
        const mx = Number.isInteger(cp.stars.max) ? cp.stars.max : 3;
        for (const n of sn) if (n.cfg.slot > mx) { CUR = n.id; L.push(`Bloco ${nm(n)}: estrela ${n.cfg.slot} ultrapassa o máximo de ${mx} estrela(s) definido para este nível.`); CUR = null; }
        if (all.length && all.some(s => s <= mx) && starSlots({ nodes: sn }).filter(s => s <= mx).length < mx) Wn.push(`O máximo é ${mx} estrela(s), mas nem todas as posições de 1 a ${mx} são dadas por algum bloco "Dar estrela": as faltantes nunca serão conquistadas.`);
        for (const n of sn) if (n.cfg.op === 'remove' && !all.includes(n.cfg.slot)) Wn.push(`Bloco ${nm(n)}: remove a estrela ${n.cfg.slot}, que nenhum bloco "Dar estrela" concede.`);
        if (!cp.enabled) Wn.push('As estrelas só valem com a campanha ativa neste nível.');
      } else if (sn.length) Wn.push('Há blocos de estrela, mas as estrelas estão desativadas neste nível: os blocos são ignorados.'); }
    // mensagem com avanço "link": o bloco vinculado precisa existir (Guia ou Missão); automático exige um Guia/Missão adiante no fluxo
    ids.forEach(i => { const n = N[i]; CUR = n.id; if (n.type !== 'message' || n.cfg.advance !== 'link') return; const t = n.cfg.link ? N[n.cfg.link] : N[autoLink(N, n)];
      if (!t || !(t.kind === 'guide' || t.kind === 'mission')) L.push(nm(n) + ': o bloco vinculado ' + (n.cfg.link ? 'não existe ou não é Guia/Missão.' : 'automático não encontrou um Guia/Missão adiante (ligue a saída a um bloco de Guia ou Missão ou escolha o bloco).')); });
    CUR = null;
    // ciclos: laço sem espera = erro (travaria o jogo); ciclo com ação = aviso (cada ação é limitada por "vezes")
    const adj = {}; ids.forEach(i => adj[i] = edgesOf(N[i]).filter(t => N[t]));
    for (const c of sccs(ids, adj)) {
      const cyc = c.length > 1 || adj[c[0]].includes(c[0]); if (!cyc) continue; CUR = c[0]; const lbl = c.map(i => nm(N[i])).join(', ');
      if (!c.some(i => WAITS.includes(N[i].type) || (N[i].type === 'ui_mark' && N[i].cfg.wait) || (N[i].type === 'message' && msgBlocks(N[i].cfg)))) L.push('Ciclo sem espera (laço infinito): ' + lbl + '.');
      else if (c.some(i => N[i].kind === 'action' && N[i].type !== 'delay')) Wn.push('Ciclo com ações (cada ação respeita o limite "vezes"): ' + lbl + '.');
    }
    return { struct: S, logic: L, warn: Wn };
  }
  /** Erros que impedem salvar o nível: estrutura sempre; lógica somente com a campanha ativada. */
  const validate = (cp, ctx) => { ARENA_CTX = ctx && ctx.arena || null; try { const a = analyze(cp, ctx); return a.struct.concat(isObj(cp) && cp.enabled ? a.logic : []); } finally { ARENA_CTX = null; } };

  return { KINDS, CHECKS, STEP_TYPES, NT, AVAIL, newAvail, MAX_AVAIL, availKey, availDefault, availOk, WAITS, MAX_STARS, MAX_UI_TARGETS, UI_STYLES, UI_END, msgWaits, msgBlocks, autoLink, MSG_MAX, MSG_MODES, starSlots, empty, normalize, newNode, newItem, newCond, nextId, edgesOf, analyze, validate };
})();
