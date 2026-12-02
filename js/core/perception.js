'use strict';
/* ---------- percepção e escolha de alvos ---------- */
const edgeDist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.radius - b.radius;
const effVision = u => {
  if (u.kind === 'tower') {
    const cfg = (typeof TCFG === 'function' ? TCFG(u.team) : null) || u.cfg || CONFIG.tower;
    return (cfg && cfg.vision) || CONFIG.vision || 9;
  }
  const maxV = (u.cfg && u.cfg.vision) || CONFIG.vision || 5;
  return u.vis ? Math.min(u.vis, maxV) : maxV;
};

const effPerception = u => {
  if (u.kind === 'tower') {
    const cfg = (typeof TCFG === 'function' ? TCFG(u.team) : null) || u.cfg || CONFIG.tower;
    return (cfg && cfg.perception) || CONFIG.perception || 12;
  }
  const maxP = (u.cfg && u.cfg.perception) || CONFIG.perception || 8;
  const baseP = u.perc ? Math.min(u.perc, maxP) : maxP;
  return Math.max(effVision(u), baseP); // percepção >= visão sempre
};

const towerOf = t => W.towers[t];
const inRepair = u => Math.hypot(u.x - towerOf(u.team).x, u.y - towerOf(u.team).y) <= TCFG(u.team).repairRadius;
/** Percepção "Sendo atacado": verdadeira enquanto o último dano real (u.dmgT) tem menos de cfg.attackedMs milissegundos.
    É derivada do instante do dano, sem contador por quadro: novo dano reinicia a contagem e unidades destruídas não exigem atualização. */
const underAttack = u => u.alive && u.dmgT !== null && (W.time - u.dmgT) * 1000 < u.cfg.attackedMs;
/** Ponto de restauração acessível mais próximo (menor rota pelo A* do jogo) que sirva ao time da unidade; { p, dist } ou null.
    Os pontos são testados do mais perto para o mais longe em linha reta: como a rota nunca é menor que a reta, a busca para assim que a reta supera a melhor rota. */
function nearestHealInfo(u) {
  const hsAll = CONFIG.map.heals || [];
  if (!hsAll.length) return null;
  const now = typeof W !== 'undefined' ? W.time : 0;
  if (u._hc && Math.abs(now - u._hc.t) < 0.2 && u._hc.n === hsAll.length) return u._hc.v;
  const hs = hsAll.filter(p => p.team === 'any' || p.team === u.team).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y));
  let best = null, bl = Infinity, bestDist = Infinity;
  for (const p of hs) {
    const dLine = Math.hypot(p.x - u.x, p.y - u.y);
    if (dLine <= p.r) { best = p; bestDist = 0; break; }
    if (dLine >= bl) break; const path = findPath(u.x, u.y, p.x, p.y); if (!path) continue;
    let L = 0, x = u.x, y = u.y; for (const q of path) { L += Math.hypot(q.x - x, q.y - y); x = q.x; y = q.y; }
    if (L < bl) { bl = L; best = p; bestDist = Math.max(0, L - Math.min(0.5, Math.max(0.1, p.r - 0.2))); }
  }
  const v = best ? { p: best, dist: bestDist } : null;
  u._hc = { t: now, n: hsAll.length, v };
  return v;
}
function nearestHeal(u) { const h = nearestHealInfo(u); return h ? h.p : null; }
/** Distância de rota estimada até a área de reparo da própria Torre (0 se já estiver dentro). */
function baseRepairDist(u) {
  if (inRepair(u)) return 0;
  const b = towerOf(u.team), stop = Math.max(0, TCFG(u.team).repairRadius - 0.6);
  const path = findPath(u.x, u.y, b.x, b.y);
  if (!path) return Math.max(0, Math.hypot(b.x - u.x, b.y - u.y) - stop);
  let L = 0, x = u.x, y = u.y; for (const q of path) { L += Math.hypot(q.x - x, q.y - y); x = q.x; y = q.y; }
  return Math.max(0, L - stop);
}
/** Verdadeiro se existe ponto de restauração acessível mais próximo que a área de reparo da própria base. */
function healIsCloser(u) {
  if (inRepair(u)) return false;
  const h = nearestHealInfo(u);
  if (!h) return false;
  return h.dist < baseRepairDist(u);
}
/** Restauração por segundo na posição da unidade: o maior valor entre a área de reparo da Torre (T) e os pontos de restauração; null = fora de qualquer área. */
function restoreRate(u, T) {
  let hp = 0, sh = 0, on = false; if (inRepair(u)) { hp = T.repairHp; sh = T.repairShield; on = true; }
  for (const p of CONFIG.map.heals || []) if ((p.team === 'any' || p.team === u.team) && Math.hypot(p.x - u.x, p.y - u.y) <= p.r) { on = true; hp = Math.max(hp, p.hp); sh = Math.max(sh, p.shield); }
  return on ? { hp, sh } : null;
}

