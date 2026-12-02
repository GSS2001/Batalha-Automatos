'use strict';
/* ===================== AVISO DE SAVE ANTIGO (tela inicial) =====================
   Exibido quando SAVEVER guardou dados de uma versão incompatível. O jogo já iniciou do zero; aqui o jogador decide o destino do save antigo.
   "Decidir depois" mantém o save guardado e o aviso volta na próxima abertura. Exclusão exige segunda confirmação. */
const SAVEVERUI = (function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const kb = b => b < 1024 ? b + ' B' : (b / 1024).toFixed(b < 10240 ? 1 : 0).replace('.', ',') + ' KB';
  function open() {
    const p = SAVEVER.pending(); if (!p || document.getElementById('svDlg')) return;
    const from = p.fromVersion ? 'versão <b>' + esc(p.fromVersion) + '</b>' : 'versão <b>anterior ao sistema de versão</b>';
    const o = document.createElement('div'); o.id = 'svDlg'; o.className = 'svov';
    o.innerHTML = `<div class="svbox" role="alertdialog" aria-modal="true" aria-labelledby="svT">
      <h3 id="svT">⚠ Save de versão antiga encontrado</h3>
      <p>Foi encontrado um save da ${from}, que <b>não é compatível</b> com a versão atual (<b>${esc(SAVEVER.GAME_VERSION)}</b>). O jogo começou do zero.</p>
      <p class="svmu">Save antigo: ${p.items} item(ns), ${kb(p.bytes)}. Se você excluir, ele não poderá ser recuperado. Para guardá-lo, baixe ou salve numa pasta antes.</p>
      ${p.memoryOnly ? '<p class="svwarn">O navegador não tem espaço para manter esse save: baixe ou salve numa pasta agora, pois ele se perde ao fechar esta aba.</p>' : ''}
      <div class="svbt"><button id="svDl">⬇ Baixar arquivo</button>${SAVEVER.hasPicker() ? '<button id="svFo">📁 Salvar em pasta</button>' : ''}<button id="svDel" class="svdanger">🗑 Excluir</button><button id="svLater">Decidir depois</button></div>
      <p id="svMsg" class="svmu" aria-live="polite"></p></div>`;
    document.body.appendChild(o);
    const $ = s => o.querySelector(s), msg = t => { $('#svMsg').textContent = t; };
    const close = () => { o.remove(); document.removeEventListener('keydown', onKey, true); }, onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    document.addEventListener('keydown', onKey, true);
    $('#svLater').onclick = close;
    $('#svDl').onclick = () => { SAVEVER.download(); msg('Arquivo baixado. Confira a pasta de downloads antes de excluir.'); };
    if ($('#svFo')) $('#svFo').onclick = async () => {
      const r = await SAVEVER.saveToFolder();
      msg(r.ok ? `Salvo na pasta “${r.folder}” como ${r.file}.` : r.reason === 'cancel' ? 'Seleção de pasta cancelada.' : r.reason === 'unsupported' ? 'Este navegador não permite salvar em pasta; use “Baixar arquivo”.' : 'Não foi possível salvar na pasta: ' + r.msg);
    };
    let armed = 0;
    $('#svDel').onclick = () => {
      const b = $('#svDel');
      if (!armed) { armed = 1; b.textContent = 'Confirmar exclusão'; msg('Clique novamente para excluir definitivamente o save antigo.'); clearTimeout(open.h); open.h = setTimeout(() => { armed = 0; b.textContent = '🗑 Excluir'; msg(''); }, 5000); return; }
      SAVEVER.discard(); close(); if (typeof toast === 'function') toast('Save antigo excluído.');
    };
    $('#svDl').focus();
  }
  return { open };
})();
