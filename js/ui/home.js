'use strict';
/* ===================== CENTRAL DE COMANDO (tela inicial) =====================
   Tela independente dos editores. Mostra os quatro modos e abre a área de cada um.
   - Campanha: reaproveita a tela de níveis (level-menu.js); sem níveis, mostra estado vazio.
   - Modo Livre: níveis da categoria 'free'; partidas nunca gravam progresso (playLevel com record = false).
   - Modos: definições de CONTENT.modes (visíveis); cada modo lista os níveis vinculados a ele (exclusivos, listados ou associados)
     e inicia com playLevel(id, false, idDoModo), aplicando as regras do modo. Inativo = listado como indisponível; oculto = não listado.
   - Eventos: ainda não há sistema de definições; a área exibe estado informativo (sem simular conteúdo).
   Navegação: HOME.open(área) volta a esta tela já na área indicada. O estado "último jogado" fica em chave própria,
   separado do progresso e de futuras preferências. */
const HOME = (function () {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'batalha-automatos.home.v1', L = () => CONTENT.levels;
  const DEF = {
    campaign: { name: 'Campanha', icon: 'route', accent: '#4aa3ff', desc: 'Missões em sequência, com progresso salvo.' },
    free: { name: 'Modo Livre', icon: 'swords', accent: '#3ecf9a', desc: 'Partidas avulsas, sem alterar a campanha.' },
    custom: { name: 'Modos', icon: 'sliders', accent: '#c77dff', desc: 'Modalidades com regras próprias.' },
    event: { name: 'Eventos', icon: 'hourglass', accent: '#f2c94c', desc: 'Desafios temporários.' }
  };
  const EMPTY = {
    campaign: 'Nenhum nível de campanha disponível.',
    free: 'Nenhum nível do Modo Livre disponível.',
    custom: 'Nenhum modo disponível.',
    event: 'Em breve.'
  };
  let last = null, area = null, sub = null; // area: null = visão geral; senão, a chave de DEF aberta. sub: id do modo aberto
  try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && typeof r.id === 'string' && (r.kind === 'campaign' || r.kind === 'free' || (r.kind === 'custom' && typeof r.ref === 'string'))) last = { kind: r.kind, id: r.id, ref: r.ref }; } catch (e) { }
  function remember(kind, id, ref) { last = { kind, id, ref }; try { localStorage.setItem(KEY, JSON.stringify(last)); } catch (e) { } }
  const plural = n => n + (n === 1 ? ' nível' : ' níveis');
  const mid = () => CONTENT.modes.selected();
  const visibleModes = () => CONTENT.modes.list().filter(m => m.visible); // ocultos nunca aparecem ao jogador
  const modeLevels = id => CONTENT.modes.explicitLevels(id).map(lid => L().peek(lid)).filter(Boolean);

  function info(k) {
    if (k === 'campaign' || k === 'free') { const n = L().listBy(k).length; return { n, ready: n > 0, badge: n ? plural(n) : 'Sem níveis' }; }
    if (k === 'custom') { const ms = visibleModes(); return { n: ms.length, ready: ms.some(m => m.enabled && modeLevels(m.id).length), badge: ms.length ? ms.length + (ms.length === 1 ? ' modo' : ' modos') : 'Sem modos' }; }
    return { n: 0, ready: false, badge: 'Em breve' }; // event: sem definições nesta versão
  }
  const card = k => { const d = DEF[k], i = info(k);
    return `<button class="hc${i.ready ? '' : ' off'}" data-area="${k}" style="--ac:${d.accent}"><span class="hci">${ico(d.icon)}</span><span class="hct"><b>${d.name}</b><small>${d.desc}</small></span><span class="hcb">${i.badge}</span></button>`; };

  /** Atalhos da área complementar: continuar a campanha (só com progresso salvo) e o último conteúdo jogado. */
  function quick() {
    const M = mid(), P = CONTENT.progress, cur = P.current(M), out = [];
    if (cur && P.completedCount(M) > 0) out.push({ kind: 'campaign', id: cur, label: 'Continuar campanha', icon: 'route' });
    if (last && !(out.length && out[0].id === last.id)) {
      const lv = L().peek(last.id);
      const cm = last.kind === 'custom' ? CONTENT.modes.peek(last.ref) : null;
      if (lv && ((last.kind === 'free' && lv.category.kind === 'free') || (last.kind === 'custom' && cm && cm.visible && cm.enabled && CONTENT.modes.explicitLevels(last.ref).includes(lv.id)) || (last.kind === 'campaign' && lv.category.kind === 'campaign' && P.isUnlocked(last.id, M)))) out.push({ kind: last.kind, ref: last.ref, id: last.id, label: 'Último jogado · ' + DEF[last.kind].name, icon: DEF[last.kind].icon });
    }
    return out.map(q => `<div class="hmq"><span class="hci">${ico(q.icon)}</span><div><small>${q.label}</small><b>${esc(L().peek(q.id).name)}</b></div><button class="pri" data-play="${q.kind}:${esc(q.id)}${q.ref ? ':' + esc(q.ref) : ''}">▶ Jogar</button></div>`).join('');
  }

  function overview() {
    const M = mid(), P = CONTENT.progress, total = CONTENT.modes.levelsOf(M).length, has = L().hasCampaign();
    const prof = has ? `<span class="hmchip" title="Progresso da campanha">${ico('tower')} Campanha: ${P.completedCount(M)}/${total} níveis concluídos</span>` : '';
    const dev = DEV_HOST.active && VIEWS.levels ? `<button class="hmchip dev" data-act="dev" title="Abrir as ferramentas de níveis">${ico('sliders')} Modo Desenvolvedor</button>` : '';
    const q = quick(), ver = `<span class="hmchip" title="Versão do jogo">v${SAVEVER.GAME_VERSION}</span>`;
    return `<div class="hmv"><div class="hmh"><div class="hmlogo"><span class="hci big">${ico('robot')}</span><div><h2>Central de Comando</h2><p>Programe seus robôs e destrua a torre inimiga.</p></div></div><div class="hmtools">${prof}${ver}${dev}</div></div>
      <div class="hmlab">Modos de jogo</div><div class="hmgrid">${Object.keys(DEF).map(card).join('')}</div>${q ? `<div class="hmlab">Acesso rápido</div><div class="hmside">${q}</div>` : ''}</div>`;
  }

  function areaView(k) {
    const d = DEF[k], list = k === 'free' ? L().listBy('free') : [], cm = k === 'custom' && sub ? visibleModes().find(m => m.id === sub && m.enabled) : null;
    let body, title = d.name, desc = d.desc;
    if (k === 'custom' && !cm) sub = null; // modo removido, oculto ou desativado: volta à lista
    if (cm) {
      title = cm.name; desc = cm.description || d.desc; const lvs = modeLevels(cm.id);
      body = `<div class="hmnote">${esc(CONTENT.modes.summary(cm.id))}.</div>` + (lvs.length ? `<div class="hmlv">${lvs.map((lv, i) =>
        `<div class="lvm available"><div class="n">${i + 1}</div><h3>${esc(lv.name)}</h3><div class="dif">Dificuldade ${lv.difficulty}</div><p>${esc(lv.description)}</p><button class="pri" data-play="custom:${esc(lv.id)}:${esc(cm.id)}">▶ Jogar</button></div>`).join('')}</div>` : `<div class="hmempty">${ico('alert')}<p>Este modo ainda não tem níveis vinculados.</p></div>`);
    } else if (k === 'custom' && visibleModes().length) {
      body = `<div class="hmgrid">${visibleModes().map(m => { const n = modeLevels(m.id).length;
        return `<button class="hc${m.enabled && n ? '' : ' off'}" data-cmode="${esc(m.id)}" ${m.enabled ? '' : 'disabled'} style="--ac:${d.accent}"><span class="hci">${ico(m.icon)}</span><span class="hct"><b>${esc(m.name)}</b><small>${esc(m.description)}</small><small>${esc(CONTENT.modes.summary(m.id))}</small></span><span class="hcb">${!m.enabled ? 'Desativado' : n ? plural(n) : 'Sem níveis'}</span></button>`; }).join('')}</div>`;
    } else if (k === 'free' && list.length) {
      body = `<div class="hmlv">${list.map((lv, i) =>
        `<div class="lvm available"><div class="n">${i + 1}</div><h3>${esc(lv.name)}</h3><div class="dif">Dificuldade ${lv.difficulty}</div><p>${esc(lv.description)}</p><button class="pri" data-play="free:${esc(lv.id)}">▶ Jogar</button></div>`).join('')}</div>`;
    } else {
      const hint = DEV_HOST.active && (k === 'campaign' || k === 'free') ? ' No Modo Desenvolvedor, crie níveis na aba Níveis e escolha esta categoria.' : '';
      body = `<div class="hmempty">${ico('alert')}<p>${EMPTY[k]}${hint}</p></div>`;
    }
    if (k === 'free') body += `<button data-act="sandbox" title="Abre a arena sem nível, com o mapa global">Arena sem nível</button>`;
    return `<div class="hmv"><div class="hmbar"><button data-act="back" title="Voltar à Central de Comando">← Central</button><h2 style="--ac:${d.accent}">${esc(title)}</h2></div><p class="hmdesc">${esc(desc)}</p>${body}</div>`;
  }

  function render() { $('#hmWrap').innerHTML = area ? areaView(area) : overview(); }

  function play(kind, id, ref) {
    const M = mid(), camp = kind === 'campaign', cust = kind === 'custom';
    if (camp && !CONTENT.progress.isUnlocked(id, M)) return toast('Nível bloqueado.', true);
    if (cust) { const m = CONTENT.modes.peek(ref); if (!m || !m.enabled) return toast('Modo indisponível.', true); }
    if (playLevel(id, camp, camp ? M : cust ? ref : '').ok) { remember(kind, id, ref); setMode('arena'); toast('Clique em Iniciar para começar.'); }
  }
  function open(a, sb) { area = a && DEF[a] ? a : null; sub = area === 'custom' && sb ? sb : null; setMode('home'); }

  $('#hmWrap').addEventListener('click', e => {
    const cm = e.target.closest('[data-cmode]'), c = e.target.closest('[data-area]'), p = e.target.closest('[data-play]'), a = e.target.closest('[data-act]');
    if (cm) { sub = cm.dataset.cmode; render(); }
    else if (c) { sub = null; const k = c.dataset.area; if (k === 'campaign' && info(k).ready) setMode('levelmenu'); else { area = k; render(); } }
    else if (p) { const [k, id, ref] = p.dataset.play.split(':'); play(k, id, ref); }
    else if (a) {
      if (a.dataset.act === 'back') { if (sub) sub = null; else area = null; render(); }
      else if (a.dataset.act === 'sandbox') { if (L().active()) exitLevel(); setMode('arena'); }
      else if (a.dataset.act === 'dev' && VIEWS.levels) setMode('levels');
    }
  });
  VIEWS.home = { sec: '#home', tab: '#tabHome', enter: render };
  $('#tabHome').onclick = $('#logoHome').onclick = () => open(null);
  $('#logoHome').style.cursor = 'pointer';
  L().onChange(() => { if (mode === 'home') render(); });
  DEV_HOST.onActive(() => { if (mode === 'home') render(); });
  return { open, remember };
})();
