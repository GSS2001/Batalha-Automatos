'use strict';
/* ---------- painel lateral de propriedades do bloco (editor de IA dos robôs) ----------
   Abre ao selecionar UM bloco e acompanha a seleção. As edições são gravadas na hora (evento "change", como nos cartões),
   com um passo de desfazer cada; recolher o painel (✕ ou botão "Propriedades") não altera nem descarta dados.
   Seleção vazia ou múltipla recolhe o painel. Em telas largas fica na coluna direita, acima dos Problemas; em telas
   estreitas (≤ 900 px) ocupa a faixa inferior, reduzindo a área do fluxograma em vez de cobri-la (ver editor.css). */
const propsBox = $('#props');
const propEsc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const propNum = v => String(v).replace('.', ',');
const PROP_KIND = { start: 'Início do fluxo', act: 'Ação', cond: 'Condição', jump: 'Salto' };

/** Bloco-alvo do painel: só com exatamente um bloco selecionado (e nenhuma conexão selecionada). */
function propsTarget() { if (ed.edgeSel.size || ed.sel.size !== 1) return null; return nodeById([...ed.sel][0]) || null; }

function propsHTML(n, p) {
  const b = BLOCKS[n.type], h = (typeof BLOCK_HELP !== 'undefined' && BLOCK_HELP[n.type]) || {};
  // Ações do bloco no topo do painel (mesmas funções da barra flutuante e dos atalhos Del / Ctrl+D): o Início não pode ser excluído nem duplicado.
  const nd = delIds().length > 0, nu = dupIds().length > 0,
    acts = `<div class="pact"><button type="button" data-a="dup"${nu ? '' : ' disabled'} title="${nu ? 'Duplicar bloco (Ctrl+D)' : 'Este bloco não pode ser duplicado.'}">⧉ Duplicar</button><button type="button" data-a="del" class="danger"${nd ? '' : ' disabled'} title="${nd ? 'Excluir bloco (Del)' : 'O bloco Início não pode ser excluído.'}">${ico('trash')} Excluir</button></div>`;
  const head = (t, cat) => `<div class="ph" style="--cc:var(--c-${cat})"><span class="bi">${n && BLOCKS[n.type] && !lockedBlock(n.type) ? blockIco(n.type) : ico('lock')}</span><b>${t}</b><small>#${n.id}</small><button type="button" data-a="close" title="Recolher painel">✕</button></div>${acts}`;
  if (!b) {
    const rawEntries = Object.entries(n.p || {});
    const rawHtml = rawEntries.length
      ? '<h5>Parâmetros preservados</h5>' + rawEntries.map(([k, v]) => `<div class="pf"><label><span>${propEsc(k)}</span><input type="text" readonly value="${propEsc(typeof v === 'object' ? JSON.stringify(v) : v)}"></label></div>`).join('')
      : '';
    return head(propEsc(n.type) + ' (desconhecido)', 'cond') + '<p class="pd">Este tipo de bloco não existe nesta versão, mas foi preservado sem perda de dados.</p>' + rawHtml + '<small>Você pode manter para revisão ou excluir o bloco manualmente.</small>';
  }
  // Bloco bloqueado (jogador): nada que revele nome, função ou parâmetros — igual ao cartão e à biblioteca.
  if (lockedBlock(n.type)) return head('Bloqueado', 'flow') + '<small>Ainda não liberado.</small>';
  const help = [];
  const fields = (b.params || []).filter(s => paramOn(s, n.p)).map(sRaw => {
    const s = typeof resolveParamSpec === 'function' ? resolveParamSpec(sRaw, n, p) : sRaw;
    const hp = (h.p && h.p[s.k]) || (s.k === 'op' ? OP_HELP : ''),
      rng = s.t === 'num' ? `Aceita ${propNum(s.min)} a ${propNum(s.max)}${s.step && s.step !== 1 ? ` (passo ${propNum(s.step)})` : ''}${s.min === 0 ? ' (0 = padrão da classe)' : ''}.` : s.t === 'node' ? 'Qualquer outro bloco do programa.' : '';
    const tip = [hp, rng].filter(Boolean).join(' ');
    help.push(tip ? `<b>${propEsc(s.l)}</b>: ${propEsc(tip)}` : '');
    const tg = bandsWide(s, n) ? 'div' : 'label';
    return `<div class="pf"${tip ? ` title="${propEsc(tip)}"` : ''}><${tg}><span>${propEsc(s.l)}</span>${paramInputHTML(s, n, p)}</${tg}></div>`;
  }).join('');
  const dualStop = hasStopPort(n, p);
  const outs = { start: 'Uma saída: liga ao primeiro bloco do fluxo.', act: dualStop ? 'Duas saídas: Ao terminar (verde, ao terminar normalmente) e Ao parar (âmbar, ao interromper por "Parar quando"). Sem conexão em uma delas, o fluxo reinicia por ali.' : 'Uma saída: segue para o próximo bloco' + (b.blocking ? ' quando a ação conclui (bloqueante).' : '.'),
    cond: 'Duas saídas: Verdadeiro (verde) e Falso (vermelho). Sem conexão em uma delas, o fluxo reinicia por ali.', jump: 'Sem saída: o fluxo volta ao destino escolhido.' }[b.kind] || '';
  const iss = ed.issues.filter(i => i.node === n.id);
  return head(propEsc(b.label), b.cat) + `<p class="pd">${propEsc(h.d || b.desc || '')}</p><div class="pm"><span class="chip">${CATS[b.cat]}</span><span class="chip">${PROP_KIND[b.kind] || ''}</span></div>`
    + (fields ? '<h5>Parâmetros</h5>' + fields : '')
    + (BLOCKS[n.type].stops && p.ctx === 'robot' ? stopsHTML(n, p, true) + '<small>Qualquer grupo verdadeiro encerra a ação (E liga antes de OU). Sem condições, vale só a regra própria do bloco.</small>' : '')
    + `<details class="mcat"><summary>Ajuda</summary><div class="mcb"><small>${outs} Valores fora da faixa impedem a execução.</small>${help.filter(Boolean).map(t => `<small>${t}</small>`).join('')}</div></details>`
    + (iss.length ? '<h5>Problemas deste bloco</h5>' + iss.map(i => `<div class="is ${i.lvl}">${i.lvl === 'error' ? '⛔' : '⚠'} ${propEsc(i.msg)}${i.fix ? `<small>${propEsc(i.fix)}</small>` : ''}</div>`).join('') : '');
}

