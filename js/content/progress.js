'use strict';
/* ===================== CONTEÚDO: PROGRESSO DO JOGADOR (por modo) =====================
   Níveis concluídos e melhor tempo, separados por modo ('' = modo padrão, todos os níveis). localStorage por navegador.
   Desbloqueio depende da progressão do modo: 'levels' (cada nível define "desbloqueado após"), 'linear' (ordem do modo) ou 'free'.
   Vitórias só contam quando o nível é iniciado pelo menu (testes do desenvolvedor não contam). */
(function () {
  const KEY = 'batalha-automatos.progress.v1', L = () => CONTENT.levels, M = () => CONTENT.modes;
  let by = {}, st = {}; // by: modo -> { nível: melhor tempo (s) }; st: modo -> { nível: melhor nº de estrelas de pontuação }
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.byMode && typeof raw.byMode === 'object') { for (const m in raw.byMode) { by[m] = {}; for (const id in raw.byMode[m]) if (Number.isFinite(raw.byMode[m][id])) by[m][id] = raw.byMode[m][id]; } }
    if (raw && raw.stars && typeof raw.stars === 'object') for (const m in raw.stars) if (raw.stars[m] && typeof raw.stars[m] === 'object') { st[m] = {}; for (const id in raw.stars[m]) if (Number.isInteger(raw.stars[m][id]) && raw.stars[m][id] >= 0 && raw.stars[m][id] <= 5) st[m][id] = raw.stars[m][id]; }
  } catch (e) { }
  const save = () => { CONTENT.rules.touch(); try { localStorage.setItem(KEY, JSON.stringify({ formatVersion: 2, byMode: by, stars: st })); } catch (e) { } };
  const ctx = m => m === undefined ? M().contextId() : m;
  const done = m => by[m] = by[m] || {};
  const isCompleted = (id, m) => { m = ctx(m); return !!L().peek(id) && id in done(m); };
  function isUnlocked(id, m) {
    m = ctx(m); const ids = M().levelsOf(m), i = ids.indexOf(id), lv = L().peek(id); if (i < 0 || !lv) return false;
    const p = M().progression(m); if (p === 'free') return true; if (p === 'linear') return i === 0 || isCompleted(ids[i - 1], m);
    const first = ids.includes(L().firstId()) ? L().firstId() : ids[0], a = lv.unlock.after; return id === first || a === null || !ids.includes(a) || isCompleted(a, m);
  }
  const status = (id, m) => isCompleted(id, m) ? 'completed' : isUnlocked(id, m) ? 'available' : 'locked';
  const current = m => { m = ctx(m); return M().levelsOf(m).find(id => !isCompleted(id, m) && isUnlocked(id, m)) || null; };
  const complete = (id, time, m, stars) => { m = ctx(m); const d = done(m); d[id] = id in d ? Math.min(d[id], time) : time;
    if (Number.isInteger(stars)) { const s = st[m] = st[m] || {}; s[id] = Math.max(s[id] || 0, Math.max(0, Math.min(5, stars))); } save(); }; // guarda o melhor resultado de estrelas (nunca diminui)
  function nextAfterWin(id, m) {
    m = ctx(m); const ids = M().levelsOf(m), p = M().progression(m), lv = L().peek(id); if (!lv) return null;
    const n = p === 'levels' ? lv.next : ids[ids.indexOf(id) + 1]; return n && ids.includes(n) && isUnlocked(n, m) ? n : null;
  }
  CONTENT.progress = { isCompleted, isUnlocked, status, current, complete, nextAfterWin, stars: (id, m) => { m = ctx(m); return (st[m] && st[m][id]) || 0; }, bestTime: (id, m) => { m = ctx(m); return id in done(m) ? done(m)[id] : null; },
    reset: m => { if (m === undefined) { by = {}; st = {}; } else { delete by[m]; delete st[m]; } save(); if (CONTENT.campaignProgress) { if (m === undefined) CONTENT.campaignProgress.resetAll(); else CONTENT.campaignProgress.resetMode(m); } },
    /* apagar progresso também apaga as missões concluídas da campanha */ completedCount: m => { m = ctx(m); return M().levelsOf(m).filter(id => isCompleted(id, m)).length; } };
})();
