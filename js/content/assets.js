'use strict';
/* ===================== CONTEÚDO: BIBLIOTECA DE RECURSOS (runtime) =====================
   Índice único, somente leitura, de todos os recursos reconhecidos pelo jogo, com ID estável,
   categoria, referências e validação. Pertence ao RUNTIME: não depende de editors/ nem de devmode/.

   Origens (source):
     'runtime'  recursos reais derivados dos sistemas existentes (tropas, armas, torre, modos, níveis, mapas, economia);
                nada é duplicado: os dados continuam em CONFIG/CONTENT e este índice apenas os descreve.
     'pack'     recursos novos gravados em content/ no campo "assets" de um pacote (mesmo formato e manifesto dos níveis/modos).
     outras     fontes registradas por addProvider (ex.: rascunhos locais do módulo de editores). Sem o módulo, não existem.

   Chave de um recurso: "<tipo>:<id>" (ex.: "weapon:gun.pistol"). O ID é imutável depois de criado; só o nome muda.
   Limitação: nesta etapa os recursos de pacote (projétil, forma, objeto...) são validados e indexados, mas ainda
   não são consumidos pela partida; isso ocorre quando cada editor/formato for implementado (etapas seguintes). */
const ASSETS = (() => {
  const ID_RE = /^[a-z0-9][a-z0-9_.-]{0,59}$/;
  const CATEGORIES = {
    robots: { name: 'Robôs e componentes', kinds: ['troop', 'robot', 'robot-part'] },
    weapons: { name: 'Armas', kinds: ['weapon'] },
    projectiles: { name: 'Projéteis e munições', kinds: ['projectile'] },
    visuals: { name: 'Formas, materiais, texturas e efeitos', kinds: ['shape', 'material', 'texture', 'effect'] },
    props: { name: 'Objetos de cenário', kinds: ['prop'] },
    scenarios: { name: 'Cenários e terreno', kinds: ['map', 'terrain'] },
    definitions: { name: 'Definições e configurações', kinds: ['level', 'mode', 'tower', 'econ'] }
  };
  const KIND_CAT = {}; for (const c in CATEGORIES) for (const k of CATEGORIES[c].kinds) KIND_CAT[k] = c;
  const KIND_NAME = { troop: 'Robô', robot: 'Modelo de robô', 'robot-part': 'Componente de robô', weapon: 'Arma', projectile: 'Projétil', shape: 'Forma', material: 'Material', texture: 'Textura', effect: 'Efeito', prop: 'Objeto de cenário', map: 'Mapa', terrain: 'Terreno', level: 'Nível', mode: 'Modo', tower: 'Torre', econ: 'Economia' };
  /* Tipos que pacotes e editores podem criar. Robô, torre, nível, modo e economia pertencem aos sistemas existentes (somente runtime). */
  const PACK_KINDS = ['robot', 'robot-part', 'weapon', 'projectile', 'shape', 'material', 'texture', 'effect', 'prop', 'map', 'terrain'];
  const providers = [], validators = [];
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const clone = o => JSON.parse(JSON.stringify(o));

  /** Normaliza um item bruto de pacote/fonte. Retorna { entry, errors:[{msg,fix}] }; o entry sempre existe (mesmo inválido). */
  function norm(raw, source) {
    const r = isObj(raw) ? raw : {}, e = [], er = (msg, fix) => e.push({ msg, fix });
    const kind = typeof r.kind === 'string' ? r.kind : '', id = typeof r.id === 'string' ? r.id : '';
    if (!PACK_KINDS.includes(kind)) er('Tipo inválido ou não permitido em pacotes: "' + kind + '".', 'Use um destes tipos: ' + PACK_KINDS.join(', ') + '.');
    if (!ID_RE.test(id)) er('ID inválido: "' + id + '".', 'Use de 1 a 60 caracteres: letras minúsculas, números, ponto, hífen ou sublinhado, iniciando por letra ou número.');
    if (r.category !== undefined && KIND_CAT[kind] && r.category !== KIND_CAT[kind]) er('Categoria "' + r.category + '" incompatível com o tipo "' + kind + '".', 'Use a categoria "' + KIND_CAT[kind] + '" ou omita o campo.');
    if (typeof r.name !== 'string' || !r.name.trim() || r.name.length > 60) er('Nome obrigatório (até 60 caracteres).', 'Informe um nome curto e descritivo.');
    if (r.data !== undefined && !isObj(r.data)) er('"data" deve ser um objeto.', 'Substitua por um objeto JSON (ex.: {}).');
    if (r.refs !== undefined && (!Array.isArray(r.refs) || r.refs.some(x => typeof x !== 'string'))) er('"refs" deve ser uma lista de chaves "tipo:id".', 'Corrija a lista ou remova o campo.');
    if (r.status !== undefined && !['draft', 'published'].includes(r.status)) er('Status inválido: "' + r.status + '".', 'Use "draft" ou "published".');
    try { if (isObj(r.data) && JSON.stringify(r.data).length > 200000) er('Dados acima de 200 KB.', 'Divida o recurso em partes menores e use referências.'); } catch (x) { er('Dados não serializáveis.', 'Remova valores cíclicos ou funções.'); }
    return {
      entry: {
        key: kind + ':' + id, kind, id, category: KIND_CAT[kind] || null, name: typeof r.name === 'string' && r.name.trim() ? r.name.slice(0, 60) : id,
        source, status: r.status === 'draft' ? 'draft' : 'published', rev: Number.isInteger(r.rev) && r.rev > 0 ? r.rev : 1,
        refs: Array.isArray(r.refs) ? r.refs.filter(x => typeof x === 'string') : [], editable: source !== 'runtime', data: isObj(r.data) ? r.data : {}
      }, errors: e
    };
  }

  /** Recursos reais do jogo, lidos dos sistemas existentes a cada chamada (refletem edições em andamento). */
  function builtin() {
    const out = [], uniq = a => [...new Set(a)];
    const add = (kind, id, name, refs, extra) => out.push(Object.assign({ key: kind + ':' + id, kind, id: String(id), category: KIND_CAT[kind], name: String(name || id), source: 'runtime', status: 'published', rev: 1, refs: uniq(refs || []), editable: false, data: null }, extra));
    for (const e of CONTENT.list('troop')) add('troop', e.id, e.name, [], { data: () => e.data() });
    for (const e of CONTENT.list('weapon')) add('weapon', e.id, e.name, e.owner === 'tower' ? ['tower:tower'] : e.owner ? ['troop:' + e.owner] : [], { data: () => e.data() });
    for (const e of CONTENT.list('tower')) add('tower', e.id, e.name, [], { data: () => e.data() });
    add('econ', 'global', 'Economia global', [], { data: () => CONFIG.econ });
    add('map', 'global', 'Mapa global', [], { data: () => CONTENT.map.snapshot() });
    for (const m of CONTENT.modes.list()) add('mode', m.id, m.name, (Array.isArray(m.levels) ? m.levels : []).filter(x => typeof x === 'string').map(x => 'level:' + x), { data: () => CONTENT.modes.get(m.id) });
    for (const l of CONTENT.levels.list()) {
      const refs = (Array.isArray(l.modes) ? l.modes : []).filter(x => typeof x === 'string').map(x => 'mode:' + x);
      if (typeof l.next === 'string') refs.push('level:' + l.next);
      if (l.unlock && typeof l.unlock.after === 'string') refs.push('level:' + l.unlock.after);
      for (const t of TEAMS) {
        for (const k in (l.stats && l.stats[t]) || {}) refs.push(k);                   // chaves "troop:id" / "weapon:id" / "tower:id"
        for (const c in (l.rules && l.rules[t] && l.rules[t].max) || {}) refs.push('troop:' + c);
      }
      if (l.map) refs.push('map:' + l.id);
      add('level', l.id, l.name, refs, { data: () => CONTENT.levels.get(l.id) });
      if (l.map) add('map', l.id, 'Mapa — ' + l.name, [], { data: () => { const x = CONTENT.levels.get(l.id); return x && x.map; } });
    }
    return out;
  }

  /** Varre todas as origens: monta o índice e coleta problemas estruturais, referências e duplicidades. */
  function scan() {
    const entries = [], map = new Map(), issues = [];
    const push = (en, errs) => {
      for (const x of errs || []) issues.push({ lvl: 'error', key: en.key, msg: x.msg, fix: x.fix });
      if (map.has(en.key)) { issues.push({ lvl: 'error', key: en.key, msg: 'ID duplicado: ' + en.key + ' (origem "' + en.source + '" repete a origem "' + map.get(en.key).source + '").', fix: 'Renomeie o ID do recurso duplicado ou remova-o da origem que não deve valer.' }); return; }
      map.set(en.key, en); entries.push(en);
    };
    builtin().forEach(en => push(en));
    for (const p of PACKS.items('assets')) { const n = norm(p.data, 'pack'); n.entry.rev = p.rev; push(n.entry, n.errors); }
    for (const pr of providers) {
      let arr = []; try { arr = pr.fn() || []; } catch (e) { issues.push({ lvl: 'warn', key: pr.name, msg: 'Fonte de recursos "' + pr.name + '" falhou: ' + e.message }); }
      for (const raw of arr) { const n = norm(raw, pr.name); push(n.entry, n.errors); }
    }
    // validadores de dados por tipo (registrados por módulos do runtime, ex.: js/visual/compose.js); só recursos novos
    for (const en of entries) if (en.source !== 'runtime') for (const v of validators) if (v.kinds.includes(en.kind)) {
      try { for (const x of v.fn(en) || []) issues.push({ lvl: x.lvl === 'incomplete' ? (en.status === 'published' ? 'error' : 'warn') : x.lvl || 'error', key: en.key, msg: x.msg + (x.lvl === 'incomplete' ? (en.status === 'published' ? ' (recurso publicado incompleto)' : ' (necessário para publicar)') : ''), fix: x.fix }); } catch (e) { issues.push({ lvl: 'warn', key: en.key, msg: 'Validação de dados falhou: ' + e.message }); }
    }
    // referências: nos recursos do jogo a falha é aviso (conteúdo antigo é tolerado); nos recursos novos é erro
    for (const en of entries) for (const r of en.refs) {
      const lvl = en.source === 'runtime' ? 'warn' : 'error';
      if (r === en.key) issues.push({ lvl: 'error', key: en.key, msg: 'Recurso referencia a si mesmo.', fix: 'Remova a referência circular.' });
      else if (!map.has(r)) issues.push({ lvl, key: en.key, msg: 'Referência quebrada: ' + r, fix: 'Crie ou importe o recurso "' + r + '", ou remova a referência.' });
      else if (en.status === 'published' && map.get(r).status === 'draft') issues.push({ lvl: 'error', key: en.key, msg: 'Recurso publicado depende de rascunho: ' + r, fix: 'Publique "' + r + '" antes ou marque este recurso como rascunho.' });
    }
    // ciclos de referência
    const st = new Map(), stack = [];
    const dfs = k => {
      st.set(k, 1); stack.push(k);
      for (const r of map.get(k).refs) {
        if (r === k || !map.has(r)) continue;
        if (st.get(r) === 1) issues.push({ lvl: map.get(k).source === 'runtime' ? 'warn' : 'error', key: k, msg: 'Referência circular: ' + stack.slice(stack.indexOf(r)).concat(r).join(' → '), fix: 'Remova uma das referências do ciclo.' });
        else if (!st.get(r)) dfs(r);
      }
      stack.pop(); st.set(k, 2);
    };
    for (const k of map.keys()) if (!st.get(k)) dfs(k);
    // regras já existentes nos sistemas do jogo (limites de campos, mapas, regras de nível)
    try { for (const x of CONTENT.validate()) { const k = ['troop', 'weapon', 'tower'].map(t => t + ':' + x.id).find(c => map.has(c)); issues.push({ lvl: x.lvl, key: k || String(x.id), msg: x.msg }); } } catch (e) { issues.push({ lvl: 'warn', key: 'conteúdo', msg: 'Validação de tropas/armas indisponível: ' + e.message }); }
    try { for (const l of CONTENT.levels.list()) for (const m of CONTENT.levels.validate(l)) issues.push({ lvl: 'error', key: 'level:' + l.id, msg: m }); } catch (e) { issues.push({ lvl: 'warn', key: 'nível', msg: 'Validação de níveis indisponível: ' + e.message }); }
    return { entries, map, issues };
  }

  /** Recursos afetados por uma alteração em `key` (dependentes diretos e indiretos). */
  function impact(key) {
    const { entries } = scan(), rev = new Map();
    for (const en of entries) for (const r of en.refs) { if (!rev.has(r)) rev.set(r, []); rev.get(r).push(en.key); }
    const seen = new Set(), q = [key];
    while (q.length) for (const d of rev.get(q.shift()) || []) if (!seen.has(d) && d !== key) { seen.add(d); q.push(d); }
    return [...seen];
  }

  /** Lê um pacote importado (objeto já convertido de JSON). Retorna { items (brutos válidos em estrutura), errors }. */
  function parseImport(obj) {
    const env = PACKS.envelope(obj); if (env.length) return { items: [], errors: env };
    const items = [], errors = [];
    for (const raw of obj.assets || []) { const n = norm(raw, 'import'); if (n.errors.length) errors.push(n.entry.key + ': ' + n.errors[0].msg); else items.push(clone(raw)); }
    if (!(obj.assets || []).length) errors.push('O pacote não contém "assets".');
    return { items, errors };
  }
  /** Monta um pacote exportável (mesmo envelope dos arquivos de content/). */
  const toPack = raws => ({ format: PACKS.FORMAT, formatVersion: PACKS.VERSION, assets: clone(raws) });

  return {
    ID_RE, CATEGORIES, KIND_CAT, KIND_NAME, PACK_KINDS,
    /** Lista recursos. opts: { category, kind, source }. Rascunhos incluídos; use status para filtrar. */
    list(opts) { const o = opts || {}; return scan().entries.filter(e => (!o.category || e.category === o.category) && (!o.kind || e.kind === o.kind) && (!o.source || e.source === o.source) && (!o.status || e.status === o.status)); },
    get: key => scan().map.get(key) || null,
    /** Lista de problemas: [{ lvl:'error'|'warn', key, msg, fix? }]. Vazia = tudo certo. */
    validate: () => scan().issues,
    /** Dados do recurso: em recursos do jogo `data` é uma função (leitura ao vivo); em recursos de pacote é um objeto. */
    dataOf: en => { try { return typeof en.data === 'function' ? en.data() : en.data; } catch (e) { return null; } },
    impact, parseImport, toPack, norm,
    /** Registra uma validação de `data` para os tipos informados: fn(entry) => [{ lvl?, msg, fix? }]. */
    addValidator(kinds, fn) { validators.push({ kinds, fn }); },
    addProvider(name, fn) { const i = providers.findIndex(p => p.name === name); if (i >= 0) providers[i] = { name, fn }; else providers.push({ name, fn }); }
  };
})();
