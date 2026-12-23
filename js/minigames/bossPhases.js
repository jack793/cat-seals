/*************************************************************************
 * BOSS PHASES — Micro-giochi Fasi 2, 3 e 4 dello Stage 5 (Trumper)
 * Fase 2: 💣 Puzzle Bomba all'Ananas 5x5 + Disinnesca
 * Fase 3: 🐍 Cat-Snake Tattico (Portrait mobile / Landscape desktop)
 * Fase 4: ⚔️ Battaglia RPG Finale a Turni (2 Davanti + 2 Dietro)
 *************************************************************************/

const BOMB_POWERS = {
  gigio: {
    badge: '⏱️ 80s & 6 Fisse',
    desc: 'Più tempo per ragionare (80s) e 6 tessere già bloccate al posto giusto (+50% pt).',
    timeSec: 80,
    lockedCount: 6,
    autoFix: 0,
    freezeSec: 0
  },
  niko: {
    badge: '⚡ Auto-Sistema (×2)',
    desc: 'Pulsante tattico (2 usi) che incastra al volo 3 tessere sbagliate al posto giusto!',
    timeSec: 65,
    lockedCount: 3,
    autoFix: 2,
    freezeSec: 0
  },
  morga: {
    badge: '❄️ Congela Timer 10s',
    desc: 'Soffio glaciale che blocca il timer per 10s + 4 tessere già fisse (+30% pt).',
    timeSec: 65,
    lockedCount: 4,
    autoFix: 0,
    freezeSec: 10
  },
  sami: {
    badge: '🔥 8 Tessere Fisse',
    desc: 'Inizia con 8 tessere già incastrate al posto giusto: solo 17 da sistemare!',
    timeSec: 60,
    lockedCount: 8,
    autoFix: 0,
    freezeSec: 0
  }
};

const SNAKE_POWERS = {
  gigio: {
    badge: '💤 Lento & Preciso',
    desc: 'Snake rallentato e facilissimo da controllare (+50% pt).',
    stepMs: 220,
    targetClauses: 5,
    wrapWalls: false,
    shield: 0
  },
  niko: {
    badge: '👻 Passaggio Ombra',
    desc: 'Veloce ma attraversa i muri esterni uscendo dal lato opposto!',
    stepMs: 148,
    targetClauses: 5,
    wrapWalls: true,
    shield: 0
  },
  morga: {
    badge: '🛡️ Scudo Soffio (×1)',
    desc: 'Polverizza 1 timbro rosso se ci sbatti contro (+30% pt).',
    stepMs: 172,
    targetClauses: 5,
    wrapWalls: false,
    shield: 1
  },
  sami: {
    badge: '✂️ Solo 4 Clausole',
    desc: 'Super aggressiva: bastano 4 clausole invece di 5 per 25 HP!',
    stepMs: 142,
    targetClauses: 4,
    wrapWalls: false,
    shield: 0
  }
};

const RPG_POWERS = {
  gigio: {
    badge: '🛡️ +35 HP Squadra',
    desc: 'Comandante difensivo: tutta la squadra inizia con +35 HP massimi (+50% pt).',
    bonusHp: 35,
    dmgMult: 1.0,
    firstTurnCrit: false,
    weakenBoss: false
  },
  niko: {
    badge: '⚡ 1° Turno Critico ×1.8',
    desc: 'Imboscata Ombra: tutti i colpi del 1° turno infliggono danno Critico ×1.8!',
    bonusHp: 0,
    dmgMult: 1.05,
    firstTurnCrit: true,
    weakenBoss: false
  },
  morga: {
    badge: '😈 Trumper Intimidito',
    desc: 'Soffio d’apertura: Trumper subisce -25% attacco per tutta la battaglia (+30% pt).',
    bonusHp: 10,
    dmgMult: 1.05,
    firstTurnCrit: false,
    weakenBoss: true
  },
  sami: {
    badge: '🔥 Furia +25% Danno',
    desc: 'Carica Caos: tutte le mosse della squadra infliggono +25% di danno!',
    bonusHp: 0,
    dmgMult: 1.25,
    firstTurnCrit: false,
    weakenBoss: false
  }
};

/*************************************************************************
 * FASE 2 — 💣 PUZZLE BOMBA ALL'ANANAS (5x5 • 25 TESSERE + DISINNESCA)
 *************************************************************************/
