/*************************************************************************
 * FASE 3 — 🚀 JETPACK COL DECRETO (volo a scorrimento orizzontale)
 * Tieni premuto per salire, rilascia per scendere. Trumper insegue!
 *************************************************************************/
const JET_POWERS = {
  gigio: {
    badge: '💤 Volo in Pisolino',
    desc: 'Vola più piano: tanto tempo per schivare (+50% pt).',
    pace: 0.84,
    meters: 500,
    magnet: false,
    shield: 0
  },
  niko: {
    badge: '🧲 Calamita Ombra',
    desc: 'Le pizze vicine gli volano addosso!',
    pace: 1,
    meters: 500,
    magnet: true,
    shield: 0
  },
  morga: {
    badge: '🛡️ Scudo Soffio (×1)',
    desc: 'Il primo colpo non conta: Trumper resta indietro (+30% pt).',
    pace: 0.94,
    meters: 500,
    magnet: false,
    shield: 1
  },
  sami: {
    badge: '🔥 Scorciatoia',
    desc: 'Conosce la strada: la fuga è più corta (400 m invece di 500)!',
    pace: 1.05,
    meters: 400,
    magnet: false,
    shield: 0
  }
};

const JET_ZONES = [
  { name: 'ALA OVEST', wall: ['#4a1220', '#7f1d2d'], trim: '#fbbf24', floor: '#9f1239', column: '#e7d3a1' },
  { name: 'SALA STAMPA', wall: ['#0f1f4d', '#1e40af'], trim: '#93c5fd', floor: '#1e3a8a', column: '#cbd5e1' },
  { name: 'BUNKER SEGRETO', wall: ['#052e2b', '#115e59'], trim: '#5eead4', floor: '#134e4a', column: '#64748b' },
  { name: 'HANGAR PRESIDENZIALE', wall: ['#431407', '#9a3412'], trim: '#fde047', floor: '#3f3f46', column: '#a1a1aa' }
];

