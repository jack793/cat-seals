/*************************************************************************
 * ENGINE — PRNG con seed, stato partita, localStorage, utility
 *************************************************************************/
const STORAGE_KEY = 'cat_seals_save_v1';

// Fasce di punteggio ufficiali dei Gradi CAT-SEALs (sblocco segreto a 1500 pt)
const RANKS = [
  { id: 'recluta',  name: 'Recluta',          icon: '🐱', min: 0,    max: 999,  rangeLabel: '0 – 999 pt',       desc: 'Primo approccio alla vita da agente felino.' },
  { id: 'agente',   name: 'Agente',           icon: '🐾', min: 1000, max: 1249, rangeLabel: '1.000 – 1.249 pt', desc: 'Operativo affidabile, la Margherita è al sicuro.' },
  { id: 'scelto',   name: 'Agente Scelto',    icon: '⚡', min: 1250, max: 1499, rangeLabel: '1.250 – 1.499 pt', desc: 'Riflessi micio-diali, quasi al vertice della squadra!' },
  { id: 'leggenda', name: 'Leggenda',         icon: '🏆', min: 1500, max: null, rangeLabel: '1.500+ pt',        desc: 'Livello massimo di autorizzazione operativa!' },
  { id: 'supremo',  name: 'Leggenda Supremo', icon: '👑', min: null, max: null, rangeLabel: 'Impresa Finale',   desc: 'Riservato a chi completa l’operazione più segreta di tutte.' }
];

function getRankForScore(score) {
  if (score >= 1500) return 'Leggenda';
  if (score >= 1250) return 'Agente Scelto';
  if (score >= 1000) return 'Agente';
  return 'Recluta';
}

const state = {
  actId: 'act1',
  stageIndex: 0,
  score: 0,
  seedStr: '',
  rng: Math.random,
  selectedAgentId: null,
  stageResults: [],
  bossDefeated: false,
  banishedBossAgentId: null,
  inMission: false,
  paused: false,
  devMode: false,
  seenBriefing: false,
  seenStageIntros: {},
  dossierViewed: new Set(),
  activeTimer: null,
  activeSubTimer: null,
  activeRaf: null,
  currentEvent: '',
  eventApproach: 'steady',
  challengeMode: false,
  challengeRule: null,
  secretEndingUnlocked: false,
  missionIntel: {},
};

