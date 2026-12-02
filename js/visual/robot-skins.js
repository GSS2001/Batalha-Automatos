'use strict';
/* ===================== VISUAL: MODELOS DE ROBÔ NA PARTIDA (runtime) =====================
   Aplica recursos do tipo "robot" (js/visual/compose.js) à aparência e ao ponto de disparo das unidades.
   Pertence ao RUNTIME: não depende de editors/. Sem modelo aplicável, o jogo usa o desenho e o disparo originais.

   Regras:
   - Só modelos PUBLICADOS e de arquivo (origem 'pack', status 'published') são usados em partidas; rascunhos locais não.
     Exceção explícita: setPreview(classe, documento) aplica um modelo apenas em memória (teste do editor); some ao recarregar.
   - O vínculo é feito por meta.troop ("troop:<classe>"). Modelo com erro de validação é ignorado (aviso único no console).
   - Orientação: a frente do modelo é -y; na partida a frente da unidade é +x (rotação de +90°).
   - Tamanho: o modelo é ajustado ao raio da unidade (FIT) e multiplicado por meta.scale (padrão 1).
   - Mecânicas preservadas: dano, alcance, velocidade e colisões não mudam. O projétil nasce no ponto "Saída do projétil"
     e começa com `trav` compensado, de modo que o alcance total a partir do centro da unidade permanece o mesmo.
   - Armas (js/visual/arms.js): se a classe tiver arma aplicável e o modelo tiver ponto de montagem, a arma é encaixada nele e gira
     em torno do próprio pivô até o alvo; a saída do projétil e o clarão passam a seguir os pontos da ARMA.
   - Limitação: sem arma aplicável, o modelo gira inteiro com a unidade (a arma do próprio modelo não tem rotação independente). */
