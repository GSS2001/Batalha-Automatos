'use strict';
/* ===================== IA PADRÃO DO MODO LIVRE =====================
   No Modo Livre a IA do jogador nasce VAZIA. O modelo padrão do jogo só é usado se o desenvolvedor
   ligar "IA Padrão (modo livre)" no Modo Desenvolvedor. Ligada, ela:
     1) é a semente de um perfil novo e de qualquer fluxo que o jogador ainda nunca salvou (veja ui-base.js);
     2) faz o botão "Restaurar padrão" aparecer no editor (desligada, ele fica oculto).
   Não substitui fluxos que o jogador já criou. Padrão: desligada.
   Precedência (como o resto do conteúdo): código (desligada) < arquivo content/globals < edição local. */
CONTENT.freeAi = (() => {
  const KEY = PACKS.KEYS.freeAi;
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (typeof v === 'boolean') return v; } catch (e) { } const g = PACKS.globals(); return !!(g && g.freeAi === true); };
  let on = read();
  const subs = [];
  return {
    KEY, on: () => on,
    /** Grava localmente; para valer nos arquivos do projeto use Conteúdo → Salvar na pasta (globais). */
    set(v) { on = !!v; try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (e) { } subs.forEach(f => { try { f(on); } catch (x) { console.error(x); } }); return on; },
    onChange(f) { subs.push(f); }
  };
})();
