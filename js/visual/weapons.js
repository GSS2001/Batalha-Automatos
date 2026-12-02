'use strict';
/* ---------- modelos visuais das armas (exclusivamente aparência) ----------
   Decisões técnicas:
   - Cada arma é desenhada em coordenadas locais do robô, em pixels: origem no centro do robô, +x = direção da mira/disparo, +y = lado direito.
     O raio do corpo é 8 px (0,4 m x 20 px/m); as armas nascem a partir de x ≈ 2–4 para parecerem empunhadas e não flutuarem.
   - O eixo +x é o eixo do cano: o projétil sai do centro do robô na direção `face` (combat.js), portanto cano, tubo e lâmina ficam alinhados ao disparo.
   - Quando o robô olha para a esquerda, o desenho é espelhado em Y (feito em drawUnit): detalhes superiores (mira, carregador) mantêm o mesmo lado na tela.
   - Nenhuma função altera estado do jogo, hitboxes (raio do corpo = u.radius) ou parâmetros de combate. O recuo (render-units.js) é aplicado antes.
   - Cada modelo recebe `c` (cor da classe, editável pelo Modo Desenvolvedor) como cor de destaque; metal, borracha e madeira usam a paleta fixa WPN,
     de contraste elevado contra o fundo escuro da arena. Classe sem modelo cai em um bloco genérico (nunca deixa de desenhar). */
const WPN = { metal: '#8a96b8', steel: '#c3cde8', dark: '#2d354d', rubber: '#141826', edge: '#070a13', wood: '#9a6a36', lens: '#5fd8ff' };

function wBox(x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h); }
function wPoly(p, fill) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); }

