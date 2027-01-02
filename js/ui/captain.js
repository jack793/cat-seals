/*************************************************************************
 * UI CAPTAIN — Registrazione Capitano (dopo intro) e Gestione Profili/Codici
 *************************************************************************/
function copyToClipboard(text, okMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(okMsg, 'emerald'))
      .catch(() => showToast(text, 'gold'));
  } else {
    showToast(text, 'gold');
  }
}

// Schermata di registrazione nuovo Capitano (mostrata dopo l'intro alla prima apertura)
function renderCaptainSetup(onDone) {
  clearLoops();
  setMissionActive(false);

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-between gap-3 captain-slide-in">
      <div class="flex items-center justify-between px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          🪪 REGISTRAZIONE PROFILO FELINO
        </div>
        <span class="font-mono text-[10px] text-slate-500">CAT-SEALs DB</span>
      </div>

      <div id="captain-card" class="flex-1 flex flex-col justify-center gap-4 terminal-screen border-2 border-emerald-500/50 rounded-3xl p-5">
        <div class="text-center">
          <div class="text-4xl mb-2">🪪🐾</div>
          <h2 class="font-mono font-black text-lg text-white uppercase tracking-wide">
            Identifica il CATpitano/la CATpitana
          </h2>
          <p class="text-xs text-slate-300 leading-relaxed mt-1.5">
            Inserisci il tuo nome per guidare la squadra <span class="font-mono text-emerald-300">CAT-SEALs</span>.
            Il sistema genererà il tuo <strong>codice personale</strong> per salvare record e partite!
          </p>
        </div>

        <form id="form-new-captain" class="space-y-3">
          <div>
            <label for="input-captain-name" class="block font-mono text-[10px] text-emerald-300 uppercase font-bold mb-1">
              Nome del player
            </label>
            <input
              id="input-captain-name"
              type="text"
              maxlength="20"
              autocomplete="off"
              placeholder="Es. Brina, Rita, Jack..."
              class="w-full px-3.5 py-3 rounded-xl bg-slate-950/90 border-2 border-emerald-500/40 focus:border-emerald-400 focus:outline-none text-white font-mono text-sm placeholder:text-slate-600"
            />
          </div>
          <div>
            <label for="input-captain-gender" class="block font-mono text-[10px] text-emerald-300 uppercase font-bold mb-1">
              Come vuoi essere chiamato/a?
            </label>
            <select id="input-captain-gender" required class="w-full px-3.5 py-3 rounded-xl bg-slate-950/90 border-2 border-emerald-500/40 focus:border-emerald-400 focus:outline-none text-white font-mono text-sm">
              <option value="" selected disabled>Scegli una forma</option>
              <option value="castrato">Castrato (CATpitano)</option>
              <option value="sterilizzata">Sterilizzata (CATpitana)</option>
            </select>
          </div>
          <button type="submit" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20">
            🪪 Genera il tuo codice
          </button>
        </form>

        <!-- Accesso alternativo se si ha già un codice -->
        <div class="border-t border-slate-800 pt-3">
          <button id="btn-toggle-existing" type="button" class="w-full text-center font-mono text-[11px] text-slate-400 hover:text-emerald-300 transition">
            🔑 Hai già un Codice CATpitano o Backup? Tocca qui
          </button>
          <div id="existing-code-box" class="hidden mt-2.5 space-y-2">
            <input
              id="input-existing-code"
              type="text"
              autocomplete="off"
              placeholder="Incolla CPT-... o CSB1-..."
              class="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none text-white font-mono text-xs placeholder:text-slate-600"
            />
            <button id="btn-login-code" type="button" class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold uppercase">
              Accedi con Codice ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const nameInput = document.getElementById('input-captain-name');
  setTimeout(() => nameInput && nameInput.focus(), 80);

  document.getElementById('form-new-captain').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const gender = document.getElementById('input-captain-gender').value;
    if (!name) {
      showToast('Inserisci il nome del player!', 'red');
      nameInput.focus();
      return;
    }
    if (!gender) {
      showToast('Scegli CATpitano o CATpitana prima di continuare.', 'red');
      document.getElementById('input-captain-gender').focus();
      return;
    }
    const captain = dbCreateCaptain(name, gender);
    if (captain) {
      renderCaptainBadgeConfirm(captain, onDone);
    }
  });

  document.getElementById('btn-toggle-existing').addEventListener('click', () => {
    document.getElementById('existing-code-box').classList.toggle('hidden');
  });

  document.getElementById('btn-login-code').addEventListener('click', () => {
    const val = document.getElementById('input-existing-code').value.trim();
    if (typeof DEV_ADMIN_CODE !== 'undefined' && val === DEV_ADMIN_CODE) {
      enterDevAdmin();
      return;
    }
    const res = dbImportCaptainToken(val);
    if (!res.ok) {
      showToast(res.error, 'red');
      return;
    }
    showToast(`Profilo caricato: ${dbGetCaptainTitle(res.captain)} ${res.captain.name}.`, 'emerald');
    onDone();
  });
}

