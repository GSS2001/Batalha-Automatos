'use strict';
/* ===================== CONTEÚDO: FAIXAS DE LED DO PISO =====================
   As faixas são elementos gráficos INDEPENDENTES do contorno da arena: têm geometria, posição e estilo próprios e ficam em map.leds.
   Mudar tamanho, formato ou bordas da arena nunca recalcula uma faixa (nenhum consumidor deriva LED do contorno, exceto legacy()).
   Mapa sem o campo "leds" (mapas antigos) = migração única: legacy() gera as faixas equivalentes ao anel, ao eixo central e ao círculo
   que antes eram desenhados automaticamente; a partir do carregamento elas são geometria explícita e seguem salvas com o mapa.
   Faixa = { id, name, type, closed, pts, c, rx, ry, rot, a0, a1, cr, color, width, glow, anim, speed, nodes }
     poly   polilinha/polígono: pts [[x,y]...] (m); closed fecha o traçado
     curve  curva suave (Catmull-Rom) que passa por pts; closed fecha
     free   traçado livre: pts densos, mesmo tratamento de poly (até maxPts)
     rect   retângulo: c = centro, rx/ry = meia-largura/meia-altura, rot (rad), cr = raio dos cantos (m); sempre fechado
     ellipse elipse/círculo: c, rx, ry, rot; sempre fechada
     arc    arco de elipse: c, rx, ry, rot, a0→a1 (rad, sentido horário na tela; varredura 0,05–2π); sempre aberto
   Estilo: color (#rrggbb), width (m), glow (0–1), anim (none|pulse|flow|flicker), speed (0,2–4), nodes (marcas nos pontos de controle).
   Campos fora do tipo são descartados por fill(). As faixas guardadas em CONFIG.map.leds NÃO devem ser alteradas no lugar: commit() em map.js
   sempre atribui uma nova lista (sample() guarda cache por referência da faixa). */
