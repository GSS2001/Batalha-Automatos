'use strict';
/* ===================== CONTEÚDO: OBJETOS DE CENÁRIO =====================
   Cada objeto do mapa (map.props) = { id, type, name, x, y (m), rot (graus), scale, variant, ...propriedades aplicáveis ao tipo }.
   O tipo define categoria, tamanho-base (m), aparências e QUAIS propriedades existem (fields); o Inspetor só mostra o que se aplica.
   Tipos desconhecidos (ex.: conteúdo de versão mais nova) são PRESERVADOS e ignorados na exibição, sem invalidar o mapa.
   Colisão, linha de visão, destruição e explosão em partida são tratadas em js/core/props.js. */
(function () {
  const num = v => typeof v === 'number' && isFinite(v), clone = o => JSON.parse(JSON.stringify(o)), MAX = 300;
  const CATS = [['debris', 'Destroços'], ['structure', 'Estruturas'], ['decor', 'Decoração'], ['destructible', 'Objetos Destrutíveis'], ['interactive', 'Elementos Interativos']];
  const VARIANTS = { intact: 'Intacto', light: 'Levemente danificado', heavy: 'Muito danificado', destroyed: 'Destruído' }, ALLV = Object.keys(VARIANTS);
  /** Valores usados quando o tipo não define o padrão da propriedade. */
  const BASE = { collide: false, blockLos: false, destructible: false, hp: 100, onDestroy: 'remove', debris: 20, explosion: { radius: 3, damage: 50 } };
  /** fields: propriedades aplicáveis (collide, blockLos, destructible, explosion). Com destructible ativo valem também hp, onDestroy e debris. */
  const TYPES = {
    'robot-scrap': { cat: 'debris', name: 'Peças de robô destruído', size: [1.4, 1], variants: ['intact'], fields: [], def: {} },
    'barricade': { cat: 'structure', name: 'Barricada reforçada', size: [3, 1], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: true, hp: 200 } },
    'oil-stain': { cat: 'decor', name: 'Mancha de óleo', size: [2, 1.4], variants: ['intact'], fields: [], def: {} },
    'crate-metal': { cat: 'destructible', name: 'Caixa metálica', size: [1.2, 1.2], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: true, destructible: true, hp: 80 } },
    'barrel-explosive': { cat: 'interactive', name: 'Barril explosivo', size: [1, 1], variants: ['intact', 'destroyed'], fields: ['collide', 'destructible', 'explosion'], def: { collide: true, destructible: true, hp: 30, debris: 15, explosion: { radius: 3, damage: 60 } } },
    // Estruturas. Padrões de colisão/destruição são ponto de partida e podem ser alterados no Inspetor.
    'container': { cat: 'structure', name: 'Contêiner', size: [4, 1.8], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: true, hp: 400, onDestroy: 'stay' } },
    'wall-futuristic': { cat: 'structure', name: 'Muro futurista', size: [4, 0.8], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: true, hp: 500, onDestroy: 'stay' } },
    'barrier-reinforced': { cat: 'structure', name: 'Barreira reforçada', size: [2.4, 0.9], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: false, destructible: true, hp: 300, onDestroy: 'stay' } },
    'platform-damaged': { cat: 'structure', name: 'Plataforma danificada', size: [4, 3], variants: ['intact', 'light', 'heavy'], fields: [], def: {} },
    'broken-grate': { cat: 'decor', name: 'Grade quebrada', size: [2, 2], variants: ['intact', 'light', 'heavy'], fields: [], def: {} },
    // Instalações. O gerador não possui o campo de explosão: ao ser destruído apenas deixa destroços.
    'pipe': { cat: 'decor', name: 'Tubulação', size: [4, 0.6], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { hp: 150, onDestroy: 'stay' } },
    'cable': { cat: 'decor', name: 'Cabos', size: [3, 0.8], variants: ['intact', 'light', 'heavy'], fields: [], def: {} },
    'generator': { cat: 'destructible', name: 'Gerador', size: [2, 1.6], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: true, destructible: true, hp: 150, onDestroy: 'stay' } },
    // Militares inativos. Apenas cenário: não atiram nem substituem as torres reais do jogo.
    'tower-disabled': { cat: 'structure', name: 'Torre desativada', size: [2.4, 2.4], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: true, hp: 600, onDestroy: 'stay' } },
    'cannon-damaged': { cat: 'destructible', name: 'Canhão avariado', size: [2, 1.2], variants: ALLV, fields: ['collide', 'blockLos', 'destructible'], def: { collide: true, blockLos: false, destructible: true, hp: 200, onDestroy: 'stay' } },
    // Chão e restos. Nestes tipos as aparências não são níveis de dano: cada tipo usa as três como variações de desenho (ver js/visual/scenery.js).
    'crater': { cat: 'decor', name: 'Cratera', size: [2.4, 2], variants: ['intact', 'light', 'heavy'], fields: [], def: {} },
    'bullet-marks': { cat: 'decor', name: 'Marcas de tiros', size: [1.6, 1.2], variants: ['intact', 'light', 'heavy'], fields: [], def: {} },
    'scrap-pile': { cat: 'debris', name: 'Sucata', size: [2, 1.6], variants: ['intact', 'light', 'heavy'], fields: [], def: {} },
    'carcass': { cat: 'debris', name: 'Carcaça de blindado', size: [2.6, 1.6], variants: ['intact', 'light', 'heavy'], fields: ['collide', 'blockLos'], def: {} }
  };
  const def = t => Object.prototype.hasOwnProperty.call(TYPES, t) ? TYPES[t] : null;
  const half = o => { const d = def(o && o.type), s = o && num(o.scale) ? o.scale : 1; return d ? [d.size[0] / 2 * s, d.size[1] / 2 * s] : [0, 0]; };
  /** Completa um objeto com os padrões do tipo (migração de dados antigos/parciais). Não remove campos existentes; tipo desconhecido volta como está. */
  function fill(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return o;
    const q = clone(o), d = def(q.type); if (!d) return q;
    if (q.name === undefined) q.name = ''; if (q.rot === undefined) q.rot = 0; if (q.scale === undefined) q.scale = 1; if (q.variant === undefined) q.variant = 'intact';
    const need = d.fields.slice(); if (d.fields.includes('destructible')) need.push('hp', 'onDestroy', 'debris');
    for (const f of need) if (q[f] === undefined) q[f] = clone(d.def[f] !== undefined ? d.def[f] : BASE[f]);
    return q;
  }
  /** Cantos da caixa girada (hw, hh = meias-dimensões já com a escala). */
  const boxCorners = (q, hw, hh) => { const r = q.rot * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([x, y]) => [q.x + x * c - y * s, q.y + x * s + y * c]); };
  const nextId = list => 'p' + (Math.max(0, ...list.map(p => +String(p && p.id).slice(1) || 0)) + 1);
  const make = (type, x, y, list) => fill({ id: nextId(list), type, x, y });
  /** Retorna a mensagem do primeiro problema do objeto ou null. Posição: a caixa girada deve caber na arena e o centro não pode ficar sobre uma torre. */
  function check(o, A, towers, R) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return 'formato inválido.';
    if (typeof o.id !== 'string' || !o.id || o.id.length > 40) return 'identificador inválido.';
    if (typeof o.type !== 'string') return 'tipo inválido.';
    const d = def(o.type); if (!d) return num(o.x) && num(o.y) ? null : 'posição inválida.'; // tipo ausente: tolerado
    const q = fill(o);
    if (![q.x, q.y, q.rot, q.scale].every(num)) return 'posição, rotação ou escala inválidas.';
    if (q.scale < 0.4 || q.scale > 3) return 'escala fora de 0,4–3.';
    if (typeof q.name !== 'string' || q.name.length > 40) return 'nome inválido (até 40 caracteres).';
    if (!d.variants.includes(q.variant)) return 'aparência inválida para este tipo.';
    for (const f of ['collide', 'blockLos', 'destructible']) if (d.fields.includes(f) && typeof q[f] !== 'boolean') return 'propriedade "' + f + '" inválida.';
    if (d.fields.includes('destructible') && q.destructible) {
      if (!num(q.hp) || q.hp < 1 || q.hp > 5000) return 'vida fora de 1–5000.';
      if (!['remove', 'stay'].includes(q.onDestroy)) return 'efeito ao ser destruído inválido.';
      if (!num(q.debris) || q.debris < 0 || q.debris > 120) return 'permanência dos destroços fora de 0–120 s.';
    }
    if (d.fields.includes('explosion')) { const e = q.explosion; if (!e || !num(e.radius) || e.radius < 0.5 || e.radius > 8 || !num(e.damage) || e.damage < 0 || e.damage > 500) return 'explosão inválida (raio 0,5–8 m; dano 0–500).'; }
    const [hw, hh] = half(q), r = q.rot * Math.PI / 180, ex = Math.abs(Math.cos(r)) * hw + Math.abs(Math.sin(r)) * hh, ey = Math.abs(Math.sin(r)) * hw + Math.abs(Math.cos(r)) * hh;
    if (q.x - ex < -1e-6 || q.x + ex > A.w + 1e-6 || q.y - ey < -1e-6 || q.y + ey > A.h + 1e-6) return 'fora da arena.';
    if (A.poly && CONTENT.shape && !CONTENT.shape.boxInside(A.poly, boxCorners(q, hw, hh))) return 'fora da arena.'; // contorno personalizado: a caixa girada inteira deve caber
    for (const t of TEAMS) { const p = towers[t]; if (Math.hypot(q.x - p.x, q.y - p.y) < R + Math.min(hw, hh)) return 'sobre a torre.'; }
    return null;
  }
  function validate(list, A, towers, R) {
    if (!Array.isArray(list)) return ['Lista de objetos de cenário inválida.'];
    if (list.length > MAX) return [`Até ${MAX} objetos de cenário.`];
    const err = [], ids = new Set();
    list.forEach((o, i) => { const m = check(o, A, towers, R); if (m) err.push(`Objeto de cenário ${i + 1}: ${m}`); else if (ids.has(o.id)) err.push(`Objeto de cenário ${i + 1}: identificador repetido.`); ids.add(o && o.id); });
    return err;
  }
  /** Cópia do objeto com o centro limitado para que a caixa girada caiba na arena (usado ao redimensionar). */
  function clampIn(o, A) {
    const q = clone(o), [hw, hh] = half(q), r = (num(q.rot) ? q.rot : 0) * Math.PI / 180, ex = Math.abs(Math.cos(r)) * hw + Math.abs(Math.sin(r)) * hh, ey = Math.abs(Math.sin(r)) * hw + Math.abs(Math.cos(r)) * hh;
    q.x = Math.min(Math.max(q.x, ex), Math.max(ex, A.w - ex)); q.y = Math.min(Math.max(q.y, ey), Math.max(ey, A.h - ey)); return q;
  }
  /** Células da grade de navegação cobertas pela caixa girada do objeto (centro da célula dentro da caixa + 0,1 m); sempre ao menos a célula do centro. */
  function cells(o, w, h) {
    const [hw, hh] = half(o), a = -o.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = 0.1, r = Math.hypot(hw, hh) + k, out = [];
    for (let j = Math.max(0, Math.floor(o.y - r)); j <= Math.min(h - 1, Math.floor(o.y + r)); j++) for (let i = Math.max(0, Math.floor(o.x - r)); i <= Math.min(w - 1, Math.floor(o.x + r)); i++) {
      const dx = i + .5 - o.x, dy = j + .5 - o.y; if (Math.abs(dx * c - dy * s) <= hw + k && Math.abs(dx * s + dy * c) <= hh + k) out.push([i, j]);
    }
    if (!out.length) out.push([Math.min(Math.max(Math.floor(o.x), 0), w - 1), Math.min(Math.max(Math.floor(o.y), 0), h - 1)]);
    return out;
  }
  const cats = () => CATS.map(([id, name]) => ({ id, name, types: Object.keys(TYPES).filter(t => TYPES[t].cat === id).map(t => ({ id: t, name: TYPES[t].name })) }));
  CONTENT.scenery = { CATS, VARIANTS, MAX, def, half, fill, make, nextId, check, validate, clampIn, cells, cats };
})();
