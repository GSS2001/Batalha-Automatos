'use strict';
/* ---------- ações prolongadas ---------- */
function awayDest(u, th, dist) { const ax = u.x - th.x, ay = u.y - th.y, L = Math.hypot(ax, ay) || 1; return [clamp(u.x + ax / L * dist, 1, CONFIG.arena.w - 1), clamp(u.y + ay / L * dist, 1, CONFIG.arena.h - 1)]; }
const ACT = {
  wait: { begin: () => ({ t: 0 }), step: (ag, n, s, dt) => { s.t += dt; return s.t >= n.p.s ? 'done' : 'running'; } },
  waitRes: { begin: () => ({ t: 0 }), step: (ag, n, s, dt) => { s.t += dt; if (ag.e.res >= n.p.v) return 'done'; if (n.p.tmo > 0 && s.t >= n.p.tmo) return 'fail'; return 'running'; } },
  spawn: { begin: () => ({}), step(ag, n) {
    const T = ag.e, E = CONFIG.econ; if (T.queue.length >= E.queueMax || W.time - T.lastAuth < E.spawnInterval) return 'running';
    const prog = compiled(PROGS[T.team][n.p.cls]); if (!prog.valid) { logOnce('inv' + T.team + n.p.cls, `Torre ${T.team === 'player' ? 'aliada' : 'inimiga'}: programa de "${CONFIG.classes[n.p.cls].short}" inválido — produção bloqueada.`, 'l-err', 10); return 'fail'; }
    const r = enqueueUnit(T, n.p.cls, n.p.variant, false, { pos: n.p.pos, spot: n.p.spot }); if (r === 'ok') return 'done'; if (r === 'equip') { logOnce('eq' + T.team + n.p.cls, `Torre ${T.team === 'player' ? 'aliada' : 'inimiga'}: equipamento incompatível para "${CONFIG.classes[n.p.cls].short}".`, 'l-warn', 15); return 'fail'; } if (r === 'blocked' || r === 'aioff') { if (r === 'aioff') { logOnce('aioff' + T.team, 'Modo de ondas: a produção da IA inimiga está desligada.', 'l-warn', 30); return 'fail'; } logOnce('blk' + T.team + n.p.cls, `Torre ${T.team === 'player' ? 'aliada' : 'inimiga'}: "${CONFIG.classes[n.p.cls].short}" está bloqueado.`, 'l-warn', 15); return 'fail'; }
    if ((r === 'nores' || r === 'max') && n.p.mode === 'skip') return 'fail'; return 'running'; } },
  attack: { begin: () => ({ n: 0 }), step(ag, n, s) {
    const u = ag.e, t = u.target;
    if (!t || !t.alive || t.team === u.team || !tgtValid(u, t) || !canShoot(u, t)) {
      if (t && !t.alive && s.n > 0) { u.target = null; return 'done'; }
      return 'fail';
    }
    u.face = Math.atan2(t.y - u.y, t.x - u.x);
    if (u.cd <= 0) { fire(u, t); s.n++; if (n.p.hits > 0 && s.n >= n.p.hits) return 'done'; }
    return 'running'; } },
  avoid: { begin: () => ({}), step(ag, n) { ag.e.safe = clamp(n.p.d, 0.2, 5); return 'done'; } },
  tFire: { begin: () => ({}), step(ag) { const T = ag.e, t = T.target; if (!T.alive || !t || !t.alive || !canTowerShoot(T, t)) { T.target = null; return 'fail'; } if (T.cd > 0) return 'running';
    const G = GCFG(T.team), a = Math.atan2(t.y - T.y, t.x - T.x); T.cd = G.cd; T.aim = a; T.fireT = W.time; W.projs.push({ x: T.x + Math.cos(a) * T.radius, y: T.y + Math.sin(a) * T.radius, dx: Math.cos(a), dy: Math.sin(a), sp: G.proj, dmg: G.dmg, team: T.team, src: T, trav: 0, max: G.range * 1.15, rng: G.range, fall: 0, alive: true, color: '#ffe066', type: 'ranged', kind: 'tower' }); fx('muzzle', T.x + Math.cos(a) * T.radius, T.y + Math.sin(a) * T.radius, { life: 0.08, a: a, k: 'tower' }); return 'done'; } },
  reload: { begin: () => ({ t: 0 }), step(ag, n, s, dt) { s.t += dt; return (ag.e.cd <= 0 || s.t > 30) ? 'done' : 'running'; } },
  moveEnemy: { begin: () => ({ tgt: null }), step(ag, n, s, dt) {
    const u = ag.e, P = n.p; let t;
    if (P.pref === 'nearest' || P.pref === 'farthest') { // alvo próprio (robôs) dentro da distância de detecção; fixado até morrer ou passar de 1,5× a distância
      const det = P.det > 0 ? P.det : effPerception(u);
      if (!s.tgt || !s.tgt.alive || edgeDist(u, s.tgt) > det * 1.5) s.tgt = pickByPref(u, enemiesWithin(u, det, 'robots'), P.pref);
      t = s.tgt; if (!t) return 'fail'; u.target = u.follow = t; // ninguém dentro da distância de detecção: segue o programa
    } else {
      t = u.target;
      if (!t || !t.alive || t.team === u.team || !tgtValid(u, t)) {
        // Sem alvo na visão: pode seguir o inimigo mais próximo percebido
        const pNear = nearestPerceived(u);
        if (pNear) { t = u.target = u.follow = pNear; }
        else { u.target = null; return 'fail'; }
      } else {
        u.follow = t;
      }
    } // 'cur': segue o alvo atual ou o mais próximo percebido
    const dm = P.dmin > 0 ? P.dmin : 0, clear = canShoot(u, t); // dm > 0: para a essa distância (borda a borda); 0: automático (só para quando realmente consegue atirar)
    if (clear && edgeDist(u, t) <= (dm > 0 ? dm + 0.05 : u.cfg.range * 0.9)) return 'done';
    const r = moveTo(u, t.x, t.y, t.radius + u.radius + (clear ? (dm > 0 ? dm : u.cfg.range * 0.85) : 0.5), dt, 1); return r === 'blocked' ? 'fail' : r === true ? 'done' : 'running'; } },
  advance: { begin: () => ({}), step(ag, n, s, dt) {
    const u = ag.e, P = n.p, et = towerOf(other(u.team)); if (!et.alive) return 'done';
    u.follow = et; // enquanto avança, o destino de navegação é a Torre inimiga
    const r = moveTo(u, et.x, et.y, et.radius + u.radius + u.cfg.range * 0.8, dt, 1); return r === 'blocked' ? 'fail' : r === true ? 'done' : 'running'; } },
  goBase: { begin: () => ({}), step(ag, n, s, dt) {
    const u = ag.e, b = towerOf(u.team); if (inRepair(u)) return 'done';
    const r = moveTo(u, b.x, b.y, TCFG(u.team).repairRadius - 0.6, dt, 1.05); return r === 'blocked' ? 'fail' : r === true ? 'done' : 'running'; } },
  goHeal: { begin: () => ({ t: 0, re: 0, dest: null }), step(ag, n, s, dt) {
    const u = ag.e; s.t += dt;
    if (!s.dest) { // sem destino: procura de novo a cada 0,5 s (um ponto pode surgir com a edição do mapa); sem ponto, segue o fluxo ou aguarda até o limite
      s.re -= dt; if (s.re <= 0) { s.dest = nearestHeal(u); s.re = 0.5; }
      if (!s.dest) { if (n.p.none === 'wait' && (!(n.p.tmo > 0) || s.t < n.p.tmo)) return 'running'; logOnce('noheal' + u.id, `Robô #${u.id}: nenhum ponto de restauração acessível.`, 'l-warn', 15); return 'fail'; }
    }
    const d = s.dest, stop = Math.min(n.p.stop, Math.max(0.1, d.r - 0.2));
    const r = moveTo(u, d.x, d.y, stop, dt, 1); return r === 'blocked' ? 'fail' : r === true ? 'done' : 'running'; } },
  retreat: { begin: () => ({ t: 0, rt: 0, x: 0, y: 0 }), step(ag, n, s, dt) {
    const u = ag.e, th = tgtValid(u, u.target) ? u.target : ((underAttack(u) && u.dmgSrc && u.dmgSrc.alive) ? u.dmgSrc : (nearestDetected(u) || nearestPerceived(u))); if (!th) return 'done';
    s.t += dt; if (s.t > 4 || edgeDist(u, th) >= n.p.d) return 'done';
    s.rt -= dt; if (s.rt <= 0) { s.rt = 0.4; [s.x, s.y] = awayDest(u, th, 6); }
    const r = moveTo(u, s.x, s.y, 0.4, dt, 1.1); u.face = Math.atan2(th.y - u.y, th.x - u.x); return r === 'blocked' ? 'done' : 'running'; } },
  keepDist: { begin: () => ({ t: 0 }), step(ag, n, s, dt) {
    const u = ag.e, t = u.target; if (!tgtValid(u, t)) { u.target = null; return 'fail'; }
    s.t += dt; if (s.t >= n.p.s) return 'done'; const d = edgeDist(u, t);
    if (d < n.p.d - 0.6) { const [x, y] = awayDest(u, t, 3); moveTo(u, x, y, 0.2, dt, 1); }
    else if (d > n.p.d + 0.6 && d > u.cfg.range * 0.5) moveTo(u, t.x, t.y, t.radius + u.radius + n.p.d, dt, 1);
    u.face = Math.atan2(t.y - u.y, t.x - u.x); return 'running'; } },
  defend: { begin: () => ({ t: 0 }), step(ag, n, s, dt) {
    // postura defensiva exige o Escudo equipado (qualquer classe autorizada)
    const u = ag.e; if (!hasEquip(u, 'shield')) return 'done'; u.defending = true;
    s.t += dt; return s.t >= n.p.s ? 'done' : 'running'; } },
  waitRecover: { begin: () => ({}), step(ag, n) {
    const u = ag.e, rr = restoreRate(u, TCFG(u.team)); if (!rr) return 'fail';
    const hp = u.hp / u.maxHp * 100, needSh = u.maxShield > 0 && (rr.sh > 0 || inRepair(u));
    const sh = needSh ? u.shield / u.maxShield * 100 : 100;
    return (hp + 1e-6 >= n.p.v && sh + 1e-6 >= n.p.v) ? 'done' : 'running'; } },
  followAlly: {
    begin: () => ({ t: 0 }),
    step(ag, n, s, dt) {
      const u = ag.e, P = n.p;
      s.t += dt;
      let a = null;
      if (P.who === 'cur') {
        a = u.allyTarget && u.allyTarget.alive && u.allyTarget.team === u.team ? u.allyTarget : null;
      } else {
        const cls = (P.who !== 'nearest' && P.who !== 'lowHp' && P.who !== 'cur') ? P.who : 'any';
        a = pickAlly(u, P.who === 'lowHp' ? 'lowHp' : 'nearest', cls);
      }
      if (!a || !a.alive) return 'fail';
      u.follow = a;
      const targetDist = typeof P.d === 'number' && P.d > 0 ? P.d : 2.5;
      const curDist = edgeDist(u, a);
      if (curDist <= targetDist + 0.3) {
        if (P.tmo > 0 && s.t >= P.tmo) return 'done';
      }
      const r = moveTo(u, a.x, a.y, a.radius + u.radius + targetDist, dt, 1);
      if (r === 'blocked') return 'fail';
      if (r === true || (P.tmo > 0 && s.t >= P.tmo)) return 'done';
      return 'running';
    }
  },
  protectAlly: {
    begin: () => ({ t: 0 }),
    step(ag, n, s, dt) {
      const u = ag.e, P = n.p;
      s.t += dt;
      let a = null;
      if (P.who === 'cur') {
        a = u.allyTarget && u.allyTarget.alive && u.allyTarget.team === u.team ? u.allyTarget : null;
      } else {
        const cls = (P.who !== 'nearest' && P.who !== 'lowHp' && P.who !== 'cur') ? P.who : 'any';
        a = pickAlly(u, P.who === 'lowHp' ? 'lowHp' : 'nearest', cls);
      }
      if (!a || !a.alive) return 'fail';
      let threat = null, bd = Infinity;
      for (const en of W.units) {
        if (!en.alive || en.team === u.team) continue;
        const d = edgeDist(a, en);
        if (d < bd) { bd = d; threat = en; }
      }
      if (!threat) {
        const et = towerOf(other(u.team));
        if (et && et.alive) threat = et;
      }
      const dAhead = typeof P.d === 'number' && P.d > 0 ? P.d : 1.5;
      let tx, ty;
      if (threat) {
        const dx = threat.x - a.x, dy = threat.y - a.y, len = Math.hypot(dx, dy) || 1;
        tx = a.x + (dx / len) * (a.radius + u.radius + dAhead);
        ty = a.y + (dy / len) * (a.radius + u.radius + dAhead);
        u.face = Math.atan2(threat.y - u.y, threat.x - u.x);
      } else {
        tx = a.x + Math.cos(a.face || 0) * (a.radius + u.radius + dAhead);
        ty = a.y + Math.sin(a.face || 0) * (a.radius + u.radius + dAhead);
      }
      tx = clamp(tx, 1, CONFIG.arena.w - 1);
      ty = clamp(ty, 1, CONFIG.arena.h - 1);
      if (hasEquip(u, 'shield')) u.defending = true;
      const r = moveTo(u, tx, ty, u.radius + 0.3, dt, 1);
      if (r === 'blocked') return 'fail';
      if (P.tmo > 0 && s.t >= P.tmo) return 'done';
      return 'running';
    }
  }
};
