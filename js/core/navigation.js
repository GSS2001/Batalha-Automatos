'use strict';
/* ---------- linha de visão, rotas e movimento ---------- */
function losShot(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 0.2)); for (let i = 1; i < n; i++) { const f = i / n; const px = x0 + (x1 - x0) * f, py = y0 + (y1 - y0) * f; if (shotBlocked(px, py) || propBlocksLos(px, py)) return false; } return true; }
const canTowerShoot = (T, t) => !!t && t.alive && Math.hypot(t.x - T.x, t.y - T.y) - T.radius - t.radius <= GCFG(T.team).range && losShot(T.x, T.y, t.x, t.y);
const canShoot = (u, t) => !!t && t.alive && edgeDist(u, t) <= u.cfg.range + 0.05 && (!u.cfg.proj || losShot(u.x, u.y, t.x, t.y));
function los(x0, y0, x1, y1, rr) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 0.35); for (let i = 1; i <= n; i++) { const f = i / n; if (blockedPt(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, rr || 0.33)) return false; } return true; }
function nearestFree(cx, cy) {
  for (let r = 1; r <= 8; r++) { let best = null, bd = 1e9; for (let j = cy - r; j <= cy + r; j++) for (let i = cx - r; i <= cx + r; i++) { if (Math.max(Math.abs(i - cx), Math.abs(j - cy)) !== r || blockedCell(i, j)) continue; const d = Math.hypot(i - cx, j - cy); if (d < bd) { bd = d; best = [i, j]; } } if (best) return best; }
  return null;
}
function findPath(sx, sy, gx, gy, clr) {
  const { w, h } = CONFIG.arena, G = W.grid, K = clr | 0;
  const bc = (x, y) => { if (blockedCell(x, y)) return true; for (let j = -K; j <= K; j++) for (let i = -K; i <= K; i++) if ((i || j) && Math.hypot(i, j) <= K + 0.01 && blockedCell(x + i, y + j)) return true; return false; };
  let s = [clamp(Math.floor(sx), 0, w - 1), clamp(Math.floor(sy), 0, h - 1)], g = [clamp(Math.floor(gx), 0, w - 1), clamp(Math.floor(gy), 0, h - 1)];
  if (blockedCell(g[0], g[1])) g = nearestFree(g[0], g[1]); if (!g) return null;
  if (blockedCell(s[0], s[1])) s = nearestFree(s[0], s[1]); if (!s) return null;
  const si = s[1] * w + s[0], gi = g[1] * w + g[0]; if (si === gi) return [{ x: g[0] + .5, y: g[1] + .5 }];
  const gs = new Float32Array(w * h).fill(Infinity), par = new Int32Array(w * h).fill(-1), closed = new Uint8Array(w * h);
  const hf = [], hi = [];
  const push = (f, i) => { let k = hf.length; hf.push(f); hi.push(i); while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= hf[k]) break; [hf[p], hf[k]] = [hf[k], hf[p]]; [hi[p], hi[k]] = [hi[k], hi[p]]; k = p; } };
  const pop = () => { const r = hi[0], lf = hf.pop(), li = hi.pop(); if (hf.length) { hf[0] = lf; hi[0] = li; let k = 0; for (;;) { let l = 2 * k + 1, rr = l + 1, m = k; if (l < hf.length && hf[l] < hf[m]) m = l; if (rr < hf.length && hf[rr] < hf[m]) m = rr; if (m === k) break; [hf[m], hf[k]] = [hf[k], hf[m]]; [hi[m], hi[k]] = [hi[k], hi[m]]; k = m; } } return r; };
  const H = (i) => { const dx = Math.abs(i % w - g[0]), dy = Math.abs((i / w | 0) - g[1]); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  gs[si] = 0; push(H(si), si); let found = false;
  while (hf.length) {
    const c = pop(); if (closed[c]) continue; closed[c] = 1; if (c === gi) { found = true; break; }
    const cx = c % w, cy = c / w | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; const nx = cx + dx, ny = cy + dy; if (bc(nx, ny)) continue;
      if (dx && dy && (bc(cx + dx, cy) || bc(cx, cy + dy))) continue;
      const ni = ny * w + nx, ng = gs[c] + (dx && dy ? 1.414 : 1); if (ng < gs[ni]) { gs[ni] = ng; par[ni] = c; push(ng + H(ni), ni); }
    }
  }
  if (!found) return null;
  const path = []; for (let c = gi; c !== si && c !== -1; c = par[c]) path.push({ x: (c % w) + .5, y: (c / w | 0) + .5 }); path.reverse();
  if (!blockedCell(Math.floor(gx), Math.floor(gy)) && path.length && (!CONFIG.arena.poly || CONTENT.shape.fits(gx, gy, 0.33))) path[path.length - 1] = { x: gx, y: gy }; // com contorno, o destino exato só vale se couber (a célula pode ser cortada pela parede)
  return path;
}
function tryMove(u, dx, dy) {
  const r = 0.33, x0 = u.x, y0 = u.y; if (!blockedPt(u.x + dx, u.y, r)) u.x += dx; if (!blockedPt(u.x, u.y + dy, r)) u.y += dy;
  if (CONFIG.arena.poly && u.x === x0 && u.y === y0 && (dx || dy)) { const s = CONTENT.shape.slide(x0, y0, dx, dy); if (s && !blockedPt(x0 + s[0], y0 + s[1], r)) { u.x += s[0]; u.y += s[1]; } } // parede inclinada: desliza pela tangente em vez de parar
}
/** Move até (gx,gy). stop = distância de centro para considerar chegada. Retorna true | false | 'blocked'. */
function moveTo(u, gx, gy, stop, dt, mul) {
  const d = Math.hypot(gx - u.x, gy - u.y); if (d <= stop) return true;
  u.repath -= dt;
  if (!u.path || u.repath <= 0 || Math.hypot(gx - u.pg.x, gy - u.pg.y) > 1.5) { u.path = null; if (u.safe > 0.5) for (let k = Math.round(u.safe); k >= 1 && !u.path; k = k > 1 ? Math.max(1, k >> 1) : 0) u.path = findPath(u.x, u.y, gx, gy, k); if (!u.path) u.path = findPath(u.x, u.y, gx, gy); u.pg = { x: gx, y: gy }; u.repath = 0.5 + Math.random() * 0.3; }
  let wx, wy;
  if (los(u.x, u.y, gx, gy, 0.33 + (u.safe || 0) * 0.5)) { wx = gx; wy = gy; }
  else if (u.path && u.path.length) {
    while (u.path.length > 1 && los(u.x, u.y, u.path[1].x, u.path[1].y, 0.33 + (u.safe || 0) * 0.5)) u.path.shift();
    if (Math.hypot(u.path[0].x - u.x, u.path[0].y - u.y) < 0.3 && u.path.length > 1) u.path.shift();
    wx = u.path[0].x; wy = u.path[0].y;
  } else return 'blocked';
  let dd = Math.hypot(wx - u.x, wy - u.y) || 1, ux = (wx - u.x) / dd, uy = (wy - u.y) / dd; const sp = Math.min(u.cfg.speed * (mul || 1) * dt, dd);
  for (const o of W.units) { if (o === u || !o.alive || o.team !== u.team) continue; const ox = o.x - u.x, oy = o.y - u.y, od = Math.hypot(ox, oy);
    if (od < CONFIG.combat.sepDist * 1.6 && (ox * ux + oy * uy) / (od || 1) > 0.7 && Math.hypot(o.x - wx, o.y - wy) > 0.6) { const sd = (ux * oy - uy * ox) > 0 ? -1 : 1, c = Math.cos(0.7), sn = Math.sin(0.7 * sd); const nx = ux * c - uy * sn; uy = ux * sn + uy * c; ux = nx; break; } }
  if (u.safe > 0 && d > 2.5) { const dm = 0.45 + u.safe * 0.15; let rx = 0, ry = 0; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, cx = Math.cos(an), cy = Math.sin(an); if (blockedCell(Math.floor(u.x + cx * dm), Math.floor(u.y + cy * dm))) { rx -= cx; ry -= cy; } }
    if (rx || ry) { ux += rx * 0.25; uy += ry * 0.25; const M = Math.hypot(ux, uy) || 1; ux /= M; uy /= M; } }
  if (u.sx !== undefined) { ux = u.sx * 0.7 + ux * 0.3; uy = u.sy * 0.7 + uy * 0.3; const M = Math.hypot(ux, uy) || 1; ux /= M; uy /= M; } u.sx = ux; u.sy = uy; // suaviza a direção: evita tremor
  tryMove(u, ux * sp, uy * sp); u.face = Math.atan2(uy, ux); u.moving = true;
  return false;
}
