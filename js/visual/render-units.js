'use strict';
/* ---------- desenho dos robôs e torres (aparência) ---------- */
function hexPath(x, y, r) { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; i ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }
const TC = { player: '#4aa3ff', enemy: '#ff5a6a' };
function drawBar(x, y, w, f, col) { g.fillStyle = '#000a'; g.fillRect(x - w / 2, y, w, 3); g.fillStyle = col; g.fillRect(x - w / 2, y, w * clamp(f, 0, 1), 3); }
const _SW = { ang: 0, lunge: 0, ph: -1 };
/** Golpe da espada (só aparência), a partir de u.fireT: preparação (0 a 20 %), corte (20 a 50 %) e recuperação (50 a 100 %) em SW_DUR s (menor que o menor intervalo de ataque, 0,7 s). */
const SW_DUR = 0.36, easeIO = x => x * x * (3 - 2 * x);
function swingFx(u) {
  const ph = (W.time - (u.fireT === undefined ? -9 : u.fireT)) / SW_DUR; if (!(ph >= 0 && ph < 1)) { _SW.ang = 0; _SW.lunge = 0; _SW.ph = -1; return _SW; } return swingPose(ph, _SW);
}
/** Pose da espada na fase ph (0..1) do golpe: ângulo em torno da empunhadura e avanço (px). Também usada por visual/swordfx.js para localizar a lâmina (rastro e ponto de contato). */
function swingPose(ph, o) {
  o.ph = ph; o.ang = ph < 0.2 ? 0.7 * easeIO(ph / 0.2) : ph < 0.5 ? 0.7 - 1.6 * easeIO((ph - 0.2) / 0.3) : -0.9 * (1 - easeIO((ph - 0.5) / 0.5));
  o.lunge = ph > 0.2 && ph < 0.7 ? 3 * Math.sin(Math.PI * (ph - 0.2) / 0.5) : 0; return o;
}
function drawUnit(u) {
  const x = u.x * PX, y = u.y * PX, c = u.cfg.color, R = ROBOT[u.cls] || ROBOT.gun, v = robotMotion(u);
  let em = 1; if (u.emerge !== undefined) { // emergindo de uma escotilha (só aparência): invisível até a íris abrir por completo; depois sobe (escala) durante o restante da espera, opaco
    const o = hatchOpenT(u.emergeDur), d = W.time - u.emerge; if (d < o) return; em = Math.min(1, (d - o) / Math.max(0.1, u.emergeDur - o)); em = 1 - (1 - em) * (1 - em); }
  if (em < 1) { g.save(); g.translate(x, y); g.scale(0.4 + 0.6 * em, 0.4 + 0.6 * em); g.translate(-x, -y); }
  drawHover(u, x, y, c, R.hr, v); // base flutuante (js/visual/robots.js)
  g.save(); g.translate(x + v.lx, y + v.ly); g.rotate(u.face);
  R.body(u, TEAMPAL[u.team], c);
  if (u.hits) for (const h of u.hits) impactMark(h.x * PX, h.y * PX, h.s, h.k, h.t === undefined ? 99 : W.time - h.t, 1); // impacto térmico no casco (core/combat.js hitMark), sob arma e braços
  if (u.cuts) drawCuts(u.cuts, 0, 0); // cortes de espada no casco (visual/swordfx.js), mesma camada dos buracos de bala
  // Recuo visual dos projéteis inalterado. Corpo a corpo (sword/shield): golpe próprio da espada (swingFx) = avanço leve + rotação em torno da empunhadura; os braços acompanham a empunhadura.
  // O escudo (wShield) fica no referencial do corpo: não herda avanço nem rotação do golpe; só avança para a frente ao defender (shieldStep).
  const melee = !u.cfg.proj, rk = Math.max(0, 1 - (W.time - (u.fireT === undefined ? -9 : u.fireT)) / (u.cls === 'sniper' || u.cls === 'shotgun' ? 0.3 : 0.15)), k = u.cls === 'sniper' || u.cls === 'shotgun' ? 8 : 5;
  const sw = melee ? swingFx(u) : null, rx = melee ? sw.lunge : -rk * k;
  if (hasEquip(u, 'shield')) shieldStep(u);
  const poses = armPoses(u, R, rx); drawArms(poses, R, c);
  if (shieldShown(u)) wShield(u, c);
  g.save(); g.translate(R.anchor.x + rx, R.anchor.y);
  // Sem espelhamento em Y: a arma só gira com o corpo, mantendo cada mão e cada peça no mesmo lado do robô em qualquer direção.
  if (melee && sw.ph >= 0) drawSwingTrail(u, sw); // rastro branco junto à lâmina (visual/swordfx.js), sob a arma e as mãos
  if (melee && sw.ang) { const gp = wGrips(u)[0]; g.translate(gp.x, gp.y); g.rotate(sw.ang); g.translate(-gp.x, -gp.y); } // pivô = empunhadura: a mão não se desprende da lâmina
  drawHands(poses, true, c); drawWeapon(u, c); drawHands(poses, false, c); // js/visual/weapons.js
  g.restore(); g.restore();
  if (em < 1) g.restore();
  drawBar(x, y - R.hr - 6, 20, u.hp / u.maxHp, '#4cd37b'); if (u.maxShield) drawBar(x, y - R.hr - 10, 20, u.shield / u.maxShield, '#5fd8ff');
}
