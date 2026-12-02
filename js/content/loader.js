'use strict';
/* ===================== CONTEÚDO: CARREGAMENTO DE VALORES SALVOS =====================
   Aplica sobre CONFIG os valores salvos pelo editor, validando cada campo.
   Valores inválidos, classes desconhecidas ou JSON corrompido são ignorados e registrados
   em CONTENT.issues, sem quebrar a partida. */
(function loadSaved() {
  const warn = (id, msg) => CONTENT.issues.push({ lvl: 'warn', id, msg });
  const read = (key, id) => { try { const o = JSON.parse(localStorage.getItem(key) || 'null'); return o && typeof o === 'object' ? o : null; } catch (e) { warn(id, 'JSON salvo ilegível; ignorado'); return null; } };
  const specs = read(CONTENT.SPECS_KEY, 'specs'), tw = read(CONTENT.TOWERS_KEY, 'towers');
  PACKS.applySpecs(specs, tw, warn); // mesma validação usada para os pacotes de conteúdo
  PACKS.applyEquip(read(CONTENT.EQUIP_KEY, 'equip'), warn); // custos do catálogo de equipamentos (valores locais por cima do pacote)
  PACKS.applyLoadout(read(CONTENT.LOADOUT_KEY, 'loadout'), warn); // compatibilidade por classe e conjuntos de equipamentos
  if (CONTENT.issues.length) console.warn('[conteúdo] problemas nos valores salvos:', CONTENT.issues);
})();
