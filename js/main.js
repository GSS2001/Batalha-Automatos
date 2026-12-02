'use strict';
/* ===================== INÍCIO ===================== */
fillProgSel(); newWorld(); syncCtl(); requestAnimationFrame(frame);
setMode('home'); // o jogo sempre abre na Central de Comando
SAVEVERUI.open(); // save de versão incompatível guardado na carga (SAVEVER): pergunta o destino
