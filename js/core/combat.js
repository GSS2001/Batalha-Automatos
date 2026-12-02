'use strict';
/* ---------- combate ---------- */
/* Efeitos visuais: reservatório de objetos reaproveitados e limites por tipo (somente aparência; nenhuma regra de combate depende deles).
   - FXCAP = máximo simultâneo por tipo; FXTOTAL = máximo geral. Acima do limite o novo efeito é descartado (cosmético). Com muitas unidades (> 30) os limites caem pela metade
     para os tipos de fundo (fumaça, faíscas, clarões, cortes); explosões e destruições (blast/boom) mantêm o limite integral.
   - Todo efeito tem `life` finito (padrão 0,3 s) e é devolvido ao reservatório por fxFree (simulation.js) ao expirar. Os contadores ficam em W.fxN e reiniciam a cada partida. */
/* Sorteio visual próprio (xorshift32): independe de Math.random, usado pelas regras de combate (dispersão, posições). Cada efeito recebe uma semente `s` (0..1) e a duração varia ±15%. */
let _vs = 2463534242; function vrand() { _vs ^= _vs << 13; _vs ^= _vs >>> 17; _vs ^= _vs << 5; return (_vs >>> 0) / 4294967296; }
const FXCAP = { smoke: 40, spark: 70, muzzle: 50, slash: 30, blast: 24, boom: 24, scorch: 16, wreck: 12, bullet: 24 }, FXTOTAL = 240, _fxPool = [];
/** Marcas de chão: vida longa (10–18 s), desenhadas sob torres e unidades e esmaecidas no fim. Ocupam vagas de FXTOTAL; a limpeza por validade e os limites por tipo evitam acúmulo. Só aparência. */
const FXGROUND = { scorch: 1, wreck: 1, bullet: 1, frag: 1 }; // frag = fragmentos de objetos destruídos: voam ~0,4 s e ficam no chão até esmaecer
function fx(type, x, y, o) {
  const L = W.fx, N = W.fxN || (W.fxN = {});
  if (FXGROUND[type] && fxMark(type, x, y, o)) return; // explosão/destroços próximos se fundem; no limite do tipo a mais antiga é reaproveitada (também nas marcas de tiro)
  let cap = FXCAP[type] || 40; if (type !== 'blast' && type !== 'boom' && !FXGROUND[type] && W.units.length > 30) cap >>= 1; // marcas de chão têm limite próprio (MARKS), sem redução automática
  if (L.length >= FXTOTAL || (N[type] | 0) >= cap) return;
  const f = _fxPool.pop() || {}; f.a = f.k = f.color = f.r = f.hc = undefined; f.type = type; f.x = x; f.y = y; f.t = 0; f.life = 0.3; if (o) Object.assign(f, o); f.s = vrand(); f.life *= 0.85 + 0.3 * vrand();
  N[type] = (N[type] | 0) + 1; L.push(f);
}
/** Marca de chão (explosão ou destroços): se já existe uma do mesmo tipo muito próxima, ela é renovada (volta ao início da vida, mantendo o maior raio);
    se o limite do tipo foi atingido, a mais antiga é reaproveitada no novo ponto. Retorna true quando reaproveitou alguma e false quando deve ser criada uma nova. */
function fxMark(type, x, y, o) {
  const merge = type !== 'bullet' && type !== 'frag', d = type === 'scorch' ? Math.max(0.8, 0.4 * ((o && o.r) || 2)) : 0.8; let old = null, near = null; // marcas de tiro nunca se fundem: só reaproveitam a mais antiga no limite
  for (const q of W.fx) if (q.type === type) { if (!old || q.t > old.t) old = q; if (merge && !near && Math.hypot(q.x - x, q.y - y) < d) near = q; }
  const q = near || (((W.fxN && W.fxN[type]) | 0) >= FXCAP[type] ? old : null); if (!q) return false;
  q.x = x; q.y = y; q.t = 0; q.s = vrand();
  if (o) { if (o.a !== undefined) q.a = o.a; if (o.r !== undefined) q.r = near ? Math.max(q.r || 0, o.r) : o.r; if (o.color !== undefined) q.color = o.color; if (o.k !== undefined) q.k = o.k; if (o.life) q.life = o.life * (0.85 + 0.3 * vrand()); }
  return true;
}
/** Marca de tiro no corpo do robô (só aparência): o ponto de impacto vira coordenada local do robô (metros, referencial do corpo), então a marca gira e anda com ele.
    Máximo MARKS.cfg.robotMax por robô: ao exceder, a mais antiga é substituída. Impactos a menos de 2 px de outro são ignorados. A lista vive em u.hits e acaba com o robô. */
