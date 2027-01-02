/*************************************************************************
 * ENGINE — PRNG con seed, stato partita, localStorage, utility
 *************************************************************************/
const STORAGE_KEY = 'cat_seals_save_v1';
const ACTIVE_MISSION_KEY = 'cat_seals_active_mission_v1';

// Fasce di punteggio ufficiali dei Gradi CAT-SEALs (sblocco segreto a 2000 pt)
const RANKS = [
  { id: 'recluta',  name: 'Gattino Recluta',       icon: '🐱', min: 0,    max: 999,  rangeLabel: '0 – 999 pt',       desc: 'La prima zampata nel mondo delle operazioni feline.' },
  { id: 'agente',   name: 'Agente Zampante',      icon: '🐾', min: 1000, max: 1249, rangeLabel: '1.000 – 1.249 pt', desc: 'Operativo affidabile: la Margherita è in buone zampe.' },
  { id: 'scelto',   name: 'Agente Purr-scelto',   icon: '⚡', min: 1250, max: 1499, rangeLabel: '1.250 – 1.499 pt', desc: 'Riflessi felini e fusa tattiche da vero professionista.' },
  { id: 'leggenda', name: 'Leggenda Felina',      icon: '🏆', min: 1500, max: 1999, rangeLabel: '1.500 – 1.999 pt', desc: 'Una leggenda con baffi, artigli e nervi d’acciaio.' },
  { id: 'suprema',  name: 'Miaestà Suprema',       icon: '👑', min: 2000, max: null, rangeLabel: '2.000+ pt',        desc: 'Il grado più alto: solo una squadra purr-fetta può ottenerlo.' },
  { id: 'boss',     name: 'Miaestà dei CAT-SEALs', icon: '🐈‍⬛', min: null, max: null, rangeLabel: 'Boss segreto sconfitto', desc: 'Riservato a chi completa e vince l’operazione più segreta.' }
];

function getRankForScore(score) {
  return RANKS.find(rank => rank.min !== null && score >= rank.min && (rank.max === null || score <= rank.max))?.name
    || RANKS[0].name;
}

const state = {
  actId: 'act1',
  stageIndex: 0,
  score: 0,
  seedStr: '',
  missionId: '',
  rng: Math.random,
  selectedAgentId: null,
  stageResults: [],
  bossDefeated: false,
  banishedBossAgentId: null,
  inMission: false,
  paused: false,
  devMode: false,
  trainingMode: false,
  seenBriefing: false,
  seenStageIntros: {},
  seenStageBanners: {},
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
  rngCalls: 0,
  inBoss: false,
  bossProgress: null,
  preBossScore: null,
  stageCompletedPending: false,
  stageRngStartCalls: 0,
  summaryRecorded: false,
};

function setMissionActive(active) {
  state.inMission = active;
  document.getElementById('hud-score-container').classList.toggle('hidden', !active);
}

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

