/*************************************************************************
 * UI DEV MENU — Profilo Agente-DEV (ADMIN) Sandbox Test (Zero salvataggi)
 *************************************************************************/
const DEV_ADMIN_CODE = '99999';

function pickRandomAgent() {
  return ROSTER[Math.floor(Math.random() * ROSTER.length)];
}

function enterDevAdmin() {
  if (!requireRegisteredCaptain(enterDevAdmin)) return;
  clearLoops();
  state.devMode = true;
  setMissionActive(false);
  state.score = 0;
  updateHUD();
  showToast('🛠️ Accesso Agente-DEV (ADMIN) attivo — Nessun dato salvato', 'gold');
  renderDevMenu();
}

function exitDevAdmin() {
  clearLoops();
  state.devMode = false;
  setMissionActive(false);
  state.score = 0;
  updateHUD();
  renderHome();
}

function launchDevStage(stage) {
  if (!requireRegisteredCaptain(() => launchDevStage(stage))) return;
  clearLoops();
  state.devMode = true;
  setMissionActive(true);
  state.actId = 'act1';
  state.seedStr = generateSeedCode();
  state.rng = mulberry32(xmur3(state.seedStr)());

  const agent = pickRandomAgent();
  showToast(`🎲 Agente casuale: ${agent.name} (${agent.tag})`, 'gold');

  const onDevFinish = (rawScore, success, summaryText) => {
    clearLoops();
    setMissionActive(false);
    const riskBonus = success ? getRiskBonus(agent, stage) : 0;
    const mult = getStageScoreMultiplier(agent, stage, success);
    const simulatedPoints = Math.round((rawScore + riskBonus) * mult);

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col items-center justify-center pop-in">
        <div class="w-full terminal-screen border-2 border-amber-400/70 rounded-3xl p-5 text-center shadow-2xl">
          <div class="inline-block px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/50 font-mono text-[10px] font-extrabold text-amber-300 uppercase mb-2">
            🛠️ TEST SANDBOX • NON SALVATO
          </div>
          <div class="text-4xl my-1">${success ? '✅' : '💥'}</div>
          <h2 class="font-mono font-black text-lg ${success ? 'text-emerald-400' : 'text-red-400'} uppercase">
            ${stage.title}
          </h2>
          <p class="text-xs text-slate-300 mt-1.5 mb-3">${summaryText}</p>
          <div class="bg-slate-950/90 border border-slate-800 rounded-2xl p-3 mb-4 space-y-1">
            <div class="text-[10px] font-mono text-slate-400 uppercase">Agente casuale: <strong class="text-white">${agent.name}</strong></div>
            <div class="font-mono font-black text-2xl text-tacticalGold">${simulatedPoints} pt <span class="text-xs text-slate-400">(base ${rawScore})</span></div>
            <div class="text-[10px] font-mono text-slate-400">
              Risk: +${riskBonus} • Mult: ×${mult.toFixed(1)} • Esito: ${success ? 'VITTORIA' : 'SCONFITTA'}
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-dev-retry" class="py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-mono font-extrabold text-xs uppercase">
              🎲 Riprova
            </button>
            <button id="btn-dev-back" class="py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-emerald-300 font-mono font-extrabold text-xs uppercase">
              🛠️ Menu DEV
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-dev-retry').addEventListener('click', () => launchDevStage(stage));
    document.getElementById('btn-dev-back').addEventListener('click', renderDevMenu);
  };

  const startDevActual = () => {
    if (stage.type === 'memory') return runMemoryGame(stage, agent, onDevFinish);
    if (stage.type === 'volley_tap') return runVolleyTapGame(stage, agent, onDevFinish);
    if (stage.type === 'catch') return runCatchGame(stage, agent, onDevFinish);
    if (stage.type === 'qte') return runQteGame(stage, agent, onDevFinish);
  };

  if (typeof renderMinigameTutorial === 'function') {
    return renderMinigameTutorial(stage.type, agent, startDevActual);
  }
  return startDevActual();
}

function launchDevBoss() {
  if (!requireRegisteredCaptain(launchDevBoss)) return;
  clearLoops();
  state.devMode = true;
  setMissionActive(true);
  state.banishedBossAgentId = null;
  state.actId = 'act1';
  state.seedStr = generateSeedCode();
  state.rng = mulberry32(xmur3(state.seedStr)());
  renderSecretBoss();
}

