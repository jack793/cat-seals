const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function playStage(agentId, stageIndex, success) {
  const game = {
    console, Math, setTimeout, clearTimeout, setInterval, clearInterval,
    cancelAnimationFrame() {},
    screenEl: { innerHTML: '' },
    document: {
      getElementById() {
        return { addEventListener() {} };
      }
    },
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    finish: null
  };
  game.runMemoryGame = game.runCatchGame = (stage, agent, finish) => { game.finish = finish; };
  vm.createContext(game);
  for (const file of ['js/data/acts.js', 'js/data/roster.js', 'js/engine.js', 'js/minigames/index.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), game);
  }
  vm.runInContext('updateHUD = () => {};', game);
  const state = vm.runInContext('state', game);
  state.eventApproach = 'bold';
  state.stageResults = [{ agentId: 'sami' }];
  const stage = vm.runInContext(`ACTS[0].stages[${stageIndex}]`, game);
  const agent = game.getAgent(agentId);
  game.launchMinigame(stage, agent);
  game.finish(100, success, 'Test');
  return { points: state.score, html: game.screenEl.innerHTML };
}

test('ideal agents with stats 4 or 5 receive no multiplier, but keep other bonuses', () => {
  for (const [agent, stage] of [['gigio', 0], ['morga', 2]]) {
    const result = playStage(agent, stage, true);
    assert.equal(result.points, 205);
    assert.doesNotMatch(result.html, /Tratto .*: x/);
  }
});

test('successful non-ideal agents retain risk bonuses and multipliers', () => {
  const mediumRisk = playStage('morga', 0, true);
  assert.equal(mediumRisk.points, Math.round((100 + 70 + 35 + 40) * 1.3));
  assert.match(mediumRisk.html, /Tratto Soffio Intimidatorio: x1\.3/);

  const highRisk = playStage('niko', 0, true);
  assert.equal(highRisk.points, Math.round((100 + 70 + 35 + 90) * 1.1));
  assert.match(highRisk.html, /Tratto Scatto d'Energia: x1\.1/);
});

test('a failed stage receives neither bonuses nor a multiplier', () => {
  const result = playStage('niko', 0, false);
  assert.equal(result.points, 100);
  assert.doesNotMatch(result.html, /Tratto .*: x/);
});
