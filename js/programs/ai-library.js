'use strict';
/* ===================== BIBLIOTECA DE IAs PADRÃO =====================
   Armazena os 5 níveis de inteligência (1 Básico .. 5 Elite) para cada classe
   de robô e para a Torre (produção e defesa), com:
     - Originais de fábrica imutáveis gerados em código (referência segura);
     - Sobreposições personalizadas salvas em content/ai-library/<classe>.js e localStorage;
     - Camada de compatibilidade tolerante a blocos/parâmetros alterados ou removidos;
     - Resumo estrutural e clonagem independente para Editor, Níveis e Exportação. */
const AI_LIBRARY = (() => {
  const STORAGE_KEY = 'batalha-automatos.ailib.v1';
  const SCHEMA_VERSION = 1;
  const LEVELS = [1, 2, 3, 4, 5];
  const KEYS = ['sword', 'shield', 'shotgun', 'gun', 'sniper', 'devastator', 'tower', 'towerGun'];

  const LEVEL_META = {
    1: { id: 1, name: 'Básico', short: 'Nível 1 — Básico', desc: 'Mantém exatamente a IA padrão clássica de referência do jogo.' },
    2: { id: 2, name: 'Intermediário', short: 'Nível 2 — Intermediário', desc: 'Monitora vida baixa, busca ponto de restauração com fallback para base e evita combate desfavorável.' },
    3: { id: 3, name: 'Avançado', short: 'Nível 3 — Avançado', desc: 'Prioriza alvos frágeis/feridos, apoia o alvo de aliados, controla distância e evita perseguições ruins.' },
    4: { id: 4, name: 'Especialista', short: 'Nível 4 — Especialista', desc: 'Coordena ações em equipe, protege aliados sob ataque, evita aglomeração no mesmo alvo e adapta postura.' },
    5: { id: 5, name: 'Elite', short: 'Nível 5 — Elite', desc: 'Analisa classes inimigas, ameaça, movimento e situação da base com paradas compostas e contra-jogo completo.' }
  };

  const ENTITY_META = {
    sword:      { key: 'sword',      ctx: 'robot', name: 'Gladiador',        role: 'Combatente corpo a corpo ágil e flanqueador' },
    shield:     { key: 'shield',     ctx: 'robot', name: 'Espartano',        role: 'Linha de frente com escudo e postura defensiva' },
    shotgun:    { key: 'shotgun',    ctx: 'robot', name: 'Centurião',        role: 'Rajada de curto/médio alcance de alto impacto' },
    gun:        { key: 'gun',        ctx: 'robot', name: 'Mosqueteiro',      role: 'Atirador versátil de médio alcance e kiting' },
    sniper:     { key: 'sniper',     ctx: 'robot', name: 'Apolo',            role: 'Atirador de alcance extremo e vida frágil' },
    devastator: { key: 'devastator', ctx: 'robot', name: 'Devastador',       role: 'Artilharia pesada em área contra grupos e torres' },
    tower:      { key: 'tower',      ctx: 'tower', name: 'Torre — produção', role: 'Gerenciamento de recursos e fila de produção' },
    towerGun:   { key: 'towerGun',   ctx: 'tower', name: 'Torre — defesa',   role: 'Detecção perimetral e canhão defensivo' }
  };

  const clone = o => JSON.parse(JSON.stringify(o));
  const listeners = new Set();
  const emit = () => listeners.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  const fp = o => JSON.stringify(o, (k, v) => k === 'version' ? undefined : v);

  /* ---- Auxiliar de construção de fluxogramas válidos ---- */
  function mkProg(team, key, nodesSpec, edgesSpec) {
    const p = build(team, key, nodesSpec, edgesSpec);
    p.version = 1;
    let maxN = 1;
    p.nodes.forEach(n => { const m = /^n(\d+)$/.exec(n.id); if (m) maxN = Math.max(maxN, +m[1] + 1); });
    p.nextId = maxN;
    return p;
  }
  const stp = (c, p, g, neg) => {
    const o = stopMk(c, p, g);
    if (neg) o.neg = true;
    return o;
  };
  const sp = (id, cls, variant, mode) => [id, 'spawn', { cls, variant: variant || 'pistol', mode: mode || 'wait', pos: 'tower', spot: 'any' }];

  /* =========================================================================
     40 PROGRAMAÇÕES ORIGINAIS DE FÁBRICA (8 ENTIDADES × 5 NÍVEIS)
     Cada fluxo usa apenas blocos, limites e condições reais da classe/torre,
     garantindo zero ciclos sem ação/espera e ambas saídas conectadas (> e ~).
     ========================================================================= */
  /** Adiciona módulo inteligente de recuperação e contra-ataque:
      - Evita recuar quando o inimigo alvo está quase morto (tgtFinishPct) ou colado (closeThreatR);
      - Compara distância entre Ponto de Restauração e Base (healCloser) e evita voltar à base se já perto da Torre inimiga (enTowerDist);
      - Interrompe recuperação (goHeal, goBase, waitRecover) ao sofrer ataque (underAttack), contra-atacando ('attackingMe') ou fugindo para outro lugar quando crítico. */
  function withSmartRecovery(key, opts) {
    const lowPct = opts.lowPct, critPct = opts.critPct, tgtFinishPct = opts.tgtFinishPct;
    const isClose = key === 'sword' || key === 'shield' || key === 'shotgun';
    const closeR = opts.closeR ?? (isClose ? 2.2 : key === 'gun' ? 4.5 : key === 'devastator' ? 5.5 : 7.5);
    const healOk = opts.healOk ?? 85, recTarget = opts.recTarget ?? 92;
    const enTowerDist = opts.enTowerDist ?? 14;
    const retDist = opts.retDist ?? (key === 'sniper' ? 12 : key === 'devastator' ? 9 : 7);
    const wrStops = [stp('underAttack')];
    if (opts.wrTowerDanger) wrStops.push(stp('towerDanger', { which: 'own', unit: 'pct', op: '<', v: opts.wrTowerDanger }, 'or'));

    const N = [
      ['lo', 'hpPct', { who: 'self', op: '<', v: lowPct }],
      ['tk', 'hpPct', { who: 'target', op: '<=', v: tgtFinishPct }],
      ['cl', 'threat', { r: closeR }],
      ['hc', 'compare', { src: 'healCloser', op: '==', v: 1 }],
      ['et', 'compare', { src: 'enemyTowerDist', op: '<', v: enTowerDist }],
      ['thR', 'threat', { r: key === 'sniper' ? 8 : 5 }],
      ['ua0', 'underAttack'],
      ['ret', 'retreat', { d: retDist, stops: [stp('noAttack', { s: 2.1 })] }],
      ['uaR', 'underAttack'],
      ['hc2', 'compare', { src: 'healCloser', op: '==', v: 1 }],
      ['gh', 'goHeal', { stop: 0.5, none: 'skip', stops: [stp('hpPct', { who: 'self', op: '>=', v: healOk }), stp('underAttack', {}, 'or')] }],
      ['gb', 'goBase', { stops: [stp('hpPct', { who: 'self', op: '>=', v: healOk }), stp('underAttack', {}, 'or')] }],
      ['gbF', 'goBase', { stops: [stp('hpPct', { who: 'self', op: '>=', v: healOk })] }],
      ['wr', 'waitRecover', { v: recTarget, stops: wrStops }],
      ['rOk', 'hpPct', { who: 'self', op: '>=', v: healOk }],
      ['rCr', 'hpPct', { who: 'self', op: '<', v: critPct }],
      ['rEsc', 'retreat', { d: Math.max(16, retDist + 6), stops: [stp('noAttack', { s: 2.1 })] }],
      ['rUa', 'underAttack'],
      ['selA', 'select', { crit: 'attackingMe', kind: 'all', r: 0 }],
      ['selC', 'select', { crit: 'nearest', kind: 'all', r: 0 }],
      ['rgC', 'inRange'],
      ['atC', 'attack', { hits: key === 'gun' || key === 'sword' || key === 'shield' ? 2 : 1 }],
      ['meC', 'moveEnemy', { pref: 'cur', det: 0, dmin: 0 }],
      ['adC', 'advance', { stops: [stp('sight')] }]
    ];
    const combatEntry = opts.combatEntry;
    const E = [
      'lo?tk', 'tk?rgC', 'tk!cl',
      'cl?rCr',
      'cl!hc', 'hc?gh', 'hc!et',
      'et?selC', 'et!thR',
      'thR?ret', 'thR!ua0', 'ua0?ret', 'ua0!gb',
      'ret>uaR', 'ret~hc2', 'uaR?rCr', 'uaR!hc2',
      'hc2?gh', 'hc2!gb',
      'gh>wr', 'gh~rOk', 'gb>wr', 'gb~rOk', 'gbF>wr', 'gbF~rOk',
      `wr>${combatEntry}`, 'wr~rOk',
      `rOk?${combatEntry}`, 'rOk!rCr',
      'rCr?rEsc', 'rCr!selA',
      'rEsc>rUa', 'rEsc~hc', 'rUa?gbF', 'rUa!hc',
      'selA?rgC', 'selA!selC', 'selC?rgC', 'selC!adC', 'adC>meC', 'adC~lo',
      'rgC?atC', 'rgC!meC', 'meC>atC',
      `lo!${combatEntry}`
    ];
    return { N, E };
  }

  function buildRobotFactory(team, key, level) {
    if (level === 1) return defaultProg(team, key);

    const lowPct = key === 'sniper' ? 52 : key === 'devastator' ? 42 : key === 'shield' ? 32 : key === 'gun' ? 38 : 36;
    const critPct = key === 'sniper' ? 36 : key === 'devastator' ? 28 : key === 'gun' ? 24 : key === 'shotgun' ? 22 : 18;
    const finishStop = (hpThresh, tgtThresh) => [
      stp('hpPct', { who: 'self', op: '<', v: hpThresh }),
      stp('hpPct', { who: 'target', op: '<=', v: tgtThresh }, 'and', true)
    ];

    // ---- NÍVEL 2: INTERMEDIÁRIO ----
    if (level === 2) {
      const rec = withSmartRecovery(key, {
        lowPct, critPct, tgtFinishPct: 25, healOk: 85, recTarget: 90, enTowerDist: 13, combatEntry: 'fa'
      });
      const N = [
        ['s', 'start'],
        ...rec.N,
        ['fa', 'focusAllyTarget', { who: 'any', r: 0 }],
        ['sel', 'select', { crit: key === 'sniper' ? 'bestRange' : key === 'devastator' ? 'danger' : 'nearest', kind: 'all', r: 0 }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: 1, stops: finishStop(critPct, 25) }],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: key === 'shotgun' ? 2.5 : key === 'gun' ? 5 : 0, stops: finishStop(lowPct, 25) }],
        ['ad', 'advance', { stops: [stp(key === 'sniper' || key === 'devastator' ? 'reach' : 'sight'), stp('hpPct', { who: 'self', op: '<', v: lowPct }, 'or')] }]
      ];
      let E = [
        's>lo', ...rec.E,
        'fa!sel', 'sel!ad', 'rg!me', 'me>at', 'me~lo', 'at>lo', 'at~lo', 'ad>me', 'ad~lo'
      ];
      if (key === 'shield') {
        N.push(['sh', 'shPct', { who: 'self', op: '<', v: 45 }], ['df', 'defend', { s: 1.8, stops: [stp('enemyDead')] }]);
        E = E.concat(['fa?rg', 'sel?rg', 'rg?sh', 'sh?df', 'df>at', 'df~at', 'sh!at']);
      } else if (key === 'sniper' || key === 'devastator') {
        const kdDist = key === 'sniper' ? 10 : 7.5;
        N.push(['nr', 'dist', { bands: DB.CURTO }], ['kd', 'keepDist', { d: kdDist, s: 0.7, stops: [stp('enemyDead'), stp('hpPct', { who: 'self', op: '<', v: critPct }, 'or')] }]);
        E = E.concat(['fa?nr', 'sel?nr', 'nr?kd', 'kd>rg', 'kd~lo', 'nr!rg', 'rg?at']);
      } else {
        E = E.concat(['fa?rg', 'sel?rg', 'rg?at']);
      }
      return mkProg(team, key, N, E);
    }

    // ---- NÍVEL 3: AVANÇADO ----
    if (level === 3) {
      const avDist = key === 'sniper' ? 1.4 : key === 'devastator' ? 1.2 : 0.9;
      const isMelee = key === 'sword' || key === 'shield';
      const tgtFin = 28;
      const rec = withSmartRecovery(key, {
        lowPct, critPct, tgtFinishPct: tgtFin, healOk: 87, recTarget: 92, enTowerDist: 14, combatEntry: 'selL'
      });
      const meStops = isMelee
        ? [...finishStop(lowPct, tgtFin), stp('enemiesCnt', { region: 'unit', r: 4, op: '>=', v: 3 }, 'or')]
        : key === 'shotgun'
          ? finishStop(lowPct, tgtFin)
          : [...finishStop(lowPct, tgtFin), stp('threat', { r: 3 }, 'or')];
      const N = [
        ['s', 'start'],
        ['av', 'avoid', { d: avDist }],
        ...rec.N,
        ['selL', 'select', { crit: key === 'shield' ? 'towerThreat' : (key === 'sniper' ? 'fragile' : 'lowHp'), kind: 'robots', r: 0 }],
        ['fa', 'focusAllyTarget', { who: 'any', r: 0 }],
        ['selF', 'select', { crit: key === 'sniper' ? 'bestRange' : key === 'devastator' ? 'danger' : 'nearest', kind: 'all', r: 0 }],
        ['er', 'enemyRetreat'],
        ['ec', 'enemiesCnt', { region: 'unit', r: isMelee ? 6 : 8, op: '>=', v: 3 }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: 2, stops: finishStop(critPct, tgtFin) }],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: key === 'shotgun' ? 2.4 : key === 'gun' ? 5.5 : key === 'devastator' ? 7.5 : key === 'sniper' ? 12 : 0, stops: meStops }],
        ['wHold', 'wait', { s: 0.3 }],
        ['ad', 'advance', { stops: [stp(key === 'sniper' || key === 'devastator' ? 'reach' : 'sight'), stp('hpPct', { who: 'self', op: '<', v: lowPct }, 'or')] }]
      ];
      let E = [
        's>av', 'av>lo', ...rec.E,
        'selL!fa', 'fa!selF', 'selF!ad',
        'at~rCr', 'rg!er', 'er?ec', 'ec?wHold', 'wHold>lo', 'ec!me', 'er!me', 'me>at', 'me~lo', 'ad>me', 'ad~lo'
      ];
      if (key === 'shield') {
        N.push(['sh', 'shPct', { who: 'self', op: '<', v: 55 }], ['df', 'defend', { s: 1.8, stops: [stp('enemyDead'), stp('shPct', { who: 'self', op: '>=', v: 85 }, 'or')] }]);
        E = E.concat(['selL?rg', 'fa?rg', 'selF?rg', 'rg?sh', 'sh?df', 'df>at', 'df~at', 'sh!at', 'at>lo']);
      } else if (key === 'sniper' || key === 'devastator' || key === 'gun') {
        const kdDist = key === 'sniper' ? 12.5 : key === 'devastator' ? 8.5 : 5.5;
        N.push(['nr', 'dist', { bands: key === 'gun' ? DB.CURTO : (DB.CURTO | DB.MEDIO) }], ['kd', 'keepDist', { d: kdDist, s: 0.7, stops: [stp('enemyDead'), ...finishStop(critPct, tgtFin).map((x, idx) => idx === 0 ? Object.assign({}, x, { g: 'or' }) : x)] }]);
        E = E.concat(['selL?nr', 'fa?nr', 'selF?nr', 'nr?kd', 'kd>rg', 'kd~lo', 'nr!rg', 'rg?at', 'at>lo']);
      } else if (key === 'shotgun') {
        N.push(['nr', 'dist', { bands: DB.CURTO }], ['rl', 'reload'], ['kd', 'keepDist', { d: 3.0, s: 0.5, stops: [stp('enemyDead')] }]);
        E = E.concat(['selL?nr', 'fa?nr', 'selF?nr', 'nr?kd', 'kd>rl', 'kd~selL', 'nr!rg', 'rg?at', 'at>rl', 'rl>lo']);
      } else {
        E = E.concat(['selL?rg', 'fa?rg', 'selF?rg', 'rg?at', 'at>lo']);
      }
      return mkProg(team, key, N, E);
    }

    // ---- NÍVEL 4: ESPECIALISTA ----
    if (level === 4) {
      const tgtFin = 30;
      if (key === 'shield') {
        const rec = withSmartRecovery(key, {
          lowPct: 28, critPct: 18, tgtFinishPct: tgtFin, healOk: 86, recTarget: 92, enTowerDist: 14, combatEntry: 'sa', wrTowerDanger: 35
        });
        const N = [
          ['s', 'start'],
          ['av', 'avoid', { d: 1.0 }],
          ...rec.N,
          ['sa', 'selectAlly', { crit: 'underAttack', r: 9 }],
          ['ahp', 'allyHpPct', { who: 'cur', what: 'hp', op: '<', v: 65 }],
          ['pa', 'protectAlly', { who: 'cur', d: 1.5, tmo: 1.8, stops: [stp('hpPct', { who: 'self', op: '<', v: 24 }), stp('allyHpPct', { who: 'cur', what: 'hp', op: '>=', v: 85 }, 'or')] }],
          ['sh', 'shPct', { who: 'self', op: '<', v: 48 }],
          ['uaS', 'underAttack'],
          ['df', 'defend', { s: 1.8, stops: [stp('enemyDead'), stp('shPct', { who: 'self', op: '>=', v: 85 }, 'or')] }],
          ['sel', 'select', { crit: 'towerThreat', kind: 'robots', r: 0 }],
          ['fa', 'focusAllyTarget', { who: 'cur', r: 0 }],
          ['sel2', 'select', { crit: 'attackingMe', kind: 'all', r: 0 }],
          ['sel3', 'select', { crit: 'nearest', kind: 'all', r: 0 }],
          ['rg', 'inRange'],
          ['at', 'attack', { hits: 2, stops: finishStop(18, tgtFin) }],
          ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 0, stops: finishStop(28, tgtFin) }],
          ['ad', 'advance', { stops: [stp('sight'), stp('allyUnderAttack', { who: 'any', r: 8 }, 'or')] }]
        ];
        const E = [
          's>av', 'av>lo', ...rec.E,
          'sa?ahp', 'ahp?pa', 'pa>sel', 'pa~lo', 'ahp!sh', 'sa!sh',
          'sh?uaS', 'uaS?df', 'df>sel', 'df~sel', 'uaS!sel', 'sh!sel',
          'sel?rg', 'sel!fa', 'fa?rg', 'fa!sel2', 'sel2?rg', 'sel2!sel3', 'sel3?rg', 'sel3!ad',
          'rg?at', 'at>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo', 'ad>me', 'ad~sa'
        ];
        return mkProg(team, key, N, E);
      }

      if (key === 'sword') {
        const rec = withSmartRecovery(key, {
          lowPct: 35, critPct: 20, tgtFinishPct: tgtFin, healOk: 88, recTarget: 92, enTowerDist: 14, combatEntry: 'selF'
        });
        const N = [
          ['s', 'start'],
          ['av', 'avoid', { d: 0.9 }],
          ...rec.N,
          ['selF', 'select', { crit: 'lowHp', kind: 'robots', r: 0 }],
          ['tgtLo', 'hpPct', { who: 'target', op: '<=', v: 45 }],
          ['ac', 'alliesCnt', { r: 5, op: '>=', v: 2 }],
          ['fa', 'focusAllyTarget', { who: 'nearest', r: 8 }],
          ['selFr', 'select', { crit: 'fragile', kind: 'robots', r: 0 }],
          ['selN', 'select', { crit: 'nearest', kind: 'all', r: 0 }],
          ['rg', 'inRange'],
          ['at', 'attack', { hits: 2, stops: finishStop(20, tgtFin) }],
          ['sa', 'selectAlly', { crit: 'shield', r: 9 }],
          ['fol', 'followAlly', { who: 'cur', d: 2.5, tmo: 1.5, stops: [stp('sight'), stp('hpPct', { who: 'self', op: '<', v: 35 }, 'or')] }],
          ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 0, stops: [...finishStop(35, tgtFin), stp('enemiesCnt', { region: 'unit', r: 4, op: '>=', v: 3 }, 'or')] }],
          ['ad', 'advance', { stops: [stp('sight'), stp('hpPct', { who: 'self', op: '<', v: 35 }, 'or')] }]
        ];
        const E = [
          's>av', 'av>lo', ...rec.E,
          'selF?tgtLo', 'tgtLo?rg', 'tgtLo!ac', 'selF!ac',
          'ac?selFr', 'ac!fa', 'selFr?rg', 'selFr!fa', 'fa?rg', 'fa!selN', 'selN?rg', 'selN!sa',
          'sa?fol', 'fol>ad', 'fol~lo', 'sa!ad',
          'rg?at', 'at>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo', 'ad>me', 'ad~lo'
        ];
        return mkProg(team, key, N, E);
      }

      // shotgun / gun / devastator / sniper nível 4
      const rangeIdeal = key === 'sniper' ? 13 : key === 'devastator' ? 8.5 : key === 'gun' ? 6.2 : 2.8;
      const followRole = key === 'sniper' || key === 'devastator' ? 'shield' : 'nearest';
      const rec = withSmartRecovery(key, {
        lowPct, critPct, tgtFinishPct: tgtFin, healOk: 90, recTarget: 92, enTowerDist: 15, combatEntry: 'ac'
      });
      const N = [
        ['s', 'start'],
        ['av', 'avoid', { d: key === 'sniper' ? 1.4 : 1.1 }],
        ...rec.N,
        ['ac', 'alliesCnt', { r: 6, op: '>=', v: 2 }],
        ['selB', 'select', { crit: key === 'sniper' ? 'bestRange' : key === 'devastator' ? 'danger' : 'lowHp', kind: 'all', r: 0 }],
        ['fa', 'focusAllyTarget', { who: 'any', r: 0 }],
        ['selFr', 'select', { crit: 'fragile', kind: 'robots', r: 0 }],
        ['nr', 'dist', { bands: key === 'shotgun' ? DB.CURTO : (DB.CURTO | (key === 'sniper' ? DB.MEDIO : 0)) || DB.CURTO }],
        ['kd', 'keepDist', { d: rangeIdeal, s: 0.65, stops: [stp('enemyDead'), ...finishStop(critPct, tgtFin).map((x, idx) => idx === 0 ? Object.assign({}, x, { g: 'or' }) : x)] }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: key === 'gun' ? 2 : 1, stops: finishStop(critPct, tgtFin) }],
        ['sa', 'selectAlly', { crit: followRole, r: key === 'shotgun' ? 8 : 10 }],
        ['fol', 'followAlly', { who: 'cur', d: key === 'sniper' ? 5 : 3, tmo: 1.6, stops: [stp(key === 'sniper' ? 'reach' : 'sight'), stp('hpPct', { who: 'self', op: '<', v: lowPct }, 'or')] }],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: key === 'shotgun' ? 2.2 : rangeIdeal - 1, stops: finishStop(lowPct, tgtFin) }],
        ['ad', 'advance', { stops: [stp(key === 'sniper' || key === 'devastator' ? 'reach' : 'sight'), stp('hpPct', { who: 'self', op: '<', v: lowPct }, 'or')] }]
      ];
      const E = [
        's>av', 'av>lo', ...rec.E,
        'ac?selB', 'ac!fa', 'fa?nr', 'fa!selB', 'selB?nr', 'selB!selFr', 'selFr?nr', 'selFr!sa',
        'nr?kd', 'nr!rg', 'kd>rg', 'kd~lo', 'rg?at', 'at>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo',
        'sa?fol', 'fol>ad', 'fol~lo', 'sa!ad', 'ad>me', 'ad~lo'
      ];
      return mkProg(team, key, N, E);
    }

    // ---- NÍVEL 5: ELITE ----
    const tgtFin = key === 'sniper' || key === 'shotgun' ? 35 : 32;
    if (key === 'shield') {
      const rec = withSmartRecovery(key, {
        lowPct: 26, critPct: 16, tgtFinishPct: tgtFin, healOk: 88, recTarget: 95, enTowerDist: 15, combatEntry: 'aua', wrTowerDanger: 40
      });
      const N = [
        ['s', 'start'],
        ['av', 'avoid', { d: 1.0 }],
        ...rec.N,
        ['aua', 'allyUnderAttack', { who: 'any', r: 9 }],
        ['sa', 'selectAlly', { crit: 'underAttack', r: 9 }],
        ['pa', 'protectAlly', { who: 'cur', d: 1.4, tmo: 1.6, stops: [stp('hpPct', { who: 'self', op: '<', v: 24 })] }],
        ['sh', 'shPct', { who: 'self', op: '<', v: 45 }],
        ['uaS', 'underAttack'],
        ['df', 'defend', { s: 1.8, stops: [stp('enemyDead'), stp('shPct', { who: 'self', op: '>=', v: 85 }, 'or')] }],
        ['selT', 'select', { crit: 'towerThreat', kind: 'robots', r: 0 }],
        ['ecSn', 'enemyClass', { cls: 'sniper', crit: 'nearest' }],
        ['ecDv', 'enemyClass', { cls: 'devastator', crit: 'nearest' }],
        ['fa', 'focusAllyTarget', { who: 'any', r: 8 }],
        ['selD', 'select', { crit: 'danger', kind: 'all', r: 0 }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: 2, stops: finishStop(18, tgtFin) }],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 0, stops: [stp('hpPct', { who: 'self', op: '<', v: 26 }), stp('hpPct', { who: 'target', op: '<=', v: tgtFin }, 'and', true), stp('allyUnderAttack', { who: 'any', r: 8 }, 'or')] }],
        ['ad', 'advance', { stops: [stp('sight'), stp('allyUnderAttack', { who: 'any', r: 8 }, 'or'), stp('hpPct', { who: 'self', op: '<', v: 26 }, 'or')] }]
      ];
      const E = [
        's>av', 'av>lo', ...rec.E,
        'aua?sa', 'sa?pa', 'pa>sh', 'pa~lo', 'sa!sh', 'aua!sh',
        'sh?uaS', 'uaS?df', 'df>selT', 'df~selT', 'uaS!selT', 'sh!selT',
        'selT?rg', 'selT!ecSn', 'ecSn?rg', 'ecSn!ecDv', 'ecDv?rg', 'ecDv!fa', 'fa?rg', 'fa!selD', 'selD?rg', 'selD!ad',
        'rg?at', 'at>aua', 'at~rCr', 'rg!me', 'me>at', 'me~lo', 'ad>me', 'ad~lo'
      ];
      return mkProg(team, key, N, E);
    }

    if (key === 'sword') {
      const rec = withSmartRecovery(key, {
        lowPct: 34, critPct: 18, tgtFinishPct: tgtFin, healOk: 88, recTarget: 94, enTowerDist: 15, combatEntry: 'ecSn'
      });
      const N = [
        ['s', 'start'],
        ['av', 'avoid', { d: 0.8 }],
        ...rec.N,
        ['ecSn', 'enemyClass', { cls: 'sniper', crit: 'nearest' }],
        ['ecDv', 'enemyClass', { cls: 'devastator', crit: 'nearest' }],
        ['selL', 'select', { crit: 'lowHp', kind: 'robots', r: 0 }],
        ['tgtLo', 'hpPct', { who: 'target', op: '<=', v: 50 }],
        ['fa', 'focusAllyTarget', { who: 'any', r: 8 }],
        ['selF', 'select', { crit: 'fragile', kind: 'all', r: 0 }],
        ['isSh', 'enemyClass', { cls: 'shield', crit: 'cur' }],
        ['al0', 'alliesCnt', { r: 5, op: '==', v: 0 }],
        ['cmp', 'compare', { src: 'tgtHp', op: '>', v: 70 }],
        ['retBad', 'retreat', { d: 5, stops: [stp('hpPct', { who: 'self', op: '<', v: 34 }), stp('allyUnderAttack', { who: 'any', r: 7 }, 'or')] }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: 2, stops: finishStop(18, tgtFin) }],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 0, stops: [...finishStop(34, tgtFin), stp('enemiesCnt', { region: 'unit', r: 5, op: '>=', v: 3 }, 'or')] }],
        ['ad', 'advance', { stops: [stp('sight'), stp('hpPct', { who: 'self', op: '<', v: 34 }, 'or')] }]
      ];
      const E = [
        's>av', 'av>lo', ...rec.E,
        'ecSn?rg', 'ecSn!ecDv', 'ecDv?rg', 'ecDv!selL',
        'selL?tgtLo', 'tgtLo?rg', 'tgtLo!fa', 'selL!fa',
        'fa?rg', 'fa!selF', 'selF?isSh', 'selF!ad',
        'isSh?al0', 'al0?cmp', 'cmp?retBad', 'retBad>ad', 'retBad~lo', 'cmp!rg', 'al0!rg', 'isSh!rg',
        'rg?at', 'at>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo', 'ad>me', 'ad~lo'
      ];
      return mkProg(team, key, N, E);
    }

    if (key === 'shotgun') {
      const rec = withSmartRecovery(key, {
        lowPct: 36, critPct: 22, tgtFinishPct: tgtFin, healOk: 88, recTarget: 92, enTowerDist: 15, combatEntry: 'ecSw'
      });
      const N = [
        ['s', 'start'],
        ['av', 'avoid', { d: 1.0 }],
        ...rec.N,
        ['ecSw', 'enemyClass', { cls: 'sword', crit: 'nearest' }],
        ['ecSn', 'enemyClass', { cls: 'sniper', crit: 'nearest' }],
        ['selL', 'select', { crit: 'lowHp', kind: 'robots', r: 0 }],
        ['fa', 'focusAllyTarget', { who: 'any', r: 9 }],
        ['selD', 'select', { crit: 'danger', kind: 'all', r: 0 }],
        ['nr', 'dist', { bands: DB.CURTO }],
        ['kd', 'keepDist', { d: 3.0, s: 0.5, stops: [stp('enemyDead'), stp('hpPct', { who: 'self', op: '<', v: 22 }, 'or')] }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: 1, stops: finishStop(22, tgtFin) }],
        ['rl', 'reload'],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 2.1, stops: finishStop(36, tgtFin) }],
        ['sa', 'selectAlly', { crit: 'shield', r: 9 }],
        ['fol', 'followAlly', { who: 'cur', d: 2.5, tmo: 1.6, stops: [stp('sight'), stp('hpPct', { who: 'self', op: '<', v: 36 }, 'or')] }],
        ['ad', 'advance', { stops: [stp('sight'), stp('hpPct', { who: 'self', op: '<', v: 36 }, 'or')] }]
      ];
      const E = [
        's>av', 'av>lo', ...rec.E,
        'ecSw?nr', 'ecSw!ecSn', 'ecSn?rg', 'ecSn!selL',
        'selL?rg', 'selL!fa', 'fa?rg', 'fa!selD', 'selD?rg', 'selD!sa',
        'nr?kd', 'nr!rg', 'kd>rg', 'kd~lo', 'rg?at', 'at>rl', 'rl>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo',
        'sa?fol', 'fol>ad', 'fol~lo', 'sa!ad', 'ad>me', 'ad~lo'
      ];
      return mkProg(team, key, N, E);
    }

    if (key === 'gun') {
      const rec = withSmartRecovery(key, {
        lowPct: 38, critPct: 24, tgtFinishPct: tgtFin, healOk: 90, recTarget: 94, enTowerDist: 15, combatEntry: 'ecMulti'
      });
      const N = [
        ['s', 'start'],
        ['av', 'avoid', { d: 1.1 }],
        ...rec.N,
        ['ecMulti', 'enemiesCnt', { region: 'unit', r: 7, op: '>=', v: 3 }],
        ['alLow', 'alliesCnt', { r: 7, op: '<=', v: 1 }],
        ['retOut', 'retreat', { d: 6, stops: [stp('noAttack', { s: 1.2 })] }],
        ['selL', 'select', { crit: 'lowHp', kind: 'robots', r: 0 }],
        ['fa', 'focusAllyTarget', { who: 'any', r: 10 }],
        ['selB', 'select', { crit: 'bestRange', kind: 'all', r: 0 }],
        ['nr', 'dist', { bands: DB.CURTO }],
        ['kd', 'keepDist', { d: 6.5, s: 0.6, stops: [stp('enemyDead'), stp('hpPct', { who: 'self', op: '<', v: 24 }, 'or')] }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: 2, stops: finishStop(24, tgtFin) }],
        ['sa', 'selectAlly', { crit: 'shield', r: 10 }],
        ['fol', 'followAlly', { who: 'cur', d: 3.5, tmo: 1.6, stops: [stp('sight'), stp('hpPct', { who: 'self', op: '<', v: 38 }, 'or')] }],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 5.5, stops: [...finishStop(38, tgtFin), stp('threat', { r: 3.0 }, 'or')] }],
        ['ad', 'advance', { stops: [stp('reach'), stp('hpPct', { who: 'self', op: '<', v: 38 }, 'or')] }]
      ];
      const E = [
        's>av', 'av>lo', ...rec.E,
        'ecMulti?alLow', 'alLow?retOut', 'retOut>sa', 'retOut~selL', 'alLow!selL', 'ecMulti!selL',
        'selL?nr', 'selL!fa', 'fa?nr', 'fa!selB', 'selB?nr', 'selB!sa',
        'nr?kd', 'kd>rg', 'kd~lo', 'nr!rg', 'rg?at', 'at>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo',
        'sa?fol', 'fol>ad', 'fol~lo', 'sa!ad', 'ad>me', 'ad~lo'
      ];
      return mkProg(team, key, N, E);
    }

    if (key === 'devastator') {
      const rec = withSmartRecovery(key, {
        lowPct: 42, critPct: 28, tgtFinishPct: tgtFin, healOk: 90, recTarget: 94, enTowerDist: 15, combatEntry: 'selT'
      });
      const N = [
        ['s', 'start'],
        ['av', 'avoid', { d: 1.2 }],
        ...rec.N,
        ['selT', 'select', { crit: 'towerThreat', kind: 'robots', r: 0 }],
        ['selD', 'select', { crit: 'danger', kind: 'all', r: 0 }],
        ['mov', 'moving', { who: 'target', state: 'still' }],
        ['cmpD', 'compare', { src: 'dist', op: '<', v: 5.2 }],
        ['kd', 'keepDist', { d: 8.8, s: 0.7, stops: [stp('enemyDead'), stp('hpPct', { who: 'self', op: '<', v: 28 }, 'or')] }],
        ['rg', 'inRange'],
        ['at', 'attack', { hits: 1, stops: finishStop(28, tgtFin) }],
        ['sa', 'selectAlly', { crit: 'shield', r: 11 }],
        ['fol', 'followAlly', { who: 'cur', d: 4.5, tmo: 1.8, stops: [stp('reach'), stp('hpPct', { who: 'self', op: '<', v: 42 }, 'or')] }],
        ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 7.8, stops: [...finishStop(42, tgtFin), stp('threat', { r: 4.5 }, 'or')] }],
        ['ad', 'advance', { stops: [stp('reach'), stp('hpPct', { who: 'self', op: '<', v: 42 }, 'or'), stp('threat', { r: 4.5 }, 'or')] }]
      ];
      const E = [
        's>av', 'av>lo', ...rec.E,
        'selT?cmpD', 'selT!selD', 'selD?mov', 'selD!sa', 'mov?cmpD', 'mov!cmpD',
        'cmpD?kd', 'kd>rg', 'kd~lo', 'cmpD!rg', 'rg?at', 'at>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo',
        'sa?fol', 'fol>ad', 'fol~lo', 'sa!ad', 'ad>me', 'ad~lo'
      ];
      return mkProg(team, key, N, E);
    }

    // sniper (Apolo) — Nível 5 Elite
    const rec = withSmartRecovery(key, {
      lowPct: 52, critPct: 36, tgtFinishPct: tgtFin, healOk: 92, recTarget: 95, enTowerDist: 16, combatEntry: 'ecSw'
    });
    const N = [
      ['s', 'start'],
      ['av', 'avoid', { d: 1.4 }],
      ...rec.N,
      ['ecSw', 'enemyClass', { cls: 'sword', crit: 'nearest' }],
      ['ecSh', 'enemyClass', { cls: 'shotgun', crit: 'nearest' }],
      ['nr', 'dist', { bands: DB.CURTO | DB.MEDIO }],
      ['kd', 'keepDist', { d: 13.5, s: 0.7, stops: [stp('enemyDead'), stp('hpPct', { who: 'self', op: '<', v: 36 }, 'or')] }],
      ['selF', 'select', { crit: 'fragile', kind: 'robots', r: 0 }],
      ['selB', 'select', { crit: 'bestRange', kind: 'all', r: 0 }],
      ['mov', 'moving', { who: 'target', state: 'still' }],
      ['rg', 'inRange'],
      ['at', 'attack', { hits: 1, stops: [...finishStop(36, tgtFin), stp('threat', { r: 5.5 }, 'or')] }],
      ['sa', 'selectAlly', { crit: 'shield', r: 12 }],
      ['fol', 'followAlly', { who: 'cur', d: 6, tmo: 1.8, stops: [stp('reach'), stp('threat', { r: 6.5 }, 'or')] }],
      ['me', 'moveEnemy', { pref: 'cur', det: 0, dmin: 13, stops: [...finishStop(52, tgtFin), stp('threat', { r: 6.0 }, 'or')] }],
      ['ad', 'advance', { stops: [stp('reach'), stp('hpPct', { who: 'self', op: '<', v: 52 }, 'or'), stp('threat', { r: 6.0 }, 'or')] }]
    ];
    const E = [
      's>av', 'av>lo', ...rec.E,
      'ecSw?nr', 'ecSw!ecSh', 'ecSh?nr', 'ecSh!selF',
      'nr?kd', 'kd>rg', 'kd~lo', 'nr!rg',
      'selF?mov', 'mov?rg', 'mov!rg', 'selF!selB', 'selB?rg', 'selB!sa',
      'rg?at', 'at>lo', 'at~rCr', 'rg!me', 'me>at', 'me~lo',
      'sa?fol', 'fol>ad', 'fol~lo', 'sa!ad', 'ad>me', 'ad~lo'
    ];
    return mkProg(team, key, N, E);
  }

  function buildTowerProdFactory(team, level) {
    if (level === 1) return defaultProg(team, 'tower');

    if (level === 2) {
      return mkProg(team, 'tower', [
        ['s', 'start'],
        ['dg', 'towerDanger', { which: 'own', unit: 'pct', op: '<', v: 50 }],
        sp('d1', 'shield', 'pistol', 'wait'),
        sp('d2', 'shotgun', 'pistol', 'wait'),
        ['rs', 'res', { op: '>=', v: 10 }],
        sp('o1', 'sword', 'pistol', 'skip'),
        sp('o2', 'gun', 'pistol', 'skip'),
        sp('o3', 'shield', 'pistol', 'skip'),
        sp('o4', 'sniper', 'pistol', 'skip'),
        ['wr', 'waitRes', { v: 7, tmo: 8 }]
      ], [
        's>dg', 'dg?d1', 'd1>d2', 'dg!rs', 'rs?o1', 'o1>o2', 'o2>o3', 'o3>o4', 'rs!wr', 'wr>o1'
      ]);
    }

    if (level === 3) {
      return mkProg(team, 'tower', [
        ['s', 'start'],
        ['ec', 'enemiesCnt', { region: 'own', r: 11, op: '>=', v: 2 }],
        ['dg', 'towerDanger', { which: 'own', unit: 'pct', op: '<', v: 60 }],
        sp('d1', 'shield', 'pistol', 'wait'),
        sp('d2', 'shotgun', 'pistol', 'wait'),
        ['rs', 'res', { op: '>=', v: 13 }],
        sp('h1', 'shield', 'pistol', 'skip'),
        sp('h2', 'gun', 'mg', 'skip'),
        sp('h3', 'devastator', 'pistol', 'skip'),
        sp('l1', 'sword', 'pistol', 'skip'),
        sp('l2', 'sniper', 'pistol', 'skip'),
        ['wr', 'waitRes', { v: 7, tmo: 6 }]
      ], [
        's>ec', 'ec?d1', 'ec!dg', 'dg?d1', 'd1>d2', 'dg!rs', 'rs?h1', 'h1>h2', 'h2>h3', 'rs!wr', 'wr>l1', 'l1>l2'
      ]);
    }

    if (level === 4) {
      return mkProg(team, 'tower', [
        ['s', 'start'],
        ['ec', 'enemiesCnt', { region: 'own', r: 11, op: '>=', v: 2 }],
        ['dg', 'towerDanger', { which: 'own', unit: 'pct', op: '<', v: 65 }],
        sp('d1', 'shield', 'pistol', 'wait'),
        sp('d2', 'shotgun', 'pistol', 'wait'),
        sp('d3', 'gun', 'mg', 'skip'),
        ['eb', 'baseState', { which: 'enemy', op: '<', v: 55 }],
        sp('p1', 'devastator', 'pistol', 'wait'),
        sp('p2', 'sword', 'pistol', 'wait'),
        ['al', 'compare', { src: 'allies', op: '<', v: 2 }],
        sp('f1', 'shield', 'pistol', 'wait'),
        sp('f2', 'gun', 'pistol', 'wait'),
        sp('b1', 'shield', 'pistol', 'wait'),
        sp('b2', 'gun', 'mg', 'wait'),
        sp('b3', 'sniper', 'pistol', 'wait'),
        sp('b4', 'shotgun', 'pistol', 'wait')
      ], [
        's>ec', 'ec?d1', 'ec!dg', 'dg?d1', 'd1>d2', 'd2>d3', 'dg!eb',
        'eb?p1', 'p1>p2', 'eb!al', 'al?f1', 'f1>f2', 'al!b1', 'b1>b2', 'b2>b3', 'b3>b4'
      ]);
    }

    // Nível 5 Elite
    return mkProg(team, 'tower', [
      ['s', 'start'],
      ['ecOwn', 'enemiesCnt', { region: 'own', r: 12, op: '>=', v: 2 }],
      ['dg', 'towerDanger', { which: 'own', unit: 'pct', op: '<', v: 70 }],
      sp('d1', 'shield', 'pistol', 'wait'),
      sp('d2', 'shotgun', 'pistol', 'wait'),
      sp('d3', 'gun', 'mg', 'skip'),
      ['ecEn', 'enemiesCnt', { region: 'enemy', r: 11, op: '<=', v: 1 }],
      ['al', 'compare', { src: 'allies', op: '>=', v: 3 }],
      sp('sg0', 'shield', 'pistol', 'wait'),
      sp('sg1', 'devastator', 'pistol', 'wait'),
      sp('sg2', 'sniper', 'pistol', 'wait'),
      ['alLo', 'compare', { src: 'allies', op: '<', v: 2 }],
      sp('f0', 'shield', 'pistol', 'wait'),
      sp('f1', 'shotgun', 'pistol', 'wait'),
      sp('f2', 'gun', 'mg', 'wait'),
      sp('c1', 'shield', 'pistol', 'wait'),
      sp('c2', 'gun', 'mg', 'wait'),
      sp('c3', 'sniper', 'pistol', 'wait'),
      sp('c4', 'devastator', 'pistol', 'wait'),
      sp('c5', 'sword', 'pistol', 'skip')
    ], [
      's>ecOwn', 'ecOwn?d1', 'ecOwn!dg', 'dg?d1', 'd1>d2', 'd2>d3', 'dg!ecEn',
      'ecEn?al', 'al?sg0', 'sg0>sg1', 'sg1>sg2', 'al!alLo', 'ecEn!alLo',
      'alLo?f0', 'f0>f1', 'f1>f2', 'alLo!c1', 'c1>c2', 'c2>c3', 'c3>c4', 'c4>c5'
    ]);
  }

  function buildTowerGunFactory(team, level) {
    if (level === 1) return defaultProg(team, 'towerGun');

    if (level === 2) {
      return mkProg(team, 'towerGun', [
        ['s', 'start'],
        ['d', 'tDetect', { vis: 0 }],
        ['l', 'tLos'],
        ['f', 'tFire'],
        ['w', 'wait', { s: 0.2 }]
      ], [
        's>d', 'd?l', 'd!w', 'l?f', 'l!w', 'w>d'
      ]);
    }

    if (level === 3) {
      return mkProg(team, 'towerGun', [
        ['s', 'start'],
        ['ec', 'enemiesCnt', { region: 'own', r: 10, op: '>=', v: 1 }],
        ['d', 'tDetect', { vis: 0 }],
        ['l', 'tLos'],
        ['f', 'tFire'],
        ['w1', 'wait', { s: 0.12 }],
        ['w2', 'wait', { s: 0.4 }]
      ], [
        's>ec', 'ec?d', 'ec!w2', 'd?l', 'd!w1', 'l?f', 'l!w1', 'f>d', 'w1>d', 'w2>ec'
      ]);
    }

    if (level === 4) {
      return mkProg(team, 'towerGun', [
        ['s', 'start'],
        ['dg', 'baseState', { which: 'own', op: '<', v: 65 }],
        ['dUrg', 'tDetect', { vis: 9 }],
        ['dPat', 'tDetect', { vis: 8 }],
        ['l', 'tLos'],
        ['f', 'tFire'],
        ['wFast', 'wait', { s: 0.1 }],
        ['wIdle', 'wait', { s: 0.3 }]
      ], [
        's>dg', 'dg?dUrg', 'dg!dPat', 'dUrg?l', 'dUrg!wIdle', 'dPat?l', 'dPat!wIdle',
        'l?f', 'l!wFast', 'f>dUrg', 'wFast>dUrg', 'wIdle>dg'
      ]);
    }

    // Nível 5 Elite
    return mkProg(team, 'towerGun', [
      ['s', 'start'],
      ['cmpE', 'compare', { src: 'enemies', op: '>=', v: 1 }],
      ['dg', 'towerDanger', { which: 'own', unit: 'pct', op: '<', v: 75 }],
      ['dMax', 'tDetect', { vis: 9 }],
      ['dNear', 'tDetect', { vis: 8.5 }],
      ['l', 'tLos'],
      ['f', 'tFire'],
      ['wc', 'waitCond', { s: 2 }],
      ['wF', 'wait', { s: 0.1 }],
      ['wS', 'wait', { s: 0.25 }]
    ], [
      's>cmpE', 'cmpE?dg', 'cmpE!wS', 'dg?dMax', 'dg!dNear',
      'dMax?l', 'dMax!wF', 'dNear?l', 'dNear!wF',
      'l?f', 'l!wc', 'wc?wF', 'wc!wS', 'f>cmpE', 'wF>cmpE', 'wS>cmpE'
    ]);
  }

  function buildFactory(team, key, level) {
    const lv = LEVELS.includes(level) ? level : 1;
    const tm = team === 'player' ? 'player' : 'enemy';
    if (key === 'tower') return buildTowerProdFactory(tm, lv);
    if (key === 'towerGun') return buildTowerGunFactory(tm, lv);
    return buildRobotFactory(tm, key, lv);
  }

  /* =========================================================================
     CAMADA DE COMPATIBILIDADE TOLERANTE E INSPEÇÃO DE INTEGRIDADE
     Nunca apaga nós/condições/parâmetros desconhecidos vindos de versões antigas.
     ========================================================================= */
  function inspectProgramCompat(rawProg, key) {
    const issues = [];
    const expectedCtx = (key === 'tower' || key === 'towerGun') ? 'tower' : 'robot';
    if (!rawProg || typeof rawProg !== 'object' || !Array.isArray(rawProg.nodes) || !Array.isArray(rawProg.edges)) {
      return {
        ok: false,
        status: 'review',
        issues: [{ level: 'error', code: 'invalid_shape', detail: 'Estrutura de fluxograma ausente ou corrompida.' }],
        program: buildFactory('enemy', key, 1),
        rawProgram: clone(rawProg || null)
      };
    }

    const rawCopy = clone(rawProg);
    const p = {
      id: rawCopy.id || ('ailib.' + key),
      ctx: expectedCtx,
      cls: expectedCtx === 'tower' ? null : key,
      version: typeof rawCopy.version === 'number' ? rawCopy.version : 1,
      nextId: typeof rawCopy.nextId === 'number' ? rawCopy.nextId : 1,
      nextE: typeof rawCopy.nextE === 'number' ? rawCopy.nextE : 1,
      nodes: [],
      edges: []
    };

    const cx = expectedCtx === 'tower' ? 't' : 'r';
    const seenIds = new Set();
    let maxNodeNum = 1;

    for (const rn of rawCopy.nodes) {
      if (!rn || typeof rn !== 'object' || typeof rn.id !== 'string' || !rn.id) {
        issues.push({ level: 'error', code: 'bad_node', detail: 'Bloco sem identificador válido preservado.' });
        continue;
      }
      if (seenIds.has(rn.id)) {
        issues.push({ level: 'error', code: 'dup_node', nodeId: rn.id, detail: `Identificador duplicado #${rn.id}.` });
        continue;
      }
      seenIds.add(rn.id);
      const numMatch = /^n(\d+)$/.exec(rn.id);
      if (numMatch) maxNodeNum = Math.max(maxNodeNum, +numMatch[1] + 1);

      const b = typeof BLOCKS !== 'undefined' ? BLOCKS[rn.type] : null;
      const rawP = (rn.p && typeof rn.p === 'object') ? clone(rn.p) : {};

      if (!b) {
        issues.push({ level: 'error', code: 'unknown_block', nodeId: rn.id, detail: `Bloco desconhecido ou removido "${rn.type}" (#${rn.id}).` });
        p.nodes.push({ id: rn.id, type: rn.type, x: +rn.x || 0, y: +rn.y || 0, p: rawP });
        continue;
      }

      if (!b.ctx.includes(cx)) {
        issues.push({ level: 'error', code: 'wrong_ctx', nodeId: rn.id, detail: `Bloco "${b.label}" (#${rn.id}) não pertence ao contexto de ${expectedCtx === 'tower' ? 'Torre' : 'robô'}.` });
      }

      const pp = Object.assign(defParams(rn.type), b.legacy || {}, rawP);
      if (b.migrate) {
        try { b.migrate(pp, rawP, key); } catch (e) { }
      }

      // Verifica parâmetros mantendo os valores brutos quando divergentes (sem descartar silenciosamente)
      for (const sRaw of (b.params || [])) {
        if (!paramOn(sRaw, pp)) continue;
        const sp = typeof resolveParamSpec === 'function' ? resolveParamSpec(sRaw, { id: rn.id, type: rn.type, p: pp }, p) : sRaw;
        const val = pp[sp.k];
        if (sp.t === 'num') {
          if (typeof val !== 'number' || !isFinite(val) || val < sp.min || val > sp.max) {
            issues.push({ level: 'warn', code: 'param_range', nodeId: rn.id, detail: `Parâmetro "${sp.l}" fora do limite (${sp.min} a ${sp.max}) em "${b.label}" (#${rn.id}): ${val}.` });
          }
        } else if (sp.t === 'sel') {
          if (!optsFor(sp, expectedCtx).some(o => o[0] === val)) {
            issues.push({ level: 'warn', code: 'param_opt', nodeId: rn.id, detail: `Opção "${val}" não existe mais em "${b.label}" · ${sp.l} (#${rn.id}).` });
          }
        } else if (sp.t === 'bands') {
          if (!Number.isInteger(val) || val < -1 || val > 15) {
            issues.push({ level: 'warn', code: 'param_bands', nodeId: rn.id, detail: `Faixa de distância inválida em "${b.label}" (#${rn.id}).` });
          }
        }
      }

      // Preserva stops desconhecidos sinalizando revisão sem apagá-los
      if (pp.stops !== undefined) {
        if (!Array.isArray(pp.stops)) {
          issues.push({ level: 'warn', code: 'bad_stops', nodeId: rn.id, detail: `Lista de paradas inválida em "${b.label}" (#${rn.id}).` });
        } else {
          pp.stops = pp.stops.map((st, idx) => {
            if (!st || typeof st !== 'object') return st;
            const sd = typeof stopSpec === 'function' ? stopSpec(st.c) : null;
            if (!sd) {
              issues.push({ level: 'error', code: 'unknown_stop', nodeId: rn.id, detail: `Condição de parada #${idx + 1} desconhecida ("${st.c}") em "${b.label}" (#${rn.id}).` });
              return clone(st);
            }
            const spv = Object.assign(stopDefs(st.c), (st.p && typeof st.p === 'object') ? st.p : {});
            if (typeof stopParams === 'function') {
              for (const s of stopParams(st.c, spv, p)) {
                const v = spv[s.k];
                if (s.t === 'num' && (typeof v !== 'number' || !isFinite(v) || v < s.min || v > s.max)) {
                  issues.push({ level: 'warn', code: 'stop_param', nodeId: rn.id, detail: `Parâmetro "${s.l}" fora do limite na parada #${idx + 1} de "${b.label}" (#${rn.id}).` });
                } else if (s.t === 'sel' && !optsFor(s, expectedCtx).some(o => o[0] === v)) {
                  issues.push({ level: 'warn', code: 'stop_opt', nodeId: rn.id, detail: `Opção "${v}" inválida na parada #${idx + 1} de "${b.label}" (#${rn.id}).` });
                }
              }
            }
            return { c: st.c, p: spv, neg: st.neg === true, g: st.g === 'or' ? 'or' : 'and' };
          });
        }
      }

      p.nodes.push({ id: rn.id, type: rn.type, x: +rn.x || 0, y: +rn.y || 0, p: pp });
    }

    let en = 1;
    for (const re of rawCopy.edges) {
      if (!re || typeof re !== 'object') continue;
      if (!seenIds.has(re.from) || !seenIds.has(re.to)) {
        issues.push({ level: 'warn', code: 'dangling_edge', detail: `Conexão aponta para bloco ausente (${re.from} -> ${re.to}).` });
        p.edges.push({ id: re.id || ('e' + en++), from: re.from, port: re.port || 'out', to: re.to });
        continue;
      }
      p.edges.push({ id: re.id || ('e' + en++), from: re.from, port: re.port || 'out', to: re.to });
    }
    p.nextId = Math.max(p.nextId, maxNodeNum);
    p.nextE = Math.max(p.nextE, en);

    // Validação estrutural do editor (sem aplicar bloqueios de fase do jogador)
    if (typeof validate === 'function') {
      const valP = Object.assign({}, p, { id: 'ailib.' + key });
      const valIssues = validate(valP);
      for (const vi of valIssues) {
        const dup = issues.some(x => x.nodeId === vi.node && x.detail.includes(vi.msg));
        if (!dup) issues.push({ level: vi.lvl === 'error' ? 'error' : 'warn', code: 'validate', nodeId: vi.node || null, detail: vi.msg });
      }
    }

    const hasErr = issues.some(i => i.level === 'error');
    const hasWarn = issues.length > 0;
    return {
      ok: !hasErr,
      status: hasWarn ? 'review' : 'ok',
      issues,
      program: p,
      rawProgram: rawCopy
    };
  }

  /* =========================================================================
     ESTADO PERSISTENTE (PACOTES EM content/ai-library/ + LOCALSTORAGE)
     Precedência: original de fábrica < arquivo content/ai-library/ < edição local.
     ========================================================================= */
  let packOverrides = {}; // { [key]: { rev, levels: { '1': { schemaVersion, updatedAt, baseHash, program } } } }
  let customStore = { schemaVersion: SCHEMA_VERSION, classes: {} }; // edições do desenvolvedor no navegador

  function normalizeEntryPayload(rawEntry, key, level) {
    if (!rawEntry || typeof rawEntry !== 'object') return null;
    if (rawEntry.resetToFactory === true) {
      return {
        schemaVersion: Number.isInteger(rawEntry.schemaVersion) ? rawEntry.schemaVersion : SCHEMA_VERSION,
        updatedAt: rawEntry.updatedAt || null,
        resetToFactory: true
      };
    }
    const prog = rawEntry.program || (Array.isArray(rawEntry.nodes) ? rawEntry : null);
    if (!prog) return null;
    return {
      schemaVersion: Number.isInteger(rawEntry.schemaVersion) ? rawEntry.schemaVersion : SCHEMA_VERSION,
      updatedAt: rawEntry.updatedAt || null,
      baseHash: rawEntry.baseHash || null,
      program: clone(prog)
    };
  }

  function loadFromPacksAndLocal() {
    packOverrides = {};
    if (typeof PACKS !== 'undefined' && typeof PACKS.aiLibrary === 'function') {
      const list = PACKS.aiLibrary();
      for (const item of list) {
        if (!item || !KEYS.includes(item.key)) continue;
        const lvMap = {};
        if (item.levels && typeof item.levels === 'object') {
          for (const lv of LEVELS) {
            const norm = normalizeEntryPayload(item.levels[String(lv)] || item.levels[lv], item.key, lv);
            if (norm) lvMap[String(lv)] = norm;
          }
        }
        packOverrides[item.key] = { rev: Number.isInteger(item.rev) ? item.rev : 1, levels: lvMap };
      }
    }

    customStore = { schemaVersion: SCHEMA_VERSION, classes: {} };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object' && raw.classes && typeof raw.classes === 'object') {
        for (const k of KEYS) {
          const src = raw.classes[k];
          if (!src || typeof src !== 'object') continue;
          const cleanLevels = {};
          for (const lv of LEVELS) {
            const norm = normalizeEntryPayload(src[String(lv)] || src[lv], k, lv);
            if (norm) cleanLevels[String(lv)] = norm;
          }
          if (Object.keys(cleanLevels).length) customStore.classes[k] = cleanLevels;
        }
      }
    } catch (e) { }
  }

  function saveCustomStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customStore));
    } catch (e) { }
    emit();
  }

  loadFromPacksAndLocal();

  function factoryHash(key, level) {
    return fp(buildFactory('enemy', key, level));
  }

  function entryInfo(key, level) {
    const lv = Number(level);
    const k = KEYS.includes(key) ? key : 'sword';
    const factoryProg = buildFactory('enemy', k, lv);
    const localEntry = customStore.classes[k] && customStore.classes[k][String(lv)];
    const packEntry = packOverrides[k] && packOverrides[k].levels && packOverrides[k].levels[String(lv)];

    let source = 'factory';
    let chosen = { schemaVersion: SCHEMA_VERSION, updatedAt: null, baseHash: factoryHash(k, lv), program: factoryProg };
    if (localEntry) {
      if (localEntry.resetToFactory) {
        source = 'factory';
      } else {
        source = packEntry ? 'custom-pack' : 'custom';
        chosen = localEntry;
      }
    } else if (packEntry) {
      source = 'pack';
      chosen = packEntry;
    }

    const compat = inspectProgramCompat(chosen.program, k);
    const modified = source !== 'factory';
    return {
      key: k,
      level: lv,
      entity: ENTITY_META[k],
      levelMeta: LEVEL_META[lv],
      source,
      modified,
      originLabel: source === 'factory' ? 'Original de Fábrica' : source === 'pack' ? 'Personalizada (arquivo)' : 'Personalizada',
      updatedAt: chosen.updatedAt || null,
      schemaVersion: chosen.schemaVersion || SCHEMA_VERSION,
      compatStatus: compat.status,
      compatIssues: compat.issues,
      program: compat.program,
      rawProgram: compat.rawProgram,
      factoryProgram: factoryProg,
      summary: summarize(compat.program, k)
    };
  }

  /** Retorna uma cópia independente e pronta para execução/edição de uma IA da biblioteca. */
  function get(key, level, opts) {
    const o = opts || {};
    const tm = o.team === 'player' ? 'player' : 'enemy';
    const lv = LEVELS.includes(Number(level)) ? Number(level) : 1;
    const k = KEYS.includes(key) ? key : 'sword';

    if (o.source === 'factory') {
      return buildFactory(tm, k, lv);
    }

    const info = entryInfo(k, lv);
    const p = clone(info.program);
    p.id = tm + '.' + k;
    p.ctx = (k === 'tower' || k === 'towerGun') ? 'tower' : 'robot';
    p.cls = p.ctx === 'tower' ? null : k;
    // Garante fallback seguro apenas se for executar em partida com incompatibilidade estrutural
    if (o.forRuntime && info.compatStatus !== 'ok') {
      const fallback = buildFactory(tm, k, lv);
      return fallback;
    }
    return p;
  }

  function saveCustom(key, level, prog) {
    if (!KEYS.includes(key) || !LEVELS.includes(Number(level))) return { ok: false, error: 'Classe ou nível inválido.' };
    const lvStr = String(level);
    const compat = inspectProgramCompat(prog, key);
    const clean = clone(compat.program);
    clean.id = 'ailib.' + key;
    clean.ctx = (key === 'tower' || key === 'towerGun') ? 'tower' : 'robot';
    clean.cls = clean.ctx === 'tower' ? null : key;

    // Se ficar idêntico ao original de fábrica: limpa a customização ou marca restauração sobre o arquivo
    const fHash = factoryHash(key, Number(level));
    const hasPack = !!(packOverrides[key] && packOverrides[key].levels && packOverrides[key].levels[lvStr]);
    if (fp(clean) === fHash) {
      if (!hasPack) {
        if (customStore.classes[key]) {
          delete customStore.classes[key][lvStr];
          if (!Object.keys(customStore.classes[key]).length) delete customStore.classes[key];
        }
      } else {
        customStore.classes[key] = customStore.classes[key] || {};
        customStore.classes[key][lvStr] = {
          schemaVersion: SCHEMA_VERSION,
          updatedAt: new Date().toISOString(),
          resetToFactory: true
        };
      }
      saveCustomStore();
      return { ok: true, revertedToFactory: true };
    }

    customStore.classes[key] = customStore.classes[key] || {};
    customStore.classes[key][lvStr] = {
      schemaVersion: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
      baseHash: fHash,
      program: clean
    };
    saveCustomStore();
    return { ok: true, compatStatus: compat.status, compatIssues: compat.issues };
  }

  /** Restaura APENAS o par (key, level) selecionado para o Original de Fábrica, sem afetar nenhum outro item. */
  function restoreOriginal(key, level) {
    const lvStr = String(level);
    if (customStore.classes[key]) {
      delete customStore.classes[key][lvStr];
      if (!Object.keys(customStore.classes[key]).length) delete customStore.classes[key];
    }
    if (packOverrides[key] && packOverrides[key].levels && packOverrides[key].levels[lvStr]) {
      // Havia override vindo de arquivo content/ai-library/: registra tombstone local para voltar ao Original de Fábrica sem perder os demais itens
      customStore.classes[key] = customStore.classes[key] || {};
      customStore.classes[key][lvStr] = {
        schemaVersion: SCHEMA_VERSION,
        updatedAt: new Date().toISOString(),
        resetToFactory: true
      };
    }
    saveCustomStore();
    return { ok: true };
  }

  function restoreFromPack(key) {
    if (!KEYS.includes(key)) return { ok: false, errors: ['Classe inválida.'] };
    if (customStore.classes[key]) delete customStore.classes[key];
    saveCustomStore();
    return { ok: true };
  }

  /** Monta o pacote persistente de uma classe para content/ai-library/<key>.js */
  function classPackData(key, rev) {
    const k = KEYS.includes(key) ? key : 'sword';
    const levels = {};
    for (const lv of LEVELS) {
      const info = entryInfo(k, lv);
      if (info.modified) {
        levels[String(lv)] = {
          schemaVersion: SCHEMA_VERSION,
          updatedAt: info.updatedAt || new Date().toISOString(),
          baseHash: factoryHash(k, lv),
          program: clone(info.rawProgram || info.program)
        };
      }
    }
    return {
      key: k,
      rev: Number.isInteger(rev) && rev > 0 ? rev : ((packOverrides[k] && packOverrides[k].rev) || 1),
      schemaVersion: SCHEMA_VERSION,
      levels
    };
  }

  function classOrigin(key) {
    const curFp = fp(classPackData(key, 1).levels);
    const p = packOverrides[key];
    if (!p) return Object.keys(customStore.classes[key] || {}).length ? { origin: 'local', newer: false } : { origin: 'pack', newer: false };
    const packFp = fp(p.levels || {});
    if (curFp === packFp) return { origin: 'pack', newer: false };
    return { origin: 'pack-edited', newer: false };
  }

  /** Resumo humano do fluxograma para visualização rápida na aba Programações Padrão e no seletor do Editor. */
  function summarize(prog, key) {
    if (!prog || !Array.isArray(prog.nodes)) return { nodeCount: 0, edgeCount: 0, stopCount: 0, cats: {}, highlights: [] };
    const cats = { flow: 0, perc: 0, cond: 0, combat: 0, prod: 0, unknown: 0 };
    let stopCount = 0;
    const labels = [];
    for (const n of prog.nodes) {
      if (n.type === 'start') continue;
      const b = typeof BLOCKS !== 'undefined' ? BLOCKS[n.type] : null;
      if (!b) { cats.unknown++; labels.push('?' + n.type); continue; }
      cats[b.cat] = (cats[b.cat] || 0) + 1;
      if (Array.isArray(n.p && n.p.stops)) stopCount += n.p.stops.length;
      if (b.cat !== 'flow' || n.type === 'wait') labels.push((typeof BLOCK_SHORT !== 'undefined' && BLOCK_SHORT[n.type]) || b.label);
    }
    const uniqueLabels = [...new Set(labels)].slice(0, 8);
    return {
      nodeCount: prog.nodes.length,
      edgeCount: Array.isArray(prog.edges) ? prog.edges.length : 0,
      stopCount,
      cats,
      highlights: uniqueLabels
    };
  }

  /* ---- Aplicação em níveis (cópias independentes em formato exportData) ---- */
  function buildEnemyBundle(level, prevBundle, source) {
    const out = prevBundle && prevBundle.programs ? clone(prevBundle) : { format: 'batalha-automatos', version: CONFIG.formatVersion, programs: { enemy: {} } };
    out.format = 'batalha-automatos';
    out.version = CONFIG.formatVersion;
    out.programs = out.programs || {};
    out.programs.enemy = out.programs.enemy || {};
    for (const k of KEYS) {
      const p = get(k, level, { team: 'enemy', source });
      out.programs.enemy[k] = {
        id: 'enemy.' + k,
        ctx: p.ctx,
        cls: p.cls,
        version: 1,
        nodes: p.nodes.map(n => ({ id: n.id, type: n.type, x: n.x, y: n.y, p: n.p })),
        edges: p.edges.map(e => ({ id: e.id, from: e.from, port: e.port, to: e.to }))
      };
    }
    return out;
  }

  function applyClassToBundle(prevBundle, key, level, source) {
    const base = prevBundle && prevBundle.programs && prevBundle.programs.enemy
      ? clone(prevBundle)
      : exportData({ player: {}, enemy: CONTENT.levels ? CONTENT.levels.globalProgs().enemy : PROGS.enemy });
    base.format = 'batalha-automatos';
    base.version = CONFIG.formatVersion;
    base.programs = base.programs || {};
    base.programs.enemy = base.programs.enemy || {};
    const p = get(key, level, { team: 'enemy', source });
    base.programs.enemy[key] = {
      id: 'enemy.' + key,
      ctx: p.ctx,
      cls: p.cls,
      version: 1,
      nodes: p.nodes.map(n => ({ id: n.id, type: n.type, x: n.x, y: n.y, p: n.p })),
      edges: p.edges.map(e => ({ id: e.id, from: e.from, port: e.port, to: e.to }))
    };
    return base;
  }

  /* ---- Exportação / Importação completa da biblioteca ---- */
  function exportLibraryBundle(onlyKeys) {
    const ks = Array.isArray(onlyKeys) && onlyKeys.length ? onlyKeys.filter(k => KEYS.includes(k)) : KEYS;
    return {
      format: 'batalha-automatos.content',
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      generator: 'Modo Desenvolvedor — Biblioteca de IAs',
      aiLibrary: ks.map(k => {
        const pack = classPackData(k);
        // Na exportação completa de backup, inclui todos os 5 níveis (marcando modified) para portabilidade integral
        const allLevels = {};
        for (const lv of LEVELS) {
          const info = entryInfo(k, lv);
          allLevels[String(lv)] = {
            schemaVersion: SCHEMA_VERSION,
            updatedAt: info.updatedAt || null,
            modified: info.modified,
            baseHash: factoryHash(k, lv),
            program: clone(info.rawProgram || info.program)
          };
        }
        return { key: k, rev: pack.rev, schemaVersion: SCHEMA_VERSION, levels: allLevels };
      })
    };
  }

  function importLibraryBundle(bundle, opts) {
    if (!bundle || typeof bundle !== 'object') return { ok: false, errors: ['Arquivo inválido.'] };
    let list = [];
    if (Array.isArray(bundle.aiLibrary)) list = bundle.aiLibrary;
    else if (bundle.aiLibrary && typeof bundle.aiLibrary === 'object') list = [bundle.aiLibrary];
    else return { ok: false, errors: ['O arquivo não contém dados de Biblioteca de IAs ("aiLibrary").'] };

    let imported = 0, warnings = 0;
    const errors = [];
    const preserveExisting = !!(opts && opts.preserveExisting);

    for (const clsItem of list) {
      if (!clsItem || !KEYS.includes(clsItem.key) || !clsItem.levels || typeof clsItem.levels !== 'object') {
        errors.push(`Entrada de classe inválida ignorada: ${clsItem && clsItem.key}`);
        continue;
      }
      const k = clsItem.key;
      for (const lv of LEVELS) {
        const rawEntry = clsItem.levels[String(lv)] || clsItem.levels[lv];
        if (!rawEntry) continue;
        // Se exportado com flag explícita `modified === false` e igual à fábrica, respeita como fábrica
        const norm = normalizeEntryPayload(rawEntry, k, lv);
        if (!norm) continue;
        if (preserveExisting && customStore.classes[k] && customStore.classes[k][String(lv)]) continue;
        if (rawEntry.modified === false && fp(norm.program) === factoryHash(k, lv)) continue;

        const compat = inspectProgramCompat(norm.program, k);
        if (compat.status === 'review') warnings++;
        customStore.classes[k] = customStore.classes[k] || {};
        customStore.classes[k][String(lv)] = {
          schemaVersion: norm.schemaVersion,
          updatedAt: norm.updatedAt || new Date().toISOString(),
          baseHash: norm.baseHash || factoryHash(k, lv),
          program: norm.program
        };
        imported++;
      }
    }
    saveCustomStore();
    return { ok: true, imported, warnings, errors };
  }

  function allReviewEntries() {
    const out = [];
    for (const k of KEYS) for (const lv of LEVELS) {
      const info = entryInfo(k, lv);
      if (info.compatStatus !== 'ok') out.push(info);
    }
    return out;
  }

  return {
    STORAGE_KEY,
    SCHEMA_VERSION,
    KEYS,
    LEVELS,
    LEVEL_META,
    ENTITY_META,
    get,
    entryInfo,
    saveCustom,
    restoreOriginal,
    restoreFromPack,
    classPackData,
    classOrigin,
    summarize,
    inspectProgramCompat,
    buildEnemyBundle,
    applyClassToBundle,
    exportLibraryBundle,
    importLibraryBundle,
    allReviewEntries,
    reload: loadFromPacksAndLocal,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
})();
