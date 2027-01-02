/*************************************************************************
 * MAIN — Bootstrap applicazione, PWA install e listener globali
 *************************************************************************/
let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const btn = document.getElementById('btn-install-pwa');
  if (btn) btn.classList.remove('hidden');
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  const btn = document.getElementById('btn-install-pwa');
  if (btn) btn.classList.add('hidden');
  showToast('📲 CAT-SEALs installata sul dispositivo!', 'emerald');
});

function isRunningStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function triggerPwaInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then(() => {
      deferredInstallPrompt = null;
    });
  } else {
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIos) {
      showToast('📱 Safari: tocca Condividi → "Aggiungi alla schermata Home"', 'gold');
    } else {
      showToast('📱 Android Chrome: tocca Menu ⋮ in alto → "Installa app" o "Aggiungi a schermata Home"', 'gold');
    }
  }
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

// Chiede conferma prima di un refresh/chiusura accidentale durante una missione
window.addEventListener('beforeunload', (e) => {
  if (state.inMission && !state.devMode) {
    saveActiveMission();
    e.preventDefault();
    e.returnValue = '';
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveActiveMission();
});
window.addEventListener('pagehide', saveActiveMission);

document.getElementById('btn-exit-cancel').addEventListener('click', closeExitModal);
document.getElementById('btn-exit-confirm').addEventListener('click', () => {
  saveActiveMission();
  closeExitModal();
  if (state.trainingMode) {
    renderTrainingMenu();
  } else if (state.devMode) {
    renderDevMenu();
  } else {
    renderHome();
  }
});

exitModalEl.addEventListener('click', (e) => {
  if (e.target === exitModalEl) closeExitModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !exitModalEl.classList.contains('hidden')) {
    closeExitModal();
  }
});

document.getElementById('btn-home').addEventListener('click', () => {
  if (state.inMission) {
    openExitModal();
  } else if (state.trainingMode) {
    exitTraining();
  } else if (state.devMode) {
    exitDevAdmin();
  } else if (!document.getElementById('home-screen')) {
    renderHome();
  }
});

// Impostazioni audio + sblocco Web Audio al primo gesto utente + Easter Egg Morgatta
const audioSettings = document.getElementById('audio-settings');
const settingsButton = document.getElementById('btn-settings');
const settingsPanel = document.getElementById('audio-settings-panel');
const musicToggleBtn = document.getElementById('btn-music-toggle');
const audioToggleBtn = document.getElementById('btn-audio-toggle');
const creditsBtn = document.getElementById('btn-settings-credits');
function closeAudioSettings() {
  settingsPanel.classList.add('hidden');
  settingsButton.setAttribute('aria-expanded', 'false');
}
settingsButton.addEventListener('click', () => {
  const opening = settingsPanel.classList.contains('hidden');
  settingsPanel.classList.toggle('hidden', !opening);
  settingsButton.setAttribute('aria-expanded', String(opening));
  // Premio per chi ha battuto Trumper; nascosto in missione per non coprire i minigiochi
  creditsBtn.classList.toggle('hidden', state.inMission || !loadSave().secretCleared);
});
creditsBtn.addEventListener('click', () => {
  closeAudioSettings();
  const previousTrack = AudioEngine.getTrack();
  renderCredits(() => setMusic(previousTrack));
});
document.addEventListener('click', (e) => {
  if (!audioSettings.contains(e.target)) closeAudioSettings();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !settingsPanel.classList.contains('hidden')) {
    closeAudioSettings();
    settingsButton.focus();
  }
});
if (musicToggleBtn && typeof AudioEngine !== 'undefined') {
  const syncMusicBtn = () => {
    const off = AudioEngine.isMusicMuted();
    musicToggleBtn.textContent = `🎵 Musica: ${off ? 'spenta' : 'attiva'}`;
    musicToggleBtn.setAttribute('aria-pressed', String(!off));
  };
  syncMusicBtn();
  musicToggleBtn.addEventListener('click', () => {
    const off = AudioEngine.toggleMusicMute();
    syncMusicBtn();
    showToast(off ? '🎵 Musica spenta (SFX attivi!)' : '🎵 Musica riattivata!', 'emerald');
  });
}
if (audioToggleBtn && typeof AudioEngine !== 'undefined') {
  const syncAudioBtn = () => {
    const off = AudioEngine.isMuted();
    audioToggleBtn.textContent = `${off ? '🔇' : '🔊'} Audio: ${off ? 'spento' : 'attivo'}`;
    audioToggleBtn.setAttribute('aria-pressed', String(!off));
  };
  syncAudioBtn();
  audioToggleBtn.addEventListener('click', () => {
    AudioEngine.toggleMute();
    syncAudioBtn();
  });
}
let morgaPokeCount = 0;
document.addEventListener('pointerdown', (e) => {
  if (typeof AudioEngine !== 'undefined') AudioEngine.unlockFromGesture();
  // Easter egg Morgatta: soffia OGNI VOLTA che tocchi il suo avatar!
  if (e.target && e.target.closest && e.target.closest('[data-morga-avatar]')) {
    if (typeof sfx === 'function') sfx('hiss');
    if (typeof haptic === 'function') haptic('hit', { silent: true });
    morgaPokeCount++;
    if (morgaPokeCount >= 5 && typeof unlockPremietto === 'function') {
      unlockPremietto('morga_whisperer');
    }
    const pop = document.createElement('div');
    pop.className = 'float-pop fixed z-50 pointer-events-none font-mono font-black text-xs px-2 py-0.5 rounded-lg bg-purple-600/95 border border-purple-300 text-white shadow-lg';
    pop.style.left = `${e.clientX}px`;
    pop.style.top = `${Math.max(24, e.clientY - 14)}px`;
    pop.textContent = '😈 FSSSSSH!';
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 760);
  }
}, { passive: true });

