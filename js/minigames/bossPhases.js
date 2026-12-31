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
    desc: 'Super aggressiva: bastano 4 clausole invece di 5 per togliere 60 HP!',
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
          <span class="font-mono text-[10px] text-slate-200 leading-snug">Trascina (o tocca) 2 tessere per scambiarle e ricomporre il 5×5!</span>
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
        <button data-bp-slot="${slot}" type="button" class="bp-tile relative rounded-lg overflow-hidden border-2 ${borderCls} transition select-none touch-none bg-slate-900 ${isLocked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}">
          ${renderBombSliceSvg(piece)}
          ${isLocked ? '<span class="absolute top-0.5 right-0.5 text-[8px] bg-slate-950/85 rounded px-0.5">🔒</span>' : ''}
          ${!isLocked && isCorrect ? '<span class="absolute bottom-0.5 right-0.5 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_5px_#10b981]"></span>' : ''}
        </button>
      `;
    }).join('');

    // Drag & Drop fluido + Tap-to-swap sulle tessere del puzzle 5x5
    gridEl.querySelectorAll('[data-bp-slot]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (finished || state.paused || solved) return;
        const slot = Number(btn.dataset.bpSlot);
        if (lockedSlots.has(slot)) {
          showToast('🔒 Tessera già bloccata al posto giusto!', 'emerald');
          return;
        }

        const startX = e.clientX;
        const startY = e.clientY;
        let dragged = false;
        let ghost = null;

        const rect = btn.getBoundingClientRect();
        ghost = document.createElement('div');
        ghost.className = 'fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 rounded-lg overflow-hidden border-2 border-amber-300 shadow-2xl scale-110 opacity-95 hidden';
        ghost.style.width = `${rect.width}px`;
        ghost.style.height = `${rect.height}px`;
        ghost.innerHTML = renderBombSliceSvg(board[slot]);
        document.body.appendChild(ghost);

        const cleanupDrag = () => {
          if (ghost) { ghost.remove(); ghost = null; }
          btn.classList.remove('opacity-35');
          gridEl.querySelectorAll('.bp-tile').forEach(t => t.classList.remove('ring-2', 'ring-emerald-400'));
        };

        const onMove = (me) => {
          if (!ghost) return;
          if (!dragged && Math.hypot(me.clientX - startX, me.clientY - startY) > 7) {
            dragged = true;
            ghost.classList.remove('hidden');
            btn.classList.add('opacity-35');
          }
          if (!dragged) return;
          ghost.style.left = `${me.clientX}px`;
          ghost.style.top = `${me.clientY}px`;

          gridEl.querySelectorAll('.bp-tile').forEach(t => {
            const ts = Number(t.dataset.bpSlot);
            const r = t.getBoundingClientRect();
            const over = !lockedSlots.has(ts) && ts !== slot && me.clientX >= r.left && me.clientX <= r.right && me.clientY >= r.top && me.clientY <= r.bottom;
            t.classList.toggle('ring-2', over);
            t.classList.toggle('ring-emerald-400', over);
          });
        };

        const onUp = (ue) => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);

          let dropSlot = null;
          if (dragged) {
            gridEl.querySelectorAll('.bp-tile').forEach(t => {
              const ts = Number(t.dataset.bpSlot);
              const r = t.getBoundingClientRect();
              if (!lockedSlots.has(ts) && meInside(ue.clientX, ue.clientY, r)) {
                dropSlot = ts;
              }
            });
          }
          cleanupDrag();

          if (dragged) {
            if (dropSlot !== null && dropSlot !== slot) {
              [board[slot], board[dropSlot]] = [board[dropSlot], board[slot]];
              selectedSlot = null;
              if (board[slot] === slot || board[dropSlot] === dropSlot) haptic('hit');
              renderGrid();
            }
          } else {
            // Fallback Tap-to-swap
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
          }
        };

        function meInside(x, y, r) {
          return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        }

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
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
      dmg: 60,
      pts,
      toast: `💣 ${agent.name} ha disinnescato la Bomba 5×5! -60 HP (+${pts} pt)`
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
      const dmg = Math.min(48, Math.round((ok / TOTAL) * 50));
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
    const dmg = cleared ? 60 : Math.min(48, Math.round((eaten / TARGET) * 50));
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
 * FASE 4 — ⚔️ BATTAGLIA RPG EPICA FINALE (ICONE TRASCINABILI + BOSS SKILLATO)
 *************************************************************************/
const RPG_MOVES = {
  gigio: [
    {
      name: '🐾 Zampata del Boss',
      desc: '36 dmg + spacca Scudo + indebolisce Trumper!',
      kind: 'atk',
      power: 36,
      breakShield: true,
      weaken: true,
      ultGain: 20,
      color: 'from-emerald-600 to-teal-600 border-emerald-400'
    },
    {
      name: '🛡️ Pisolino Curativo',
      desc: 'Cura +24 HP, toglie Bruciatura e alza Scudo a tutti!',
      kind: 'heal',
      power: 24,
      ultGain: 22,
      color: 'from-sky-600 to-emerald-600 border-sky-300'
    }
  ],
  niko: [
    {
      name: '⚡ Scatto Ombra',
      desc: '34 dmg con 50% di Critico ×1.6!',
      kind: 'atk',
      power: 34,
      critChance: 0.5,
      ultGain: 22,
      color: 'from-sky-500 to-blue-600 border-sky-300'
    },
    {
      name: '🎯 Mirino Laser',
      desc: '24 dmg + marca Trumper (prossimo colpo ×1.7)!',
      kind: 'mark',
      power: 24,
      ultGain: 25,
      color: 'from-indigo-500 to-sky-500 border-indigo-300'
    }
  ],
  morga: [
    {
      name: '😈 SOFFIO DEMONIACO',
      desc: 'FSSSSSH! 40 dmg + terrorizza Trumper (-30% attacco)!',
      kind: 'atk',
      power: 40,
      weaken: true,
      ultGain: 24,
      color: 'from-purple-600 to-fuchsia-600 border-purple-300'
    },
    {
      name: '💢 Artigliata Perforante',
      desc: '48 dmg che IGNORA lo Scudo Presidenziale!',
      kind: 'atk',
      power: 48,
      pierceShield: true,
      ultGain: 20,
      color: 'from-fuchsia-600 to-rose-600 border-fuchsia-300'
    }
  ],
  sami: [
    {
      name: '🔥 Furia Morsicatrice',
      desc: '3 morsi rapidi (3 × 17 = 51 dmg totali)!',
      kind: 'atk',
      power: 51,
      ultGain: 22,
      color: 'from-rose-600 to-red-600 border-rose-300'
    },
    {
      name: '💥 Uragano Caos',
      desc: '68 dmg devastanti! (-14 HP di rinculo a Sami)',
      kind: 'reckless',
      power: 68,
      recoil: 14,
      ultGain: 28,
      color: 'from-amber-500 to-red-600 border-amber-300'
    }
  ]
};

function runBossRpgPhase(commanderAgent, decreeHp, onPhaseDone) {
  clearLoops();
  // Le foto dei titoli di coda si scaricano mentre si combatte
  if (typeof preloadCredits === 'function') preloadCredits();
  const cmdPower = RPG_POWERS[commanderAgent.id];
  const BOSS_TOTAL_HP = state.challengeMode && state.challengeRule?.id === 'allarme' ? 560 : 500;
  const startBossHp = Math.min(BOSS_TOTAL_HP, decreeHp);
  const banishedId = state.banishedBossAgentId || null;

  // Formazione: [0,1] = Avanguardia (davanti), [2,3] = Retroguardia (dietro)
  // Se un agente è scappato per il compromesso con Morgatta, il suo slot resta vuoto (null)
  let formation = ['gigio', 'sami', 'niko', 'morga'].map(id => (id === banishedId ? null : id));
  let tapSelected = null;

  function renderFormationPrep() {
    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-2.5 pop-in">
        <!-- Header Fase 4 RPG -->
        <div class="flex items-center justify-between bg-red-950/60 border-2 ${commanderAgent.borderClass} rounded-2xl px-3 py-2">
          <div class="flex items-center gap-2 min-w-0">
            ${renderAgentAvatar(commanderAgent, 'w-9 h-9')}
            <div class="min-w-0">
              <div class="text-xs font-black text-white">Comandante ${commanderAgent.name} • Fase 4/4</div>
              <div class="text-[10px] font-mono text-amber-300">${cmdPower.badge}</div>
            </div>
          </div>
          <span class="font-mono text-[10px] font-extrabold text-red-300 shrink-0">⚔️ BOSS RPG</span>
        </div>

        <!-- Arena Tattica di Piazzamento Drag & Drop -->
        <div class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-3.5 space-y-3 shadow-2xl">
          <div class="text-center space-y-1">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/60">
              ${getTrumperMiniSvg('w-7 h-7')}
              <span class="font-mono font-black text-[11px] text-red-200 uppercase">Cat-President Trumper • ${startBossHp}/${BOSS_TOTAL_HP} HP Rimasti</span>
            </div>
            <p class="text-[11px] text-slate-200 leading-relaxed">
              <strong>Trascina le icone dei gatti</strong> (o toccane 2 per scambiarli) tra <strong>Avanguardia</strong> (+20% danno, incassa i colpi) e <strong>Retroguardia</strong> (-35% danni subiti).
            </p>
            <p class="text-[10px] text-amber-300 font-mono">🛡️ Armatura presidenziale: -25% danni subiti da Trumper, anche con lo scudo distrutto.</p>
          </div>

          <!-- Scacchiera Visuale 2 Davanti + 2 Dietro -->
          <div id="rpg-prep-board" class="bg-gradient-to-b from-red-950/30 via-slate-950/90 to-slate-950 border-2 border-slate-800 rounded-2xl p-3 space-y-3 select-none">
            <!-- Avanguardia -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between font-mono text-[10px] px-1">
                <span class="text-rose-300 font-extrabold uppercase">🛡️ AVANGUARDIA (DAVANTI)</span>
                <span class="text-slate-400">+20% Dmg • Prima Linea</span>
              </div>
              <div class="grid grid-cols-2 gap-3">
                ${[0, 1].map(renderDraggableSlot).join('')}
              </div>
            </div>

            <div class="border-t border-dashed border-slate-700/80"></div>

            <!-- Retroguardia -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between font-mono text-[10px] px-1">
                <span class="text-sky-300 font-extrabold uppercase">🎯 RETROGUARDIA (DIETRO)</span>
                <span class="text-slate-400">-35% Danni Subiti</span>
              </div>
              <div class="grid grid-cols-2 gap-3">
                ${[2, 3].map(renderDraggableSlot).join('')}
              </div>
            </div>
          </div>

          <button id="rpg-start-btn" type="button" class="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 hover:brightness-110 active:scale-95 transition text-slate-950 font-mono font-black text-sm uppercase tracking-wider shadow-lg">
            ⚔️ CONFERMA FORMAZIONE &amp; COMBATTI!
          </button>
        </div>
      </div>
    `;

    function renderDraggableSlot(slot) {
      const id = formation[slot];
      const isFront = slot < 2;
      const isSel = tapSelected === slot;
      if (!id) {
        return `
          <div data-drop-slot="${slot}" class="rpg-drop-slot relative rounded-2xl border-2 border-dashed ${isSel ? 'border-amber-300 bg-slate-800/70' : 'border-slate-700/80 bg-slate-950/60'} p-2.5 flex flex-col items-center justify-center gap-1 transition min-h-[112px] touch-none opacity-75">
            <span class="text-2xl pointer-events-none">🐾</span>
            <div class="font-mono text-[9px] text-slate-400 font-bold uppercase text-center pointer-events-none">POSTO VUOTO<br/>(SCAPPATO)</div>
          </div>
        `;
      }
      const a = getAgent(id);
      return `
        <div data-drop-slot="${slot}" class="rpg-drop-slot relative rounded-2xl border-2 ${isSel ? 'border-amber-300 ring-2 ring-amber-300 bg-slate-800/90' : isFront ? 'border-rose-500/40 bg-slate-900/75' : 'border-sky-500/40 bg-slate-900/75'} p-2.5 flex flex-col items-center justify-center gap-1.5 transition min-h-[112px] touch-none cursor-grab active:cursor-grabbing">
          <div class="relative pointer-events-none">
            ${renderAgentAvatar(a, 'w-14 h-14 sm:w-16 sm:h-16')}
            <span class="absolute -bottom-1 -right-1 text-[10px] px-1.5 py-0.5 rounded-full bg-slate-950 border ${a.borderClass} font-mono font-black text-white">✥</span>
          </div>
          <div class="text-center pointer-events-none">
            <div class="font-black text-xs text-white leading-tight">${a.name}</div>
            <div class="font-mono text-[9px] ${isFront ? 'text-rose-300' : 'text-sky-300'} font-bold uppercase">${a.tag}</div>
          </div>
        </div>
      `;
    }

    // Drag & Drop fluido con Pointer Events (funziona sia su mobile touch che desktop mouse!)
    let dragSlot = null;
    let dragGhost = null;
    let startX = 0;
    let startY = 0;
    let moved = false;

    function clearGhost() {
      if (dragGhost) { dragGhost.remove(); dragGhost = null; }
      document.querySelectorAll('.rpg-drop-slot').forEach(el => {
        el.classList.remove('ring-2', 'ring-emerald-400', 'scale-105', 'opacity-40');
      });
    }

    document.querySelectorAll('.rpg-drop-slot').forEach(slotEl => {
      slotEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragSlot = Number(slotEl.dataset.dropSlot);
        if (!formation[dragSlot]) {
          // Click su slot vuoto se c'è già un gatto selezionato -> sposta lì
          if (tapSelected !== null && tapSelected !== dragSlot) {
            [formation[tapSelected], formation[dragSlot]] = [formation[dragSlot], formation[tapSelected]];
            tapSelected = null;
            haptic('hit');
            renderFormationPrep();
          }
          dragSlot = null;
          return;
        }
        startX = e.clientX;
        startY = e.clientY;
        moved = false;
        const agent = getAgent(formation[dragSlot]);

        dragGhost = document.createElement('div');
        dragGhost.className = 'fixed z-50 pointer-events-none -translate-x-1/2 -translate-y-1/2 scale-110 drop-shadow-[0_10px_22px_rgba(0,0,0,0.85)] opacity-95';
        dragGhost.style.left = `${e.clientX}px`;
        dragGhost.style.top = `${e.clientY}px`;
        dragGhost.innerHTML = renderAgentAvatar(agent, 'w-16 h-16');
        document.body.appendChild(dragGhost);
        slotEl.classList.add('opacity-40');

        const onMove = (me) => {
          if (!dragGhost) return;
          if (Math.hypot(me.clientX - startX, me.clientY - startY) > 8) moved = true;
          dragGhost.style.left = `${me.clientX}px`;
          dragGhost.style.top = `${me.clientY}px`;

          document.querySelectorAll('.rpg-drop-slot').forEach(s => {
            const r = s.getBoundingClientRect();
            const over = me.clientX >= r.left && me.clientX <= r.right && me.clientY >= r.top && me.clientY <= r.bottom;
            s.classList.toggle('ring-2', over);
            s.classList.toggle('ring-emerald-400', over);
            s.classList.toggle('scale-105', over);
          });
        };

        const onUp = (ue) => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);

          let targetSlot = null;
          document.querySelectorAll('.rpg-drop-slot').forEach(s => {
            const r = s.getBoundingClientRect();
            if (ue.clientX >= r.left && ue.clientX <= r.right && ue.clientY >= r.top && ue.clientY <= r.bottom) {
              targetSlot = Number(s.dataset.dropSlot);
            }
          });
          clearGhost();

          if (moved && targetSlot !== null && targetSlot !== dragSlot) {
            [formation[dragSlot], formation[targetSlot]] = [formation[targetSlot], formation[dragSlot]];
            tapSelected = null;
            haptic('hit');
            renderFormationPrep();
          } else if (!moved) {
            // Fallback comodo: tap-to-swap
            if (tapSelected === null) {
              tapSelected = dragSlot;
            } else if (tapSelected === dragSlot) {
              tapSelected = null;
            } else {
              [formation[tapSelected], formation[dragSlot]] = [formation[dragSlot], formation[tapSelected]];
              tapSelected = null;
              haptic('hit');
            }
            renderFormationPrep();
          }
          dragSlot = null;
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
    });

    document.getElementById('rpg-start-btn').addEventListener('click', () => {
      clearGhost();
      if (typeof renderMinigameTutorial === 'function') {
        renderMinigameTutorial('rpg', commanderAgent, startRpgBattle);
      } else {
        startRpgBattle();
      }
    });
  }

  function startRpgBattle() {
    clearLoops();
    const BOSS_MAX_HP = BOSS_TOTAL_HP;
    let bossHp = startBossHp;
    const enrageThreshold = Math.round(startBossHp * 0.5);
    let bossShield = 55;
    let bossEnraged = false;
    let bossMarked = false;
    let bossWeakTurns = cmdPower.weakenBoss ? 99 : 0;
    let teamUlt = 0; // 0..100% -> al 100% sblocca CAT-SEALs ASSEMBLE!
    let roundNum = 1;
    let bossActionCount = 0;
    let actorIdx = 0;
    let busy = false;
    let activeLungeIdx = -1;
    let hitUnitIndices = new Set();
    let lastBossFlash = false;
    let bossBanner = null; // { title, detail }
    let koUnits = [];      // gatti appena sconfitti, per l'annuncio a centro schermo
    let floatPop = null;   // { target: 'boss' | 0..3, text, color }
    let inspectIdx = null; // scheda buff/nerf aperta: resta tale anche quando la battaglia si ridisegna

    const BOSS_SKILLS = [
      { id: 'decree', name: '✍️ DECRETO PAY-PER-BITE', intent: 'Colpisce l’Avanguardia (34 dmg)!', base: 34, kind: 'front' },
      { id: 'rain',   name: '🍍 PIOGGIA HAWAIANA', intent: 'Colpisce TUTTI (20 dmg) + Bruciatura!', base: 20, kind: 'aoe_burn' },
      { id: 'wall',   name: '🧱 MURO DI CROCCANTINI', intent: 'Alza Scudo +45 e si cura +20 HP!', base: 0, kind: 'shield_heal' },
      { id: 'veto',   name: '⚡ VETO ASSOLUTO', intent: 'Colpisce 1 agente (32 dmg) + STORDISCE!', base: 32, kind: 'stun' },
      { id: 'super',  name: '☢️ TIMBRO SUPREMO', intent: 'ATTACCO SUPREMO su TUTTI (40 dmg)!', base: 40, kind: 'super_aoe' }
    ];

    function pickNextBossSkill() {
      if (bossEnraged && bossActionCount > 0 && bossActionCount % 3 === 0) {
        return BOSS_SKILLS[4]; // TIMBRO SUPREMO ogni 3 azioni in Enrage!
      }
      const pool = bossShield > 0
        ? [BOSS_SKILLS[0], BOSS_SKILLS[1], BOSS_SKILLS[3]]
        : [BOSS_SKILLS[0], BOSS_SKILLS[1], BOSS_SKILLS[2], BOSS_SKILLS[3]];
      return pool[Math.floor(state.rng() * pool.length)];
    }

    let nextBossSkill = pickNextBossSkill();
    let logMsg = cmdPower.weakenBoss
      ? '😈 Morga apre con un FSSSSSH! Trumper è intimidito (-30% attacco)!'
      : '⚔️ ATTENZIONE: Trumper contrattacca dopo OGNI singolo gatto! Difenditi con scudi e cure!';

    // Malus comici specifici per il CAT-SEAL colpito da Trumper!
    const CAT_MALUSES = {
      gigio: { id: 'sleepy',  badge: '😴 ABBIOCCO',      short: 'Abbiocco (-35% dmg)',         dmgMult: 0.65, noCrit: false, noWeaken: false, selfDmg: 0 },
      niko:  { id: 'foggy',   badge: '🔦 VISORE OFF',    short: 'Visore appannato (no crit)',  dmgMult: 0.72, noCrit: true,  noWeaken: false, selfDmg: 0 },
      morga: { id: 'dry',     badge: '😤 GOLA SECCA',    short: 'Gola secca (no soffio)',      dmgMult: 0.72, noCrit: false, noWeaken: true,  selfDmg: 0 },
      sami:  { id: 'dizzy',   badge: '😵 VERTIGINI',     short: 'Vertigini (-25% dmg & -6 HP)', dmgMult: 0.75, noCrit: false, noWeaken: false, selfDmg: 6 }
    };

    const baseHpMap = { gigio: 135, morga: 110, niko: 100, sami: 95 };
    const party = formation.map((id, slot) => {
      if (!id) {
        return {
          id: null,
          agent: null,
          absent: true,
          row: slot < 2 ? 'front' : 'back',
          hp: 0,
          maxHp: 0,
          shield: false,
          burn: 0,
          stunned: false,
          malus: null
        };
      }
      const maxHp = baseHpMap[id] + cmdPower.bonusHp;
      return {
        id,
        agent: getAgent(id),
        absent: false,
        row: slot < 2 ? 'front' : 'back',
        hp: maxHp,
        maxHp,
        shield: false,
        burn: 0,
        stunned: false,
        malus: null
      };
    });
    actorIdx = Math.max(0, party.findIndex(u => !u.absent && u.hp > 0));

    function findNextActorAfter(currentIdx) {
      for (let step = 1; step <= party.length; step++) {
        const idx = (currentIdx + step) % party.length;
        if (idx === 0) roundNum++;
        if (party[idx].hp > 0) {
          if (party[idx].stunned) {
            party[idx].stunned = false;
            showToast(`💫 ${party[idx].agent.name} si riprende dallo stordimento (salta il turno)!`, 'gold');
            continue;
          }
          return idx;
        }
      }
      return party.findIndex(u => u.hp > 0);
    }

    function renderBattleUi() {
      const current = party[actorIdx];
      const moves = current ? RPG_MOVES[current.id] : [];
      const ultReady = teamUlt >= 100 && !busy && current && current.hp > 0;

      screenEl.innerHTML = `
        <div class="flex-1 flex flex-col gap-2.5 pop-in">
          <!-- Arena Boss: Trumper + HP + Scudo + Intento -->
          <div id="rpg-boss-box" class="relative bg-gradient-to-b ${bossEnraged ? 'from-red-900/90 to-red-950/90 border-amber-400 alarm-glow' : 'from-red-950/85 to-slate-950 border-red-500/80'} border-2 rounded-2xl p-3 shadow-xl transition">
            ${floatPop && floatPop.target === 'boss' ? `
              <div class="float-pop absolute left-1/2 top-4 z-20 font-mono font-black text-lg ${floatPop.color} whitespace-nowrap pointer-events-none">
                ${floatPop.text}
              </div>
            ` : ''}
            <div class="flex items-center gap-3">
              ${getTrumperMiniSvg('w-14 h-14')}
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-black text-sm text-white">${bossEnraged ? '🔴 FURIA TRUMPER' : 'Cat-President Trumper'}</span>
                  <span class="font-mono text-xs font-black text-amber-300">${Math.max(0, bossHp)}/${BOSS_MAX_HP} HP</span>
                </div>
                <div class="w-full h-3.5 bg-slate-950 rounded-full border border-red-500/50 overflow-hidden mt-1 relative">
                  <div class="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-300" style="width:${Math.max(0, (bossHp / BOSS_MAX_HP) * 100)}%"></div>
                  ${bossShield > 0 ? `<div class="absolute inset-y-0 right-0 bg-sky-400/75 border-l border-white" style="width:${Math.min(100, (bossShield / 80) * 100)}%"></div>` : ''}
                </div>
                <div class="flex flex-wrap items-center gap-1.5 mt-1.5 font-mono text-[9px]">
                  <span class="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">ROUND ${roundNum}</span>
                  <span class="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/50 text-amber-200">🛡️ ARMATURA -25% DANNI</span>
                  ${bossShield > 0 ? `<span class="px-1.5 py-0.5 rounded bg-sky-500/25 border border-sky-400 text-sky-200 font-bold">🛡️ SCUDO ${bossShield}</span>` : ''}
                  ${bossMarked ? '<span class="px-1.5 py-0.5 rounded bg-cyan-500/25 border border-cyan-400 text-cyan-200 font-bold">🎯 MARCATO ×1.7</span>' : ''}
                  ${bossWeakTurns > 0 ? '<span class="px-1.5 py-0.5 rounded bg-purple-500/25 border border-purple-400 text-purple-200 font-bold">😈 INTIMIDITO</span>' : ''}
                </div>
              </div>
            </div>
          </div>

          <!-- Banner Chiarissimo d'Attacco Boss / Log Battaglia -->
          ${bossBanner ? `
            <div class="bg-red-600/25 border-2 border-red-400 rounded-2xl px-3.5 py-2.5 text-center shadow-lg pop-in">
              <div class="font-mono font-black text-xs text-red-200 uppercase tracking-wider">${bossBanner.title}</div>
              <div class="font-mono text-[11px] text-white font-bold mt-0.5">${bossBanner.detail}</div>
            </div>
          ` : `
            <div class="bg-slate-950/95 border border-emerald-500/40 rounded-xl px-3 py-2 font-mono text-[11px] text-emerald-100 leading-snug min-h-[40px] flex items-center">
              ${logMsg}
            </div>
          `}

          <!-- Campo Squadra con Icone-Token fisiche (2 Davanti + 2 Dietro) -->
          <div class="bg-cardDark border border-slate-800 rounded-2xl p-2.5 space-y-2">
            <div class="font-mono text-[9px] text-rose-300 font-extrabold uppercase px-1">🛡️ Avanguardia (Davanti • +20% Dmg)</div>
            <div class="grid grid-cols-2 gap-2">
              ${[0, 1].map(renderTokenUnit).join('')}
            </div>
            <div class="font-mono text-[9px] text-sky-300 font-extrabold uppercase px-1">🎯 Retroguardia (Dietro • -35% Danni)</div>
            <div class="grid grid-cols-2 gap-2">
              ${[2, 3].map(renderTokenUnit).join('')}
            </div>
          </div>

          <!-- Pannello Azioni del Gatto Attivo + Ultimate di Squadra -->
          ${!busy && current && current.hp > 0 ? `
            <div class="bg-cardDark border-2 ${current.agent.borderClass} rounded-2xl p-3 space-y-2 shadow-xl">
              <div class="font-mono text-[10px] font-extrabold text-amber-300 uppercase">
                ▶ Tocca a ${current.agent.name} — Scegli il potere:
              </div>
              ${ultReady ? `
                <button id="btn-rpg-ult" type="button" class="w-full py-3 px-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 hover:brightness-110 active:scale-95 transition text-slate-950 font-mono font-black text-xs uppercase tracking-wider shadow-lg alarm-glow">
                  🌟 ATTACCO COMBINATO: CAT-SEALs ASSEMBLE! (95 DMG BASE + SPACCA SCUDO!)
                </button>
              ` : ''}
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${moves.map((m, mi) => `
                  <button data-rpg-move="${mi}" type="button" class="text-left p-2.5 rounded-2xl bg-gradient-to-r ${m.color} border-2 active:scale-95 transition text-white shadow-lg">
                    <div class="font-mono font-black text-xs uppercase">${m.name}</div>
                    <div class="text-[10px] text-white/90 leading-snug mt-0.5">${m.desc}</div>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : `
            <div class="bg-slate-900/90 border border-red-400/50 rounded-2xl p-3 text-center font-mono text-xs text-amber-300 animate-pulse">
              ${bossBanner ? '😾 CONTRATTACCO DI TRUMPER IN CORSO!' : '⚡ Azione in corso...'}
            </div>
          `}

          <!-- Ultimate di Squadra: barra di carica sotto gli attacchi -->
          <div id="rpg-ult-bar" role="progressbar" aria-label="Carica Ultimate" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${teamUlt}" class="flex items-center gap-2 bg-cardDark border ${teamUlt >= 100 ? 'border-amber-300' : 'border-amber-400/40'} rounded-full px-3 py-1 font-mono text-[10px] font-black text-amber-300 uppercase">
            <span>🌟 Ultimate</span>
            <div class="flex-1 h-1.5 rounded-full bg-slate-950 overflow-hidden">
              <div class="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-emerald-300 ${teamUlt >= 100 ? 'animate-pulse' : ''}" style="width:${teamUlt}%"></div>
            </div>
            <span>${teamUlt >= 100 ? 'PRONTA!' : `${teamUlt}%`}</span>
          </div>
        </div>
        ${koUnits.length ? renderKoAlert(koUnits) : ''}
        ${inspectIdx === null ? '' : renderUnitDetails(party[inspectIdx])}
      `;

      document.querySelectorAll('[data-rpg-info]').forEach(btn => {
        btn.addEventListener('click', () => {
          inspectIdx = Number(btn.dataset.rpgInfo);
          renderBattleUi();
        });
      });
      const infoModal = document.getElementById('rpg-info-modal');
      if (infoModal) {
        const close = () => {
          inspectIdx = null;
          infoModal.remove();
        };
        const closeBtn = document.getElementById('btn-rpg-info-close');
        closeBtn.addEventListener('click', close);
        infoModal.addEventListener('click', e => { if (e.target === infoModal) close(); });
        infoModal.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
        closeBtn.focus();
      }

      if (lastBossFlash) {
        const bb = document.getElementById('rpg-boss-box');
        if (bb) bb.classList.add('shake');
        lastBossFlash = false;
      }

      document.querySelectorAll('[data-rpg-move]').forEach(btn => {
        btn.addEventListener('click', () => executePlayerMove(Number(btn.dataset.rpgMove)));
      });
      const ultBtn = document.getElementById('btn-rpg-ult');
      if (ultBtn) {
        ultBtn.addEventListener('click', executeUltimate);
      }
    }

    function renderTokenUnit(idx) {
      const u = party[idx];
      if (u.absent) {
        return `
          <div class="relative flex items-center justify-center gap-2 p-2 rounded-2xl border-2 border-dashed border-slate-800 bg-slate-950/50 opacity-50 min-h-[64px]">
            <span class="font-mono text-[9px] text-slate-500 font-bold uppercase">😾 AGENTE SCAPPATO</span>
          </div>
        `;
      }
      const isTurn = !busy && idx === actorIdx && u.hp > 0;
      const dead = u.hp <= 0;
      const lunging = activeLungeIdx === idx;
      const wasHit = hitUnitIndices.has(idx);
      return `
        <div class="relative flex flex-col min-[360px]:flex-row items-center gap-2 p-2 rounded-2xl border-2 transition-all duration-200 ${lunging ? '-translate-y-2 scale-105' : ''} ${wasHit ? 'border-red-500 ring-2 ring-red-500 bg-red-950/70 shake' : dead ? 'border-red-600 bg-red-950/50' : isTurn ? 'border-amber-300 ring-2 ring-amber-300/70 bg-slate-800' : `${u.agent.borderClass} bg-slate-900/85`}">
          ${floatPop && floatPop.target === idx ? `
            <div class="float-pop absolute left-1/2 -top-2 z-20 font-mono font-black text-xs ${floatPop.color} whitespace-nowrap pointer-events-none">
              ${floatPop.text}
            </div>
          ` : ''}
          <button data-rpg-info="${idx}" type="button" aria-label="Buff e nerf di ${u.agent.name}" class="relative shrink-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300">
            <span class="block ${dead ? 'grayscale opacity-50' : ''}">${renderAgentAvatar(u.agent, 'w-11 h-11')}</span>
            ${dead ? '<span class="absolute inset-0 flex items-center justify-center text-2xl bg-red-950/60 rounded-xl">💀</span>' : ''}
            ${!dead && u.shield ? '<span class="absolute -top-1 -right-1 text-xs">🛡️</span>' : ''}
            ${!dead && u.stunned ? '<span class="absolute -top-1 -left-1 text-xs">💫</span>' : ''}
            <span aria-hidden="true" class="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-950 border border-emerald-400/70 flex items-center justify-center text-[8px]">📋</span>
          </button>
          <div class="w-full min-w-0 min-[360px]:flex-1">
            <div class="flex flex-wrap items-center justify-between gap-x-1">
              <span class="font-black text-xs text-white">${u.agent.name}</span>
              <span class="font-mono text-[9px] font-bold ${dead ? 'text-red-500' : u.hp <= u.maxHp * 0.35 ? 'text-red-400' : 'text-emerald-300'}">${dead ? '<span class="inline-block -rotate-6 border-2 border-red-500 rounded px-1 text-xs font-black">K.O.</span>' : `${u.hp}/${u.maxHp}`}</span>
            </div>
            <div class="w-full h-2 bg-slate-950 rounded-full overflow-hidden mt-1 border border-slate-800">
              <div class="h-full ${u.hp <= u.maxHp * 0.35 ? 'bg-red-500' : 'bg-emerald-400'} transition-all" style="width:${Math.max(0, (u.hp / u.maxHp) * 100)}%"></div>
            </div>
            <div class="flex flex-wrap items-center gap-1 mt-0.5 font-mono text-[8px]">
              ${dead ? '<span class="text-red-400 font-bold">💀 FUORI COMBATTIMENTO</span>' : ''}
              ${!dead && u.malus ? `<span class="text-fuchsia-300 font-bold">${u.malus.badge}</span>` : ''}
              ${!dead && u.burn > 0 ? '<span class="text-orange-400 font-bold">🔥 BRUCIA</span>' : ''}
              ${!dead && u.stunned ? '<span class="text-amber-300 font-bold">💫 STORDITO</span>' : ''}
              ${!dead && !u.burn && !u.stunned && !u.malus && u.shield ? '<span class="text-sky-300 font-bold">🛡️ SCUDO</span>' : ''}
            </div>
          </div>
        </div>
      `;
    }

    function renderKoAlert(units) {
      return `
        <div id="rpg-ko-alert" role="alert" class="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-none bg-red-950/50">
          <div class="ko-alert w-full max-w-xs bg-slate-950 border-4 border-red-500 rounded-3xl p-4 text-center shadow-2xl shadow-red-900">
            <div class="flex justify-center gap-2 grayscale">
              ${units.map(u => renderAgentAvatar(u.agent, units.length > 2 ? 'w-14 h-14' : 'w-24 h-24')).join('')}
            </div>
            <div class="font-mono font-black text-3xl text-red-500 uppercase mt-2">💀 K.O.!</div>
            <div class="font-mono font-black text-sm text-white uppercase mt-1">${units.map(u => u.agent.name).join(', ')} fuori combattimento</div>
          </div>
        </div>
      `;
    }

    function describeMalus(m) {
      return [
        `-${Math.round((1 - m.dmgMult) * 100)}% danni`,
        m.noCrit ? 'niente critici' : '',
        m.noWeaken ? 'niente intimidazione' : '',
        m.selfDmg ? `-${m.selfDmg} HP quando attacca` : ''
      ].filter(Boolean).join(', ');
    }

    // Solo gli effetti che il gatto ha addosso in questo momento
    function renderUnitDetails(u) {
      const critBlocked = Boolean(u.malus?.noCrit);
      const buffs = u.hp <= 0 ? [] : [
        u.row === 'front' ? 'Avanguardia: +20% danni inflitti.' : 'Retroguardia: -35% danni subiti.',
        cmdPower.bonusHp ? `Comandante ${commanderAgent.name}: +${cmdPower.bonusHp} HP massimi.` : '',
        cmdPower.dmgMult > 1 ? `Comandante ${commanderAgent.name}: +${Math.round((cmdPower.dmgMult - 1) * 100)}% danni.` : '',
        cmdPower.firstTurnCrit && roundNum === 1 && !critBlocked ? 'Imboscata Ombra: critico ×1.8 in questo round.' : '',
        u.shield ? '🛡️ Scudo: il prossimo colpo subito fa -55% danni.' : ''
      ].filter(Boolean);
      const nerfs = u.hp <= 0 ? [] : [
        u.malus ? `${u.malus.badge}: ${describeMalus(u.malus)} (fino al prossimo attacco).` : '',
        u.burn > 0 ? `🔥 Bruciatura: -6 HP per ${u.burn === 1 ? '1 azione' : `${u.burn} azioni`} di Trumper.` : '',
        u.stunned ? '💫 Stordito: salta il prossimo turno.' : ''
      ].filter(Boolean);
      const list = (items, color) => items.length
        ? `<ul class="space-y-1 ${color}">${items.map(t => `<li>• ${t}</li>`).join('')}</ul>`
        : '<p class="text-slate-400">Nessuno al momento.</p>';
      return `
        <div id="rpg-info-modal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="rpg-info-title">
          <div class="w-full max-w-sm max-h-[85dvh] overflow-y-auto bg-cardDark border-2 ${u.agent.borderClass} rounded-3xl p-4 shadow-2xl space-y-3 text-xs text-slate-200 leading-relaxed">
            <div class="flex items-center justify-between gap-2">
              <h3 id="rpg-info-title" class="font-mono font-black text-sm text-white">${u.agent.name} • ${u.hp > 0 ? `${u.hp}/${u.maxHp} HP` : 'KO'}</h3>
              <button id="btn-rpg-info-close" type="button" aria-label="Chiudi dettagli agente" class="px-3 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold">✕</button>
            </div>
            <div class="flex justify-center">${renderAgentAvatar(u.agent, 'w-24 h-24')}</div>
            <div>
              <div class="font-mono font-black text-emerald-300 uppercase mb-1">✅ Buff</div>
              ${list(buffs, 'text-emerald-100')}
            </div>
            <div>
              <div class="font-mono font-black text-rose-300 uppercase mb-1">⚠️ Nerf</div>
              ${list(nerfs, 'text-rose-100')}
            </div>
          </div>
        </div>
      `;
    }

    function applyDamageToBoss(rawDmg, { pierceShield = false, breakShield = false } = {}) {
      let dmg = Math.round(rawDmg * 0.75);
      if (breakShield && bossShield > 0) bossShield = 0;
      if (!pierceShield && bossShield > 0) {
        const absorbed = Math.min(bossShield, dmg);
        bossShield -= absorbed;
        dmg -= absorbed;
      }
      bossHp = Math.max(0, bossHp - dmg);
      if (!bossEnraged && bossHp > 0 && bossHp <= enrageThreshold) {
        bossEnraged = true;
        if (typeof sfx === 'function') sfx('bossLaugh');
        showToast('🔴 TRUMPER ENTRA IN FURIA OVALE! (+20% Danno + Timbro Supremo!)', 'red');
      }
      return dmg;
    }

    function checkAfterPlayerAction() {
      if (bossHp <= 0) {
        state.activeSubTimer = setTimeout(() => {
          const aliveCount = party.filter(u => u.hp > 0).length;
          if (aliveCount === 4 && typeof unlockPremietto === 'function') unlockPremietto('boss_all_alive');
          const pts = Math.round((200 + aliveCount * 30) * commanderAgent.scoreMultiplier);
          onPhaseDone({
            cleared: true,
            dmg: startBossHp,
            pts,
            toast: `🏆 TRUMPER KO! (${aliveCount}/4 agenti in piedi) -${startBossHp} HP (+${pts} pt)`
          });
        }, 700);
        return;
      }

      // Dopo OGNI singolo CAT-SEAL, Trumper contrattacca immediatamente!
      state.activeSubTimer = setTimeout(() => {
        activeLungeIdx = -1;
        floatPop = null;
        executeBossTurn();
      }, 650);
    }

    function executeUltimate() {
      if (busy || teamUlt < 100) return;
      busy = true;
      bossBanner = null;
      hitUnitIndices = new Set();
      teamUlt = 0;
      haptic('heavy');
      const dmg = applyDamageToBoss(95 * cmdPower.dmgMult, { breakShield: true, pierceShield: true });
      lastBossFlash = true;
      floatPop = { target: 'boss', text: `🌟 ASSEMBLE! -${dmg}`, color: 'text-amber-300' };
      logMsg = `🌟 CAT-SEALs ASSEMBLE! Attacco combinato da -${dmg} HP — Scudo polverizzato!`;
      renderBattleUi();
      checkAfterPlayerAction();
    }

    function executePlayerMove(moveIdx) {
      if (busy) return;
      const actor = party[actorIdx];
      const move = RPG_MOVES[actor.id][moveIdx];
      busy = true;
      bossBanner = null;
      hitUnitIndices = new Set();
      activeLungeIdx = actorIdx;
      teamUlt = Math.min(100, teamUlt + (move.ultGain || 20));

      if (move.kind === 'heal') {
        haptic('hit');
        for (const u of party) {
          if (u.hp > 0) {
            u.hp = Math.min(u.maxHp, u.hp + move.power);
            u.shield = true;
            u.burn = 0;
            u.malus = null;
          }
        }
        floatPop = { target: actorIdx, text: `+${move.power} HP 🛡️`, color: 'text-emerald-300' };
        logMsg = `🛡️ ${actor.agent.name} usa ${move.name}: +${move.power} HP, Scudo e cura tutti i malus!`;
      } else {
        const activeMalus = actor.malus;
        actor.malus = null; // il malus dura 1 turno d'azione
        let dmg = move.power * cmdPower.dmgMult;
        if (actor.row === 'front') dmg *= 1.2;
        if (activeMalus) dmg *= activeMalus.dmgMult;
        let isCrit = false;
        if (!(activeMalus && activeMalus.noCrit)) {
          if (roundNum === 1 && cmdPower.firstTurnCrit) {
            dmg *= 1.8;
            isCrit = true;
          } else if (move.critChance && state.rng() < move.critChance) {
            dmg *= 1.6;
            isCrit = true;
          }
        }
        if (bossMarked) {
          dmg *= 1.7;
          bossMarked = false;
        }
        const dealt = applyDamageToBoss(dmg, { pierceShield: move.pierceShield, breakShield: move.breakShield });
        haptic(isCrit ? 'heavy' : 'hit');
        lastBossFlash = true;

        if (move.weaken && !(activeMalus && activeMalus.noWeaken)) {
          bossWeakTurns = Math.max(bossWeakTurns, 2);
          if (actor.id === 'morga' && typeof sfx === 'function') sfx('hiss');
        }
        if (move.kind === 'mark') bossMarked = true;
        if (move.kind === 'reckless') {
          actor.hp = Math.max(1, actor.hp - move.recoil);
        }
        if (activeMalus && activeMalus.selfDmg) {
          actor.hp = Math.max(1, actor.hp - activeMalus.selfDmg);
        }

        floatPop = {
          target: 'boss',
          text: isCrit ? `⚡ CRIT -${dealt}!` : `💥 -${dealt}`,
          color: isCrit ? 'text-amber-300' : 'text-white'
        };
        logMsg = `${isCrit ? '⚡ CRITICO! ' : '💥 '}${actor.agent.name} usa ${move.name}: -${dealt} HP a Trumper${activeMalus ? ` (${activeMalus.short})` : ''}!`;
      }

      renderBattleUi();
      checkAfterPlayerAction();
    }

    function executeBossTurn() {
      const skill = nextBossSkill;
      bossActionCount++;
      hitUnitIndices = new Set();

      const frontAlive = party.filter(u => u.row === 'front' && u.hp > 0);
      const allAlive = party.filter(u => u.hp > 0);
      const rageMult = bossEnraged ? 1.2 : 1.0;
      const weakMult = bossWeakTurns > 0 ? 0.7 : 1.0;
      if (bossWeakTurns > 0 && bossWeakTurns < 50) bossWeakTurns--;

      if (skill.kind === 'shield_heal') {
        bossShield = Math.min(80, bossShield + 45);
        bossHp = Math.min(BOSS_MAX_HP, bossHp + 20);
        haptic('error');
        floatPop = { target: 'boss', text: '🛡️ +45 / +20 HP', color: 'text-sky-300' };
        bossBanner = {
          title: `😾 TRUMPER USA ${skill.name}`,
          detail: 'Alza Scudo Presidenziale (+45) e si cura +20 HP!'
        };
      } else if (skill.kind === 'aoe_burn' || skill.kind === 'super_aoe') {
        haptic('heavy');
        const hitSummary = [];
        const malusNotes = [];
        for (const u of allAlive) {
          const idx = party.indexOf(u);
          let d = Math.round(skill.base * rageMult * weakMult * (u.row === 'back' ? 0.65 : 1.0));
          const hadShield = u.shield;
          if (u.shield) { d = Math.round(d * 0.45); u.shield = false; }
          u.hp = Math.max(0, u.hp - d);
          hitUnitIndices.add(idx);
          hitSummary.push(`${u.agent.name} -${d}`);
          if (u.hp > 0) {
            if (skill.kind === 'aoe_burn') u.burn = 2;
            if (!hadShield && state.rng() < 0.35 && CAT_MALUSES[u.id]) {
              u.malus = CAT_MALUSES[u.id];
              malusNotes.push(`${u.agent.name}: ${u.malus.badge}`);
            }
          }
        }
        bossBanner = {
          title: `😾 TRUMPER SCATENA ${skill.name}!`,
          detail: `${hitSummary.join(' • ')}${malusNotes.length ? ` • ${malusNotes.join(', ')}` : ''}`
        };
      } else {
        haptic('error');
        const pool = skill.kind === 'front' && frontAlive.length ? frontAlive : allAlive;
        const victim = pool[Math.floor(state.rng() * pool.length)];
        const vIdx = party.indexOf(victim);
        let d = Math.round(skill.base * rageMult * weakMult * (victim.row === 'back' ? 0.65 : 1.0));
        const hadShield = victim.shield;
        if (victim.shield) { d = Math.round(d * 0.45); victim.shield = false; }
        victim.hp = Math.max(0, victim.hp - d);
        hitUnitIndices.add(vIdx);
        let appliedMalus = null;
        if (victim.hp > 0) {
          if (skill.kind === 'stun' && !hadShield) victim.stunned = true;
          if (!hadShield && state.rng() < 0.6 && CAT_MALUSES[victim.id]) {
            victim.malus = CAT_MALUSES[victim.id];
            appliedMalus = victim.malus;
          }
        }

        floatPop = { target: vIdx, text: `-${d} HP`, color: 'text-red-400' };
        bossBanner = {
          title: `😾 TRUMPER USA ${skill.name}!`,
          detail: `Colpisce ${victim.agent.name} per -${d} HP${hadShield ? ' (parato da Scudo!)' : ''}${victim.stunned ? ' + 💫 STORDITO!' : ''}${appliedMalus ? ` + ${appliedMalus.badge}!` : ''}`
        };
      }

      // Tick bruciatura a fine azione Boss
      for (const u of party) {
        if (u.hp > 0 && u.burn > 0) {
          u.hp = Math.max(0, u.hp - 6);
          u.burn--;
        }
      }

      koUnits = allAlive.filter(u => u.hp === 0);
      if (koUnits.length) {
        haptic('heavy', { silent: true });
        if (typeof sfx === 'function') sfx('bossLaugh');
      }

      logMsg = `${bossBanner.title} — ${bossBanner.detail}`;
      nextBossSkill = pickNextBossSkill();
      renderBattleUi();

      const stillAlive = party.some(u => u.hp > 0);
      if (!stillAlive) {
        state.activeSubTimer = setTimeout(() => {
          const dealt = Math.max(0, startBossHp - bossHp);
          const pts = Math.round((dealt / startBossHp) * 120 * commanderAgent.scoreMultiplier);
          onPhaseDone({
            cleared: false,
            dmg: dealt,
            pts,
            toast: `💥 Squadra sconfitta da Trumper! Danno inflitto: -${dealt} HP`
          });
        }, BANNER_MS);
        return;
      }

      state.activeSubTimer = setTimeout(() => {
        floatPop = null;
        hitUnitIndices = new Set();
        bossBanner = null;
        koUnits = [];
        actorIdx = findNextActorAfter(actorIdx);
        busy = false;
        renderBattleUi();
      }, BANNER_MS);
    }

    renderBattleUi();
  }

  renderFormationPrep();
}
