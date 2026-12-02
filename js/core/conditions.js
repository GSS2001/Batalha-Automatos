'use strict';
/* ---------- avaliação de condições dos blocos ---------- */
/** Limiares (m/s) de "em movimento": histerese para que pequenas oscilações de física/separação não alternem o estado. */
const MOVE_ON = 0.35, MOVE_OFF = 0.2;
/** Conta unidades que satisfazem o predicado, sem criar lista intermediária (usado em condições avaliadas a cada passo). */
function countUnits(pred) { let n = 0; for (const o of W.units) if (pred(o)) n++; return n; }
function getSrc(src, e) {
  const own = towerOf(e.team), en = towerOf(other(e.team)), isU = e.kind === 'unit';
  switch (src) {
    case 'dist': return isU && tgtValid(e, e.target) ? Math.max(0, edgeDist(e, e.target)) : null;
    case 'hp': return isU ? clamp(e.hp / e.maxHp * 100, 0, 100) : null;
    case 'shield': return isU ? (e.maxShield ? clamp(e.shield / e.maxShield * 100, 0, 100) : 0) : null;
    case 'tgtHp': { const t = e.target; return isU && tgtValid(e, t) && t.maxHp ? clamp(t.hp / t.maxHp * 100, 0, 100) : null; } // sem alvo válido (ausente/morto/fora de alcance de visão) = null => condição falsa
    case 'tgtShield': { const t = e.target; return isU && tgtValid(e, t) ? (t.maxShield ? clamp(t.shield / t.maxShield * 100, 0, 100) : 0) : null; } // alvo sem escudo = 0%; escudo nunca é confundido com vida
    case 'allyDist': { if (!isU) return null; const a = pickAlly(e, 'nearest', 'any'); return a ? Math.max(0, edgeDist(e, a)) : null; } // aliado mais próximo (borda a borda); sem aliado = null
    case 'speed': return isU ? Math.round((e.vEff || 0) * 100) / 100 : null; // velocidade efetiva suavizada (m/s)
    case 'tgtSpeed': return isU && tgtValid(e, e.target) ? Math.round((e.target.vEff || 0) * 100) / 100 : null;
    case 'res': return own.res;
    case 'towerHp': return clamp(own.hp / own.maxHp * 100, 0, 100);
    case 'enemyTowerHp': return clamp(en.hp / en.maxHp * 100, 0, 100);
    case 'baseDist': return isU ? Math.max(0, edgeDist(e, own)) : null;
    case 'enemyTowerDist': return isU && en && en.alive ? Math.max(0, edgeDist(e, en)) : null;
    case 'healDist': { if (!isU) return null; const h = nearestHealInfo(e); return h ? h.dist : null; }
    case 'healCloser': return isU ? (healIsCloser(e) ? 1 : 0) : null;
    case 'enemies': return isU ? detectedRobots(e).length : countUnits(o => o.alive && o.team !== e.team && Math.hypot(o.x - e.x, o.y - e.y) <= ((typeof TCFG === 'function' ? TCFG(e.team).perception : null) || (CONFIG.tower && CONFIG.tower.perception) || CONFIG.towerVision || 12));
    case 'allies': return countUnits(o => o.alive && o.team === e.team && o !== e);
    case 'time': return W.time;
    case 'attacked': return isU ? (underAttack(e) ? 1 : 0) : null;
  } return null;
}
function cmp(a, op, b) { if (a === null || a === undefined) return false; a = Math.round(a * 1e4) / 1e4; switch (op) { case '>': return a > b; case '<': return a < b; case '>=': return a >= b; case '<=': return a <= b; case '==': return a === b; } return false; }
function evalCond(n, ag) {
  const e = ag.e, p = n.p;
  switch (n.type) {
    case 'select': e.target = pickTarget(e, p.crit, p.kind, p.r); return !!e.target;
    case 'detected': {
      if (e.kind === 'unit') {
        const isSeen = p.mode === 'seen';
        const maxR = isSeen ? ((e.cfg && e.cfg.vision) || CONFIG.vision || 5) : ((e.cfg && e.cfg.perception) || CONFIG.perception || 8);
        const r = p.vis > 0 ? clamp(p.vis, 1, maxR) : maxR;
        if (isSeen) { e.vis = r; return visibleAll(e).length > 0; }
        e.perc = r; return perceivedAll(e).length > 0;
      }
      return getSrc('enemies', e) > 0;
    }
    case 'enemyRetreat': { const t = e.target; return !!(t && t.alive && t.kind === 'unit' && t.retreatT !== undefined && W.time - t.retreatT < 0.5); }
    case 'tDetect': {
      if (e.kind !== 'tower') return false;
      const towVis = (typeof TCFG === 'function' ? TCFG(e.team).vision : null) || (CONFIG.tower && CONFIG.tower.vision) || 9;
      const limit = p.vis > 0 ? Math.min(p.vis, towVis) : towVis;
      let b = null, bd = 1e9;
      for (const o of W.units) {
        if (!o.alive || o.team === e.team) continue;
        const d = edgeDist(e, o);
        if (d <= limit && d < bd) { bd = d; b = o; }
      }
      e.target = b; return !!b;
    }
    case 'tLos': return e.kind === 'tower' && canTowerShoot(e, e.target);
    case 'underAttack': return e.kind === 'unit' && underAttack(e);
    case 'inRange': return tgtValid(e, e.target) && canShoot(e, e.target);
    case 'threat': {
      const maxR = e.kind === 'unit' && typeof effPerception === 'function' ? effPerception(e) : 20;
      const r = typeof p.r === 'number' ? Math.min(p.r, maxR) : maxR;
      return detectedRobots(e).some(o => edgeDist(e, o) <= r);
    }
    case 'baseState': return cmp(getSrc(p.which === 'own' ? 'towerHp' : 'enemyTowerHp', e), p.op, p.v);
    case 'dist': if (p.bands === undefined || p.bands === DB.LEGACY) return cmp(getSrc('dist', e), p.op, p.v); // modo numérico antigo
      return e.kind === 'unit' && distBandsHit(p.bands, e, e.target); // sem faixa: falso antes de qualquer consulta
    case 'allyDist': { if (e.kind !== 'unit') return false; if (p.bands !== undefined && p.bands !== DB.LEGACY) return p.bands !== 0 && distBandsHit(p.bands, e, pickAlly(e, p.crit, p.cls)); const a = pickAlly(e, p.crit, p.cls); return !!a && cmp(Math.max(0, edgeDist(e, a)), p.op, p.v); } // só robôs do mesmo time; sem aliado (ou da classe) = falso
    case 'allyClass': { if (e.kind !== 'unit') return false; if (p.crit === 'any') return !!pickAlly(e, 'nearest', p.cls); const a = pickAlly(e, p.crit, 'any'); return !!a && a.cls === p.cls; }
    case 'enemyClass': { if (e.kind !== 'unit') return false; // só robôs; classe é sempre a de robôs (a Torre inimiga nunca conta)
      if (p.crit === 'any') return detectedRobots(e).some(o => o.cls === p.cls); // existência: não altera o alvo atual
      if (p.crit === 'nearest' || p.crit === 'farthest') { const o = pickEnemyByClass(e, p.cls, p.crit); if (o) e.target = o; return !!o; } // atualiza u.target (como Selecionar Alvo) para que blocos com "Alvo atual" ajam sobre o inimigo da classe
      const t = e.target; return tgtValid(e, t) && t.kind === 'unit' && t.cls === p.cls; } // 'cur': consulta apenas o alvo já selecionado
    case 'moving': { const o = p.who === 'target' ? (e.kind === 'unit' && tgtValid(e, e.target) ? e.target : null) : (e.kind === 'unit' ? e : null); if (!o) return false; return p.state === 'still' ? !o.isMov : !!o.isMov; } // alvo ausente = falso nos dois estados
    case 'hpPct': return cmp(getSrc(p.who === 'target' ? 'tgtHp' : 'hp', e), p.op, p.v);
    case 'shPct': return cmp(getSrc(p.who === 'target' ? 'tgtShield' : 'shield', e), p.op, p.v);
    case 'res': return cmp(getSrc('res', e), p.op, p.v);
    case 'towerDanger': { const T = (p.which === 'enemy') ? towerOf(other(e.team)) : towerOf(e.team); return cmp(p.unit === 'abs' ? T.hp : clamp(T.hp / T.maxHp * 100, 0, 100), p.op || '<', p.v); }
    case 'enemiesCnt': { if (!p.region) return cmp(getSrc('enemies', e), p.op, p.v);
      const c = p.region === 'own' ? towerOf(e.team) : p.region === 'enemy' ? towerOf(other(e.team)) : e; if (!c || !c.alive) return false;
      const maxR = c.kind === 'unit' && typeof effPerception === 'function' ? effPerception(c) : ((typeof TCFG === 'function' && TCFG(c.team) ? TCFG(c.team).perception : null) || (CONFIG.tower && CONFIG.tower.perception) || 12);
      const r = typeof p.r === 'number' ? Math.min(p.r, maxR) : maxR;
      return cmp(countUnits(o => o.alive && o.team !== e.team && Math.hypot(o.x - c.x, o.y - c.y) <= r), p.op, p.v); }
    case 'selectAlly': {
      if (e.kind !== 'unit') return false;
      const maxPerc = typeof effPerception === 'function' ? effPerception(e) : 8;
      const r = (typeof p.r === 'number' && p.r > 0) ? Math.min(p.r, maxPerc) : maxPerc;
      const cls = (p.crit === 'sword' || p.crit === 'gun' || p.crit === 'shield' || p.crit === 'sniper' || p.crit === 'shotgun' || p.crit === 'devastator') ? p.crit : 'any';
      const crit = (cls !== 'any') ? 'nearest' : p.crit;
      const ally = pickAlly(e, crit, cls, r);
      if (ally) { e.allyTarget = ally; return true; }
      return false;
    }
    case 'focusAllyTarget': {
      if (e.kind !== 'unit') return false;
      const maxPerc = typeof effPerception === 'function' ? effPerception(e) : 8;
      const r = (typeof p.r === 'number' && p.r > 0) ? Math.min(p.r, maxPerc) : maxPerc;
      let ally = null;
      if (p.who === 'cur') {
        ally = e.allyTarget && e.allyTarget.alive && e.allyTarget.team === e.team ? e.allyTarget : null;
        if (ally && edgeDist(e, ally) > r) ally = null;
      } else if (p.who === 'nearest') {
        ally = pickAlly(e, 'nearest', 'any', r);
      } else {
        const list = alliesWithin(e, r, 'any');
        ally = list.find(a => a.target && a.target.alive && a.target.team !== e.team && tgtValid(e, a.target));
      }
      if (ally && ally.target && ally.target.alive && ally.target.team !== e.team && tgtValid(e, ally.target)) {
        e.target = ally.target;
        return true;
      }
      return false;
    }
    case 'allyUnderAttack': {
      if (e.kind !== 'unit') return false;
      const maxPerc = typeof effPerception === 'function' ? effPerception(e) : 8;
      const r = (typeof p.r === 'number' && p.r > 0) ? Math.min(p.r, maxPerc) : maxPerc;
      if (p.who === 'cur') {
        const a = e.allyTarget && e.allyTarget.alive && e.allyTarget.team === e.team ? e.allyTarget : null;
        return !!(a && edgeDist(e, a) <= r && underAttack(a));
      } else if (p.who === 'nearest') {
        const a = pickAlly(e, 'nearest', 'any', r);
        return !!(a && underAttack(a));
      } else {
        return alliesWithin(e, r, 'any').some(a => underAttack(a));
      }
    }
    case 'alliesCnt': {
      if (e.kind !== 'unit') return false;
      const maxPerc = typeof effPerception === 'function' ? effPerception(e) : 8;
      const r = (typeof p.r === 'number' && p.r > 0) ? Math.min(p.r, maxPerc) : maxPerc;
      const cnt = alliesWithin(e, r, 'any').length;
      return cmp(cnt, p.op, p.v);
    }
    case 'allyHpPct': {
      if (e.kind !== 'unit') return false;
      let a = null;
      if (p.who === 'cur') {
        a = e.allyTarget && e.allyTarget.alive && e.allyTarget.team === e.team ? e.allyTarget : null;
      } else {
        const cls = (p.who !== 'nearest' && p.who !== 'lowHp' && p.who !== 'cur') ? p.who : 'any';
        a = pickAlly(e, p.who === 'lowHp' ? 'lowHp' : 'nearest', cls);
      }
      if (!a || !a.alive) return false;
      const val = p.what === 'shield'
        ? (a.maxShield ? clamp((a.shield / a.maxShield) * 100, 0, 100) : 0)
        : clamp((a.hp / a.maxHp) * 100, 0, 100);
      return cmp(val, p.op, p.v);
    }
    case 'compare':
      if (p.src === 'distBand') return e.kind === 'unit' && distBandsHit(p.bands, e, e.target); // sem faixa: falso antes de qualquer consulta
      if (p.src === 'allyDistBand') return e.kind === 'unit' && p.bands !== 0 && distBandsHit(p.bands, e, pickAlly(e, 'nearest', 'any'));
      return cmp(getSrc(p.src, e), p.op, p.v);
    case 'waitCond': { const l = ag.timers[n.id]; if (l === undefined || W.time - l >= p.s) { ag.timers[n.id] = W.time; return true; } return false; }
  } return false;
}
