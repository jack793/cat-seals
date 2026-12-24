/*************************************************************************
 * STAGE 4 — IL GRANDE BLOCCO DI BRINA (Sequenza di Persuasione Felina)
 *************************************************************************/
function runQteGame(stage, agent, onFinish) {
  const MOVES = [
    {
      id: 'hiss',
      icon: '😈',
      label: 'SOFFIA',
      btnClass: 'from-purple-600 to-fuchsia-600 border-purple-400/70 shadow-purple-600/25',
      pillClass: 'bg-purple-500/25 border-purple-400 text-purple-200'
    },
    {
      id: 'eyes',
      icon: '🥺',
      label: 'OCCHIONI',
      btnClass: 'from-sky-500 to-cyan-600 border-sky-300/70 shadow-sky-500/25',
      pillClass: 'bg-sky-500/25 border-sky-400 text-sky-200'
    },
    {
      id: 'paw',
      icon: '🐾',
      label: 'ZAMPATA',
      btnClass: 'from-emerald-500 to-teal-600 border-emerald-300/70 shadow-emerald-500/25',
      pillClass: 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
    },
    {
      id: 'meow',
      icon: '🙀',
      label: 'MIAGOLA',
      btnClass: 'from-amber-500 to-orange-500 border-amber-300/70 shadow-amber-500/25',
      pillClass: 'bg-amber-500/25 border-amber-400 text-amber-200'
    }
  ];

  const WAVE_LENGTHS = [3, 4, 5, 6, 7]; // 5 ondate crescenti (25 mosse totali)
  const MOVE_PTS = 13;
  const WAVE_BONUS = 32;
  const ERR_PENALTY = 30;

  let waveIdx = 0;
  let seq = [];
  let seqPos = 0;
  let danger = 20; // 0 = fetta lontana, 100 = Brina morde!
  let stagePoints = 0;
  let combo = 0;
  let maxCombo = 0;
  let errors = 0;
  let finished = false;
  let lastTime = null;
  let buttonOrder = [0, 1, 2, 3];

  // Carisma/Soffio frena la mano di Brina e aumenta la spinta indietro
  const gigioSlow = agent.id === 'gigio' ? 0.84 : 1.0;
  const baseAdvanceRate = (13.0 - agent.stats.charisma * 0.75) * gigioSlow * getStagePaceMultiplier(); // %/sec
  const movePushBack = 2.4 + agent.stats.charisma * 0.45;
  const wavePushBack = 10 + agent.stats.charisma * 1.8;

  function generateWave(len) {
    const out = [];
    for (let i = 0; i < len; i++) {
      let pick = Math.floor(state.rng() * MOVES.length);
      // Evita 3 mosse identiche di fila
      if (i >= 2 && out[i - 1] === pick && out[i - 2] === pick) {
        pick = (pick + 1 + Math.floor(state.rng() * 3)) % MOVES.length;
      }
      out.push(pick);
    }
    return out;
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-2.5 pop-in">
      <!-- Barra Agente + Ondata + Punti -->
      <div class="flex items-center justify-between bg-cardDark border ${agent.borderClass} rounded-2xl px-3.5 py-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div class="min-w-0">
            <div class="text-xs font-bold text-white truncate">${agent.name} • Persuasione</div>
            <div class="text-[10px] font-mono text-purple-300 uppercase">Ondata <span id="qte-wave">1/${WAVE_LENGTHS.length}</span></div>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div id="qte-pts" class="font-mono font-black text-sm text-tacticalGold">+0 pt</div>
          <div id="qte-combo" class="font-mono text-[10px] text-amber-300 opacity-0 transition-opacity font-bold">🔥 ×3</div>
        </div>
      </div>

      <!-- Arena Pizzeria: Fetta che si avvicina a Brina -->
      <div id="qte-arena" class="bg-cardDark border-2 border-red-500/35 rounded-3xl p-4 shadow-xl flex flex-col gap-3.5 transition-colors relative overflow-hidden">
        <!-- Scena distanza fetta-bocca -->
        <div class="bg-slate-950/90 border border-slate-800 rounded-2xl p-3 relative overflow-hidden">
          <div class="flex items-center justify-between font-mono text-[9px] uppercase mb-2">
            <span class="text-red-300 font-bold">⚠️ DISTANZA MORSO</span>
            <span id="qte-danger-pct" class="text-amber-300 font-extrabold">18%</span>
          </div>

          <!-- Binario Brina <- Fetta -->
          <div class="relative h-12 flex items-center">
            <!-- Barra rossa pericolo sotto -->
            <div class="w-full h-3 bg-slate-900 rounded-full border border-slate-700 overflow-hidden">
              <div id="qte-danger-bar" class="h-full bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 transition-all duration-75" style="width:18%"></div>
            </div>

            <!-- Brina a sinistra -->
            <div id="qte-brina" class="absolute left-0 -top-0.5 w-11 h-11 rounded-xl bg-red-950/90 border-2 border-red-500/70 flex items-center justify-center text-2xl shadow-lg select-none">
              😱
            </div>

            <!-- Fetta di pizza hawaiana che avanza verso sinistra -->
            <div id="qte-slice" class="absolute -top-0.5 -translate-x-1/2 w-11 h-11 rounded-xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-2xl shadow-[0_0_14px_rgba(245,158,11,0.5)] select-none" style="left:82%">
              🍕
            </div>
          </div>

          <div class="text-center font-mono text-[9px] text-slate-400 mt-1">
            Replica la sequenza di mosse feline per respingere la fetta!
          </div>

          <!-- Layer popup flottanti -->
          <div id="qte-fx" class="absolute inset-0 pointer-events-none"></div>
        </div>

        <!-- Sequenza tattica corrente da replicare -->
        <div class="bg-slate-900/90 border border-slate-800 rounded-2xl p-3">
          <div class="flex items-center justify-between font-mono text-[10px] mb-2">
            <span class="text-slate-300 font-bold uppercase">Sequenza Tattica</span>
            <span id="qte-step-label" class="text-emerald-300 font-bold">0/3</span>
          </div>
          <div id="qte-seq-row" class="flex items-center justify-center gap-1.5 flex-wrap min-h-[48px]"></div>
        </div>

        <!-- Griglia 2x2 Mosse Feline (si rimescola dall'Ondata 3!) -->
        <div id="qte-moves-grid" class="grid grid-cols-2 gap-2.5"></div>
      </div>
    </div>
  `;

  const arenaEl = document.getElementById('qte-arena');
  const waveEl = document.getElementById('qte-wave');
  const ptsEl = document.getElementById('qte-pts');
  const comboEl = document.getElementById('qte-combo');
  const dangerPctEl = document.getElementById('qte-danger-pct');
  const dangerBarEl = document.getElementById('qte-danger-bar');
  const sliceEl = document.getElementById('qte-slice');
  const brinaEl = document.getElementById('qte-brina');
  const seqRowEl = document.getElementById('qte-seq-row');
  const stepLabelEl = document.getElementById('qte-step-label');
  const movesGridEl = document.getElementById('qte-moves-grid');
  const fxLayer = document.getElementById('qte-fx');

  function renderSequence() {
    waveEl.textContent = `${waveIdx + 1}/${WAVE_LENGTHS.length}`;
    stepLabelEl.textContent = `${seqPos}/${seq.length}`;
    seqRowEl.innerHTML = seq.map((moveId, idx) => {
      const m = MOVES[moveId];
      if (idx < seqPos) {
        return `
          <div class="w-10 h-11 rounded-xl bg-emerald-500/20 border-2 border-emerald-400 flex flex-col items-center justify-center opacity-60 scale-90 transition">
            <span class="text-base leading-none">✅</span>
          </div>
        `;
      }
      if (idx === seqPos) {
        return `
          <div class="w-11 h-12 rounded-xl border-2 ${m.pillClass} flex flex-col items-center justify-center scale-110 shadow-[0_0_14px_rgba(255,255,255,0.25)] ring-2 ring-white/70 transition">
            <span class="text-xl leading-none">${m.icon}</span>
            <span class="font-mono text-[7px] font-black uppercase mt-0.5">${m.label.slice(0, 4)}</span>
          </div>
        `;
      }
      return `
        <div class="w-10 h-11 rounded-xl bg-slate-950/90 border border-slate-700 flex flex-col items-center justify-center opacity-75">
          <span class="text-lg leading-none">${m.icon}</span>
        </div>
      `;
    }).join('');
  }

  function updateHud() {
    ptsEl.textContent = `${stagePoints >= 0 ? '+' : ''}${stagePoints} pt`;
    ptsEl.className = `font-mono font-black text-sm ${stagePoints < 0 ? 'text-red-400' : 'text-tacticalGold'}`;
    if (combo >= 3) {
      comboEl.textContent = `🔥 COMBO ×${combo}`;
      comboEl.classList.remove('opacity-0');
    } else {
      comboEl.classList.add('opacity-0');
    }

    const clamped = Math.max(0, Math.min(100, danger));
    dangerPctEl.textContent = `${Math.round(clamped)}%`;
    dangerPctEl.className = clamped >= 75 ? 'text-red-400 font-extrabold animate-pulse' : 'text-amber-300 font-extrabold';
    dangerBarEl.style.width = `${clamped}%`;
    // 0% danger -> fetta a destra (90%), 100% danger -> fetta su Brina (14%)
    const sliceLeft = 90 - (clamped / 100) * 76;
    sliceEl.style.left = `${sliceLeft}%`;
    brinaEl.textContent = clamped >= 75 ? '😫' : clamped >= 45 ? '😱' : '😳';
  }

  function spawnPopup(text, tone) {
    const pop = document.createElement('div');
    const cls = tone === 'gold'
      ? 'text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.9)]'
      : tone === 'emerald'
        ? 'text-emerald-300 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]'
        : 'text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.95)]';
    pop.className = `float-pop absolute left-1/2 top-1/2 font-mono font-black text-sm uppercase whitespace-nowrap ${cls}`;
    pop.textContent = text;
    fxLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 750);
  }

  function flashArena(tone) {
    const cls = tone === 'red' ? 'border-red-500' : tone === 'gold' ? 'border-amber-400' : 'border-emerald-400';
    arenaEl.classList.remove('border-red-500/35', 'border-red-500', 'border-amber-400', 'border-emerald-400', 'shake');
    void arenaEl.offsetWidth;
    arenaEl.classList.add(cls);
    if (tone === 'red' || tone === 'gold') arenaEl.classList.add('shake');
    setTimeout(() => {
      arenaEl.classList.remove(cls);
      arenaEl.classList.add('border-red-500/35');
    }, 220);
  }

  function shuffleButtons() {
    buttonOrder = [0, 1, 2, 3];
    for (let i = buttonOrder.length - 1; i > 0; i--) {
      const j = Math.floor(state.rng() * (i + 1));
      [buttonOrder[i], buttonOrder[j]] = [buttonOrder[j], buttonOrder[i]];
    }
  }

  function renderMoveButtons() {
    movesGridEl.innerHTML = buttonOrder.map(moveIdx => {
      const m = MOVES[moveIdx];
      return `
        <button data-qte-move="${moveIdx}" type="button" class="py-4 px-3 rounded-2xl bg-gradient-to-br ${m.btnClass} border-2 active:scale-95 transition text-white shadow-lg flex flex-col items-center justify-center gap-1 select-none">
          <span class="text-2xl sm:text-3xl leading-none">${m.icon}</span>
          <span class="font-mono font-black text-xs uppercase tracking-wider">${m.label}</span>
        </button>
      `;
    }).join('');

    movesGridEl.querySelectorAll('[data-qte-move]').forEach(btn => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        handleMovePress(Number(btn.dataset.qteMove));
      });
    });
  }

  function startWave() {
    seq = generateWave(WAVE_LENGTHS[waveIdx]);
    seqPos = 0;
    if (waveIdx >= 3) {
      shuffleButtons();
      spawnPopup('🔀 TASTI MESCOLATI!', 'gold');
    }
    renderMoveButtons();
    renderSequence();
  }

  startWave();
  updateHud();

  function loop(now) {
    if (finished) return;
    if (lastTime === null) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!state.paused) {
      const rate = baseAdvanceRate + waveIdx * 1.6;
      danger += rate * dt;
      updateHud();

      if (danger >= 100) {
        finished = true;
        clearLoops();
        const failPts = Math.max(0, Math.round(stagePoints * 0.5));
        onFinish(failPts, false, `Brina ha dato un micro-morso alla Hawaiian Special (ondata ${waveIdx + 1}/${WAVE_LENGTHS.length}, ${errors} errori)!`);
        return;
      }
    }

    state.activeRaf = requestAnimationFrame(loop);
  }
  state.activeRaf = requestAnimationFrame(loop);

  function handleMovePress(pressed) {
    if (finished || state.paused) return;

    const expected = seq[seqPos];

    if (pressed === expected) {
      seqPos++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      if (maxCombo >= 15 && typeof unlockPremietto === 'function') unlockPremietto('qte_combo_10');
      stagePoints += MOVE_PTS;
      danger = Math.max(6, danger - movePushBack);

      if (seqPos >= seq.length) {
        stagePoints += WAVE_BONUS;
        danger = Math.max(6, danger - wavePushBack);
        haptic('hit');
        spawnPopup(`🌟 ONDATA ${waveIdx + 1} RESPINTA! +${WAVE_BONUS}`, 'gold');
        flashArena('gold');
        waveIdx++;

        if (waveIdx >= WAVE_LENGTHS.length) {
          finished = true;
          clearLoops();
          updateHud();
          const distBonus = Math.round((100 - danger) * 0.9);
          const finalRaw = Math.min(440, Math.max(120, stagePoints + distBonus));
          state.activeSubTimer = setTimeout(() => {
            onFinish(
              finalRaw,
              true,
              `${agent.name} ha respinto tutte e ${WAVE_LENGTHS.length} le ondate (combo max ×${maxCombo}, ${errors} errori)! La fetta è caduta a terra!`
            );
          }, 380);
          return;
        }
        startWave();
      } else {
        renderSequence();
      }
    } else {
      errors++;
      combo = 0;
      stagePoints -= ERR_PENALTY;
      danger = Math.min(99, danger + 11);
      haptic('error');
      spawnPopup(`💥 MOSSA SBAGLIATA! -${ERR_PENALTY}`, 'red');
      flashArena('red');
    }

    updateHud();
  }
}
