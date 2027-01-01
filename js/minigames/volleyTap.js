/*************************************************************************
 * STAGE 2 — TURBOLENZA HAWAIANA (10 colpi vincenti • Zone simmetriche + Oro)
 *************************************************************************/
function runVolleyTapGame(stage, agent, onFinish) {
  const TARGET_HITS = 10;
  const PERFECT_PTS = 44;
  const GOOD_PTS = 30;
  const MISS_PENALTY = 50;
  // Bonus velocità: pieno entro 10s, cala fino a zero a 30s
  const TIME_BONUS_MAX = 150;
  const TIME_FAST = 10;
  const TIME_SLOW = 30;
  let elapsed = 0;

  let hits = 0;
  let perfects = 0;
  let misses = 0;
  let combo = 0;
  let maxCombo = 0;
  let stagePoints = 0;
  let finished = false;
  const hitHistory = []; // 'perfect' | 'good'

  // Cursore in percentuale [0 .. 100] del centro cursore
  let pos = 8;
  let dir = 1;
  let lastTime = null;

  // Zone simmetriche precise (Velocità allarga leggermente le zone)
  const goodWidth = 14 + agent.stats.speed * 2.2;   // 16.2% (Gigio) .. 25.0% (Niko)
  const goldWidth = 4.6 + agent.stats.speed * 0.7;  // 5.3% (Gigio)  .. 8.1% (Niko)
  let zoneCenter = 50;

  // Velocità base in % al secondo (delta-time: identica su 60Hz e 120Hz)
  const baseSpeedPct = (agent.id === 'gigio' ? 72 : 108 - agent.stats.speed * 5) * getStagePaceMultiplier();

  function pickNextZone() {
    const halfGood = goodWidth / 2;
    const minC = Math.max(18, halfGood + 6);
    const maxC = Math.min(82, 100 - halfGood - 6);
    // Evita che la zona resti identica al colpo precedente
    let nextC = minC + state.rng() * (maxC - minC);
    if (Math.abs(nextC - zoneCenter) < 12) {
      nextC = zoneCenter > 50 ? minC + state.rng() * 18 : maxC - state.rng() * 18;
    }
    zoneCenter = nextC;

    const goodEl = document.getElementById('vt-good-zone');
    const goldEl = document.getElementById('vt-gold-zone');
    const centerTickEl = document.getElementById('vt-center-tick');
    if (goodEl) {
      goodEl.style.left = `${zoneCenter - goodWidth / 2}%`;
      goodEl.style.width = `${goodWidth}%`;
    }
    if (goldEl) {
      goldEl.style.left = `${zoneCenter - goldWidth / 2}%`;
      goldEl.style.width = `${goldWidth}%`;
    }
    if (centerTickEl) {
      centerTickEl.style.left = `${zoneCenter}%`;
    }
  }

  function renderPips() {
    const pipsEl = document.getElementById('vt-pips');
    if (!pipsEl) return;
    pipsEl.innerHTML = Array.from({ length: TARGET_HITS }, (_, i) => {
      const res = hitHistory[i];
      if (res === 'perfect') {
        return `<span class="h-2.5 flex-1 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]"></span>`;
      }
      if (res === 'good') {
        return `<span class="h-2.5 flex-1 rounded-full bg-emerald-400 shadow-[0_0_6px_#10b981]"></span>`;
      }
      if (i === hits) {
        return `<span class="h-2.5 flex-1 rounded-full bg-slate-600 animate-pulse"></span>`;
      }
      return `<span class="h-2.5 flex-1 rounded-full bg-slate-800"></span>`;
    }).join('');
  }

  function updateHeaderStats() {
    const hitsEl = document.getElementById('vt-hits');
    const ptsEl = document.getElementById('vt-pts');
    const comboEl = document.getElementById('vt-combo');
    const speedTagEl = document.getElementById('vt-speed-tag');
    if (hitsEl) hitsEl.textContent = `${hits}/${TARGET_HITS}`;
    if (ptsEl) {
      ptsEl.textContent = `${stagePoints >= 0 ? '+' : ''}${stagePoints} pt`;
      ptsEl.className = `font-mono font-black text-sm ${stagePoints < 0 ? 'text-red-400' : 'text-tacticalGold'}`;
    }
    if (comboEl) {
      if (combo >= 2) {
        comboEl.textContent = `🔥 COMBO ×${combo}`;
        comboEl.classList.remove('opacity-0');
      } else {
        comboEl.classList.add('opacity-0');
      }
    }
    if (speedTagEl) {
      const lvl = hits >= 7 ? 'TURBOLENZA MAX ⚡' : hits >= 4 ? 'QUOTA CRITICA ✈️' : 'ROTTA ATLANTICA';
      speedTagEl.textContent = lvl;
    }
    renderPips();
  }

  function spawnFeedback(label, tone) {
    const arenaEl = document.getElementById('vt-arena');
    const fxLayer = document.getElementById('vt-fx');
    const targetEmoji = document.getElementById('vt-target-emoji');

    if (fxLayer) {
      const pop = document.createElement('div');
      const colorClass = tone === 'gold'
        ? 'text-amber-300 drop-shadow-[0_0_12px_rgba(245,158,11,0.9)]'
        : tone === 'emerald'
          ? 'text-emerald-300 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]'
          : 'text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.9)]';
      pop.className = `float-pop absolute left-1/2 top-1/2 font-mono font-black text-base sm:text-lg uppercase tracking-wider whitespace-nowrap pointer-events-none ${colorClass}`;
      pop.textContent = label;
      fxLayer.appendChild(pop);
      setTimeout(() => pop.remove(), 780);
    }

    if (targetEmoji) {
      targetEmoji.textContent = tone === 'gold' ? '🌟💥🏐' : tone === 'emerald' ? '💥🏐✈️' : '🍍😵🍕';
      targetEmoji.classList.remove('scale-125', 'scale-90');
      targetEmoji.classList.add(tone === 'red' ? 'scale-90' : 'scale-125');
      setTimeout(() => {
        if (targetEmoji) {
          targetEmoji.textContent = '🍕✈️🍍';
          targetEmoji.classList.remove('scale-125', 'scale-90');
        }
      }, 240);
    }

    if (arenaEl) {
      const flashBorder = tone === 'gold' ? 'border-amber-400' : tone === 'emerald' ? 'border-emerald-400' : 'border-red-500';
      arenaEl.classList.remove('border-slate-800', 'border-amber-400', 'border-emerald-400', 'border-red-500', 'shake');
      void arenaEl.offsetWidth;
      arenaEl.classList.add(flashBorder);
      if (tone === 'red' || tone === 'gold') arenaEl.classList.add('shake');
      setTimeout(() => {
        if (arenaEl) {
          arenaEl.classList.remove(flashBorder);
          arenaEl.classList.add('border-slate-800');
        }
      }, 260);
    }
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <!-- Barra Agente + Punteggio Live -->
      <div class="flex items-center justify-between bg-cardDark border ${agent.borderClass} rounded-2xl px-3.5 py-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div class="min-w-0">
            <div class="text-xs font-bold text-white truncate">${agent.name} a muro!</div>
            <div id="vt-speed-tag" class="text-[10px] font-mono text-emerald-300/90 uppercase">ROTTA ATLANTICA</div>
          </div>
        </div>
        <div class="text-right shrink-0">
          <div class="font-mono font-bold text-xs text-slate-300">Colpi <span id="vt-hits" class="text-emerald-400">0/${TARGET_HITS}</span></div>
          <div id="vt-pts" class="font-mono font-black text-sm text-tacticalGold">+0 pt</div>
          <div class="font-mono text-[10px] text-sky-300">⏱ <span id="vt-time">0.0s</span> • bonus <span id="vt-bonus">+${TIME_BONUS_MAX}</span></div>
        </div>
      </div>

      <!-- 10 tacche progresso colpi -->
      <div id="vt-pips" class="flex items-center gap-1 px-1"></div>

      <!-- Arena Volo + Pallavolo -->
      <div id="vt-arena" class="bg-cardDark border-2 border-slate-800 rounded-3xl p-4 sm:p-5 flex flex-col items-center gap-4 shadow-xl transition-colors relative overflow-hidden">
        <!-- Sfondo rete da volley + cielo -->
        <div class="w-full rounded-2xl bg-gradient-to-b from-slate-950 via-sky-950/50 to-slate-950 border border-slate-800/90 p-4 relative overflow-hidden flex flex-col items-center justify-center min-h-[118px]">
          <!-- Combo badge -->
          <div id="vt-combo" class="opacity-0 transition-opacity absolute top-2 right-2.5 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/60 font-mono text-[10px] font-black text-amber-300">
            🔥 COMBO ×2
          </div>
          <!-- Legenda punti -->
          <div class="absolute top-2 left-2.5 font-mono text-[9px] text-slate-400 flex items-center gap-2">
            <span class="text-amber-300 font-bold">★ +${PERFECT_PTS}</span>
            <span class="text-emerald-300 font-bold">● +${GOOD_PTS}</span>
            <span class="text-red-400 font-bold">✕ -${MISS_PENALTY}</span>
          </div>

          <!-- Icona azione volante -->
          <div id="vt-target-emoji" class="text-5xl transition-transform duration-150 select-none mt-2">🍕✈️🍍</div>

          <!-- Rete da pallavolo stilizzata -->
          <div class="w-full h-3 mt-3 border-t-2 border-dashed border-emerald-400/50 bg-[repeating-linear-gradient(90deg,rgba(16,185,129,0.18)_0px,rgba(16,185,129,0.18)_1px,transparent_1px,transparent_10px)]"></div>

          <!-- Layer popup flottanti -->
          <div id="vt-fx" class="absolute inset-0 pointer-events-none"></div>
        </div>

        <!-- Barra di timing simmetrica con centro dorato perfetto -->
        <div class="w-full space-y-1.5">
          <div class="w-full h-12 bg-slate-950 rounded-2xl border-2 border-slate-700 relative overflow-hidden shadow-inner">
            <!-- Tacche di riferimento simmetriche -->
            <div class="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(148,163,184,0.08)_0px,rgba(148,163,184,0.08)_1px,transparent_1px,transparent_10%)] pointer-events-none"></div>

            <!-- Zona Verde Simmetrica (BUONO) -->
            <div id="vt-good-zone" class="h-full bg-emerald-500/35 border-x-2 border-emerald-400 absolute top-0 transition-all duration-150"></div>

            <!-- Zona Dorata Centrale (PERFETTO) -->
            <div id="vt-gold-zone" class="h-full bg-gradient-to-b from-amber-300/85 via-amber-400/75 to-amber-500/85 border-x border-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.75)] absolute top-0 transition-all duration-150 flex items-center justify-center">
              <span class="font-mono text-[10px] font-black text-slate-950 select-none">★</span>
            </div>

            <!-- Linea centro esatto -->
            <div id="vt-center-tick" class="w-0.5 h-full bg-white/70 absolute top-0 -translate-x-1/2 pointer-events-none"></div>

            <!-- Cursore laser mobile -->
            <div id="vt-cursor" class="w-2.5 h-full bg-white rounded-full shadow-[0_0_14px_#ffffff,0_0_24px_#38bdf8] absolute top-0 -translate-x-1/2 pointer-events-none"></div>
          </div>

          <div class="flex items-center justify-between font-mono text-[10px] text-slate-400 px-1">
            <span>Centra la zona <strong class="text-amber-300">★ ORO</strong> o <strong class="text-emerald-300">VERDE</strong></span>
            <span>Miss: <strong class="text-red-400">-${MISS_PENALTY} pt</strong></span>
          </div>
        </div>

        <!-- Bottone schiacciata -->
        <button id="vt-btn" class="w-full py-5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:from-emerald-400 hover:to-amber-300 active:scale-95 transition text-slate-950 font-mono font-black text-lg uppercase tracking-widest shadow-lg shadow-emerald-500/20 select-none">
          🏐 MURATA / SCHIACCIA!
        </button>
      </div>
    </div>
  `;

  pickNextZone();
  updateHeaderStats();
  const cursorEl = document.getElementById('vt-cursor');
  cursorEl.style.left = `${pos}%`;
  const timeEl = document.getElementById('vt-time');
  const bonusEl = document.getElementById('vt-bonus');

  function getTimeBonus() {
    const ratio = (TIME_SLOW - elapsed) / (TIME_SLOW - TIME_FAST);
    return Math.round(TIME_BONUS_MAX * Math.max(0, Math.min(1, ratio)));
  }

  function loop(now) {
    if (finished) return;
    if (lastTime === null) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!state.paused) {
      // Accelera progressivamente colpo dopo colpo
      const speedPct = baseSpeedPct + hits * 11;
      pos += dir * speedPct * dt;
      if (pos >= 97) { pos = 97; dir = -1; }
      if (pos <= 3) { pos = 3; dir = 1; }
      cursorEl.style.left = `${pos}%`;

      elapsed += dt;
      if (timeEl) timeEl.textContent = `${elapsed.toFixed(1)}s`;
      if (bonusEl) bonusEl.textContent = `+${getTimeBonus()}`;
    }
    state.activeRaf = requestAnimationFrame(loop);
  }
  state.activeRaf = requestAnimationFrame(loop);

  function handleStrike(e) {
    if (e) e.preventDefault();
    if (finished || state.paused) return;

    const dist = Math.abs(pos - zoneCenter);
    const halfGold = goldWidth / 2 + 0.8;
    const halfGood = goodWidth / 2 + 1.2;

    if (dist <= halfGold) {
      hits++;
      perfects++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      stagePoints += PERFECT_PTS;
      hitHistory.push('perfect');
      haptic('hit');
      spawnFeedback(`⭐ PERFETTO! +${PERFECT_PTS}`, 'gold');
      if (hits < TARGET_HITS) pickNextZone();
    } else if (dist <= halfGood) {
      hits++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      stagePoints += GOOD_PTS;
      hitHistory.push('good');
      haptic('hit');
      spawnFeedback(`🔥 ACE! +${GOOD_PTS}`, 'emerald');
      if (hits < TARGET_HITS) pickNextZone();
    } else {
      misses++;
      combo = 0;
      stagePoints -= MISS_PENALTY;
      haptic('error');
      spawnFeedback(`💥 FUORI! -${MISS_PENALTY}`, 'red');
    }

    updateHeaderStats();

    if (hits >= TARGET_HITS) {
      finished = true;
      clearLoops();
      if (perfects >= 8 && typeof unlockPremietto === 'function') unlockPremietto('volley_gold_5');
      if (misses === 0 && typeof unlockPremietto === 'function') unlockPremietto('volley_zero_miss');
      const victory = stagePoints >= 100;
      const timeBonus = victory ? getTimeBonus() : 0;
      const finalRaw = Math.max(0, stagePoints) + timeBonus;
      const summary = `${agent.name} ha chiuso ${TARGET_HITS} murate in ${elapsed.toFixed(1)}s (${perfects} ★ Perfette, ${misses} errori, combo max ×${maxCombo}, bonus velocità +${timeBonus} pt)!`;
      state.activeSubTimer = setTimeout(() => {
        onFinish(finalRaw, victory, summary);
      }, 420);
    }
  }

  const strikeBtn = document.getElementById('vt-btn');
  strikeBtn.addEventListener('pointerdown', handleStrike);
}
