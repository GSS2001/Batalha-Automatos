'use strict';
/* ===================== VISUAL/CONTEÚDO: ARMAS E PROJÉTEIS NA PARTIDA (runtime) =====================
   Aplica recursos "weapon" (e o "projectile" vinculado) publicados às unidades. Pertence ao RUNTIME: não depende de editors/.
   Sem recurso aplicável, o jogo se comporta exatamente como antes.

   Regras:
   - Só recursos PUBLICADOS e de arquivo (origem 'pack') entram em partidas. Exceção: setPreview (teste do editor, só em memória).
   - A arma vale para as classes listadas em meta.compat ("troop:<classe>"). Lista vazia = não se aplica a nenhuma unidade.
     Se duas armas citarem a mesma classe, vale a primeira (ordem de ID) e há aviso no console.
   - PARÂMETROS (dano, alcance, cadência...): entram como uma camada de configuração ("assets") de CONTENT, SEMPRE ANTES das
     camadas de modo e de nível, que continuam prevalecendo. Os valores do projétil vinculado (proj, falloff, blast, edge)
     prevalecem sobre os da arma. Classes com variantes (ex.: pistola/metralhadora) recebem os mesmos valores em todas as variantes.
     A camada é recriada a cada nova partida (newWorld); unidades já em campo não mudam.
   - APARÊNCIA: a arma é desenhada no robô SOMENTE se a classe tiver modelo de robô (js/visual/robot-skins.js) com ponto de
     montagem: o ponto de montagem da arma é encaixado no do robô e a arma gira em torno do próprio pivô até o alvo.
     A saída do projétil e o efeito de disparo seguem os pontos da arma. Recuo é só visual (não altera a posição real).
   - PROJÉTIL: se a arma tiver projétil vinculado, ele é desenhado em voo, orientado pela trajetória (1 unidade do modelo = 0,05 m).
     Dano, alcance, velocidade e colisão continuam vindo da simulação, nunca do desenho.
   - Limitações: a rotação da arma é instantânea (sem velocidade de giro); o desenho da arma fica por cima do modelo do robô. */
