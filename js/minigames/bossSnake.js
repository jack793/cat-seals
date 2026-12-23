/*************************************************************************
 * STAGE 5 SEGRETO — STUDIO OVALE: CAT-SNAKE TATTICO (4 FASI A TURNI)
 * Scegli l'ordine dei 4 CAT-SEALs: ogni agente ha un potere unico!
 *************************************************************************/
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
    stepMs: 145,
    targetClauses: 5,
    wrapWalls: true,
    shield: 0
  },
  morga: {
    badge: '🛡️ Scudo Soffio (×1)',
    desc: 'Polverizza 1 ostacolo rosso se ci sbatti contro (+30% pt).',
    stepMs: 170,
    targetClauses: 5,
    wrapWalls: false,
    shield: 1
  },
  sami: {
    badge: '✂️ Solo 4 Clausole',
    desc: 'Super aggressiva: bastano 4 clausole invece di 5 per 25 HP!',
    stepMs: 138,
    targetClauses: 4,
    wrapWalls: false,
    shield: 0
  }
};

function getTrumperMiniSvg(sizeClass = 'w-12 h-12') {
  return `
    <div class="${sizeClass} rounded-xl border-2 border-red-500/80 bg-slate-950 overflow-hidden shrink-0">
      <svg viewBox="0 0 64 64" class="w-full h-full block" aria-label="Cat-President Trumper">
        <rect width="64" height="64" fill="#1e1b4b"/>
        <rect x="0" y="0" width="64" height="6" fill="#dc2626" opacity="0.7"/>
        <rect x="0" y="10" width="64" height="4" fill="#dc2626" opacity="0.45"/>
        <polygon points="14,28 19,11 29,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
        <polygon points="50,28 45,11 35,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
        <rect x="14" y="20" width="36" height="27" rx="8" fill="#fb923c" stroke="#78350f" stroke-width="1.5"/>
        <path d="M12 22 C16 8, 42 7, 53 19 C44 18, 30 22, 12 22 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/>
        <line x1="20" y1="29" x2="28" y2="32" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="44" y1="29" x2="36" y2="32" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="24" cy="34" r="2.6" fill="#0f172a"/>
        <circle cx="40" cy="34" r="2.6" fill="#0f172a"/>
        <polygon points="29,38 35,38 32,41" fill="#f43f5e"/>
        <path d="M27 43 Q32 40 37 43" fill="none" stroke="#451a03" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="10" y="47" width="44" height="17" rx="4" fill="#1e3a8a" stroke="#ef4444" stroke-width="1.5"/>
        <polygon points="25,47 39,47 32,57" fill="#f8fafc"/>
        <polygon points="30,48 34,48 35,64 29,64" fill="#ef4444"/>
      </svg>
    </div>
  `;
}