// Schermata conferma tesserino con il Codice CATpitano appena generato
function renderCaptainBadgeConfirm(captain, onDone) {
  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col justify-between gap-3 pop-in">
      <div class="flex items-center justify-between px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          ✅ BADGE EMESSO
        </div>
        <span class="font-mono text-[10px] text-emerald-400">ATTIVO</span>
      </div>

      <div class="flex-1 flex flex-col justify-center gap-4 terminal-screen border-2 border-emerald-400/70 rounded-3xl p-5 text-center">
        <div class="text-4xl">🎖️🪪</div>
        <div>
          <div class="font-mono text-[10px] text-emerald-400 uppercase tracking-widest">${dbGetCaptainTitle(captain)} Registrat${captain.gender === 'sterilizzata' ? 'a' : 'o'}</div>
          <h2 class="font-black text-2xl text-white mt-0.5">${captain.name}</h2>
        </div>

        <div class="bg-slate-950/90 border-2 border-amber-400/60 rounded-2xl p-4">
          <div class="font-mono text-[10px] text-amber-300 uppercase tracking-widest mb-1">
            Il tuo Codice Identificativo
          </div>
          <div class="font-mono font-black text-xl sm:text-2xl text-white tracking-wider select-all">
            ${captain.code}
          </div>
          <button id="btn-copy-new-code" class="mt-3 px-4 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/50 text-amber-300 font-mono text-[11px] font-bold uppercase transition">
            📋 Copia Codice
          </button>
        </div>

        <p class="text-[11px] text-slate-300 leading-relaxed">
          I tuoi record e le tue missioni sono ora salvati sotto questo profilo. Potrai sempre cambiarlo o copiarne il backup dalla Home!
        </p>
      </div>

      <button id="btn-enter-hq" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 active:scale-[0.98] transition text-slate-950 font-mono font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20">
        ▶ Entra alla Base Operativa
      </button>
    </div>
  `;

  document.getElementById('btn-copy-new-code').addEventListener('click', () => {
    copyToClipboard(captain.code, `Codice ${captain.code} copiato!`);
  });
  document.getElementById('btn-enter-hq').addEventListener('click', onDone);
}

// Schermata Gestione / Cambio Capitano e Classifica Locale (aperta dalla Home)
function renderCaptainManager(onBack) {
  clearLoops();
  setMissionActive(false);
  const active = dbGetActiveCaptain();
  const captains = dbListCaptains();

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 captain-slide-in">
      <div class="flex items-center justify-between px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          🪪 DOSSIER CATPITANI
        </div>
        <button id="btn-captain-back" class="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono text-[10px] font-bold uppercase">
          ← Home
        </button>
      </div>

      ${active ? `
        <!-- Profilo attivo -->
        <div class="terminal-screen border-2 border-emerald-500/50 rounded-2xl p-4">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="font-mono text-[9px] text-emerald-400 uppercase tracking-widest">Profilo attivo • ${dbGetCaptainTitle(active)}</div>
              <div class="font-black text-lg text-white truncate">${active.name}</div>
              <div class="font-mono text-xs text-amber-300 font-bold mt-0.5 select-all">${active.code}</div>
            </div>
            <div class="text-right shrink-0">
              <div class="font-mono text-[9px] text-slate-400 uppercase">Record</div>
              <div class="font-mono font-black text-xl text-tacticalGold">${active.bestScore}</div>
              <div class="font-mono text-[10px] text-emerald-300">${active.bestRank}</div>
            </div>
          </div>
          <form id="form-captain-gender" class="grid grid-cols-[1fr_auto] gap-2 items-end mt-3">
            <label class="font-mono text-[9px] text-slate-400 uppercase">
              Identità del player
              <select id="input-edit-captain-gender" required class="block w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none text-white text-xs">
                <option value="" ${active.gender ? '' : 'selected'} disabled>Scegli una forma</option>
                <option value="castrato" ${active.gender === 'castrato' ? 'selected' : ''}>Castrato (CATpitano)</option>
                <option value="sterilizzata" ${active.gender === 'sterilizzata' ? 'selected' : ''}>Sterilizzata (CATpitana)</option>
              </select>
            </label>
            <button type="submit" class="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-[10px] font-extrabold uppercase">
              Salva
            </button>
          </form>
          <div class="grid grid-cols-2 gap-2 mt-3">
            <button id="btn-copy-code" class="py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold uppercase">
              📋 Copia Codice
            </button>
            <button id="btn-copy-backup" class="py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold uppercase">
              📤 Copia Backup
            </button>
          </div>
          <button id="btn-delete-captain" type="button" class="w-full mt-3 py-2.5 rounded-xl bg-red-950/40 hover:bg-red-950/70 border border-red-500/50 text-red-300 font-mono text-[10px] font-bold uppercase">
            🗑️ Elimina questo profilo
          </button>
        </div>
      ` : ''}

      <!-- Classifica locale CATpitani -->
      <div class="bg-cardDark border border-slate-800 rounded-2xl p-3.5">
        <div class="flex items-center justify-between mb-2">
          <span class="font-mono text-xs font-bold text-slate-300 uppercase">🏆 CATpitani su questo dispositivo</span>
          <span class="font-mono text-[10px] text-slate-500">${captains.length} profili</span>
        </div>
        <div class="space-y-1.5 max-h-44 overflow-y-auto no-scrollbar">
          ${captains.map((c, idx) => {
            const isCurrent = active && c.code === active.code;
            return `
              <button data-select-code="${c.code}" class="w-full text-left flex items-center justify-between gap-2 px-3 py-2 rounded-xl border transition ${isCurrent ? 'bg-emerald-500/15 border-emerald-400/60' : 'bg-slate-900/70 hover:bg-slate-800 border-slate-800'}">
                <div class="min-w-0">
                  <div class="font-bold text-xs text-white truncate">
                    ${idx === 0 && c.bestScore > 0 ? '🥇 ' : ''}${dbGetCaptainTitle(c)} ${c.name} ${isCurrent ? '<span class="text-[9px] font-mono text-emerald-300">(ATTIVO)</span>' : ''}
                  </div>
                  <div class="font-mono text-[10px] text-slate-400">${c.code} • ${c.plays} partite</div>
                </div>
                <div class="text-right shrink-0">
                  <div class="font-mono font-extrabold text-xs text-tacticalGold">${c.bestScore} pt</div>
                  <div class="font-mono text-[9px] text-slate-400">${c.bestRank}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Crea un nuovo profilo o accedi con codice -->
      <div class="grid grid-cols-1 gap-2.5">
        <form id="form-add-captain" class="bg-cardDark border border-slate-800 rounded-2xl p-3 grid grid-cols-2 gap-2">
          <input id="input-add-name" type="text" maxlength="20" autocomplete="off" placeholder="Nome player..." class="min-w-0 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none text-white font-mono text-xs" />
          <select id="input-add-gender" required class="min-w-0 px-2 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-emerald-400 focus:outline-none text-white font-mono text-[10px]">
            <option value="" selected disabled>CATpitano/a?</option>
            <option value="castrato">Castrato (CATpitano)</option>
            <option value="sterilizzata">Sterilizzata (CATpitana)</option>
          </select>
          <button type="submit" class="col-span-2 shrink-0 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono text-xs font-extrabold uppercase">
            + Crea
          </button>
        </form>

        <form id="form-import-captain" class="bg-cardDark border border-slate-800 rounded-2xl p-3 flex gap-2">
          <input id="input-import-code" type="text" autocomplete="off" placeholder="Accedi con CPT-... o Backup CSB1-..." class="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-white font-mono text-xs" />
          <button type="submit" class="shrink-0 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-amber-400/50 text-amber-300 font-mono text-xs font-extrabold uppercase">
            Accedi
          </button>
        </form>
      </div>
    </div>
    ${active ? `
      <div id="delete-captain-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4" role="dialog" aria-modal="true" aria-labelledby="delete-captain-title" aria-describedby="delete-captain-desc">
        <div class="w-full max-w-sm bg-cardDark border-2 border-red-500/70 rounded-3xl p-5 text-center shadow-2xl">
          <div class="text-4xl">⚠️</div>
          <h2 id="delete-captain-title" class="font-mono font-black text-base text-red-300 uppercase mt-2">Eliminare il profilo?</h2>
          <p id="delete-captain-name" class="font-mono font-bold text-sm text-white mt-2 break-all"></p>
          <p id="delete-captain-desc" class="text-xs text-slate-300 leading-relaxed mt-2">
            Verranno cancellati definitivamente da questo dispositivo record, partite, premietti, sblocchi e l’eventuale missione salvata associata. Gli altri profili e le missioni senza proprietario non saranno modificati. I backup già esportati restano recuperabili.
          </p>
          <div class="grid grid-cols-2 gap-2 mt-4">
            <button id="btn-delete-captain-cancel" type="button" class="py-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-mono font-bold text-xs uppercase">Annulla</button>
            <button id="btn-delete-captain-confirm" type="button" class="py-3 rounded-xl bg-red-700 hover:bg-red-600 text-white font-mono font-bold text-xs uppercase">Elimina</button>
          </div>
        </div>
      </div>
    ` : ''}
  `;

  document.getElementById('btn-captain-back').addEventListener('click', onBack);

  if (active) {
    const deleteModal = document.getElementById('delete-captain-modal');
    const deleteButton = document.getElementById('btn-delete-captain');
    const deleteCancel = document.getElementById('btn-delete-captain-cancel');
    const deleteConfirm = document.getElementById('btn-delete-captain-confirm');
    const closeDeleteModal = () => {
      deleteModal.classList.add('hidden');
      deleteModal.classList.remove('flex');
      deleteButton.focus();
    };
    deleteButton.addEventListener('click', () => {
      document.getElementById('delete-captain-name').textContent = `${active.name} • ${active.code}`;
      deleteModal.classList.remove('hidden');
      deleteModal.classList.add('flex');
      deleteCancel.focus();
    });
    deleteCancel.addEventListener('click', closeDeleteModal);
    deleteModal.addEventListener('click', (e) => {
      if (e.target === deleteModal) closeDeleteModal();
    });
    deleteModal.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeDeleteModal();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        (document.activeElement === deleteCancel ? deleteConfirm : deleteCancel).focus();
      }
    });
    deleteConfirm.addEventListener('click', () => {
      const result = dbDeleteCaptain(active.code);
      if (!result.ok) {
        showToast(result.error, 'red');
        return;
      }
      showToast('🗑️ Profilo eliminato da questo dispositivo.', 'emerald');
      renderCaptainManager(onBack);
      document.getElementById('btn-captain-back').focus();
    });
    document.getElementById('btn-copy-code').addEventListener('click', () => {
      copyToClipboard(active.code, `Codice ${active.code} copiato!`);
    });
    document.getElementById('btn-copy-backup').addEventListener('click', () => {
      const token = dbExportCaptainToken(active);
      copyToClipboard(token, 'Codice Backup copiato! Usalo su un altro dispositivo.');
    });
    document.getElementById('form-captain-gender').addEventListener('submit', (e) => {
      e.preventDefault();
      const gender = document.getElementById('input-edit-captain-gender').value;
      if (!dbUpdateCaptainGender(active.code, gender)) {
        showToast('Impossibile aggiornare l’identità del profilo.', 'red');
        return;
      }
      showToast(`Profilo aggiornato: ${dbGetCaptainTitle({ gender })}.`, 'emerald');
      renderCaptainManager(onBack);
    });
  }

  document.querySelectorAll('[data-select-code]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = dbSelectCaptain(btn.dataset.selectCode);
      if (c) {
        showToast(`Profilo attivo: ${dbGetCaptainTitle(c)} ${c.name}`, 'emerald');
        renderCaptainManager(onBack);
      }
    });
  });

  document.getElementById('form-add-captain').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('input-add-name').value.trim();
    const gender = document.getElementById('input-add-gender').value;
    if (!val) {
      showToast('Inserisci un nome!', 'red');
      return;
    }
    if (!gender) {
      showToast('Scegli se creare un CATpitano o una CATpitana.', 'red');
      return;
    }
    const created = dbCreateCaptain(val, gender);
    if (created) {
      renderCaptainBadgeConfirm(created, () => renderCaptainManager(onBack));
    }
  });

  document.getElementById('form-import-captain').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = document.getElementById('input-import-code').value.trim();
    if (typeof DEV_ADMIN_CODE !== 'undefined' && val === DEV_ADMIN_CODE) {
      enterDevAdmin();
      return;
    }
    const res = dbImportCaptainToken(val);
    if (!res.ok) {
      showToast(res.error, 'red');
      return;
    }
    showToast(res.mode === 'import' ? `Profilo ${dbGetCaptainTitle(res.captain)} ${res.captain.name} importato!` : `Profilo attivo: ${dbGetCaptainTitle(res.captain)} ${res.captain.name}`, 'emerald');
    renderCaptainManager(onBack);
  });
}
