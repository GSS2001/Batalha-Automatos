'use strict';
/* ===================== MINI-FLUXOGRAMA (somente leitura) =====================
   Versão reduzida do fluxograma de IA para o Inspetor: SVG com zoom, arrasto e modo "Seguir" (a vista acompanha o bloco em execução).
   Decisões de projeto:
   - A instância é persistente: o Inspetor é recriado por innerHTML várias vezes por segundo, então o elemento raiz (`el`) é apenas reanexado
     a um espaço reservado; o SVG só é reconstruído em setProgram() e cada tick (update) troca somente classes, comparando com o valor anterior.
   - Aresta percorrida = par consecutivo em ag.trail (a→b); a porta é deduzida de prog.out. Se Verdadeiro e Falso levam ao mesmo destino, desempata por ag.brs.
   - Memória do caminho limitada: ag.trail guarda só os últimos CONFIG.combat.maxTrail blocos; laços curtos podem sobrescrever o histórico antigo.
   - Idade usa W.time (congela com a pausa e acompanha a velocidade); a animação da câmera usa tempo real (requestAnimationFrame) e só roda enquanto há movimento a fazer.
   - Blocos "Reiniciar Ciclo" (jump) não têm fio no modelo; o mini desenha um fio tracejado virtual até o destino (p.to; "start" = bloco Início). */