function renderSecretBoss() {
  clearLoops();
  state.inMission = true;
  if (!state.devMode) {
    state.preBossScore = state.score;
  }

  const act = getCurrentAct();
  const boss = act.secretBoss;
  let phase = 0; // 0..3 (4 fasi totali)
  let decreeHp = 100;
  const usedAgents = {}; // { gigio: 'ok' | 'hit' }
  const PHASE_OBSTACLES = [2, 4, 6, 8];

  function renderTurnPicker() {
    clearLoops();
    if (phase >= ROSTER.length || decreeHp <= 0) {
      renderBossEnding(decreeHp <= 15);
      return;
    }

    const obsCount = PHASE_OBSTACLES[phase];
    const isFinalPhase = phase === 3;

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-3 pop-in">
        <!-- Header Boss + HP Decreto -->
        <div class="bg-red-950/60 border-2 border-red-500/70 rounded-2xl p-3.5 shadow-lg">
          <div class="flex items-center justify-between text-[10px] font-mono uppercase mb-1.5">
            <span class="text-red-400 font-extrabold tracking-widest">🚨 ${boss.title}</span>
            <span class="text-amber-300 font-bold">FASE ${phase + 1}/4</span>
          </div>
          <div class="flex items-center gap-3">
            ${getTrumperMiniSvg('w-12 h-12')}
            <div class="min-w-0 flex-1">
              <div class="font-black text-base text-white truncate">${boss.name}</div>
              <div class="text-[10px] text-red-200 font-mono">Decreto "Pay-per-Bite" • HP: <strong class="text-amber-300">${decreeHp}/100</strong></div>
              <div class="w-full h-3 bg-slate-950 rounded-full border border-red-500/50 overflow-hidden mt-1.5">
                <div class="h-full bg-gradient-to-r from-red-600 to-amber-400 transition-all duration-300" style="width:${decreeHp}%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Preview difficoltà Fase corrente -->
        <div class="bg-slate-900/90 border border-amber-400/40 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div class="text-[11px] font-mono text-slate-200">
            <strong class="text-amber-300">🐍 CAT-SNAKE FASE ${phase + 1}:</strong>
            <span class="text-slate-300"> ${obsCount} timbri 🚫${isFinalPhase ? ' + mobili!' : ''}</span>
          </div>
          <span class="text-[10px] font-mono text-emerald-300 font-bold shrink-0">Scegli chi mandare!</span>
        </div>

        <!-- Griglia scelta Agente per questo turno -->
        <div class="grid grid-cols-2 gap-2.5">
          ${ROSTER.map(a => {
            const p = SNAKE_POWERS[a.id];
            const status = usedAgents[a.id];
            const disabled = Boolean(status);
            return `
              <button data-boss-agent="${a.id}" ${disabled ? 'disabled' : ''} class="text-left bg-cardDark border-2 ${disabled ? 'border-slate-800 opacity-45 cursor-not-allowed' : `${a.borderClass} hover:bg-slate-800/90 active:scale-[0.98]`} rounded-2xl p-2.5 flex flex-col justify-between gap-2 transition shadow-md">
                <div class="flex items-center gap-2">
                  ${renderAgentAvatar(a, 'w-11 h-11')}
                  <div class="min-w-0 flex-1">
                    <div class="font-black text-xs text-white truncate">${a.name}</div>
                    <div class="inline-block text-[8px] font-mono px-1.5 py-0.5 rounded border ${a.badgeClass} mt-0.5 uppercase font-bold">${a.tag}</div>
                  </div>
                </div>
                <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2 space-y-0.5">
                  <div class="font-mono text-[10px] font-extrabold text-amber-300">${p.badge}</div>
                  <p class="text-[10px] text-slate-300 leading-snug">${p.desc}</p>
                </div>
                <div class="text-center font-mono text-[10px] font-extrabold uppercase py-1 rounded-lg ${disabled ? 'bg-slate-900 text-slate-500' : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'}">
                  ${status === 'ok' ? '✓ TURNO COMPLETATO' : status === 'hit' ? '💥 GIÀ SCHIERATO' : '▶ MANDA IN CAMPO'}
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    document.querySelectorAll('[data-boss-agent]').forEach(btn => {
      btn.addEventListener('click', () => {
        const agent = getAgent(btn.dataset.bossAgent);
        if (agent && !usedAgents[agent.id]) {
          runSnakeTurn(agent);
        }
      });
    });
  }

  function runSnakeTurn(agent) {
    clearLoops();
    const power = SNAKE_POWERS[agent.id];
    const GRID = 13;
    const CELL = 30;
    const TARGET = power.targetClauses;
    const obsCount = PHASE_OBSTACLES[phase];
    const movingObstacles = phase === 3;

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
    let obstacles = [];
    let clause = { x: 9, y: 6 };

    function isOccupied(x, y, extraSafeFromHead = false) {
      if (snake.some(s => s.x === x && s.y === y)) return true;
      if (obstacles.some(o => o.x === x && o.y === y)) return true;
      if (clause && clause.x === x && clause.y === y) return true;
      if (extraSafeFromHead) {
        const head = snake[0];
        if (Math.abs(head.x - x) + Math.abs(head.y - y) <= 2) return true;
        // Mai sulla riga di partenza davanti alla testa
        if (!started && y === 6 && x >= 5 && x <= 10) return true;
      }
      return false;
    }

    function randomFreeCell(safeFromHead = false) {
      for (let tries = 0; tries < 200; tries++) {
        const x = Math.floor(state.rng() * GRID);
        const y = Math.floor(state.rng() * GRID);
        if (!isOccupied(x, y, safeFromHead)) return { x, y };
      }
      return { x: 0, y: 0 };
    }

    // Genera ostacoli (timbri rossi) e prima clausola
    clause = null;
    for (let i = 0; i < obsCount; i++) {
      obstacles.push(randomFreeCell(true));
    }
    clause = randomFreeCell(false);

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-2.5 pop-in">
        <!-- Header compatto Turno Boss -->
        <div class="flex items-center justify-between bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-2">
          <div class="flex items-center gap-2 min-w-0">
            ${renderAgentAvatar(agent, 'w-9 h-9')}
            <div class="min-w-0">
              <div class="text-xs font-black text-white truncate">${agent.name} • Fase ${phase + 1}/4</div>
              <div class="text-[10px] font-mono text-amber-300 truncate">${power.badge}</div>
            </div>
          </div>
          <div class="text-right font-mono shrink-0">
            <div class="text-xs font-extrabold text-emerald-300">📜 <span id="bs-eaten">0/${TARGET}</span></div>
            <div id="bs-shield" class="text-[10px] text-purple-300 font-bold">${shieldLeft > 0 ? '🛡️ SCUDO OK' : `HP Boss: ${decreeHp}`}</div>
          </div>
        </div>

        <!-- Griglia Studio Ovale (Canvas + Swipe) -->
        <div id="bs-wrap" class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-2.5 flex flex-col items-center gap-2.5 shadow-2xl relative">
          <div class="w-full max-w-[330px] aspect-square rounded-2xl overflow-hidden border-2 border-amber-400/50 bg-slate-950 relative touch-none">
            <canvas id="bs-canvas" width="${GRID * CELL}" height="${GRID * CELL}" class="w-full h-full block"></canvas>
            <div id="bs-overlay" class="absolute inset-0 bg-slate-950/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-center p-4 pointer-events-none transition-opacity">
              <div class="font-mono font-black text-sm text-amber-300 uppercase">🐍 STUDIO OVALE • FASE ${phase + 1}</div>
              <div class="font-mono text-[11px] text-white mt-1">Divora <strong>${TARGET} clausole 📜</strong> • Evita i timbri 🚫</div>
              <div class="mt-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/60 font-mono text-[10px] text-emerald-300 font-bold animate-pulse">
                FAI SWIPE O USA LE FRECCE PER PARTIRE!
              </div>
            </div>
          </div>

          <!-- D-Pad tattile per mobile -->
          <div class="grid grid-cols-3 gap-1.5 w-44 select-none">
            <div></div>
            <button data-dir="up" type="button" class="h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-90 border border-emerald-500/40 text-emerald-300 font-mono font-black text-base flex items-center justify-center">▲</button>
            <div></div>
            <button data-dir="left" type="button" class="h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-90 border border-emerald-500/40 text-emerald-300 font-mono font-black text-base flex items-center justify-center">◀</button>
            <button data-dir="down" type="button" class="h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-90 border border-emerald-500/40 text-emerald-300 font-mono font-black text-base flex items-center justify-center">▼</button>
            <button data-dir="right" type="button" class="h-11 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-90 border border-emerald-500/40 text-emerald-300 font-mono font-black text-base flex items-center justify-center">▶</button>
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
      // Impedisce inversione a 180 gradi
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
      if (v) {
        e.preventDefault();
        queueDir(v[0], v[1]);
      }
    }
    document.addEventListener('keydown', onKeyDown);

    function cleanupTurn() {
      document.removeEventListener('keydown', onKeyDown);
      clearLoops();
    }

    // D-Pad pointerdown
    const dirMap = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    document.querySelectorAll('[data-dir]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        const v = dirMap[btn.dataset.dir];
        if (v) queueDir(v[0], v[1]);
      });
    });

    // Swipe diretto sul canvas
    let tx = 0;
    let ty = 0;
    canvas.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (!e.touches.length) return;
      const dx = e.touches[0].clientX - tx;
      const dy = e.touches[0].clientY - ty;
      if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;
      if (Math.abs(dx) > Math.abs(dy)) {
        queueDir(dx > 0 ? 1 : -1, 0);
      } else {
        queueDir(0, dy > 0 ? 1 : -1);
      }
      tx = e.touches[0].clientX;
      ty = e.touches[0].clientY;
    }, { passive: true });

    function draw() {
      pulseT += 0.12;
      // Sfondo Studio Ovale
      ctx.fillStyle = '#090f1d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Griglia sottile
      ctx.strokeStyle = power.wrapWalls ? 'rgba(56, 189, 248, 0.12)' : 'rgba(16, 185, 129, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i < GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(canvas.width, i * CELL);
        ctx.stroke();
      }

      // Sigillo centrale decorativo
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.08)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, 54, 0, Math.PI * 2);
      ctx.stroke();

      // Timbri / Ostacoli rossi
      for (const o of obstacles) {
        const px = o.x * CELL;
        const py = o.y * CELL;
        ctx.fillStyle = 'rgba(220, 38, 38, 0.35)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(px + 3, py + 3, CELL - 6, CELL - 6, 6);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fca5a5';
        ctx.beginPath();
        ctx.moveTo(px + 9, py + 9);
        ctx.lineTo(px + CELL - 9, py + CELL - 9);
        ctx.moveTo(px + CELL - 9, py + 9);
        ctx.lineTo(px + 9, py + CELL - 9);
        ctx.stroke();
      }

      // Clausola del Decreto pulsante
      if (clause) {
        const cx = clause.x * CELL + CELL / 2;
        const cy = clause.y * CELL + CELL / 2;
        const glow = 10 + Math.sin(pulseT) * 3;
        ctx.save();
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = glow;
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.roundRect(clause.x * CELL + 4, clause.y * CELL + 4, CELL - 8, CELL - 8, 7);
        ctx.fill();
        ctx.restore();
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📜', cx, cy + 1);
      }

      // Coda + Testa Cat-Snake
      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        const px = seg.x * CELL;
        const py = seg.y * CELL;
        const pad = i === 0 ? 2 : 4;
        ctx.fillStyle = i === 0 ? agent.accentHex : `${agent.accentHex}aa`;
        ctx.beginPath();
        ctx.roundRect(px + pad, py + pad, CELL - pad * 2, CELL - pad * 2, i === 0 ? 8 : 6);
        ctx.fill();

        if (i === 0) {
          // Scudo viola di Morgatta
          if (shieldLeft > 0) {
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(px + 1, py + 1, CELL - 2, CELL - 2, 9);
            ctx.stroke();
          }
          // Occhi luminosi orientati
          ctx.fillStyle = '#0f172a';
          const ex = dir.x * 4;
          const ey = dir.y * 4;
          if (dir.x !== 0) {
            ctx.fillRect(px + 13 + ex, py + 8, 4, 4);
            ctx.fillRect(px + 13 + ex, py + 18, 4, 4);
          } else {
            ctx.fillRect(px + 8, py + 13 + ey, 4, 4);
            ctx.fillRect(px + 18, py + 13 + ey, 4, 4);
          }
        }
      }
    }

    function finishTurn(cleared) {
      finished = true;
      cleanupTurn();

      const dmg = cleared ? 25 : Math.min(20, eaten * 5);
      decreeHp = Math.max(0, decreeHp - dmg);
      usedAgents[agent.id] = cleared ? 'ok' : 'hit';

      const turnPts = Math.round((eaten * 24 + (cleared ? 50 : 0)) * agent.scoreMultiplier);
      if (!state.devMode) {
        state.score += turnPts;
        updateHUD();
      }

      if (cleared) {
        showToast(`✅ ${agent.name} infligge -${dmg} HP al Decreto! (+${turnPts} pt)`, 'emerald');
      } else {
        wrapEl.classList.add('shake');
        showToast(`💥 ${agent.name} stordito! Danno parziale: -${dmg} HP`, 'red');
      }

      phase++;
      state.activeSubTimer = setTimeout(renderTurnPicker, 850);
    }

    function step() {
      if (finished || state.paused) return;
      if (!started) {
        draw();
        return;
      }

      if (dirQueue.length) dir = dirQueue.shift();

      let nx = snake[0].x + dir.x;
      let ny = snake[0].y + dir.y;

      // Muri esterni
      if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID) {
        if (power.wrapWalls) {
          nx = (nx + GRID) % GRID;
          ny = (ny + GRID) % GRID;
        } else {
          finishTurn(false);
          return;
        }
      }

      // Collisione con timbro rosso
      const obsIdx = obstacles.findIndex(o => o.x === nx && o.y === ny);
      if (obsIdx !== -1) {
        if (shieldLeft > 0) {
          shieldLeft--;
          obstacles.splice(obsIdx, 1);
          showToast('😈 SOFFIO SCUDO! Timbro polverizzato!', 'gold');
          if (shieldEl) shieldEl.textContent = `HP Boss: ${decreeHp}`;
        } else {
          finishTurn(false);
          return;
        }
      }

      // Collisione con propria coda
      if (snake.some((s, i) => i > 0 && s.x === nx && s.y === ny)) {
        finishTurn(false);
        return;
      }

      snake.unshift({ x: nx, y: ny });

      if (clause && nx === clause.x && ny === clause.y) {
        eaten++;
        if (eatenEl) eatenEl.textContent = `${eaten}/${TARGET}`;
        if (eaten >= TARGET) {
          draw();
          finishTurn(true);
          return;
        }
        // Nella Fase 4, Trumper sposta 1 timbro ad ogni clausola distrutta!
        if (movingObstacles && obstacles.length) {
          obstacles.shift();
          obstacles.push(randomFreeCell(true));
        }
        clause = randomFreeCell(false);
      } else {
        snake.pop();
      }

      draw();
    }

    draw();
    // Auto-avvio morbido dopo 2.2s se il giocatore non tocca ancora nulla
    state.activeSubTimer = setTimeout(() => {
      if (!started && !finished && !state.paused) {
        started = true;
        if (overlayEl) overlayEl.style.opacity = '0';
      }
    }, 2200);

    state.activeTimer = setInterval(step, power.stepMs);
  }

  renderTurnPicker();
}
