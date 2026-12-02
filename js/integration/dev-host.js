'use strict';
/* =====================================================================
   PONTO CENTRAL DE INTEGRAÇÃO — jogo <-> Modo Desenvolvedor
   O jogo só conhece este objeto. Nenhum arquivo do jogo referencia
   botões, painéis ou funções do Modo Desenvolvedor diretamente.
   Se o módulo for removido, estes ganchos simplesmente ficam vazios.

   onFrame            função chamada a cada quadro da arena (atualizar painéis)
   addDraw/removeDraw funções chamadas dentro de draw(), antes das unidades (vários painéis podem desenhar)
   registerView       adiciona uma aba/tela extra (ver VIEWS em ui-base.js)
   unregisterView     remove a aba (volta para a arena se estiver nela)
   active / onActive  o Modo Desenvolvedor está ligado? (sem o módulo, sempre false). O jogo usa isto para liberar
                      ferramentas só do desenvolvedor (ex.: editar a IA do adversário) e reage a ligar/desligar.
   ===================================================================== */
const DEV_HOST = {
  onFrame: null,
  active: false,  // preenchido pelo Modo Desenvolvedor (devmode.js) ao ligar/desligar
  _act: [],
  onActive(f) { this._act.push(f); },
  setActive(on) { this.active = !!on; for (const f of this._act) { try { f(this.active); } catch (e) { console.error(e); } } },
  onView: null,   // chamado por setMode(nome): o Modo Desenvolvedor atualiza a barra de escopo
  _draw: [],
  addDraw(f) { if (!this._draw.includes(f)) this._draw.push(f); },
  removeDraw(f) { this._draw = this._draw.filter(x => x !== f); },
  runDraw() { for (const f of this._draw) f(); },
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
