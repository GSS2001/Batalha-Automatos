'use strict';
/* ===================== CATÁLOGO DE BLOCOS ===================== */
const CLS_OPTS = CLS_KEYS.map(k => [k, CONFIG.classes[k].short]);
const OPS = [['>', '>'], ['<', '<'], ['>=', '>='], ['<=', '<='], ['==', '==']];
const SRC_OPTS = [['dist', 'Distância do alvo (m)', 'r'], ['distBand', 'Faixa de distância do alvo', 'r'], ['allyDistBand', 'Faixa de distância do aliado mais próximo', 'r'], ['hp', 'Vida % da unidade', 'r'], ['shield', 'Escudo % da unidade', 'r'], ['tgtHp', 'Vida % do inimigo alvo', 'r'], ['tgtShield', 'Escudo % do inimigo alvo', 'r'], ['allyDist', 'Distância do aliado mais próximo (m)', 'r'], ['speed', 'Velocidade da unidade (m/s)', 'r'], ['tgtSpeed', 'Velocidade do inimigo alvo (m/s)', 'r'], ['res', 'Recursos da Torre', 'rt'],
  ['towerHp', 'Vida % da Torre aliada', 'rt'], ['enemyTowerHp', 'Vida % da Torre inimiga', 'rt'], ['baseDist', 'Distância até a Base aliada (m)', 'r'], ['enemyTowerDist', 'Distância até a Torre inimiga (m)', 'r'], ['healDist', 'Distância até Restauração mais próxima (m)', 'r'], ['healCloser', 'Restauração mais perto que a Base (1 = sim, 0 = não)', 'r'], ['enemies', 'Inimigos detectados', 'rt'], ['allies', 'Aliados em campo', 'rt'], ['time', 'Tempo de partida (s)', 'rt'], ['attacked', 'Sendo atacado (1 = sim, 0 = não)', 'r']];
/** Fontes de Comparar Informação que usam faixas (sem operador/valor); as demais continuam numéricas. */
const BAND_SRC = ['distBand', 'allyDistBand'], NUM_SRC = SRC_OPTS.map(o => o[0]).filter(k => !BAND_SRC.includes(k));
const CATS = { flow: 'Fluxo', combat: 'Combate', perc: 'Percepção', cond: 'Condições', prod: 'Produção' };
const num = (k, l, def, min, max, step) => ({ k, l, t: 'num', def, min, max, step: step || 1 });
const sel = (k, l, def, o, when) => ({ k, l, t: 'sel', def, o, when });
const opP = (d) => sel('op', 'operador', d, OPS);
/** Parâmetro condicional: visível/validado só quando params[when.k] ∈ when.v (valor único ou lista). Único ponto usado por editor, painel de propriedades e validador. */
const paramOn = (s, p) => !s.when || [].concat(s.when.v).includes((p || {})[s.when.k]);
/** Origem do alvo de Atacar / Ir até o Inimigo: 'cur' = alvo atual da unidade (u.target), definido por Selecionar Alvo, Ir até o Inimigo ou Avançar até a Torre Inimiga; as demais buscam o próprio alvo por raio. */
const TGT_PREF = [['cur', 'Alvo atual'], ['nearest', 'Mais próximo'], ['farthest', 'Mais longe']], PREF_ON = { k: 'pref', v: ['nearest', 'farthest'] }, BRK_ON = { k: 'brk', v: 'yes' };
/** Objeto avaliado por Vida/Escudo Percentual. 'self' é o padrão (programas antigos mantêm o comportamento); 'target' lê u.target e é falso sem alvo válido. */
const WHO_PARAM = () => sel('who', 'objeto avaliado', 'self', [['self', 'Próprio robô'], ['target', 'Inimigo alvo']]);
/** Faixas de distância (máscara de bits, ver dist-bands.js). op/v só aparecem em blocos antigos mantidos no modo numérico (bands = -1). */
const BANDS_PARAM = () => ({ k: 'bands', l: 'faixas de distância', t: 'bands', def: 1 }), BANDS_LG = { k: 'bands', v: -1 };
const ALLY_CRIT = [['nearest', 'mais próximo'], ['farthest', 'mais distante'], ['lowHp', 'de menor vida']];
/** Chave da classe ou torre correspondente ao programa p ou contexto atual do editor */
function progKey(p) {
  if (typeof p === 'string') return p;
  if (!p) { if (typeof ed !== 'undefined' && ed && ed.key) return ed.key; return null; }
  if (p.cls) return p.cls;
  if (p.id) { const parts = String(p.id).split('.'); if (parts.length > 1) return parts[1]; }
  if (p.ctx === 'tower') return 'tower';
  if (typeof ed !== 'undefined' && ed && ed.key) return ed.key;
  return null;
}

