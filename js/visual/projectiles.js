'use strict';
/* ---------- projéteis e efeitos de disparo (exclusivamente aparência) ----------
   Decisões técnicas:
   - O corpo do projétil é DERIVADO do estado existente (posição da cabeça, direção, distância percorrida, `kind`): nenhum campo de simulação é alterado.
     A única propriedade acrescentada ao projétil é `mz` (cache da distância oculta, abaixo). Dano, velocidade, alcance e colisão permanecem em combat.js.
   - MUZ = distância (m) do centro do robô até a boca do modelo da arma (ver weapons.js). O projétil nasce a 0,5 m (combat.js, inalterado);
     até a cabeça ultrapassar a boca, corpo e rastro não são desenhados, de modo que o disparo parece sair do cano e não de dentro da arma.
   - Os efeitos (fx) recebem, quando disponíveis, `a` (ângulo do disparo) e `k` (tipo de arma). Efeitos sem esses campos mantêm um desenho de reserva.
   - Variações pseudoaleatórias de faíscas/estilhaços usam uma semente derivada da posição do efeito (sem Math.random em draw): o desenho é estável entre quadros
     e congela na pausa. A chama do míssil oscila com W.time (tempo da simulação). */
const MUZ = { pistol: 1.15, mg: 1.49, shotgun: 1.475, sniper: 1.845, missile: 1.48 }; // inclui o avanço de anchor.x (robots.js): modelo + anchor.x / 20
const projHide = p => p.mz !== undefined ? p.mz : (p.mz = p.kind && MUZ[p.kind] ? Math.max(0, MUZ[p.kind] - 0.5) : 0);
/** Distância (m) já percorrida além da boca da arma: base do desenho do corpo e do rastro. */
const projVis = p => Math.max(0, p.trav - projHide(p));

/* Balas: L = comprimento total (px), h = meia-espessura (px), tip = comprimento da ponta afunilada (px). */
const PROJ = {
  pistol:  { L: 8,  h: 1.5, tip: 3.2 },
  mg:      { L: 6.5, h: 1.2, tip: 2.6 },
  shotgun: { L: 3.6, h: 1.1, tip: 1.8 },  // um por chumbo: pequeno
  sniper:  { L: 17, h: 1.3, tip: 6.5 },   // fino e longo: precisão e velocidade
  tower:   { L: 10, h: 2,   tip: 4 }
};
function drawBullet(p, st) {
  g.save(); g.translate(p.x * PX, p.y * PX); g.rotate(Math.atan2(p.dy, p.dx));
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-st.tip, -st.h); g.lineTo(-st.L, -st.h); g.lineTo(-st.L, st.h); g.lineTo(-st.tip, st.h); g.closePath(); g.fillStyle = p.color; g.fill();
  g.fillStyle = '#ffffffcc'; g.fillRect(-st.L * 0.85, -st.h * 0.35, st.L * 0.7, st.h * 0.7); // núcleo claro
  g.restore();
}
/** Míssil: ogiva, corpo com faixa de cor, aletas na cauda e chama de exaustão. Comprimento 17 px (≈ 0,85 m). */
function drawMissile(p) {
  const L = 17, h = 2.8, fl = 5 + 2 * Math.sin(W.time * 60 + p.x * 3);
  g.save(); g.translate(p.x * PX, p.y * PX); g.rotate(Math.atan2(p.dy, p.dx));
  g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(-L, -1.8); g.lineTo(-L - fl, 0); g.lineTo(-L, 1.8); g.closePath(); g.fill();                  // chama
  g.fillStyle = '#fff3b0'; g.beginPath(); g.moveTo(-L, -0.9); g.lineTo(-L - fl * 0.55, 0); g.lineTo(-L, 0.9); g.closePath(); g.fill();
  g.fillStyle = p.color; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-L + 5, s * h); g.lineTo(-L - 0.5, s * (h + 3.2)); g.lineTo(-L + 1, s * h); g.closePath(); g.fill(); } // aletas
  g.fillStyle = '#c3cde8'; g.fillRect(-L, -h, L - 6, 2 * h);                                                                                       // corpo
  g.fillStyle = p.color; g.fillRect(-L + 4, -h, 2.5, 2 * h);                                                                                       // faixa
  g.beginPath(); g.moveTo(-6, -h); g.quadraticCurveTo(-2, -h, 0, 0); g.quadraticCurveTo(-2, h, -6, h); g.closePath(); g.fill();                    // ogiva
  g.restore();
}
/** Desenha um projétil conforme o tipo; ainda oculto enquanto estiver dentro do cano. Tipos desconhecidos usam a bala de reserva. */
function drawProjectile(p) {
  if (projVis(p) <= 0) return;
  if (p.blast || p.kind === 'missile') drawMissile(p); else drawBullet(p, PROJ[p.kind] || PROJ.pistol);
}

