'use strict';
/* ---------- painel "Objetivos da missão" (jogador) ----------
   Lê CONTENT.campaign.hud() a cada quadro, mas só reescreve o DOM quando o conteúdo muda.
   Textos vêm dos dados do nível: sempre escapados. A preferência de minimizar é só de interface (localStorage). */
const CAMP_UI = (() => {
  const KEY = 'batalha-automatos.objpanel.min', el = $('#objPanel'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = { done: '☑', active: '◐', pending: '☐' };
  let sig = '', min = false, last = null; try { min = localStorage.getItem(KEY) === '1'; } catch (e) { }
  function render(h) {
    if (!h || (!h.ms.length && !h.notes.length && !h.hint && !h.stars)) { el.style.display = 'none'; return; }
    el.style.display = ''; el.classList.toggle('min', min);
    const head = `<div class="oph"><b>Objetivos da missão</b><button id="opMin" title="${min ? 'Expandir' : 'Minimizar'}" aria-label="${min ? 'Expandir painel' : 'Minimizar painel'}">${min ? '▸' : '▾'}</button></div>`;
    const star = h.stars ? `<div class="ops" title="Estrelas conquistadas nesta tentativa"><small>Estrelas</small> ${'★'.repeat(h.stars.got)}<span>${'★'.repeat(h.stars.total - h.stars.got)}</span></div>` : '';
    const miss = h.ms.map(m => { const req = m.objs.filter(o => !o.o), done = req.filter(o => o.s === 'done').length;
      const sum = `${done} de ${req.length} objetivos concluídos`;
      if (min) return `<div class="opm"><span class="opt">${esc(m.title)}</span> <small>${done}/${req.length}</small></div>`;
      return `<div class="opm"><div class="opt">${esc(m.title)}${m.opt ? ' <small>(opcional)</small>' : ''}</div>${m.desc ? `<div class="opd">${esc(m.desc)}</div>` : ''}
        <ul>${m.objs.map(o => `<li class="${o.s}"><i>${ICON[o.s]}</i><span>${esc(o.t)}${o.o ? ' <small>(opcional)</small>' : ''}${o.p ? ` <small>${o.p}</small>` : ''}</span></li>`).join('')}</ul>
        <div class="opb"><i style="width:${req.length ? done / req.length * 100 : 100}%"></i></div><div class="opc">${sum}</div></div>`; }).join('');
    const notes = h.notes.map(([tone, t]) => `<div class="opn ${tone}">${esc(t)}</div>`).join('');
    const hint = h.hint && !min ? `<div class="opn warn">${esc(h.hint)}</div>` : '';
    el.innerHTML = head + star + (min && !h.ms.length ? '' : miss) + (min ? '' : notes + hint) + (!min && h.done ? `<div class="opc">Missões concluídas: ${h.done}</div>` : '');
    $('#opMin').onclick = () => { min = !min; try { localStorage.setItem(KEY, min ? '1' : '0'); } catch (e) { } sig = ''; update(); };
  }
  function update() { const h = CONTENT.campaign.hud(), s = JSON.stringify(h); if (s === sig) return; sig = s; last = h; render(h); }
  return { update };
})();
