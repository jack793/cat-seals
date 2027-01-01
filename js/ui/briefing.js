/*************************************************************************
 * UI BRIEFING — Istruzioni guidate stile Mission: Impossible (Terminale Segreto)
 * Mostrato prima della Missione 1 (e rivedibile dalla Home)
 *************************************************************************/
function renderBriefing(onComplete) {
  clearLoops();

  const gigio = getAgent('gigio');
  const niko = getAgent('niko');
  const morga = getAgent('morga');
  const sami = getAgent('sami');

  function miniAgentCard(agent, bonusText, malusText) {
    return `
      <div class="bg-slate-900/90 border ${agent.borderClass} rounded-xl p-2.5 flex flex-col gap-2">
        <div class="flex items-start gap-2">
          <div data-dialogue-avatar>${renderAgentAvatar(agent, 'w-11 h-11')}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center justify-between gap-1">
              <span class="font-black text-xs text-white truncate">${agent.name}</span>
              <span class="font-mono text-[9px] px-1.5 py-0.5 rounded bg-slate-950 border border-slate-700 text-amber-300 font-bold shrink-0">×${agent.scoreMultiplier.toFixed(1)}</span>
            </div>
            <div class="inline-block max-w-full truncate whitespace-nowrap text-[8px] font-mono px-1.5 py-0.5 rounded border ${agent.badgeClass} mt-1 uppercase font-bold">${agent.tag}</div>
          </div>
        </div>
        ${renderStatBars(agent.stats)}
        <div class="space-y-1 pt-1 border-t border-slate-800/90 text-[10px] leading-snug">
          <div class="text-emerald-300"><strong class="font-mono">✅ BONUS:</strong> ${bonusText}</div>
          <div class="text-rose-300"><strong class="font-mono">⚠️ MALUS:</strong> ${malusText}</div>
        </div>
      </div>
    `;
  }

  const BRIEFING_STEPS = [
    {
      code: 'FILE 01 // OBIETTIVO',
      title: 'TRASMISSIONE TOP SECRET',
      prompt: '> ACCESSO CONSENTITO. BENVENUTO NEL BRIEFING CAT-SEALs.',
      text: 'Buongiorno, Agente. La tua missione, se deciderai di accettarla: affrontare 4 operazioni negli USA per impedire a Brina di mangiare pizza all’ananas. Scegli l’agente giusto e, prima di ogni prova, decidi se affrontare l’evento con prudenza o rischiare per più punti. Le vittorie riveleranno informazioni utili per il boss!',
      cta: 'Decritta Statistiche ▶',
      visualHtml: `
        <div class="grid grid-cols-3 gap-2">
          <div class="bg-slate-900/90 border border-emerald-500/40 rounded-xl p-2.5 text-center">
            <div class="text-lg">🎯</div>
            <div class="font-mono font-extrabold text-xs text-emerald-300 mt-0.5">4 MISSIONI</div>
            <div class="text-[10px] text-slate-400 mt-0.5">1 agente per prova</div>
          </div>
          <div class="bg-slate-900/90 border border-amber-400/50 rounded-xl p-2.5 text-center">
            <div class="text-lg">⭐</div>
            <div class="font-mono font-extrabold text-xs text-amber-300 mt-0.5">PUNTEGGIO</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Più rischi, più punti</div>
          </div>
          <div class="bg-slate-900/90 border border-sky-400/40 rounded-xl p-2.5 text-center">
            <div class="text-lg">🎖️</div>
            <div class="font-mono font-extrabold text-xs text-sky-300 mt-0.5">5 GRADI</div>
            <div class="text-[10px] text-slate-400 mt-0.5">Da Gattino a Miaestà</div>
          </div>
        </div>
        <div class="bg-slate-900/70 border border-slate-800 rounded-xl px-2.5 py-2 font-mono text-[9.5px] text-slate-300 flex flex-wrap items-center justify-between gap-1">
          <span>Gattino: <strong class="text-slate-200">&lt;1000</strong></span>
          <span>Zampante: <strong class="text-emerald-300">1000+</strong></span>
          <span>Purr-scelto: <strong class="text-sky-300">1250+</strong></span>
          <span>Leggenda: <strong class="text-amber-300">1500+</strong></span>
          <span>Miaestà: <strong class="text-yellow-200">2000+</strong></span>
        </div>
      `
    },
    {
      code: 'FILE 02 // STATISTICHE',
      title: 'PARAMETRI OPERATIVI (1–5)',
      prompt: '> CARICAMENTO MATRICE ABILITÀ...',
      text: 'Ogni missione mette alla prova una statistica diversa (indicata dal badge "Top"). Più la statistica dell’agente è alta, più la prova diventa gestibile. Più è bassa, più aumenta la difficoltà!',
      cta: 'Scheda Squadra (1/2) ▶',
      visualHtml: `
        <div class="grid grid-cols-2 gap-2">
          <div class="bg-slate-900/90 border border-emerald-500/40 rounded-xl p-2.5">
            <div class="font-mono font-extrabold text-[11px] text-emerald-300">🧠 SAGGEZZA</div>
            <p class="text-[10px] text-slate-300 mt-1 leading-snug">Più secondi a disposizione nel <strong>Controllo Bagagli</strong> (Stage 1).</p>
          </div>
          <div class="bg-slate-900/90 border border-sky-400/40 rounded-xl p-2.5">
            <div class="font-mono font-extrabold text-[11px] text-sky-300">⚡ VELOCITÀ</div>
            <p class="text-[10px] text-slate-300 mt-1 leading-snug">Zona verde più larga e barra più stabile in <strong>Turbolenza Hawaiana</strong> (Stage 2).</p>
          </div>
          <div class="bg-slate-900/90 border border-rose-400/40 rounded-xl p-2.5">
            <div class="font-mono font-extrabold text-[11px] text-rose-300">💪 FORZA / MORSI</div>
            <p class="text-[10px] text-slate-300 mt-1 leading-snug">Più punti per ogni ananas abbattuto in <strong>Imboscata a Bordo Campo</strong> (Stage 3).</p>
          </div>
          <div class="bg-slate-900/90 border border-purple-400/40 rounded-xl p-2.5">
            <div class="font-mono font-extrabold text-[11px] text-purple-300">😈 CARISMA / SOFFIO</div>
            <p class="text-[10px] text-slate-300 mt-1 leading-snug">Barra più veloce ne <strong>Il Morso Proibito</strong> (Stage 4) e bersagli più lenti in Stage 3.</p>
          </div>
        </div>
      `
    },
    {
      code: 'FILE 03 // DOSSIER AGENTI (1/2)',
      title: 'FAZIONE I GENI',
      prompt: '> DECODIFICA PROFILI: GIGIO & NIKO...',
      text: 'Il cuore strategico a casa dei Geni: Gigio è il Boss veterano, saggio e flemmatico, che rallenta il mondo con il suo pisolino tattico; Niko è la sua ombra fedele (SHADOW), sempre un passo dietro a Pastisso ma scattante come un fulmine!',
      cta: 'Scheda Squadra (2/2) ▶',
      visualHtml: `
        <div class="grid grid-cols-2 gap-2">
          ${miniAgentCard(
            gigio,
            'Rallenta il tempo (+10s Bagagli, +1.5s Blocco, volo lento) e può ottenere ×1.5 punti.',
            'Velocità 1 e Forza 2: fatica nelle prove di riflessi puri (una volta nessun Geco gli scappava, ora gli dormono in parte).'
          )}
          ${miniAgentCard(
            niko,
            'Velocità 5: riflessi lampo, imbattibile in Turbolenza Hawaiana.',
            'Saggezza 2 e ×1.1 punti: meno tempo nel controllo Bagagli, ma tutto il giorno per giocare.'
          )}
        </div>
      `
    },
    {
      code: 'FILE 04 // DOSSIER AGENTI (2/2)',
      title: 'FAZIONE GIRLS',
      prompt: '> DECODIFICA PROFILI: MORGATTA & SAMIRA...',
      text: 'Le due agenti d’assalto della Fazione Girls: intimidazione demoniaca e furia morsicatrice allo stato puro. Perfette quando l’azione si fa pesante!',
      cta: 'Bonus Rischio ▶',
      visualHtml: `
        <div class="grid grid-cols-2 gap-2">
          ${miniAgentCard(
            morga,
            'Carisma 5, +3s in Palestra USA e può ottenere ×1.3 punti.',
            'Statistiche medie su Saggezza e Velocità (3): nessun picco rapido, ma ti soffia anche solo per salutarti.'
          )}
          ${miniAgentCard(
            sami,
            'Forza 5 e Velocità 4: distrugge gli ananas in Palestra USA. ×1.0 punti.',
            'Saggezza 1 e Carisma 2: pochissimo tempo nel Controllo Bagagli (perché sta rubando il cibo della Morga).'
          )}
        </div>
      `
    },
    {
      code: 'FILE 05 // STRATEGIA',
      title: 'BONUS RISCHIO & MOLTIPLICATORI',
      prompt: '> CALCOLO PROBABILITÀ DI SUCCESSO...',
      text: 'Con un agente ideale (statistica 4–5) la prova è più facile, ma non ricevi bonus rischio né moltiplicatore. Con statistica 1–3, se vinci ottieni il bonus rischio e il moltiplicatore dell’agente. Nel boss il moltiplicatore si applica normalmente.',
      cta: 'Ultimo Messaggio ▶',
      visualHtml: `
        <div class="space-y-2">
          <div class="flex items-center justify-between bg-slate-900/90 border border-emerald-500/40 rounded-xl px-3 py-2">
            <div>
              <div class="font-mono font-bold text-xs text-emerald-300">STAT 4–5 • SCELTA SICURA</div>
              <div class="text-[10px] text-slate-400">Nessun bonus rischio, moltiplicatore ×1.0</div>
            </div>
            <span class="font-mono font-black text-xs text-slate-400">+0 PTS</span>
          </div>
          <div class="flex items-center justify-between bg-slate-900/90 border border-amber-400/50 rounded-xl px-3 py-2">
            <div>
              <div class="font-mono font-bold text-xs text-amber-300">STAT 3 • RISCHIO MEDIO</div>
              <div class="text-[10px] text-slate-400">Sfida equilibrata fuori specialità</div>
            </div>
            <span class="font-mono font-black text-xs text-amber-300">+40 PTS</span>
          </div>
          <div class="flex items-center justify-between bg-slate-900/90 border border-rose-500/60 rounded-xl px-3 py-2">
            <div>
              <div class="font-mono font-bold text-xs text-rose-300">STAT 1–2 • ALTO RISCHIO</div>
              <div class="text-[10px] text-slate-400">Prova dura, ricompensa enorme!</div>
            </div>
            <span class="font-mono font-black text-xs text-rose-300">+90 PTS</span>
          </div>
          <div class="text-[10px] font-mono text-emerald-300/90 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-1.5 text-center">
            💡 PRO TIP: Vincere con Gigio (×1.5) + Alto Rischio fa volare il punteggio!
          </div>
        </div>
      `
    },
    {
      code: 'FILE 06 // AUTODISTRUZIONE',
      title: 'MISSIONE PRONTA AL LANCIO',
      prompt: '> PROTOCOLLO IMPOSSIBLE ATTIVATO...',
      text: 'Dossier completato. Questo briefing si autodistruggerà 5 secondi dopo la conferma... Buona fortuna, squadra CAT-SEALs: l’onore della pizza italiana è nelle vostre zampe!',
      cta: '🔴 ACCETTA MISSIONE 1',
      isFinal: true,
      visualHtml: `
        <div id="briefing-destruct-box" class="bg-red-950/50 border-2 border-red-500/70 rounded-2xl p-3.5 text-center alarm-glow">
          <div class="font-mono text-[10px] text-red-300 uppercase tracking-widest font-bold">
            ⚠️ AVVISO PROTOCOLLO SEGRETO
          </div>
          <div id="briefing-destruct-icon" class="text-3xl my-1">📼🔥🐾</div>
          <div id="briefing-destruct-timer" class="font-mono font-black text-sm text-white uppercase">
            AUTODISTRUZIONE ARMATA (5s)
          </div>
          <div class="w-full h-2 bg-slate-900 rounded-full overflow-hidden mt-2 border border-red-500/30">
            <div id="briefing-destruct-bar" class="h-full bg-gradient-to-r from-red-600 to-amber-400 transition-all duration-100" style="width:100%"></div>
          </div>
          <p id="briefing-destruct-sub" class="text-[11px] text-red-200/90 mt-1.5">
            Premi il <strong>bottone rosso</strong> per innescare i 5 secondi e lanciare la Missione 1.
          </p>
        </div>
      `
    }
  ];

  let stepIndex = 0;
  let charIndex = 0;
  let isTyping = false;
  let isSelfDestructing = false;

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-between gap-2.5 pop-in">
      <!-- Top bar terminale segreto -->
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          <span class="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
          BRIEFING • TOP SECRET
        </div>
        <button id="btn-briefing-skip" class="shrink-0 px-2.5 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-[10px] font-bold uppercase">
          Salta ⏭
        </button>
      </div>

      <!-- Schermo Computer Segreto -->
      <div id="briefing-terminal" class="flex-1 flex flex-col justify-between gap-3 terminal-screen border-2 border-emerald-500/50 rounded-3xl p-3.5 sm:p-4 cursor-pointer select-none relative overflow-hidden">
        <!-- Barra finestra OS segreto -->
        <div class="flex items-center justify-between gap-2 border-b border-emerald-500/25 pb-2">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="w-2 h-2 rounded-full bg-red-500/80 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-amber-400/80 shrink-0"></span>
            <span class="w-2 h-2 rounded-full bg-emerald-400/80 shrink-0"></span>
            <span id="briefing-code" class="ml-1 font-mono text-[10px] font-bold text-emerald-400/90 uppercase truncate"></span>
          </div>
          <span id="briefing-counter" class="font-mono text-[10px] text-emerald-300/70 shrink-0">1/${BRIEFING_STEPS.length}</span>
        </div>

        <!-- Corpo terminale -->
        <div class="flex-1 flex flex-col justify-between gap-3">
          <div>
            <h2 id="briefing-title" class="font-mono font-black text-sm sm:text-base text-white uppercase tracking-wide mb-2"></h2>

            <!-- Box testo macchina da scrivere (altezza fissa riservata: zero salti!) -->
            <div class="bg-slate-950/90 border border-emerald-500/40 rounded-2xl p-3 min-h-[112px] flex flex-col justify-between">
              <div>
                <div id="briefing-prompt" class="font-mono text-[10px] text-emerald-400/80 mb-1"></div>
                <div class="grid">
                  <p id="briefing-ghost" class="col-start-1 row-start-1 font-mono text-xs sm:text-[13px] leading-relaxed opacity-0 select-none pointer-events-none" aria-hidden="true"></p>
                  <p class="col-start-1 row-start-1 font-mono text-xs sm:text-[13px] text-emerald-100 leading-relaxed">
                    <span id="briefing-text"></span><span id="briefing-cursor" class="type-cursor text-emerald-400 font-mono">█</span>
                  </p>
                </div>
              </div>
              <div id="briefing-hint" class="text-right text-[9px] font-mono text-emerald-500/70 mt-1.5">
                DECRITTAZIONE IN CORSO...
              </div>
            </div>
          </div>

          <!-- Scheda visiva del passo corrente -->
          <div id="briefing-visual" class="space-y-2"></div>

          <!-- Indicatori progressi -->
          <div id="briefing-dots" class="flex items-center justify-center gap-1.5 pt-0.5"></div>
        </div>
      </div>

      <!-- Pulsanti Indietro / Avanti -->
      <div class="grid grid-cols-3 gap-2">
        <button id="btn-briefing-prev" class="py-3.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-extrabold text-xs uppercase tracking-wider transition disabled:opacity-35 disabled:cursor-not-allowed">
          ◀ Indietro
        </button>
        <button id="btn-briefing-next" class="col-span-2 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20">
          Avanti ▶
        </button>
      </div>
    </div>
  `;

  const terminalEl = document.getElementById('briefing-terminal');
  const codeEl = document.getElementById('briefing-code');
  const counterEl = document.getElementById('briefing-counter');
  const titleEl = document.getElementById('briefing-title');
  const promptEl = document.getElementById('briefing-prompt');
  const ghostEl = document.getElementById('briefing-ghost');
  const textEl = document.getElementById('briefing-text');
  const cursorEl = document.getElementById('briefing-cursor');
  const hintEl = document.getElementById('briefing-hint');
  const visualEl = document.getElementById('briefing-visual');
  const dotsEl = document.getElementById('briefing-dots');
  const prevBtn = document.getElementById('btn-briefing-prev');
  const nextBtn = document.getElementById('btn-briefing-next');
  const skipBtn = document.getElementById('btn-briefing-skip');

  function finishTyping(fullText) {
    clearLoops();
    isTyping = false;
    textEl.textContent = fullText;
    cursorEl.style.display = 'none';
    hintEl.textContent = stepIndex + 1 < BRIEFING_STEPS.length
      ? 'TOCCA PER CONTINUARE ▶'
      : 'TRASMISSIONE COMPLETATA';
  }

  function renderStep() {
    clearLoops();
    const step = BRIEFING_STEPS[stepIndex];
    charIndex = 0;
    isTyping = true;

    codeEl.textContent = step.code;
    counterEl.textContent = `${stepIndex + 1}/${BRIEFING_STEPS.length}`;
    titleEl.textContent = step.title;
    promptEl.textContent = step.prompt;
    if (ghostEl) ghostEl.textContent = step.text + '█';
    textEl.textContent = '';
    cursorEl.style.display = 'inline-block';
    hintEl.textContent = 'DECRITTAZIONE IN CORSO...';
    visualEl.innerHTML = step.visualHtml;
    nextBtn.textContent = step.cta || 'Avanti ▶';
    nextBtn.disabled = false;
    if (prevBtn) prevBtn.disabled = stepIndex === 0;

    if (step.isFinal) {
      nextBtn.className = 'col-span-2 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 active:scale-[0.98] transition text-white font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-red-600/30 border border-red-400/60';
    } else {
      nextBtn.className = 'col-span-2 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20';
    }

    dotsEl.innerHTML = BRIEFING_STEPS.map((_, i) => `
      <span class="h-1.5 rounded-full transition-all ${i === stepIndex ? 'w-6 bg-emerald-400' : i < stepIndex ? 'w-2 bg-emerald-500/40' : 'w-2 bg-slate-700'}"></span>
    `).join('');

    // Effetto computer segreto lettera per lettera (rispetta pausa modale Home)
    state.activeTimer = setInterval(() => {
      if (state.paused) return;
      charIndex++;
      textEl.textContent = step.text.slice(0, charIndex);
      if (charIndex >= step.text.length) {
        finishTyping(step.text);
      }
    }, 18);
  }

  function startSelfDestruct() {
    if (isSelfDestructing) return;
    isSelfDestructing = true;
    clearLoops();

    if (prevBtn) prevBtn.disabled = true;
    nextBtn.disabled = true;
    nextBtn.className = 'col-span-2 py-3.5 rounded-2xl bg-red-950 border-2 border-red-500/70 text-red-300 font-mono font-extrabold text-sm uppercase tracking-wider cursor-not-allowed';
    nextBtn.textContent = '💣 AUTODISTRUZIONE IN CORSO...';

    const timerEl = document.getElementById('briefing-destruct-timer');
    const barEl = document.getElementById('briefing-destruct-bar');
    const iconEl = document.getElementById('briefing-destruct-icon');
    const subEl = document.getElementById('briefing-destruct-sub');

    let remainingMs = 5000;
    let lastWholeSec = 5;

    const triggerShake = () => {
      terminalEl.classList.remove('shake');
      void terminalEl.offsetWidth;
      terminalEl.classList.add('shake');
    };

    if (timerEl) timerEl.textContent = 'AUTODISTRUZIONE TRA: 5.0s';
    if (subEl) subEl.textContent = 'Allontanarsi dal terminale...';
    haptic('hit', { silent: true });
    if (typeof sfx === 'function') sfx('tick');
    triggerShake();

    state.activeTimer = setInterval(() => {
      if (state.paused) return;
      remainingMs = Math.max(0, remainingMs - 100);
      const sec = (remainingMs / 1000).toFixed(1);
      const wholeSec = Math.ceil(remainingMs / 1000);

      if (timerEl) timerEl.textContent = `AUTODISTRUZIONE TRA: ${sec}s`;
      if (barEl) barEl.style.width = `${(remainingMs / 5000) * 100}%`;

      if (wholeSec < lastWholeSec && wholeSec > 0) {
        lastWholeSec = wholeSec;
        haptic('hit', { silent: true });
        if (typeof sfx === 'function') sfx('tick');
        triggerShake();
      }

      if (remainingMs <= 0) {
        clearLoops();
        haptic('heavy', { silent: true });
        if (typeof sfx === 'function') sfx('boom');
        if (iconEl) iconEl.textContent = '💥💨';
        if (timerEl) timerEl.textContent = 'BOOM! DOSSIER DISTRUTTO';
        if (subEl) subEl.textContent = 'Avvio Missione 1...';
        nextBtn.textContent = '💥 DOSSIER DISTRUTTO!';
        triggerShake();
        state.activeSubTimer = setTimeout(() => {
          clearLoops();
          onComplete();
        }, 700);
      }
    }, 100);
  }

  const goPrev = () => {
    if (isSelfDestructing || stepIndex <= 0) return;
    stepIndex--;
    renderStep();
  };

  const advance = () => {
    if (isSelfDestructing) return;
    const step = BRIEFING_STEPS[stepIndex];
    if (isTyping) {
      finishTyping(step.text);
      return;
    }
    if (stepIndex + 1 < BRIEFING_STEPS.length) {
      stepIndex++;
      renderStep();
    } else {
      startSelfDestruct();
    }
  };

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', advance);
  terminalEl.addEventListener('click', (e) => {
    if (!e.target.closest('[data-dialogue-avatar]')) advance();
  });

  // Swipe laterale mobile per andare avanti/indietro nei file del Briefing
  let brTouchX = 0;
  let brTouchY = 0;
  let brTouchOnAvatar = false;
  terminalEl.addEventListener('touchstart', (e) => {
    if (!e.touches.length) return;
    brTouchOnAvatar = Boolean(e.target.closest('[data-dialogue-avatar]'));
    brTouchX = e.touches[0].clientX;
    brTouchY = e.touches[0].clientY;
  }, { passive: true });
  terminalEl.addEventListener('touchend', (e) => {
    if (!e.changedTouches.length || isSelfDestructing || brTouchOnAvatar) return;
    const dx = e.changedTouches[0].clientX - brTouchX;
    const dy = e.changedTouches[0].clientY - brTouchY;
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

  renderStep();
}
