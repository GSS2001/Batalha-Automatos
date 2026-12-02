'use strict';
/* ---------- obstáculos em células (CONFIG.obstacles) no estilo futurista ----------
   Cada obstáculo é [x, y, larg, alt] em células de 1 m, com um 5º valor opcional de aparência: 0 intacto (padrão, omitido), 1 danificado, 2 destruído.
   A aparência é SOMENTE visual: a colisão, as rotas e o bloqueio de visão continuam ocupando as mesmas células nos três estados.
   A variação (rachaduras, buracos, entulho) é determinística e deriva da posição (x,y) do obstáculo, então não pisca entre quadros nem muda entre execuções. */
function drawObstacles(list, open) {
  for (let k = 0; k < list.length; k++) {
    if (open && open.has(k)) continue; // área liberada pela campanha
    const [x, y, w, h, v] = list[k]; g.save(); obsDraw(x * PX, y * PX, w * PX, h * PX, v | 0, x + ',' + y); g.restore();
  }
}
function obsDraw(X, Y, W_, H_, lv, id) {
  const R = k => scnRand(id, k), horiz = W_ >= H_;
  g.fillStyle = '#03050a'; g.globalAlpha = 0.5; g.fillRect(X + 3, Y + 4, W_, H_); g.globalAlpha = 1; // sombra projetada
  if (lv === 2) { // ruínas: a mesma área, com blocos soltos, buracos escuros e brasas; luzes apagadas
    g.fillStyle = '#141a2b'; g.fillRect(X, Y, W_, H_);
    const cw = Math.round(W_ / PX), ch = Math.round(H_ / PX);
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const n = j * cw + i, cx = X + (i + 0.5) * PX, cy = Y + (j + 0.5) * PX;
      if (R(n) < 0.6) { g.save(); g.translate(cx, cy); g.rotate((R(n + 400) - 0.5) * 0.9); const s = PX * (0.6 + 0.3 * R(n + 800)); g.fillStyle = '#2a3350'; g.strokeStyle = '#34406a'; g.lineWidth = 1.5; g.fillRect(-s / 2, -s / 2, s, s); g.strokeRect(-s / 2, -s / 2, s, s); g.restore(); }
      else { g.fillStyle = '#05070d'; g.globalAlpha = 0.7; g.beginPath(); g.ellipse(cx, cy, PX * 0.38, PX * 0.32, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      if (R(n + 1200) < 0.12) { g.fillStyle = '#ff6b35'; g.globalAlpha = 0.8; g.fillRect(cx + (R(n + 1600) - 0.5) * PX * 0.6, cy + (R(n + 2000) - 0.5) * PX * 0.6, 2, 2); g.globalAlpha = 1; } // brasa parada
    }
    g.strokeStyle = '#34406a'; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.strokeRect(X + 0.75, Y + 0.75, W_ - 1.5, H_ - 1.5); g.setLineDash([]); // contorno da área que continua bloqueando
    return;
  }
  g.fillStyle = '#2a3350'; g.fillRect(X, Y, W_, H_);
  g.fillStyle = '#51628f'; g.fillRect(X, Y, W_, 2); g.fillRect(X, Y, 2, H_); g.fillStyle = '#161d30'; g.fillRect(X, Y + H_ - 2, W_, 2); g.fillRect(X + W_ - 2, Y, 2, H_); // chanfro
  g.fillStyle = '#232c47'; g.strokeStyle = '#34406a'; g.lineWidth = 1; g.fillRect(X + 4, Y + 4, W_ - 8, H_ - 8); g.strokeRect(X + 4.5, Y + 4.5, W_ - 9, H_ - 9); // painel interno
  g.strokeStyle = '#1d2438'; g.beginPath(); for (let i = 2; i < W_ / PX; i += 2) { g.moveTo(X + i * PX, Y + 4); g.lineTo(X + i * PX, Y + H_ - 4); } for (let j = 2; j < H_ / PX; j += 2) { g.moveTo(X + 4, Y + j * PX); g.lineTo(X + W_ - 4, Y + j * PX); } g.stroke(); // emendas a cada 2 m
  g.fillStyle = '#7d8bb8'; for (const [bx, by] of [[X + 6, Y + 6], [X + W_ - 8, Y + 6], [X + 6, Y + H_ - 8], [X + W_ - 8, Y + H_ - 8]]) g.fillRect(bx, by, 2, 2); // parafusos
  const n = Math.max(1, Math.round((horiz ? W_ : H_) / PX) - 1); g.fillStyle = '#3aa7d9'; // faixa luminosa em segmentos de 1 m ao longo do lado maior
  for (let s = 0; s < n; s++) {
    if (lv === 1 && R(s + 30) < 0.4) continue; const a = lv ? 0.5 : 0.9, sx = horiz ? X + 8 + s * PX : X + W_ / 2 - 1, sy = horiz ? Y + H_ / 2 - 1 : Y + 8 + s * PX, sw = horiz ? PX - 4 : 2, sh = horiz ? 2 : PX - 4;
    g.globalAlpha = 0.15 * a; g.fillRect(sx - 2, sy - 2, sw + 4, sh + 4); g.globalAlpha = a; g.fillRect(sx, sy, sw, sh);
  }
  g.globalAlpha = 1;
  if (lv === 1) { // danificado: manchas de queimado, rachaduras, painel faltando e canto lascado
    g.fillStyle = '#05070d'; g.globalAlpha = 0.35; for (let k = 0; k < 2; k++) { g.beginPath(); g.ellipse(X + R(k + 50) * W_, Y + R(k + 60) * H_, 9 + R(k + 70) * 8, 7 + R(k + 80) * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = '#05070d'; g.fillRect(X + 4 + Math.floor(R(90) * Math.max(1, W_ / PX - 1)) * PX * 0.5, Y + 4 + Math.floor(R(91) * Math.max(1, H_ / PX - 1)) * PX * 0.5, PX * 0.8, PX * 0.8); // painel faltando
    g.strokeStyle = '#0a0f1c'; g.lineWidth = 1.5; g.beginPath();
    for (let k = 0; k < 3; k++) { let cx = X + R(k + 100) * W_, cy = Y + R(k + 110) * H_; g.moveTo(cx, cy); for (let s = 0; s < 3; s++) { cx += (R(k * 5 + s + 120) - 0.5) * PX * 1.4; cy += (R(k * 5 + s + 140) - 0.5) * PX * 1.4; g.lineTo(cx, cy); } }
    g.stroke(); g.fillStyle = '#0a0f1c'; const c = R(160) < 0.5 ? 0 : 1; g.beginPath(); g.moveTo(X + (c ? W_ : 0), Y); g.lineTo(X + (c ? W_ - 9 : 9), Y); g.lineTo(X + (c ? W_ : 0), Y + 9); g.closePath(); g.fill();
  }
}
