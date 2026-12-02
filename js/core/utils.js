'use strict';
/* ===================== UTILITÁRIOS BÁSICOS ===================== */
const TEAMS = ['player', 'enemy'];
const other = t => t === 'player' ? 'enemy' : 'player';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HOOK = { sound: null };
