/*************************************************************************
 * RESOCONTO MISSIONE & BOSS SEGRETO (CAT-PRESIDENT TRUMPER)
 *************************************************************************/
function renderSummary() {
  clearLoops();
  const act = getCurrentAct();
  const unlockedSecret = state.score >= act.secretUnlockScore;
  state.inMission = unlockedSecret;
  const rank = typeof getRankForScore === 'function' ? getRankForScore(state.score) : 'Recluta';

  // Salva record e storico partita nel DB del CATpitano
  const save = loadSave();
  save.plays = (save.plays || 0) + 1;
  if (state.score > (save.bestScore || 0)) {
    save.bestScore = state.score;
    save.bestRank = rank;
  }
  writeSave(save);

  if (typeof dbRecordMatch === 'function') {
    dbRecordMatch({
      score: state.score,
      rank,
      seed: state.seedStr,
      bossCleared: false,
      stages: state.stageResults
    });
  }

  if (typeof unlockPremietto === 'function') {
    unlockPremietto('first_mission');
    if (state.score >= 1200) unlockPremietto('rank_agente');
    if (state.score >= 2000) unlockPremietto('legend_2000');
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <div class="bg-cardDark border ${unlockedSecret ? 'border-red-500/80 alarm-glow' : 'border-emerald-500/40'} rounded-3xl p-5 text-center shadow-2xl">
        <div class="text-xs font-mono text-slate-400 uppercase tracking-widest">Resoconto Missione</div>
        <h2 class="font-black text-2xl text-white mt-1">Grado: <span class="text-emerald-400">${rank}</span></h2>
        <div class="font-mono font-black text-5xl text-tacticalGold my-3">${state.score} <span class="text-base text-slate-400">pt</span></div>
        <div class="inline-block px-3 py-1 rounded-full bg-slate-900 border border-slate-700 font-mono text-xs text-slate-300 mb-4">
          CODICE MISSIONE: <strong class="text-white">${state.seedStr}</strong>
        </div>

        <!-- Riepilogo stage -->
        <div class="space-y-1.5 text-left mb-4">
          ${state.stageResults.map(r => `
            <div class="flex items-center justify-between bg-slate-900/70 rounded-xl px-3 py-2 text-xs">
              <span class="text-slate-300 truncate">${r.success ? '✅' : '💥'} ${r.stage} <span class="text-slate-500">(${r.agent})</span></span>
              <span class="font-mono font-bold text-tacticalGold ml-2">+${r.points}</span>
            </div>
          `).join('')}
        </div>

        ${unlockedSecret ? `
          <div class="bg-red-500/15 border-2 border-red-500/70 rounded-2xl p-3.5 mb-4">
            <div class="font-mono font-black text-xs text-red-400 uppercase tracking-widest animate-pulse">
              🚨 SEGNALE INTERCETTATO - CASA BIANCA!
            </div>
            <p class="text-xs text-red-100 mt-1">
              La squadra è abbastanza esperta: è stato intercettato un decreto presidenziale top secret!
            </p>
          </div>
          <button id="btn-secret-boss" class="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-mono font-black text-sm uppercase tracking-wider shadow-lg">
            🔥 Avvia Missione Segreta (Stage 5)
          </button>
        ` : `
          <div class="bg-slate-900/70 border border-slate-700 rounded-2xl p-3.5 mb-4 text-xs text-slate-300">
            Raggiungi almeno <strong class="text-amber-300">${act.secretUnlockScore} punti</strong> per ottenere l'autorizzazione di livello massimo... gira voce che ci sia un segnale segreto dalla Casa Bianca 👀
          </div>
          <button id="btn-replay" class="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-extrabold text-sm uppercase">
            🔁 Rigioca con altro Seed
          </button>
        `}
      </div>
    </div>
  `;

  if (unlockedSecret) {
    document.getElementById('btn-secret-boss').addEventListener('click', () => renderStory('boss', renderSecretBoss));
  } else {
    document.getElementById('btn-replay').addEventListener('click', () => startNewMission('act1'));
  }
}

// Lo Stage 5 (renderSecretBoss) è implementato in js/minigames/bossCannon.js

function launchVictoryFireworks() {
  const old = document.getElementById('victory-party-canvas');
  if (old) old.remove();

  const canvas = document.createElement('canvas');
  canvas.id = 'victory-party-canvas';
  canvas.className = 'fixed inset-0 z-40 pointer-events-none';
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const colors = ['#10b981', '#f59e0b', '#38bdf8', '#a855f7', '#e11d48', '#fde047', '#ffffff'];
  const pieces = [];

  function spawnBurst(cx, cy, count = 42) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 260;
      pieces.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.6 + Math.random() * 1.4,
        maxLife: 3.0
      });
    }
  }

  // Esplosioni iniziali + pioggia di coriandoli
  spawnBurst(canvas.width * 0.25, canvas.height * 0.3, 45);
  spawnBurst(canvas.width * 0.75, canvas.height * 0.3, 45);
  spawnBurst(canvas.width * 0.5, canvas.height * 0.22, 60);

  let elapsed = 0;
  let burstTimer = 0.7;
  let last = null;

  function anim(now) {
    if (!document.body.contains(canvas)) return;
    if (last === null) last = now;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    elapsed += dt;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (elapsed < 4.5) {
      burstTimer -= dt;
      if (burstTimer <= 0) {
        burstTimer = 0.85;
        spawnBurst(
          canvas.width * (0.2 + Math.random() * 0.6),
          canvas.height * (0.18 + Math.random() * 0.3),
          36
        );
      }
    }

    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.life -= dt;
      if (p.life <= 0) { pieces.splice(i, 1); continue; }
      p.vy += 260 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      ctx.save();
      ctx.globalAlpha = Math.min(1, p.life / 0.8);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }

    if (elapsed < 6.5 || pieces.length > 0) {
      state.activeRaf = requestAnimationFrame(anim);
    } else {
      canvas.remove();
    }
  }

  state.activeRaf = requestAnimationFrame(anim);
}

function renderBossEnding(victory, skipEndingStory = false) {
  clearLoops();
  const oldParty = document.getElementById('victory-party-canvas');
  if (oldParty) oldParty.remove();
  state.inMission = false;

  // Alla vittoria mostra prima il Fumetto Finale Glorioso (con 1-Win.png e auguri a Brina!)
  if (victory && !skipEndingStory && typeof STORY_SCENES !== 'undefined' && STORY_SCENES.ending) {
    haptic('victory');
    renderStory('ending', () => renderBossEnding(true, true));
    return;
  }

  if (victory) {
    haptic('victory');
  } else {
    haptic('error');
  }

  if (!state.devMode) {
    const save = loadSave();
    if (victory) {
      save.secretCleared = true;
      if (state.score > (save.bestScore || 0)) {
        save.bestScore = state.score;
        save.bestRank = 'Leggenda Supremo';
      }
      writeSave(save);
      if (typeof unlockPremietto === 'function') unlockPremietto('boss_cleared');
    }
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col items-center justify-center pop-in relative z-10">
      <div class="w-full bg-cardDark border-2 ${victory ? 'border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.35)]' : 'border-red-500'} rounded-3xl p-6 text-center shadow-2xl">
        ${state.devMode ? `<div class="inline-block px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/50 font-mono text-[10px] font-extrabold text-amber-300 uppercase mb-2">🛠️ TEST SANDBOX • NON SALVATO</div>` : ''}
        <div class="text-6xl mb-3">${victory ? '🎉🏆🎉' : '😿'}</div>
        <h2 class="font-mono font-black text-2xl ${victory ? 'text-amber-300' : 'text-red-400'} uppercase">
          ${victory ? 'Festa Finale: Decreto Annullato!' : 'Trumper resiste...'}
        </h2>
        <p class="text-sm text-slate-200 leading-relaxed mt-3 mb-4">
          ${victory
            ? 'I 4 <strong>CAT-SEALs</strong> hanno salvato il gusto italiano di Brina E il <strong>buffet illimitato di croccantini</strong>! La Morga ringrazia (senza smettere di soffiare).'
            : 'Cat-President Trumper è scappato per un pelo. Riprova per distruggere definitivamente il decreto Pay-per-Bite!'}
        </p>
        <div class="bg-slate-900/80 border border-slate-700 rounded-2xl p-4 mb-5">
          <div class="text-[10px] font-mono text-slate-400 uppercase">${state.devMode ? 'Modalità Sandbox' : 'Punteggio Finale Totale'}</div>
          <div class="font-mono font-black text-4xl text-tacticalGold mt-1">${state.devMode ? 'TEST OK' : state.score}</div>
          <div class="text-[10px] font-mono text-slate-400 mt-1">CODICE: ${state.seedStr}</div>
        </div>
        <div class="space-y-2">
          ${!victory ? `
            <button id="btn-retry-boss" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 active:scale-[0.98] transition text-white font-mono font-black text-sm uppercase tracking-wider shadow-lg">
              🔁 Riprova lo Studio Ovale
            </button>
          ` : ''}
          <button id="btn-home-end" class="w-full py-3.5 rounded-2xl ${!victory ? 'bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200' : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'} font-mono font-extrabold text-sm uppercase">
            ${state.devMode ? '🛠️ Torna al Menu DEV' : '🏠 Torna alla Base'}
          </button>
        </div>
      </div>
    </div>
  `;

  if (victory) {
    launchVictoryFireworks();
  }

  if (!victory) {
    document.getElementById('btn-retry-boss').addEventListener('click', () => {
      if (!state.devMode && typeof state.preBossScore === 'number') {
        state.score = state.preBossScore;
        updateHUD();
      }
      renderSecretBoss();
    });
  }

  document.getElementById('btn-home-end').addEventListener('click', () => {
    const c = document.getElementById('victory-party-canvas');
    if (c) c.remove();
    if (state.devMode) renderDevMenu();
    else renderHome();
  });
}
