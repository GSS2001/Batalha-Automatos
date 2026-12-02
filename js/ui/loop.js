'use strict';
/* ---------- laço principal ---------- */
let last = performance.now(), acc = 0;
/** Interpolação de quadro (só aparência). A simulação roda em passos fixos de CONFIG.dt; em câmera lenta cada passo dura vários quadros e o movimento ficava em degraus.
    Durante draw(): posição/ângulo de robôs, projéteis e mira das torres vão do estado anterior ao atual conforme acc/dt, e o tempo visual (W.time, fx, rastros) acompanha.
    O estado real é restaurado em seguida; nada da lógica enxerga os valores interpolados. Pausa e fim de partida desenham o estado exato. */
function drawSmooth() {
  const al = !W.paused && !W.over ? Math.min(1, acc / CONFIG.dt) : 1; if (al >= 1) return draw();
  const back = (1 - al) * CONFIG.dt, tm = W.time, ang = (a, b) => a + (((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * al;
  W.time = tm - back;
  for (const u of W.units) if (u.ox !== undefined) { u._x = u.x; u._y = u.y; u._f = u.face; u._s = 1; u.x = u.ox + (u.x - u.ox) * al; u.y = u.oy + (u.y - u.oy) * al; u.face = ang(u.of, u.face); }
  for (const p of W.projs) if (p.ox !== undefined) { p._x = p.x; p._y = p.y; p._s = 1; p.x = p.ox + (p.x - p.ox) * al; p.y = p.oy + (p.y - p.oy) * al; }
  for (const k in W.towers) { const T = W.towers[k]; if (T.oa !== undefined && T.aim !== undefined) { T._a = T.aim; T._s = 1; T.aim = ang(T.oa, T.aim); } }
  for (const f of W.fx) { f._t = f.t; f.t = Math.max(0, f.t - back); }
  if (W.trails) for (const q of W.trails) { q._t = q.t; q.t = Math.max(0, q.t - back); }
  try { draw(); } finally {
    W.time = tm;
    for (const u of W.units) if (u._s) { u.x = u._x; u.y = u._y; u.face = u._f; u._s = 0; }
    for (const p of W.projs) if (p._s) { p.x = p._x; p.y = p._y; p._s = 0; }
    for (const k in W.towers) { const T = W.towers[k]; if (T._s) { T.aim = T._a; T._s = 0; } }
    for (const f of W.fx) if (f._t !== undefined) { f.t = f._t; f._t = undefined; } // proteção: registros criados durante o desenho não têm valor salvo
    if (W.trails) for (const q of W.trails) if (q._t !== undefined) { q.t = q._t; q._t = undefined; }
  }
}
function frame(now) {
  const d = Math.min(0.1, (now - last) / 1000); last = now;
  if (!W.paused && !W.over) { acc += d * speed; let n = 0; while (acc >= CONFIG.dt && n < 12 * speed && !W.paused) { step(CONFIG.dt); acc -= CONFIG.dt; n++; } if (n >= 12 * speed) acc = 0; }
  syncRun();
  if (mode === 'arena') { drawSmooth(); updHud(); CAMP_UI.update(); updSide(now); renderProd(); DEV_HOST.onFrame && DEV_HOST.onFrame(); }
  requestAnimationFrame(frame);
}