function createMissionRng(seed, calls = 0) {
  const seedFn = xmur3(seed);
  const random = mulberry32(seedFn());
  state.rngCalls = 0;
  state.rng = () => {
    state.rngCalls++;
    return random();
  };
  for (let i = 0; i < calls; i++) state.rng();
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

function getStageDisplayTitle(result) {
  const legacyStages = {
    'Stage 2: La Schiacciata in Volo': 1,
    'Stage 3: Imboscata in Palestra USA': 2,
    'Stage 4: Il Grande Blocco di Brina': 3
  };
  const index = legacyStages[result.stage];
  if (Number.isInteger(index)) return ACTS[0].stages[index].title;
  if (result.stage === 'Stage 5: Boss Segreto') return `Stage 5: ${ACTS[0].secretBoss.title}`;
  return result.stage;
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

function clearActiveMission() {
  if (state.devMode) return;
  try {
    localStorage.removeItem(ACTIVE_MISSION_KEY);
  } catch (error) {
    console.error('Impossibile cancellare il salvataggio della missione CAT-SEALs.', error);
  }
}

function saveActiveMission() {
  if (!state.inMission || state.devMode || !state.seedStr || state.stageResults.length === 0) return;
  const activeCaptain = dbGetActiveCaptain();
  const checkpoint = {
    version: 1,
    actId: state.actId,
    stageIndex: state.stageIndex + (state.stageCompletedPending ? 1 : 0),
    stageCompletedPending: state.stageCompletedPending,
    score: state.score,
    seedStr: state.seedStr,
    missionId: state.missionId,
    rngCalls: state.rngCalls,
    stageRngStartCalls: state.stageRngStartCalls,
    stageResults: state.stageResults,
    challengeMode: state.challengeMode,
    eventApproach: state.eventApproach,
    currentEvent: state.currentEvent,
    inBoss: state.inBoss,
    bossProgress: state.bossProgress,
    banishedBossAgentId: state.banishedBossAgentId,
    preBossScore: state.preBossScore,
    secretEndingUnlocked: state.secretEndingUnlocked,
    summaryRecorded: state.summaryRecorded,
    captainCode: activeCaptain?.code || null,
    savedAt: new Date().toISOString()
  };
  try {
    localStorage.setItem(ACTIVE_MISSION_KEY, JSON.stringify(checkpoint));
  } catch (error) {
    console.error('Impossibile salvare la missione CAT-SEALs in corso.', error);
  }
}

function loadActiveMission() {
  try {
    const raw = localStorage.getItem(ACTIVE_MISSION_KEY);
    if (!raw) return null;
    const checkpoint = JSON.parse(raw);
    const act = ACTS.find(item => item.id === checkpoint.actId);
    if (
      checkpoint.version !== 1 ||
      !act ||
      !normalizeMissionSeed(checkpoint.seedStr) ||
      !Number.isInteger(checkpoint.stageIndex) ||
      checkpoint.stageIndex < 0 ||
      checkpoint.stageIndex > act.stages.length ||
      !Number.isFinite(checkpoint.score) ||
      !Array.isArray(checkpoint.stageResults)
    ) {
      clearActiveMission();
      return null;
    }
    return checkpoint;
  } catch (error) {
    console.error('Impossibile leggere il salvataggio della missione CAT-SEALs.', error);
    clearActiveMission();
    return null;
  }
}

function requireRegisteredCaptain(onRegistered) {
  if (dbGetActiveCaptain()) return true;
  renderCaptainSetup(onRegistered);
  return false;
}

function resumeActiveMission() {
  const checkpoint = loadActiveMission();
  if (!checkpoint) return false;

  if (checkpoint.captainCode && dbGetActiveCaptain()?.code !== checkpoint.captainCode) {
    if (!dbSelectCaptain(checkpoint.captainCode)) {
      if (!requireRegisteredCaptain(resumeActiveMission)) {
        showToast('Accedi con il profilo della missione salvata.', 'gold');
        return false;
      }
      showToast('Il CATpitano della missione salvata non è disponibile su questo dispositivo.', 'red');
      return false;
    }
  }

  if (!requireRegisteredCaptain(resumeActiveMission)) return false;

  clearLoops();
  state.actId = checkpoint.actId;
  state.stageIndex = checkpoint.stageIndex;
  state.stageCompletedPending = false;
  state.score = checkpoint.score;
  state.seedStr = checkpoint.seedStr;
  state.missionId = checkpoint.missionId || `legacy:${checkpoint.seedStr}:${checkpoint.savedAt || ''}`;
  state.stageResults = checkpoint.stageResults;
  state.selectedAgentId = null;
  state.challengeMode = Boolean(checkpoint.challengeMode);
  state.challengeRule = state.challengeMode ? getChallengeRule(state.seedStr) : null;
  state.eventApproach = checkpoint.eventApproach === 'bold' ? 'bold' : 'steady';
  state.currentEvent = checkpoint.currentEvent || '';
  state.inBoss = Boolean(checkpoint.inBoss);
  state.bossProgress = checkpoint.bossProgress || null;
  state.banishedBossAgentId = checkpoint.banishedBossAgentId || null;
  state.preBossScore = Number.isFinite(checkpoint.preBossScore) ? checkpoint.preBossScore : null;
  const resumeAfterCompletedStage = checkpoint.stageCompletedPending ||
    checkpoint.stageIndex >= getCurrentAct().stages.length;
  state.stageRngStartCalls = resumeAfterCompletedStage
    ? checkpoint.rngCalls || 0
    : checkpoint.stageRngStartCalls || 0;
  state.secretEndingUnlocked = Boolean(checkpoint.secretEndingUnlocked);
  // I vecchi checkpoint senza flag: il riepilogo era già registrato solo se raggiunto
  state.summaryRecorded = checkpoint.summaryRecorded ??
    (!checkpoint.stageCompletedPending && checkpoint.stageIndex >= getCurrentAct().stages.length);
  setMissionActive(true);
  state.seenBriefing = true;
  const startingNewStage = checkpoint.stageCompletedPending ||
    checkpoint.currentEvent?.stageId !== getCurrentAct().stages[state.stageIndex]?.id;
  const seenStages = getCurrentAct().stages.slice(0, state.stageIndex + (startingNewStage ? 0 : 1));
  state.seenStageIntros = Object.fromEntries(seenStages.map(stage => [stage.id, true]));
  state.seenStageBanners = Object.fromEntries(seenStages.map(stage => [stage.id, true]));
  state.dossierViewed = new Set();
  state.missionIntel = Object.fromEntries(state.stageResults.map(result => [
    result.stageId,
    { success: result.success, agentId: result.agentId }
  ]));
  createMissionRng(
    state.seedStr,
    state.inBoss && Number.isFinite(state.bossProgress?.phaseRngStartCalls)
      ? state.bossProgress.phaseRngStartCalls
      : resumeAfterCompletedStage
        ? checkpoint.rngCalls || 0
        : state.stageRngStartCalls
  );
  updateHUD();

  if (state.inBoss) {
    renderSecretBoss();
  } else if (state.stageIndex >= getCurrentAct().stages.length) {
    renderSummary(true);
  } else {
    renderStageSelect();
  }
  showToast('🐾 Missione ripresa dal checkpoint tattico!', 'emerald');
  return true;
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

const BANNER_MS = 4000;
let toastTimer = null;

function showToast(msg, tone = 'emerald') {
  const toast = document.getElementById('toast');
  const inner = document.getElementById('toast-inner');
  const border = tone === 'red' ? 'border-red-500/80 text-red-200'
               : tone === 'gold' ? 'border-amber-400/80 text-amber-200'
               : 'border-emerald-500/80 text-emerald-200';
  inner.className = `bg-slate-900/95 border ${border} font-mono text-xs font-bold px-4 py-2.5 rounded-xl shadow-2xl text-center`;
  inner.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.opacity = '0'; }, BANNER_MS);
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

function getStageScoreMultiplier(agent, stage, success) {
  return success && getRiskBonus(agent, stage) > 0 ? agent.scoreMultiplier : 1;
}

function startNewMission(actId = 'act1', seedCode = null, challengeMode = false) {
  if (!requireRegisteredCaptain(() => startNewMission(actId, seedCode, challengeMode))) return;
  clearLoops();
  clearActiveMission();
  state.actId = actId;
  state.stageIndex = 0;
  state.score = 0;
  state.selectedAgentId = null;
  state.stageResults = [];
  state.bossDefeated = false;
  state.banishedBossAgentId = null;
  setMissionActive(true);
  state.seenBriefing = false;
  state.seenStageIntros = {};
  state.seenStageBanners = {};
  state.dossierViewed = new Set();
  state.seedStr = seedCode || generateSeedCode();
  state.missionId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  state.challengeMode = Boolean(challengeMode);
  state.challengeRule = state.challengeMode ? getChallengeRule(state.seedStr) : null;
  state.eventApproach = 'steady';
  state.currentEvent = '';
  state.secretEndingUnlocked = false;
  state.missionIntel = {};
  state.inBoss = false;
  state.bossProgress = null;
  state.preBossScore = null;
  state.stageCompletedPending = false;
  state.stageRngStartCalls = 0;
  state.summaryRecorded = false;
  createMissionRng(state.seedStr);
  updateHUD();
  if (typeof dbAnnounceNikoReturn === 'function' && dbAnnounceNikoReturn()) {
    showToast('🎉 SHADOW è tornato in servizio!', 'emerald');
  }
  saveActiveMission();
  renderStageSelect();
}
