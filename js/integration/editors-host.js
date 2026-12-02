'use strict';
/* =====================================================================
   PONTO DE INTEGRAÇÃO — jogo <-> Editores de Conteúdo  (camada "Integração")
   ---------------------------------------------------------------------
   Este arquivo pertence ao RUNTIME e é o único contato do jogo com os editores.
   Contém apenas: contrato de versão, detecção do módulo, regra de disponibilidade
   e registro de editores/serviços/telas. Não contém nenhuma interface de edição.

   Disponibilidade: os editores ficam SEMPRE ativos enquanto o Modo Desenvolvedor estiver ligado
   (DEV_HOST.active) e inativos fora dele. Não há chave própria nem estado persistido.

   Estados (status()):
     'absent'        nenhum módulo de editores registrou-se (pasta editors/ removida)
     'incompatible'  módulo presente, mas declara um contrato (api) diferente do deste host
     'standby'       módulo instalado e compatível, porém o Modo Desenvolvedor está desligado
     'enabled'       módulo instalado, compatível e Modo Desenvolvedor ligado

   Regras:
   - O jogo nunca referencia símbolos de editors/ diretamente; só este objeto.
   - Desativar (sair do Modo Desenvolvedor) não remove nem altera recursos.
   - Sem o módulo ou sem o Modo Desenvolvedor, todos os métodos continuam seguros.
   ===================================================================== */
const EDITORS_HOST = (() => {
  const API_VERSION = 1;                         // contrato entre runtime e módulo de editores
  let mod = null, compatible = false;
  const editors = [], listeners = [], services = {};
  const devOn = () => typeof DEV_HOST !== 'undefined' && !!DEV_HOST.active;
  const emit = () => { for (const f of listeners) { try { f(api.status()); } catch (e) { console.error('[editores]', e); } } };
  const api = {
    API_VERSION,
    /** Chamado pelo módulo ao carregar. Retorna o status resultante. */
    registerModule(def) {
      mod = def && def.id ? { id: String(def.id), name: String(def.name || def.id), version: String(def.version || '?'), api: def.api } : null;
      compatible = !!mod && mod.api === API_VERSION;
      return api.status();
    },
    module() { return mod; },
    installed() { return !!mod; },
    compatible() { return compatible; },
    /** Ferramentas utilizáveis agora: instalado + compatível + Modo Desenvolvedor ligado. */
    isActive() { return !!mod && compatible && devOn(); },
    status() { return !mod ? 'absent' : !compatible ? 'incompatible' : devOn() ? 'enabled' : 'standby'; },
    onChange(f) { listeners.push(f); },
    /** Serviços compartilhados entre módulos de editores (ex.: 'drafts'); nunca consumidos pelo runtime. */
    provide(name, obj) { services[name] = obj; },
    service(name) { return services[name] || null; },
    /** Editores individuais (Formas, Robôs, Armas...) registram-se aqui: { id, name, category, desc, mount(el), unmount() }. */
    registerEditor(def) {
      if (!def || !def.id || typeof def.mount !== 'function') return false;
      const i = editors.findIndex(e => e.id === def.id); if (i >= 0) editors[i] = def; else editors.push(def);
      emit(); return true;
    },
    list() { return editors.slice(); },
    /** Telas/abas extras (ver VIEWS em ui-base.js). */
    registerView(name, def) {
      VIEWS[name] = def;
      const t = document.querySelector(def.tab);
      if (t) t.onclick = () => setMode(name);
    },
    unregisterView(name) {
      if (mode === name) setMode('arena');
      delete VIEWS[name];
    }
  };
  if (typeof DEV_HOST !== 'undefined') DEV_HOST.onActive(() => emit());
  return api;
})();
