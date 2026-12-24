/*************************************************************************
 * STAGE 1 — MEMORY CONTROLLO BAGAGLI (8x4 = 32 carte / 16 coppie)
 *************************************************************************/
function runMemoryGame(stage, agent, onFinish) {
  const icons = [
    '🏐', '🍍', '🛂', '🥫', '🍕', '✈️', '🧳', '🐾',
    '🕶️', '👟', '🇺🇸', '🇮🇹', '🧀', '🍅', '🎧', '🐟'
  ]; // 16 coppie = 32 carte (griglia 8x4)
  const deck = [...icons, ...icons];
  // Shuffle deterministico Fisher-Yates basato sul seed
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(state.rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  // Saggezza dà più tempo (Sami 71s, Niko 77s, Morga 83s, Gigio 105s)
  let timeLeft = (65 + agent.stats.wisdom * 6 + (agent.id === 'gigio' ? 10 : 0)) / getStagePaceMultiplier();
  let flipped = [];
  let matched = 0;
  let locked = false;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 pop-in">
      <div class="flex items-center justify-between bg-cardDark border ${agent.borderClass} rounded-2xl px-3.5 py-2">
        <div class="flex items-center gap-2">
          ${renderAgentAvatar(agent, 'w-9 h-9')}
          <div>
            <div class="text-xs font-bold text-white">${agent.name} in azione</div>
            <div class="text-[10px] font-mono text-slate-400">Memory 8×4 • <span id="mem-progress">0/${icons.length}</span> coppie</div>
          </div>
        </div>
        <div id="mem-timer" class="font-mono font-black text-lg text-emerald-400">${Math.ceil(timeLeft)}s</div>
      </div>

      <div class="bg-cardDark/90 border border-slate-800 rounded-3xl p-2.5 sm:p-3 grid grid-cols-4 sm:grid-cols-8 gap-1.5">
        ${deck.map((sym, i) => `
          <button data-idx="${i}" class="memory-card h-14 sm:h-12 rounded-xl bg-slate-800 border-2 border-slate-700 text-2xl sm:text-xl flex items-center justify-center font-bold shadow">
            <span class="opacity-0 transition-opacity">${sym}</span>
          </button>
        `).join('')}
      </div>
      <p class="text-center text-xs text-slate-400 font-mono">Abbina tutte le 16 coppie per rimuovere l’ananas 🍍!</p>
    </div>
  `;

  const timerEl = document.getElementById('mem-timer');
  const progressEl = document.getElementById('mem-progress');
  state.activeTimer = setInterval(() => {
    if (state.paused) return;
    timeLeft -= 0.25;
    timerEl.textContent = `${Math.max(0, Math.ceil(timeLeft))}s`;
    if (timeLeft <= 15) timerEl.classList.replace('text-emerald-400', 'text-red-400');
    if (timeLeft <= 0) {
      onFinish(Math.max(40, matched * 15), false, `Tempo scaduto (${matched}/${icons.length} coppie)! L’ananas è rimasto nel borsone...`);
    }
  }, 250);

  document.querySelectorAll('.memory-card').forEach(card => {
    card.addEventListener('click', () => {
      if (locked || card.classList.contains('matched') || flipped.includes(card)) return;
      card.classList.add('bg-slate-700', 'border-emerald-400');
      card.querySelector('span').classList.remove('opacity-0');
      flipped.push(card);

      if (flipped.length === 2) {
        locked = true;
        const [c1, c2] = flipped;
        const s1 = c1.textContent.trim();
        const s2 = c2.textContent.trim();
        if (s1 === s2) {
          c1.classList.add('matched', 'bg-emerald-500/20', 'border-emerald-500');
          c2.classList.add('matched', 'bg-emerald-500/20', 'border-emerald-500');
          haptic('hit');
          matched++;
          progressEl.textContent = `${matched}/${icons.length}`;
          flipped = [];
          locked = false;
          if (matched === icons.length) {
            if (timeLeft >= 50 && typeof unlockPremietto === 'function') unlockPremietto('memory_fast');
            const pts = 260 + Math.round(timeLeft * 4);
            onFinish(pts, true, `${agent.name} ha bonificato tutte le 16 coppie nel borsone di Brina!`);
          }
        } else {
          haptic('error');
          setTimeout(() => {
            c1.classList.remove('bg-slate-700', 'border-emerald-400');
            c2.classList.remove('bg-slate-700', 'border-emerald-400');
            c1.querySelector('span').classList.add('opacity-0');
            c2.querySelector('span').classList.add('opacity-0');
            flipped = [];
            locked = false;
          }, 450);
        }
      }
    });
  });
}
