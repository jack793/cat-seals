/*************************************************************************
 * DB — Mini-database locale multi-Capitano (localStorage)
 * Salva profili Capitano con Codice Identificativo unico, record e partite.
 *************************************************************************/
const DB_KEY = 'cat_seals_db_v2';
const LEGACY_SAVE_KEY = 'cat_seals_save_v1';

function dbDefault() {
  return {
    introSeen: false,
    pendingAct1Unlock: false,
    activeCaptainCode: null,
    captains: {}
  };
}

function dbLoad() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        introSeen: Boolean(parsed.introSeen),
        pendingAct1Unlock: Boolean(parsed.pendingAct1Unlock),
        activeCaptainCode: parsed.activeCaptainCode || null,
        captains: parsed.captains && typeof parsed.captains === 'object' ? parsed.captains : {}
      };
    }

    // Migrazione silenziosa del vecchio salvataggio (se presente)
    const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const db = dbDefault();
      db.introSeen = Boolean(legacy.introSeen);
      return db;
    }
  } catch {
    // Ignora errori storage
  }
  return dbDefault();
}

function dbSave(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Ignora errori storage
  }
}

function generateCaptainCode(name, existingMap) {
  const clean = (name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  const prefix = (clean.slice(0, 4) || 'CATS').padEnd(3, 'X');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  for (let attempt = 0; attempt < 20; attempt++) {
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const code = `CPT-${prefix}-${suffix}`;
    if (!existingMap || !existingMap[code]) return code;
  }
  return `CPT-${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function dbGetActiveCaptain() {
  const db = dbLoad();
  if (!db.activeCaptainCode) return null;
  return db.captains[db.activeCaptainCode] || null;
}

function dbGetCaptainTitle(captain) {
  if (captain?.gender === 'sterilizzata') return 'CATpitana';
  if (captain?.gender === 'castrato') return 'CATpitano';
  return 'CATpitano/a';
}

function dbCreateCaptain(rawName, gender) {
  const name = (rawName || '').trim().slice(0, 20);
  if (!name || !['castrato', 'sterilizzata'].includes(gender)) return null;

  const db = dbLoad();
  const code = generateCaptainCode(name, db.captains);
  const captain = {
    code,
    name,
    gender,
    createdAt: new Date().toISOString(),
    bestScore: 0,
    bestRank: 'Nessuno',
    secretCleared: false,
    plays: 0,
    act1Unlocked: Boolean(db.pendingAct1Unlock),
    unlockedActs: ['act1'],
    history: [],
    achievements: {},
    challengeRecords: {}
  };
  db.pendingAct1Unlock = false;
  db.captains[code] = captain;
  db.activeCaptainCode = code;
  dbSave(db);
  return captain;
}

function dbUpdateCaptainGender(code, gender) {
  if (!['castrato', 'sterilizzata'].includes(gender)) return false;
  const db = dbLoad();
  const captain = db.captains[code];
  if (!captain) return false;
  captain.gender = gender;
  dbSave(db);
  return true;
}

function dbDeleteCaptain(code) {
  let checkpointRaw = null;
  let checkpointRemoved = false;
  try {
    const raw = localStorage.getItem(DB_KEY);
    const db = raw ? JSON.parse(raw) : null;
    if (!db || !db.captains || typeof db.captains !== 'object' || Array.isArray(db.captains)) {
      throw new Error('Database profili non disponibile o non valido');
    }
    if (!Object.prototype.hasOwnProperty.call(db.captains, code)) {
      return { ok: false, error: 'Profilo non trovato su questo dispositivo.' };
    }

    checkpointRaw = localStorage.getItem(ACTIVE_MISSION_KEY);
    if (checkpointRaw) {
      const checkpoint = JSON.parse(checkpointRaw);
      if (!checkpoint || typeof checkpoint !== 'object' || Array.isArray(checkpoint) ||
          (checkpoint.captainCode != null && typeof checkpoint.captainCode !== 'string')) {
        throw new Error('Impossibile verificare il proprietario della missione salvata');
      }
      if (checkpoint.captainCode === code) {
        localStorage.removeItem(ACTIVE_MISSION_KEY);
        checkpointRemoved = true;
      }
    }

    delete db.captains[code];
    if (db.activeCaptainCode === code) db.activeCaptainCode = null;
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return { ok: true };
  } catch (error) {
    console.error('Impossibile eliminare il profilo CAT-SEALs.', error);
    if (checkpointRemoved) {
      try {
        localStorage.setItem(ACTIVE_MISSION_KEY, checkpointRaw);
      } catch (restoreError) {
        console.error('Impossibile ripristinare la missione salvata.', restoreError);
        return { ok: false, error: 'Eliminazione non riuscita e missione non ripristinata: verifica i dati salvati.' };
      }
    }
    return { ok: false, error: 'Impossibile eliminare il profilo. Controlla i dati e lo spazio disponibile.' };
  }
}

function dbRecordMatch(entry) {
  if (state && state.devMode) return;
  const db = dbLoad();
  const c = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  if (!c) return;
  if (!Array.isArray(c.history)) c.history = [];
  c.history.unshift({
    date: new Date().toISOString(),
    score: entry.score || 0,
    rank: entry.rank || 'Recluta',
    seed: entry.seed || '',
    bossCleared: Boolean(entry.bossCleared),
    stages: Array.isArray(entry.stages) ? entry.stages : []
  });
  if (c.history.length > 30) c.history.length = 30;
  dbSave(db);
}

function dbFinalizeLatestMatch(seed, score, rank, bossCleared) {
  if (state && state.devMode) return false;
  const db = dbLoad();
  const c = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  const match = (Array.isArray(c?.history) ? c.history : []).find(item => item.seed === seed);
  if (!match) {
    console.error('Impossibile aggiornare lo storico: partita CAT-SEALs non trovata.', { seed });
    return false;
  }

  const bossStageName = 'Stage 5: Boss Segreto';
  const stages = (Array.isArray(match.stages) ? match.stages : [])
    .filter(stage => stage.stage !== bossStageName);
  const stagePoints = stages.reduce((total, stage) => total + (Number(stage.points) || 0), 0);
  const bossPoints = score - stagePoints;
  if (!Number.isFinite(bossPoints) || bossPoints < 0) {
    console.error('Impossibile aggiornare lo storico: punteggio boss non valido.', { seed, score, stagePoints });
    return false;
  }
  if (bossPoints > 0 || bossCleared) {
    stages.push({
      stage: bossStageName,
      agent: 'CAT-SEALs',
      points: bossPoints,
      success: Boolean(bossCleared)
    });
  }

  match.score = score;
  match.rank = rank;
  match.bossCleared = Boolean(bossCleared);
  match.stages = stages;
  dbSave(db);
  return true;
}

function dbGetChallengeRecord(seed) {
  const captain = dbGetActiveCaptain();
  return Number(captain?.challengeRecords?.[seed]) || 0;
}

function dbRecordChallenge(seed, score) {
  if (state && state.devMode) return;
  const db = dbLoad();
  const captain = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  if (!captain || !seed || !Number.isFinite(score)) return;
  if (!captain.challengeRecords || typeof captain.challengeRecords !== 'object') {
    captain.challengeRecords = {};
  }
  captain.challengeRecords[seed] = Math.max(Number(captain.challengeRecords[seed]) || 0, score);
  dbSave(db);
}

function dbGetAchievements() {
  const c = dbGetActiveCaptain();
  return (c && c.achievements && typeof c.achievements === 'object') ? c.achievements : {};
}

function dbSaveNikoEvent(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
    return true;
  } catch (error) {
    console.error('Impossibile salvare il rapporto di infermeria di Niko.', error);
    if (typeof showToast === 'function') showToast('Impossibile salvare il rapporto di Niko: controlla lo spazio disponibile.', 'red');
    return false;
  }
}

function dbPrepareNikoEvent() {
  if (state.devMode || !state.missionId) return false;
  const db = dbLoad();
  const captain = db.captains[db.activeCaptainCode];
  if (!captain || !/(brina|niko|bri|rita|rida)/i.test(captain.name || '')) return false;
  if (captain.nikoEvent) return Boolean(captain.nikoEvent.pending);
  captain.nikoEvent = { pending: true, startRunId: null, completedRuns: [], returnAnnounced: false };
  return dbSaveNikoEvent(db) ? true : null;
}

function dbCompleteNikoEvent() {
  if (state.devMode || !state.missionId) return false;
  const db = dbLoad();
  const captain = db.captains[db.activeCaptainCode];
  if (!captain?.nikoEvent?.pending) return false;
  captain.nikoEvent.pending = false;
  captain.nikoEvent.startRunId = state.missionId;
  captain.achievements ||= {};
  captain.achievements.niko_coccola ||= { unlockedAt: new Date().toISOString(), redeemedAt: null };
  return dbSaveNikoEvent(db);
}

function dbNikoUnavailable() {
  if (state.devMode) return false;
  const event = dbGetActiveCaptain()?.nikoEvent;
  if (!event || event.pending) return false;
  const completed = Array.isArray(event.completedRuns) ? event.completedRuns : [];
  return completed.length < 3 || (state.inMission && completed.includes(state.missionId));
}

function dbRecordNikoMission() {
  if (state.devMode || !state.missionId) return false;
  const db = dbLoad();
  const event = db.captains[db.activeCaptainCode]?.nikoEvent;
  if (!event || event.pending) return false;
  event.completedRuns ||= [];
  if (event.completedRuns.length >= 3 || event.completedRuns.includes(state.missionId)) return false;
  event.completedRuns.push(state.missionId);
  return dbSaveNikoEvent(db);
}

function dbAnnounceNikoReturn() {
  if (state.devMode) return false;
  const db = dbLoad();
  const event = db.captains[db.activeCaptainCode]?.nikoEvent;
  if (!event || event.pending || event.returnAnnounced || (event.completedRuns || []).length < 3) return false;
  event.returnAnnounced = true;
  return dbSaveNikoEvent(db);
}

function dbUnlockAchievement(achId) {
  if (state && state.devMode) return false;
  const db = dbLoad();
  const c = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  if (!c) return false;
  if (!c.achievements || typeof c.achievements !== 'object') c.achievements = {};
  if (c.achievements[achId]) return false;
  c.achievements[achId] = { unlockedAt: new Date().toISOString(), redeemedAt: null };
  dbSave(db);
  return true;
}

function dbRedeemAchievement(achId) {
  const db = dbLoad();
  const c = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  if (!c || !c.achievements || !c.achievements[achId]) return false;
  if (c.achievements[achId].redeemedAt) return false;
  c.achievements[achId].redeemedAt = new Date().toISOString();
  dbSave(db);
  return true;
}

function dbIsAct1Unlocked() {
  const db = dbLoad();
  const active = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  if (active) return Boolean(active.act1Unlocked);
  return Boolean(db.pendingAct1Unlock);
}

function dbMarkAct1Unlocked() {
  const db = dbLoad();
  const active = db.activeCaptainCode ? db.captains[db.activeCaptainCode] : null;
  if (active) {
    active.act1Unlocked = true;
  } else {
    db.pendingAct1Unlock = true;
  }
  dbSave(db);
}

function dbSelectCaptain(rawCode) {
  const code = (rawCode || '').trim().toUpperCase();
  if (!code) return null;
  const db = dbLoad();
  if (!db.captains[code]) return null;
  db.activeCaptainCode = code;
  dbSave(db);
  return db.captains[code];
}

function dbListCaptains() {
  const db = dbLoad();
  return Object.values(db.captains).sort((a, b) => (b.bestScore || 0) - (a.bestScore || 0));
}

function dbIsIntroSeen() {
  return dbLoad().introSeen;
}

function dbMarkIntroSeen() {
  const db = dbLoad();
  db.introSeen = true;
  dbSave(db);
}

// Esporta/Importa profilo CATpitano completo (Record, Storico Partite, Premietti, Sblocchi)
function dbExportCaptainToken(captain) {
  if (!captain) return '';
  const compactAch = {};
  if (captain.achievements && typeof captain.achievements === 'object') {
    for (const [k, v] of Object.entries(captain.achievements)) {
      if (v) compactAch[k] = [v.unlockedAt || '', v.redeemedAt || ''];
    }
  }
  const compactHist = Array.isArray(captain.history)
    ? captain.history.slice(0, 30).map(m => [
        m.date || '',
        m.score || 0,
        m.rank || 'Recluta',
        m.seed || '',
        m.bossCleared ? 1 : 0,
        Array.isArray(m.stages) ? m.stages.map(st => [st.stage || '', st.agent || '', st.points || 0, st.success ? 1 : 0]) : []
      ])
    : [];

  const payload = {
    c: captain.code,
    n: captain.name,
    g: captain.gender || null,
    b: captain.bestScore || 0,
    r: captain.bestRank || 'Nessuno',
    s: captain.secretCleared ? 1 : 0,
    p: captain.plays || 0,
    u: captain.act1Unlocked ? 1 : 0,
    a: compactAch,
    h: compactHist,
    ni: captain.nikoEvent || null
  };
  try {
    return 'CSB2-' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  } catch {
    return captain.code;
  }
}

function dbImportCaptainToken(rawToken) {
  const input = (rawToken || '').trim();
  if (!input) return { ok: false, error: 'Inserisci un codice CATpitano valido.' };

  // 1. Prima controlla se è un codice già presente nel DB locale (es. CPT-RITA-4K9M)
  const localFound = dbSelectCaptain(input);
  if (localFound) {
    return { ok: true, captain: localFound, mode: 'local' };
  }

  // 2. Decodifica token di backup completo (CSB2-...) o legacy (CSB1-...)
  if (input.startsWith('CSB2-') || input.startsWith('CSB1-')) {
    try {
      const json = decodeURIComponent(escape(atob(input.slice(5))));
      const p = JSON.parse(json);
      if (!p.c || !p.n) throw new Error('invalid');
      const code = String(p.c).toUpperCase();
      const db = dbLoad();
      const existing = db.captains[code];

      // Merge Premietti (unione di sblocchi + stato riscosso)
      const mergedAch = { ...(existing?.achievements || {}) };
      if (p.a && typeof p.a === 'object') {
        for (const [k, v] of Object.entries(p.a)) {
          const unlockedAt = Array.isArray(v) ? (v[0] || new Date().toISOString()) : (v?.unlockedAt || new Date().toISOString());
          const redeemedAt = Array.isArray(v) ? (v[1] || null) : (v?.redeemedAt || null);
          const prev = mergedAch[k];
          mergedAch[k] = {
            unlockedAt: prev?.unlockedAt || unlockedAt,
            redeemedAt: prev?.redeemedAt || redeemedAt || null
          };
        }
      }

      // Merge Storico Partite (deduplicato per data+seed)
      const importedHist = Array.isArray(p.h)
        ? p.h.map(m => Array.isArray(m) ? ({
            date: m[0] || '',
            score: Number(m[1]) || 0,
            rank: m[2] || 'Recluta',
            seed: m[3] || '',
            bossCleared: Boolean(m[4]),
            stages: Array.isArray(m[5]) ? m[5].map(st => ({
              stage: st[0] || '',
              agent: st[1] || '',
              points: Number(st[2]) || 0,
              success: Boolean(st[3])
            })) : []
          }) : m)
        : [];
      const seenKey = new Set();
      const mergedHist = [...importedHist, ...(existing?.history || [])].filter(m => {
        const key = `${m.date}|${m.seed}|${m.score}`;
        if (seenKey.has(key)) return false;
        seenKey.add(key);
        return true;
      }).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 30);

      const captain = {
        code,
        name: String(p.n).slice(0, 20),
        gender: ['castrato', 'sterilizzata'].includes(p.g) ? p.g : existing?.gender || null,
        createdAt: existing?.createdAt || new Date().toISOString(),
        bestScore: Math.max(Number(p.b) || 0, existing?.bestScore || 0),
        bestRank: (Number(p.b) || 0) >= (existing?.bestScore || 0) ? (p.r || 'Nessuno') : existing.bestRank,
        secretCleared: Boolean(p.s) || Boolean(existing?.secretCleared),
        plays: Math.max(Number(p.p) || 0, existing?.plays || 0, mergedHist.length),
        act1Unlocked: Boolean(p.u) || Boolean(existing?.act1Unlocked),
        unlockedActs: ['act1'],
        history: mergedHist,
        achievements: mergedAch,
        challengeRecords: existing?.challengeRecords || {}
      };
      const localEvent = existing?.nikoEvent;
      const importedEvent = p.ni && typeof p.ni === 'object' ? p.ni : null;
      if (localEvent || importedEvent) {
        const events = [localEvent, importedEvent].filter(Boolean);
        const started = events.find(event => !event.pending) || events[0];
        captain.nikoEvent = {
          pending: events.every(event => Boolean(event.pending)),
          startRunId: started.startRunId || null,
          completedRuns: [...new Set(events.flatMap(event => Array.isArray(event.completedRuns) ? event.completedRuns.filter(id => typeof id === 'string') : []))].slice(0, 3),
          returnAnnounced: events.some(event => Boolean(event.returnAnnounced))
        };
      }
      db.captains[captain.code] = captain;
      db.activeCaptainCode = captain.code;
      dbSave(db);
      return { ok: true, captain, mode: 'import' };
    } catch {
      return { ok: false, error: 'Codice backup non valido o corrotto.' };
    }
  }

  return { ok: false, error: 'Codice non trovato su questo dispositivo.' };
}
