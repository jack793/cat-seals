/*************************************************************************
 * ACTS / MISSIONS — Architettura espandibile (Atto 1 attivo, Atto 2/3 pronti)
 *************************************************************************/
const ACTS = [
  {
    id: 'act1',
    title: 'Atto 1: Operazione Marzo USA',
    subtitle: 'Salva Brina dalla pizza all’ananas!',
    accessPassword: 'p4st1s0p4s0',
    secretUnlockScore: 2000,
    unlockedByDefault: true,
    eventsPool: [
      { stageId: 's1', text: 'Allarme dogana: il borsone di Brina contiene un’anomalia tropicale.' },
      { stageId: 's1', text: 'Il nastro bagagli accelera: la squadra ha poco tempo per trovare l’intruso.' },
      { stageId: 's2', text: 'Turbolenza sull’Atlantico: una fetta hawaiana sfreccia in cabina!' },
      { stageId: 's2', text: 'Lo steward avanza col carrello: ogni schiacciata deve essere precisa.' },
      { stageId: 's3', text: 'Pioggia di ananas in palestra: la Margherita è nella zona d’impatto.' },
      { stageId: 's3', text: 'Tra i bersagli sono finite le provviste della squadra: occhi aperti!' },
      { stageId: 's4', text: 'Brina avvicina la fetta alla bocca: è l’ultima occasione per fermarla.' },
      { stageId: 's4', text: 'La Hawaiian Special fuma sul tavolo: ogni esitazione avvicina il morso.' }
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
        title: 'Stage 2: Turbolenza Hawaiana',
        objective: 'Sul volo verso gli USA servono pizza hawaiana! Metti a segno 10 murate centrando la zona dorata ★ o verde. Più sei veloce, più punti fai. Ogni errore costa -50 pt!',
        bestStat: 'speed',
        bestStatLabel: 'Velocità',
        basePoints: 220
      },
      {
        id: 's3',
        type: 'catch',
        title: 'Stage 3: Imboscata a Bordo Campo',
        objective: 'Gli ananas 🍍 piovono all’improvviso sulla pizza di Brina! Distruggili al volo prima che cadano sulla Margherita, ed evita i croccantini 🥩!',
        bestStat: 'force',
        bestStatLabel: 'Forza/Morsi',
        basePoints: 240
      },
      {
        id: 's4',
        type: 'qte',
        title: 'Stage 4: Il Morso Proibito',
        objective: 'Brina sta portando la fetta alla bocca! Replica le 5 sequenze di mosse feline per respingere la pizza prima del morso fatale!',
        bestStat: 'charisma',
        bestStatLabel: 'Carisma/Soffio',
        basePoints: 240
      }
    ],
    secretBoss: {
      id: 'trumper',
      name: 'Cat-President Trumper',
      title: 'Il Decreto Pay-per-Bite',
      desc: 'Cat-President Trumper vuole firmare il decreto "PAY-PER-BITE": pagare i croccantini in base a quanto si mangia! Un disastro totale per questi 4 pozzi senza fondo (soprattutto la Morga!).',
      decreeName: 'Decreto Pay-per-Bite'
    }
  },
  {
    id: 'act2',
    title: 'Atto 2: Back to Italy Bi**h',
    subtitle: 'Espansione futura — Nuove missioni e boss',
    unlockedByDefault: false,
    comingSoon: true,
    stages: []
  },
  {
    id: 'act3',
    title: 'Atto 3:  TBD  ',
    subtitle: 'Espansione futura — Campagna élite',
    unlockedByDefault: false,
    comingSoon: true,
    stages: []
  }
];
