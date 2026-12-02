'use strict';
/* ===================== CONTEÚDO: PACOTES (integração automática) =====================
   Pacote = objeto { format, formatVersion, globals?, levels?, modes? } gravado em content/**.js
   como `CONTENT_PACKS.push({...})` e listado em content/manifest.js. Este arquivo roda ANTES do
   registro de conteúdo: valida os envelopes, aplica as configurações globais do pacote sobre CONFIG
   (os "padrões do projeto" passam a ser esses valores) e entrega níveis/modos aos módulos
   levels.js e modes.js, que os validam com as próprias regras.
   Precedência: padrão do código < pacote (arquivo) < edição local (localStorage).
   Valores locais nunca são apagados por um pacote; "Restaurar do arquivo" é sempre uma ação explícita. */
const PACKS = (() => {
  const FORMAT = 'batalha-automatos.content', VERSION = 1;
  const KEYS = { specs: 'batalha-automatos.specs.v1', equip: 'batalha-automatos.equip.v1', loadout: 'batalha-automatos.loadout.v1', towers: 'batalha-automatos.towers.v1', map: 'batalha-automatos.map.v1', rules: 'batalha-automatos.rules.v1',
    econ: 'batalha-automatos.econ.v1', levels: 'batalha-automatos.levels.v1', modes: 'batalha-automatos.modes.v1', modeSel: 'batalha-automatos.mode.sel.v1', programs: 'batalha-automatos.v1', freeAi: 'batalha-automatos.freeai.v1', aiLibrary: 'batalha-automatos.ailib.v1' };
  const ECON = { interval: [0.1, 60], amount: [1, 50], start: [0, 999], max: [1, 999], spawnInterval: [0.1, 10], queueMax: [1, 20], maxUnits: [1, 200] };
  const clone = o => JSON.parse(JSON.stringify(o)), obj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const inR = (v, r) => typeof v === 'number' && isFinite(v) && v >= r[0] && v <= r[1];
  const issues = [], warn = (id, msg) => issues.push({ lvl: 'warn', id, msg });
  const fp = o => JSON.stringify(o, (k, v) => k === 'rev' ? undefined : v); // "impressão digital" do conteúdo (ignora o número de revisão)

  /** Copia para dst só os campos de src que existem em schema e estão no limite; os demais geram aviso. */
  function applyFields(dst, src, schema, id, w) {
    for (const f in schema) if (src[f] !== undefined) {
      if (inR(src[f], schema[f])) dst[f] = src[f]; else w(id, `valor inválido ignorado: ${f}=${JSON.stringify(src[f])}`);
    }
  }
  /** Tropas/armas (CONFIG.classes) e torre/canhão (CONFIG.tower/towerGun), campo a campo e validados. */
  function applySpecs(specs, tw, w) {
    for (const k in specs || {}) {
      const dst = CONFIG.classes[k], src = specs[k];
      if (!dst || !obj(src)) { w(k, 'classe desconhecida; ignorada'); continue; }
      applyFields(dst, src, SCHEMA.troop, k, w); applyFields(dst, src, SCHEMA.weapon, k, w);
      if (dst.perception !== undefined && dst.vision !== undefined && dst.perception < dst.vision) { dst.perception = dst.vision; w(k, 'percepção menor que a visão; ajustada para igualar à visão'); }
      if (dst.resist && obj(src.resist)) applyFields(dst.resist, src.resist, SCHEMA.resist, k + '.resist', w);
      if (dst.variants && obj(src.variants)) for (const v in dst.variants) if (obj(src.variants[v])) applyFields(dst.variants[v], src.variants[v], SCHEMA.weapon, k + '.' + v, w);
    }
    if (obj(tw)) {
      if (obj(tw.tower)) {
        applyFields(CONFIG.tower, tw.tower, SCHEMA.tower, 'tower', w);
        if (CONFIG.tower.perception !== undefined && CONFIG.tower.vision !== undefined && CONFIG.tower.perception < CONFIG.tower.vision) { CONFIG.tower.perception = CONFIG.tower.vision; w('tower', 'percepção menor que a visão; ajustada para igualar à visão'); }
      }
      if (obj(tw.towerGun)) applyFields(CONFIG.towerGun, tw.towerGun, SCHEMA.towerGun, 'towerGun', w);
    }
  }
  /** Catálogo de equipamentos (CONFIG.equip): só campos numéricos do esquema; itens desconhecidos geram aviso. */
  function applyEquip(src, w) {
    if (!obj(src)) return;
    for (const k in src) { if (!CONFIG.equip[k] || !obj(src[k])) { w('equip:' + k, 'equipamento desconhecido; ignorado'); continue; } applyFields(CONFIG.equip[k], src[k], SCHEMA.equip, 'equip:' + k, w); }
  }
  /** Erros de forma de { compat, loadouts }: classes/armas/equipamentos desconhecidos ou listas inválidas. A validade de mãos/autorização é verificada por loadoutIssue. */
  function loadoutErrors(src) {
    if (!obj(src)) return ['loadout inválido.'];
    const e = [], ids = a => Array.isArray(a) && a.every(x => typeof x === 'string' && CONFIG.equip[x]);
    for (const k in src.compat || {}) { if (!CONFIG.classes[k]) e.push('Classe desconhecida: ' + k); else if (!ids(src.compat[k])) e.push('compat.' + k + ' inválido'); }
    for (const k in src.loadouts || {}) { if (!CONFIG.loadouts[k]) e.push('Arma desconhecida: ' + k); else if (!ids(src.loadouts[k]) || !src.loadouts[k].length) e.push('loadouts.' + k + ' inválido'); }
    return e;
  }
  /** Aplica compatibilidade e conjuntos: tudo ou nada (qualquer erro de forma descarta o bloco inteiro). */
  function applyLoadout(src, w) {
    if (!obj(src)) return; const e = loadoutErrors(src); if (e.length) { e.forEach(m => w('loadout', m + '; bloco ignorado')); return; }
    for (const k in src.compat || {}) CONFIG.compat[k] = [...new Set(src.compat[k])];
    for (const k in src.loadouts || {}) CONFIG.loadouts[k] = [...new Set(src.loadouts[k])];
  }
  function applyEcon(src, w) { if (obj(src)) for (const k in ECON) if (src[k] !== undefined) { if (inR(src[k], ECON[k])) CONFIG.econ[k] = src[k]; else w('econ', `valor inválido ignorado: ${k}=${JSON.stringify(src[k])}`); } }
  const mapShape = m => obj(m) && Array.isArray(m.obstacles) && m.obstacles.every(o => Array.isArray(o) && (o.length === 4 || (o.length === 5 && (o[4] === 0 || o[4] === 1 || o[4] === 2))) && o.slice(0, 4).every(Number.isFinite)) && (m.heals === undefined || Array.isArray(m.heals)) && (m.spawns === undefined || Array.isArray(m.spawns)) && (m.leds === undefined || Array.isArray(m.leds)) && obj(m.towers) && TEAMS.every(t => obj(m.towers[t]) && Number.isFinite(m.towers[t].x) && Number.isFinite(m.towers[t].y));

  /** Erros de estrutura do pacote (lista vazia = envelope válido). Também usado na importação manual. */
  function envelope(b) {
    if (!obj(b)) return ['O conteúdo não é um pacote (objeto esperado).'];
    const e = [];
    if (b.format !== FORMAT) e.push(`Formato desconhecido (esperado "${FORMAT}").`);
    if (!Number.isInteger(b.formatVersion) || b.formatVersion < 1) e.push('formatVersion ausente ou inválido.');
    else if (b.formatVersion > VERSION) e.push(`Pacote da versão ${b.formatVersion}; este jogo entende até a versão ${VERSION}.`);
    if (b.globals !== undefined && !obj(b.globals)) e.push('"globals" deve ser um objeto.');
    for (const k of ['levels', 'modes']) if (b[k] !== undefined) {
      if (!Array.isArray(b[k]) || b[k].some(x => !obj(x) || typeof x.id !== 'string' || !x.id.trim())) e.push(`"${k}" deve ser uma lista de objetos com "id".`);
      else if (new Set(b[k].map(x => x.id)).size !== b[k].length) e.push(`"${k}" contém IDs repetidos.`);
    }
    if (b.aiLibrary !== undefined) {
      const arr = Array.isArray(b.aiLibrary) ? b.aiLibrary : [b.aiLibrary];
      if (!arr.length || arr.some(x => !obj(x) || typeof x.key !== 'string' || !x.key.trim() || !obj(x.levels))) {
        e.push('"aiLibrary" deve conter objetos com "key" e "levels".');
      }
    }
    return e;
  }

  // ---- leitura dos pacotes carregados pelo manifesto ----
  const raw = Array.isArray(window.CONTENT_PACKS) ? window.CONTENT_PACKS : [], files = Array.isArray(window.CONTENT_FILES) ? window.CONTENT_FILES : [], missing = window.CONTENT_MISSING || [];
  missing.forEach(f => warn('manifesto', 'arquivo listado mas não encontrado: ' + f));
  if (files.length > raw.length + missing.length) warn('manifesto', 'algum arquivo do manifesto não pôde ser lido (erro de sintaxe?); verifique o console do navegador');
  const items = { levels: [], modes: [] }, seen = { levels: new Set(), modes: new Set() }, aiLibraryList = [], seenAi = new Set();
  let globals = null;
  raw.forEach((b, n) => {
    const tag = 'pacote #' + (n + 1), e = envelope(b);
    if (e.length) { warn(tag, 'pacote ignorado: ' + e[0]); return; }
    if (b.globals) { if (globals) warn(tag, 'configurações globais já definidas por outro pacote; estas foram ignoradas'); else globals = b.globals; }
    for (const k of ['levels', 'modes']) for (const it of b[k] || []) {
      if (seen[k].has(it.id)) { warn(it.id, 'ID repetido em outro pacote; ignorado'); continue; }
      seen[k].add(it.id); items[k].push({ data: it, rev: Number.isInteger(it.rev) && it.rev > 0 ? it.rev : 1 });
    }
    if (b.aiLibrary !== undefined) {
      const arr = Array.isArray(b.aiLibrary) ? b.aiLibrary : [b.aiLibrary];
      for (const it of arr) {
        if (seenAi.has(it.key)) { warn('aiLibrary:' + it.key, 'classe repetida em outro pacote de IA; ignorada'); continue; }
        seenAi.add(it.key); aiLibraryList.push(clone(it));
      }
    }
  });

  // ---- configurações globais: o pacote redefine os padrões do projeto; o valor local vem por cima ----
  const orig = { map: { arena: { w: CONFIG.arena.w, h: CONFIG.arena.h }, obstacles: clone(CONFIG.obstacles), towers: clone(CONFIG.map.towers), heals: [], spawns: [], props: [] } }; // permite desfazer um mapa de pacote inválido
  if (globals) {
    applySpecs(globals.classes, globals.towers, warn); applyEquip(globals.equip, warn); applyLoadout(globals.loadout, warn); applyEcon(globals.econ, warn);
    if (globals.map !== undefined) {
      if (mapShape(globals.map)) { const ar = globals.map.arena || CONFIG.arenaDef; CONFIG.arena.w = ar.w; CONFIG.arena.h = ar.h; CONFIG.arena.poly = Array.isArray(ar.poly) ? clone(ar.poly) : null; /* contorno personalizado: validado em map.js (inválido volta ao mapa do código) */ /* tamanho inválido é rejeitado por map.js (validate) e volta ao do código */ CONFIG.obstacles.length = 0; globals.map.obstacles.forEach(o => CONFIG.obstacles.push(o.slice())); for (const t of TEAMS) CONFIG.map.towers[t] = { x: globals.map.towers[t].x, y: globals.map.towers[t].y }; CONFIG.map.heals = clone(globals.map.heals || []); CONFIG.map.props = clone(globals.map.props || []); CONFIG.map.spawns = clone(globals.map.spawns || []); CONFIG.map.leds = Array.isArray(globals.map.leds) ? clone(globals.map.leds) : null; /* leds ausente: map.js migra os LEDs antigos */ /* pontos de geração: sem esta cópia o arquivo era gravado com eles, mas ignorados ao recarregar (cache limpo) */ } // heals e spawns são validados em map.js (formato inválido volta ao mapa do código)
      else warn('mapa', 'mapa do pacote com formato inválido; ignorado');
    }
  }
  try { const o = JSON.parse(localStorage.getItem(KEYS.econ) || 'null'); applyEcon(o, warn); } catch (e) { warn('econ', 'JSON de economia salvo ilegível; ignorado'); }

  /** Junta pacote + edições locais. local = { items, order, removed }. Retorna a lista final e o mapa de originais (pj). */
  function mergeList(kind, local, norm) {
    const list = [], pj = {}, removed = new Set(Array.isArray(local.removed) ? local.removed : []);
    for (const p of items[kind]) { const n = norm(p.data); pj[n.id] = { rev: p.rev, json: fp(n), item: p.data }; if (!removed.has(n.id)) list.push(n); }
    for (const r of Array.isArray(local.items) ? local.items : []) {
      if (!obj(r) || typeof r.id !== 'string') { warn(kind, 'item salvo sem ID válido ignorado'); continue; }
      const n = norm(r), i = list.findIndex(x => x.id === n.id); if (i >= 0) list[i] = n; else list.push(n);
    }
    if (Array.isArray(local.order)) { const pos = id => { const i = local.order.indexOf(id); return i < 0 ? 1e9 : i; }; list.sort((a, b) => pos(a.id) - pos(b.id)); } // sort estável: itens novos de pacote ficam no fim
    return { list, pj };
  }
  /** O que precisa ir para o localStorage: só o que difere do pacote, a ordem e os itens de pacote excluídos. */
  function persistShape(list, pj) {
    const ids = new Set(list.map(l => l.id));
    return { items: list.filter(l => !pj[l.id] || fp(l) !== pj[l.id].json), order: list.map(l => l.id), removed: Object.keys(pj).filter(id => !ids.has(id)) };
  }
  /** Origem de um item: 'pack' (igual ao arquivo), 'pack-edited' (arquivo + edição local; newer = arquivo com revisão maior) ou 'local'. */
  function status(item, pj) {
    const p = pj[item.id]; if (!p) return { origin: 'local', newer: false };
    return fp(item) === p.json ? { origin: 'pack', newer: false } : { origin: 'pack-edited', newer: p.rev > (Number.isInteger(item.rev) ? item.rev : 1) };
  }
  return { FORMAT, VERSION, KEYS, ECON, issues, orig, globals: () => globals, items: k => items[k], aiLibrary: () => clone(aiLibraryList), files, missing, packCount: raw.length, envelope, applySpecs, applyEquip, applyLoadout, loadoutErrors, mergeList, persistShape, status, fp };
})();
