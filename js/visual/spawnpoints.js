'use strict';
/* ---------- aparência do Ponto de geração: escotilha orbital ----------
   Vista de cima: anel de aço com marcas de alerta, abertura central com íris de 6 placas; aberta, mostra um túnel escuro (centro preto). Tudo opaco (sem transparência).
   Fechada em repouso (luzes pulsando); ao gerar um robô (W.hatchT[id], gravado por spawnUnit) a íris abre revelando o túnel
   e o robô emerge (ver drawUnit: u.emerge). Só aparência: nada aqui altera a simulação. */
const HATCH_R = 1.1, HATCH_OPEN = 0.25, HATCH_HOLD = 0.9, HATCH_CLOSE = 0.5, HATCH_RISE = 1.0; // raio (m) e tempos (s) de abrir, manter e fechar
/** Abertura da íris (0 = fechada, 1 = aberta) em função do tempo desde a última geração. */
const hatchOpenT = dur => Math.min(HATCH_OPEN, 0.4 * dur); // tempo de abertura (encurtado para esperas muito curtas); o robô só aparece depois dele
function hatchOpen(id) {
  const t0 = W.hatchT && W.hatchT[id]; if (t0 === undefined) return 0; const d = W.time - t0; if (d < 0) return 0;
  const dur = (W.hatchD && W.hatchD[id]) || HATCH_OPEN + HATCH_HOLD, o = hatchOpenT(dur); // W.hatchD: duração aberta (espera do robô, definida em spawnUnit)
  if (d < o) return d / o; if (d < dur) return 1; const e = (d - dur) / HATCH_CLOSE; return e < 1 ? 1 - e : 0;
}
function drawSpawnPoints() {
  for (const p of CONFIG.map.spawns || []) {
    const x = p.x * PX, y = p.y * PX, R = HATCH_R * PX, k = hatchOpen(p.id), col = p.link === 'none' || !TC[p.link] ? '#5fd8ff' : TC[p.link], pulse = 0.5 + 0.5 * Math.sin(W.time * 3 + x);
    g.save(); g.translate(x, y);
    g.beginPath(); g.arc(0, 0, R * 1.18, 0, 7); g.fillStyle = '#0b1020'; g.fill();                                              // sombra de assentamento
    g.beginPath(); g.arc(0, 0, R, 0, 7); g.fillStyle = '#1d2540'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = col; g.stroke();      // anel externo
    g.lineWidth = 3; g.strokeStyle = '#0b1020'; g.setLineDash([R * 0.28, R * 0.28]); g.beginPath(); g.arc(0, 0, R * 0.84, 0, 7); g.stroke(); g.setLineDash([]); // marcas de alerta
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.fillStyle = col; g.beginPath(); g.arc(Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, 1.4 + 1.2 * pulse * (i % 2 ? 1 : 0.6), 0, 7); g.fill(); } // luzes de status
    const ap = R * 0.62;
    g.beginPath(); g.arc(0, 0, ap, 0, 7); g.fillStyle = '#04060c'; g.fill();                                                        // abertura (vazio)
    if (k > 0) { const sh = ['#0f1730', '#0a1022', '#060a16', '#02030a', '#000']; sh.forEach((c, i) => { g.beginPath(); g.arc(0, 0, ap * (1 - i * 0.2) * (0.97 + 0.03 * Math.sin(W.time * 5 - i)), 0, 7); g.fillStyle = c; g.fill(); }); } // túnel opaco: anéis concêntricos cada vez mais escuros, centro preto
    g.save(); g.beginPath(); g.arc(0, 0, ap, 0, 7); g.clip();                                                                        // íris: 6 placas que recuam para a borda
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, m = a + Math.PI / 6, off = k * ap * 0.95, ox = Math.cos(m) * off, oy = Math.sin(m) * off;
      g.beginPath(); g.moveTo(ox, oy); g.lineTo(ox + Math.cos(a) * ap * 1.5, oy + Math.sin(a) * ap * 1.5); g.lineTo(ox + Math.cos(a + Math.PI / 3) * ap * 1.5, oy + Math.sin(a + Math.PI / 3) * ap * 1.5); g.closePath();
      g.fillStyle = i % 2 ? '#2f3a5e' : '#39456b'; g.fill(); g.lineWidth = 1; g.strokeStyle = '#0b1020'; g.stroke();
    }
    g.restore();
    g.beginPath(); g.arc(0, 0, ap, 0, 7); g.lineWidth = 1.5; g.strokeStyle = col; g.stroke();                                       // aro da abertura
    g.restore();
  }
}