/** Limites de visão e percepção da classe/torre (fonte única para blocos, editor, validador e migração). */
function classLimits(key) {
  const k = progKey(key);
  if (k === 'tower' || k === 'towerGun') {
    const v = (typeof TCFG === 'function' && TCFG('player') ? TCFG('player').vision : null) || (CONFIG.tower && CONFIG.tower.vision) || 9;
    const p = (typeof TCFG === 'function' && TCFG('player') ? TCFG('player').perception : null) || (CONFIG.tower && CONFIG.tower.perception) || 12;
    return { vision: v, perception: p };
  }
  const c = (CONFIG.classes && k && CONFIG.classes[k]) || null;
  const v = (c && c.vision) || CONFIG.vision || 5;
  const p = (c && c.perception) || CONFIG.perception || 8;
  return { vision: v, perception: p };
}

/** Resolução dinâmica de especificações de parâmetros com limites e rótulos cientes da classe */
function resolveParamSpec(s, n, p) {
  if (!s || !n) return s;
  const k = progKey(p);
  const lim = classLimits(k);
  if (n.type === 'detected' && s.k === 'vis') {
    const isSeen = (n.p && n.p.mode === 'seen');
    const maxVal = isSeen ? lim.vision : lim.perception;
    const label = isSeen ? `visão (m, máx. ${maxVal})` : `percepção (m, máx. ${maxVal})`;
    return Object.assign({}, s, { min: 0, max: maxVal, l: label, def: 0 });
  }
  if (n.type === 'tDetect' && s.k === 'vis') {
    const maxVal = lim.vision;
    return Object.assign({}, s, { min: 0, max: maxVal, l: `visão (m, máx. ${maxVal})`, def: 0 });
  }
  if (n.type === 'moveEnemy' && s.k === 'det') {
    const maxVal = lim.perception;
    return Object.assign({}, s, { min: 0, max: maxVal, l: `percepção (m, máx. ${maxVal})`, def: 0 });
  }
  if (n.type === 'moveEnemy' && s.k === 'dmin') {
    return Object.assign({}, s, { min: 0, max: 20, l: 'distância mínima do inimigo (m, 0=auto)' });
  }
  if (n.type === 'select' && s.k === 'r') {
    const maxVal = lim.vision;
    return Object.assign({}, s, { min: 0, max: maxVal, l: `raio de busca (m, máx. ${maxVal})`, def: 0 });
  }
  if (n.type === 'enemiesCnt' && s.k === 'r') {
    const isTowerReg = n.p && (n.p.region === 'own' || n.p.region === 'enemy');
    const maxVal = isTowerReg ? classLimits('tower').perception : lim.perception;
    return Object.assign({}, s, { min: 0.5, max: maxVal, l: `raio de busca (m, máx. ${maxVal})` });
  }
  if (n.type === 'threat' && s.k === 'r') {
    const maxVal = lim.perception;
    return Object.assign({}, s, { min: 0.5, max: maxVal, l: `raio (m, máx. ${maxVal})` });
  }
  if (n.type === 'retreat' && s.k === 'd') {
    return Object.assign({}, s, { min: 1, max: 20, l: 'distância (m)' });
  }
  if (n.type === 'keepDist' && s.k === 'd') {
    return Object.assign({}, s, { min: 1, max: 20, l: 'distância (m)' });
  }
  if (n.type === 'selectAlly' && s.k === 'r') {
    const maxVal = lim.perception;
    return Object.assign({}, s, { min: 0, max: maxVal, l: `raio de busca (m, máx. ${maxVal})`, def: 0 });
  }
  if (n.type === 'followAlly' && s.k === 'd') {
    return Object.assign({}, s, { min: 1, max: 20, l: 'distância a manter (m)' });
  }
  if (n.type === 'focusAllyTarget' && s.k === 'r') {
    const maxVal = lim.perception;
    return Object.assign({}, s, { min: 0, max: maxVal, l: `raio de busca (m, máx. ${maxVal})`, def: 0 });
  }
  if (n.type === 'allyUnderAttack' && s.k === 'r') {
    const maxVal = lim.perception;
    return Object.assign({}, s, { min: 0, max: maxVal, l: `raio de busca (m, máx. ${maxVal})`, def: 0 });
  }
  if (n.type === 'protectAlly' && s.k === 'd') {
    return Object.assign({}, s, { min: 0.5, max: 5, l: 'distância à frente (m)' });
  }
  if (n.type === 'alliesCnt' && s.k === 'r') {
    const maxVal = lim.perception;
    return Object.assign({}, s, { min: 0.5, max: maxVal, l: `raio de busca (m, máx. ${maxVal})` });
  }
  return s;
}

