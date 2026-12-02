'use strict';
/* ---------- braços e mãos mecânicas (exclusivamente aparência) ----------
   Sistema modular com três peças independentes e encaixes configuráveis:
   - Corpo (robots.js): `shoulders` {r, l} = pontos de encaixe dos braços no casco (px, referencial do corpo, +x = frente) e `arm` = comprimento base de cada segmento.
   - Arma (weapons.js): WGRIP = pontos de empunhadura (px, referencial da arma). Uma entrada `under: true` desenha a mão atrás da arma (ex.: escudo).
   - Este arquivo liga as duas: converte cada empunhadura para o referencial do corpo (considerando ponto de encaixe da arma e recuo; sem espelhamento), escolhe o ombro e desenha braço + mão. Nova classe/arma: declarar `shoulders`/`arm` e uma entrada em WGRIP; nada aqui muda.
   Decisões técnicas:
   - Braço de dois segmentos iguais com cotovelo para fora (cinemática inversa analítica, sem estado). O comprimento de cada segmento é 0,54 x distância + 0,5 (sempre alcança a empunhadura: a mão nunca flutua) e o cotovelo dobra pouco, deixando o braço quase estendido;
     `R.arm` fica como referência de escala do modelo. O recuo da arma estica/dobra o braço automaticamente.
   - Cada empunhadura declara a própria mão (`h`: 'r' ou 'l'), fixa em qualquer direção; a de duas mãos pode cruzar por baixo da arma.
     O ombro sem arma recebe um braço curto em repouso. Sem animação de caminhada; nenhuma alocação por quadro além de objetos pequenos descartáveis. */
const _P = [{}, {}]; // 2 poses reaproveitadas (1 por braço): sempre 2 entradas = empunhaduras + braços em repouso
function armPoses(u, R, rx) {
  const gr = wGrips(u), n = Math.min(gr.length, 2); let ur = false, ul = false, k = 0;
  for (let i = 0; i < n; i++) { // a mão de cada empunhadura é fixa (campo h): não depende do lado do desenho nem da direção do robô
    const p = _P[k++], right = gr[i].h === 'r';
    if (right) ur = true; else ul = true;
    p.side = right ? 'r' : 'l'; p.idle = false; p.sh = !!gr[i].sh; p.gx = gr[i].x; p.gy = gr[i].y; p.under = !!gr[i].under;
    if (p.sh) { const sp = shieldPose(u); p.bx = sp.x - 2 * Math.cos(sp.a); p.by = sp.y - 2 * Math.sin(sp.a); } // alça do escudo: acompanha a pose do escudo, não a arma
    else { p.bx = R.anchor.x + rx + gr[i].x; p.by = R.anchor.y + gr[i].y; }
  }
  if (!ur && k < 2) { const p = _P[k++]; p.side = 'r'; p.idle = true; p.sh = false; p.under = false; }
  if (!ul && k < 2) { const p = _P[k++]; p.side = 'l'; p.idle = true; p.sh = false; p.under = false; }
  return _P;
}
/** Mão mecânica simples: palma escura, dois dedos de aço e junta luminosa na cor da classe. Origem no centro da palma, dedos para +x. */
function wClaw(c) {
  g.lineWidth = 1; g.strokeStyle = WPN.edge; wBox(-2.4, -2.1, 4, 4.2, WPN.dark); wBox(1.6, -2, 2.8, 1.5, WPN.steel); wBox(1.6, 0.5, 2.8, 1.5, WPN.steel);
  g.fillStyle = c; g.fillRect(-1.4, -0.7, 1.4, 1.4);
}
/** Braços (referencial do corpo, antes da arma). Mãos em repouso também são desenhadas aqui; as que seguram arma são desenhadas por drawHands. */
function drawArms(poses, R, c) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 2; i++) {
    const p = poses[i], S = R.shoulders[p.side], sg = p.side === 'r' ? 1 : -1; let ex = 0, ey = 0, hx, hy;
    g.beginPath(); g.arc(S.x, S.y, 2.8, 0, 7); g.fillStyle = WPN.dark; g.fill(); g.lineWidth = 1; g.strokeStyle = WPN.edge; g.stroke(); // ombro
    if (p.idle) { hx = S.x + 6; hy = S.y + sg * 2.2; } // braço livre: semi-estendido para a frente, junto ao corpo
    else { hx = p.bx; hy = p.by; const d = Math.hypot(hx - S.x, hy - S.y), Le = d * 0.54 + 0.5, ang = Math.atan2(hy - S.y, hx - S.x) + sg * Math.acos(clamp(d / (2 * Le), 0, 1)); ex = S.x + Math.cos(ang) * Le; ey = S.y + Math.sin(ang) * Le; }
    for (let pass = 0; pass < 2; pass++) { g.strokeStyle = pass ? WPN.metal : WPN.edge; g.lineWidth = pass ? 3.2 : 5; g.beginPath(); g.moveTo(S.x, S.y); if (!p.idle) g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); }
    if (!p.idle) { g.beginPath(); g.arc(ex, ey, 1.7, 0, 7); g.fillStyle = WPN.steel; g.fill(); } // cotovelo
    else { g.save(); g.translate(hx, hy); wClaw(c); g.restore(); }
  }
  g.lineCap = 'butt'; g.lineWidth = 1; g.strokeStyle = WPN.edge;
}
/** Mãos que seguram a arma (referencial da arma). under = true: antes da arma (atrás); false: depois (por cima). */
function drawHands(poses, under, c) { for (let i = 0; i < 2; i++) { const p = poses[i]; if (!p.idle && !p.sh && p.under === under) { g.save(); g.translate(p.gx, p.gy); wClaw(c); g.restore(); } } }
