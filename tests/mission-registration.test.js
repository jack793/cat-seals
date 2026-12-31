const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
  const game = {
    console,
    Math,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    cancelAnimationFrame() {},
    ACTS: [{ id: 'act1', stages: [{ id: 's1' }, { id: 's2' }] }],
    captain: null,
    captains: {},
    pendingRegistration: null,
    removedCheckpoint: 0,
    stageSelectCount: 0,
    hudHidden: true,
    document: {
      getElementById(id) {
        assert.equal(id, 'hud-score-container');
        return { classList: { toggle(name, hidden) {
          assert.equal(name, 'hidden');
          game.hudHidden = hidden;
        } } };
      }
    },
    dbGetActiveCaptain() { return game.captain; },
    dbSelectCaptain(code) {
      const captain = game.captains[code];
      if (captain) game.captain = captain;
      return captain || null;
    },
    renderCaptainSetup(onDone) { game.pendingRegistration = onDone; },
    renderStageSelect() { game.stageSelectCount++; },
    localStorage: {
      removeItem() { game.removedCheckpoint++; },
      setItem() {},
      getItem() { return null; }
    }
  };
  vm.createContext(game);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/engine.js'), 'utf8'), game);
  vm.runInContext('updateHUD = () => {}; showToast = () => {};', game);
  return game;
}

function getState(game) {
  return vm.runInContext('state', game);
}

test('a new challenge waits for registration without deleting a checkpoint', () => {
  const game = createGame();
  game.startNewMission('act1', 'CS-ABC234', true);

  assert.equal(getState(game).inMission, false);
  assert.equal(game.removedCheckpoint, 0);
  assert.equal(game.stageSelectCount, 0);
  assert.equal(typeof game.pendingRegistration, 'function');

  game.captain = { code: 'CPT-TEST-1234' };
  game.pendingRegistration();
  assert.equal(getState(game).inMission, true);
  assert.equal(game.hudHidden, false);
  assert.equal(getState(game).seedStr, 'CS-ABC234');
  assert.equal(getState(game).challengeMode, true);
  assert.equal(game.removedCheckpoint, 1);
  assert.equal(game.stageSelectCount, 1);
});

test('the score is visible only while a mission is active', () => {
  const game = createGame();
  game.setMissionActive(true);
  assert.equal(game.hudHidden, false);
  game.setMissionActive(false);
  assert.equal(game.hudHidden, true);
});

test('an anonymous checkpoint waits for registration before resuming', () => {
  const game = createGame();
  game.checkpoint = {
    actId: 'act1',
    stageIndex: 1,
    score: 200,
    seedStr: 'CS-ABC234',
    stageResults: [{ stageId: 's1', agentId: 'gigio', success: true }],
    currentEvent: { stageId: 's2' },
    captainCode: null
  };
  vm.runInContext('loadActiveMission = () => checkpoint;', game);

  assert.equal(game.resumeActiveMission(), false);
  assert.equal(getState(game).inMission, false);
  assert.equal(game.stageSelectCount, 0);

  game.captain = { code: 'CPT-TEST-1234' };
  game.pendingRegistration();
  assert.equal(getState(game).inMission, true);
  assert.equal(getState(game).score, 200);
  assert.equal(game.stageSelectCount, 1);
});

test('a saved mission can reactivate its registered owner', () => {
  const game = createGame();
  game.captains['CPT-TEST-1234'] = { code: 'CPT-TEST-1234' };
  game.checkpoint = {
    actId: 'act1',
    stageIndex: 1,
    score: 200,
    seedStr: 'CS-ABC234',
    stageResults: [{ stageId: 's1', agentId: 'gigio', success: true }],
    currentEvent: { stageId: 's2' },
    captainCode: 'CPT-TEST-1234'
  };
  vm.runInContext('loadActiveMission = () => checkpoint;', game);

  assert.equal(game.resumeActiveMission(), true);
  assert.equal(game.captain.code, 'CPT-TEST-1234');
  assert.equal(game.pendingRegistration, null);
  assert.equal(game.stageSelectCount, 1);
});

test('a checkpoint with a missing owner cannot resume under another profile', () => {
  const game = createGame();
  game.checkpoint = {
    actId: 'act1',
    stageIndex: 1,
    score: 200,
    seedStr: 'CS-ABC234',
    stageResults: [{ stageId: 's1', agentId: 'gigio', success: true }],
    currentEvent: { stageId: 's2' },
    captainCode: 'CPT-OWNER-1234'
  };
  vm.runInContext('loadActiveMission = () => checkpoint;', game);

  assert.equal(game.resumeActiveMission(), false);
  assert.equal(typeof game.pendingRegistration, 'function');

  game.captain = { code: 'CPT-OTHER-1234' };
  game.pendingRegistration();
  assert.equal(getState(game).inMission, false);
  assert.equal(game.stageSelectCount, 0);
  assert.equal(game.removedCheckpoint, 0);
});

test('developer mode cannot delete the saved run', () => {
  const game = createGame();
  getState(game).devMode = true;
  game.clearActiveMission();
  assert.equal(game.removedCheckpoint, 0);
});

test('developer mission entry points also require a registered captain', () => {
  const game = createGame();
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/ui/devMenu.js'), 'utf8'), game);

  for (const launch of [
    () => game.enterDevAdmin(),
    () => game.launchDevStage({ type: 'memory' }),
    () => game.launchDevBoss()
  ]) {
    game.pendingRegistration = null;
    launch();
    assert.equal(typeof game.pendingRegistration, 'function');
    assert.equal(getState(game).inMission, false);
    assert.equal(getState(game).devMode, false);
  }
});