/* Clarão de boca por tipo: len = comprimento (px), w = largura (px), col = cor. */
const MUZZLE_FX = {
  pistol: { len: 9, w: 5, col: '#ffd27a' }, mg: { len: 8, w: 4.5, col: '#ffd27a' }, shotgun: { len: 14, w: 9, col: '#ffb347' },
  sniper: { len: 20, w: 4, col: '#e6c8ff' }, missile: { len: 16, w: 10, col: '#ffb347' }, tower: { len: 11, w: 6, col: '#ffe066' }
};
/* Variações controladas: toda aleatoriedade vem da semente f.s do efeito (combat.js) passada por fxH(s, i) -> [0,1). O desenho é determinístico por efeito:
   estável entre quadros, congela na pausa, sem arrays e sem Math.random em draw. Faixas pequenas mantêm a identidade de cada arma. */
const fxH = (s, i) => { const v = Math.sin(s * 127.1 + i * 311.7) * 43758.5453; return v - Math.floor(v); };
const TAU = 6.2832;
/** Opacidade das marcas de chão: cheia durante a vida e esmaecendo nos últimos MARKS.cfg.fade segundos (no máximo metade da vida). */
const fxFade = (f, k) => { const q = Math.min(0.5, MARKS.cfg.fade / f.life); return k < 1 - q ? 1 : (1 - k) / q; };
/* Faíscas de impacto por arma: n = [mín, máx] de riscos, len = [mín, máx] em px, col = cor, ring = anel de choque (sniper). */
const SPK = {
  pistol: { n: [4, 6], len: [3, 7], col: '#ffd27a' }, mg: { n: [3, 5], len: [2, 5], col: '#ffd27a' }, shotgun: { n: [2, 4], len: [2, 4], col: '#ffb347' },
  sniper: { n: [6, 8], len: [5, 11], col: '#e6c8ff', ring: true }, tower: { n: [4, 6], len: [3, 7], col: '#ffe066' },
  sword: { n: [4, 6], len: [4, 9], col: '#fff3c4' }, cut: { n: [6, 9], len: [2, 7], col: '#ffdca0', fan: 1.2, thin: true }, // cut: golpe de espada no ponto de contato (swordfx.js): finas, curtas e rápidas
   shield: { n: [4, 6], len: [4, 9], col: '#fff3c4' }, missile: { n: [3, 5], len: [3, 6], col: '#ff9d4d' }
};
const BL_CORE = ['#fff1b8', '#ffe08a', '#ffd9a0'], BL_MID = ['#ff9d4d', '#ff8a3c', '#ffab5e']; // paletas do Devastador (variação de cor)
/** Marca de impacto de projétil (só aparência), única para robôs, torres, paredes e objetos de cenário: furo escuro permanente + aro térmico fino que esfria.
    - Calibre: IMPACT_R[kind] = raio do furo em px (kind = tipo do projétil, p.kind). Furo e aro derivam desse raio; não há tamanho fixo de aro.
    - Aro: contorno do próprio furo ampliado (mesmos pontos, escala (rh + w/2) / rh), encostado na borda e com espessura w uniforme (0,4 + 0,2 x rh px, de 0,7 a 0,9 px): fica ~1,4 x o diâmetro do furo, em qualquer calibre.
    - Cor: vermelho intenso -> amarelo (30 % do tempo) -> escurece e some; duração 2,7 a 3,3 s por impacto. Intensidade e tom variam por impacto (semente s). Sem brilho, sombra ou preenchimento.
    - age = segundos desde o tiro; alpha = opacidade do furo (esmaecimento das marcas de cenário, fxFade). O furo permanece depois que o aro some. */
