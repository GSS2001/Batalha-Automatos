'use strict';
/* ===================== SALVAR / CARREGAR ===================== */
function exportData(P) {
  const o = { format: 'batalha-automatos', version: CONFIG.formatVersion, programs: {} };
  for (const t of TEAMS) { o.programs[t] = {}; for (const k in P[t]) { const p = P[t][k];
    o.programs[t][k] = { id: p.id, ctx: p.ctx, cls: p.cls, version: p.version,
      nodes: p.nodes.map(n => ({ id: n.id, type: n.type, x: n.x, y: n.y, p: n.p })), edges: p.edges.map(e => ({ id: e.id, from: e.from, port: e.port, to: e.to })) }; } }
  return o;
}
/** O arquivo (bruto) traz, nos programas do jogador, algum bloco hoje bloqueado? Usado para recusar importações; não lê nada além de tipos. */
function usesLockedBlocks(o) {
  const P = o && o.programs && o.programs.player; if (!P || typeof P !== 'object') return false;
  return Object.values(P).some(q => q && Array.isArray(q.nodes) && q.nodes.some(n => n && typeof n.type === 'string' && CONTENT.rules.blockLocked(n.type)));
}
function importData(o, base) {
  const res = { programs: JSON.parse(JSON.stringify(exportData(base)).replace(/^/, '')).programs, errors: [], warnings: [] };
  const P = {}; for (const t of TEAMS) { P[t] = {}; for (const k in base[t]) P[t][k] = base[t][k]; }
  if (!o || typeof o !== 'object' || o.format !== 'batalha-automatos') { res.errors.push('Arquivo não reconhecido (formato inválido).'); return { P: null, ...res }; }
  if (typeof o.version !== 'number' || o.version > CONFIG.formatVersion) { res.errors.push(`Versão do formato incompatível (${o.version}); suportada: ${CONFIG.formatVersion}.`); return { P: null, ...res }; }
  if (!o.programs || typeof o.programs !== 'object') { res.errors.push('Arquivo sem programas.'); return { P: null, ...res }; }
  for (const t of TEAMS) for (const k of Object.keys(base[t])) {
    const q = o.programs[t] && o.programs[t][k]; if (!q) continue;
    const where = `${t}.${k}`;
    if (!Array.isArray(q.nodes) || !Array.isArray(q.edges)) { res.errors.push(where + ': estrutura inválida (mantido o programa atual).'); continue; }
    const p = newProg(t, k); p.version = (base[t][k].version || 1) + 1; p.nodes = []; let bad = false; const ids = new Set();
    for (const n of q.nodes) {
      if (!n || typeof n.id !== 'string' || !BLOCKS[n.type] || ids.has(n.id)) { res.errors.push(`${where}: bloco inválido/duplicado (${n && n.type}).`); bad = true; break; }
      ids.add(n.id); const pp = Object.assign(defParams(n.type), BLOCKS[n.type].legacy || {}, (n.p && typeof n.p === 'object') ? n.p : {}); // legacy: arquivos antigos sem o parâmetro mantêm o comportamento anterior
      if (BLOCKS[n.type].migrate) BLOCKS[n.type].migrate(pp, n.p, k);
      if (pp.stops !== undefined) { const cs = cleanStops(pp.stops, n.type); if (cs) pp.stops = cs; else delete pp.stops; }
      if (typeof classLimits === 'function') {
        const lim = classLimits(k);
        if (n.type === 'detected') {
          if (pp.mode !== 'seen') pp.mode = 'perceived';
          const maxV = pp.mode === 'seen' ? lim.vision : lim.perception;
          if (typeof pp.vis === 'number' && pp.vis > maxV) pp.vis = maxV;
          if (typeof pp.vis !== 'number' || pp.vis < 0) pp.vis = 0;
        } else if (n.type === 'tDetect') {
          const maxV = lim.vision;
          if (typeof pp.vis === 'number' && pp.vis > maxV) pp.vis = maxV;
          if (typeof pp.vis !== 'number' || pp.vis < 0) pp.vis = 0;
        } else if (n.type === 'moveEnemy') {
          const maxP = lim.perception;
          if (typeof pp.det === 'number' && pp.det > maxP) pp.det = maxP;
          if (typeof pp.det === 'number' && pp.det < 0) pp.det = 0;
          if (typeof pp.dmin === 'number' && pp.dmin > 20) pp.dmin = 20;
          if (typeof pp.dmin === 'number' && pp.dmin < 0) pp.dmin = 0;
        } else if (n.type === 'enemiesCnt') {
          const isTowerReg = pp.region === 'own' || pp.region === 'enemy';
          const maxP = isTowerReg ? classLimits('tower').perception : lim.perception;
          if (typeof pp.r === 'number' && pp.r > maxP) pp.r = maxP;
          if (typeof pp.r === 'number' && pp.r < 0.5) pp.r = 0.5;
        } else if (n.type === 'threat') {
          const maxP = lim.perception;
          if (typeof pp.r === 'number' && pp.r > maxP) pp.r = maxP;
          if (typeof pp.r === 'number' && pp.r < 0.5) pp.r = 0.5;
        } else if (n.type === 'retreat') {
          if (typeof pp.d === 'number' && pp.d > 20) pp.d = 20;
          if (typeof pp.d === 'number' && pp.d < 1) pp.d = 1;
        } else if (n.type === 'keepDist') {
          if (typeof pp.d === 'number' && pp.d > 20) pp.d = 20;
          if (typeof pp.d === 'number' && pp.d < 1) pp.d = 1;
        } else if (n.type === 'dist') {
          if (typeof pp.v === 'number' && pp.v > 20) pp.v = 20;
          if (typeof pp.v === 'number' && pp.v < 0) pp.v = 0;
        } else if (n.type === 'allyDist') {
          if (typeof pp.v === 'number' && pp.v > 20) pp.v = 20;
          if (typeof pp.v === 'number' && pp.v < 0) pp.v = 0;
        } else if (n.type === 'select') {
          const maxV = lim.vision;
          if (typeof pp.r === 'number' && pp.r > maxV) pp.r = maxV;
          if (typeof pp.r !== 'number' || pp.r < 0) pp.r = 0;
          if (!pp.kind) pp.kind = 'all';
        } else if (n.type === 'selectAlly') {
          const maxP = lim.perception;
          if (typeof pp.r === 'number' && pp.r > maxP) pp.r = maxP;
          if (typeof pp.r !== 'number' || pp.r < 0) pp.r = 0;
        } else if (n.type === 'followAlly') {
          if (typeof pp.d === 'number' && pp.d > 20) pp.d = 20;
          if (typeof pp.d === 'number' && pp.d < 1) pp.d = 1;
        } else if (n.type === 'focusAllyTarget') {
          const maxP = lim.perception;
          if (typeof pp.r === 'number' && pp.r > maxP) pp.r = maxP;
          if (typeof pp.r !== 'number' || pp.r < 0) pp.r = 0;
        } else if (n.type === 'allyUnderAttack') {
          const maxP = lim.perception;
          if (typeof pp.r === 'number' && pp.r > maxP) pp.r = maxP;
          if (typeof pp.r !== 'number' || pp.r < 0) pp.r = 0;
        } else if (n.type === 'protectAlly') {
          if (typeof pp.d === 'number' && pp.d > 5) pp.d = 5;
          if (typeof pp.d === 'number' && pp.d < 0.5) pp.d = 0.5;
        } else if (n.type === 'alliesCnt') {
          const maxP = lim.perception;
          if (typeof pp.r === 'number' && pp.r > maxP) pp.r = maxP;
          if (typeof pp.r === 'number' && pp.r < 0.5) pp.r = 0.5;
        } else if (n.type === 'allyHpPct') {
          if (typeof pp.v === 'number' && pp.v > 100) pp.v = 100;
          if (typeof pp.v === 'number' && pp.v < 0) pp.v = 0;
        }
      }
      p.nodes.push({ id: n.id, type: n.type, x: +n.x || 0, y: +n.y || 0, p: pp });
    }
    if (bad) continue;
    let en = 1; for (const e of q.edges) {
      if (!e || !ids.has(e.from) || !ids.has(e.to)) { res.warnings.push(`${where}: conexão para bloco inexistente ignorada.`); continue; }
      p.edges.push({ id: 'e' + en++, from: e.from, port: e.port, to: e.to }); }
    p.nextE = en; let m = 1; ids.forEach(i => { const r = /^n(\d+)$/.exec(i); if (r) m = Math.max(m, +r[1] + 1); }); p.nextId = m;
    P[t][k] = p; const iss = validate(p).filter(i => i.lvl === 'error'); if (iss.length) res.warnings.push(`${where}: carregado com ${iss.length} erro(s) de lógica.`);
  }
  return { P, errors: res.errors, warnings: res.warnings };
}
