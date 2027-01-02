/*************************************************************************
 * STAGE 5 SEGRETO — STUDIO OVALE: CANNONE TATTICO (PUNTA E SPARA A TURNI)
 * Scegli l'ordine dei 4 CAT-SEALs: ogni agente ha un potere balistico unico!
 *************************************************************************/
const CANNON_POWERS = {
  gigio: {
    badge: '💤 Slow-Mo & Mira',
    desc: 'Rallenta scudi e Trumper del 45% + mirino laser lungo (10 colpi, +50% pt).',
    ammo: 10,
    targetHits: 5,
    slowFactor: 0.55,
    bounces: 0,
    pierce: 0,
    spread: [0],
    shotSpeed: 540,
    aimLength: 360
  },
  niko: {
    badge: '⚡ Colpi Rimbalzanti',
    desc: 'I colpi rimbalzano fino a 2 volte sui muri laterali per aggirare gli scudi!',
    ammo: 9,
    targetHits: 5,
    slowFactor: 1.0,
    bounces: 2,
    pierce: 0,
    spread: [0],
    shotSpeed: 640,
    aimLength: 280
  },
  morga: {
    badge: '🔥 Soffio Perforante',
    desc: 'Ogni colpo attraversa 1 scudo senza fermarsi! (+30% pt).',
    ammo: 9,
    targetHits: 5,
    slowFactor: 0.92,
    bounces: 0,
    pierce: 1,
    spread: [0],
    shotSpeed: 590,
    aimLength: 240
  },
  sami: {
    badge: '💥 Raffica Tripla',
    desc: 'Spara 3 colpi a ventaglio alla volta per bucare ogni varco tra gli scudi!',
    ammo: 8,
    targetHits: 5,
    slowFactor: 1.0,
    bounces: 0,
    pierce: 0,
    spread: [-0.21, 0, 0.21],
    shotSpeed: 620,
    aimLength: 210
  }
};

function getTrumperMiniSvg(sizeClass = 'w-12 h-12') {
  return `
    <div class="${sizeClass} rounded-xl border-2 border-red-500/80 bg-slate-950 overflow-hidden shrink-0">
      <svg viewBox="0 0 64 64" class="w-full h-full block" aria-label="Cat-President Trumper">
        <rect width="64" height="64" fill="#1e1b4b"/>
        <rect width="64" height="5" fill="#dc2626" opacity="0.7"/>
        <rect y="9" width="64" height="4" fill="#dc2626" opacity="0.45"/>
        <!-- Giacca, camicia e cravattona -->
        <path d="M8 64 Q10 47 24 46 L40 46 Q54 47 56 64 Z" fill="#1e3a8a"/>
        <polygon points="24,46 40,46 32,58" fill="#f8fafc"/>
        <polygon points="30,51 34,51 36,64 28,64" fill="#ef4444"/>
        <!-- Orecchie a punta -->
        <path d="M10 30 L9 5 L28 18 Z" fill="#fb923c" stroke="#7c2d12" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M54 30 L55 5 L36 18 Z" fill="#fb923c" stroke="#7c2d12" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M13 23 L12.5 11 L22 18 Z" fill="#fda4af"/>
        <path d="M51 23 L51.500 11 L42 18 Z" fill="#fda4af"/>
        <!-- Muso tondo con guance pelose -->
        <path d="M32 16 C47 16 53 26 52 35 L57 38 L51 40 L55 44 L47 44 C43 49 38 51 32 51 C26 51 21 49 17 44 L9 44 L13 40 L7 38 L12 35 C11 26 17 16 32 16 Z" fill="#fb923c" stroke="#7c2d12" stroke-width="1.5" stroke-linejoin="round"/>
        <!-- Ciuffo presidenziale -->
        <path d="M13 25 C12 10 34 6 46 12 C52 14 56 20 55 25 C48 19 40 19 33 21 C26 23 19 22 13 25 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1.3"/>
        <path d="M20 17 C28 11 40 12 50 19" fill="none" stroke="#ca8a04" stroke-width="1"/>
        <!-- Occhi felini con pupilla verticale -->
        <path d="M17 29 Q23 27 29 33 Q22 37 17 29 Z" fill="#bef264" stroke="#431407" stroke-width="1.2"/>
        <path d="M47 29 Q41 27 35 33 Q42 37 47 29 Z" fill="#bef264" stroke="#431407" stroke-width="1.2"/>
        <ellipse cx="23" cy="32" rx="1.1" ry="2.8" fill="#0f172a"/>
        <ellipse cx="41" cy="32" rx="1.1" ry="2.8" fill="#0f172a"/>
        <!-- Musetto, nasino, ghigno e zannette -->
        <ellipse cx="27.500" cy="42" rx="6" ry="4.500" fill="#fff7ed"/>
        <ellipse cx="36.500" cy="42" rx="6" ry="4.500" fill="#fff7ed"/>
        <path d="M29 37.500 L35 37.500 L32 41 Z" fill="#f43f5e"/>
        <path d="M32 41 V43 M25 44 Q29 47 32 43 Q35 47 39 44" fill="none" stroke="#431407" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M27 45.500 L28.500 49 L30 45.500 Z M34 45.500 L35.500 49 L37 45.500 Z" fill="#fff"/>
        <!-- Baffi -->
        <path d="M22 40 L4 35 M22 42 L3 43 M23 44 L6 50 M42 40 L60 35 M42 42 L61 43 M41 44 L58 50" stroke="#fef3c7" stroke-width="0.9" stroke-linecap="round"/>
      </svg>
    </div>
  `;
}