const IMPACT_R = { pistol: 1.5, mg: 1.2, shotgun: 1.0, sniper: 2.3, tower: 1.8 }, HEAT_KEYS = [[0, 255, 48, 24], [0.3, 255, 196, 64], [0.65, 150, 60, 30], [1, 40, 22, 20]]; // [fração, r, g, b]
function heatRGB(f, dg) { let i = 1; while (i < 3 && f > HEAT_KEYS[i][0]) i++; const a = HEAT_KEYS[i - 1], b = HEAT_KEYS[i], m = clamp((f - a[0]) / (b[0] - a[0]), 0, 1);
  return 'rgb(' + Math.round(a[1] + (b[1] - a[1]) * m) + ',' + clamp(Math.round(a[2] + (b[2] - a[2]) * m + dg), 0, 255) + ',' + Math.round(a[3] + (b[3] - a[3]) * m) + ')'; }
function impactPath(x, y, R, s) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10, r = R * (0.92 + 0.16 * fxH(s, 40 + i)); i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }
function impactMark(x, y, s, kind, age, alpha) {
  const rh = (IMPACT_R[kind] || 1.5) * (0.92 + 0.16 * fxH(s, 0)), w = 0.4 + 0.2 * rh, dur = 2.7 + 0.6 * fxH(s, 31), f = age / dur;
  g.save(); g.lineJoin = 'round';
  if (f >= 0 && f < 1) {
    const iv = 0.8 + 0.4 * fxH(s, 30), fade = f < 0.65 ? 1 : 1 - (f - 0.65) / 0.35; g.strokeStyle = heatRGB(f, (fxH(s, 32) - 0.5) * 36); impactPath(x, y, rh + w / 2, s);
    g.globalAlpha = 0.2 * iv * fade * alpha; g.lineWidth = w * 1.8; g.stroke(); g.globalAlpha = 0.65 * iv * fade * alpha; g.lineWidth = w; g.stroke(); // halo difuso + traço fino
  }
  g.globalAlpha = 0.9 * alpha; g.fillStyle = '#0a0f1c'; impactPath(x, y, rh, s); g.fill(); g.restore(); // furo por cima do aro: o halo nunca invade o buraco
}
/** Paleta "queimada" a partir da cor da carcaça (hex #rrggbb): dessatura (40 % da cor original) e escurece em três tons (50, 36 e 24 % do brilho). Resultado em cache por cor. */
const _CH = {};
function charred(hex) {
  let P = _CH[hex]; if (P) return P; const n = hex && hex.length === 7 ? parseInt(hex.slice(1), 16) : 0x6a6e78, r = n >> 16 & 255, gg = n >> 8 & 255, b = n & 255, L = 0.3 * r + 0.59 * gg + 0.11 * b;
  return _CH[hex] = [0.5, 0.36, 0.24].map(m => 'rgb(' + [r, gg, b].map(v => Math.round((L + (v - L) * 0.4) * m)).join(',') + ')');
}
/** Fragmento de chapa quebrada: polígono de 3 a 5 vértices (arestas retas), alongado, com contorno escuro. Centro (x, y), rotação rot, tamanho z; semente s e índice i variam a forma. */
function shard(x, y, rot, z, s, i, fill) {
  const n = 3 + Math.floor(fxH(s, 200 + i) * 3); g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'miter'; g.beginPath();
  for (let j = 0; j < n; j++) { const a = (j + 0.3 * fxH(s, 210 + i * 7 + j)) * TAU / n, r = z * (0.55 + 0.7 * fxH(s, 260 + i * 7 + j)), px = Math.cos(a) * r * 1.5, py = Math.sin(a) * r * 0.8; j ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = '#0a0f1c'; g.lineWidth = 0.8; g.stroke(); g.restore();
}
function drawFx(f) {
  const k = f.t / f.life, x = f.x * PX, y = f.y * PX, s = f.s || 0; g.globalAlpha = 1 - k;
  switch (f.type) {
    case 'slash': // só a faixa branca; f.color fica no efeito mas não é desenhado
      g.globalAlpha = (1 - k) * 0.85; g.lineWidth = 2; g.strokeStyle = '#fff'; g.beginPath(); g.arc(x, y, 15, f.a - 0.55 + k * 0.4, f.a + 0.55 + k * 0.4); g.stroke(); break;
    case 'spark': { // impacto: riscos radiais em número, ângulo, comprimento e duração variáveis; estilo por arma (SPK)
      const S = SPK[f.k] || SPK.pistol, n = S.n[0] + Math.floor(fxH(s, 0) * (S.n[1] - S.n[0] + 1)), a0 = fxH(s, 1) * TAU;
      g.strokeStyle = S.col; g.lineWidth = S.thin ? 0.9 : S.ring ? 2 : 1.5; g.beginPath();
      for (let i = 0; i < n; i++) { const a = f.a !== undefined ? f.a + ((i + 0.5) / n - 0.5) * (S.fan || 1.9) + (fxH(s, 2 + i) - 0.5) * 0.35 : a0 + i * (TAU / n) + (fxH(s, 2 + i) - 0.5) * 0.7, // f.a: leque de ±55° em torno da normal da superfície atingida
        L = S.len[0] + fxH(s, 10 + i) * (S.len[1] - S.len[0]), r0 = 1 + k * 3, r1 = r0 + L * (0.35 + 0.65 * k);
        g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }
      g.stroke(); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, (S.thin ? 1.3 : 2.2) * (1 - k), 0, 7); g.fill();
      if (S.ring && f.a === undefined) { g.lineWidth = 1.2; g.beginPath(); g.arc(x, y, 3 + k * 9, 0, 7); g.stroke(); } break; }
    case 'blast': { // explosão do Devastador: onda (raio real), bola de fogo irregular, clarão, faíscas, estilhaços e fumaça
      const RR = f.r * PX, e = 1 - (1 - k) * (1 - k), R = RR * (0.35 + 0.65 * k), pal = Math.floor(fxH(s, 0) * 3), col = f.color || '#ff6b35';
      g.fillStyle = col + '44'; g.strokeStyle = col; g.lineWidth = 2.5 + fxH(s, 1); g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.stroke();   // o raio externo segue o raio real
      const fr = RR * (0.28 + 0.34 * e) * (0.9 + 0.2 * fxH(s, 2)), ao = fxH(s, 3) * TAU; g.fillStyle = BL_MID[pal] + 'cc'; g.beginPath();
      for (let i = 0; i < 9; i++) { const a = ao + i * TAU / 9, rr = fr * (0.82 + 0.36 * fxH(s, 4 + i)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      g.closePath(); g.fill();
      g.fillStyle = BL_CORE[pal]; g.beginPath(); g.arc(x, y, RR * 0.26 * (1 - k * 0.6) * (0.8 + 0.4 * fxH(s, 15)), 0, 7); g.fill();
      const ns = 7 + Math.floor(fxH(s, 16) * 6); g.strokeStyle = '#ffd27a'; g.lineWidth = 1.6; g.beginPath();
      for (let i = 0; i < ns; i++) { if (k >= 0.5 + 0.5 * fxH(s, 60 + i)) continue; const a = fxH(s, 20 + i) * TAU, d = RR * (0.8 + fxH(s, 40 + i)) * e, L = 3 + 5 * fxH(s, 80 + i);
        g.moveTo(x + Math.cos(a) * (d - L * 0.6), y + Math.sin(a) * (d - L * 0.6)); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
      g.stroke();
      const nf = 4 + Math.floor(fxH(s, 17) * 5);
      for (let i = 0; i < nf; i++) { if (k >= 0.55 + 0.45 * fxH(s, 200 + i)) continue; const a = fxH(s, 100 + i) * TAU, d = RR * (0.55 + 0.9 * fxH(s, 120 + i)) * e, z = 1.6 + 1.8 * fxH(s, 180 + i);
        g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(fxH(s, 140 + i) * TAU + (fxH(s, 160 + i) - 0.5) * 12 * k); g.fillStyle = i & 1 ? col : '#3a2a22'; g.fillRect(-z, -z * 0.6, z * 2, z * 1.2); g.restore(); }
      if (k > 0.15) { g.globalAlpha = (1 - k) * 0.28; g.fillStyle = '#8d97b0';
        for (let j = 0; j < 3; j++) { const a = fxH(s, 220 + j) * TAU, d = RR * (0.15 + 0.45 * k) * (0.6 + 0.6 * fxH(s, 230 + j)); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, RR * (0.12 + 0.18 * k), 0, 7); g.fill(); } }
      break; }
    case 'boom': { // robô destruído: anel na cor da classe, clarão, placas giratórias, faíscas e fumaça (sem bola de fogo: não se confunde com o míssil)
      const r = 6 + k * 22, e = 1 - (1 - k) * (1 - k), col = f.color || '#fff'; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
      g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, 5 * (1 - k) * (0.8 + 0.4 * fxH(s, 0)), 0, 7); g.fill();
      const np = 6 + Math.floor(fxH(s, 1) * 4);
      for (let i = 0; i < np; i++) { if (k >= 0.6 + 0.4 * fxH(s, 50 + i)) continue; const a = fxH(s, 10 + i) * TAU, d = (6 + 16 * fxH(s, 30 + i)) * e, z = 1.8 + 1.6 * fxH(s, 70 + i);
        g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(fxH(s, 90 + i) * TAU + (fxH(s, 110 + i) - 0.5) * 10 * k); g.fillStyle = f.hc ? charred(f.hc)[i & 1 ? 0 : 2] : (i & 1 ? col : '#2d354d'); g.fillRect(-z, -z * 0.7, z * 2, z * 1.4); g.restore(); } // f.hc: cor da carcaça (placas = destroços; o anel segue a cor da classe)
      g.strokeStyle = '#ffd27a'; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i < 5; i++) { const a = fxH(s, 130 + i) * TAU, d0 = 4 + 8 * e, L = 3 + 4 * fxH(s, 150 + i); g.moveTo(x + Math.cos(a) * d0, y + Math.sin(a) * d0); g.lineTo(x + Math.cos(a) * (d0 + L), y + Math.sin(a) * (d0 + L)); }
      g.stroke(); g.globalAlpha = (1 - k) * 0.25; g.fillStyle = '#8d97b0';
      for (let j = 0; j < 2; j++) { const a = fxH(s, 170 + j) * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 5 * k, y + Math.sin(a) * 5 * k, 4 + k * 7, 0, 7); g.fill(); }
      break; }
    case 'scorch': { // marca de explosão no chão: mancha irregular escura, núcleo chamuscado e riscos radiais; opaca até 70% da vida e depois some
      const fd = fxFade(f, k), RR = (f.r || 2) * PX * 0.75, ao = fxH(s, 0) * TAU; g.globalAlpha = 0.6 * fd; g.fillStyle = '#05070d'; g.beginPath();
      for (let i = 0; i < 12; i++) { const a = ao + i * TAU / 12, rr = RR * (0.8 + 0.3 * fxH(s, 1 + i)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      g.closePath(); g.fill(); g.globalAlpha = 0.5 * fd; g.fillStyle = '#2a1812'; g.beginPath(); g.arc(x, y, RR * 0.45, 0, 7); g.fill();
      g.strokeStyle = '#3a2a22'; g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i < 7; i++) { const a = fxH(s, 20 + i) * TAU, r1 = RR * (0.95 + 0.4 * fxH(s, 30 + i)); g.moveTo(x + Math.cos(a) * RR * 0.5, y + Math.sin(a) * RR * 0.5); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); }
      g.stroke(); break; }
    case 'wreck': { // destroços de robô: mancha irregular e chapas angulares nas cores da carcaça (f.color = cor principal da equipe), escurecidas e dessaturadas (charred); brasa nos primeiros 25% da vida
      const fd = fxFade(f, k), P = charred(f.color), a0 = fxH(s, 0) * TAU; g.globalAlpha = 0.5 * fd; g.fillStyle = '#05070d'; g.beginPath();
      for (let i = 0; i < 9; i++) { const a = a0 + i * TAU / 9, rr = 9 + 5 * fxH(s, 5 + i); i ? g.lineTo(x + Math.cos(a) * rr * 1.2, y + Math.sin(a) * rr * 0.9) : g.moveTo(x + Math.cos(a) * rr * 1.2, y + Math.sin(a) * rr * 0.9); }
      g.closePath(); g.fill(); g.globalAlpha = 0.95 * fd; const np = 7 + Math.floor(fxH(s, 1) * 4);
      for (let i = 0; i < np; i++) { const a = fxH(s, 10 + i) * TAU, d = 3 + 11 * fxH(s, 30 + i), z = (2 + 2.4 * fxH(s, 50 + i)) * (i < 2 ? 1.5 : 1); shard(x + Math.cos(a) * d, y + Math.sin(a) * d, fxH(s, 70 + i) * TAU, z, s, i, i % 4 === 3 ? '#1b1815' : P[i % 3]); }
      if (k < 0.25) { g.globalAlpha = (1 - k / 0.25) * 0.6; g.fillStyle = '#c4532a'; g.save(); g.translate(x + (fxH(s, 91) - 0.5) * 8, y + (fxH(s, 92) - 0.5) * 8); g.rotate(fxH(s, 93) * TAU); g.fillRect(-1.3, -1.3, 2.6, 2.6); g.restore(); } // brasa angular
      break; }
    case 'frag': { // fragmento: voa nos primeiros 0,4 s (desaceleração) girando, depois fica parado e esmaece
      const tf = Math.min(1, f.t / 0.4), e = 1 - (1 - tf) * (1 - tf), d = f.r * PX * e, z = 2 + 2.2 * s;
      g.save(); g.translate(x + Math.cos(f.a) * d, y + Math.sin(f.a) * d); g.rotate(s * TAU + (1 - e) * 8 * (s < 0.5 ? 1 : -1)); g.globalAlpha = fxFade(f, k);
      g.fillStyle = f.color || '#3a4560'; g.fillRect(-z, -z * 0.6, z * 2, z * 1.2); g.strokeStyle = '#0a0f1c'; g.lineWidth = 1; g.strokeRect(-z, -z * 0.6, z * 2, z * 1.2); g.restore(); break; }
    case 'bullet': g.globalAlpha = 1; impactMark(x, y, s, f.k, f.t, fxFade(f, k)); break; // marca de tiro em parede/objeto: mesmo sistema dos robôs
    case 'muzzle': { const M = f.a !== undefined && MUZZLE_FX[f.k];
      if (!M) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); break; } // reserva (efeito sem tipo)
      const len = M.len * (0.85 + 0.3 * fxH(s, 0)) * (1 - k * 0.4);
      g.save(); g.translate(x, y); g.rotate(f.a + (fxH(s, 1) - 0.5) * 0.12); g.fillStyle = M.col;
      for (const [r, m] of [[0, 1], [0.6, 0.5], [-0.6, 0.5]]) { g.save(); g.rotate(r); g.beginPath(); g.moveTo(-2, -M.w * 0.5 * m); g.lineTo(len * m, 0); g.lineTo(-2, M.w * 0.5 * m); g.closePath(); g.fill(); g.restore(); }
      g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-1, -M.w * 0.25); g.lineTo(len * 0.55, 0); g.lineTo(-1, M.w * 0.25); g.closePath(); g.fill(); g.restore(); break; }
    case 'smoke': { if (f.a === undefined) break; const sc = f.k === 'hit' ? 0.45 : f.k === 'cut' ? 0.55 : 1, d = k * 14 * sc * (0.8 + 0.4 * fxH(s, 2)), rz = 0.8 + 0.4 * fxH(s, 3), ca = Math.cos(f.a), sa = Math.sin(f.a); g.globalAlpha = (1 - k) * (sc < 1 ? 0.3 : 0.35); g.fillStyle = '#aab4cc';
      for (const [o, l, r] of [[0, 1, 3], [-4, 0.7, 2.4], [3.5, 0.8, 2.8]]) { g.beginPath(); g.arc(x + ca * d * l - sa * o * k * sc, y + sa * d * l + ca * o * k * sc, (r + k * 6) * rz * sc, 0, 7); g.fill(); } break; }
  }
  g.globalAlpha = 1;
}
