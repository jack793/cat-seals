/*************************************************************************
 * MICIADDESTRAMENTO — Prove libere senza modificare la missione salvata
 *************************************************************************/
const TRAINING_BOSS_LEVELS = [
  { id: 'cannon', title: '🚀 Cannone Tattico', hp: 500, powers: () => CANNON_POWERS },
  { id: 'bomb', title: '💣 Bomba all’Ananas', hp: 440, powers: () => BOMB_POWERS },
  { id: 'jet', title: '🚀 Jetpack col Decreto', hp: 380, powers: () => JET_POWERS },
  { id: 'rpg', title: '⚔️ Battaglia RPG Finale', hp: 320, powers: () => RPG_POWERS }
];

let trainingPreviousState = null;

function enterTraining() {
  if (!loadSave().secretCleared || state.inMission) {
    showToast('Allenamento disponibile dopo la vittoria su Trumper, fuori dalle missioni.', 'gold');
    return;
  }
  clearLoops();
  trainingPreviousState = { ...state };
  state.trainingMode = true;
  // La sandbox esistente impedisce a minigiochi e obiettivi di scrivere nel profilo.
  state.devMode = true;
  state.actId = 'act1';
  state.score = 0;
  state.challengeMode = false;
  state.challengeRule = null;
  state.eventApproach = 'steady';
  state.banishedBossAgentId = null;
  updateHUD();
  renderTrainingMenu();
}

function exitTraining() {
  clearLoops();
  if (trainingPreviousState) {
    Object.assign(state, trainingPreviousState);
    trainingPreviousState = null;
  }
  setMissionActive(false);
  updateHUD();
  renderHome();
}

