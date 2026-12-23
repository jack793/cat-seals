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
    e.preventDefault();
    e.returnValue = '';
  }
});

document.getElementById('btn-exit-cancel').addEventListener('click', closeExitModal);
document.getElementById('btn-exit-confirm').addEventListener('click', () => {
  closeExitModal();
  if (state.devMode) {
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
  } else {
    renderHome();
  }
});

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
