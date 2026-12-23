/*************************************************************************
 * ACTS / MISSIONS — Architettura espandibile (Atto 1 attivo, Atto 2/3 pronti)
 *************************************************************************/
const ACTS = [
  {
    id: 'act1',
    title: 'Atto 1: Operazione Marzo USA',
    subtitle: 'Salva Brina dalla pizza all’ananas!',
    accessPassword: 'p4st1s0p4s0',
    secretUnlockScore: 1000,
    unlockedByDefault: true,
    eventsPool: [
      'Un collega americano ha appena gridato "Let\'s order Hawaiian!"',
      'Il volo per gli USA ha turbolenze: la pizza vola ovunque!',
      'Allarme dogana: qualcuno ha nascosto un ananas nel borsone da volley!',
      'Offerta shock in palestra USA: 2x1 sulla pizza con ananas e bacon.',
      'Brina ha appena chiesto: "Ma davvero l\'ananas è così male?"'
    ],
    stages: [
      {
        id: 's1',
        type: 'memory',
        title: 'Stage 1: Controllo Bagagli',
        objective: 'Trova tutte le 16 coppie nel borsone da pallavolo di Brina e neutralizza l’ananas intruso!',
        bestStat: 'wisdom',
        bestStatLabel: 'Saggezza',
        basePoints: 360
      },
      {
        id: 's2',
        type: 'volley_tap',
        title: 'Stage 2: La Schiacciata in Volo',
        objective: 'Sul volo verso gli USA servono pizza hawaiana! Metti a segno 10 murate centrando la zona dorata ★ o verde. Ogni errore costa -50 pt!',
        bestStat: 'speed',
        bestStatLabel: 'Velocità',
        basePoints: 220
      },
      {
        id: 's3',
        type: 'catch',
        title: 'Stage 3: Imboscata in Palestra USA',
        objective: 'Gli ananas 🍍 piovono all’improvviso sulla pizza di Brina! Distruggili al volo prima che cadano sulla Margherita, ed evita i croccantini 🥩!',
        bestStat: 'force',
        bestStatLabel: 'Forza/Morsi',
        basePoints: 240
      },
      {
        id: 's4',
        type: 'qte',
        title: 'Stage 4: Il Grande Blocco di Brina',
        objective: 'Brina sta portando la fetta alla bocca! Replica le 5 sequenze di mosse feline per respingere la pizza prima del morso fatale!',
        bestStat: 'charisma',
        bestStatLabel: 'Carisma/Soffio',
        basePoints: 240
      }
    ],
    secretBoss: {
      id: 'trumper',
      name: 'Cat-President Trumper',
      title: 'ALLARME CASA BIANCA',
      desc: 'Cat-President Trumper vuole firmare il decreto "PAY-PER-BITE": pagare i croccantini in base a quanto si mangia! Un disastro totale per questi 4 pozzi senza fondo (soprattutto la Morga!).',
      decreeName: 'Decreto Pay-per-Bite'
    }
  },
  {
    id: 'act2',
    title: 'Atto 2: Ritorno in Italia',
    subtitle: 'Espansione futura — Nuove missioni e boss',
    unlockedByDefault: false,
    comingSoon: true,
    stages: []
  },
  {
    id: 'act3',
    title: 'Atto 3: Sfida Finale Mondiale',
    subtitle: 'Espansione futura — Campagna élite',
    unlockedByDefault: false,
    comingSoon: true,
    stages: []
  }
];
