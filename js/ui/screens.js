/*************************************************************************
 * UI SCREENS — Home, Selezione Agente e Modale Conferma Uscita
 *************************************************************************/
const screenEl = document.getElementById('screen');
const exitModalEl = document.getElementById('exit-modal');

function openExitModal() {
  state.paused = true;
  const intro = document.querySelector('.mission-intro');
  if (intro) intro.style.animationPlayState = 'paused';
  saveActiveMission();
  document.getElementById('exit-modal-text').textContent = state.trainingMode
    ? 'Vuoi interrompere l’allenamento e tornare alla scelta dei livelli?'
    : !state.devMode && state.stageResults.length === 0
    ? 'Il primo stage non viene salvato: uscendo ricomincerai da capo.'
    : 'La missione verrà salvata: potrai riprenderla dalla Base Segreta. Se eri in un minigioco, lo stage ripartirà dall’inizio.';
  exitModalEl.classList.remove('hidden');
  exitModalEl.classList.add('flex');
}

function closeExitModal() {
  exitModalEl.classList.add('hidden');
  exitModalEl.classList.remove('flex');
  state.paused = false;
  const intro = document.querySelector('.mission-intro');
  if (intro) intro.style.animationPlayState = 'running';
}

// Schermata iniziale stile Call of Duty con grande bottone "ACCESSO MISSIONE"
function renderTitleScreen(onEnter) {
  clearLoops();
  setMissionActive(false);
  closeExitModal();
  if (typeof setMusic === 'function') setMusic('menu');
  const captain = dbGetActiveCaptain();
  const alreadyUnlocked = typeof dbIsAct1Unlocked === 'function' && dbIsAct1Unlocked();

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-between gap-4 pop-in">
      <div class="flex-1 flex flex-col justify-between rounded-3xl border-2 border-emerald-500/40 bg-slate-950 relative overflow-hidden p-5 shadow-2xl">
        <!-- Sfondo splash art sfumato stile schermata titolo CoD -->
        <img src="assets/story/0-Intro.png" alt="CAT-SEALs" class="absolute inset-0 w-full h-full object-cover opacity-30 scale-105 pointer-events-none select-none" />
        <div class="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-slate-950/95 pointer-events-none"></div>

        <!-- Angoli mirino HUD militare -->
        <div class="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-emerald-400/80 pointer-events-none"></div>
        <div class="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-emerald-400/80 pointer-events-none"></div>
        <div class="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-amber-400/80 pointer-events-none"></div>
        <div class="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-amber-400/80 pointer-events-none"></div>

        <!-- Header classificato -->
        <div class="relative z-10 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest">
          <span class="inline-flex items-center gap-1.5 text-emerald-300 font-bold">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            TASK FORCE 04 • ONLINE
          </span>
          <span class="text-amber-300/90 font-bold">
            ${alreadyUnlocked ? '✓ SBLOCCATO' : 'CLASSIFICATO'}
          </span>
        </div>

        <!-- Titolo centrale stile Call of Duty -->
        <div class="relative z-10 text-center my-6">
          <div class="inline-block px-3 py-1 rounded bg-amber-400/15 border border-amber-400/50 font-mono text-[10px] font-extrabold text-amber-300 uppercase tracking-[0.22em] mb-3">
            SECRET SANTA • SPEC OPS
          </div>
          <h2 class="font-mono font-black text-4xl sm:text-5xl tracking-tight text-white drop-shadow-[0_4px_18px_rgba(16,185,129,0.35)]">
            CAT-SEALs
          </h2>
          <div class="h-0.5 w-32 mx-auto my-3 bg-gradient-to-r from-transparent via-emerald-400 to-transparent"></div>
          <p class="font-mono font-extrabold text-xs sm:text-sm text-emerald-300 uppercase tracking-[0.24em]">
            Operazione Anti-Ananas
          </p>
          ${captain ? `
            <div class="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/85 border border-emerald-500/40 font-mono text-[10px] text-slate-200">
              <span>🪪 ${dbGetCaptainTitle(captain)}:</span>
              <strong class="text-amber-300">${captain.name}</strong>
              <span class="text-slate-500">• ${captain.code}</span>
            </div>
          ` : `
            <p class="mt-4 font-mono text-[11px] text-slate-300/90">
              4 Agenti Felini • 1 Missione Critica • Marzo USA
            </p>
          `}
        </div>

        <!-- Grande bottone stile Call of Duty + Pannello Password Atto 1 -->
        <div class="relative z-10 space-y-2.5">
          <button id="btn-cod-access" class="cod-btn w-full py-5 px-5 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:from-emerald-400 hover:via-teal-300 hover:to-amber-300 transition text-slate-950 flex flex-col items-center justify-center border-2 border-white/25">
            <span class="font-mono text-[10px] font-black uppercase tracking-[0.28em] text-slate-950/75">
              ${alreadyUnlocked ? '// ATTO 1 AUTORIZZATO' : '// AUTORIZZAZIONE RICHIESTA'}
            </span>
            <span id="btn-cod-label" class="font-mono font-black text-xl sm:text-2xl uppercase tracking-[0.14em] mt-0.5">
              ▶ ACCESSO MISSIONE
            </span>
          </button>

          <!-- Terminale inserimento password Atto 1 (si apre al click del bottone) -->
          <form id="cod-auth-panel" class="hidden terminal-screen border-2 border-amber-400/70 rounded-2xl p-3.5 space-y-2.5 pop-in">
            <div class="flex items-center justify-between font-mono text-[10px]">
              <span class="text-amber-300 font-extrabold uppercase tracking-wider">🔐 PASSWORD ATTO 1</span>
              <span id="cod-auth-status" class="text-emerald-400/80 uppercase">IN ATTESA</span>
            </div>
            <div class="relative flex items-center">
              <input
                id="cod-password-input"
                type="password"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
                placeholder="Inserisci codice di accesso..."
                class="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-slate-950 border-2 border-emerald-500/40 focus:border-amber-400 focus:outline-none text-white font-mono text-sm placeholder:text-slate-600"
              />
              <button id="btn-toggle-pwd" type="button" title="Mostra/Nascondi" class="absolute right-2 px-2 py-1 rounded-lg text-slate-400 hover:text-amber-300 text-xs font-mono">
                👁
              </button>
            </div>
            <div id="cod-auth-error" class="hidden font-mono text-[11px] font-bold text-red-400 text-center">
              ❌ ACCESSO NEGATO — PASSWORD ERRATA
            </div>
            <div class="grid grid-cols-3 gap-2">
              <button id="btn-cod-cancel" type="button" class="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-[11px] font-bold uppercase">
                Indietro
              </button>
              <button id="btn-cod-submit" type="submit" class="col-span-2 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-amber-400 hover:from-emerald-400 hover:to-amber-300 text-slate-950 font-mono text-xs font-black uppercase tracking-wider">
                🔓 Sblocca Atto 1
              </button>
            </div>
          </form>

          <div class="flex items-center justify-between font-mono text-[9px] text-slate-400 uppercase px-1">
            <span>SAT-LINK: CONNESSO</span>
            <span>PROTOCOLLO ATTO 1 • PROTETTO</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const act1Password = (ACTS[0] && ACTS[0].accessPassword) || 'p4st1s0p4s0';
  const accessBtn = document.getElementById('btn-cod-access');
  const labelEl = document.getElementById('btn-cod-label');
  const authPanel = document.getElementById('cod-auth-panel');
  const pwdInput = document.getElementById('cod-password-input');
  const togglePwdBtn = document.getElementById('btn-toggle-pwd');
  const errEl = document.getElementById('cod-auth-error');
  const statusEl = document.getElementById('cod-auth-status');
  const submitBtn = document.getElementById('btn-cod-submit');
  let entering = false;

  function openAuthPanel() {
    accessBtn.classList.add('hidden');
    authPanel.classList.remove('hidden');
    errEl.classList.add('hidden');
    setTimeout(() => pwdInput && pwdInput.focus(), 60);
  }

  accessBtn.addEventListener('click', () => {
    if (entering) return;
    if (typeof sfx === 'function') sfx('access');
    if (alreadyUnlocked) {
      entering = true;
      accessBtn.disabled = true;
      if (labelEl) labelEl.textContent = '✓ ACCESSO AUTORIZZATO';
      state.activeSubTimer = setTimeout(() => {
        clearLoops();
        onEnter();
      }, 540);
      return;
    }
    openAuthPanel();
  });

  document.getElementById('btn-cod-cancel').addEventListener('click', () => {
    if (entering) return;
    authPanel.classList.add('hidden');
    accessBtn.classList.remove('hidden');
    pwdInput.value = '';
    errEl.classList.add('hidden');
  });

  togglePwdBtn.addEventListener('click', () => {
    const isHidden = pwdInput.type === 'password';
    pwdInput.type = isHidden ? 'text' : 'password';
    togglePwdBtn.textContent = isHidden ? '🙈' : '👁';
    pwdInput.focus();
  });

  authPanel.addEventListener('submit', (e) => {
    e.preventDefault();
    if (entering) return;

    const entered = pwdInput.value.trim();

    if (entered === act1Password) {
      entering = true;
      if (typeof sfx === 'function') sfx('access');
      if (typeof dbMarkAct1Unlocked === 'function') dbMarkAct1Unlocked();
      errEl.classList.add('hidden');
      pwdInput.disabled = true;
      submitBtn.disabled = true;
      statusEl.textContent = 'AUTORIZZATO';
      statusEl.className = 'text-emerald-300 font-extrabold uppercase';
      submitBtn.textContent = '✓ ACCESSO CONSENTITO';
      state.activeSubTimer = setTimeout(() => {
        clearLoops();
        onEnter();
      }, 360);
    } else {
      errEl.classList.remove('hidden');
      statusEl.textContent = 'NEGATO';
      statusEl.className = 'text-red-400 font-extrabold uppercase';
      authPanel.classList.remove('shake');
      void authPanel.offsetWidth;
      authPanel.classList.add('shake');
      pwdInput.select();
      pwdInput.focus();
    }
  });
}

