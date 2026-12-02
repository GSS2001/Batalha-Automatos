# Pasta `content/` — conteúdo do jogo (níveis, modos, configurações)

| Subpasta | Conteúdo |
|---|---|
| `levels/` | um arquivo por nível (`lv-1.js`...) |
| `modes/` | um arquivo por modo de jogo |
| `globals/` | configurações globais: balanceamento de tropas/armas/torres, mapa global, disponibilidade, economia e IA global |
| `manifest.js` | lista dos arquivos carregados na abertura do jogo |

Formato de cada arquivo (idêntico ao `.json` exportado, só com o prefixo `CONTENT_PACKS.push(` e o sufixo `);`):

```js
CONTENT_PACKS.push({
  "format": "batalha-automatos.content", "formatVersion": 1,
  "levels": [ { "id": "lv-1", "rev": 1, "name": "...", "map": {...}, ... } ],   // níveis completos
  "modes":  [ { "id": "md-1", "rev": 1, "name": "...", ... } ],                  // modos completos
  "globals": { "classes": {...}, "towers": {...}, "map": {...}, "rules": {...}, "econ": {...}, "programs": {...} }
});
```

**Como adicionar conteúdo:** (1) pelo Modo Desenvolvedor, aba *Conteúdo* → *Salvar na pasta do projeto* (grava o arquivo e atualiza o manifesto), ou (2) manualmente: coloque o arquivo na subpasta e acrescente o caminho em `manifest.js`, por exemplo `["levels/lv-1.js"]`.

**Precedência:** padrão do código < arquivo em `content/` < edição local do navegador. Uma edição local nunca é apagada por um arquivo; *Restaurar do arquivo* (aba Conteúdo) é sempre uma ação explícita. `rev` é o número de revisão: se o arquivo tiver `rev` maior que a cópia local editada, a aba Conteúdo avisa.
