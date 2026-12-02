'use strict';
/* ---------- efeitos do golpe de espada (exclusivamente aparência) ----------
   Cobre o Gladiador (espada) e o Espartano (gládio). Nada aqui altera dano, alcance, recarga, defesa, colisão ou o sistema de tiros (buracos de bala e aros térmicos).
   Decisões técnicas:
   - Geometria única: BLADE descreve a lâmina no referencial da arma (mesmos números de weapons.js: empunhadura, início e ponta). A posição real da lâmina em qualquer
     instante do golpe vem de swingPose (render-units.js, a MESMA função que anima a espada) + âncora do corpo + giro de u.face. Rastro, contato e marca usam essa geometria.
   - 1) Rastro branco: derivado da fase do golpe em drawUnit (nenhum objeto armazenado). Arcos em torno da empunhadura, junto à ponta e ao terço final da lâmina,
     só durante o corte (fase 0,2 a 0,5) e dissolvendo na recuperação: nasce e termina junto com o movimento da lâmina.
   - 2) Contato: o dano continua sendo aplicado em fire() (combat.js). O efeito visual é agendado (W.swings) para o instante em que a lâmina toca o alvo: na partida do golpe
     amostra-se o corte e acha-se a primeira fase em que o segmento da lâmina cruza o contorno do alvo (círculo de colisão do robô ou círculo inscrito do hexágono da Torre);
     se a lâmina não chega a tocar (fim do alcance), usa-se a fase de maior aproximação e o ponto do contorno mais próximo da lâmina. No instante agendado o ponto é
     recalculado com a posição real. Faíscas, fumaça e marca nascem juntas, uma única vez por golpe, exatamente nesse ponto.
   - 3) Marca de corte: risco alongado (ranhura escura afilada, bordas metálicas discretas, um arranhão paralelo e leve brilho de calor nos primeiros 0,6 s) guardado em u.cuts / T.cuts
     em coordenadas locais (gira e anda com o robô, como os buracos de bala). Direção = movimento da lâmina projetado na superfície atingida. Permanece até o robô ser destruído.
   - Sorteio visual por vrand() (combat.js) e fxH (projectiles.js): sem Math.random no desenho. */
const BLADE = { // referencial da arma (px): gx, gy = empunhadura (pivô do golpe); x0 = início da lâmina (guarda); x1 = ponta; y = eixo da lâmina
  sword:  { gx: 5.5, gy: 0,   x0: 10,  x1: 25.5, y: 0 },
  shield: { gx: 5.5, gy: 3.5, x0: 8.6, x1: 20.5, y: 3.5 }
};
const CUT_MAX = 8, CUT_MAX_TOWER = 14; // marcas de corte simultâneas por robô e por Torre (a mais antiga é substituída)
const _PO = { ang: 0, lunge: 0, ph: 0 }, _P0 = { x: 0, y: 0 }, _P1 = { x: 0, y: 0 }, _CT = { x: 0, y: 0, s: 1, gap: 0, hit: false };

/* ===== 1) Rastro branco da lâmina ===== */
/** Desenha o rastro do corte no referencial da arma (já transladado à âncora + avanço, ainda sem o giro do golpe). sw = pose de swingFx (ph = fase 0..1, ang = ângulo atual). */
function drawSwingTrail(u, sw) {
  const B = BLADE[u.cls], ph = sw.ph; if (!B || ph < 0.2 || ph >= 0.68) return;
  const head = ph < 0.5 ? sw.ang : -0.9, sweep = 0.7 - head; if (sweep < 0.03) return; // 0,7 e -0,9: ângulos de início e fim do corte (swingPose)
  const fade = ph < 0.5 ? 1 : 1 - (ph - 0.5) / 0.18, span = Math.min(sweep, 1.25), N = 8, Lb = B.x1 - B.gx, rO = Lb + 1.5, rI = Lb * 0.62;
  g.save(); g.lineCap = 'butt'; g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  for (let i = 0; i < N; i++) {
    const t0 = head + span * i / N, t1 = head + span * (i + 1) / N, f = 1 - (i + 0.5) / N, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
    g.globalAlpha = 0.14 * f * fade; g.beginPath(); // faixa tênue entre o terço final e a ponta (área varrida)
    g.moveTo(B.gx + c0 * rI, B.gy + s0 * rI); g.lineTo(B.gx + c0 * rO, B.gy + s0 * rO); g.lineTo(B.gx + c1 * rO, B.gy + s1 * rO); g.lineTo(B.gx + c1 * rI, B.gy + s1 * rI); g.closePath(); g.fill();
    g.globalAlpha = 0.9 * f * f * fade; g.lineWidth = 0.7 + 1.5 * f; g.beginPath(); g.arc(B.gx, B.gy, rO, t0, t1); g.stroke(); // arco na ponta, afilado da cauda para a cabeça
  }
  g.restore(); g.globalAlpha = 1;
}

