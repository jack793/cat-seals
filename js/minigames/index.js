/*************************************************************************
 * MINIGAMES DISPATCHER — Avvio stage e schermata risultato
 *************************************************************************/
function launchMinigame(stage, agent) {
  clearLoops();
  if (typeof setMusic === 'function') {
    const stageTrackMap = { s1: 'ch1', s2: 'ch2', s3: 'ch3', s4: 'ch4' };
    setMusic(stageTrackMap[stage.id] || 'mission');
  }
  const onFinish = (rawScore, success, summaryText) => {
    clearLoops();
    if (typeof sfx === 'function') sfx(success ? 'victory' : 'error');
    const previousResult = state.stageResults[state.stageResults.length - 1];
    const combo = previousResult && previousResult.agentId !== agent.id
      ? getSquadCombo(previousResult.agentId, agent)
      : null;
    const riskBonus = success ? getRiskBonus(agent, stage) : 0;
    const eventBonus = success ? getEventPointsBonus() : 0;
    const comboBonus = success && combo ? combo.points : 0;
    const mult = getStageScoreMultiplier(agent, stage, success);
    const finalPoints = Math.round((rawScore + riskBonus + eventBonus + comboBonus) * mult);
    state.score += finalPoints;
    state.stageResults.push({ stage: stage.title, stageId: stage.id, agent: agent.name, agentId: agent.id, points: finalPoints, success });
    state.stageCompletedPending = true;
    updateHUD();
    state.stageRngStartCalls = state.rngCalls;
    saveActiveMission();

    if (typeof unlockPremietto === 'function') {
      if (success && agent.id === 'gigio' && stage.id === 's1') unlockPremietto('win_gigio');
      if (success && agent.id === 'niko' && stage.id === 's2') unlockPremietto('win_niko');
      if (success && agent.id === 'sami' && stage.id === 's3') unlockPremietto('win_sami');
      if (success && riskBonus >= 90) unlockPremietto('high_risk_win');
      if (!success) unlockPremietto('fusa_consolazione');
    }

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col items-center justify-center pop-in">
        <div class="w-full bg-cardDark border ${success ? 'border-emerald-500/50' : 'border-red-500/50'} rounded-3xl p-6 text-center shadow-2xl">
          <div class="text-5xl mb-2">${success ? '✅' : '💥'}</div>
          <h2 class="font-mono font-black text-xl ${success ? 'text-emerald-400' : 'text-red-400'} uppercase">
            ${success ? 'Obiettivo Completato!' : 'Imprevisto!'}
          </h2>
          <p class="text-xs text-slate-300 mt-2 mb-4">${summaryText}</p>
          <div class="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 mb-5">
            <div class="text-[10px] font-mono text-slate-400 uppercase">Punti ottenuti con ${agent.name}</div>
            <div class="font-mono font-black text-3xl text-tacticalGold mt-1">+${finalPoints}</div>
            ${riskBonus > 0 ? `<div class="text-[10px] font-mono text-amber-300 mt-1">Include Bonus Rischio +${riskBonus}!</div>` : ''}
            ${eventBonus > 0 ? `<div class="text-[10px] font-mono text-rose-300 mt-1">Approccio audace: +${eventBonus} pt!</div>` : ''}
            ${comboBonus > 0 ? `<div class="text-[10px] font-mono text-sky-300 mt-1">Staffetta di squadra: +${comboBonus} pt!</div>` : ''}
            ${mult > 1 ? `<div class="text-[10px] font-mono text-emerald-300 mt-0.5">Tratto ${agent.traitName}: x${mult}</div>` : ''}
          </div>
          <button id="btn-next-stage" class="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider">
            ${state.stageIndex + 1 < getCurrentAct().stages.length ? 'Prossimo Stage →' : 'Vedi Resoconto Missione →'}
          </button>
        </div>
      </div>
    `;

    document.getElementById('btn-next-stage').addEventListener('click', () => {
      state.stageIndex++;
      state.stageCompletedPending = false;
      renderStageSelect();
    });
  };

  const startActualStage = () => startStageMinigame(stage, agent, onFinish);

  saveActiveMission();
  if (typeof renderMinigameTutorial === 'function') {
    return renderMinigameTutorial(stage.type, agent, startActualStage);
  }
  return startActualStage();
}

function startStageMinigame(stage, agent, onFinish) {
  if (stage.type === 'memory') return runMemoryGame(stage, agent, onFinish);
  if (stage.type === 'volley_tap') return runVolleyTapGame(stage, agent, onFinish);
  if (stage.type === 'catch') return runCatchGame(stage, agent, onFinish);
  if (stage.type === 'qte') return runQteGame(stage, agent, onFinish);
  throw new Error(`Minigioco non riconosciuto: ${stage.type}`);
}
