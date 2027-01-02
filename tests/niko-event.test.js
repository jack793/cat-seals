const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createGame() {
  const storage = new Map();
  const game = {
    console, Math, Date,
    state: { missionId: 'run-1', inMission: true, devMode: false },
    btoa: value => Buffer.from(value, 'binary').toString('base64'),
    atob: value => Buffer.from(value, 'base64').toString('binary'),
    localStorage: {
      getItem: key => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value)
    }
  };
  vm.createContext(game);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/db.js'), 'utf8'), game);
  return game;
}

test('the damaged-roof panel appears between the rooftop and the infirmary', () => {
  const game = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/data/story.js'), 'utf8'), game);
  const images = vm.runInContext(
    'STORY_SCENES.nikoInfirmary.panels.map(panel => panel.splash || STORY_SCENES.nikoInfirmary.splash)',
    game
  );
  assert.deepEqual(Array.from(images), [
    'assets/story/niko-special-event/niko-rooftop.jpg',
    'assets/story/niko-special-event/niko-roof-fall.jpg',
    'assets/story/niko-special-event/niko-infirmary.jpg',
    'assets/story/niko-special-event/niko-team.jpg'
  ]);
  for (const image of images) assert.ok(fs.existsSync(path.join(__dirname, '..', image)), image);
});