function renderHome() {
  clearLoops();
  const activeMission = loadActiveMission();
  setMissionActive(false);
  state.banishedBossAgentId = null;
  closeExitModal();
  if (typeof setMusic === 'function') setMusic('menu');
  const save = loadSave();
  const captain = dbGetActiveCaptain();
  const achMap = typeof dbGetAchievements === 'function' ? dbGetAchievements() : {};
  const unredeemed = Object.values(achMap).filter(v => v && !v.redeemedAt).length;
  const totalUnlocked = Object.keys(achMap).length;
  if (!activeMission && typeof dbAnnounceNikoReturn === 'function' && dbAnnounceNikoReturn()) {
    showToast('🎉 SHADOW è tornato in servizio!', 'emerald');
  }

  screenEl.innerHTML = `
    <div id="home-screen" class="flex-1 flex flex-col justify-between gap-3.5 pop-in">
      <!-- Barra CATpitano, allenamento e Premietti -->
      <div class="flex items-stretch gap-2">
        <button id="btn-captain-profile" class="flex-1 min-w-0 text-left flex items-center justify-between gap-2 bg-cardDark/90 hover:bg-slate-800/90 border border-emerald-500/35 rounded-2xl px-3 py-2.5 transition shadow">
          <div class="flex items-center gap-2 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/50 ${save.secretCleared ? 'hidden sm:flex' : 'flex'} items-center justify-center text-base shrink-0">🪪</div>
            <div class="min-w-0">
              <div class="font-mono text-[9px] text-emerald-400 uppercase tracking-widest truncate">${captain ? dbGetCaptainTitle(captain) : 'CATpitano/a'}</div>
              <div class="font-black text-xs text-white truncate">
                ${captain ? captain.name : 'Non registrato'}
                ${captain ? `<span class="font-mono font-bold text-[9px] text-amber-300 ml-1">${captain.code}</span>` : ''}
              </div>
            </div>
          </div>
          <span class="${save.secretCleared ? 'hidden sm:inline-flex' : ''} shrink-0 px-2 py-1 rounded-xl bg-slate-900 border border-slate-700 font-mono text-[9px] font-bold text-slate-300 uppercase">
            ${captain ? '▾' : '▶'}
          </span>
        </button>

        ${save.secretCleared ? `
          <button id="btn-training" type="button" aria-label="Miciaddestramento" class="w-20 shrink-0 flex flex-col items-center justify-center px-1 py-2 rounded-2xl bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/55 transition shadow">
            <span class="text-base leading-none">🎯</span>
            <span class="font-mono text-[8px] leading-tight font-extrabold text-sky-300 uppercase mt-0.5">Mici<br/>addestramento</span>
          </button>
        ` : ''}
        <button id="btn-premietti" class="shrink-0 flex flex-col items-center justify-center px-3 py-2 rounded-2xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/55 transition shadow relative">
          <span class="text-base leading-none">🍖</span>
          <span class="font-mono text-[9px] font-extrabold text-amber-300 uppercase mt-0.5">Premietti</span>
          <span class="font-mono text-[8px] text-amber-200/80">${totalUnlocked}/${typeof PREMIETTI !== 'undefined' ? getVisiblePremietti(achMap).length : 10}</span>
          ${unredeemed > 0 ? `<span class="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white font-mono text-[9px] font-black flex items-center justify-center shadow">${unredeemed}</span>` : ''}
        </button>
      </div>

      <!-- Hero Card -->
      <div class="bg-cardDark border border-emerald-500/30 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div class="absolute -right-6 -top-6 text-7xl opacity-10 rotate-12 select-none">🍍</div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <div class="inline-flex min-w-0 items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold uppercase">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <span class="truncate">Dossier Segreto • Secret Santa</span>
          </div>
          <button id="btn-replay-intro" type="button" class="relative shrink-0 px-2.5 py-1 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-700/80 text-slate-300 font-mono text-[10px] font-bold uppercase transition">
            📖 Intro
          </button>
        </div>
        <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight mb-2">
          Operazione <span class="text-emerald-400">Anti-Ananas</span>
        </h2>
        <p class="text-slate-300 text-sm leading-relaxed mb-4">
          A marzo la <strong class="text-white">Brina</strong> vola in America per lavoro e pallavolo.
          I 4 agenti segreti <span class="font-mono text-emerald-300">CAT-SEALs</span> devono infiltrarsi e impedirle di cedere alla tentazione della <strong>pizza all’ananas</strong>!
        </p>

        <!-- Record salvati (Grado e Partite cliccabili!) -->
        <div class="grid grid-cols-3 gap-2 mb-4">
          <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-2 text-center flex flex-col justify-center">
            <div class="text-[9px] font-mono text-slate-400 uppercase">Record</div>
            <div class="font-mono font-extrabold text-tacticalGold text-sm">${save.bestScore}</div>
          </div>
          <button id="btn-show-ranks" type="button" class="bg-slate-900/70 hover:bg-slate-800 active:scale-95 transition border border-emerald-500/35 rounded-xl p-2 text-center flex flex-col justify-center">
            <div class="text-[9px] font-mono text-emerald-300/80 uppercase">Grado 🎖️</div>
            <div class="font-mono font-extrabold text-emerald-300 text-[11px] sm:text-xs leading-tight break-words">${save.bestRank}</div>
          </button>
          <button id="btn-show-history" type="button" class="bg-slate-900/70 hover:bg-slate-800 active:scale-95 transition border border-sky-400/35 rounded-xl p-2 text-center flex flex-col justify-center">
            <div class="text-[9px] font-mono text-sky-300/80 uppercase">Partite 📋</div>
            <div class="font-mono font-extrabold text-white text-sm">${save.plays}</div>
          </button>
        </div>

        ${activeMission ? `
          <div class="bg-sky-500/10 border border-sky-400/50 rounded-2xl p-3 mb-2">
            <div class="font-mono text-[10px] font-black text-sky-200 uppercase tracking-wider">📡 Missione salvata</div>
            <p class="text-[11px] text-slate-300 mt-1">${activeMission.inBoss ? 'Assalto allo Studio Ovale' : activeMission.stageIndex >= ACTS.find(a => a.id === activeMission.actId).stages.length ? 'Resoconto missione pronto' : `Stage ${activeMission.stageIndex + 1} di ${ACTS.find(a => a.id === activeMission.actId).stages.length}`} • ${activeMission.score} pt • Codice ${activeMission.seedStr}</p>
            <button id="btn-resume-mission" type="button" class="w-full mt-2 py-3 rounded-xl bg-gradient-to-r from-sky-400 to-emerald-400 text-slate-950 font-mono font-black text-xs uppercase tracking-wider">▶ Riprendi missione</button>
            <button id="btn-new-mission" type="button" class="w-full mt-1.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 font-mono text-[10px] font-bold uppercase">Abbandona salvataggio e inizia da capo</button>
          </div>
        ` : `
          <button id="btn-start" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20">
            ▶ Avvia Atto 1: Marzo USA
          </button>
        `}
        <button id="btn-open-challenge" class="w-full py-2.5 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 border border-sky-400/50 text-sky-200 font-mono text-[11px] font-bold uppercase tracking-wider transition mt-2">
          🏁 Gioca / Condividi una Sfida
        </button>
        ${typeof isRunningStandalone === 'function' && !isRunningStandalone() ? `
          <button id="btn-install-pwa" class="w-full mt-2 py-2 rounded-xl bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider transition">
            📲 Installa App sul Dispositivo
          </button>
        ` : ''}
      </div>

      <!-- Lista Squadra (Dossier cliccabili) -->
      <div class="bg-cardDark/80 border border-slate-800 rounded-2xl p-3.5">
        <div class="flex items-center justify-between mb-2.5">
          <span class="font-mono text-xs font-bold text-slate-300 uppercase tracking-wider">La Squadra CAT-SEALs</span>
          <button id="btn-open-team-dossier" type="button" class="text-[10px] font-mono text-emerald-400/90 hover:text-emerald-300 transition">
            📂 Tocca per Dossier
          </button>
        </div>
        <div class="grid grid-cols-2 gap-2">
          ${ROSTER.map(a => `
            <button data-dossier-agent="${a.id}" class="text-left flex items-center gap-2 bg-slate-900/70 hover:bg-slate-800/90 active:scale-[0.98] transition border ${a.borderClass} rounded-xl p-2 group">
              ${renderAgentAvatar(a, 'w-10 h-10')}
              <div class="min-w-0 flex-1">
                <div class="font-bold text-xs text-white truncate">${a.name}</div>
                <div class="text-[9px] font-mono text-slate-400 truncate">${a.tag}</div>
              </div>
              <span class="text-xs text-slate-500 group-hover:text-emerald-300 transition shrink-0">›</span>
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Espansioni Future (Atto 2 & Atto 3) -->
      <div class="grid grid-cols-2 gap-2">
        ${ACTS.slice(1).map(act => `
          <div class="bg-slate-900/50 border border-slate-800 rounded-2xl p-3 opacity-60">
            <div class="text-[9px] font-mono text-slate-500 uppercase">🔒 In arrivo</div>
            <div class="font-bold text-xs text-slate-300 mt-0.5">${act.title}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div id="challenge-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
      <form id="challenge-form" class="w-full max-w-sm bg-cardDark border-2 border-sky-400/60 rounded-3xl p-5 shadow-2xl pop-in space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-mono font-black text-sm text-sky-200 uppercase">🏁 Sfida CAT-SEALs</h3>
          <button id="btn-challenge-close" type="button" class="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-200 font-mono text-xs font-bold">✕</button>
        </div>
        <p class="text-xs text-slate-300">Inserisci un codice condiviso o generane uno. Stesso codice = stessi eventi e stessa regola speciale.</p>
        <input id="challenge-code" type="text" maxlength="9" autocomplete="off" placeholder="CS-ABC234" class="w-full px-3 py-3 rounded-xl bg-slate-950 border border-sky-400/50 text-white font-mono font-bold text-center tracking-widest uppercase" />
        <div id="challenge-error" class="hidden text-xs text-red-300 font-mono text-center">Codice non valido. Usa il formato CS-ABC234.</div>
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-generate-challenge" type="button" class="py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[10px] font-bold uppercase">🎲 Genera codice</button>
          <button type="submit" class="py-2.5 rounded-xl bg-sky-400 text-slate-950 font-mono text-[10px] font-black uppercase">▶ Avvia sfida</button>
        </div>
      </form>
    </div>

    <!-- Modale Info (Gradi o Storico Partite) -->
    <div id="home-info-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
      <div class="w-full max-w-md max-h-[82vh] flex flex-col bg-cardDark border-2 border-emerald-500/50 rounded-3xl p-5 shadow-2xl pop-in">
        <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
          <h3 id="home-info-title" class="font-mono font-black text-sm text-emerald-300 uppercase"></h3>
          <button id="btn-home-info-close" type="button" class="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-bold">✕</button>
        </div>
        <div id="home-info-body" class="mt-3 overflow-y-auto space-y-2 pr-0.5"></div>
      </div>
    </div>
  `;

  const infoModal = document.getElementById('home-info-modal');
  const infoTitle = document.getElementById('home-info-title');
  const infoBody = document.getElementById('home-info-body');
  const closeInfoModal = () => {
    infoModal.classList.add('hidden');
    infoModal.classList.remove('flex');
  };
  document.getElementById('btn-home-info-close').addEventListener('click', closeInfoModal);
  infoModal.addEventListener('click', (e) => { if (e.target === infoModal) closeInfoModal(); });

  document.getElementById('btn-show-ranks').addEventListener('click', () => {
    infoTitle.textContent = '🎖️ Gradi & Fasce Punteggio';
    infoBody.innerHTML = RANKS.map(r => {
      const isMine = save.bestRank === r.name;
      return `
        <div class="rounded-2xl border p-3 ${isMine ? 'bg-emerald-500/15 border-emerald-400' : 'bg-slate-900/80 border-slate-800'}">
          <div class="flex items-center justify-between gap-2">
            <div class="font-black text-xs text-white">${r.icon} ${r.name} ${isMine ? '<span class="text-[9px] font-mono text-emerald-300">(TUO)</span>' : ''}</div>
            <span class="font-mono text-[10px] font-bold text-amber-300 shrink-0">${r.rangeLabel}</span>
          </div>
          <p class="text-[11px] text-slate-300 mt-1">${r.desc}</p>
        </div>
      `;
    }).join('');
    infoModal.classList.remove('hidden');
    infoModal.classList.add('flex');
  });

  document.getElementById('btn-show-history').addEventListener('click', () => {
    infoTitle.textContent = '📋 Storico Partite';
    const history = (captain && Array.isArray(captain.history)) ? captain.history : [];
    if (!history.length) {
      infoBody.innerHTML = `
        <div class="text-center py-6 font-mono text-xs text-slate-400">
          Nessuna partita completata registrata ancora.<br/>Avvia Atto 1 per iniziare il tuo dossier! 🐾
        </div>
      `;
    } else {
      infoBody.innerHTML = history.map((m, idx) => {
        const dt = new Date(m.date);
        const dateStr = isNaN(dt.getTime()) ? '' : dt.toLocaleString('it-IT', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        return `
          <div class="rounded-2xl border border-slate-800 bg-slate-900/80 p-3 space-y-1.5">
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-[10px] text-slate-400">#${history.length - idx} • ${dateStr} • ${m.seed || ''}</span>
              <span class="font-mono font-black text-sm text-tacticalGold">${m.score} pt</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="font-mono text-xs font-bold text-emerald-300">Grado: ${m.rank}</span>
              ${m.bossCleared ? '<span class="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-400/20 border border-amber-400/60 text-amber-300 font-bold">👑 BOSS KO</span>' : ''}
            </div>
            ${m.stages && m.stages.length ? `
              <div class="pt-1 border-t border-slate-800/90 space-y-0.5">
                ${m.stages.map(s => `
                  <div class="flex items-center justify-between text-[10px] text-slate-300">
                    <span class="truncate">${s.success ? '✅' : '💥'} ${getStageDisplayTitle(s)} (${s.agent})</span>
                    <span class="font-mono text-amber-300 ml-2">+${s.points}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
    }
    infoModal.classList.remove('hidden');
    infoModal.classList.add('flex');
  });

  document.getElementById('btn-captain-profile').addEventListener('click', () => {
    if (dbGetActiveCaptain() || dbListCaptains().length) {
      renderCaptainManager(renderHome);
    } else {
      renderCaptainSetup(renderHome);
    }
  });
  document.getElementById('btn-premietti').addEventListener('click', () => {
    if (typeof renderPremietti === 'function') renderPremietti(renderHome);
  });
  document.getElementById('btn-training')?.addEventListener('click', enterTraining);
  const startButton = document.getElementById('btn-start');
  if (startButton) startButton.addEventListener('click', () => startNewMission('act1'));
  const resumeButton = document.getElementById('btn-resume-mission');
  if (resumeButton) resumeButton.addEventListener('click', resumeActiveMission);
  const newMissionButton = document.getElementById('btn-new-mission');
  if (newMissionButton) {
    newMissionButton.addEventListener('click', () => {
      if (window.confirm('Abbandonare la missione salvata e iniziare una nuova Operazione Anti-Ananas?')) {
        startNewMission('act1');
      }
    });
  }
  const challengeModal = document.getElementById('challenge-modal');
  const challengeForm = document.getElementById('challenge-form');
  const challengeInput = document.getElementById('challenge-code');
  const challengeError = document.getElementById('challenge-error');
  const closeChallengeModal = () => {
    challengeModal.classList.add('hidden');
    challengeModal.classList.remove('flex');
  };
  document.getElementById('btn-open-challenge').addEventListener('click', () => {
    challengeModal.classList.remove('hidden');
    challengeModal.classList.add('flex');
    challengeInput.value = generateSeedCode();
    challengeError.classList.add('hidden');
    challengeInput.focus();
  });
  document.getElementById('btn-challenge-close').addEventListener('click', closeChallengeModal);
  challengeModal.addEventListener('click', (e) => { if (e.target === challengeModal) closeChallengeModal(); });
  document.getElementById('btn-generate-challenge').addEventListener('click', () => {
    challengeInput.value = generateSeedCode();
    challengeError.classList.add('hidden');
  });
  challengeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = normalizeMissionSeed(challengeInput.value);
    if (!code) {
      challengeError.classList.remove('hidden');
      challengeInput.focus();
      return;
    }
    if (loadActiveMission() && !window.confirm('Abbandonare la missione salvata e iniziare la sfida?')) return;
    closeChallengeModal();
    startNewMission('act1', code, true);
  });
  document.getElementById('btn-replay-intro').addEventListener('click', () => renderStory('intro', renderHome));
  document.getElementById('btn-open-team-dossier').addEventListener('click', () => {
    renderAgentDossier(ROSTER[0].id, renderHome);
  });
  const installBtn = document.getElementById('btn-install-pwa');
  if (installBtn && typeof triggerPwaInstall === 'function') {
    installBtn.addEventListener('click', triggerPwaInstall);
  }
  document.querySelectorAll('[data-dossier-agent]').forEach(btn => {
    btn.addEventListener('click', () => renderAgentDossier(btn.dataset.dossierAgent, renderHome));
  });
}

function renderMissionIntro(number, title, onComplete) {
  clearLoops();
  if (typeof setMusic === 'function') setMusic(null);
  if (typeof sfx === 'function') sfx('missionStart');
  screenEl.innerHTML = `
    <div id="mission-intro" class="mission-intro flex-1 flex flex-col items-center justify-center text-center" role="status">
      <div aria-hidden="true" class="font-mono font-black text-4xl sm:text-5xl text-white uppercase tracking-wider"><span id="mission-intro-number"></span><span id="mission-intro-number-cursor" class="type-cursor text-emerald-400">█</span></div>
      <div aria-hidden="true" class="mt-3 px-4 font-mono font-bold text-sm sm:text-lg text-emerald-300 uppercase"><span id="mission-intro-title"></span><span id="mission-intro-title-cursor" class="type-cursor text-emerald-400" style="display:none">█</span></div>
    </div>
  `;
  const heading = Array.from(`MISSIONE ${number}`);
  const subtitle = Array.from(title);
  const introEl = document.getElementById('mission-intro');
  const headingEl = document.getElementById('mission-intro-number');
  const titleEl = document.getElementById('mission-intro-title');
  const headingCursor = document.getElementById('mission-intro-number-cursor');
  const titleCursor = document.getElementById('mission-intro-title-cursor');
  introEl.setAttribute('aria-label', `${heading.join('')}: ${title}`);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const durationMs = 3000;
  const typingMs = Math.min(60, 2000 / (heading.length + subtitle.length));
  if (reducedMotion) {
    headingEl.textContent = heading.join('');
    titleEl.textContent = subtitle.join('');
    headingCursor.style.display = 'none';
  }
  let remaining = durationMs;
  let lastTick = performance.now();
  state.activeTimer = setInterval(() => {
    const now = performance.now();
    if (!state.paused) remaining -= now - lastTick;
    lastTick = now;
    if (!reducedMotion) {
      const visible = Math.floor((durationMs - remaining) / typingMs);
      headingEl.textContent = heading.slice(0, visible).join('');
      titleEl.textContent = subtitle.slice(0, Math.max(0, visible - heading.length)).join('');
      const writingTitle = visible >= heading.length && visible < heading.length + subtitle.length;
      headingCursor.style.display = visible >= heading.length ? 'none' : 'inline-block';
      titleCursor.style.display = writingTitle ? 'inline-block' : 'none';
    }
    if (remaining <= 0) {
      clearLoops();
      onComplete();
    }
  }, 25);
}

function renderStageSelect() {
  clearLoops();
  const act = getCurrentAct();
  const stage = act.stages[state.stageIndex];
  if (!stage) {
    renderSummary();
    return;
  }

  // Mostra il BRIEFING operativo stile Mission: Impossible prima della Missione 1
  if (state.stageIndex === 0 && !state.seenBriefing && typeof renderBriefing === 'function') {
    state.seenBriefing = true;
    renderBriefing(renderStageSelect);
    return;
  }

  if (!state.seenStageBanners[stage.id]) {
    renderMissionIntro(state.stageIndex + 1, stage.title.replace(/^Stage\s+\d+:\s*/i, ''), () => {
      state.seenStageBanners[stage.id] = true;
      renderStageSelect();
    });
    return;
  }

  // Mostra l'intermezzo a fumetti prima della scelta agente (una volta per stage)
  if (typeof STORY_SCENES !== 'undefined' && STORY_SCENES[stage.id] && !state.seenStageIntros[stage.id]) {
    state.seenStageIntros[stage.id] = true;
    renderStory(stage.id, renderStageSelect);
    return;
  }

  // Evento contestuale allo stage e deterministico per il codice missione.
  const stageEvents = act.eventsPool.filter(event => event.stageId === stage.id);
  if (!state.currentEvent || state.currentEvent.stageId !== stage.id) {
    state.currentEvent = stageEvents[Math.floor(state.rng() * stageEvents.length)];
    state.eventApproach = 'steady';
  }
  state.selectedAgentId = null;
  const previousResult = state.stageResults[state.stageResults.length - 1];
  const deployedIds = new Set(state.stageResults.map(result => result.agentId).filter(Boolean));
  const nikoInfirmary = typeof dbNikoUnavailable === 'function' && dbNikoUnavailable();
  const relay = state.challengeMode && state.challengeRule.id === 'staffetta';
  const reopenRelay = relay && nikoInfirmary && !ROSTER.some(a => a.id !== 'niko' && !deployedIds.has(a.id));
  saveActiveMission();

  screenEl.innerHTML = `
    <div class="stage-select-screen flex-1 min-h-0 flex flex-col gap-3 pop-in">
      <!-- Progress bar stage -->
      <div class="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
        <span>MISSIONE <strong class="text-emerald-400">${state.stageIndex + 1}/${act.stages.length}</strong></span>
        <span>${state.challengeMode ? `🏁 ${state.challengeRule.name} • ` : ''}CODICE: <strong class="text-slate-200">${state.seedStr}</strong></span>
      </div>
      <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div class="h-full bg-emerald-400 transition-all" style="width:${((state.stageIndex) / act.stages.length) * 100}%"></div>
      </div>

      <!-- Briefing Stage -->
      <div class="bg-cardDark border border-emerald-500/30 rounded-2xl p-4 shadow-lg">
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <h2 class="font-mono font-extrabold text-sm sm:text-base text-white">${stage.title}</h2>
          <span class="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-300">
            Top: ${stage.bestStatLabel}
          </span>
        </div>
        <p class="text-xs text-slate-300 leading-relaxed mb-2.5">${stage.objective}</p>
        <div class="bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2 text-[11px] text-red-200 font-mono">
          ⚠️ ALERT: "${state.currentEvent.text}"
        </div>
        <div class="grid grid-cols-2 gap-2 mt-2">
          <button data-event-approach="steady" type="button" class="event-approach py-2 rounded-xl border font-mono text-[10px] font-bold uppercase ${state.eventApproach === 'steady' ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200' : 'bg-slate-900 border-slate-700 text-slate-400'}">
            🛡️ Prudente
          </button>
          <button data-event-approach="bold" type="button" class="event-approach py-2 rounded-xl border font-mono text-[10px] font-bold uppercase ${state.eventApproach === 'bold' ? 'bg-rose-500/15 border-rose-400 text-rose-200' : 'bg-slate-900 border-slate-700 text-slate-400'}">
            🔥 Audace +70 pt
          </button>
        </div>
        ${state.challengeMode ? `<div class="mt-2 text-[10px] font-mono text-sky-200">REGOLA SFIDA: ${state.challengeRule.desc}</div>` : ''}
      </div>

      <!-- Griglia selezione 4 CAT-SEALs (tocco per scegliere, pressione prolungata per schierare) -->
      <div id="stage-select-prompt" class="text-center text-[11px] font-mono text-amber-300 font-bold uppercase tracking-wider mt-0.5 animate-pulse">
        👆 Scegli l’agente da mandare in campo:
      </div>
      <div id="squad-combo-prompt" class="hidden text-center text-[11px] font-mono text-sky-200 bg-sky-500/10 border border-sky-400/30 rounded-xl px-3 py-2"></div>
      ${reopenRelay ? '<div class="text-center text-[10px] font-mono text-amber-300">🏥 Squadra ridotta: puoi schierare di nuovo un agente disponibile.</div>' : ''}

      <div class="grid grid-cols-2 gap-2.5">
        ${ROSTER.map(a => {
          const risk = getRiskBonus(a, stage);
          const inInfirmary = a.id === 'niko' && nikoInfirmary;
          const unavailable = inInfirmary || (relay && !reopenRelay && deployedIds.has(a.id));
          return `
            <div class="agent-card relative bg-cardDark border-2 ${a.borderClass} rounded-2xl shadow-md ${unavailable ? '' : 'select-pulse'}">
            <button data-agent="${a.id}" type="button" ${unavailable ? 'disabled' : ''} class="hold-card relative overflow-hidden w-full h-full text-left hover:bg-slate-800/90 active:scale-[0.98] transition rounded-2xl p-2.5 flex flex-col ${inInfirmary ? 'grayscale pb-9' : ''} ${unavailable ? 'opacity-35 cursor-not-allowed' : ''}">
              <span class="hold-fill" aria-hidden="true"></span>
              <div class="flex items-center gap-2">
                <span class="w-12 h-12 shrink-0" aria-hidden="true"></span>
                <div class="min-w-0 flex-1">
                  <div class="font-black text-xs text-white truncate">${a.name}</div>
                  <div class="inline-block text-[8px] font-mono px-1.5 py-0.5 rounded border ${a.badgeClass} mt-0.5">${a.tag}</div>
                  <div class="text-[9px] text-slate-400 truncate mt-0.5">${a.faction}</div>
                </div>
              </div>
              ${renderStatBars(a.stats)}
              ${unavailable && !inInfirmary ? '<div class="mt-2 text-[9px] font-mono text-slate-500">✓ GIÀ SCHIERATO</div>' : ''}
              <div class="mt-2 pt-1.5 border-t border-slate-800/80">
                <div class="text-[9px] font-bold text-slate-200 truncate">✨ ${a.traitName}</div>
                ${risk > 0 ? `<div class="text-[9px] font-mono text-amber-300 mt-0.5">🎲 Bonus Rischio: +${risk} pt</div>` : `<div class="text-[9px] font-mono text-emerald-400 mt-0.5">✓ Agente Ideale</div>`}
              </div>
            </button>
            <button data-agent-info="${a.id}" type="button" aria-label="Dettagli di ${a.name} per questa missione" class="absolute top-2.5 left-2.5 rounded-xl ${inInfirmary ? 'grayscale opacity-50' : ''} focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300">
              ${renderAgentAvatar(a, 'w-12 h-12')}
              <span aria-hidden="true" class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-slate-950 border border-emerald-400/70 flex items-center justify-center text-[10px] shadow">📋</span>
            </button>
            ${inInfirmary ? '<div class="absolute bottom-1 right-1 px-2 py-1 rounded-lg bg-red-700 border border-red-300 text-white text-[9px] font-mono font-black">🏥 INFERMERIA</div>' : ''}
            </div>
          `;
        }).join('')}
      </div>

      <div id="agent-info-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="agent-info-title">
        <div class="w-full max-w-sm max-h-[85dvh] overflow-y-auto bg-cardDark border-2 border-emerald-500/60 rounded-3xl p-4 shadow-2xl">
          <div class="flex items-center justify-between gap-2">
            <h3 id="agent-info-title" class="font-mono font-black text-sm text-white"></h3>
            <button id="btn-agent-info-close" type="button" aria-label="Chiudi dettagli agente" class="px-3 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold">✕</button>
          </div>
          <div id="agent-info-body" class="mt-3 space-y-2 text-xs text-slate-200 leading-relaxed"></div>
        </div>
      </div>
    </div>
  `;

  const promptEl = document.getElementById('stage-select-prompt');
  const comboPromptEl = document.getElementById('squad-combo-prompt');
  const cards = document.querySelectorAll('[data-agent]');
  const infoModal = document.getElementById('agent-info-modal');
  const infoClose = document.getElementById('btn-agent-info-close');
  let infoTrigger = null;

  function closeAgentInfo() {
    infoModal.classList.add('hidden');
    infoModal.classList.remove('flex');
    if (infoTrigger) infoTrigger.focus();
  }

  document.querySelectorAll('[data-agent-info]').forEach(button => {
    button.addEventListener('click', () => {
      const agent = getAgent(button.dataset.agentInfo);
      const stat = agent.stats[stage.bestStat];
      const risk = getRiskBonus(agent, stage);
      const impact = {
        memory: 'La Saggezza aumenta il tempo disponibile per trovare le coppie.',
        volley_tap: `La Velocità allarga le zone utili e dorate${agent.id === 'gigio' ? '.' : ' e rallenta il cursore.'}`,
        catch: 'La Forza aumenta i punti per ogni ananas colpito; il Carisma rallenta la caduta dei bersagli.',
        qte: 'Il Carisma rallenta la mano di Brina e aumenta la spinta delle mosse e delle ondate.'
      }[stage.type];
      const special = {
        memory: agent.id === 'gigio' ? 'Pisolino tattico: +10 secondi prima dei modificatori di difficoltà.' : '',
        volley_tap: agent.id === 'gigio' ? 'Pisolino tattico: il cursore si muove più lentamente.' : '',
        catch: agent.id === 'morga' ? 'Soffio intimidatorio: +3 secondi di gioco.' : '',
        qte: agent.id === 'gigio' ? 'Pisolino tattico: la mano di Brina avanza più lentamente.' : ''
      }[stage.type];
      const comparison = stat >= 4 ? 'alta' : stat === 3 ? 'intermedia' : 'bassa';
      infoTrigger = button;
      document.getElementById('agent-info-title').textContent = `${agent.name} • Missione ${state.stageIndex + 1}`;
      document.getElementById('agent-info-body').innerHTML = `
        <div class="flex justify-center">${renderAgentAvatar(agent, 'w-24 h-24')}</div>
        <p><strong class="text-amber-300">${stage.bestStatLabel}: ${stat}/5</strong> • statistica ${comparison} per questa missione.</p>
        <p>${impact}</p>
        ${stage.type === 'catch' ? `<p>Carisma/Soffio: <strong>${agent.stats.charisma}/5</strong>.</p>` : ''}
        ${special ? `<p class="text-emerald-300">✅ ${special}</p>` : ''}
        <p class="text-emerald-300">✅ In caso di vittoria: ${risk ? `moltiplicatore punti ×${agent.scoreMultiplier.toFixed(1)} e bonus rischio +${risk} pt` : 'nessun moltiplicatore o bonus rischio per l’agente ideale'}.</p>
        <p class="text-rose-300">⚠️ ${risk ? (stage.type === 'catch' ? 'Una Forza più bassa assegna meno punti per ananas.' : 'Una statistica più bassa rende questa prova meno favorevole.') : 'Nessun bonus rischio per questa statistica.'}</p>
      `;
      infoModal.classList.remove('hidden');
      infoModal.classList.add('flex');
      infoClose.focus();
    });
  });
  infoClose.addEventListener('click', closeAgentInfo);
  infoModal.addEventListener('click', (e) => {
    if (e.target === infoModal) closeAgentInfo();
  });
  infoModal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeAgentInfo();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      infoClose.focus();
    }
  });

  document.querySelectorAll('[data-event-approach]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.eventApproach = btn.dataset.eventApproach;
      saveActiveMission();
      document.querySelectorAll('[data-event-approach]').forEach(option => {
        const selected = option.dataset.eventApproach === state.eventApproach;
        option.className = `event-approach py-2 rounded-xl border font-mono text-[10px] font-bold uppercase ${selected
          ? state.eventApproach === 'bold'
            ? 'bg-rose-500/15 border-rose-400 text-rose-200'
            : 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
          : 'bg-slate-900 border-slate-700 text-slate-400'}`;
      });
    });
  });

  cards.forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const id = btn.getAttribute('data-agent');
      const ag = getAgent(id);
      const combo = previousResult ? getSquadCombo(previousResult.agentId, ag) : null;
      state.selectedAgentId = id;
      saveActiveMission();
      if (typeof sfx === 'function') sfx('click');

      cards.forEach(c => {
        const isSel = c.getAttribute('data-agent') === id;
        const card = c.closest('.agent-card');
        card.classList.remove('select-pulse', 'ring-2', 'ring-amber-300', 'bg-slate-800');
        if (isSel) card.classList.add('ring-2', 'ring-amber-300', 'bg-slate-800');
      });

      if (promptEl) {
        promptEl.classList.remove('animate-pulse', 'text-amber-300');
        promptEl.classList.add('text-emerald-300');
        promptEl.textContent = `✓ ${ag.name} pronto! Tieni premuto per schierarlo`;
      }
      if (comboPromptEl && combo) {
        comboPromptEl.textContent = `🤝 STAFFETTA: ${combo.text} (+${combo.points} pt se vinci)`;
        comboPromptEl.classList.remove('hidden');
      } else if (comboPromptEl) {
        comboPromptEl.classList.add('hidden');
      }
    });
    enableHoldToDeploy(btn);
  });

  // Sulla carta già scelta, una pressione prolungata conferma lo schieramento
  function enableHoldToDeploy(btn) {
    const HOLD_MS = 900;
    let timer = null;
    const cancel = () => {
      clearTimeout(timer);
      timer = null;
      btn.classList.remove('is-holding');
    };
    const start = () => {
      const id = btn.dataset.agent;
      if (timer || btn.disabled || state.selectedAgentId !== id) return;
      btn.classList.add('is-holding');
      timer = setTimeout(() => {
        cancel();
        if (!btn.isConnected || state.paused) return;
        if (typeof sfx === 'function') sfx('hit');
        haptic('hit');
        launchMinigame(stage, getAgent(id));
      }, HOLD_MS);
    };
    btn.addEventListener('pointerdown', (e) => { if (e.button === 0) start(); });
    ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(type => btn.addEventListener(type, cancel));
    btn.addEventListener('keydown', (e) => {
      if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) start();
    });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }
}