const ARMS = (() => {
  const TTL = 4000, UNIT_M = 0.05, PROJ_KEYS = ['proj', 'falloff', 'blast', 'edge'];
  let cache = null, stamp = -1e9; const preview = {}, warned = new Set();
  const warn = (k, m) => { if (!warned.has(k)) { warned.add(k); console.warn('[armas] ' + k + ': ' + m); } };
  const pick = (o, keys) => { const r = {}; for (const k of keys) if (o && typeof o[k] === 'number') r[k] = o[k]; return r; };
  const clean = (d, kind, refs) => !!d && COMPOSE.validate(d, { refs: refs || COMPOSE.refsOf(d), kind }).every(x => x.lvl === 'warn');

  function make(doc, key, projDoc, projKey) {
    const P = t => { const p = (doc.points || []).find(q => q.type === t); return p ? COMPOSE.pointWorld(doc, p) : null; };
    const mount = P('mount'), pivot = P('pivot'), aim = P('aim'), muzzle = P('muzzle'); if (!mount || !pivot || !aim || !muzzle) return null;
    return {
      key, doc, mount, pivot, muzzle, flash: P('flash') || muzzle, base: Math.atan2(aim[1] - pivot[1], aim[0] - pivot[0]), fx: doc.fx || {},
      params: Object.assign(pick(doc.params, Object.keys(SCHEMA.weapon)), projDoc ? pick(projDoc.params, PROJ_KEYS) : {}), proj: projDoc ? { key: projKey, doc: projDoc } : null
    };
  }
  function rebuild() {
    const m = {}; cache = m; stamp = performance.now();
    try {
      for (const en of ASSETS.list({ kind: 'weapon', source: 'pack' })) {
        const d = ASSETS.dataOf(en), compat = d && d.meta && Array.isArray(d.meta.compat) ? d.meta.compat : []; if (en.status !== 'published' || !compat.length) continue;
        if (!clean(d, 'weapon', en.refs)) { warn(en.key, 'arma inválida; ignorada'); continue; }
        let pd = null, pk = d.meta.projectile;
        if (pk) { const pe = ASSETS.get(pk); pd = pe && pe.status === 'published' && pe.source === 'pack' ? ASSETS.dataOf(pe) : null; if (!clean(pd, 'projectile', pe && pe.refs)) { warn(en.key, 'projétil vinculado ausente, não publicado ou inválido; ignorado'); pd = null; pk = null; } }
        const rec = make(d, en.key, pd, pk); if (!rec) { warn(en.key, 'pontos funcionais incompletos; ignorada'); continue; }
        for (const t of compat) { const cls = String(t).slice(6); if (!CONFIG.classes[cls]) continue; if (m[cls]) warn(en.key, 'classe "' + cls + '" já usa ' + m[cls].key); else m[cls] = rec; }
      }
    } catch (e) { warn('cache', e.message); }
  }
  const all = () => { if (!cache || performance.now() - stamp > TTL) rebuild(); return Object.assign({}, cache, preview); };
  /** Arma aplicável à classe ({ doc, mount, pivot, muzzle, flash, base, fx, params, proj }) ou null. */
  function forClass(cls) { if (preview[cls]) return preview[cls]; if (!cache || performance.now() - stamp > TTL) rebuild(); return cache[cls] || null; }

  /** Recria a camada de parâmetros "assets" (chamado em newWorld, antes das camadas de modo e nível). */
  function apply() {
    CONTENT.popLayer('assets'); const w = {}, m = all();
    for (const cls in m) {
      const p = m[cls].params, b = CONFIG.classes[cls]; if (!b || !Object.keys(p).length) continue;
      if (b.variants) for (const v in b.variants) w[cls + '.' + v] = Object.assign({}, p); else w[cls] = Object.assign({}, p);
    }
    if (Object.keys(w).length) CONTENT.layers.unshift({ name: 'assets', data: { weapons: w } }); // primeira da lista: modo e nível prevalecem
  }
  /** Desenha o projétil vinculado (em voo). Retorna false se não houver (usar o traço padrão). */
  function drawProjectile(g, p, px) {
    const rec = p.src && p.src.cls ? forClass(p.src.cls) : null; if (!rec || !rec.proj) return false;
    const k = px * UNIT_M; g.save(); g.translate(p.x * px, p.y * px); g.rotate(Math.atan2(p.dy, p.dx) + Math.PI / 2); g.scale(k, k);
    try { COMPOSE.draw(g, rec.proj.doc, { resolve: COMPOSE.resolver(), lineMin: 1 / k }); } finally { g.restore(); }
    return true;
  }
  /** Teste em memória (editor): aplica a arma às classes dadas. Retorna true ou o motivo da recusa. */
  function setPreview(classes, doc, projDoc, projKey) {
    const bad = COMPOSE.validate(doc, { refs: COMPOSE.refsOf(doc), kind: 'weapon' }).find(x => x.lvl !== 'warn' && x.lvl !== 'incomplete');
    if (bad) return 'A arma possui erro: ' + bad.msg; if (!clean(doc, 'weapon')) return 'A arma está incompleta (veja Validação).';
    if (projDoc && !clean(projDoc, 'projectile')) return 'O projétil vinculado possui erros ou está incompleto.';
    const rec = make(JSON.parse(JSON.stringify(doc)), 'preview', projDoc ? JSON.parse(JSON.stringify(projDoc)) : null, projKey); if (!rec) return 'Faltam pontos funcionais (montagem, pivô, saída, orientação).';
    for (const c of classes) if (CONFIG.classes[c]) preview[c] = rec; apply(); return true;
  }
  const clearPreview = () => { for (const k of Object.keys(preview)) delete preview[k]; apply(); };
  return { forClass, apply, drawProjectile, setPreview, clearPreview, refresh() { cache = null; }, UNIT_M, previewing: () => Object.keys(preview) };
})();
