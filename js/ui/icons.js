'use strict';
/* ===================== ÍCONES (família única, SVG em linha) =====================
   Traço de 2 px em grade 24, cor = currentColor, para combinar com qualquer tema/estado.
   ico(nome[, classe])   -> <svg> pronto para innerHTML
   clsIco(classe[, variante]) / CLS_UI[classe] = { name, icon } -> identidade visual de cada robô
   blockIco(tipo)        -> ícone do bloco de programação
   data-ico="nome" em um elemento estático do HTML: o ícone é inserido antes do texto (que passa a .bl e some em telas estreitas). */
const ICON = {
  play: '<path d="M7 4.5v15l12-7.5z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 013-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 01-3 3H3"/>',
  robot: '<rect x="5" y="8" width="14" height="11" rx="2.5"/><path d="M12 8V4.5"/><circle cx="12" cy="3.6" r=".9"/><circle cx="9" cy="13" r="1.2"/><circle cx="15" cy="13" r="1.2"/><path d="M2.5 12v3M21.5 12v3"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.6-.9-1.6-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2.1 0 3 5.8 1.4 5.8 4.3 0 1.3-1.2 2.1-3 2.1-1.3 0-2.3-.5-3-1.500M12 6v1.800M12 16.200V18"/>',
  sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  swordShield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 6.500v9"/><path d="M9.500 9.500h5"/><path d="M11 15.500h2"/>',
  shotgun: '<path d="M2 8h14"/><path d="M2 11.500h14"/><path d="M16 8h2l4 4.5-1 3-5-1.5-1.5-3"/><path d="M8 11.500v3"/>',
  pistol: '<path d="M3 7.500h14v4.500h-6.500l-1 5.500H6l1-5.500H3z"/><path d="M17 9h3"/>',
  mg: '<path d="M2 8h15v3.500H2z"/><path d="M17 9.500h5"/><path d="M7 11.500v5.500h3.500v-5.5"/><path d="M13 11.500l1 4.500h2.500l-.5-4.5"/>',
  sniper: '<path d="M1.5 13.500h21"/><path d="M5.5 13.500L4 18h4l1.5-4.5"/><rect x="9" y="8.5" width="8" height="3" rx="1"/><path d="M13 11.500v2"/>',
  missile: '<path d="M3 12l4-3.500h9.500c3 0 5 2 5 3.500s-2 3.5-5 3.500H7z"/><path d="M7 8.500L5 5.500M7 15.500l-2 3"/><path d="M12 12h5"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.500a5.5 5.5 0 010 11H11"/>',
  move: '<path d="M12 3v18M3 12h18"/><path d="M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
  target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="1.8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6.5-6.5"/>',
  heart: '<path d="M12 20.500s-8-5-8-10.700A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.800c0 5.7-8 10.7-8 10.700z"/>',
  tower: '<path d="M6 21V10h12v11"/><path d="M5 10V5h2.500v2h2V5h5v2h2V5H19v5"/><path d="M10.5 21v-4h3v4"/>',
  group: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.5-6 6-6s6 2.5 6 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16.5 14c3 0 4.5 2 4.5 5"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 17V9.500a3 3 0 013-3h2.500M18 7v7.500a3 3 0 01-3 3h-2.5"/>',
  branch: '<path d="M6 3v12"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M18 9a9 9 0 01-9 9"/>',
  reload: '<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 3v6h-6"/>',
  ruler: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 9.500V20h14V9.5"/>',
  heal: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  fwd: '<path d="M5 5l7 7-7 7"/><path d="M13 5l7 7-7 7"/>',
  alert: '<path d="M12 3.500L22 20.500H2z"/><path d="M12 10v4.500M12 17.500v.5"/>',
  hourglass: '<path d="M6 3h12M6 21h12"/><path d="M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9"/>',
  compare: '<path d="M4 9h16M4 15h16"/><path d="M14 4l-4 16"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  check: '<path d="M4 12.500l5 5L20 6.5"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  blocks: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 13.500v7M13.5 17h7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1.500V4M12 20v2.500M1.5 12H4M20 12h2.5"/>',
  save: '<path d="M5 3h11l4 4v13a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  folder: '<path d="M3 6a1 1 0 011-1h5l2 2.500h9a1 1 0 011 1V19a1 1 0 01-1 1H4a1 1 0 01-1-1z"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.500a5.5 5.5 0 000 11H13"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  swords: '<path d="M14.5 17.500L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M9.5 6.500L21 18v3h-3L6.5 9.5"/>',
  flow: '<rect x="9" y="3" width="6" height="5" rx="1.5"/><rect x="3" y="16" width="6" height="5" rx="1.5"/><rect x="15" y="16" width="6" height="5" rx="1.5"/><path d="M12 8v4M6 16v-4h12v4"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  skull: '<path d="M12 3a8 8 0 00-8 8c0 2.5 1 4 2.5 5V20h11v-4C19 15 20 13.5 20 11a8 8 0 00-8-8z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/>',
  retreatFoe: '<rect x="11" y="8" width="10" height="9" rx="2"/><circle cx="14.500" cy="12" r=".9"/><circle cx="17.500" cy="12" r=".9"/><path d="M8 7l-5 5 5 5"/><path d="M3 12h4"/>',
  impact: '<path d="M12 2l2.500 6 6-1.500-3.500 5.500 4.500 4.500-6.500-.5L12 22l-2-6-6.500.5L8 12 4.500 6.500 10 8z"/>',
  towerHp: '<path d="M5 21V9h14v12"/><path d="M4 9V5h2.500v2h2V5h7v2h2V5H20v4"/><path d="M12 19.500s-3-1.900-3-4a1.700 1.700 0 013-.9 1.700 1.700 0 013 .9c0 2.100-3 4-3 4z"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>'
};
const ico = (n, c) => `<svg class="ic${c ? ' ' + c : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ICON.info}</svg>`;

