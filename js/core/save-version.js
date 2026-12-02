'use strict';
/* ===================== VERSÃO DO JOGO E DOS SAVES =====================
   Carregado ANTES de qualquer script que leia o localStorage (ver index.html): a verificação roda na carga, de forma síncrona.
   - GAME_VERSION: versão exibida ao jogador. SCHEMA: formato dos dados salvos; DEVE ser incrementado sempre que uma mudança
     tornar saves anteriores incompatíveis. Não há migração: save de outro SCHEMA (ou sem marcador) é considerado incompatível.
   - Incompatível: as chaves do jogo são MOVIDAS para uma quarentena (chave própria, fora do prefixo do jogo, para sobreviver à
     limpeza do Modo Desenvolvedor) e o jogo inicia do zero. A tela inicial oferece baixar, salvar em pasta ou excluir (SAVEVERUI).
   - Instalação nova (sem chaves) apenas grava o marcador. */
const SAVEVER = (function () {
  const GAME_VERSION = '1.0.0', SCHEMA = 1;
  const PREFIX = 'batalha-automatos.', MARK = PREFIX + 'version', LEG = 'batalha-automatos-legacy.save';
  let mem = null; // quarentena apenas em memória (o localStorage não comportou a cópia): perde-se ao fechar a aba
  const ls = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del: k => { try { localStorage.removeItem(k); } catch (e) { } }
  };
  /** Chaves de dados do jogo (todas com o prefixo, exceto o marcador de versão). */
  function gameKeys() {
    const out = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(PREFIX) && k !== MARK) out.push(k); } } catch (e) { }
    return out;
  }
  const readLeg = () => { try { const o = JSON.parse(ls.get(LEG) || 'null'); return o && Array.isArray(o.entries) ? o.entries : []; } catch (e) { return []; } };
  const entries = () => mem || readLeg();
  const writeMark = () => ls.set(MARK, JSON.stringify({ schema: SCHEMA, version: GAME_VERSION }));

  /** Move os dados incompatíveis para a quarentena. Ordem: grava a cópia ANTES de apagar os originais; sem espaço, libera os
      originais e tenta de novo; se ainda falhar, a cópia fica só em memória (o aviso orienta baixar imediatamente). */
  function quarantine(keys, m) {
    const data = {}; keys.forEach(k => { data[k] = ls.get(k); });
    const all = entries().concat({ fromSchema: m ? m.schema : null, fromVersion: m ? m.version : null, toSchema: SCHEMA, toVersion: GAME_VERSION, date: new Date().toISOString(), keys: data });
    const json = JSON.stringify({ entries: all });
    let ok = ls.set(LEG, json);
    if (!ok) { keys.forEach(k => ls.del(k)); ok = ls.set(LEG, json); }
    mem = ok ? null : all; keys.forEach(k => ls.del(k));
  }
  (function boot() {
    let m = null; try { m = JSON.parse(ls.get(MARK) || 'null'); } catch (e) { }
    if (m && m.schema === SCHEMA) { if (m.version !== GAME_VERSION) writeMark(); return; }
    const keys = gameKeys(); if (keys.length) quarantine(keys, m);
    writeMark();
  })();

  /** Resumo do save antigo guardado (null = nada pendente). */
  function pending() {
    const es = entries(); if (!es.length) return null;
    let items = 0, bytes = 0; es.forEach(e => { const ks = Object.keys(e.keys || {}); items += ks.length; ks.forEach(k => { bytes += k.length + String(e.keys[k] || '').length; }); });
    return { items, bytes, fromVersion: es[0].fromVersion, fromSchema: es[0].fromSchema, date: es[0].date, memoryOnly: !!mem };
  }
  const pad = n => String(n).padStart(2, '0');
  function fileName() { const d = new Date(); return `batalha-automatos-save-antigo-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}.json`; }
  const payload = () => JSON.stringify({ format: 'batalha-automatos-save-antigo', createdAt: new Date().toISOString(), entries: entries() });
  /** Baixa o save antigo como arquivo JSON (valores originais, sem alteração). */
  function download() {
    const a = document.createElement('a'), u = URL.createObjectURL(new Blob([payload()], { type: 'application/json' }));
    a.href = u; a.download = fileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true;
  }
  const hasPicker = () => typeof window.showDirectoryPicker === 'function';
  /** Grava o save antigo numa pasta escolhida pelo jogador (File System Access API; indisponível em alguns navegadores). */
  async function saveToFolder() {
    if (!hasPicker()) return { ok: false, reason: 'unsupported' };
    try {
      const h = await window.showDirectoryPicker({ id: 'batalha-automatos-saves', mode: 'readwrite' }), name = fileName();
      const w = await (await h.getFileHandle(name, { create: true })).createWritable(); await w.write(payload()); await w.close();
      return { ok: true, folder: h.name, file: name };
    } catch (e) { return e && e.name === 'AbortError' ? { ok: false, reason: 'cancel' } : { ok: false, reason: 'error', msg: String((e && e.message) || e) }; }
  }
  /** Exclui definitivamente o save antigo guardado. */
  function discard() { ls.del(LEG); mem = null; }
  /** Apaga todos os dados do jogo no navegador (usado também pelo Modo Desenvolvedor). Retorna a quantidade removida. */
  function wipe() { const ks = gameKeys(); ks.forEach(k => ls.del(k)); return ks.length; }

  return { GAME_VERSION, SCHEMA, pending, download, saveToFolder, discard, wipe, hasPicker, fileName };
})();