function renderDevMenu() {
  clearLoops();
  state.devMode = true;
  setMissionActive(false);
  closeExitModal();

  const act = ACTS[0];
  const storyKeys = Object.keys(STORY_SCENES || {});

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <!-- Top Bar Agente-DEV -->
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/60 text-amber-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
          🛠️ AGENTE-DEV • ADMIN
        </div>
        <button id="btn-dev-exit" class="px-3 py-1 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-200 font-mono text-[10px] font-bold uppercase">
          Esci DEV ✕
        </button>
      </div>

      <!-- Banner Sandbox -->
      <div class="terminal-screen border-2 border-amber-400/60 rounded-2xl p-3.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="font-mono font-black text-sm text-white uppercase">Sandbox Test Livelli</div>
            <p class="text-[11px] text-slate-300 mt-0.5">
              Profilo <strong class="text-amber-300">Agente-DEV (ADMIN)</strong>: ogni livello sceglie un agente a caso e <strong>non salva nulla</strong> nel DB.
            </p>
          </div>
          <span class="text-2xl shrink-0">🧪</span>
        </div>
      </div>

      <!-- Tutti i Livelli Giocabili -->
      <div class="bg-cardDark border border-slate-800 rounded-2xl p-3.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs font-bold text-emerald-300 uppercase">🎮 Test livelli (Agente Random 🎲)</span>
          <span class="font-mono text-[10px] text-slate-500">5 livelli</span>
        </div>

        <div class="space-y-1.5">
          ${act.stages.map((s, idx) => `
            <button data-dev-stage="${idx}" class="w-full text-left flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-900/85 hover:bg-slate-800 active:scale-[0.99] transition border border-emerald-500/30">
              <div class="min-w-0">
                <div class="font-mono font-bold text-xs text-white truncate">${s.title}</div>
                <div class="font-mono text-[10px] text-slate-400">Tipo: ${s.type} • Top: ${s.bestStatLabel}</div>
              </div>
              <span class="shrink-0 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-extrabold uppercase">
                ▶ Test
              </span>
            </button>
          `).join('')}

          <button id="btn-dev-boss" class="w-full text-left flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-red-950/50 hover:bg-red-950/80 active:scale-[0.99] transition border border-red-500/50">
            <div class="min-w-0">
              <div class="font-mono font-bold text-xs text-red-200 truncate">🔥 Stage 5: ${act.secretBoss.title}</div>
              <div class="font-mono text-[10px] text-red-300/80">4 Fasi: 🚀 Cannone • 💣 Puzzle 5×5 • 🐍 Snake • ⚔️ RPG</div>
            </div>
            <span class="shrink-0 px-2.5 py-1 rounded-lg bg-red-500/25 border border-red-400/60 text-red-200 font-mono text-[10px] font-extrabold uppercase">
              ▶ Test
            </span>
          </button>

          <!-- Test diretto singole Fasi Boss (Agente random) -->
          <div class="grid grid-cols-3 gap-1.5 pt-0.5">
            <button id="btn-dev-bomb" class="py-2 px-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold uppercase">
              💣 Fase 2
            </button>
            <button id="btn-dev-snake" class="py-2 px-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-400/40 text-emerald-300 font-mono text-[10px] font-bold uppercase">
              🐍 Fase 3
            </button>
            <button id="btn-dev-rpg" class="py-2 px-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-purple-400/40 text-purple-300 font-mono text-[10px] font-bold uppercase">
              ⚔️ Fase 4
            </button>
          </div>
        </div>
      </div>

      <!-- Test rapido Schermate & Fumetti -->
      <div class="bg-cardDark border border-slate-800 rounded-2xl p-3.5 space-y-2">
        <span class="font-mono text-xs font-bold text-slate-300 uppercase">📖 Test Fumetti &amp; Briefing</span>
        <div class="grid grid-cols-3 gap-1.5">
          <button id="btn-dev-briefing" class="py-2 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold uppercase">
            📟 Briefing
          </button>
          <button id="btn-dev-credits" class="py-2 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold uppercase">
            🎬 Credits
          </button>
          ${storyKeys.map(k => `
            <button data-dev-story="${k}" class="py-2 px-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[10px] font-bold uppercase">
              📖 ${k}
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-dev-exit').addEventListener('click', exitDevAdmin);

  document.querySelectorAll('[data-dev-stage]').forEach(btn => {
    btn.addEventListener('click', () => {
      const stage = act.stages[Number(btn.dataset.devStage)];
      if (stage) launchDevStage(stage);
    });
  });

  document.getElementById('btn-dev-boss').addEventListener('click', launchDevBoss);
  document.getElementById('btn-dev-bomb').addEventListener('click', () => {
    if (!requireRegisteredCaptain(renderDevMenu)) return;
    state.devMode = true; setMissionActive(true); state.rng = mulberry32(xmur3(generateSeedCode())());
    const a = pickRandomAgent();
    showToast(`🎲 Test Fase 2 con ${a.name}`, 'gold');
    runBossBombPuzzlePhase(a, 440, (r) => { showToast(r.toast, r.cleared ? 'emerald' : 'red'); setTimeout(renderDevMenu, 700); });
  });
  document.getElementById('btn-dev-snake').addEventListener('click', () => {
    if (!requireRegisteredCaptain(renderDevMenu)) return;
    state.devMode = true; setMissionActive(true); state.rng = mulberry32(xmur3(generateSeedCode())());
    const a = pickRandomAgent();
    showToast(`🎲 Test Fase 3 con ${a.name}`, 'gold');
    runBossSnakePhase(a, 380, (r) => { showToast(r.toast, r.cleared ? 'emerald' : 'red'); setTimeout(renderDevMenu, 700); });
  });
  document.getElementById('btn-dev-rpg').addEventListener('click', () => {
    if (!requireRegisteredCaptain(renderDevMenu)) return;
    state.devMode = true; setMissionActive(true); state.rng = mulberry32(xmur3(generateSeedCode())());
    const a = pickRandomAgent();
    showToast(`🎲 Test Fase 4 RPG con Comandante ${a.name}`, 'gold');
    runBossRpgPhase(a, 320, (r) => { showToast(r.toast, r.cleared ? 'emerald' : 'red'); setTimeout(renderDevMenu, 700); });
  });
  document.getElementById('btn-dev-credits').addEventListener('click', () => renderCredits(() => {}));
  document.getElementById('btn-dev-briefing').addEventListener('click', () => renderBriefing(renderDevMenu));

  document.querySelectorAll('[data-dev-story]').forEach(btn => {
    btn.addEventListener('click', () => renderStory(btn.dataset.devStory, renderDevMenu));
  });
}