const SKINS = (() => {
  const FIT = 2.6, TTL = 4000, ORIG_OFF = 0.5; // ORIG_OFF: distância original (em metros) entre o centro da unidade e a origem do projétil
  let cache = null, stamp = -1e9; const preview = {}, warned = new Set();
  const warn = (k, m) => { if (!warned.has(k)) { warned.add(k); console.warn('[modelos] ' + k + ': ' + m); } };

  function make(doc, key, radius, px) {
    const b = COMPOSE.bounds(doc, COMPOSE.resolver()); if (!b) return null;
    const dim = Math.max(b.x1 - b.x0, b.y1 - b.y0) || 1, mul = doc.meta && typeof doc.meta.scale === 'number' ? doc.meta.scale : 1, s = FIT * radius * px / dim * mul;
    const first = t => { const p = (doc.points || []).find(q => q.type === t); return p ? COMPOSE.pointWorld(doc, p) : null; }; // coordenadas do modelo
    const mz = first('muzzle');
    return { key, doc, s, px, mz, fl: first('flash') || mz, mount: first('mount') };
  }
  function rebuild() {
    const m = {}, r = 0.4, px = CONFIG.arena.px; cache = m; stamp = performance.now();
    try {
      for (const en of ASSETS.list({ kind: 'robot', source: 'pack' })) {
        const d = ASSETS.dataOf(en), t = d && d.meta && d.meta.troop; if (en.status !== 'published' || typeof t !== 'string' || !t.startsWith('troop:')) continue;
        if (COMPOSE.validate(d, en).some(x => x.lvl !== 'warn')) { warn(en.key, 'modelo inválido; ignorado'); continue; }
        const sk = make(d, en.key, r, px); if (sk) m[t.slice(6)] = sk;
      }
    } catch (e) { warn('cache', e.message); }
  }
  /** Modelo aplicável à classe (ou null). Prévia em memória tem prioridade. */
  function get(cls) {
    if (preview[cls]) return preview[cls];
    if (!cache || performance.now() - stamp > TTL) rebuild();
    return cache[cls] || null;
  }
  /** Desenha o modelo da unidade no canvas g (px = pixels por metro). Retorna false se não houver modelo. */
  function draw(g, u, px) {
    const sk = get(u.cls); if (!sk) return false;
    g.save(); g.translate(u.x * px, u.y * px); g.rotate(u.face || 0); g.rotate(Math.PI / 2); g.scale(sk.s, sk.s);
    try {
      COMPOSE.draw(g, sk.doc, { resolve: COMPOSE.resolver(), lineMin: 1 / sk.s });
      const rec = typeof ARMS !== 'undefined' ? ARMS.forClass(u.cls) : null, pose = armPose(sk, rec, u);
      if (pose) { g.translate(pose.pv[0] + pose.rx, pose.pv[1] + pose.ry); g.rotate(pose.delta); g.translate(-rec.pivot[0], -rec.pivot[1]); COMPOSE.draw(g, rec.doc, { resolve: COMPOSE.resolver(), lineMin: 1 / sk.s }); }
    } finally { g.restore(); }
    return true;
  }
  /** Origem do projétil/clarão em metros no mundo: { x, y, fx, fy, d } ou null (usar a origem original). */
  function muzzle(u) {
    const sk = get(u.cls); if (!sk) return null;
    const rec = typeof ARMS !== 'undefined' ? ARMS.forClass(u.cls) : null, pose = armPose(sk, rec, u);
    let mzM, flM; // pontos de saída e de clarão em coordenadas do modelo
    if (pose) { mzM = pose.rot(rec.muzzle); flM = pose.rot(rec.flash); } else if (sk.mz) { mzM = sk.mz; flM = sk.fl; } else return null;
    const loc = p => [-p[1] * sk.s / sk.px, p[0] * sk.s / sk.px], a = u.face || 0, c = Math.cos(a), s = Math.sin(a), wld = p => { const l = loc(p); return [u.x + l[0] * c - l[1] * s, u.y + l[0] * s + l[1] * c]; };
    const m = wld(mzM), f = wld(flM), l0 = loc(mzM);
    return { x: m[0], y: m[1], fx: f[0], fy: f[1], d: Math.hypot(l0[0], l0[1]) };
  }
  /** Pose da arma sobre o modelo (encaixe pelo ponto de montagem + giro em torno do pivô até o alvo). null se não houver arma/montagem. */
  function armPose(sk, rec, u) {
    if (!rec || !sk.mount) return null;
    const t = u.target && u.target.alive ? u.target : null, face = u.face || 0, phi = t ? Math.atan2(t.y - u.y, t.x - u.x) : face;
    const thetaM = phi - face - Math.PI / 2, delta = thetaM - rec.base, c = Math.cos(delta), s = Math.sin(delta); // frente do modelo (-y) = frente da unidade (+x)
    const off = [sk.mount[0] - rec.mount[0], sk.mount[1] - rec.mount[1]], pv = [rec.pivot[0] + off[0], rec.pivot[1] + off[1]];
    const rd = (rec.fx.recoilDist || 0) * Math.max(0, 1 - (W.time - (u.fireT === undefined ? -9 : u.fireT)) * 1000 / (rec.fx.recoilMs || 120)); // recuo só visual
    return { pv, delta, c, s, rx: -Math.cos(thetaM) * rd, ry: -Math.sin(thetaM) * rd,
      rot: p => [pv[0] + (p[0] - rec.pivot[0]) * c - (p[1] - rec.pivot[1]) * s, pv[1] + (p[0] - rec.pivot[0]) * s + (p[1] - rec.pivot[1]) * c] }; // saída/clarão sem recuo
  }
  /** Teste em memória: aplica `doc` (documento de robô com meta.troop ou `cls` explícito) a uma classe; doc nulo remove. */
  function setPreview(cls, doc) {
    if (!doc) { delete preview[cls]; return true; }
    const errs = COMPOSE.validate(doc, { refs: COMPOSE.refsOf(doc), kind: 'robot' }).filter(x => x.lvl !== 'warn'); if (errs.length) return false;
    const sk = make(JSON.parse(JSON.stringify(doc)), 'preview', 0.4, CONFIG.arena.px); if (!sk) return false; preview[cls] = sk; return true;
  }
  return { get, draw, muzzle, setPreview, refresh() { cache = null; }, ORIG_OFF, previewing: () => Object.keys(preview) };
})();
