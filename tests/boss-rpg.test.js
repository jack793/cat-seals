const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function startFinalPhase(hp) {
  const agent = { id: 'gigio', name: 'Gigio' };
  const roster = [agent, ...['niko', 'morga', 'sami'].map(id => ({ id, name: id }))];
  const card = {
    dataset: { bossAgent: agent.id },
    classList: { add() {}, remove() {} },
    addEventListener(event, callback) { this[event] = callback; }
  };
  const confirm = { addEventListener(event, callback) { this[event] = callback; } };
  const game = {
    state: {
      bossProgress: { phase: 3, decreeHp: hp, usedAgents: { niko: 'ok', morga: 'ok', sami: 'ok' } },
      missionIntel: { s4: { success: true } },
      devMode: true
    },
    ROSTER: roster,
    BOMB_POWERS: {},
    SNAKE_POWERS: {},
    RPG_POWERS: Object.fromEntries(roster.map(({ id }) => [id, { badge: '', desc: '' }])),
    document: {
      getElementById() { return confirm; },
      querySelectorAll() { return [card]; }
    },
    screenEl: { innerHTML: '' },
    clearLoops() {},
    setMissionActive() {},
    saveActiveMission() {},
    getCurrentAct() { return { secretBoss: {} }; },
    getAgent() { return agent; },
    renderAgentAvatar() { return ''; },
    renderMinigameTutorial() { throw new Error('Tutorial must follow formation'); },
    runBossRpgPhase(_agent, _hp, finish) { game.finish = finish; },
    showToast(message) { game.toast = message; },
    setTimeout() { return 1; }
  };
  vm.createContext(game);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/minigames/bossCannon.js'), 'utf8'), game);
  game.renderSecretBoss();
  card.click();
  confirm.click();
  return game;
}

test('final-phase selection goes straight to formation before the tutorial', () => {
  assert.equal(typeof startFinalPhase(110).finish, 'function');
});

test('failed RPG cannot become a victory through intel, and reports only applied bonus', () => {
  const game = startFinalPhase(110);
  game.finish({ dmg: 100, pts: 0, cleared: false, toast: 'Sconfitta' });
  assert.equal(game.state.bossProgress.decreeHp, 1);
  assert.match(game.toast, /Intel: \+9 danni!/);
});

test('failed RPG with no room for intel does not claim a bonus', () => {
  const game = startFinalPhase(100);
  game.finish({ dmg: 100, pts: 0, cleared: false, toast: 'Sconfitta' });
  assert.equal(game.state.bossProgress.decreeHp, 1);
  assert.doesNotMatch(game.toast, /Intel/);
});
