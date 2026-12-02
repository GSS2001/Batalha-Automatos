'use strict';
/* ===================== CONFIGURAÇÃO CENTRAL (dados) =====================
   Arena, economia, torres, combate e mapa. Os robôs ficam em js/data/robots.js. */
const CONFIG = {
  formatVersion: 1,
  arena: { w: 48, h: 24, px: 20, poly: null }, // metros e pixels por metro (w/h/poly são sobrescritos pelo mapa ativo: CONTENT.map). poly = contorno personalizado [[x,y]...] em metros; null = retângulo w×h
  arenaDef: { w: 48, h: 24 },                // tamanho assumido por mapas sem o campo "arena"
  arenaLimits: { w: [32, 96], h: [20, 64] }, // limites do tamanho da arena (m, inteiros); o custo da busca de rotas cresce com w×h
  arenaShape: { minVerts: 3, maxVerts: 48, minEdge: 0.5, minArea: 300, minAngle: 20, minGap: 0.05, passage: 1.5, cellMargin: 0.35 }, // contorno personalizado: nº de vértices, segmento mínimo (m), área mínima (m²), ângulo mínimo (graus), folga mínima entre segmentos não vizinhos (m), passagem estreita (aviso, m) e margem das células de navegação junto às paredes (m)
  dt: 1 / 30,
  distBands: { short: ['sword', 'shield', 'shotgun'], mid: ['gun'], long: ['devastator', 'sniper'], maxVision: 20 }, // classes de referência de cada faixa de distância (limite = maior alcance do grupo; Longo considera a maior percepção entre as classes, m). Ver js/core/dist-bands.js
  vision: 5, perception: 8,                   // raio de visão e percepção (m): fallback global para entidade sem o campo
  towerVision: 12, towerThreat: 10,
  towerGun: { dmg: 15, cd: 1.2, range: 9, proj: 30 }, // 3 disparos eliminam um robô padrão (45 de vida, sem escudo)
  econ: { generate: true, interval: 3, amount: 1, start: 0, max: 50, spawnInterval: 0.6, queueMax: 4, maxUnits: 30 },
  tower: { hp: 600, radius: 1.6, repairRadius: 3.8, repairHp: 7, repairShield: 9, repairBlockMs: 1000, vision: 9, perception: 12 },
  map: { towers: { player: { x: 3.5, y: 12 }, enemy: { x: 44.5, y: 12 } }, heals: [], spawns: [], props: [], leds: null }, // leds: faixas de LED (null até map.js migrar/carregar; ver js/content/led.js); posição de cada torre (m); pontos de restauração de vida {x,y,r,hp,shield,team}; obstáculos abaixo
  combat: { defendReduction: 0.6, shieldDelay: 5, shieldRegen: 2, sepDist: 0.8, safeDefault: 1.8, leash: 1.4, maxSteps: 32, maxTrail: 24 },
  obstacles: [[22, 3, 4, 6], [22, 15, 4, 6], [12, 9, 2, 6], [34, 9, 2, 6]], // x,y,w,h em células
};
