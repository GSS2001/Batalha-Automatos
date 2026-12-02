'use strict';
/* ===================== VISUAL: COMPOSIÇÕES DE FORMAS (runtime) =====================
   Modelo de dados, renderização e validação das peças desenhadas por polígonos (tipos "shape" e "robot-part"
   da biblioteca de recursos). Pertence ao RUNTIME: o editor (editors/shape-editor.js) usa exatamente este código
   para desenhar e validar; o jogo poderá usá-lo sem depender de nenhum editor.

   Documento (data do recurso):
     { v:1, layers:[{ id, name, visible, locked }], nodes:[ nó ] }
     - layers: a ORDEM DO ARRAY é a ordem de desenho (primeira = fundo). Dentro da camada, vale a ordem do array nodes.
     - nó poly: { id, name, type:'poly', pts:[[x,y]...], x, y, rot(graus), sx, sy, parent, layer, visible, locked, mat, fill, stroke, sw }
     - nó ref : { id, name, type:'ref', ref:'shape:id'|'robot-part:id', x, y, rot, sx, sy, parent, layer, visible, locked } (instância de outro recurso)
   Pontos funcionais (opcional): points:[{ id, name, type, node, x, y }] (ver POINT_TYPES); meta (opcional, tipo "robot"): { troop:'troop:id', scale:0.2–5 }.
   Hierarquia mecânica (parent) e ordem de desenho (layer) são independentes: o parent só compõe as transformações
   (posição, rotação, escala); a camada decide quem aparece na frente.
   Escala negativa espelha a peça. Unidades: coordenadas locais do documento (sem relação com pixels da tela). */
