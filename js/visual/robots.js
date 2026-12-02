'use strict';
/* ---------- corpos dos robôs (exclusivamente aparência) ----------
   Decisões técnicas:
   - Robôs sem pernas e sem ciclo de caminhada: corpo flutuante sobre uma base antigravitacional (sombra deslocada + anel luminoso na cor da classe).
     Em deslocamento, surgem uma leve inclinação do corpo (≤ 1,2 px) e uma pluma discreta de propulsão no lado oposto ao movimento. Ambos derivam do deslocamento
     real entre quadros de desenho (cache visual u.vpx/u.vpy/u.vx/u.vy); não usam estado de navegação nem partículas, e decaem a zero na pausa.
   - Cada classe tem um modelo em ROBOT: `sh` (poses do escudo equipado: `iy` = y em guarda lateral, `dy` = y em defesa; ver weapons.js), `hr` (raio da base flutuante, px), `anchor` (ponto de encaixe da arma no corpo, px, relativo ao centro; +x = frente, +y = lado direito do robô: a arma fica adiantada e deslocada para a direita do centro), `arm`/`shoulders` (braços, ver hands.js) e `body(u, P, c)`
     (casco no referencial local: +x = frente). Novas classes: acrescentar uma entrada; classe sem modelo usa o de `gun`.
   - Linguagem comum: casco facetado na cor da equipe (TEAMPAL), contorno na cor da classe (identificação rápida), placas escuras e poucos detalhes luminosos.
     Silhuetas: Gladiador = seta com aletas; Espartano = octógono com ombreiras e crista; Centurião = bloco retangular com para-choques e bandoleira;
     Mosqueteiro = heptágono com visor e módulo traseiro; Apolo = casco alongado com sensores; Devastador = casco largo com propulsores e trilhos.
   - O raio lógico (u.radius = 0,4 m) não muda; os cascos ficam entre 8 e 12 px. Seleção, colisão e navegação não dependem deste desenho.
   - `anchor.x` ≠ 0 desloca a arma ao longo do cano: MUZ (projectiles.js) já inclui anchor.x / 20; ajustar ambos em conjunto. `anchor.y` desloca a arma para a direita (a origem do projétil permanece no eixo do robô: desvio visual de 2 a 2,5 px). Braços e mãos: hands.js (usam `anchor`, `arm` e `shoulders`). */
