'use strict';
/* ===================== CAIXA "COPIAR FLUXO" (editor de IA e editor de missões) =====================
   Componente sem conhecimento do modelo: o editor hospedeiro informa as opções de origem, o resumo de cada uma e o que fazer ao aplicar.
   A cópia é sempre uma substituição do fluxo atual feita pelo hospedeiro em um único passo de desfazer. */
const CopyFlowDlg = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /** o: { title, options:[{v,label}], summary(v)→texto, warn?: texto, note?: texto, onApply(v) } */
  function open(o) {
    if (document.getElementById('cfDlg')) return;
    const dlg = document.createElement('div'); dlg.id = 'cfDlg'; let cur = o.options[0].v;
    dlg.innerHTML = `<div class="cf-card" role="dialog" aria-modal="true" aria-labelledby="cfT"><h3 id="cfT">${esc(o.title)}</h3>
      <label>Copiar de<select id="cfSrc">${o.options.map(x => `<option value="${esc(x.v)}">${esc(x.label)}</option>`).join('')}</select></label>
      <div class="cf-sum" id="cfSum"></div>${o.warn ? `<small class="cf-warn">${esc(o.warn)}</small>` : ''}${o.note ? `<small>${esc(o.note)}</small>` : ''}
      <small>A cópia é independente: editar um fluxo não altera o outro.</small>
      <div class="cf-act"><button type="button" id="cfCancel">Cancelar</button><button type="button" class="pri" id="cfApply">Copiar fluxo</button></div></div>`;
    document.body.appendChild(dlg);
    const sum = () => { dlg.querySelector('#cfSum').textContent = o.summary(cur); };
    const close = () => { dlg.remove(); document.removeEventListener('keydown', onEsc, true); }, onEsc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onEsc, true); sum();
    dlg.querySelector('#cfSrc').onchange = e => { cur = e.target.value; sum(); };
    dlg.addEventListener('pointerdown', e => { if (e.target === dlg) close(); });
    dlg.querySelector('#cfCancel').onclick = close;
    dlg.querySelector('#cfApply').onclick = () => { const v = cur; close(); o.onApply(v); };
  }
  return { open };
})();
