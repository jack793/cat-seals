const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
  const storage = new Map();
  const elements = new Map();
  const game = {
    console, Math, setTimeout, clearTimeout, setInterval, clearInterval,
    cancelAnimationFrame() {},
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: key => storage.delete(key)
    },
    document: {
      getElementById(id) {
        if (!elements.has(id)) elements.set(id, {
          style: {}, classList: { toggle() {} },
          addEventListener(type, handler) { this[type] = handler; }
        });
        return elements.get(id);
      },
      querySelectorAll: () => []
    },
    screenEl: { innerHTML: '' },
    closeExitModal() {},
    renderHome() { game.homeShown = true; },
    showToast() {},
    updateHUD() {},
    renderAgentAvatar: () => '',
    renderMinigameTutorial(_key, _agent, start) { start(); }
  };
  vm.createContext(game);
  for (const file of ['data/roster.js', 'data/acts.js', 'db.js', 'engine.js', 'ui/training.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file), 'utf8'), game);
  }
  return { game, storage, elements, state: vm.runInContext('state', game) };
}

test('training is locked until the active captain defeats Trumper', () => {
  const { game, state } = createGame();
  game.dbCreateCaptain('Tester', 'sterilizzata');
  game.enterTraining();
  assert.equal(state.trainingMode, false);

  const db = game.dbLoad();
  db.captains[db.activeCaptainCode].secretCleared = true;
  game.dbSave(db);
  game.enterTraining();
  assert.equal(state.trainingMode, true);
  assert.equal(state.devMode, true);
});

test('training protects the saved mission and achievements, then restores state', () => {
  const { game, storage, state } = createGame();
  const captain = game.dbCreateCaptain('Tester', 'sterilizzata');
  const db = game.dbLoad();
  db.captains[captain.code].secretCleared = true;
  game.dbSave(db);
  const checkpoint = '{"score":777,"stageIndex":2}';
  storage.set('cat_seals_active_mission_v1', checkpoint);
  state.score = 777;
  state.seedStr = 'CS-ABC234';
  state.stageResults = [{ stageId: 's1' }];
  const originalRng = state.rng;

  game.enterTraining();
  game.setMissionActive(true);
  state.seedStr = 'CS-TEST23';
  game.saveActiveMission();
  assert.equal(game.dbUnlockAchievement('memory_fast'), false);
  game.exitTraining();

  assert.equal(storage.get('cat_seals_active_mission_v1'), checkpoint);
  assert.equal(state.score, 777);
  assert.equal(state.seedStr, 'CS-ABC234');
  assert.equal(state.rng, originalRng);
  assert.equal(state.trainingMode, false);
  assert.equal(state.devMode, false);
  assert.equal(game.homeShown, true);
});

test('every training level launches with the selected agent and supports retry', () => {
  const { game, elements } = createGame();
  const captain = game.dbCreateCaptain('Tester', 'sterilizzata');
  const db = game.dbLoad();
  db.captains[captain.code].secretCleared = true;
  game.dbSave(db);
  game.enterTraining();
  const agent = game.getAgent('sami');
  const calls = [];
  game.startStageMinigame = (stage, selected, done) => calls.push({ id: stage.id, selected, done });
  for (const [name, id] of [
    ['runBossCannonPhase', 'cannon'], ['runBossBombPuzzlePhase', 'bomb'],
    ['runBossJetpackPhase', 'jet'], ['runBossRpgPhase', 'rpg']
  ]) {
    game[name] = (selected, hp, done) => calls.push({ id, selected, hp, done });
  }
  const stages = vm.runInContext('ACTS[0].stages', game);
  const bosses = vm.runInContext('TRAINING_BOSS_LEVELS', game);
  for (const stage of stages) {
    game.launchTrainingLevel({ stage, tutorial: stage.type, title: stage.title }, agent);
  }
  for (const boss of bosses) {
    game.launchTrainingLevel({ boss, tutorial: boss.id, title: boss.title }, agent);
  }
  assert.deepEqual(calls.map(call => call.id), ['s1', 's2', 's3', 's4', 'cannon', 'bomb', 'jet', 'rpg']);
  assert.ok(calls.every(call => call.selected === agent));
  calls[6].done({ cleared: true, toast: 'Completato' });
  assert.match(game.screenEl.innerHTML, /Allenamento completato/);
  elements.get('btn-training-retry').click();
  assert.equal(calls.at(-1).id, 'jet');
  assert.equal(calls.at(-1).selected, agent);
  game.exitTraining();
});
