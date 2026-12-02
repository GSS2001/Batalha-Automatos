'use strict';
/* ===================== CONTEÚDO: MAPA (obstáculos e posição das torres) =====================
   Mapa = { arena?: {w,h,poly?} (m; w,h inteiros = caixa envolvente; poly = contorno personalizado [[x,y]...], ver arena-shape.js; ausente = retângulo; w,h ausentes = CONFIG.arenaDef), obstacles: [[x,y,w,h]...] (células inteiras), towers: { player:{x,y}, enemy:{x,y} } (metros) }.
   Os dados vivem em CONFIG.arena, CONFIG.obstacles e CONFIG.map.towers, lidos pelo jogo. validate() impede mapas
   injogáveis; apply() só altera a partida se o mapa for válido. */
(function () {
  const KEY = 'batalha-automatos.map.v1', clone = o => JSON.parse(JSON.stringify(o));
  const snapshot = () => ({ arena: Object.assign({ w: CONFIG.arena.w, h: CONFIG.arena.h }, CONFIG.arena.poly ? { poly: clone(CONFIG.arena.poly) } : {}), obstacles: clone(CONFIG.obstacles), towers: clone(CONFIG.map.towers), heals: clone(CONFIG.map.heals || []), spawns: clone(CONFIG.map.spawns || []), props: clone(CONFIG.map.props || []), leds: clone(CONFIG.map.leds || CONTENT.led.legacy(CONFIG.arena)) });
  /** Ponto de restauração de vida: {x,y} em metros, r = raio da área, hp/shield = restauração por segundo, team = quem pode usar. */
  const HEAL = { max: 12, r: [0.5, 6], hp: [0, 100], shield: [0, 100], teams: ['any', 'player', 'enemy'], def: { r: 2, hp: 7, shield: 9, team: 'any' } };
  /** Ponto de geração (escotilha): {id,x,y,link,name}. link = 'none' (só blocos de missão) | 'player' | 'enemy' (vinculado à torre: a produção dela pode usá-lo). */
  const SPAWN = { max: 12, links: ['none', 'player', 'enemy'], def: { link: 'none', name: '' } };
  const num = v => typeof v === 'number' && isFinite(v);
  /** Tamanho da arena de um mapa: o próprio campo "arena" ou, em mapas antigos, o tamanho padrão (nunca a arena ativa, para não alterar mapas já salvos). */
  const dims = m => m.arena || CONFIG.arenaDef;
  const arenaOk = a => !!a && typeof a === 'object' && [a.w, a.h].every(Number.isInteger) && a.w >= CONFIG.arenaLimits.w[0] && a.w <= CONFIG.arenaLimits.w[1] && a.h >= CONFIG.arenaLimits.h[0] && a.h <= CONFIG.arenaLimits.h[1];
  const arenaMsg = () => `Dimensões da arena inválidas (largura ${CONFIG.arenaLimits.w[0]}–${CONFIG.arenaLimits.w[1]} m e altura ${CONFIG.arenaLimits.h[0]}–${CONFIG.arenaLimits.h[1]} m, valores inteiros).`;
  const arenaSubs = [], SH = () => CONTENT.shape;
  /** Contorno efetivo do mapa (null = retângulo; um polígono igual à caixa w×h também conta como retângulo). */
  const polyOf = m => { const a = m.arena; return a && Array.isArray(a.poly) && !SH().isRect(a.poly, a.w, a.h) ? a.poly : null; };
  /** Quadrilátero [x,y,w,h] (células) cabe no contorno? Sem contorno, a verificação de limites retangulares já basta. */
  const rectIn = (poly, x, y, ow, oh) => !poly || SH().boxInside(poly, [[x, y], [x + ow, y], [x + ow, y + oh], [x, y + oh]]);
  const wellFormed = m => m && Array.isArray(m.obstacles) && m.obstacles.every(o => Array.isArray(o) && (o.length === 4 || (o.length === 5 && (o[4] === 0 || o[4] === 1 || o[4] === 2))) && o.slice(0, 4).every(num)) && m.towers && TEAMS.every(t => m.towers[t] && num(m.towers[t].x) && num(m.towers[t].y)) && (m.heals === undefined || Array.isArray(m.heals)) && (m.props === undefined || Array.isArray(m.props)) && (m.spawns === undefined || Array.isArray(m.spawns)); // heals e props são opcionais: mapas antigos continuam válidos

  /** Retorna a lista de erros (vazia = mapa válido). */
  function validate(m) {
    if (!wellFormed(m)) return ['Formato de mapa inválido.'];
    if (m.arena !== undefined && !arenaOk(m.arena)) return [arenaMsg()];
    if (m.arena && m.arena.poly !== undefined && m.arena.poly !== null) { const se = SH().check(m.arena.poly, m.arena).errors; if (se.length) return se.map(x => 'Contorno da arena: ' + x); } // contorno inválido: nenhuma outra verificação faz sentido
    const { w, h } = dims(m), R = CONFIG.tower.radius, err = [], P = m.towers.player, E = m.towers.enemy, poly = polyOf(m);
    for (const t of TEAMS) { const p = m.towers[t]; if (p.x < R || p.x > w - R || p.y < R || p.y > h - R || (poly && !SH().fitsPoly(poly, p.x, p.y, R))) err.push('Torre ' + (t === 'player' ? 'aliada' : 'inimiga') + ' fora da arena.'); }
    if (Math.hypot(P.x - E.x, P.y - E.y) < 12) err.push('As torres estão muito próximas (mínimo 12 m).');
    m.obstacles.forEach(([x, y, ow, oh], i) => {
      const n = 'Obstáculo ' + (i + 1) + ': ';
      if (![x, y, ow, oh].every(Number.isInteger) || ow < 1 || oh < 1) { err.push(n + 'use células inteiras e tamanho mínimo 1×1.'); return; }
      if (x < 0 || y < 0 || x + ow > w || y + oh > h || !rectIn(poly, x, y, ow, oh)) { err.push(n + 'fora da arena.'); return; }
      for (const t of TEAMS) { const p = m.towers[t], dx = Math.max(x - p.x, 0, p.x - (x + ow)), dy = Math.max(y - p.y, 0, p.y - (y + oh)); if (Math.hypot(dx, dy) < R + 1) err.push(n + 'muito perto da torre (deixe 1 m livre para o surgimento de robôs).'); }
      for (let j = 0; j < i; j++) { const [a, b, c, d] = m.obstacles[j]; if (x < a + c && a < x + ow && y < b + d && b < y + oh) err.push(n + 'sobreposto ao obstáculo ' + (j + 1) + '.'); }
    });
    // Pontos de restauração: dentro da arena, fora de obstáculos e da torre (com a folga de um robô, 0,4 m), para que possam ser alcançados.
    const hs = m.heals || [], inr = (v, r) => num(v) && v >= r[0] && v <= r[1];
    if (hs.length > HEAL.max) err.push(`Até ${HEAL.max} pontos de restauração.`);
    hs.forEach((p, i) => {
      const n = 'Ponto de restauração ' + (i + 1) + ': ';
      if (!p || typeof p !== 'object' || !inr(p.x, [0, w]) || !inr(p.y, [0, h]) || (poly && !SH().insidePoly(poly, p.x, p.y))) { err.push(n + 'posição fora da arena.'); return; }
      if (!inr(p.r, HEAL.r) || !inr(p.hp, HEAL.hp) || !inr(p.shield, HEAL.shield) || !HEAL.teams.includes(p.team)) { err.push(n + `configuração inválida (raio ${HEAL.r[0]}–${HEAL.r[1]} m; vida e escudo 0–100 por segundo).`); return; }
      if (m.obstacles.some(([x, y, ow, oh]) => Math.hypot(Math.max(x - p.x, 0, p.x - (x + ow)), Math.max(y - p.y, 0, p.y - (y + oh))) < 0.4)) err.push(n + 'sobre ou colado a um obstáculo.');
      for (const t of TEAMS) if (Math.hypot(p.x - m.towers[t].x, p.y - m.towers[t].y) < R + 0.4) { err.push(n + 'sobre a torre.'); break; }
    });
    // Pontos de geração: dentro da arena, fora de obstáculos e da torre (folga de 0,6 m), id único, vínculo válido.
    const sp = m.spawns || [], ids = new Set();
    if (sp.length > SPAWN.max) err.push(`Até ${SPAWN.max} pontos de geração.`);
    sp.forEach((p, i) => {
      const n = 'Ponto de geração ' + (i + 1) + ': ';
      if (!p || typeof p !== 'object' || !inr(p.x, [0, w]) || !inr(p.y, [0, h]) || (poly && !SH().fitsPoly(poly, p.x, p.y, 0.4))) { err.push(n + 'posição fora da arena (ou colada à parede).'); return; } // robôs surgem aqui: exige a folga de 0,4 m usada em economy.js
      if (typeof p.id !== 'string' || !/^[\w-]{1,24}$/.test(p.id) || ids.has(p.id) || !SPAWN.links.includes(p.link) || typeof p.name !== 'string' || p.name.length > 24) { err.push(n + 'configuração inválida (id único, vínculo e nome até 24 caracteres).'); return; }
      ids.add(p.id);
      if (m.obstacles.some(([x, y, ow, oh]) => Math.hypot(Math.max(x - p.x, 0, p.x - (x + ow)), Math.max(y - p.y, 0, p.y - (y + oh))) < 0.6)) err.push(n + 'sobre ou colado a um obstáculo.');
      for (const t of TEAMS) if (Math.hypot(p.x - m.towers[t].x, p.y - m.towers[t].y) < R + 0.6) { err.push(n + 'sobre a torre.'); break; }
    });
    CONTENT.scenery.validate(m.props || [], { w, h, poly }, m.towers, R).forEach(x => err.push(x)); // objetos de cenário (tipos desconhecidos são tolerados)
    CONTENT.led.check(m.leds, { w, h }).forEach(x => err.push(x)); // faixas de LED: independentes do contorno; ausentes em mapas antigos (migração em commit)
    if (!err.length && !connected(m)) err.push('Não há caminho livre (mín. 2 células de largura) entre as torres.');
    return err;
  }
  // Busca em largura sobre blocos livres de 2×2 células, da torre aliada até a inimiga.
  function connected(m) {
    const { w, h } = dims(m), R = CONFIG.tower.radius, g = new Uint8Array(w * h);
    m.obstacles.forEach(([x, y, ow, oh]) => { for (let j = y; j < y + oh; j++) for (let i = x; i < x + ow; i++) g[j * w + i] = 1; });
    const pl = polyOf(m); if (pl) { const mk = SH().maskFor(pl, w, h); for (let i = 0; i < g.length; i++) if (mk[i]) g[i] = 1; } // células fora do contorno ou coladas à parede
    // Objetos de cenário com colisão que NÃO são destrutíveis contam como parede (um destrutível pode ser aberto em combate, então não invalida o mapa)
    for (const o of m.props || []) { const q = CONTENT.scenery.fill(o); if (CONTENT.scenery.def(q.type) && q.collide && !q.destructible) for (const [i, j] of CONTENT.scenery.cells(q, w, h)) g[j * w + i] = 1; }
    for (const t of TEAMS) { const p = m.towers[t]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (Math.hypot(i + .5 - p.x, j + .5 - p.y) <= R + 0.15) g[j * w + i] = 1; }
    const free = (i, j) => i >= 0 && j >= 0 && i + 1 < w && j + 1 < h && !g[j * w + i] && !g[j * w + i + 1] && !g[(j + 1) * w + i] && !g[(j + 1) * w + i + 1];
    const near = (i, j, p) => Math.hypot(i + 1 - p.x, j + 1 - p.y) <= R + 3;
    const seen = new Uint8Array(w * h), q = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (free(i, j) && near(i, j, m.towers.player)) { seen[j * w + i] = 1; q.push([i, j]); }
    while (q.length) { const [i, j] = q.pop(); if (near(i, j, m.towers.enemy)) return true;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b; if (free(x, y) && !seen[y * w + x]) { seen[y * w + x] = 1; q.push([x, y]); } } }
    return false;
  }
  /** Grava o mapa em CONFIG sem tocar na partida (usado no carregamento). */
  function commit(m) {
    const a = dims(m); CONFIG.arena.w = a.w; CONFIG.arena.h = a.h; CONFIG.arena.poly = polyOf(m) ? clone(a.poly) : null; // sempre um novo array: arena-shape.js guarda cache por referência
    CONFIG.obstacles.length = 0; m.obstacles.forEach(o => CONFIG.obstacles.push(o.slice()));
    for (const t of TEAMS) CONFIG.map.towers[t] = { x: m.towers[t].x, y: m.towers[t].y };
    CONFIG.map.heals = clone(m.heals || []);
    CONFIG.map.spawns = clone(m.spawns || []);
    CONFIG.map.props = (m.props || []).map(CONTENT.scenery.fill); // completa com os padrões do tipo (migração)
    CONFIG.map.leds = CONTENT.led.normalize(m.leds, { w: a.w, h: a.h, poly: CONFIG.arena.poly }); // sem "leds": gera os equivalentes aos LEDs antigos, uma única vez; depois são geometria própria
  }
  const notifyArena = () => arenaSubs.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  /** Valida e aplica; se houver partida, reposiciona as torres e refaz a grade de colisão. */
  function apply(m, quiet) { // quiet: não avisa a câmera sobre mudança de tamanho (arraste de vértices; o editor chama notifyArena ao concluir)
    const errors = validate(m); if (errors.length) return { ok: false, errors };
    const ow = CONFIG.arena.w, oh = CONFIG.arena.h, op = JSON.stringify(CONFIG.arena.poly);
    commit(m);
    const resized = ow !== CONFIG.arena.w || oh !== CONFIG.arena.h;
    if (typeof W !== 'undefined' && W) {
      for (const t of TEAMS) { W.towers[t].x = m.towers[t].x; W.towers[t].y = m.towers[t].y; } W.props = mkProps(); W.grid = buildGrid();
      // Mudança de tamanho com partida existente (o editor só a permite parada; a restauração de nível pode ocorrer com unidades): mantém tudo dentro dos novos limites.
      if (CONFIG.arena.poly && (resized || op !== JSON.stringify(CONFIG.arena.poly))) for (const u of W.units) if (!CONTENT.shape.fits(u.x, u.y, 0.4)) { const q = CONTENT.shape.nearestInside(u.x, u.y, 0.6); if (q) { u.x = q.x; u.y = q.y; u.path = null; } } // novo contorno: quem ficou fora (ou colado à parede) volta para o ponto válido mais próximo
      if (resized) for (const u of W.units) { u.x = Math.min(Math.max(u.x, 0.5), CONFIG.arena.w - 0.5); u.y = Math.min(Math.max(u.y, 0.5), CONFIG.arena.h - 0.5); u.path = null; }
    }
    if (resized && !quiet) notifyArena();
    return { ok: true, errors: [] };
  }
  /** Primeira posição válida para um obstáculo w×h, a partir do ponto "near" (ou do centro). */
  function findSpot(ow, oh, near, baseMap) {
    const base = baseMap ? clone(baseMap) : snapshot(), { w, h } = dims(base), c = near || { x: w / 2, y: h / 2 }, cand = [];
    for (let y = 0; y + oh <= h; y++) for (let x = 0; x + ow <= w; x++) cand.push([x, y, Math.hypot(x + ow / 2 - c.x, y + oh / 2 - c.y)]);
    cand.sort((a, b) => a[2] - b[2]);
    for (const [x, y] of cand) { const m = clone(base); m.obstacles.push([x, y, ow, oh]); if (!validate(m).length) return [x, y]; }
    return null;
  }
  /** Primeira posição válida para um ponto de restauração, a partir de "near" (ou do centro da arena). Retorna {x,y} ou null. */
  function findHealSpot(near, baseMap) {
    const base = baseMap ? clone(baseMap) : snapshot(), { w, h } = dims(base), c = near || { x: w / 2, y: h / 2 }, cand = [];
    if (base.heals.length >= HEAL.max) return null;
    for (let y = 1; y < h; y++) for (let x = 1; x < w; x++) cand.push([x, y, Math.hypot(x - c.x, y - c.y)]);
    cand.sort((a, b) => a[2] - b[2]);
    for (const [x, y] of cand) { const m = clone(base); m.heals.push(Object.assign({ x, y }, HEAL.def)); if (!validate(m).length) return { x, y }; }
    return null;
  }
  /** Primeira posição válida para um ponto de geração, a partir de "near" (ou do centro). Retorna {x,y} ou null. */
  function findSpawnSpot(near, baseMap) {
    const base = baseMap ? clone(baseMap) : snapshot(), { w, h } = dims(base), c = near || { x: w / 2, y: h / 2 }, cand = []; base.spawns = base.spawns || [];
    if (base.spawns.length >= SPAWN.max) return null;
    for (let y = 1; y < h; y++) for (let x = 1; x < w; x++) cand.push([x, y, Math.hypot(x - c.x, y - c.y)]);
    cand.sort((a, b) => a[2] - b[2]);
    for (const [x, y] of cand) { const m = clone(base); m.spawns.push(Object.assign({ id: 'sp0', x, y }, SPAWN.def)); if (!validate(m).length) return { x, y }; }
    return null;
  }
  /** Próximo identificador livre ('sp1', 'sp2'...), nunca reutilizado enquanto existir. */
  const nextSpawnId = list => 'sp' + (Math.max(0, ...(list || []).map(p => +String(p.id).replace(/^sp/, '') || 0)) + 1);
  /** Planeja a mudança de tamanho SEM aplicá-la. Retorna { ok, map, notes } ou { ok:false, errors }.
      Regras: (1) torres: com opts.towers acompanham a borda do próprio lado (distância preservada) e mantêm a posição relativa ao centro vertical; (2) com opts.center, obstáculos e pontos de
      restauração são deslocados pela metade da diferença (inteira nos obstáculos), mantendo o conjunto centralizado; (3) o que ficar fora ou inválido é encaixado na arena e, se ainda assim
      violar as regras do mapa, realocado para a posição válida mais próxima do mesmo tamanho; (4) sem posição possível o item é removido e a nota informa a quantidade.
      Nada é gravado aqui: o chamador aplica o mapa resultante por apply() (validação, desfazer e salvamento). */
  function planResize(w, h, o) {
    o = Object.assign({ towers: true, center: true }, o);
    const cand = { w, h }; if (!arenaOk(cand)) return { ok: false, errors: [arenaMsg()] };
    const base = snapshot(), A0 = base.arena, R = CONFIG.tower.radius, notes = [], m = clone(base), cl = (v, a, b) => Math.min(Math.max(v, a), b);
    if (base.arena.poly) return { ok: false, errors: ['Arena com contorno personalizado: ajuste o tamanho pelo contorno (vértices), não pelas dimensões numéricas.'] };
    if (A0.w === w && A0.h === h) return { ok: false, errors: ['A arena já tem esse tamanho.'] };
    m.arena = { w, h }; m.props = []; m.spawns = []; // props são reposicionados ao final; vazio aqui evita que posições antigas invalidem os testes intermediários
    const dw = w - A0.w, dh = h - A0.h, sx = o.center ? Math.round(dw / 2) : 0, sy = o.center ? Math.round(dh / 2) : 0;
    for (const t of TEAMS) {
      const p = base.towers[t]; let x = p.x, y = p.y;
      if (o.towers) { if (p.x > A0.w / 2) x = w - (A0.w - p.x); if (o.center) y = Math.round((p.y + dh / 2) * 2) / 2; }
      x = cl(x, R, w - R); y = cl(y, R, h - R); m.towers[t] = { x, y };
      if (x !== p.x || y !== p.y) notes.push('Torre ' + (t === 'player' ? 'aliada' : 'inimiga') + ' reposicionada.');
    }
    const te = validate(Object.assign({}, m, { obstacles: [], heals: [] })); if (te.length) return { ok: false, errors: te };
    const keep = [], hkeep = []; let fixed = 0, lostO = 0, lostH = 0;
    for (const ob of base.obstacles) {
      const [x0, y0, ow, oh] = ob, vr = ob.slice(4), bw = Math.min(ow, w), bh = Math.min(oh, h), o2 = [cl(x0 + sx, 0, w - bw), cl(y0 + sy, 0, h - bh), bw, bh, ...vr]; // vr: aparência (5º valor opcional) preservada
      if (!validate(Object.assign({}, m, { obstacles: keep.concat([o2]), heals: [] })).length) { keep.push(o2); if (o2[0] !== x0 + sx || o2[1] !== y0 + sy || bw !== ow || bh !== oh) fixed++; continue; }
      const s = findSpot(bw, bh, { x: o2[0] + bw / 2, y: o2[1] + bh / 2 }, Object.assign({}, m, { obstacles: keep, heals: [] }));
      if (s) { keep.push([s[0], s[1], bw, bh, ...vr]); fixed++; } else lostO++;
    }
    for (const p of base.heals) {
      const p2 = Object.assign({}, p, { x: cl(p.x + sx, 0, w), y: cl(p.y + sy, 0, h) });
      if (!validate(Object.assign({}, m, { obstacles: keep, heals: hkeep.concat([p2]) })).length) { hkeep.push(p2); if (p2.x !== p.x + sx || p2.y !== p.y + sy) fixed++; continue; }
      const s = findHealSpot({ x: p2.x, y: p2.y }, Object.assign({}, m, { obstacles: keep, heals: hkeep }));
      if (s) { hkeep.push(Object.assign({}, p, { x: s.x, y: s.y })); fixed++; } else lostH++;
    }
    const skeep = []; let lostS = 0;
    for (const p of base.spawns || []) { // pontos de geração: deslocados como os demais; sem posição válida são removidos
      const p2 = Object.assign({}, p, { x: cl(p.x + sx, 0, w), y: cl(p.y + sy, 0, h) });
      if (!validate(Object.assign({}, m, { obstacles: keep, heals: hkeep, spawns: skeep.concat([p2]) })).length) { skeep.push(p2); continue; }
      const s = findSpawnSpot({ x: p2.x, y: p2.y }, Object.assign({}, m, { obstacles: keep, heals: hkeep, spawns: skeep }));
      if (s) skeep.push(Object.assign({}, p, { x: s.x, y: s.y })); else lostS++;
    }
    const pkeep = []; let lostP = 0;
    for (const p of base.props) { // objetos de cenário: deslocados como o resto, encaixados na arena; sem posição válida são removidos
      const p2 = CONTENT.scenery.clampIn(Object.assign({}, p, { x: p.x + (o.center ? dw / 2 : 0), y: p.y + (o.center ? dh / 2 : 0) }), m.arena);
      if (CONTENT.scenery.check(p2, m.arena, m.towers, R)) lostP++; else pkeep.push(p2);
    }
    m.obstacles = keep; m.heals = hkeep; m.spawns = skeep; m.props = pkeep;
    const err = validate(m); if (err.length) return { ok: false, errors: err };
    if (fixed) notes.push(fixed + ' objeto(s) encaixado(s) ou realocado(s) para a posição livre mais próxima.');
    if (lostO) notes.push(lostO + ' obstáculo(s) removido(s) por falta de espaço válido.');
    if (lostP) notes.push(lostP + ' objeto(s) de cenário removido(s) por falta de espaço válido.');
    if (lostS) notes.push(lostS + ' ponto(s) de geração removido(s) por falta de espaço válido.');
    if (lostH) notes.push(lostH + ' ponto(s) de restauração removido(s) por falta de espaço válido.');
    return { ok: true, map: m, notes };
  }
  /* Sessão de edição: o mapa de um nível é carregado em CONFIG e os salvamentos vão para o nível
     (onSave), nunca para o mapa global. endSession restaura o mapa global. */
  let session = null, epoch = 0;
  function beginSession(m, onSave) { endSession(); const base = snapshot(), r = apply(m); if (!r.ok) return r; session = { base, onSave }; epoch++; return r; }
  function endSession() { if (!session) return; const b = session.base; session = null; epoch++; apply(b); }
  const save = () => { if (session) return session.onSave(snapshot()); try { localStorage.setItem(KEY, JSON.stringify(snapshot())); } catch (e) { } };
  const reset = () => { const r = apply(clone(CONTENT.defaults.map)); if (r.ok) { if (session) session.onSave(snapshot()); else try { localStorage.removeItem(KEY); } catch (e) { } } return r; };

  if (PACKS.globals() && PACKS.globals().map !== undefined) { // mapa de pacote com colisão/caminho inválido: volta ao mapa do código
    const e = validate(snapshot()); if (e.length) { CONTENT.issues.push({ lvl: 'warn', id: 'map', msg: 'mapa do pacote inválido ignorado: ' + e[0] }); commit(PACKS.orig.map); CONTENT.defaults.map = clone(PACKS.orig.map); } }
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw) { const e = validate(raw); if (e.length) CONTENT.issues.push({ lvl: 'warn', id: 'map', msg: 'mapa salvo inválido ignorado: ' + e[0] }); else commit(raw); } }
  catch (e) { CONTENT.issues.push({ lvl: 'warn', id: 'map', msg: 'JSON de mapa ilegível; ignorado' }); }

  CONFIG.map.props = (CONFIG.map.props || []).map(CONTENT.scenery.fill);
  CONFIG.map.leds = CONTENT.led.normalize(CONFIG.map.leds || undefined, CONFIG.arena); // mapa de pacote/código sem LEDs gravados: migração dos LEDs antigos
  { const unk = CONFIG.map.props.filter(p => p && !CONTENT.scenery.def(p.type)); if (unk.length) CONTENT.issues.push({ lvl: 'warn', id: 'map', msg: unk.length + ' objeto(s) de cenário de tipo desconhecido: preservado(s) e ignorado(s).' }); }
  CONTENT.map = { notifyArena, HEAL, SPAWN, findSpawnSpot, nextSpawnId, planResize, onArena: f => { arenaSubs.push(f); }, findHealSpot, snapshot, validate, apply, findSpot, save, reset, beginSession, endSession, inSession: () => !!session, epoch: () => epoch };
})();
