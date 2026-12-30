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
  if (typeof setMusic === 'function') {
    const storyTrackMap = { intro: 'menu', s1: 'ch1', s2: 'ch2', s3: 'ch3', s4: 'ch4', boss: 'boss', ending: 'victory' };
    if (storyTrackMap[sceneId]) setMusic(storyTrackMap[sceneId]);
  }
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
          <div class="${avatarSize} rounded-xl border-2 border-red-500/80 bg-slate-950 overflow-hidden shrink-0 comic-panel">
            <svg viewBox="0 0 64 64" class="w-full h-full block" aria-label="Cat-President Trumper">
              <rect width="64" height="64" fill="#1e1b4b"/>
              <!-- Bandiera / sfondo studio ovale -->
              <rect x="0" y="0" width="64" height="6" fill="#dc2626" opacity="0.7"/>
              <rect x="0" y="10" width="64" height="4" fill="#dc2626" opacity="0.45"/>
              <!-- Orecchie da gatto -->
              <polygon points="14,28 19,11 29,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
              <polygon points="50,28 45,11 35,22" fill="#f59e0b" stroke="#78350f" stroke-width="1.5"/>
              <!-- Testa gatto arancione -->
              <rect x="14" y="20" width="36" height="27" rx="8" fill="#fb923c" stroke="#78350f" stroke-width="1.5"/>
              <!-- Ciuffo biondo presidenziale -->
              <path d="M12 22 C16 8, 42 7, 53 19 C44 18, 30 22, 12 22 Z" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/>
              <!-- Sopracciglia aggrottate + occhi -->
              <line x1="20" y1="29" x2="28" y2="32" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
              <line x1="44" y1="29" x2="36" y2="32" stroke="#451a03" stroke-width="2.2" stroke-linecap="round"/>
              <circle cx="24" cy="34" r="2.6" fill="#0f172a"/>
              <circle cx="40" cy="34" r="2.6" fill="#0f172a"/>
              <!-- Musetto -->
              <polygon points="29,38 35,38 32,41" fill="#f43f5e"/>
              <path d="M27 43 Q32 40 37 43" fill="none" stroke="#451a03" stroke-width="1.8" stroke-linecap="round"/>
              <!-- Giacca blu + camicia bianca + cravatta rossa -->
              <rect x="10" y="47" width="44" height="17" rx="4" fill="#1e3a8a" stroke="#ef4444" stroke-width="1.5"/>
              <polygon points="25,47 39,47 32,57" fill="#f8fafc"/>
              <polygon points="30,48 34,48 35,64 29,64" fill="#ef4444"/>
            </svg>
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
    <div class="story-screen flex-1 min-h-0 flex flex-col justify-between gap-2.5 pop-in">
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
      <div id="story-stage" class="story-stage flex-1 min-h-0 flex flex-col justify-between gap-3 bg-cardDark/95 border-2 ${firstMeta.borderClass} rounded-3xl p-3.5 sm:p-4 comic-panel relative overflow-hidden cursor-pointer select-none">
        <!-- Titolo scena -->
        <div class="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
          <h2 class="font-mono font-black text-sm sm:text-base text-white uppercase tracking-tight truncate">
            ${scene.title}
          </h2>
          <span id="story-counter" class="font-mono text-[10px] text-slate-400 shrink-0">1/${scene.panels.length}</span>
        </div>

        ${hasSplash ? `
          <!-- Splash Art a fumetti del capitolo (con segnaposto elegante se l'immagine non è ancora presente) -->
          <div id="story-splash-box" class="story-splash-box w-full rounded-2xl overflow-hidden border-2 border-slate-950 bg-slate-950 comic-panel">
            <img id="story-splash-img" src="${scene.splash}" alt="${scene.title}" class="story-splash-img w-full h-auto block" onerror="this.classList.add('hidden'); var p=document.getElementById('story-splash-placeholder'); if(p) p.classList.remove('hidden');" />
            <div id="story-splash-placeholder" class="hidden w-full aspect-[3/2] bg-gradient-to-br from-slate-900 via-emerald-950/40 to-amber-950/40 flex flex-col items-center justify-center p-5 text-center border border-dashed border-amber-400/50 rounded-2xl">
              <div class="text-4xl mb-2">🏆🐾🍕</div>
              <div class="font-mono font-black text-xs text-amber-300 uppercase tracking-widest">VIGNETTA FINALE IN ARRIVO</div>
              <div class="font-mono text-[10px] text-slate-400 mt-1">Spazio pronto per <span class="text-emerald-300">${scene.splash}</span></div>
            </div>
          </div>
        ` : ''}

        <!-- Contenuto dinamico: speaker + nuvoletta dialogo + indicatori -->
        <div id="story-panel-content" class="story-panel-content flex flex-col gap-2.5 ${hasSplash ? '' : 'flex-1 justify-center gap-4'}"></div>
      </div>

      <!-- Pulsanti Indietro / Avanti -->
      <div class="story-controls grid grid-cols-3 gap-2">
        <button id="btn-story-prev" class="py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-extrabold text-xs uppercase tracking-wider transition disabled:opacity-35 disabled:cursor-not-allowed">
          ◀ Indietro
        </button>
        <button id="btn-story-next" class="col-span-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20">
          Avanti ▶
        </button>
      </div>
    </div>
  `;

  const stageEl = document.getElementById('story-stage');
  const counterEl = document.getElementById('story-counter');
  const panelContentEl = document.getElementById('story-panel-content');
  const prevBtn = document.getElementById('btn-story-prev');
  const nextBtn = document.getElementById('btn-story-next');
  const skipBtn = document.getElementById('btn-story-skip');
  const splashImgEl = document.getElementById('story-splash-img');
  const splashPhEl = document.getElementById('story-splash-placeholder');
  if (splashImgEl && splashPhEl) {
    splashImgEl.addEventListener('error', () => {
      splashImgEl.classList.add('hidden');
      splashPhEl.classList.remove('hidden');
    });
  }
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

  function getCaptainAwarePanelText(panel) {
    return panel.text.replaceAll('CATpitano', dbGetCaptainTitle(dbGetActiveCaptain()));
  }

  function renderPanel() {
    clearLoops();
    const panel = scene.panels[panelIndex];
    const panelText = getCaptainAwarePanelText(panel);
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
    if (prevBtn) prevBtn.disabled = panelIndex === 0;
    nextBtn.textContent = isLast ? (scene.ctaLabel || 'Continua ▶') : 'Avanti ▶';

    if (typeof sfx === 'function') {
      if (panel.speaker === 'trumper') sfx('bossLaugh');
      else if (panel.speaker === 'morga' && panel.sfx && panel.sfx.includes('FSSSS')) sfx('hiss');
    }

    panelContentEl.innerHTML = `
      <!-- Intestazione speaker + SFX fumetto -->
      <div class="flex items-center gap-2.5">
        <div data-dialogue-avatar>
        ${meta.avatarHtml}
        </div>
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

      <!-- Nuvoletta dialogo stile fumetto (altezza riservata fin da subito: zero salti!) -->
      <div class="story-bubble comic-bubble bg-slate-950/90 border-2 ${meta.bubbleBorder} rounded-2xl p-3.5 ${hasSplash ? 'min-h-[96px]' : 'min-h-[116px]'} flex flex-col justify-between">
        <div class="grid">
          <p class="col-start-1 row-start-1 text-[13px] sm:text-sm leading-relaxed font-medium opacity-0 select-none pointer-events-none" aria-hidden="true">${panelText}▌</p>
          <p class="col-start-1 row-start-1 text-[13px] sm:text-sm text-slate-100 leading-relaxed font-medium">
            <span id="story-text"></span><span id="story-cursor" class="type-cursor text-emerald-400 font-mono">▌</span>
          </p>
        </div>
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
      textEl.textContent = panelText.slice(0, charIndex);
      if (charIndex >= panelText.length) {
        finishTyping(panelText);
      }
    }, 22);
  }

  const advance = () => {
    const panel = scene.panels[panelIndex];
    const panelText = getCaptainAwarePanelText(panel);
    if (isTyping) {
      finishTyping(panelText);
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

  const goPrev = () => {
    if (panelIndex > 0) {
      panelIndex--;
      renderPanel();
    }
  };

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', advance);
  stageEl.addEventListener('click', (e) => {
    if (!e.target.closest('[data-dialogue-avatar]')) advance();
  });

  // Swipe laterale mobile per sfogliare avanti/indietro le vignette storia
  let stTouchX = 0;
  let stTouchY = 0;
  let stTouchOnAvatar = false;
  stageEl.addEventListener('touchstart', (e) => {
    if (!e.touches.length) return;
    stTouchOnAvatar = Boolean(e.target.closest('[data-dialogue-avatar]'));
    stTouchX = e.touches[0].clientX;
    stTouchY = e.touches[0].clientY;
  }, { passive: true });
  stageEl.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length || stTouchOnAvatar) return;
    const dx = e.changedTouches[0].clientX - stTouchX;
    const dy = e.changedTouches[0].clientY - stTouchY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) advance();
      else goPrev();
    }
  }, { passive: true });

  skipBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearLoops();
    onComplete();
  });

  renderPanel();
}
