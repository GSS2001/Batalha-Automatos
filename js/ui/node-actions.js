'use strict';
/* ---------- barra de ações da seleção (Duplicar / Copiar / Colar / Excluir / Cancelar seleção / Área) ----------
   Componente único, usado pelo editor de IA dos robôs (editor-view.js) e pelo editor de missões
   (devmode/panel-campaign.js). Não conhece o modelo de dados: o editor hospedeiro informa posição e
   estado dos botões via update() e executa a ação nos callbacks. Cada botão só existe se o hospedeiro
   fornecer o callback e só aparece quando a ação é pertinente (flags can*). O hospedeiro deve ser um
   contêiner com position:relative/absolute e SEM transform (a faixa compacta usa position:fixed).
   Dois modos de apresentação:
   - computador: flutuante junto à seleção (coordenadas do contêiner);
   - telas pequenas/toque (MultiSel.compact): faixa fixa na base da área de trabalho, movida para o topo
     quando a seleção ficaria coberta. */
const NodeActions = {
  create(host, h) {
    const el = document.createElement('div'); el.className = 'nact'; el.style.display = 'none';
    const B = [['area', '▭ Área', h.onArea], ['dup', '⧉ Duplicar', h.onDuplicate], ['copy', '⎘ Copiar', h.onCopy], ['paste', '📋 Colar', h.onPaste], ['del', '🗑 Excluir', h.onDelete], ['cancel', '✕ Cancelar', h.onCancel]].filter(b => b[2]);
    el.innerHTML = '<span class="ncnt"></span>' + B.map(b => `<button type="button" data-a="${b[0]}"${b[0] === 'del' ? ' class="danger"' : ''}>${b[1]}</button>`).join('');
    host.appendChild(el);
    const btn = {}, cnt = el.querySelector('.ncnt'); B.forEach(b => btn[b[0]] = el.querySelector(`[data-a="${b[0]}"]`));
    const fn = { area: h.onArea, dup: h.onDuplicate, copy: h.onCopy, paste: h.onPaste, del: h.onDelete, cancel: h.onCancel };
    // Os editores tratam mouse/toque no fundo como seleção, arrasto ou deslocamento da vista: a barra não deve propagar esses eventos.
    ['mousedown', 'pointerdown', 'touchstart', 'dblclick'].forEach(t => el.addEventListener(t, e => e.stopPropagation()));
    el.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (!b || b.disabled) return; e.stopPropagation(); fn[b.dataset.a](); });
    // Faixa compacta é position:fixed: precisa ser reposicionada quando a página/área rola ou a janela muda de tamanho.
    let raf = 0; const reflow = () => { if (raf || el.style.display === 'none') return; raf = requestAnimationFrame(() => { raf = 0; h.onReflow(); }); };
    if (h.onReflow) { window.addEventListener('resize', reflow); window.addEventListener('scroll', reflow, true); }
    return {
      el,
      destroy() { window.removeEventListener('resize', reflow); window.removeEventListener('scroll', reflow, true); el.remove(); },
      /** s = null oculta a barra. Senão:
          { left, top (px do contêiner; "left" é a borda DIREITA da barra no modo flutuante), count,
            canDup, canCopy, canPaste, canDel, canCancel, canArea, area (modo Área ligado), dupTip, delTip,
            rect (caixa da seleção em px de TELA ou null), view (retângulo de tela da área de trabalho, já descontando controles flutuantes) }. */
      update(s) {
        if (!s) { el.style.display = 'none'; return; }
        const cp = MultiSel.compact(), sfx = !cp && s.count > 1 ? ` (${s.count})` : '';
        el.style.display = ''; el.classList.toggle('compact', cp);
        const show = (k, on) => { if (btn[k]) btn[k].hidden = !on; };
        show('area', s.canArea); show('dup', s.canDup); show('copy', s.canCopy); show('paste', s.canPaste); show('del', s.canDel); show('cancel', s.canCancel);
        if (btn.area) { btn.area.classList.toggle('on', !!s.area); btn.area.title = s.area ? 'Desligar a seleção por retângulo (arrastar volta a mover a tela)' : 'Selecionar por retângulo: arraste em área vazia'; }
        if (btn.dup) { btn.dup.textContent = '⧉ Duplicar' + sfx; btn.dup.title = s.dupTip || 'Duplicar'; }
        if (btn.copy) { btn.copy.textContent = '⎘ Copiar' + sfx; btn.copy.title = 'Copiar para a área de transferência do editor (Ctrl+C)'; }
        if (btn.paste) btn.paste.title = 'Colar os elementos copiados (Ctrl+V)';
        if (btn.del) { btn.del.textContent = '🗑 Excluir' + sfx; btn.del.title = s.delTip || 'Excluir'; }
        if (btn.cancel) { btn.cancel.textContent = cp ? '✕ Cancelar' : '✕ Cancelar seleção'; btn.cancel.title = 'Limpar a seleção e encerrar a seleção múltipla (Esc)'; }
        cnt.textContent = s.count > 0 ? s.count + (s.count === 1 ? ' item' : ' itens') : 'Nada marcado';
        if (!cp) { el.style.position = ''; el.style.maxWidth = ''; el.style.left = s.left + 'px'; el.style.top = s.top + 'px'; el.style.left = Math.max(s.left, el.offsetWidth + 4) + 'px'; return; }
        // Faixa compacta: centralizada na base da área de trabalho; sobe ao topo se cobrir a seleção.
        const v = s.view || { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, l = Math.max(v.left, 0), r = Math.min(v.right, innerWidth), t0 = Math.max(v.top, 0), b0 = Math.min(v.bottom, innerHeight);
        el.style.position = 'fixed'; el.style.maxWidth = Math.max(160, r - l - 8) + 'px'; el.style.left = (l + r) / 2 + 'px';
        const bh = el.offsetHeight; let top = b0 - bh - 8;
        if (s.rect && s.rect.bottom > top - 6 && s.rect.top < top + bh + 6) top = t0 + 8;
        el.style.top = Math.max(0, top) + 'px';
      }
    };
  }
};