/** Migração na importação: bloco detected (5 -> 0, clamp no teto, mode padrão perceived) */
function migrateDetected(pp, raw, progKey) {
  if (!raw) return;
  if (pp.mode === undefined) pp.mode = raw.mode || 'perceived';
  const lim = classLimits(progKey);
  const maxV = pp.mode === 'seen' ? lim.vision : lim.perception;
  if (raw.vis === 5) {
    pp.vis = 0;
  } else if (typeof raw.vis === 'number') {
    if (raw.vis > maxV) pp.vis = maxV;
    else if (raw.vis < 0) pp.vis = 0;
    else pp.vis = raw.vis;
  }
}

/** Migração na importação: bloco tDetect (8 ou 9 ou 5 -> 0, clamp máx. 9) */
function migrateTDetect(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits('tower');
  const maxV = lim.vision;
  if (raw.vis === 8 || raw.vis === 9 || raw.vis === 5) {
    pp.vis = 0;
  } else if (typeof raw.vis === 'number') {
    if (raw.vis > maxV) pp.vis = maxV;
    else if (raw.vis < 0) pp.vis = 0;
    else pp.vis = raw.vis;
  }
}

/** Migração na importação: bloco advance */
function migrateAdvance(pp, raw) { if (raw) migrateBrk(pp, raw, 'advance'); }
/** Converte os parâmetros removidos "parar se ver inimigo" (brk) e "exigir linha de visão" (blos) em condições de parada equivalentes.
    Só atua em dados antigos: com "stops" já gravado e sem brk/blos, nada muda. Sem brk no arquivo, vale o padrão antigo (parar ao ver; Avançar sem exigir linha de visão). */
function migrateBrk(pp, raw, type) {
  const old = raw.brk !== undefined || raw.blos !== undefined, had = Array.isArray(raw.stops);
  if (had && !old) return;
  const brk = raw.brk !== undefined ? raw.brk : 'yes', blos = type === 'advance' ? (raw.blos !== undefined ? raw.blos : 'no') : 'yes';
  const L = had ? raw.stops.slice() : [], c = brk === 'shoot' && type === 'advance' ? 'reach' : brk === 'yes' ? (blos === 'no' ? 'seen' : 'sight') : null;
  if (c) L.push({ c, p: {}, neg: false, g: L.length ? 'or' : 'and' });
  pp.stops = L; delete pp.brk; delete pp.blos;
}

/** Migração na importação: bloco moveEnemy */
function migrateMoveEnemy(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits(progKey);
  if (typeof raw.det === 'number') {
    if (raw.det > lim.perception) pp.det = lim.perception;
    else if (raw.det < 0) pp.det = 0;
  }
  if (typeof raw.dmin === 'number') {
    if (raw.dmin > 20) pp.dmin = 20;
    else if (raw.dmin < 0) pp.dmin = 0;
  }
}

/** Migração na importação: bloco select */
function migrateSelect(pp, raw, progKey) {
  if (!raw) return;
  if (!pp.kind) pp.kind = raw.kind || 'all';
  const lim = classLimits(progKey);
  if (typeof raw.r === 'number') {
    if (raw.r > lim.vision) pp.r = lim.vision;
    else if (raw.r < 0) pp.r = 0;
    else pp.r = raw.r;
  } else {
    pp.r = 0;
  }
}

/** Migração na importação: bloco attack */
function migrateAttack(pp, raw) {
  if (!raw) return;
  delete pp.pref;
  delete pp.kind;
  delete pp.r;
}

