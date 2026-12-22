/*************************************************************************
 * UI STORY — Intermezzi a fumetti con splash art e macchina da scrivere
 *************************************************************************/
function renderStory(sceneId, onComplete) {
  const scene = STORY_SCENES[sceneId];
  if (!scene || !scene.panels || !scene.panels.length) {
    onComplete();
    return;
  }

  clearLoops();
  const hasSplash = Boolean(scene.splash);
  let panelIndex = 0;
  let charIndex = 0;
  let isTyping = false;

  function getSpeakerMeta(speakerId) {
    const avatarSize = hasSplash ? 'w-12 h-12' : 'w-24 h-24 sm:w-28 sm:h-28';
    const iconSize = hasSplash ? 'text-xl' : 'text-4xl';

    if (speakerId === 'narrator') {
      return {
        name: 'DOSSIER TATTICO',
        tag: 'NARRAZIONE',
        borderClass: 'border-amber-400/70',
        badgeClass: 'bg-amber-400/15 text-amber-300 border-amber-400/50',
        bubbleBorder: 'border-amber-400/60',
        avatarHtml: `
          <div class="${avatarSize} rounded-xl border-2 border-amber-400/70 bg-slate-950 flex flex-col items-center justify-center shrink-0 comic-panel">
            <span class="${iconSize}">📡</span>
            ${hasSplash ? '' : '<span class="text-[9px] font-mono text-amber-300 mt-1 uppercase tracking-widest">LIVE</span>'}
          </div>
        `
      };
    }
    if (speakerId === 'trumper') {
      return {
        name: 'Cat-President Trumper',
        tag: 'BOSS • CASA BIANCA',
        borderClass: 'border-red-500/80',
        badgeClass: 'bg-red-500/20 text-red-200 border-red-400/60',
        bubbleBorder: 'border-red-500/70',
        avatarHtml: `
          <div class="${avatarSize} rounded-xl border-2 border-red-500/80 bg-red-950/70 flex flex-col items-center justify-center shrink-0 comic-panel">
            <span class="${iconSize}">👱‍♂️🐱</span>
            ${hasSplash ? '' : '<span class="text-[9px] font-mono text-red-300 mt-1 uppercase font-bold">DECRETO</span>'}
          </div>
        `
      };
    }
    const agent = getAgent(speakerId);
    return {
      name: agent.name,
      tag: agent.tag,
      borderClass: agent.borderClass,
      badgeClass: agent.badgeClass,
      bubbleBorder: agent.borderClass,
      avatarHtml: `
        <div class="comic-panel rounded-xl shrink-0">
          ${renderAgentAvatar(agent, avatarSize)}
        </div>
      `
    };
  }

  // Renderizza la cornice della scena una sola volta (evita flicker dello splash tra le battute)
  const firstMeta = getSpeakerMeta(scene.panels[0].speaker);
  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-between gap-2.5 pop-in">
      <!-- Intestazione capitolo fumetto -->
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/50 text-amber-300 font-mono text-[10px] font-extrabold uppercase tracking-wider truncate">
          📖 ${scene.chapter}
        </div>
        <button id="btn-story-skip" class="shrink-0 px-2.5 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-[10px] font-bold uppercase">
          Salta ⏭
        </button>
      </div>

      <!-- Tavola Fumetto -->
      <div id="story-stage" class="flex-1 flex flex-col justify-between gap-3 bg-cardDark/95 border-2 ${firstMeta.borderClass} rounded-3xl p-3.5 sm:p-4 comic-panel relative overflow-hidden cursor-pointer select-none">
        <!-- Titolo scena -->
        <div class="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <h2 class="font-mono font-black text-sm sm:text-base text-white uppercase tracking-tight truncate">
            ${scene.title}
          </h2>
          <span id="story-counter" class="font-mono text-[10px] text-slate-400 shrink-0">1/${scene.panels.length}</span>
        </div>

        ${hasSplash ? `
          <!-- Splash Art a fumetti del capitolo -->
          <div class="w-full rounded-2xl overflow-hidden border-2 border-slate-950 bg-slate-950 comic-panel">
            <img src="${scene.splash}" alt="${scene.title}" class="w-full h-auto block object-cover" />
          </div>
        ` : ''}

        <!-- Contenuto dinamico: speaker + nuvoletta dialogo + indicatori -->
        <div id="story-panel-content" class="flex flex-col gap-2.5 ${hasSplash ? '' : 'flex-1 justify-center gap-4'}"></div>
      </div>

      <!-- Pulsante Avanti -->
      <button id="btn-story-next" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20">
        Avanti ▶
      </button>
    </div>
  `;

  const stageEl = document.getElementById('story-stage');
  const counterEl = document.getElementById('story-counter');
  const panelContentEl = document.getElementById('story-panel-content');
  const nextBtn = document.getElementById('btn-story-next');
  const skipBtn = document.getElementById('btn-story-skip');
  let activeBorderClass = firstMeta.borderClass;

  function finishTyping(fullText) {
    clearLoops();
    isTyping = false;
    const textEl = document.getElementById('story-text');
    if (textEl) textEl.textContent = fullText;
    const cursorEl = document.getElementById('story-cursor');
    if (cursorEl) cursorEl.style.display = 'none';
    const hintEl = document.getElementById('story-hint');
    if (hintEl) hintEl.textContent = panelIndex + 1 < scene.panels.length ? 'Tocca per continuare ▶' : 'Pronto all’azione!';
  }

  function renderPanel() {
    clearLoops();
    const panel = scene.panels[panelIndex];
    const meta = getSpeakerMeta(panel.speaker);
    const isLast = panelIndex + 1 >= scene.panels.length;
    charIndex = 0;
    isTyping = true;

    if (activeBorderClass !== meta.borderClass) {
      stageEl.classList.remove(activeBorderClass);
      stageEl.classList.add(meta.borderClass);
      activeBorderClass = meta.borderClass;
    }

    counterEl.textContent = `${panelIndex + 1}/${scene.panels.length}`;
    nextBtn.textContent = isLast ? (scene.ctaLabel || 'Continua ▶') : 'Avanti ▶';

    panelContentEl.innerHTML = `
      <!-- Intestazione speaker + SFX fumetto -->
      <div class="flex items-center gap-2.5">
        ${meta.avatarHtml}
        <div class="min-w-0 flex-1">
          <div class="flex items-center justify-between gap-2">
            <div class="font-black ${hasSplash ? 'text-sm sm:text-base' : 'text-lg'} text-white leading-tight truncate">${meta.name}</div>
            ${panel.sfx ? `
              <div class="shrink-0 -rotate-2 px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-mono font-black text-[10px] uppercase tracking-wider comic-panel">
                ${panel.sfx}
              </div>
            ` : ''}
          </div>
          <div class="inline-block text-[9px] font-mono px-2 py-0.5 rounded border ${meta.badgeClass} mt-1 uppercase font-bold">
            ${meta.tag}
          </div>
        </div>
      </div>

      <!-- Nuvoletta dialogo stile fumetto -->
      <div class="comic-bubble bg-slate-950/90 border-2 ${meta.bubbleBorder} rounded-2xl p-3.5 ${hasSplash ? 'min-h-[86px]' : 'min-h-[112px]'} flex flex-col justify-between">
        <p class="text-[13px] sm:text-sm text-slate-100 leading-relaxed font-medium">
          <span id="story-text"></span><span id="story-cursor" class="type-cursor text-emerald-400 font-mono">▌</span>
        </p>
        <div id="story-hint" class="text-right text-[10px] font-mono text-slate-500 mt-1.5">
          Trasmissione radio...
        </div>
      </div>

      <!-- Indicatori pagine vignetta -->
      <div class="flex items-center justify-center gap-1.5">
        ${scene.panels.map((_, i) => `
          <span class="h-1.5 rounded-full transition-all ${i === panelIndex ? 'w-6 bg-emerald-400' : i < panelIndex ? 'w-2 bg-emerald-500/40' : 'w-2 bg-slate-700'}"></span>
        `).join('')}
      </div>
    `;

    const textEl = document.getElementById('story-text');

    // Effetto macchina da scrivere (rispetta pausa se si tocca Home)
    state.activeTimer = setInterval(() => {
      if (state.paused) return;
      charIndex++;
      textEl.textContent = panel.text.slice(0, charIndex);
      if (charIndex >= panel.text.length) {
        finishTyping(panel.text);
      }
    }, 22);
  }

  const advance = () => {
    const panel = scene.panels[panelIndex];
    if (isTyping) {
      finishTyping(panel.text);
      return;
    }
    if (panelIndex + 1 < scene.panels.length) {
      panelIndex++;
      renderPanel();
    } else {
      clearLoops();
      onComplete();
    }
  };

  nextBtn.addEventListener('click', advance);
  stageEl.addEventListener('click', advance);
  skipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearLoops();
    onComplete();
  });

  renderPanel();
}
