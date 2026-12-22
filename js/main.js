/*************************************************************************
 * MAIN — Bootstrap applicazione e listener globali
 *************************************************************************/
document.getElementById('btn-exit-cancel').addEventListener('click', closeExitModal);
document.getElementById('btn-exit-confirm').addEventListener('click', () => {
  closeExitModal();
  renderHome();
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

// Alla prima apertura del gioco mostra subito il fumetto introduttivo
const initialSave = loadSave();
if (!initialSave.introSeen) {
  renderStory('intro', () => {
    const updated = loadSave();
    updated.introSeen = true;
    writeSave(updated);
    renderHome();
  });
} else {
  renderHome();
}