/** Inimigos dentro da VISÃO (permite travar alvo e atacar) */
function visibleRobots(u) { const v = effVision(u); return W.units.filter(o => o.alive && o.team !== u.team && edgeDist(u, o) <= v); }
function visibleAll(u) { const r = visibleRobots(u), et = towerOf(other(u.team)); if (et.alive && edgeDist(u, et) <= effVision(u)) r.push(et); return r; }

/** Inimigos dentro da PERCEPÇÃO (radar para condições e navegação de aproximação) */
function perceivedRobots(u) { const p = effPerception(u); return W.units.filter(o => o.alive && o.team !== u.team && edgeDist(u, o) <= p); }
function perceivedAll(u) { const r = perceivedRobots(u), et = towerOf(other(u.team)); if (et.alive && edgeDist(u, et) <= effPerception(u)) r.push(et); return r; }

// Compatibilidade de detecção
function detectedRobots(u) { return perceivedRobots(u); }
function detectedAll(u) { return perceivedAll(u); }

/** Alvo mais próximo dentro da visão (para travar mira) */
function nearestDetected(u) { let b = null, bd = 1e9; for (const o of visibleAll(u)) { const d = edgeDist(u, o); if (d < bd) { bd = d; b = o; } } return b; }

/** Alvo mais próximo percebido (para aproximação quando ainda fora da visão) */
function nearestPerceived(u) { let b = null, bd = 1e9; for (const o of perceivedAll(u)) { const d = edgeDist(u, o); if (d < bd) { bd = d; b = o; } } return b; }

/** Validade do alvo já travado: mantido até max(visão × leash, alcance da arma) */
const tgtValid = (u, t) => {
  if (!t || !t.alive || t.team === u.team) return false;
  if (t === u.dmgSrc && underAttack(u)) return true;
  const leash = (CONFIG.combat && CONFIG.combat.leash) || 1.4;
  const limit = Math.max(effVision(u) * leash, (u.cfg && u.cfg.range) || 0);
  return edgeDist(u, t) <= limit;
};

