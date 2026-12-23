/*************************************************************************
 * MAIN — Bootstrap applicazione e listener globali
 *************************************************************************/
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