function runBossJetpackPhase(agent, decreeHp, onPhaseDone) {
  clearLoops();
  const power = JET_POWERS[agent.id];
  const W = 360;
  const H = 560;
  const CEIL = 46;
  const FLOOR = 506;
  const PX = 108;
  const GROUND_Y = FLOOR - 24;
  const TOP_Y = CEIL + 22;
  const PPM = 20; // pixel per metro
  const HIT_R = 15;
  const goal = power.meters;
  const length = goal * PPM;
  const LASER_CHARGE = 1.15;
  const LASER_FIRE = 0.65;
  const MISSILE_WARN = 1;
  const TURBO_TIME = 2.6;

  const zappers = [];
  const pizzas = [];
  const events = [];
  const turbos = [];
  const missiles = [];
  const lasers = [];
  const particles = [];
  buildCourse();

  let phase = 'ready';
  let scroll = 0;
  let clock = 0;
  let endClock = 0;
  let y = GROUND_Y;
  let vy = 0;
  let held = false;
  let lives = 3;
  let shieldLeft = power.shield;
  let pizzaCount = 0;
  let invuln = 0;
  let turbo = 0;
  let closeness = 0.25;
  let chaserY = GROUND_Y - 40;
  let shake = 0;
  let flash = 0;
  let zoneIdx = 0;
  let alarm = false;
  let banner = { text: 'Fermate quel gatto!!', time: 2.5 };
  let pop = null;
  let exitX = 0;
  let lastTime = null;

  function buildCourse() {
    const rand = (min, max) => min + state.rng() * (max - min);
    const opening = ['low', 'high', 'laser', 'missile'];
    const turboAt = [0.34, 0.68].map(f => length * f);
    let at = 640;
    while (at < length - 500) {
      const progress = at / length;
      if (turboAt.length && at >= turboAt[0]) {
        turboAt.shift();
        turbos.push({ x: at, y: rand(150, 380), taken: false });
        at += 300;
        continue;
      }
      const roll = state.rng();
      const type = opening.shift() || (roll < 0.6 ? 'zapper' : roll < 0.8 ? 'missile' : 'laser');
      if (type === 'laser') {
        const slots = [96, 190, 284, 378, 470];
        const count = progress > 0.3 ? 2 : 1;
        const ys = [];
        if (progress < 0.2) ys.push(470);
        while (ys.length < count) {
          const slot = slots[Math.floor(state.rng() * slots.length)];
          if (!ys.includes(slot)) ys.push(slot);
        }
        events.push({ x: at, type, ys });
        at += 620;
      } else if (type === 'missile') {
        events.push({ x: at, type, count: progress > 0.6 ? 2 : 1 });
        at += 470;
      } else {
        const len = rand(110, 165);
        let angle = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4][Math.floor(state.rng() * 4)];
        let cy = rand(CEIL + 90, FLOOR - 90);
        if (type === 'low') { angle = Math.PI / 2; cy = FLOOR - 70; }
        if (type === 'high') { angle = Math.PI / 2; cy = CEIL + 150; }
        const spin = type === 'zapper' && progress > 0.45 && state.rng() < 0.35 ? 1.8 : 0;
        zappers.push({ x: at, y: cy, len: type === 'high' ? 240 : len, angle, spin, done: false, closest: Infinity });
        addPizzas(at + 170, rand(CEIL + 80, FLOOR - 80), Math.floor(state.rng() * 3));
        at += rand(340, 430) - progress * 50;
      }
    }
  }

  function addPizzas(x, cy, shape) {
    for (let i = 0; i < 5; i++) {
      const dy = shape === 0 ? 0 : shape === 1 ? -Math.sin((i / 4) * Math.PI) * 60 : (i - 2) * 26;
      pizzas.push({ x: x + i * 30, y: Math.max(TOP_Y, Math.min(GROUND_Y, cy + dy)), taken: false });
    }
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-2 pop-in">
      <div class="flex items-center gap-2 bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-1.5">
        ${renderAgentAvatar(agent, 'w-8 h-8')}
        <div class="min-w-0 flex-1">
          <div class="flex justify-between gap-2 font-mono text-[10px]">
            <span class="font-black text-white truncate">${agent.name} • Fase 3/4</span>
            <span id="bj-meters" class="text-emerald-300 font-bold">0/${goal} m</span>
          </div>
          <div class="h-2 mt-1 rounded-full bg-slate-950 border border-slate-700 overflow-hidden">
            <div id="bj-progress" class="h-full bg-gradient-to-r from-emerald-400 to-amber-300" style="width:0%"></div>
          </div>
        </div>
        <div class="text-right font-mono shrink-0 text-[11px]">
          <div id="bj-lives"></div>
          <div class="text-amber-300 font-bold">🍕 <span id="bj-pizzas">0</span></div>
        </div>
      </div>
      <div id="bj-wrap" class="jet-game flex justify-center">
        <canvas id="bj-canvas" class="jet-canvas rounded-3xl border-2 border-red-500/60 shadow-2xl"></canvas>
      </div>
    </div>
  `;

  const canvas = document.getElementById('bj-canvas');
  const res = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = W * res;
  canvas.height = H * res;
  const ctx = canvas.getContext('2d');
  ctx.scale(res, res);
  const wrapEl = document.getElementById('bj-wrap');
  const metersEl = document.getElementById('bj-meters');
  const progressEl = document.getElementById('bj-progress');
  const livesEl = document.getElementById('bj-lives');
  const pizzasEl = document.getElementById('bj-pizzas');

  const trumperImg = new Image();
  const trumperSvg = getTrumperMiniSvg().match(/<svg[\s\S]*<\/svg>/)[0]
    .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"');
  trumperImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trumperSvg)}`;

  function updateStats() {
    const meters = Math.min(goal, Math.floor(scroll / PPM));
    metersEl.textContent = `${meters}/${goal} m`;
    progressEl.style.width = `${(meters / goal) * 100}%`;
    livesEl.textContent = `${'❤️'.repeat(lives)}${'🖤'.repeat(3 - lives)}${shieldLeft > 0 ? '🛡️' : ''}`;
    pizzasEl.textContent = pizzaCount;
  }

  function play(kind) {
    if (typeof sfx === 'function') sfx(kind);
  }

  function say(text, time = 1.8) {
    banner = { text, time };
  }

  function press(down) {
    if (state.paused || phase === 'win' || phase === 'lose') {
      held = false;
      return;
    }
    if (down && phase === 'ready') {
      phase = 'run';
      play('missionStart');
    }
    if (down && !held) play('hiss');
    held = down;
  }

  wrapEl.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (wrapEl.setPointerCapture) wrapEl.setPointerCapture(e.pointerId);
    press(true);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => wrapEl.addEventListener(type, () => press(false)));
  wrapEl.addEventListener('contextmenu', e => e.preventDefault());

  const THRUST_KEYS = [' ', 'ArrowUp', 'w'];
  function onKey(e) {
    if (!canvas.isConnected) return removeKeys();
    if (!THRUST_KEYS.includes(e.key)) return;
    e.preventDefault();
    if (!e.repeat) press(e.type === 'keydown');
  }
  function removeKeys() {
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('keyup', onKey);
  }
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKey);

  function burst(x, py, color, count = 14, force = 220) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 40 + Math.random() * force;
      particles.push({ x, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, size: 2 + Math.random() * 4, life: 0.3 + Math.random() * 0.4, color });
    }
  }

  function crash() {
    if (invuln > 0 || turbo > 0) return;
    invuln = 1.5;
    shake = 0.5;
    closeness = 1;
    haptic('error');
    play('boom');
    burst(PX, y, '#fca5a5', 30, 300);
    if (shieldLeft > 0) {
      shieldLeft--;
      say('🛡️ SOFFIO SCUDO!');
    } else {
      lives--;
      flash = 0.5;
      vy = -120;
      say(lives === 1 ? 'Ti ho quasi preso, GATTACCIO!' : 'Ah-ah! Sei mio!');
      play('bossLaugh');
      if (lives <= 0) finish(false);
    }
    updateStats();
  }

  function finish(cleared) {
    if (phase === 'win' || phase === 'lose') return;
    phase = cleared ? 'win' : 'lose';
    held = false;
    endClock = 0;
    removeKeys();
    updateStats();
    play(cleared ? 'perfect' : 'error');
    say(cleared ? 'NOOOO! IL MIO DECRETOOO!' : 'Il decreto resta MIO!', 5);

    const progress = cleared ? 1 : Math.min(1, scroll / length);
    const dmg = cleared ? 60 : Math.min(48, Math.round(progress * 50));
    const pts = Math.round((progress * 100 + Math.min(20, pizzaCount) + (cleared ? 50 : 0)) * agent.scoreMultiplier);
    state.activeSubTimer = setTimeout(() => {
      clearLoops();
      onPhaseDone({
        cleared,
        dmg,
        pts,
        toast: cleared
          ? `🚀 ${agent.name} scappa col decreto! -${dmg} HP (+${pts} pt)`
          : `😾 Trumper acciuffa ${agent.name}! Danno parziale: -${dmg} HP`
      });
    }, 2300);
  }

  function segmentDistance(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px - x1 - dx * t, py - y1 - dy * t);
  }

  function zapperEnds(z) {
    const angle = z.angle + z.spin * clock;
    const dx = Math.cos(angle) * z.len / 2;
    const dy = Math.sin(angle) * z.len / 2;
    const x = PX + z.x - scroll;
    return [x - dx, z.y - dy, x + dx, z.y + dy];
  }

  function updateParticles(dt) {
    particles.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; });
    for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
  }

  function thrustFx() {
    const boost = turbo > 0 || phase === 'win';
    particles.push({
      x: PX + exitX - 22, y: y + 16,
      vx: boost ? -420 : -110 - Math.random() * 80,
      vy: boost ? (Math.random() - 0.5) * 90 : 170 + Math.random() * 90,
      g: 0, size: 3 + Math.random() * 5, life: 0.16 + Math.random() * 0.2,
      color: ['#fef08a', '#fb923c', '#ef4444', '#94a3b8'][Math.floor(Math.random() * 4)]
    });
  }

  function update(dt) {
    clock += dt;
    shake = Math.max(0, shake - dt);
    flash = Math.max(0, flash - dt);
    banner.time -= dt;
    if (pop && (pop.time -= dt) <= 0) pop = null;
    updateParticles(dt);

    if (phase === 'win') {
      endClock += dt;
      exitX += (80 + endClock * 420) * dt;
      y += (170 - y) * Math.min(1, dt * 2);
      closeness = Math.max(0, closeness - dt);
      thrustFx();
      return;
    }
    if (phase === 'lose') {
      endClock += dt;
      closeness = Math.min(2.4, closeness + dt * 2);
      chaserY += (y - chaserY) * Math.min(1, dt * 6);
      return;
    }
    if (phase !== 'run') return;

    const progress = scroll / length;
    const boost = turbo > 0 ? 2.4 : invuln > 0.9 ? 0.65 : 1;
    const speed = (205 + 115 * progress) * power.pace * boost;
    scroll += speed * dt;
    invuln = Math.max(0, invuln - dt);
    closeness += (0.2 - closeness) * dt * 0.45;
    if (turbo > 0) {
      turbo -= dt;
      closeness = 0;
      if (turbo <= 0) invuln = 1.2;
    }

    vy += (held ? -1150 : 950) * dt;
    vy = Math.max(-330, Math.min(420, vy));
    y += vy * dt;
    if (turbo > 0) {
      vy = 0;
      y += (270 - y) * Math.min(1, dt * 5);
    }
    if (y > GROUND_Y) { y = GROUND_Y; vy = 0; }
    if (y < TOP_Y) { y = TOP_Y; vy = 0; }
    if (held || turbo > 0) { thrustFx(); thrustFx(); }
    chaserY += (Math.min(GROUND_Y - 10, y + 20) - chaserY) * Math.min(1, dt * 2.5);

    const zone = Math.min(JET_ZONES.length - 1, Math.floor(progress * JET_ZONES.length));
    if (zone !== zoneIdx) {
      zoneIdx = zone;
      say(JET_ZONES[zone].name, 1.4);
      flash = 0.2;
    }
    if (!alarm && progress > 0.78) {
      alarm = true;
      say('🚨 ALLARME ROSSO! 🚨', 2);
      play('heartbeat');
    }

    while (events.length && events[0].x <= scroll) {
      const ev = events.shift();
      if (turbo > 0) continue;
      if (ev.type === 'laser') {
        lasers.push({ ys: ev.ys, t: 0, fired: false });
        play('tick');
      } else {
        for (let i = 0; i < ev.count; i++) {
          missiles.push({ wait: MISSILE_WARN + i * 0.55, x: W + 40, y, flying: false });
        }
        play('tick');
      }
    }

    for (const z of zappers) {
      if (z.done) continue;
      const x = PX + z.x - scroll;
      if (x > W + 140) continue;
      const d = segmentDistance(PX, y, ...zapperEnds(z));
      z.closest = Math.min(z.closest, d);
      if (d < HIT_R + 5) {
        z.done = true;
        crash();
      } else if (x < PX - 100) {
        z.done = true;
        if (turbo <= 0 && z.closest < HIT_R + 24) {
          pizzaCount++;
          pop = { text: 'SFIORATO! +1 🍕', time: 0.9 };
          play('perfect');
        }
      }
      if (phase !== 'run') return;
    }

    for (const m of missiles) {
      if (!m.flying) {
        m.wait -= dt;
        // Insegue il gatto, poi si blocca: è il momento di spostarsi
        if (m.wait > 0.4) m.y += (y - m.y) * Math.min(1, dt * 7);
        if (m.wait <= 0) {
          m.flying = true;
          play('laser');
        }
        continue;
      }
      m.x -= (470 + 160 * progress) * power.pace * dt;
      particles.push({ x: m.x + 26, y: m.y, vx: 60, vy: (Math.random() - 0.5) * 50, g: 0, size: 3 + Math.random() * 4, life: 0.25, color: '#fdba74' });
      if (Math.hypot(m.x - PX, m.y - y) < HIT_R + 9) {
        m.gone = true;
        burst(m.x, m.y, '#fb923c', 24);
        crash();
      }
      if (m.x < -60) m.gone = true;
      if (phase !== 'run') return;
    }

    for (const laser of lasers) {
      laser.t += dt;
      if (laser.t < LASER_CHARGE || laser.t > LASER_CHARGE + LASER_FIRE) continue;
      if (!laser.fired) {
        laser.fired = true;
        shake = Math.max(shake, 0.2);
        play('laser');
      }
      if (laser.ys.some(ly => Math.abs(ly - y) < HIT_R + 5)) crash();
      if (phase !== 'run') return;
    }
    for (let i = missiles.length - 1; i >= 0; i--) if (missiles[i].gone) missiles.splice(i, 1);
    for (let i = lasers.length - 1; i >= 0; i--) if (lasers[i].t > LASER_CHARGE + LASER_FIRE) lasers.splice(i, 1);

    for (const pizza of pizzas) {
      if (pizza.taken) continue;
      const dx = PX + pizza.x - scroll - PX;
      if (dx < -60 || dx > W) continue;
      const d = Math.hypot(dx, pizza.y - y);
      if ((power.magnet && d < 120) || (turbo > 0 && d < 150)) {
        const pull = Math.min(1, dt * 14);
        pizza.x -= dx * pull;
        pizza.y += (y - pizza.y) * pull;
      }
      if (d < 30) {
        pizza.taken = true;
        pizzaCount++;
        burst(PX + 10, pizza.y, '#fde047', 6, 100);
        play('hit');
      }
    }

    for (const item of turbos) {
      if (item.taken || Math.hypot(item.x - scroll, item.y - y) > 38) continue;
      item.taken = true;
      turbo = TURBO_TIME;
      missiles.length = 0;
      lasers.length = 0;
      say('🐟 TURBO CROCCANTINI!', 2);
      haptic('success');
      play('boom');
      burst(PX, y, '#67e8f9', 36, 320);
    }

    updateStats();
    if (scroll >= length) finish(true);
  }

  /* ---------- Disegno ---------- */

  function shape(points, fill, stroke) {
    ctx.beginPath();
    points.forEach(([x, py], i) => (i ? ctx.lineTo(x, py) : ctx.moveTo(x, py)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function box(x, py, w, h, radius, fill, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, py, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function circle(x, py, r, fill, stroke) {
    ctx.beginPath();
    ctx.arc(x, py, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function emoji(char, x, py, size) {
    ctx.font = `${size}px sans-serif`;
    ctx.fillStyle = '#fff';
    ctx.fillText(char, x, py);
  }

  // Ripete un elemento di sfondo a una certa velocità di parallasse
  function tile(speed, spacing, drawItem) {
    const offset = scroll * speed;
    const first = Math.floor(offset / spacing) - 1;
    for (let i = first; i * spacing - offset < W + spacing; i++) drawItem(i * spacing - offset, i);
  }

  function drawBackground(zone) {
    const wall = ctx.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, zone.wall[0]);
    wall.addColorStop(1, zone.wall[1]);
    ctx.fillStyle = wall;
    ctx.fillRect(-30, -30, W + 60, H + 60);

    // Finestre ad arco sulla notte di Washington
    ctx.lineWidth = 5;
    tile(0.22, 190, (x, i) => {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x, 104, 104, 250, [52, 52, 6, 6]);
      ctx.clip();
      const sky = ctx.createLinearGradient(0, 104, 0, 354);
      sky.addColorStop(0, '#020617');
      sky.addColorStop(1, '#3730a3');
      ctx.fillStyle = sky;
      ctx.fillRect(x, 104, 104, 250);
      ctx.fillStyle = '#fef9c3';
      for (let s = 0; s < 14; s++) ctx.fillRect(x + ((s * 37 + i * 13) % 100 + 100) % 100, 112 + (s * 53) % 160, 2, 2);
      ctx.fillStyle = '#0b1026';
      if (Math.abs(i) % 2) {
        shape([[x + 48, 354], [x + 51, 200], [x + 55, 188], [x + 59, 200], [x + 62, 354]], '#0b1026');
      } else {
        circle(x + 52, 305, 26, '#0b1026');
        ctx.fillRect(x + 10, 310, 84, 44);
      }
      ctx.restore();
      ctx.beginPath();
      ctx.roundRect(x, 104, 104, 250, [52, 52, 6, 6]);
      ctx.moveTo(x + 52, 104);
      ctx.lineTo(x + 52, 354);
      ctx.moveTo(x, 210);
      ctx.lineTo(x + 104, 210);
      ctx.strokeStyle = zone.column;
      ctx.stroke();
    });

    // Colonne e ritratti presidenziali
    tile(0.5, 310, (x, i) => {
      ctx.globalAlpha = 0.9;
      box(x, CEIL, 34, FLOOR - CEIL, 0, zone.column);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let f = 7; f < 34; f += 9) ctx.fillRect(x + f, CEIL + 16, 3, FLOOR - CEIL - 32);
      box(x - 7, CEIL, 48, 16, 3, zone.trim);
      box(x - 7, FLOOR - 16, 48, 16, 3, zone.trim);
      ctx.lineWidth = 6;
      box(x + 130, 372, 74, 84, 4, '#1e1b4b', zone.trim);
      if (trumperImg.complete) ctx.drawImage(trumperImg, x + 135, 379, 64, 64);
      if (Math.abs(i) % 2) emoji('🍍', x + 167, 72, 26);
      else emoji('🇺🇸', x + 167, 72, 30);
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = 'rgba(2,6,23,0.28)';
    ctx.fillRect(-30, -30, W + 60, H + 60);

    // Soffitto con faretti
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-30, -30, W + 60, CEIL + 30);
    ctx.fillStyle = zone.trim;
    ctx.fillRect(-30, CEIL - 5, W + 60, 5);
    tile(1, 120, x => {
      box(x, CEIL - 14, 30, 9, 4, '#fef9c3');
      shape([[x, CEIL], [x + 30, CEIL], [x + 60, CEIL + 90], [x - 30, CEIL + 90]], 'rgba(254,249,195,0.06)');
    });

    // Pavimento
    ctx.fillStyle = zone.floor;
    ctx.fillRect(-30, FLOOR, W + 60, H - FLOOR + 30);
    ctx.fillStyle = zone.trim;
    ctx.fillRect(-30, FLOOR, W + 60, 5);
    tile(1, 60, x => shape([[x, FLOOR + 10], [x + 26, FLOOR + 10], [x - 4, H + 20], [x - 30, H + 20]], 'rgba(0,0,0,0.25)'));
  }

  function drawZapper(z) {
    const [x1, y1, x2, y2] = zapperEnds(z);
    if (Math.max(x1, x2) < -30 || Math.min(x1, x2) > W + 30) return;
    const length2 = Math.hypot(x2 - x1, y2 - y1);
    const nx = -(y2 - y1) / length2;
    const ny = (x2 - x1) / length2;
    const bolt = [];
    for (let i = 0; i <= 9; i++) {
      const jitter = i === 0 || i === 9 ? 0 : (Math.random() - 0.5) * 16;
      bolt.push([x1 + (x2 - x1) * i / 9 + nx * jitter, y1 + (y2 - y1) * i / 9 + ny * jitter]);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [width, color] of [[18, 'rgba(250,204,21,0.25)'], [8, 'rgba(253,224,71,0.8)'], [3, '#fff']]) {
      ctx.beginPath();
      bolt.forEach(([x, py], i) => (i ? ctx.lineTo(x, py) : ctx.moveTo(x, py)));
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    ctx.lineWidth = 3;
    for (const [x, py] of [[x1, y1], [x2, y2]]) {
      circle(x, py, 13, '#334155', '#e2e8f0');
      circle(x, py, 5, z.spin ? '#f472b6' : '#fde047');
    }
  }

  function drawWarnings() {
    for (const m of missiles) {
      if (m.flying) {
        ctx.save();
        ctx.translate(m.x, m.y);
        ctx.lineWidth = 2;
        shape([[14, -9], [28, -18], [24, 0], [28, 18], [14, 9]], '#dc2626', '#020617');
        box(-16, -9, 38, 18, 5, '#e5e7eb', '#020617');
        shape([[-16, -9], [-30, 0], [-16, 9]], '#dc2626', '#020617');
        emoji('🍍', 3, 1, 14);
        ctx.restore();
      } else {
        const locked = m.wait <= 0.4;
        if (locked && Math.floor(clock * 14) % 2) continue;
        ctx.lineWidth = 3;
        circle(W - 24, m.y, locked ? 18 : 15, locked ? '#dc2626' : '#f59e0b', '#fff');
        ctx.font = '900 20px monospace';
        ctx.fillStyle = '#fff';
        ctx.fillText('!', W - 24, m.y + 1);
      }
    }
    for (const laser of lasers) {
      const charging = laser.t < LASER_CHARGE;
      for (const ly of laser.ys) {
        if (charging) {
          ctx.setLineDash([10, 8]);
          ctx.lineDashOffset = -clock * 60;
          ctx.lineWidth = 2;
          ctx.strokeStyle = `rgba(248,113,113,${0.4 + 0.6 * laser.t / LASER_CHARGE})`;
          ctx.beginPath();
          ctx.moveTo(16, ly);
          ctx.lineTo(W - 16, ly);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          for (const [height, color] of [[26, 'rgba(239,68,68,0.35)'], [13, '#ef4444'], [5, '#fff']]) {
            const h = height + Math.sin(clock * 60) * 2;
            ctx.fillStyle = color;
            ctx.fillRect(0, ly - h / 2, W, h);
          }
        }
        ctx.lineWidth = 2;
        for (const x of [0, W - 16]) box(x, ly - 12, 16, 24, 4, '#475569', '#e2e8f0');
      }
    }
  }

  // Il CAT-SEAL di profilo, col jetpack e il decreto
  function drawCat() {
    const running = y >= GROUND_Y - 1 && phase !== 'win';
    const step = phase === 'run' ? clock * 20 : 0;
    const fur = {
      gigio: '#64748b',
      niko: '#89929c',
      morga: '#765641',
      sami: '#b88a59'
    }[agent.id];
    const ink = '#0f172a';

    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(PX + exitX, FLOOR + 3, Math.max(10, 28 - (GROUND_Y - y) * 0.05), 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    // Lampeggia (senza sparire) finché è invulnerabile dopo un colpo
    if (invuln > 0 && phase === 'run' && turbo <= 0 && Math.floor(invuln * 12) % 2 === 0) ctx.globalAlpha = 0.4;
    ctx.translate(PX + exitX, y);
    ctx.rotate(turbo > 0 || phase === 'win' ? 0.25 : Math.max(-0.22, Math.min(0.22, vy / 1400)));
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const wag = Math.sin(clock * 9) * 8;
    for (const [width, color] of [[12, ink], [7, fur]]) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(-18, 12);
      ctx.quadraticCurveTo(-40, 18 + wag, -46, -2 + wag);
      ctx.stroke();
      // Zampe: corrono a terra, penzolano in volo
      [-10, 12].forEach((lx, i) => {
        const swing = running ? Math.sin(step + i * Math.PI) * 10 : -6;
        ctx.beginPath();
        ctx.moveTo(lx, 12);
        ctx.lineTo(lx + swing, 23);
        ctx.stroke();
      });
    }

    ctx.lineWidth = 2.5;
    box(-31, -15, 18, 32, 7, '#cbd5e1', ink);
    box(-27, -20, 10, 7, 3, '#f43f5e', ink);
    box(-28, 16, 12, 7, 2, '#475569', ink);
    ctx.beginPath();
    ctx.ellipse(-2, 3, 23, 17, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = fur;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.stroke();
    box(-14, -8, 24, 22, 7, agent.accentHex, ink);

    // Testa
    shape([[0, -20], [2, -43], [17, -29]], fur, ink);
    shape([[19, -29], [31, -43], [34, -20]], fur, ink);
    shape([[4, -27], [5, -36], [12, -29]], '#fda4af');
    circle(17, -17, 18, fur, ink);

    ctx.save();
    ctx.beginPath();
    ctx.arc(17, -17, 18, 0, Math.PI * 2);
    ctx.clip();
    if (agent.id === 'niko') {
      shape([[15, -36], [22, -36], [27, -8], [17, -6]], '#f1f5f9');
      shape([[0, -26], [9, -23], [12, -19], [0, -20]], '#4b5563');
    } else if (agent.id === 'morga') {
      shape([[-2, -35], [17, -36], [14, -17], [2, -12]], '#292524');
      shape([[16, -36], [25, -33], [21, -19], [14, -16]], '#e99a50');
      shape([[22, -17], [35, -20], [37, -8], [23, -5]], '#f8fafc');
    } else if (agent.id === 'sami') {
      ctx.strokeStyle = '#493528';
      ctx.lineWidth = 3;
      for (const x of [4, 12, 20]) {
        ctx.beginPath();
        ctx.moveTo(x, -35);
        ctx.lineTo(x + 5, -27);
        ctx.stroke();
      }
      shape([[0, -22], [10, -20], [6, -17], [0, -17]], '#493528');
    }
    ctx.restore();

    circle(25, -10, 8, agent.id === 'gigio' ? '#e2e8f0' : '#f8fafc');
    box(0, -27, 34, 6, 3, agent.accentHex, ink);
    circle(24, -20, 6.5, agent.id === 'sami' ? '#fbbf24' : '#fef9c3', ink);
    circle(26, -20, 3, ink);
    if (agent.id === 'gigio') {
      ctx.lineWidth = 2;
      ctx.strokeStyle = fur;
      ctx.beginPath();
      ctx.moveTo(18, -23);
      ctx.lineTo(30, -23);
      ctx.stroke();
    } else if (agent.id === 'niko') {
      box(2, -32, 12, 7, 2, '#1e293b', ink);
      circle(8, -29, 2, '#38bdf8');
    }
    circle(32, -12, 2.5, '#fb7185');
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#f8fafc';
    for (const dy of [-10, -6]) {
      ctx.beginPath();
      ctx.moveTo(27, dy);
      ctx.lineTo(43, dy + (dy + 8) * 1.5);
      ctx.stroke();
    }
    emoji('📜', 14, 8, 22);

    if (shieldLeft > 0) {
      ctx.lineWidth = 3;
      circle(2, -6, 46, 'rgba(232,121,249,0.14)', 'rgba(232,121,249,0.85)');
    }
    if (turbo > 0) {
      ctx.lineWidth = 3;
      circle(2, -6, 50 + Math.sin(clock * 30) * 3, 'rgba(103,232,249,0.22)', '#67e8f9');
    }
    ctx.restore();
  }

  // Trumper sul suo trono volante dorato
  function drawChaser() {
    if (closeness < 0.03) return;
    const c = Math.min(1.4, closeness);
    const x = 2 + Math.min(1, closeness) * 60 + (phase === 'lose' ? Math.min(40, endClock * 80) : 0);
    const py = chaserY + Math.sin(clock * 7) * 5;
    const size = 54 + c * 18;
    ctx.save();
    ctx.lineWidth = 2.5;
    for (const off of [-14, 10]) {
      const flame = 14 + Math.random() * 14;
      shape([[x + off - 6, py + 38], [x + off + 6, py + 38], [x + off - 4, py + 38 + flame]], '#fb923c');
    }
    box(x - 32, py + 16, 62, 24, 10, '#eab308', '#713f12');
    emoji('🍍', x, py + 29, 17);
    ctx.beginPath();
    ctx.arc(x, py - 8, size / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.save();
    ctx.clip();
    if (trumperImg.complete) ctx.drawImage(trumperImg, x - size / 2, py - 8 - size / 2, size, size);
    ctx.restore();
    ctx.strokeStyle = '#ef4444';
    ctx.stroke();
    ctx.restore();
  }

  function label(text, ly, size, color, x = W / 2) {
    ctx.font = `900 ${size}px monospace`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(2,6,23,0.9)';
    ctx.strokeText(text, x, ly);
    ctx.fillStyle = color;
    ctx.fillText(text, x, ly);
  }

  function drawHints() {
    if (phase === 'ready') {
      ctx.fillStyle = 'rgba(2,6,23,0.72)';
      ctx.fillRect(0, 0, W, H);
      label('RUBA IL DECRETO', 112, 28, '#fde047');
      label('E VOLA VIA! 🚀', 146, 28, '#fde047');
      label('👆 TIENI PREMUTO = sali', 220, 17, '#fff');
      label('✋ RILASCIA = scendi', 252, 17, '#fff');
      label('Schiva ⚡ scariche, 🚀 missili e laser', 300, 13, '#fca5a5');
      label('🐟 = TURBO invincibile', 326, 13, '#67e8f9');
      label('TOCCA PER PARTIRE', 392, 20, Math.sin(clock * 6) > 0 ? '#6ee7b7' : '#fff');
      return;
    }
    if (phase === 'win') return label('SALVO! 🎉', 170, 36, '#6ee7b7');
    if (phase === 'lose') return label('ACCIUFFATO!', 170, 32, '#fca5a5');
    if (lasers.some(l => l.t < LASER_CHARGE)) label('⚠️ LASER!', 88, 20, '#fca5a5');
    else if (missiles.some(m => !m.flying)) label('⚠️ MISSILE!', 88, 20, '#fde047');
    if (pop) label(pop.text, y - 58 - (0.9 - pop.time) * 30, 14, '#67e8f9', PX + 30);
  }

  function draw() {
    const zone = JET_ZONES[zoneIdx];
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (shake > 0) ctx.translate((Math.random() - 0.5) * shake * 24, (Math.random() - 0.5) * shake * 24);
    drawBackground(zone);

    pizzas.forEach(p => {
      const x = PX + p.x - scroll;
      if (!p.taken && x > -20 && x < W + 20) emoji('🍕', x, p.y + Math.sin(clock * 6 + p.x) * 3, 23);
    });
    turbos.forEach(item => {
      const x = PX + item.x - scroll;
      if (item.taken || x < -30 || x > W + 30) return;
      ctx.lineWidth = 3;
      circle(x, item.y, 22 + Math.sin(clock * 10) * 3, 'rgba(103,232,249,0.3)', '#67e8f9');
      emoji('🐟', x, item.y + 1, 26);
    });
    zappers.forEach(drawZapper);

    particles.forEach(p => {
      ctx.globalAlpha = Math.min(1, p.life * 4);
      circle(p.x, p.y, p.size / 1.6, p.color);
    });
    ctx.globalAlpha = 1;
    drawChaser();
    drawCat();
    drawWarnings();

    // Linee di velocità che aumentano col progresso
    if (phase === 'run') {
      ctx.fillStyle = `rgba(255,255,255,${turbo > 0 ? 0.55 : 0.05 + 0.2 * scroll / length})`;
      for (let i = 0; i < (turbo > 0 ? 18 : 8); i++) {
        const x = W - ((clock * 900 + i * 137) % (W + 80));
        ctx.fillRect(x, CEIL + 12 + (i * 83) % (FLOOR - CEIL - 24), turbo > 0 ? 70 : 34, 2);
      }
    }
    ctx.restore();

    if (alarm && phase === 'run') {
      ctx.strokeStyle = `rgba(239,68,68,${0.35 + 0.35 * Math.sin(clock * 9)})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(0, 0, W, H);
    }
    if (flash > 0) {
      ctx.fillStyle = `rgba(220,38,38,${flash * 0.8})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (banner.time > 0 && phase !== 'ready') label(`“${banner.text}”`, 22, banner.text.length > 24 ? 13 : 16, '#fecaca');
    drawHints();
    ctx.restore();
  }

  function loop(now) {
    if (!canvas.isConnected) return;
    if (lastTime === null) lastTime = now;
    const dt = Math.min(0.033, (now - lastTime) / 1000);
    lastTime = now;
    if (state.paused) held = false;
    else {
      update(dt);
      draw();
    }
    state.activeRaf = requestAnimationFrame(loop);
  }

  updateStats();
  draw();
  state.activeRaf = requestAnimationFrame(loop);
}
