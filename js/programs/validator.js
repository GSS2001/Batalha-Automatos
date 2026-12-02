'use strict';
/* ===================== VALIDADOR ===================== */
function validate(p) {
  const I = [], err = (node, msg, fix) => I.push({ lvl: 'error', node, msg, fix }), warn = (node, msg, fix) => I.push({ lvl: 'warn', node, msg, fix });
  const cx = p.ctx === 'tower' ? 't' : 'r', ids = new Set(), byId = {}, isPlayer = typeof p.id === 'string' && p.id.startsWith('player.'); // só a IA do jogador sofre bloqueio de blocos
  const starts = p.nodes.filter(n => n.type === 'start');
  if (!starts.length) err(null, 'Falta o bloco Início.', 'Restaure o padrão ou crie um novo programa.');
  if (starts.length > 1) starts.forEach(s => err(s.id, 'Existe mais de um bloco Início.', 'Mantenha apenas um.'));
  for (const n of p.nodes) {
    if (ids.has(n.id)) { err(n.id, 'Identificador de bloco duplicado.'); continue; }
    ids.add(n.id); byId[n.id] = n;
    const b = BLOCKS[n.type];
    if (!b) { err(n.id, 'Tipo de bloco desconhecido: ' + n.type); continue; }
    // Bloqueio por nível: vale para fluxos salvos, importados ou editados à mão; a mensagem não revela o nome nem a função do bloco.
    if (isPlayer && CONTENT.rules.blockLocked(n.type)) err(n.id, 'Bloco bloqueado: ainda não foi liberado neste nível.', 'Remova o bloco.');
    if (!b.ctx.includes(cx)) err(n.id, `"${b.label}" não pode ser usado em programas de ${p.ctx === 'tower' ? 'Torre' : 'robô'}.`, 'Remova o bloco.');
    if (n.p && n.p.stops !== undefined) validateStops(n, p, err, warn);
    for (const sRaw of (b.params || [])) {
      if (!paramOn(sRaw, n.p)) continue;
      const s = typeof resolveParamSpec === 'function' ? resolveParamSpec(sRaw, n, p) : sRaw;
      const v = (n.p || {})[s.k];
      if (s.t === 'num') { if (typeof v !== 'number' || !isFinite(v) || v < s.min || v > s.max) err(n.id, `Parâmetro "${s.l}" inválido (${s.min} a ${s.max}).`, 'Corrija o valor.'); }
      else if (s.t === 'bands') { if (!Number.isInteger(v) || v < -1 || v > 15) err(n.id, `Parâmetro "${s.l}" inválido.`, 'Selecione as faixas novamente.'); else if (v === 0) warn(n.id, 'Nenhuma faixa de distância selecionada: a condição será sempre falsa.', 'Ative ao menos uma faixa.'); }
      else if (s.t === 'sel') { if (!optsFor(s, p.ctx).some(o => o[0] === v)) err(n.id, `Parâmetro "${s.l}" inválido neste contexto.`, 'Escolha outra opção.'); }
      else if (s.t === 'spot') { // id de ponto de geração: o mapa muda por nível, então ponto ausente não invalida o programa (em execução cai na Torre); só avisa
        if (typeof v !== 'string' || !v) err(n.id, `Parâmetro "${s.l}" inválido.`, 'Escolha um ponto ou "Qualquer".');
        else { const tm = typeof p.id === 'string' ? p.id.split('.')[0] : ''; if (!teamSpots(tm).some(x => v === 'any' || x.id === v)) warn(n.id, 'Nenhum ponto de geração vinculado a esta Torre no mapa atual: o robô será gerado na Torre.'); }
      }
    }
  }
  const out = {};
  for (const e of p.edges) {
    const f = byId[e.from], t = byId[e.to];
    if (!f || !t) { err(null, 'Conexão referencia um bloco inexistente.', 'Apague a conexão.'); continue; }
    const fb = BLOCKS[f.type]; if (!fb) continue;
    const okPort = fb.kind === 'cond' ? (e.port === 'true' || e.port === 'false') : (fb.kind === 'act' || fb.kind === 'start') ? (e.port === 'out' || (hasStopPort(f, p) && e.port === 'stop')) : false;
    if (!okPort) { err(f.id, 'Conexão sai de uma porta que não existe neste bloco.'); continue; }
    if (t.type === 'start') { err(t.id, 'Nenhuma conexão pode chegar ao Início.'); continue; }
    out[e.from + '.' + e.port] = e.to;
  }
  for (const n of p.nodes) {
    const b = BLOCKS[n.type]; if (!b) continue;
    if (b.kind === 'start' && !out[n.id + '.out']) {
      if (p.nodes.length === 1 && !p.edges.length) warn(n.id, 'Programa vazio: a unidade não fará nada até você ligar blocos ao Início.'); // estado inicial do jogador: válido, porém inerte
      else err(n.id, 'O Início não está conectado a nenhum bloco.', 'Ligue a saída do Início ao primeiro bloco.');
    }
    if (b.kind === 'cond') {
      const t = out[n.id + '.true'], f = out[n.id + '.false'];
      if (!t && !f) err(n.id, 'Condição sem nenhuma saída conectada.', 'Conecte Verdadeiro e/ou Falso.');
      else if (!t || !f) warn(n.id, `Saída "${!t ? 'Verdadeiro' : 'Falso'}" não conectada: o fluxo reinicia por ali.`);
    }
    if (hasStopPort(n, p)) {
      const o = out[n.id + '.out'], st = out[n.id + '.stop'];
      if ((o && !st) || (!o && st)) warn(n.id, `Saída "${!o ? 'Ao terminar' : 'Ao parar'}" não conectada: o fluxo reinicia por ali.`);
    }
    if (b.kind === 'jump' && n.p.to !== 'start' && !byId[n.p.to]) err(n.id, 'Reiniciar Ciclo aponta para um bloco inexistente.', 'Escolha outro destino.');
  }
  if (starts.length === 1) {
    const adj = {}; p.nodes.forEach(n => adj[n.id] = []);
    p.edges.forEach(e => { if (byId[e.from] && byId[e.to]) adj[e.from].push(e.to); });
    p.nodes.forEach(n => { if (n.type === 'restart') adj[n.id].push(n.p.to === 'start' ? starts[0].id : n.p.to); });
    const seen = new Set([starts[0].id]), q = [starts[0].id];
    while (q.length) { const id = q.shift(); for (const t of (adj[id] || [])) if (!seen.has(t) && byId[t]) { seen.add(t); q.push(t); } }
    p.nodes.forEach(n => { if (!seen.has(n.id)) warn(n.id, 'Bloco desconectado do fluxo principal (nunca executa).'); });
    // ciclos sem espera (Tarjan)
    let idx = 0; const ix = {}, low = {}, on = {}, stack = [];
    const sc = v => { ix[v] = low[v] = idx++; stack.push(v); on[v] = true;
      for (const w of (adj[v] || [])) { if (!byId[w]) continue; if (ix[w] === undefined) { sc(w); low[v] = Math.min(low[v], low[w]); } else if (on[w]) low[v] = Math.min(low[v], ix[w]); }
      if (low[v] === ix[v]) { const comp = []; let w; do { w = stack.pop(); on[w] = false; comp.push(w); } while (w !== v);
        if (comp.length > 1 || (adj[v] || []).includes(v)) { const blocking = comp.some(id => (BLOCKS[byId[id].type] || {}).blocking);
          if (!blocking) warn(comp[0], 'Ciclo sem nenhuma espera/ação: pode girar em vão.', 'Inclua Aguardar ou uma ação no ciclo.'); } } };
    for (const id of seen) if (ix[id] === undefined) sc(id);
  }
  return I;
}
const _cache = new WeakMap(); let _stamp = 0; // _stamp: ordem de criação das versões compiladas (monótono; sobrevive a troca do objeto do programa)
function compiled(p) {
  const gen = CONTENT.rules.lockGen(); // o cache também depende de quais blocos estão bloqueados no momento
  let c = _cache.get(p); if (c && c.version === p.version && c.gen === gen) return c;
  const prev = c; // recompilação por mudança de bloqueios (mesma versão) preserva o carimbo; edição ou programa novo gera carimbo maior
  const issues = validate(p), nodes = {}, out = {};
  for (const n of p.nodes) nodes[n.id] = { id: n.id, type: n.type, p: Object.assign({}, n.p) };
  for (const e of p.edges) out[e.from + '.' + e.port] = e.to;
  const st = p.nodes.find(n => n.type === 'start');
  c = { gen, stamp: prev && prev.version === p.version ? prev.stamp : ++_stamp, id: p.id, version: p.version, ctx: p.ctx, nodes, out, start: st ? st.id : null, issues, valid: !issues.some(i => i.lvl === 'error') };
  _cache.set(p, c); return c;
}
