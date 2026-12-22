/*************************************************************************
 * STAGE 4 — IL GRANDE BLOCCO DI BRINA (QTE / Tap rapido)
 *************************************************************************/
function runQteGame(stage, agent, onFinish) {
  let progress = 0;
  let timeLeft = 6.5 + (agent.id === 'gigio' ? 1.5 : 0);
  const gain = 6.5 + agent.stats.charisma * 0.9;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-4 pop-in">
      <div class="flex items-center justify-between bg-cardDark border ${agent.borderClass} rounded-2xl px-3.5 py-2">
        <div class="flex items-center gap-2">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div>
            <div class="text-xs font-bold text-white">${agent.name}: Assalto Finale!</div>
            <div class="text-[10px] font-mono text-slate-400">Ferma Brina!</div>
          </div>
        </div>
        <div id="qte-time" class="font-mono font-black text-lg text-red-400">${timeLeft.toFixed(1)}s</div>
      </div>

      <div class="bg-cardDark border border-red-500/30 rounded-3xl p-5 text-center shadow-xl flex flex-col items-center gap-4">
        <div class="text-5xl">😱🍕🍍</div>
        <p class="text-xs text-slate-200 font-semibold">Brina sta portando la fetta alla bocca!<br/>Riempi la barra di persuasione felina!</p>

        <div class="w-full h-7 bg-slate-900 rounded-full border-2 border-slate-700 overflow-hidden">
          <div id="qte-bar" class="h-full bg-gradient-to-r from-emerald-500 to-amber-400 transition-all duration-75" style="width:0%"></div>
        </div>

        <button id="qte-btn" class="w-full py-6 rounded-2xl bg-gradient-to-r from-red-500 to-rose-600 active:scale-95 transition text-white font-mono font-black text-lg uppercase tracking-wider shadow-lg shadow-red-500/25">
          🚨 TAPPA VELOCE!
        </button>
      </div>
    </div>
  `;

  const barEl = document.getElementById('qte-bar');
  const timeEl = document.getElementById('qte-time');

  state.activeTimer = setInterval(() => {
    if (state.paused) return;
    timeLeft -= 0.1;
    progress = Math.max(0, progress - 0.65);
    barEl.style.width = `${progress}%`;
    timeEl.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
    if (timeLeft <= 0) {
      onFinish(Math.round(progress * 1.5), false, 'Brina ha dato un micro-morso... per fortuna era solo crosta!');
    }
  }, 100);

  document.getElementById('qte-btn').addEventListener('click', () => {
    progress = Math.min(100, progress + gain);
    barEl.style.width = `${progress}%`;
    if (progress >= 100) {
      onFinish(230 + Math.round(timeLeft * 15), true, `${agent.name} ha fatto cadere la fetta! L’onore italiano di Brina è salvo!`);
    }
  });
}
