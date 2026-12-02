'use strict';
/* ===================== ROBÔS / TROPAS (dados) =====================
   Atributos de cada classe de robô. `baseCost` = custo-base do robô; o custo total soma os equipamentos (js/data/equipment.js). O comportamento (IA) fica nos fluxogramas;
   o desenho fica em js/visual/render-units.js. */
CONFIG.classes = {
    sword:   { name: 'Gladiador', short: 'Gladiador', baseCost: 3, buildTime: 1.0, attackedMs: 2000, hp: 45, shield: 0, dmg: 9, range: 1.3, speed: 3.4, cd: 0.7, proj: 0, dmgType: 'melee', color: '#ffd166', resist: { melee: 1, ranged: 1, blast: 1 }, vision: 5, perception: 8 },
    shield:  { name: 'Espartano', short: 'Espartano', baseCost: 4, buildTime: 1.5, attackedMs: 2000, hp: 90, shield: 50, dmg: 5, range: 1.3, speed: 2.4, cd: 1.0, proj: 0, dmgType: 'melee', color: '#06d6a0', resist: { melee: 0.85, ranged: 0.9, blast: 1 }, vision: 5, perception: 8 },
    shotgun: { name: 'Centurião', short: 'Centurião', baseCost: 4, buildTime: 2.0, attackedMs: 2000, hp: 55, shield: 0, dmg: 6, pellets: 7, spread: 0.5, falloff: 0.7, range: 4.5, speed: 2.8, cd: 1.6, proj: 16, dmgType: 'ranged', color: '#ff9f1c', resist: { melee: 1, ranged: 1, blast: 1 }, vision: 6, perception: 9 },
    gun:     { name: 'Mosqueteiro', short: 'Mosqueteiro', baseCost: 5, buildTime: 2.5, attackedMs: 2000, hp: 50, shield: 0, speed: 2.6, dmgType: 'ranged', color: '#9ad1ff', resist: { melee: 1, ranged: 1, blast: 1 }, vision: 7, perception: 12,
               variants: { pistol: { vname: 'Pistola', dmg: 10, range: 8, cd: 0.7, proj: 20, jitter: 0.04 }, mg: { vname: 'Metralhadora', dmg: 3.2, range: 7, cd: 0.14, proj: 24, jitter: 0.1 } } },
    devastator: { name: 'Devastador', short: 'Devastador', baseCost: 7, buildTime: 3.0, attackedMs: 2000, hp: 60, shield: 0, dmg: 30, blast: 2.2, edge: 0.4, range: 10, speed: 2.2, cd: 3.5, proj: 9, dmgType: 'ranged', color: '#ff6b35', resist: { melee: 1, ranged: 1, blast: 1 }, vision: 7, perception: 12 },
    sniper:  { name: 'Apolo', short: 'Apolo', baseCost: 6, buildTime: 3.0, attackedMs: 2000, hp: 32, shield: 0, dmg: 45, range: 18, speed: 2.2, cd: 3.2, proj: 50, dmgType: 'ranged', color: '#c77dff', resist: { melee: 1, ranged: 1, blast: 1 }, vision: 10, perception: 14 }
};
const CLS_KEYS = ['sword', 'shield', 'shotgun', 'gun', 'sniper', 'devastator'];