const dpsOf = o => o.cfg ? o.cfg.dmg * (o.cfg.pellets || 1) / o.cfg.cd : 0;
function pickTarget(u, crit, kind = 'all', r = 0) {
  const maxR = effVision(u);
  const searchR = (r > 0 ? Math.min(r, maxR) : maxR) + 0.05;
  let pool = [];
  if (kind !== 'towers') {
    for (const o of visibleRobots(u)) {
      if (edgeDist(u, o) <= searchR) pool.push(o);
    }
  }
  if (kind !== 'robots') {
    const et = towerOf(other(u.team));
    if (et && et.alive && edgeDist(u, et) <= searchR) pool.push(et);
  }
  if (crit === 'attackingMe' && underAttack(u) && u.dmgSrc && u.dmgSrc.alive && u.dmgSrc.team !== u.team && !pool.includes(u.dmgSrc)) {
    const d = u.dmgSrc, okKind = (kind !== 'towers' && d.kind === 'unit') || (kind !== 'robots' && d.kind === 'tower');
    if (okKind && (r === 0 || edgeDist(u, d) <= r + 0.05)) pool.push(d);
  }
  if (!pool.length) return null;
  const mine = towerOf(u.team), atkMs = (u.cfg && u.cfg.attackedMs) || 2000;
  let best = null, bs = Infinity, bd = Infinity;
  for (const o of pool) {
    let s;
    if (crit === 'lowHp') s = o.hp + (o.shield || 0);
    else if (crit === 'maxHp') s = -(o.hp + (o.shield || 0)); // mesmo critério absoluto (vida + escudo) de 'lowHp', invertido
    else if (crit === 'fragile') s = effHp(u, o);
    else if (crit === 'danger') s = -dpsOf(o) / (1 + Math.max(0, edgeDist(u, o)) * 0.2);
    else if (crit === 'towerThreat') { const d = Math.hypot(o.x - mine.x, o.y - mine.y); if (o.kind === 'tower' || d > CONFIG.towerThreat) continue; s = d; }
    else if (crit === 'bestRange') s = Math.abs(edgeDist(u, o) - 0.8 * u.cfg.range);
    else if (crit === 'attackingMe') {
      if (o === u.dmgSrc && underAttack(u)) s = 0; // prioriza quem causou dano recente a esta unidade
      else if (o.target === u && o.fireT !== undefined && (W.time - o.fireT) * 1000 < atkMs) s = 1000 + edgeDist(u, o);
      else continue;
    } else s = edgeDist(u, o);
    // desempate determinístico (evita alternância entre alvos equivalentes): alvo atual > menor distância > menor id
    const d = edgeDist(u, o), tie = Math.abs(s - bs) <= 1e-6;
    if (s < bs - 1e-6 || (tie && best && ((o === u.target) !== (best === u.target) ? o === u.target : d < bd - 1e-6 || (Math.abs(d - bd) <= 1e-6 && (o.id || 0) < (best.id || 0))))) { bs = s; bd = d; best = o; }
  }
  return best;
}
/** Resistência efetiva (pontos de vida equivalentes) do alvo contra o tipo de dano do atacante: (vida + escudo) / multiplicador de dano recebido.
    Considera resistência por tipo (melee/ranged/blast, como em damage()) e a postura defensiva. Torre não tem resistência: vale vida pura. */
function effHp(u, o) {
  const raw = o.hp + (o.shield || 0), r = o.cfg && o.cfg.resist, type = u.cfg && u.cfg.blast ? 'blast' : ((u.cfg && u.cfg.dmgType) || 'ranged');
  let m = !r ? 1 : type === 'blast' ? 1 / (r.blast || 1) : (r[type] ?? 1);
  if (o.defending) m *= 1 - CONFIG.combat.defendReduction; if (!(m > 1e-6)) m = 1e-6;
  return raw / m;
}
/** Aliado escolhido entre os robôs vivos do MESMO time (exceto o próprio):
    crit: 'nearest' | 'farthest' | 'lowHp' | 'maxHp' | 'underAttack' | 'cur'
    cls: filtra a classe ('any' = todas, ou id de classe). maxR: raio máximo borda a borda (opcional). */