/** Pistola (Mosqueteiro): ferrolho curto, empunhadura inclinada, guarda-mato e alça de mira. Alcance visual: até x ≈ 20. */
function wPistol(c) {
  wBox(7, -2.6, 11, 3.4, WPN.metal); wBox(18, -1.2, 1.8, 2, WPN.dark);          // ferrolho e boca do cano
  g.fillStyle = c; g.fillRect(9, -1.6, 6, 0.9);                                  // faixa de cor da classe
  wBox(7.4, -3.5, 1.2, 1, WPN.dark); wBox(16.4, -3.5, 1, 1, WPN.dark);           // alça e ponto de mira
  wBox(8, 0.8, 8, 1.2, WPN.dark); wPoly([8, 0.8, 12, 0.8, 11, 6.6, 7, 6.6], WPN.rubber); // armação e empunhadura
  g.beginPath(); g.moveTo(12.5, 2); g.lineTo(12.5, 3.6); g.lineTo(15.5, 3.6); g.lineTo(15.5, 2); g.stroke(); // guarda-mato

}
/** Metralhadora (Mosqueteiro/mg): caixa da culatra, proteção ventilada do cano, alça, caixa de munição e empunhadura dianteira. Até x ≈ 27. */
function wMachineGun(c) {
  wBox(3, -2.2, 3.2, 4.2, WPN.rubber); wBox(6, -3.2, 12, 5.4, WPN.metal);       // coronha curta e culatra
  g.fillStyle = c; g.fillRect(8, -2.2, 7, 1);
  wBox(8, -4.6, 7, 1.4, WPN.dark);                                               // alça de transporte
  wBox(18, -2.4, 5, 4.4, WPN.dark); g.fillStyle = WPN.edge; for (let i = 0; i < 3; i++) g.fillRect(18.8 + i * 1.4, -1.4, 0.8, 2.4); // proteção ventilada
  wBox(23, -1, 2.6, 2, WPN.steel); wBox(25, -2, 1.8, 4, WPN.dark);              // cano e quebra-chamas
  wBox(9.5, 2.2, 6, 5.6, WPN.rubber); g.fillStyle = c; g.fillRect(10.6, 3.4, 3.8, 0.9); // caixa de munição
  wBox(18.4, 2, 2, 3.6, WPN.dark);                                               // empunhadura dianteira

}
/** Escopeta (Centurião): cano duplo superposto (cano + tubo de munição), ferrolho de bombeamento em madeira, boca larga. Até x ≈ 27. */
function wShotgun(c) {
  wBox(1.5, -2.4, 5, 4.4, WPN.wood); wBox(6.5, -3.2, 8, 5.4, WPN.metal);        // coronha e caixa da culatra
  g.fillStyle = c; g.fillRect(8, -2.2, 5, 0.9);
  wBox(14.5, -3, 11, 2.8, WPN.steel); wBox(14.5, -0.2, 10, 2.4, WPN.dark);       // cano e tubo carregador
  wBox(16.5, -0.8, 6, 4.2, WPN.wood);                                            // corrediça de bombeamento
  wBox(25.5, -3.4, 1.4, 6, WPN.dark);                                            // boca larga
  wPoly([8, 2.2, 11, 2.2, 10, 6.6, 7.6, 6.6], WPN.rubber);                       // empunhadura

}
/** Sniper (Apolo): cano longo com freio de boca, luneta sobre suportes, carregador curto e bipé. A luneta fica em y negativo (lado "de cima" na tela). Até x ≈ 34. */
function wSniper(c) {
  wBox(2, -2.4, 7, 4.6, WPN.rubber); wBox(9, -2.6, 10, 4.8, WPN.metal);         // coronha e receptor
  g.fillStyle = c; g.fillRect(10.5, -1.6, 6, 0.9);
  wBox(19, -1.1, 13, 2.2, WPN.steel); wBox(31, -2.2, 3.4, 4.4, WPN.dark);        // cano longo e freio de boca
  g.fillStyle = WPN.edge; g.fillRect(32, -1.7, 0.6, 3.4); g.fillRect(33.3, -1.7, 0.6, 3.4);
  wBox(12, -4.2, 1.3, 1.8, WPN.metal); wBox(18, -4.2, 1.3, 1.8, WPN.metal);      // suportes da luneta
  wBox(10.5, -7.2, 10.5, 3, WPN.dark); wBox(9.5, -7.6, 1.6, 3.8, WPN.metal); wBox(20.5, -7.8, 2.2, 4.2, WPN.metal); // tubo, ocular e objetiva
  g.fillStyle = WPN.lens; g.fillRect(21.7, -7, 0.9, 2.6);                        // lente
  g.globalAlpha = 0.3; g.beginPath(); g.arc(22.2, -5.7, 2.6, 0, 7); g.fill(); g.globalAlpha = 1; // brilho discreto
  wBox(11, 2.2, 3.2, 3.4, WPN.rubber);                                           // carregador
  g.strokeStyle = WPN.steel; g.lineWidth = 1.2; g.beginPath(); g.moveTo(25, 1.1); g.lineTo(22.5, 4.8); g.moveTo(25, 1.1); g.lineTo(27.5, 4.8); g.stroke(); g.strokeStyle = WPN.edge; g.lineWidth = 1; // bipé

}
/** Lançador de foguetes (Devastador): tubo grosso com reforços, exaustão traseira, boca alargada com ogiva visível, mira e apoios. Até x ≈ 27,5. */
function wLauncher(c) {
  wPoly([4, -4.4, 0.5, -6.2, 0.5, 6.2, 4, 4.4], WPN.dark);                       // exaustão traseira
  wBox(4, -4.6, 19, 9.2, WPN.metal);                                             // tubo
  for (const x of [7, 14, 20.5]) wBox(x, -5.6, 1.8, 11.2, WPN.dark);             // reforços
  wPoly([23, -4.6, 27.5, -6.4, 27.5, 6.4, 23, 4.6], WPN.dark);                   // boca alargada
  g.fillStyle = WPN.edge; g.fillRect(26.2, -4.8, 1.3, 9.6);                      // abertura frontal
  wPoly([23.6, -2.4, 27, 0, 23.6, 2.4], c);                                      // ogiva do míssil carregado
  wBox(12, -7.4, 5, 1.8, WPN.dark); wBox(13.6, -6, 1.8, 1.4, WPN.metal);         // mira
  wBox(10.5, 4.6, 3, 3.6, WPN.rubber); wBox(17, 4.6, 2.4, 2.6, WPN.rubber);      // empunhadura e apoio
  g.fillStyle = c; g.beginPath(); g.arc(9, -2.8, 0.9, 0, 7); g.fill();           // indicador de carga

}
/** Espada (Gladiador): lâmina larga com sulco e ponta, guarda em T com cor da classe, empunhadura e pomo. Ponta em x ≈ 25,5. */
function wSword(c) {
  wBox(3, -1.4, 5, 2.8, WPN.rubber); g.beginPath(); g.arc(2.6, 0, 1.9, 0, 7); g.fillStyle = WPN.dark; g.fill(); g.stroke(); // empunhadura e pomo
  wBox(8, -5, 2, 10, c);                                                         // guarda
  wPoly([10, -1.9, 21, -1.9, 25.5, 0, 21, 1.9, 10, 1.9], WPN.steel);             // lâmina
  g.strokeStyle = WPN.metal; g.beginPath(); g.moveTo(11, 0); g.lineTo(22, 0); g.stroke(); g.strokeStyle = WPN.edge; // sulco central

}
/** Espartano (apenas o gládio): na mão direita (y > 0), desenhado no referencial da arma e animado pelo golpe (drawUnit). O escudo é um componente separado
    (wShield), preso ao corpo e à mão esquerda: não recebe recuo, avanço nem a rotação do golpe. */
