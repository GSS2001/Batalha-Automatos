'use strict';
/* ===================== CONDIÇÕES DE PARADA ("Parar quando") =====================
   Ações bloqueantes de robôs podem ter n.p.stops = [{ c, p, neg, g }]:
     c   = tipo da condição (bloco de condição existente ou evento próprio abaixo);
     p   = parâmetros da condição (mesmos do bloco de condição correspondente);
     neg = porta NÃO (inverte o resultado do termo);
     g   = porta que liga o termo ao ANTERIOR: 'and' (E) ou 'or' (OU); ignorada no primeiro termo.
   Precedência: E liga antes de OU (A E B OU C = (A E B) OU C). Qualquer grupo verdadeiro encerra a ação imediatamente pela saída "Ao parar" (stop); sem disparo, conclui pela saída "Ao terminar" (out).
   Programas sem "stops" não mudam de comportamento e mantêm uma única saída; as condições iniciais (stopDef) só entram em blocos criados pela paleta. */

/** Retorna true quando o bloco aceita "Parar quando" em contexto de robô e possui ao menos uma condição configurada (exibe as saídas "Ao terminar" e "Ao parar"). */
function hasStopPort(n, p) {
  const b = n && BLOCKS[n.type];
  return !!(b && b.stops && (!p || p.ctx === 'robot') && n.p && Array.isArray(n.p.stops) && n.p.stops.length > 0);
}

/** Eventos próprios (sem bloco de condição equivalente). test(ag, p, s): s = estado da ação em curso (s.tgt0 = alvo ao iniciar). */
const STOP_EXTRA = {
  noAttack: { label: 'Ninguém me ataca há (s)', params: [num('s', 'segundos', 2, 0.5, 30, 0.5)],
    test: (ag, p) => ag.e.kind === 'unit' && (ag.e.dmgT == null || (W.time - ag.e.dmgT) >= p.s) },
  enemyDead: { label: 'Inimigo alvo morreu', params: [], test: (ag, p, s) => !!s.tgt0 && !s.tgt0.alive },
  // Robôs inimigos dentro da visão da classe (sightedRobot). Guardam o robô em s.sRobot: ao encerrar a ação ele vira o alvo atual (Atacar → "Alvo atual"), como no antigo "parar se ver inimigo".
  sight: { label: 'Linha de visão do inimigo', params: [], test: (ag, p, s) => stopSight(ag, s, { brk: 'yes', blos: 'yes' }) }, // sem parede ou objeto no caminho
  seen:  { label: 'Inimigo à vista (ignora paredes)', params: [], test: (ag, p, s) => stopSight(ag, s, { brk: 'yes', blos: 'no' }) },
  reach: { label: 'Pode atacar inimigo', params: [], test: (ag, p, s) => stopSight(ag, s, { brk: 'shoot' }) } // ao alcance da arma e com linha de tiro livre
};
function stopSight(ag, s, P) { if (ag.e.kind !== 'unit') return false; const r = sightedRobot(ag.e, P); if (r) s.sRobot = r; return !!r; }
/** Condições existentes reaproveitadas (somente leitura: não alteram alvo nem usam temporizador do bloco). Ordem = ordem no menu. */
const STOP_ORDER = ['shPct', 'hpPct', 'underAttack', 'noAttack', 'enemyDead', 'sight', 'seen', 'reach', 'threat', 'allyUnderAttack', 'allyHpPct', 'towerDanger', 'enemiesCnt', 'inRange', 'moving'];
const stopSpec = c => STOP_EXTRA[c] || (STOP_ORDER.includes(c) ? BLOCKS[c] : null);
const stopLabel = c => { const d = stopSpec(c); return d ? d.label : c; };
const stopDefs = c => { const o = {}; for (const s of ((stopSpec(c) || {}).params || [])) o[s.k] = s.def; return o; };
/** Parâmetros visíveis da condição, com limites resolvidos para a classe do programa p. */
const stopParams = (c, pv, prog) => ((stopSpec(c) || {}).params || []).filter(s => paramOn(s, pv)).map(s => typeof resolveParamSpec === 'function' ? resolveParamSpec(s, { type: c, p: pv }, prog) : s);
const STOP_MAX = 8;

