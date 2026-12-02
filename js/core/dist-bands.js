'use strict';
/* ===================== FAIXAS DE DISTÂNCIA (condições Distância do Inimigo / do Aliado) =====================
   Quatro faixas mutuamente exclusivas, sem lacunas, medidas borda a borda (mesma métrica de edgeDist):
   Curto [0, c] · Médio (c, m] · Longo (m, l] · Fora (l, ∞). A condição guarda uma máscara de bits (1, 2, 4, 8): união de faixas.
   Limites derivados dos dados reais (CONFIG.distBands → CONFIG.classes): nada é fixado aqui. */
const DB = { CURTO: 1, MEDIO: 2, LONGO: 4, FORA: 8, ALL: 15, LEGACY: -1 }; // LEGACY: bloco antigo mantido no modo numérico (op + v)
const DIST_BANDS = [{ bit: 1, name: 'Curto Alcance' }, { bit: 2, name: 'Médio Alcance' }, { bit: 4, name: 'Longo Alcance' }, { bit: 8, name: 'Fora de Alcance' }];
const _DL = { c: 0, m: 0, l: 0 }; // objeto reutilizado: a avaliação não aloca memória
const classMaxRange = c => { let r = c.range || 0; if (c.variants) for (const k in c.variants) r = Math.max(r, c.variants[k].range || 0); return r; };
const groupMaxRange = g => { let r = 0; for (let i = 0; i < g.length; i++) { const c = CONFIG.classes[g[i]]; if (c) r = Math.max(r, classMaxRange(c)); } return r; };
/** Maior raio de percepção entre as classes cadastradas */
const maxClassPerception = () => {
  let m = 0;
  if (CONFIG.classes) {
    for (const k in CONFIG.classes) {
      const c = CONFIG.classes[k];
      if (c && typeof c.perception === 'number') m = Math.max(m, c.perception);
    }
  }
  return m || (CONFIG.tower && CONFIG.tower.perception) || CONFIG.perception || 20;
};
/** Limites atuais {c, m, l} em metros. Recalculado a cada uso (especificações podem ser editadas); garante c ≤ m ≤ l. */
function distLimits() {
  const G = CONFIG.distBands;
  const maxP = maxClassPerception();
  G.maxVision = maxP; // atualizado a partir da maior percepção entre as classes
  _DL.c = groupMaxRange(G.short);
  _DL.m = Math.max(_DL.c, groupMaxRange(G.mid));
  _DL.l = Math.max(_DL.m, groupMaxRange(G.long), maxP);
  return _DL;
}
/** Bit da faixa que contém d (≥ 0). Limites superiores inclusivos. */
function bandOf(d) { const L = distLimits(); return d <= L.c ? 1 : d <= L.m ? 2 : d <= L.l ? 4 : 8; }
/** Faixas selecionadas (mask) aceitam a distância do robô e até o objeto o?
    Sem faixa = falso sem consultar nada; com as quatro, basta o objeto existir (vivo, de outro time): visão/detecção não entram,
    senão "Fora de Alcance" nunca poderia ser verdadeira. A distância é arredondada como em cmp() para classificar de forma estável. */
function distBandsHit(mask, e, o) {
  if (mask === 0) return false;
  if (!o || !o.alive || o.team === e.team) return false;
  if (mask === DB.ALL) return true;
  return (mask & bandOf(Math.round(Math.max(0, edgeDist(e, o)) * 1e4) / 1e4)) !== 0;
}
/** Conversão de (op, v) antigo: máscara equivalente. exact = o predicado antigo é constante em cada faixa inteira (limite coincidente);
    a diferença em < × <= só existe no ponto exato do limite (medida zero) e é ignorada. Inexato: máscara pelo ponto representativo de cada faixa. */
function legacyBandMask(op, v) {
  const L = distLimits(), E = 1e-6, lo = [-Infinity, L.c, L.m, L.l], hi = [L.c, L.m, L.l, Infinity], lt = op === '<' || op === '<=', gt = op === '>' || op === '>=';
  if (!lt && !gt) return { mask: 0, exact: false };
  let mask = 0, exact = true;
  for (let i = 0; i < 4; i++) {
    const all = lt ? v >= hi[i] - E : v <= lo[i] + E, none = lt ? v <= lo[i] + E : v >= hi[i] - E;
    let t = all;
    if (!all && !none) { exact = false; const r = isFinite(lo[i]) && isFinite(hi[i]) ? (lo[i] + hi[i]) / 2 : isFinite(lo[i]) ? lo[i] + 1 : hi[i] - 1; t = lt ? r < v : r > v; }
    if (t) mask |= 1 << i;
  }
  return { mask, exact };
}
/** Migração na importação: bloco sem "bands" e com op/v numéricos. Conversão exata → faixas; senão mantém o modo numérico (nada é descartado). */
function migrateDistBands(pp, raw) {
  if (raw && typeof raw.bands === 'number') return;
  if (!raw || typeof raw.v !== 'number' || typeof raw.op !== 'string') return; // sem dados antigos: valor padrão
  const r = legacyBandMask(raw.op, raw.v); pp.bands = r.exact ? r.mask : DB.LEGACY;
}
const bandNum = x => String(+x.toFixed(1)).replace('.', ',');
function bandRangeText(bit) { const L = distLimits(); return bit === 1 ? `0–${bandNum(L.c)} m` : bit === 2 ? `${bandNum(L.c)}–${bandNum(L.m)} m` : bit === 4 ? `${bandNum(L.m)}–${bandNum(L.l)} m` : `> ${bandNum(L.l)} m`; }
