/*************************************************************************
 * RESOCONTO MISSIONE & BOSS SEGRETO (CAT-PRESIDENT TRUMPER)
 *************************************************************************/
function renderSummary() {
  clearLoops();
  const act = getCurrentAct();
  const unlockedSecret = state.score >= act.secretUnlockScore;
  state.inMission = unlockedSecret;
  const rank = state.score >= 1250 ? 'Leggenda' : state.score >= 850 ? 'Agente' : 'Recluta';

  // Salva record in localStorage
  const save = loadSave();
  save.plays = (save.plays || 0) + 1;
  if (state.score > (save.bestScore || 0)) {
    save.bestScore = state.score;
    save.bestRank = rank;
  }
  writeSave(save);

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

// --- STAGE 5 SEGRETO: CAT-PRESIDENT TRUMPER ---
function renderSecretBoss() {
  clearLoops();
  const act = getCurrentAct();
  const boss = act.secretBoss;
  let turn = 0; // 0: Gigio, 1: Niko, 2: Morga, 3: Sami
  let decreeHp = 100;

  function runTurn() {
    clearLoops();
    const agent = ROSTER[turn];
    const actData = agent.bossAction;
    let taps = 0;
    let timeLeft = actData.timeLimit / 1000;

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-3 pop-in">
        <!-- Header Boss -->
        <div class="bg-red-950/60 border-2 border-red-500/70 rounded-2xl p-3.5 text-center shadow-lg">
          <div class="text-[10px] font-mono text-red-400 font-bold uppercase tracking-widest">${boss.title}</div>
          <div class="flex items-center justify-center gap-2 mt-1">
            <span class="text-3xl">👱‍♂️🐱</span>
            <div class="text-left">
              <div class="font-black text-base text-white">${boss.name}</div>
              <div class="text-[10px] text-red-200 font-mono">Decreto "Pay-per-Bite"</div>
            </div>
          </div>
          <div class="w-full h-4 bg-slate-950 rounded-full border border-red-500/50 overflow-hidden mt-2.5">
            <div id="boss-hp" class="h-full bg-gradient-to-r from-red-600 to-amber-400 transition-all" style="width:${decreeHp}%"></div>
          </div>
        </div>

        <!-- Azione Agente -->
        <div class="bg-cardDark border-2 ${agent.borderClass} rounded-3xl p-5 text-center shadow-xl flex flex-col items-center gap-3">
          <div class="flex items-center gap-3">
            ${renderAgentAvatar(agent, 'w-14 h-14')}
            <div class="text-left">
              <div class="text-[10px] font-mono text-slate-400 uppercase">Turno ${turn + 1}/4</div>
              <div class="font-black text-base text-white">${agent.name}</div>
              <div class="text-xs font-mono text-emerald-300">${actData.name}</div>
            </div>
          </div>
          <p class="text-xs text-slate-300">${actData.desc}</p>
          <div class="font-mono text-sm font-extrabold text-amber-300">
            Colpi: <span id="b-taps">0/${actData.tapsNeeded}</span> • Tempo: <span id="b-time">${timeLeft.toFixed(1)}s</span>
          </div>
          <button id="boss-tap-btn" class="w-full py-5 rounded-2xl bg-gradient-to-r from-amber-500 to-red-600 active:scale-95 transition text-white font-mono font-black text-lg uppercase tracking-wider shadow-lg">
            💥 ATTACCA IL DECRETO!
          </button>
        </div>
      </div>
    `;

    const tapsEl = document.getElementById('b-taps');
    const timeEl = document.getElementById('b-time');

    state.activeTimer = setInterval(() => {
      if (state.paused) return;
      timeLeft -= 0.1;
      timeEl.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
      if (timeLeft <= 0) {
        clearLoops();
        showToast(`${agent.name} ha perso un colpo, ci pensano gli altri!`, 'gold');
        decreeHp = Math.max(0, decreeHp - 18);
        turn++;
        if (turn < ROSTER.length) runTurn();
        else renderBossEnding(decreeHp <= 20);
      }
    }, 100);

    document.getElementById('boss-tap-btn').addEventListener('click', () => {
      taps++;
      tapsEl.textContent = `${taps}/${actData.tapsNeeded}`;
      if (taps >= actData.tapsNeeded) {
        clearLoops();
        decreeHp = Math.max(0, decreeHp - actData.damage);
        state.score += 120;
        updateHUD();
        showToast(`✅ ${agent.name} ha colpito Trumper!`, 'emerald');
        turn++;
        if (turn < ROSTER.length) {
          setTimeout(runTurn, 450);
        } else {
          renderBossEnding(true);
        }
      }
    });
  }

  runTurn();
}

function renderBossEnding(victory) {
  clearLoops();
  state.inMission = false;
  const save = loadSave();
  if (victory) {
    save.secretCleared = true;
    if (state.score > (save.bestScore || 0)) {
      save.bestScore = state.score;
      save.bestRank = 'Leggenda Supremo';
    }
    writeSave(save);
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col items-center justify-center pop-in">
      <div class="w-full bg-cardDark border-2 ${victory ? 'border-amber-400' : 'border-red-500'} rounded-3xl p-6 text-center shadow-2xl">
        <div class="text-6xl mb-3">${victory ? '🏆' : '😿'}</div>
        <h2 class="font-mono font-black text-2xl ${victory ? 'text-amber-300' : 'text-red-400'} uppercase">
          ${victory ? 'Decreto Annullato!' : 'Trumper resiste...'}
        </h2>
        <p class="text-sm text-slate-200 leading-relaxed mt-3 mb-4">
          ${victory
            ? 'I 4 <strong>CAT-SEALs</strong> hanno salvato il gusto italiano di Brina E il <strong>buffet illimitato di croccantini</strong>! La Morga ringrazia (senza smettere di soffiare).'
            : 'Cat-President Trumper è scappato per un pelo. Riprova per distruggere definitivamente il decreto Pay-per-Bite!'}
        </p>
        <div class="bg-slate-900/80 border border-slate-700 rounded-2xl p-4 mb-5">
          <div class="text-[10px] font-mono text-slate-400 uppercase">Punteggio Finale Totale</div>
          <div class="font-mono font-black text-4xl text-tacticalGold mt-1">${state.score}</div>
          <div class="text-[10px] font-mono text-slate-400 mt-1">CODICE: ${state.seedStr}</div>
        </div>
        <button id="btn-home-end" class="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-extrabold text-sm uppercase">
          🏠 Torna alla Base
        </button>
      </div>
    </div>
  `;

  document.getElementById('btn-home-end').addEventListener('click', () => renderHome());
}
