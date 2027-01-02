/*************************************************************************
 * UI PREMIETTI — Schermata Achievement comici gatteschi riscuotibili
 *************************************************************************/
function renderPremietti(onBack) {
  clearLoops();
  setMissionActive(false);

  const unlockedMap = dbGetAchievements();
  const visiblePremietti = getVisiblePremietti(unlockedMap);
  const unlockedCount = Object.keys(unlockedMap).length;
  const redeemedCount = Object.values(unlockedMap).filter(v => v && v.redeemedAt).length;
  const difficultyClass = {
    Facile: 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300',
    Media: 'bg-sky-500/15 border-sky-400/50 text-sky-300',
    Difficile: 'bg-rose-500/15 border-rose-400/50 text-rose-300',
    Speciale: 'bg-purple-500/15 border-purple-400/50 text-purple-300'
  };

  screenEl.innerHTML = `
    <div class="flex-1 flex flex-col gap-3 premietti-slide-in">
      <!-- Top bar Premietti -->
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/50 text-amber-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          🍖 PREMIETTI CAT-SEALs
        </div>
        <button id="btn-premietti-back" class="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono text-[10px] font-bold uppercase">
          ← Home
        </button>
      </div>

      <!-- Riepilogo Premietti -->
      <div class="terminal-screen border-2 border-amber-400/50 rounded-2xl p-3.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="font-mono font-black text-sm text-white uppercase">Buoni Gatteschi Reali</div>
            <p class="text-[11px] text-slate-300 mt-0.5 leading-snug">
              Sblocca i Premietti giocando e riscuotili dal vivo con <strong class="text-amber-300">Fratello Jack</strong> o con i <strong>mici</strong>!
            </p>
          </div>
          <div class="text-right font-mono shrink-0">
            <div class="text-lg font-black text-amber-300">${unlockedCount}/${visiblePremietti.length}</div>
            <div class="text-[9px] text-emerald-300 uppercase">Riscossi: ${redeemedCount}</div>
          </div>
        </div>
      </div>

      <!-- Lista Premietti -->
      <div class="space-y-2.5 pb-2">
        ${visiblePremietti.map(p => {
          const rec = unlockedMap[p.id];
          const isUnlocked = Boolean(rec);
          const isRedeemed = Boolean(rec && rec.redeemedAt);

          return `
            <div class="rounded-2xl border-2 p-3.5 transition ${isRedeemed ? 'bg-slate-900/60 border-emerald-500/40' : isUnlocked ? 'bg-cardDark border-amber-400/70 shadow-lg shadow-amber-500/10' : 'bg-slate-950/60 border-slate-800 opacity-75'}">
              <div class="flex items-start gap-3">
                <div class="w-11 h-11 rounded-xl border flex items-center justify-center text-2xl shrink-0 ${isUnlocked ? 'bg-amber-400/15 border-amber-400/50' : 'bg-slate-900 border-slate-800 grayscale'}">
                  ${isUnlocked ? p.icon : '🔒'}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <div class="font-black text-xs sm:text-sm ${isUnlocked ? 'text-white' : 'text-slate-400'}">${p.title}</div>
                    <div class="shrink-0 flex items-center gap-1">
                      <span class="font-mono text-[9px] px-2 py-0.5 rounded-full border ${difficultyClass[p.difficulty]} font-bold uppercase">${p.difficulty}</span>
                      <span class="font-mono text-[9px] px-2 py-0.5 rounded-full border ${isRedeemed ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300' : isUnlocked ? 'bg-amber-400/15 border-amber-400/60 text-amber-300' : 'bg-slate-900 border-slate-700 text-slate-500'} font-bold uppercase">
                        ${isRedeemed ? '✅ Riscosso' : isUnlocked ? '🎟️ Pronto' : 'Bloccato'}
                      </span>
                    </div>
                  </div>
                  <div class="font-mono text-[10px] text-slate-400 mt-0.5">${p.condition}</div>
                  <div class="mt-2 p-2.5 rounded-xl bg-slate-950/80 border ${isUnlocked ? 'border-amber-400/30' : 'border-slate-800/80'}">
                    <div class="font-mono text-[9px] text-emerald-300 uppercase font-bold">🎁 PREMIO (${p.who}):</div>
                    <p class="text-xs ${isUnlocked ? 'text-amber-100 font-semibold' : 'text-slate-500'} mt-0.5 leading-snug">
                      ${p.reward}
                    </p>
                  </div>
                  ${isUnlocked && !isRedeemed ? `
                    <button data-redeem-id="${p.id}" type="button" class="w-full mt-2.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 active:scale-95 transition text-slate-950 font-mono font-black text-xs uppercase tracking-wider shadow">
                      🎟️ Riscuoti Premietto Ora!
                    </button>
                  ` : isRedeemed ? `
                    <div class="mt-2 font-mono text-[9px] text-emerald-400/80 text-right">
                      Timbrato il ${new Date(rec.redeemedAt).toLocaleDateString('it-IT')} ✅
                    </div>
                  ` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>

    <!-- Modale conferma riscossione -->
    <div id="redeem-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4">
      <div class="w-full max-w-sm bg-cardDark border-2 border-amber-400/70 rounded-3xl p-5 text-center shadow-2xl pop-in">
        <div id="redeem-icon" class="text-4xl mb-2">🎟️</div>
        <h3 id="redeem-title" class="font-mono font-black text-base text-amber-300 uppercase">Riscuotere Premietto?</h3>
        <p id="redeem-desc" class="text-xs text-slate-200 leading-relaxed mt-2 mb-4"></p>
        <p class="text-[10px] font-mono text-slate-400 mb-4">
          Mostra questo schermo a Fratello Jack (o al micio interessato)! Una volta confermato verrà timbrato come RISCOSSO.
        </p>
        <div class="grid grid-cols-2 gap-2">
          <button id="btn-redeem-cancel" type="button" class="py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono font-bold text-xs uppercase">
            Annulla
          </button>
          <button id="btn-redeem-confirm" type="button" class="py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-black text-xs uppercase">
            ✅ Timbra!
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-premietti-back').addEventListener('click', onBack);

  const modal = document.getElementById('redeem-modal');
  let pendingId = null;

  document.querySelectorAll('[data-redeem-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = PREMIETTI.find(p => p.id === btn.dataset.redeemId);
      if (!item) return;
      pendingId = item.id;
      document.getElementById('redeem-icon').textContent = item.icon;
      document.getElementById('redeem-title').textContent = item.title;
      document.getElementById('redeem-desc').textContent = item.reward;
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    });
  });

  document.getElementById('btn-redeem-cancel').addEventListener('click', () => {
    pendingId = null;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  });

  document.getElementById('btn-redeem-confirm').addEventListener('click', () => {
    if (pendingId && dbRedeemAchievement(pendingId)) {
      if (typeof haptic === 'function') haptic('victory');
      showToast('🎉 Premietto RISCOSSO! Buon divertimento!', 'emerald');
    }
    pendingId = null;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    renderPremietti(onBack);
  });
}
