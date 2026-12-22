/*************************************************************************
 * STAGE 2 — LA SCHIACCIATA IN VOLO (Riflessi barra mobile)
 *************************************************************************/
function runVolleyTapGame(stage, agent, onFinish) {
  let round = 1;
  const totalRounds = 3;
  let hits = 0;
  let pos = 0;
  let dir = 1;
  // Velocità allarga la zona verde e rende più facile il timing
  const zoneWidth = 18 + agent.stats.speed * 4.5;
  let zoneStart = 35;
  const speedFactor = agent.id === 'gigio' ? 0.95 : 1.55 - agent.stats.speed * 0.08;

  function setupRound() {
    zoneStart = 12 + state.rng() * (76 - zoneWidth);
    const zoneEl = document.getElementById('vt-zone');
    if (zoneEl) {
      zoneEl.style.left = `${zoneStart}%`;
      zoneEl.style.width = `${zoneWidth}%`;
    }
    document.getElementById('vt-round').textContent = `${round}/${totalRounds}`;
  }

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-4 pop-in">
      <div class="flex items-center justify-between bg-cardDark border ${agent.borderClass} rounded-2xl px-3.5 py-2">
        <div class="flex items-center gap-2">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div>
            <div class="text-xs font-bold text-white">${agent.name} a muro!</div>
            <div class="text-[10px] font-mono text-slate-400">Respingi la pizza in volo</div>
          </div>
        </div>
        <div class="font-mono font-bold text-sm text-tacticalGold">Battuta <span id="vt-round">1/3</span></div>
      </div>

      <div class="bg-cardDark border border-slate-800 rounded-3xl p-5 flex flex-col items-center gap-5 shadow-xl">
        <div class="text-5xl">🍕✈️🍍</div>
        <div class="w-full h-10 bg-slate-900 rounded-2xl border-2 border-slate-700 relative overflow-hidden">
          <div id="vt-zone" class="h-full bg-emerald-500/40 border-x-2 border-emerald-400 absolute top-0"></div>
          <div id="vt-cursor" class="w-3.5 h-full bg-amber-400 rounded shadow-[0_0_12px_#f59e0b] absolute top-0"></div>
        </div>
        <button id="vt-btn" class="w-full py-5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 active:scale-95 transition text-slate-950 font-mono font-black text-lg uppercase tracking-widest shadow-lg">
          🏐 MURATA / SCHIACCIA!
        </button>
      </div>
    </div>
  `;

  setupRound();
  const cursorEl = document.getElementById('vt-cursor');

  function loop() {
    if (!state.paused) {
      pos += dir * (speedFactor + round * 0.25);
      if (pos >= 96) { pos = 96; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      cursorEl.style.left = `${pos}%`;
    }
    state.activeRaf = requestAnimationFrame(loop);
  }
  state.activeRaf = requestAnimationFrame(loop);

  document.getElementById('vt-btn').addEventListener('click', () => {
    const hit = pos >= zoneStart - 2 && pos <= zoneStart + zoneWidth + 2;
    if (hit) {
      hits++;
      showToast('🔥 ACE! Fetta respinta!', 'emerald');
    } else {
      showToast('😅 Fuori campo!', 'red');
    }
    if (round >= totalRounds) {
      const pts = hits * 85;
      onFinish(pts, hits >= 2, `${agent.name} ha respinto ${hits}/${totalRounds} fette volanti in aereo!`);
    } else {
      round++;
      setupRound();
    }
  });
}
