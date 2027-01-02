const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function drawAgent(id) {
  const drawing = [];
  let recording = false;
  let nested = 0;
  const ctx = new Proxy({}, {
    get(_target, key) {
      if (key === 'createLinearGradient') return () => ({ addColorStop() {} });
      return (...args) => {
        if (key === 'translate' && args[0] === 108) recording = true;
        if (!recording) return;
        if (key === 'save') nested++;
        if (key === 'restore' && nested-- === 0) {
          recording = false;
          return;
        }
        drawing.push([key, ...args]);
      };
    },
    set(target, key, value) {
      target[key] = value;
      if (recording) drawing.push([key, value]);
      return true;
    }
  });
  const elements = {};
  const canvas = {
    getContext: () => ctx,
    isConnected: true
  };
  const game = {
    state: { rng: () => 0.5 },
    screenEl: { innerHTML: '' },
    window: { devicePixelRatio: 1 },
    document: {
      getElementById(id) {
        if (id === 'bj-canvas') return canvas;
        return elements[id] ||= { style: {}, addEventListener() {} };
      },
      addEventListener() {},
      removeEventListener() {}
    },
    Image: class { constructor() { this.complete = false; } },
    clearLoops() {},
    renderAgentAvatar: () => '',
    getTrumperMiniSvg: () => '<svg></svg>',
    requestAnimationFrame: () => 1
  };
  vm.createContext(game);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/minigames/bossJetpack.js'), 'utf8'), game);
  game.runBossJetpackPhase({ id, name: id, accentHex: '#123456' }, 380, () => {});
  return JSON.stringify(drawing);
}

test('each selected agent has a distinct jetpack avatar even with the same uniform colour', () => {
  const avatars = ['gigio', 'niko', 'morga', 'sami'].map(drawAgent);
  assert.ok(avatars.every(avatar => avatar !== '[]'));
  assert.equal(new Set(avatars).size, avatars.length);
});