function renderBombSliceSvg(pieceIndex) {
  const col = pieceIndex % 5;
  const row = Math.floor(pieceIndex / 5);
  const vx = col * 60;
  const vy = row * 60;
  return `
    <svg viewBox="${vx} ${vy} 60 60" class="w-full h-full block pointer-events-none select-none">
      <!-- Sfondo pannello ordigno con bande di pericolo ai lati -->
      <rect width="300" height="300" fill="#0b1220"/>
      <rect x="6" y="6" width="288" height="288" rx="16" fill="#172033" stroke="#334155" stroke-width="4"/>
      <!-- Indicatori colorati nei 4 angoli per riconoscere subito le tessere -->
      <circle cx="24" cy="24" r="10" fill="#ef4444"/>
      <circle cx="276" cy="24" r="10" fill="#38bdf8"/>
      <circle cx="24" cy="276" r="10" fill="#22c55e"/>
      <circle cx="276" cy="276" r="10" fill="#f59e0b"/>
      <!-- Circuiti e cavi elettrici distinti -->
      <path d="M 24 95 H 95 L 118 130" fill="none" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
      <path d="M 24 210 H 88 L 112 185" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>
      <path d="M 276 95 H 205 L 182 130" fill="none" stroke="#22c55e" stroke-width="8" stroke-linecap="round"/>
      <path d="M 276 210 H 212 L 188 185" fill="none" stroke="#a855f7" stroke-width="8" stroke-linecap="round"/>
      <!-- Ciuffo verde ananas + miccia -->
      <polygon points="150,18 132,84 168,84" fill="#16a34a" stroke="#14532d" stroke-width="3"/>
      <polygon points="118,36 130,90 152,80" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
      <polygon points="182,36 170,90 148,80" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
      <polygon points="98,58 124,96 140,86" fill="#15803d" stroke="#14532d" stroke-width="3"/>
      <polygon points="202,58 176,96 160,86" fill="#15803d" stroke="#14532d" stroke-width="3"/>
      <!-- Scintilla miccia in alto -->
      <circle cx="150" cy="20" r="10" fill="#fde047"/>
      <circle cx="150" cy="20" r="5" fill="#ef4444"/>
      <!-- Corpo bomba ananas -->
      <ellipse cx="150" cy="172" rx="70" ry="86" fill="#f59e0b" stroke="#92400e" stroke-width="5"/>
      <!-- Reticolato ananas -->
      <path d="M 96 122 L 204 222 M 86 152 L 184 248 M 114 98 L 214 192" stroke="#b45309" stroke-width="4"/>
      <path d="M 204 122 L 96 222 M 214 152 L 116 248 M 186 98 L 86 192" stroke="#b45309" stroke-width="4"/>
      <!-- Fascia detonatore centrale -->
      <rect x="78" y="148" width="144" height="48" rx="10" fill="#090d16" stroke="#ef4444" stroke-width="4"/>
      <rect x="94" y="156" width="112" height="32" rx="5" fill="#450a0a"/>
      <text x="150" y="179" text-anchor="middle" font-family="monospace" font-size="22" font-weight="900" fill="#f87171">00:05</text>
      <!-- Etichetta pericolo in basso -->
      <rect x="64" y="252" width="172" height="28" rx="6" fill="#dc2626"/>
      <text x="150" y="271" text-anchor="middle" font-family="monospace" font-size="14" font-weight="900" fill="#ffffff">ANANAS-BOMB</text>
    </svg>
  `;
}