function wSpartan(u, c) {
  wBox(4, 2.4, 3, 2.2, WPN.rubber); wBox(7, 1, 1.6, 5, c);
  wPoly([8.6, 2.2, 17, 2.2, 20.5, 3.5, 17, 4.8, 8.6, 4.8], WPN.steel);
}
/** Escudo (referencial do corpo, +x = frente, +y = direita). Pose = interpolação entre guarda lateral (esquerda, placa deitada ao longo do flanco) e defesa
    (placa à frente, voltada para a mira). A interpolação usa u.vsh (0..1), cache visual atualizado por shieldStep a cada quadro de desenho; nenhuma regra de jogo é lida além de u.defending. */
// x e ângulo são comuns; o y de cada pose vem do modelo do corpo (ROBOT[cls].sh), para o escudo não atravessar o casco nem a arma de nenhuma classe.
const SH_IDLE = { x: 5, a: -Math.PI / 2 }, SH_DEF = { x: 12.5, a: 0 }, _SP = { x: 0, y: 0, a: 0 };
const H_PLATE = [2, -6.5, 4, -4.5, 5, 0, 4, 4.5, 2, 6.5, -2, 6.5, -2, -6.5]; // placa do escudo (altura 13 px)
/** O Escudo equipado está visível? Classes com camada regenerável (maxShield) escondem a placa quando a camada se esgota; as demais mostram sempre. */
const shieldShown = u => hasEquip(u, 'shield') && (!u.maxShield || u.shield > 0);
function shieldStep(u) { const t = u.defending ? 1 : 0, v = u.vsh === undefined ? t : u.vsh, d = t - v; u.vsh = Math.abs(d) < 0.01 ? t : v + d * 0.3; }
function shieldPose(u) { const e = u.vsh * u.vsh * (3 - 2 * u.vsh), S = (ROBOT[u.cls] || ROBOT.gun).sh; _SP.x = SH_IDLE.x + (SH_DEF.x - SH_IDLE.x) * e; _SP.y = S.iy + (S.dy - S.iy) * e; _SP.a = SH_IDLE.a + (SH_DEF.a - SH_IDLE.a) * e; return _SP; }
function wShield(u, c) {
  const p = shieldPose(u), d = u.defending;
  g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.lineWidth = 1; g.strokeStyle = WPN.edge; g.lineJoin = 'round';
  g.save(); g.translate(-2, 0); wClaw(c); g.restore();                                           // mão esquerda atrás da placa (alça)
  wPoly(H_PLATE, WPN.metal);
  g.strokeStyle = d ? '#fff' : c; g.lineWidth = d ? 2.4 : 1.8; g.beginPath(); g.moveTo(2, -6.5); g.lineTo(4, -4.5); g.lineTo(5, 0); g.lineTo(4, 4.5); g.lineTo(2, 6.5); g.stroke(); // borda
  g.strokeStyle = WPN.edge; g.lineWidth = 1; g.beginPath(); g.moveTo(-1, 0); g.lineTo(4, 0); g.stroke();   // nervura central
  g.beginPath(); g.arc(3.2, 0, 2.2, 0, 7); g.fillStyle = WPN.steel; g.fill(); g.stroke();                  // umbo
  g.restore();
}
/** Pontos de empunhadura (px, referencial da arma) usados por hands.js. Primeiro = mão principal. `under` = mão atrás da arma (escudo). */
const _GR = {
  sword: [{ x: 5.5, y: 0, h: 'r' }], shield0: [{ x: 5.5, y: 3.5, h: 'r' }],
  shieldG: [{ x: 5.5, y: 3.5, h: 'r' }, { h: 'l', sh: true }], // sh: mão esquerda presa à alça do escudo (referencial do corpo, ver armPoses)
  shotgun: [{ x: 8.8, y: 4.6, h: 'r' }, { x: 19.5, y: 4, h: 'l' }], pistol: [{ x: 9.4, y: 4.4, h: 'r' }], mg: [{ x: 7.2, y: 4.2, h: 'r' }, { x: 19.4, y: 6.2, h: 'l' }],
  sniper: [{ x: 8.4, y: 3.8, h: 'r' }, { x: 17, y: 3.2, h: 'l' }], devastator: [{ x: 12, y: 7, h: 'r' }, { x: 18.2, y: 6.4, h: 'l' }], none: []
};  // constantes: nenhuma alocação por quadro. h = mão fixa ('r' direita do robô, 'l' esquerda): independe da direção em que o robô olha
const WGRIP = {
  sword: () => _GR.sword, shield: () => _GR.shield0, // a alça do escudo é acrescentada por wGrips
  shotgun: () => _GR.shotgun, pistol: () => _GR.pistol, mg: () => _GR.mg, sniper: () => _GR.sniper, devastator: () => _GR.devastator
};
const _GRS = new Map(); // empunhaduras de arma de uma mão + alça do escudo (memorizadas: sem alocação por quadro)
const wGrips = u => {
  const f = WGRIP[u.cls === 'gun' ? (u.variant === 'mg' ? 'mg' : 'pistol') : u.cls], b = f ? f(u) : _GR.none;
  if (b.length !== 1 || !shieldShown(u)) return b; // arma de duas mãos não leva escudo (regra de mãos, equipment.js)
  let r = _GRS.get(b); if (!r) { r = b.concat([{ h: 'l', sh: true }]); _GRS.set(b, r); } return r;
};
/** Seleciona o modelo pela classe/variante do robô. Contexto: já transladado/rotacionado/espelhado por drawUnit. */
function drawWeapon(u, c) {
  g.lineWidth = 1; g.strokeStyle = WPN.edge; g.lineJoin = 'round';
  switch (u.cls) {
    case 'sword': wSword(c); break;
    case 'shield': wSpartan(u, c); break;
    case 'shotgun': wShotgun(c); break;
    case 'gun': u.variant === 'mg' ? wMachineGun(c) : wPistol(c); break;
    case 'devastator': wLauncher(c); break;
    case 'sniper': wSniper(c); break;
    default: g.fillStyle = c; g.fillRect(5, -2, 12, 4); // classe sem modelo
  }
}
/** Canhão da Torre. Contexto: g transladado ao centro da torre e rotacionado para a mira (render-arena.js). L = comprimento de referência (r * 0.95, igual ao original);
    rc = recuo em px; c = cor do time. O anel fixo e a tampa central são desenhados por towers.js. O alojamento giratório é fixo; apenas o conjunto do cano recua. */
function drawTowerCannon(L, rc, c) {
  g.lineWidth = 1; g.strokeStyle = WPN.edge; g.lineJoin = 'round';
  wPoly([-11, -10, 5, -10, 13, -6.5, 13, 6.5, 5, 10, -11, 10], WPN.dark); wBox(-4, -10, 6, 1.6, c); wBox(-4, 8.4, 6, 1.6, c); // alojamento giratório fixo (não recua)
  g.save(); g.translate(-rc, 0);
  wBox(11, -7, 12, 1.8, WPN.steel); wBox(11, 5.2, 12, 1.8, WPN.steel);          // cilindros de recuo laterais
  wPoly([6, -7, 14, -6, 14, 6, 6, 7], WPN.metal);                                // luva reforçada
  wBox(14, -4.2, L - 14, 8.4, WPN.metal);                                        // cano
  wBox(18, -5.2, 2, 10.4, c); wBox(23, -5.2, 1.6, 10.4, c);                      // anéis na cor do time
  wBox(L - 5, -6, 6, 12, WPN.dark);                                              // freio de boca
  g.fillStyle = '#ffe066'; g.fillRect(L + 1, -2.2, 1.6, 4.4);                    // boca incandescente (cor do projétil da torre)
  g.restore();
}
