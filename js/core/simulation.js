'use strict';
/* ---------- passo da simulação ---------- */
function tickTowerGun(t, dt) {
  t.gunOff = CONTENT.rules.isOff(t.team, 'weapon', 'towerGun') || !!t.campGunOff; if (t.gunOff) return; // canhão bloqueado pelas regras
  t.cd = Math.max(0, (t.cd || 0) - dt); let nb = null, nd = 10; for (const o of W.units) if (o.alive && o.team !== t.team) { const d = Math.hypot(o.x - t.x, o.y - t.y); if (d < nd) { nd = d; nb = o; } }
  const want = nb ? Math.atan2(nb.y - t.y, nb.x - t.x) : (t.team === 'player' ? 0 : Math.PI); let df = want - (t.aim || 0); df = Math.atan2(Math.sin(df), Math.cos(df)); t.aim = (t.aim || 0) + clamp(df, -7 * dt, 7 * dt);
  const c = compiled(PROGS[t.team].towerGun), ag = t.wag; if (ag.prog !== c) { ag.prog = c; ag.pc = null; ag.act = null; }
  const er = c.issues.find(i => i.lvl === 'error'); t.werr = er ? er.msg : null; runAgent(ag, dt);
}
function tickTower(t, dt) {
  const c = compiled(PROGS[t.team].tower), ag = t.ag; if (ag.prog !== c) { ag.prog = c; ag.pc = null; ag.act = null; }
  const er = c.issues.find(i => i.lvl === 'error'); t.err = er ? er.msg : null; runAgent(ag, dt);
}
function separate() {
  const U = W.units, D = CONFIG.combat.sepDist;
  for (let i = 0; i < U.length; i++) { const a = U[i]; if (!a.alive) continue;
    for (let j = i + 1; j < U.length; j++) { const b = U[j]; if (!b.alive) continue; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy);
      const Dm = a.team === b.team ? D : a.radius + b.radius; if (d < Dm) { if (d < 1e-4) { dx = Math.random() - .5; dy = Math.random() - .5; } const L = Math.hypot(dx, dy), k = (Dm - d) * 0.3; tryMove(a, -dx / L * k, -dy / L * k); tryMove(b, dx / L * k, dy / L * k); } } }
}
/** Estado do passo anterior, usado só pela interpolação de quadro (drawSmooth em ui/loop.js). Não afeta a lógica. */
function snapPrev() {
  for (const u of W.units) { u.ox = u.x; u.oy = u.y; u.of = u.face; }
  for (const p of W.projs) { p.ox = p.x; p.oy = p.y; }
  for (const k in W.towers) W.towers[k].oa = W.towers[k].aim;
}
function step(dt) {
  if (W.over) return; snapPrev(); W.time += dt; CONTENT.levels.checkEnd(); if (W.over) return; // condições de vitória/derrota do nível
  CONTENT.campaign.step(); if (W.over) return; // fluxograma de missões
  for (const tm of TEAMS) { const t = towerOf(tm); if (!t.alive) continue; /* torre inimiga destruída em campanha: sem economia, produção ou canhão */ econTick(t, dt); if (!t.campProdOff) { prodTick(t, dt); tickTower(t, dt); } tickTowerGun(t, dt); }
  const C = CONFIG.combat, RT = { player: TCFG('player'), enemy: TCFG('enemy') };
  for (const u of W.units) {
    if (!u.alive) continue; u.cd = Math.max(0, u.cd - dt); u.defending = false; u.moving = false;
    { const v = u.mvx === undefined || !(dt > 0) ? 0 : Math.hypot(u.x - u.mvx, u.y - u.mvy) / dt; u.mvx = u.x; u.mvy = u.y; u.vEff = u.vEff === undefined ? v : u.vEff + (v - u.vEff) * Math.min(1, dt * 8); u.isMov = u.isMov ? u.vEff > MOVE_OFF : u.vEff > MOVE_ON; } // deslocamento real desde o quadro anterior, suavizado (EMA) + histerese
    if (u.maxShield && W.time - u.lastHit > C.shieldDelay) u.shield = Math.min(u.maxShield, u.shield + C.shieldRegen * dt);
    const rr = restoreRate(u, RT[u.team]); if (rr && (W.time - u.lastHit) * 1000 > RT[u.team].repairBlockMs) { u.hp = Math.min(u.maxHp, u.hp + rr.hp * dt); if (u.maxShield) u.shield = Math.min(u.maxShield, u.shield + rr.sh * dt); } // reparo da Torre e pontos de restauração: mesma regra de bloqueio após dano
    if (u.holdUntil > W.time) continue; // emergindo de uma escotilha: sem programa, movimento ou ataque (continua sujeito a dano)
    const px = u.x, py = u.y; u.moving = false; runAgent(u.ag, dt); if (!u.moving) u.sx = undefined;
    if (u.moving) { const o = nearestDetected(u); if (o && o.kind === 'unit') { const mx = u.x - px, my = u.y - py, ox = o.x - u.x, oy = o.y - u.y, L = Math.hypot(mx, my) * Math.hypot(ox, oy); if (L > 1e-6 && (mx * ox + my * oy) / L < -0.6) u.retreatT = W.time; } }
    if (u.moving && Math.hypot(u.x - px, u.y - py) < u.cfg.speed * dt * 0.1) { u.stuck += dt; if (u.stuck > 0.8) { u.stuck = 0; u.path = null; u.repath = 0; tryMove(u, (Math.floor(u.x) + .5 - u.x) * 0.5 + (Math.random() - .5) * .3, (Math.floor(u.y) + .5 - u.y) * 0.5 + (Math.random() - .5) * .3); } } else u.stuck = 0;
    u.idle = u.ag.act ? 0 : u.idle + dt; if (u.idle > 6) { u.idle = 0; logOnce('idle' + u.id, `Robô #${u.id} (${u.cfg.short}) ocioso: o programa não executa ações.`, 'l-warn', 30); }
    if (W.over) return;
  }
  separate(); projTick(dt); propsTick(dt); HOOK.swingTick && HOOK.swingTick(); /* contato das lâminas (visual/swordfx.js) */
  { const L = W.fx; let k = 0; for (const f of L) { f.t += dt; if (f.t < f.life) L[k++] = f; else fxFree(f); } L.length = k; } /* compactação no lugar; expirados voltam ao reservatório */
  { const U = W.units; let dead = false; for (const u of U) if (!u.alive) { dead = true; break; } if (dead) W.units = U.filter(u => u.alive); } // só recria a lista quando alguém morreu (conteúdo e ordem idênticos)
}
