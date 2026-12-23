/*************************************************************************
 * BOSS PHASES — Micro-giochi Fasi 2, 3 e 4 dello Stage 5 (Trumper)
 * Fase 2: 💣 Puzzle Bomba all'Ananas + Disinnesca
 * Fase 3: 🐍 Cat-Snake Tattico (D-Pad potenziato + Swipe)
 * Fase 4: ♟️ Assalto Auto-Chess per strappare il Timbro di Zampa
 *************************************************************************/

const BOMB_POWERS = {
  gigio: {
    badge: '⏱️ +10s & 2 Fisse',
    desc: 'Più tempo per ragionare (45s) e 2 tessere già bloccate al posto giusto (+50% pt).',
    timeSec: 45,
    lockedCount: 2,
    autoFix: 0,
    freezeSec: 0
  },
  niko: {
    badge: '⚡ Auto-Sistema (×1)',
    desc: 'Pulsante tattico che incastra al volo 2 tessere sbagliate al posto giusto!',
    timeSec: 36,
    lockedCount: 1,
    autoFix: 1,
    freezeSec: 0
  },
  morga: {
    badge: '❄️ Congela Timer 5s',
    desc: 'Soffio glaciale che blocca il timer per 5s + 1 tessera già fissa (+30% pt).',
    timeSec: 36,
    lockedCount: 1,
    autoFix: 0,
    freezeSec: 5
  },
  sami: {
    badge: '🔥 3 Tessere Fisse',
    desc: 'Inizia con 3 tessere già al posto giusto: solo 6 da incastrare!',
    timeSec: 34,
    lockedCount: 3,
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

const AUTOCHESS_POWERS = {
  gigio: {
    badge: '🔋 +30⚡ & Tank +30%',
    desc: 'Budget extra (130⚡) e tutti i gatti piazzati hanno +30% HP (+50% pt).',
    budget: 130,
    hpMult: 1.3,
    rateMult: 1.0,
    dmgMult: 1.0,
    openingHiss: false,
    freeSami: false
  },
  niko: {
    badge: '⚡ Fuoco Rapido +35%',
    desc: 'Tutta la squadra schierata attacca il 35% più velocemente!',
    budget: 100,
    hpMult: 1.0,
    rateMult: 1.35,
    dmgMult: 1.0,
    openingHiss: false,
    freeSami: false
  },
  morga: {
    badge: '😈 Onda FSSSSSH!',
    desc: 'All’avvio lancia un’onda globale che danneggia e rallenta tutti i nemici (+30% pt).',
    budget: 100,
    hpMult: 1.05,
    rateMult: 1.0,
    dmgMult: 1.05,
    openingHiss: true,
    freeSami: false
  },
  sami: {
    badge: '🔥 +40% Danno + Sami',
    desc: 'Tutti i gatti fanno +40% danno + 1 Samira extra schierata gratis al centro!',
    budget: 100,
    hpMult: 1.0,
    rateMult: 1.0,
    dmgMult: 1.4,
    openingHiss: false,
    freeSami: true
  }
};

/*************************************************************************
 * FASE 2 — 💣 PUZZLE BOMBA ALL'ANANAS (3x3 + BOTTONE DISINNESCA)
 *************************************************************************/
function renderBombSliceSvg(pieceIndex) {
  const col = pieceIndex % 3;
  const row = Math.floor(pieceIndex / 3);
  const vx = col * 100;
  const vy = row * 100;
  return `
    <svg viewBox="${vx} ${vy} 100 100" class="w-full h-full block pointer-events-none select-none">
      <!-- Sfondo pannello ordigno -->
      <rect width="300" height="300" fill="#0f172a"/>
      <rect x="8" y="8" width="284" height="284" rx="18" fill="#1e293b" stroke="#334155" stroke-width="4"/>
      <!-- Bulloni angoli -->
      <circle cx="26" cy="26" r="7" fill="#64748b"/>
      <circle cx="274" cy="26" r="7" fill="#64748b"/>
      <circle cx="26" cy="274" r="7" fill="#64748b"/>
      <circle cx="274" cy="274" r="7" fill="#64748b"/>
      <!-- Cavi elettrici colorati -->
      <path d="M 35 160 C 60 110, 95 110, 115 150" fill="none" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>
      <path d="M 35 190 C 65 235, 95 230, 115 195" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>
      <path d="M 265 160 C 240 110, 205 110, 185 150" fill="none" stroke="#22c55e" stroke-width="8" stroke-linecap="round"/>
      <path d="M 265 190 C 235 235, 205 230, 185 195" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/>
      <!-- Ciuffo verde ananas + miccia -->
      <polygon points="150,24 134,86 166,86" fill="#16a34a" stroke="#14532d" stroke-width="3"/>
      <polygon points="122,42 132,92 152,82" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
      <polygon points="178,42 168,92 148,82" fill="#22c55e" stroke="#14532d" stroke-width="3"/>
      <polygon points="104,64 126,98 142,88" fill="#15803d" stroke="#14532d" stroke-width="3"/>
      <polygon points="196,64 174,98 158,88" fill="#15803d" stroke="#14532d" stroke-width="3"/>
      <!-- Scintilla miccia in alto -->
      <circle cx="150" cy="24" r="9" fill="#fde047"/>
      <circle cx="150" cy="24" r="4" fill="#ef4444"/>
      <!-- Corpo bomba ananas -->
      <ellipse cx="150" cy="176" rx="68" ry="86" fill="#f59e0b" stroke="#92400e" stroke-width="5"/>
      <!-- Reticolato ananas -->
      <path d="M 98 125 L 202 225 M 88 155 L 185 250 M 115 100 L 212 195" stroke="#b45309" stroke-width="4"/>
      <path d="M 202 125 L 98 225 M 212 155 L 115 250 M 185 100 L 88 195" stroke="#b45309" stroke-width="4"/>
      <!-- Fascia detonatore centrale -->
      <rect x="82" y="152" width="136" height="46" rx="10" fill="#090d16" stroke="#ef4444" stroke-width="4"/>
      <!-- Display digitale rosso -->
      <rect x="98" y="160" width="104" height="30" rx="5" fill="#450a0a"/>
      <text x="150" y="181" text-anchor="middle" font-family="monospace" font-size="20" font-weight="900" fill="#f87171">00:05</text>
      <!-- Etichetta pericolo in basso -->
      <rect x="74" y="252" width="152" height="24" rx="6" fill="#dc2626"/>
      <text x="150" y="268" text-anchor="middle" font-family="monospace" font-size="12" font-weight="900" fill="#ffffff">ANANAS-BOMB</text>
    </svg>
  `;
}

function runBossBombPuzzlePhase(agent, decreeHp, onPhaseDone) {
  clearLoops();
  const power = BOMB_POWERS[agent.id];
  let timeLeft = power.timeSec;
  let frozenLeft = 0;
  let autoFixLeft = power.autoFix;
  let freezeUsed = false;
  let selectedSlot = null;
  let solved = false;
  let finished = false;

  // Tessere pre-bloccate (potere agente)
  const lockedSlots = new Set();
  const lockCandidates = [0, 4, 8, 2, 6];
  for (let i = 0; i < power.lockedCount; i++) {
    lockedSlots.add(lockCandidates[i]);
  }

  // Crea board 0..8 mescolando solo le tessere non bloccate
  const board = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const freeIdx = [];
  for (let i = 0; i < 9; i++) {
    if (!lockedSlots.has(i)) freeIdx.push(i);
  }
  // Fisher-Yates assicurandosi che non sia già risolto
  for (let attempt = 0; attempt < 10; attempt++) {
    for (let i = freeIdx.length - 1; i > 0; i--) {
      const j = Math.floor(state.rng() * (i + 1));
      const a = freeIdx[i];
      const b = freeIdx[j];
      [board[a], board[b]] = [board[b], board[a]];
    }
    const misplaced = freeIdx.filter(i => board[i] !== i).length;
    if (misplaced >= Math.min(4, freeIdx.length)) break;
  }

  function countCorrect() {
    let ok = 0;
    for (let i = 0; i < 9; i++) {
      if (board[i] === i) ok++;
    }
    return ok;
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-2.5 pop-in">
      <!-- Header Fase 2 -->
      <div class="flex items-center justify-between bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div class="min-w-0">
            <div class="text-xs font-black text-white truncate">${agent.name} • Fase 2/4</div>
            <div class="text-[10px] font-mono text-amber-300 truncate">${power.badge}</div>
          </div>
        </div>
        <div class="text-right font-mono shrink-0">
          <div id="bp-time" class="text-lg font-black text-emerald-400">${timeLeft}s</div>
          <div class="text-[10px] text-slate-300">Tessere: <strong id="bp-ok" class="text-amber-300">0/9</strong></div>
        </div>
      </div>

      <!-- Corpo Puzzle Bomba Ananas -->
      <div id="bp-card" class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-3.5 flex flex-col items-center gap-3 shadow-2xl">
        <div class="w-full flex items-center justify-between gap-2 px-1">
          <span class="font-mono text-[10px] text-slate-300">Tocca 2 tessere per scambiarle e ricomporre la bomba!</span>
          ${power.autoFix > 0 ? `
            <button id="bp-power-btn" type="button" class="shrink-0 px-2.5 py-1 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400 text-sky-200 font-mono text-[10px] font-extrabold uppercase">
              ⚡ Auto-Sistema
            </button>
          ` : power.freezeSec > 0 ? `
            <button id="bp-power-btn" type="button" class="shrink-0 px-2.5 py-1 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400 text-purple-200 font-mono text-[10px] font-extrabold uppercase">
              ❄️ Congela ${power.freezeSec}s
            </button>
          ` : ''}
        </div>

        <!-- Griglia 3x3 Bomba all'Ananas -->
        <div id="bp-grid" class="w-full max-w-[300px] aspect-square grid grid-cols-3 gap-1.5 bg-slate-950 p-1.5 rounded-2xl border-2 border-amber-400/50"></div>

        <!-- Pulsante DISINNESCA (si attiva al 9/9) -->
        <button id="bp-defuse-btn" type="button" disabled class="w-full py-4 rounded-2xl bg-slate-900 border-2 border-slate-700 text-slate-500 font-mono font-black text-sm uppercase tracking-wider transition cursor-not-allowed">
          🔒 Ricomponi la Bomba (0/9)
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
    okEl.textContent = `${ok}/9`;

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
        <button data-bp-slot="${slot}" type="button" class="relative rounded-xl overflow-hidden border-2 ${borderCls} transition select-none bg-slate-900">
          ${renderBombSliceSvg(piece)}
          ${isLocked ? '<span class="absolute top-1 right-1 text-[10px] bg-slate-950/80 rounded px-1">🔒</span>' : ''}
          ${!isLocked && isCorrect ? '<span class="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#10b981]"></span>' : ''}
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
          selectedSlot = null;
          renderGrid();
        }
      });
    });

    if (ok === 9 && !solved) {
      solved = true;
      defuseBtn.disabled = false;
      defuseBtn.className = 'w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:from-emerald-400 hover:to-amber-300 active:scale-95 transition text-slate-950 font-mono font-black text-base uppercase tracking-wider shadow-lg shadow-emerald-500/30 alarm-glow cursor-pointer';
      defuseBtn.textContent = '🔓 PREMI ORA: DISINNESCA BOMBA!';
      showToast('✅ Schema ricomposto! Premi DISINNESCA!', 'emerald');
    } else if (!solved) {
      defuseBtn.textContent = `🔒 Ricomponi la Bomba (${ok}/9)`;
    }
  }

  if (powerBtn) {
    powerBtn.addEventListener('click', () => {
      if (finished || state.paused || solved) return;
      if (autoFixLeft > 0) {
        autoFixLeft--;
        let fixed = 0;
        for (let i = 0; i < 9 && fixed < 2; i++) {
          if (board[i] !== i) {
            const where = board.indexOf(i);
            [board[i], board[where]] = [board[where], board[i]];
            lockedSlots.add(i);
            fixed++;
          }
        }
        selectedSlot = null;
        powerBtn.disabled = true;
        powerBtn.classList.add('opacity-40');
        showToast('⚡ Scanner Ombra: 2 tessere sistemate!', 'emerald');
        renderGrid();
      } else if (power.freezeSec > 0 && !freezeUsed) {
        freezeUsed = true;
        frozenLeft = power.freezeSec;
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
    const pts = Math.round((130 + timeLeft * 4) * agent.scoreMultiplier);
    onPhaseDone({
      cleared: true,
      dmg: 25,
      pts,
      toast: `💣 ${agent.name} ha disinnescato la Bomba Ananas! -25 HP (+${pts} pt)`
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
    timeEl.className = timeLeft <= 8 ? 'text-lg font-black text-red-400 animate-pulse' : 'text-lg font-black text-emerald-400';

    if (timeLeft <= 0) {
      finished = true;
      clearLoops();
      cardEl.classList.add('shake');
      const ok = countCorrect();
      const dmg = Math.min(18, ok * 2);
      const pts = Math.round(ok * 12 * agent.scoreMultiplier);
      onPhaseDone({
        cleared: false,
        dmg,
        pts,
        toast: `💥 Tempo scaduto! ${ok}/9 tessere: danno parziale -${dmg} HP`
      });
    }
  }, 1000);
}

/*************************************************************************
 * FASE 3 — 🐍 CAT-SNAKE TATTICO (STUDIO OVALE • D-PAD POTENZIATO)
 *************************************************************************/
function runBossSnakePhase(agent, decreeHp, onPhaseDone) {
  clearLoops();
  const power = SNAKE_POWERS[agent.id];
  const GRID = 13;
  const CELL = 28;
  const TARGET = power.targetClauses;
  const OBS_COUNT = 4;

  let snake = [
    { x: 5, y: 6 },
    { x: 4, y: 6 },
    { x: 3, y: 6 }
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
      if (!started && y === 6 && x >= 5 && x <= 10) return true;
    }
    return false;
  }

  function randomFreeCell(safeHead = false) {
    for (let i = 0; i < 200; i++) {
      const x = Math.floor(state.rng() * GRID);
      const y = Math.floor(state.rng() * GRID);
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
            <div class="text-xs font-black text-white truncate">${agent.name} • Fase 3/4</div>
            <div class="text-[10px] font-mono text-amber-300 truncate">${power.badge}</div>
          </div>
        </div>
        <div class="text-right font-mono shrink-0">
          <div class="text-xs font-extrabold text-emerald-300">📜 <span id="bs-eaten">0/${TARGET}</span></div>
          <div id="bs-shield" class="text-[10px] text-purple-300 font-bold">${shieldLeft > 0 ? '🛡️ SCUDO OK' : `HP Boss: ${decreeHp}`}</div>
        </div>
      </div>

      <!-- Canvas + D-Pad grande per mobile -->
      <div id="bs-wrap" class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-2.5 flex flex-col items-center gap-2.5 shadow-2xl">
        <div class="w-full max-w-[300px] aspect-square rounded-2xl overflow-hidden border-2 border-amber-400/50 bg-slate-950 relative touch-none">
          <canvas id="bs-canvas" width="${GRID * CELL}" height="${GRID * CELL}" class="w-full h-full block"></canvas>
          <div id="bs-overlay" class="absolute inset-0 bg-slate-950/60 flex flex-col items-center justify-center text-center p-3 pointer-events-none transition-opacity">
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
    for (let i = 1; i < GRID; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, canvas.height); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(canvas.width, i * CELL); ctx.stroke();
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
    if (!cleared) wrapEl.classList.add('shake');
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

    if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID) {
      if (power.wrapWalls) {
        nx = (nx + GRID) % GRID;
        ny = (ny + GRID) % GRID;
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
 * FASE 4 — ♟️ ASSALTO AUTO-CHESS / TOWER DEFENSE (TIMBRO DI ZAMPA!)
 * Piazza i 4 gatti agenti sulla scacchiera 3x4, conferma e guarda la battaglia!
 *************************************************************************/
const CHESS_UNITS = {
  gigio: { id: 'gigio', name: 'Gigio', role: 'Tank', cost: 25, hp: 145, dmg: 14, rate: 1.05, aoe: false, slow: true, color: '#10b981' },
  niko:  { id: 'niko',  name: 'Niko',  role: 'Cecchino', cost: 25, hp: 85, dmg: 16, rate: 0.62, aoe: false, slow: false, color: '#38bdf8' },
  morga: { id: 'morga', name: 'Morga', role: 'Soffio Area', cost: 30, hp: 105, dmg: 18, rate: 1.15, aoe: true, slow: false, color: '#a855f7' },
  sami:  { id: 'sami',  name: 'Sami',  role: 'Caos DPS', cost: 20, hp: 80, dmg: 22, rate: 0.72, aoe: false, slow: false, color: '#e11d48' }
};

function runBossAutoChessPhase(agent, decreeHp, onPhaseDone) {
  clearLoops();
  const power = AUTOCHESS_POWERS[agent.id];
  const LANES = 3;
  const COLS = 4;
  let budget = power.budget;
  let selectedUnitId = 'niko';
  const grid = Array.from({ length: LANES }, () => Array(COLS).fill(null));

  // Potere Samira: 1 Sami extra gratis già schierata al centro!
  if (power.freeSami) {
    grid[1][2] = 'sami';
  }

  function countPlaced() {
    let n = 0;
    for (let r = 0; r < LANES; r++) {
      for (let c = 0; c < COLS; c++) if (grid[r][c]) n++;
    }
    return n;
  }

  function renderPrep() {
    const placed = countPlaced();
    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-2.5 pop-in">
        <!-- Header Fase 4 -->
        <div class="flex items-center justify-between bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-2">
          <div class="flex items-center gap-2 min-w-0">
            ${renderAgentAvatar(agent, 'w-9 h-9')}
            <div class="min-w-0">
              <div class="text-xs font-black text-white truncate">Comandante ${agent.name} • Fase 4/4</div>
              <div class="text-[10px] font-mono text-amber-300 truncate">${power.badge}</div>
            </div>
          </div>
          <div class="text-right font-mono shrink-0">
            <div class="text-xs font-extrabold text-amber-300">⚡ ${budget}</div>
            <div class="text-[10px] text-emerald-300">Unità: ${placed}</div>
          </div>
        </div>

        <!-- Scacchiera Auto-Chess 3 corsie x 4 colonne -->
        <div class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-3 flex flex-col gap-2.5 shadow-2xl">
          <div class="flex items-center justify-between font-mono text-[10px] px-1">
            <span class="text-emerald-300 font-bold uppercase">♟️ SCHIERA LA SQUADRA</span>
            <span class="text-red-300 font-bold">🐾 TIMBRO TRUMPER →</span>
          </div>

          <!-- Griglia piazzamento -->
          <div class="grid grid-cols-4 gap-1.5 bg-slate-950/90 p-2 rounded-2xl border border-slate-800">
            ${Array.from({ length: LANES * COLS }, (_, idx) => {
              const r = Math.floor(idx / COLS);
              const c = idx % COLS;
              const uId = grid[r][c];
              const uAgent = uId ? getAgent(uId) : null;
              return `
                <button data-cell="${r}-${c}" type="button" class="aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition active:scale-95 ${uAgent ? `${uAgent.borderClass} bg-slate-900` : 'border-dashed border-slate-700/80 hover:border-emerald-400/60 bg-slate-900/40'}">
                  ${uAgent ? `
                    ${renderAgentAvatar(uAgent, 'w-10 h-10')}
                    <span class="font-mono text-[8px] text-slate-300 font-bold mt-0.5">${uAgent.name}</span>
                  ` : `<span class="font-mono text-[10px] text-slate-600">L${r + 1}</span>`}
                </button>
              `;
            }).join('')}
          </div>

          <!-- Selettore unità da piazzare -->
          <div class="grid grid-cols-4 gap-1.5">
            ${Object.values(CHESS_UNITS).map(u => {
              const a = getAgent(u.id);
              const active = selectedUnitId === u.id;
              const canAfford = budget >= u.cost;
              return `
                <button data-pick-unit="${u.id}" type="button" class="p-1.5 rounded-xl border-2 flex flex-col items-center gap-0.5 transition ${active ? `${a.borderClass} bg-slate-800 ring-1 ring-amber-300` : 'border-slate-800 bg-slate-900/80'} ${!canAfford ? 'opacity-50' : ''}">
                  ${renderAgentAvatar(a, 'w-8 h-8')}
                  <span class="font-mono text-[9px] font-extrabold text-white">${u.name}</span>
                  <span class="font-mono text-[8px] text-amber-300 font-bold">⚡${u.cost}</span>
                  <span class="text-[8px] text-slate-400 leading-none">${u.role}</span>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Pulsante Conferma & Avvia Battaglia -->
          <button id="ac-start-btn" type="button" ${placed === 0 ? 'disabled' : ''} class="w-full py-3.5 rounded-2xl ${placed > 0 ? 'bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 hover:brightness-110 active:scale-95 text-slate-950 shadow-lg' : 'bg-slate-800 text-slate-500 cursor-not-allowed'} font-mono font-black text-sm uppercase tracking-wider transition">
            ⚔️ CONFERMA &amp; STRAPPA IL TIMBRO!
          </button>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-pick-unit]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedUnitId = btn.dataset.pickUnit;
        renderPrep();
      });
    });

    document.querySelectorAll('[data-cell]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [r, c] = btn.dataset.cell.split('-').map(Number);
        if (grid[r][c]) {
          // Rimborsa e rimuovi
          const refund = CHESS_UNITS[grid[r][c]].cost;
          grid[r][c] = null;
          budget += refund;
          renderPrep();
          return;
        }
        const u = CHESS_UNITS[selectedUnitId];
        if (budget < u.cost) {
          showToast(`⚡ Energia insufficiente! Servono ${u.cost}⚡`, 'red');
          return;
        }
        grid[r][c] = selectedUnitId;
        budget -= u.cost;
        renderPrep();
      });
    });

    const startBtn = document.getElementById('ac-start-btn');
    if (startBtn && placed > 0) {
      startBtn.addEventListener('click', runBattle);
    }
  }

  function runBattle() {
    clearLoops();
    const W = 360;
    const H = 270;
    const LANE_Y = [54, 135, 216];
    const COL_X = [42, 92, 142, 192];
    const STAMP_X = 322;

    let stampHp = 100;
    const STAMP_MAX = 100;
    let battleTime = 18;
    let finished = false;
    let lastTime = null;
    let spawnTimer = 0.4;
    let hissFlash = power.openingHiss ? 0.8 : 0;

    // Istanzia le unità piazzate
    const allies = [];
    for (let r = 0; r < LANES; r++) {
      for (let c = 0; c < COLS; c++) {
        const uId = grid[r][c];
        if (!uId) continue;
        const base = CHESS_UNITS[uId];
        allies.push({
          id: uId,
          lane: r,
          x: COL_X[c],
          y: LANE_Y[r],
          hp: Math.round(base.hp * power.hpMult),
          maxHp: Math.round(base.hp * power.hpMult),
          dmg: Math.round(base.dmg * power.dmgMult),
          rate: base.rate / power.rateMult,
          cd: state.rng() * 0.4,
          aoe: base.aoe,
          slow: base.slow,
          color: base.color,
          alive: true
        });
      }
    }

    const enemies = [];
    const projectiles = [];
    const fx = [];

    function spawnEnemy(laneOverride) {
      const lane = typeof laneOverride === 'number' ? laneOverride : Math.floor(state.rng() * LANES);
      const isGuard = state.rng() < 0.35;
      enemies.push({
        lane,
        x: STAMP_X - 24,
        y: LANE_Y[lane],
        hp: isGuard ? 68 : 42,
        maxHp: isGuard ? 68 : 42,
        speed: isGuard ? 30 : 44,
        dmg: isGuard ? 15 : 10,
        cd: 0,
        slowTimer: 0,
        icon: isGuard ? '🚫' : '🍍',
        alive: true
      });
    }

    // Ondata iniziale su tutte e 3 le corsie
    spawnEnemy(0); spawnEnemy(1); spawnEnemy(2);

    // Potere Morga: Onda d'urto iniziale!
    if (power.openingHiss) {
      for (const e of enemies) {
        e.hp -= 20;
        e.slowTimer = 3.5;
      }
      showToast('😈 ONDA FSSSSSH! Tutti i nemici danneggiati e rallentati!', 'gold');
    }

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-2.5 pop-in">
        <div class="flex items-center justify-between bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-2">
          <div class="flex items-center gap-2 min-w-0">
            ${renderAgentAvatar(agent, 'w-9 h-9')}
            <div class="min-w-0">
              <div class="text-xs font-black text-white truncate">⚔️ ASSALTO IN CORSO!</div>
              <div class="text-[10px] font-mono text-amber-300 truncate">Strappa il Timbro di Zampa 🐾</div>
            </div>
          </div>
          <div class="text-right font-mono shrink-0">
            <div class="text-xs font-extrabold text-red-300">🐾 <span id="ac-stamp-hp">100%</span></div>
            <div id="ac-time" class="text-[10px] text-emerald-300 font-bold">18s</div>
          </div>
        </div>

        <div id="ac-wrap" class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-2.5 flex flex-col items-center gap-2 shadow-2xl">
          <div class="w-full max-w-[360px] aspect-[360/270] rounded-2xl overflow-hidden border-2 border-amber-400/50 bg-slate-950">
            <canvas id="ac-canvas" width="${W}" height="${H}" class="w-full h-full block"></canvas>
          </div>
          <div class="font-mono text-[10px] text-slate-300 text-center">
            I tuoi <strong class="text-emerald-300">CAT-SEALs</strong> stanno combattendo automaticamente nello Studio Ovale!
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('ac-canvas');
    const ctx = canvas.getContext('2d');
    const stampEl = document.getElementById('ac-stamp-hp');
    const timeEl = document.getElementById('ac-time');
    const wrapEl = document.getElementById('ac-wrap');

    function finishBattle(cleared) {
      if (finished) return;
      finished = true;
      clearLoops();
      if (!cleared) wrapEl.classList.add('shake');
      const ratio = (STAMP_MAX - Math.max(0, stampHp)) / STAMP_MAX;
      const dmg = cleared ? 25 : Math.min(20, Math.round(ratio * 22));
      const pts = Math.round((cleared ? 180 : Math.round(ratio * 95)) * agent.scoreMultiplier);
      onPhaseDone({
        cleared,
        dmg,
        pts,
        toast: cleared
          ? `🐾 TIMBRO DI ZAMPA SEQUESTRATO! -25 HP (+${pts} pt)`
          : `💥 Assalto respinto! Danno parziale al Decreto: -${dmg} HP`
      });
    }

    function drawBattle() {
      ctx.fillStyle = '#090f1d';
      ctx.fillRect(0, 0, W, H);

      // 3 Corsie Studio Ovale
      for (let r = 0; r < LANES; r++) {
        ctx.fillStyle = r % 2 === 0 ? 'rgba(16,185,129,0.05)' : 'rgba(245,158,11,0.04)';
        ctx.fillRect(0, r * 90, W, 90);
        ctx.strokeStyle = 'rgba(148,163,184,0.12)';
        ctx.beginPath(); ctx.moveTo(0, (r + 1) * 90); ctx.lineTo(W, (r + 1) * 90); ctx.stroke();
      }

      if (hissFlash > 0) {
        ctx.fillStyle = `rgba(168, 85, 247, ${hissFlash * 0.35})`;
        ctx.fillRect(0, 0, W, H);
      }

      // Zona Trumper + Timbro di Zampa a destra
      ctx.fillStyle = 'rgba(153, 27, 27, 0.35)';
      ctx.fillRect(STAMP_X - 24, 6, 56, H - 12);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.strokeRect(STAMP_X - 24, 6, 56, H - 12);

      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('😾', STAMP_X + 4, 80);
      ctx.fillText('🐾', STAMP_X + 4, 140);
      ctx.font = 'bold 10px monospace';
      ctx.fillStyle = '#fde047';
      ctx.fillText('TIMBRO', STAMP_X + 4, 174);
      // Barra HP Timbro
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(STAMP_X - 18, 190, 44, 10);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(STAMP_X - 18, 190, 44 * Math.max(0, stampHp / STAMP_MAX), 10);

      // Alleati gatti
      for (const a of allies) {
        if (!a.alive) continue;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(a.x - 16, a.y - 16, 32, 32, 8); ctx.fill(); ctx.stroke();
        ctx.font = 'bold 11px monospace';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(a.id.slice(0, 2).toUpperCase(), a.x, a.y + 1);
        // Barra HP
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(a.x - 14, a.y + 19, 28, 4);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(a.x - 14, a.y + 19, 28 * (a.hp / a.maxHp), 4);
      }

      // Nemici
      for (const e of enemies) {
        if (!e.alive) continue;
        ctx.font = '22px sans-serif';
        ctx.fillText(e.icon, e.x, e.y);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(e.x - 12, e.y + 15, 24, 4);
        ctx.fillStyle = e.slowTimer > 0 ? '#38bdf8' : '#ef4444';
        ctx.fillRect(e.x - 12, e.y + 15, 24 * Math.max(0, e.hp / e.maxHp), 4);
      }

      // Proiettili
      for (const p of projectiles) {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.aoe ? 6 : 4, 0, Math.PI * 2); ctx.fill();
      }

      // FX lampi
      for (const f of fx) {
        ctx.globalAlpha = Math.max(0, f.life * 2.5);
        ctx.font = 'bold 11px monospace';
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
    }

    function loop(now) {
      if (finished) return;
      if (lastTime === null) lastTime = now;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!state.paused) {
        battleTime -= dt;
        if (timeEl) timeEl.textContent = `${Math.max(0, Math.ceil(battleTime))}s`;
        if (hissFlash > 0) hissFlash = Math.max(0, hissFlash - dt * 1.4);

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 1.65;
          spawnEnemy();
        }

        // Attacco alleati
        for (const a of allies) {
          if (!a.alive) continue;
          a.cd -= dt;
          if (a.cd <= 0) {
            a.cd = a.rate;
            projectiles.push({
              lane: a.lane,
              x: a.x + 16,
              y: a.y,
              vx: 230,
              dmg: a.dmg,
              aoe: a.aoe,
              slow: a.slow,
              color: a.color,
              alive: true
            });
          }
        }

        // Movimento proiettili
        for (let i = projectiles.length - 1; i >= 0; i--) {
          const p = projectiles[i];
          if (!p.alive) { projectiles.splice(i, 1); continue; }
          p.x += p.vx * dt;

          // Colpisce nemico nella stessa corsia
          const hitEnemy = enemies.find(e => e.alive && e.lane === p.lane && Math.abs(e.x - p.x) < 16);
          if (hitEnemy) {
            p.alive = false;
            if (p.aoe) {
              for (const e of enemies) {
                if (e.alive && e.lane === p.lane) e.hp -= p.dmg;
              }
              fx.push({ x: hitEnemy.x, y: hitEnemy.y - 12, text: 'FSSSSSH!', color: '#e879f9', life: 0.45 });
            } else {
              hitEnemy.hp -= p.dmg;
              if (p.slow) hitEnemy.slowTimer = 2.0;
            }
            continue;
          }

          // Colpisce il Timbro di Zampa!
          if (p.x >= STAMP_X - 18) {
            p.alive = false;
            stampHp = Math.max(0, stampHp - p.dmg * 0.45);
            if (stampEl) stampEl.textContent = `${Math.round(stampHp)}%`;
            fx.push({ x: STAMP_X, y: p.y - 10, text: `-${Math.round(p.dmg * 0.45)}`, color: '#fde047', life: 0.4 });
            if (stampHp <= 0) {
              drawBattle();
              finishBattle(true);
              return;
            }
          }
        }

        // Movimento e attacco nemici
        for (let i = enemies.length - 1; i >= 0; i--) {
          const e = enemies[i];
          if (!e.alive || e.hp <= 0) {
            if (e.alive) fx.push({ x: e.x, y: e.y, text: '💥', color: '#fbbf24', life: 0.35 });
            e.alive = false;
            enemies.splice(i, 1);
            continue;
          }
          if (e.slowTimer > 0) e.slowTimer -= dt;
          const blocker = allies.find(a => a.alive && a.lane === e.lane && e.x - a.x <= 28 && e.x >= a.x - 10);
          if (blocker) {
            e.cd -= dt;
            if (e.cd <= 0) {
              e.cd = 0.85;
              blocker.hp -= e.dmg;
              if (blocker.hp <= 0) blocker.alive = false;
            }
          } else {
            const spd = e.slowTimer > 0 ? e.speed * 0.55 : e.speed;
            e.x -= spd * dt;
            if (e.x < 10) e.alive = false;
          }
        }

        for (let i = fx.length - 1; i >= 0; i--) {
          fx[i].y -= 24 * dt;
          fx[i].life -= dt;
          if (fx[i].life <= 0) fx.splice(i, 1);
        }

        const anyAlive = allies.some(a => a.alive);
        if (!anyAlive || battleTime <= 0) {
          drawBattle();
          finishBattle(stampHp <= 0);
          return;
        }
      }

      drawBattle();
      state.activeRaf = requestAnimationFrame(loop);
    }

    drawBattle();
    state.activeRaf = requestAnimationFrame(loop);
  }

  renderPrep();
}
