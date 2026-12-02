'use strict';
/* ===================== CONTEÚDO: ESQUEMA DE CAMPOS =====================
   Define, por tipo de entidade, os campos numéricos aceitos e seus limites [mín, máx].
   Usado para validar dados salvos/importados e montar os editores. */
const SCHEMA = {
  troop:   { baseCost: [0, 99], buildTime: [0.2, 20], hp: [5, 500], shield: [0, 300], speed: [0.5, 8], attackedMs: [100, 60000], vision: [1, 30], perception: [1, 30] },
  weapon:  { dmg: [1, 200], range: [0.5, 25], cd: [0.05, 10], proj: [0, 60], pellets: [1, 20], spread: [0, 2], falloff: [0, 1],
             blast: [0.5, 8], edge: [0, 1], jitter: [0, 1] },
  tower:   { hp: [50, 5000], radius: [0.5, 4], repairRadius: [0, 10], repairHp: [0, 100], repairShield: [0, 100], repairBlockMs: [0, 10000], vision: [1, 30], perception: [1, 30] },
  equip:   { cost: [0, 99], hands: [1, 2] },
  resist:  { melee: [0.1, 2], ranged: [0.1, 2], blast: [0.1, 5] },
  towerGun: { dmg: [1, 200], cd: [0.1, 10], range: [1, 30], proj: [1, 60] }
};

/* Campos editáveis por tipo (ordem de exibição). 'resist.x' é um campo aninhado. */
const FIELD_LISTS = {
  troop: ['baseCost', 'buildTime', 'hp', 'shield', 'speed', 'vision', 'perception', 'attackedMs', 'resist.melee', 'resist.ranged', 'resist.blast'],
  equip: ['cost', 'hands'],
  weapon: ['dmg', 'range', 'cd', 'proj', 'pellets', 'spread', 'falloff', 'blast', 'edge', 'jitter'],
  tower: ['hp', 'radius', 'vision', 'perception', 'repairRadius', 'repairHp', 'repairShield', 'repairBlockMs'],
  towerGun: ['dmg', 'range', 'cd', 'proj']
};
/* l=rótulo, s=passo, h=ajuda. */
const FIELD_INFO = {
  vision: { l: 'Visão (m)', s: 0.5, h: 'Distância máxima para travar o inimigo como alvo e atacá-lo (não depende do alcance da arma).' },
  perception: { l: 'Percepção (m)', s: 0.5, h: 'Raio de detecção: o robô detecta a presença de inimigos para manobras e movimento, mas não atira.' },
  baseCost: { l: 'Custo-base', s: 1, h: 'Custo do robô sem armas. O custo total soma os equipamentos (ver aba Equipamentos).' },
  hands: { l: 'Mãos ocupadas', s: 1, h: 'Quantas mãos o equipamento ocupa (1 ou 2). Um robô tem 2 mãos; a soma do conjunto não pode exceder 2.' },
  cost: { l: 'Custo', s: 1, h: 'Recursos gastos para produzir o equipamento; somado ao custo-base do robô que o utiliza.' },
  buildTime: { l: 'Tempo de produção (s)', s: 0.1, h: 'Tempo na fila até o robô entrar na arena.' },
  hp: { l: 'Vida', s: 5, h: 'Dano que aguenta antes de ser destruído.' },
  shield: { l: 'Escudo', s: 5, h: 'Camada extra que se regenera fora de combate.' },
  speed: { l: 'Velocidade (m/s)', s: 0.1, h: 'Rapidez de deslocamento.' },
  attackedMs: { l: 'Tempo sem dano p/ deixar de ser atacado (ms)', s: 100, h: 'Percepção "Sendo atacado": volta a falso após este tempo sem dano; um novo dano reinicia a contagem.' },
  'resist.melee': { l: 'Resistência a corpo a corpo (×)', s: 0.05, h: 'Multiplica o dano recebido (1 = normal, 0,5 = metade).' },
  'resist.ranged': { l: 'Resistência a disparos (×)', s: 0.05, h: 'Multiplica o dano recebido de armas à distância.' },
  'resist.blast': { l: 'Resistência a explosão (×)', s: 0.1, h: 'Divide o dano de explosões (1 = normal; abaixo de 1 recebe mais dano; acima de 1 recebe menos). Não afeta tiros nem corpo a corpo.' },
  dmg: { l: 'Dano por disparo', s: 1, h: 'Dano de cada ataque (ou de cada projétil).' },
  range: { l: 'Alcance da arma (m)', s: 0.1, h: 'Distância máxima de ataque (não é a percepção).' },
  cd: { l: 'Intervalo entre ataques (s)', s: 0.05, h: 'Recarga entre um ataque e o próximo.' },
  proj: { l: 'Velocidade do projétil', s: 0.5, h: 'Rapidez do projétil em voo.' },
  pellets: { l: 'Projéteis por disparo', s: 1, h: 'Quantidade de projéteis de cada tiro.' },
  spread: { l: 'Dispersão (rad)', s: 0.05, h: 'Abertura do leque de projéteis.' },
  falloff: { l: 'Perda de dano com a distância (0–1)', s: 0.05, h: 'Quanto o dano cai até o alcance máximo.' },
  blast: { l: 'Raio da explosão (m)', s: 0.1, h: 'Área atingida pelo míssil.' },
  edge: { l: 'Dano na borda (0–1)', s: 0.05, h: 'Fração do dano na borda da explosão; o centro causa 100%.' },
  jitter: { l: 'Imprecisão (rad)', s: 0.01, h: 'Desvio aleatório de cada disparo; maior = menos preciso.' },
  radius: { l: 'Raio da torre (m)', s: 0.1, h: 'Tamanho do corpo da torre (afeta o mapa).' },
  repairRadius: { l: 'Raio de reparo (m)', s: 0.1, h: 'Aliados dentro desta área são reparados.' },
  repairHp: { l: 'Reparo de vida (/s)', s: 1, h: 'Vida recuperada por segundo na área de reparo.' },
  repairShield: { l: 'Reparo de escudo (/s)', s: 1, h: 'Escudo recuperado por segundo na área de reparo.' },
  repairBlockMs: { l: 'Atraso do reparo após dano (ms)', s: 100, h: 'Tempo sem reparo depois de levar dano.' }
};