/* ===== 2) Ponto de contato lâmina x alvo ===== */
/** Ponto (m, mundo) da lâmina na fase ph; wx = posição ao longo da lâmina no referencial da arma. */
function bladePt(u, ph, wx, o) {
  const B = BLADE[u.cls], R = ROBOT[u.cls] || ROBOT.gun, p = swingPose(ph, _PO), c = Math.cos(p.ang), s = Math.sin(p.ang), dx = wx - B.gx, dy = B.y - B.gy;
  const lx = dx * c - dy * s + B.gx + R.anchor.x + p.lunge, ly = dx * s + dy * c + B.gy + R.anchor.y, cf = Math.cos(u.face), sf = Math.sin(u.face); // mesma cadeia de drawUnit
  o.x = u.x + (lx * cf - ly * sf) / PX; o.y = u.y + (lx * sf + ly * cf) / PX; return o;
}
/** Raio (m) do contorno atingível: robô = 0,9 x raio (mesmo limite das marcas de tiro); Torre = círculo inscrito do hexágono (0,866 x raio) com folga de 5 %. */
const swHitR = t => t.kind === 'tower' ? t.radius * 0.82 : t.radius * 0.9;
/** Ponto de contato na fase ph (resultado em _CT: x, y em m; s = fração da lâmina; hit = a lâmina cruza o contorno; gap = folga em m quando não cruza). */
function contactAt(u, t, ph, o) {
  const B = BLADE[u.cls]; bladePt(u, ph, B.x0, _P0); bladePt(u, ph, B.x1, _P1);
  const Rc = swHitR(t), dx = _P1.x - _P0.x, dy = _P1.y - _P0.y, fx0 = _P0.x - t.x, fy0 = _P0.y - t.y, a = dx * dx + dy * dy, b = 2 * (fx0 * dx + fy0 * dy), cc = fx0 * fx0 + fy0 * fy0 - Rc * Rc, disc = b * b - 4 * a * cc;
  o.hit = false;
  if (disc >= 0) { const q = Math.sqrt(disc), s1 = (-b - q) / (2 * a), s2 = (-b + q) / (2 * a); // s1 = entrada do contorno, do lado da guarda
    if (s2 >= 0 && s1 <= 1) { o.s = clamp(s1, 0, 1); o.x = _P0.x + dx * o.s; o.y = _P0.y + dy * o.s; o.gap = 0; o.hit = true; return o; } }
  const s = clamp(-(fx0 * dx + fy0 * dy) / a, 0, 1); let vx = _P0.x + dx * s - t.x, vy = _P0.y + dy * s - t.y; const m = Math.hypot(vx, vy); // sem cruzamento: ponto da lâmina mais próximo, levado ao contorno
  if (m < 1e-6) { vx = Math.cos(u.face + Math.PI); vy = Math.sin(u.face + Math.PI); } else { vx /= m; vy /= m; }
  o.s = s; o.x = t.x + vx * Rc; o.y = t.y + vy * Rc; o.gap = m - Rc; return o;
}
/** Fase do corte (0,2 a 0,5) em que a lâmina toca o alvo pela primeira vez; sem toque, a de maior aproximação. */
function contactPhase(u, t) {
  let best = 0.35, bg = 1e9; for (let i = 0; i <= 30; i++) { const ph = 0.2 + 0.01 * i; contactAt(u, t, ph, _CT); if (_CT.hit) return ph; if (_CT.gap < bg) { bg = _CT.gap; best = ph; } } return best;
}
/** Chamado por fire() (combat.js) logo após o dano: agenda o efeito para o instante do contato. Um único registro por golpe. */
HOOK.meleeHit = (u, t) => {
  if (W.over || !BLADE[u.cls]) return; const ph = contactPhase(u, t); (W.swings || (W.swings = [])).push({ u, t, ph, due: (u.fireT === undefined ? W.time : u.fireT) + ph * SW_DUR });
};
/** Chamado por step() (simulation.js): materializa os golpes cujo instante de contato chegou. */
HOOK.swingTick = () => {
  const L = W.swings; if (!L || !L.length) return; let k = 0;
  for (const q of L) { if (W.time >= q.due) landBlow(q); else L[k++] = q; } L.length = k;
};
function landBlow(q) {
  const u = q.u, t = q.t; if (!u.alive || W.over) return; const B = BLADE[u.cls];
  contactAt(u, t, q.ph, _CT); const cx = _CT.x, cy = _CT.y, wx = B.x0 + (B.x1 - B.x0) * _CT.s;
  bladePt(u, q.ph - 0.015, wx, _P0); bladePt(u, q.ph + 0.015, wx, _P1); let tx = _P1.x - _P0.x, ty = _P1.y - _P0.y; const tm = Math.hypot(tx, ty) || 1; tx /= tm; ty /= tm; // direção do golpe (velocidade do ponto da lâmina)
  let nx = cx - t.x, ny = cy - t.y; const nm = Math.hypot(nx, ny) || 1; nx /= nm; ny /= nm; // normal da superfície atingida
  const a = Math.atan2(0.65 * ny + 0.45 * ty, 0.65 * nx + 0.45 * tx); // leque: afasta-se da superfície e acompanha o golpe
  fx('spark', cx, cy, { life: 0.15, k: 'cut', a }); fx('smoke', cx, cy, { life: 0.45, k: 'cut', a });
  if (t.kind === 'tower' || (t.alive && !(t.defending && shieldShown(t)))) addCut(t, cx, cy, tx, ty, nx, ny); // defendendo com o escudo à mostra: a lâmina bate na placa, não no casco
}
/** Registra a marca no alvo, em coordenadas locais (m). Direção = golpe projetado na superfície (com 30 % da componente radial, para não ficar sempre tangente). */
function addCut(t, cx, cy, tx, ty, nx, ny) {
  const dot = tx * nx + ty * ny; let dx = tx - 0.7 * dot * nx, dy = ty - 0.7 * dot * ny; const dm = Math.hypot(dx, dy); if (dm < 0.15) { dx = -ny; dy = nx; } else { dx /= dm; dy /= dm; }
  const fc = t.kind === 'tower' ? 0 : (t.face || 0), la = Math.atan2(dy, dx) - fc, lc = Math.cos(-fc), ls = Math.sin(-fc), rx = cx - t.x, ry = cy - t.y, lx = rx * lc - ry * ls, ly = rx * ls + ry * lc;
  const L = t.cuts || (t.cuts = []), near = L.find(h => Math.hypot(h.x - lx, h.y - ly) < 0.1 && Math.abs(Math.sin(h.a - la)) < 0.4); // golpe repetido no mesmo ponto: renova a marca em vez de empilhar
  if (near) { near.x = lx; near.y = ly; near.a = la; near.s = vrand(); near.t = W.time; return; }
  L.push({ x: lx, y: ly, a: la, L: 4.8 + 2.2 * vrand(), s: vrand(), t: W.time }); while (L.length > (t.kind === 'tower' ? CUT_MAX_TOWER : CUT_MAX)) L.shift();
}

