'use strict';
/* ===================== REALCE DE ELEMENTOS DA INTERFACE (guia de tutoriais) =====================
   Desenha, numa camada própria (#uiMarks, pointer-events:none), um destaque sobre cada elemento marcado pelo bloco
   "Marcar elemento da interface" da campanha (CONTENT.campaign.marks()). Regras:
   - Não bloqueia cliques: a camada é transparente ao mouse/toque e nenhum elemento do jogo é alterado.
   - Segue o elemento: o seletor é resolvido e o retângulo medido a cada quadro; painéis recriados (Inspetor) ou
     reposicionados são acompanhados. Elemento ausente, oculto ou totalmente recortado por um contêiner com rolagem não recebe destaque.
   - O encerramento só ocorre por interação com o elemento indicado (clique, ou "change"/"dragstart" nos alvos que o declaram);
     abrir outra aba ou clicar em outro local não encerra. A detecção é feita em fase de captura, sem impedir o comportamento normal.
   - Com a simulação pausada o tempo do jogo não corre; por isso o laço chama campaign.pump(), que avança APENAS blocos de guia, mensagem, controle de jogo e Condição. */
const UIMARKS = (() => {
  const root = document.createElement('div'); root.id = 'uiMarks'; root.setAttribute('aria-hidden', 'true'); document.body.appendChild(root);
  const rings = new Map(); // chave da marcação/elemento -> div do destaque
  const camp = () => typeof CONTENT !== 'undefined' ? CONTENT.campaign : null;

  /** Retângulo visível do elemento (interseção com contêineres que recortam) ou null. */
  function visRect(el) {
    if (!el.isConnected) return null; let r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return null;
    if (getComputedStyle(el).visibility === 'hidden') return null;
    let x1 = r.left, y1 = r.top, x2 = r.right, y2 = r.bottom;
    for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
      const cs = getComputedStyle(p); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const q = p.getBoundingClientRect(); x1 = Math.max(x1, q.left); y1 = Math.max(y1, q.top); x2 = Math.min(x2, q.right); y2 = Math.min(y2, q.bottom);
      if (x2 - x1 < 1 || y2 - y1 < 1) return null;
    }
    x1 = Math.max(x1, 0); y1 = Math.max(y1, 0); x2 = Math.min(x2, innerWidth); y2 = Math.min(y2, innerHeight);
    return x2 - x1 < 1 || y2 - y1 < 1 ? null : { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  function make() { const d = document.createElement('div'); d.className = 'um-ring'; d.innerHTML = '<i class="um-ar"></i><span class="um-tip"></span>'; return d; }
  function place(d, r, m) {
    const s = d.style; s.left = r.x - 4 + 'px'; s.top = r.y - 4 + 'px'; s.width = r.w + 8 + 'px'; s.height = r.h + 8 + 'px'; // folga de 4 px para o contorno não cobrir o elemento
    const cls = 'um-ring um-s-' + m.style + (r.y + r.h + 70 > innerHeight ? ' up' : '') + (r.y < 40 ? ' flip' : '') + (r.x + r.w / 2 < 130 ? ' tl' : r.x + r.w / 2 > innerWidth - 130 ? ' tr' : '');
    if (d.className !== cls) d.className = cls;
    const tip = d.lastChild; if (tip.textContent !== m.label) tip.textContent = m.label; tip.style.display = m.label ? '' : 'none';
  }
  /** Alvo do mundo (robô/torre) → retângulos na tela, a partir da câmera da arena. Só enquanto a arena está visível. */
  function worldRects(w) {
    const out = [], cr = visRect(cv); if (!cr || typeof W === 'undefined' || !W || mode !== 'arena') return out; const k = CAM.z() * PX, o = cv.getBoundingClientRect();
    const add = (e, rad) => { const p = CAM.toScreen(e.x, e.y), r = Math.max(rad * k, 10), x1 = Math.max(o.left + p.x - r, cr.x), y1 = Math.max(o.top + p.y - r, cr.y), x2 = Math.min(o.left + p.x + r, cr.x + cr.w), y2 = Math.min(o.top + p.y + r, cr.y + cr.h);
      if (x2 - x1 >= 4 && y2 - y1 >= 4) out.push({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 }); };
    if (w.kind === 'tower') { const T = W.towers && W.towers[w.team]; if (T && T.alive !== false) add(T, T.radius); }
    else for (const u of W.units) if (u.alive && u.team === w.team && (w.cls === 'any' || u.cls === w.cls)) add(u, u.radius);
    return out;
  }
  /** Selecionar o robô/torre indicado (clique no canvas) é a interação dos alvos do mundo. */
  function pickedWorld(w) {
    if (w.kind === 'tower') return typeof selTw !== 'undefined' && selTw === w.team && !(typeof selUnit !== 'undefined' && selUnit && selUnit.alive);
    return typeof selUnit !== 'undefined' && !!selUnit && selUnit.alive && selUnit.team === w.team && (w.cls === 'any' || selUnit.cls === w.cls);
  }
  /* ---- janela de mensagem de tutorial (bloco Mensagem com avanço por tempo/manual ou modo Dica) ----
     Posição escolhida em MSGPOS (padrão: superior-central); troca de linha se cobrir algum destaque ativo (decisão sem estado, sem oscilar). Próximo só existe quando o avanço é manual/Dica. */
  const box = document.createElement('div'); box.id = 'campMsg'; box.style.display = 'none'; document.body.appendChild(box); let msgId = null, curMinable = false, dragSnap = null;
  const eh = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Minimizar é só de interface: o conteúdo (DOM) é preservado e o fluxo da missão não é tocado. O estado vale por mensagem (id novo => maximizada).
  const ico = document.createElement('button'); ico.id = 'campMsgIco'; ico.type = 'button'; ico.style.display = 'none'; document.body.appendChild(ico); let minimized = false;
  function setMin(v) { minimized = !!v; box.classList.toggle('min', minimized); ico.style.display = minimized && msgId !== null ? '' : 'none'; }
  box.addEventListener('click', e => { if (e.target.closest('button[data-min]')) { setMin(true); return; } const b = e.target.closest('button[data-next]'); if (b && msgId) camp().msgNext(msgId); });
  ico.addEventListener('click', () => setMin(false));
  function renderMsg(m) {
    if (!m) { if (msgId !== null) { msgId = null; minimized = false; box.style.display = 'none'; box.classList.remove('min'); ico.style.display = 'none'; } return; } // sem mensagem: ícone removido
    if (m.id !== msgId) { msgId = m.id; minimized = false; curMinable = !!m.min; box.className = m.tone + ' ' + (m.mode || 'normal'); ico.style.display = 'none'; ico.textContent = m.mode === 'hint' ? '💡' : m.mode === 'warning' ? '⚠️' : '💬'; ico.title = 'Mensagem disponível — clique para abrir'; ico.setAttribute('aria-label', ico.title);
      box.innerHTML = '<div class="cm-box">' + (m.min ? '<button class="cm-min" data-min type="button" title="Minimizar" aria-label="Minimizar mensagem">–</button>' : '') + (m.mode === 'hint' ? '<div class="cm-k">💡 Dica</div>' : m.mode === 'warning' ? '<div class="cm-k">⚠️ Aviso</div>' : '') + (m.title ? `<div class="cm-t">${eh(m.title)}</div>` : '') + `<div class="cm-b">${eh(m.text)}</div></div>` + (m.manual ? '<div class="cm-f"><button data-next type="button">Próximo</button></div>' : ''); box.style.display = ''; }
    if (minimized || (dragSnap && dragSnap.how === 'hide')) return; // oculta: sem cálculo de posição
    // posição: pré-definição escolhida (MSGPOS); se cobrir um destaque ativo, tenta as outras linhas da mesma coluna (o botão Próximo fica logo abaixo da caixa e entra na medida)
    const w = box.offsetWidth, h = box.offsetHeight, A = MSGPOS.anchor(), cands = MSGPOS.fallbacks(MSGPOS.get()), cover = q => [...rings.values()].some(d => { const r = d.getBoundingClientRect(); return r.left < q.x + w && r.right > q.x && r.top < q.y + h && r.bottom > q.y; });
    let p = null; for (const id of cands) { const q = MSGPOS.rect(id, w, h, A); if (!cover(q)) { p = q; break; } }
    if (!p) p = MSGPOS.rect(cands[0], w, h, A);
    const sx = p.x + 'px', sy = p.y + 'px'; if (box.style.left !== sx) box.style.left = sx; if (box.style.top !== sy) box.style.top = sy;
  }
  const forced = new Set(); // marcações cujo programa forçado já foi aplicado (uma vez por ativação: o jogador pode trocar de programa depois)
  function tick() {
    requestAnimationFrame(tick); const C = camp(), seen = new Set();
    if (C && typeof W !== 'undefined' && W && W.paused && !W.over && C.active()) C.pump();
    if (C && typeof W !== 'undefined' && W && !W.paused && C.pauseLocked()) W.paused = true; // o jogador não desfaz a pausa mantida por mensagem
    const ms = C ? C.marks() : [];
    for (const m of ms) if (m.force && !forced.has(m.id)) { forced.add(m.id); if (typeof forceProgTab === 'function') forceProgTab(m.force); }
    for (const id of forced) if (!ms.some(m => m.id === id)) forced.delete(id); // ids se repetem entre partidas: libera os encerrados
    for (const m of ms) m.targets.forEach((t, ti) => { for (const s of UITARGETS.sels(t)) {
      if (s.world) { if (pickedWorld(s.world)) { C.uiClick(m.id); continue; } worldRects(s.world).slice(0, 6).forEach((r, i) => { const key = `${m.id}|${ti}|${s.p}|w${i}`; seen.add(key); let d = rings.get(key); if (!d) { d = make(); rings.set(key, d); root.appendChild(d); } place(d, r, m); }); continue; }
      let els; try { els = document.querySelectorAll(s.sel); } catch (e) { continue; }
      for (let i = 0; i < els.length && i < 6; i++) { const r = visRect(els[i]); if (!r) continue; const key = `${m.id}|${ti}|${s.p}|${i}`; seen.add(key);
        let d = rings.get(key); if (!d) { d = make(); rings.set(key, d); root.appendChild(d); } place(d, r, m); } } });
    for (const [k, d] of rings) if (!seen.has(k)) { d.remove(); rings.delete(k); }
    renderMsg(C ? C.msg() : null);
  }
  /** Interação com o elemento indicado encerra a marcação (qualquer um dos elementos/locais configurados). */
  function hit(e) {
    const C = camp(), el = e.target instanceof Element ? e.target : null; if (!C || !el) return; const ms = C.marks(); if (!ms.length) return;
    for (const m of ms) { let ok = false;
      for (const t of m.targets) { for (const s of UITARGETS.sels(t)) { let h = false; try { h = !!s.sel && s.ev.includes(e.type) && !!el.closest(s.sel); } catch (x) { } if (h) { ok = true; break; } } if (ok) break; }
      if (ok) C.uiClick(m.id); }
  }
  for (const t of ['click', 'change', 'dragstart']) document.addEventListener(t, hit, true);
  requestAnimationFrame(tick);
  /** Arraste de blocos nos editores: minimiza a mensagem aberta (se permitido) ou a oculta temporariamente; só a mensagem ainda disponível é restaurada. Não toca no fluxo da missão. */
  function dragStart() { if (dragSnap || msgId === null || minimized || box.style.display === 'none') return; dragSnap = { id: msgId, how: curMinable ? 'min' : 'hide' }; if (curMinable) setMin(true); else box.classList.add('dragHide'); }
  function dragEnd() { const s = dragSnap; dragSnap = null; if (!s) return; box.classList.remove('dragHide'); if (s.how === 'min' && msgId === s.id && minimized) setMin(false); } // concluída ou substituída: nada a restaurar
  return { dragStart, dragEnd };
})();
