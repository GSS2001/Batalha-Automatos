'use strict';
/* ===================== MODELO DE PROGRAMA ===================== */
function newProg(team, key) {
  return { id: team + '.' + key, ctx: key.startsWith('tower') ? 'tower' : 'robot', cls: key.startsWith('tower') ? null : key, version: 1, nextId: 1, nextE: 1,
    nodes: [{ id: 's', type: 'start', x: 0, y: 0, p: {} }], edges: [] };
}
function bump(p) { p.version++; }
/** Altura estimada de um bloco que ainda não foi desenhado (mesma regra de posicionamento de novos blocos). Só aproximação; o editor usa a medida real. */
function estH(n) {
  try { const b = BLOCKS[n.type]; let h = 46; for (const s of (b.params || [])) if (paramOn(s, n.p || {})) h += s.t === 'bands' ? 96 : 26; if (n.p && Array.isArray(n.p.stops)) h += 24 + 20 * n.p.stops.length; if ((b && b.kind === 'cond') || (b && b.stops && n.p && Array.isArray(n.p.stops) && n.p.stops.length)) h += 26; return h; } catch (e) { return 110; }
}
const LAY_ORD = { true: 0, out: 1, false: 2, stop: 2 };
/** Organiza o programa em árvore a partir do Início sem sobreposição. `size(n)` → {w,h} (medida real no editor); sem ela, usa estimativa. Só altera x/y. */
function layout(p, size) {
  const sz = n => size ? size(n) : { w: 216, h: estH(n) };
  const byId = {};
  p.nodes.forEach(n => { byId[n.id] = n; });
  const edges = p.edges.map(e => {
    const fn = byId[e.from];
    let rank = LAY_ORD[e.port] === undefined ? 1 : LAY_ORD[e.port];
    if (e.port === 'out' && fn && typeof hasStopPort === 'function' && hasStopPort(fn, p)) rank = 0;
    return { from: e.from, to: e.to, rank };
  });
  const pos = AutoLayout.run(p.nodes.map(n => Object.assign({ id: n.id }, sz(n))), edges, p.nodes.filter(n => n.type === 'start').map(n => n.id), { gx: 48, gy: 72 });
  p.nodes.forEach(n => { const q = pos[n.id]; if (q) { n.x = q.x; n.y = q.y; } });
}
function build(team, key, N, E) {
  const p = newProg(team, key);
  p.nodes = N.map(([id, type, pp]) => ({ id, type, x: 0, y: 0, p: Object.assign(defParams(type), pp || {}) }));
  E.forEach(s => { const m = /^(\w+)([>?!~])(\w+)$/.exec(s); p.edges.push({ id: 'e' + p.nextE++, from: m[1], port: m[2] === '>' ? 'out' : m[2] === '?' ? 'true' : m[2] === '!' ? 'false' : 'stop', to: m[3] }); });
  layout(p); return p;
}
function defaultProg(team, key, level, source) {
  if (level !== undefined && typeof AI_LIBRARY !== 'undefined') {
    return AI_LIBRARY.get(key, level, { team, source });
  }
  if (key === 'towerGun') return build(team, key, [['s', 'start'], ['d', 'tDetect', { vis: 0 }], ['l', 'tLos'], ['f', 'tFire'], ['w', 'wait', { s: 0.3 }]], ['s>d', 'd?l', 'd!w', 'l?f', 'l!w']);
  if (key === 'tower') {
    const sp = (id, cls, v) => [id, 'spawn', { cls, variant: v || 'pistol' }];
    if (team === 'player') return build(team, key,
      [['s', 'start'], ['dg', 'towerDanger', { v: 40 }], sp('a1', 'shield'), sp('a2', 'sword'), sp('b1', 'sword'), sp('b2', 'sword'), sp('b3', 'gun', 'pistol'), sp('b4', 'sniper'), sp('b5', 'shield'), sp('b6', 'devastator')],
      ['s>dg', 'dg?a1', 'a1>a2', 'dg!b1', 'b1>b2', 'b2>b3', 'b3>b4', 'b4>b5', 'b5>b6']);
    return build(team, key,
      [['s', 'start'], ['dg', 'towerDanger', { v: 40 }], sp('a1', 'shield'), sp('a2', 'shield'), sp('b1', 'sword'), sp('b2', 'sword'), sp('b3', 'shield'), sp('b4', 'gun', 'mg'), sp('b5', 'shotgun'), sp('b6', 'sniper'), sp('b7', 'devastator')],
      ['s>dg', 'dg?a1', 'a1>a2', 'dg!b1', 'b1>b2', 'b2>b3', 'b3>b4', 'b4>b5', 'b5>b6', 'b6>b7']);
  }
  // Robôs (Nível 1 Básico): evita recuar contra alvo quase morto ou colado, escolhe o mais próximo entre restauração e base (sem voltar à base já perto da torre inimiga),
  // e interrompe a recuperação se sofrer ataque para contra-atacar ou fugir para outro lugar.
  const sn = key === 'sniper', isClose = key === 'sword' || key === 'shield' || key === 'shotgun';
  const lowV = sn ? 45 : 30, critV = sn ? 28 : 18;
  const S = stopMk;
  const lowStop = () => [S('hpPct', { who: 'self', op: '<', v: lowV }), S('hpPct', { who: 'target', op: '<=', v: 25 }, 'and', true)];
  const N = [
    ['s', 'start'],
    ['lo', 'hpPct', { who: 'self', op: '<', v: lowV }],
    ['tk', 'hpPct', { who: 'target', op: '<=', v: 25 }],
    ['cl', 'threat', { r: isClose ? 2.2 : 4.5 }],
    ['hc', 'compare', { src: 'healCloser', op: '==', v: 1 }],
    ['et', 'compare', { src: 'enemyTowerDist', op: '<', v: 13 }],
    ['rb', 'retreat', { d: sn ? 10 : 6, stops: [S('noAttack', { s: 2.1 })] }],
    ['uaR', 'underAttack'],
    ['hc2', 'compare', { src: 'healCloser', op: '==', v: 1 }],
    ['gh', 'goHeal', { stop: 0.5, none: 'skip', stops: [S('hpPct', { who: 'self', op: '>=', v: 85 }), S('underAttack', {}, 'or')] }],
    ['gb', 'goBase', { stops: [S('hpPct', { who: 'self', op: '>=', v: 85 }), S('underAttack', {}, 'or')] }],
    ['gbF', 'goBase', { stops: [S('hpPct', { who: 'self', op: '>=', v: 85 })] }],
    ['wr', 'waitRecover', { v: 95, stops: [S('underAttack')] }],
    ['rOk', 'hpPct', { who: 'self', op: '>=', v: 85 }],
    ['rCr', 'hpPct', { who: 'self', op: '<', v: critV }],
    ['rEsc', 'retreat', { d: sn ? 18 : 16, stops: [S('noAttack', { s: 2.1 })] }],
    ['rUa', 'underAttack'],
    ['selA', 'select', { crit: 'attackingMe', kind: 'all', r: 0 }],
    ['selC', 'select', { crit: 'nearest', kind: 'all', r: 0 }],
    ['fa', 'focusAllyTarget', { who: 'any', r: 0 }],
    ['sel', 'select', { crit: sn ? 'bestRange' : 'nearest', kind: 'all', r: 0 }],
    ['rg', 'inRange'],
    ['rgC', 'inRange'],
    ['at', 'attack', { hits: 1 }],
    ['me', 'moveEnemy', { pref: 'cur', stops: lowStop() }],
    ['meC', 'moveEnemy', { pref: 'cur' }],
    ['ad', 'advance', { stops: [S(sn ? 'reach' : 'sight'), S('hpPct', { who: 'self', op: '<', v: lowV }, 'or')] }],
    ['adC', 'advance', { stops: [S('sight')] }]
  ];
  let E = [
    's>lo', 'lo?tk', 'tk?rgC', 'tk!cl',
    'cl?rCr',
    'cl!hc', 'hc?gh', 'hc!et', 'et?selC', 'et!rb',
    'rb>uaR', 'rb~hc2', 'uaR?rCr', 'uaR!hc2',
    'hc2?gh', 'hc2!gb',
    'gh>wr', 'gh~rOk', 'gb>wr', 'gb~rOk', 'gbF>wr', 'gbF~rOk', 'wr>fa', 'wr~rOk',
    'rOk?fa', 'rOk!rCr', 'rCr?rEsc', 'rCr!selA',
    'rEsc>rUa', 'rEsc~hc', 'rUa?gbF', 'rUa!hc',
    'selA?rgC', 'selA!selC', 'selC?rgC', 'selC!adC', 'adC>meC', 'adC~lo',
    'lo!fa', 'fa!sel', 'sel!ad',
    'rg?at', 'rg!me', 'rgC?at', 'rgC!meC', 'me>at', 'me~lo', 'meC>at', 'ad>me', 'ad~lo'
  ];
  if (key === 'shield') {
    N.push(['sh', 'shPct', { who: 'self', op: '<', v: 50 }], ['df', 'defend', { s: 1.8, stops: [S('enemyDead')] }]);
    E = E.filter(x => x !== 'rg?at').concat(['fa?rg', 'sel?rg', 'rg?sh', 'sh?df', 'df>at', 'df~at', 'sh!at']);
  } else if (sn) {
    N.push(['nr', 'dist', { bands: DB.CURTO }], ['kd', 'keepDist', { d: 8, s: 0.6, stops: [S('enemyDead')] }]);
    E = E.concat(['fa?nr', 'sel?nr', 'nr?kd', 'kd>rg', 'kd~sel', 'nr!rg']);
  } else {
    E = E.concat(['fa?rg', 'sel?rg']);
  }
  return build(team, key, N, E);
}
/** IA inicial do jogador: todos os fluxos vazios (apenas o bloco Início). Nunca contém exemplos nem programações do desenvolvedor. */
function blankPlayerProgs() { const P = { tower: newProg('player', 'tower'), towerGun: newProg('player', 'towerGun') }; CLS_KEYS.forEach(c => P[c] = newProg('player', c)); return P; }
function defaultAll() { const P = {}; for (const t of TEAMS) { P[t] = { tower: defaultProg(t, 'tower'), towerGun: defaultProg(t, 'towerGun') }; CLS_KEYS.forEach(c => P[t][c] = defaultProg(t, c)); } return P; }