function runBossBombPuzzlePhase(agent, decreeHp, onPhaseDone) {
  clearLoops();
  const TOTAL = 25;
  const power = BOMB_POWERS[agent.id];
  let timeLeft = power.timeSec;
  let frozenLeft = 0;
  let autoFixLeft = power.autoFix;
  let freezeUsed = false;
  let selectedSlot = null;
  let solved = false;
  let finished = false;

  // Tessere pre-bloccate (angoli + centro + punti chiave)
  const lockedSlots = new Set();
  const lockCandidates = [0, 4, 20, 24, 12, 2, 22, 10, 14];
  for (let i = 0; i < power.lockedCount; i++) {
    lockedSlots.add(lockCandidates[i]);
  }

  const board = Array.from({ length: TOTAL }, (_, i) => i);
  const freeIdx = [];
  for (let i = 0; i < TOTAL; i++) {
    if (!lockedSlots.has(i)) freeIdx.push(i);
  }
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = freeIdx.length - 1; i > 0; i--) {
      const j = Math.floor(state.rng() * (i + 1));
      const a = freeIdx[i], b = freeIdx[j];
      [board[a], board[b]] = [board[b], board[a]];
    }
    const misplaced = freeIdx.filter(i => board[i] !== i).length;
    if (misplaced >= Math.min(10, freeIdx.length)) break;
  }

  function countCorrect() {
    let ok = 0;
    for (let i = 0; i < TOTAL; i++) if (board[i] === i) ok++;
    return ok;
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-2.5 pop-in">
      <!-- Header Fase 2 -->
      <div class="flex items-center justify-between bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div class="min-w-0">
            <div class="text-xs font-black text-white">${agent.name} • Fase 2/4</div>
            <div class="text-[10px] font-mono text-amber-300">${power.badge}</div>
          </div>
        </div>
        <div class="text-right font-mono shrink-0">
          <div id="bp-time" class="text-lg font-black text-emerald-400">${timeLeft}s</div>
          <div class="text-[10px] text-slate-300">Tessere: <strong id="bp-ok" class="text-amber-300">0/${TOTAL}</strong></div>
        </div>
      </div>

      <!-- Corpo Puzzle 5x5 -->
      <div id="bp-card" class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-3 flex flex-col items-center gap-2.5 shadow-2xl">
        <div class="w-full flex flex-wrap items-center justify-between gap-2 px-1">
          <span class="font-mono text-[10px] text-slate-200 leading-snug">Tocca 2 tessere per scambiarle e ricomporre il 5×5!</span>
          ${power.autoFix > 0 ? `
            <button id="bp-power-btn" type="button" class="shrink-0 px-2.5 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400 text-sky-200 font-mono text-[10px] font-extrabold uppercase">
              ⚡ Auto-Sistema (<span id="bp-auto-cnt">${autoFixLeft}</span>)
            </button>
          ` : power.freezeSec > 0 ? `
            <button id="bp-power-btn" type="button" class="shrink-0 px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400 text-purple-200 font-mono text-[10px] font-extrabold uppercase">
              ❄️ Congela ${power.freezeSec}s
            </button>
          ` : ''}
        </div>

        <!-- Griglia 5x5 Bomba all'Ananas -->
        <div id="bp-grid" class="w-full max-w-[345px] md:max-w-[380px] aspect-square grid grid-cols-5 gap-1 bg-slate-950 p-1.5 rounded-2xl border-2 border-amber-400/50"></div>

        <!-- Pulsante DISINNESCA (si attiva al 25/25) -->
        <button id="bp-defuse-btn" type="button" disabled class="w-full py-3.5 rounded-2xl bg-slate-900 border-2 border-slate-700 text-slate-500 font-mono font-black text-sm uppercase tracking-wider transition cursor-not-allowed">
          🔒 Ricomponi la Bomba (0/${TOTAL})
        </button>
      </div>
    </div>
  `;

  const gridEl = document.getElementById('bp-grid');
  const timeEl = document.getElementById('bp-time');
  const okEl = document.getElementById('bp-ok');
  const defuseBtn = document.getElementById('bp-defuse-btn');
  const powerBtn = document.getElementById('bp-power-btn');
  const cardEl = document.getElementById('bp-card');

  function renderGrid() {
    const ok = countCorrect();
    okEl.textContent = `${ok}/${TOTAL}`;

    gridEl.innerHTML = board.map((piece, slot) => {
      const isLocked = lockedSlots.has(slot);
      const isCorrect = piece === slot;
      const isSelected = selectedSlot === slot;
      const borderCls = isSelected
        ? 'border-amber-300 ring-2 ring-amber-300 scale-95'
        : isLocked
          ? 'border-emerald-400/90 opacity-95'
          : isCorrect
            ? 'border-emerald-400/80'
            : 'border-slate-700 hover:border-slate-500';

      return `
        <button data-bp-slot="${slot}" type="button" class="relative rounded-lg overflow-hidden border-2 ${borderCls} transition select-none bg-slate-900">
          ${renderBombSliceSvg(piece)}
          ${isLocked ? '<span class="absolute top-0.5 right-0.5 text-[8px] bg-slate-950/85 rounded px-0.5">🔒</span>' : ''}
          ${!isLocked && isCorrect ? '<span class="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_5px_#10b981]"></span>' : ''}
        </button>
      `;
    }).join('');

    gridEl.querySelectorAll('[data-bp-slot]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (finished || state.paused || solved) return;
        const slot = Number(btn.dataset.bpSlot);
        if (lockedSlots.has(slot)) {
          showToast('🔒 Tessera già bloccata al posto giusto!', 'emerald');
          return;
        }
        if (selectedSlot === null) {
          selectedSlot = slot;
          renderGrid();
        } else if (selectedSlot === slot) {
          selectedSlot = null;
          renderGrid();
        } else {
          [board[selectedSlot], board[slot]] = [board[slot], board[selectedSlot]];
          if (board[selectedSlot] === selectedSlot || board[slot] === slot) haptic('hit');
          selectedSlot = null;
          renderGrid();
        }
      });
    });

    if (ok === TOTAL && !solved) {
      solved = true;
      haptic('hit');
      defuseBtn.disabled = false;
      defuseBtn.className = 'w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:from-emerald-400 hover:to-amber-300 active:scale-95 transition text-slate-950 font-mono font-black text-base uppercase tracking-wider shadow-lg shadow-emerald-500/30 alarm-glow cursor-pointer';
      defuseBtn.textContent = '🔓 PREMI ORA: DISINNESCA BOMBA!';
      showToast('✅ Bomba 5×5 ricomposta! Premi DISINNESCA!', 'emerald');
    } else if (!solved) {
      defuseBtn.textContent = `🔒 Ricomponi la Bomba (${ok}/${TOTAL})`;
    }
  }

  if (powerBtn) {
    powerBtn.addEventListener('click', () => {
      if (finished || state.paused || solved) return;
      if (autoFixLeft > 0) {
        autoFixLeft--;
        let fixed = 0;
        for (let i = 0; i < TOTAL && fixed < 3; i++) {
          if (board[i] !== i) {
            const where = board.indexOf(i);
            [board[i], board[where]] = [board[where], board[i]];
            lockedSlots.add(i);
            fixed++;
          }
        }
        selectedSlot = null;
        haptic('hit');
        const cntEl = document.getElementById('bp-auto-cnt');
        if (cntEl) cntEl.textContent = autoFixLeft;
        if (autoFixLeft <= 0) {
          powerBtn.disabled = true;
          powerBtn.classList.add('opacity-40');
        }
        showToast('⚡ Scanner Ombra: 3 tessere sistemate!', 'emerald');
        renderGrid();
      } else if (power.freezeSec > 0 && !freezeUsed) {
        freezeUsed = true;
        frozenLeft = power.freezeSec;
        haptic('hit');
        powerBtn.disabled = true;
        powerBtn.classList.add('opacity-40');
        showToast(`❄️ SOFFIO GLACIALE! Timer bloccato per ${power.freezeSec}s!`, 'gold');
      }
    });
  }

  defuseBtn.addEventListener('click', () => {
    if (!solved || finished) return;
    finished = true;
    clearLoops();
    haptic('hit');
    const pts = Math.round((150 + timeLeft * 3) * agent.scoreMultiplier);
    onPhaseDone({
      cleared: true,
      dmg: 25,
      pts,
      toast: `💣 ${agent.name} ha disinnescato la Bomba 5×5! -25 HP (+${pts} pt)`
    });
  });

  renderGrid();

  state.activeTimer = setInterval(() => {
    if (state.paused || finished) return;
    if (frozenLeft > 0) {
      frozenLeft--;
      timeEl.textContent = `❄️${timeLeft}s`;
      timeEl.className = 'text-lg font-black text-sky-300';
      return;
    }
    timeLeft--;
    timeEl.textContent = `${Math.max(0, timeLeft)}s`;
    timeEl.className = timeLeft <= 10 ? 'text-lg font-black text-red-400 animate-pulse' : 'text-lg font-black text-emerald-400';

    if (timeLeft <= 0) {
      finished = true;
      clearLoops();
      haptic('error');
      cardEl.classList.add('shake');
      const ok = countCorrect();
      const dmg = Math.min(18, Math.floor((ok / TOTAL) * 20));
      const pts = Math.round(ok * 5 * agent.scoreMultiplier);
      onPhaseDone({
        cleared: false,
        dmg,
        pts,
        toast: `💥 Tempo scaduto! ${ok}/${TOTAL} tessere: danno parziale -${dmg} HP`
      });
    }
  }, 1000);
}

/*************************************************************************
 * FASE 3 — 🐍 CAT-SNAKE TATTICO (Portrait mobile / Landscape desktop)
 *************************************************************************/
function runBossSnakePhase(agent, decreeHp, onPhaseDone) {
  clearLoops();
  const power = SNAKE_POWERS[agent.id];
  const isDesktop = window.innerWidth >= 768;
  const COLS = isDesktop ? 17 : 11;
  const ROWS = isDesktop ? 11 : 15;
  const CELL = 28;
  const TARGET = power.targetClauses;
  const OBS_COUNT = 4;

  const startY = Math.floor(ROWS / 2);
  let snake = [
    { x: 4, y: startY },
    { x: 3, y: startY },
    { x: 2, y: startY }
  ];
  let dir = { x: 1, y: 0 };
  const dirQueue = [];
  let shieldLeft = power.shield;
  let eaten = 0;
  let finished = false;
  let started = false;
  let pulseT = 0;
  const obstacles = [];
  let clause = null;

  function isOccupied(x, y, safeHead = false) {
    if (snake.some(s => s.x === x && s.y === y)) return true;
    if (obstacles.some(o => o.x === x && o.y === y)) return true;
    if (clause && clause.x === x && clause.y === y) return true;
    if (safeHead) {
      const h = snake[0];
      if (Math.abs(h.x - x) + Math.abs(h.y - y) <= 2) return true;
      if (!started && y === startY && x >= 4 && x <= COLS - 2) return true;
    }
    return false;
  }

  function randomFreeCell(safeHead = false) {
    for (let i = 0; i < 200; i++) {
      const x = Math.floor(state.rng() * COLS);
      const y = Math.floor(state.rng() * ROWS);
      if (!isOccupied(x, y, safeHead)) return { x, y };
    }
    return { x: 0, y: 0 };
  }

  for (let i = 0; i < OBS_COUNT; i++) obstacles.push(randomFreeCell(true));
  clause = randomFreeCell(false);

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-2.5 pop-in">
      <!-- Header Fase 3 -->
      <div class="flex items-center justify-between bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div class="min-w-0">
            <div class="text-xs font-black text-white">${agent.name} • Fase 3/4</div>
            <div class="text-[10px] font-mono text-amber-300">${power.badge}</div>
          </div>
        </div>
        <div class="text-right font-mono shrink-0">
          <div class="text-xs font-extrabold text-emerald-300">📜 <span id="bs-eaten">0/${TARGET}</span></div>
          <div id="bs-shield" class="text-[10px] text-purple-300 font-bold">${shieldLeft > 0 ? '🛡️ SCUDO OK' : `HP Boss: ${decreeHp}`}</div>
        </div>
      </div>

      <!-- Canvas (Portrait su mobile, Landscape su desktop) + D-Pad grande -->
      <div id="bs-wrap" class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-2.5 flex flex-col items-center gap-2.5 shadow-2xl">
        <div class="w-full ${isDesktop ? 'max-w-[500px]' : 'max-w-[320px]'} rounded-2xl overflow-hidden border-2 border-amber-400/50 bg-slate-950 relative touch-none" style="aspect-ratio:${COLS}/${ROWS}">
          <canvas id="bs-canvas" width="${COLS * CELL}" height="${ROWS * CELL}" class="w-full h-full block"></canvas>
          <div id="bs-overlay" class="absolute inset-0 bg-slate-950/65 flex flex-col items-center justify-center text-center p-3 pointer-events-none transition-opacity">
            <div class="font-mono font-black text-xs text-amber-300 uppercase">🐍 CAT-SNAKE • FASE 3</div>
            <div class="font-mono text-[11px] text-white mt-1">Divora <strong>${TARGET} clausole 📜</strong> • Evita 🚫</div>
            <div class="mt-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/60 font-mono text-[10px] text-emerald-300 font-bold animate-pulse">
              USA LE FRECCE QUI SOTTO PER PARTIRE!
            </div>
          </div>
        </div>

        <!-- D-Pad grande e comodo per pollice su mobile -->
        <div class="grid grid-cols-3 gap-2 w-56 select-none">
          <div></div>
          <button data-dir="up" type="button" class="h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-90 border-2 border-emerald-500/50 text-emerald-300 font-mono font-black text-lg flex items-center justify-center shadow">▲</button>
          <div></div>
          <button data-dir="left" type="button" class="h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-90 border-2 border-emerald-500/50 text-emerald-300 font-mono font-black text-lg flex items-center justify-center shadow">◀</button>
          <button data-dir="down" type="button" class="h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-90 border-2 border-emerald-500/50 text-emerald-300 font-mono font-black text-lg flex items-center justify-center shadow">▼</button>
          <button data-dir="right" type="button" class="h-12 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-90 border-2 border-emerald-500/50 text-emerald-300 font-mono font-black text-lg flex items-center justify-center shadow">▶</button>
        </div>
      </div>
    </div>
  `;

  const canvas = document.getElementById('bs-canvas');
  const ctx = canvas.getContext('2d');
  const eatenEl = document.getElementById('bs-eaten');
  const shieldEl = document.getElementById('bs-shield');
  const overlayEl = document.getElementById('bs-overlay');
  const wrapEl = document.getElementById('bs-wrap');

  function queueDir(nx, ny) {
    if (finished || state.paused) return;
    if (!started) {
      started = true;
      if (overlayEl) overlayEl.style.opacity = '0';
    }
    const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
    if (last.x + nx === 0 && last.y + ny === 0) return;
    if (last.x === nx && last.y === ny) return;
    if (dirQueue.length < 2) dirQueue.push({ x: nx, y: ny });
  }

  function onKeyDown(e) {
    const map = {
      ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
      ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
      ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
      ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
    };
    const v = map[e.key];
    if (v) { e.preventDefault(); queueDir(v[0], v[1]); }
  }
  document.addEventListener('keydown', onKeyDown);

  const dirMap = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  document.querySelectorAll('[data-dir]').forEach(btn => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const v = dirMap[btn.dataset.dir];
      if (v) queueDir(v[0], v[1]);
    });
  });

  function draw() {
    pulseT += 0.14;
    ctx.fillStyle = '#090f1d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = power.wrapWalls ? 'rgba(56,189,248,0.14)' : 'rgba(16,185,129,0.08)';
    ctx.lineWidth = 1;
    for (let i = 1; i < COLS; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, canvas.height); ctx.stroke();
    }
    for (let j = 1; j < ROWS; j++) {
      ctx.beginPath(); ctx.moveTo(0, j * CELL); ctx.lineTo(canvas.width, j * CELL); ctx.stroke();
    }

    for (const o of obstacles) {
      const px = o.x * CELL, py = o.y * CELL;
      ctx.fillStyle = 'rgba(220,38,38,0.35)';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(px + 3, py + 3, CELL - 6, CELL - 6, 5); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fca5a5';
      ctx.beginPath();
      ctx.moveTo(px + 8, py + 8); ctx.lineTo(px + CELL - 8, py + CELL - 8);
      ctx.moveTo(px + CELL - 8, py + 8); ctx.lineTo(px + 8, py + CELL - 8);
      ctx.stroke();
    }

    if (clause) {
      ctx.save();
      ctx.shadowColor = '#f59e0b';
      ctx.shadowBlur = 10 + Math.sin(pulseT) * 3;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.roundRect(clause.x * CELL + 4, clause.y * CELL + 4, CELL - 8, CELL - 8, 6);
      ctx.fill();
      ctx.restore();
      ctx.font = '15px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('📜', clause.x * CELL + CELL / 2, clause.y * CELL + CELL / 2 + 1);
    }

    for (let i = snake.length - 1; i >= 0; i--) {
      const s = snake[i];
      const pad = i === 0 ? 2 : 4;
      ctx.fillStyle = i === 0 ? agent.accentHex : `${agent.accentHex}aa`;
      ctx.beginPath();
      ctx.roundRect(s.x * CELL + pad, s.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 7 : 5);
      ctx.fill();
      if (i === 0 && shieldLeft > 0) {
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2, 8);
        ctx.stroke();
      }
    }
  }

  function endSnake(cleared) {
    finished = true;
    document.removeEventListener('keydown', onKeyDown);
    clearLoops();
    if (!cleared) {
      haptic('error');
      wrapEl.classList.add('shake');
    } else {
      haptic('hit');
    }
    const dmg = cleared ? 25 : Math.min(20, eaten * 5);
    const pts = Math.round((eaten * 24 + (cleared ? 50 : 0)) * agent.scoreMultiplier);
    onPhaseDone({
      cleared,
      dmg,
      pts,
      toast: cleared
        ? `🐍 ${agent.name} ha divorato le clausole! -${dmg} HP (+${pts} pt)`
        : `💥 ${agent.name} stordito! Danno parziale: -${dmg} HP`
    });
  }

  function step() {
    if (finished || state.paused) return;
    if (!started) { draw(); return; }
    if (dirQueue.length) dir = dirQueue.shift();

    let nx = snake[0].x + dir.x;
    let ny = snake[0].y + dir.y;

    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
      if (power.wrapWalls) {
        nx = (nx + COLS) % COLS;
        ny = (ny + ROWS) % ROWS;
      } else {
        endSnake(false);
        return;
      }
    }

    const obsIdx = obstacles.findIndex(o => o.x === nx && o.y === ny);
    if (obsIdx !== -1) {
      if (shieldLeft > 0) {
        shieldLeft--;
        obstacles.splice(obsIdx, 1);
        haptic('hit');
        showToast('😈 SOFFIO SCUDO! Timbro polverizzato!', 'gold');
        if (shieldEl) shieldEl.textContent = `HP Boss: ${decreeHp}`;
      } else {
        endSnake(false);
        return;
      }
    }

    if (snake.some((s, i) => i > 0 && s.x === nx && s.y === ny)) {
      endSnake(false);
      return;
    }

    snake.unshift({ x: nx, y: ny });
    if (clause && nx === clause.x && ny === clause.y) {
      eaten++;
      haptic('hit');
      if (eatenEl) eatenEl.textContent = `${eaten}/${TARGET}`;
      if (eaten >= TARGET) {
        draw();
        endSnake(true);
        return;
      }
      clause = randomFreeCell(false);
    } else {
      snake.pop();
    }
    draw();
  }

  draw();
  state.activeTimer = setInterval(step, power.stepMs);
}