(function () {
  const SH = CONTENT.shape, num = v => typeof v === 'number' && isFinite(v), clone = o => JSON.parse(JSON.stringify(o)), TAU = Math.PI * 2;
  const LIM = { max: 40, maxPts: 400, minRadius: 0.1, maxRadius: 100, margin: 2, width: [0.04, 0.6], glow: [0, 1], speed: [0.2, 4], name: 24, sweep: [0.05, TAU], types: ['poly', 'curve', 'free', 'rect', 'ellipse', 'arc'], anims: ['none', 'pulse', 'flow', 'flicker'] };
  const DEF = { color: '#3aa7d9', width: 0.12, glow: 0.8, anim: 'pulse', speed: 1, nodes: false, closed: false, name: '', rot: 0, cr: 0, a0: 0, a1: Math.PI };
  const PTS = ['poly', 'curve', 'free'], SIZED = ['rect', 'ellipse', 'arc'];
  const inr = (v, r) => num(v) && v >= r[0] - 1e-9 && v <= r[1] + 1e-9, pt = (p, A) => Array.isArray(p) && p.length === 2 && num(p[0]) && num(p[1]) && p[0] >= -LIM.margin && p[0] <= A.w + LIM.margin && p[1] >= -LIM.margin && p[1] <= A.h + LIM.margin;
  const hexOk = s => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);

  /** Erros da lista de faixas (vazia = válida). list undefined = mapa antigo (válido). A: { w, h } = caixa da arena (os pontos podem sair dela por até LIM.margin). */
  function check(list, A) {
    if (list === undefined) return [];
    if (!Array.isArray(list)) return ['Faixas de LED: formato inválido (lista esperada).'];
    const err = [], ids = new Set(); let cap = 0; const add = m => { if (cap++ < 5) err.push(m); else if (cap === 6) err.push('Há outros problemas nas faixas de LED.'); };
    if (list.length > LIM.max) add(`Até ${LIM.max} faixas de LED.`);
    list.slice(0, LIM.max + 1).forEach((s, i) => {
      const n = 'Faixa de LED ' + (i + 1) + ': ';
      if (!s || typeof s !== 'object' || !LIM.types.includes(s.type)) return add(n + 'tipo inválido.');
      if (s.id !== undefined && (typeof s.id !== 'string' || !/^[\w-]{1,24}$/.test(s.id) || ids.has(s.id))) return add(n + 'identificador inválido ou repetido.');
      if (s.id !== undefined) ids.add(s.id);
      if (PTS.includes(s.type)) {
        if (!Array.isArray(s.pts) || s.pts.length < 2 || s.pts.length > LIM.maxPts || !s.pts.every(p => pt(p, A))) return add(n + `2 a ${LIM.maxPts} pontos [x, y] dentro da arena (margem de ${LIM.margin} m).`);
        if (s.closed && s.pts.length < 3) return add(n + 'uma faixa fechada precisa de 3 pontos ou mais.');
      } else {
        if (!pt(s.c, A) || !inr(s.rx, [LIM.minRadius, LIM.maxRadius]) || !inr(s.ry, [LIM.minRadius, LIM.maxRadius])) return add(n + `centro dentro da arena e raios de ${LIM.minRadius} a ${LIM.maxRadius} m.`);
        if (s.rot !== undefined && !num(s.rot)) return add(n + 'rotação inválida.');
        if (s.type === 'rect' && s.cr !== undefined && !inr(s.cr, [0, Math.min(s.rx, s.ry)])) return add(n + 'raio dos cantos maior que a metade do menor lado.');
        if (s.type === 'arc' && (!num(s.a0) || !num(s.a1) || !inr(s.a1 - s.a0, LIM.sweep))) return add(n + 'arco com ângulos inválidos (varredura de 0,05 a 2π rad).');
      }
      if ((s.color !== undefined && !hexOk(s.color)) || (s.width !== undefined && !inr(s.width, LIM.width)) || (s.glow !== undefined && !inr(s.glow, LIM.glow)) || (s.speed !== undefined && !inr(s.speed, LIM.speed))
        || (s.anim !== undefined && !LIM.anims.includes(s.anim)) || (s.nodes !== undefined && typeof s.nodes !== 'boolean') || (s.closed !== undefined && typeof s.closed !== 'boolean') || (s.name !== undefined && (typeof s.name !== 'string' || s.name.length > LIM.name)))
        add(n + 'estilo inválido (cor #rrggbb, espessura 0,04–0,6 m, brilho 0–1, velocidade 0,2–4, animação none/pulse/flow/flicker).');
    });
    return err;
  }

  /** Próximo identificador livre ('led1', 'led2'...). */
  const nextId = list => 'led' + (Math.max(0, ...(list || []).map(s => +String(s && s.id).replace(/^led/, '') || 0)) + 1);

  /** Completa uma faixa com os padrões e descarta campos que o tipo não usa (migração e criação de faixas novas). */
  function fill(s, list) {
    const o = { id: s.id, name: s.name || DEF.name, type: s.type, color: s.color || DEF.color, width: s.width === undefined ? DEF.width : s.width, glow: s.glow === undefined ? DEF.glow : s.glow,
      anim: s.anim || DEF.anim, speed: s.speed === undefined ? DEF.speed : s.speed, nodes: !!s.nodes };
    if (!o.id) o.id = nextId(list);
    if (PTS.includes(s.type)) { o.closed = !!s.closed; o.pts = clone(s.pts); }
    else {
      o.c = clone(s.c); o.rx = s.rx; o.ry = s.ry; o.rot = s.rot === undefined ? DEF.rot : s.rot;
      if (s.type === 'rect') o.cr = s.cr === undefined ? DEF.cr : s.cr;
      if (s.type === 'arc') { o.a0 = s.a0; o.a1 = s.a1; }
    }
    return o;
  }

  /** Faixas equivalentes ao desenho automático anterior (anel a 3 m das paredes, eixo central e círculo de 4 m). A: { w, h, poly? }.
      Sem contorno: anel de cantos chanfrados + eixo dividido pelo círculo; com contorno: anel recuado (se existir) + círculo (se couber). */
  function legacy(A) {
    const w = A.w, h = A.h, cx = w / 2, cy = h / 2, R = 4, poly = A.poly && !SH.isRect(A.poly, w, h) ? A.poly : null, out = [], id = () => 'led' + (out.length + 1);
    const add = s => out.push(Object.assign({ id: id(), anim: DEF.anim }, s));
    if (!poly) {
      const m = 3, c = 3;
      add({ name: 'Anel', type: 'poly', closed: true, nodes: true, width: 0.1, pts: [[m + c, m], [w - m - c, m], [w - m, m + c], [w - m, h - m - c], [w - m - c, h - m], [m + c, h - m], [m, h - m - c], [m, m + c]] });
      add({ name: 'Eixo central 1', type: 'poly', width: 0.1, pts: [[cx, m], [cx, cy - R]] });
      add({ name: 'Eixo central 2', type: 'poly', width: 0.1, pts: [[cx, cy + R], [cx, h - m]] });
      add({ name: 'Círculo central', type: 'ellipse', width: 0.1, c: [cx, cy], rx: R, ry: R });
    } else {
      const r = SH.ring(poly, 3);
      if (r) add({ name: 'Anel', type: 'poly', closed: true, nodes: true, width: 0.1, pts: r });
      if (SH.fitsPoly(poly, cx, cy, 6)) add({ name: 'Círculo central', type: 'ellipse', width: 0.1, c: [cx, cy], rx: R, ry: R });
    }
    return out.map(s => fill(s, out));
  }

  /** Lista final para CONFIG.map.leds: a do mapa (completada) ou, se o mapa não tem o campo, a migração dos LEDs antigos. */
  function normalize(list, A) {
    if (!Array.isArray(list)) return legacy(A);
    const out = []; for (const s of list) { const f = fill(s, out); if (out.some(q => q.id === f.id)) f.id = nextId(out); out.push(f); } return out;
  }

  /* ---------- geometria: faixa -> polilinha amostrada (metros) ---------- */
  const cache = new WeakMap();
  const rot = (p, c, a) => { const ca = Math.cos(a), sa = Math.sin(a); return [c[0] + p[0] * ca - p[1] * sa, c[1] + p[0] * sa + p[1] * ca]; };
  function catmull(P, closed) { // Catmull-Rom uniforme; extremos duplicados em faixas abertas
    const n = P.length, out = [], at = i => closed ? P[(i + n) % n] : P[Math.min(Math.max(i, 0), n - 1)], segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(24, Math.max(4, Math.ceil(L * 2)));
      for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (-a[q] + c[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (-a[q] + 3 * b[q] - 3 * c[q] + d[q]) * t3))); }
    }
    if (!closed) out.push(P[n - 1].slice());
    return out;
  }
  /** { pts: [[x,y]...], closed, bb: {x0,y0,x1,y1} } (metros). Retângulo/elipse/arco/curva são aproximados por segmentos curtos. */
  function sample(s) {
    let r = cache.get(s); if (r) return r;
    let pts, closed = false;
    if (s.type === 'poly' || s.type === 'free') { pts = s.pts.map(p => p.slice()); closed = !!s.closed; }
    else if (s.type === 'curve') { closed = !!s.closed; pts = catmull(s.pts, closed); }
    else {
      const rt = s.rot || 0, C = s.c, rx = s.rx, ry = s.ry; pts = [];
      if (s.type === 'rect') {
        const cr = Math.min(s.cr || 0, rx, ry); closed = true;
        if (cr < 1e-6) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pts.push(rot([sx * rx, sy * ry], C, rt));
        else [[1, -1, -Math.PI / 2], [1, 1, 0], [-1, 1, Math.PI / 2], [-1, -1, Math.PI]].forEach(([sx, sy, a0]) => { for (let k = 0; k <= 6; k++) { const a = a0 + k / 6 * Math.PI / 2; pts.push(rot([sx * (rx - cr) + Math.cos(a) * cr, sy * (ry - cr) + Math.sin(a) * cr], C, rt)); } }); // cantos arredondados: arcos de 90° no sentido horário
      } else {
        const arc = s.type === 'arc', a0 = arc ? s.a0 : 0, sw = arc ? Math.min(Math.max(s.a1 - s.a0, LIM.sweep[0]), TAU) : TAU, N = Math.min(180, Math.max(16, Math.ceil(sw * Math.max(rx, ry) * 3)));
        closed = !arc; for (let k = 0; k < (arc ? N + 1 : N); k++) { const a = a0 + sw * k / N; pts.push(rot([Math.cos(a) * rx, Math.sin(a) * ry], C, rt)); }
      }
    }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    r = { pts, closed, bb: { x0, y0, x1, y1 } }; cache.set(s, r); return r;
  }

  CONTENT.led = { limits: LIM, defaults: DEF, check, fill, legacy, normalize, nextId, sample, types: LIM.types };
})();
