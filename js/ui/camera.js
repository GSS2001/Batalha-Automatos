'use strict';
/* ===================== CÂMERA DA ARENA =====================
   Zoom (roda do mouse, pinça, botões), arrasto, cenário externo e moldura dos limites.
   O canvas passa a ser a "janela" da câmera (tamanho do contêiner × devicePixelRatio) e o jogo desenha em
   coordenadas de mundo (metros × PX) sob uma transformação aplicada por CAM.begin(); o zoom NUNCA altera
   CONFIG.arena (o tamanho do mapa é dado pelo mapa ativo, em CONTENT.map).
   Estado: cur = câmera exibida; tgt = destino da animação suave. x/y = canto superior esquerdo visível, em pixels de mundo; z = tela/mundo.
   Ferramentas: 'nav' (arrastar move a câmera; toque não seleciona) e 'sel' (toque seleciona; arrastar espaço vazio ainda move a câmera).
   Ganchos: CAM.onTap(ev) = toque/clique simples na ferramenta 'sel'; CAM.panGuard(ev) = retorna true quando o editor de mapa vai tratar o clique (a câmera não arrasta). */
const CAM = (() => {
  const wrap = $('#cvwrap'), Z_MAX = 4, PAD = 0.96, EXT = 24 /* m de folga de navegação além das bordas */, ZMIN_K = 0.55 /* fração do zoom "ajustado" */;
  const cur = { x: 0, y: 0, z: 1 }, tgt = { x: 0, y: 0, z: 1 };
  let vw = 960, vh = 480, dpr = 1, auto = true, tool = 'sel', anc = null, lastT = performance.now(), zTxt = '';
  const api = { onTap: null, panGuard: null };
  const AW = () => CONFIG.arena.w * PX, AH = () => CONFIG.arena.h * PX;
  const fitZ = () => Math.min(vw / AW(), vh / AH()) * PAD;
  const minZ = () => Math.max(0.08, fitZ() * ZMIN_K);
  /** Mantém o zoom nos limites e o CENTRO da visão dentro da arena + folga (o exterior é gerado por procedimento, então nunca fica área sem desenho). */
  function clampT(t) {
    t.z = Math.min(Math.max(t.z, minZ()), Z_MAX); const E = EXT * PX;
    const cx = Math.min(Math.max(t.x + vw / 2 / t.z, -E), AW() + E), cy = Math.min(Math.max(t.y + vh / 2 / t.z, -E), AH() + E);
    t.x = cx - vw / 2 / t.z; t.y = cy - vh / 2 / t.z;
  }
  function fit(instant) {
    tgt.z = fitZ(); tgt.x = AW() / 2 - vw / 2 / tgt.z; tgt.y = AH() / 2 - vh / 2 / tgt.z; clampT(tgt); anc = null; auto = true;
    if (instant) Object.assign(cur, tgt);
  }
  /** Ajusta o canvas ao contêiner. Com a câmera em "ajuste automático" reenquadra a arena; senão preserva o ponto central. */
  function resize() {
    const cw = wrap.clientWidth, ch = wrap.clientHeight; if (cw < 2 || ch < 2) return; // seção oculta: mantém o tamanho anterior
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (cw === vw && ch === vh && d === dpr && cv.width === Math.round(cw * d)) return;
    const cx = cur.x + vw / 2 / cur.z, cy = cur.y + vh / 2 / cur.z;
    vw = cw; vh = ch; dpr = d; cv.width = Math.round(vw * d); cv.height = Math.round(vh * d);
    if (auto) fit(true); else { cur.x = cx - vw / 2 / cur.z; cur.y = cy - vh / 2 / cur.z; clampT(cur); Object.assign(tgt, cur); anc = null; }
  }
  /** Zoom em torno de um ponto da tela (px CSS do canvas): o ponto de mundo sob o cursor permanece sob o cursor durante a animação. */
  function zoomAt(f, sx, sy) {
    const z = Math.min(Math.max(tgt.z * f, minZ()), Z_MAX); if (z === tgt.z) return;
    const wx = tgt.x + sx / tgt.z, wy = tgt.y + sy / tgt.z;
    tgt.z = z; tgt.x = wx - sx / z; tgt.y = wy - sy / z; clampT(tgt); anc = { wx, wy, sx, sy }; auto = false;
  }
  /** Avança a animação (suavização exponencial, independente da taxa de quadros). */
  function update() {
    const now = performance.now(), dt = Math.min(0.1, (now - lastT) / 1000), k = 1 - Math.exp(-dt * 16); lastT = now;
    if (Math.abs(tgt.z - cur.z) < 1e-4 && Math.abs(tgt.x - cur.x) < 0.05 && Math.abs(tgt.y - cur.y) < 0.05) Object.assign(cur, tgt), anc = null;
    else if (anc) { cur.z += (tgt.z - cur.z) * k; cur.x = anc.wx - anc.sx / cur.z; cur.y = anc.wy - anc.sy / cur.z; clampT(cur); }
    else { cur.x += (tgt.x - cur.x) * k; cur.y += (tgt.y - cur.y) * k; cur.z += (tgt.z - cur.z) * k; }
    const t = Math.round(cur.z * 100) + '%'; if (t !== zTxt) { zTxt = t; const e = $('#camZ'); if (e) e.textContent = t; }
  }

  /* ---------- cenário externo (procedural e determinístico: nenhum bloco depende de estado nem de recursos externos) ---------- */
  const hs = (a, b, k) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  /** Estruturas escuras e distantes (máquinas, pilares, tubulações) em blocos de 4 m; escurecem com a distância da borda. Detalhes finos somem com o zoom afastado. */
  function exterior() {
    const B = 4 * PX, z = cur.z, x0 = cur.x, y0 = cur.y, x1 = x0 + vw / z, y1 = y0 + vh / z, fine = z > 0.3;
    const bx0 = Math.floor(x0 / B), bx1 = Math.floor(x1 / B), by0 = Math.floor(y0 / B), by1 = Math.floor(y1 / B), ax = AW() / B, ay = AH() / B;
    g.fillStyle = '#060910'; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    g.strokeStyle = '#0c1220'; g.lineWidth = Math.max(1, 1 / z); g.beginPath(); // emendas das placas do piso externo em um único traçado
    for (let bx = bx0; bx <= bx1 + 1; bx++) { g.moveTo(bx * B, y0); g.lineTo(bx * B, y1); } for (let by = by0; by <= by1 + 1; by++) { g.moveTo(x0, by * B); g.lineTo(x1, by * B); } g.stroke();
    for (let by = by0; by <= by1; by++) for (let bx = bx0; bx <= bx1; bx++) {
      if (bx >= 0 && by >= 0 && bx + 1 <= ax && by + 1 <= ay && (!CONFIG.arena.poly || CONTENT.shape.boxInside(CONFIG.arena.poly, [[bx * 4, by * 4], [bx * 4 + 4, by * 4], [bx * 4 + 4, by * 4 + 4], [bx * 4, by * 4 + 4]]))) continue; // bloco totalmente sob o piso da arena (com contorno, só se estiver dentro dele)
      const r = hs(bx, by, 1); if (r > 0.34) continue;
      const d = Math.hypot(Math.max(-bx - 1, 0, bx - ax), Math.max(-by - 1, 0, by - ay)), X = bx * B, Y = by * B; g.globalAlpha = Math.max(0.3, 1 - d / 12);
      if (r < 0.16) { // bloco de máquina com luzes discretas
        g.fillStyle = '#0a101d'; g.strokeStyle = '#16213a'; g.lineWidth = 1.5; g.fillRect(X + 6, Y + 6, B - 12, B - 12); g.strokeRect(X + 6, Y + 6, B - 12, B - 12);
        if (fine) for (let i = 0; i < 3; i++) { g.fillStyle = hs(bx, by, 2 + i) < 0.55 ? '#1b7fa3' : '#9a3b2c'; g.fillRect(X + 12 + i * 12, Y + 12, 4, 4); }
      } else if (r < 0.24) { // pilar alto com luz de topo
        g.fillStyle = '#0b1322'; g.fillRect(X + B * 0.4, Y + 4, B * 0.2, B - 8); if (fine) { g.fillStyle = '#1b7fa3'; g.fillRect(X + B * 0.47, Y + 8, B * 0.06, 4); }
      } else if (fine) { // tubulação com juntas
        const hz = hs(bx, by, 3) < 0.5; g.strokeStyle = '#0f1a2f'; g.lineWidth = 6; g.beginPath();
        if (hz) { g.moveTo(X, Y + B / 2); g.lineTo(X + B, Y + B / 2); } else { g.moveTo(X + B / 2, Y); g.lineTo(X + B / 2, Y + B); } g.stroke();
        g.fillStyle = '#16213a'; if (hz) g.fillRect(X + B * 0.45, Y + B / 2 - 5, 6, 10); else g.fillRect(X + B / 2 - 5, Y + B * 0.45, 10, 6);
      }
    }
    g.globalAlpha = 1;
  }
  function frame() { drawArenaBorder(AW(), AH(), cur.z); } // borda reforçada com profundidade: js/visual/arena-floor.js
  /** Início do quadro: avança a câmera, limpa, desenha o exterior e a borda e deixa a transformação mundo→tela ativa para o restante de draw(). */
  api.begin = () => { update(); const s = cur.z * dpr; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(s, 0, 0, s, -cur.x * s, -cur.y * s); exterior(); frame(); };
  api.end = () => g.setTransform(1, 0, 0, 1, 0, 0);
  /** Retângulo visível em coordenadas de mundo (pixels) e zoom atual; permite desenhar só o que aparece. */
  api.view = () => ({ x0: cur.x, y0: cur.y, x1: cur.x + vw / cur.z, y1: cur.y + vh / cur.z, z: cur.z });

  /* ---------- entrada: roda, arrasto e pinça (Pointer Events; touch-action:none no CSS) ---------- */
  const rel = ev => { const r = cv.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  const P = new Map(); let g1 = null, pinch = null; // g1: gesto de um ponteiro; pinch: gesto de dois dedos
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  cv.addEventListener('wheel', ev => {
    ev.preventDefault(); const p = rel(ev), dy = ev.deltaMode === 1 ? ev.deltaY * 16 : ev.deltaMode === 2 ? ev.deltaY * 400 : ev.deltaY;
    zoomAt(Math.exp(-Math.max(-300, Math.min(300, dy)) * 0.0015), p.x, p.y); // rolar para cima aproxima
  }, { passive: false });
  cv.addEventListener('contextmenu', ev => ev.preventDefault()); // botão direito é usado para arrastar
  cv.addEventListener('pointerdown', ev => {
    if (P.size >= 2) return;
    const mouse = ev.pointerType === 'mouse'; if (mouse && ev.button > 2) return;
    if ((!mouse || ev.button === 0) && api.panGuard && api.panGuard(ev)) return; // o editor de mapa trata este clique
    if (ev.button === 1) ev.preventDefault(); // evita a rolagem automática do botão do meio (não suprime os demais eventos de mouse)
    const p = rel(ev); P.set(ev.pointerId, p); try { cv.setPointerCapture(ev.pointerId); } catch (e) { }
    if (P.size === 2) { // segundo dedo: inicia a pinça e cancela qualquer toque/arrasto pendente (sem seleção acidental)
      const [a, b] = [...P.values()], m = mid(a, b); g1 = null;
      pinch = { d0: Math.max(1, dist(a, b)), z0: tgt.z, wx: tgt.x + m.x / tgt.z, wy: tgt.y + m.y / tgt.z }; return;
    }
    g1 = { id: ev.pointerId, x0: p.x, y0: p.y, lx: p.x, ly: p.y, moved: false, tapOk: tool === 'sel' && ev.button === 0, th: mouse ? 4 : 8 };
  });
  cv.addEventListener('pointermove', ev => {
    if (!P.has(ev.pointerId)) return; const p = rel(ev); P.set(ev.pointerId, p);
    if (pinch && P.size === 2) {
      const [a, b] = [...P.values()], m = mid(a, b), z = Math.min(Math.max(pinch.z0 * dist(a, b) / pinch.d0, minZ()), Z_MAX);
      tgt.z = z; tgt.x = pinch.wx - m.x / z; tgt.y = pinch.wy - m.y / z; clampT(tgt); anc = null; Object.assign(cur, tgt); auto = false; return;
    }
    if (!g1 || g1.id !== ev.pointerId) return;
    if (!g1.moved) { if (Math.hypot(p.x - g1.x0, p.y - g1.y0) < g1.th) return; g1.moved = true; wrap.classList.add('cam-pan'); } // abaixo do limiar ainda é um toque
    cur.x -= (p.x - g1.lx) / cur.z; cur.y -= (p.y - g1.ly) / cur.z; g1.lx = p.x; g1.ly = p.y; clampT(cur); Object.assign(tgt, cur); anc = null; auto = false;
  });
  function end(ev) {
    if (!P.has(ev.pointerId)) return; P.delete(ev.pointerId); try { cv.releasePointerCapture(ev.pointerId); } catch (e) { }
    if (pinch) { // o dedo restante continua arrastando, sem gerar toque ao ser solto
      pinch = null; if (P.size === 1) { const [id, q] = [...P.entries()][0]; g1 = { id, x0: q.x, y0: q.y, lx: q.x, ly: q.y, moved: true, tapOk: false, th: 8 }; } else g1 = null; return;
    }
    const t = g1; g1 = null; wrap.classList.remove('cam-pan');
    if (t && t.id === ev.pointerId && !t.moved && t.tapOk && ev.type === 'pointerup' && api.onTap) api.onTap(ev);
  }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);

  /* ---------- barra da câmera ---------- */
  const bar = document.createElement('div'); bar.id = 'camBar';
  bar.innerHTML = `<button data-t="nav" title="Navegar: arrastar move a câmera">${ico('move')}</button><button data-t="sel" title="Selecionar robôs e Torre; arrastar o espaço vazio move a câmera">${ico('target')}</button><i></i>`
    + `<button data-z="-" title="Afastar">${ico('minus')}</button><span id="camZ" title="Zoom">100%</span><button data-z="+" title="Aproximar">${ico('plus')}</button><button data-z="fit" title="Ajustar a arena à tela">${ico('fit')}</button>`;
  wrap.appendChild(bar);
  function setTool(t) { tool = t; wrap.classList.toggle('cam-nav', t === 'nav'); bar.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }
  bar.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.t) setTool(b.dataset.t); else if (b.dataset.z === 'fit') fit(false); else if (b.dataset.z) zoomAt(b.dataset.z === '+' ? 1.25 : 0.8, vw / 2, vh / 2);
  });

  api.toWorld = ev => { const p = rel(ev); return { x: (cur.x + p.x / cur.z) / PX, y: (cur.y + p.y / cur.z) / PX }; }; // metros
  api.toScreen = (mx, my) => ({ x: (mx * PX - cur.x) * cur.z, y: (my * PX - cur.y) * cur.z }); // metros → px CSS dentro do contêiner (usado para não cobrir elementos com controles flutuantes)
  api.center = () => ({ x: (cur.x + vw / 2 / cur.z) / PX, y: (cur.y + vh / 2 / cur.z) / PX }); // centro da visão, em metros
  api.z = () => cur.z; api.tool = () => tool; api.fit = fit;
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(wrap);
  window.addEventListener('resize', resize);
  CONTENT.map.onArena(() => fit(true)); // novo tamanho de arena: reenquadra
  setTool('sel'); resize(); fit(true);
  return api;
})();