function pickAlly(u, crit, cls, maxR) {
  if (crit === 'cur') {
    const a = u.allyTarget;
    if (a && a.alive && a.team === u.team && a !== u) {
      if (cls && cls !== 'any' && a.cls !== cls) return null;
      if (typeof maxR === 'number' && maxR > 0 && edgeDist(u, a) > maxR) return null;
      return a;
    }
    return null;
  }
  let best = null, bs = Infinity, bd = Infinity;
  for (const o of W.units) {
    if (!o.alive || o.team !== u.team || o === u || (cls && cls !== 'any' && o.cls !== cls)) continue;
    const d = Math.max(0, edgeDist(u, o));
    if (typeof maxR === 'number' && maxR > 0 && d > maxR) continue;
    let s = d;
    if (crit === 'farthest') s = -d;
    else if (crit === 'lowHp') s = (o.hp + (o.shield || 0)) / Math.max(1, o.maxHp + (o.maxShield || 0));
    else if (crit === 'maxHp') s = -((o.hp + (o.shield || 0)) / Math.max(1, o.maxHp + (o.maxShield || 0)));
    else if (crit === 'underAttack') {
      const isAtt = underAttack(o) ? 0 : 1;
      s = isAtt * 1000 + d;
    }
    if (s < bs - 1e-6 || (best && Math.abs(s - bs) <= 1e-6 && (d < bd - 1e-6 || (Math.abs(d - bd) <= 1e-6 && o.id < best.id)))) {
      bs = s; bd = d; best = o;
    }
  }
  return best;
}
/** Companheiros de equipe vivos a até r metros, borda a borda. */
function alliesWithin(u, r, cls) {
  const out = [];
  for (const o of W.units) {
    if (!o.alive || o.team !== u.team || o === u) continue;
    if (cls && cls !== 'any' && o.cls !== cls) continue;
    if (typeof r === 'number' && r > 0 && edgeDist(u, o) > r) continue;
    out.push(o);
  }
  return out;
}
/** Robô inimigo da classe cls entre os VISÍVEIS pela unidade (mesma regra de visão de Selecionar Alvo; Torre nunca entra).
    pref: 'nearest' | 'farthest' (distância borda a borda). Desempate determinístico: alvo atual > menor id, para não alternar entre distâncias equivalentes. */
function pickEnemyByClass(u, cls, pref) {
  let best = null, bd = pref === 'farthest' ? -Infinity : Infinity;
  for (const o of visibleRobots(u)) {
    if (o.cls !== cls) continue; const d = edgeDist(u, o), tie = Math.abs(d - bd) <= 1e-6;
    if (pref === 'farthest' ? d > bd + 1e-6 : d < bd - 1e-6) { bd = d; best = o; }
    else if (tie && best && ((o === u.target) !== (best === u.target) ? o === u.target : (o.id || 0) < (best.id || 0))) { bd = d; best = o; }
  }
  return best;
}
/** Tipo do alvo confere? kind: 'all' | 'robots' | 'towers'. */
const matchKind = (o, kind) => !kind || kind === 'all' || (kind === 'towers') === (o.kind === 'tower');
/** Inimigos (robôs e/ou Torre inimiga viva) a até r metros, borda a borda. Independe da percepção do robô: o raio é o único limite. */
function enemiesWithin(u, r, kind) {
  const out = [];
  if (kind !== 'towers') for (const o of W.units) if (o.alive && o.team !== u.team && edgeDist(u, o) <= r) out.push(o);
  if (kind !== 'robots') { const t = towerOf(other(u.team)); if (t.alive && edgeDist(u, t) <= r) out.push(t); }
  return out;
}
/** Escolhe o mais próximo ('nearest') ou o mais longe ('farthest') da lista; null se vazia. */
function pickByPref(u, list, pref) {
  let best = null, bs = pref === 'farthest' ? -Infinity : Infinity;
  for (const o of list) { const d = edgeDist(u, o); if (pref === 'farthest' ? d > bs : d < bs) { bs = d; best = o; } }
  return best;
}
/** Robô inimigo que interrompe "Avançar até a Torre Inimiga" (o mais próximo), ou null.
    brk 'yes': robô dentro da visão da classe e, se blos != 'no', com linha de visão livre.
    brk 'shoot': só robô que a arma já alcança com linha de tiro (canShoot) e dentro da visão. */
function sightedRobot(u, P) {
  const shoot = P.brk === 'shoot';
  const det = effVision(u);
  const los = !shoot && P.blos !== 'no';
  let best = null, bd = Infinity;
  for (const o of W.units) {
    if (!o.alive || o.team === u.team) continue; const d = edgeDist(u, o); if (d >= bd) continue;
    if (shoot ? (!canShoot(u, o) || d > effVision(u)) : (d > det || (los && !losShot(u.x, u.y, o.x, o.y)))) continue;
    bd = d; best = o;
  }
  return best;
}
