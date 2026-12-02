'use strict';
/* ---------- textos de ajuda dos blocos (painel de propriedades do editor de IA) ----------
   d = o que o bloco faz; p[k] = efeito do parâmetro k. Sem entrada, o painel usa BLOCKS[tipo].desc
   e mostra apenas a faixa aceita. Manter alinhado a blocks.js ao criar ou alterar blocos e parâmetros. */
const OP_HELP = 'Operador de comparação: o resultado é Verdadeiro quando o valor medido satisfaz a comparação com o valor configurado.';
const SECS_0 = 'Tempo máximo de espera, em segundos. 0 espera indefinidamente.';
const BLOCK_HELP = {
  start: { d: 'Ponto de entrada do programa. A execução começa aqui e, quando um fluxo termina, recomeça aqui. Há um único Início por programa.' },
  wait: { d: 'Pausa a execução pelo tempo configurado e segue para o próximo bloco.', p: { s: 'Duração da pausa, em segundos.' } },
  restart: { d: 'Volta a um ponto do programa, formando um laço. Cede um quadro antes de continuar.', p: { to: 'Bloco para onde o fluxo volta. "Início" recomeça o programa.' } },
  spawn: { d: 'Autoriza a produção de um robô pela Torre, verificando custo, intervalo e fila.',
    p: { cls: 'Classe do robô a produzir; cada classe tem custo próprio.', variant: 'Arma do robô de arma de fogo (Pistola ou Metralhadora).',
      mode: 'Sem recursos suficientes: "aguardar" mantém o bloco até haver recursos; "pular" segue o fluxo sem produzir.',
      pos: 'Onde o robô surge: ao lado da Torre (padrão) ou em um Ponto de geração do mapa vinculado a esta Torre. O robô segue a fila e o tempo de produção como na Torre; ao ficar pronto, surge pela escotilha (abre, sobe e só então age; parado e sujeito a dano durante a subida). Se a escotilha estiver em uso ou com um robô em cima, o item aguarda na fila.',
      spot: 'Ponto de geração a usar, ou "Qualquer" para sortear entre os pontos vinculados à Torre (livres, quando possível). Se o ponto não existir ou estiver bloqueado, o robô sai pela Torre.' } },
  waitRes: { d: 'Espera a Torre juntar recursos e então segue.', p: { v: 'Recursos mínimos da Torre para seguir.', tmo: SECS_0 } },
  attack: { d: 'Ataca o alvo atual respeitando a cadência da arma. Exige que um alvo já tenha sido selecionado previamente (ex.: com o bloco Selecionar Alvo) e esteja no alcance da arma. Se não houver alvo ou estiver fora do alcance/visão, a ação falha.',
    p: { hits: 'Número de ataques a executar. 0 repete até acabar.' } },
  reload: { d: 'Aguarda o intervalo de disparo terminar; segue de imediato se a arma já está pronta.' },
  avoid: { d: 'Define a distância de segurança que o robô tenta manter de obstáculos. Vale para as próximas movimentações.', p: { d: 'Distância mínima desejada de obstáculos, em metros.' } },
  defend: { d: 'Assume postura defensiva, que reduz o dano recebido. Só tem efeito em robôs com escudo.', p: { s: 'Duração da postura, em segundos.' } },
  retreat: { d: 'Afasta-se do alvo ou da ameaça.', p: { d: 'Distância a recuar, em metros (máx. 20 m).' } },
  moveEnemy: { d: 'Move-se até alcançar o alvo atual ou, em "Mais próximo/Mais longe", o inimigo (robô) escolhido dentro da distância de detecção. Sem inimigo dentro da distância, o fluxo segue.',
    p: { pref: 'Origem do alvo: o alvo atual (Selecionar Alvo) ou o robô inimigo mais próximo / mais longe dentro da distância de detecção.', det: 'Distância de detecção (m), até o limite da classe definido nas Especificações do robô. 0 = padrão da classe (percepção máxima).',
      dmin: 'Distância (borda a borda) em que o robô para de avançar, para não ficar colado nem longe demais (máx. 20 m). 0 = automática (alcance da arma).' } },
  goBase: { d: 'Vai à região de reparo da Torre.' },
  goHeal: { d: 'Vai ao ponto de restauração de vida acessível mais próximo (menor rota) e conclui ao chegar. O ponto restaura vida e escudo enquanto o robô estiver na área.',
    p: { stop: 'Distância do centro do ponto que conta como chegada. Valores maiores que o raio do ponto são reduzidos para que o robô sempre pare dentro da área.',
      none: 'Sem ponto acessível: "seguir o fluxo" conclui o bloco de imediato; "aguardar surgir" espera um ponto aparecer.', tmo: SECS_0 } },
  waitRecover: { d: 'Espera na região de reparo da Torre ou em um ponto de restauração até a vida (e o escudo, quando houver) atingirem o percentual configurado.', p: { v: 'Percentual mínimo de vida/escudo para concluir a recuperação.' } },
  advance: { d: 'Marcha rumo à Torre inimiga. Enquanto avança, a Torre é o destino. Em "Parar quando", escolha o que interrompe a marcha (ex.: Linha de visão do inimigo); o robô que interrompe passa a ser o alvo atual (use Atacar em seguida). Ver a Torre nunca interrompe.', p: {} },
  select: { d: 'Escolhe um alvo dentro do raio de busca (limitado à visão da classe) e o define como alvo atual. Verdadeiro se encontrou.', p: { crit: 'Critério de escolha ("Me atacando" seleciona o inimigo que causou dano ou atirou neste robô recentemente).', kind: 'Filtra entre todos os alvos, apenas robôs ou apenas torres.', r: 'Raio de busca em metros (0 usa toda a visão da classe).' } },
  followAlly: { d: 'Acompanha o companheiro de equipe escolhido, mantendo uma distância de segurança configurada.', p: { who: 'Qual aliado acompanhar: o aliado selecionado, o mais próximo, o de menor vida ou por classe.', d: 'Distância a manter do aliado em metros (borda a borda, máx. 20 m).', tmo: 'Limite de tempo em segundos para seguir antes de passar para o próximo bloco (0 = sem limite).' } },
  focusAllyTarget: { d: 'Consulta o alvo atual de um companheiro de equipe e o define como o novo alvo atual desta unidade para criar foco de dano. Verdadeiro se encontrou alvo válido.', p: { who: 'Aliado consultado: aliado selecionado, mais próximo ou qualquer um em combate.', r: 'Raio de busca em metros (limitado à percepção da classe).' } },
  allyUnderAttack: { d: 'Verdadeiro se o companheiro de equipe recebeu dano de um inimigo recentemente (dentro do tempo de combate configurado).', p: { who: 'Qual aliado monitorar: qualquer um no raio, o aliado selecionado ou o mais próximo.', r: 'Raio de busca em metros (limitado à percepção da classe).' } },
  protectAlly: { d: 'Move-se para uma posição entre o aliado e a ameaça inimiga mais próxima dele, fornecendo cobertura (e ativando postura defensiva caso possua escudo).', p: { who: 'Companheiro a proteger: o aliado selecionado, o mais próximo ou o de menor vida.', d: 'Distância à frente do aliado em direção à ameaça (m).', tmo: 'Duração da proteção em segundos antes de prosseguir no fluxo.' } },
  alliesCnt: { d: 'Compara a quantidade de companheiros de equipe vivos dentro do raio de percepção.', p: { r: 'Raio de busca em metros (limitado à percepção da classe, máx. 20 m).', v: 'Quantidade de aliados de referência.' } },
  allyHpPct: { d: 'Compara a vida ou o escudo percentual de um companheiro de equipe.', p: { who: 'Companheiro avaliado: o aliado selecionado, o mais próximo ou o mais ferido.', what: 'Medir pontos de vida (%) ou escudo (%).', v: 'Percentual de referência (0 a 100%).' } }
};
