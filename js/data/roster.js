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
    tag: 'PASTISSO - IL  BOSS',
    age: '15 anni',
    faction: 'i Geni',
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
    traitDesc: 'Rallenta il tempo. ×1.5 punti negli stage vinti fuori specialità e nel boss.',
    bonus: 'Rallenta il tempo (+10s Bagagli, +1.5s Blocco, volo lento) e ×1.5 punti fuori specialità o nel boss.',
    malus: 'Velocità 1 e Forza 2: soffre le prove di riflessi puri.',
    bio: 'Veterano grigio di casa dai Geni (anche se ormai è sua) e Boss indiscusso della squadra. A 15 anni preferisce un comodo pisolino tattico a qualsiasi corsa, ma la sua saggezza strategica è ineguagliabile: ogni piano perfetto porta la sua firma.',
    scoreMultiplier: 1.5,
    img: 'assets/agents/gigio.jpeg',
    accentHex: '#10b981',
    svgEmoji: '🐱',
    quote: 'Non mi muovo senza croccantini... ma il piano è purr-fetto.',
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
    tag: 'NIKOTTINO - SHADOW',
    age: '6-7 mesi',
    faction: 'i Geni',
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
    bonus: 'Velocità 5: riflessi lampo, imbattibile in Turbolenza Hawaiana.',
    malus: 'Saggezza 2 e ×1.1 punti: meno tempo nei Bagagli.',
    bio: 'L’ombra fedele di Pastisso: dove si muove Gigio, lui è sempre un passo dietro ad osservare e imparare. Giovane, agile e scattante come un fulmine, compensa l’esperienza con riflessi fuori scala e visore sempre attivo.',
    scoreMultiplier: 1.1,
    img: 'assets/agents/niko.jpeg',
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
    traitDesc: 'Congela le minacce. ×1.3 punti negli stage vinti fuori specialità e nel boss.',
    bonus: 'Carisma 5, +3s in Palestra USA e ×1.3 punti fuori specialità o nel boss.',
    malus: 'Statistiche medie su Saggezza e Velocità (3): nessun picco rapido.',
    bio: 'Tricolor dal carattere fiero e rigorosamente antisociale della Fazione Girls. Non ama la folla ma adora il buffet: il suo leggendario "FSSSSSH!" è capace di congelare sul posto qualsiasi intruso — soprattutto se profuma di ananas.',
    scoreMultiplier: 1.3,
    img: 'assets/agents/morga.jpeg',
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
    bonus: 'Forza 5 e Velocità 4: distrugge gli ananas in Palestra USA.',
    malus: 'Saggezza 1 e Carisma 2: pochissimo tempo nel Controllo Bagagli e moltiplicatore ×1.0.',
    bio: 'La più piccola della Fazione Girls ma un vero uragano tigrato di caos puro. Curiosa, spericolata e armata di dentini affilatissimi: la sua regola tattica è semplicissima — prima morde, poi semmai chiede spiegazioni.',
    scoreMultiplier: 1.0,
    img: 'assets/agents/sami.jpeg',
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
