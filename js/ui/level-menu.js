'use strict';
/* ---------- tela de níveis (jogador): modos, progressão, iniciar, continuar, partida livre ---------- */
(function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.round(s % 60)).padStart(2, '0');
  const goal = lv => {
    if (lv.campaign) return 'Cumpra as missões do nível (veja o painel de objetivos durante a partida).';
    const v = { tower: 'Destrua a torre inimiga', survive: `Destrua a torre inimiga ou sobreviva ${lv.victory.value}s`, kills: `Destrua a torre inimiga ou derrote ${lv.victory.value} robôs` }[lv.victory.type];
    const d = { tower: 'Não perca a sua torre', time: `Não perca a sua torre (tempo limite ${lv.defeat.value}s)`, losses: `Não perca a sua torre nem ${lv.defeat.value} robôs` }[lv.defeat.type];
    return v + '. ' + d + '.';
  };
  /** Estrelas de pontuação: só aparecem em níveis com o recurso ativado (lv.stars = total); preenchidas = melhor resultado do jogador. */
  const scoreRow = (lv, got) => { got = Math.min(got, lv.stars); return `<div class="score" title="Estrelas de pontuação: ${got} de ${lv.stars}"><small>Estrelas</small><b class="on">${'★'.repeat(got)}</b><b class="off">${'★'.repeat(lv.stars - got)}</b></div>`; };
  const selMode = () => CONTENT.modes.selected();
  function render() {
    const M = selMode(), modes = CONTENT.modes.brief(), all = CONTENT.levels.brief(), ids = CONTENT.modes.levelsOf(M), list = ids.map(id => all.find(l => l.id === id)), P = CONTENT.progress, cur = P.current(M), name = id => (CONTENT.levels.peek(id) || {}).name;
    $('#lvmModeBox').style.display = modes.length ? '' : 'none';
    $('#lvmMode').innerHTML = [['', 'Campanha padrão']].concat(modes.map(m => [m.id, m.name])).map(([id, n]) => `<option value="${id}" ${id === M ? 'selected' : ''}>${esc(n)}</option>`).join('');
    const md = CONTENT.modes.peek(M);
    $('#lvmInfo').textContent = `${P.completedCount(M)} de ${list.length} níveis concluídos` + (md ? ` · ${CONTENT.modes.summary(M)}${md.description ? ' — ' + md.description : ''}` : '');
    $('#lvmContinue').disabled = !cur; $('#lvmContinue').textContent = cur ? '▶ Continuar' : '🏆 Campanha concluída';
    $('#lvmGrid').innerHTML = list.map((lv, i) => {
      const st = P.status(lv.id, M), isCur = lv.id === cur, best = P.bestTime(lv.id, M), p = CONTENT.modes.progression(M);
      const need = p === 'linear' ? (i ? list[i - 1].name : '') : p === 'levels' && lv.unlock.after && ids.includes(lv.unlock.after) ? name(lv.unlock.after) : '';
      const badge = st === 'locked' ? `🔒 Bloqueado${need ? ' — conclua “' + esc(need) + '”' : ''}` : st === 'completed' ? `✔ Concluído · melhor tempo ${fmt(best)}` : isCur ? '● Nível atual' : 'Disponível';
      return `<div class="lvm ${st}${isCur ? ' cur' : ''}"><div class="n">${i + 1}</div><h3>${esc(lv.name)}</h3><div class="dif">Dificuldade ${lv.difficulty}</div>${lv.stars ? scoreRow(lv, st === 'completed' ? P.stars(lv.id, M) : 0) : ''}
        <p>${esc(lv.description)}</p><small>${esc(goal(lv))}</small><div class="stt">${badge}</div><button data-id="${lv.id}" class="${st === 'available' ? 'pri' : ''}" ${st === 'locked' ? 'disabled' : ''}>${st === 'completed' ? '↻ Repetir' : st === 'locked' ? '🔒 Bloqueado' : '▶ Jogar'}</button></div>`; }).join('');
  }
  function play(id) { if (!CONTENT.progress.isUnlocked(id, selMode())) return toast('Nível bloqueado.', true); if (playLevel(id, true, selMode()).ok) { HOME.remember('campaign', id); setMode('arena'); toast('Clique em Iniciar para começar.'); } }
  /** Mostra/oculta a aba conforme existam níveis e atualiza a tela quando algo muda. */
  function sync() {
    const n = CONTENT.levels.hasCampaign(); $('#tabLevelMenu').style.display = n ? '' : 'none';
    if (!n && mode === 'levelmenu') HOME.open(); else if (mode === 'levelmenu') render();
  }
  VIEWS.levelmenu = { sec: '#lvmenu', tab: '#tabLevelMenu', enter: render };
  $('#tabLevelMenu').onclick = () => setMode('levelmenu'); $('#lvmBack').onclick = () => HOME.open();
  $('#lvmMode').onchange = e => { CONTENT.modes.select(e.target.value); render(); };
  $('#lvmGrid').onclick = e => { const b = e.target.closest('button[data-id]'); if (b && !b.disabled) play(b.dataset.id); };
  $('#lvmContinue').onclick = () => { const c = CONTENT.progress.current(selMode()); if (c) play(c); };
  $('#lvmFree').onclick = () => { if (CONTENT.levels.active()) exitLevel(); setMode('arena'); };
  $('#lvmReset').onclick = () => { if (confirm('Apagar o progresso deste modo?')) { CONTENT.progress.reset(selMode()); render(); } };
  CONTENT.levels.onChange(sync); sync();
})();
