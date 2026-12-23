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

function dbCreateCaptain(rawName) {
  const name = (rawName || '').trim().slice(0, 20);
  if (!name) return null;

  const db = dbLoad();
  const code = generateCaptainCode(name, db.captains);
  const captain = {
    code,
    name,
    createdAt: new Date().toISOString(),
    bestScore: 0,
    bestRank: 'Nessuno',
    secretCleared: false,
    plays: 0,
    act1Unlocked: Boolean(db.pendingAct1Unlock),
    unlockedActs: ['act1'],
    history: [],
    achievements: {}
  };
  db.pendingAct1Unlock = false;
  db.captains[code] = captain;
  db.activeCaptainCode = code;
  dbSave(db);
  return captain;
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

function dbGetAchievements() {
  const c = dbGetActiveCaptain();
  return (c && c.achievements && typeof c.achievements === 'object') ? c.achievements : {};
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

// Esporta/Importa profilo Capitano come token compatto per trasferirlo tra dispositivi
function dbExportCaptainToken(captain) {
  if (!captain) return '';
  const payload = {
    c: captain.code,
    n: captain.name,
    b: captain.bestScore || 0,
    r: captain.bestRank || 'Nessuno',
    s: captain.secretCleared ? 1 : 0,
    p: captain.plays || 0
  };
  try {
    return 'CSB1-' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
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

  // 2. Altrimenti prova a decodificare un token di backup esportato (CSB1-...)
  if (input.startsWith('CSB1-')) {
    try {
      const json = decodeURIComponent(escape(atob(input.slice(5))));
      const p = JSON.parse(json);
      if (!p.c || !p.n) throw new Error('invalid');
      const db = dbLoad();
      const existing = db.captains[p.c];
      const captain = {
        code: String(p.c).toUpperCase(),
        name: String(p.n).slice(0, 20),
        createdAt: existing?.createdAt || new Date().toISOString(),
        bestScore: Math.max(Number(p.b) || 0, existing?.bestScore || 0),
        bestRank: (Number(p.b) || 0) >= (existing?.bestScore || 0) ? (p.r || 'Nessuno') : existing.bestRank,
        secretCleared: Boolean(p.s) || Boolean(existing?.secretCleared),
        plays: Math.max(Number(p.p) || 0, existing?.plays || 0),
        unlockedActs: ['act1'],
        history: existing?.history || []
      };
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
