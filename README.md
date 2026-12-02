# Batalha de Autômatos

**Batalha de Autômatos** é um jogo de estratégia e lógica em tempo real no navegador em que você projeta a inteligência artificial dos seus robôs e da sua Torre por meio de fluxogramas visuais para vencer a Torre inimiga.

---

## Proposta do Jogo

Em vez de controlar unidades manualmente durante a luta, o jogador atua como estrategista e programador: cria árvores de decisão, define prioridades de ataque, recuo, proteção de aliados e produção de tropas, inicia a simulação e observa como seu exército se comporta diante de diferentes oponentes e mapas.

## Capturas de Tela

<img width="979" height="653" alt="Captura de tela 1 de Batalha de Autômatos" src="https://github.com/user-attachments/assets/09e278ed-d197-4ab6-be2d-f8a705c07254" />

<img width="1296" height="694" alt="Captura de tela 2 de Batalha de Autômatos" src="https://github.com/user-attachments/assets/b38f6076-af20-4634-9400-f42904d78487" />

<img width="1317" height="694" alt="Captura de tela 3 de Batalha de Autômatos" src="https://github.com/user-attachments/assets/289956a4-945e-4ab6-be2d-f8a705c07254" />

---

## Como Funcionam a Jogabilidade e a Programação

### Na Arena

- **Objetivo:** destruir a Torre Inimiga (vermelha) enquanto defende a Torre Aliada (azul), cumprindo os objetivos de cada nível quando houver campanha ou regras específicas.
- **Economia e Produção:** as torres acumulam recursos ao longo da partida. Você pode produzir robôs manualmente pela Torre Aliada ou automatizar a produção por fluxograma.
- **Simulação e Controles:**
  - Inicie, pause ou reinicie a partida a qualquer momento.
  - Ajuste a velocidade da simulação de `0,25x` até `3x`.
  - Mova a câmera arrastando a arena e use o zoom (roda do mouse, pinça no toque ou botões da barra).
- **Inspetor de Unidades:** ao selecionar um robô ou torre, acompanhe vida, escudo, alvo atual, áreas de alcance/visão/percepção, rota planejada e um **mini-fluxograma ao vivo** (com opção de **Seguir fluxo** e controles de zoom) mostrando qual bloco está sendo executado naquele instante.

### As 6 Classes de Robôs e a Torre

Cada robô possui papel tático, atributos e alcance próprios:

- **Gladiador:** combatente corpo a corpo ágil com espada.
- **Espartano:** linha de frente resistente com espada e escudo defensivo regenerável.
- **Centurião:** especialista de curto/médio alcance equipado com escopeta.
- **Mosqueteiro:** atirador versátil de médio alcance (variantes *Pistola* e *Metralhadora*).
- **Apolo:** atirador de longo alcance e alta precisão.
- **Devastador:** artilharia pesada com mísseis explosivos em área.
- **Torre Aliada:** conta com dois fluxogramas independentes — **Produção** (quando e quais robôs gerar) e **Defesa** (detecção e disparo do canhão da torre).

### Editor de Programação (Fluxogramas Visuais)

Na aba **Editor de Programação**, você monta a lógica de cada classe e da Torre ligando blocos a partir do **Início**:

- **Categorias de blocos:** *Fluxo*, *Combate*, *Percepção*, *Condições* e *Produção*.
- **Condições de parada ("Parar quando"):** blocos de ação contínua permitem definir gatilhos de interrupção (*Ao terminar* / *Ao parar*) para reagir rapidamente a mudanças no campo de batalha.
- **Ferramentas de edição:** painel de *Propriedades*, validação em tempo real (*Problemas*), desfazer/refazer (`Ctrl+Z` / `Ctrl+Y`), duplicação e exclusão rápida, seleção múltipla, botão **Organizar**, **Copiar fluxo de outra classe**, **Atualizar robôs** em campo e **Salvar / Carregar** programas em arquivo `.json`.

---

## Modos e Recursos Disponíveis Atualmente

A partir da **Central de Comando**, estão disponíveis:

- **Campanha:** sequência de níveis com progressão salva no navegador, objetivos táticos e pontuação por estrelas (nos níveis em que o recurso estiver ativo).
- **Modo Livre:** acesso a partidas avulsas e à opção **Arena sem nível**, ideal para testar fluxogramas e estratégias sem afetar o progresso da campanha.
- **Modos:** modalidades com regras diferenciadas (quando incluídas nos pacotes de conteúdo disponíveis).
- **Acesso Rápido:** atalhos para *Continuar campanha* e *Último jogado*, além de configuração da posição das mensagens na tela.
- **Eventos:** exibido na Central de Comando como **Em breve** (ainda não disponível nesta versão).

