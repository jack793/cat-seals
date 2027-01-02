/*************************************************************************
 * UI TUTORIAL — Mini-guida a passi prima di ogni minigioco + Countdown 3-2-1
 *************************************************************************/
const MINIGAME_TUTORIALS = {
  memory: {
    icon: '🎒',
    badge: 'TUTORIAL • STAGE 1',
    title: 'Controllo Bagagli',
    steps: [
      'Tocca 2 carte coperte nel borsone per scoprirle e cercare le coppie uguali.',
      'Trova tutte le <strong>16 coppie</strong> prima che il timer arrivi a 0s.',
      'Più secondi ti restano alla fine, più alto sarà il bonus punteggio!'
    ],
    tip: '🧠 La statistica <strong>Saggezza</strong> aumenta i secondi a disposizione.'
  },
  volley_tap: {
    icon: '🏐',
    badge: 'TUTORIAL • STAGE 2',
    title: 'Turbolenza Hawaiana',
    steps: [
      'Osserva il cursore laser bianco che scorre avanti e indietro sulla barra.',
      'Premi <strong>MURATA / SCHIACCIA!</strong> quando passa sulla zona <strong>★ ORO (+44 pt)</strong> o <strong>VERDE (+30 pt)</strong>.',
      'Metti a segno <strong>10 colpi vincenti</strong>: la velocità aumenta a ogni murata!',
      '⏱ <strong>Bonus velocità</strong>: fino a <strong>+150 pt</strong> se chiudi entro 10 secondi, zero oltre i 30.'
    ],
    tip: '⚠️ Attenzione: ogni colpo fuori zona (Miss) toglie <strong>-50 punti</strong>!'
  },
  catch: {
    icon: '🍕',
    badge: 'TUTORIAL • STAGE 3',
    title: 'Imboscata a Bordo Campo',
    steps: [
      'Gli ananas <strong>🍍</strong> e i Super-Ananas <strong>👑🍍</strong> piovono dall’alto verso la Margherita di Brina.',
      'Toccali al volo per distruggerli prima che tocchino la pizza in fondo!',
      '<strong>NON toccare i croccantini 🥩</strong>: lasciali cadere senza cliccarli.'
    ],
    tip: '⚠️ Ogni ananas che cade sulla pizza (-30/-45 pt) o croccantino toccato (-35 pt) toglie punti!'
  },
  qte: {
    icon: '😈',
    badge: 'TUTORIAL • STAGE 4',
    title: 'Il Morso Proibito',
    steps: [
      'La fetta di pizza avanza verso Brina: replica la <strong>Sequenza Tattica</strong> premendo le 4 mosse feline nell’ordine esatto.',
      'Completa tutte e <strong>5 le ondate</strong> per far cadere la fetta prima che la barra arrivi al 100%.',
      'Occhio: nelle ondate finali i 4 pulsanti si <strong>rimescolano</strong>!'
    ],
    tip: '⚠️ Ogni mossa sbagliata costa <strong>-30 pt</strong> e fa avanzare di colpo la fetta!'
  },
  cannon: {
    icon: '🚀',
    badge: 'TUTORIAL • BOSS FASE 1',
    title: 'Cannone Tattico',
    steps: [
      '<strong>Tocca o trascina</strong> il dito sull’arena per puntare il mirino laser verso Cat-President Trumper.',
      '<strong>Rilascia il dito</strong> per sparare attraverso i varchi tra gli scudi mobili.',
      'Colpisci Trumper <strong>5 volte</strong> prima di finire i colpi per infliggere fino a <strong>-60 HP</strong>!'
    ],
    tip: '✨ Sfrutta il potere speciale del tuo agente (Slow-Mo, Rimbalzi, Perforazione o Raffica Tripla)!'
  },
  bomb: {
    icon: '💣',
    badge: 'TUTORIAL • BOSS FASE 2',
    title: 'Bomba all’Ananas (5×5)',
    steps: [
      '<strong>Trascina</strong> una tessera sopra un’altra (oppure toccane 2) per scambiarle di posto.',
      'Ricomponi tutte e <strong>25 le tessere</strong> della Bomba Ananas (il pallino verde indica quelle giuste).',
      'Appena raggiungi <strong>25/25</strong>, premi subito il bottone <strong>🔓 DISINNESCA BOMBA!</strong>'
    ],
    tip: '🔒 Le tessere con lucchetto sono già bloccate al posto corretto!'
  },
  jet: {
    icon: '🚀',
    badge: 'TUTORIAL • BOSS FASE 3',
    title: 'Jetpack col Decreto',
    steps: [
      'Hai rubato il decreto e un jetpack! <strong>Tieni premuto</strong> per salire, <strong>rilascia</strong> per scendere (su PC: spazio o ⬆️).',
      'Schiva le <strong>⚡ scariche elettriche</strong>, i <strong>🚀 missili</strong> (il <strong>!</strong> ti avvisa) e i <strong>laser</strong> (la linea tratteggiata).',
      'Raccogli le <strong>🍕 pizze</strong>, passa vicino alle scariche per un bonus e prendi il <strong>🐟 TURBO</strong> per diventare invincibile!'
    ],
    tip: '❤️ Hai 3 vite: al terzo colpo Trumper ti prende!'
  },
  rpg: {
    icon: '⚔️',
    badge: 'TUTORIAL • BOSS FASE 4',
    title: 'Battaglia RPG Finale',
    steps: [
      'La formazione è pronta: <strong>Avanguardia</strong> infligge +20% danno, la <strong>Retroguardia</strong> ne subisce -35%. Trumper ha uno scudo e un’armatura che riduce i danni del 25%.',
      'Scegli i poteri a turno: attenzione, <strong>Trumper contrattacca dopo OGNI singolo gatto</strong> con abilità e malus a sorpresa!',
      'Carica la barra <strong>🌟 ULTIMATE al 100%</strong> per scatenare <strong>CAT-SEALs ASSEMBLE!</strong> e azzerare gli HP di Trumper!'
    ],
    tip: '🛡️ Usa il Pisolino Curativo di Gigio per curare HP, alzare scudi e rimuovere i malus!'
  }
};

