'use strict';
/* ---------- objetos de cenário em partida (W.props) ----------
   W.props é recriado de CONFIG.map.props a cada partida (e quando o mapa muda no editor): vida, destruição e esmaecimento são estado TEMPORÁRIO e nunca voltam ao mapa salvo.
   Regras (propriedades do Inspetor):
   - collide: bloqueia a navegação (grade), enquanto não destruído;
   - blockLos: bloqueia a linha de visão das armas (losShot) e para os projéteis;
   - destrutível com colisão (sem blockLos): também recebe e para projéteis, mas não bloqueia a visão;
   - destruição ocorre uma única vez (flag dead marcada ANTES de qualquer explosão, o que também evita laço em explosões em cadeia);
   - onDestroy 'remove': desaparece; 'stay': permanece como destroço decorativo (sem colisão), por `debris` s (0 = permanente), e esmaece em 1,5 s;
   - explosão: dano e raio vêm do próprio objeto (nunca do efeito visual); cada alvo é atingido uma vez por explosão; atinge unidades e torres de ambos os times e destrói objetos próximos. */
const PROP_EDGE = 0.4, PV = { intact: 0, light: 1, heavy: 2, destroyed: 3 }, PVN = ['intact', 'light', 'heavy', 'destroyed'];
function mkProps() {
  const S = CONTENT.scenery, out = [];
  for (const o of CONFIG.map.props || []) {
    const d = S.def(o.type); if (!d) continue; // tipo ausente: preservado no mapa, ignorado em partida
    const p = JSON.parse(JSON.stringify(o)), [hw, hh] = S.half(p), a = -p.rot * Math.PI / 180;
    Object.assign(p, { c: Math.cos(a), s: Math.sin(a), hw, hh, br: Math.hypot(hw, hh), dead: false, gone: false, alpha: 1, base: p.variant, maxHp: p.destructible ? p.hp : 0, t: 0 });
    out.push(p);
  }
  return out;
}
const propHit = (x, y, p) => { const dx = x - p.x, dy = y - p.y; return dx * dx + dy * dy <= p.br * p.br && Math.abs(dx * p.c - dy * p.s) <= p.hw && Math.abs(dx * p.s + dy * p.c) <= p.hh; };
const propStops = p => !p.dead && (p.blockLos || (p.destructible && p.collide));
function propAtShot(x, y) { const L = W.props; if (L) for (const p of L) if (propStops(p) && propHit(x, y, p)) return p; return null; }
function propBlocksLos(x, y) { const L = W.props; if (L) for (const p of L) if (!p.dead && p.blockLos && propHit(x, y, p)) return true; return false; }
/** Aparência por vida: a pior entre a configurada e a do nível de dano (>66% intacto, >33% leve, senão muito danificado), usando só variantes que o tipo possui. */
function propLook(p) {
  const d = CONTENT.scenery.def(p.type), r = p.maxHp ? p.hp / p.maxHp : 1, lv = Math.max(PV[p.base] || 0, r > 0.66 ? 0 : r > 0.33 ? 1 : 2);
  for (let k = lv; k >= 0; k--) if (d.variants.includes(PVN[k])) return PVN[k];
  return p.base;
}
function hurtProp(p, amt, quiet) { // quiet: tiro de projétil (faíscas geradas no ponto de impacto por combat.js)
  if (p.dead || !p.destructible || !(amt > 0)) return;
  p.hp -= amt; if (!quiet) fx('spark', p.x, p.y, { life: 0.15 });
  if (p.hp <= 0) destroyProp(p); else p.variant = propLook(p);
}
function destroyProp(p) {
  if (p.dead) return; p.dead = true; p.hp = 0; p.t = 0;
  const stay = p.onDestroy === 'stay' && CONTENT.scenery.def(p.type).variants.includes('destroyed');
  fx('boom', p.x, p.y, { life: 0.4, color: '#7d8bb8' }); propFrags(p);
  if (stay) p.variant = 'destroyed'; else p.gone = true;
  if (p.explosion) explodeProp(p);
  if (p.collide) { W.grid = buildGrid(); for (const u of W.units) { u.path = null; u.repath = 0; } } // libera o caminho e força novo cálculo de rotas
}
/** Fragmentos visuais do objeto destruído (só aparência, fora de colisão, dano e vida): MARKS.cfg.fragCount peças (0 desliga) lançadas até ~1,8x o tamanho do objeto.
    São efeitos de chão com limite próprio (FXCAP.frag): no limite, o fragmento mais antigo é reaproveitado. Cores por tipo, com padrão metálico. */
const PROP_FRAG = { 'barrel-explosive': ['#6b2a2a', '#a04040'], 'generator': ['#2f3a58', '#d98a20'], 'crate-metal': ['#31405f', '#51628f'] };
function propFrags(p) {
  const n = MARKS.cfg.fragCount; if (!(n > 0)) return; const [hw, hh] = CONTENT.scenery.half(p), rr = Math.max(hw, hh), C = PROP_FRAG[p.type] || ['#3a4560', '#51628f'];
  for (let i = 0; i < n; i++) fx('frag', p.x, p.y, { life: MARKS.cfg.fragLife, a: vrand() * 6.2832, r: rr * (0.6 + vrand() * 1.2), color: C[i & 1] });
}
function explodeProp(p) {
  const R = p.explosion.radius, D = p.explosion.damage, fall = d => D * (1 - (1 - PROP_EDGE) * clamp(d / R, 0, 1));
  fx('blast', p.x, p.y, { life: 0.5, r: R, color: '#ff6b35' }); fx('scorch', p.x, p.y, { life: MARKS.cfg.scorchLife, r: R }); HOOK.sound && HOOK.sound('kill');
  for (const u of W.units) if (u.alive) { const d = Math.max(0, Math.hypot(u.x - p.x, u.y - p.y) - u.radius); if (d <= R) damage(u, fall(d), 'blast', null, 'missile'); }
  for (const t of TEAMS) { const T = W.towers[t]; if (T.alive) { const d = Math.max(0, Math.hypot(T.x - p.x, T.y - p.y) - T.radius); if (d <= R) damage(T, fall(d), 'ranged', null, 'missile'); } }
  hurtPropsNear(p.x, p.y, R, fall, p);
}
/** Dano de explosão em objetos destrutíveis dentro do raio (usado por mísseis e barris). */
function hurtPropsNear(x, y, R, fall, except) {
  const L = W.props; if (!L) return;
  for (const q of L) if (q !== except && !q.dead && q.destructible) { const d = Math.max(0, Math.hypot(q.x - x, q.y - y) - q.br); if (d <= R) hurtProp(q, fall(d)); }
}
function propsTick(dt) {
  for (const p of W.props) if (p.dead && !p.gone && p.debris > 0) { p.t += dt; if (p.t > p.debris) { p.alpha = Math.max(0, 1 - (p.t - p.debris) / 1.5); if (p.alpha <= 0) p.gone = true; } }
}