function renderTrainingMenu() {
  clearLoops();
  setMissionActive(false);
  closeExitModal();
  if (typeof setMusic === 'function') setMusic('menu');
  const stages = ACTS[0].stages;
  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <div class="flex items-center justify-between gap-2">
        <h2 class="font-mono font-black text-sm text-sky-300 uppercase">🎯 Miciaddestramento</h2>
        <button id="btn-training-home" type="button" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[10px] font-bold uppercase">← Home</button>
      </div>
      <div class="terminal-screen border border-sky-400/50 rounded-2xl p-3">
        <p class="text-xs text-slate-200">Scegli una prova e un CAT-SEAL: allenati quanto vuoi!</p>
        <p class="text-[10px] font-mono text-sky-300 mt-1">Nessun punto, premietto o progresso viene salvato. La missione in corso resta intatta.</p>
      </div>
      <div class="bg-cardDark border border-slate-800 rounded-2xl p-3 space-y-2">
        <h3 class="font-mono font-bold text-xs text-emerald-300 uppercase">🐾 Missioni</h3>
        <div class="grid grid-cols-2 gap-2">
          ${stages.map(stage => `
            <button type="button" data-training-stage="${stage.id}" class="text-left px-2 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-emerald-500/30 font-mono font-bold text-[10px] text-white">${stage.title}</button>
          `).join('')}
        </div>
      </div>
      <div class="bg-cardDark border border-red-500/30 rounded-2xl p-3 space-y-2">
        <h3 class="font-mono font-bold text-xs text-red-300 uppercase">😾 Sfida finale • Trumper</h3>
        <div class="grid grid-cols-2 gap-2">
          ${TRAINING_BOSS_LEVELS.map((level, index) => `
            <button type="button" data-training-boss="${level.id}" class="text-left px-2 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-red-500/30 font-mono font-bold text-[10px] text-white">Fase ${index + 1}: ${level.title}</button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  document.getElementById('btn-training-home').addEventListener('click', exitTraining);
  document.querySelectorAll('[data-training-stage]').forEach(button => {
    button.addEventListener('click', () => {
      const stage = stages.find(item => item.id === button.dataset.trainingStage);
      if (stage) renderTrainingAgents({ stage, title: stage.title, tutorial: stage.type });
    });
  });
  document.querySelectorAll('[data-training-boss]').forEach(button => {
    button.addEventListener('click', () => {
      const boss = TRAINING_BOSS_LEVELS.find(item => item.id === button.dataset.trainingBoss);
      if (boss) renderTrainingAgents({ boss, title: boss.title, tutorial: boss.id });
    });
  });
}

function renderTrainingAgents(level) {
  clearLoops();
  setMissionActive(false);
  const powers = level.boss?.powers();
  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <div class="flex items-center justify-between gap-2">
        <h2 class="font-mono font-black text-sm text-sky-300 uppercase">🎯 Scegli il CAT-SEAL</h2>
        <button id="btn-training-levels" type="button" class="px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-mono text-[10px] font-bold uppercase">← Livelli</button>
      </div>
      <div class="terminal-screen border border-sky-400/50 rounded-2xl p-3">
        <div class="font-mono font-bold text-xs text-white">${level.title}</div>
        <p class="text-[11px] text-slate-300 mt-1">${level.boss?.id === 'rpg' ? 'Scegli il comandante: tutta la squadra partecipa alla battaglia.' : 'Tocca un agente per iniziare la prova.'}</p>
      </div>
      <div class="grid grid-cols-2 gap-2">
        ${ROSTER.map(agent => `
          <button type="button" data-training-agent="${agent.id}" class="text-left flex flex-col gap-2 p-3 rounded-2xl bg-cardDark hover:bg-slate-800 border-2 ${agent.borderClass}">
            <div class="flex items-center gap-2 min-w-0">
              ${renderAgentAvatar(agent, 'w-10 h-10')}
              <span class="font-black text-xs text-white truncate">${agent.name}</span>
            </div>
            <span class="font-mono text-[10px] text-amber-300 font-bold">${powers ? powers[agent.id].badge : agent.traitName}</span>
            <span class="text-[10px] text-slate-300">${powers ? powers[agent.id].desc : agent.bonus}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;
  document.getElementById('btn-training-levels').addEventListener('click', renderTrainingMenu);
  document.querySelectorAll('[data-training-agent]').forEach(button => {
    button.addEventListener('click', () => {
      const agent = getAgent(button.dataset.trainingAgent);
      if (agent) launchTrainingLevel(level, agent);
    });
  });
}

function launchTrainingLevel(level, agent) {
  clearLoops();
  setMissionActive(true);
  state.seedStr = generateSeedCode();
  createMissionRng(state.seedStr);
  if (typeof setMusic === 'function') {
    const tracks = { s1: 'ch1', s2: 'ch2', s3: 'ch3', s4: 'ch4' };
    setMusic(level.stage ? tracks[level.stage.id] : 'boss');
  }

  const finish = (result) => {
    clearLoops();
    setMissionActive(false);
    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col items-center justify-center pop-in">
        <div class="w-full bg-cardDark border border-sky-400/50 rounded-3xl p-5 text-center space-y-3">
          <div class="text-4xl">${result.success ? '✅' : '💥'}</div>
          <h2 class="font-mono font-black text-base text-sky-300 uppercase">Allenamento ${result.success ? 'completato' : 'terminato'}</h2>
          <p class="text-xs text-slate-300">${result.summary}</p>
          <p class="font-mono text-[10px] text-slate-400">Prova non salvata • ${agent.name}</p>
          <div class="grid grid-cols-2 gap-2">
            <button id="btn-training-retry" type="button" class="py-3 rounded-xl bg-sky-400 text-slate-950 font-mono font-bold text-xs uppercase">↻ Riprova</button>
            <button id="btn-training-back" type="button" class="py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-mono font-bold text-xs uppercase">Altre prove</button>
          </div>
        </div>
      </div>
    `;
    document.getElementById('btn-training-retry').addEventListener('click', () => launchTrainingLevel(level, agent));
    document.getElementById('btn-training-back').addEventListener('click', renderTrainingMenu);
  };
  const start = () => {
    if (level.stage) {
      return startStageMinigame(level.stage, agent, (_score, success, summary) => finish({ success, summary }));
    }
    const done = result => finish({ success: result.cleared, summary: result.toast });
    if (level.boss.id === 'cannon') return runBossCannonPhase(agent, level.boss.hp, done);
    if (level.boss.id === 'bomb') return runBossBombPuzzlePhase(agent, level.boss.hp, done);
    if (level.boss.id === 'jet') return runBossJetpackPhase(agent, level.boss.hp, done);
    if (level.boss.id === 'rpg') return runBossRpgPhase(agent, level.boss.hp, done);
    throw new Error(`Fase boss non riconosciuta: ${level.boss.id}`);
  };
  if (level.tutorial === 'rpg') return start();
  return renderMinigameTutorial(level.tutorial, agent, start);
}
