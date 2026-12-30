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
