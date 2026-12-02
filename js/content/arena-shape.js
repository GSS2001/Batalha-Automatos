'use strict';
/* ===================== CONTEÚDO: FORMATO (CONTORNO) DA ARENA =====================
   Única fonte de geometria do contorno: CONFIG.arena.poly = [[x,y]...] em metros (polígono simples, fechado implicitamente).
   null/ausente = retângulo w×h (comportamento anterior, sem nenhum custo extra). Os mapas guardam o contorno em map.arena.poly.
   w×h continuam sendo a CAIXA ENVOLVENTE (tamanho da grade de navegação e da câmera); o contorno fica sempre dentro dela.
   Consumidores (todos leem estes mesmos dados):
   - validação do mapa (map.js) e do contorno (check);
   - física: fits/inside (colisão exata de robôs, projéteis e linha de visão) em world.js/navigation.js/combat.js;
   - navegação: mask() marca as células fora/junto às paredes na grade de rotas (código 2 em W.grid);
   - desenho: piso, borda e luzes (arena-floor.js, camera.js).
   Fora do polígono tudo é parede sólida: não existe "espessura" finita a atravessar nem fresta nas junções.
   Cache por referência: commit() em map.js sempre atribui um novo array a CONFIG.arena.poly (nunca altere o array no lugar). */