/*************************************************************************
 * FASE 4 — ⚔️ BATTAGLIA RPG FINALE (2 DAVANTI + 2 DIETRO vs TRUMPER!)
 *************************************************************************/
const RPG_MOVES = {
  gigio: [
    {
      name: '🐾 Zampata del Boss',
      desc: 'Colpo pesante (32 dmg) + indebolisce Trumper!',
      kind: 'atk',
      power: 32,
      weaken: true,
      color: 'from-emerald-600 to-teal-600 border-emerald-400'
    },
    {
      name: '🛡️ Pisolino Curativo',
      desc: 'Cura +28 HP a tutta la squadra e alza lo scudo!',
      kind: 'heal',
      power: 28,
      color: 'from-sky-600 to-emerald-600 border-sky-300'
    }
  ],
  niko: [
    {
      name: '⚡ Scatto Ombra',
      desc: 'Colpo fulmineo (30 dmg, alta chance Critico ×1.5)!',
      kind: 'atk',
      power: 30,
      critChance: 0.45,
      color: 'from-sky-500 to-blue-600 border-sky-300'
    },
    {
      name: '🎯 Mirino Laser',
      desc: '20 dmg + marca Trumper (prossimo colpo ×1.6)!',
      kind: 'mark',
      power: 20,
      color: 'from-indigo-500 to-sky-500 border-indigo-300'
    }
  ],
  morga: [
    {
      name: '😈 SOFFIO DEMONIACO',
      desc: 'FSSSSSH! 36 dmg + terrorizza Trumper (-25% attacco)!',
      kind: 'atk',
      power: 36,
      weaken: true,
      color: 'from-purple-600 to-fuchsia-600 border-purple-300'
    },
    {
      name: '💢 Graffiata Feroce',
      desc: 'Artigliata secca da 44 dmg!',
      kind: 'atk',
      power: 44,
      color: 'from-fuchsia-600 to-rose-600 border-fuchsia-300'
    }
  ],
  sami: [
    {
      name: '🔥 Furia Morsicatrice',
      desc: '3 morsi rapidi (3 × 15 = 45 dmg totali)!',
      kind: 'atk',
      power: 45,
      color: 'from-rose-600 to-red-600 border-rose-300'
    },
    {
      name: '💥 Uragano Caos',
      desc: 'Mega attacco 58 dmg, ma Sami subisce 12 HP di rinculo!',
      kind: 'reckless',
      power: 58,
      recoil: 12,
      color: 'from-amber-500 to-red-600 border-amber-300'
    }
  ]
};

