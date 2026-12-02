'use strict';
const $ = s => document.querySelector(s), cv = $('#cv'), g = cv.getContext('2d'), PX = CONFIG.arena.px;
let speed = 1, selTower = false, selTw = null, selUnit = null, mode = 'arena'; // selTower: Torre aliada com produção manual (painel de produção); selTw: equipe da Torre clicada (Inspetor)
const STORE = 'batalha-automatos.v1';
function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = bad ? 'bad' : ''; t.style.display = 'block'; MSGPOS.placeToast(t); clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 3200); }
let saveT = 0; function autosave() { clearTimeout(saveT); saveT = setTimeout(() => { try { if (typeof ed !== 'undefined' && ed.libSession) return; if (CONTENT.levels.aiSession()) CONTENT.levels.saveAi(); else localStorage.setItem(STORE, JSON.stringify(exportData(CONTENT.levels.globalProgs()))); } catch (e) { } }, 400); }
/* Perfil existente (STORE presente): carrega tudo o que o jogador salvou, sem alterações. Perfil novo (STORE ausente): a IA do JOGADOR fica vazia
   (nada de exemplos nem de programações do desenvolvedor); só a IA do adversário vem do pacote/código.
   Exceção controlada pelo desenvolvedor: com "IA Padrão (modo livre)" ligada (CONTENT.freeAi), o perfil novo e cada fluxo do jogador
   que nunca foi salvo nascem com o modelo padrão; fluxos já salvos pelo jogador nunca são trocados. */
(function loadSaved() {
  let saved = null;
  try {
    const s = localStorage.getItem(STORE);
    if (s) { saved = JSON.parse(s); const r = importData(saved, PROGS); if (r.P) PROGS = r.P; }
    else { const g = (PACKS.globals() || {}).programs; if (g && g.programs && g.programs.enemy) { const r = importData({ format: g.format, version: g.version, programs: { enemy: g.programs.enemy } }, PROGS); if (r.P) PROGS = r.P; } }
  } catch (e) { }
  try { if (CONTENT.freeAi.on()) for (const k of Object.keys(PROGS.player)) if (!(saved && saved.programs && saved.programs.player && saved.programs.player[k])) PROGS.player[k] = defaultProg('player', k); } catch (e) { }
})();

/* ---------- som ---------- */
let AC = null;
HOOK.sound = k => { if (!$('#snd').checked) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), v = AC.createGain(), f = { melee: 180, shot: 520, snipe: 120, kill: 90, end: 300 }[k] || 200;
  o.type = k === 'shot' ? 'square' : 'sawtooth'; o.frequency.value = f; v.gain.value = 0.02; o.connect(v); v.connect(AC.destination); o.start(); v.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 0.12); o.stop(AC.currentTime + 0.13); } catch (e) { } };

/* ---------- navegação ---------- */
/* Registro de telas/abas. O Modo Desenvolvedor adiciona as suas via DEV_HOST.registerView. */
const VIEWS = {
  arena: { sec: '#arena', tab: '#tabArena' },
  editor: { sec: '#editor', tab: '#tabEditor', enter() { renderEditor(); if (!ed.fitted) { fitView(); ed.fitted = true; } } }
};
function setMode(m) {
  mode = m;
  for (const k in VIEWS) { const s = $(VIEWS[k].sec), t = $(VIEWS[k].tab); s && s.classList.toggle('on', k === m); t && t.classList.toggle('on', k === m); }
  document.body.dataset.view = m; const v = VIEWS[m]; v && v.enter && v.enter();
  if (DEV_HOST.onView) DEV_HOST.onView(m);
}
for (const k in VIEWS) $(VIEWS[k].tab).onclick = () => setMode(k);

/* ---------- painéis recolhíveis (telas pequenas; em telas largas os botões ficam ocultos por CSS) ---------- */
$('#btnSide').onclick = () => $('#arena').classList.toggle('sideopen');
const edPanel = c => { const b = $('#edBody'), on = !b.classList.contains(c); b.classList.remove('pal-open', 'prob-open'); b.classList.toggle(c, on); };
$('#bPal').onclick = () => edPanel('pal-open'); $('#bProbT').onclick = () => edPanel('prob-open');
$('#ws').addEventListener('pointerdown', () => $('#edBody').classList.remove('pal-open', 'prob-open')); // tocar na área de desenho fecha o painel aberto

/** Bloqueio de seleção de texto durante arrastos nos fluxogramas (editor de programa #ws e editor de missões #cpWs) e na arena (#cv, que também serve à edição de mapa/níveis): pan, bloco, conexão, seleção em área e câmera.
    A classe fica ativa do pointerdown até o fim do toque/clique; campos de edição são exceção (seleção de texto dentro deles continua funcionando).
    Delegação no document: vale também para o editor de missões, criado dinamicamente. */
(function dragTextGuard() {
  const root = document.documentElement, AREA = '#ws, #cpWs, #cv', SKIP = 'input, textarea, select, [contenteditable="true"]', off = () => root.classList.remove('no-text-select');
  document.addEventListener('pointerdown', e => {
    const t = e.target; if (!t || !t.closest || !t.closest(AREA) || t.closest(SKIP)) return;
    root.classList.add('no-text-select'); const s = window.getSelection && window.getSelection(); if (s && s.rangeCount) s.removeAllRanges(); // limpa texto já marcado
  }, true);
  document.addEventListener('selectstart', e => { if (root.classList.contains('no-text-select')) e.preventDefault(); }, true); // o ponteiro pode sair da área sem soltar o botão
  ['pointerup', 'pointercancel', 'mouseup', 'dragend'].forEach(ev => window.addEventListener(ev, off, true)); window.addEventListener('blur', off);
})();
