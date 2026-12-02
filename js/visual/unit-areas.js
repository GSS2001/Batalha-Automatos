'use strict';
/* ---------- áreas de alcance e caminho do robô selecionado ----------
   Disponível para todos os jogadores (modo normal e Modo Desenvolvedor). Cada área tem cor própria, usada no desenho da arena
   e no texto do Inspetor, e um botão de ativar/desativar (padrão: ligado; preferência guardada no navegador).
   Áreas "de bloco" só existem quando o bloco correspondente está no programa que o robô executa; as distâncias são medidas
   a partir da borda do robô (como nas condições do jogo), por isso o círculo soma o raio do corpo.
   O programa do adversário só é revelado com o Modo Desenvolvedor (mesma regra do editor de IA). */
const AREAS = (() => {
  const KEY = 'batalha-automatos.areas.v1'; let on = {};
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') on = o; } catch (e) { }
  const isOn = id => on[id] !== false, set = (id, v) => { on[id] = !!v; try { localStorage.setItem(KEY, JSON.stringify(on)); } catch (e) { } };
  const rel = u => u.team === 'player' || enemyEditable();
  /** Áreas de bloco: type = tipo do bloco; val = parâmetro de distância (m) ou null se não se aplica com a configuração atual do bloco. */
  const BLK = [
    { id: 'threat', type: 'threat', label: 'Raio de ameaça', color: '#ff9f43', k: 'r', val: p => p.r },
    { id: 'selSearch', type: 'select', label: 'Raio de busca (seleção)', color: '#ffd24d', k: 'r', val: p => p.r > 0 ? p.r : null },
    { id: 'moveDet', type: 'moveEnemy', label: 'Detecção ao ir até o inimigo', color: '#c77dff', k: 'det', val: p => p.pref === 'cur' ? null : p.det },
    { id: 'moveMin', type: 'moveEnemy', label: 'Distância mínima do inimigo', color: '#ff6bd6', k: 'dmin', val: p => p.dmin > 0 ? p.dmin : null },
    { id: 'keep', type: 'keepDist', label: 'Manter distância', color: '#4cd37b', k: 'd', val: p => p.d },
    { id: 'retreat', type: 'retreat', label: 'Distância de recuo', color: '#ffb86b', k: 'd', val: p => p.d },
    { id: 'avoid', type: 'avoid', label: 'Distância de obstáculos', color: '#8aa0c8', k: 'd', val: p => p.d },
    { id: 'distCond', type: 'dist', label: 'Condição de distância', color: '#2ed3c6', k: 'v', val: p => p.bands === undefined || p.bands === DB.LEGACY ? p.v : null },
    { id: 'cnt', type: 'enemiesCnt', label: 'Raio de contagem de inimigos', color: '#e0e06a', k: 'r', val: p => p.region === 'unit' ? p.r : null },
    { id: 'selAlly', type: 'selectAlly', label: 'Busca de aliado', color: '#38bdf8', k: 'r', val: p => p.r > 0 ? p.r : null },
    { id: 'folAlly', type: 'followAlly', label: 'Distância ao seguir aliado', color: '#60a5fa', k: 'd', val: p => p.d },
    { id: 'protAlly', type: 'protectAlly', label: 'Distância à frente do aliado', color: '#93c5fd', k: 'd', val: p => p.d },
    { id: 'cntAlly', type: 'alliesCnt', label: 'Raio de contagem de aliados', color: '#a78bfa', k: 'r', val: p => p.r }
  ];
  /** Linhas exibidas para a unidade: { id, label, color, r (m, da borda), node?, k? , kind: 'area'|'path'|'line', text }. */
  /** Bloco do programa ATUAL da classe (PROGS) correspondente ao do robô; null se foi removido/alterado (então não há edição). */
  const curNode = (u, id, type) => { const P = PROGS[u.team] && PROGS[u.team][u.cls], n = P && P.nodes.find(x => x.id === id && x.type === type); return n || null; };
  function list(u) {
    const o = [], c = u.cfg; if (!u || !u.alive) return o;
    o.push({ id: 'wpn', kind: 'area', label: 'Alcance da arma', color: '#ff5a5a', r: c.range });
    const vr = { id: 'vis', kind: 'area', label: 'Visão', color: '#38bdf8', r: effVision(u), style: 'solid' };
    const pr = { id: 'perc', kind: 'area', label: 'Percepção', color: '#818cf8', r: effPerception(u), style: 'dashed' };
    if (rel(u) && u.ag.prog) {
      const dn = Object.values(u.ag.prog.nodes).find(n => n.type === 'detected'), cn = dn && curNode(u, dn.id, 'detected');
      if (cn) {
        if (cn.p.mode === 'seen') Object.assign(vr, { node: dn.id, k: 'vis', type: 'detected', cur: cn.p.vis });
        else Object.assign(pr, { node: dn.id, k: 'vis', type: 'detected', cur: cn.p.vis });
      }
    }
    o.push(vr);
    o.push(pr);
    if (rel(u) && u.ag.prog) for (const d of BLK) for (const nd of Object.values(u.ag.prog.nodes)) if (nd.type === d.type) { const v = d.val(nd.p); if (v !== null && v !== undefined && isFinite(v)) { const cn = curNode(u, nd.id, d.type); o.push({ id: d.id, kind: 'area', label: d.label, color: d.color, r: v, node: nd.id, k: d.k, type: d.type, cur: cn ? cn.p[d.k] : undefined, op: d.type === 'dist' ? nd.p.op : null }); } }
    const pl = pathLen(u); o.push({ id: 'path', kind: 'path', label: 'Caminho a seguir', color: '#7dffb0', text: pl > 0 ? pl.toFixed(1) + ' m' : 'parado' });
    o.push({ id: 'tgt', kind: 'line', label: 'Linha até o alvo', color: '#ffe14d', text: u.target && u.target.alive ? Math.max(0, edgeDist(u, u.target)).toFixed(1) + ' m' : 'sem alvo' });
    o.push({ id: 'allyTgt', kind: 'line', label: 'Linha até o aliado', color: '#38bdf8', text: u.allyTarget && u.allyTarget.alive ? Math.max(0, edgeDist(u, u.allyTarget)).toFixed(1) + ' m' : 'sem aliado' });
    return o;
  }
  const pathPts = u => u.path && u.path.length ? u.path : null;
  function pathLen(u) { const p = pathPts(u); if (!p) return 0; let L = 0, x = u.x, y = u.y; for (const q of p) { L += Math.hypot(q.x - x, q.y - y); x = q.x; y = q.y; } return L; }
  /** Desenho sob as unidades: círculos pontilhados de cada área ligada e o caminho da rota atual. */
  function draw(u) {
    if (!u || !u.alive) return; g.save();
    for (const a of list(u)) { if (a.kind !== 'area' || !isOn(a.id)) continue; const R = (a.r + u.radius) * PX;
      g.beginPath(); g.arc(u.x * PX, u.y * PX, R, 0, 7); g.fillStyle = a.color + '12'; g.fill();
      if (a.id === 'vis' || a.style === 'solid') { g.setLineDash([]); g.strokeStyle = a.color + 'dd'; g.lineWidth = 1.5; }
      else { g.setLineDash([6, 5]); g.strokeStyle = a.color + 'cc'; g.lineWidth = 1.5; }
      g.stroke(); g.setLineDash([]);
      if (a.id === 'vis' || a.id === 'perc') {
        g.save(); g.font = '10px sans-serif'; g.fillStyle = a.color;
        g.fillText(a.label, u.x * PX + R + 4, u.y * PX + (a.id === 'vis' ? -3 : 9)); g.restore();
      }
    }
    const p = isOn('path') && pathPts(u);
    if (p) { g.strokeStyle = '#7dffb0cc'; g.lineWidth = 2; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(u.x * PX, u.y * PX); for (const q of p) g.lineTo(q.x * PX, q.y * PX); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#7dffb0'; for (const q of p) { g.beginPath(); g.arc(q.x * PX, q.y * PX, 3, 0, 7); g.fill(); } }
    if (isOn('tgt') && u.target && u.target.alive) {
      g.strokeStyle = '#ffe14daa'; g.lineWidth = 1.5; g.setLineDash([4, 4]);
      g.beginPath(); g.moveTo(u.x * PX, u.y * PX); g.lineTo(u.target.x * PX, u.target.y * PX); g.stroke(); g.setLineDash([]);
    }
    if (isOn('allyTgt') && u.allyTarget && u.allyTarget.alive) {
      g.strokeStyle = '#38bdf8aa'; g.lineWidth = 1.5; g.setLineDash([3, 3]);
      g.beginPath(); g.moveTo(u.x * PX, u.y * PX); g.lineTo(u.allyTarget.x * PX, u.allyTarget.y * PX); g.stroke(); g.setLineDash([]);
    }
    g.restore();
  }
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const fmt = v => String(Math.round(v * 100) / 100).replace('.', ',');
  /** Campo editável abaixo da informação: grava no parâmetro do bloco do fluxograma (mesma regra do painel de propriedades do editor). Só com o bloco presente no programa atual. */
  function editHTML(u, a) {
    if (a.cur === undefined || !a.node || !a.k) return '';
    const nodeObj = PROGS[u.team] && PROGS[u.team][u.cls] && PROGS[u.team][u.cls].nodes.find(x => x.id === a.node);
    let sp = (BLOCKS[a.type].params || []).find(s => s.k === a.k); if (!sp) return '';
    if (typeof resolveParamSpec === 'function') sp = resolveParamSpec(sp, nodeObj, u.cls);
    const stale = u.team === 'player' ? Math.abs(a.cur - a.r) > 1e-9 : false, note = stale ? ' <small class="iapend">pendente: use "Atualizar programa"</small>' : (u.team === 'enemy' ? ' <small class="iapend">vale para novos robôs</small>' : '');
    return `<div class="iae"><label>Parâmetro do bloco #${a.node} (${esc(sp.l)})<input type="number" data-aparam="1" data-team="${u.team}" data-cls="${u.cls}" data-node="${a.node}" data-k="${a.k}" min="${sp.min}" max="${sp.max}" step="${sp.step}" value="${a.cur}"></label>${note}</div>`;
  }
  /** Grava o valor no bloco como se fosse editado no editor: mesmo caminho (applyParam → versão, salvamento automático e atualização do editor). Estado do editor (programa aberto, desfazer, seleção) é restaurado. */
  function setParam(el) {
    const team = el.dataset.team, cls = el.dataset.cls; if (team === 'enemy' && !enemyEditable()) return false;
    const node = PROGS[team] && PROGS[team][cls] && PROGS[team][cls].nodes.find(n => n.id === +el.dataset.node);
    if (!node || !BLOCKS[node.type]) return false;
    let s = (BLOCKS[node.type].params || []).find(x => x.k === el.dataset.k); let v = parseFloat(el.value);
    if (!s || !isFinite(v)) return false;
    if (typeof resolveParamSpec === 'function') s = resolveParamSpec(s, node, cls);
    v = clamp(v, s.min, s.max);
    const keep = { team: ed.team, key: ed.key, undo: ed.undo, redo: ed.redo, sel: ed.sel, edgeSel: ed.edgeSel, multi: ed.multi, area: ed.area, pk: ed.pk };
    ed.team = team; ed.key = cls; ed.undo = []; ed.redo = []; ed.sel = new Set(); ed.selEdge = null; ed.pk = team + ':' + cls; // pk: evita que a troca temporária de programa encerre a seleção múltipla do editor
    try { applyParam(+el.dataset.node, el.dataset.k, v); } finally { Object.assign(ed, { team: keep.team, key: keep.key, undo: keep.undo, redo: keep.redo, sel: keep.sel, edgeSel: keep.edgeSel, multi: keep.multi, area: keep.area, pk: keep.pk }); }
    return true;
  }
  /** Bloco "Áreas e caminhos" do Inspetor: botão de ativar, nome na cor da área e o valor (em metros). */
  function html(u) {
    const rows = list(u).map(a => {
      const val = a.kind === 'area' ? `${a.op ? a.op + ' ' : ''}${fmt(a.r)} m` : a.text, nm = esc(a.label) + (a.node ? ` <small>#${a.node}</small>` : '');
      return `<div class="iar"><label class="ial" style="--ac:${a.color}"><input type="checkbox" data-area="${a.id}" ${isOn(a.id) ? 'checked' : ''}><i></i><span style="color:${a.color}">${nm}</span></label><b>${val}</b></div>${editHTML(u, a)}`; }).join('');
    return `<div class="iareas"><div class="iah">Áreas e caminhos</div>${rows}</div>`;
  }
  return { isOn, set, list, draw, html, setParam };
})();
