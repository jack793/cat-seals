/*************************************************************************
 * UI SCREENS — Home, Selezione Agente e Modale Conferma Uscita
 *************************************************************************/
const screenEl = document.getElementById('screen');
const exitModalEl = document.getElementById('exit-modal');

function openExitModal() {
  state.paused = true;
  exitModalEl.classList.remove('hidden');
  exitModalEl.classList.add('flex');
}

function closeExitModal() {
  exitModalEl.classList.add('hidden');
  exitModalEl.classList.remove('flex');
  state.paused = false;
}

function renderHome() {
  clearLoops();
  state.inMission = false;
  closeExitModal();
  const save = loadSave();
  const captain = dbGetActiveCaptain();
  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-between gap-3.5 pop-in">
      <!-- Badge Capitano Attivo -->
      <button id="btn-captain-profile" class="w-full text-left flex items-center justify-between gap-2 bg-cardDark/90 hover:bg-slate-800/90 border border-emerald-500/35 rounded-2xl px-3.5 py-2.5 transition shadow">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-amber-400/15 border border-amber-400/50 flex items-center justify-center text-base shrink-0">🪪</div>
          <div class="min-w-0">
            <div class="font-mono text-[9px] text-emerald-400 uppercase tracking-widest">Capitano Squadra</div>
            <div class="font-black text-xs text-white truncate">
              ${captain ? captain.name : 'Non registrato'}
              ${captain ? `<span class="font-mono font-bold text-[10px] text-amber-300 ml-1.5">${captain.code}</span>` : ''}
            </div>
          </div>
        </div>
        <span class="shrink-0 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-700 font-mono text-[10px] font-bold text-slate-300 uppercase">
          ${captain ? 'Profilo ▾' : 'Registra ▶'}
        </span>
      </button>

      <!-- Hero Card -->
      <div class="bg-cardDark border border-emerald-500/30 rounded-3xl p-5 shadow-xl relative overflow-hidden">
        <div class="absolute -right-6 -top-6 text-7xl opacity-10 rotate-12 select-none">🍍</div>
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold uppercase mb-3">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          Dossier Segreto • Secret Santa
        </div>
        <h2 class="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight mb-2">
          Operazione <span class="text-emerald-400">Anti-Ananas</span>
        </h2>
        <p class="text-slate-300 text-sm leading-relaxed mb-4">
          A marzo <strong class="text-white">Brina</strong> vola in America per lavoro e pallavolo.
          I 4 agenti <span class="font-mono text-emerald-300">CAT-SEALs</span> devono infiltrarsi e impedirle di cedere alla tentazione della <strong>pizza all’ananas</strong>!
        </p>

        <!-- Record salvati -->
        <div class="grid grid-cols-3 gap-2 mb-4">
          <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-2 text-center">
            <div class="text-[9px] font-mono text-slate-400 uppercase">Record</div>
            <div class="font-mono font-extrabold text-tacticalGold text-sm">${save.bestScore}</div>
          </div>
          <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-2 text-center">
            <div class="text-[9px] font-mono text-slate-400 uppercase">Grado</div>
            <div class="font-mono font-extrabold text-emerald-300 text-xs truncate">${save.bestRank}</div>
          </div>
          <div class="bg-slate-900/70 border border-slate-800 rounded-xl p-2 text-center">
            <div class="text-[9px] font-mono text-slate-400 uppercase">Partite</div>
            <div class="font-mono font-extrabold text-white text-sm">${save.plays}</div>
          </div>
        </div>

        <button id="btn-start" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20">
          ▶ Avvia Atto 1: Marzo USA
        </button>
        <div class="grid grid-cols-2 gap-2 mt-2">
          <button id="btn-replay-intro" class="py-2 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-slate-700/80 text-slate-300 font-mono text-[10px] font-bold uppercase tracking-wider transition">
            📖 Fumetto Intro
          </button>
          <button id="btn-replay-briefing" class="py-2 rounded-xl bg-slate-900/70 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold uppercase tracking-wider transition">
            📟 Briefing
          </button>
        </div>
      </div>

      <!-- Lista Squadra (Anteprima) -->
      <div class="bg-cardDark/80 border border-slate-800 rounded-2xl p-3.5">
        <div class="flex items-center justify-between mb-2.5">
          <span class="font-mono text-xs font-bold text-slate-300 uppercase tracking-wider">La Squadra CAT-SEALs</span>
          <span class="text-[10px] font-mono text-slate-500">4 Agenti Pronti</span>
        </div>
        <div class="grid grid-cols-2 gap-2">
          ${ROSTER.map(a => `
            <div class="flex items-center gap-2 bg-slate-900/70 border ${a.borderClass} rounded-xl p-2">
              ${renderAgentAvatar(a, 'w-10 h-10')}
              <div class="min-w-0">
                <div class="font-bold text-xs text-white truncate">${a.name}</div>
                <div class="text-[9px] font-mono text-slate-400 truncate">${a.tag}</div>
              </div>
            </div>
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
  `;

  document.getElementById('btn-captain-profile').addEventListener('click', () => {
    if (dbGetActiveCaptain()) {
      renderCaptainManager(renderHome);
    } else {
      renderCaptainSetup(renderHome);
    }
  });
  document.getElementById('btn-start').addEventListener('click', () => startNewMission('act1'));
  document.getElementById('btn-replay-intro').addEventListener('click', () => renderStory('intro', renderHome));
  document.getElementById('btn-replay-briefing').addEventListener('click', () => renderBriefing(renderHome));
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

  // Mostra l'intermezzo a fumetti prima della scelta agente (una volta per stage)
  if (typeof STORY_SCENES !== 'undefined' && STORY_SCENES[stage.id] && !state.seenStageIntros[stage.id]) {
    state.seenStageIntros[stage.id] = true;
    renderStory(stage.id, renderStageSelect);
    return;
  }

  // Evento casuale basato sul seed
  state.currentEvent = act.eventsPool[Math.floor(state.rng() * act.eventsPool.length)];
  state.selectedAgentId = null;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <!-- Progress bar stage -->
      <div class="flex items-center justify-between text-[11px] font-mono text-slate-400 px-1">
        <span>MISSIONE <strong class="text-emerald-400">${state.stageIndex + 1}/${act.stages.length}</strong></span>
        <span>CODICE: <strong class="text-slate-200">${state.seedStr}</strong></span>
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
          ⚠️ IMPREVISTO: "${state.currentEvent}"
        </div>
      </div>

      <!-- Griglia selezione 4 CAT-SEALs (sempre tutti visibili) -->
      <div class="text-center text-[11px] font-mono text-emerald-300 uppercase tracking-wider mt-0.5">
        Scegli l’agente da mandare in campo:
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        ${ROSTER.map(a => {
          const risk = getRiskBonus(a, stage);
          return `
            <button data-agent="${a.id}" class="agent-card text-left bg-cardDark hover:bg-slate-800/90 active:scale-[0.98] transition border-2 ${a.borderClass} rounded-2xl p-2.5 flex flex-col shadow-md">
              <div class="flex items-center gap-2">
                ${renderAgentAvatar(a, 'w-12 h-12')}
                <div class="min-w-0 flex-1">
                  <div class="font-black text-xs text-white truncate">${a.name}</div>
                  <div class="inline-block text-[8px] font-mono px-1.5 py-0.5 rounded border ${a.badgeClass} mt-0.5">${a.tag}</div>
                  <div class="text-[9px] text-slate-400 truncate mt-0.5">${a.faction}</div>
                </div>
              </div>
              ${renderStatBars(a.stats)}
              <div class="mt-2 pt-1.5 border-t border-slate-800/80">
                <div class="text-[9px] font-bold text-slate-200 truncate">✨ ${a.traitName}</div>
                ${risk > 0 ? `<div class="text-[9px] font-mono text-amber-300 mt-0.5">🎲 Bonus Rischio: +${risk} pt</div>` : `<div class="text-[9px] font-mono text-emerald-400 mt-0.5">✓ Agente Ideale</div>`}
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;

  document.querySelectorAll('.agent-card').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-agent');
      state.selectedAgentId = id;
      launchMinigame(stage, getAgent(id));
    });
  });
}