function hitMark(u, p) {
  const L = u.hits || (u.hits = []), fc = u.face || 0, dx = p.x - u.x, dy = p.y - u.y, c = Math.cos(-fc), s = Math.sin(-fc); let lx = dx * c - dy * s, ly = dx * s + dy * c; // torres não giram (face ausente = 0)
  const m = Math.hypot(lx, ly), lim = u.radius * 0.9; if (m > lim) { lx *= lim / m; ly *= lim / m; }
  if (L.some(h => Math.hypot(h.x - lx, h.y - ly) < 0.1)) return;
  L.push({ x: lx, y: ly, s: vrand(), t: W.time, k: p.kind }); while (L.length > MARKS.cfg.robotMax) L.shift(); // t: instante do tiro; k: calibre (visual/projectiles.js impactMark)
}
/** Impacto de projétil (só aparência): faíscas (leque em torno da normal `a`) e fumaça pequena exatamente no ponto (x, y), o mesmo da marca de tiro (hitMark / fx 'bullet'). */
function hitFx(kind, x, y, a) { fx('spark', x, y, { life: 0.14, k: kind, a }); fx('smoke', x, y, { life: 0.4, a, k: 'hit' }); }
const _IP = { x: 0, y: 0, a: 0 };
/** Ponto de impacto no casco de robô/torre u: o do projétil, limitado a 0,9 x raio (mesmo limite de hitMark); a = direção radial (normal do casco). Objeto reaproveitado. */
function impactPoint(u, p) {
  const dx = p.x - u.x, dy = p.y - u.y, m = Math.hypot(dx, dy), lim = u.radius * 0.9, f = m > lim ? lim / m : 1; _IP.x = u.x + dx * f; _IP.y = u.y + dy * f; _IP.a = m > 1e-6 ? Math.atan2(dy, dx) : Math.atan2(-p.dy, -p.dx); return _IP;
}
/** Normal da parede atingida (ângulo): a face cruzada pelo passo sd do projétil; reserva = oposto da trajetória. */
function wallNormal(p, sd) {
  if (CONFIG.arena.poly && !CONTENT.shape.inside(p.x, p.y)) return CONTENT.shape.wallAngle(p.x, p.y, p.dx, p.dy); // parede do contorno personalizado
  if (p.dx && !obsCell(Math.floor(p.x - p.dx * sd), Math.floor(p.y))) return p.dx > 0 ? Math.PI : 0;
  if (p.dy && !obsCell(Math.floor(p.x), Math.floor(p.y - p.dy * sd))) return p.dy > 0 ? -Math.PI / 2 : Math.PI / 2; return Math.atan2(-p.dy, -p.dx);
}
function fxFree(f) { if (W.fxN && W.fxN[f.type] > 0) W.fxN[f.type]--; _fxPool.push(f); }
function damage(t, amt, type, src, kd, at) { // kd (opcional, só aparência): tipo da arma/projétil, escolhe o estilo da faísca de impacto
  if (!t.alive || W.over) return;
  if (t.kind === 'tower') { if (src && src.kind === 'unit') CONTENT.campaign.emit('atkTower', { team: src.team, cls: src.cls, tteam: t.team }); t.hp -= amt; if (!at) fx('spark', t.x + (Math.random() - .5) * 2, t.y + (Math.random() - .5) * 2, { life: 0.25, k: kd });
    if (t.hp <= 0) { t.hp = 0; t.alive = false; if (!CONTENT.campaign.holdsTower(t)) endMatch(other(t.team)); } return; } // campanha: a torre inimiga destruída pode não encerrar a partida
  if (src && src.kind === 'unit' && src.team !== t.team) CONTENT.campaign.emit('atkUnit', { team: src.team, cls: src.cls }); // ataque real: dano aplicado a um robô inimigo
  if (src && src.kind === 'tower' && src.team !== t.team) CONTENT.campaign.emit('towAtk', { team: src.team, cls: t.cls }); // canhão da torre feriu um robô (team = time da torre; cls = classe do robô atingido)
  // Explosão ('blast') usa só a resistência a explosão (divisor: >1 reduz, <1 aumenta); os demais tipos usam o multiplicador próprio (melee/ranged). Cada tipo é independente.
  if (type === 'blast') amt /= (t.cfg.resist && t.cfg.resist.blast) || 1; else amt *= (t.cfg.resist && t.cfg.resist[type]) ?? 1; if (t.defending) amt *= (1 - CONFIG.combat.defendReduction);
  if (amt > 0 && !(src && src.team === t.team)) { t.dmgT = W.time; t.dmgSrc = src && src.alive ? src : null; } // dano real de origem inimiga (já descontadas resistência e defesa): base da percepção "Sendo atacado" e critério "Me atacando"
  t.lastHit = W.time; if (t.shield > 0) { const a = Math.min(t.shield, amt); t.shield -= a; amt -= a; }
  t.hp -= amt; if (!at) fx('spark', t.x, t.y, { life: 0.2, k: kd });
  if (t.hp <= 0) { t.hp = 0; t.alive = false; t.target = null; t.allyTarget = null; t.ag.act = null; fx('boom', t.x, t.y, { life: 0.5, color: CONFIG.classes[t.cls].color, hc: TEAMPAL[t.team].main }); fx('wreck', t.x, t.y, { life: MARKS.cfg.wreckLife, color: TEAMPAL[t.team].main }); // destroços: cor da carcaça (TEAMPAL), não a da classe
    CONTENT.campaign.emit('down', { team: t.team, cls: t.cls }); if (src && src.kind === 'tower' && src.team !== t.team) CONTENT.campaign.emit('towKill', { team: src.team, cls: t.cls }); if (src && src.kind === 'unit') { src.kills = (src.kills || 0) + 1; CONTENT.campaign.emit('kill', { team: src.team, cls: src.cls }); } const T = towerOf(t.team); T.lost = (T.lost || 0) + 1;
    logEv(`${t.team === 'player' ? 'Aliado' : 'Inimigo'} destruído: ${CONFIG.classes[t.cls].short} #${t.id}`, t.team === 'player' ? 'l-p' : 'l-e'); HOOK.sound && HOOK.sound('kill'); }
}
function fire(u, t) {
  const c = u.cfg; u.cd = c.cd; u.fireT = W.time;
  if (!c.proj) { const vfx = !!HOOK.meleeHit; damage(t, c.dmg, c.dmgType, u, u.cls, vfx); if (vfx) HOOK.meleeHit(u, t); /* faíscas, fumaça e corte no ponto de contato da lâmina (visual/swordfx.js); o `at` acima só suprime a faísca genérica */ else fx('slash', u.x, u.y, { a: Math.atan2(t.y - u.y, t.x - u.x), life: 0.18, color: c.color }); HOOK.sound && HOOK.sound('melee'); return; }
  const a0 = Math.atan2(t.y - u.y, t.x - u.x), n = c.pellets || 1;
  if (c.blast) { W.projs.push({ x: u.x + Math.cos(a0) * 0.5, y: u.y + Math.sin(a0) * 0.5, dx: Math.cos(a0), dy: Math.sin(a0), sp: c.proj, dmg: c.dmg, team: u.team, src: u, trav: 0, max: Math.max(0.6, Math.hypot(t.x - u.x, t.y - u.y) + 0.3), rng: c.range, fall: 0, alive: true, color: c.color, type: 'ranged', blast: c.blast, edge: c.edge, kind: 'missile' }); fx('muzzle', u.x + Math.cos(a0) * MUZ.missile, u.y + Math.sin(a0) * MUZ.missile, { life: 0.14, a: a0, k: 'missile' }); fx('smoke', u.x + Math.cos(a0) * MUZ.missile, u.y + Math.sin(a0) * MUZ.missile, { life: 0.6, a: a0 }); HOOK.sound && HOOK.sound('shot'); return; }
  for (let i = 0; i < n; i++) {
    const a = a0 + (n > 1 ? (Math.random() - .5) * c.spread : (Math.random() - .5) * 2 * (c.jitter || 0));
    W.projs.push({ x: u.x + Math.cos(a) * 0.5, y: u.y + Math.sin(a) * 0.5, dx: Math.cos(a), dy: Math.sin(a), sp: c.proj, dmg: c.dmg, team: u.team, src: u, trav: 0, max: c.range * 1.15, rng: c.range, fall: c.falloff || 0, alive: true, color: c.color, type: c.dmgType, kind: u.cls === 'gun' ? (u.variant || 'pistol') : u.cls }); // kind: seleciona o estilo do rastro (visual/trails.js)
  }
  { const kd = u.cls === 'gun' ? (u.variant || 'pistol') : u.cls, m = MUZ[kd] ?? 0.6, mx = u.x + Math.cos(a0) * m, my = u.y + Math.sin(a0) * m; fx('muzzle', mx, my, { life: 0.08, a: a0, k: kd }); if (kd === 'sniper' || kd === 'shotgun') fx('smoke', mx, my, { life: 0.5, a: a0 }); } // só aparência: boca do modelo (visual/projectiles.js) HOOK.sound && HOOK.sound(c.cls === 'sniper' ? 'snipe' : 'shot');
}
function explode(p) {
  const R = p.blast, E = p.edge ?? 0.4; fx('blast', p.x, p.y, { life: 0.5, r: R, color: p.color }); fx('scorch', p.x, p.y, { life: MARKS.cfg.scorchLife, r: R }); HOOK.sound && HOOK.sound('kill');
  const fall = d => p.dmg * (1 - (1 - E) * clamp(d / R, 0, 1));
  for (const u of W.units) if (u.alive && u.team !== p.team) { const d = Math.max(0, Math.hypot(u.x - p.x, u.y - p.y) - u.radius); if (d <= R) damage(u, fall(d), 'blast', p.src, 'missile'); }
  const tw = towerOf(other(p.team)); if (tw.alive) { const d = Math.max(0, Math.hypot(tw.x - p.x, tw.y - p.y) - tw.radius); if (d <= R) damage(tw, fall(d), 'ranged', p.src, 'missile'); }
  hurtPropsNear(p.x, p.y, R, fall); // objetos destrutíveis no raio
}
function projTick(dt) {
  for (const p of W.projs) {
    const dist = p.sp * dt, n = Math.ceil(dist / 0.3), sd = dist / n;
    for (let i = 0; i < n && p.alive; i++) {
      p.x += p.dx * sd; p.y += p.dy * sd; p.trav += sd;
      if (p.trav > p.max) { p.alive = false; if (p.blast) explode(p); break; }
      if (shotBlocked(p.x, p.y)) { p.alive = false; if (p.blast) explode(p); else { fx('bullet', p.x, p.y, { life: MARKS.cfg.bulletLife, k: p.kind }); hitFx(p.kind, p.x, p.y, wallNormal(p, sd)); } if (p.blast) fx('spark', p.x, p.y, { life: 0.15, k: p.kind }); break; } // parede ou limite: marca de tiro no ponto
      if (p.trav > 0.6) { const q = propAtShot(p.x, p.y); if (q) { p.alive = false; if (p.blast) explode(p); else { hurtProp(q, p.dmg * (p.fall ? 1 - p.fall * clamp(p.trav / p.rng, 0, 1) : 1), true); fx('bullet', p.x, p.y, { life: MARKS.cfg.bulletLife, k: p.kind }); hitFx(p.kind, p.x, p.y, Math.atan2(p.y - q.y, p.x - q.x)); } if (p.blast) fx('spark', p.x, p.y, { life: 0.15, k: p.kind }); break; } } // objetos de cenário: absorvem o tiro; só os primeiros 0,6 m são ignorados (saída da boca da arma)
      const k = p.fall ? 1 - p.fall * clamp(p.trav / p.rng, 0, 1) : 1;
      for (const u of W.units) if (u.alive && u.team !== p.team && Math.hypot(u.x - p.x, u.y - p.y) <= u.radius + 0.08) { if (p.blast) explode(p); else { const ip = impactPoint(u, p); damage(u, p.dmg * k, p.type, p.src, p.kind, ip); hitMark(u, p); hitFx(p.kind, ip.x, ip.y, ip.a); } p.alive = false; break; }
      if (p.alive) { const tw = towerOf(other(p.team)); if (tw.alive && Math.hypot(tw.x - p.x, tw.y - p.y) <= tw.radius) { if (p.blast) explode(p); else { const ip = impactPoint(tw, p); damage(tw, p.dmg * k, p.type, p.src, p.kind, ip); hitMark(tw, p); hitFx(p.kind, ip.x, ip.y, ip.a); } p.alive = false; } }
    }
  }
  // Compactação no lugar; cada projétil encerrado avisa o efeito visual (rastro que dissolve) e o esmaecimento avança no passo da simulação.
  let k = 0; for (const p of W.projs) { if (p.alive) W.projs[k++] = p; else HOOK.projEnd && HOOK.projEnd(p); } W.projs.length = k;
  HOOK.trailTick && HOOK.trailTick(dt);
}
function endMatch(winner, msg) {
  if (W.over) return; W.over = true; W.winner = winner; CONTENT.levels.onEnd(winner); logEv(msg || (winner === 'player' ? 'VITÓRIA! A Torre inimiga foi destruída.' : 'DERROTA. Sua Torre foi destruída.'), 'sys'); HOOK.sound && HOOK.sound('end');
}
