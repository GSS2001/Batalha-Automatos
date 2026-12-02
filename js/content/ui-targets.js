'use strict';
/* ===================== CATÁLOGO DE ELEMENTOS DA INTERFACE (alvos das marcações de tutorial) =====================
   Descreve QUAIS elementos já existentes no jogo podem ser destacados pelo bloco "Marcar elemento da interface" do Editor de Missões.
   Nenhum botão novo é criado: cada alvo aponta, por seletor CSS, para o elemento real. O seletor é resolvido a cada quadro
   (js/ui/ui-marks.js), por isso painéis recriados (Inspetor) ou reposicionados continuam sendo acompanhados.

   alvo     = { id, g (grupo), l (rótulo), places: [ { p (id do local), l (rótulo do local), sel (seletor CSS), ev: ['click'] } ] }
   Um alvo com vários locais representa a MESMA ação disponível em telas diferentes (ex.: Iniciar no HUD e no Editor).
   marcação = { id, places: null | [ids de local] }   (null = todos os locais do alvo)
   Alvos dinâmicos: "pal:<bloco>" (biblioteca do editor de programação) e "node:<bloco>" (bloco já colocado no fluxograma). */
const UITARGETS = (() => {
  const GROUPS = { nav: 'Navegação', hud: 'HUD da arena', insp: 'Inspetor', ed: 'Editor de Programação', pal: 'Biblioteca de blocos (programação)', node: 'Blocos no fluxograma de programação', world: 'Robôs e torres na arena' };
  const one = (id, g, l, sel, ev) => ({ id, g, l, places: [{ p: 'main', l, sel, ev: ev || ['click'] }] });
  const STATIC = [
    one('nav.home', 'nav', 'Aba Central', '#tabHome'), one('nav.levels', 'nav', 'Aba Níveis', '#tabLevelMenu'),
    one('nav.arena', 'nav', 'Aba Arena', '#tabArena'), one('nav.editor', 'nav', 'Aba Editor de Programação', '#tabEditor'),
    { id: 'run', g: 'hud', l: 'Iniciar / pausar simulação', places: [{ p: 'hud', l: 'HUD da arena', sel: '#btnRun', ev: ['click'] }, { p: 'editor', l: 'Editor de Programação', sel: '#bTest', ev: ['click'] }] },
    one('hud.restart', 'hud', 'Reiniciar nível', '#btnRestart'), one('hud.side', 'hud', 'Botão Painel (Inspetor, produção, eventos)', '#btnSide'),
    one('hud.speed', 'hud', 'Velocidade da simulação', '#spds'),
    one('hud.again', 'hud', 'Jogar novamente (fim da partida)', '#btnAgain'), one('hud.next', 'hud', 'Próximo nível (fim da partida)', '#btnNext'), one('hud.menu', 'hud', 'Menu de níveis (fim da partida)', '#btnMenu'),
    one('insp.panel', 'insp', 'Painel do Inspetor', '#insp'),
    one('insp.edit_unit', 'insp', 'Editar programação (robô selecionado)', '#insp .ied:not(.iupd):not([data-key="tower"]):not([data-key="towerGun"])'),
    one('insp.edit_tower', 'insp', 'Editar programação · produção (torre)', '#insp .ied[data-key="tower"]'),
    one('insp.edit_gun', 'insp', 'Editar programação · defesa (torre)', '#insp .ied[data-key="towerGun"]'),
    one('insp.update', 'insp', 'Atualizar programa (robô selecionado)', '#insp .iupd'),
    one('ed.palette', 'ed', 'Blocos (biblioteca)', '#bPal'), one('ed.problems', 'ed', 'Problemas', '#bProbT'), one('ed.props', 'ed', 'Propriedades', '#bProps'),
    one('ed.undo', 'ed', 'Desfazer', '#bUndo'), one('ed.redo', 'ed', 'Refazer', '#bRedo'), one('ed.zoomOut', 'ed', 'Reduzir zoom', '#bZm'), one('ed.zoomIn', 'ed', 'Ampliar zoom', '#bZp'),
    one('ed.fit', 'ed', 'Ajustar à tela', '#bFit'), one('ed.start', 'ed', 'Ir ao bloco Início', '#bStart'), one('ed.clear', 'ed', 'Limpar fluxograma', '#bNew'),
    one('ed.default', 'ed', 'Restaurar padrão', '#bDef'), one('ed.validate', 'ed', 'Validar', '#bVal'), one('ed.updateAll', 'ed', 'Atualizar robôs (todos da arena)', '#bUpdAll'), one('ed.save', 'ed', 'Salvar em arquivo', '#bSave'), one('ed.load', 'ed', 'Carregar de arquivo', '#bLoad'),
    one('ed.team', 'ed', 'Seletor de time', '#selTeam', ['change']), one('ed.prog', 'ed', 'Seletor de programa', '#selProg', ['change'])
  ];
  const BY = new Map(STATIC.map(t => [t.id, t]));
  const blocks = () => typeof BLOCKS === 'undefined' ? null : BLOCKS;
  const blockLabel = (k, b) => (typeof CATS !== 'undefined' && CATS[b.cat] ? CATS[b.cat] + ' · ' : '') + b.label;
  /** Alvo dinâmico a partir de um tipo de bloco de programação (null se o tipo não existe). Sem BLOCKS carregado (validação precoce) só o formato é conferido. */
  function dyn(id) {
    const m = /^(pal|node):([\w-]{1,32})$/.exec(id); if (!m) return null; const B = blocks(), k = m[2];
    if (B && (!B[k] || k === 'start')) return null; const b = B ? B[k] : { label: k, cat: '' };
    return m[1] === 'pal' ? one(id, 'pal', blockLabel(k, b), `#pal .pi[data-t="${k}"]`, ['click', 'dragstart']) : one(id, 'node', blockLabel(k, b), `#nodes .node[data-t="${k}"]`);
  }
  /** Alvos do mundo (canvas): robô por time/classe e torre. Não têm seletor: o realce usa a posição na arena e a "interação" é SELECIONAR o alvo (clique no canvas). */
  const TN = { player: 'aliado', enemy: 'inimigo' };
  function dynWorld(id) {
    let m = /^unit:(player|enemy):([\w-]{1,24})$/.exec(id);
    if (m) { const C = typeof CONFIG !== 'undefined' ? CONFIG.classes : null; if (m[2] !== 'any' && C && !C[m[2]]) return null;
      const l = `Robô ${TN[m[1]]} (${m[2] === 'any' ? 'qualquer classe' : C && C[m[2]] ? C[m[2]].short : m[2]})`; return { id, g: 'world', l, places: [{ p: 'main', l, world: { kind: 'unit', team: m[1], cls: m[2] }, ev: ['pick'] }] }; }
    m = /^tower:(player|enemy)$/.exec(id); if (!m) return null; const l = `Torre ${m[1] === 'player' ? 'aliada' : 'inimiga'}`;
    return { id, g: 'world', l, places: [{ p: 'main', l, world: { kind: 'tower', team: m[1] }, ev: ['pick'] }] };
  }
  const get = id => typeof id === 'string' ? (BY.get(id) || dyn(id) || dynWorld(id)) : null;
  /** Lista completa (estáticos + blocos de programação), na ordem de exibição dos grupos. */
  function list() {
    const o = STATIC.slice(), B = blocks();
    if (B) for (const g of ['pal', 'node']) for (const k of Object.keys(B)) if (k !== 'start') o.push(dyn(g + ':' + k));
    if (typeof CONFIG !== 'undefined') for (const tm of ['player', 'enemy']) for (const c of ['any'].concat(Object.keys(CONFIG.classes))) o.push(dynWorld(`unit:${tm}:${c}`));
    o.push(dynWorld('tower:player'), dynWorld('tower:enemy'));
    return o;
  }
  /** Marcação válida: alvo existente; lista de locais (se houver) não vazia, sem repetição e só com locais do alvo. */
  function valid(t) {
    const d = t && get(t.id); if (!d) return false; if (t.places === null || t.places === undefined) return true;
    return Array.isArray(t.places) && t.places.length > 0 && new Set(t.places).size === t.places.length && t.places.every(p => d.places.some(x => x.p === p));
  }
  /** Locais efetivos da marcação: [{ p, l, sel | world, ev }] */
  function sels(t) { const d = get(t.id); if (!d) return []; return d.places.filter(x => !Array.isArray(t.places) || t.places.includes(x.p)); }
  return { GROUPS, list, get, valid, sels };
})();