---

## Sobre o Modo Dev

O projeto possui um **Modo Dev** interno voltado à criação e edição de mapas, níveis, modos, especificações e campanhas. **Esse módulo ainda está em desenvolvimento e não faz parte da versão pública atual.**

Ele será disponibilizado futuramente em uma edição própria, quando o projeto atingir maior maturidade ou contar com maior apoio da comunidade.

---

## Como Baixar, Executar e Jogar

### Opção 1: Abrir direto no navegador (sem instalação)

O jogo não exige compilação nem servidor obrigatório:

1. Baixe o projeto (via repositório Git ou pacote `.zip` extraído).
2. Abra o arquivo `index.html` em um navegador moderno (Google Chrome, Microsoft Edge, Firefox ou equivalente).

### Opção 2: Executar com servidor local (opcional)

Caso prefira servir o projeto via `http://localhost:3000` (requer [Node.js](https://nodejs.org/) instalado):

```bash
npm install
npm start
```

Depois, acesse `http://localhost:3000` no navegador.

### Primeiros passos para jogar

1. Na **Central de Comando**, escolha **Campanha** ou **Modo Livre**.
2. Abra o **Editor de Programação** para montar ou ajustar os fluxogramas dos seus robôs e da Torre Aliada.
3. Volte para a **Arena**, clique em **▶ Iniciar** e acompanhe o comportamento das unidades pelo **Inspetor**.
4. Seu progresso e seus fluxogramas ficam salvos automaticamente no navegador (`localStorage`), podendo também ser exportados/importados em `.json`.

---

## Como Acessar e Modificar o Projeto

O código foi organizado em camadas simples de HTML, CSS e JavaScript puro para facilitar estudo e personalização sem ferramentas de build:

- `index.html`: estrutura das telas e carregamento dos scripts.
- `css/`: folhas de estilo da interface, arena, editor e responsividade.
- `js/data/`: atributos base das classes de robôs, equipamentos e constantes da arena.
- `js/core/`: regras da simulação, navegação, percepção, combate, blocos e interpretador de fluxogramas.
- `js/programs/`: modelo, validador e importação/exportação `.json` dos fluxogramas.
- `js/visual/` e `js/ui/`: renderização 2D em Canvas, ícones SVG e telas do jogo.
- `content/`: pacotes de níveis, modos e configurações carregados via `content/manifest.js` (veja `content/LEIA-ME.md`).

> Ao modificar o código ou criar variantes locais, preserve os avisos de autoria e respeite as condições de licença do projeto.

---

## Tecnologias e Ferramentas Utilizadas

- **HTML5**, **CSS3** e **JavaScript (ES6+)** sem frameworks front-end nem etapa de build
- **Canvas 2D** e **SVG** para arena, robôs, efeitos e editor visual de fluxogramas
- **Pointer Events** para suporte a mouse e toque
- **Web Storage (`localStorage`)** para persistência local de programas e progresso
- **Node.js** e **Express** (opcionais, apenas para o servidor HTTP auxiliar em `server.js`)

---

## Como Contribuir com Melhorias

Contribuições de jogadores, estudantes e desenvolvedores são bem-vindas, como:

- Relatos de bugs e sugestões de melhoria na jogabilidade ou usabilidade.
- Ajustes visuais, acessibilidade, responsividade e correções no código público do jogo.
- Melhorias na documentação e exemplos de programação por fluxograma.

Antes de enviar uma contribuição ou *pull request*, consulte as diretrizes em [`CONTRIBUTING.md`](CONTRIBUTING.md).

---

## Condições de Uso, Distribuição e Modificação

Este projeto é disponibilizado para que qualquer pessoa possa **baixar, estudar, executar e modificar** o jogo para fins pessoais, educacionais e não comerciais, observando as seguintes condições:

- **Créditos obrigatórios:** mantenha intactos os créditos de autoria original e a indicação de modificações realizadas em versões derivadas.
- **Restrição comercial:** esta publicação **não concede autorização irrestrita para revenda, monetização ou exploração comercial** do jogo, do código ou de seus ativos. Qualquer uso comercial exige autorização prévia e expressa do autor.
- **Redistribuição:** versões modificadas redistribuídas gratuitamente devem preservar os avisos de autoria, os termos da licença e deixar claro que se trata de uma versão modificada.

Consulte [`LICENSE`](LICENSE) e [`COPYRIGHT.md`](COPYRIGHT.md) para os termos completos de licenciamento e direitos autorais.
