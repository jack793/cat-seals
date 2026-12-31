/*************************************************************************
 * TITOLI DI CODA — Le foto vere dei CAT-SEALs, in stile cinema
 * Le immagini in assets/credits/web/ sono copie leggere degli originali.
 *************************************************************************/
const CREDITS_PHOTOS = [
  { file: 'gigio1', role: 'Controfigura acrobatica', name: 'Gigio', line: 'Ha girato la scena una sola volta. Poi ha dormito 3 giorni.' },
  { file: 'gigio2', role: 'Direttore dei pisolini', name: 'Gigio', line: 'Metodo Stanislavskij: il sonno è tutto autentico.' },
  { file: 'gigio3', role: 'Critico gastronomico', name: 'Gigio', line: 'Tovagliolo indossato. Il buffet è avvisato.' },
  { file: 'gigio4', role: 'Scene romantiche', name: 'Gigio', line: 'Il bacio non era previsto dal contratto.' },
  { file: 'gigio5', role: 'Trattative riservate', name: 'Gigio', line: 'Musetto contro naso: clausola croccantini approvata.' },
  { file: 'gigio6', role: 'Il Boss', name: 'Gigio', line: 'Il papillon è suo. Anche la casa. Anche tu.' },
  { file: 'morga1', role: 'Responsabile effetti speciali', name: 'Morgatta', line: 'Posa da demone in modalità risparmio energetico.' },
  { file: 'morga2', role: 'Capo sorveglianza notturna', name: 'Morgatta', line: 'Un occhio chiuso. L’altro anche. Eppure son pronta a soffiarti.' },
  { file: 'morga3', role: 'Reparto spedizioni', name: 'Morgatta', line: 'Si dice sia stata auto-consegnata. Reso non accettato.' },
  { file: 'morga4', role: 'Coordinatrice dei morsi', name: 'Morgatta', line: 'Nessuna caviglia è al sicuro.' },
  { file: 'morga5', role: 'Direttrice della fotografia', name: 'Morgatta', line: 'Fioritura gentilmente concessa. FSSSH compreso.' },
  { file: 'niko1', role: 'Costumi di gala', name: 'Niko', line: 'Il mio nome è Nikottino....James Nikottino.' },
  { file: 'niko2', role: 'Responsabile impianti idraulici', name: 'Niko', line: 'Rubinetto è sotto sorveglianza dal 2026.' },
  { file: 'niko3', role: 'Antenne e satelliti', name: 'Niko', line: 'Ora prende anche i canali americani.' },
  { file: 'niko4', role: 'Infiltrazione sotto copertura', name: 'Niko', line: 'La copertura era un sacchetto. Ha funzionato...quasi.' },
  { file: 'niko5', role: 'Cavi e collegamenti', name: 'Niko', line: 'Giura che il gomitolo ha iniziato per primo.' },
  { file: 'sami1', role: 'Controllo qualità zanne', name: 'Samira', line: 'Armi regolarmente dichiarate.' },
  { file: 'sami2', role: 'Regia', name: 'Samira', line: 'Ti sta guardando. Rifai la scena.' },
  { file: 'sami3', role: 'Guardaroba del cast', name: 'Samira', line: 'La pelliccia è sintetica. La tigre no.' },
  { file: 'sami4', role: 'Trasporto truppe', name: 'Samira', line: 'Evasione riuscita al primo ciak.' },
  { file: 'sami5', role: 'Reparto coccole', name: 'Samira', line: 'Il Caos ha cinque minuti di pausa sindacale.' }
];

const CREDITS_EXTRAS = [
  { role: 'Catering', name: 'Il Buffet Illimitato', line: 'Scomparso in circostanze feline.' },
  { role: 'Antagonista', name: 'Cat-President Trumper', line: 'Ha chiesto il nome più grande nei titoli. Richiesta respinta.' },
  { role: 'Salvata in extremis', name: 'Brina', line: 'E il suo gusto italiano.' },
  { role: 'Personale di servizio', name: 'Gli Umani', line: 'Apriscatole, cuscini e fotografi. Non retribuiti.' }
];

let creditsImages = null;

function creditsSrc(file) {
  return `assets/credits/web/${file}.jpg`;
}

