const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function createTransition(reducedMotion = false) {
  const classes = new Set();
  const listeners = new Map();
  const timers = new Map();
  let nextTimer = 0;
  const screen = {
    connected: true,
    inert: false,
    classList: {
      contains: name => classes.has(name),
      add: name => classes.add(name)
    },
    addEventListener: (name, callback) => listeners.set(name, callback),
    removeEventListener: name => listeners.delete(name)
  };
  const game = {
    window: { matchMedia: () => ({ matches: reducedMotion }) },
    document: {
      getElementById: id => id === 'screen' ? { contains: element => element.connected } : {}
    },
    setTimeout: callback => { timers.set(++nextTimer, callback); return nextTimer; },
    clearTimeout: id => timers.delete(id)
  };
  vm.createContext(game);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/ui/screens.js'), 'utf8'), game);
  return { game, screen, listeners, timers };
}

test('back waits for the screen animation and ignores repeated clicks', () => {
  const { game, screen, listeners, timers } = createTransition();
  let calls = 0;
  game.animateScreenBack(screen, 'captain-slide-out', () => calls++);
  game.animateScreenBack(screen, 'captain-slide-out', () => calls++);
  assert.equal(screen.inert, true);
  assert.equal(timers.size, 1);
  listeners.get('animationend')({ target: {} });
  assert.equal(calls, 0);
  listeners.get('animationend')({ target: screen });
  assert.equal(calls, 1);
  assert.equal(timers.size, 0);
});

test('reduced motion returns immediately without scheduling an animation', () => {
  const { game, screen, timers } = createTransition(true);
  let calls = 0;
  game.animateScreenBack(screen, 'premietti-slide-out', () => calls++);
  assert.equal(calls, 1);
  assert.equal(timers.size, 0);
});

test('an interrupted animation does not overwrite the next screen', () => {
  const { game, screen, timers } = createTransition();
  let calls = 0;
  game.animateScreenBack(screen, 'premietti-slide-out', () => calls++);
  screen.connected = false;
  [...timers.values()][0]();
  assert.equal(calls, 0);
  assert.equal(timers.size, 0);
});
