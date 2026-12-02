'use strict';
/* ===================== MUNDO / PARTIDA ===================== */
let W = null, PROGS = Object.assign(defaultAll(), { player: blankPlayerProgs() }), _uid = 1; // jogador começa com fluxos vazios; só a IA do adversário tem padrão
const logEv = (msg, cls) => { W.log.push({ t: W.time, msg, cls: cls || '' }); if (W.log.length > 150) W.log.shift(); };
const logOnce = (key, msg, cls, gap) => { const l = W.errTs[key]; if (l === undefined || W.time - l > (gap || 8)) { W.errTs[key] = W.time; logEv(msg, cls); } };
const TCFG = team => CONTENT.towerCfg(team), GCFG = team => CONTENT.gunCfg(team); // torre e canhão efetivos do time (com atributos do nível)
function makeCfg(cls, variant, team) { return CONTENT.resolveTroop(cls, variant, team); } // ponto único; camadas de nível/teste entram aqui
function buildGrid() {
  const { w, h } = CONFIG.arena, g = new Uint8Array(w * h);
  CONFIG.obstacles.forEach(([x, y, ow, oh], k) => { if (W.openObs && W.openObs.has(k)) return; /* área liberada pela campanha */ for (let j = y; j < y + oh; j++) for (let i = x; i < x + ow; i++) g[j * w + i] = 1; });
  for (const p of W.props || []) if (!p.dead && p.collide) for (const [i, j] of CONTENT.scenery.cells(p, w, h)) g[j * w + i] = 1; // objetos de cenário com colisão (não destruídos)
  TEAMS.forEach(t => { const T = W.towers[t]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (Math.hypot(i + .5 - T.x, j + .5 - T.y) <= T.radius + 0.15) g[j * w + i] = 1; });
  const ms = CONTENT.shape.mask(); if (ms) for (let i = 0; i < ms.length; i++) if (ms[i] && !g[i]) g[i] = 2; // contorno personalizado: 2 = fora/colado à parede (só rotas; a colisão exata usa CONTENT.shape.fits)
  return g;
}
function mkTower(team) {
  const T = TCFG(team), P = CONFIG.map.towers[team];
  const t = { kind: 'tower', team, x: P.x, y: P.y, radius: T.radius, hp: T.hp, maxHp: T.hp, alive: true, res: CONFIG.econ.start, resAcc: 0, queue: [], lastAuth: -99, spent: 0, spawned: {}, err: null, cfg: T };
  t.ag = { e: t, prog: null, pc: null, act: null, trail: [], cur: null, timers: {} }; t.wag = { e: t, prog: null, pc: null, act: null, trail: [], cur: null, timers: {} }; t.cd = 0; return t;
}
function newWorld() {
  W = { time: 0, over: false, winner: null, units: [], projs: [], fx: [], log: [], towers: {}, grid: null, paused: true, errTs: {} };
  TEAMS.forEach(t => W.towers[t] = mkTower(t)); W.props = mkProps(); W.grid = buildGrid(); CONTENT.levels.onNewWorld(); logEv('Partida iniciada.', 'sys'); return W;
}
/** Códigos da grade: 1 = obstáculo/torre/objeto (sólido), 2 = fora do contorno personalizado ou junto à parede (bloqueia rotas; a colisão exata é geométrica). */
const solidCell = (cx, cy) => { const { w, h } = CONFIG.arena; return cx < 0 || cy < 0 || cx >= w || cy >= h || W.grid[cy * w + cx] === 1; };
const blockedCell = (cx, cy) => { const { w, h } = CONFIG.arena; return cx < 0 || cy < 0 || cx >= w || cy >= h || W.grid[cy * w + cx] !== 0; };
const blockedPt = (x, y, r) => solidCell(Math.floor(x - r), Math.floor(y - r)) || solidCell(Math.floor(x + r), Math.floor(y - r)) || solidCell(Math.floor(x - r), Math.floor(y + r)) || solidCell(Math.floor(x + r), Math.floor(y + r)) || (!!CONFIG.arena.poly && !CONTENT.shape.fits(x, y, r));
const obsCell = (cx, cy) => { const { w, h } = CONFIG.arena; return cx < 0 || cy < 0 || cx >= w || cy >= h || CONFIG.obstacles.some(([x, y, ow, oh], k) => !(W && W.openObs && W.openObs.has(k)) && cx >= x && cx < x + ow && cy >= y && cy < y + oh); };
/** Ponto atingível por tiro/linha de visão: obstáculo, limite da caixa ou parede do contorno personalizado. */
const shotBlocked = (x, y) => obsCell(Math.floor(x), Math.floor(y)) || (!!CONFIG.arena.poly && !CONTENT.shape.inside(x, y));