/** Identidade de cada robô (nome exibido + ícone). O nome também é aplicado em CONFIG.classes (abaixo), para valer em toda a interface. */
const CLS_UI = {
  sword: { name: 'Gladiador', icon: 'sword' }, shield: { name: 'Espartano', icon: 'swordShield' }, shotgun: { name: 'Centurião', icon: 'shotgun' },
  gun: { name: 'Mosqueteiro', icon: 'pistol' }, sniper: { name: 'Apolo', icon: 'sniper' }, devastator: { name: 'Devastador', icon: 'missile' }
};
const VAR_UI = { pistol: { name: 'Pistola', icon: 'pistol' }, mg: { name: 'Metralhadora', icon: 'mg' } };
CLS_KEYS.forEach(k => { if (CONFIG.classes[k]) { CONFIG.classes[k].name = CONFIG.classes[k].short = CLS_UI[k].name; } }); // vale mesmo se um pacote/edição local trouxer os nomes antigos
const clsIco = (c, v, cl) => ico(v && VAR_UI[v] && c === 'gun' ? VAR_UI[v].icon : (CLS_UI[c] || {}).icon || 'robot', cl);

/** Ícone por tipo de bloco (função, não categoria). */
const BLOCK_ICON = {
  start: 'play', wait: 'clock', restart: 'repeat', spawn: 'robot', waitRes: 'coin', attack: 'sword', reload: 'reload', avoid: 'route', defend: 'shield', retreat: 'undo',
  moveEnemy: 'move', goBase: 'home', goHeal: 'heal', advance: 'fwd', keepDist: 'ruler', select: 'target', tDetect: 'radar', tLos: 'eye', tFire: 'target',
  detected: 'eye', inRange: 'ruler', threat: 'alert', baseState: 'tower', dist: 'ruler', hpPct: 'heart', shPct: 'shield', res: 'coin', enemiesCnt: 'group', waitCond: 'hourglass', compare: 'compare',
  allyDist: 'ruler', allyClass: 'group', enemyClass: 'target', moving: 'move', waitRecover: 'heal', enemyRetreat: 'retreatFoe', underAttack: 'impact', towerDanger: 'towerHp',
  selectAlly: 'group', followAlly: 'move', focusAllyTarget: 'target', allyUnderAttack: 'impact', protectAlly: 'shield', alliesCnt: 'group', allyHpPct: 'heart'
};
const blockIco = (t, cl) => ico(BLOCK_ICON[t] || (BLOCKS[t] && BLOCKS[t].kind === 'cond' ? 'branch' : 'info'), cl);
/** Rótulos curtos para o cabeçalho do bloco (o nome completo e a descrição ficam na dica). */
const BLOCK_SHORT = { advance: 'Avançar à Torre', goHeal: 'Ir à Restauração', tLos: 'Alcance e LOS (Torre)', tDetect: 'Detectar (Torre)', avoid: 'Desviar Obstáculos', baseState: 'Vida da Torre', enemiesCnt: 'Qtd. de Inimigos', dist: 'Distância do Inimigo',
  selectAlly: 'Selecionar Aliado', followAlly: 'Seguir Aliado', focusAllyTarget: 'Focar Alvo Aliado', allyUnderAttack: 'Aliado Atacado?', protectAlly: 'Proteger Aliado', alliesCnt: 'Qtd. de Aliados', allyHpPct: 'Vida do Aliado' };

/** Ícones em elementos estáticos do HTML: data-ico="nome". O texto vai para .bl (oculto em telas estreitas; o title continua como dica). */
function decorateIcons(root) {
  (root || document).querySelectorAll('[data-ico]').forEach(el => { if (el.dataset.icoDone) return; el.dataset.icoDone = '1'; el.innerHTML = ico(el.dataset.ico) + '<span class="bl">' + el.innerHTML + '</span>'; if (!el.title && el.textContent.trim()) el.title = el.textContent.trim(); });
}
decorateIcons();
