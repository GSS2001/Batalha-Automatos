'use strict';
/* ===================== POSIÇÃO LIVRE PARA NOVOS BLOCOS (editor de IA e editor de missões) =====================
   Função pura: recebe os retângulos dos blocos existentes e devolve a posição livre mais próxima do ponto pedido.
   Nunca move blocos existentes. Prefere a área visível; sem espaço nela, aceita fora da área; por último, abaixo de tudo. */
const FreeSpot = (() => {
  const GAP = 16, MAXR = 40;
  const hits = (x, y, w, h, R) => { for (let i = 0; i < R.length; i++) { const r = R[i]; if (x < r.x + r.w + GAP && x + w + GAP > r.x && y < r.y + r.h + GAP && y + h + GAP > r.y) return true; } return false; };
  /** R: [{x,y,w,h}] (coordenadas do mundo); vis: {x0,y0,x1,y1} ou null; o: { step (padrão 32), min0 (x,y ≥ 0) }. */
  function find(x, y, w, h, R, vis, o) {
    o = o || {}; const step = o.step || 32; x = Math.round(x); y = Math.round(y);
    if (o.min0) { x = Math.max(0, x); y = Math.max(0, y); }
    if (!hits(x, y, w, h, R)) return { x, y }; // ponto pedido já livre: respeitado
    for (let pass = vis ? 0 : 1; pass < 2; pass++) {
      for (let r = 1; r <= MAXR; r++) {
        let best = null, bd = Infinity;
        for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; // só o anel r
          const cx = x + dx * step, cy = y + dy * step; if (o.min0 && (cx < 0 || cy < 0)) continue;
          if (pass === 0 && !(cx >= vis.x0 && cy >= vis.y0 && cx + w <= vis.x1 && cy + h <= vis.y1)) continue;
          const d = dx * dx + dy * dy; if (d < bd && !hits(cx, cy, w, h, R)) { bd = d; best = { x: cx, y: cy }; }
        }
        if (best) return best;
      }
    }
    let bottom = y; for (const r of R) bottom = Math.max(bottom, r.y + r.h); return { x, y: bottom + GAP * 2 }; // sem espaço: abaixo de todos
  }
  return { find };
})();
