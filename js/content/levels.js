'use strict';
/* ===================== CONTEÚDO: NÍVEIS =====================
   Cada nível é independente: tem o próprio mapa, regras de disponibilidade, multiplicadores de
   robôs, economia, vida das torres e condições de vitória/derrota. Ao iniciar um nível, o mapa
   e a economia globais são guardados e restaurados em stop(); as regras e multiplicadores entram
   como camada ('level') em CONTENT. Destruir a torre inimiga sempre vence e perder a própria
   torre sempre derrota; as condições do nível são ADICIONAIS. */
(function () {
  const KEY = 'batalha-automatos.levels.v1', clone = o => JSON.parse(JSON.stringify(o));
  const LIM = { start: [0, 999], interval: [0.2, 60], amount: [1, 50], max: [1, 999] };
  const VICT = { tower: null, survive: [5, 3600], kills: [1, 999] }, DEF = { tower: null, time: [5, 3600], losses: [1, 999] };
  /* ---- Categoria (contexto de jogo) do nível ----
     kind: 'campaign' (progressão estruturada) | 'free' (Modo Livre) | 'custom' (Modo Personalizado) | 'event' (Evento).
     ref: ID da definição à qual o nível pertence. null em 'campaign' e 'free'; obrigatório em 'custom' e 'event'.
     Limitação: as definições de modos personalizados e eventos ainda não existem (etapas posteriores); por isso o ref é só
     validado quanto ao formato, e referências sem definição correspondente são toleradas (como já ocorre com modos/níveis removidos).
     Nível sem o campo (conteúdo anterior a esta estrutura) é migrado em memória para 'campaign', sem reescrever arquivos. */
  const CATEGORIES = { campaign: 'Campanha', free: 'Modo Livre', custom: 'Modo específico', event: 'Evento' }, NEEDS_REF = { custom: true, event: true };
  const normCat = c => c && typeof c === 'object' && !Array.isArray(c) ? { kind: c.kind, ref: c.ref === undefined ? null : c.ref } : { kind: 'campaign', ref: null };
  function catErrors(c) {
    if (!c || typeof c !== 'object' || !Object.prototype.hasOwnProperty.call(CATEGORIES, c.kind)) return ['Categoria do nível inválida.'];
    if (NEEDS_REF[c.kind]) return typeof c.ref === 'string' && c.ref.trim() && c.ref.length <= 60 ? [] : ['Categoria "' + CATEGORIES[c.kind] + '" exige a seleção do conteúdo associado.'];
    return c.ref === null ? [] : ['Categoria "' + CATEGORIES[c.kind] + '" não admite conteúdo associado.'];
  }
  /** Vínculo NOVO com um modo: o modo precisa existir. Não se aplica a níveis já vinculados (inclusive órfãos de modo excluído):
      esses são tolerados até serem movidos, e importações não são bloqueadas (o modo pode vir em outro pacote). */
  function linkErrors(c, old) {
    if (!c || c.kind !== 'custom' || (old && old.kind === 'custom' && old.ref === c.ref)) return [];
    return CONTENT.modes && CONTENT.modes.peek && CONTENT.modes.peek(c.ref) ? [] : ['O modo selecionado não existe.'];
  }
  const emptyRules = () => ({ player: { block: {}, max: {} }, enemy: { block: {}, max: {} } });
  // Economia global de referência: valores do código/pacote/local no carregamento. Ajustes do painel Economia (teste) e edições de nível NUNCA a alteram.
  const BASE_ECON = clone(CONFIG.econ), ECON_KEYS = ['start', 'interval', 'amount', 'max'], stateSubs = [], emitState = () => { CONTENT.rules.touch(); stateSubs.forEach(f => { try { f(); } catch (e) { } }); };
  let data = { firstId: null, seq: 0, levels: [] }, active = null, edit = null, pj = {}; // pj: versões originais vindas de pacotes (content/)

  const normalize = r => { const l = Object.assign({ name: 'Nível', category: null, description: '', difficulty: 1, rules: emptyRules(), mult: {}, stats: {}, ai: null, playerAi: { enabled: false, ai: null }, manualProd: true, modes: [], modeOverrides: {}, econ: {}, towerHp: {}, victory: { type: 'tower' }, defeat: { type: 'tower' }, unlock: { after: null }, next: null }, clone(r)); l.campaign = CAMPAIGN.normalize(l.campaign); l.category = normCat(l.category); return l; }; // campanha de missões: cada nível tem a sua cópia
  const idx = id => data.levels.findIndex(l => l.id === id);
  const get = id => { const l = data.levels[idx(id)]; return l ? clone(l) : null; };

  function validate(lv) {
    const e = [], inr = CONTENT.inRange, ids = data.levels.map(l => l.id);
    if (typeof lv.name !== 'string' || !lv.name.trim() || lv.name.length > 40) e.push('Nome obrigatório (até 40 caracteres).');
    if (typeof lv.description !== 'string' || lv.description.length > 300) e.push('Descrição de até 300 caracteres.');
    if (!Number.isInteger(lv.difficulty) || lv.difficulty < 1 || lv.difficulty > 5) e.push('Dificuldade deve ser de 1 a 5.');
    catErrors(lv.category).forEach(x => e.push(x));
    if (typeof lv.manualProd !== 'boolean') e.push('Produção manual da torre inválida (sim/não).');
    CONTENT.map.validate(lv.map).forEach(x => e.push('Mapa: ' + x));
    for (const t of TEAMS) {
      const r = lv.rules && lv.rules[t]; if (!r || typeof r.block !== 'object' || typeof r.max !== 'object') { e.push('Regras inválidas.'); break; }
      for (const k in r.block) { if (r.block[k] !== true || !CONTENT.rules.validKey(k)) e.push('Bloqueio desconhecido: ' + k); }
      for (const c in r.max) if (!CONFIG.classes[c] || !Number.isInteger(r.max[c]) || r.max[c] < 1 || r.max[c] > 99) e.push('Limite inválido: ' + c);
      const m = lv.mult && lv.mult[t]; if (m) for (const k in m) if (!['hp', 'dmg', 'speed'].includes(k) || !inr(m[k], [0.1, 10])) e.push('Multiplicador inválido (0,1 a 10): ' + t + '.' + k);
    }
    for (const t in lv.stats || {}) {
      if (!TEAMS.includes(t)) { e.push('Atributos: time inválido.'); continue; }
      for (const key in lv.stats[t]) { const [kind, id] = key.split(':'), ent = CONTENT.get(kind, id); if (!ent) { e.push('Atributos: entidade desconhecida ' + key); continue; }
        for (const f in lv.stats[t][key]) { const r = CONTENT.fieldNames(kind, id).includes(f) && CONTENT.rangeOf(kind, id, f);
          if (!r || (kind === 'tower' && f === 'radius') || CONTENT.getField(ent.def(), f) === undefined) e.push(`Atributos: campo inválido ${key}.${f}`);
          else if (!inr(lv.stats[t][key][f], r)) e.push(`Atributos: ${key}.${f} fora do limite ${r[0]}–${r[1]}.`); } }
    }
    if (lv.ai !== null && lv.ai !== undefined && (!lv.ai || lv.ai.format !== 'batalha-automatos' || !lv.ai.programs || typeof lv.ai.programs.enemy !== 'object')) e.push('IA do nível inválida.');
    const pa = lv.playerAi; if (!pa || typeof pa !== 'object' || typeof pa.enabled !== 'boolean' || (pa.ai !== null && !(pa.ai && pa.ai.format === 'batalha-automatos' && pa.ai.programs && typeof pa.ai.programs.player === 'object'))) e.push('IA dos robôs do jogador inválida.');
    // Modos associados a este nível e ajustes feitos só aqui (os modos em si ficam no arquivo de modos; IDs sem modo correspondente são tolerados)
    if (!Array.isArray(lv.modes) || lv.modes.some(x => typeof x !== 'string') || new Set(lv.modes).size !== lv.modes.length) e.push('Lista de modos do nível inválida.');
    const mo = lv.modeOverrides;
    if (!mo || typeof mo !== 'object' || Array.isArray(mo)) e.push('Ajustes de modo inválidos.');
    else for (const k in mo) {
      const o = mo[k]; if (!o || typeof o !== 'object' || Array.isArray(o) || Object.keys(o).some(x => !['timer', 'mult', 'econ', 'waves'].includes(x))) { e.push('Ajustes do modo ' + k + ' inválidos.'); continue; }
      const gm = CONTENT.modes && CONTENT.modes.peek(k); if (gm) CONTENT.modes.validate(CONTENT.modes.effective(k, lv)).forEach(x => e.push(`Ajuste do modo "${gm.name}": ${x}`));
    }
    for (const k in lv.econ) if (k === 'generate' ? typeof lv.econ[k] !== 'boolean' : (!LIM[k] || !inr(lv.econ[k], LIM[k]))) e.push('Economia inválida: ' + k); // 'generate' é booleano; os demais são numéricos
    for (const t in lv.towerHp) if (!TEAMS.includes(t) || !inr(lv.towerHp[t], [50, 5000])) e.push('Vida de torre inválida (50 a 5000).');
    const cond = (c, T, nm) => { if (!c || !(c.type in T)) e.push(nm + ': tipo inválido.'); else if (T[c.type] && !inr(c.value, T[c.type])) e.push(`${nm}: valor deve ser de ${T[c.type][0]} a ${T[c.type][1]}.`); };
    cond(lv.victory, VICT, 'Vitória'); cond(lv.defeat, DEF, 'Derrota');
    if (lv.unlock.after !== null && !ids.includes(lv.unlock.after)) e.push('Nível de desbloqueio inexistente.');
    for (let cur = lv.unlock.after, seen = new Set([lv.id]); cur; cur = (data.levels[idx(cur)] || { unlock: {} }).unlock.after) { if (seen.has(cur)) { e.push('Desbloqueio circular entre níveis.'); break; } seen.add(cur); }
    if (lv.next !== null && (!ids.includes(lv.next) || lv.next === lv.id)) e.push('Próximo nível inválido.');
    // Campanha de missões: estrutura sempre; coerência do fluxo (saídas, referências, ciclos) só com a campanha ativada.
    if (lv.campaign !== undefined) CAMPAIGN.validate(lv.campaign, { spawnIds: lv.map && Array.isArray(lv.map.spawns) ? lv.map.spawns.map(p => p && p.id) : [], obstacles: lv.map && Array.isArray(lv.map.obstacles) ? lv.map.obstacles.length : 0, arena: lv.map && lv.map.arena && Number.isFinite(lv.map.arena.w) && Number.isFinite(lv.map.arena.h) ? lv.map.arena : CONFIG.arenaDef }).forEach(x => e.push('Campanha: ' + x));
    return e;
  }
  const subs = [], emit = () => { CONTENT.rules.touch(); subs.forEach(f => f()); }; // quem quiser ser avisado de mudanças (menu de níveis)
  // Só é gravado o que difere dos pacotes (edições e níveis novos), mais a ordem e os níveis de pacote excluídos.
  const save = () => { emit(); try { const s = PACKS.persistShape(data.levels, pj); localStorage.setItem(KEY, JSON.stringify({ formatVersion: 2, firstId: data.firstId, seq: data.seq, order: s.order, removed: s.removed, levels: s.items })); } catch (e) { } };
  // O contador (seq) nunca volta atrás: IDs de níveis excluídos não são reaproveitados (modos podem referenciá-los).
  const nextId = () => { data.seq = Math.max(data.seq, ...data.levels.map(l => +l.id.slice(3) || 0)) + 1; return 'lv-' + data.seq; };

  function create(name, category) {
    if (edit) return { ok: false, errors: ['Conclua a edição de mapa/regras do nível antes.'] };
    const cat = normCat(category), ce = catErrors(cat).concat(linkErrors(cat, null)); if (ce.length) return { ok: false, errors: ce }; // sem categoria informada: campanha (comportamento anterior)
    const lv = normalize({ id: nextId(), category: cat, name: name || 'Nível ' + (data.levels.length + 1), map: CONTENT.map.snapshot(), econ: Object.fromEntries(ECON_KEYS.map(k => [k, BASE_ECON[k]])) });
    data.levels.push(lv); if (!data.firstId && lv.category.kind === 'campaign') data.firstId = lv.id; save(); return { ok: true, id: lv.id }; // o "primeiro nível" só se aplica à campanha
  }
  /** Duplica preservando todas as configurações (inclusive a categoria). category opcional: classifica só a cópia; o original não muda. */
  function duplicate(id, category) {
    const i = idx(id); if (i < 0) return { ok: false, errors: ['Nível inexistente.'] };
    const c = clone(data.levels[i]); if (category) { c.category = normCat(category); const ce = catErrors(c.category).concat(linkErrors(c.category, data.levels[i].category)); if (ce.length) return { ok: false, errors: ce }; } c.id = nextId(); c.name = (c.name + ' (cópia)').slice(0, 40); c.unlock = { after: null }; c.next = null;
    data.levels.splice(i + 1, 0, c); save(); return { ok: true, id: c.id };
  }
  /** Altera um campo por caminho ('econ.start', 'mult.enemy.hp', 'map'...). value undefined remove a chave. */
  function set(id, path, value) {
    const i = idx(id); if (i < 0) return { ok: false, errors: ['Nível inexistente.'] };
    const c = clone(data.levels[i]), p = path.split('.'), k = p.pop(), chain = [c]; let o = c;
    for (const x of p) { o = o[x] = o[x] || {}; chain.push(o); }
    // ao remover um ajuste de modo, apaga também os objetos que ficaram vazios (a raiz modeOverrides permanece)
    if (value === undefined) { delete o[k]; if (path.startsWith('modeOverrides.')) for (let j = p.length; j >= 2 && !Object.keys(chain[j]).length; j--) delete chain[j - 1][p[j - 1]]; } else o[k] = value;
    const errors = validate(c).concat(path === 'category' ? linkErrors(c.category, data.levels[i].category) : []); if (errors.length) return { ok: false, errors };
    data.levels[i] = c; save(); if (id === active && path.startsWith('econ')) reapplyEcon(); return { ok: true };
  }
  /** Economia efetiva em execução: global de referência < economia do nível < economia do modo (nada disso toca BASE_ECON). */
  function reapplyEcon() { const lv = activeLevel(); if (!lv) return; Object.assign(CONFIG.econ, BASE_ECON, lv.econ); const m = CONTENT.modes.activeMode(); if (m) Object.assign(CONFIG.econ, m.econ); }
  /** Grava um valor de economia NO NÍVEL EM EXECUÇÃO (e aplica na hora). Usado pelo painel Economia. */
  const setEcon = (k, v) => active ? set(active, 'econ.' + k, v) : { ok: false, errors: ['Nenhum nível em execução.'] };
  /** Atributo de um nível por time/entidade ('troop:sniper', 'weapon:gun.pistol', 'tower:tower', 'weapon:towerGun'). value undefined = voltar ao global. */
  function setStat(id, team, key, field, value) {
    const i = idx(id); if (i < 0) return { ok: false, errors: ['Nível inexistente.'] };
    const c = clone(data.levels[i]); c.stats = c.stats || {}; const t = c.stats[team] = c.stats[team] || {}, k = t[key] = t[key] || {};
    if (value === undefined) delete k[field]; else k[field] = value;
    if (!Object.keys(k).length) delete t[key]; if (!Object.keys(t).length) delete c.stats[team];
    const errors = validate(c); if (errors.length) return { ok: false, errors }; data.levels[i] = c; save(); return { ok: true };
  }
  /* ---- IA própria do nível: fluxogramas do adversário (formato exportData) ---- */
  let swapped = null; // PROGS global original enquanto a IA do nível está ativa ou em edição
  const exportEnemy = P => exportData({ player: {}, enemy: P.enemy });
  const globalProgs = () => swapped || PROGS;
  function createAi(id, fromId) {
    const src = fromId ? (data.levels[idx(fromId)] || {}).ai : exportEnemy(globalProgs());
    return src ? set(id, 'ai', clone(src)) : { ok: false, errors: ['O nível de origem não tem IA própria.'] };
  }
  const clearAi = id => set(id, 'ai', null);
  const exportPlayer = P => exportData({ player: P.player, enemy: {} });
  /** IA predefinida dos robôs do jogador (só vale com playerAi.enabled). Nasce do modelo padrão do jogo (defaultAll), pois a IA do jogador começa vazia;
      nunca é cópia da IA do jogador, que jamais é alterada. */
  function createPlayerAi(id) { return set(id, 'playerAi.ai', clone(exportPlayer(defaultAll()))); }
  const saveAi = () => { if (!edit) return; if (edit.kind === 'ai') set(edit.id, 'ai', exportEnemy(PROGS)); else if (edit.kind === 'playerAi') set(edit.id, 'playerAi.ai', exportPlayer(PROGS)); };
  /** Usa os parâmetros globais de um modo como base deste nível: copia multiplicadores, economia, disponibilidade e
      condições extras para o próprio nível (que passa a ser independente do modo) e associa o nível ao modo.
      O modo em si não é alterado. Cronômetro vira derrota por tempo/vitória por sobrevivência quando possível; ondas ficam no modo. */
  function applyModeBase(id, modeId) {
    const i = idx(id), m = CONTENT.modes.peek(modeId); if (i < 0 || !m) return { ok: false, errors: ['Nível ou modo inexistente.'] };
    const c = clone(data.levels[i]), done = [];
    for (const t of TEAMS) {
      if (m.mult[t] && Object.keys(m.mult[t]).length) { c.mult[t] = Object.assign({}, c.mult[t], clone(m.mult[t])); done.push('multiplicadores'); }
      if (Object.keys(m.rules[t].block).length || Object.keys(m.rules[t].max).length) { Object.assign(c.rules[t].block, m.rules[t].block); Object.assign(c.rules[t].max, m.rules[t].max); done.push('disponibilidade'); }
    }
    if (Object.keys(m.econ).length) { Object.assign(c.econ, m.econ); done.push('economia'); }
    if (m.victory) { c.victory = clone(m.victory); done.push('vitória adicional'); }
    if (m.defeat) { c.defeat = clone(m.defeat); done.push('derrota adicional'); }
    const T = m.timer;
    if (T.limit !== null && T.limit <= 3600) {
      if (T.onTimeout === 'defeat' && !m.defeat) { c.defeat = { type: 'time', value: T.limit }; done.push('cronômetro como derrota por tempo'); }
      else if (T.onTimeout === 'victory' && !m.victory) { c.victory = { type: 'survive', value: T.limit }; done.push('cronômetro como vitória por sobrevivência'); }
    }
    if (!c.modes.includes(modeId)) c.modes.push(modeId);
    const errors = validate(c); if (errors.length) return { ok: false, errors };
    data.levels[i] = c; save();
    return { ok: true, copied: [...new Set(done)], note: m.waves.enabled ? 'As ondas continuam no modo (nível associado a ele).' : '' };
  }
  /** Pendências ao tirar um nível da campanha: o que ficaria sem efeito fora dela. Nada é apagado; os dados permanecem gravados no nível. */
  function categoryWarnings(id, to) {
    const lv = peek(id), w = [], from = lv.category.kind; if (from === to.kind && lv.category.ref === to.ref) return w;
    if (from === 'campaign' && to.kind !== 'campaign') {
      const refs = data.levels.filter(l => l.id !== id && (l.unlock.after === id || l.next === id)).map(l => l.name);
      if (refs.length) w.push('Outros níveis da campanha dependem deste (desbloqueio/próximo): ' + refs.join(', ') + '. Eles passam a ignorar a referência.');
      if (lv.unlock.after || lv.next) w.push('As ligações de progressão (desbloqueado após / próximo nível) deste nível ficam gravadas, mas só valem na campanha.');
      if (lv.campaign && lv.campaign.enabled) w.push('As missões da campanha deste nível ficam gravadas, mas só são cobradas na campanha.');
      const P = CONTENT.progress, ms = [''].concat(CONTENT.modes.brief().map(m => m.id));
      if (P && ms.some(m => P.isCompleted(id, m))) w.push('O nível tem progresso de campanha registrado; o registro é mantido, mas deixa de ser atualizado.');
    }
    if (from !== 'campaign' && to.kind === 'campaign') w.push('O nível passará a fazer parte da progressão da campanha (sem ligações de desbloqueio, ficará disponível desde o início).');
    if ((lv.modes && lv.modes.length) || CONTENT.modes.brief().some(m => (CONTENT.modes.peek(m.id).levels || []).includes(id))) w.push('O nível está associado a modos de jogo (aba Modos); as associações são mantidas.');
    return w;
  }
  /** Altera a categoria do nível. Com pendências, exige opts.confirm = true (retorna needsConfirm e a lista em warnings). Não apaga configurações. */
  function setCategory(id, kind, ref, opts) {
    const i = idx(id); if (i < 0) return { ok: false, errors: ['Nível inexistente.'] };
    const to = normCat({ kind, ref: ref === undefined ? null : ref }), ce = catErrors(to); if (ce.length) return { ok: false, errors: ce };
    const warnings = categoryWarnings(id, to);
    if (warnings.length && !(opts && opts.confirm)) return { ok: false, needsConfirm: true, warnings, errors: [] };
    if (active === id) stop(); // a partida em curso usa o contexto antigo (progresso/registro)
    const r = set(id, 'category', to); return r.ok ? { ok: true, warnings } : r;
  }
  function remove(id) {
    const i = idx(id); if (i < 0) return false; if (active === id) stop(); if (edit && edit.id === id) endEdit();
    data.levels.splice(i, 1); for (const l of data.levels) { if (l.next === id) l.next = null; if (l.unlock.after === id) l.unlock.after = null; }
    if (data.firstId === id) data.firstId = data.levels[0] ? data.levels[0].id : null; save(); return true;
  }
  /** scoped = true: troca de lugar com o vizinho da MESMA categoria (e mesmo conteúdo associado), pulando níveis de outras categorias; a ordem relativa entre elas não muda. */
  function move(id, d, scoped) { const i = idx(id); let j = i + d; if (i < 0) return false;
    if (scoped) { const c = data.levels[i].category; while (j >= 0 && j < data.levels.length && !(data.levels[j].category.kind === c.kind && data.levels[j].category.ref === c.ref)) j += d; }
    if (j < 0 || j >= data.levels.length) return false; [data.levels[i], data.levels[j]] = [data.levels[j], data.levels[i]]; save(); return true; }
  /** Campanha linear: cada nível desbloqueia após vencer o anterior e aponta para o seguinte. */
  function chain() { const c = data.levels.filter(l => l.category.kind === 'campaign'); c.forEach((l, i) => { l.unlock.after = i ? c[i - 1].id : null; l.next = c[i + 1] ? c[i + 1].id : null; }); save(); } // só níveis de campanha
  function setFirst(id) { if (idx(id) < 0 || data.levels[idx(id)].category.kind !== 'campaign') return false; data.firstId = id; save(); return true; }

  /* ---- jogar um nível ---- */
  let saved = null, recording = false; // recording: vitórias contam no progresso do jogador (não nos testes do desenvolvedor)
  /** Regras completas do nível: o que não está bloqueado fica liberado e o que não tem limite fica sem limite,
      mesmo que as regras globais digam o contrário (níveis independentes do global). */
  const fullRules = r => { const o = {}; for (const t of TEAMS) { o[t] = { block: {}, max: {} };
    for (const e of CONTENT.list('troop')) { o[t].block['troop:' + e.id] = !!r[t].block['troop:' + e.id]; o[t].max[e.id] = r[t].max[e.id] ?? null; }
    for (const e of CONTENT.list('weapon')) o[t].block['weapon:' + e.id] = !!r[t].block['weapon:' + e.id];
    if (typeof BLOCKS !== 'undefined') for (const k in BLOCKS) if (k !== 'start') o[t].block['block:' + k] = !!r[t].block['block:' + k]; // blocos de programação: sempre explícitos, independentes do global
  } return o; };
  const layerFor = lv => ({ rules: fullRules(lv.rules), mult: lv.mult, stats: lv.stats });
  function start(id, opts) {
    const lv = data.levels[idx(id)]; if (!lv) return { ok: false, errors: ['Nível inexistente.'] };
    const errors = validate(lv); if (errors.length) return { ok: false, errors };
    stop(); endEdit(); CONTENT.modes.endEdit(); recording = !!(opts && opts.record) && lv.category.kind === 'campaign'; // partidas de outras categorias nunca gravam o progresso da campanha
    // IA: global -> IA dos inimigos do nível -> IA predefinida dos robôs do jogador (só se ativada). Importar cria cópias: as IAs originais nunca são alteradas.
    let P = null, warns = [];
    for (const src of [lv.ai, lv.playerAi.enabled ? lv.playerAi.ai : null]) if (src) { const r = importData(src, P || PROGS); if (!r.P) return { ok: false, errors: r.errors }; P = r.P; warns = warns.concat(r.warnings); }
    saved = { map: CONTENT.map.snapshot(), econ: clone(CONFIG.econ) };
    // Durante a execução, mapa e disponibilidade são editados "em sessão": tudo que o desenvolvedor salvar vai para ESTE nível, nunca para o global.
    const m = CONTENT.map.beginSession(lv.map, mm => set(id, 'map', mm)); if (!m.ok) { saved = null; return { ok: false, errors: m.errors }; }
    Object.assign(CONFIG.econ, BASE_ECON, lv.econ);
    if (P) { swapped = PROGS; PROGS = P; }
    CONTENT.pushLayer('level', layerFor(lv));
    CONTENT.rules.beginSession(lv.rules, r => { const x = set(id, 'rules', r), cur = activeLevel(), l = CONTENT.layers.find(y => y.name === 'level'); if (x.ok && cur && l) l.data = layerFor(cur); return x; }); // atualiza a camada no lugar (preserva a ordem nível < modo)
    active = id; CONTENT.modes.begin(opts && opts.mode, lv); emitState(); return { ok: true, warnings: warns };
  }
  function stop() { if (!active) return; CONTENT.campaign.onStop(active); recording = false; // a campanha precisa do modo e da gravação ainda ativos
    CONTENT.modes.end(); CONTENT.popLayer('level'); CONTENT.rules.endSession(); CONTENT.map.endSession(); if (swapped) { PROGS = swapped; swapped = null; } Object.assign(CONFIG.econ, saved.econ); CONTENT.map.apply(saved.map); active = null; saved = null; emitState(); }
  const activeLevel = () => active ? data.levels[idx(active)] : null;
  /** A produção manual (clique na Torre aliada) vale? Só um nível em execução pode desativá-la; partida livre sempre permite. */
  const manualProd = () => { const ov = CONTENT.campaign && CONTENT.campaign.manualOverride(); if (ov !== null && ov !== undefined) return ov; /* bloco de disponibilidade da campanha */ const lv = activeLevel(); return lv ? lv.manualProd !== false : CONTENT.rules.manualGlobal(); };
  /** Nível cujas regras definem a disponibilidade de blocos fora de partida: o da IA predefinida em edição ou o atual da campanha (null = sem nível). */
  function contextLevel() { if (edit && edit.kind === 'playerAi') return peek(edit.id); const c = CONTENT.progress && CONTENT.progress.current(); return c ? peek(c) : null; }

  /** Chamado por newWorld: vida das torres do nível. */
  function onNewWorld() { const lv = activeLevel(), el = lv || (edit && edit.kind === 'map' ? peek(edit.id) : null); // na edição do mapa de um nível, a arena já nasce com a vida das torres dele
    if (el) for (const t in el.towerHp) W.towers[t].hp = W.towers[t].maxHp = el.towerHp[t]; if (lv) CONTENT.modes.onNewWorld(); CONTENT.campaign.begin(lv); }
  /** Chamado por endMatch: registra a vitória no progresso quando o nível foi iniciado pelo jogador. */
  function onEnd(winner) { if (recording && active && winner === 'player') { const s = CONTENT.campaign.stars(); CONTENT.progress.complete(active, W.time, CONTENT.modes.activeId(), s ? s.got : undefined); } CONTENT.campaign.onEnd(winner); }
  /** Chamado a cada passo: condições adicionais de vitória/derrota (a derrota é verificada primeiro). */
  function checkEnd() {
    const lv = activeLevel(); if (!lv || W.over) return; const P = W.towers.player, E = W.towers.enemy, v = lv.victory, d = lv.defeat;
    if (d.type === 'time' && W.time >= d.value) return endMatch('enemy', `DERROTA. Tempo limite de ${d.value}s esgotado.`);
    if (d.type === 'losses' && P.lost >= d.value) return endMatch('enemy', `DERROTA. ${d.value} robôs perdidos.`);
    if (v.type === 'survive' && W.time >= v.value) return endMatch('player', `VITÓRIA! Sobreviveu por ${v.value}s.`);
    if (v.type === 'kills' && E.lost >= v.value) return endMatch('player', `VITÓRIA! ${v.value} robôs inimigos derrotados.`);
    CONTENT.modes.step(); // cronômetro, condições extras e ondas do modo
  }

  /* ---- edição do mapa/regras do nível (os salvamentos vão para o nível, não para o global) ---- */
  let editEcon = null;
  function beginEdit(id, kind) {
    const lv = data.levels[idx(id)]; if (!lv) return { ok: false, errors: ['Nível inexistente.'] };
    stop(); endEdit(); CONTENT.modes.endEdit();
    if (kind === 'map') { const r = CONTENT.map.beginSession(lv.map, m => set(id, 'map', m)); if (!r.ok) return r; editEcon = clone(CONFIG.econ); Object.assign(CONFIG.econ, BASE_ECON, lv.econ); } // economia do nível visível durante a edição do mapa
    else if (kind === 'ai') {
      if (!lv.ai) return { ok: false, errors: ['Este nível não tem IA própria: crie ou copie uma primeiro.'] };
      const r = importData(lv.ai, PROGS); if (!r.P) return { ok: false, errors: r.errors }; swapped = PROGS; PROGS = r.P;
    } else if (kind === 'playerAi') {
      if (!lv.playerAi.ai) return { ok: false, errors: ['Crie a IA predefinida dos robôs do jogador primeiro.'] };
      const r = importData(lv.playerAi.ai, PROGS); if (!r.P) return { ok: false, errors: r.errors }; swapped = PROGS; PROGS = r.P;
    } else CONTENT.rules.beginSession(lv.rules, r => set(id, 'rules', r));
    edit = { id, kind }; emitState(); return { ok: true };
  }
  function endEdit() { if (!edit) return; if (edit.kind === 'map') { CONTENT.map.endSession(); if (editEcon) { Object.assign(CONFIG.econ, editEcon); editEcon = null; } } else if (edit.kind === 'ai' || edit.kind === 'playerAi') { PROGS = swapped; swapped = null; } else CONTENT.rules.endSession(); edit = null; emitState(); }

  /* ---- importação / versões (usadas pela aba Conteúdo do Modo Desenvolvedor) ---- */
  const errsOf = (list, ids) => { const by = {}; for (const l of list) if (ids.has(l.id)) { const e = validate(l); if (e.length) by[l.id] = e; } return by; };
  /** Importa níveis completos. Existentes só são substituídos se estiverem em replaceIds (confirmação do usuário). dry=true só valida.
      Valida cada nível dentro da lista resultante (referências "desbloqueado após"/"próximo" entre níveis do mesmo pacote). */
  function importMany(items, replaceIds, dry) {
    const prev = data.levels, next = prev.slice(), touched = new Set();
    for (const it of items) { const n = normalize(it), i = next.findIndex(l => l.id === n.id); if (i >= 0) { if (!replaceIds.has(n.id)) continue; next[i] = n; } else next.push(n); touched.add(n.id); }
    data.levels = next; const by = errsOf(next, touched); data.levels = prev;
    const errors = Object.entries(by).flatMap(([id, e]) => e.map(x => id + ': ' + x));
    if (errors.length || dry) return { ok: !errors.length, errors, errorsById: by };
    stop(); endEdit(); data.levels = next; if (!data.firstId) data.firstId = next[0] ? next[0].id : null; save(); return { ok: true, errors: [], errorsById: {}, count: touched.size };
  }
  /** Substitui TODOS os níveis (restaurar versão). Nada muda se algum nível for inválido. */
  function replaceAll(items, firstId) {
    const prev = data.levels, next = items.map(normalize); data.levels = next; const by = errsOf(next, new Set(next.map(l => l.id))); data.levels = prev;
    const errors = Object.entries(by).flatMap(([id, e]) => e.map(x => id + ': ' + x)); if (errors.length) return { ok: false, errors };
    stop(); endEdit(); data.levels = next; data.firstId = next.some(l => l.id === firstId) ? firstId : (next[0] ? next[0].id : null); save(); return { ok: true, errors: [] };
  }
  /** Volta o nível à versão do arquivo em content/ (descarta as edições locais deste nível). */
  function restorePack(id) {
    const p = pj[id]; if (!p) return { ok: false, errors: ['Este nível não vem de um arquivo.'] };
    if (active === id) stop(); if (edit && edit.id === id) endEdit();
    const n = normalize(p.item), i = idx(id); if (i >= 0) data.levels[i] = n; else data.levels.push(n); save(); return { ok: true };
  }
  const origin = id => { const l = peek(id); return l ? PACKS.status(l, pj) : null; };

  // Carregamento: pacotes (content/) + edições locais, tudo validado. Itens inválidos são ignorados e registrados em CONTENT.issues.
  let raw = {};
  try { raw = JSON.parse(localStorage.getItem(KEY) || 'null') || {}; if (typeof raw !== 'object' || Array.isArray(raw)) raw = {}; } catch (e) { raw = {}; CONTENT.issues.push({ lvl: 'warn', id: 'levels', msg: 'JSON de níveis ilegível; ignorado' }); }
  { const m = PACKS.mergeList('levels', { items: raw.levels, order: raw.order, removed: raw.removed }, normalize); pj = m.pj; data.levels = m.list; }
  const bad = new Set();
  data.levels = data.levels.filter(l => { const e = validate(l); if (e.length) { CONTENT.issues.push({ lvl: 'warn', id: l.id, msg: 'nível inválido ignorado: ' + e[0] }); bad.add(l.id); } return !e.length; });
  for (const id of bad) if (pj[id]) { const n = normalize(pj[id].item); if (!validate(n).length) { data.levels.push(n); CONTENT.issues.push({ lvl: 'warn', id, msg: 'edição local inválida; usando a versão do arquivo' }); } }
  data.seq = Number.isInteger(raw.seq) ? raw.seq : 0;
  data.firstId = data.levels.some(l => l.id === raw.firstId) ? raw.firstId : (data.levels[0] ? data.levels[0].id : null);

  const peek = id => data.levels[idx(id)] || null; // leitura sem cópia (não alterar)
  const brief = () => data.levels.map(l => ({ id: l.id, name: l.name, description: l.description, difficulty: l.difficulty, unlock: l.unlock, next: l.next, victory: l.victory, defeat: l.defeat, modes: l.modes, campaign: !!(l.campaign && l.campaign.enabled), stars: l.campaign && l.campaign.enabled && l.campaign.stars && l.campaign.stars.enabled ? (Number.isInteger(l.campaign.stars.max) ? l.campaign.stars.max : 3) : 0, category: clone(l.category) })); // stars: total de estrelas de pontuação (0 = recurso desligado: a tela de níveis não exibe estrelas)
  const categoryOf = id => { const l = peek(id); return l ? clone(l.category) : null; };
  /** Resumos dos níveis de uma categoria (e, se informado, de um conteúdo associado específico), na ordem atual. */
  /** Níveis de categoria 'custom' cujo modo não existe mais (ex.: modo excluído ou pacote importado sem o modo). */
  const orphans = () => CONTENT.modes && CONTENT.modes.peek ? brief().filter(l => l.category.kind === 'custom' && !CONTENT.modes.peek(l.category.ref)) : [];
  const listBy = (kind, ref) => brief().filter(l => l.category.kind === kind && (ref === undefined || l.category.ref === ref));
  const hasCampaign = () => data.levels.some(l => l.category.kind === 'campaign');
  CONTENT.levels = { CATEGORIES, categoryOf, setCategory, orphans, categoryWarnings: id => { const l = peek(id); return l ? categoryWarnings(id, l.category) : []; }, listBy, hasCampaign, manualProd, flush: save, contextLevel, setEcon, globalEcon: () => clone(BASE_ECON), onState: f => stateSubs.push(f), createPlayerAi, aiSession: () => edit ? { ai: 'enemy', playerAi: 'player' }[edit.kind] || null : null, importMany, replaceAll, restorePack, origin, applyModeBase, emit, peek, brief, chain, onEnd, onChange: f => subs.push(f), recording: () => recording, activeName: () => active ? peek(active).name : '', setStat, createAi, clearAi, saveAi, globalProgs, sessionKind: () => edit ? edit.kind : null, list: () => clone(data.levels), get, firstId: () => data.firstId, create, duplicate, set, remove, move, setFirst, validate, start, stop, active: () => active, beginEdit, endEdit, editing: () => edit && clone(edit), onNewWorld, checkEnd };
})();
