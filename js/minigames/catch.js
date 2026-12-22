/*************************************************************************
 * STAGE 3 — IMBOSCATA IN PALESTRA USA (Tap ananas, evita croccantini)
 *************************************************************************/
function runCatchGame(stage, agent, onFinish) {
  let timeLeft = 11 + (agent.id === 'morga' ? 3 : 0);
  let caught = 0;
  let rawPts = 0;
  const hitValue = 18 + agent.stats.force * 5;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <div class="flex items-center justify-between bg-cardDark border ${agent.borderClass} rounded-2xl px-3.5 py-2">
        <div class="flex items-center gap-2">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div>
            <div class="text-xs font-bold text-white">${agent.name} in difesa</div>
            <div class="text-[10px] font-mono text-slate-400">Colpisci 🍍 • Evita 🥩</div>
          </div>
        </div>
        <div class="flex items-center gap-3 font-mono font-extrabold">
          <span id="c-pts" class="text-tacticalGold text-sm">0 pt</span>
          <span id="c-time" class="text-emerald-400 text-lg">${timeLeft}s</span>
        </div>
      </div>

      <div id="catch-arena" class="w-full h-72 sm:h-80 bg-slate-900/90 border-2 border-emerald-500/30 rounded-3xl relative overflow-hidden shadow-inner">
        <div class="absolute bottom-2 inset-x-0 text-center text-[10px] font-mono text-slate-500 pointer-events-none">
          Tappa le fette di ananas!
        </div>
      </div>
    </div>
  `;

  const arena = document.getElementById('catch-arena');
  const timeEl = document.getElementById('c-time');
  const ptsEl = document.getElementById('c-pts');

  const spawnItem = () => {
    if (state.paused) return;
    const isPineapple = state.rng() > 0.22;
    const btn = document.createElement('button');
    btn.textContent = isPineapple ? '🍍' : '🥩';
    btn.className = 'absolute text-3xl sm:text-4xl p-2 rounded-2xl bg-slate-800/80 border border-slate-600/60 shadow-lg active:scale-75 transition pop-in';
    btn.style.left = `${8 + state.rng() * 72}%`;
    btn.style.top = `${10 + state.rng() * 68}%`;
    btn.addEventListener('click', () => {
      if (isPineapple) {
        caught++;
        rawPts += hitValue;
        ptsEl.textContent = `${rawPts} pt`;
      } else {
        rawPts = Math.max(0, rawPts - 20);
        ptsEl.textContent = `${rawPts} pt`;
        showToast('No! Quelli sono croccantini!', 'red');
      }
      btn.remove();
    });
    arena.appendChild(btn);
    const life = 950 + agent.stats.charisma * 120;
    setTimeout(() => btn.remove(), life);
  };

  state.activeSubTimer = setInterval(spawnItem, 650);
  state.activeTimer = setInterval(() => {
    if (state.paused) return;
    timeLeft--;
    timeEl.textContent = `${Math.max(0, timeLeft)}s`;
    if (timeLeft <= 3) timeEl.classList.replace('text-emerald-400', 'text-red-400');
    if (timeLeft <= 0) {
      onFinish(Math.min(320, rawPts), caught >= 4, `${agent.name} ha distrutto ${caught} fette di ananas in palestra!`);
    }
  }, 1000);
}