// Blocos de ação de robô que aceitam condições; condição inicial somente ao criar o bloco pela paleta.
['attack', 'defend', 'retreat', 'moveEnemy', 'goBase', 'goHeal', 'advance', 'keepDist', 'waitRecover', 'followAlly', 'protectAlly', 'wait'].forEach(t => { if (BLOCKS[t]) BLOCKS[t].stops = true; });
BLOCKS.defend.stopDef = [{ c: 'shPct', p: { who: 'self', op: '<', v: 20 } }];
BLOCKS.waitRecover.stopDef = [{ c: 'underAttack' }];
// Condições iniciais de blocos novos (ajuda a quem começa; mantêm o comportamento das versões antigas). Atacar e os demais começam vazios.
BLOCKS.advance.stopDef = [{ c: 'sight' }];       // antigo "parar se ver inimigo" (com linha de visão)
BLOCKS.followAlly.stopDef = [{ c: 'sight' }];    // idem
BLOCKS.keepDist.stopDef = [{ c: 'enemyDead' }];  // sem alvo não há distância a manter
BLOCKS.protectAlly.stopDef = [{ c: 'hpPct', p: { who: 'self', op: '<', v: 30 } }]; // autopreservação
/** Cria um termo de parada com parâmetros padrão (usado nos programas padrão e na migração). */
const stopMk = (c, p, g) => ({ c, p: Object.assign(stopDefs(c), p || {}), neg: false, g: g === 'or' ? 'or' : 'and' });
const stopInit = type => ((BLOCKS[type] || {}).stopDef || []).map(d => ({ c: d.c, p: Object.assign(stopDefs(d.c), d.p || {}), neg: !!d.neg, g: 'and' }));

function stopTerm(st, ag, s) {
  const d = stopSpec(st.c); if (!d) return false;
  const v = d.test ? d.test(ag, st.p || {}, s) : evalCond({ type: st.c, p: st.p || {} }, ag);
  return st.neg ? !v : v;
}
/** Verdadeiro se a ação deve encerrar agora. Todos os termos são avaliados (sem curto-circuito) para manter o resultado independente da ordem. */
function stopHit(n, ag, s) {
  const L = n.p.stops; if (!Array.isArray(L) || !L.length || ag.e.kind !== 'unit') return false;
  let any = false, grp = null; s.sRobot = null;
  for (let i = 0; i < L.length; i++) {
    const v = stopTerm(L[i], ag, s);
    if (i === 0 || L[i].g === 'or') { any = any || grp === true; grp = v; } else grp = grp && v;
  }
  const hit = any || grp === true; if (hit && s.sRobot && s.sRobot.alive) ag.e.target = ag.e.follow = s.sRobot;
  return hit;
}

/** Importação: mantém só termos de tipo conhecido, completa parâmetros ausentes e limita a quantidade. Blocos sem suporte perdem o campo. */
function cleanStops(L, type) {
  if (!BLOCKS[type] || !BLOCKS[type].stops || !Array.isArray(L)) return undefined;
  return L.filter(st => st && stopSpec(st.c)).slice(0, STOP_MAX).map(st => ({ c: st.c, p: Object.assign(stopDefs(st.c), (st.p && typeof st.p === 'object') ? st.p : {}), neg: st.neg === true, g: st.g === 'or' ? 'or' : 'and' }));
}
/** Validador: formato, tipo e faixa dos parâmetros de cada termo. */
function validateStops(n, p, err, warn) {
  const L = n.p.stops; if (L === undefined) return;
  if (!Array.isArray(L) || L.length > STOP_MAX) return err(n.id, 'Condições de parada inválidas.', 'Remova e adicione novamente.');
  if (L.length && p.ctx === 'tower') warn(n.id, 'Condições de parada só valem para robôs; serão ignoradas.');
  L.forEach((st, i) => {
    const w = `Condição de parada ${i + 1}`;
    if (!st || !stopSpec(st.c)) return err(n.id, `${w}: tipo desconhecido.`, 'Escolha outra condição.');
    const pv = st.p || {};
    for (const s of stopParams(st.c, pv, p)) {
      const v = pv[s.k];
      if (s.t === 'num') { if (typeof v !== 'number' || !isFinite(v) || v < s.min || v > s.max) err(n.id, `${w}: "${s.l}" inválido (${s.min} a ${s.max}).`, 'Corrija o valor.'); }
      else if (s.t === 'sel' && !optsFor(s, p.ctx).some(o => o[0] === v)) err(n.id, `${w}: "${s.l}" inválido.`, 'Escolha outra opção.');
    }
  });
}