/** Migração na importação: bloco enemiesCnt */
function migrateEnemiesCnt(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits(progKey);
  const isTowerReg = raw.region === 'own' || raw.region === 'enemy';
  const maxV = isTowerReg ? classLimits('tower').perception : lim.perception;
  if (typeof raw.r === 'number') {
    if (raw.r > maxV) pp.r = maxV;
    else if (raw.r < 0.5) pp.r = 0.5;
  }
}

/** Migração na importação: bloco threat */
function migrateThreat(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits(progKey);
  if (typeof raw.r === 'number') {
    if (raw.r > lim.perception) pp.r = lim.perception;
    else if (raw.r < 0.5) pp.r = 0.5;
  }
}

/** Migração na importação: bloco retreat */
function migrateRetreat(pp, raw) {
  if (!raw) return;
  if (typeof raw.d === 'number') {
    if (raw.d > 20) pp.d = 20;
    else if (raw.d < 1) pp.d = 1;
  }
}

/** Migração na importação: bloco keepDist */
function migrateKeepDist(pp, raw) {
  if (!raw) return;
  if (typeof raw.d === 'number') {
    if (raw.d > 20) pp.d = 20;
    else if (raw.d < 1) pp.d = 1;
  }
}

/** Migração na importação: bloco selectAlly */
function migrateSelectAlly(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits(progKey);
  if (typeof raw.r === 'number') {
    if (raw.r > lim.perception) pp.r = lim.perception;
    else if (raw.r < 0) pp.r = 0;
  }
}

/** Migração na importação: bloco followAlly */
function migrateFollowAlly(pp, raw) {
  if (!raw) return;
  migrateBrk(pp, raw, 'followAlly');
  if (typeof raw.d === 'number') {
    if (raw.d > 20) pp.d = 20;
    else if (raw.d < 1) pp.d = 1;
  }
}

/** Migração na importação: bloco focusAllyTarget */
function migrateFocusAllyTarget(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits(progKey);
  if (typeof raw.r === 'number') {
    if (raw.r > lim.perception) pp.r = lim.perception;
    else if (raw.r < 0) pp.r = 0;
  }
}

/** Migração na importação: bloco allyUnderAttack */
function migrateAllyUnderAttack(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits(progKey);
  if (typeof raw.r === 'number') {
    if (raw.r > lim.perception) pp.r = lim.perception;
    else if (raw.r < 0) pp.r = 0;
  }
}

/** Migração na importação: bloco protectAlly */
function migrateProtectAlly(pp, raw) {
  if (!raw) return;
  if (typeof raw.d === 'number') {
    if (raw.d > 5) pp.d = 5;
    else if (raw.d < 0.5) pp.d = 0.5;
  }
}

/** Migração na importação: bloco alliesCnt */
function migrateAlliesCnt(pp, raw, progKey) {
  if (!raw) return;
  const lim = classLimits(progKey);
  if (typeof raw.r === 'number') {
    if (raw.r > lim.perception) pp.r = lim.perception;
    else if (raw.r < 0.5) pp.r = 0.5;
  }
}