const MiniFlow = (() => {
  const NW = 160, NH = 48, PORT_R = 5.2, ZMIN = .25, ZMAX = 1.65, DEFAULT_Z = .95, SX = .86, SY = .66, NS = 'http://www.w3.org/2000/svg';
  const PREF_KEY = 'batalha-automatos.miniflow.v2';
  const PX = { out: .5, true: .25, false: .75, stop: .75, jump: .5 }, RANK = { true: 0, false: 1, out: 0, stop: 1, jump: 0 };
  const isDual = (prog, id) => { const nd = prog.nodes && prog.nodes[id]; return !!(nd && hasStopPort(nd, prog)); };
  const AGE = [1, 3, 5.5, 8]; // limites (s de simulação) de age0..age3; acima de 8 s o realce some
  const ageIdx = dt => { for (let i = 0; i < AGE.length; i++) if (dt < AGE[i]) return i; return -1; };
  const sv = (tag, at, par) => { const e = document.createElementNS(NS, tag); if (at) for (const k in at) e.setAttribute(k, at[k]); if (par) par.appendChild(e); return e; };
  const inner = s => { const m = /<svg[^>]*>([\s\S]*)<\/svg>/.exec(s || ''); return m ? m[1] : ''; };
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const splitKey = k => { const i = k.lastIndexOf('.'); return [k.slice(0, i), k.slice(i + 1)]; };
  let _clipSeq = 0;

  /** Crescimento proporcional dos blocos quando o zoom está longe (z < 1) para manter leitura de longe e perto. */
  const nodeScaleFor = z => z >= 1 ? 1 : cl(1 + (1 - z) * .75, 1, 1.55);
  const posScaleFor = ns => ns <= 1 ? 1 : 1 + (ns - 1) * .92;

  function loadPrefs(opts) {
    let z = DEFAULT_Z, follow = opts.follow !== false;
    try {
      const raw = typeof localStorage !== 'undefined' && localStorage.getItem(PREF_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d.z === 'number' && Number.isFinite(d.z)) z = cl(d.z, ZMIN, ZMAX);
        if (d && typeof d.follow === 'boolean') follow = d.follow;
      }
    } catch (_) { }
    return { z, follow };
  }
  function savePrefs(z, follow) {
    try { if (typeof localStorage !== 'undefined') localStorage.setItem(PREF_KEY, JSON.stringify({ z: +z.toFixed(4), follow: !!follow })); } catch (_) { }
  }

  /** Curva do fio (mesma convenção do editor, em escala reduzida): destino acima da origem → laço contornando pela lateral. */
  function curve(a, b, nw) {
    if (b.y < a.y - 12) { const cx = Math.max(a.x, b.x) + nw * .72; return `M${a.x} ${a.y}C${cx} ${a.y + 38},${cx} ${b.y - 38},${b.x} ${b.y}`; }
    const dy = Math.max(20, Math.abs(b.y - a.y) / 2); return `M${a.x} ${a.y}C${a.x} ${a.y + dy},${b.x} ${b.y - dy},${b.x} ${b.y}`;
  }

  /** Quebra rótulos longos em até 2 linhas para aproveitar toda a largura e altura do bloco sem cortar. */
  function wrapLabel(lab) {
    if (lab.length <= 12) return [lab];
    const words = lab.split(/\s+/);
    if (words.length >= 2) {
      let best = null, bestDiff = 1e9;
      for (let i = 1; i < words.length; i++) {
        const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
        const diff = Math.abs(a.length - b.length) + Math.max(0, Math.max(a.length, b.length) - 13) * 3;
        if (diff < bestDiff) { bestDiff = diff; best = [a, b]; }
      }
      if (best) return best;
    }
    return [lab];
  }

  /** Compacta espaços vazios excessivos no eixo X ou Y preservando ordem e alinhamentos. */
  function compactAxis(pos, ids, axis, size, maxGap) {
    const ivs = ids.map(id => ({ id, a: pos[id][axis], b: pos[id][axis] + size })).sort((u, v) => u.a - v.a);
    if (!ivs.length) return;
    const bands = [{ a: ivs[0].a, b: ivs[0].b, ids: [ivs[0].id] }];
    for (let i = 1; i < ivs.length; i++) {
      const cur = ivs[i], last = bands[bands.length - 1];
      if (cur.a <= last.b + 4) { last.b = Math.max(last.b, cur.b); last.ids.push(cur.id); }
      else bands.push({ a: cur.a, b: cur.b, ids: [cur.id] });
    }
    let shift = bands[0].a - 10;
    for (let i = 0; i < bands.length; i++) {
      if (i > 0) {
        const gap = bands[i].a - bands[i - 1].b;
        if (gap > maxGap) shift += gap - maxGap;
      }
      for (const id of bands[i].ids) pos[id][axis] = Math.round(pos[id][axis] - shift);
    }
  }

  /** Bloco bloqueado só vale para a IA do jogador (mesma regra do editor); o mini não revela nome nem ícone nesse caso. */
  const isLocked = (prog, type) => typeof prog.id === 'string' && prog.id.startsWith('player.') && !!BLOCKS[type] && CONTENT.rules.blockLocked(type);

  /* Posições: usa x/y do programa editável (mesma versão) reduzidos e compactados; se sobrepuserem ou não houver, layout automático compacto. Cache por programa. */
  const _lay = new Map();
  function geometry(prog, geom, ids) {
    const useG = !!(geom && geom.version === prog.version && geom.id === prog.id && Array.isArray(geom.nodes));
    const sig = 'v3|' + prog.id + '|' + prog.version + '|' + (useG ? 'g' : 'a') + '|' + ids.join(',') + '|' + Object.keys(prog.out).map(k => k + '>' + prog.out[k]).join(',');
    if (_lay.has(sig)) return _lay.get(sig);
    let pos = null;
    if (useG) {
      const g = {}; geom.nodes.forEach(n => { if (prog.nodes[n.id]) g[n.id] = { x: Math.round(n.x * SX), y: Math.round(n.y * SY) }; });
      if (ids.every(i => g[i]) && !AutoLayout.overlaps(ids.map(i => ({ x: g[i].x, y: g[i].y, w: NW, h: NH })), 22)) {
        compactAxis(g, ids, 'x', NW, 60);
        compactAxis(g, ids, 'y', NH, 52);
        pos = g;
      }
    }
    if (!pos) {
      const edges = Object.keys(prog.out).map(k => { const [f, p] = splitKey(k); return { from: f, to: prog.out[k], rank: RANK[p] || 0 }; });
      pos = AutoLayout.run(ids.map(i => ({ id: i, w: NW, h: NH })), edges, prog.start == null ? [] : [prog.start], { gx: 40, gy: 48, min0: true, pad: 12 });
    }
    if (_lay.size > 40) _lay.clear(); _lay.set(sig, pos); return pos;
  }

  function create(opts) {
    opts = opts || {};
    const root = document.createElement('div'); root.className = 'mf'; root.style.setProperty('--mfh', (opts.height || 160) + 'px');
    const mkBtn = (txt, title, act) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.title = title; b.setAttribute('aria-label', title); b.dataset.a = act; return b; };
    const bar = document.createElement('div'); bar.className = 'mf-bar';
    const bIn = mkBtn('＋', 'Aproximar', 'in');
    const bOut = mkBtn('−', 'Afastar', 'out');
    const bMax = mkBtn('⌖', 'Ver bloco de perto (zoom máximo)', 'max');
    const bFit = mkBtn('⤢', 'Ver fluxo inteiro (zoom mínimo)', 'fit');
    const bFol = mkBtn('Seguir fluxo', 'Seguir o bloco em execução', 'fol');
    bFol.className = 'mf-fol'; bar.append(bIn, bOut, bMax, bFit, bFol);
    const vp = document.createElement('div'); vp.className = 'mf-vp';
    const msg = document.createElement('div'); msg.className = 'mf-msg'; msg.style.display = 'none';
    const clipId = 'mf-clip-' + (++_clipSeq);
    const svg = sv('svg', { class: 'mf-svg', role: 'img', 'aria-label': 'Fluxograma do robô' }, vp);
    const defs = sv('defs', null, svg);
    const cp = sv('clipPath', { id: clipId }, defs);
    sv('rect', { x: 38, y: 2, width: NW - 43, height: NH - 4, rx: 2 }, cp);
    const g = sv('g', null, svg);
    root.append(bar, vp, msg);

    const prefs = loadPrefs(opts);
    let S = null, z = prefs.z, tx = 0, ty = 0, follow = prefs.follow, raf = 0, needCenter = false, lastScaleKey = '';
    const inst = { el: root, prog: null, busy: false }; // busy: gesto em andamento (o Inspetor não deve recriar o painel nesse intervalo)

    const size = () => ({ w: vp.clientWidth, h: vp.clientHeight });
    const syncFol = () => { bFol.setAttribute('aria-pressed', follow ? 'true' : 'false'); bFol.classList.toggle('on', follow); };
    const setFollow = v => { follow = !!v; syncFol(); savePrefs(z, follow); if (follow) kick(); };

    /** Centro visual do bloco `id` considerando expansão de posição no zoom distante. */
    function nodeCenter(id, ps) {
      const p = S && S.pos[id];
      if (!p) return null;
      const b = S.bounds;
      if (!ps || ps === 1 || !b) return { x: p.x + NW / 2, y: p.y + NH / 2 };
      const cx0 = (b.x0 + b.x1) / 2, cy0 = (b.y0 + b.y1) / 2;
      return { x: cx0 + (p.x + NW / 2 - cx0) * ps, y: cy0 + (p.y + NH / 2 - cy0) * ps };
    }

    /** Atualiza escala proporcional dos blocos, portas e fios quando o zoom muda. */
    function syncZoomScale() {
      if (!S) return;
      const ns = nodeScaleFor(z), ps = posScaleFor(ns), sk = ns.toFixed(3);
      if (sk === lastScaleKey) return;
      lastScaleKey = sk;
      for (const id in S.nodes) {
        const c = nodeCenter(id, ps);
        if (!c) continue;
        S.nodes[id].e.setAttribute('transform', `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) scale(${ns.toFixed(4)}) translate(${-NW / 2} ${-NH / 2})`);
      }
      for (const k in S.ports) {
        const pt = S.ports[k], c = nodeCenter(pt.id, ps);
        if (!c) continue;
        pt.e.setAttribute('cx', (c.x + (pt.px - .5) * NW * ns).toFixed(2));
        pt.e.setAttribute('cy', (c.y + (NH / 2) * ns).toFixed(2));
        pt.e.setAttribute('r', (PORT_R * ns).toFixed(2));
      }
      for (const L of S.links) {
        const w = S.wires[L.key], ca = nodeCenter(L.a, ps), cb = nodeCenter(L.b, ps);
        if (!w || !ca || !cb) continue;
        const px = L.port === 'out' && isDual(S.prog, L.a) ? .25 : (PX[L.port] || .5);
        w.e.setAttribute('d', curve(
          { x: ca.x + (px - .5) * NW * ns, y: ca.y + (NH / 2) * ns },
          { x: cb.x, y: cb.y - (NH / 2) * ns },
          NW * ns
        ));
      }
    }

    const apply = () => { syncZoomScale(); g.setAttribute('transform', `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${z.toFixed(4)})`); };

    function snapCenter(nodeId) {
      if (!S) return false;
      const { w, h } = size();
      if (w < 20 || h < 20) { needCenter = true; return false; }
      needCenter = false;
      const ps = posScaleFor(nodeScaleFor(z));
      const c = (nodeId != null && nodeCenter(nodeId, ps)) || (S.prog.start != null && nodeCenter(S.prog.start, ps));
      if (c) {
        tx = w / 2 - c.x * z;
        ty = h / 2 - c.y * z;
      } else if (S.bounds) {
        const b = S.bounds;
        tx = w / 2 - ((b.x0 + b.x1) / 2) * z;
        ty = h / 2 - ((b.y0 + b.y1) / 2) * z;
      }
      apply();
      return true;
    }

    function fit() {
      if (!S || !S.bounds) return; const { w, h } = size(); if (w < 20 || h < 20) { needCenter = true; return; } needCenter = false;
      const b = S.bounds, bw = b.x1 - b.x0, bh = b.y1 - b.y0;
      let nz = cl(Math.min((w - 16) / bw, (h - 16) / bh), ZMIN, 1.2);
      for (let i = 0; i < 3; i++) {
        const ns = nodeScaleFor(nz), ps = posScaleFor(ns);
        const ew = bw * ps + NW * (ns - ps), eh = bh * ps + NH * (ns - ps);
        nz = cl(Math.min((w - 16) / ew, (h - 16) / eh), ZMIN, 1.2);
      }
      z = nz;
      tx = w / 2 - ((b.x0 + b.x1) / 2) * z;
      ty = h / 2 - ((b.y0 + b.y1) / 2) * z;
      apply(); savePrefs(z, follow);
    }
    function zoomMax() {
      z = ZMAX; savePrefs(z, follow);
      if (!S) return;
      snapCenter(S.cur != null ? S.cur : S.prog.start);
      kick();
    }
    function zoomAt(px, py, f) {
      const nz = cl(z * f, ZMIN, ZMAX); if (nz === z) return;
      tx = px - (px - tx) * nz / z; ty = py - (py - ty) * nz / z; z = nz; apply(); savePrefs(z, follow); kick();
    }
    const zoomCenter = f => { const { w, h } = size(); zoomAt(w / 2, h / 2, f); };

    /* Seguir fluxo: quando ativo, a câmera acompanha suavemente o bloco atual no zoom escolhido pelo usuário. */
    const following = () => follow && S && root.isConnected && !document.hidden;
    function target() {
      const { w, h } = size();
      if (!S || S.cur == null || w < 20) return null;
      const c = nodeCenter(S.cur, posScaleFor(nodeScaleFor(z)));
      return c ? { x: w / 2 - c.x * z, y: h / 2 - c.y * z } : null;
    }
    function frame() {
      raf = 0; if (!following()) return; const t = target(); if (!t) return; const dx = t.x - tx, dy = t.y - ty;
      if (Math.abs(dx) < .5 && Math.abs(dy) < .5) { tx = t.x; ty = t.y; apply(); return; } // convergiu: o laço termina e só é rearmado por mudança de bloco/zoom
      tx += dx * .15; ty += dy * .15; apply(); raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && following()) raf = requestAnimationFrame(frame); }

    /* botões */
    bar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
      if (a === 'in') zoomCenter(1.25);
      else if (a === 'out') zoomCenter(.8);
      else if (a === 'max') zoomMax();
      else if (a === 'fit') { setFollow(false); fit(); }
      else if (a === 'fol') { setFollow(!follow); if (follow && S) snapCenter(S.cur != null ? S.cur : S.prog.start); } });
    /* roda do mouse: zoom no ponteiro (só dentro do mini; não rola a página) */
    vp.addEventListener('wheel', e => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    /* arrasto (1 ponteiro) e pinça (2 ponteiros); o arrasto manual desliga o Seguir fluxo */
    const ptrs = new Map(); let lastD = 0;
    const pinch = () => { const v = [...ptrs.values()]; return { d: Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y), x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2 }; };
    vp.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; try { vp.setPointerCapture(e.pointerId); } catch (_) { }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, mv: false }); inst.busy = true; if (ptrs.size === 2) lastD = pinch().d; });
    vp.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (ptrs.size >= 2) { const c = pinch(), r = vp.getBoundingClientRect(); if (lastD > 0) zoomAt(c.x - r.left, c.y - r.top, c.d / lastD); lastD = c.d; setFollow(false); return; }
      if (!p.mv && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 3) return; if (!p.mv) { p.mv = true; setFollow(false); }
      tx += dx; ty += dy; apply(); });
    const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) lastD = 0; if (!ptrs.size) inst.busy = false; };
    vp.addEventListener('pointerup', up); vp.addEventListener('pointercancel', up); vp.addEventListener('lostpointercapture', up);

    const showMsg = t => { S = null; inst.prog = null; lastScaleKey = ''; g.textContent = ''; vp.style.display = 'none'; bar.style.display = 'none'; msg.style.display = ''; msg.textContent = t; };

    /** Reconstrói o desenho. geom = programa editável correspondente (opcional; só vale com a mesma id/versão). reset = centraliza no bloco inicial/ativo mantendo zoom e seguir salvos. */
    inst.setProgram = (prog, geom, reset) => {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (!prog) return showMsg('Sem programa');
      if (!prog.valid || !prog.nodes) { inst.prog = prog; S = null; lastScaleKey = ''; g.textContent = ''; vp.style.display = 'none'; bar.style.display = 'none'; msg.style.display = ''; msg.textContent = 'Programa inválido'; return; }
      const hadView = !!S; lastScaleKey = ''; msg.style.display = 'none'; vp.style.display = ''; bar.style.display = ''; g.textContent = '';
      const ids = Object.keys(prog.nodes); if (!ids.length) return showMsg('Sem programa');
      const pos = geometry(prog, geom, ids), wG = sv('g', null, g), nG = sv('g', null, g);
      const R = { prog, pos, nodes: {}, wires: {}, ports: {}, from: {}, links: [], cur: undefined, bounds: null };
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      ids.forEach(id => { const p = pos[id] || { x: 0, y: 0 }; pos[id] = p; x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + NW); y1 = Math.max(y1, p.y + NH); });
      R.bounds = { x0: x0 - 14, y0: y0 - 10, x1: x1 + 14, y1: y1 + 10 };
      /* ligações: portas do compilado + fio virtual dos blocos de salto */
      const links = Object.keys(prog.out).map(k => { const [f, p] = splitKey(k); return { key: k, a: f, b: String(prog.out[k]), port: p }; });
      ids.forEach(id => { const n = prog.nodes[id], b = BLOCKS[n.type]; if (b && b.kind === 'jump') { const to = n.p && n.p.to === 'start' ? prog.start : n.p && n.p.to; if (to != null && prog.nodes[to]) links.push({ key: id + '.jump', a: id, b: String(to), port: 'jump' }); } });
      links.forEach(L => { if (!pos[L.a] || !pos[L.b]) return;
        R.links.push(L);
        R.wires[L.key] = { e: sv('path', { class: 'mf-w p-' + L.port }, wG), cls: '', base: 'mf-w p-' + L.port };
        (R.from[L.a] = R.from[L.a] || []).push(L); });
      ids.forEach(id => { const n = prog.nodes[id], b = BLOCKS[n.type], lock = isLocked(prog, n.type), p = pos[id];
        const base = 'mf-n c-' + (!b ? 'x' : lock ? 'lock' : b.cat), ge = sv('g', { class: base, transform: `translate(${p.x} ${p.y})` }, nG);
        const full = !b ? 'Bloco desconhecido' : lock ? 'Bloqueado' : b.label, lab = !b ? 'Desconhecido' : lock ? 'Bloqueado' : (b.kind === 'start' ? 'Início' : (BLOCK_SHORT[n.type] || b.label));
        sv('title', null, ge).textContent = full + ' #' + n.id;
        sv('rect', { class: 'bg', width: NW, height: NH, rx: 7 }, ge); sv('rect', { class: 'bar', width: 5, height: NH, rx: 2 }, ge);
        const ic = sv('svg', { class: 'mf-i', x: 8, y: 10, width: 28, height: 28, viewBox: '0 0 24 24' }, ge); ic.innerHTML = inner(!b || lock ? ico('lock') : blockIco(n.type));
        const lines = wrapLabel(lab), maxL = lines.reduce((m, s) => Math.max(m, s.length), 0);
        const fs = lines.length === 1 ? (maxL <= 11 ? 16.5 : Math.max(11.5, Math.floor(178 / maxL))) : (maxL <= 11 ? 14.5 : Math.max(11, Math.floor(156 / maxL)));
        const tt = sv('text', { class: 'mf-t', 'clip-path': `url(#${clipId})`, style: `font-size:${fs}px` }, ge);
        if (lines.length === 1) {
          tt.setAttribute('x', 40); tt.setAttribute('y', Math.round(NH / 2 + fs * .35));
          tt.textContent = lines[0];
        } else {
          const lh = Math.round(fs * 1.18), y1t = Math.round(NH / 2 - lh * .25);
          lines.forEach((ln, idx) => { const ts = sv('tspan', { x: 40, y: y1t + idx * lh }, tt); ts.textContent = ln; });
        }
        sv('text', { class: 'mf-r', x: NW - 5, y: 12, 'text-anchor': 'end' }, ge).textContent = '▶';
        R.nodes[id] = { e: ge, cls: base, base };
        if (b && b.kind === 'cond' && !lock) ['true', 'false'].forEach(pt => { R.ports[id + '.' + pt] = { e: sv('circle', { class: 'mf-p ' + (pt === 'true' ? 'pt' : 'pf'), r: PORT_R }, nG), cls: '', id, px: PX[pt] }; });
        else if (isDual(prog, id) && !lock) ['out', 'stop'].forEach(pt => { const px = pt === 'out' ? .25 : .75; R.ports[id + '.' + pt] = { e: sv('circle', { class: 'mf-p ' + (pt === 'out' ? 'po' : 'ps'), r: PORT_R }, nG), cls: '', id, px }; }); });
      S = R; inst.prog = prog; syncFol();
      if (reset || !hadView) { needCenter = true; snapCenter(prog.start); } else apply();
    };

    /** Tick (≈120 ms): só troca classes e sincroniza câmera/seguimento. */
    inst.update = ag => {
      if (!S || !ag || ag.prog !== S.prog) return;
      const firstTick = S.cur === undefined;
      const now = W.time, tr = ag.trail || [], brs = ag.brs || [], nd = {}, wd = {}, pd = {};
      const bump = (m, k, a) => { if (m[k] === undefined || a < m[k]) m[k] = a; };
      const lastBr = id => { for (let i = brs.length - 1; i >= 0; i--) if (brs[i].id == id) return brs[i].br; return null; };
      for (let i = 0; i < tr.length; i++) {
        const a = ageIdx(now - tr[i].t); if (a < 0) continue; bump(nd, tr[i].id, a); if (!i) continue;
        const cand = (S.from[tr[i - 1].id] || []).filter(L => L.b == tr[i].id); if (!cand.length) continue;
        const L = cand.length === 1 ? cand[0] : (cand.find(c => c.port === lastBr(tr[i - 1].id)) || cand[0]); // ambíguo (V e F ao mesmo destino): decide por ag.brs
        bump(wd, L.key, a);
      }
      brs.forEach(b => { if (now - b.t < 1) { const k = b.id + '.' + b.br; if (S.wires[k]) { bump(wd, k, 0); pd[k] = 1; } } }); // decisão recente: destaque forte imediato
      const run = ag.cur != null ? String(ag.cur) : null, act = !!ag.act;
      for (const id in S.nodes) { const r = S.nodes[id], c = r.base + (id === run ? ' run ' + (act ? 'act' : 'eval') : '') + (nd[id] !== undefined ? ' age' + nd[id] : ''); if (c !== r.cls) { r.cls = c; r.e.setAttribute('class', c); } }
      for (const k in S.wires) { const r = S.wires[k], c = r.base + (wd[k] !== undefined ? ' age' + wd[k] : ''); if (c !== r.cls) { r.cls = c; r.e.setAttribute('class', c); } }
      for (const k in S.ports) { const r = S.ports[k], pc = k.endsWith('.true') ? 'pt' : k.endsWith('.false') ? 'pf' : k.endsWith('.stop') ? 'ps' : 'po', c = 'mf-p ' + pc + (wd[k] === 0 || pd[k] ? ' on' : ''); if (c !== r.cls) { r.cls = c; r.e.setAttribute('class', c); } }
      if (needCenter || (firstTick && follow)) snapCenter(ag.cur != null ? ag.cur : S.prog.start);
      if (S.cur !== ag.cur) { S.cur = ag.cur; kick(); }
    };

    /** Suspende a animação (sem unidade selecionada / unidade morta / painel trocado). O estado de vista (zoom/seguir) é preservado. */
    inst.pause = () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } inst.busy = false; ptrs.clear(); if (S) S.cur = undefined; };
    inst.destroy = () => { inst.pause(); root.remove(); S = null; };
    syncFol();
    return inst;
  }

  return { create, ageIdx, ageClass: dt => { const i = ageIdx(dt); return i < 0 ? '' : 'age' + i; } };
})();