function renderSecretBoss() {
  clearLoops();
  setMissionActive(true);
  state.inBoss = true;
  if (typeof setMusic === 'function') setMusic('boss');
  if (typeof sfx === 'function') sfx('bossLaugh');
  if (!state.devMode && !Number.isFinite(state.preBossScore)) {
    state.preBossScore = state.score;
  }

  const act = getCurrentAct();
  const boss = act.secretBoss;
  const BOSS_TOTAL_HP = state.challengeMode && state.challengeRule?.id === 'allarme' ? 560 : 500;
  let phase = state.bossProgress?.phase || 0;
  let decreeHp = state.bossProgress?.decreeHp ?? BOSS_TOTAL_HP;
  const usedAgents = { ...(state.bossProgress?.usedAgents || {}) };
  state.bossProgress = { phase, decreeHp, usedAgents };
  saveActiveMission();

  const BOSS_PHASES = [
    {
      id: 'cannon',
      title: '🚀 FASE 1: Cannone Tattico (fino a -60 HP)',
      subtitle: 'Tocca o trascina sull’arena per mirare con il laser, poi rilascia per sparare! Centra Trumper 5 volte (-12 HP a colpo) evitando gli scudi mobili.',
      powers: CANNON_POWERS
    },
    {
      id: 'bomb',
      title: '💣 FASE 2: Bomba all’Ananas 5×5 (fino a -60 HP)',
      subtitle: 'Tocca 2 tessere per scambiarle e ricomporre tutte e 25 le tessere della Bomba Ananas, poi premi DISINNESCA prima che scada il tempo!',
      powers: BOMB_POWERS
    },
    {
      id: 'jet',
      title: '🚀 FASE 3: Jetpack col Decreto (fino a -60 HP)',
      subtitle: 'Ruba il decreto e vola via col jetpack! Tieni premuto per salire, rilascia per scendere e schiva scariche, missili e laser.',
      powers: JET_POWERS
    },
    {
      id: 'rpg',
      title: '⚔️ FASE 4: Battaglia RPG Finale (Colpo di Grazia!)',
      subtitle: 'Trumper scende in campo con gli HP rimasti! Schiera 2 gatti davanti e 2 dietro e azzera la sua vita a colpi di poteri per vincere lo Stage 5!',
      powers: RPG_POWERS
    }
  ];

  function handlePhaseComplete(agent, result) {
    const intelStageId = ['s2', 's1', 's3', 's4'][phase];
    const intel = state.missionIntel[intelStageId];
    const maxDamage = phase === 3 && !result.cleared ? decreeHp - 1 : decreeHp;
    const phaseDamage = Math.min(result.dmg, maxDamage);
    const intelBonus = intel?.success ? Math.min(20, maxDamage - phaseDamage) : 0;
    const totalDamage = phaseDamage + intelBonus;
    decreeHp = Math.max(0, decreeHp - totalDamage);
    usedAgents[agent.id] = result.cleared ? 'ok' : 'hit';
    if (!state.devMode) {
      state.score += result.pts;
      updateHUD();
    }
    showToast(`${result.toast}${intelBonus ? ` Intel: +${intelBonus} danni!` : ''}`, result.cleared ? 'emerald' : 'red');
    phase++;
    state.bossProgress = { phase, decreeHp, usedAgents };
    saveActiveMission();
    state.activeSubTimer = setTimeout(renderTurnPicker, 900);
  }

  function renderTurnPicker() {
    clearLoops();
    if (phase >= ROSTER.length || decreeHp <= 0) {
      renderBossEnding(decreeHp <= 0);
      return;
    }

    if (phase === 2 && typeof dbPrepareNikoEvent === 'function') {
      const eventReady = dbPrepareNikoEvent();
      if (eventReady === null) return;
      if (eventReady) {
        renderStory('nikoInfirmary', () => {
          if (!dbCompleteNikoEvent()) {
            renderTurnPicker();
            return;
          }
          showToast('🍖 PREMIETTO SBLOCCATO: 🏥 Spese Mediche per Shadow!', 'gold');
          renderTurnPicker();
        });
        return;
      }
    }

    const currentPhase = BOSS_PHASES[phase];
    const banishedId = state.banishedBossAgentId || null;
    const nikoInfirmary = typeof dbNikoUnavailable === 'function' && dbNikoUnavailable();
    const isUnavailable = id => id === banishedId || (id === 'niko' && nikoInfirmary);
    const availableCount = ROSTER.filter(a => !isUnavailable(a.id) && !usedAgents[a.id]).length;
    const reopenSurvivors = availableCount === 0;

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-3 pop-in">
        <!-- Header Boss + Barra unica 500 HP -->
        <div class="bg-red-950/60 border-2 border-red-500/70 rounded-2xl p-3.5 shadow-lg">
          <div class="flex items-center justify-between text-[10px] font-mono uppercase mb-1.5">
            <span class="text-red-400 font-extrabold tracking-widest">🚨 ${boss.title}</span>
            <span class="text-amber-300 font-bold">FASE ${phase + 1}/4</span>
          </div>
          <div class="flex items-center gap-3">
            ${getTrumperMiniSvg('w-12 h-12')}
            <div class="min-w-0 flex-1">
              <div class="font-black text-base text-white truncate">${boss.name}</div>
              <div class="text-[10px] text-red-200 font-mono">Decreto "Pay-per-Bite" • HP: <strong class="text-amber-300">${decreeHp}/${BOSS_TOTAL_HP}</strong></div>
              <div class="w-full h-3 bg-slate-950 rounded-full border border-red-500/50 overflow-hidden mt-1.5">
                <div class="h-full bg-gradient-to-r from-red-600 to-amber-400 transition-all duration-300" style="width:${(decreeHp / BOSS_TOTAL_HP) * 100}%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Preview Micro-Gioco della Fase corrente (mai troncato!) -->
        <div class="bg-slate-900/90 border border-amber-400/50 rounded-2xl px-3.5 py-3 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <div class="font-mono font-extrabold text-xs text-amber-300">${currentPhase.title}</div>
            <span class="text-[10px] font-mono text-emerald-300 font-bold shrink-0">Scegli chi mandare!</span>
          </div>
          <p class="text-[11px] text-slate-200 leading-relaxed">${currentPhase.subtitle}</p>
          ${state.missionIntel[['s2', 's1', 's3', 's4'][phase]]?.success
            ? '<div class="font-mono text-[10px] text-emerald-300 font-bold">📡 INTEL DALLA MISSIONE: vulnerabilità identificata • +20 danni in questa fase</div>'
            : '<div class="font-mono text-[10px] text-amber-200">TRUMPER: “Non avete raccolto abbastanza informazioni su questa fase!”</div>'}
          ${state.secretEndingUnlocked && phase === 3
            ? '<div class="font-mono text-[10px] text-purple-200 font-bold">🐾 PROTOCOLLO SEGRETO: i dossier CAT-SEALs hanno trovato una falla nel decreto!</div>'
            : ''}
          ${reopenSurvivors ? `<div class="pt-1 font-mono text-[10px] text-purple-300 font-bold">⚡ Squadra ridotta: scegli un agente disponibile per il cambio tattico!</div>` : ''}
        </div>

        <!-- Griglia scelta Agente per questo turno (pulsa finché non scegli + conferma) -->
        <div class="grid grid-cols-2 gap-2.5">
          ${ROSTER.map(a => {
            const p = currentPhase.powers[a.id];
            const isBanished = a.id === banishedId;
            const inInfirmary = a.id === 'niko' && nikoInfirmary;
            const status = usedAgents[a.id];
            const disabled = isUnavailable(a.id) || (!reopenSurvivors && Boolean(status));
            return `
              <button data-boss-agent="${a.id}" type="button" ${disabled ? 'disabled' : ''} class="boss-agent-card text-left bg-cardDark border-2 ${disabled ? `border-slate-800 cursor-not-allowed ${inInfirmary ? '' : 'opacity-45'}` : `${a.borderClass} select-pulse hover:bg-slate-800/90 active:scale-[0.98]`} rounded-2xl p-2.5 flex flex-col justify-between gap-2 transition shadow-md">
                <div class="flex items-center gap-2">
                  <span class="${inInfirmary ? 'grayscale opacity-60' : ''}">${renderAgentAvatar(a, 'w-11 h-11')}</span>
                  <div class="min-w-0 flex-1">
                    <div class="font-black text-xs text-white truncate">${a.name}</div>
                    <div class="inline-block text-[8px] font-mono px-1.5 py-0.5 rounded border ${a.badgeClass} mt-0.5 uppercase font-bold">${a.tag}</div>
                  </div>
                </div>
                <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-2 space-y-0.5">
                  <div class="font-mono text-[10px] font-extrabold text-amber-300">${p.badge}</div>
                  <p class="text-[10px] text-slate-300 leading-snug">${p.desc}</p>
                </div>
                ${inInfirmary ? `
                  <div class="text-center font-mono text-[10px] font-extrabold uppercase py-1 rounded-lg bg-red-950/80 border border-red-500/50 text-red-300">🏥 INFERMERIA</div>
                ` : isBanished ? `
                  <div class="text-center font-mono text-[10px] font-extrabold uppercase py-1 rounded-lg bg-red-950/80 border border-red-500/50 text-red-300">
                    😾 SCAPPATO!
                  </div>
                ` : disabled ? `
                  <div class="text-center font-mono text-[10px] font-extrabold uppercase py-1 rounded-lg bg-slate-900 text-slate-500">
                    ${status === 'ok' ? '✓ TURNO COMPLETATO' : '💥 GIÀ SCHIERATO'}
                  </div>
                ` : ''}
              </button>
            `;
          }).join('')}
        </div>

        <!-- Bottone Conferma Agente Fase Boss -->
        <button id="btn-boss-confirm" type="button" disabled class="w-full py-3.5 rounded-2xl bg-slate-900 border-2 border-slate-800 text-slate-500 font-mono font-black text-xs sm:text-sm uppercase tracking-wider transition cursor-not-allowed">
          👆 Seleziona un agente per la Fase ${phase + 1}
        </button>
      </div>
    `;

    let pickedAgentId = null;
    const bossConfirmBtn = document.getElementById('btn-boss-confirm');
    const bossCards = document.querySelectorAll('.boss-agent-card:not([disabled])');

    bossCards.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.bossAgent;
        const ag = getAgent(id);
        if (!ag || isUnavailable(id) || (!reopenSurvivors && usedAgents[id])) return;
        pickedAgentId = id;
        if (typeof sfx === 'function') sfx('click');

        bossCards.forEach(c => {
          const isSel = c.dataset.bossAgent === id;
          c.classList.remove('select-pulse', 'ring-2', 'ring-amber-300', 'bg-slate-800');
          if (isSel) c.classList.add('ring-2', 'ring-amber-300', 'bg-slate-800');
        });

        bossConfirmBtn.disabled = false;
        bossConfirmBtn.className = 'w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-amber-500 to-emerald-500 hover:brightness-110 active:scale-[0.98] transition text-slate-950 font-mono font-black text-sm uppercase tracking-wider shadow-lg select-pulse cursor-pointer';
        bossConfirmBtn.textContent = `⚔️ CONFERMA: MANDA ${ag.name.toUpperCase()} IN FASE ${phase + 1}!`;
      });
    });

    bossConfirmBtn.addEventListener('click', () => {
      if (!pickedAgentId || isUnavailable(pickedAgentId) || (!reopenSurvivors && usedAgents[pickedAgentId])) return;
      const agent = getAgent(pickedAgentId);
      if (typeof sfx === 'function') sfx('hit');
      const done = (res) => handlePhaseComplete(agent, res);
      const startBossPhase = () => {
        state.bossProgress.phaseRngStartCalls = state.rngCalls;
        saveActiveMission();
        if (currentPhase.id === 'cannon') return runBossCannonPhase(agent, decreeHp, done);
        if (currentPhase.id === 'bomb') return runBossBombPuzzlePhase(agent, decreeHp, done);
        if (currentPhase.id === 'jet') return runBossJetpackPhase(agent, decreeHp, done);
        if (currentPhase.id === 'rpg') return runBossRpgPhase(agent, decreeHp, done);
      };
      if (currentPhase.id !== 'rpg' && typeof renderMinigameTutorial === 'function') {
        return renderMinigameTutorial(currentPhase.id, agent, startBossPhase);
      }
      return startBossPhase();
    });
  }

  renderTurnPicker();
}

function runBossCannonPhase(agent, decreeHp, onPhaseDone) {
    const BOSS_TOTAL_HP = state.challengeMode && state.challengeRule?.id === 'allarme' ? 560 : 500;
    clearLoops();
    const power = CANNON_POWERS[agent.id];
    // Adattivo: Portrait allungato su mobile, Landscape ampio su desktop
    const isDesktop = window.innerWidth >= 768;
    const W = isDesktop ? 540 : 360;
    const H = isDesktop ? 360 : 510;
    const TURRET_X = W / 2;
    const TURRET_Y = H - 34;

    let ammo = power.ammo;
    let hits = 0;
    const TARGET_HITS = power.targetHits;
    let finished = false;
    let lastTime = null;
    let fireCooldown = 0;
    let bossFlash = 0;
    let turretRecoil = 0;
    let aimAngle = -Math.PI / 2; // dritto verso l'alto
    let isAiming = false;
    let hasFiredOnce = false;

    // Bersaglio Trumper + Decreto in alto
    const target = {
      x: W / 2,
      y: 54,
      w: 78,
      h: 46,
      vx: (isDesktop ? 115 : 88) * power.slowFactor * (state.rng() > 0.5 ? 1 : -1)
    };

    // Scudi mobili calibrati su altezza arena
    const shields = [
      { x: W * 0.35, y: Math.round(H * 0.44), w: isDesktop ? 118 : 96, h: 14, vx: (isDesktop ? 150 : 118) * power.slowFactor, kind: 'shield' },
      { x: W * 0.65, y: Math.round(H * 0.64), w: isDesktop ? 100 : 82, h: 14, vx: -(isDesktop ? 135 : 108) * power.slowFactor, kind: 'shield' }
    ];

    const shots = [];
    const particles = [];
    const popups = [];

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col gap-2.5 pop-in">
        <!-- Header compatto Turno Cannone -->
        <div class="flex items-center justify-between bg-red-950/60 border-2 ${agent.borderClass} rounded-2xl px-3 py-2">
          <div class="flex items-center gap-2 min-w-0">
            ${renderAgentAvatar(agent, 'w-9 h-9')}
            <div class="min-w-0">
              <div class="text-xs font-black text-white">${agent.name} • Fase 1/4</div>
              <div class="text-[10px] font-mono text-amber-300">${power.badge}</div>
            </div>
          </div>
          <div class="text-right font-mono shrink-0">
            <div class="text-xs font-extrabold text-emerald-300">🎯 <span id="bc-hits">0/${TARGET_HITS}</span></div>
            <div class="text-[10px] text-amber-300 font-bold">🚀 <span id="bc-ammo">${ammo}</span> colpi</div>
          </div>
        </div>

        <!-- Arena Punta e Spara (Portrait su mobile, Landscape su desktop) -->
        <div id="bc-wrap" class="bg-cardDark border-2 border-red-500/40 rounded-3xl p-2.5 flex flex-col items-center gap-2 shadow-2xl">
          <div class="w-full ${isDesktop ? 'max-w-[540px]' : 'max-w-[360px]'} rounded-2xl overflow-hidden border-2 border-amber-400/50 bg-slate-950 relative touch-none select-none" style="aspect-ratio:${W}/${H}">
            <canvas id="bc-canvas" width="${W}" height="${H}" class="w-full h-full block cursor-crosshair"></canvas>
            <div id="bc-hint" class="absolute bottom-14 inset-x-3 text-center pointer-events-none transition-opacity duration-300">
              <span class="inline-block px-3 py-1.5 rounded-xl bg-slate-950/90 border border-emerald-400/60 font-mono text-[10px] font-bold text-emerald-300 animate-pulse">
                🎯 TOCCA O TRASCINA PER MIRARE • RILASCIA PER SPARARE!
              </span>
            </div>
          </div>

          <div class="w-full flex items-center justify-between px-2 font-mono text-[10px] text-slate-400">
            <span>HP Boss: <strong class="text-amber-300">${decreeHp}/${BOSS_TOTAL_HP}</strong></span>
            <span>Colpisci Trumper <strong>${TARGET_HITS} volte</strong> (-60 HP)!</span>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('bc-canvas');
    const ctx = canvas.getContext('2d');
    const hitsEl = document.getElementById('bc-hits');
    const ammoEl = document.getElementById('bc-ammo');
    const hintEl = document.getElementById('bc-hint');
    const wrapEl = document.getElementById('bc-wrap');

    function updateAimFromEvent(e) {
      const rect = canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * W;
      const cy = ((e.clientY - rect.top) / rect.height) * H;
      const dx = cx - TURRET_X;
      const dy = Math.min(-24, cy - TURRET_Y); // sempre verso l'alto
      let ang = Math.atan2(dy, dx);
      // Limita l'angolo tra -162° e -18°
      const minAng = -Math.PI + 0.32;
      const maxAng = -0.32;
      aimAngle = Math.max(minAng, Math.min(maxAng, ang));
    }

    function spawnBurst(x, y, color, count = 12) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 50 + Math.random() * 170;
        particles.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          r: 2 + Math.random() * 3,
          color
        });
      }
    }

    function spawnText(x, y, text, color) {
      popups.push({ x, y, text, color, life: 0.75 });
    }

    function fireWeapon() {
      if (finished || state.paused || ammo <= 0 || fireCooldown > 0) return;
      ammo--;
      fireCooldown = 0.22;
      turretRecoil = 7;
      if (typeof sfx === 'function') sfx('laser');
      if (!hasFiredOnce) {
        hasFiredOnce = true;
        if (hintEl) hintEl.style.opacity = '0';
      }
      if (ammoEl) ammoEl.textContent = ammo;

      for (const offset of power.spread) {
        const ang = aimAngle + offset;
        shots.push({
          x: TURRET_X + Math.cos(ang) * 26,
          y: TURRET_Y + Math.sin(ang) * 26,
          vx: Math.cos(ang) * power.shotSpeed,
          vy: Math.sin(ang) * power.shotSpeed,
          bouncesLeft: power.bounces,
          pierceLeft: power.pierce,
          piercedIds: new Set(),
          trail: [],
          alive: true
        });
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (finished || state.paused) return;
      isAiming = true;
      updateAimFromEvent(e);
      if (canvas.setPointerCapture) {
        try { canvas.setPointerCapture(e.pointerId); } catch {}
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isAiming || finished || state.paused) return;
      updateAimFromEvent(e);
    });

    canvas.addEventListener('pointerup', (e) => {
      if (!isAiming) return;
      isAiming = false;
      updateAimFromEvent(e);
      fireWeapon();
    });

    canvas.addEventListener('pointercancel', () => {
      isAiming = false;
    });

    function finishTurn(cleared) {
      if (finished) return;
      finished = true;
      clearLoops();

      const dmg = cleared ? 60 : Math.min(48, hits * 12);
      const turnPts = Math.round((hits * 24 + (cleared ? 50 + ammo * 8 : 0)) * agent.scoreMultiplier);
      if (!cleared) wrapEl.classList.add('shake');
      onPhaseDone({
        dmg,
        pts: turnPts,
        cleared,
        toast: cleared
          ? `🎯 ${agent.name} sfonda il Decreto! -${dmg} HP (+${turnPts} pt)`
          : `💥 Colpi esauriti per ${agent.name}! Danno parziale: -${dmg} HP`
      });
    }

    function drawAimLine() {
      ctx.save();
      ctx.strokeStyle = isAiming ? agent.accentHex : `${agent.accentHex}88`;
      ctx.lineWidth = isAiming ? 2.5 : 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();

      let x = TURRET_X + Math.cos(aimAngle) * 24;
      let y = TURRET_Y + Math.sin(aimAngle) * 24;
      let vx = Math.cos(aimAngle);
      let vy = Math.sin(aimAngle);
      let rem = power.aimLength;
      let bounces = power.bounces;

      ctx.moveTo(x, y);
      while (rem > 0) {
        const step = Math.min(rem, 8);
        x += vx * step;
        y += vy * step;
        rem -= step;

        if (x <= 6 || x >= W - 6) {
          if (bounces > 0) {
            bounces--;
            x = Math.max(6, Math.min(W - 6, x));
            vx = -vx;
            ctx.lineTo(x, y);
          } else {
            ctx.lineTo(x, y);
            break;
          }
        }
        if (y <= 16) {
          ctx.lineTo(x, y);
          break;
        }
      }
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
    }

    function drawScene() {
      // Sfondo Studio Ovale notturno
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1e102b');
      bg.addColorStop(0.55, '#0b1220');
      bg.addColorStop(1, '#070b14');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Griglia radar tattica
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 36; gx < W; gx += 36) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 40; gy < H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // Bordi riflettenti luminosi per Niko (Shadow)
      if (power.bounces > 0) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.fillRect(0, 0, 4, H);
        ctx.fillRect(W - 4, 0, 4, H);
      }

      // Linea di mira laser
      drawAimLine();

      // Bersaglio: Trumper + Decreto
      ctx.save();
      const tx = target.x - target.w / 2;
      const ty = target.y - target.h / 2;
      ctx.shadowColor = bossFlash > 0 ? '#ffffff' : '#ef4444';
      ctx.shadowBlur = bossFlash > 0 ? 22 : 12;
      ctx.fillStyle = bossFlash > 0 ? '#fef08a' : '#7f1d1d';
      ctx.strokeStyle = bossFlash > 0 ? '#ffffff' : '#f87171';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(tx, ty, target.w, target.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Volto stilizzato Trumper + pergamena decreto sul bersaglio
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bossFlash > 0 ? '💥' : '😾', target.x - 16, target.y - 2);
      ctx.fillText('📜', target.x + 17, target.y - 2);
      ctx.font = 'bold 9px monospace';
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`COLPI ${hits}/${TARGET_HITS}`, target.x, target.y + 16);

      // Scudi mobili & Droni Ananas
      for (const s of shields) {
        const sx = s.x - s.w / 2;
        const sy = s.y - s.h / 2;
        if (s.kind === 'drone') {
          ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx, sy, s.w, s.h, 10);
          ctx.fill();
          ctx.stroke();
          ctx.font = '16px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🍍', s.x, s.y + 1);
        } else {
          const grad = ctx.createLinearGradient(sx, sy, sx + s.w, sy);
          grad.addColorStop(0, '#991b1b');
          grad.addColorStop(0.5, '#ef4444');
          grad.addColorStop(1, '#991b1b');
          ctx.fillStyle = grad;
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(sx, sy, s.w, s.h, 7);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Proiettili con scia luminosa
      for (const sh of shots) {
        if (!sh.alive) continue;
        for (let i = 0; i < sh.trail.length; i++) {
          const pt = sh.trail[i];
          const alpha = (i + 1) / (sh.trail.length + 1);
          ctx.fillStyle = `${agent.accentHex}${Math.round(alpha * 140).toString(16).padStart(2, '0')}`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3 + alpha * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.save();
        ctx.shadowColor = agent.accentHex;
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = agent.accentHex;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.restore();
      }

      // Particelle esplosione
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Popup flottanti
      for (const pop of popups) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 2);
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      // Torretta Cannone Tattico in basso
      ctx.save();
      ctx.translate(TURRET_X, TURRET_Y);
      // Base
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = agent.accentHex;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Canna orientata verso il dito
      ctx.rotate(aimAngle + Math.PI / 2);
      const rec = turretRecoil;
      ctx.fillStyle = agent.accentHex;
      ctx.beginPath();
      ctx.roundRect(-6, -30 + rec, 12, 26, 4);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-3, -28 + rec, 6, 10);
      ctx.restore();
    }

    function loop(now) {
      if (finished) return;
      if (lastTime === null) lastTime = now;
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;

      if (!state.paused) {
        if (fireCooldown > 0) fireCooldown = Math.max(0, fireCooldown - dt);
        if (bossFlash > 0) bossFlash = Math.max(0, bossFlash - dt);
        if (turretRecoil > 0) turretRecoil = Math.max(0, turretRecoil - dt * 32);

        // Movimento Trumper
        target.x += target.vx * dt;
        const marginT = target.w / 2 + 12;
        if (target.x <= marginT) { target.x = marginT; target.vx = Math.abs(target.vx); }
        if (target.x >= W - marginT) { target.x = W - marginT; target.vx = -Math.abs(target.vx); }

        // Movimento scudi
        for (const s of shields) {
          s.x += s.vx * dt;
          const m = s.w / 2 + 8;
          if (s.x <= m) { s.x = m; s.vx = Math.abs(s.vx); }
          if (s.x >= W - m) { s.x = W - m; s.vx = -Math.abs(s.vx); }
        }

        // Movimento proiettili + collisioni
        for (let i = shots.length - 1; i >= 0; i--) {
          const sh = shots[i];
          if (!sh.alive) { shots.splice(i, 1); continue; }

          sh.trail.push({ x: sh.x, y: sh.y });
          if (sh.trail.length > 7) sh.trail.shift();

          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;

          // Rimbalzo sui muri laterali (Niko) o uscita
          if (sh.x <= 6 || sh.x >= W - 6) {
            if (sh.bouncesLeft > 0) {
              sh.bouncesLeft--;
              sh.x = Math.max(6, Math.min(W - 6, sh.x));
              sh.vx = -sh.vx;
              spawnBurst(sh.x, sh.y, '#38bdf8', 7);
              spawnText(sh.x < 40 ? 48 : W - 48, sh.y, '⚡ RIMBALZO!', '#38bdf8');
            } else {
              sh.alive = false;
              continue;
            }
          }

          if (sh.y < -12 || sh.y > H + 12) {
            sh.alive = false;
            continue;
          }

          // Collisione con Trumper / Decreto
          if (
            sh.x + 6 >= target.x - target.w / 2 &&
            sh.x - 6 <= target.x + target.w / 2 &&
            sh.y + 6 >= target.y - target.h / 2 &&
            sh.y - 6 <= target.y + target.h / 2
          ) {
            sh.alive = false;
            hits++;
            bossFlash = 0.22;
            haptic('hit');
            if (hitsEl) hitsEl.textContent = `${hits}/${TARGET_HITS}`;
            spawnBurst(sh.x, sh.y, '#fbbf24', 18);
            spawnText(target.x, target.y - 24, '💥 COLPITO! -12 HP', '#fde047');
            wrapEl.classList.remove('shake');
            void wrapEl.offsetWidth;
            wrapEl.classList.add('shake');

            if (hits >= TARGET_HITS) {
              drawScene();
              finishTurn(true);
              return;
            }
            continue;
          }

          // Collisione con Scudi / Drone Ananas
          for (let si = 0; si < shields.length; si++) {
            const s = shields[si];
            if (
              sh.x + 5 >= s.x - s.w / 2 &&
              sh.x - 5 <= s.x + s.w / 2 &&
              sh.y + 5 >= s.y - s.h / 2 &&
              sh.y - 5 <= s.y + s.h / 2
            ) {
              if (sh.pierceLeft > 0 && !sh.piercedIds.has(si)) {
                sh.pierceLeft--;
                sh.piercedIds.add(si);
                spawnBurst(sh.x, sh.y, '#e879f9', 10);
                spawnText(sh.x, sh.y - 10, '🔥 PERFORATO!', '#e879f9');
              } else if (!sh.piercedIds.has(si)) {
                sh.alive = false;
                haptic('error');
                spawnBurst(sh.x, sh.y, '#f87171', 10);
                spawnText(sh.x, sh.y - 10, s.kind === 'drone' ? '🍍 BLOCCATO!' : '🛡️ SCUDO!', '#fca5a5');
                break;
              }
            }
          }
        }

        // Aggiorna particelle e popup
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) particles.splice(i, 1);
        }
        for (let i = popups.length - 1; i >= 0; i--) {
          const pop = popups[i];
          pop.y -= 36 * dt;
          pop.life -= dt;
          if (pop.life <= 0) popups.splice(i, 1);
        }

        // Fine turno se finiti i colpi e nessun proiettile è ancora in volo
        if (ammo <= 0 && shots.length === 0 && !finished) {
          drawScene();
          finishTurn(false);
          return;
        }
      }

      drawScene();
      state.activeRaf = requestAnimationFrame(loop);
    }

    drawScene();
    state.activeRaf = requestAnimationFrame(loop);
}
