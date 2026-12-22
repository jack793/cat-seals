/*************************************************************************
 * ROSTER — I 4 CAT-SEALs
 * Per usare le foto reali generate: sostituisci `img: null` con il percorso
 * es. `img: 'assets/agents/gigio.png'`
 *************************************************************************/
const ROSTER = [
  {
    id: 'gigio',
    name: 'Gigio',
    nickname: 'Pasticcio',
    tag: 'GIGIO - BOSS',
    age: '15 anni',
    faction: 'Casa Genitori',
    factionColor: 'emerald',
    borderClass: 'border-emerald-500/60',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    coat: 'Grigio',
    stats: {
      force: 2,    // Forza/Morsi
      speed: 1,    // Velocità
      charisma: 4, // Carisma/Soffio
      wisdom: 5,   // Saggezza
    },
    traitName: 'Pisolino Tattico',
    traitDesc: 'Rallenta il tempo. +50% punti bonus se vince!',
    scoreMultiplier: 1.5,
    img: null, // es. 'assets/agents/gigio.png'
    accentHex: '#10b981',
    svgEmoji: '🐱',
    quote: 'Non mi muovo senza croccantini... ma il piano è perfetto.',
    bossAction: {
      name: 'Sguardo da Boss Assonnato',
      desc: 'Gigio distrae Trumper con un pisolino strategico sul tavolo ovale!',
      damage: 25,
      tapsNeeded: 10,
      timeLimit: 5500
    }
  },
  {
    id: 'niko',
    name: 'Niko',
    nickname: 'Nicottino / Nikolò',
    tag: 'NIKO - ROOKIE',
    age: '6-7 mesi',
    faction: 'Casa Genitori',
    factionColor: 'sky',
    borderClass: 'border-sky-400/60',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
    coat: 'Grigio e bianco',
    stats: {
      force: 3,
      speed: 5,
      charisma: 3,
      wisdom: 2,
    },
    traitName: "Scatto d'Energia",
    traitDesc: 'Riflessi fulminei, piccolo rischio distrazione.',
    scoreMultiplier: 1.0,
    img: null, // es. 'assets/agents/niko.png'
    accentHex: '#38bdf8',
    svgEmoji: '⚡',
    quote: 'Visore notturno attivo! Ho visto una fetta gialla a 10 metri!',
    bossAction: {
      name: 'Furto con Scasso della Penna',
      desc: 'Niko sfreccia sulla scrivania e ruba la penna presidenziale!',
      damage: 25,
      tapsNeeded: 14,
      timeLimit: 4800
    }
  },
  {
    id: 'morga',
    name: 'Morgatta',
    nickname: 'il Demone',
    tag: 'MORGA - DEMON',
    age: '3 anni',
    faction: 'Fazione Girls',
    factionColor: 'purple',
    borderClass: 'border-purple-500/70',
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/50',
    coat: 'Tricolor',
    stats: {
      force: 4,
      speed: 3,
      charisma: 5,
      wisdom: 3,
    },
    traitName: 'Soffio Intimidatorio',
    traitDesc: 'Congela e rallenta le minacce con un soffio feroce.',
    scoreMultiplier: 1.05,
    img: null, // es. 'assets/agents/morga.png'
    accentHex: '#a855f7',
    svgEmoji: '😈',
    quote: 'FSSSSSH! Nessuno si avvicini a me o al buffet!',
    bossAction: {
      name: 'SOFFIO DEMONIACO FINALE',
      desc: 'Morga libera tutta la sua furia antisociale per il colpo di grazia!',
      damage: 25,
      tapsNeeded: 16,
      timeLimit: 5200
    }
  },
  {
    id: 'sami',
    name: 'Samira',
    nickname: 'Sami',
    tag: 'SAMI - CHAOS',
    age: '5 mesi',
    faction: 'Fazione Girls',
    factionColor: 'rose',
    borderClass: 'border-rose-500/70',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/50',
    coat: 'Tigrata',
    stats: {
      force: 5,
      speed: 4,
      charisma: 2,
      wisdom: 1,
    },
    traitName: 'Furia Morsicatrice',
    traitDesc: 'Distrugge ananas in tempo record a forza di morsi.',
    scoreMultiplier: 1.1,
    img: null, // es. 'assets/agents/sami.png'
    accentHex: '#e11d48',
    svgEmoji: '🔥',
    quote: 'Se si muove lo mordo. Se è ananas lo disintegro.',
    bossAction: {
      name: 'Tritadocumenti Felino',
      desc: 'Sami si lancia sul decreto Pay-per-Bite e lo riduce in coriandoli!',
      damage: 25,
      tapsNeeded: 15,
      timeLimit: 4800
    }
  }
];