/* ===== 3) Desenho da marca de corte ===== */
/** Risco de lâmina em metal (px, referencial do alvo): ranhura escura afilada, bordas metálicas discretas, arranhão paralelo e leve brilho de calor no início. a = ângulo, L = comprimento, age = s desde o golpe. */
function cutMark(x, y, a, L, s, age) {
  const hl = L / 2, wm = 0.7 + 0.2 * fxH(s, 3), N = 8, hw = [], ag = Math.max(0, age); for (let i = 0; i <= N; i++) { const u = i / N; hw.push(wm * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.9) * (0.85 + 0.3 * fxH(s, 10 + i))); }
  g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round'; g.lineCap = 'round';
  const edge = (sg, off) => { g.beginPath(); for (let i = 0; i <= N; i++) { const px = -hl + L * i / N, py = sg * (hw[i] + off); i ? g.lineTo(px, py) : g.moveTo(px, py); } };
  g.lineWidth = 0.7; g.strokeStyle = 'rgba(205,216,240,0.55)'; edge(-1, 0.4); g.stroke(); g.lineWidth = 0.6; g.strokeStyle = 'rgba(140,152,185,0.32)'; edge(1, 0.4); g.stroke(); // bordas: lado iluminado e lado sombreado
  if (ag < 0.6) { const h = 1 - ag / 0.6; g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,176,90,' + (0.5 * h).toFixed(3) + ')'; edge(-1, 0.4); g.stroke(); edge(1, 0.4); g.stroke(); } // calor do corte recente, discreto
  g.beginPath(); for (let i = 0; i <= N; i++) { const px = -hl + L * i / N; i ? g.lineTo(px, -hw[i]) : g.moveTo(px, -hw[i]); } for (let i = N; i >= 0; i--) g.lineTo(-hl + L * i / N, hw[i]); g.closePath(); g.fillStyle = 'rgba(4,6,12,0.95)'; g.fill(); // interior escuro
  g.lineWidth = 0.6; g.strokeStyle = 'rgba(5,7,13,0.4)'; g.beginPath(); g.moveTo(-hl * 0.7, 1.7 + 0.3 * fxH(s, 4)); g.lineTo(hl * 0.35, 1.5 + 0.3 * fxH(s, 5)); g.stroke(); // arranhão paralelo
  g.restore();
}
/** Desenha as marcas de corte de um alvo. (ox, oy) = origem do referencial em px (0, 0 no robô, já transladado; centro da Torre). */
function drawCuts(list, ox, oy) { for (const c of list) cutMark(ox + c.x * PX, oy + c.y * PX, c.a, c.L, c.s, W.time - c.t); }
