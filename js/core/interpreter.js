'use strict';
/* ---------- interpretador ---------- */
function mark(ag, id) { ag.cur = id; const tr = ag.trail; if (!tr.length || tr[tr.length - 1].id !== id) { tr.push({ id, t: W.time }); if (tr.length > CONFIG.combat.maxTrail) tr.shift(); } }
/** Registro curto das decisões das condições (id do bloco, porta tomada e instante) para o editor piscar a linha escolhida. Repetição da mesma decisão só atualiza o instante (sem alocação por quadro). */
function noteBranch(ag, id, br) { const L = ag.brs || (ag.brs = []), l = L[L.length - 1]; if (l && l.id === id && l.br === br) { l.t = W.time; return; } L.push({ id, br, t: W.time }); if (L.length > 12) L.shift(); }
function runAgent(ag, dt) {
  const prog = ag.prog; if (!prog || !prog.valid) return; const e = ag.e, cx = e.kind === 'tower' ? 't' : 'r'; let steps = 0;
  for (;;) {
    if (++steps > CONFIG.combat.maxSteps) { logOnce('loop' + prog.id, `Limite de execução atingido em ${prog.id} (ciclo sem espera).`, 'l-warn', 15); return; }
    if (ag.act) {
      const n = prog.nodes[ag.pc], stopped = !!(n.p.stops && stopHit(n, ag, ag.act));
      const r = stopped ? 'stop' : ACT[n.type].step(ag, n, ag.act, dt);
      if (r === 'running') return;
      ag.act = null;
      const dual = hasStopPort(n, prog), port = stopped && dual ? 'stop' : 'out';
      if (dual) noteBranch(ag, n.id, port);
      const nx = prog.out[n.id + '.' + port];
      if (!nx) { ag.pc = null; return; }
      ag.pc = nx; continue;
    }
    if (ag.pc == null) ag.pc = prog.start;
    const n = prog.nodes[ag.pc]; if (!n) { ag.pc = null; return; } mark(ag, n.id); const b = BLOCKS[n.type];
    if (!b.ctx.includes(cx)) { logOnce('ctx' + n.id + prog.id, `Bloco "${b.label}" ignorado: contexto incompatível.`, 'l-err', 20); const nx = prog.out[n.id + '.out']; ag.pc = nx || null; if (!nx) return; continue; }
    switch (b.kind) {
      case 'start': { const nx = prog.out[n.id + '.out']; if (!nx) { ag.pc = null; return; } ag.pc = nx; break; }
      case 'cond': { const v = evalCond(n, ag); const nx = prog.out[n.id + (v ? '.true' : '.false')]; ag.lastBr = v; noteBranch(ag, n.id, v ? 'true' : 'false'); if (!nx) { ag.pc = null; return; } ag.pc = nx; break; }
      case 'jump': ag.pc = n.p.to === 'start' ? null : n.p.to; return;
      case 'act': ag.act = Object.assign({ type: n.type, tgt0: ag.e.target }, ACT[n.type].begin(ag, n)); break; // tgt0: alvo ao iniciar (condição "inimigo morreu")
    }
  }
}
