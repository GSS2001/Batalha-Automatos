# Como Contribuir — Batalha de Autômatos

Obrigado pelo interesse em colaborar com **Batalha de Autômatos**! Este documento orienta como enviar sugestões, correções e melhorias para a edição pública do jogo.

---

## 1. Formas de Contribuir

Você pode ajudar o projeto de várias maneiras:

- **Relato de bugs:** descreva o comportamento esperado, o que aconteceu, em qual modo/nível ocorreu e em qual navegador/dispositivo foi observado.
- **Sugestões de jogabilidade e interface:** ideias para clareza do editor de fluxogramas, usabilidade, acessibilidade, responsividade e balanceamento.
- **Correções e melhorias de código:** ajustes em `js/`, `css/`, `index.html`, pacotes públicos de `content/` ou documentação (`README.md`).

---

## 2. Escopo e Diretrizes Técnicas

- **Foco na versão pública:** contribuições devem atuar apenas sobre os arquivos públicos do jogo. Não inclua pastas ou ferramentas internas de desenvolvimento (`devmode/`, `editors/`, `tools/`), backups (`content/_backup/`) nem arquivos de ambiente/credenciais (`.env`, chaves etc.).
- **Simplicidade da stack:** o jogo no navegador utiliza HTML5, CSS3 e JavaScript puro (ES6+), sem frameworks front-end nem etapa de build obrigatória. Evite introduzir dependências externas desnecessárias no cliente.
- **Preservação de compatibilidade:** alterações em blocos ou saves devem manter compatibilidade com programas salvos existentes ou respeitar o controle de versão de saves (`js/core/save-version.js`).
- **Mudanças focadas:** prefira *pull requests* objetivos e bem descritos, testados manualmente no navegador antes do envio.

---

## 3. Termos Legais das Contribuições

Ao enviar uma contribuição (código, correção, conteúdo ou documentação) para este repositório:

1. Você declara que o material enviado é de sua autoria original ou que possui autorização válida para submetê-lo sob os termos deste projeto.
2. Você concorda que sua contribuição será integrada e distribuída sob os mesmos termos de [`LICENSE`](LICENSE) (Código-Fonte Disponível Não Comercial) e [`COPYRIGHT.md`](COPYRIGHT.md), preservando os créditos do projeto e o registro de colaboração no histórico do repositório.
3. Nenhuma contribuição pode introduzir código proprietário incompatível ou restringir a distribuição pública gratuita do jogo sob a licença vigente.
