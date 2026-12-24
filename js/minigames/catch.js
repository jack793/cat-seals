/*************************************************************************
 * STAGE 3 — IMBOSCATA IN PALESTRA USA (Pizza Defender: caduta dall'alto)
 *************************************************************************/
function runCatchGame(stage, agent, onFinish) {
  const TOTAL_TIME = 16 + (agent.id === 'morga' ? 3 : 0);
  let timeLeft = TOTAL_TIME;
  let caught = 0;
  let pizzaHits = 0;
  let kibbleHits = 0;
  let combo = 0;
  let maxCombo = 0;
  let rawPts = 0;
  let finished = false;

  // Forza aumenta i punti per colpo; Carisma rallenta leggermente la caduta
  const hitValue = 18 + agent.stats.force * 4;       // 26 (Gigio) .. 38 (Sami)
  const goldValue = 55;
  const speedScale = 1.15 - agent.stats.charisma * 0.06; // 1.03 (Sami) .. 0.85 (Morga)

  const items = [];
  let lastTime = null;
  let spawnAccum = 0;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-2.5 pop-in">
      <!-- Barra Agente + Punteggio + Timer -->
      <div class="flex items-center justify-between bg-cardDark border ${agent.borderClass} rounded-2xl px-3.5 py-2">
        <div class="flex items-center gap-2 min-w-0">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div class="min-w-0">
            <div class="text-xs font-bold text-white truncate">${agent.name} • Difesa Pizza</div>
            <div id="c-wave" class="text-[10px] font-mono text-emerald-300/90 uppercase">🇺🇸 PALESTRA USA • ONDATA 1</div>
          </div>
        </div>
        <div class="flex items-center gap-3 font-mono font-extrabold shrink-0">
          <div class="text-right">
            <div id="c-pts" class="text-tacticalGold text-sm">+0 pt</div>
            <div id="c-caught" class="text-[10px] text-slate-400">🍍 0</div>
          </div>
          <span id="c-time" class="text-emerald-400 text-lg w-9 text-right">${timeLeft}s</span>
        </div>
      </div>

      <!-- Legenda compatta + Combo -->
      <div class="flex items-center justify-between px-1 font-mono text-[10px]">
        <div class="flex items-center gap-2 text-slate-400">
          <span class="text-emerald-300 font-bold">🍍 +${hitValue}</span>
          <span class="text-amber-300 font-bold">👑 +${goldValue}</span>
          <span class="text-red-400 font-bold">🥩 -35</span>
          <span class="text-rose-400 font-bold">🍕 -30</span>
        </div>
        <span id="c-combo" class="opacity-0 transition-opacity px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/60 text-amber-300 font-black">
          🔥 ×3
        </span>
      </div>

      <!-- Arena Palestra USA (verticale/portrait su mobile, più larga/landscape su desktop) -->
      <div id="catch-arena" class="w-full h-[440px] sm:h-[410px] md:h-[340px] bg-gradient-to-b from-slate-950 via-slate-900 to-amber-950/35 border-2 border-emerald-500/35 rounded-3xl relative overflow-hidden shadow-2xl select-none transition-colors">
        <!-- Linee campo palestra stilizzate -->
        <div class="absolute inset-0 bg-[linear-gradient(rgba(245,158,11,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(245,158,11,0.05)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none"></div>
        <div class="absolute top-2 inset-x-0 text-center font-mono text-[9px] text-slate-500 uppercase tracking-widest pointer-events-none">
          ⚠️ ZONA LANCIO — FERMA GLI ANANAS PRIMA DELLA PIZZA!
        </div>

        <!-- Layer oggetti in caduta -->
        <div id="catch-items" class="absolute inset-0"></div>

        <!-- Layer popup flottanti -->
        <div id="catch-fx" class="absolute inset-0 pointer-events-none z-20"></div>

        <!-- Pizza di Brina da proteggere in fondo -->
        <div id="catch-pizza-zone" class="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-amber-950/90 via-slate-950/80 to-transparent border-t-2 border-dashed border-amber-400/50 flex flex-col items-center justify-center pointer-events-none z-10 transition-colors">
          <div class="flex items-center gap-3 text-3xl leading-none drop-shadow-[0_0_10px_rgba(245,158,11,0.45)]">
            <span>🍕</span><span class="text-4xl">🍕</span><span>🍕</span>
          </div>
          <div class="font-mono text-[9px] font-bold text-amber-200/90 uppercase tracking-widest mt-0.5">
            PIZZA MARGHERITA DI BRINA • DIFENDILA!
          </div>
        </div>
      </div>
    </div>
  `;

  const arena = document.getElementById('catch-arena');
  const itemsLayer = document.getElementById('catch-items');
  const fxLayer = document.getElementById('catch-fx');
  const pizzaZone = document.getElementById('catch-pizza-zone');
  const timeEl = document.getElementById('c-time');
  const ptsEl = document.getElementById('c-pts');
  const caughtEl = document.getElementById('c-caught');
  const comboEl = document.getElementById('c-combo');
  const waveEl = document.getElementById('c-wave');

  function updateHud() {
    ptsEl.textContent = `${rawPts >= 0 ? '+' : ''}${rawPts} pt`;
    ptsEl.className = `text-sm ${rawPts < 0 ? 'text-red-400' : 'text-tacticalGold'}`;
    caughtEl.textContent = `🍍 ${caught}`;
    if (combo >= 3) {
      comboEl.textContent = `🔥 COMBO ×${combo}`;
      comboEl.classList.remove('opacity-0');
    } else {
      comboEl.classList.add('opacity-0');
    }
    const elapsed = TOTAL_TIME - timeLeft;
    if (elapsed >= TOTAL_TIME * 0.65) {
      waveEl.textContent = '🔥 PIOGGIA FINALE • MASSIMA ALLERTA!';
      waveEl.className = 'text-[10px] font-mono text-red-400 font-bold uppercase';
    } else if (elapsed >= TOTAL_TIME * 0.3) {
      waveEl.textContent = '⚡ ONDATA 2 • CADUTA RAPIDA!';
      waveEl.className = 'text-[10px] font-mono text-amber-300 uppercase';
    }
  }

  function spawnPopup(xPct, yPx, text, tone) {
    const pop = document.createElement('div');
    const color = tone === 'gold'
      ? 'text-amber-300 drop-shadow-[0_0_10px_rgba(245,158,11,0.9)]'
      : tone === 'emerald'
        ? 'text-emerald-300 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]'
        : 'text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.95)]';
    pop.className = `float-pop absolute font-mono font-black text-sm uppercase whitespace-nowrap ${color}`;
    pop.style.left = `${Math.max(16, Math.min(84, xPct))}%`;
    pop.style.top = `${Math.max(24, yPx)}px`;
    pop.textContent = text;
    fxLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 750);
  }

  function flashArena(tone) {
    const cls = tone === 'red' ? 'border-red-500' : 'border-amber-400';
    arena.classList.remove('border-emerald-500/35', 'border-red-500', 'border-amber-400', 'shake');
    void arena.offsetWidth;
    arena.classList.add(cls);
    if (tone === 'red') arena.classList.add('shake');
    setTimeout(() => {
      arena.classList.remove(cls);
      arena.classList.add('border-emerald-500/35');
    }, 240);
  }

  function spawnFallingItem() {
    const elapsedRatio = (TOTAL_TIME - timeLeft) / TOTAL_TIME; // 0 .. 1
    const roll = state.rng();
    let kind = 'pineapple';
    if (roll < 0.21) {
      kind = 'kibble';
    } else if (elapsedRatio > 0.25 && roll > 0.87) {
      kind = 'gold_pineapple';
    }

    const xPct = 10 + state.rng() * 80;
    // Compare all'improvviso nella fascia alta (tra 10px e 56px)
    const startY = 10 + state.rng() * 46;
    const baseFallSpeed = (125 + elapsedRatio * 85 + state.rng() * 35) * speedScale * getStagePaceMultiplier();
    const fallSpeed = kind === 'gold_pineapple' ? baseFallSpeed * 1.28 : baseFallSpeed;
    const driftAmp = (state.rng() - 0.5) * 26;
    const phase = state.rng() * Math.PI * 2;

    const btn = document.createElement('button');
    btn.type = 'button';
    if (kind === 'gold_pineapple') {
      btn.innerHTML = '<span class="relative">🍍<span class="absolute -top-2 -right-2 text-xs">👑</span></span>';
      btn.className = 'absolute -translate-x-1/2 text-3xl sm:text-4xl w-14 h-14 rounded-2xl bg-amber-500/25 border-2 border-amber-300 shadow-[0_0_18px_rgba(245,158,11,0.75)] flex items-center justify-center active:scale-75 pop-in cursor-pointer';
    } else if (kind === 'pineapple') {
      btn.textContent = '🍍';
      btn.className = 'absolute -translate-x-1/2 text-3xl sm:text-4xl w-14 h-14 rounded-2xl bg-slate-800/90 border-2 border-emerald-400/50 shadow-lg flex items-center justify-center active:scale-75 pop-in cursor-pointer';
    } else {
      btn.textContent = '🥩';
      btn.className = 'absolute -translate-x-1/2 text-3xl sm:text-4xl w-13 h-13 p-2 rounded-2xl bg-rose-950/80 border border-rose-500/50 shadow-lg flex items-center justify-center active:scale-75 pop-in cursor-pointer';
    }

    const item = {
      kind,
      xPct,
      y: startY,
      vy: fallSpeed,
      driftAmp,
      phase,
      age: 0,
      alive: true,
      el: btn
    };

    btn.style.left = `${xPct}%`;
    btn.style.top = `${startY}px`;

    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!item.alive || finished || state.paused) return;
      item.alive = false;
      btn.remove();

      if (kind === 'pineapple') {
        caught++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        rawPts += hitValue;
        haptic('hit');
        spawnPopup(item.xPct, item.y, `💥 +${hitValue}`, 'emerald');
      } else if (kind === 'gold_pineapple') {
        caught++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        rawPts += goldValue;
        haptic('hit');
        spawnPopup(item.xPct, item.y, `👑 SUPER +${goldValue}!`, 'gold');
        flashArena('gold');
      } else {
        kibbleHits++;
        combo = 0;
        rawPts -= 35;
        haptic('error');
        spawnPopup(item.xPct, item.y, '🥩 NO! -35', 'red');
        flashArena('red');
      }
      updateHud();
    });

    itemsLayer.appendChild(btn);
    items.push(item);
  }

  // Primo oggetto immediato così l'azione parte subito
  spawnFallingItem();

  function loop(now) {
    if (finished) return;
    if (lastTime === null) lastTime = now;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!state.paused) {
      const elapsedRatio = (TOTAL_TIME - timeLeft) / TOTAL_TIME;
      const spawnInterval = Math.max(0.38, 0.64 - elapsedRatio * 0.25);
      spawnAccum += dt;
      if (spawnAccum >= spawnInterval) {
        spawnAccum -= spawnInterval;
        spawnFallingItem();
      }

      const arenaH = arena.clientHeight || 360;
      const pizzaImpactY = arenaH - 68;

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        if (!it.alive) {
          items.splice(i, 1);
          continue;
        }
        it.age += dt;
        it.y += it.vy * dt;
        const wobbleX = Math.max(8, Math.min(92, it.xPct + Math.sin(it.age * 4 + it.phase) * (it.driftAmp * 0.12)));
        it.el.style.top = `${it.y}px`;
        it.el.style.left = `${wobbleX}%`;

        if (it.y >= pizzaImpactY) {
          it.alive = false;
          it.el.remove();
          items.splice(i, 1);

          if (it.kind === 'pineapple' || it.kind === 'gold_pineapple') {
            const pen = it.kind === 'gold_pineapple' ? 45 : 30;
            pizzaHits++;
            combo = 0;
            rawPts -= pen;
            haptic('error');
            spawnPopup(wobbleX, pizzaImpactY - 12, `🍕 SULLA PIZZA! -${pen}`, 'red');
            flashArena('red');
            pizzaZone.classList.add('bg-red-600/40');
            setTimeout(() => pizzaZone.classList.remove('bg-red-600/40'), 220);
            updateHud();
          }
        }
      }
    }

    state.activeRaf = requestAnimationFrame(loop);
  }
  state.activeRaf = requestAnimationFrame(loop);

  state.activeTimer = setInterval(() => {
    if (state.paused || finished) return;
    timeLeft--;
    timeEl.textContent = `${Math.max(0, timeLeft)}s`;
    if (timeLeft <= 4) {
      timeEl.classList.remove('text-emerald-400');
      timeEl.classList.add('text-red-400', 'animate-pulse');
    }
    updateHud();

    if (timeLeft <= 0) {
      finished = true;
      clearLoops();
      const finalRaw = Math.min(360, Math.max(0, rawPts));
      const victory = caught >= 8 && rawPts >= 120;
      if (victory && pizzaHits === 0 && typeof unlockPremietto === 'function') unlockPremietto('pizza_clean');
      const summary = `${agent.name} ha distrutto ${caught} ananas al volo (${pizzaHits} caduti sulla pizza, ${kibbleHits} croccantini colpiti, combo max ×${maxCombo})!`;
      onFinish(finalRaw, victory, summary);
    }
  }, 1000);
}
