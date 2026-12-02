'use strict';
/* ===================== CONTEÚDO: REGISTRO =====================
   Ponto único de acesso a tropas, armas e torres. Cada entidade tem kind + id únicos.
   Os dados continuam vivendo em CONFIG (compatível com o resto do jogo); o registro
   oferece lookup, validação, restauração de padrão e camadas de sobreposição. */
const CONTENT = (() => {
  const clone = o => JSON.parse(JSON.stringify(o));
  const SPECS_KEY = 'batalha-automatos.specs.v1', TOWERS_KEY = 'batalha-automatos.towers.v1', EQUIP_KEY = 'batalha-automatos.equip.v1', LOADOUT_KEY = 'batalha-automatos.loadout.v1', CUSTOM_DEFAULTS_KEY = 'batalha-automatos.custom-defaults.v1';
  // Cópia dos valores originais; carrega novos padrões definidos pelo usuário caso existam.
  const defaults = { troops: clone(CONFIG.classes), towers: { tower: clone(CONFIG.tower), towerGun: clone(CONFIG.towerGun) }, equip: clone(CONFIG.equip), loadout: { compat: clone(CONFIG.compat), loadouts: clone(CONFIG.loadouts) }, map: { arena: { w: CONFIG.arena.w, h: CONFIG.arena.h }, obstacles: clone(CONFIG.obstacles), towers: clone(CONFIG.map.towers), heals: clone(CONFIG.map.heals), props: clone(CONFIG.map.props || []) } };
  try {
    const cd = JSON.parse(localStorage.getItem(CUSTOM_DEFAULTS_KEY) || 'null');
    if (cd && typeof cd === 'object') {
      if (cd.troops) Object.assign(defaults.troops, cd.troops);
      if (cd.towers) {
        if (cd.towers.tower) Object.assign(defaults.towers.tower, cd.towers.tower);
        if (cd.towers.towerGun) Object.assign(defaults.towers.towerGun, cd.towers.towerGun);
      }
      if (cd.equip) Object.assign(defaults.equip, cd.equip);
      if (cd.loadout) {
        if (cd.loadout.compat) defaults.loadout.compat = cd.loadout.compat;
        if (cd.loadout.loadouts) defaults.loadout.loadouts = cd.loadout.loadouts;
      }
    }
  } catch (e) { }
  const reg = new Map(), layers = [], issues = PACKS.issues; // avisos de pacotes já carregados entram na mesma lista

  function register(kind, id, entry) {
    const k = kind + ':' + id;
    if (reg.has(k)) { issues.push({ lvl: 'error', id: k, msg: 'ID duplicado: ' + k }); return false; }
    reg.set(k, Object.assign({ kind, id }, entry)); return true;
  }
  const get = (kind, id) => reg.get(kind + ':' + id) || null;
  const list = kind => [...reg.values()].filter(e => e.kind === kind);

  // Nomes genéricos das armas (os robôs mantêm os próprios nomes); armas com variantes usam o nome da variante (vname).
  const WEAPON_NAME = { sword: 'Espada', shield: 'Espada', shotgun: 'Escopeta', devastator: 'Canhão', sniper: 'Sniper' };
  // Registro inicial a partir de CONFIG: tropas, armas (uma por tropa ou por variante) e torres.
  for (const id of CLS_KEYS) {
    const c = CONFIG.classes[id];
    register('troop', id, { name: c.name, data: () => CONFIG.classes[id], def: () => defaults.troops[id] });
    if (c.variants) for (const v in c.variants) register('weapon', id + '.' + v, { name: c.variants[v].vname, owner: id, data: () => CONFIG.classes[id].variants[v], def: () => defaults.troops[id].variants[v] });
    else register('weapon', id, { name: WEAPON_NAME[id] || c.short, owner: id, data: () => CONFIG.classes[id], def: () => defaults.troops[id] });
  }
  for (const id of EQUIP_KEYS) register('equip', id, { name: CONFIG.equip[id].name, data: () => CONFIG.equip[id], def: () => defaults.equip[id] });
  register('tower', 'tower', { name: 'Torre', data: () => CONFIG.tower, def: () => defaults.towers.tower });
  register('weapon', 'towerGun', { name: 'Canhão da Torre', owner: 'tower', data: () => CONFIG.towerGun, def: () => defaults.towers.towerGun });

  /** Camadas (padrão -> nível -> teste): cada uma é { troops:{id:{campo:valor}}, weapons:{id:{...}} }.
      Só alteram o resultado de resolveTroop; nunca mexem em CONFIG. */
  const pushLayer = (name, data) => { popLayer(name); layers.push({ name, data }); };
  const popLayer = name => { const i = layers.findIndex(l => l.name === name); if (i >= 0) layers.splice(i, 1); };

  /** Configuração final de um robô para produção. */
  function resolveTroop(cls, variant, team) {
    const b = CONFIG.classes[cls], vk = b.variants ? (variant || 'pistol') : null, v = (vk && b.variants[vk]) || {};
    const o = Object.assign({}, b, v);
    for (const l of layers) Object.assign(o, l.data.troops && l.data.troops[cls], l.data.weapons && l.data.weapons[vk ? cls + '.' + vk : cls]);
    // atributos do nível por time: { stats: { enemy: { 'troop:sniper': { hp: 50, 'resist.melee': 0.5 }, 'weapon:gun.pistol': { dmg: 12 } } } }
    if (team) { applyStats(o, team, 'troop:' + cls); applyStats(o, team, 'weapon:' + (vk ? cls + '.' + vk : cls)); }
    // multiplicadores do time (ex.: inimigos mais fortes num nível): { mult: { enemy: { hp, dmg, speed } } }
    if (team) for (const l of layers) { const m = l.data.mult && l.data.mult[team]; if (!m) continue; const r1 = x => Math.max(0.1, Math.round(x * 10) / 10);
      if (m.hp) { o.hp = r1(o.hp * m.hp); if (o.shield) o.shield = r1(o.shield * m.hp); } if (m.dmg) o.dmg = r1(o.dmg * m.dmg); if (m.speed) o.speed = r1(o.speed * m.speed); }
    // Custo total = custo-base (após camadas/atributos do nível) + equipamentos do conjunto da arma. Valores de `cost` vindos de camadas antigas são ignorados (campo extinto).
    o.equip = loadoutOf(vk ? cls + '.' + vk : cls); o.cost = (o.baseCost || 0) + equipCost(o.equip);
    // Camada extra regenerável (`shield`, vantagem de classe: hoje só o Espartano) só existe com o Escudo equipado; sem ele a classe fica sem a camada. A regeneração é genérica (simulation.js, por maxShield).
    if (o.equip.indexOf('shield') < 0) o.shield = 0;
    return Object.assign(o, { cls, variant: vk });
  }

  /* ---- campos: caminho 'resist.melee' aninhado, limites e rótulos vêm de schema.js ---- */
  const schemaKind = (kind, id) => kind === 'weapon' && id === 'towerGun' ? 'towerGun' : kind;
  const fieldNames = (kind, id) => FIELD_LISTS[schemaKind(kind, id)];
  const rangeOf = (kind, id, f) => f.startsWith('resist.') ? SCHEMA.resist[f.slice(7)] : SCHEMA[schemaKind(kind, id)][f];
  const getField = (o, f) => f.split('.').reduce((a, k) => a == null ? undefined : a[k], o);
  function setField(o, f, v) { const p = f.split('.'), k = p.pop(); let t = o; for (const x of p) t = t[x] = t[x] || {}; t[k] = v; }
  const isModified = (kind, id, f) => getField(get(kind, id).data(), f) !== getField(get(kind, id).def(), f);

  /** Altera um campo validando o limite e a regra percepção >= visão. Retorna { ok, msg }. */
  function set(kind, id, f, v) {
    const e = get(kind, id), r = e && fieldNames(kind, id).includes(f) && rangeOf(kind, id, f);
    if (!r) return { ok: false, msg: 'Campo desconhecido.' };
    if (!inRange(v, r)) return { ok: false, msg: `Valor fora do limite (${r[0]}–${r[1]}).` };
    const cur = e.data();
    if (f === 'perception') {
      const vis = cur.vision !== undefined ? cur.vision : (CONFIG.vision || 5);
      if (v < vis) return { ok: false, msg: `Percepção (${v} m) não pode ser menor que a visão (${vis} m).` };
    } else if (f === 'vision') {
      const perc = cur.perception !== undefined ? cur.perception : (CONFIG.perception || 8);
      if (v > perc) return { ok: false, msg: `Visão (${v} m) não pode ser maior que a percepção (${perc} m).` };
    }
    setField(e.data(), f, v); return { ok: true };
  }
  /** Restaura o padrão: tropa/torre inteiras; arma só os campos de arma. */
  function applyStats(o, team, key) {
    for (const l of layers) { const s = l.data.stats && l.data.stats[team] && l.data.stats[team][key]; if (!s) continue;
      for (const f in s) { if (f.startsWith('resist.')) o.resist = Object.assign({}, o.resist); setField(o, f, s[f]); } }
  }
  /** Torre e canhão efetivos de um time: o próprio CONFIG, ou uma cópia com os atributos do nível (só leitura). */
  function overlay(team, key, base) {
    let o = null; for (const l of layers) { const s = l.data.stats && l.data.stats[team] && l.data.stats[team][key]; if (s) { o = o || Object.assign({}, base); Object.assign(o, s); } }
    return o || base;
  }
  const towerCfg = team => overlay(team, 'tower:tower', CONFIG.tower), gunCfg = team => overlay(team, 'weapon:towerGun', CONFIG.towerGun);
  function reset(kind, id) {
    const e = get(kind, id); if (!e) return false;
    if (kind === 'troop') CONFIG.classes[id] = clone(e.def());
    else if (kind === 'tower') Object.assign(CONFIG.tower, clone(e.def()));
    else for (const f of fieldNames(kind, id)) { const v = getField(e.def(), f); if (v !== undefined) setField(e.data(), f, v); }
    return true;
  }
  /** Restaura compatibilidade por classe e conjuntos de equipamentos para o padrão (pacote/código ou novo padrão). */
  function resetLoadout() { CONFIG.compat = clone(defaults.loadout.compat); CONFIG.loadouts = clone(defaults.loadout.loadouts); }
  function saveCustomDefaults() {
    try {
      localStorage.setItem(CUSTOM_DEFAULTS_KEY, JSON.stringify({
        troops: defaults.troops,
        towers: defaults.towers,
        equip: defaults.equip,
        loadout: defaults.loadout
      }));
    } catch (e) { }
  }
  /** Define os valores atuais da entidade como seu novo padrão de restauração */
  function setAsDefault(kind, id) {
    const e = get(kind, id); if (!e) return false;
    if (kind === 'troop') {
      defaults.troops[id] = clone(CONFIG.classes[id]);
    } else if (kind === 'tower') {
      defaults.towers.tower = clone(CONFIG.tower);
    } else if (kind === 'equip') {
      defaults.equip[id] = clone(CONFIG.equip[id]);
    } else if (kind === 'weapon') {
      if (id === 'towerGun') {
        defaults.towers.towerGun = clone(CONFIG.towerGun);
      } else {
        const owner = e.owner || id;
        if (id.includes('.')) {
          const [cls, v] = id.split('.');
          if (defaults.troops[cls] && defaults.troops[cls].variants && defaults.troops[cls].variants[v]) {
            defaults.troops[cls].variants[v] = clone(CONFIG.classes[cls].variants[v]);
          }
        } else if (defaults.troops[owner]) {
          for (const f of fieldNames(kind, id)) {
            const val = getField(CONFIG.classes[owner], f);
            if (val !== undefined) setField(defaults.troops[owner], f, val);
          }
        }
      }
    }
    saveCustomDefaults();
    save();
    return true;
  }
  /** Define compatibilidade e conjuntos atuais como novo padrão */
  function setLoadoutAsDefault() {
    defaults.loadout = { compat: clone(CONFIG.compat), loadouts: clone(CONFIG.loadouts) };
    saveCustomDefaults();
    save();
    return true;
  }
  /** Define todas as especificações e configurações atuais como novo padrão */
  function setAllAsDefault() {
    defaults.troops = clone(CONFIG.classes);
    defaults.towers = { tower: clone(CONFIG.tower), towerGun: clone(CONFIG.towerGun) };
    defaults.equip = clone(CONFIG.equip);
    defaults.loadout = { compat: clone(CONFIG.compat), loadouts: clone(CONFIG.loadouts) };
    saveCustomDefaults();
    save();
    return true;
  }
  function save() {
    try { localStorage.setItem(EQUIP_KEY, JSON.stringify(CONFIG.equip)); localStorage.setItem(LOADOUT_KEY, JSON.stringify({ compat: CONFIG.compat, loadouts: CONFIG.loadouts })); localStorage.setItem(SPECS_KEY, JSON.stringify(CONFIG.classes)); localStorage.setItem(TOWERS_KEY, JSON.stringify({ tower: CONFIG.tower, towerGun: CONFIG.towerGun })); } catch (e) { }
  }
  /** Reflete a edição nas unidades/torres já em campo, preservando a proporção de vida e escudo.
      O canhão e o reparo da torre já são lidos ao vivo; o raio da torre só vale ao reiniciar. */
  function applyLive(kind, id) {
    if (typeof W === 'undefined' || !W) return;
    if (kind === 'tower') { for (const t of TEAMS) { const T = W.towers[t], r = T.hp / T.maxHp; T.maxHp = CONFIG.tower.hp; T.hp = T.alive ? Math.max(1, r * T.maxHp) : 0; T.cfg = CONTENT.towerCfg(t); } return; }
    const cls = kind === 'troop' ? id : get(kind, id).owner;
    for (const u of W.units) if (u.cls === cls) {
      const rh = u.hp / u.maxHp, rs = u.maxShield ? u.shield / u.maxShield : 0;
      u.cfg = makeCfg(u.cls, u.variant, u.team); u.maxHp = u.cfg.hp; u.hp = rh * u.maxHp; u.maxShield = u.cfg.shield || 0; u.shield = rs * u.maxShield;
    }
  }

  const inRange = (v, r) => typeof v === 'number' && isFinite(v) && v >= r[0] && v <= r[1];
  function checkFields(obj, schema, id, out) {
    for (const f in schema) if (obj[f] !== undefined && !inRange(obj[f], schema[f])) out.push({ lvl: 'error', id, msg: `${f}=${obj[f]} fora do limite ${schema[f][0]}–${schema[f][1]}` });
  }
  /** Valida todo o conteúdo registrado. Retorna a lista de problemas (vazia = tudo certo). */
  function validate() {
    const out = issues.slice();
    for (const e of list('troop')) {
      const c = e.data(), id = e.id;
      if (!c) { out.push({ lvl: 'error', id, msg: 'tropa sem dados' }); continue; }
      for (const f of Object.keys(SCHEMA.troop)) if (f !== 'shield' && c[f] === undefined) out.push({ lvl: 'error', id, msg: 'campo obrigatório ausente: ' + f });
      checkFields(c, SCHEMA.troop, id, out); checkFields(c, SCHEMA.weapon, id, out);
      if (c.vision !== undefined && c.perception !== undefined && c.perception < c.vision) out.push({ lvl: 'error', id, msg: `percepção (${c.perception}) menor que a visão (${c.vision})` });
      if (c.variants) { if (!Object.keys(c.variants).length) out.push({ lvl: 'error', id, msg: 'variants vazio' }); for (const v in c.variants) checkFields(c.variants[v], SCHEMA.weapon, id + '.' + v, out); }
      else if (c.dmg === undefined || c.range === undefined || c.cd === undefined) out.push({ lvl: 'error', id, msg: 'arma incompleta (dmg/range/cd)' });
      if (c.dmgType === 'melee' && c.proj) out.push({ lvl: 'warn', id, msg: 'tropa corpo a corpo com projétil' });
      if (!/^#[0-9a-f]{6}$/i.test(c.color || '')) out.push({ lvl: 'warn', id, msg: 'cor inválida' });
    }
    for (const e of list('equip')) { const c = e.data(); if (!c) { out.push({ lvl: 'error', id: e.id, msg: 'equipamento sem dados' }); continue; } checkFields(c, SCHEMA.equip, 'equip:' + e.id, out); if (c.cost === undefined) out.push({ lvl: 'error', id: 'equip:' + e.id, msg: 'campo obrigatório ausente: cost' }); }
    for (const w in CONFIG.loadouts) { const m = loadoutIssue(w); if (m) out.push({ lvl: 'error', id: 'loadout:' + w, msg: m }); }
    checkFields(CONFIG.tower, SCHEMA.tower, 'tower', out); checkFields(CONFIG.towerGun, SCHEMA.towerGun, 'towerGun', out);
    if (CONFIG.tower.vision !== undefined && CONFIG.tower.perception !== undefined && CONFIG.tower.perception < CONFIG.tower.vision) out.push({ lvl: 'error', id: 'tower', msg: `percepção (${CONFIG.tower.perception}) menor que a visão (${CONFIG.tower.vision})` });
    return out;
  }
  return { towerCfg, gunCfg, layers, SPECS_KEY, TOWERS_KEY, EQUIP_KEY, LOADOUT_KEY, CUSTOM_DEFAULTS_KEY, resetLoadout, setAsDefault, setLoadoutAsDefault, setAllAsDefault, schemaKind, fieldNames, rangeOf, getField, set, isModified, save, applyLive, defaults, issues, register, get, list, pushLayer, popLayer, resolveTroop, reset, validate, inRange };
})();