// Easter-egg Admin: 5 tap in 2 secondi sulla zampa 🐾
(function initPawAdminTrigger() {
  const pawEl = document.getElementById('btn-paw-secret');
  const modal = document.getElementById('dev-auth-modal');
  const form = document.getElementById('dev-auth-form');
  const input = document.getElementById('dev-auth-input');
  const errEl = document.getElementById('dev-auth-err');
  const closeBtn = document.getElementById('btn-dev-auth-close');
  if (!pawEl || !modal || !form || !input) return;

  let taps = [];

  function openDevAuth() {
    state.paused = true;
    input.value = '';
    errEl.classList.add('hidden');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    setTimeout(() => input.focus(), 60);
  }

  function closeDevAuth() {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    state.paused = false;
  }

  pawEl.addEventListener('click', () => {
    const now = Date.now();
    taps = taps.filter(t => now - t <= 2000);
    taps.push(now);
    if (taps.length >= 5) {
      taps = [];
      if (typeof haptic === 'function') haptic('hit');
      openDevAuth();
    }
  });

  closeBtn.addEventListener('click', closeDevAuth);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeDevAuth(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (typeof DEV_ADMIN_CODE !== 'undefined' && input.value.trim() === DEV_ADMIN_CODE) {
      closeDevAuth();
      enterDevAdmin();
    } else {
      errEl.classList.remove('hidden');
      if (typeof haptic === 'function') haptic('error');
      form.classList.remove('shake');
      void form.offsetWidth;
      form.classList.add('shake');
      input.select();
      input.focus();
    }
  });
})();

// Avvio: schermata stile Call of Duty "ACCESSO MISSIONE" -> Intro (prima apertura) -> CATpitano -> Home
function bootAfterIntro() {
  if (!dbGetActiveCaptain()) {
    renderCaptainSetup(renderHome);
  } else {
    renderHome();
  }
}

function bootMissionAccess() {
  if (!dbIsIntroSeen()) {
    renderStory('intro', () => {
      dbMarkIntroSeen();
      bootAfterIntro();
    });
  } else {
    bootAfterIntro();
  }
}

renderTitleScreen(bootMissionAccess);