// Hash stringa -> numero per PRNG deterministico basato sul Codice Missione
function xmur3(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

function mulberry32(a) {
  return function() {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateSeedCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'CS-';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function normalizeMissionSeed(value) {
  const code = String(value || '').trim().toUpperCase().replace(/\s+/g, '');
  return /^CS-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(code) ? code : null;
}

function getChallengeRule(seedCode) {
  const seedFn = xmur3(`challenge:${seedCode}`);
  const random = mulberry32(seedFn());
  return random() < 0.5
    ? { id: 'allarme', name: 'Allarme Rosso', desc: 'Ritmo più serrato in tutte le prove.' }
    : { id: 'staffetta', name: 'Staffetta Obbligata', desc: 'Ogni stage richiede un agente diverso.' };
}

function getStagePaceMultiplier() {
  const eventPace = state.eventApproach === 'bold' ? 1.15 : 0.92;
  const challengePace = state.challengeMode && state.challengeRule?.id === 'allarme' ? 1.15 : 1;
  return eventPace * challengePace;
}

function getEventPointsBonus() {
  return state.eventApproach === 'bold' ? 70 : 0;
}

function loadSave() {
  const db = dbLoad();
  const active = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  if (!active) {
    return {
      bestScore: 0,
      bestRank: 'Nessuno',
      secretCleared: false,
      plays: 0,
      unlockedActs: ['act1'],
      introSeen: db.introSeen
    };
  }
  return {
    bestScore: active.bestScore || 0,
    bestRank: active.bestRank || 'Nessuno',
    secretCleared: Boolean(active.secretCleared),
    plays: active.plays || 0,
    unlockedActs: active.unlockedActs || ['act1'],
    introSeen: db.introSeen
  };
}

function writeSave(data) {
  if (state.devMode) return;
  const db = dbLoad();
  if (typeof data.introSeen === 'boolean') {
    db.introSeen = data.introSeen;
  }
  if (db.activeCaptainCode && db.captains[db.activeCaptainCode]) {
    const c = db.captains[db.activeCaptainCode];
    c.bestScore = data.bestScore ?? c.bestScore;
    c.bestRank = data.bestRank ?? c.bestRank;
    c.secretCleared = data.secretCleared ?? c.secretCleared;
    c.plays = data.plays ?? c.plays;
    c.unlockedActs = data.unlockedActs ?? c.unlockedActs;
  }
  dbSave(db);
}

function getCurrentAct() {
  return ACTS.find(a => a.id === state.actId) || ACTS[0];
}

function getAgent(id) {
  return ROSTER.find(a => a.id === id) || ROSTER[0];
}

function getSquadCombo(previousAgentId, agent) {
  if (!previousAgentId || previousAgentId === agent.id) return null;
  const previous = getAgent(previousAgentId);
  const handoff = {
    gigio: 'ha già preparato il piano',
    niko: 'ha aperto la strada a tutta velocità',
    morga: 'ha bloccato il bersaglio con il suo soffio',
    sami: 'ha già morso il problema'
  }[previous.id];
  return {
    points: 35,
    text: `${previous.name} ${handoff}. ${agent.name}, tocca a te!`
  };
}

function clearLoops() {
  state.paused = false;
  if (state.activeTimer) {
    clearInterval(state.activeTimer);
    clearTimeout(state.activeTimer);
    state.activeTimer = null;
  }
  if (state.activeSubTimer) {
    clearInterval(state.activeSubTimer);
    clearTimeout(state.activeSubTimer);
    state.activeSubTimer = null;
  }
  if (state.activeRaf) {
    cancelAnimationFrame(state.activeRaf);
    state.activeRaf = null;
  }
}

function showToast(msg, tone = 'emerald') {
  const toast = document.getElementById('toast');
  const inner = document.getElementById('toast-inner');
  const border = tone === 'red' ? 'border-red-500/80 text-red-200'
               : tone === 'gold' ? 'border-amber-400/80 text-amber-200'
               : 'border-emerald-500/80 text-emerald-200';
  inner.className = `bg-slate-900/95 border ${border} font-mono text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl text-center`;
  inner.textContent = msg;
  toast.style.opacity = '1';
  setTimeout(() => { toast.style.opacity = '0'; }, 2000);
}

function updateHUD() {
  document.getElementById('hud-score').textContent = state.score;
}

// Feedback aptico + SFX coordinato (no-op silenzioso se disattivato o non supportato)
function haptic(kind = 'error', { silent = false } = {}) {
  if (!silent && typeof sfx === 'function') {
    if (kind === 'error') sfx('error');
    else if (kind === 'hit') sfx('hit');
    else if (kind === 'heavy') sfx('perfect');
    else if (kind === 'victory') sfx('victory');
  }
  try {
    if (!navigator || typeof navigator.vibrate !== 'function') return;
    if (kind === 'error') navigator.vibrate([45, 35, 65]);
    else if (kind === 'hit') navigator.vibrate(20);
    else if (kind === 'heavy') navigator.vibrate([60, 40, 90]);
    else if (kind === 'victory') navigator.vibrate([90, 50, 90, 50, 140, 60, 220]);
  } catch {
    // Ignora su browser senza supporto vibrazione
  }
}

// Calcola il Bonus Rischio quando il giocatore sceglie un agente con stat bassa per lo stage
function getRiskBonus(agent, stage) {
  const statVal = agent.stats[stage.bestStat] || 3;
  if (statVal <= 2) return 90;
  if (statVal === 3) return 40;
  return 0;
}

function startNewMission(actId = 'act1', seedCode = null, challengeMode = false) {
  clearLoops();
  state.actId = actId;
  state.stageIndex = 0;
  state.score = 0;
  state.selectedAgentId = null;
  state.stageResults = [];
  state.bossDefeated = false;
  state.banishedBossAgentId = null;
  state.inMission = true;
  state.seenBriefing = false;
  state.seenStageIntros = {};
  state.dossierViewed = new Set();
  state.seedStr = seedCode || generateSeedCode();
  state.challengeMode = Boolean(challengeMode);
  state.challengeRule = state.challengeMode ? getChallengeRule(state.seedStr) : null;
  state.eventApproach = 'steady';
  state.currentEvent = '';
  state.secretEndingUnlocked = false;
  state.missionIntel = {};
  const seedFn = xmur3(state.seedStr);
  state.rng = mulberry32(seedFn());
  updateHUD();
  renderStageSelect();
}
