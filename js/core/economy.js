'use strict';
/* ---------- economia / produção ---------- */
/** Economia efetiva em partida (CONFIG.econ com eventuais alterações temporárias da campanha). Reinicia com newWorld(). */
function effEcon(t) {
  const E = CONFIG.econ, tw = typeof t === 'string' ? (typeof W !== 'undefined' && W && W.towers && W.towers[t]) : t;
  const w = typeof W !== 'undefined' && W && W.campEcon, te = tw && tw.campEcon;
  return (w || te) ? Object.assign({}, E, w || null, te || null) : E;
}
function econTick(t, dt) { const E = effEcon(t), iv = Math.max(0.05, E.interval); if (E.generate === false || t.campNoGen) return; /* geração desligada (chave do Modo Desenvolvedor ou bloco "Recursos"): só vale o saldo atual */ t.resAcc += dt; while (t.resAcc >= iv) { t.resAcc -= iv; t.res = Math.min(E.max, t.res + E.amount); } if (t.res > E.max) t.res = E.max; }
function spend(t, cost) { if (!(cost > 0) || t.res < cost) return false; t.res -= cost; t.spent += cost; return true; }
const unitCount = team => W.units.filter(u => u.alive && u.team === team).length;
/** Escotilha livre = íris fechada (animação e fechamento concluídos) e nenhum robô vivo sobre ela. HATCH_R/HATCH_CLOSE vêm de visual/spawnpoints.js (só lidos em tempo de execução). */
function hatchFree(s) {
  const t0 = W.hatchT && W.hatchT[s.id]; if (t0 !== undefined && W.time < t0 + W.hatchD[s.id] + HATCH_CLOSE) return false;
  return !W.units.some(u => u.alive && Math.hypot(u.x - s.x, u.y - s.y) < HATCH_R + u.radius);
}
/** Local de saída de um item pronto com "ponto de geração". Retorna: objeto at (ponto livre escolhido; "qualquer" sorteia entre os livres) | 'wait' (há pontos, mas nenhum livre: o item permanece na fila) | null (sem ponto vinculado/inexistente/em obstáculo: sai pela Torre).
    Só pontos de geração esperam; na Torre a fila nunca depende de haver robô por perto. */
function prodAt(t, place) {
  const all = teamSpots(t.team), pts = (place.spot === 'any' ? all : all.filter(s => s.id === place.spot)).filter(s => !blockedPt(s.x, s.y, 0.4));
  if (!pts.length) { logOnce('nospot' + t.team, `Torre ${t.team === 'player' ? 'aliada' : 'inimiga'}: ponto de geração indisponível; robô gerado na Torre.`, 'l-warn', 30); return null; }
  const free = pts.filter(hatchFree); if (!free.length) return 'wait';
  const s = free[Math.floor(Math.random() * free.length)]; return { x: s.x, y: s.y, spread: 0, hatch: s.id };
}
function spawnUnit(t, it) {
  const wid = weaponIdOf(it.cls, it.variant); if (loadoutIssue(wid)) { logEv(`${t.team === 'player' ? 'Aliado' : 'Inimigo'}: ${CONFIG.classes[it.cls].short} não produzido (equipamento incompatível: ${loadoutIssue(wid)})`, 'l-warn'); return; } // ondas/campanha chamam spawnUnit direto: sem robôs com equipamento não autorizado
  const cfg = makeCfg(it.cls, it.variant, t.team), sgn = t.team === 'player' ? 1 : -1; let x = t.x, y = t.y, ok = false; const at = it.at;
  if (at) for (let i = 0; i < 14 && !ok; i++) { x = clamp(at.x + (Math.random() - .5) * 2 * at.spread, 1, CONFIG.arena.w - 1); y = clamp(at.y + (Math.random() - .5) * 2 * at.spread, 1, CONFIG.arena.h - 1); ok = !blockedPt(x, y, 0.4); } // posição escolhida pela campanha; se bloqueada, usa a da torre
  if (!ok) for (let i = 0; i < 14; i++) { x = t.x + sgn * (t.radius + 0.9 + Math.random() * 0.9); y = clamp(t.y + (Math.random() - .5) * 5, 1, CONFIG.arena.h - 1); if (!blockedPt(x, y, 0.4)) break; }
  if (CONFIG.arena.poly && blockedPt(x, y, 0.4)) { const q = CONTENT.shape.nearestInside(x, y, 0.6); if (q) { x = q.x; y = q.y; } } // contorno personalizado: nunca surgir fora/colado à parede
  let pg = it.prog; try { const lc = compiled(PROGS[t.team][it.cls]); if (lc.valid) pg = lc; } catch (e) { } // robô novo sempre sai com a versão mais recente do programa da classe (inclusive se editada com ele na fila)
  const u = { kind: 'unit', id: _uid++, team: t.team, cls: it.cls, variant: cfg.variant, cfg, x, y, hp: cfg.hp, maxHp: cfg.hp, shield: cfg.shield || 0, maxShield: cfg.shield || 0, alive: true, radius: 0.4,
    face: sgn > 0 ? 0 : Math.PI, cd: 0, target: null, follow: null, allyTarget: null, defending: false, lastHit: -99, dmgT: null, dmgSrc: null, safe: CONFIG.combat.safeDefault, path: null, pg: { x: 0, y: 0 }, repath: 0, stuck: 0, idle: 0, moving: false, kills: 0, px: x, py: y };
  u.ag = { e: u, prog: pg, pc: null, act: null, trail: [], cur: null, timers: {} };
  if (it.scale) { const r = x => Math.max(0.1, Math.round(x * 10) / 10); u.hp = u.maxHp = cfg.hp = r(cfg.hp * it.scale.hp); if (cfg.shield) u.shield = u.maxShield = cfg.shield = r(cfg.shield * it.scale.hp); cfg.dmg = r(cfg.dmg * it.scale.dmg); } // onda: dificuldade crescente
  if (ok && at && at.hatch !== undefined) { // surgiu por uma escotilha: durante a animação (abrir + subir) o robô não age nem se move até holdUntil (ver simulation.js), mas já sofre dano. Na Torre não há espera: sai ativo.
    const dur = HATCH_OPEN + HATCH_RISE, H = W.hatchT = W.hatchT || {}, D = W.hatchD = W.hatchD || {};
    u.emerge = W.time; u.emergeDur = dur; u.holdUntil = W.time + dur;
    if (H[at.hatch] !== undefined && W.time < H[at.hatch] + D[at.hatch]) D[at.hatch] = W.time + dur - H[at.hatch]; // escotilha já aberta por outro robô: estende, sem fechar e reabrir
    else { H[at.hatch] = W.time; D[at.hatch] = dur; }
  }
  W.units.push(u); t.spawned[it.cls] = (t.spawned[it.cls] || 0) + 1; CONTENT.campaign.emit('spawn', { team: t.team, cls: it.cls }); fx('boom', x, y, { life: 0.3, color: '#fff' });
}
function prodTick(t, dt) {
  const q = t.queue; if (!q.length) return; const it = q[0]; it.t = (it.t || 0) + dt;
  if (it.t < it.buildTime || unitCount(t.team) >= CONFIG.econ.maxUnits) return;
  if (it.place) { const at = prodAt(t, it.place); if (at === 'wait') return; it.at = at; } // ponto de geração ocupado: o item fica no início da fila (bloqueando os seguintes) até a escotilha liberar
  q.shift(); spawnUnit(t, it);
}