test('home and rewards show the secret reward in their totals only after it is unlocked', () => {
  const element = { addEventListener() {}, classList: { add() {}, remove() {} } };
  const game = {
    screenEl: { innerHTML: '' },
    document: {
      getElementById(id) {
        if (id === 'screen') return game.screenEl;
        return ['btn-training', 'btn-resume-mission', 'btn-new-mission', 'btn-install-pwa'].includes(id)
          ? null : element;
      },
      querySelector() { return null; },
      querySelectorAll() { return []; }
    },
    state: {},
    ROSTER: [],
    ACTS: [{}],
    clearLoops() {}, setMissionActive() {}, closeExitModal() {},
    loadActiveMission() { return null; },
    loadSave() { return { secretCleared: false, bestScore: 0, bestRank: 'Recluta', plays: 0 }; },
    dbGetActiveCaptain() { return null; },
    dbGetAchievements() { return game.achievements; }
  };
  vm.createContext(game);
  for (const file of ['js/data/premietti.js', 'js/ui/premietti.js', 'js/ui/screens.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), game);
  }
  game.achievements = Object.fromEntries(
    vm.runInContext('PREMIETTI.filter(p => !p.secret).map(p => p.id)', game)
      .map(id => [id, { redeemedAt: null }])
  );
  const assertCounts = (count, showSecret) => {
    game.renderHome();
    const homeButton = game.screenEl.innerHTML.match(/<button id="btn-premietti"[\s\S]*?<\/button>/)[0];
    assert.ok(homeButton.includes(`${count}/${count}`));
    game.renderPremietti(() => {});
    assert.ok(game.screenEl.innerHTML.includes(`${count}/${count}`));
    assert.equal(game.screenEl.innerHTML.includes('Spese Mediche per Shadow'), showSecret);
  };
  assertCounts(20, false);
  game.achievements.niko_coccola = { redeemedAt: null };
  assertCounts(21, true);
});

test('the event matches captain names and remains pending until acknowledged', () => {
  for (const name of ['BRINA', 'Niko', 'bri', 'Rita', 'rIDa', 'Albrina']) {
    const game = createGame();
    game.dbCreateCaptain(name, 'sterilizzata');
    assert.equal(game.dbPrepareNikoEvent(), true, name);
    assert.equal(game.dbPrepareNikoEvent(), true, 'an interrupted report reopens');
    assert.equal(game.dbNikoUnavailable(), false);
    assert.equal(game.dbCompleteNikoEvent(), true);
    assert.equal(game.dbNikoUnavailable(), true);
    assert.ok(game.dbGetAchievements().niko_coccola);
    assert.equal(game.dbPrepareNikoEvent(), false, 'a completed report never repeats');
    assert.equal(game.dbCompleteNikoEvent(), false);
  }
  const game = createGame();
  game.dbCreateCaptain('Mario', 'castrato');
  assert.equal(game.dbPrepareNikoEvent(), false);
  assert.equal(game.dbGetActiveCaptain().nikoEvent, undefined);
});

test('three different completed runs count once each and the current run keeps Niko unavailable', () => {
  const game = createGame();
  game.dbCreateCaptain('Brina', 'sterilizzata');
  game.dbPrepareNikoEvent();
  game.dbCompleteNikoEvent();
  for (const id of ['run-1', 'run-2', 'run-3']) {
    game.state.missionId = id;
    assert.equal(game.dbNikoUnavailable(), true);
    assert.equal(game.dbRecordNikoMission(), true);
    assert.equal(game.dbRecordNikoMission(), false);
    assert.equal(game.dbNikoUnavailable(), true);
  }
  game.state.missionId = 'run-4';
  assert.equal(game.dbNikoUnavailable(), false);
  assert.equal(game.dbRecordNikoMission(), false);
  assert.equal(game.dbAnnounceNikoReturn(), true);
  assert.equal(game.dbAnnounceNikoReturn(), false);
});

test('the event is per profile, isolated from sandbox and preserved by backup merge', () => {
  const game = createGame();
  const brina = game.dbCreateCaptain('Brina', 'sterilizzata');
  game.state.devMode = true;
  assert.equal(game.dbPrepareNikoEvent(), false);
  game.state.devMode = false;
  game.dbPrepareNikoEvent();
  game.dbCompleteNikoEvent();
  game.dbRecordNikoMission();
  const backup = game.dbExportCaptainToken(game.dbGetActiveCaptain());
  const other = game.dbCreateCaptain('Rita', 'sterilizzata');
  assert.equal(game.dbNikoUnavailable(), false);
  game.dbSelectCaptain(brina.code);
  game.state.devMode = true;
  game.state.missionId = 'practice';
  assert.equal(game.dbNikoUnavailable(), false);
  assert.equal(game.dbRecordNikoMission(), false);
  game.state.devMode = false;
  game.state.missionId = 'run-2';
  game.dbRecordNikoMission();
  assert.equal(game.dbImportCaptainToken(backup).ok, true);
  assert.equal(game.dbGetActiveCaptain().nikoEvent.completedRuns.length, 2);
  assert.ok(game.dbGetAchievements().niko_coccola);
  game.dbSelectCaptain(other.code);
  assert.equal(game.dbGetActiveCaptain().nikoEvent, undefined);

  const restored = createGame();
  assert.equal(restored.dbImportCaptainToken(backup).ok, true);
  assert.equal(restored.dbNikoUnavailable(), true);
  assert.ok(restored.dbGetAchievements().niko_coccola);
});

test('after phase two, resuming the report allows an available replacement even with a banishment', () => {
  const game = createGame();
  game.dbCreateCaptain('Brina', 'sterilizzata');
  const roster = ['gigio', 'niko', 'morga', 'sami'].map(id => ({
    id, name: id, borderClass: '', badgeClass: '', tag: ''
  }));
  const cards = roster.map(agent => ({
    dataset: { bossAgent: agent.id },
    classList: { add() {}, remove() {} },
    addEventListener(event, callback) { this[event] = callback; }
  }));
  const confirm = { addEventListener(event, callback) { this[event] = callback; } };
  Object.assign(game, {
    ROSTER: roster,
    state: {
      ...game.state,
      bossProgress: { phase: 2, decreeHp: 380, usedAgents: { niko: 'ok', gigio: 'ok' } },
      banishedBossAgentId: 'sami', missionIntel: {}
    },
    BOMB_POWERS: {}, JET_POWERS: {}, RPG_POWERS: {},
    screenEl: { innerHTML: '' },
    document: {
      getElementById() { return confirm; },
      querySelectorAll() { return cards; }
    },
    clearLoops() {}, setMissionActive() {}, saveActiveMission() {}, showToast() {},
    getCurrentAct() { return { secretBoss: {} }; },
    getAgent(id) { return roster.find(agent => agent.id === id); },
    renderAgentAvatar() { return ''; },
    renderStory(id, done) { assert.equal(id, 'nikoInfirmary'); game.storyCount++; game.finishStory = done; },
    runBossJetpackPhase(agent) { game.launched = agent.id; },
    storyCount: 0
  });
  for (const agent of roster) game.JET_POWERS[agent.id] = { badge: '', desc: '' };
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/minigames/bossCannon.js'), 'utf8'), game);
  game.renderSecretBoss();
  assert.equal(game.storyCount, 1);
  game.renderSecretBoss();
  assert.equal(game.storyCount, 2);
  game.finishStory();
  assert.match(game.screenEl.innerHTML, /🏥 INFERMERIA/);
  cards.find(card => card.dataset.bossAgent === 'niko').click();
  confirm.click();
  assert.equal(game.launched, undefined);
  cards.find(card => card.dataset.bossAgent === 'morga').click();
  confirm.click();
  assert.equal(game.launched, 'morga');
  game.renderSecretBoss();
  assert.equal(game.storyCount, 2);
});