function runBossRpgPhase(commanderAgent, decreeHp, onPhaseDone) {
  clearLoops();
  const cmdPower = RPG_POWERS[commanderAgent.id];

  // Formazione iniziale: 2 davanti (Avanguardia), 2 dietro (Retroguardia)
  let formation = ['gigio', 'sami', 'niko', 'morga']; // [0,1] = davanti, [2,3] = dietro
  let swapSelected = null;

  function renderFormationPrep() {
    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-3 pop-in">
        <!-- Header Fase 4 RPG -->
        <div class="flex items-center justify-between bg-red-950/60 border-2 ${commanderAgent.borderClass} rounded-2xl px-3 py-2">
          <div class="flex items-center gap-2 min-w-0">
            ${renderAgentAvatar(commanderAgent, 'w-9 h-9')}
            <div class="min-w-0">
              <div class="text-xs font-black text-white">Comandante ${commanderAgent.name} • Fase 4/4</div>
              <div class="text-[10px] font-mono text-amber-300">${cmdPower.badge}</div>
            </div>
          </div>
          <span class="font-mono text-[10px] font-extrabold text-emerald-300 shrink-0">⚔️ RPG FINALE</span>
        </div>

        <div class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-4 space-y-3 shadow-2xl">
          <div>
            <h3 class="font-mono font-black text-sm text-amber-300 uppercase">SCHIERA LA FORMAZIONE (2 DAVANTI • 2 DIETRO)</h3>
            <p class="text-[11px] text-slate-300 leading-relaxed mt-1">
              Tocca 2 gatti per scambiarli di posto! L’<strong>Avanguardia (davanti)</strong> fa <strong>+20% danno</strong> e protegge la retroguardia; la <strong>Retroguardia (dietro)</strong> subisce <strong>-35% danno</strong>.
            </p>
          </div>

          <!-- Fila AVANGUARDIA (Davanti) -->
          <div class="space-y-1.5">
            <div class="font-mono text-[10px] font-extrabold text-rose-300 uppercase tracking-wider">
              🛡️ AVANGUARDIA — PRIMA LINEA (+20% Danno • Incassa i colpi)
            </div>
            <div class="grid grid-cols-2 gap-2">
              ${[0, 1].map(slot => {
                const a = getAgent(formation[slot]);
                const sel = swapSelected === slot;
                return `
                  <button data-rpg-slot="${slot}" type="button" class="text-left flex items-center gap-2 p-2.5 rounded-2xl border-2 transition ${sel ? 'border-amber-300 ring-2 ring-amber-300 bg-slate-800' : `${a.borderClass} bg-slate-900/90 hover:bg-slate-800`}">
                    ${renderAgentAvatar(a, 'w-11 h-11')}
                    <div class="min-w-0">
                      <div class="font-black text-xs text-white">${a.name}</div>
                      <div class="text-[9px] font-mono text-rose-300">DAVANTI</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Fila RETROGUARDIA (Dietro) -->
          <div class="space-y-1.5">
            <div class="font-mono text-[10px] font-extrabold text-sky-300 uppercase tracking-wider">
              🎯 RETROGUARDIA — SECONDA LINEA (-35% Danni subiti)
            </div>
            <div class="grid grid-cols-2 gap-2">
              ${[2, 3].map(slot => {
                const a = getAgent(formation[slot]);
                const sel = swapSelected === slot;
                return `
                  <button data-rpg-slot="${slot}" type="button" class="text-left flex items-center gap-2 p-2.5 rounded-2xl border-2 transition ${sel ? 'border-amber-300 ring-2 ring-amber-300 bg-slate-800' : `${a.borderClass} bg-slate-900/90 hover:bg-slate-800`}">
                    ${renderAgentAvatar(a, 'w-11 h-11')}
                    <div class="min-w-0">
                      <div class="font-black text-xs text-white">${a.name}</div>
                      <div class="text-[9px] font-mono text-sky-300">DIETRO</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <button id="rpg-start-btn" type="button" class="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 hover:brightness-110 active:scale-95 transition text-slate-950 font-mono font-black text-sm uppercase tracking-wider shadow-lg">
            ⚔️ INIZIA BATTAGLIA CONTRO TRUMPER!
          </button>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-rpg-slot]').forEach(btn => {
      btn.addEventListener('click', () => {
        const slot = Number(btn.dataset.rpgSlot);
        if (swapSelected === null) {
          swapSelected = slot;
          renderFormationPrep();
        } else if (swapSelected === slot) {
          swapSelected = null;
          renderFormationPrep();
        } else {
          [formation[swapSelected], formation[slot]] = [formation[slot], formation[swapSelected]];
          swapSelected = null;
          renderFormationPrep();
        }
      });
    });

    document.getElementById('rpg-start-btn').addEventListener('click', startRpgBattle);
  }

  function startRpgBattle() {
    clearLoops();
    const BOSS_MAX_HP = 220;
    let bossHp = BOSS_MAX_HP;
    let bossMarked = false;
    let bossWeakTurns = cmdPower.weakenBoss ? 99 : 0;
    let roundNum = 1;
    let actorIdx = 0; // 0..3
    let busy = false;
    let logMsg = cmdPower.weakenBoss
      ? '😈 Morga apre con un FSSSSSH! Trumper è intimidito (-25% attacco)!'
      : '⚔️ La squadra CAT-SEALs è schierata nello Studio Ovale! Tocca a te!';

    const baseHpMap = { gigio: 125, morga: 105, niko: 95, sami: 90 };
    const party = formation.map((id, slot) => {
      const maxHp = baseHpMap[id] + cmdPower.bonusHp;
      return {
        id,
        agent: getAgent(id),
        row: slot < 2 ? 'front' : 'back',
        hp: maxHp,
        maxHp,
        shield: false
      };
    });

    function nextLivingActor(fromIdx) {
      for (let i = fromIdx; i < party.length; i++) {
        if (party[i].hp > 0) return i;
      }
      return -1;
    }

    function renderBattleUi() {
      const current = party[actorIdx];
      const moves = current ? RPG_MOVES[current.id] : [];

      screenEl.innerHTML = `
        <div class="flex-1 flex flex-col gap-2.5 pop-in">
          <!-- Boss Trumper HP Card -->
          <div id="rpg-boss-box" class="bg-red-950/70 border-2 border-red-500/80 rounded-2xl p-3 shadow-xl transition">
            <div class="flex items-center gap-3">
              ${getTrumperMiniSvg('w-12 h-12')}
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-black text-sm text-white">Cat-President Trumper</span>
                  <span class="font-mono text-xs font-black text-amber-300">${Math.max(0, bossHp)}/${BOSS_MAX_HP} HP</span>
                </div>
                <div class="w-full h-3.5 bg-slate-950 rounded-full border border-red-500/50 overflow-hidden mt-1">
                  <div class="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-300" style="width:${Math.max(0, (bossHp / BOSS_MAX_HP) * 100)}%"></div>
                </div>
                <div class="flex items-center gap-1.5 mt-1 font-mono text-[9px]">
                  <span class="text-slate-300">TURNO ${roundNum}</span>
                  ${bossMarked ? '<span class="px-1.5 py-0.5 rounded bg-sky-500/25 border border-sky-400 text-sky-200 font-bold">🎯 MARCATO ×1.6</span>' : ''}
                  ${bossWeakTurns > 0 ? '<span class="px-1.5 py-0.5 rounded bg-purple-500/25 border border-purple-400 text-purple-200 font-bold">😈 INTIMIDITO</span>' : ''}
                </div>
              </div>
            </div>
          </div>

          <!-- Log Battaglia RPG -->
          <div class="bg-slate-950/90 border border-emerald-500/40 rounded-xl px-3 py-2 font-mono text-[11px] text-emerald-100 leading-snug min-h-[42px] flex items-center">
            ${logMsg}
          </div>

          <!-- Formazione Squadra: 2 Davanti + 2 Dietro -->
          <div class="bg-cardDark border border-slate-800 rounded-2xl p-2.5 space-y-2">
            <div class="font-mono text-[9px] text-rose-300 font-bold uppercase px-1">🛡️ Avanguardia (Davanti)</div>
            <div class="grid grid-cols-2 gap-2">
              ${[0, 1].map(renderUnitCard).join('')}
            </div>
            <div class="font-mono text-[9px] text-sky-300 font-bold uppercase px-1">🎯 Retroguardia (Dietro)</div>
            <div class="grid grid-cols-2 gap-2">
              ${[2, 3].map(renderUnitCard).join('')}
            </div>
          </div>

          <!-- Pannello Mosse del Gatto Attivo -->
          ${!busy && current && current.hp > 0 ? `
            <div class="bg-cardDark border-2 ${current.agent.borderClass} rounded-2xl p-3 space-y-2 shadow-xl">
              <div class="font-mono text-[10px] font-extrabold text-amber-300 uppercase">
                ▶ Tocca a ${current.agent.name} (${current.row === 'front' ? 'Davanti +20% Dmg' : 'Dietro -35% Danni'}) — Scegli potere:
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${moves.map((m, mi) => `
                  <button data-rpg-move="${mi}" type="button" class="text-left p-3 rounded-2xl bg-gradient-to-r ${m.color} border-2 active:scale-95 transition text-white shadow-lg">
                    <div class="font-mono font-black text-xs uppercase">${m.name}</div>
                    <div class="text-[10px] text-white/90 leading-snug mt-0.5">${m.desc}</div>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="bg-slate-900/90 border border-amber-400/40 rounded-2xl p-3 text-center font-mono text-xs text-amber-300 animate-pulse">
              ⚡ Azione in corso...
            </div>
          `}
        </div>
      `;

      document.querySelectorAll('[data-rpg-move]').forEach(btn => {
        btn.addEventListener('click', () => executePlayerMove(Number(btn.dataset.rpgMove)));
      });
    }

    function renderUnitCard(idx) {
      const u = party[idx];
      const isTurn = !busy && idx === actorIdx && u.hp > 0;
      const dead = u.hp <= 0;
      return `
        <div class="flex items-center gap-2 p-2 rounded-xl border-2 transition ${dead ? 'border-slate-800 bg-slate-950/60 opacity-40 grayscale' : isTurn ? 'border-amber-300 ring-2 ring-amber-300/60 bg-slate-800/90' : `${u.agent.borderClass} bg-slate-900/80`}">
          ${renderAgentAvatar(u.agent, 'w-10 h-10')}
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-xs text-white truncate">${u.agent.name}</span>
              <span class="font-mono text-[9px] font-bold ${u.hp <= u.maxHp * 0.3 ? 'text-red-400' : 'text-emerald-300'}">${Math.max(0, u.hp)}/${u.maxHp}</span>
            </div>
            <div class="w-full h-2 bg-slate-950 rounded-full overflow-hidden mt-1 border border-slate-800">
              <div class="h-full ${u.hp <= u.maxHp * 0.3 ? 'bg-red-500' : 'bg-emerald-400'} transition-all" style="width:${Math.max(0, (u.hp / u.maxHp) * 100)}%"></div>
            </div>
            ${u.shield ? '<div class="font-mono text-[8px] text-sky-300 font-bold mt-0.5">🛡️ SCUDO ATTIVO</div>' : ''}
          </div>
        </div>
      `;
    }

    function executePlayerMove(moveIdx) {
      if (busy) return;
      const actor = party[actorIdx];
      const move = RPG_MOVES[actor.id][moveIdx];
      busy = true;

      if (move.kind === 'heal') {
        haptic('hit');
        for (const u of party) {
          if (u.hp > 0) {
            u.hp = Math.min(u.maxHp, u.hp + move.power);
            u.shield = true;
          }
        }
        logMsg = `🛡️ ${actor.agent.name} usa ${move.name}: +${move.power} HP e Scudo a tutta la squadra!`;
      } else {
        let dmg = move.power * cmdPower.dmgMult;
        if (actor.row === 'front') dmg *= 1.2;
        let isCrit = false;
        if (roundNum === 1 && cmdPower.firstTurnCrit) {
          dmg *= 1.8;
          isCrit = true;
        } else if (move.critChance && state.rng() < move.critChance) {
          dmg *= 1.5;
          isCrit = true;
        }
        if (bossMarked) {
          dmg *= 1.6;
          bossMarked = false;
        }
        dmg = Math.round(dmg);
        bossHp = Math.max(0, bossHp - dmg);
        haptic('hit');

        if (move.weaken) bossWeakTurns = Math.max(bossWeakTurns, 2);
        if (move.kind === 'mark') bossMarked = true;
        if (move.kind === 'reckless') {
          actor.hp = Math.max(1, actor.hp - move.recoil);
        }

        logMsg = `${isCrit ? '⚡ CRITICO! ' : '💥 '}${actor.agent.name} usa ${move.name}: -${dmg} HP a Trumper!`;
      }

      renderBattleUi();
      const bossBox = document.getElementById('rpg-boss-box');
      if (bossBox && move.kind !== 'heal') {
        bossBox.classList.add('shake');
      }

      if (bossHp <= 0) {
        state.activeSubTimer = setTimeout(() => {
          const aliveCount = party.filter(u => u.hp > 0).length;
          const pts = Math.round((160 + aliveCount * 20) * commanderAgent.scoreMultiplier);
          onPhaseDone({
            cleared: true,
            dmg: 25,
            pts,
            toast: `🏆 TRUMPER KO NELLA BATTAGLIA RPG! -25 HP (+${pts} pt)`
          });
        }, 700);
        return;
      }

      state.activeSubTimer = setTimeout(() => {
        const nextIdx = nextLivingActor(actorIdx + 1);
        if (nextIdx !== -1) {
          actorIdx = nextIdx;
          busy = false;
          renderBattleUi();
        } else {
          executeBossTurn();
        }
      }, 650);
    }

    function executeBossTurn() {
      const frontAlive = party.filter(u => u.row === 'front' && u.hp > 0);
      const allAlive = party.filter(u => u.hp > 0);
      const bossAttacks = [
        { name: '✍️ Firma Decreto!', aoe: false, base: 34 },
        { name: '🍍 Pioggia Hawaiana!', aoe: true, base: 20 },
        { name: '📢 Tweet Presidenziale!', aoe: false, base: 38 }
      ];
      const atk = bossAttacks[Math.floor(state.rng() * bossAttacks.length)];
      const weakMult = bossWeakTurns > 0 ? 0.75 : 1.0;
      if (bossWeakTurns > 0 && bossWeakTurns < 50) bossWeakTurns--;

      haptic('error');

      if (atk.aoe) {
        for (const u of allAlive) {
          let d = Math.round(atk.base * weakMult * (u.row === 'back' ? 0.65 : 1.0));
          if (u.shield) { d = Math.round(d * 0.6); u.shield = false; }
          u.hp = Math.max(0, u.hp - d);
        }
        logMsg = `😾 Trumper lancia ${atk.name} su tutta la squadra!`;
      } else {
        const pool = frontAlive.length ? frontAlive : allAlive;
        const victim = pool[Math.floor(state.rng() * pool.length)];
        let d = Math.round(atk.base * weakMult * (victim.row === 'back' ? 0.65 : 1.0));
        if (victim.shield) { d = Math.round(d * 0.55); victim.shield = false; }
        victim.hp = Math.max(0, victim.hp - d);
        logMsg = `😾 Trumper usa ${atk.name} su ${victim.agent.name} (-${d} HP)!`;
      }

      renderBattleUi();

      const stillAlive = party.some(u => u.hp > 0);
      if (!stillAlive) {
        state.activeSubTimer = setTimeout(() => {
          const ratio = (BOSS_MAX_HP - bossHp) / BOSS_MAX_HP;
          const dmg = Math.min(20, Math.round(ratio * 22));
          const pts = Math.round(ratio * 100 * commanderAgent.scoreMultiplier);
          onPhaseDone({
            cleared: false,
            dmg,
            pts,
            toast: `💥 Squadra stordita! Danno parziale al Decreto: -${dmg} HP`
          });
        }, 850);
        return;
      }

      state.activeSubTimer = setTimeout(() => {
        roundNum++;
        actorIdx = nextLivingActor(0);
        busy = false;
        renderBattleUi();
      }, 850);
    }

    renderBattleUi();
  }

  renderFormationPrep();
}