const BLOCKS = {
  start:      { cat: 'flow', label: 'Início', kind: 'start', ctx: 'rt', desc: 'Ponto de entrada do programa.' },
  wait:       { cat: 'flow', label: 'Aguardar', kind: 'act', ctx: 'rt', blocking: true, desc: 'Pausa a execução.', params: [num('s', 'segundos', 1, 0.1, 60, 0.1)] },
  restart:    { cat: 'flow', label: 'Reiniciar Ciclo', kind: 'jump', ctx: 'rt', desc: 'Volta a um ponto do programa (cede um quadro).', params: [{ k: 'to', l: 'voltar para', t: 'node', def: 'start' }] },
  spawn:      { cat: 'prod', label: 'Gerar Robô', kind: 'act', ctx: 't', blocking: true, desc: 'Autoriza a produção: verifica custo, intervalo e fila.', params: [sel('cls', 'classe', 'sword', CLS_OPTS), sel('variant', 'arma', 'pistol', [['pistol', 'Pistola'], ['mg', 'Metralhadora']], { k: 'cls', v: 'gun' }), sel('mode', 'sem recursos', 'wait', [['wait', 'aguardar'], ['skip', 'pular']]), sel('pos', 'gerar em', 'tower', [['tower', 'na Torre'], ['spawn', 'ponto de geração']]), { k: 'spot', l: 'ponto', t: 'spot', def: 'any', when: { k: 'pos', v: 'spawn' } }], legacy: { pos: 'tower', spot: 'any' } },
  waitRes:    { cat: 'prod', label: 'Aguardar Recursos', kind: 'act', ctx: 't', blocking: true, desc: 'Espera a Torre juntar recursos.', params: [num('v', 'recursos ≥', 10, 1, 200), num('tmo', 'limite (s, 0=∞)', 0, 0, 300)] },
  // legacy: valores de parâmetros ausentes em programas salvos antes da existência do parâmetro (aplicados na importação; preservam o comportamento antigo).
  attack:     { cat: 'combat', label: 'Atacar', kind: 'act', ctx: 'r', blocking: true, desc: 'Ataca o alvo atual respeitando a cadência.', migrate: migrateAttack,
    params: [num('hits', 'ataques (0=até acabar)', 1, 0, 99)] },
  reload:     { cat: 'combat', label: 'Recarregar Arma', kind: 'act', ctx: 'r', blocking: true, desc: 'Aguarda o intervalo de disparo terminar; segue se a arma já está pronta.' },
  avoid:      { cat: 'combat', label: 'Desviar de Obstáculos', kind: 'act', ctx: 'r', desc: 'Define a distância de segurança de obstáculos ao navegar.', params: [num('d', 'distância mínima (m)', 1, 0.2, 5, 0.1)] },
  defend:     { cat: 'combat', label: 'Defender', kind: 'act', ctx: 'r', blocking: true, desc: 'Postura defensiva (reduz dano; só com escudo).', params: [num('s', 'segundos', 1.5, 0.2, 20, 0.1)] },
  retreat:    { cat: 'combat', label: 'Recuar', kind: 'act', ctx: 'r', blocking: true, desc: 'Afasta-se do alvo/ameaça.', migrate: migrateRetreat, params: [num('d', 'distância (m)', 6, 1, 20, 0.5)] },
  moveEnemy:  { cat: 'combat', label: 'Ir até o Inimigo', kind: 'act', ctx: 'r', blocking: true, desc: 'Move-se até o alvo atual ou o inimigo mais próximo/mais longe.', legacy: { pref: 'cur' }, migrate: migrateMoveEnemy,
    params: [sel('pref', 'alvo', 'cur', TGT_PREF), Object.assign(num('det', 'distância de detecção (m)', 0, 0, 20, 0.5), { when: PREF_ON }), num('dmin', 'distância mínima do inimigo (m, 0=auto)', 0, 0, 20, 0.1)] },
  goBase:     { cat: 'combat', label: 'Ir até a Base', kind: 'act', ctx: 'r', blocking: true, desc: 'Vai à região de reparo da Torre.' },
  goHeal:     { cat: 'combat', label: 'Ir ao Ponto de Restauração', kind: 'act', ctx: 'r', blocking: true, desc: 'Vai ao ponto de restauração acessível mais próximo.', params: [num('stop', 'distância do centro p/ chegar (m)', 0.5, 0.1, 3, 0.1), sel('none', 'sem ponto acessível', 'skip', [['skip', 'seguir o fluxo'], ['wait', 'aguardar surgir']]), Object.assign(num('tmo', 'limite de espera (s, 0=∞)', 5, 0, 120, 0.5), { when: { k: 'none', v: 'wait' } })] },
  advance:    { cat: 'combat', label: 'Avançar até a Torre Inimiga', kind: 'act', ctx: 'r', blocking: true, desc: 'Marcha rumo à Torre inimiga. Use "Parar quando" para definir o que interrompe a marcha.', migrate: migrateAdvance },
  keepDist:   { cat: 'combat', label: 'Manter Distância', kind: 'act', ctx: 'r', blocking: true, desc: 'Conserva distância do alvo por um tempo.', migrate: migrateKeepDist, params: [num('d', 'distância (m)', 10, 1, 20, 0.5), num('s', 'duração (s)', 1.2, 0.2, 20, 0.1)] },
  waitRecover:{ cat: 'combat', label: 'Aguardar Recuperação', kind: 'act', ctx: 'r', blocking: true, desc: 'Espera na região de reparo da Torre ou ponto de restauração até a vida/escudo atingirem o %.', params: [num('v', 'até (%)', 100, 1, 100)] },
  select:     { cat: 'perc', label: 'Selecionar Alvo', kind: 'cond', ctx: 'r', desc: 'Escolhe um alvo dentro do raio de busca (limitado à visão da classe). Verdadeiro se achou.', migrate: migrateSelect,
    params: [sel('crit', 'critério', 'nearest', [['nearest', 'mais próximo'], ['lowHp', 'menor vida'], ['maxHp', 'maior vida'], ['fragile', 'mais frágil'], ['danger', 'mais perigoso'], ['towerThreat', 'ameaça à Torre'], ['bestRange', 'melhor p/ meu alcance'], ['attackingMe', 'Me atacando']]),
      sel('kind', 'tipo de alvo', 'all', [['all', 'Todos'], ['robots', 'Robôs'], ['towers', 'Torres']]),
      num('r', 'raio de busca (m, 0=visão)', 0, 0, 10, 0.5)] },
  enemyRetreat:{ cat: 'perc', label: 'Inimigo Está Recuando?', kind: 'cond', ctx: 'r', desc: 'Verdadeiro se o alvo atual está se afastando de um oponente.' },
  tDetect:    { cat: 'perc', label: 'Detectar Inimigo (Torre)', kind: 'cond', ctx: 't', desc: 'Seleciona o inimigo mais próximo dentro do alcance de visão da Torre.', migrate: migrateTDetect, params: [num('vis', 'visão (m, máx. 9)', 0, 0, 9, 0.5)] },
  tLos:       { cat: 'perc', label: 'Alcance e Linha de Visão (Torre)', kind: 'cond', ctx: 't', desc: 'O alvo está ao alcance da arma e sem obstáculo no caminho?' },
  tFire:      { cat: 'combat', label: 'Atacar (Torre)', kind: 'act', ctx: 't', blocking: true, desc: 'Dispara contra o alvo respeitando o intervalo entre disparos.' },
  detected:   { cat: 'perc', label: 'Inimigo Detectado?', kind: 'cond', ctx: 'rt', desc: 'Há inimigo detectado na percepção ou na visão?', migrate: migrateDetected,
    params: [sel('mode', 'detecção', 'perceived', [['perceived', 'percebido'], ['seen', 'visto']]), num('vis', 'percepção (m, 0=padrão)', 0, 0, 20, 0.5)] },
  underAttack:{ cat: 'perc', label: 'Sendo Atacado?', kind: 'cond', ctx: 'r', desc: 'Verdadeiro se o robô recebeu dano de um inimigo recentemente.' },
  inRange:    { cat: 'perc', label: 'Alvo no Alcance?', kind: 'cond', ctx: 'r', desc: 'O alvo atual está no alcance da arma? (Verificar Alcance de Ataque)' },
  threat:     { cat: 'perc', label: 'Ameaça Próxima?', kind: 'cond', ctx: 'r', desc: 'Há inimigo dentro do raio?', migrate: migrateThreat, params: [num('r', 'raio (m)', 3, 0.5, 20, 0.5)] },
  baseState:  { cat: 'perc', label: 'Estado da Base', kind: 'cond', ctx: 'rt', desc: 'Compara a vida % de uma Torre.', params: [sel('which', 'torre', 'own', [['own', 'aliada'], ['enemy', 'inimiga']]), opP('<'), num('v', 'valor %', 50, 0, 100)] },
  dist:       { cat: 'cond', label: 'Distância do Inimigo', kind: 'cond', ctx: 'r', desc: 'Verifica se o alvo atual está em uma das faixas de distância selecionadas.', migrate: migrateDistBands, params: [BANDS_PARAM(), Object.assign(opP('<'), { when: BANDS_LG }), Object.assign(num('v', 'metros', 5, 0, 20, 0.5), { when: BANDS_LG })] },
  hpPct:      { cat: 'cond', label: 'Vida Percentual', kind: 'cond', ctx: 'r', legacy: { who: 'self' }, desc: 'Vida % do próprio robô ou do inimigo alvo.', params: [WHO_PARAM(), opP('<'), num('v', 'valor %', 30, 0, 100)] },
  shPct:      { cat: 'cond', label: 'Escudo Percentual', kind: 'cond', ctx: 'r', legacy: { who: 'self' }, desc: 'Escudo % do próprio robô ou do inimigo alvo (0 se não tem escudo).', params: [WHO_PARAM(), opP('<'), num('v', 'valor %', 50, 0, 100)] },
  res:        { cat: 'cond', label: 'Recursos Disponíveis', kind: 'cond', ctx: 'rt', desc: 'Recursos da Torre comparados a um custo.', params: [opP('>='), num('v', 'recursos', 9, 0, 200)] },
  allyDist:   { cat: 'cond', label: 'Distância do Aliado', kind: 'cond', ctx: 'r', desc: 'Verifica se um companheiro de equipe está em uma das faixas de distância selecionadas (borda a borda). Falso se não há aliado.', migrate: migrateDistBands, params: [sel('crit', 'aliado', 'nearest', ALLY_CRIT), sel('cls', 'classe', 'any', [['any', 'qualquer']].concat(CLS_OPTS)), BANDS_PARAM(), Object.assign(opP('<='), { when: BANDS_LG }), Object.assign(num('v', 'distância (m)', 5, 0, 20, 0.5), { when: BANDS_LG })] },
  allyClass:  { cat: 'cond', label: 'Classe do Aliado', kind: 'cond', ctx: 'r', desc: 'Verifica a classe de um companheiro de equipe (existência ou aliado escolhido por critério).', params: [sel('crit', 'aliado', 'any', [['any', 'existe algum aliado'], ['nearest', 'o mais próximo'], ['farthest', 'o mais distante'], ['lowHp', 'o de menor vida']]), sel('cls', 'classe', CLS_KEYS[0], CLS_OPTS)] },
  enemyClass: { cat: 'cond', label: 'Classe do Inimigo', kind: 'cond', ctx: 'r', desc: 'Verifica se há inimigo detectado da classe escolhida (alvo atual, mais próximo, mais longe ou qualquer um).', params: [sel('cls', 'classe', CLS_KEYS[0], CLS_OPTS), sel('crit', 'critério', 'cur', [['cur', 'Alvo atual'], ['nearest', 'Mais próximo'], ['farthest', 'Mais longe'], ['any', 'Qualquer inimigo']])] },
  moving:     { cat: 'cond', label: 'Em Movimento?', kind: 'cond', ctx: 'r', desc: 'Verifica, pela velocidade real, se o robô ou o inimigo alvo está em movimento ou parado. Falso se não há alvo válido.', params: [WHO_PARAM(), sel('state', 'estado', 'moving', [['moving', 'em movimento'], ['still', 'parado']])] },
  towerDanger:{ cat: 'cond', label: 'Vida da Torre', kind: 'cond', ctx: 'rt', desc: 'Compara a vida de uma Torre (em % ou absoluta).', params: [sel('which', 'torre', 'own', [['own', 'aliada'], ['enemy', 'inimiga']]), sel('unit', 'escala', 'pct', [['pct', 'porcentagem (%)'], ['abs', 'absoluta (pontos)']]), opP('<'), num('v', 'valor', 40, 0, 100000)] },
  enemiesCnt: { cat: 'cond', label: 'Quantidade de Inimigos', kind: 'cond', ctx: 'rt', desc: 'Inimigos detectados (na Torre: próximos a ela).', migrate: migrateEnemiesCnt, params: [sel('region', 'região', 'unit', [['unit', 'perto da unidade'], ['own', 'perto da Torre aliada'], ['enemy', 'perto da Torre inimiga']]), num('r', 'raio de busca (m)', 5, 0.5, 20, 0.5), opP('>='), num('v', 'quantidade', 3, 0, 99)] },
  selectAlly: { cat: 'perc', label: 'Selecionar Aliado', kind: 'cond', ctx: 'r', desc: 'Escolhe um companheiro como aliado selecionado. Verdadeiro se encontrou.', migrate: migrateSelectAlly,
    params: [sel('crit', 'critério', 'nearest', [['nearest', 'mais próximo'], ['lowHp', 'menor vida'], ['maxHp', 'maior vida'], ['underAttack', 'sendo atacado']].concat(CLS_OPTS)),
      num('r', 'raio de busca (m, 0=percepção)', 0, 0, 20, 0.5)] },
  followAlly: { cat: 'combat', label: 'Seguir Aliado', kind: 'act', ctx: 'r', blocking: true, desc: 'Acompanha um companheiro de equipe mantendo distância segura.', migrate: migrateFollowAlly,
    params: [sel('who', 'aliado', 'nearest', [['cur', 'aliado selecionado'], ['nearest', 'mais próximo'], ['lowHp', 'menor vida']].concat(CLS_OPTS)),
      num('d', 'distância a manter (m)', 2.5, 1, 20, 0.5),
      num('tmo', 'limite de tempo (s, 0=∞)', 2, 0, 60, 0.5)] },
  focusAllyTarget: { cat: 'perc', label: 'Focar Alvo do Aliado', kind: 'cond', ctx: 'r', desc: 'Mira no mesmo inimigo que o aliado está combatendo. Verdadeiro se encontrou.', migrate: migrateFocusAllyTarget,
    params: [sel('who', 'aliado', 'nearest', [['cur', 'aliado selecionado'], ['nearest', 'mais próximo'], ['any', 'qualquer aliado em combate']]),
      num('r', 'raio de busca (m, 0=percepção)', 0, 0, 20, 0.5)] },
  allyUnderAttack: { cat: 'perc', label: 'Aliado Sendo Atacado?', kind: 'cond', ctx: 'r', desc: 'Verdadeiro se um companheiro recebeu dano de um inimigo recentemente.', migrate: migrateAllyUnderAttack,
    params: [sel('who', 'aliado', 'any', [['any', 'qualquer aliado'], ['cur', 'aliado selecionado'], ['nearest', 'mais próximo']]),
      num('r', 'raio de busca (m, 0=percepção)', 0, 0, 20, 0.5)] },
  protectAlly: { cat: 'combat', label: 'Proteger Aliado', kind: 'act', ctx: 'r', blocking: true, desc: 'Posiciona-se à frente do aliado em direção à ameaça mais próxima.', migrate: migrateProtectAlly,
    params: [sel('who', 'aliado', 'nearest', [['cur', 'aliado selecionado'], ['nearest', 'mais próximo'], ['lowHp', 'menor vida']].concat(CLS_OPTS)),
      num('d', 'distância à frente (m)', 1.5, 0.5, 5, 0.1),
      num('tmo', 'duração (s)', 2, 0.5, 20, 0.5)] },
  alliesCnt:  { cat: 'cond', label: 'Quantidade de Aliados', kind: 'cond', ctx: 'r', desc: 'Compara a quantidade de companheiros de equipe vivos no raio de percepção.', migrate: migrateAlliesCnt,
    params: [num('r', 'raio de busca (m)', 5, 0.5, 20, 0.5), opP('>='), num('v', 'quantidade', 2, 0, 20)] },
  allyHpPct:  { cat: 'cond', label: 'Vida do Aliado', kind: 'cond', ctx: 'r', desc: 'Compara a vida ou escudo percentual de um companheiro de equipe.',
    params: [sel('who', 'aliado', 'nearest', [['cur', 'aliado selecionado'], ['nearest', 'mais próximo'], ['lowHp', 'o mais ferido']].concat(CLS_OPTS)),
      sel('what', 'medir', 'hp', [['hp', 'vida (%)'], ['shield', 'escudo (%)']]),
      opP('<'), num('v', 'valor %', 35, 0, 100)] },
  waitCond:   { cat: 'cond', label: 'Condição de Espera', kind: 'cond', ctx: 'rt', desc: 'Verdadeiro a cada N segundos (não bloqueia).', params: [num('s', 'intervalo (s)', 5, 0.2, 120, 0.1)] },
  compare:    { cat: 'cond', label: 'Comparar Informação', kind: 'cond', ctx: 'rt', desc: 'Consulta somente-leitura de qualquer informação.', params: [sel('src', 'informação', 'res', SRC_OPTS), Object.assign(BANDS_PARAM(), { when: { k: 'src', v: BAND_SRC } }), Object.assign(opP('>='), { when: { k: 'src', v: NUM_SRC } }), Object.assign(num('v', 'valor', 10, -1000, 100000, 0.5), { when: { k: 'src', v: NUM_SRC } })] }
};
const optsFor = (s, ctx) => { const c = ctx === 'tower' ? 't' : 'r'; return (s.o || []).filter(o => !o[2] || o[2].includes(c)); };
/** Pontos de geração do mapa atual vinculados à Torre do time (link === time). Pontos com vínculo "none" servem só à campanha. */
const teamSpots = team => (CONFIG.map.spawns || []).filter(s => s.link === team);
const defParams = type => { const o = {}; for (const s of (BLOCKS[type].params || [])) o[s.k] = s.def; return o; };