function syncPropsBtn() { const n = propsTarget(), b = $('#bProps'); b.disabled = !n; b.classList.toggle('pri', !!n && !ed.propsOff); }

/** Mostra, oculta ou atualiza o painel conforme a seleção. Reconstrói o conteúdo só quando algo relevante muda (evita perder o foco do campo em edição). */
function renderProps(force) {
  const n = propsTarget(), p = curP();
  if (!n) { propsBox.classList.remove('on'); propsBox.dataset.key = ''; ed.propsFor = null; ed.propsOff = false; return syncPropsBtn(); } // nova seleção reabre o painel
  if (ed.propsFor !== n.id) { ed.propsFor = n.id; ed.propsOff = false; }
  propsBox.classList.toggle('on', !ed.propsOff); syncPropsBtn();
  if (ed.propsOff) { propsBox.dataset.key = ''; return; }
  const key = [p.id, p.version, n.id, ed.team, CONTENT.rules.lockGen(), CLS_KEYS.map(c => +CONTENT.rules.robotLocked('player', c)).join(''), +CONTENT.rules.robotLocked('player', 'gun', 'pistol'), +CONTENT.rules.robotLocked('player', 'gun', 'mg')].join('|'); // inclui a disponibilidade de robôs/armas (bloco Gerar Robô) // versão do programa muda a cada edição, desfazer ou importação
  if (!force && propsBox.dataset.key === key) return;
  propsBox.dataset.key = key; propsBox.innerHTML = propsHTML(n, p);
}

propsBox.addEventListener('change', ev => {
  const inp = ev.target.closest('[data-k]'), n = propsTarget(); if (!inp || !n) return; const k = inp.dataset.k;
  const bit = inp.dataset.bit; applyParam(n.id, k, paramRaw(inp, n.id)); // reconstrói o painel; devolve o foco ao mesmo campo (setas do campo numérico seguem utilizáveis)
  const again = propsBox.querySelector(`[data-k="${k}"]${bit ? `[data-bit="${bit}"]` : ''}`); if (again && document.activeElement !== again) again.focus();
});
propsBox.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
  if (b.dataset.a === 'close') { ed.propsOff = true; renderProps(); placeActions(); } else if (b.dataset.a === 'del') delSel(); else if (b.dataset.a === 'dup') dupSel();
});
$('#bProps').onclick = () => { if (!propsTarget()) return; ed.propsOff = !ed.propsOff; renderProps(true); placeActions(); };
