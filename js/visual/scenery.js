'use strict';
/* ---------- objetos de cenário (map.props): protótipos vetoriais, mesma paleta metálica/ciano das Torres e armas ----------
   Cada objeto é desenhado em coordenadas locais (centro na origem, em pixels) sob translação, rotação e escala próprias.
   Variantes de dano: intact(0), light(1), heavy(2), destroyed(3). Tipos desconhecidos não são desenhados. Só visual: sem efeito sobre colisão ou dano. */
const SCN_LV = { intact: 0, light: 1, heavy: 2, destroyed: 3 };
/** Número pseudoaleatório determinístico por objeto (a aparência não pisca entre quadros nem varia entre execuções). */
function scnRand(id, k) { let h = 7 + k * 131; for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }
function scnCracks(id, w, h, lv) { // rachaduras: uma a mais por nível de dano
  g.strokeStyle = '#0a0f1c'; g.lineWidth = 1.5; g.beginPath();
  for (let k = 0; k < lv; k++) { let x = (scnRand(id, k * 3) - .5) * w * .8, y = -h / 2; g.moveTo(x, y); for (let s = 0; s < 3; s++) { x += (scnRand(id, k * 3 + s + 9) - .5) * w * .3; y += h / 3; g.lineTo(x, y); } }
  g.stroke();
}
const SCN_DRAW = {
  'barricade'(o, w, h, lv) {
    if (lv === 3) { // duas metades quebradas e fragmentos
      g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(-w * .08, -h / 2); g.lineTo(-w * .18, h * .1); g.lineTo(-w * .05, h / 2); g.lineTo(-w / 2, h / 2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(w * .12, -h * .3); g.lineTo(w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(w * .05, h / 2); g.closePath(); g.fill(); g.stroke();
      for (let k = 0; k < 4; k++) g.fillRect((scnRand(o.id, k) - .5) * w * .5, (scnRand(o.id, k + 5) - .5) * h * .9, 5, 3); return;
    }
    g.fillStyle = '#2a3350'; g.strokeStyle = '#46547f'; g.lineWidth = 2; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle = '#d9a520cc'; for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const x = sx * (w / 2 - 6 - k * 9); g.beginPath(); g.moveTo(x - 3, -h / 2 + 3); g.lineTo(x + 3, -h / 2 + 3); g.lineTo(x - 1, h / 2 - 3); g.lineTo(x - 7, h / 2 - 3); g.closePath(); g.fill(); } // faixas de segurança nas pontas
    if (lv < 2) { g.fillStyle = '#3aa7d9'; g.globalAlpha = lv ? .5 : .9; g.fillRect(-w * .28, -2, w * .56, 4); g.globalAlpha = 1; } // faixa luminosa; apaga com o dano
    scnCracks(o.id, w, h, lv);
  },
  'crate-metal'(o, w, h, lv) {
    if (lv === 3) { g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2, h / 2); g.lineTo(-w * .4, h * .1); g.lineTo(-w * .1, h * .25); g.lineTo(w * .2, 0); g.lineTo(w / 2, h / 2); g.closePath(); g.fill(); g.stroke(); for (let k = 0; k < 4; k++) g.fillRect((scnRand(o.id, k) - .5) * w * 1.2, (scnRand(o.id, k + 5) - .2) * h, 4, 3); return; }
    g.fillStyle = '#31405f'; g.strokeStyle = '#51628f'; g.lineWidth = 2; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = '#46547f'; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.moveTo(w / 2, -h / 2); g.lineTo(-w / 2, h / 2); g.stroke();
    g.fillStyle = '#7d8bb8'; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x * (w / 2 - 4) - 1.5, y * (h / 2 - 4) - 1.5, 3, 3); // rebites
    scnCracks(o.id, w, h, lv);
  },
  'barrel-explosive'(o, w, h, lv) {
    const r = w / 2;
    if (lv === 3) { g.fillStyle = '#05070d'; g.globalAlpha = .7; g.beginPath(); g.arc(0, 0, r * 1.4, 0, 7); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#4a2020'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * .7, .3, 4.2); g.stroke(); return; } // marca escura e anel rompido
    g.fillStyle = '#6b2a2a'; g.strokeStyle = '#a04040'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#c9a227'; g.fillRect(-r * .85, -r * .2, r * 1.7, r * .4); // faixa de alerta
    g.fillStyle = '#1a0f0f'; g.beginPath(); g.moveTo(0, -r * .62); g.lineTo(r * .3, -r * .12); g.lineTo(-r * .3, -r * .12); g.closePath(); g.fill();
  },
  'container'(o, w, h, lv) {
    if (lv === 3) { // duas placas desabadas e fragmentos
      g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2;
      g.save(); g.rotate(-.12); g.fillRect(-w / 2, -h / 2, w * .5, h * .9); g.strokeRect(-w / 2, -h / 2, w * .5, h * .9); g.restore();
      g.save(); g.translate(w * .1, h * .1); g.rotate(.2); g.fillRect(0, -h / 2, w * .42, h * .7); g.strokeRect(0, -h / 2, w * .42, h * .7); g.restore();
      for (let k = 0; k < 6; k++) g.fillRect((scnRand(o.id, k) - .5) * w * .9, (scnRand(o.id, k + 5) - .5) * h, 5, 3); return;
    }
    g.fillStyle = ['#2f4a66', '#5a4430', '#35553f'][Math.floor(scnRand(o.id, 90) * 3)]; g.strokeStyle = '#8fa3c9'; g.lineWidth = 2; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h); // cor fixa por objeto
    g.strokeStyle = '#00000055'; g.lineWidth = 1.5; g.beginPath(); for (let i = 1; i < 10; i++) { g.moveTo(-w / 2 + i * w / 10, -h / 2 + 2); g.lineTo(-w / 2 + i * w / 10, h / 2 - 2); } g.stroke(); // nervuras
    g.fillStyle = '#c3cde6'; g.fillRect(w / 2 - 9, -h / 2 + 3, 2, h - 6); g.fillRect(w / 2 - 5, -h / 2 + 3, 2, h - 6); // barras da porta
    if (lv < 2) { g.fillStyle = '#3aa7d9'; g.globalAlpha = lv ? .5 : .9; g.fillRect(-w / 2 + 5, -2, 10, 4); g.globalAlpha = 1; }
    g.fillStyle = '#6a3a1a66'; for (let k = 0; k < lv * 2; k++) g.fillRect((scnRand(o.id, k + 20) - .5) * w * .8, (scnRand(o.id, k + 30) - .5) * h * .6, 8 + scnRand(o.id, k + 40) * 10, 5); // ferrugem/amassados
    scnCracks(o.id, w, h, lv);
    if (lv === 2) { g.fillStyle = '#0a0f1c'; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(-w / 2 + 14, -h / 2); g.lineTo(-w / 2, -h / 2 + 10); g.closePath(); g.fill(); } // canto rasgado
  },
  'wall-futuristic'(o, w, h, lv) {
    if (lv === 3) { // tocos laterais irregulares
      g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(-w * .28, -h / 2); g.lineTo(-w * .22, -h * .1); g.lineTo(-w * .3, h / 2); g.lineTo(-w / 2, h / 2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(w / 2, -h / 2); g.lineTo(w * .3, -h / 2); g.lineTo(w * .24, h * .15); g.lineTo(w * .32, h / 2); g.lineTo(w / 2, h / 2); g.closePath(); g.fill(); g.stroke();
      for (let k = 0; k < 5; k++) g.fillRect((scnRand(o.id, k) - .5) * w * .4, (scnRand(o.id, k + 5) - .5) * h, 5, 3); return;
    }
    const seg = 4, sw = w / seg; g.fillStyle = '#262f4a'; g.strokeStyle = '#46547f'; g.lineWidth = 2; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = '#34406a'; g.lineWidth = 1.5; g.beginPath(); for (let i = 1; i < seg; i++) { g.moveTo(-w / 2 + i * sw, -h / 2); g.lineTo(-w / 2 + i * sw, h / 2); } g.stroke(); // juntas
    g.fillStyle = '#3aa7d9'; for (let i = 0; i < seg; i++) { if (lv && scnRand(o.id, i + 30) < .35 * lv) continue; g.globalAlpha = .25; g.fillRect(-w / 2 + i * sw + 4, -3, sw - 8, 6); g.globalAlpha = lv ? .6 : .95; g.fillRect(-w / 2 + i * sw + 4, -1, sw - 8, 2); } g.globalAlpha = 1; // linha luminosa: falha por trechos com o dano
    scnCracks(o.id, w, h, lv);
  },
  'barrier-reinforced'(o, w, h, lv) {
    if (lv === 3) { // duas metades inclinadas
      g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2;
      g.save(); g.translate(-w * .22, 0); g.rotate(-.18); g.fillRect(-w * .28, -h / 2, w * .5, h); g.strokeRect(-w * .28, -h / 2, w * .5, h); g.restore();
      g.save(); g.translate(w * .24, h * .1); g.rotate(.22); g.fillRect(-w * .2, -h / 2, w * .4, h * .8); g.strokeRect(-w * .2, -h / 2, w * .4, h * .8); g.restore();
      for (let k = 0; k < 4; k++) g.fillRect((scnRand(o.id, k) - .5) * w * .8, (scnRand(o.id, k + 5) - .5) * h * 1.2, 4, 3); return;
    }
    g.fillStyle = '#3a4560'; g.strokeStyle = '#5a6a99'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w / 2 + 4, -h / 2); g.lineTo(w / 2 - 4, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.closePath(); g.fill(); g.stroke(); // base mais larga que o topo
    g.save(); g.beginPath(); g.rect(-w * .3, -h / 2 + 3, w * .6, h - 6); g.clip(); g.fillStyle = '#1a1f30'; g.fillRect(-w * .3, -h / 2, w * .6, h); g.fillStyle = '#d9a520'; g.globalAlpha = 1 - .25 * lv;
    for (let x = -w * .4; x < w * .4; x += 10) { g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 5, h / 2); g.lineTo(x + 5 + h * .6, -h / 2); g.lineTo(x + h * .6, -h / 2); g.closePath(); g.fill(); } g.restore(); // faixas diagonais de alerta
    g.fillStyle = '#7d8bb8'; for (const sx of [-1, 1]) g.fillRect(sx * (w / 2 - 6) - 1.5, -1.5, 3, 3);
    if (lv === 0) { g.fillStyle = '#3aa7d9'; for (const sx of [-1, 1]) g.fillRect(sx * (w / 2 - 12) - 1.5, -h / 2 + 2, 3, 2); }
    scnCracks(o.id, w, h, lv);
    if (lv === 2) { g.fillStyle = '#0a0f1c'; g.beginPath(); g.moveTo(w / 2 - 4, -h / 2); g.lineTo(w / 2 - 16, -h / 2); g.lineTo(w / 2 - 4, -h / 2 + 8); g.closePath(); g.fill(); }
  },
  'platform-damaged'(o, w, h, lv) {
    const cols = 4, rows = 3, tw = w / cols, th = h / rows, nh = [0, 2, 5][lv] || 0, hole = new Set(); g.fillStyle = '#161d30'; g.fillRect(-w / 2, -h / 2, w, h);
    for (let k = 0; k < nh; k++) hole.add(Math.floor(scnRand(o.id, k + 50) * cols * rows)); // índices repetidos são aceitos (menos buracos)
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const x = -w / 2 + c * tw, y = -h / 2 + r * th;
      if (hole.has(r * cols + c)) { g.fillStyle = '#05070d'; g.fillRect(x + 1, y + 1, tw - 2, th - 2); continue; }
      g.fillStyle = (r + c) & 1 ? '#2a3350' : '#263049'; g.fillRect(x + 1, y + 1, tw - 2, th - 2);
    }
    g.strokeStyle = '#46547f'; g.lineWidth = 3; g.strokeRect(-w / 2, -h / 2, w, h);
    g.fillStyle = '#3aa7d9'; for (let c = 0; c < cols; c++) { if (lv && scnRand(o.id, c + 70) < .3 * lv) continue; g.globalAlpha = .8; g.fillRect(-w / 2 + c * tw + 6, -h / 2 + 3, tw - 12, 2); } g.globalAlpha = 1; // luzes de borda
    g.fillStyle = '#7d8bb8'; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x * (w / 2 - 5) - 1.5, y * (h / 2 - 5) - 1.5, 3, 3);
    if (lv === 2) { g.strokeStyle = '#0a0f1c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-w * .4, -h / 2); g.lineTo(-w * .1, -h * .1); g.lineTo(w * .1, h * .1); g.lineTo(w * .35, h / 2); g.stroke(); }
  },
  'broken-grate'(o, w, h, lv) {
    g.fillStyle = '#05070d'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = '#46547f'; g.lineWidth = 2; g.strokeRect(-w / 2, -h / 2, w, h);
    const n = 8; g.strokeStyle = '#5a6a99'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + (i + .5) * w / n;
      if (lv && scnRand(o.id, i + 10) < (lv === 1 ? .25 : .5)) { const b = (scnRand(o.id, i + 20) - .5) * 8; g.moveTo(x, -h / 2); g.lineTo(x + b, -h * .2); g.moveTo(x, h / 2); g.lineTo(x - b, h * .25); } // barra rompida: restam pontas tortas
      else { g.moveTo(x, -h / 2); g.lineTo(x, h / 2); }
    }
    g.stroke(); g.strokeStyle = '#34406a'; g.lineWidth = 1.5; g.beginPath(); for (const y of [-h * .25, h * .25]) { g.moveTo(-w / 2, y); g.lineTo(w / 2, y); } g.stroke(); // travessas
  },
  'pipe'(o, w, h, lv) {
    const seg = (x0, x1, dy, ang) => { // trecho de tubo com realce no topo e sombra na base
      const L = x1 - x0; g.save(); g.translate((x0 + x1) / 2, dy); g.rotate(ang); g.fillStyle = '#3a4560'; g.fillRect(-L / 2, -h / 2, L, h);
      g.fillStyle = '#5a6a99'; g.fillRect(-L / 2, -h / 2 + 1, L, 2); g.fillStyle = '#1d2438'; g.fillRect(-L / 2, h / 2 - 3, L, 2); g.restore();
    };
    if (lv === 3) { // dois tocos deslocados, mancha e fragmentos
      g.fillStyle = '#05070d'; g.globalAlpha = .6; g.beginPath(); g.ellipse(0, h * .1, w * .14, h * .75, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      seg(-w / 2, -w * .12, -1, -.08); seg(w * .08, w / 2, 2, .1);
      g.fillStyle = '#34406a'; for (let k = 0; k < 4; k++) g.fillRect((scnRand(o.id, k) - .5) * w * .5, (scnRand(o.id, k + 5) - .5) * h * 1.6, 4, 3); return;
    }
    if (lv === 2) { g.fillStyle = '#05070d'; g.globalAlpha = .5; g.beginPath(); g.ellipse(0, h * .2, w * .1, h * .7, 0, 0, 7); g.fill(); g.globalAlpha = 1; seg(-w / 2, -w * .08, 0, 0); seg(w * .08, w / 2, 0, 0); g.fillStyle = '#0a0f1c'; g.fillRect(-w * .08, -h * .35, w * .16, h * .7); } // trecho rompido com vazamento
    else seg(-w / 2, w / 2, 0, 0);
    g.fillStyle = '#51628f'; for (const x of [-.46, -.2, .2, .46]) g.fillRect(x * w - 2, -h / 2 - 1.5, 4, h + 3); // flanges
    if (lv < 2) { g.fillStyle = '#3aa7d9'; g.globalAlpha = lv ? .5 : .9; g.fillRect(.2 * w + 4, -1.5, 3, 3); g.globalAlpha = 1; }
    if (lv) { g.fillStyle = '#6a3a1a66'; g.fillRect((scnRand(o.id, 20) - .5) * w * .6, -h / 2, 10, h * .7); scnCracks(o.id, w, h, lv); } // ferrugem e rachaduras
  },
  'cable'(o, w, h, lv) {
    const N = 16, COL = ['#c24a4a', '#3aa7d9', '#d9a520'];
    for (let j = 0; j < 3; j++) { // três cabos ondulados; fixos por objeto
      const yj = (j - 1) * h * .28, A = h * (.12 + .1 * scnRand(o.id, j)), ph = scnRand(o.id, j + 10) * 6, P = [];
      for (let i = 0; i <= N; i++) P.push([-w / 2 + i * w / N, yj + A * Math.sin(i * .55 + ph)]);
      const cut = lv === 2 || (lv === 1 && j === 1) ? 4 + Math.floor(scnRand(o.id, j + 20) * 6) : -1; // índice do início do corte
      for (const [wd, c] of [[5, '#05070d'], [3, COL[j]]]) {
        g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); let pen = false;
        for (let i = 0; i <= N; i++) { if (cut >= 0 && i > cut && i < cut + 3) { pen = false; continue; } pen ? g.lineTo(P[i][0], P[i][1]) : g.moveTo(P[i][0], P[i][1]); pen = true; }
        g.stroke();
      }
      g.fillStyle = '#51628f'; g.fillRect(-w / 2 - 2, yj - 3, 4, 6); g.fillRect(w / 2 - 2, yj - 3, 4, 6); // conectores
      if (cut >= 0) { g.fillStyle = '#ffb347'; for (const i of [cut, cut + 3]) { g.beginPath(); g.arc(P[i][0], P[i][1], 2, 0, 7); g.fill(); } } // pontas expostas com faísca
    }
    if (lv === 2) { g.fillStyle = '#05070d'; g.globalAlpha = .45; g.beginPath(); g.ellipse((scnRand(o.id, 30) - .5) * w * .4, 0, w * .12, h * .35, 0, 0, 7); g.fill(); g.globalAlpha = 1; } // chamuscado
  },
  'generator'(o, w, h, lv) {
    if (lv === 3) { // carcaça queimada: mancha, placa tombada, anel do ventilador torcido
      g.fillStyle = '#05070d'; g.globalAlpha = .7; g.beginPath(); g.ellipse(0, 0, w * .55, h * .6, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2; g.save(); g.rotate(.15); g.fillRect(-w * .45, -h * .35, w * .5, h * .55); g.strokeRect(-w * .45, -h * .35, w * .5, h * .55); g.restore();
      g.strokeStyle = '#4a2020'; g.lineWidth = 3; g.beginPath(); g.arc(w * .22, h * .05, h * .28, .4, 4.4); g.stroke();
      for (let k = 0; k < 5; k++) g.fillRect((scnRand(o.id, k) - .5) * w * 1.1, (scnRand(o.id, k + 5) - .5) * h, 4, 3); return;
    }
    g.fillStyle = '#2f3a58'; g.strokeStyle = '#51628f'; g.lineWidth = 2; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = '#1a1f30'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(-w / 2 + 4, -h * .3 + i * h * .15); g.lineTo(-w * .05, -h * .3 + i * h * .15); } g.stroke(); // grade de ventilação
    const fx0 = w * .22, fr = h * .3; g.fillStyle = '#1a1f30'; g.beginPath(); g.arc(fx0, 0, fr, 0, 7); g.fill(); g.strokeStyle = '#46547f'; g.lineWidth = 2; g.beginPath(); // ventilador
    for (let k = 0; k < (lv === 2 ? 2 : 4); k++) { const a = k * 1.57 + scnRand(o.id, 1); g.moveTo(fx0, 0); g.lineTo(fx0 + Math.cos(a) * fr * .9, Math.sin(a) * fr * .9); } g.stroke();
    g.fillStyle = '#d9a520cc'; for (let k = 0; k < 4; k++) g.fillRect(-w / 2 + 3 + k * 8, h / 2 - 5, 5, 3); // marcação de alerta
    g.fillStyle = lv === 0 ? '#3aa7d9' : lv === 1 ? '#d98a20' : '#5a2a2a'; g.fillRect(-w / 2 + 4, -h / 2 + 4, 5, 3); // indicador: normal, alerta, apagado
    if (lv) { g.fillStyle = '#05070d'; g.globalAlpha = .35; g.beginPath(); g.ellipse(-w * .1, -h * .1, w * .2, h * .2, 0, 0, 7); g.fill(); g.globalAlpha = 1; } // chamuscado
    scnCracks(o.id, w, h, lv);
    if (lv === 2) { g.fillStyle = '#ffb347'; for (let k = 0; k < 3; k++) g.fillRect((scnRand(o.id, k + 40) - .5) * w * .8, (scnRand(o.id, k + 50) - .5) * h * .8, 2, 2); } // faíscas paradas
  },
  'tower-disabled'(o, w, h, lv) {
    const r = w / 2;
    if (lv === 3) { // anel desabado: dois arcos, blocos soltos e núcleo apagado
      g.fillStyle = '#05070d'; g.globalAlpha = .7; g.beginPath(); g.ellipse(0, 0, r * 1.05, r * .95, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = '#34406a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r * .78, .4, 2.2); g.moveTo(Math.cos(3.3) * r * .78, Math.sin(3.3) * r * .78); g.arc(0, 0, r * .78, 3.3, 5); g.stroke();
      g.fillStyle = '#1d2438'; for (let k = 0; k < 7; k++) { const a = scnRand(o.id, k) * 6.28, d = r * (.3 + .6 * scnRand(o.id, k + 10)); g.fillRect(Math.cos(a) * d - 3, Math.sin(a) * d - 2, 6, 4); }
      g.fillStyle = '#0a0f1c'; g.beginPath(); g.arc(0, 0, r * .22, 0, 7); g.fill(); return;
    }
    g.fillStyle = '#2a3350'; g.strokeStyle = '#46547f'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); // base octogonal
    g.fillStyle = '#1f2840'; g.strokeStyle = '#34406a'; g.beginPath(); g.arc(0, 0, r * .62, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#12182a'; g.beginPath(); g.arc(0, 0, r * .34, 0, 7); g.fill(); g.strokeStyle = '#3aa7d9'; g.globalAlpha = [.35, .2, 0][lv]; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; // anel de energia quase apagado
    g.save(); g.rotate(lv === 2 ? .6 : .15); g.fillStyle = '#3a4560'; g.fillRect(0, -3, r * (lv === 2 ? .45 : .72), 6); g.restore(); // cano inerte, caído com o dano
    g.fillStyle = '#7d8bb8'; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(x * r * .72 - 1.5, y * r * .72 - 1.5, 3, 3);
    if (lv) { g.fillStyle = '#05070d'; g.globalAlpha = .35; g.beginPath(); g.ellipse(-r * .25, r * .2, r * .35, r * .25, 0, 0, 7); g.fill(); g.globalAlpha = 1; scnCracks(o.id, w, h, lv); }
    if (lv === 2) { g.fillStyle = '#0a0f1c'; g.beginPath(); g.moveTo(r * .5, -r * .85); g.lineTo(r * .92, -r * .45); g.lineTo(r * .95, -r * .2); g.lineTo(r * .6, -r * .5); g.closePath(); g.fill(); } // trecho rompido da borda
  },
  'cannon-damaged'(o, w, h, lv) {
    if (lv === 3) { // base tombada, cano solto no chão e fragmentos
      g.fillStyle = '#05070d'; g.globalAlpha = .6; g.beginPath(); g.ellipse(0, 0, w * .5, h * .6, 0, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2; g.save(); g.rotate(.1); g.fillRect(-w * .42, -h * .35, w * .45, h * .7); g.strokeRect(-w * .42, -h * .35, w * .45, h * .7); g.restore();
      g.save(); g.translate(w * .2, h * .25); g.rotate(.5); g.fillRect(-w * .3, -3, w * .6, 6); g.restore();
      for (let k = 0; k < 5; k++) g.fillRect((scnRand(o.id, k) - .5) * w, (scnRand(o.id, k + 5) - .5) * h, 4, 3); return;
    }
    g.fillStyle = '#2a3350'; g.strokeStyle = '#46547f'; g.lineWidth = 2; g.fillRect(-w * .42, -h / 2, w * .5, h); g.strokeRect(-w * .42, -h / 2, w * .5, h); // base e escudo
    g.fillStyle = '#d9a520cc'; for (let k = 0; k < 3; k++) g.fillRect(-w * .4 + k * 7, h / 2 - 5, 4, 3);
    g.fillStyle = '#1f2840'; g.beginPath(); g.arc(-w * .1, 0, h * .3, 0, 7); g.fill(); g.stroke();
    g.save(); g.translate(-w * .1, 0); g.rotate(-.12); g.fillStyle = '#3a4560';
    if (lv === 0) { g.fillRect(0, -3.5, w * .55, 7); g.fillStyle = '#51628f'; g.fillRect(w * .55 - 4, -5, 5, 10); } // cano com freio de boca
    else if (lv === 1) { g.fillRect(0, -3.5, w * .3, 7); g.translate(w * .3, 0); g.rotate(.22); g.fillRect(0, -3.5, w * .25, 7); g.fillStyle = '#51628f'; g.fillRect(w * .25 - 4, -5, 5, 10); } // cano torto
    else { g.fillRect(0, -3.5, w * .2, 7); g.fillStyle = '#0a0f1c'; g.beginPath(); g.moveTo(w * .2, -3.5); g.lineTo(w * .26, 0); g.lineTo(w * .2, 3.5); g.closePath(); g.fill(); } // cano partido
    g.restore();
    if (lv === 2) { g.fillStyle = '#3a4560'; g.save(); g.translate(w * .3, h * .3); g.rotate(.6); g.fillRect(-w * .14, -3, w * .28, 6); g.restore(); } // pedaço do cano caído
    if (lv === 0) { g.fillStyle = '#3aa7d9'; g.globalAlpha = .4; g.fillRect(-w * .38, -h / 2 + 3, 4, 3); g.globalAlpha = 1; }
    if (lv) { g.fillStyle = '#05070d'; g.globalAlpha = .35; g.beginPath(); g.ellipse(-w * .15, -h * .1, w * .18, h * .25, 0, 0, 7); g.fill(); g.globalAlpha = 1; scnCracks(o.id, w, h, lv); }
  },
  'crater'(o, w, h, lv) { // variações: 0 funda, 1 rasa, 2 cheia de entulho
    const rx = w * .46, ry = h * .44, poly = k => { g.beginPath(); for (let i = 0; i < 14; i++) { const a = i * 6.2832 / 14, j = .88 + .24 * scnRand(o.id, i + 3); i ? g.lineTo(Math.cos(a) * rx * k * j, Math.sin(a) * ry * k * j) : g.moveTo(Math.cos(a) * rx * k * j, Math.sin(a) * ry * k * j); } g.closePath(); };
    g.fillStyle = '#05070d'; g.globalAlpha = .35; g.beginPath(); g.ellipse(0, 0, rx * 1.15, ry * 1.15, 0, 0, 7); g.fill(); g.globalAlpha = 1; // halo chamuscado
    g.strokeStyle = '#0a0f1c'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 6; k++) { const a = scnRand(o.id, k + 30) * 6.28; g.moveTo(Math.cos(a) * rx, Math.sin(a) * ry); g.lineTo(Math.cos(a) * rx * 1.25, Math.sin(a) * ry * 1.25); } g.stroke(); // rachaduras no chão
    g.fillStyle = '#1d2438'; g.strokeStyle = '#34406a'; g.lineWidth = 2; poly(1); g.fill(); g.stroke(); // borda elevada
    g.fillStyle = lv === 0 ? '#05070d' : '#0f1424'; poly(lv === 0 ? .66 : .72); g.fill();
    if (lv === 0) { g.fillStyle = '#000'; poly(.36); g.fill(); }
    if (lv === 2) { g.fillStyle = '#3a4560'; for (let k = 0; k < 6; k++) { const a = scnRand(o.id, k + 50) * 6.28, d = .5 * (rx) * scnRand(o.id, k + 60); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d * .8); g.rotate(a); g.fillRect(-3, -2, 6, 4); g.restore(); } }
  },
  'bullet-marks'(o, w, h, lv) { // variações: 0 poucas marcas, 1 média, 2 muitas
    g.fillStyle = '#2a3350'; g.globalAlpha = .55; g.fillRect(-w / 2, -h / 2, w, h); g.globalAlpha = 1; g.strokeStyle = '#34406a'; g.lineWidth = 1; g.strokeRect(-w / 2, -h / 2, w, h); // chapa de fundo, para a marca ser visível sobre qualquer piso
    const n = [4, 8, 14][lv] || 4;
    for (let k = 0; k < n; k++) {
      const x = (scnRand(o.id, k) - .5) * w * .85, y = (scnRand(o.id, k + 30) - .5) * h * .8, r = 1.6 + scnRand(o.id, k + 60) * 1.2;
      g.fillStyle = '#0a0f1c'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#7d8bb8'; g.globalAlpha = .5; g.beginPath(); g.arc(x, y, r + 1.6, 0, 7); g.stroke(); g.globalAlpha = 1;
      g.strokeStyle = '#0a0f1c'; g.lineWidth = 1; g.beginPath(); for (let c = 0; c < 3; c++) { const a = scnRand(o.id, k * 3 + c + 90) * 6.28; g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r + 3 + scnRand(o.id, k + c + 120) * 3), y + Math.sin(a) * (r + 3 + scnRand(o.id, k + c + 120) * 3)); } g.stroke();
    }
  },
  'scrap-pile'(o, w, h, lv) { // variações: 0 pilha compacta, 1 espalhada, 2 pilha grande com engrenagens
    const n = [10, 8, 16][lv] || 10, sp = lv === 1 ? .9 : lv === 2 ? .7 : .45, C = ['#3a4560', '#51628f', '#6a3a1a', '#2d354d'];
    g.fillStyle = '#05070d'; g.globalAlpha = .4; g.beginPath(); g.ellipse(0, 2, w * (sp * .5 + .08), h * (sp * .5 + .08), 0, 0, 7); g.fill(); g.globalAlpha = 1;
    for (let k = 0; k < n; k++) { const x = (scnRand(o.id, k) - .5) * w * sp * 1.1, y = (scnRand(o.id, k + 20) - .5) * h * sp * 1.1, s = 5 + scnRand(o.id, k + 40) * 8; g.save(); g.translate(x, y); g.rotate(scnRand(o.id, k + 60) * 6.28); g.fillStyle = C[k % 4]; g.fillRect(-s / 2, -s / 3, s, s * .66); g.restore(); }
    if (lv === 2) { g.strokeStyle = '#51628f'; g.lineWidth = 2; for (let k = 0; k < 2; k++) { const x = (scnRand(o.id, k + 80) - .5) * w * .5, y = (scnRand(o.id, k + 90) - .5) * h * .5; g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke(); g.fillStyle = '#51628f'; for (let t = 0; t < 6; t++) g.fillRect(x + Math.cos(t * 1.05) * 5 - 1, y + Math.sin(t * 1.05) * 5 - 1, 2, 2); } } // engrenagens
  },
  'carcass'(o, w, h, lv) { // variações: 0 casco inteiro, 1 torre deslocada, 2 casco partido
    g.fillStyle = '#05070d'; g.globalAlpha = .5; g.beginPath(); g.ellipse(0, 0, w * .52, h * .55, 0, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = '#1a1f30'; for (const sy of [-1, 1]) g.fillRect(-w * .46, sy * h * .38 - h * .1, w * (lv === 2 && sy > 0 ? .5 : .92), h * .2); // esteiras
    g.fillStyle = '#2d354d'; g.strokeStyle = '#46547f'; g.lineWidth = 2;
    if (lv === 2) { g.save(); g.translate(-w * .06, 0); g.rotate(-.1); g.fillRect(-w * .4, -h * .3, w * .42, h * .6); g.strokeRect(-w * .4, -h * .3, w * .42, h * .6); g.restore(); g.save(); g.translate(w * .1, h * .06); g.rotate(.15); g.fillRect(0, -h * .3, w * .34, h * .6); g.strokeRect(0, -h * .3, w * .34, h * .6); g.restore(); }
    else { g.fillRect(-w * .4, -h * .3, w * .8, h * .6); g.strokeRect(-w * .4, -h * .3, w * .8, h * .6); }
    if (lv === 0) { g.fillStyle = '#3a4560'; g.beginPath(); g.arc(-w * .05, 0, h * .22, 0, 7); g.fill(); g.stroke(); g.fillRect(-w * .05, -2.5, w * .38, 5); }
    else if (lv === 1) { g.fillStyle = '#12182a'; g.beginPath(); g.arc(-w * .05, 0, h * .2, 0, 7); g.fill(); g.save(); g.translate(w * .26, h * .26); g.rotate(.5); g.fillStyle = '#3a4560'; g.beginPath(); g.arc(0, 0, h * .2, 0, 7); g.fill(); g.fillRect(0, -2.5, w * .25, 5); g.restore(); } // torre caída ao lado do encaixe
    if (lv) { g.fillStyle = '#05070d'; g.globalAlpha = .35; g.beginPath(); g.ellipse(w * .1, -h * .05, w * .2, h * .2, 0, 0, 7); g.fill(); g.globalAlpha = 1; scnCracks(o.id, w, h, lv); }
  },
  'robot-scrap'(o, w, h) {
    for (let k = 0; k < 7; k++) { // fragmentos variados e fixos por objeto
      const x = (scnRand(o.id, k) - .5) * w * .85, y = (scnRand(o.id, k + 20) - .5) * h * .85, a = scnRand(o.id, k + 40) * 6.28, s = 4 + scnRand(o.id, k + 60) * 7;
      g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = k % 3 ? '#3a4560' : '#51628f'; g.fillRect(-s / 2, -s / 3, s, s * .66);
      if (k === 2) { g.fillStyle = '#ff6b3566'; g.fillRect(-s / 4, -s / 6, s / 2, s / 3); } g.restore();
    }
  },
  'oil-stain'(o, w, h) {
    g.fillStyle = '#05070d'; g.globalAlpha = .75; g.beginPath(); g.ellipse(0, 0, w * .45, h * .42, 0, 0, 7); g.fill();
    g.globalAlpha = .35; g.strokeStyle = '#4a5a9a'; g.lineWidth = 2; g.beginPath(); g.arc(-w * .08, -h * .05, h * .22, 3.6, 5.2); g.stroke(); g.globalAlpha = 1;
  }
};
function drawScenery(list) {
  if (!list || !list.length) return;
  for (const o of list) {
    if (o.gone) continue; const d = CONTENT.scenery.def(o.type), f = d && SCN_DRAW[o.type]; if (!f) continue;
    g.save(); if (o.alpha < 1) g.globalAlpha = o.alpha; // o.alpha só existe no estado de partida (destroço em esmaecimento)
    g.translate(o.x * PX, o.y * PX); g.rotate(o.rot * Math.PI / 180); g.scale(o.scale, o.scale);
    f(o, d.size[0] * PX, d.size[1] * PX, SCN_LV[o.variant] || 0); g.restore();
  }
}
