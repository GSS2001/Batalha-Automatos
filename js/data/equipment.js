'use strict';
/* ===================== EQUIPAMENTOS (dados) =====================
   Catálogo de armas e equipamentos, independente das classes de robôs.
   Cada item tem nome, descrição, custo, mãos ocupadas, categoria e tipo.
   O custo total de um robô = custo-base da classe (CONFIG.classes[x].baseCost) + soma dos custos dos equipamentos do seu conjunto (CONFIG.loadouts).
   Os atributos de combate (dano, alcance, cadência etc.) continuam nos registros de arma de CONFIG.classes (kind 'weapon' do registro de conteúdo).
   `hands` (1 ou 2) é editável e validado; `category` e `type` seguem informativos. A compatibilidade por classe (CONFIG.compat) e os conjuntos (CONFIG.loadouts) são editáveis e validados por loadoutIssue. */
CONFIG.equip = {
    sword:   { name: 'Espada', desc: 'Arma branca para combate corpo a corpo. Dano moderado, ataque rápido e alcance curto.', cost: 1, hands: 1, category: 'melee', type: 'blade' },
    shield:  { name: 'Escudo', desc: 'Equipamento defensivo: não ataca e exige uma arma. Permite a postura defensiva; no Espartano, soma a camada extra que se regenera fora de combate.', cost: 2, hands: 1, category: 'defense', type: 'shield' },
    pistol:  { name: 'Pistola', desc: 'Arma de fogo precisa, de cadência moderada e alcance médio.', cost: 3, hands: 1, category: 'ranged', type: 'firearm' },
    mg:      { name: 'Metralhadora', desc: 'Arma de fogo de cadência muito alta e dano baixo por disparo. Menos precisa.', cost: 5, hands: 2, category: 'ranged', type: 'automatic' },
    shotgun: { name: 'Escopeta', desc: 'Dispara vários projéteis em leque. Dano alto de perto, perde força com a distância.', cost: 3, hands: 2, category: 'ranged', type: 'scatter' },
    cannon:  { name: 'Canhão', desc: 'Arma pesada que lança projéteis explosivos com dano em área. Recarga longa.', cost: 6, hands: 2, category: 'ranged', type: 'explosive' },
    sniper:  { name: 'Sniper', desc: 'Rifle de precisão. Alcance enorme e dano alto por disparo, com recarga lenta.', cost: 7, hands: 2, category: 'ranged', type: 'precision' }
};
const EQUIP_KEYS = ['sword', 'shield', 'pistol', 'mg', 'shotgun', 'cannon', 'sniper'];
/* Conjunto padrão de equipamentos por arma de combate (mesmos ids do registro de armas: 'gun.pistol', 'gun.mg' etc.).
   O primeiro item é o equipamento principal (descrição exibida na aba Armas). Editável na aba Compatibilidade. */
CONFIG.loadouts = { sword: ['sword'], shield: ['sword', 'shield'], shotgun: ['shotgun'], 'gun.pistol': ['pistol'], 'gun.mg': ['mg'], devastator: ['cannon'], sniper: ['sniper'] };

/* Equipamentos autorizados por classe de robô (ids de CONFIG.classes). Valor padrão; editável na aba Especificações → Compatibilidade. */
CONFIG.compat = { sword: ['sword'], shield: ['sword', 'shield'], shotgun: ['shotgun'], gun: ['pistol', 'mg', 'shield'], devastator: ['cannon'], sniper: ['sniper'] };
const HANDS_MAX = 2; // mãos disponíveis em todo robô
/** Id da arma de combate de uma tropa (mesma convenção do registro de armas: 'gun.pistol'). */
const weaponIdOf = (cls, variant) => CONFIG.classes[cls].variants ? cls + '.' + (variant || 'pistol') : cls;
/** Valida um conjunto de equipamentos (ids) para a classe: autorização, duplicidade, mãos e presença de arma. Retorna texto do problema ou null. */
function equipIssue(cls, ids) {
  if (!ids || !ids.length) return 'Conjunto vazio.';
  const ok = CONFIG.compat[cls] || []; let hands = 0, armed = false;
  for (let i = 0; i < ids.length; i++) {
    const q = CONFIG.equip[ids[i]]; if (!q) return 'Equipamento desconhecido: ' + ids[i] + '.';
    if (ids.indexOf(ids[i]) !== i) return q.name + ' repetido.';
    if (ok.indexOf(ids[i]) < 0) return q.name + ' não autorizado para ' + CONFIG.classes[cls].short + '.';
    hands += q.hands; if (q.category !== 'defense') armed = true;
  }
  if (hands > HANDS_MAX) return 'Mãos ocupadas: ' + hands + ' de ' + HANDS_MAX + '.';
  if (!armed) return 'Falta uma arma (só há equipamento defensivo).';
  return null;
}
/** Problema do conjunto atual da arma `wid` (ver equipIssue) ou null. Usado na produção, na interface e na validação. */
const loadoutIssue = wid => equipIssue(wid.split('.')[0], CONFIG.loadouts[wid]);
/** O robô (unidade em campo) porta o equipamento `id`? Usa o conjunto resolvido na produção (cfg.equip). */
const hasEquip = (u, id) => !!u.cfg && !!u.cfg.equip && u.cfg.equip.indexOf(id) >= 0;
/** Conjunto de equipamentos da arma de combate `wid` (cópia). */
const loadoutOf = wid => (CONFIG.loadouts[wid] || []).slice();
/** Custo dos equipamentos de um conjunto: soma dos custos atuais do catálogo (ids ausentes valem 0). */
const equipCost = ids => ids.reduce((s, id) => s + ((CONFIG.equip[id] && CONFIG.equip[id].cost) || 0), 0);
/** Texto do cálculo do custo total, ex.: "Base 4 + Espada 1 + Escudo 2 = 7". Usa a configuração já resolvida (cfg.baseCost, cfg.equip). */
function costBreakdown(cfg) {
  const parts = ['Base ' + cfg.baseCost].concat((cfg.equip || []).map(id => (CONFIG.equip[id] ? CONFIG.equip[id].name : id) + ' ' + ((CONFIG.equip[id] && CONFIG.equip[id].cost) || 0)));
  return parts.join(' + ') + ' = ' + cfg.cost;
}
