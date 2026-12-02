'use strict';
/* ---------- desenho das Torres (exclusivamente aparência) ----------
   Decisões técnicas:
   - Geometria derivada de T.radius (hexágono com lados planos voltados para ±x, igual ao colisor original). Colisão, vida, alcance e produção não são afetados.
   - A baia de produção fica no lado voltado ao centro da arena (jogador: +x; inimigo: -x), coincidindo com a saída dos robôs definida em economy.js (spawnUnit).
     Os chevrons da baia percorrem em sequência enquanto a fila de produção (T.queue) não está vazia; parada, ficam apagados.
   - Luzes pulsam com W.time (tempo da simulação): congelam na pausa e não criam objetos nem partículas. Torre destruída: luzes apagadas e cinza (comportamento original).
   - Diferença entre equipes: cor de equipe (TC), luzes dos vértices circulares (aliada) ou em losango (inimiga). A estrutura é a mesma.
   - O canhão é um conjunto único: base giratória (alojamento) em weapons.js + anel fixo + tampa central, para parecer parte da estrutura. */
function drawTower(t, T) {
  const x = T.x * PX, y = T.y * PX, r = T.radius * PX, col = TC[t], ap = r * 0.866, on = T.alive, ally = t === 'player';
  const busy = on && T.queue && T.queue.length > 0, pulse = 0.65 + 0.35 * Math.sin(W.time * 3), lit = on ? col : '#555';
  // casco: placa externa, placa interna e frestas de painel
  hexPath(x, y, r); g.fillStyle = on ? '#1b2540' : '#333'; g.fill(); g.lineWidth = 4; g.strokeStyle = col; g.stroke();
  hexPath(x, y, r * 0.84); g.fillStyle = on ? '#26325a' : '#3a3a3a'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#46547f'; g.stroke();
  g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; g.moveTo(x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84); g.lineTo(x + Math.cos(a) * r * 0.97, y + Math.sin(a) * r * 0.97); } g.stroke();
  // núcleo na cor da equipe (leitura à distância) e suportes diagonais até o anel da torre
  hexPath(x, y, r * 0.56); g.fillStyle = on ? col : '#444'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#0b1020'; g.stroke();
  g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4 + i * Math.PI / 2); g.fillStyle = '#39456b'; g.fillRect(r * 0.4, -2.5, r * 0.4, 5); g.strokeRect(r * 0.4, -2.5, r * 0.4, 5); g.restore(); }
  // luzes nos vértices
  g.fillStyle = lit; g.globalAlpha = on ? 0.55 + 0.45 * pulse : 1;
  for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6, lx = x + Math.cos(a) * r * 0.9, ly = y + Math.sin(a) * r * 0.9;
    if (ally) { g.beginPath(); g.arc(lx, ly, 2.4, 0, 7); g.fill(); } else { g.beginPath(); g.moveTo(lx, ly - 3); g.lineTo(lx + 2.6, ly); g.lineTo(lx, ly + 3); g.lineTo(lx - 2.6, ly); g.closePath(); g.fill(); } }
  g.globalAlpha = 1;
  if (T.hits) for (const h of T.hits) impactMark(x + h.x * PX, y + h.y * PX, h.s, h.k, h.t === undefined ? 99 : W.time - h.t, 1); // impactos de tiro no casco (mesmo sistema dos robôs)
  if (T.cuts) drawCuts(T.cuts, x, y); // cortes de espada no casco (visual/swordfx.js)
  // baia de produção (saída dos robôs)
  g.save(); g.translate(x, y); g.scale(ally ? 1 : -1, 1);
  g.fillStyle = '#39456b'; g.strokeStyle = '#0b1020'; g.lineWidth = 1; g.fillRect(ap - 1, -9.5, 4, 19); g.strokeRect(ap - 1, -9.5, 4, 19);   // soleira projetada
  g.fillStyle = '#0b1020'; g.fillRect(ap - 8, -8, 9, 16); g.lineWidth = 1.5; g.strokeStyle = lit; g.strokeRect(ap - 8, -8, 9, 16);                  // abertura
  const sweep = Math.floor(W.time * 6) % 3; g.lineWidth = 1.8; g.strokeStyle = lit;
  for (let i = 0; i < 3; i++) { g.globalAlpha = busy ? (i === sweep ? 1 : 0.4) : 0.3; const cx = ap - 6.5 + i * 2.8; g.beginPath(); g.moveTo(cx, -3.5); g.lineTo(cx + 2, 0); g.lineTo(cx, 3.5); g.stroke(); }
  g.globalAlpha = 1; g.restore();
  // canhão: anel fixo, alojamento giratório com cano (weapons.js) e tampa central
  g.beginPath(); g.arc(x, y, 15, 0, 7); g.fillStyle = '#2a3350'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = col; g.stroke();
  if (!T.gunOff) { const rc = Math.max(0, (T.cd || 0) / GCFG(T.team).cd) * 5; g.save(); g.translate(x, y); g.rotate(T.aim || 0); drawTowerCannon(r * 0.95, rc, col); g.restore(); } // canhão desativado: não é desenhado (sem transparência)
  g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = '#2a3350'; g.fill(); g.lineWidth = 2; g.strokeStyle = col; g.stroke();
  g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fillStyle = on ? '#ffe066' : '#555'; g.fill();
  g.fillStyle = '#000a'; g.fillRect(x - 28, y - r - 12, 56, 6); g.fillStyle = '#4cd37b'; g.fillRect(x - 28, y - r - 12, 56 * T.hp / T.maxHp, 6);
}
