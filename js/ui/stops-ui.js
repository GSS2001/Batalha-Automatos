'use strict';
/* ===================== "PARAR QUANDO" NA INTERFACE =====================
   Mesmo componente no cartão do bloco (condições recolhidas; clique no texto abre a edição) e no painel de propriedades (tudo aberto).
   Controles usam data-sk (campos) e data-sa (botões), nunca data-k, para não passar pelo tratamento dos parâmetros do bloco.
   O estado "aberto" é só visual (ed.stopOpen) e não entra no programa nem no desfazer. */
const stopKey = (id, i) => id + ':' + i;
const stopIsOpen = (id, i) => !!(ed.stopOpen && ed.stopOpen.has(stopKey(id, i)));
const stopShort = l => String(l).split(/ \(|,/)[0];
/** Texto curto da condição, ex.: "Escudo Percentual: Próprio robô < 20". */
function stopSummary(st, p) {
  if (!stopSpec(st.c)) return `${st.c} (desconhecido)`;
  const pv = st.p || {}, parts = stopParams(st.c, pv, p).map(sp => {
    const v = pv[sp.k]; if (sp.k === 'op') return v; if (sp.t === 'sel') { const o = optsFor(sp, p.ctx).find(x => x[0] === v); return o ? o[1] : v; }
    return sp.k === 'v' ? v : `${stopShort(sp.l)} ${v}`;
  });
  return stopLabel(st.c) + (parts.length ? ': ' + parts.join(' ') : '');
}
function stopFieldHTML(sp, v, p) {
  const inp = sp.t === 'num' ? `<input type="number" data-sk="p" data-pk="${sp.k}" value="${v}" min="${sp.min}" max="${sp.max}" step="${sp.step || 1}">`
    : `<select data-sk="p" data-pk="${sp.k}">${optsFor(sp, p.ctx).map(o => `<option value="${o[0]}"${o[0] === v ? ' selected' : ''}>${propEsc(o[1])}</option>`).join('')}</select>`;
  return `<label><span>${propEsc(sp.l)}</span>${inp}</label>`;
}
/** open = true: todas as condições abertas (painel). Retorna '' para blocos/programas sem o recurso. */
function stopsHTML(n, p, open) {
  const b = BLOCKS[n.type]; if (!b || !b.stops || p.ctx !== 'robot') return '';
  const L = n.p.stops || [];
  const rows = L.map((st, i) => {
    const pv = st.p || {}, ex = open || stopIsOpen(n.id, i), sum = stopSummary(st, p);
    const knownStop = !!stopSpec(st.c);
    const gate = !i ? '<span class="stgw se">SE</span>' : `<div class="stgw"><button type="button" class="stgate ${st.g === 'or' ? 'or' : 'and'}" data-sa="gate" title="Porta lógica com a condição anterior. Clique para alternar E / OU.">${st.g === 'or' ? 'OU' : 'E'}</button></div>`;
    const chip = `<div class="stc${st.neg ? ' neg' : ''}"><button type="button" class="stnot${st.neg ? ' on' : ''}" data-sa="not" title="Porta NÃO: inverte o resultado desta condição">NÃO</button>`
      + (open ? `<span class="sts" title="${propEsc(sum)}">${propEsc(sum)}</span>` : `<button type="button" class="sts" data-sa="open" title="${propEsc(sum)} (clique para editar)">${propEsc(sum)}</button>`)
      + '<button type="button" class="stdel" data-sa="del" title="Remover condição">✕</button></div>';
    const extraOpt = knownStop ? '' : `<option value="${propEsc(st.c)}" selected>⚠ ${propEsc(st.c)} (desconhecido)</option>`;
    const edit = ex ? `<div class="sted"><select data-sk="c">${extraOpt}${STOP_ORDER.map(c => `<option value="${c}"${c === st.c ? ' selected' : ''}>${propEsc(stopLabel(c))}</option>`).join('')}</select>${knownStop ? stopParams(st.c, pv, p).map(sp => stopFieldHTML(sp, pv[sp.k], p)).join('') : '<small>Condição desconhecida preservada.</small>'}</div>` : '';
    return `<div class="stx" data-i="${i}">${gate}${chip}${edit}</div>`;
  }).join('');
  return `<div class="stops" data-nid="${n.id}"><div class="sth"><span>Parar quando</span>${L.length < STOP_MAX ? '<button type="button" class="stadd" data-sa="add" title="Adicionar condição de parada" aria-label="Adicionar condição"></button>' : ''}</div>${rows}${L.length ? '' : '<div class="ste">Nenhuma condição</div>'}</div>`;
}
/** Grava a edição de um campo (um passo de desfazer). */
function stopEdit(id, i, el) {
  mutate(p => {
    const n = p.nodes.find(x => x.id === id), st = n && (n.p.stops || [])[i]; if (!st) return;
    const k = el.dataset.sk;
    if (k === 'c') { if (stopSpec(el.value)) { st.c = el.value; st.p = stopDefs(el.value); } }
    else if (k === 'p') {
      const sp = stopParams(st.c, st.p, p).find(s => s.k === el.dataset.pk); if (!sp) return;
      let v = el.value; if (sp.t === 'num') { v = parseFloat(v); v = isFinite(v) ? clamp(v, sp.min, sp.max) : sp.def; }
      st.p[sp.k] = v;
    }
  });
}
function stopsBind(box) {
  box.addEventListener('change', ev => {
    const el = ev.target.closest('[data-sk]'), w = el && el.closest('.stops'), row = el && el.closest('.stx'); if (!w || !row) return;
    const id = w.dataset.nid, i = row.dataset.i; stopEdit(id, +i, el);
    const again = box.querySelector(`.stops[data-nid="${id}"] .stx[data-i="${i}"] [data-sk="${el.dataset.sk}"]${el.dataset.pk ? `[data-pk="${el.dataset.pk}"]` : ''}`); if (again && document.activeElement !== again) again.focus();
  });
  box.addEventListener('click', ev => {
    const b = ev.target.closest('[data-sa]'), w = b && b.closest('.stops'); if (!w) return;
    const id = w.dataset.nid, row = b.closest('.stx'), i = row ? +row.dataset.i : -1, a = b.dataset.sa; ed.stopOpen = ed.stopOpen || new Set();
    if (a === 'open') { const k = stopKey(id, i); ed.stopOpen.has(k) ? ed.stopOpen.delete(k) : ed.stopOpen.add(k); return renderEditor(); }
    mutate(p => {
      const q = p.nodes.find(x => x.id === id); if (!q) return; const L = q.p.stops = q.p.stops || [];
      if (a === 'add' && L.length < STOP_MAX) { L.push({ c: 'underAttack', p: stopDefs('underAttack'), neg: false, g: 'and' }); ed.stopOpen.add(stopKey(id, L.length - 1)); }
      else if (a === 'del' && L[i]) { L.splice(i, 1); [...ed.stopOpen].forEach(k => { if (k.startsWith(id + ':')) ed.stopOpen.delete(k); }); if (!L.length) p.edges = p.edges.filter(e => !(e.from === id && e.port === 'stop')); }
      else if (a === 'gate' && L[i]) L[i].g = L[i].g === 'or' ? 'and' : 'or';
      else if (a === 'not' && L[i]) L[i].neg = !L[i].neg;
    });
  });
}
stopsBind(nodesBox); stopsBind(propsBox);