const TEAMPAL = { player: { main: '#1f5fa8', dark: '#143b6b', light: '#3f86d4' }, enemy: { main: '#a8283a', dark: '#6e1824', light: '#d4505f' } };
function rHull(p, fill, c) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 2; g.strokeStyle = c; g.lineJoin = 'round'; g.stroke(); g.lineWidth = 1; g.strokeStyle = WPN.edge; }
// Pontos dos cascos: constantes (sem alocação por quadro).
const H_SWORD = [10, 0, 2, -7.5, -7, -5.5, -8.5, 0, -7, 5.5, 2, 7.5];
const H_SHIELD = [9, -4, 5, -9, -5, -9, -9, -4, -9, 4, -5, 9, 5, 9, 9, 4];
const H_SHOTGUN = [9, -6.5, 7.5, -8, -7.5, -8, -9, -6.5, -9, 6.5, -7.5, 8, 7.5, 8, 9, 6.5];
const H_GUN = [9, 0, 6, -7.5, -6, -7.5, -8.5, -4.5, -8.5, 4.5, -6, 7.5, 6, 7.5];
const H_SNIPER = [12, 0, 8, -4.5, -6, -5, -10, -2.5, -10, 2.5, -6, 5, 8, 4.5];
const H_DEVAST = [8, -8.5, -6, -9.5, -10, -6, -10, 6, -6, 9.5, 8, 8.5, 10, 4.5, 10, -4.5];
const ROBOT = {
  sword: { sh: { iy: -12.5, dy: -5 }, hr: 9, anchor: { x: 3, y: 2.5 }, arm: 8, shoulders: { r: { x: 1, y: 6.2 }, l: { x: 1, y: -6.2 } }, body(u, P, c) {
    rHull(H_SWORD, P.main, c);
    wPoly([2, -7.5, -2, -10, -4.5, -6.2], P.dark); wPoly([2, 7.5, -2, 10, -4.5, 6.2], P.dark);   // aletas laterais
    wBox(-6, -1, 9, 2, P.dark); wBox(-10, -4, 2, 2.6, P.dark); wBox(-10, 1.4, 2, 2.6, P.dark);   // faixa dorsal e propulsores
    g.fillStyle = c; g.fillRect(2, -5, 3, 1.5); g.fillRect(2, 3.5, 3, 1.5);                       // sensores frontais
  } },
  shield: { sh: { iy: -12.5, dy: -3.2 }, hr: 10.5, anchor: { x: 3, y: 2.5 }, arm: 9, shoulders: { r: { x: 0, y: 10.3 }, l: { x: 0, y: -10.3 } }, body(u, P, c) {
    rHull(H_SHIELD, P.main, c);
    wBox(-5, -12, 9, 3.4, P.dark); wBox(-5, 8.6, 9, 3.4, P.dark);                                 // ombreiras
    wBox(-8, -1.6, 15, 3.2, c); wBox(7, -4.5, 2.2, 9, P.dark);                                    // crista central e placa frontal
  } },
  shotgun: { sh: { iy: -12.5, dy: -5 }, hr: 10, anchor: { x: 2.5, y: 2.5 }, arm: 10.5, shoulders: { r: { x: 2, y: 8.3 }, l: { x: 2, y: -8.3 } }, body(u, P, c) {
    rHull(H_SHOTGUN, P.main, c);
    wBox(7.5, -8, 2.6, 3.6, P.dark); wBox(7.5, 4.4, 2.6, 3.6, P.dark); wBox(-10, -4, 2.5, 8, P.dark); // para-choques e compartimento traseiro
    g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-6, -7); g.lineTo(5, 7); g.stroke(); g.lineWidth = 1; g.strokeStyle = WPN.edge; // bandoleira
  } },
  gun: { sh: { iy: -10, dy: -5 }, hr: 9.5, anchor: { x: 3, y: 2.5 }, arm: 10, shoulders: { r: { x: 1, y: 7.6 }, l: { x: 1, y: -7.6 } }, body(u, P, c) {
    rHull(H_GUN, P.main, c);
    wBox(4.5, -4.2, 2, 8.4, WPN.lens); wBox(-5, -6.2, 8, 1.6, P.light); wBox(-5, 4.6, 8, 1.6, P.light); // visor e painéis laterais
    if (u.variant === 'mg') { wBox(-12, -5, 4, 10, P.dark); g.fillStyle = c; g.fillRect(-11, -3.5, 2, 7); } else wBox(-11, -3, 3, 6, P.dark); // módulo traseiro (munição / bateria)
  } },
  sniper: { sh: { iy: -9.5, dy: -5 }, hr: 10, anchor: { x: 2.5, y: 2 }, arm: 10.5, shoulders: { r: { x: -1, y: 5.2 }, l: { x: -1, y: -5.2 } }, body(u, P, c) {
    rHull(H_SNIPER, P.main, c);
    wPoly([-5, -5, -11, -8.5, -9, -4], P.dark); wPoly([-5, 5, -11, 8.5, -9, 4], P.dark);          // placas de proteção
    wBox(-7, -1, 11, 2, P.dark);
    g.fillStyle = WPN.lens; g.beginPath(); g.arc(6, -3.4, 1.5, 0, 7); g.fill(); g.beginPath(); g.arc(6, 3.4, 1.5, 0, 7); g.fill(); // sensores de precisão
  } },
  devastator: { sh: { iy: -14, dy: -5 }, hr: 11.5, anchor: { x: 2, y: 2.5 }, arm: 11, shoulders: { r: { x: 0, y: 10.2 }, l: { x: 0, y: -10.2 } }, body(u, P, c) {
    rHull(H_DEVAST, P.main, c);
    wBox(-13, -6.5, 3.4, 13, P.dark); g.fillStyle = c; g.fillRect(-12.3, -5, 1.4, 3.6); g.fillRect(-12.3, 1.4, 1.4, 3.6); // propulsores traseiros
    wBox(-4, -11.5, 9, 2.6, P.dark); wBox(-4, 8.9, 9, 2.6, P.dark);                               // trilhos laterais
    g.fillStyle = c; g.fillRect(-8, -8, 10, 1.2); g.fillRect(-8, 6.8, 10, 1.2);
  } }
};
/** Movimento suavizado (px/quadro de desenho) para inclinação e propulsão. m = intensidade 0..1; a = ângulo do movimento; lx/ly = inclinação em px. */
function robotMotion(u) {
  const px = u.vpx === undefined ? u.x : u.vpx, py = u.vpy === undefined ? u.y : u.vpy, o = u.mv || (u.mv = { m: 0, a: 0, lx: 0, ly: 0 }); // objeto reaproveitado por robô
  const sk = speed > 0 ? speed : 1; // deslocamento por quadro escala com a velocidade da simulação; normaliza para o balanço/propulsão não variar em câmera lenta
  u.vx = (u.vx || 0) * 0.7 + (u.x - px) / sk * 0.3; u.vy = (u.vy || 0) * 0.7 + (u.y - py) / sk * 0.3; u.vpx = u.x; u.vpy = u.y;
  const sp = Math.hypot(u.vx, u.vy), m = Math.min(1, sp / 0.04);
  if (m > 0.02) { o.m = m; o.a = Math.atan2(u.vy, u.vx); o.lx = u.vx / sp * 1.2 * m; o.ly = u.vy / sp * 1.2 * m; } else { o.m = 0; o.a = 0; o.lx = 0; o.ly = 0; }
  return o;
}
/** Base antigravitacional: sombra deslocada, pluma de propulsão (só em movimento) e anel pulsante (fase própria por robô). Referencial da tela. */
function drawHover(u, x, y, c, hr, v) {
  g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.ellipse(x + 1.5, y + 3.5, hr + 0.5, hr - 0.5, 0, 0, 7); g.fill();
  if (v.m > 0) { g.save(); g.translate(x, y); g.rotate(v.a); g.fillStyle = c; g.globalAlpha = 0.5 * v.m; g.beginPath(); g.moveTo(-hr + 2, -3.5); g.lineTo(-hr - 3 - 7 * v.m, 0); g.lineTo(-hr + 2, 3.5); g.closePath(); g.fill(); g.restore(); }
  g.strokeStyle = c; g.lineWidth = 1.6; g.globalAlpha = 0.45 + 0.25 * Math.sin(W.time * 4 + u.id); g.beginPath(); g.arc(x, y, hr + 1.6, 0, 7); g.stroke(); g.globalAlpha = 1;
}