/** Há versão mais recente do programa da classe para este robô? Só robôs do jogador; compara o carimbo da versão com a que o robô executa. */
function progUpdateAvailable(u) {
  if (!u || !u.alive || u.team !== 'player' || !u.ag.prog || !PROGS[u.team] || !PROGS[u.team][u.cls]) return false;
  const c = compiled(PROGS[u.team][u.cls]); return c.valid && c.stamp > (u.ag.prog.stamp || 0);
}
/** Troca SÓ a programação do robô (vida, escudo, equipamentos, alvo e posição ficam intactos); o fluxo reinicia no bloco inicial. Retorna true se atualizou. */
function updateUnitProgram(u) {
  if (!progUpdateAvailable(u)) return false;
  const c = compiled(PROGS[u.team][u.cls]); Object.assign(u.ag, { prog: c, pc: null, act: null, cur: null, trail: [], timers: {} });
  logEv(`Aliado #${u.id} (${u.cfg.short}): programa atualizado para v${c.version}`, 'l-p'); return true;
}
/** Atualiza a programação de TODOS os robôs aliados da arena que estão desatualizados (mesma regra de updateUnitProgram, robô a robô). Retorna a quantidade atualizada. */
function updateAllPrograms() { let n = 0; for (const u of W.units) if (updateUnitProgram(u)) n++; return n; }
/* Único ponto de compra/enfileiramento: usado pelo fluxograma (bloco spawn) e pela produção manual. */
function enqueueUnit(T, cls, variant, manual, place) { // place: { pos: 'tower'|'spawn', spot: id|'any' } (só do bloco Gerar Robô; produção manual sempre na Torre)
  const E = CONFIG.econ; if (!T.alive || W.over) return 'over';
  if (manual && !CONTENT.levels.manualProd()) return 'manualoff'; // produção manual desativada neste nível (definição do desenvolvedor)
  if (T.campProdOff) return 'campoff'; // produção desativada por um bloco da campanha
  if (T.team === 'enemy' && CONTENT.modes.aiSpawnOff()) return 'aioff'; // modo com ondas: o inimigo só nasce pelas ondas
  const why = CONTENT.rules.blockReason(T.team, cls, variant); if (why) return why; // 'blocked' | 'max'
  if (T.queue.length >= E.queueMax) return 'queue';
  if (!manual && W.time - T.lastAuth < E.spawnInterval) return 'queue';
  if (loadoutIssue(weaponIdOf(cls, variant))) return 'equip'; // conjunto de equipamentos incompatível (mãos/autorização): nada é cobrado
  const prog = compiled(PROGS[T.team][cls]); if (!prog.valid) return 'invalid';
  const cfg = makeCfg(cls, variant, T.team); if (!spend(T, cfg.cost)) return 'nores';
  T.lastAuth = W.time; T.queue.push({ cls, variant: cfg.variant, buildTime: cfg.buildTime, prog, place: place && place.pos === 'spawn' ? { pos: 'spawn', spot: place.spot || 'any' } : null }); // o local (Torre ou ponto) é resolvido quando o item fica pronto
  logEv(`${T.team === 'player' ? 'Aliado' : 'Inimigo'}: produzindo ${cfg.short}${cfg.vname ? ' (' + cfg.vname + ')' : ''} (-${cfg.cost})${manual ? ' [manual]' : ''}`, T.team === 'player' ? 'l-p' : 'l-e'); return 'ok';
}
