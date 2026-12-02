'use strict';
/* Posição das mensagens (pop-up da campanha #campMsg e avisos #toast).
   Pré-definições: 3 linhas (superior, central, inferior) x 3 colunas (esquerdo, central, direito). Padrão: superior-central.
   A posição é relativa à área da tela ativa (canvas da Arena ou área de desenho do Editor de Programação), não à janela inteira:
   assim "superior" fica logo acima do conteúdo, sem cobrir cabeçalho nem barra de ferramentas. Preferência só de interface (localStorage). */
const MSGPOS = (() => {
  const KEY = 'batalha-automatos.msgpos', DEF = 'top-center', MARGIN = 10;
  const ROWS = [['top', 'Superior'], ['middle', 'Central'], ['bottom', 'Inferior']], COLS = [['left', 'esquerdo'], ['center', 'central'], ['right', 'direito']];
  const IDS = ROWS.flatMap(r => COLS.map(c => r[0] + '-' + c[0]));
  const label = id => { const [r, c] = id.split('-'); return ROWS.find(x => x[0] === r)[1] + ' - ' + COLS.find(x => x[0] === c)[1]; };
  let cur = DEF; try { const s = localStorage.getItem(KEY); if (IDS.includes(s)) cur = s; } catch (e) { }
  const get = () => cur;
  function set(id) { if (!IDS.includes(id)) return; cur = id; try { localStorage.setItem(KEY, id); } catch (e) { } sync(); }

  /** Retângulo de referência: canvas (Arena), área de desenho (Editor) ou área principal (demais telas), limitado à janela. */
  function anchor() {
    const sec = document.querySelector('main > section.on'), el = sec && (sec.id === 'arena' ? document.querySelector('#cvwrap') : sec.id === 'editor' ? document.querySelector('#ws') : null);
    let r = el && el.getBoundingClientRect(); if (!r || r.width < 80 || r.height < 60) r = document.querySelector('main').getBoundingClientRect();
    return { l: Math.max(r.left, 0), t: Math.max(r.top, 0), r: Math.min(r.right, innerWidth), b: Math.min(r.bottom, innerHeight) };
  }
  /** Canto superior esquerdo (fixed) de uma caixa w x h na posição `id`; nunca sai da janela. */
  function rect(id, w, h, A) {
    A = A || anchor(); const [row, col] = id.split('-');
    let x = col === 'left' ? A.l + MARGIN : col === 'right' ? A.r - MARGIN - w : (A.l + A.r - w) / 2;
    let y = row === 'top' ? A.t + MARGIN : row === 'bottom' ? A.b - MARGIN - h : (A.t + A.b - h) / 2;
    x = Math.max(4, Math.min(x, innerWidth - w - 4)); y = Math.max(4, Math.min(y, innerHeight - h - 4));
    return { x: Math.round(x), y: Math.round(y) };
  }
  /** Ordem de tentativa quando a posição escolhida cobre um destaque do Guia: mesma coluna, outras linhas. */
  function fallbacks(id) { const [row, col] = id.split('-'); return [id].concat((row === 'top' ? ['bottom', 'middle'] : row === 'bottom' ? ['top', 'middle'] : ['top', 'bottom']).map(r => r + '-' + col)); }

  /** Aviso (#toast): mesma posição; se o pop-up da campanha ocupa o lugar, o aviso fica ao lado dele (abaixo, ou acima quando a base é a escolhida). */
  function placeToast(t) {
    const w = t.offsetWidth, h = t.offsetHeight; let p = rect(cur, w, h);
    const m = document.querySelector('#campMsg');
    if (m && m.style.display !== 'none' && !m.classList.contains('min') && !m.classList.contains('dragHide')) {
      const q = m.getBoundingClientRect();
      if (p.x < q.right && p.x + w > q.left && p.y < q.bottom && p.y + h > q.top) p.y = Math.round(cur.startsWith('bottom') ? q.top - h - 6 : q.bottom + 6);
    }
    t.style.left = p.x + 'px'; t.style.top = Math.max(4, Math.min(p.y, innerHeight - h - 4)) + 'px';
  }

  /* ---- seletor (botão do cabeçalho + grade 3x3) ---- */
  const btn = document.querySelector('#btnMsgPos'), pop = document.createElement('div'); pop.id = 'msgPosPop'; pop.hidden = true;
  pop.innerHTML = '<div class="mp-h">Posição das mensagens</div><div class="mp-g" role="radiogroup" aria-label="Posição das mensagens">' +
    '<span></span>' + COLS.map(c => `<span class="mp-c">${c[1]}</span>`).join('') +
    ROWS.map(r => `<span class="mp-r">${r[1]}</span>` + COLS.map(c => { const id = r[0] + '-' + c[0]; return `<button type="button" role="radio" data-p="${id}" title="${label(id)}" aria-label="${label(id)}"><i></i></button>`; }).join('')).join('') +
    '</div><div class="mp-cur"></div><small>Vale para os avisos e para as mensagens de missão, na Arena e no Editor de Programação.</small>';
  document.body.appendChild(pop);
  function sync() { pop.querySelectorAll('button[data-p]').forEach(b => { const on = b.dataset.p === cur; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); pop.querySelector('.mp-cur').textContent = label(cur); }
  const close = () => { pop.hidden = true; btn && btn.classList.remove('on'); };
  pop.addEventListener('click', ev => { const b = ev.target.closest('button[data-p]'); if (!b) return; set(b.dataset.p); if (typeof toast === 'function') toast('Mensagens: ' + label(cur)); }); // o próprio aviso mostra a posição escolhida
  if (btn) btn.addEventListener('click', ev => { ev.stopPropagation(); pop.hidden = !pop.hidden; btn.classList.toggle('on', !pop.hidden); });
  document.addEventListener('click', ev => { if (!pop.hidden && !ev.target.closest('#msgPosPop') && !ev.target.closest('#btnMsgPos')) close(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !pop.hidden) close(); });
  sync();

  return { get, set, label, anchor, rect, fallbacks, placeToast, IDS };
})();
