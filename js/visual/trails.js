'use strict';
/* ---------- rastro de deslocamento dos projéteis (efeito exclusivamente visual) ----------
   Decisões técnicas:
   - O rastro de um projétil em voo é DERIVADO do seu estado (posição, direção e distância percorrida): não há objeto, lista de pontos
     nem segmento armazenado por projétil. Como os projéteis seguem em linha reta, o rastro coincide sempre com a trajetória real
     e não é afetado por velocidade, cadência ou impactos. O comprimento é limitado à distância já percorrida (não nasce atrás da boca da arma).
   - Ao terminar (impacto, alcance ou obstáculo), o projétil deixa um registro curto ("fantasma") que dissolve em poucos centésimos
     de segundo, avançado pelo tempo da SIMULAÇÃO (congela na pausa e acompanha a velocidade do jogo). Os registros vêm de um reservatório
     reaproveitado e são limitados por TRAIL.maxGhosts; nenhum guarda referência ao projétil nem à unidade de origem.
   - O jogo não possui multiplayer: o rastro é desenhado apenas em draw(), sem qualquer simulação adicional.
   Ajuste por tipo: edite TRAIL.kinds (len = comprimento em metros; w = espessura em px; a = opacidade máxima; fade = duração do esmaecimento, em s).
   Tipos sem entrada usam TRAIL.fallback, que deriva espessura do dano e comprimento da velocidade. Novos tipos: definir `kind` ao criar o projétil. */
const TRAIL = {
  enabled: true, steps: 4, maxGhosts: 150,
  kinds: {
    pistol:  { len: 1.0, w: 1.6, a: 0.35, fade: 0.18 },
    mg:      { len: 0.9, w: 1.2, a: 0.28, fade: 0.14 },
    shotgun: { len: 0.7, w: 1.1, a: 0.25, fade: 0.14 }, // um rastro por chumbo: mais curto e tênue para não poluir
    sniper:  { len: 2.6, w: 2.4, a: 0.40, fade: 0.30 },
    missile: { len: 1.4, w: 4.5, a: 0.40, fade: 0.35 },
    tower:   { len: 1.4, w: 2.2, a: 0.35, fade: 0.20 }
  },
  fallback: p => ({ len: clamp(p.sp * 0.045, 0.5, 3), w: clamp(0.8 + Math.sqrt(p.dmg) * 0.35, 1, 5), a: 0.3, fade: 0.18 })
};
const _ghostPool = [];
const trailStyle = p => p.ts || (p.ts = TRAIL.kinds[p.kind] || TRAIL.fallback(p)); // estilo guardado no próprio projétil (sem custo por quadro)

/** Fim de um projétil (chamado por projTick): registra o rastro restante para dissolver. */
HOOK.projEnd = p => {
  if (!TRAIL.enabled || projVis(p) < 0.15) return; const gs = W.trails || (W.trails = []); if (gs.length >= TRAIL.maxGhosts) return;
  const st = trailStyle(p), L = Math.min(st.len, projVis(p)), q = _ghostPool.pop() || {};
  q.x1 = p.x; q.y1 = p.y; q.x0 = p.x - p.dx * L; q.y0 = p.y - p.dy * L; q.st = st; q.color = p.color; q.t = 0; gs.push(q);
};
/** Avança o esmaecimento no passo da simulação; devolve os registros vencidos ao reservatório. */
HOOK.trailTick = dt => {
  const gs = W.trails; if (!gs || !gs.length) return;
  for (let i = gs.length - 1; i >= 0; i--) { const q = gs[i]; q.t += dt; if (q.t >= q.st.fade) { gs[i] = gs[gs.length - 1]; gs.pop(); q.st = null; _ghostPool.push(q); } }
};
/** Traço com opacidade crescente e espessura afilada da cauda (fina e transparente) até a cabeça. k = fator de opacidade (1 em voo; decresce no esmaecimento). */
function trailStroke(x0, y0, x1, y1, st, color, k) {
  const n = TRAIL.steps; g.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    const f0 = i / n, f1 = (i + 1) / n; g.globalAlpha = st.a * k * f1; g.lineWidth = st.w * (0.35 + 0.65 * f1);
    g.beginPath(); g.moveTo((x0 + (x1 - x0) * f0) * PX, (y0 + (y1 - y0) * f0) * PX); g.lineTo((x0 + (x1 - x0) * f1) * PX, (y0 + (y1 - y0) * f1) * PX); g.stroke();
  }
}
/** Desenha rastros em voo e em dissolução. Chamado antes do corpo do projétil, que permanece por cima e nítido. */
function drawTrails() {
  if (!TRAIL.enabled) return; g.save(); g.lineCap = 'butt'; // sem pontas arredondadas: evita sobreposição que dobraria a opacidade nas junções
  for (const p of W.projs) { const st = trailStyle(p), L = Math.min(st.len, projVis(p)); if (L > 0.02) trailStroke(p.x - p.dx * L, p.y - p.dy * L, p.x, p.y, st, p.color, 1); }
  if (W.trails) for (const q of W.trails) trailStroke(q.x0, q.y0, q.x1, q.y1, q.st, q.color, 1 - q.t / q.st.fade);
  g.restore();
}