(function () {
  const S = CONFIG.arenaShape, EPS = 1e-7, num = v => typeof v === 'number' && isFinite(v), clone = o => JSON.parse(JSON.stringify(o));
  const f1 = v => String(Math.round(v * 10) / 10).replace('.', ',');

  /* ---------- primitivas ---------- */
  const pack = poly => { const n = poly.length, xs = new Float64Array(n), ys = new Float64Array(n); for (let i = 0; i < n; i++) { xs[i] = poly[i][0]; ys[i] = poly[i][1]; } return { xs, ys, n }; };
  const orient = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  /** Distância do ponto ao segmento AB. */
  function ptSeg(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy; let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    return Math.hypot(ax + dx * t - px, ay + dy * t - py);
  }
  /** Cruzamento próprio (os segmentos se atravessam em um ponto interno de ambos). */
  function cross(ax, ay, bx, by, cx, cy, dx, dy) {
    const o1 = orient(ax, ay, bx, by, cx, cy), o2 = orient(ax, ay, bx, by, dx, dy), o3 = orient(cx, cy, dx, dy, ax, ay), o4 = orient(cx, cy, dx, dy, bx, by);
    return ((o1 > EPS && o2 < -EPS) || (o1 < -EPS && o2 > EPS)) && ((o3 > EPS && o4 < -EPS) || (o3 < -EPS && o4 > EPS));
  }
  /** Menor distância entre dois segmentos (0 se cruzam ou se tocam). */
  const segSeg = (a, b, c, d) => cross(a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1]) ? 0
    : Math.min(ptSeg(a[0], a[1], c[0], c[1], d[0], d[1]), ptSeg(b[0], b[1], c[0], c[1], d[0], d[1]), ptSeg(c[0], c[1], a[0], a[1], b[0], b[1]), ptSeg(d[0], d[1], a[0], a[1], b[0], b[1]));
  function insideP(P, x, y) { // paridade par-ímpar
    let c = false; for (let i = 0, j = P.n - 1; i < P.n; j = i++) { const yi = P.ys[i], yj = P.ys[j]; if ((yi > y) !== (yj > y) && x < (P.xs[j] - P.xs[i]) * (y - yi) / (yj - yi) + P.xs[i]) c = !c; } return c;
  }
  function edgeDistP(P, x, y) { let m = Infinity; for (let i = 0, j = P.n - 1; i < P.n; j = i++) { const d = ptSeg(x, y, P.xs[j], P.ys[j], P.xs[i], P.ys[i]); if (d < m) m = d; } return m; }
  const fitsP = (P, x, y, r) => insideP(P, x, y) && edgeDistP(P, x, y) >= r - 1e-9; // disco de raio r inteiro dentro do contorno
  const onOrIn = (P, x, y) => insideP(P, x, y) || edgeDistP(P, x, y) < 1e-6;
  const area2 = poly => { let a = 0; for (let i = 0, n = poly.length; i < n; i++) { const p = poly[i], q = poly[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a; };
  const area = poly => Math.abs(area2(poly)) / 2;
  const bbox = poly => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
  const rect = (w, h) => [[0, 0], [w, 0], [w, h], [0, h]];
  /** Retângulo exatamente igual à caixa w×h: equivale a "sem contorno" (caminho rápido). */
  const isRect = (poly, w, h) => Array.isArray(poly) && poly.length === 4 && poly.every(([x, y]) => (x === 0 || x === w) && (y === 0 || y === h)) && new Set(poly.map(p => p.join())).size === 4;
  /** Contorno editável de uma arena: o próprio ou o retângulo. */
  const outline = A => A.poly ? clone(A.poly) : rect(A.w, A.h);

  /** Quadrilátero (4 pontos em ordem) totalmente dentro do contorno (tocar a parede é permitido). Usado por obstáculos e objetos de cenário. */
  function boxInsideP(P, q) {
    const ctr = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4], pts = q.slice(); pts.push(ctr);
    for (const c of q) pts.push([(c[0] + ctr[0]) / 2, (c[1] + ctr[1]) / 2]); // amostras internas: pegam parede que corta o objeto de canto a canto
    for (const [x, y] of pts) if (!onOrIn(P, x, y)) return false;
    for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4]; for (let i = 0, j = P.n - 1; i < P.n; j = i++) if (cross(a[0], a[1], b[0], b[1], P.xs[j], P.ys[j], P.xs[i], P.ys[i])) return false; }
    for (let i = 0; i < P.n; i++) { // vértice do contorno estritamente dentro do objeto
      let pos = 0, neg = 0; for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4], o = orient(a[0], a[1], b[0], b[1], P.xs[i], P.ys[i]); if (o > 1e-6) pos++; else if (o < -1e-6) neg++; }
      if (pos === 4 || neg === 4) return false;
    }
    return true;
  }

  /* ---------- validação ---------- */
  const memo = new Map(); // últimas validações/máscaras: o editor valida centenas de candidatos por arrasto
  const remember = (k, v) => { memo.set(k, v); if (memo.size > 24) memo.delete(memo.keys().next().value); return v; };
  /** Analisa o contorno. Retorna { errors, warnings, badV, badE } (badV/badE: índices de vértices/segmentos com problema, para destaque no editor).
      Erros impedem salvar/jogar; avisos (passagem estreita) não. A: { w, h } (caixa envolvente). Segmento i vai do vértice i ao vértice i+1. */
  function check(poly, A) {
    const key = 'c' + A.w + ',' + A.h + ':' + JSON.stringify(poly), hit = memo.get(key); if (hit) return hit;
    const errors = [], warnings = [], badV = new Set(), badE = new Set(), L = CONFIG.arenaLimits;
    const done = () => remember(key, { errors, warnings, badV: [...badV], badE: [...badE] });
    if (!Array.isArray(poly) || !poly.every(p => Array.isArray(p) && p.length === 2 && num(p[0]) && num(p[1]))) { errors.push('Contorno da arena inválido (lista de vértices [x, y]).'); return done(); }
    const n = poly.length;
    if (n < S.minVerts) { errors.push(`O contorno precisa de pelo menos ${S.minVerts} vértices distintos.`); return done(); }
    if (n > S.maxVerts) { errors.push(`O contorno aceita até ${S.maxVerts} vértices.`); return done(); }
    let cap = 0; const add = (m, ...ix) => { if (cap++ < 5) errors.push(m); else if (cap === 6) errors.push('Há outros problemas no contorno.'); };
    poly.forEach(([x, y], i) => { if (x < -EPS || y < -EPS || x > A.w + EPS || y > A.h + EPS) { badV.add(i); add(`Vértice ${i + 1} fora dos limites da arena (0–${A.w} × 0–${A.h} m).`); } });
    for (let i = 0; i < n; i++) {
      const a = poly[i], b = poly[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (d < 1e-3) { badE.add(i); badV.add(i); badV.add((i + 1) % n); add(`Vértices ${i + 1} e ${(i + 1) % n + 1} duplicados.`); }
      else if (d < S.minEdge) { badE.add(i); add(`Segmento ${i + 1} muito curto (mínimo ${f1(S.minEdge)} m).`); }
    }
    for (let i = 0; i < n; i++) { // ângulos agudos demais prendem robôs e produzem pontas inúteis
      const p = poly[(i + n - 1) % n], c = poly[i], q = poly[(i + 1) % n], ax = p[0] - c[0], ay = p[1] - c[1], bx = q[0] - c[0], by = q[1] - c[1];
      if (Math.hypot(ax, ay) < 1e-3 || Math.hypot(bx, by) < 1e-3) continue;
      const ang = Math.atan2(Math.abs(ax * by - ay * bx), ax * bx + ay * by) * 180 / Math.PI;
      if (ang < S.minAngle) { badV.add(i); add(`Ângulo muito agudo no vértice ${i + 1} (mínimo ${S.minAngle}°).`); }
    }
    let narrow = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue; // vizinhos compartilham um vértice
      const d = segSeg(poly[i], poly[(i + 1) % n], poly[j], poly[(j + 1) % n]);
      if (d < S.minGap) { badE.add(i); badE.add(j); add(`Os segmentos ${i + 1} e ${j + 1} se cruzam ou se tocam.`); }
      else if (d < S.passage && narrow++ < 3) { badE.add(i); badE.add(j); warnings.push(`Passagem estreita (${f1(d)} m) entre os segmentos ${i + 1} e ${j + 1}: os robôs podem não passar.`); }
    }
    const bb = bbox(poly), a = area(poly);
    if (bb.w < L.w[0] - EPS || bb.w > L.w[1] + EPS) add(`Largura do contorno (${f1(bb.w)} m) fora do permitido (${L.w[0]}–${L.w[1]} m).`);
    if (bb.h < L.h[0] - EPS || bb.h > L.h[1] + EPS) add(`Altura do contorno (${f1(bb.h)} m) fora do permitido (${L.h[0]}–${L.h[1]} m).`);
    if (a < S.minArea) add(`Área do contorno (${Math.round(a)} m²) abaixo do mínimo (${S.minArea} m²).`);
    return done();
  }

  /* ---------- consultas em tempo de execução (CONFIG.arena.poly) ---------- */
  let cache = { poly: null, P: null, w: 0, h: 0, mask: null };
  function rt() {
    const poly = CONFIG.arena.poly; if (!poly) return null;
    if (cache.poly !== poly) cache = { poly, P: pack(poly), w: 0, h: 0, mask: null };
    return cache.P;
  }
  const active = () => !!CONFIG.arena.poly;
  const inside = (x, y) => { const P = rt(); return P ? insideP(P, x, y) : x >= 0 && y >= 0 && x <= CONFIG.arena.w && y <= CONFIG.arena.h; };
  /** Disco de raio r em (x,y) cabe na arena (retângulo ou contorno). */
  const fits = (x, y, r) => { const P = rt(); return P ? fitsP(P, x, y, r) : x - r >= 0 && y - r >= 0 && x + r <= CONFIG.arena.w && y + r <= CONFIG.arena.h; };
  /** Células (1 = bloqueada para rotas) cujo centro está fora do contorno ou a menos de cellMargin de uma parede. */
  function maskFor(poly, w, h) {
    const key = 'm' + w + ',' + h + ':' + JSON.stringify(poly), hit = memo.get(key); if (hit) return hit;
    const P = pack(poly), out = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i + .5, y = j + .5; out[j * w + i] = !insideP(P, x, y) || edgeDistP(P, x, y) < S.cellMargin ? 1 : 0; }
    return remember(key, out);
  }
  function mask() {
    const P = rt(); if (!P) return null; const { w, h } = CONFIG.arena;
    if (!cache.mask || cache.w !== w || cache.h !== h) { cache.mask = maskFor(cache.poly, w, h); cache.w = w; cache.h = h; }
    return cache.mask;
  }
  /** Segmento mais próximo de (x,y): { d, ex, ey, L, qx, qy } (aresta, comprimento e ponto da parede). */
  function nearestEdge(P, x, y) {
    let best = null;
    for (let i = 0, j = P.n - 1; i < P.n; j = i++) {
      const ax = P.xs[j], ay = P.ys[j], bx = P.xs[i], by = P.ys[i], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let t = L2 ? ((x - ax) * dx + (y - ay) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(qx - x, qy - y);
      if (!best || d < best.d) best = { d, ex: dx, ey: dy, L: Math.sqrt(L2) || 1, qx, qy };
    }
    return best;
  }
  /** Ponto válido (disco de raio m dentro do contorno) mais próximo de (x,y); null se não houver. Usado para reposicionar o que ficou fora após editar o formato. */
  function nearestInside(x, y, m) {
    const { w, h } = CONFIG.arena, P = rt(), r = m || 0.5;
    if (!P) return { x: clamp(x, r, w - r), y: clamp(y, r, h - r) };
    if (fitsP(P, x, y, r)) return { x, y };
    const e = nearestEdge(P, x, y), nx = -e.ey / e.L, ny = e.ex / e.L;
    for (const s of [1, -1]) for (const k of [1.05, 1.5, 2.5]) { const cx = e.qx + s * nx * r * k, cy = e.qy + s * ny * r * k; if (fitsP(P, cx, cy, r)) return { x: cx, y: cy }; }
    const mk = mask(); let best = null, bd = Infinity; // reserva: centro livre de célula mais próximo
    if (mk) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!mk[j * w + i]) { const d = Math.hypot(i + .5 - x, j + .5 - y); if (d < bd && fitsP(P, i + .5, j + .5, r)) { bd = d; best = { x: i + .5, y: j + .5 }; } }
    return best;
  }
  /** Ângulo da normal (voltada contra a trajetória) da parede mais próxima: usado nas marcas de impacto de projéteis. */
  function wallAngle(x, y, dx, dy) {
    const P = rt(); if (!P) return Math.atan2(-dy, -dx);
    const e = nearestEdge(P, x, y); let nx = -e.ey / e.L, ny = e.ex / e.L; if (nx * dx + ny * dy > 0) { nx = -nx; ny = -ny; } return Math.atan2(ny, nx);
  }
  /** Deslocamento (dx,dy) projetado sobre a parede mais próxima (deslizar em paredes inclinadas); null se não há parede a menos de 1,2 m. */
  function slide(x, y, dx, dy) {
    const P = rt(); if (!P) return null; const e = nearestEdge(P, x, y); if (e.d > 1.2) return null;
    const tx = e.ex / e.L, ty = e.ey / e.L, a = dx * tx + dy * ty; return [a * tx, a * ty];
  }

  /* ---------- geometria para o desenho ---------- */
  /** Contorno recuado d metros para dentro (luzes do piso). Cada vértice usa recuo menor quando há paredes próximas; retorna null se o resultado se auto-intersectar. */
  function ring(poly, d) {
    const P = pack(poly), n = P.n, s = area2(poly) > 0 ? 1 : -1, nx = [], ny = [], len = [];
    // normal para dentro: com área positiva, a esquerda (−ey, ex) da aresta aponta para dentro
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ex = P.xs[j] - P.xs[i], ey = P.ys[j] - P.ys[i], L = Math.hypot(ex, ey) || 1; len.push(L); nx.push(-s * ey / L); ny.push(s * ex / L); }
    const out = [];
    for (let i = 0; i < n; i++) {
      const e0 = (i + n - 1) % n; let c = Infinity;
      for (let k = 0; k < n; k++) if (k !== e0 && k !== i) c = Math.min(c, ptSeg(P.xs[i], P.ys[i], P.xs[k], P.ys[k], P.xs[(k + 1) % n], P.ys[(k + 1) % n]));
      const dv = Math.min(d, c * 0.45, Math.min(len[e0], len[i]) * 0.45), dot = nx[e0] * nx[i] + ny[e0] * ny[i];
      let mx = (nx[e0] + nx[i]) / (1 + dot), my = (ny[e0] + ny[i]) / (1 + dot); const mag = Math.hypot(mx, my); if (mag > 3) { mx *= 3 / mag; my *= 3 / mag; }
      out.push([P.xs[i] + dv * mx, P.ys[i] + dv * my]);
    }
    const Q = pack(out); // validação: pontos dentro do contorno original e sem cruzamentos
    for (const [x, y] of out) if (!insideP(P, x, y)) return null;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (cross(Q.xs[i], Q.ys[i], Q.xs[(i + 1) % n], Q.ys[(i + 1) % n], Q.xs[j], Q.ys[j], Q.xs[(j + 1) % n], Q.ys[(j + 1) % n])) return null; }
    return out;
  }

  CONTENT.shape = {
    limits: S, check, rect, isRect, outline, area, bbox, clone,
    insidePoly: (poly, x, y) => insideP(pack(poly), x, y), fitsPoly: (poly, x, y, r) => fitsP(pack(poly), x, y, r), boxInside: (poly, q) => boxInsideP(pack(poly), q),
    maskFor, active, inside, fits, mask, nearestInside, wallAngle, slide, ring
  };
})();
