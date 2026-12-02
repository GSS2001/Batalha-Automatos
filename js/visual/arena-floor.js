'use strict';
/* ---------- piso metálico e borda reforçada da arena ----------
   Tudo é procedural e proporcional ao tamanho do mapa (w × h em metros): nenhum recurso externo e nenhum tamanho fixo de arena.
   drawFloor roda dentro de CAM.begin/end (coordenadas de mundo em pixels) e só percorre as placas visíveis (CAM.view). As luzes azuis do piso NÃO são mais
   derivadas do contorno: vêm de map.leds e são desenhadas por drawLedStrips (leds.js). drawArenaBorder é chamada por camera.js depois do exterior e fica FORA do piso. */
const FL_T = 30; // espessura da borda (1,5 m)
const flHash = (a, b) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function drawFloor(w, h) {
  const V = CAM.view(), W_ = w * PX, H_ = h * PX, S = 2 * PX, fine = V.z > 0.3; // placas de 2 m
  const i0 = Math.max(0, Math.floor(V.x0 / S)), i1 = Math.min(Math.ceil(W_ / S) - 1, Math.floor(V.x1 / S)), j0 = Math.max(0, Math.floor(V.y0 / S)), j1 = Math.min(Math.ceil(H_ / S) - 1, Math.floor(V.y1 / S));
  const ya = Math.max(0, V.y0), yb = Math.min(H_, V.y1), xa = Math.max(0, V.x0), xb = Math.min(W_, V.x1);
  const PL = CONFIG.arena.poly; if (PL) { g.save(); polyPath(PL); g.clip(); } // contorno personalizado: tudo abaixo é recortado pelo polígono
  g.fillStyle = '#0d1424'; g.fillRect(0, 0, W_, H_);
  g.fillStyle = '#111b30'; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (flHash(i, j) < 0.2) g.fillRect(i * S, j * S, Math.min(S, W_ - i * S), Math.min(S, H_ - j * S)); // placas ligeiramente mais claras
  g.strokeStyle = '#070b14'; g.lineWidth = 1.5; g.beginPath(); // emendas das placas
  for (let i = i0; i <= i1 + 1; i++) { const x = Math.min(i * S, W_); g.moveTo(x, ya); g.lineTo(x, yb); } for (let j = j0; j <= j1 + 1; j++) { const y = Math.min(j * S, H_); g.moveTo(xa, y); g.lineTo(xb, y); } g.stroke();
  g.strokeStyle = '#ffffff08'; g.lineWidth = 1; g.beginPath(); // grade de 1 m (referência de células)
  for (let i = Math.max(0, Math.floor(xa / PX)); i <= Math.min(w, Math.ceil(xb / PX)); i++) { g.moveTo(i * PX, ya); g.lineTo(i * PX, yb); } for (let j = Math.max(0, Math.floor(ya / PX)); j <= Math.min(h, Math.ceil(yb / PX)); j++) { g.moveTo(xa, j * PX); g.lineTo(xb, j * PX); } g.stroke();
  if (fine) { g.fillStyle = '#1a2540'; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { g.fillRect(i * S + 3, j * S + 3, 2, 2); g.fillRect(i * S + S - 5, j * S + S - 5, 2, 2); } } // parafusos nos cantos das placas
  drawLedStrips(CONFIG.map.leds, V); // faixas de LED independentes do contorno (map.leds; js/visual/leds.js), sob obstáculos e cenário
  g.globalAlpha = 1;
  if (PL) { g.lineJoin = 'round'; g.strokeStyle = '#000'; for (const [lw, a] of [[2 * FL_T, 0.2], [FL_T, 0.2], [FL_T / 2, 0.2]]) { g.globalAlpha = a; g.lineWidth = lw; polyPath(PL); g.stroke(); } g.globalAlpha = 1; g.restore(); } // sombra interna: faixas escuras centradas na parede (a metade externa é recortada)
  else for (const [x, y, ww, hh, x0, y0, x1, y1] of [[0, 0, W_, FL_T, 0, 0, 0, FL_T], [0, H_ - FL_T, W_, FL_T, 0, H_, 0, H_ - FL_T], [0, 0, FL_T, H_, 0, 0, FL_T, 0], [W_ - FL_T, 0, FL_T, H_, W_, 0, W_ - FL_T, 0]]) { // sombra interna: a borda parece elevada
    const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#000000a0'); gr.addColorStop(1, '#00000000'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
  }
  g.lineWidth = 1; // draw() desenha os obstáculos em seguida contando com traço de 1 px
}
/** Borda reforçada FORA do piso (w, h em pixels): sombra projetada, corpo em placas com chanfro claro/escuro, rebites, luz interna de espessura mínima em tela e pilares nos cantos. */
function drawArenaBorder(W_, H_, z) {
  if (CONFIG.arena.poly) return drawPolyBorder(CONFIG.arena.poly, z);
  const T = FL_T, S = 2 * PX, fine = z > 0.35;
  g.save(); g.strokeStyle = '#03050a'; g.globalAlpha = 0.55; g.lineWidth = 14; g.strokeRect(-T - 7, -T - 7, W_ + 2 * T + 14, H_ + 2 * T + 14); g.globalAlpha = 1; // sombra projetada no exterior
  g.fillStyle = '#232c47'; g.fillRect(-T, -T, W_ + 2 * T, T); g.fillRect(-T, H_, W_ + 2 * T, T); g.fillRect(-T, 0, T, H_); g.fillRect(W_, 0, T, H_);
  g.strokeStyle = '#161d30'; g.lineWidth = 1.5; g.beginPath(); // emendas das placas da borda
  for (let x = 0; x <= W_; x += S) { g.moveTo(x, -T); g.lineTo(x, 0); g.moveTo(x, H_); g.lineTo(x, H_ + T); } for (let y = 0; y <= H_; y += S) { g.moveTo(-T, y); g.lineTo(0, y); g.moveTo(W_, y); g.lineTo(W_ + T, y); } g.stroke();
  if (fine) { g.fillStyle = '#7d8bb8'; for (let x = S / 2; x < W_; x += S) { g.fillRect(x - 1.5, -T / 2 - 1.5, 3, 3); g.fillRect(x - 1.5, H_ + T / 2 - 1.5, 3, 3); } for (let y = S / 2; y < H_; y += S) { g.fillRect(-T / 2 - 1.5, y - 1.5, 3, 3); g.fillRect(W_ + T / 2 - 1.5, y - 1.5, 3, 3); } } // rebites
  g.lineWidth = 3; g.strokeStyle = '#51628f'; g.strokeRect(-T + 1.5, -T + 1.5, W_ + 2 * T - 3, H_ + 2 * T - 3); g.strokeStyle = '#0a0f1c'; g.strokeRect(-1.5, -1.5, W_ + 3, H_ + 3); // chanfro: claro por fora, escuro por dentro
  const lw = Math.max(2, 2 / z); g.strokeStyle = '#3aa7d9'; g.globalAlpha = 0.18; g.lineWidth = lw * 4; g.strokeRect(-lw / 2, -lw / 2, W_ + lw, H_ + lw); g.globalAlpha = 0.9; g.lineWidth = lw; g.strokeRect(-lw / 2, -lw / 2, W_ + lw, H_ + lw); g.globalAlpha = 1; // luz interna
  const P = T + 8; g.lineWidth = 2; for (const [x, y] of [[-P, -P], [W_, -P], [-P, H_], [W_, H_]]) { g.fillStyle = '#2a3350'; g.strokeStyle = '#7d8bb8'; g.fillRect(x, y, P, P); g.strokeRect(x, y, P, P); g.fillStyle = '#3aa7d9'; g.fillRect(x + P / 2 - 4, y + P / 2 - 4, 8, 8); } // pilares dos cantos
  g.restore();
}

