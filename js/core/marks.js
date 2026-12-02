'use strict';
/* ---------- configuração das marcas de chão: explosões, destroços de robôs e marcas de tiro (no cenário e no corpo dos robôs) ----------
   Valores GLOBAIS (valem para todos os mapas e partidas deste navegador), salvos em localStorage; se o armazenamento falhar, valem os padrões na sessão.
   Só aparência: nada aqui altera dano, vida, colisão ou rotas. Os limites entram em FXCAP (combat.js); a duração e o esmaecimento são usados na criação e no desenho das marcas. */
const MARKS = (() => {
  const KEY = 'batalha-automatos.marks.v1', DEF = { scorchLife: 14, wreckLife: 18, scorchMax: 16, wreckMax: 12, fade: 3, bulletLife: 10, bulletMax: 24, robotMax: 6, fragCount: 6, fragLife: 8, fragMax: 60 };
  const LIM = { scorchLife: [2, 60], wreckLife: [2, 120], scorchMax: [1, 40], wreckMax: [1, 30], fade: [0.5, 10], bulletLife: [2, 60], bulletMax: [1, 60], robotMax: [1, 12], fragCount: [0, 16], fragLife: [2, 60], fragMax: [1, 120] }, INT = { scorchMax: 1, wreckMax: 1, bulletMax: 1, robotMax: 1, fragCount: 1, fragMax: 1 };
  const cfg = Object.assign({}, DEF);
  const clampV = (k, v) => { v = +v; if (!isFinite(v)) return DEF[k]; v = Math.min(Math.max(v, LIM[k][0]), LIM[k][1]); return INT[k] ? Math.round(v) : Math.round(v * 10) / 10; };
  const apply = () => { FXCAP.scorch = cfg.scorchMax; FXCAP.wreck = cfg.wreckMax; FXCAP.bullet = cfg.bulletMax; FXCAP.frag = cfg.fragMax; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (e) { /* armazenamento indisponível: vale só na sessão */ } };
  const set = (k, v) => { if (!(k in DEF)) return; cfg[k] = clampV(k, v); apply(); save(); };
  const reset = () => { Object.assign(cfg, DEF); apply(); try { localStorage.removeItem(KEY); } catch (e) { /* idem */ } };
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') for (const k in DEF) if (k in o) cfg[k] = clampV(k, o[k]); } catch (e) { /* valor salvo ilegível: ignora e mantém os padrões */ }
  apply();
  return { cfg, DEF, LIM, set, reset };
})();
