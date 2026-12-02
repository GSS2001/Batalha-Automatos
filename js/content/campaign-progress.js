'use strict';
/* ===================== CAMPANHA: PROGRESSO CONFIRMADO =====================
   Independente do estado temporário da partida (W). Guarda, por modo e por nível:
     missions: { idDaMissão: { t: tempo, objs: [ids dos objetivos] } }   missões concluídas (confirmadas)
     trail:    { idDoBloco: [ramos percorridos] }                         caminho confirmado, reaplicado ao reiniciar
     steps:    { idDoBloco: tempo }                                       etapas (blocos "Concluir etapa") registradas
   Missão em andamento NUNCA é gravada aqui: só a conclusão confirma progresso.
   Gravação em localStorage apenas quando o nível foi iniciado pelo jogador (rec = true), como em progress.js;
   testes do desenvolvedor usam memória da sessão, descartada ao sair do nível. */
(function () {
  const KEY = 'batalha-automatos.campaign.v1', isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  let by = {}; const mem = {}; // by: modo -> nível -> estado persistido; mem: estado de testes (não persistido)
  try { const raw = JSON.parse(localStorage.getItem(KEY) || 'null'); if (isObj(raw) && isObj(raw.byMode)) for (const m in raw.byMode) if (isObj(raw.byMode[m])) { by[m] = {}; for (const id in raw.byMode[m]) { const s = raw.byMode[m][id];
    if (isObj(s) && isObj(s.missions) && isObj(s.trail)) by[m][id] = { missions: s.missions, trail: s.trail, steps: isObj(s.steps) ? s.steps : {} }; } } } catch (e) { }
  const blank = () => ({ missions: {}, trail: {}, steps: {} }), memKey = (id, m) => m + '|' + id;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ formatVersion: 1, byMode: by })); } catch (e) { } };
  /** Estado do nível (criado vazio se não existir). O objeto retornado é alterado pelo motor e gravado com commit(). */
  function get(id, m, rec) { if (!rec) return mem[memKey(id, m)] = mem[memKey(id, m)] || blank(); by[m] = by[m] || {}; return by[m][id] = by[m][id] || blank(); }
  const commit = (id, m, rec) => { if (rec) save(); };
  function clear(id, m, rec) { if (rec) { if (by[m] && by[m][id]) { delete by[m][id]; save(); } } else delete mem[memKey(id, m)]; }
  const drop = (id, m) => { delete mem[memKey(id, m)]; };                       // descarta o estado de teste ao sair do nível
  const resetMode = m => { if (by[m]) { delete by[m]; save(); } };              // "Apagar progresso" da tela de níveis
  const resetAll = () => { by = {}; save(); };
  /** Apaga o progresso de UM nível em todos os modos (persistido e de teste). Usado pelo Modo Desenvolvedor para refazer missões. */
  const clearLevel = id => { let ch = false; for (const m in by) if (by[m] && by[m][id]) { delete by[m][id]; ch = true; } for (const k in mem) if (k.endsWith('|' + id)) delete mem[k]; if (ch) save(); };
  const count = (id, m) => { const s = by[m] && by[m][id]; return s ? Object.keys(s.missions).length : 0; };
  CONTENT.campaignProgress = { get, commit, clear, drop, resetMode, resetAll, clearLevel, count };
})();
