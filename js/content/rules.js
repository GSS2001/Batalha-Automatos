'use strict';
/* ===================== CONTEÚDO: REGRAS DE DISPONIBILIDADE =====================
   Bloqueia/libera tropas e armas por time e limita a quantidade de cada tropa.
   O canhão da torre é a "arma" 'towerGun'. Tudo liberado por padrão; só as restrições são guardadas.
   Blocos de programação: chave 'block:<tipo>' (só o jogador é restrito). O bloqueio vale na interface do editor e no
   validador (compiled), por isso programas salvos/importados com bloco bloqueado não executam.
   Camadas (níveis/testes) podem sobrepor via CONTENT.pushLayer(nome, { rules: { player: { block: {...}, max: {...} } } }). */
(function () {
  const KEY = 'batalha-automatos.rules.v1';
  const clone = o => JSON.parse(JSON.stringify(o)), empty = () => ({ player: { block: {}, max: {} }, enemy: { block: {}, max: {} } });
  /** Chave de bloqueio conhecida? 'troop:'/'weapon:' consultam o registro; 'block:' consulta o catálogo de blocos.
      BLOCKS (js/core/blocks.js) carrega depois deste arquivo: sem ele, a chave 'block:' é aceita e só é conferida em uso. */
  const validKey = k => { const [kind, id] = String(k).split(':'); if (kind === 'block') return typeof BLOCKS === 'undefined' || (!!BLOCKS[id] && id !== 'start'); return (kind === 'troop' || kind === 'weapon') && !!CONTENT.get(kind, id); };
  /** Regras válidas extraídas de um objeto bruto (localStorage ou pacote): ignora chaves desconhecidas e valores inválidos. */
  function parse(raw, src) {
    const out = empty(), bad = (m) => CONTENT.issues.push({ lvl: 'warn', id: 'rules', msg: m + ' (' + src + ')' });
    if (raw && typeof raw === 'object') for (const t of TEAMS) if (raw[t] && typeof raw[t] === 'object') {
      for (const k in raw[t].block || {}) { if (raw[t].block[k] === true && validKey(k)) out[t].block[k] = true; else bad('bloqueio inválido ignorado: ' + k); }
      for (const c in raw[t].max || {}) { const n = raw[t].max[c]; if (CONFIG.classes[c] && Number.isInteger(n) && n >= 1 && n <= 99) out[t].max[c] = n; else bad('limite inválido ignorado: ' + c); }
    }
    return out;
  }
  const pg = PACKS.globals(), packBase = pg && pg.rules ? parse(pg.rules, 'pacote') : empty(); // padrão do projeto
  let base = clone(packBase);
  /* Geração manual de robôs (painel "Produção da Torre"): padrão global, usado quando não há nível em execução. Cada nível tem o seu campo manualProd. */
  const MKEY = 'batalha-automatos.manualprod.v1';
  let manualOn = !(pg && pg.manualProd === false);
  try { const m = localStorage.getItem(MKEY); if (m === '0' || m === '1') manualOn = m === '1'; } catch (e) { }
  const manualGlobal = () => manualOn;
  function setManualGlobal(v) { manualOn = !!v; try { localStorage.setItem(MKEY, manualOn ? '1' : '0'); } catch (e) { } }
  let session = null; // edição de regras de um nível: salvamentos vão para o nível, não para o global
  /** Liberação total (Modo Desenvolvedor, para testes): o time do jogador ignora bloqueios e limites de tropas, armas, canhão e blocos de programação.
      Não altera nenhum dado salvo: só as consultas "efetivas" (blockReason, isOff, blockLocked) a respeitam; isBlocked continua devolvendo o valor gravado. */
  let force = false;
  // Valor efetivo: base e, por cima, as camadas em ordem (a última que citar a chave vence).
  const val = (team, part, key) => {
    let v = base[team][part][key];
    for (const l of CONTENT.layers) { const r = l.data.rules && l.data.rules[team] && l.data.rules[team][part]; if (r && key in r) v = r[key]; }
    return v;
  };
  const isBlocked = (team, kind, id) => !!val(team, 'block', kind + ':' + id);
  /** Bloqueio EFETIVO em partida (considera a liberação total do desenvolvedor). */
  const isOff = (team, kind, id) => !(force && team === 'player') && isBlocked(team, kind, id);
  const maxOf = (team, cls) => val(team, 'max', cls) ?? null;
  const weaponId = (cls, variant) => CONFIG.classes[cls].variants ? cls + '.' + (variant || 'pistol') : cls;

  /** Motivo pelo qual o time não pode produzir a tropa agora: 'blocked' | 'max' | null. */
  function blockReason(team, cls, variant) {
    if (force && team === 'player') return null;
    if (isBlocked(team, 'troop', cls) || isBlocked(team, 'weapon', weaponId(cls, variant))) return 'blocked';
    const m = maxOf(team, cls);
    if (m !== null && W.units.filter(u => u.alive && u.team === team && u.cls === cls).length + W.towers[team].queue.filter(q => q.cls === cls).length >= m) return 'max';
    return null;
  }
  function save() { touch(); if (session) return session.onSave(clone(base)); try { localStorage.setItem(KEY, JSON.stringify(base)); } catch (e) { } }
  function beginSession(rules, onSave) { endSession(); session = { prev: base, onSave }; base = clone(rules); touch(); }
  function endSession() { if (session) { base = session.prev; session = null; touch(); } }
  function setBlocked(team, kind, id, on) { const k = kind + ':' + id; if (on) base[team].block[k] = true; else delete base[team].block[k]; save(); }
  function setMax(team, cls, n) { if (n === null) delete base[team].max[cls]; else base[team].max[cls] = n; save(); }
  /** Libera só esta tropa para o time (bloqueia todas as outras). */
  function only(team, cls) { for (const e of CONTENT.list('troop')) setBlocked(team, 'troop', e.id, e.id !== cls); }
  /** Substitui de uma só vez todos os bloqueios de blocos de programação do time (map: { tipo: true }); um único salvamento. */
  function setBlockMap(team, map) { for (const k in base[team].block) if (k.startsWith('block:')) delete base[team].block[k]; for (const t in map) if (map[t] && validKey('block:' + t)) base[team].block['block:' + t] = true; save(); }

  /* ---- bloqueio de blocos de programação ----
     Contexto: nível em execução ou sessão de regras -> camadas/base (isBlocked); fora disso -> regras do nível de contexto
     (IA predefinida em edição ou nível atual da campanha, via CONTENT.levels.contextLevel); sem nível, as regras globais.
     O conjunto é memorizado por até 500 ms; touch() o invalida quando regras, níveis ou progresso mudam. */
  let lockMemo = null, lockAt = 0, lockSig = '', lockN = 0;
  const touch = () => { lockMemo = null; };
  function lockedSet() {
    const now = performance.now(); if (lockMemo && now - lockAt < 500) return lockMemo;
    const set = new Set(); if (!force && typeof BLOCKS !== 'undefined') {
      const L = CONTENT.levels, lv = !session && !(L && L.active()) && L ? L.contextLevel() : null;
      for (const k in BLOCKS) { if (k === 'start') continue; if (lv ? !!(lv.rules.player.block['block:' + k]) : isBlocked('player', 'block', k)) set.add(k); }
    }
    const sig = [...set].sort().join(','); if (sig !== lockSig) { lockSig = sig; lockN++; } lockMemo = set; lockAt = now; return set;
  }
  /** O bloco está bloqueado para o jogador agora? 'start' nunca é bloqueado. */
  const blockLocked = type => lockedSet().has(type);
  /** Número que muda sempre que o conjunto de blocos bloqueados muda (invalida o cache de compiled). */
  const lockGen = () => { lockedSet(); return lockN; };
  /** Consulta de interface: o item (troop/weapon) está indisponível para o time agora? Mesmo contexto dos blocos de programação
      (nível em execução/sessão -> regras vigentes; fora disso -> nível de contexto da campanha ou da IA predefinida). Respeita a liberação total. */
  function unavailable(team, kind, id) {
    if (force && team === 'player') return false;
    const L = CONTENT.levels, lv = !session && !(L && L.active()) && L ? L.contextLevel() : null;
    return lv ? !!(lv.rules[team] && lv.rules[team].block[kind + ':' + id]) : isBlocked(team, kind, id);
  }
  /** Robô indisponível para a interface: tropa ou arma bloqueada. Sem variante informada, a classe só conta como bloqueada se todas as armas dela estiverem. Limite de quantidade não conta (é temporário). */
  function robotLocked(team, cls, variant) {
    if (unavailable(team, 'troop', cls)) return true;
    const vs = CONFIG.classes[cls].variants;
    if (vs && !variant) return Object.keys(vs).every(v => unavailable(team, 'weapon', cls + '.' + v));
    return unavailable(team, 'weapon', weaponId(cls, variant));
  }
  function setForce(on) { force = !!on; touch(); }
  function reset() { base = session ? empty() : clone(packBase); save(); } // em sessão (nível/modo), padrão = tudo liberado

  // Regras locais (se existirem) substituem as do pacote por completo: "liberado" não é gravado, então não dá para mesclar.
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (raw && typeof raw === 'object') base = parse(raw, 'salvo'); }
  catch (e) { CONTENT.issues.push({ lvl: 'warn', id: 'rules', msg: 'JSON de regras ilegível; ignorado' }); }

  CONTENT.rules = { manualGlobal, setManualGlobal, unavailable, robotLocked, setForce, forced: () => force, isOff, validKey, setBlockMap, blockLocked, lockGen, touch, snapshot: () => clone(base), beginSession, endSession, inSession: () => !!session, isBlocked, maxOf, blockReason, setBlocked, setMax, only, reset, weaponId };
})();
