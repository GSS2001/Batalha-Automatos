'use strict';
/* ---------- desenho da arena ---------- */
function draw() {
  const { w, h } = CONFIG.arena; CAM.begin(); // js/ui/camera.js: avança a câmera, limpa o quadro, desenha exterior e moldura e ativa a transformação mundo→tela
  drawFloor(w, h); // piso metálico, linhas luminosas e sombra interna (js/visual/arena-floor.js); a borda é desenhada por CAM.begin
  drawObstacles(CONFIG.obstacles, W.openObs); // obstáculos futuristas com aparência intacto/danificado/destruído (js/visual/obstacles.js)
  TEAMS.forEach(t => { const T = W.towers[t], R = TCFG(t).repairRadius * PX; g.beginPath(); g.arc(T.x * PX, T.y * PX, R, 0, 7); g.fillStyle = TC[t] + '14'; g.fill(); g.setLineDash([5, 5]); g.strokeStyle = TC[t] + '66'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); });
  for (const p of CONFIG.map.heals || []) { // pontos de restauração de vida: área tracejada verde (anel na cor do time quando restrito) com cruz pulsante
    const x = p.x * PX, y = p.y * PX, R = p.r * PX, a = Math.min(R * 0.45, 9), k = 0.5 + 0.5 * Math.sin(W.time * 3);
    g.beginPath(); g.arc(x, y, R, 0, 7); g.fillStyle = '#4cd37b18'; g.fill(); g.setLineDash([4, 4]); g.strokeStyle = p.team === 'any' ? '#4cd37b99' : TC[p.team] + 'aa'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]);
    g.globalAlpha = 0.6 + 0.4 * k; g.fillStyle = '#4cd37b'; g.fillRect(x - a, y - a / 3, 2 * a, 2 * a / 3); g.fillRect(x - a / 3, y - a, 2 * a / 3, 2 * a); g.globalAlpha = 1; }
  drawSpawnPoints(); // escotilhas dos pontos de geração (js/visual/spawnpoints.js), no chão
  drawScenery(W.props || CONFIG.map.props); // objetos do cenário (js/visual/scenery.js), sob torres e unidades
  for (const f of W.fx) if (FXGROUND[f.type]) drawFx(f); g.globalAlpha = 1; // marcas de chão (explosão, destroços, tiros): sob torres e unidades; drawFx altera a opacidade global
  TEAMS.forEach(t => drawTower(t, W.towers[t])); // js/visual/towers.js
  DEV_HOST.runDraw();
  if (selUnit && selUnit.alive) AREAS.draw(selUnit); // áreas de alcance e caminho do robô selecionado (js/visual/unit-areas.js), sob as unidades
  for (const u of W.units) drawUnit(u);
  if (selUnit && selUnit.alive) { g.strokeStyle = '#ffe14d'; g.lineWidth = 2; g.beginPath(); g.arc(selUnit.x * PX, selUnit.y * PX, 15, 0, 7); g.stroke(); const t = selUnit.target; if (t && t.alive && AREAS.isOn('tgt')) { g.setLineDash([3, 3]); g.strokeStyle = '#ffe14d99'; g.beginPath(); g.moveTo(selUnit.x * PX, selUnit.y * PX); g.lineTo(t.x * PX, t.y * PX); g.stroke(); g.setLineDash([]); } }
  drawTrails(); // rastro semitransparente atrás do corpo do projétil
  for (const p of W.projs) drawProjectile(p); // corpo do projétil por tipo (js/visual/projectiles.js)
  for (const f of W.fx) if (!FXGROUND[f.type]) drawFx(f);
  CAM.end();
}