/* ---------- contorno personalizado: caminho e borda ---------- */
function polyPath(poly) { g.beginPath(); for (let i = 0; i < poly.length; i++) { const x = poly[i][0] * PX, y = poly[i][1] * PX; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); }
/** Borda reforçada do contorno personalizado: o corpo é um traço largo centrado na parede (a metade interna fica sob o piso, desenhado depois), com chanfro, emendas, rebites, luz interna e pilares nos vértices. */
function drawPolyBorder(poly, z) {
  const T = FL_T, S = 2 * PX, fine = z > 0.35, n = poly.length, pts = poly.map(([x, y]) => [x * PX, y * PX]);
  let a2 = 0; for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; a2 += p[0] * q[1] - q[0] * p[1]; }
  const sg = a2 > 0 ? 1 : -1, path = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  g.save(); g.lineJoin = 'round'; path(); g.strokeStyle = '#03050a'; g.globalAlpha = 0.55; g.lineWidth = 2 * (T + 14); g.stroke(); g.globalAlpha = 1; // sombra projetada no exterior
  g.lineJoin = 'miter'; g.miterLimit = 2.5; g.strokeStyle = '#51628f'; g.lineWidth = 2 * T; g.stroke(); g.strokeStyle = '#232c47'; g.lineWidth = 2 * T - 6; g.stroke(); // chanfro claro por fora, corpo em placas
  g.strokeStyle = '#161d30'; g.lineWidth = 1.5; g.beginPath(); // emendas das placas (perpendiculares à parede, para fora)
  const rv = []; // rebites
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey) || 1, tx = ex / L, ty = ey / L, ox = sg * ty, oy = -sg * tx; // normal para fora
    for (let s = S; s < L - S / 2; s += S) { const x = p[0] + tx * s, y = p[1] + ty * s; g.moveTo(x, y); g.lineTo(x + ox * (T - 3), y + oy * (T - 3)); }
    if (fine) for (let s = S / 2; s < L; s += S) rv.push([p[0] + tx * s + ox * T / 2, p[1] + ty * s + oy * T / 2]);
  }
  g.stroke(); if (fine) { g.fillStyle = '#7d8bb8'; for (const [x, y] of rv) g.fillRect(x - 1.5, y - 1.5, 3, 3); }
  g.lineJoin = 'round'; path(); g.strokeStyle = '#0a0f1c'; g.lineWidth = 3; g.stroke(); // chanfro escuro na parede
  const lw = Math.max(2, 2 / z); g.strokeStyle = '#3aa7d9'; g.globalAlpha = 0.18; g.lineWidth = lw * 4; path(); g.stroke(); g.globalAlpha = 0.9; g.lineWidth = lw; path(); g.stroke(); g.globalAlpha = 1; // luz interna
  for (let i = 0; i < n; i++) { // pilares nos vértices (fora dos quase retos de 180°)
    const p = pts[(i + n - 1) % n], c = pts[i], q = pts[(i + 1) % n];
    let ax = c[0] - p[0], ay = c[1] - p[1], bx = q[0] - c[0], by = q[1] - c[1]; const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1; ax /= la; ay /= la; bx /= lb; by /= lb;
    if (ax * bx + ay * by > 0.985) continue;
    let mx = sg * (ay + by), my = -sg * (ax + bx); const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml; // bissetriz para fora
    const X = c[0] + mx * T * 0.45, Y = c[1] + my * T * 0.45, P = (T + 8) * 0.62;
    g.fillStyle = '#2a3350'; g.strokeStyle = '#7d8bb8'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, P, 0, 6.2832); g.fill(); g.stroke(); g.fillStyle = '#3aa7d9'; g.fillRect(X - 4, Y - 4, 8, 8);
  }
  g.restore();
}