// Scarica e decodifica tutte le foto una volta sola, prima che servano
function preloadCredits(onProgress) {
  if (!creditsImages) {
    creditsImages = CREDITS_PHOTOS.map(photo => {
      const img = new Image();
      const entry = { ...photo, img, done: false };
      entry.ready = new Promise(resolve => {
        img.onload = () => (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(resolve);
        img.onerror = resolve;
      }).then(() => { entry.done = true; });
      img.src = creditsSrc(photo.file);
      return entry;
    });
  }
  let loaded = 0;
  return Promise.all(creditsImages.map(entry => entry.ready.then(() => {
    loaded++;
    if (onProgress) onProgress(loaded, creditsImages.length);
  })));
}

function shuffleCredits(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function renderCreditsBlock({ file, role, name, line }, idx) {
  return `
    <figure class="flex flex-col items-center gap-2 px-4">
      <div class="font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400/90">${role}</div>
      <div class="font-black text-2xl uppercase tracking-wide text-white">${name}</div>
      ${file ? `<img src="${creditsSrc(file)}" alt="${name}" class="credits-photo ${idx % 2 ? 'rotate-1' : '-rotate-1'}" onerror="this.remove()" />` : ''}
      <figcaption class="text-xs italic text-slate-300 max-w-xs">${line}</figcaption>
    </figure>
  `;
}

function renderCredits(onDone) {
  document.getElementById('credits-screen')?.remove();
  const root = document.createElement('div');
  root.id = 'credits-screen';
  root.className = 'fixed inset-0 z-[60] bg-black flex flex-col text-center';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Titoli di coda');
  root.innerHTML = `
    <div id="credits-scroll" tabindex="0" class="flex-1 min-h-0 overflow-y-auto">
      <p id="credits-loading" class="h-full flex items-center justify-center font-mono text-xs text-amber-300 uppercase animate-pulse">🎞️ Carico la pellicola…</p>
    </div>
    <div class="flex justify-center gap-3 p-3 border-t border-slate-800">
      <button id="btn-credits-pause" type="button" class="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 font-mono text-xs font-bold uppercase">⏸ Pausa</button>
      <button id="btn-credits-skip" type="button" class="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-mono text-xs font-black uppercase">Salta ⏭</button>
    </div>
  `;
  document.body.appendChild(root);
  if (typeof setMusic === 'function') setMusic('credits');

  const scroller = root.querySelector('#credits-scroll');
  const pauseBtn = root.querySelector('#btn-credits-pause');
  const skipBtn = root.querySelector('#btn-credits-skip');
  let raf = null;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let touching = false;

  const syncPause = () => { pauseBtn.textContent = paused ? '▶ Riprendi' : '⏸ Pausa'; };
  syncPause();
  pauseBtn.addEventListener('click', () => { paused = !paused; syncPause(); });
  skipBtn.addEventListener('click', () => {
    cancelAnimationFrame(raf);
    root.remove();
    if (typeof setMusic === 'function') setMusic('victory');
    onDone();
  });
  // Col dito sullo schermo lo scorrimento automatico si ferma
  scroller.addEventListener('pointerdown', () => { touching = true; });
  scroller.addEventListener('touchstart', () => { touching = true; }, { passive: true });
  ['pointerup', 'touchend', 'touchcancel'].forEach(type => scroller.addEventListener(type, () => { touching = false; }));
  skipBtn.focus();

  const start = () => {
    if (!root.isConnected) return;
    const blocks = shuffleCredits(CREDITS_PHOTOS);
    CREDITS_EXTRAS.forEach((extra, i) => blocks.splice((i + 1) * 5 + i, 0, extra));
    scroller.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center gap-3 px-4">
        <div class="font-mono text-[10px] uppercase tracking-[0.4em] text-slate-400">Una produzione Croccantini Studios</div>
        <h2 class="font-mono font-black text-3xl text-amber-300 uppercase">CAT-SEALs</h2>
        <p class="font-mono text-xs text-slate-300 uppercase">Operazione Anti-Ananas</p>
        <p class="text-xs italic text-slate-400">Il cast, nella vita vera</p>
      </div>
      <div class="space-y-16 py-10">
        ${blocks.map(renderCreditsBlock).join('')}
        <p class="px-6 text-xs text-slate-400">Nessun ananas è stato maltrattato durante le riprese.<br />Mentiamo: tutti.</p>
      </div>
      <div class="h-full flex flex-col items-center justify-center gap-3">
        <div class="text-5xl">🐾</div>
        <h2 class="font-mono font-black text-4xl text-white uppercase">Fine</h2>
        <p class="text-xs italic text-slate-400">…o almeno fino alla prossima ciotola vuota.</p>
      </div>
    `;

    let position = 0;
    let last = null;
    const step = now => {
      if (!root.isConnected) return;
      const elapsed = last === null ? 0 : Math.min(now - last, 100);
      last = now;
      const end = scroller.scrollHeight - scroller.clientHeight;
      if (Math.abs(scroller.scrollTop - position) > 2) position = scroller.scrollTop;
      if (!paused && !touching) {
        position = Math.min(end, position + elapsed * 0.11);
        scroller.scrollTop = position;
      }
      skipBtn.textContent = scroller.scrollTop >= end - 2 ? 'Continua ▶' : 'Salta ⏭';
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  // Se la rete è lenta si parte comunque: le foto mancanti arrivano scorrendo
  Promise.race([
    preloadCredits((loaded, total) => {
      const loading = root.querySelector('#credits-loading');
      if (loading) loading.textContent = `🎞️ Carico la pellicola… ${loaded}/${total}`;
    }),
    new Promise(resolve => setTimeout(resolve, 8000))
  ]).then(start);
}
