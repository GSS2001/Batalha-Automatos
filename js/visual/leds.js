'use strict';
/* ---------- faixas de LED do piso: aparência realista e animação ----------
   Camadas por faixa (de baixo para cima): moldura/canal embutido no piso -> brilho difuso (aditivo, 22 camadas concêntricas com alfa pela diferença de um perfil contínuo: degradê liso que nasce na borda do LED, sem shadowBlur,
   que é caro a cada quadro) -> corpo do difusor -> núcleo quente quase branco -> pulso de fluxo (anim "flow"). Não há pontos SMD nem moldura larga (evitam marcas de pixel e o vão escuro).
   Desenhado por drawFloor() dentro de CAM.begin/end (coordenadas de mundo em px) e recortado pelo contorno da arena, ANTES de obstáculos e cenário
   (objetos de cenário e unidades ficam por cima). Geometria vem de CONTENT.led.sample(); o Path2D é guardado por referência da faixa.
   Relógio próprio: avança em tempo real (anima também no editor e na pausa) e acompanha a velocidade da simulação enquanto ela corre. */
const _ledP = new WeakMap(), _ledRGB = new Map();
let _ledT = 0, _ledPrev = 0;
function ledClock() {
  const n = performance.now(), d = _ledPrev ? Math.min(0.1, Math.max(0, (n - _ledPrev) / 1000)) : 0; _ledPrev = n;
  const run = typeof W !== 'undefined' && W && !W.paused && !W.over && typeof speed === 'number' ? speed : 1; _ledT += d * run; return _ledT;
}
function ledRGB(hex) { let c = _ledRGB.get(hex); if (!c) { c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); _ledRGB.set(hex, c); } return c; }
const ledCol = (c, a) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
const ledHot = c => 'rgb(' + c.map(v => Math.round(v + (255 - v) * 0.72)).join(',') + ')'; // núcleo: a cor misturada ao branco
const ledSeed = id => { let h = 7; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); return ((h >>> 0) % 6283) / 1000; }; // fase própria de cada faixa (0–2π)
const LED_GLOW_N = 22, LED_F = Array.from({ length: LED_GLOW_N + 1 }, (_, i) => Math.pow(1 - i / LED_GLOW_N, 2.2)); // perfil da luz difusa (1 na borda do LED, 0 no limite)
function ledPath(s) {
  let r = _ledP.get(s); if (r) return r;
  const S = CONTENT.led.sample(s), p = new Path2D(); S.pts.forEach(([x, y], i) => i ? p.lineTo(x * PX, y * PX) : p.moveTo(x * PX, y * PX)); if (S.closed) p.closePath();
  r = { p, S }; _ledP.set(s, r); return r;
}
/** V = CAM.view() (x0,y0,x1,y1 em px e z = zoom). Chamada com o contorno já recortado e traço de 1 px; restaura o estado do contexto. */
function drawLedStrips(list, V) {
  if (!list || !list.length) return;
  const t = ledClock(), z = V.z; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  for (let i = 0; i < list.length; i++) {
    const s = list[i], { p, S } = ledPath(s), wpx = Math.max(s.width * PX, 1.6 / z), pad = PX * (0.3 + 1.5 * s.glow) + wpx * 3 + 12, bb = S.bb;
    if (bb.x1 * PX + pad < V.x0 || bb.x0 * PX - pad > V.x1 || bb.y1 * PX + pad < V.y0 || bb.y0 * PX - pad > V.y1) continue; // fora da tela
    const c = ledRGB(s.color), ph = ledSeed(s.id || 'x'), sp = s.speed || 1; let k = 1;
    if (s.anim === 'pulse') k = 0.72 + 0.28 * Math.sin(t * 2.2 * sp + ph); // respiração suave
    else if (s.anim === 'flicker') { const n = Math.sin(t * 31 * sp + ph) * Math.sin(t * 7.3 * sp + ph * 2); k = 0.9 + 0.1 * n - (Math.sin(t * 1.7 * sp + ph) > 0.97 ? 0.4 : 0); } // oscilação elétrica com falhas raras
    const gl = s.glow * k;
    g.setLineDash([]);
    // Canal embutido: só um filete escuro rente ao difusor (sem moldura larga, que criava um "vão escuro" entre o LED e a luz)
    g.strokeStyle = '#04070d'; g.globalAlpha = 0.55; g.lineWidth = wpx + 1.5; g.stroke(p);
    // Luz difusa: degradê contínuo que nasce NA borda do LED e decai suavemente. Camadas aditivas concêntricas cujo alfa é a diferença
    // entre pontos consecutivos do perfil f(u) = (1-u)^2,2 (u = distância normalizada), então a soma em cada faixa reproduz f sem degraus visíveis.
    const R = PX * (0.3 + 1.5 * s.glow) + wpx * 0.5, I0 = 0.62 * gl, N = LED_GLOW_N; g.globalCompositeOperation = 'lighter'; g.strokeStyle = ledCol(c, 1);
    for (let j = N - 1; j >= 0; j--) { const a = I0 * (LED_F[j] - LED_F[j + 1]); if (a < 0.0015) continue; g.globalAlpha = a; g.lineWidth = wpx + 2 * R * (j + 1) / N; g.stroke(p); }
    g.globalCompositeOperation = 'source-over';
    // Corpo: difusor colorido -> miolo -> núcleo quente, em três larguras com transição suave (sem contorno duro)
    g.strokeStyle = ledCol(c, 1); g.globalAlpha = 0.55 + 0.4 * gl; g.lineWidth = wpx; g.stroke(p);
    g.strokeStyle = ledHot(c); g.globalAlpha = 0.28 * k; g.lineWidth = wpx * 0.72; g.stroke(p);
    g.globalAlpha = 0.3 + 0.5 * k * Math.min(1, s.glow + 0.2); g.lineWidth = Math.max(wpx * 0.38, 1 / z); g.stroke(p);
    if (s.anim === 'flow') { // pulso luminoso que corre pela faixa: capas de comprimento e largura decrescentes, centradas, para as pontas esmaecerem
      const per = PX * 7.2, off = -t * sp * PX * 3; g.globalCompositeOperation = 'lighter';
      for (let m = 0; m < 5; m++) {
        const L = PX * (3.4 - 0.55 * m); g.setLineDash([L, per - L]); g.lineDashOffset = off + (PX * 3.4 - L) / 2;
        g.strokeStyle = m < 3 ? ledCol(c, 1) : ledHot(c); g.globalAlpha = (m < 3 ? 0.09 : 0.2) * Math.max(0.4, s.glow); g.lineWidth = wpx * (5 - 0.9 * m); g.stroke(p);
      }
      g.globalCompositeOperation = 'source-over'; g.setLineDash([]); g.lineDashOffset = 0;
    }
    if (s.nodes) { // marcas nos pontos de controle (só faixas de pontos)
      const q = Math.max(5, wpx * 1.6) / 2; g.fillStyle = ledHot(c); g.globalAlpha = 0.55 + 0.35 * k; for (const [x, y] of s.pts || []) g.fillRect(x * PX - q, y * PX - q, 2 * q, 2 * q);
    }
  }
  g.restore();
}
