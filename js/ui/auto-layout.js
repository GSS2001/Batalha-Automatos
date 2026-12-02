'use strict';
/* ===================== ORGANIZAÇÃO AUTOMÁTICA DE FLUXOGRAMAS (editor de IA, editor de missões e programas predefinidos) =====================
   Função pura, sem DOM: recebe tamanhos reais (ou estimados) dos blocos e devolve posições sem sobreposição.
   Método: camadas por distância (BFS) a partir das raízes; em cada camada, o bloco é desejado sob a média dos seus pais (ordem estável por porta:
   Verdadeiro/Sim à esquerda, Falso/Não à direita) e uma varredura da esquerda para a direita afasta vizinhos; a linha inteira é recentrada para
   minimizar o desvio. A altura de cada camada é a do maior bloco dela, logo blocos altos nunca invadem a camada seguinte.
   Limitação: não minimiza cruzamentos (laços para trás e fios longos podem cruzar); blocos inalcançáveis vão para linhas próprias ao final. */
const AutoLayout = (() => {
  /** nodes: [{id,w,h}]; edges: [{from,to,rank}] (rank menor = mais à esquerda); roots: ids da camada 0; o: { gx, gy, wrap, min0, pad }.
      Retorna { [id]: {x,y} } (canto superior esquerdo). Com min0, desloca tudo para que x,y ≥ pad. */
  function run(nodes, edges, roots, o) {
    o = o || {}; const GX = o.gx == null ? 48 : o.gx, GY = o.gy == null ? 72 : o.gy, WRAP = o.wrap || 5, by = {}, pos = {};
    nodes.forEach(n => by[n.id] = n);
    const out = {}; nodes.forEach(n => out[n.id] = []);
    edges.forEach(e => { if (by[e.from] && by[e.to] && e.from !== e.to) out[e.from].push(e); });
    const lv = {}, disc = {}, par = {}, q = []; let k = 0;
    roots.filter(r => by[r]).forEach(r => { if (lv[r] === undefined) { lv[r] = 0; disc[r] = k++; q.push(r); } });
    while (q.length) { const id = q.shift(); out[id].sort((a, b) => (a.rank || 0) - (b.rank || 0));
      out[id].forEach(e => { if (lv[e.to] === undefined) { lv[e.to] = lv[id] + 1; disc[e.to] = k++; q.push(e.to); } if (lv[e.to] === lv[id] + 1) (par[e.to] = par[e.to] || []).push({ id, rank: e.rank || 0 }); }); }
    const layers = []; nodes.forEach(n => { if (lv[n.id] !== undefined) (layers[lv[n.id]] = layers[lv[n.id]] || []).push(n); });
    const cx = {}; let y = 0;
    layers.forEach((L, i) => {
      if (!L) return;
      const want = n => { const ps = par[n.id]; return ps && ps.length ? ps.reduce((s, p) => s + cx[p.id], 0) / ps.length : 0; };
      const first = n => { const ps = par[n.id]; return ps && ps.length ? Math.min(...ps.map(p => p.rank)) : 0; };
      L.sort((a, b) => want(a) - want(b) || first(a) - first(b) || disc[a.id] - disc[b.id]);
      const c = []; L.forEach((n, j) => { const d = want(n); c.push(j === 0 ? d : Math.max(d, c[j - 1] + (L[j - 1].w + n.w) / 2 + GX)); });
      const shift = L.reduce((s, n, j) => s + want(n) - c[j], 0) / L.length; // recentra a linha sob os pais
      let h = 0; L.forEach((n, j) => { cx[n.id] = c[j] + shift; pos[n.id] = { x: Math.round(cx[n.id] - n.w / 2), y: Math.round(y) }; h = Math.max(h, n.h); });
      y += h + GY;
    });
    const rest = nodes.filter(n => lv[n.id] === undefined); // inalcançáveis: linhas próprias abaixo do fluxo
    for (let i = 0; i < rest.length; i += WRAP) { const row = rest.slice(i, i + WRAP), tot = row.reduce((s, n) => s + n.w, 0) + GX * (row.length - 1); let x = -tot / 2, h = 0;
      row.forEach(n => { pos[n.id] = { x: Math.round(x), y: Math.round(y) }; x += n.w + GX; h = Math.max(h, n.h); }); y += h + GY; }
    if (o.min0) { const pad = o.pad == null ? 20 : o.pad, ids = Object.keys(pos); if (ids.length) { const mx = Math.min(...ids.map(i => pos[i].x)), my = Math.min(...ids.map(i => pos[i].y)); ids.forEach(i => { pos[i].x += pad - mx; pos[i].y += pad - my; }); } }
    return pos;
  }
  /** Existe par de retângulos [{x,y,w,h}] que se sobrepõe? (margem em unidades do mundo) */
  function overlaps(R, m) { m = m == null ? 4 : m; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const a = R[i], b = R[j]; if (a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y) return true; } return false; }
  return { run, overlaps };
})();
