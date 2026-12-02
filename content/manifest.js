'use strict';
/* =====================================================================
   MANIFESTO DE CONTEÚDO — lista dos arquivos de pacote carregados na abertura do jogo.
   Cada arquivo (content/levels/*.js, content/modes/*.js, content/globals/*.js) contém
   `CONTENT_PACKS.push({...})`. O Modo Desenvolvedor (aba "Conteúdo") grava os arquivos
   e atualiza esta lista sozinho. Para adicionar à mão: coloque o arquivo na subpasta
   e acrescente o caminho abaixo (um navegador não consegue listar pastas a partir de file://).
   Arquivos ausentes ou inválidos são ignorados e aparecem como aviso no Modo Desenvolvedor.
   Não altere os marcadores FILES:INICIO / FILES:FIM (usados pela gravação automática).
   ===================================================================== */
window.CONTENT_PACKS = window.CONTENT_PACKS || [];
window.CONTENT_MISSING = [];
window.CONTENT_FILES = /*FILES:INICIO*/["levels/lv-1.js","globals/globals.js","levels/lv-3.js","levels/lv-6.js","levels/lv-7.js","levels/lv-8.js","levels/lv-9.js","levels/lv-10.js","ai-library/sword.js","ai-library/shield.js","ai-library/shotgun.js","ai-library/gun.js","ai-library/sniper.js","ai-library/devastator.js","ai-library/tower.js","ai-library/towerGun.js"]/*FILES:FIM*/;
// Falha ao carregar um <script> de content/ (arquivo inexistente) não interrompe o jogo; apenas é registrada.
window.addEventListener('error', e => { const t = e.target; if (t && t.tagName === 'SCRIPT' && /content\//.test(t.getAttribute('src') || '')) window.CONTENT_MISSING.push(t.getAttribute('src').replace(/^content\//, '')); }, true);
// document.write mantém a ordem de execução: os pacotes registram-se antes de js/content/packs.js ler a lista.
for (const f of window.CONTENT_FILES) document.write('<script src="content/' + String(f).replace(/[^\w\-./]/g, '') + '"><\/script>');