const COMPOSE = (() => {
  const VERSION = 1, MAX = { layers: 16, nodes: 200, pts: 64, points: 64, depth: 4, coord: 2000 };
  const MATERIALS = {
    plain: { name: 'Liso', shade: 0 }, metal: { name: 'Metal', shade: 0.28 }, armor: { name: 'Blindagem', shade: 0.2 },
    rubber: { name: 'Borracha', shade: 0.08 }, glass: { name: 'Vidro', shade: 0.35, alpha: 0.8 }, energy: { name: 'Energia', shade: 0.1, glow: true }
  };
  const DEFAULT_LAYERS = [['base', 'Base'], ['body', 'Corpo'], ['armor', 'Blindagem'], ['weapons', 'Armas'], ['fx', 'Efeitos'], ['deco', 'Decoração']];
  const REF_RE = /^(shape|robot-part):[a-z0-9][a-z0-9_.-]{0,59}$/, RES_RE = /^(shape|robot-part|projectile):[a-z0-9][a-z0-9_.-]{0,59}$/, PROJ_KEYS = ['proj', 'falloff', 'blast', 'edge'], HEX = /^#[0-9a-f]{6}$/i;
  /* Efeitos visuais de arma (doc.fx): intervalos aceitos. Não alteram dano nem alcance. */
  const FX_RANGES = { recoilDist: [0, 20], recoilMs: [20, 1000], flashSize: [0.5, 3], flashMs: [20, 300] };
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), num = v => typeof v === 'number' && isFinite(v);

  /* ---- criação ---- */
  const newDoc = () => ({ v: VERSION, layers: DEFAULT_LAYERS.map(([id, name]) => ({ id, name, visible: true, locked: false })), nodes: [], points: [] });
  /* Pontos funcionais: { id, name, type, node, x, y }. (x,y) são coordenadas LOCAIS da peça dona (node) ou do modelo (node = null);
     por isso o ponto acompanha posição, rotação e escala da peça. Direção "para frente" do modelo: -y.
     [rótulo, cor, sigla] */
  const POINT_TYPES = {
    mount: ['Ponto de montagem', '#22c55e', 'M'], pivot: ['Pivô de rotação', '#3b82f6', 'P'], muzzle: ['Saída do projétil', '#ef4444', 'S'],
    flash: ['Efeito de disparo', '#f59e0b', 'E'], aim: ['Orientação (mira)', '#a855f7', 'O'], connect: ['Ponto de conexão', '#14b8a6', 'C']
  };
  /** Modelos predefinidos (documentos completos e editáveis). 'tank': chassi, esteiras, blindagem, torre, canhão e pontos funcionais. */
  /** Modelos de arma ('weapon') e projéteis ('bullet', 'missile'). Frente/direção de disparo: -y. */
  function simpleTemplate(id, d) {
    const add = (nid, name, layer, o) => d.nodes.push(newNode(d, 'poly', layer, Object.assign({ id: nid, name }, o)));
    if (id === 'weapon') {
      add('base', 'Base', 'body', { pts: [[-10, -8], [10, -8], [10, 12], [-10, 12]], mat: 'armor', fill: '#5b6b7e' });
      add('barrel', 'Cano', 'weapons', { y: -8, parent: 'base', pts: [[-3, -34], [3, -34], [3, 0], [-3, 0]], mat: 'metal', fill: '#3c4653' });
      add('brake', 'Freio de boca', 'weapons', { parent: 'barrel', pts: [[-5, -38], [5, -38], [5, -34], [-5, -34]], mat: 'metal', fill: '#2a323c' });
      d.points.push({ id: 'p1', name: 'Montagem', type: 'mount', node: 'base', x: 0, y: 10 }, { id: 'p2', name: 'Pivô de rotação', type: 'pivot', node: 'base', x: 0, y: 0 },
        { id: 'p3', name: 'Saída do projétil', type: 'muzzle', node: 'barrel', x: 0, y: -38 }, { id: 'p4', name: 'Efeito de disparo', type: 'flash', node: 'barrel', x: 0, y: -40 }, { id: 'p5', name: 'Orientação', type: 'aim', node: 'barrel', x: 0, y: -70 });
      d.params = { dmg: 10, range: 8, cd: 0.7, proj: 20, jitter: 0.04 }; d.fx = { recoilDist: 4, recoilMs: 120, flashSize: 1, flashMs: 80 };
    } else if (id === 'bullet') {
      add('body', 'Corpo', 'body', { pts: [[-2, -5], [2, -5], [2, 6], [-2, 6]], mat: 'metal', fill: '#e0c068' });
      add('tip', 'Ponta', 'body', { pts: [[-2, -5], [2, -5], [0, -11]], mat: 'metal', fill: '#b8923a' });
      add('trail', 'Rastro', 'fx', { pts: [[-1.5, 6], [1.5, 6], [0, 20]], mat: 'energy', fill: '#ffb347', sw: 0 });
      d.params = { proj: 20 };
    } else if (id === 'missile') {
      add('body', 'Corpo', 'body', { pts: [[-3, -14], [3, -14], [3, 14], [-3, 14]], mat: 'armor', fill: '#aab4c2' });
      add('tip', 'Ponta', 'armor', { pts: [[-3, -14], [3, -14], [0, -24]], mat: 'metal', fill: '#c0392b' });
      add('finL', 'Aleta esquerda', 'base', { pts: [[-3, 4], [-9, 16], [-3, 14]], mat: 'metal', fill: '#7a8aa0' });
      add('finR', 'Aleta direita', 'base', { pts: [[3, 4], [9, 16], [3, 14]], mat: 'metal', fill: '#7a8aa0' });
      add('flame', 'Propulsão', 'fx', { pts: [[-2.5, 14], [2.5, 14], [0, 30]], mat: 'energy', fill: '#ff7b2f', sw: 0 });
      d.params = { proj: 14, blast: 2, edge: 0.4, falloff: 0 };
    }
    return d;
  }
  function template(id) {
    const d = newDoc(); if (id === 'weapon' || id === 'bullet' || id === 'missile') return simpleTemplate(id, d); if (id !== 'tank') return d;
    const add = (nid, name, layer, o) => d.nodes.push(newNode(d, 'poly', layer, Object.assign({ id: nid, name }, o)));
    const rr = v => Math.round(v * 100) / 100, circ = PRESETS.circle[1]().map(p => [rr(p[0] * 0.8), rr(p[1] * 0.8)]);
    add('chassis', 'Chassi', 'body', { pts: [[-20, -34], [20, -34], [24, 30], [-24, 30]], mat: 'armor', fill: '#5b6b7e' });
    add('trackL', 'Esteira esquerda', 'base', { x: -32, pts: [[-8, -36], [8, -36], [8, 36], [-8, 36]], mat: 'rubber', fill: '#2a2f36' });
    add('trackR', 'Esteira direita', 'base', { x: 32, pts: [[-8, -36], [8, -36], [8, 36], [-8, 36]], mat: 'rubber', fill: '#2a2f36' });
    add('armorF', 'Blindagem frontal', 'armor', { y: -30, parent: 'chassis', pts: [[-18, -4], [18, -4], [14, 6], [-14, 6]], mat: 'armor', fill: '#7a8aa0' });
    add('turret', 'Torre', 'armor', { y: -2, parent: 'chassis', pts: circ, mat: 'metal', fill: '#6f8197' });
    add('cannon', 'Canhão', 'weapons', { parent: 'turret', pts: [[-4, -34], [4, -34], [4, 0], [-4, 0]], mat: 'metal', fill: '#3c4653' });
    d.points.push({ id: 'p1', name: 'Montagem da torre', type: 'mount', node: 'chassis', x: 0, y: -2 }, { id: 'p2', name: 'Pivô da torre', type: 'pivot', node: 'turret', x: 0, y: 0 },
      { id: 'p3', name: 'Saída do projétil', type: 'muzzle', node: 'cannon', x: 0, y: -34 }, { id: 'p4', name: 'Clarão do disparo', type: 'flash', node: 'cannon', x: 0, y: -37 },
      { id: 'p5', name: 'Orientação do canhão', type: 'aim', node: 'cannon', x: 0, y: -60 });
    return d;
  }
  const PRESETS = {
    rect: ['Retângulo', () => [[-30, -20], [30, -20], [30, 20], [-30, 20]]],
    trapezoid: ['Trapézio', () => [[-20, -20], [20, -20], [34, 20], [-34, 20]]],
    triangle: ['Triângulo', () => [[0, -24], [26, 20], [-26, 20]]],
    hexagon: ['Hexágono', () => Array.from({ length: 6 }, (_, i) => [Math.round(26 * Math.cos(i * Math.PI / 3 - Math.PI / 2) * 100) / 100, Math.round(26 * Math.sin(i * Math.PI / 3 - Math.PI / 2) * 100) / 100])],
    circle: ['Círculo', () => Array.from({ length: 16 }, (_, i) => [Math.round(20 * Math.cos(i * Math.PI / 8) * 100) / 100, Math.round(20 * Math.sin(i * Math.PI / 8) * 100) / 100])],
    barrel: ['Cano', () => [[-4, -40], [4, -40], [4, 0], [-4, 0]]]
  };
  function uid(doc, prefix) { const used = new Set(doc.nodes.map(n => n.id)); let i = 1; while (used.has(prefix + i)) i++; return prefix + i; }
  function newNode(doc, type, layer, o) {
    return Object.assign({ id: uid(doc, 'n'), name: 'Peça', type, x: 0, y: 0, rot: 0, sx: 1, sy: 1, parent: null, layer, visible: true, locked: false },
      type === 'poly' ? { mat: 'metal', fill: '#6b7a8f', stroke: '#1d2733', sw: 2 } : {}, o || {});
  }

  /* ---- matrizes 2D [a,b,c,d,e,f] (mesma convenção de ctx.transform) ---- */
  const localM = n => { const r = (n.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [c * n.sx, s * n.sx, -s * n.sy, c * n.sy, n.x, n.y]; };
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  function inv(m) { const d = m[0] * m[3] - m[1] * m[2] || 1e-9; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d]; }
  const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const index = doc => new Map(doc.nodes.map(n => [n.id, n]));
  /** Matriz do nó no espaço do documento (compõe os pais). Ciclo de parentesco: ignora o restante da cadeia. */
  function worldM(byId, n, memo, seen) {
    if (memo.has(n.id)) return memo.get(n.id);
    seen = seen || new Set(); if (seen.has(n.id)) return localM(n); seen.add(n.id);
    const p = n.parent && byId.get(n.parent), m = p ? mul(worldM(byId, p, memo, seen), localM(n)) : localM(n);
    memo.set(n.id, m); return m;
  }

  /* ---- geometria ---- */
  /** Contorno local do nó: pontos (poly) ou retângulo dos limites do recurso referenciado (ref). */
  function nodePoly(n, resolve, depth) {
    if (n.type !== 'ref') return n.pts || [];
    const sub = resolve && (depth || 0) < MAX.depth ? resolve(n.ref) : null, b = sub && bounds(sub, resolve, (depth || 0) + 1);
    return b ? [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]] : [[-10, -10], [10, -10], [10, 10], [-10, 10]];
  }
  /** Contorno do nó no espaço do documento. */
  /** Posição de um ponto funcional no espaço do documento. */
  function pointWorld(doc, p, byId, memo) { const b = byId || index(doc), o = p.node && b.get(p.node); return o ? apply(worldM(b, o, memo || new Map()), p.x, p.y) : [p.x, p.y]; }
  function worldPts(doc, n, resolve, byId, memo) {
    const m = worldM(byId || index(doc), n, memo || new Map()); return nodePoly(n, resolve).map(p => apply(m, p[0], p[1]));
  }
  function bounds(doc, resolve, depth) {
    const byId = index(doc), memo = new Map(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const n of doc.nodes) { const m = worldM(byId, n, memo); for (const p of nodePoly(n, resolve, depth)) { const q = apply(m, p[0], p[1]); x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } }
    return x0 > x1 ? null : { x0, y0, x1, y1 };
  }
  const area = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  function selfCross(pts) {
    const o = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue; // arestas adjacentes (fechamento do polígono)
      const a = pts[i], b = pts[(i + 1) % n], c = pts[j], d = pts[(j + 1) % n];
      if (o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b)) return true;
    }
    return false;
  }

  /* ---- renderização ---- */
  function drawPoly(ctx, n, lineMin) {
    const pts = n.pts; if (!pts || pts.length < 3) return;
    const mat = MATERIALS[n.mat] || MATERIALS.plain;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath();
    ctx.save(); if (mat.alpha) ctx.globalAlpha *= mat.alpha; if (mat.glow) { ctx.shadowColor = n.fill; ctx.shadowBlur = 10; } ctx.fillStyle = n.fill; ctx.fill(); ctx.restore();
    if (mat.shade) { // brilho/sombra diagonal simples que identifica o material
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
      const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(255,255,255,' + mat.shade + ')'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,' + mat.shade + ')');
      ctx.fillStyle = g; ctx.fill();
    }
    if (n.sw > 0) { ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(n.sw, lineMin || 0); ctx.strokeStyle = n.stroke; ctx.stroke(); }
  }
  /** Desenha o documento no sistema de coordenadas atual do ctx. opts: { resolve(chave) => documento|null, lineMin: espessura mínima do contorno em unidades do modelo }. */
  function draw(ctx, doc, opts) {
    const o = opts || {}, depth = o.depth || 0; if (!doc || !Array.isArray(doc.layers) || !Array.isArray(doc.nodes) || depth > MAX.depth) return;
    const byId = index(doc), memo = new Map();
    for (const L of doc.layers) {
      if (!L.visible) continue;
      for (const n of doc.nodes) {
        if (n.layer !== L.id || n.visible === false) continue;
        const m = worldM(byId, n, memo); ctx.save(); ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
        try { if (n.type === 'ref') { const sub = o.resolve && o.resolve(n.ref); if (sub) draw(ctx, sub, { resolve: o.resolve, depth: depth + 1, lineMin: o.lineMin }); } else drawPoly(ctx, n, o.lineMin); } finally { ctx.restore(); }
      }
    }
  }

  /* ---- validação ---- */
  const metaRefs = doc => { const m = doc && isObj(doc.meta) ? doc.meta : {}; return [m.troop, m.projectile].concat(Array.isArray(m.compat) ? m.compat : []).filter(x => typeof x === 'string'); };
  const refsOf = doc => [...new Set((doc && Array.isArray(doc.nodes) ? doc.nodes : []).filter(n => n && n.type === 'ref' && typeof n.ref === 'string').map(n => n.ref).concat(metaRefs(doc)))];
  /** Lista de problemas [{ msg, fix, lvl? }]; vazia = válido. entry (opcional): recurso da biblioteca, para conferir refs. */
  function validate(doc, entry) {
    const out = [], e = (msg, fix, lvl) => out.push({ msg, fix, lvl });
    if (isObj(doc) && !Object.keys(doc).length) return [{ msg: 'Recurso vazio (sem camadas nem peças).', fix: 'Abra-o no editor de Formas e Camadas para montar o conteúdo.', lvl: 'warn' }];
    if (!isObj(doc) || doc.v !== VERSION) return [{ msg: 'Dados de composição inválidos (versão diferente de ' + VERSION + ').', fix: 'Abra e salve o recurso novamente pelo editor de Formas e Camadas.' }];
    if (!Array.isArray(doc.layers) || !doc.layers.length || doc.layers.length > MAX.layers) { e('Camadas: são aceitas de 1 a ' + MAX.layers + '.', 'Crie ao menos uma camada.'); return out; }
    if (!Array.isArray(doc.nodes) || doc.nodes.length > MAX.nodes) { e('Peças: são aceitas até ' + MAX.nodes + '.', 'Divida o recurso em componentes reutilizáveis.'); return out; }
    const lids = new Set();
    for (const L of doc.layers) { if (!isObj(L) || typeof L.id !== 'string' || !L.id || lids.has(L.id)) e('Camada com ID ausente ou repetido.', 'Recrie a camada.'); else lids.add(L.id); if (isObj(L) && (typeof L.name !== 'string' || !L.name.trim())) e('Camada "' + L.id + '" sem nome.', 'Renomeie a camada.'); }
    const ids = new Set(); for (const n of doc.nodes) if (isObj(n) && typeof n.id === 'string') { if (ids.has(n.id)) e('ID de peça repetido: ' + n.id, 'Exclua ou duplique a peça novamente.'); ids.add(n.id); }
    const byId = new Map(doc.nodes.filter(isObj).map(n => [n.id, n]));
    for (const n of doc.nodes) {
      if (!isObj(n) || typeof n.id !== 'string') { e('Peça inválida.', 'Exclua a peça.'); continue; }
      const t = '"' + n.id + '": ';
      if (!lids.has(n.layer)) e(t + 'camada inexistente (' + n.layer + ').', 'Mova a peça para uma camada existente.');
      if (n.parent !== null && n.parent !== undefined) { if (!byId.has(n.parent)) e(t + 'pai inexistente (' + n.parent + ').', 'Defina outro pai ou remova o vínculo.'); else { let p = n, k = 0; while (p && p.parent && k++ <= doc.nodes.length) p = byId.get(p.parent); if (k > doc.nodes.length) e(t + 'hierarquia circular.', 'Remova o vínculo de pai desta peça.'); } }
      for (const f of ['x', 'y', 'rot']) if (!num(n[f]) || Math.abs(n[f]) > MAX.coord) e(t + 'campo "' + f + '" inválido.', 'Use um número entre -' + MAX.coord + ' e ' + MAX.coord + '.');
      for (const f of ['sx', 'sy']) if (!num(n[f]) || Math.abs(n[f]) < 0.01 || Math.abs(n[f]) > 50) e(t + 'escala "' + f + '" fora de 0,01–50 (negativo = espelhado).', 'Ajuste a escala.');
      if (n.type === 'poly') {
        const p = n.pts;
        if (!Array.isArray(p) || p.length < 3 || p.length > MAX.pts || p.some(q => !Array.isArray(q) || q.length !== 2 || !num(q[0]) || !num(q[1]) || Math.abs(q[0]) > MAX.coord || Math.abs(q[1]) > MAX.coord)) { e(t + 'polígono deve ter de 3 a ' + MAX.pts + ' pontos numéricos.', 'Adicione ou remova pontos.'); continue; }
        if (Math.abs(area(p)) < 1e-3) e(t + 'polígono sem área.', 'Afaste os pontos para formar uma superfície.');
        else if (selfCross(p)) e(t + 'polígono com arestas que se cruzam.', 'Reposicione os pontos para eliminar o cruzamento.', 'warn');
        if (!MATERIALS[n.mat]) e(t + 'material desconhecido (' + n.mat + ').', 'Escolha um material da lista.');
        if (!HEX.test(n.fill || '') || !HEX.test(n.stroke || '')) e(t + 'cor inválida (use #rrggbb).', 'Escolha as cores no seletor.');
        if (!num(n.sw) || n.sw < 0 || n.sw > 12) e(t + 'espessura do contorno fora de 0–12.', 'Ajuste o contorno.');
      } else if (n.type === 'ref') {
        if (!REF_RE.test(n.ref || '')) e(t + 'referência inválida (' + n.ref + ').', 'Use "shape:id" ou "robot-part:id".');
        else if (entry && !(entry.refs || []).includes(n.ref)) e(t + 'referência ' + n.ref + ' ausente na lista de referências do recurso.', 'Salve o recurso novamente pelo editor para atualizar as referências.');
      } else e(t + 'tipo de peça desconhecido (' + n.type + ').', 'Exclua a peça.');
    }
    if (doc.points !== undefined) {
      if (!Array.isArray(doc.points) || doc.points.length > MAX.points) e('Pontos funcionais: lista inválida ou acima de ' + MAX.points + '.', 'Remova os pontos excedentes.');
      else {
        const pids = new Set();
        for (const p of doc.points) {
          if (!isObj(p) || typeof p.id !== 'string' || !p.id) { e('Ponto funcional inválido.', 'Exclua o ponto.'); continue; }
          const t = 'Ponto "' + p.id + '": ';
          if (pids.has(p.id)) e(t + 'ID repetido.', 'Exclua o ponto duplicado.'); pids.add(p.id);
          if (!POINT_TYPES[p.type]) e(t + 'tipo desconhecido (' + p.type + ').', 'Use: ' + Object.keys(POINT_TYPES).join(', ') + '.');
          if (p.node !== null && p.node !== undefined && !byId.has(p.node)) e(t + 'peça dona inexistente (' + p.node + ').', 'Escolha outra peça ou o espaço do modelo.');
          for (const f of ['x', 'y']) if (!num(p[f]) || Math.abs(p[f]) > MAX.coord) e(t + 'coordenada "' + f + '" inválida.', 'Use um número entre -' + MAX.coord + ' e ' + MAX.coord + '.');
        }
      }
    }
    if (doc.meta !== undefined) {
      if (!isObj(doc.meta) || (doc.meta.troop !== undefined && !/^troop:[a-z0-9][a-z0-9_.-]*$/.test(doc.meta.troop || ''))) e('Vínculo com robô do jogo inválido.', 'Escolha um robô da lista ou remova o vínculo.');
      else if (doc.meta.scale !== undefined && (!num(doc.meta.scale) || doc.meta.scale < 0.2 || doc.meta.scale > 5)) e('Escala na partida fora de 0,2–5.', 'Ajuste a escala do modelo.');
      else if (doc.meta.troop && entry && !(entry.refs || []).includes(doc.meta.troop)) e('Vínculo ' + doc.meta.troop + ' ausente na lista de referências do recurso.', 'Salve o recurso novamente pelo editor.');
    }
    // pontos obrigatórios por tipo de recurso
    if (entry && entry.kind === 'robot' && !(Array.isArray(doc.points) && doc.points.some(p => p && p.type === 'mount'))) e('Modelo de robô sem ponto de montagem.', 'Adicione um ponto do tipo "Ponto de montagem" onde as armas se conectam.', 'warn');
    // vínculos de armas (projétil, compatibilidade com robôs)
    if (isObj(doc.meta)) {
      const m = doc.meta, has = k => !entry || (entry.refs || []).includes(k);
      if (m.projectile !== undefined) { if (!/^projectile:[a-z0-9][a-z0-9_.-]{0,59}$/.test(m.projectile || '')) e('Vínculo de projétil inválido.', 'Escolha um projétil da lista ou remova o vínculo.'); else if (!has(m.projectile)) e('Vínculo ' + m.projectile + ' ausente na lista de referências do recurso.', 'Salve o recurso novamente pelo editor.'); }
      if (m.compat !== undefined) { if (!Array.isArray(m.compat) || m.compat.some(x => !/^troop:[a-z0-9][a-z0-9_.-]*$/.test(x || ''))) e('Lista de compatibilidade inválida.', 'Marque os robôs pelo editor.'); else for (const x of m.compat) if (!has(x)) e('Compatibilidade ' + x + ' ausente na lista de referências do recurso.', 'Salve o recurso novamente pelo editor.'); }
    }
    // parâmetros de comportamento e efeitos visuais; lvl 'incomplete' = obrigatório apenas para publicar (rascunho pode ficar incompleto)
    const kind = entry && entry.kind, SW = typeof SCHEMA !== 'undefined' ? SCHEMA.weapon : null;
    if (SW && (kind === 'weapon' || kind === 'projectile')) {
      const allowed = kind === 'weapon' ? Object.keys(SW) : PROJ_KEYS, need = kind === 'weapon' ? ['dmg', 'range', 'cd'] : ['proj'], p = doc.params;
      if (p !== undefined && !isObj(p)) e('"params" deve ser um objeto.', 'Corrija os parâmetros pelo editor.');
      else {
        for (const f of need) if (!p || p[f] === undefined) e('Parâmetro obrigatório ausente: ' + f + '.', 'Preencha o campo no painel de parâmetros.', 'incomplete');
        for (const f in p || {}) { if (!allowed.includes(f)) e('Parâmetro não suportado pelo jogo: ' + f + '.', 'Remova-o. Aceitos: ' + allowed.join(', ') + '.'); else if (!num(p[f]) || p[f] < SW[f][0] || p[f] > SW[f][1]) e('Parâmetro "' + f + '" fora do intervalo ' + SW[f][0] + '–' + SW[f][1] + '.', 'Ajuste o valor.'); }
      }
      if (doc.fx !== undefined) {
        if (!isObj(doc.fx)) e('"fx" deve ser um objeto.', 'Corrija os efeitos visuais.');
        else for (const f in doc.fx) { const r = FX_RANGES[f]; if (!r) e('Efeito visual desconhecido: ' + f + '.', 'Remova o campo.'); else if (!num(doc.fx[f]) || doc.fx[f] < r[0] || doc.fx[f] > r[1]) e('Efeito "' + f + '" fora de ' + r[0] + '–' + r[1] + '.', 'Ajuste o valor.'); }
      }
    }
    // armas: pontos obrigatórios e coerência entre cano, saída do projétil e efeito de disparo
    if (kind === 'weapon') {
      const pts = Array.isArray(doc.points) ? doc.points : [], first = t => pts.find(q => q && q.type === t), W = t => { const q = first(t); return q ? pointWorld(doc, q, byId) : null; };
      for (const t of ['mount', 'pivot', 'muzzle', 'flash', 'aim']) if (!first(t)) e('Ponto obrigatório ausente: ' + POINT_TYPES[t][0] + '.', 'Adicione um ponto do tipo "' + POINT_TYPES[t][0] + '".', 'incomplete');
      const pv = W('pivot'), mz = W('muzzle'), am = W('aim'), fl = W('flash');
      if (pv && mz && am) { let d = Math.abs(Math.atan2(mz[1] - pv[1], mz[0] - pv[0]) - Math.atan2(am[1] - pv[1], am[0] - pv[0])); d = Math.min(d, 2 * Math.PI - d); if (d > 0.35) e('Saída do projétil e orientação apontam para direções diferentes (' + Math.round(d * 180 / Math.PI) + '°).', 'Alinhe "Orientação" e "Saída do projétil" na direção do cano, a partir do pivô.', 'warn'); }
      if (!(isObj(doc.meta) && Array.isArray(doc.meta.compat) && doc.meta.compat.length)) e('Arma sem robôs compatíveis: não será aplicada a nenhuma unidade na partida.', 'Marque ao menos um robô compatível.', 'warn');
      if (mz && fl && Math.hypot(mz[0] - fl[0], mz[1] - fl[1]) > 20) e('Efeito de disparo distante da saída do projétil.', 'Aproxime o ponto de efeito da ponta do cano.', 'warn');
    }
    return out;
  }
  /** Documento de arma a partir da configuração real de uma arma do jogo (cópia independente dos parâmetros). */
  function weaponFromConfig(c) { const d = template('weapon'), S = typeof SCHEMA !== 'undefined' ? SCHEMA.weapon : {}; d.params = {}; for (const k in S) if (c && num(c[k])) d.params[k] = c[k]; return d; }
  /** Resolve a chave "tipo:id" para o documento de um recurso da biblioteca (somente shape/robot-part). */
  const resolver = () => key => { if (!RES_RE.test(key || '')) return null; const en = typeof ASSETS !== 'undefined' && ASSETS.get(key); const d = en && ASSETS.dataOf(en); return d && d.v === VERSION ? d : null; };

  if (typeof ASSETS !== 'undefined') ASSETS.addValidator(['shape', 'robot-part', 'robot', 'weapon', 'projectile'], en => validate(ASSETS.dataOf(en), en));
  return { VERSION, MAX, MATERIALS, DEFAULT_LAYERS, PRESETS, POINT_TYPES, FX_RANGES, template, weaponFromConfig, pointWorld, REF_RE, newDoc, newNode, uid, localM, mul, inv, apply, index, worldM, worldPts, nodePoly, bounds, area, selfCross, draw, validate, refsOf, resolver };
})();
