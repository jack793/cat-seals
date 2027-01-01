/*************************************************************************
 * UI DOSSIER — Apertura File Segreto Agente stile Mission: Impossible
 *************************************************************************/
function renderAgentDossier(agentId, onBack) {
  clearLoops();
  setMissionActive(false);
  if (typeof unlockPremietto === 'function') {
    state.dossierViewed = state.dossierViewed || new Set();
    state.dossierViewed.add(agentId);
    if (state.dossierViewed.size >= 4) unlockPremietto('dossier_spy');
  }

  const idx = Math.max(0, ROSTER.findIndex(a => a.id === agentId));
  const agent = ROSTER[idx] || ROSTER[0];
  const fileNum = String(idx + 1).padStart(2, '0');

  const statRows = [
    { label: 'Forza / Morsi', icon: '💪', val: agent.stats.force, color: 'bg-rose-500', text: 'text-rose-300' },
    { label: 'Velocità', icon: '⚡', val: agent.stats.speed, color: 'bg-sky-400', text: 'text-sky-300' },
    { label: 'Carisma / Soffio', icon: '😈', val: agent.stats.charisma, color: 'bg-purple-400', text: 'text-purple-300' },
    { label: 'Saggezza', icon: '🧠', val: agent.stats.wisdom, color: 'bg-emerald-400', text: 'text-emerald-300' },
  ];

  const bioText = agent.bio || agent.quote || '';
  let charIndex = 0;
  let isTyping = true;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-between gap-2.5 pop-in">
      <!-- Top bar dossier -->
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
          FILE SEGRETO • TOP SECRET
        </div>
        <button id="btn-dossier-close" class="shrink-0 px-3 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono text-[10px] font-bold uppercase">
          ← Chiudi
        </button>
      </div>

      <!-- Switch rapido in alto tra i 4 dossier agente -->
      <div class="grid grid-cols-4 gap-1.5">
        ${ROSTER.map(a => {
          const active = a.id === agent.id;
          return `
            <button data-switch-agent="${a.id}" class="py-2 px-1 rounded-xl border font-mono text-[10px] font-bold uppercase transition truncate ${active ? `${a.badgeClass} border-2` : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800 text-slate-400'}">
              ${a.name}
            </button>
          `;
        }).join('')}
      </div>

      <!-- Schermo Terminale Segreto (supporta swipe laterale) -->
      <div id="dossier-terminal" class="flex-1 flex flex-col justify-between gap-3 terminal-screen border-2 ${agent.borderClass} rounded-3xl p-3.5 sm:p-4 relative overflow-hidden">
        <!-- Barra finestra OS segreto -->
        <div class="flex items-center justify-between gap-2 border-b border-emerald-500/25 pb-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-red-500/80 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-amber-400/80 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-emerald-400/80 shrink-0"></span>
            <span class="ml-1 font-mono text-[10px] font-bold text-emerald-400/90 uppercase truncate">
              DOSSIER #${fileNum} // ${agent.id.toUpperCase()}.CAT
            </span>
          </div>
          <span class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/50 text-amber-300 font-extrabold shrink-0">
            ×${agent.scoreMultiplier.toFixed(1)} MAX
          </span>
        </div>

        <p class="text-[10px] text-slate-400">Negli stage il moltiplicatore si applica solo alle vittorie fuori specialità; nel boss si applica normalmente.</p>

        <!-- Identikit Agente (tocca il ritratto per ingrandirlo!) -->
        <div class="flex items-center gap-3">
          <button id="btn-zoom-avatar" type="button" title="Ingrandisci ritratto" class="relative comic-panel rounded-2xl shrink-0 group cursor-zoom-in active:scale-95 transition">
            ${renderAgentAvatar(agent, 'w-20 h-20 sm:w-22 sm:h-22')}
            <span class="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-slate-950 border border-emerald-400/70 flex items-center justify-center text-[11px] shadow">🔍</span>
          </button>
          <div class="min-w-0 flex-1">
            <div class="font-mono text-[9px] text-emerald-400/80 uppercase tracking-widest">${agent.faction}</div>
            <h2 class="font-black text-xl text-white leading-tight truncate">${agent.name}</h2>
            <div class="text-[11px] text-slate-400 truncate">Alias: <span class="text-slate-200 font-semibold">${agent.nickname}</span></div>
            <div class="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span class="inline-block text-[9px] font-mono px-2 py-0.5 rounded border ${agent.badgeClass} uppercase font-bold">${agent.tag}</span>
              <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">${agent.age}</span>
              <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300">${agent.coat}</span>
            </div>
          </div>
        </div>

        <!-- Profilo psicologico & storia (effetto computer segreto) -->
        <div id="dossier-bio-box" class="bg-slate-950/90 border border-emerald-500/40 rounded-2xl p-3 cursor-pointer select-none">
          <div class="flex items-center justify-between font-mono text-[9px] text-emerald-400/80 mb-1">
            <span>&gt; DECRITTAZIONE PROFILO &amp; STORIA...</span>
            <span id="dossier-bio-status" class="text-emerald-500/70">LIVE</span>
          </div>
          <p class="font-mono text-[11px] sm:text-xs text-emerald-100 leading-relaxed min-h-[58px]">
            <span id="dossier-bio-text"></span><span id="dossier-bio-cursor" class="type-cursor text-emerald-400">█</span>
          </p>
          <div class="mt-2 pt-1.5 border-t border-slate-800/90 text-[11px] italic text-amber-200/90">
            “${agent.quote}”
          </div>
        </div>

        <!-- Matrice Statistiche Dettagliate -->
        <div class="bg-slate-900/85 border border-slate-800 rounded-2xl p-3 space-y-2">
          <div class="flex items-center justify-between">
            <span class="font-mono text-[10px] font-bold text-slate-300 uppercase tracking-wider">Matrice Statistiche</span>
            <span class="font-mono text-[9px] text-slate-500">SCALA 1–5</span>
          </div>
          ${statRows.map(s => `
            <div class="flex items-center gap-2">
              <span class="text-xs w-4 text-center shrink-0">${s.icon}</span>
              <span class="font-mono text-[10px] text-slate-300 w-28 shrink-0 truncate">${s.label}</span>
              <div class="flex-1 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div class="h-full ${s.color} rounded-full transition-all duration-300" style="width:${s.val * 20}%"></div>
              </div>
              <span class="font-mono font-extrabold text-[11px] ${s.text} w-7 text-right shrink-0">${s.val}/5</span>
            </div>
          `).join('')}
        </div>

        <!-- Tratto Speciale + Bonus/Malus -->
        <div class="bg-slate-900/85 border ${agent.borderClass} rounded-2xl p-3 space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[10px] font-extrabold text-amber-300 uppercase">★ Tratto: ${agent.traitName}</span>
          </div>
          <p class="text-[11px] text-slate-200 leading-snug">${agent.traitDesc}</p>
          ${agent.bonus ? `<div class="text-[10px] text-emerald-300 pt-1 border-t border-slate-800/80"><strong class="font-mono">✅ BONUS:</strong> ${agent.bonus}</div>` : ''}
          ${agent.malus ? `<div class="text-[10px] text-rose-300"><strong class="font-mono">⚠️ MALUS:</strong> ${agent.malus}</div>` : ''}
        </div>

        <!-- Hint swipe mobile -->
        <div class="text-center font-mono text-[9px] text-emerald-400/60 uppercase tracking-widest pt-0.5">
          ◀ Scorri lateralmente per cambiare agente ▶
        </div>
      </div>
    </div>

    <!-- Lightbox Zoom Immagine Agente -->
    <div id="avatar-zoom-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/90 backdrop-blur-sm p-5">
      <div class="w-full max-w-sm bg-cardDark border-2 ${agent.borderClass} rounded-3xl p-4 text-center shadow-2xl pop-in space-y-3">
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs font-black text-white uppercase">${agent.name} • ${agent.tag}</span>
          <button id="btn-zoom-close" type="button" class="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs font-bold">✕</button>
        </div>
        <div class="w-full aspect-square rounded-2xl overflow-hidden border-2 ${agent.borderClass} bg-slate-950">
          <img src="${agent.img}" alt="${agent.name}" class="w-full h-full object-cover pixel-art block" />
        </div>
        <p class="text-xs italic text-amber-200/95">“${agent.quote}”</p>
      </div>
    </div>
  `;

  const terminalEl = document.getElementById('dossier-terminal');
  const textEl = document.getElementById('dossier-bio-text');
  const cursorEl = document.getElementById('dossier-bio-cursor');
  const statusEl = document.getElementById('dossier-bio-status');

  function finishBioTyping() {
    clearLoops();
    isTyping = false;
    if (textEl) textEl.textContent = bioText;
    if (cursorEl) cursorEl.style.display = 'none';
    if (statusEl) statusEl.textContent = 'DECRITTATO';
  }

  state.activeTimer = setInterval(() => {
    if (state.paused) return;
    charIndex++;
    if (textEl) textEl.textContent = bioText.slice(0, charIndex);
    if (charIndex >= bioText.length) {
      finishBioTyping();
    }
  }, 16);

  // Swipe laterale touch per sfogliare i 4 agenti da mobile
  let touchStartX = 0;
  let touchStartY = 0;
  terminalEl.addEventListener('touchstart', (e) => {
    if (!e.touches || !e.touches.length) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  terminalEl.addEventListener('touchend', (e) => {
    if (!e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      const nextIdx = dx < 0
        ? (idx + 1) % ROSTER.length
        : (idx - 1 + ROSTER.length) % ROSTER.length;
      renderAgentDossier(ROSTER[nextIdx].id, onBack);
    }
  }, { passive: true });

  document.getElementById('dossier-bio-box').addEventListener('click', () => {
    if (isTyping) finishBioTyping();
  });

  const zoomModal = document.getElementById('avatar-zoom-modal');
  const closeZoom = () => {
    zoomModal.classList.add('hidden');
    zoomModal.classList.remove('flex');
  };
  document.getElementById('btn-zoom-avatar').addEventListener('click', (e) => {
    e.stopPropagation();
    zoomModal.classList.remove('hidden');
    zoomModal.classList.add('flex');
  });
  document.getElementById('btn-zoom-close').addEventListener('click', closeZoom);
  zoomModal.addEventListener('click', (e) => { if (e.target === zoomModal) closeZoom(); });

  document.getElementById('btn-dossier-close').addEventListener('click', () => {
    clearLoops();
    onBack();
  });

  document.querySelectorAll('[data-switch-agent]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.dataset.switchAgent !== agent.id) {
        renderAgentDossier(btn.dataset.switchAgent, onBack);
      }
    });
  });
}
