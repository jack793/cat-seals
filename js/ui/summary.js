/*************************************************************************
 * RESOCONTO MISSIONE & BOSS SEGRETO (CAT-PRESIDENT TRUMPER)
 *************************************************************************/
// Finta chiusura della missione che si trasforma in allarme, prima di svelare lo Stage 5
function renderSecretSuspense(onDone) {
  const steps = [
    { at: 0, icon: '🐾📊', text: 'Calcolo Esito Missione...', sub: 'Conteggio croccantini e decrittazione punteggi.', bar: 55, sound: 'tick' },
    { at: 2200, icon: '🏠😴', text: 'Tutto tranquillo...', sub: 'La squadra può rientrare alla base. Brina è al sicuro.', bar: 96, sound: 'tick' },
    { at: 4600, icon: '📡', text: '...aspetta.', sub: 'Interferenza sul canale sicuro.', bar: 96, sound: 'heartbeat', alarm: true },
    { at: 6400, icon: '🔐', text: 'Messaggio criptato in arrivo', sub: 'Decrittazione in corso...', bar: 12, sound: 'heartbeat', alarm: true },
    { at: 7600, icon: '🔐', text: 'Messaggio criptato in arrivo', sub: 'Mittente: CASA ███████', bar: 64, sound: 'heartbeat', alarm: true },
    { at: 8600, icon: '👁️', text: '. . .', sub: '', bar: 99, sound: 'heartbeat', alarm: true },
    { at: 10000, icon: '🚨', text: 'SEGNALE INTERCETTATO', sub: 'CASA BIANCA', bar: 100, sound: 'bossLaugh', alarm: true }
  ];
  const duration = 11800;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-center">
      <div id="suspense-card" class="terminal-screen border-2 border-emerald-500/50 rounded-3xl p-5 text-center shadow-2xl space-y-4 min-h-[260px] flex flex-col justify-center" role="status">
        <div id="suspense-icon" class="text-5xl"></div>
        <h2 id="suspense-title" class="font-mono font-black text-lg text-white uppercase tracking-wide"></h2>
        <div class="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-emerald-500/30">
          <div id="suspense-bar" class="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-1000" style="width:4%"></div>
        </div>
        <p id="suspense-sub" class="text-xs text-slate-300 min-h-[32px]"></p>
      </div>
    </div>
  `;
  const card = document.getElementById('suspense-card');

  let elapsed = 0;
  let next = 0;
  let lastTick = performance.now();
  state.activeTimer = setInterval(() => {
    const now = performance.now();
    if (!state.paused) elapsed += now - lastTick;
    lastTick = now;
    if (next < steps.length && elapsed >= steps[next].at) {
      const step = steps[next++];
      document.getElementById('suspense-icon').textContent = step.icon;
      document.getElementById('suspense-title').textContent = step.text;
      document.getElementById('suspense-sub').textContent = step.sub;
      document.getElementById('suspense-bar').style.width = `${step.bar}%`;
      if (step.alarm) {
        card.classList.remove('border-emerald-500/50', 'shake');
        void card.offsetWidth;
        card.classList.add('border-red-500/80', 'alarm-glow', 'shake');
      }
      if (typeof sfx === 'function') sfx(step.sound);
      haptic(step.alarm ? 'error' : 'hit');
    }
    if (elapsed >= duration) {
      clearLoops();
      onDone();
    }
  }, 50);
}

function renderSummary(skipCalcScreen = false) {
  clearLoops();
  const act = getCurrentAct();
  const unlockedSecret = state.score >= act.secretUnlockScore;
  const playSuspense = unlockedSecret && !skipCalcScreen && !state.summaryRecorded;
  if (unlockedSecret && typeof setMusic === 'function') setMusic(playSuspense ? null : 'signal');
  setMissionActive(unlockedSecret);
  if (unlockedSecret) saveActiveMission();
  else clearActiveMission();
  const rank = typeof getRankForScore === 'function' ? getRankForScore(state.score) : 'Gattino Recluta';
  const perfectMission = state.stageResults.length === act.stages.length && state.stageResults.every(result => result.success);
  const uniqueAgents = new Set(state.stageResults.map(result => result.agentId).filter(Boolean));
  const allDossiersRead = Boolean(dbGetAchievements().dossier_spy);
  state.secretEndingUnlocked = perfectMission && uniqueAgents.size === ROSTER.length && allDossiersRead;
  state.missionIntel = Object.fromEntries(state.stageResults.map(result => [
    result.stageId,
    { success: result.success, agentId: result.agentId }
  ]));
  if (typeof dbRecordNikoMission === 'function') dbRecordNikoMission();

  // Salva record, storico e Premietti una sola volta, anche se la run è ripresa da qui
  if (!state.summaryRecorded) {
    state.summaryRecorded = true;
    saveActiveMission();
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
    if (state.challengeMode && typeof dbRecordChallenge === 'function') {
      dbRecordChallenge(state.seedStr, state.score);
    }

    if (typeof unlockPremietto === 'function') {
      unlockPremietto('first_mission');
      if (save.plays >= 10) unlockPremietto('veteran_3');
      if (state.score >= 1500) unlockPremietto('rank_agente');
      if (state.score >= 2000) unlockPremietto('legend_2000');
      const uniqueAgents = new Set((state.stageResults || []).map(r => r.agent));
      if (uniqueAgents.size >= 4) unlockPremietto('all_four_squad');
      const allWon = state.stageResults && state.stageResults.length >= 4 && state.stageResults.every(r => r.success);
      if (allWon && state.score >= 1600) unlockPremietto('rank_scelto_clean');
    }

    if (playSuspense) {
      renderSecretSuspense(() => renderSummary(true));
      return;
    }

    // Se sotto la soglia 2.000 pt, mostra prima lo schermo "Calcolo Missione -> Rientro in Base per Addestramento"
    if (!unlockedSecret && !skipCalcScreen) {
      if (typeof setMusic === 'function') setMusic('menu');
      screenEl.innerHTML = `
        <div class="flex-1 flex flex-col justify-center gap-4 pop-in">
          <div class="terminal-screen border-2 border-emerald-500/50 rounded-3xl p-5 text-center shadow-2xl space-y-4">
            <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/50 font-mono text-[10px] font-extrabold text-amber-300 uppercase tracking-widest">
              📡 ANALISI DOSSIER IN CORSO
            </div>
            <div id="calc-icon" class="text-5xl">🐾📊</div>
            <h2 id="calc-title" class="font-mono font-black text-lg text-white uppercase tracking-wide">
              Calcolo Esito Missione...
            </h2>
            <div class="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-emerald-500/30">
              <div id="calc-bar" class="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-1000" style="width:12%"></div>
            </div>
            <p id="calc-msg" class="text-xs text-slate-300 leading-relaxed min-h-[54px]">
              Decrittazione punteggi e verifica livello di autorizzazione CAT-SEALs...
            </p>
            <button id="btn-open-recap" type="button" disabled class="w-full py-3.5 rounded-2xl bg-slate-900 border border-slate-700 text-slate-500 font-mono font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-not-allowed">
              ⏳ Elaborazione...
            </button>
          </div>
        </div>
      `;

      const barEl = document.getElementById('calc-bar');
      const titleEl = document.getElementById('calc-title');
      const msgEl = document.getElementById('calc-msg');
      const iconEl = document.getElementById('calc-icon');
      const openBtn = document.getElementById('btn-open-recap');

      setTimeout(() => { if (barEl) barEl.style.width = '100%'; }, 60);

      state.activeSubTimer = setTimeout(() => {
        if (typeof sfx === 'function') sfx('click');
        if (iconEl) iconEl.textContent = '🏠💪🐾';
        if (titleEl) titleEl.textContent = 'Rientro alla Base per Addestramento';
        if (msgEl) {
          msgEl.innerHTML = 'Calcolo completato! Brina è al sicuro, ma la squadra rientra alla <strong>Base Segreta CAT-SEALs</strong> per addestrarsi ancora e puntare al grado più alto!';
        }
        if (openBtn) {
          openBtn.disabled = false;
          openBtn.className = 'w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-amber-400 hover:brightness-110 active:scale-95 transition text-slate-950 font-mono font-black text-sm uppercase tracking-wider shadow-lg cursor-pointer';
          openBtn.textContent = '📋 Vedi Riepilogo & Grado ▶';
          openBtn.addEventListener('click', () => renderSummary(true));
        }
      }, 1050);
      return;
    }
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <div class="bg-cardDark border ${unlockedSecret ? 'border-red-500/80 alarm-glow' : 'border-emerald-500/40'} rounded-3xl p-5 text-center shadow-2xl">
        <div class="text-xs font-mono text-slate-400 uppercase tracking-widest">Resoconto Missione</div>
        <h2 class="font-black text-2xl text-white mt-1">Grado: <span class="text-emerald-400">${rank}</span></h2>
        <div class="font-mono font-black text-5xl text-tacticalGold my-3">${state.score} <span class="text-base text-slate-400">pt</span></div>
        <div class="inline-block px-3 py-1 rounded-full bg-slate-900 border border-slate-700 font-mono text-xs text-slate-300 mb-4">
          ${state.challengeMode ? `🏁 SFIDA ${state.challengeRule.name} • ` : ''}CODICE MISSIONE: <strong class="text-white">${state.seedStr}</strong>
        </div>
        ${state.challengeMode ? `<div class="text-[10px] font-mono text-sky-200 -mt-2 mb-3">Record locale su questo profilo: ${dbGetChallengeRecord(state.seedStr)} pt</div>` : ''}

        <!-- Riepilogo stage -->
        <div class="space-y-1.5 text-left mb-4">
          ${state.stageResults.map(r => `
            <div class="flex items-center justify-between bg-slate-900/70 rounded-xl px-3 py-2 text-xs">
              <span class="text-slate-300 truncate">${r.success ? '✅' : '💥'} ${getStageDisplayTitle(r)} <span class="text-slate-500">(${r.agent})</span></span>
              <span class="font-mono font-bold text-tacticalGold ml-2">+${r.points}</span>
            </div>
          `).join('')}
        </div>

        ${state.secretEndingUnlocked ? `
          <div class="bg-purple-500/15 border border-purple-400/60 rounded-2xl p-3 mb-4 text-left">
            <div class="font-mono font-black text-[11px] text-purple-200 uppercase">🐾 Protocollo segreto decifrato!</div>
            <p class="text-[11px] text-slate-200 mt-1">Tutti i dossier, tutti gli agenti e una missione perfetta: la squadra ha trovato una falla nel decreto.</p>
          </div>
        ` : ''}
        ${state.challengeMode ? `
          <button id="btn-share-challenge" type="button" class="w-full py-2.5 mb-3 rounded-xl bg-sky-500/15 border border-sky-400/50 text-sky-100 font-mono text-[10px] font-bold uppercase">
            📤 Condividi codice e punteggio
          </button>
        ` : ''}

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
          <div class="grid grid-cols-3 gap-2">
            <button id="btn-replay" class="col-span-2 py-3.5 px-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-xs sm:text-sm uppercase">
              🔁 Rientra in Missione
            </button>
            <button id="btn-summary-home" class="py-3.5 px-2 rounded-2xl bg-slate-800 hover:bg-slate-700 active:scale-[0.98] transition border border-slate-700 text-slate-200 font-mono font-extrabold text-xs sm:text-sm uppercase">
              🏠 Home
            </button>
          </div>
          <!-- Tasto segreto compromesso con Morgatta (appare dopo 3 secondi!) -->
          <button id="btn-morga-secret" type="button" class="hidden w-full mt-2.5 py-3 px-3 rounded-2xl bg-purple-950/80 hover:bg-purple-900/90 active:scale-[0.98] transition border-2 border-purple-400/70 text-purple-200 font-mono font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-purple-600/25 pop-in select-pulse">
            🐾 ...Pssst! C’è una scorciatoia rischiosa 👀
          </button>
        `}
      </div>
    </div>
  `;

  if (unlockedSecret) {
    document.getElementById('btn-secret-boss').addEventListener('click', () => {
      state.inBoss = true;
      state.bossProgress = null;
      state.preBossScore = state.score;
      state.stageCompletedPending = false;
      saveActiveMission();
      renderMissionIntro(act.stages.length + 1, act.secretBoss.title, () => renderStory('boss', renderSecretBoss));
    });
  } else {
    document.getElementById('btn-replay').addEventListener('click', () => startNewMission('act1'));
    document.getElementById('btn-summary-home').addEventListener('click', () => renderHome());

    // Dopo 3 secondi sul riepilogo, compare il tasto segreto per il compromesso con Morgatta
    const secretBtn = document.getElementById('btn-morga-secret');
    state.activeSubTimer = setTimeout(() => {
      if (secretBtn) {
        secretBtn.classList.remove('hidden');
        if (typeof sfx === 'function') sfx('click');
      }
    }, 3000);

    if (secretBtn) {
      secretBtn.addEventListener('click', () => renderMorgaBargain());
    }

  }

  const shareChallengeBtn = document.getElementById('btn-share-challenge');
  if (shareChallengeBtn) {
    shareChallengeBtn.addEventListener('click', () => {
      const text = `CAT-SEALs: ho fatto ${state.score} pt nella sfida ${state.seedStr} (${state.challengeRule.name}). Tocca a te!`;
      if (!navigator.clipboard?.writeText) {
        showToast(`Condividi: ${state.seedStr} • ${state.score} pt`, 'gold');
        return;
      }
      navigator.clipboard.writeText(text).then(
        () => showToast('📋 Sfida e punteggio copiati!', 'emerald'),
        () => showToast(`Condividi: ${state.seedStr} • ${state.score} pt`, 'gold')
      );
    });
  }
}

// Compromesso Segreto: accarezza la Morgatta per forzare l'accesso allo Stage 5 (a tuo rischio!)
function renderMorgaBargain() {
  clearLoops();
  const morga = getAgent('morga');

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-center gap-3 pop-in">
      <div id="bargain-card" class="terminal-screen border-2 border-purple-500/70 rounded-3xl p-5 text-center shadow-2xl space-y-4">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/60 font-mono text-[10px] font-extrabold text-purple-200 uppercase tracking-widest">
          😈 COMPROMESSO SEGRETO • ALTO RISCHIO
        </div>

        <div class="flex justify-center">
          <div class="comic-panel rounded-2xl">
            ${renderAgentAvatar(morga, 'w-24 h-24')}
          </div>
        </div>

        <h2 class="font-mono font-black text-lg text-white uppercase">
          Vuoi forzare l’accesso alla Missione Segreta?
        </h2>

        <p class="text-xs text-slate-200 leading-relaxed">
          Non hai raggiunto i <strong>1.500 punti</strong>, ma esiste un patto proibito:
          <strong class="text-purple-300">accarezzare la Morgatta</strong> per rubare il pass della Casa Bianca!
        </p>

        <div class="bg-red-950/60 border border-red-500/50 rounded-2xl p-3 text-[11px] text-red-200 leading-snug">
          ⚠️ <strong>ATTENZIONE:</strong> Morgatta odia le coccole! Quasi certamente soffierà e <strong>scapperà lei dalla squadra</strong> oppure <strong>caccerà via un altro agente</strong>, lasciandoti solo <strong>3 CAT-SEALs</strong> per affrontare tutte e 4 le fasi finali!
        </div>

        <div class="space-y-2 pt-1">
          <button id="btn-pet-morga" type="button" class="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-500 to-amber-400 hover:brightness-110 active:scale-95 transition text-slate-950 font-mono font-black text-sm uppercase tracking-wider shadow-lg select-pulse">
            🖐️ Accarezza la Morgatta (A TUO RISCHIO!)
          </button>
          <button id="btn-bargain-back" type="button" class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-xs font-bold uppercase">
            ← Torna al Riepilogo
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-bargain-back').addEventListener('click', () => renderSummary(true));

  document.getElementById('btn-pet-morga').addEventListener('click', () => {
    if (typeof sfx === 'function') sfx('hiss');
    if (typeof haptic === 'function') haptic('heavy', { silent: true });

    // 50% scappa Morgatta stessa, 50% caccia via uno degli altri 3 agenti
    const others = ROSTER.filter(a => a.id !== 'morga');
    const banished = Math.random() < 0.5
      ? morga
      : others[Math.floor(Math.random() * others.length)];
    state.banishedBossAgentId = banished.id;

    // Il patto è siglato: la run (chiusa dal riepilogo) torna attiva e salvata subito
    setMissionActive(true);
    state.inBoss = true;
    state.bossProgress = null;
    state.preBossScore = state.score;
    state.stageCompletedPending = false;
    saveActiveMission();

    const isMorgaSelf = banished.id === 'morga';
    const card = document.getElementById('bargain-card');
    if (card) {
      card.classList.add('shake');
      card.innerHTML = `
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 border border-red-400/60 font-mono text-[10px] font-extrabold text-red-200 uppercase tracking-widest">
          😈 FSSSSSSSHHH!!
        </div>

        <div class="flex justify-center">
          <div class="relative comic-panel rounded-2xl">
            ${renderAgentAvatar(banished, 'w-24 h-24')}
            <span class="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-red-600 border border-red-300 font-mono text-[10px] font-black text-white uppercase">SCAPPATO!</span>
          </div>
        </div>

        <h2 class="font-mono font-black text-lg text-amber-300 uppercase">
          ${isMorgaSelf ? 'Morgatta è fuggita sull’armadio!' : `Morgatta ha cacciato ${banished.name}!`}
        </h2>

        <p class="text-xs text-slate-200 leading-relaxed">
          ${isMorgaSelf
            ? 'Appena l’hai sfiorata, <strong>Morgatta</strong> ha lanciato un soffio leggendario ed è sparita! Però il pass per la Casa Bianca è caduto a terra...'
            : `<strong>Morgatta</strong> si è infuriata così tanto per la carezza che ha soffiato via <strong>${banished.name}</strong> fuori dal covo! Il pass per la Casa Bianca però è tuo...`}
        </p>

        <div class="bg-slate-950/90 border border-amber-400/40 rounded-2xl p-3 font-mono text-[11px] text-amber-200">
          🚫 <strong>${banished.name}</strong> non sarà disponibile nei micro-giochi finali.<br/>
          Dovrai battere Trumper con i <strong>3 CAT-SEALs rimasti</strong>!
        </div>

        <button id="btn-bargain-go" type="button" class="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 to-amber-500 hover:brightness-110 active:scale-95 transition text-white font-mono font-black text-sm uppercase tracking-wider shadow-lg">
          🔥 Entra nello Studio Ovale (3 Agenti)
        </button>
      `;

      document.getElementById('btn-bargain-go').addEventListener('click', () => {
        const act = getCurrentAct();
        renderMissionIntro(act.stages.length + 1, act.secretBoss.title, () => renderStory('boss', renderSecretBoss));
      });
    }
  });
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
  if (typeof dbRecordNikoMission === 'function') dbRecordNikoMission();
  const oldParty = document.getElementById('victory-party-canvas');
  if (oldParty) oldParty.remove();
  setMissionActive(false);

  // Alla vittoria parte la musica calma/allegra/epica e il Fumetto Finale Glorioso!
  if (state.challengeMode && typeof dbRecordChallenge === 'function') {
    dbRecordChallenge(state.seedStr, state.score);
  }

  const endingScene = state.secretEndingUnlocked ? 'secretEnding' : 'ending';
  if (victory && !skipEndingStory && typeof STORY_SCENES !== 'undefined' && STORY_SCENES[endingScene]) {
    if (typeof setMusic === 'function') setMusic('victory');
    haptic('victory');
    renderStory(endingScene, () => renderBossEnding(true, true));
    return;
  }

  if (victory) {
    if (typeof setMusic === 'function') setMusic('victory');
    haptic('victory');
  } else {
    haptic('error');
  }

  if (!state.devMode) {
    const rank = victory ? 'Miaestà dei CAT-SEALs' : getRankForScore(state.score);
    if (dbGetActiveCaptain()) dbFinalizeLatestMatch(state.seedStr, state.score, rank, victory);
    const save = loadSave();
    if (victory) {
      clearActiveMission();
      save.secretCleared = true;
      if (state.score > (save.bestScore || 0)) {
        save.bestScore = state.score;
        save.bestRank = 'Miaestà dei CAT-SEALs';
      }
      writeSave(save);
      if (typeof unlockPremietto === 'function') unlockPremietto('boss_cleared');
    }
  }

  const showEndScreen = () => {
    screenEl.innerHTML = `
    <div class="flex-1 flex flex-col items-center justify-center pop-in relative z-10">
      <div class="w-full bg-cardDark border-2 ${victory ? 'border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.35)]' : 'border-red-500'} rounded-3xl p-6 text-center shadow-2xl">
        ${state.devMode ? `<div class="inline-block px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/50 font-mono text-[10px] font-extrabold text-amber-300 uppercase mb-2">🛠️ TEST SANDBOX • NON SALVATO</div>` : ''}
        <div class="text-6xl mb-3">${victory ? '🎉🏆🎉' : '😿'}</div>
        <h2 class="font-mono font-black text-2xl ${victory ? 'text-amber-300' : 'text-red-400'} uppercase">
          ${victory ? (state.secretEndingUnlocked ? 'Protocollo Segreto: Decreto Smontato!' : 'Festa Finale: Decreto Annullato!') : 'Trumper resiste...'}
        </h2>
        <p class="text-sm text-slate-200 leading-relaxed mt-3 mb-4">
          ${victory
            ? state.secretEndingUnlocked
              ? 'I CAT-SEALs hanno sfruttato la falla nei dossier per smontare il decreto dall’interno: Brina salva, buffet illimitato e una leggenda segreta alla Base!'
              : 'I 4 <strong>CAT-SEALs</strong> hanno salvato il gusto italiano di Brina E il <strong>buffet illimitato di croccantini</strong>! La Morga ringrazia (senza smettere di soffiare).'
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
          ${victory ? `
            <button id="btn-credits-replay" class="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-300 font-mono font-extrabold text-xs uppercase">
              🎬 Rivedi i titoli di coda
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
    document.getElementById('btn-credits-replay').addEventListener('click', () => renderCredits(() => {}));
  }

  if (!victory) {
    document.getElementById('btn-retry-boss').addEventListener('click', () => {
      if (!state.devMode && typeof state.preBossScore === 'number') {
        state.score = state.preBossScore;
        updateHUD();
      }
      setMissionActive(true);
      state.inBoss = true;
      state.bossProgress = null;
      state.stageCompletedPending = false;
      saveActiveMission();
      renderSecretBoss();
    });
  }

  document.getElementById('btn-home-end').addEventListener('click', () => {
    const c = document.getElementById('victory-party-canvas');
    if (c) c.remove();
    if (state.devMode) renderDevMenu();
    else renderHome();
  });
  };

  // Il risultato è già salvato: chi esce durante i titoli di coda non perde la vittoria
  if (victory) renderCredits(showEndScreen);
  else showEndScreen();
}