const AGENT_READY_LABELS = {
  gigio: 'Operativo!',
  niko: "All'attacco!",
  morga: 'Fffffhhhhh!',
  sami: 'Caricaa!'
};

function renderMinigameTutorial(tutorialKey, agent, onReady) {
  const tut = MINIGAME_TUTORIALS[tutorialKey];
  if (!tut) {
    onReady();
    return;
  }

  clearLoops();

  screenEl.innerHTML = `
    <div class="tutorial-screen flex-1 min-h-0 flex flex-col justify-between gap-3 pop-in">
      <!-- Top bar Tutorial -->
      <div class="flex items-center justify-between gap-2 px-1">
        <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/15 border border-amber-400/50 text-amber-300 font-mono text-[10px] font-extrabold uppercase tracking-wider">
          📋 ${tut.badge}
        </div>
        <div class="flex items-center gap-1.5">
          ${renderAgentAvatar(agent, 'w-7 h-7')}
          <span class="font-mono text-[10px] font-bold text-slate-200">${agent.name}</span>
        </div>
      </div>

      <!-- Scheda Istruzioni a Passi -->
      <div id="tut-card" class="tutorial-card flex-1 min-h-0 flex flex-col justify-center gap-4 terminal-screen border-2 ${agent.borderClass} rounded-3xl p-4 sm:p-5 shadow-2xl">
        <div class="text-center">
          <div class="text-4xl mb-1.5">${tut.icon}</div>
          <h2 class="font-mono font-black text-lg sm:text-xl text-white uppercase tracking-wide">
            ${tut.title}
          </h2>
          <div class="font-mono text-[10px] text-emerald-300 uppercase tracking-widest mt-0.5">
            Come funziona la missione
          </div>
        </div>

        <ol class="space-y-2.5">
          ${tut.steps.map((s, idx) => `
            <li class="flex items-start gap-2.5 bg-slate-950/85 border border-slate-800 rounded-2xl p-3">
              <span class="w-6 h-6 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-mono font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                ${idx + 1}
              </span>
              <p class="text-xs sm:text-[13px] text-slate-100 leading-relaxed">${s}</p>
            </li>
          `).join('')}
        </ol>

        <div class="bg-amber-400/10 border border-amber-400/40 rounded-2xl px-3.5 py-2.5 text-[11px] text-amber-100 leading-snug">
          ${tut.tip}
        </div>
      </div>

      <!-- Bottone di avvio, con il grido dell'agente -->
      <button id="btn-tut-ready" type="button" class="tutorial-ready w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 hover:brightness-110 active:scale-[0.98] transition text-slate-950 font-mono font-black text-base uppercase tracking-widest shadow-lg shadow-emerald-500/25 select-pulse cursor-pointer">
        🔥 ${AGENT_READY_LABELS[agent.id]}
      </button>
    </div>
  `;

  function startCountdown() {
    clearLoops();
    let count = 3;

    screenEl.innerHTML = `
      <div class="flex-1 flex flex-col items-center justify-center gap-4 pop-in">
        <div class="w-full terminal-screen border-2 ${agent.borderClass} rounded-3xl p-8 text-center shadow-2xl flex flex-col items-center justify-center min-h-[300px] gap-4">
          <div class="flex items-center gap-2.5">
            ${renderAgentAvatar(agent, 'w-12 h-12')}
            <div class="text-left">
              <div class="font-mono text-[10px] text-emerald-300 uppercase tracking-widest">${tut.title}</div>
              <div class="font-black text-sm text-white">${agent.name} in posizione!</div>
            </div>
          </div>

          <div id="cd-num" class="font-mono font-black text-8xl sm:text-9xl text-amber-300 drop-shadow-[0_0_24px_rgba(245,158,11,0.75)] pop-in select-none">
            3
          </div>

          <div id="cd-sub" class="font-mono text-xs text-slate-300 uppercase tracking-[0.25em]">
            PREPARATI...
          </div>
        </div>
      </div>
    `;

    const numEl = document.getElementById('cd-num');
    const subEl = document.getElementById('cd-sub');

    const pulseTick = (val, isGo = false) => {
      if (numEl) {
        numEl.textContent = val;
        numEl.className = isGo
          ? 'font-mono font-black text-7xl sm:text-8xl text-emerald-400 drop-shadow-[0_0_28px_rgba(16,185,129,0.85)] pop-in select-none'
          : 'font-mono font-black text-8xl sm:text-9xl text-amber-300 drop-shadow-[0_0_24px_rgba(245,158,11,0.75)] pop-in select-none';
        void numEl.offsetWidth;
      }
      if (subEl) {
        subEl.textContent = isGo ? 'VIA! IN AZIONE!' : 'PREPARATI...';
      }
      if (isGo) {
        if (typeof haptic === 'function') haptic('heavy', { silent: true });
        if (typeof sfx === 'function') sfx('perfect');
      } else {
        if (typeof haptic === 'function') haptic('hit', { silent: true });
        if (typeof sfx === 'function') sfx('tick');
      }
    };

    // Primo tic immediato su "3" (dentro il gesto diretto del click: vibrazione garantita anche su Chrome Android!)
    pulseTick('3', false);

    state.activeTimer = setInterval(() => {
      if (state.paused) return;
      count--;
      if (count >= 1) {
        pulseTick(String(count), false);
      } else {
        clearLoops();
        pulseTick('GO!', true);
        state.activeSubTimer = setTimeout(() => {
          clearLoops();
          onReady();
        }, 420);
      }
    }, 850);
  }

  document.getElementById('btn-tut-ready').addEventListener('click', startCountdown);
}
