const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const game = { console, Math };
vm.createContext(game);
for (const file of ['js/data/acts.js', 'js/data/story.js', 'js/engine.js', 'js/ui/tutorial.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), game);
}

test('mission, story and tutorial titles agree', () => {
  const stages = vm.runInContext('ACTS[0].stages', game);
  const scenes = vm.runInContext('STORY_SCENES', game);
  const tutorials = vm.runInContext('MINIGAME_TUTORIALS', game);
  const titles = ['Controllo Bagagli', 'Turbolenza Hawaiana', 'Imboscata a Bordo Campo', 'Il Morso Proibito'];

  stages.forEach((stage, index) => {
    assert.equal(stage.title, `Stage ${index + 1}: ${titles[index]}`);
    assert.equal(scenes[stage.id].title, titles[index]);
    assert.equal(tutorials[stage.type].title, titles[index]);
  });
  assert.equal(vm.runInContext('ACTS[0].secretBoss.title', game), 'Il Decreto Pay-per-Bite');
  assert.equal(scenes.boss.title, 'Il Decreto Pay-per-Bite');
});

test('previously saved titles display consistently without changing saved data', () => {
  const names = [
    ['Stage 2: La Schiacciata in Volo', 'Stage 2: Turbolenza Hawaiana'],
    ['Stage 3: Imboscata in Palestra USA', 'Stage 3: Imboscata a Bordo Campo'],
    ['Stage 4: Il Grande Blocco di Brina', 'Stage 4: Il Morso Proibito'],
    ['Stage 5: Boss Segreto', 'Stage 5: Il Decreto Pay-per-Bite']
  ];
  for (const [oldTitle, newTitle] of names) {
    const saved = { stage: oldTitle };
    assert.equal(game.getStageDisplayTitle(saved), newTitle);
    assert.equal(saved.stage, oldTitle);
  }
  assert.equal(game.getStageDisplayTitle({ stage: 'Altra missione' }), 'Altra missione');
});

test('mission intro types both lines, pauses with the game, and finishes after three active seconds', () => {
  const elements = {};
  const element = () => ({ textContent: '', style: {}, setAttribute() {} });
  const introGame = {
    document: {
      getElementById(id) { return elements[id] ||= element(); }
    },
    window: { matchMedia() { return { matches: false }; } },
    state: { paused: false },
    now: 0,
    performance: { now() { return introGame.now; } },
    clearLoops() {},
    setInterval(callback) { introGame.tick = callback; return 1; }
  };
  vm.createContext(introGame);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/ui/screens.js'), 'utf8'), introGame);
  let completed = 0;
  introGame.renderMissionIntro(5, 'Il Decreto Pay-per-Bite', () => completed++);

  assert.equal(elements['mission-intro-number'].textContent, '');
  introGame.now = 200;
  introGame.tick();
  const partial = elements['mission-intro-number'].textContent;
  assert.ok(partial.length > 0 && partial.length < 'MISSIONE 5'.length);
  assert.equal(elements['mission-intro-title'].textContent, '');

  introGame.state.paused = true;
  introGame.now = 1200;
  introGame.tick();
  assert.equal(elements['mission-intro-number'].textContent, partial);
  assert.equal(completed, 0);

  introGame.state.paused = false;
  introGame.now = 2200;
  introGame.tick();
  assert.equal(elements['mission-intro-number'].textContent, 'MISSIONE 5');
  assert.ok(elements['mission-intro-title'].textContent.length > 0);
  assert.ok(elements['mission-intro-title'].textContent.length < 'Il Decreto Pay-per-Bite'.length);
  introGame.now = 3000;
  introGame.tick();
  assert.equal(elements['mission-intro-number'].textContent, 'MISSIONE 5');
  assert.equal(elements['mission-intro-title'].textContent, 'Il Decreto Pay-per-Bite');
  assert.equal(completed, 0);
  introGame.now = 3999;
  introGame.tick();
  assert.equal(completed, 0);
  introGame.now = 4000;
  introGame.tick();
  assert.equal(completed, 1);
});

test('mission intro displays complete text immediately with reduced motion', () => {
  const elements = {};
  const introGame = {
    document: {
      getElementById(id) { return elements[id] ||= { textContent: '', style: {}, setAttribute() {} }; }
    },
    window: { matchMedia() { return { matches: true }; } },
    state: {},
    performance: { now() { return 0; } },
    clearLoops() {},
    setInterval() { return 1; }
  };
  vm.createContext(introGame);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/ui/screens.js'), 'utf8'), introGame);
  introGame.renderMissionIntro(1, 'Controllo Bagagli', () => {});
  assert.equal(elements['mission-intro-number'].textContent, 'MISSIONE 1');
  assert.equal(elements['mission-intro-title'].textContent, 'Controllo Bagagli');
  assert.equal(elements['mission-intro-number-cursor'].style.display, 'none');
});
