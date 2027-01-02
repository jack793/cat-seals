const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const DB_KEY = 'cat_seals_db_v2';
const MISSION_KEY = 'cat_seals_active_mission_v1';

function createGame() {
  const data = new Map();
  const game = {
    ACTIVE_MISSION_KEY: MISSION_KEY,
    console: { error() {} },
    state: { devMode: false },
    failDbWrite: false,
    localStorage: {
      getItem(key) { return data.get(key) ?? null; },
      setItem(key, value) {
        if (key === DB_KEY && game.failDbWrite) throw new Error('storage full');
        data.set(key, String(value));
      },
      removeItem(key) { data.delete(key); }
    }
  };
  vm.createContext(game);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/db.js'), 'utf8'), game);
  const first = game.dbCreateCaptain('Rita', 'sterilizzata');
  const second = game.dbCreateCaptain('Jack', 'castrato');
  return { game, data, first, second };
}

test('deleting the active profile removes its checkpoint and preserves other profiles and settings', () => {
  const { game, data, first, second } = createGame();
  game.dbSelectCaptain(first.code);
  game.dbUnlockAchievement('first_mission');
  game.dbRecordChallenge('CS-ABC234', 1234);
  const otherBefore = JSON.stringify(game.dbLoad().captains[second.code]);
  data.set(MISSION_KEY, JSON.stringify({ captainCode: first.code, score: 123 }));
  data.set('audio-setting', 'muted');
  const db = JSON.parse(data.get(DB_KEY));
  db.extraSetting = 'preserve';
  data.set(DB_KEY, JSON.stringify(db));

  assert.equal(game.dbDeleteCaptain(first.code).ok, true);
  const saved = JSON.parse(data.get(DB_KEY));
  assert.equal(saved.captains[first.code], undefined);
  assert.equal(JSON.stringify(saved.captains[second.code]), otherBefore);
  assert.equal(saved.activeCaptainCode, null);
  assert.equal(saved.extraSetting, 'preserve');
  assert.equal(data.has(MISSION_KEY), false);
  assert.equal(data.get('audio-setting'), 'muted');
});

test('deleting a different profile preserves checkpoints belonging to another or anonymous owner', () => {
  for (const owner of ['other', null]) {
    const { game, data, first, second } = createGame();
    const raw = JSON.stringify({ captainCode: owner === 'other' ? second.code : null, score: 123 });
    data.set(MISSION_KEY, raw);
    assert.equal(game.dbDeleteCaptain(first.code).ok, true);
    assert.equal(data.get(MISSION_KEY), raw);
    assert.equal(game.dbGetActiveCaptain().code, second.code);
  }
});

test('a failed database write restores the deleted checkpoint and reports the error', () => {
  const { game, data, first } = createGame();
  game.dbSelectCaptain(first.code);
  const before = data.get(DB_KEY);
  const checkpoint = JSON.stringify({ captainCode: first.code, score: 123 });
  data.set(MISSION_KEY, checkpoint);
  game.failDbWrite = true;
  const result = game.dbDeleteCaptain(first.code);
  assert.equal(result.ok, false);
  assert.match(result.error, /Impossibile eliminare/);
  assert.equal(data.get(DB_KEY), before);
  assert.equal(data.get(MISSION_KEY), checkpoint);
});

test('unreadable checkpoints or unknown profiles never delete data', () => {
  const { game, data, first } = createGame();
  const before = data.get(DB_KEY);
  data.set(MISSION_KEY, '{bad json');
  assert.equal(game.dbDeleteCaptain(first.code).ok, false);
  assert.equal(data.get(DB_KEY), before);
  assert.equal(data.get(MISSION_KEY), '{bad json');
  assert.equal(game.dbDeleteCaptain('CPT-MISSING').ok, false);
  assert.equal(data.get(DB_KEY), before);
});
