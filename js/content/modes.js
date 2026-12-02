'use strict';
/* ===================== CONTEÚDO: MODOS DE JOGO =====================
   Um modo agrupa níveis (próprios, listados ou associados, com ordem e política de progressão) e aplica,
   por cima de cada nível, restrições de disponibilidade, multiplicadores, economia, cronômetro da partida,
   condições extras de vitória/derrota e ondas de inimigos (modo defesa). Também define ícone, estado ativo
   e visibilidade na Central de Comando. Entra como camada 'mode' acima da camada 'level'. */
(function () {
  const KEY = 'batalha-automatos.modes.v1', SEL = 'batalha-automatos.mode.sel.v1', clone = o => JSON.parse(JSON.stringify(o));
  const VICT = { tower: null, survive: [5, 3600], kills: [1, 999] }, DEF = { tower: null, time: [5, 3600], losses: [1, 999] };
  const emptyRules = () => ({ player: { block: {}, max: {} }, enemy: { block: {}, max: {} } });
  const WAVES = { enabled: false, replaceAi: true, victory: 'clear', count: 5, first: 15, interval: 30, groups: [{ cls: 'sword', variant: null, n: 3 }], growthN: 1, growthHp: 10, growthDmg: 0 };
  const ICONS = ['swords', 'target', 'tower', 'robot', 'hourglass', 'skull', 'missile', 'shield', 'sword', 'radar', 'heal', 'coin', 'clock', 'impact']; // nomes de js/ui/icons.js
  let data = [], seq = 0, activeM = null, activeId = '', edit = null, pj = {}; // pj: versões originais vindas de pacotes (content/)
  const idx = id => data.findIndex(m => m.id === id), peek = id => data[idx(id)] || null;
  const normalize = r => {
    const m = Object.assign({ name: 'Modo', description: '', icon: 'swords', enabled: true, visible: true, levels: [], progression: 'levels', rules: emptyRules(), mult: {}, econ: {}, victory: null, defeat: null }, clone(r || {}));
    m.timer = Object.assign({ limit: null, onTimeout: 'defeat' }, clone((r && r.timer) || {}));
    m.waves = Object.assign(clone(WAVES), clone((r && r.waves) || {}));
    if (r && r.kind === 'custom' && r.progression === undefined) m.progression = 'free';
    delete m.kind; // legado: modos antigos tinham kind:'custom' separado; hoje todos usam o mesmo formato
    m.icon = ICONS.includes(m.icon) ? m.icon : 'swords';
    m.enabled = m.enabled !== false;
    m.visible = m.visible !== false;
    return m;
  };

  function validate(m) {
    const e = [], inr = CONTENT.inRange;
    if (typeof m.name !== 'string' || !m.name.trim() || m.name.length > 40) e.push('Nome obrigatório (até 40 caracteres).');
    if (typeof m.description !== 'string' || m.description.length > 300) e.push('Descrição de até 300 caracteres.');
    if (m.icon !== undefined && !ICONS.includes(m.icon)) e.push('Ícone inválido.');
    if (typeof m.enabled !== 'boolean' || typeof m.visible !== 'boolean') e.push('Estado ativo/visível inválido.');
    // IDs de níveis inexistentes são tolerados (o arquivo de modos carrega independente do de níveis); só o formato e a repetição contam
    if (!Array.isArray(m.levels) || m.levels.some(id => typeof id !== 'string') || new Set(m.levels).size !== m.levels.length) e.push('Lista de níveis inválida (formato ou repetidos).');
    if (!['levels', 'linear', 'free'].includes(m.progression)) e.push('Progressão inválida.');
    if (m.timer.limit !== null && !inr(m.timer.limit, [10, 7200])) e.push('Cronômetro: limite de 10 a 7200 segundos (vazio = sem limite).');
    if (!['defeat', 'victory', 'hp'].includes(m.timer.onTimeout)) e.push('Cronômetro: resultado ao esgotar inválido.');
    for (const t of TEAMS) {
      const r = m.rules && m.rules[t]; if (!r || typeof r.block !== 'object' || typeof r.max !== 'object') { e.push('Regras inválidas.'); break; }
      for (const k in r.block) { if (r.block[k] !== true || !CONTENT.rules.validKey(k)) e.push('Bloqueio desconhecido: ' + k); }
      for (const c in r.max) if (!CONFIG.classes[c] || !Number.isInteger(r.max[c]) || r.max[c] < 1 || r.max[c] > 99) e.push('Limite inválido: ' + c);
      const x = m.mult && m.mult[t]; if (x) for (const k in x) if (!['hp', 'dmg', 'speed'].includes(k) || !inr(x[k], [0.1, 10])) e.push('Multiplicador inválido (0,1 a 10): ' + t + '.' + k);
    }
    const LIM = { start: [0, 999], interval: [0.2, 60], amount: [1, 50], max: [1, 999] }; for (const k in m.econ) if (!LIM[k] || !inr(m.econ[k], LIM[k])) e.push('Economia inválida: ' + k);
    const cond = (c, T, nm) => { if (c === null) return; if (!c || !(c.type in T)) e.push(nm + ': tipo inválido.'); else if (T[c.type] && !inr(c.value, T[c.type])) e.push(`${nm}: valor deve ser de ${T[c.type][0]} a ${T[c.type][1]}.`); };
    cond(m.victory, VICT, 'Vitória adicional'); cond(m.defeat, DEF, 'Derrota adicional');
    const w = m.waves;
    if (typeof w.enabled !== 'boolean' || typeof w.replaceAi !== 'boolean' || !['clear', 'none'].includes(w.victory)) e.push('Ondas: configuração inválida.');
    if (!Number.isInteger(w.count) || w.count < 1 || w.count > 50) e.push('Ondas: quantidade de 1 a 50.');
    if (!inr(w.first, [0, 600]) || !inr(w.interval, [5, 600])) e.push('Ondas: primeira onda de 0 a 600 s e intervalo de 5 a 600 s.');
    if (!inr(w.growthN, [0, 10]) || !inr(w.growthHp, [0, 100]) || !inr(w.growthDmg, [0, 100])) e.push('Ondas: crescimento por onda fora do limite.');
    if (!Array.isArray(w.groups) || !w.groups.length || w.groups.length > 8 || w.groups.some(g => !g || !CONFIG.classes[g.cls] || !Number.isInteger(g.n) || g.n < 1 || g.n > 30 || (CONFIG.classes[g.cls].variants ? !(g.variant === null || g.variant in CONFIG.classes[g.cls].variants) : g.variant !== null))) e.push('Ondas: grupos de 1 a 8, tropa válida e quantidade de 1 a 30.');
    return e;
  }
  // Só é gravado o que difere dos pacotes (edições e modos novos), mais a ordem e os modos de pacote excluídos.
  const save = () => { CONTENT.levels.emit(); try { const s = PACKS.persistShape(data, pj); localStorage.setItem(KEY, JSON.stringify({ formatVersion: 2, seq, order: s.order, removed: s.removed, modes: s.items })); } catch (e) { } };
  // O contador (seq) nunca volta atrás: IDs de modos excluídos não são reaproveitados (níveis podem referenciá-los).
  const nextId = () => { seq = Math.max(seq, ...data.map(m => +String(m.id || '').replace(/^(?:md|cm)-/, '') || 0)) + 1; return 'md-' + seq; };
  function create(name) { const m = normalize({ id: nextId(), name: name || 'Modo ' + (data.length + 1) }); data.push(m); save(); return { ok: true, id: m.id }; }
  function duplicate(id) { const i = idx(id); if (i < 0) return { ok: false, errors: ['Modo inexistente.'] }; const c = clone(data[i]); c.id = nextId(); c.name = (c.name + ' (cópia)').slice(0, 40); data.splice(i + 1, 0, c); save(); return { ok: true, id: c.id }; }
  function set(id, path, value) {
    const i = idx(id); if (i < 0) return { ok: false, errors: ['Modo inexistente.'] };
    const c = clone(data[i]), p = path.split('.'), k = p.pop(); let o = c; for (const x of p) o = o[x] = o[x] || {};
    if (value === undefined) delete o[k]; else o[k] = value;
    const errors = validate(c); if (errors.length) return { ok: false, errors }; data[i] = c; save(); return { ok: true };
  }
  /** Exclui o modo. Com níveis exclusivos vinculados (categoria 'custom') exige opts.confirm (retorna needsConfirm + nomes). Os níveis NÃO são apagados. */
  function remove(id, opts) {
    const i = idx(id); if (i < 0) return { ok: false, errors: ['Modo inexistente.'] };
    const lv = CONTENT.levels.listBy('custom', id); if (lv.length && !(opts && opts.confirm)) return { ok: false, needsConfirm: true, levels: lv.map(l => l.name), errors: [] };
    if (edit && edit.id === id) endEdit(); data.splice(i, 1); if (selected() === id) select(''); save(); return { ok: true, orphaned: lv.length };
  }
  function move(id, d) { const i = idx(id), j = i + d; if (i < 0 || j < 0 || j >= data.length) return false; [data[i], data[j]] = [data[j], data[i]]; save(); return true; }

  /* ---- seleção do jogador e níveis do modo ---- */
  const selected = () => { let s = ''; try { s = localStorage.getItem(SEL) || ''; } catch (e) { } const m = peek(s); return m && m.enabled !== false ? s : ''; };
  function select(id) { try { localStorage.setItem(SEL, id || ''); } catch (e) { } }
  /** Níveis explícitos do modo (na ordem: listados no modo, exclusivos da categoria 'custom' e associados pelo painel do nível). */
  const explicitLevels = id => {
    const m = peek(id); if (!m) return [];
    const all = CONTENT.levels.brief(), ids = new Set(all.map(l => l.id)), out = [], seen = new Set();
    const add = lid => { if (ids.has(lid) && !seen.has(lid)) { seen.add(lid); out.push(lid); } };
    m.levels.forEach(add);
    all.filter(l => l.category.kind === 'custom' && l.category.ref === id).forEach(l => add(l.id));
    all.filter(l => (l.modes || []).includes(id)).forEach(l => add(l.id));
    return out;
  };
  /** Níveis do modo na Campanha: os explícitos ou, quando vazio, todos os níveis de campanha. */
  const levelsOf = id => {
    const all = CONTENT.levels.brief(), camp = all.filter(l => l.category.kind === 'campaign').map(l => l.id); if (!peek(id)) return camp;
    const out = explicitLevels(id);
    return out.length ? out : camp;
  };
  /** Modo efetivo para um nível: o modo global com os ajustes daquele nível (mescla profunda; listas e valores simples substituem). */
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const deepMerge = (a, b) => { for (const k in b) a[k] = isObj(b[k]) && isObj(a[k]) ? deepMerge(a[k], b[k]) : clone(b[k]); return a; };
  function effective(id, lv) { const m = peek(id); if (!m) return null; const o = lv && lv.modeOverrides && lv.modeOverrides[id]; return o ? deepMerge(clone(m), o) : clone(m); }
  const progression = id => (peek(id) || { progression: 'levels' }).progression;
  function summary(id) {
    const m = typeof id === 'object' ? id : peek(id); if (!m) return ''; const f = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), p = [];
    if (m.timer.limit !== null) p.push('⏱ ' + f(m.timer.limit)); if (m.waves.enabled) p.push(`🌊 ${m.waves.count} ondas`); p.push({ levels: 'progressão dos níveis', linear: 'campanha linear', free: 'níveis livres' }[m.progression]); return p.join(' · ');
  }

  /* ---- aplicação durante a partida ---- */
  function begin(modeId, lv) {
    activeId = modeId || ''; activeM = effective(activeId, lv); if (!activeM) return; // inclui os ajustes do nível
    CONTENT.pushLayer('mode', { rules: activeM.rules, mult: activeM.mult }); Object.assign(CONFIG.econ, activeM.econ); // economia global é restaurada por levels.stop()
  }
  function end() { CONTENT.popLayer('mode'); activeM = null; activeId = ''; }
  const aiSpawnOff = () => !!(activeM && activeM.waves.enabled && activeM.waves.replaceAi);
  function onNewWorld() { if (activeM) W.mode = { wave: 0, next: activeM.waves.enabled ? activeM.waves.first : Infinity }; }
  function spawnWave(k) {
    const w = activeM.waves, E = W.towers.enemy, sc = { hp: Math.pow(1 + w.growthHp / 100, k - 1), dmg: Math.pow(1 + w.growthDmg / 100, k - 1) }; let total = 0;
    for (const g of w.groups) {
      if (CONTENT.rules.blockReason('enemy', g.cls, g.variant) === 'blocked') { logOnce('wb' + g.cls, `Onda: "${CONFIG.classes[g.cls].short}" está bloqueado e não aparecerá.`, 'sys', 30); continue; }
      const prog = compiled(PROGS.enemy[g.cls]); if (!prog.valid) continue;
      for (let i = 0, n = Math.round(g.n + (k - 1) * w.growthN); i < n; i++) { spawnUnit(E, { cls: g.cls, variant: g.variant, prog, scale: sc }); total++; }
    }
    logEv(`Onda ${k}/${w.count}: ${total} inimigos`, 'sys');
  }
  /** Chamado a cada passo por levels.checkEnd: cronômetro, condições extras e ondas. */
  function step() {
    const m = activeM; if (!m || W.over) return; if (!W.mode) onNewWorld();
    const P = W.towers.player, E = W.towers.enemy, T = m.timer, v = m.victory, d = m.defeat, w = m.waves, S = W.mode;
    if (d && d.type === 'time' && W.time >= d.value) return endMatch('enemy', `DERROTA. Tempo limite de ${d.value}s esgotado.`);
    if (d && d.type === 'losses' && P.lost >= d.value) return endMatch('enemy', `DERROTA. ${d.value} robôs perdidos.`);
    if (T.limit !== null && W.time >= T.limit) { const win = T.onTimeout === 'victory' || (T.onTimeout === 'hp' && P.hp / P.maxHp > E.hp / E.maxHp); return endMatch(win ? 'player' : 'enemy', win ? 'VITÓRIA! O cronômetro terminou a seu favor.' : 'DERROTA. O cronômetro terminou.'); }
    if (v && v.type === 'survive' && W.time >= v.value) return endMatch('player', `VITÓRIA! Sobreviveu por ${v.value}s.`);
    if (v && v.type === 'kills' && E.lost >= v.value) return endMatch('player', `VITÓRIA! ${v.value} robôs inimigos derrotados.`);
    if (w.enabled) {
      if (S.wave < w.count && W.time >= S.next) { S.wave++; S.next = W.time + w.interval; spawnWave(S.wave); }
      if (w.victory === 'clear' && S.wave >= w.count && !W.units.some(u => u.alive && u.team === 'enemy')) return endMatch('player', 'VITÓRIA! Todas as ondas foram derrotadas.');
    }
  }
  function hud() {
    const m = activeM; if (!m || !W) return null; const S = W.mode || { wave: 0, next: Infinity }, w = m.waves;
    return { clock: m.timer.limit !== null ? Math.max(0, m.timer.limit - W.time) : null, name: m.name, text: w.enabled ? `Onda ${S.wave}/${w.count}` + (S.wave < w.count ? ` · próxima em ${Math.max(0, Math.ceil(S.next - W.time))}s` : '') : '' };
  }

  /* ---- edição das regras de disponibilidade do modo (usa a aba Disponibilidade) ---- */
  function beginEdit(id) { const m = peek(id); if (!m) return { ok: false, errors: ['Modo inexistente.'] }; CONTENT.levels.stop(); CONTENT.levels.endEdit(); endEdit(); CONTENT.rules.beginSession(m.rules, r => set(id, 'rules', r)); edit = { id }; return { ok: true }; }
  function endEdit() { if (edit) { CONTENT.rules.endSession(); edit = null; } }

  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(KEY) || 'null') || {}; if (typeof raw !== 'object' || Array.isArray(raw)) raw = {}; } catch (e) { raw = {}; CONTENT.issues.push({ lvl: 'warn', id: 'modes', msg: 'JSON de modos ilegível; ignorado' }); }
  if (Number.isInteger(raw.seq)) seq = raw.seq;
  { const m = PACKS.mergeList('modes', { items: raw.modes, order: raw.order, removed: raw.removed }, normalize); pj = m.pj; data = m.list; }
  // a validação referencia níveis, que carregam depois deste arquivo: ocorre em CONTENT.modes.revalidate()
  const revalidate = () => {
    const bad = new Set(); data = data.filter(m => { const e = validate(m); if (e.length) { CONTENT.issues.push({ lvl: 'warn', id: m.id, msg: 'modo inválido ignorado: ' + e[0] }); bad.add(m.id); } return !e.length; });
    for (const id of bad) if (pj[id]) { const n = normalize(pj[id].item); if (!validate(n).length) { data.push(n); CONTENT.issues.push({ lvl: 'warn', id, msg: 'edição local inválida; usando a versão do arquivo' }); } }
  };

  /* ---- importação / versões (usadas pela aba Conteúdo do Modo Desenvolvedor) ---- */
  const errsOf = (list, ids) => { const by = {}; for (const m of list) if (ids.has(m.id)) { const e = validate(m); if (e.length) by[m.id] = e; } return by; };
  /** Importa modos completos. Existentes só são substituídos se estiverem em replaceIds (confirmação do usuário). dry=true só valida. */
  function importMany(items, replaceIds, dry) {
    const next = data.slice(), touched = new Set();
    for (const it of items) { const n = normalize(it), i = next.findIndex(m => m.id === n.id); if (i >= 0) { if (!replaceIds.has(n.id)) continue; next[i] = n; } else next.push(n); touched.add(n.id); }
    const by = errsOf(next, touched), errors = Object.entries(by).flatMap(([id, e]) => e.map(x => id + ': ' + x));
    if (errors.length || dry) return { ok: !errors.length, errors, errorsById: by };
    endEdit(); data = next; save(); return { ok: true, errors: [], errorsById: {}, count: touched.size };
  }
  function replaceAll(items) {
    const next = items.map(normalize), by = errsOf(next, new Set(next.map(m => m.id))), errors = Object.entries(by).flatMap(([id, e]) => e.map(x => id + ': ' + x));
    if (errors.length) return { ok: false, errors }; endEdit(); data = next; save(); return { ok: true, errors: [] };
  }
  function restorePack(id) {
    const p = pj[id]; if (!p) return { ok: false, errors: ['Este modo não vem de um arquivo.'] }; if (edit && edit.id === id) endEdit();
    const n = normalize(p.item), i = idx(id); if (i >= 0) data[i] = n; else data.push(n); save(); return { ok: true };
  }
  const origin = id => { const m = peek(id); return m ? PACKS.status(m, pj) : null; };

  revalidate();
  CONTENT.modes = { importMany, replaceAll, restorePack, origin, effective, revalidate, peek, activeMode: () => activeM, activeId: () => activeId, list: () => clone(data), brief: () => data.filter(m => m.enabled !== false).map(m => ({ id: m.id, name: m.name, description: m.description, icon: m.icon, visible: m.visible })), ICONS, get: id => { const m = peek(id); return m ? clone(m) : null; },
    create, duplicate, set, remove, move, validate, selected, select, explicitLevels, levelsOf, progression, summary, begin, end, aiSpawnOff, onNewWorld, step, hud, beginEdit, endEdit, editing: () => edit && clone(edit),
    contextId: () => CONTENT.levels.active() ? activeId : selected() };
})();
