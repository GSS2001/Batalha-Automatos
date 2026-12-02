'use strict';
/* ---------- seleção múltipla: utilitários compartilhados ----------
   Usado pelo editor de IA dos robôs (editor-view.js / editor-input.js) e pelo Editor de Missões (devmode/panel-campaign.js).
   Não conhece o modelo de dados de nenhum editor: oferece apenas
   - a área de transferência interna (uma por tipo de editor: "prog" e "camp"; vive só na memória da página);
   - a detecção de toque longo parado (distingue "segurar" de "arrastar" por tempo + limite de movimento);
   - o teste de interseção entre uma conexão (path SVG) e um retângulo, em unidades do mundo;
   - o deslocamento de colagem (centraliza na área visível e afasta de blocos existentes). */
const MultiSel = {
  clip: { prog: null, camp: null },
  LP_MS: 450,   // tempo de espera do toque longo
  LP_MOVE: 8,   // movimento máximo (px de tela) tolerado durante o toque longo; acima disso é arrasto/rolagem. Também é o limiar de arrasto de bloco por toque
  lastLP: 0,
  isMod: ev => !!(ev.ctrlKey || ev.metaKey),
  /** Telas pequenas ou de toque: a barra de ações vira uma faixa compacta fixa. */
  compact: () => window.matchMedia('(max-width: 700px), (pointer: coarse)').matches,
  /** Navegadores móveis disparam "contextmenu" ~500 ms após o toque; logo após um toque longo tratado aqui o evento deve ser ignorado. */
  recentLP: () => Date.now() - MultiSel.lastLP < 1200,
  /** Temporizador de toque longo: start(ev, fire) arma; move(ev) cancela se o dedo sair do limite; cancel() desarma. */
  longPress() {
    let t = 0, o = null;
    return {
      start(ev, fire) { this.cancel(); o = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }; t = setTimeout(() => { t = 0; o = null; MultiSel.lastLP = Date.now(); fire(); }, MultiSel.LP_MS); },
      move(ev) { if (o && ev.pointerId === o.id && Math.hypot(ev.clientX - o.x, ev.clientY - o.y) > MultiSel.LP_MOVE) this.cancel(); },
      cancel() { clearTimeout(t); t = 0; o = null; }
    };
  },
  /** Rolagem automática ao arrastar uma ligação: velocidade (px/quadro) em um eixo conforme a proximidade da borda [lo,hi] (zona de 56 px; máx. 16).
      Positivo = o ponteiro está perto da borda inicial (lo); negativo = perto da final (hi); 0 = fora das zonas. */
  edgeSpeed(p, lo, hi) { const Z = 56, M = 16; if (p < lo + Z) return Math.min(M, M * (lo + Z - Math.max(p, lo - Z)) / Z * .5 + 1); if (p > hi - Z) return -Math.min(M, M * (Math.min(p, hi + Z) - (hi - Z)) / Z * .5 + 1); return 0; },
  /** Verdadeiro se a conexão passa pelo retângulo r {x0,y0,x1,y1} (mundo). Amostra só o trecho central (12%–88%): o retângulo em volta de um bloco não captura as ligações que apenas saem dele. */
  pathHits(path, r) {
    const len = path.getTotalLength(); if (!len) return false; const n = Math.max(8, Math.ceil(len / 14));
    for (let i = Math.ceil(n * .12); i <= Math.floor(n * .88); i++) { const p = path.getPointAtLength(len * i / n); if (p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y0 && p.y <= r.y1) return true; }
    return false;
  },
  /** Deslocamento {dx,dy} para colar o grupo pts [{x,y,w,h}] no centro da área visível view {x0,y0,x1,y1} (mundo). Grupo maior que a área ancora no canto superior esquerdo.
      Enquanto algum bloco colado coincidir (±24) com um existente (taken [{x,y}]), desloca na diagonal: nunca cobre os originais por completo. */
  pasteOffset(pts, view, taken, grid) {
    const bx0 = Math.min(...pts.map(p => p.x)), by0 = Math.min(...pts.map(p => p.y)), bx1 = Math.max(...pts.map(p => p.x + p.w)), by1 = Math.max(...pts.map(p => p.y + p.h));
    let dx = bx1 - bx0 > view.x1 - view.x0 - 40 ? view.x0 + 20 - bx0 : (view.x0 + view.x1) / 2 - (bx0 + bx1) / 2, dy = by1 - by0 > view.y1 - view.y0 - 40 ? view.y0 + 20 - by0 : (view.y0 + view.y1) / 2 - (by0 + by1) / 2;
    if (grid) { dx = Math.round(dx / grid) * grid; dy = Math.round(dy / grid) * grid; }
    const step = grid ? Math.ceil(30 / grid) * grid : 30;
    for (let i = 0; i < 12 && pts.some(p => taken.some(t => Math.abs(t.x - (p.x + dx)) < 24 && Math.abs(t.y - (p.y + dy)) < 24)); i++) { dx += step; dy += step; }
    return { dx: Math.round(dx), dy: Math.round(dy) };
  }
};
