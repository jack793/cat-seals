/*************************************************************************
 * PREMIETTI — Achievement comici gatteschi riscuotibili nella vita reale!
 * Possono essere riscossi con Fratello Jack (il Dev) o con i mici.
 *************************************************************************/
const PREMIETTI = [
  {
    id: 'niko_coccola',
    icon: '🏥',
    title: 'Spese Mediche per Shadow',
    difficulty: 'Speciale',
    secret: true,
    condition: 'Ricevi il rapporto speciale su Niko.',
    reward: 'Hai vinto l’onore di pagare le spese mediche per la pronta guarigione dell’agente Niko: ci serve al più presto di nuovo in campo!',
    who: 'Per Niko'
  },
  {
    id: 'first_mission',
    icon: '🐾',
    title: 'Battesimo del Micio',
    difficulty: 'Facile',
    condition: 'Completa la tua prima missione (Atto 1).',
    reward: 'Buono per un caffè, tè o cioccolata offerto da Fratello Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'rank_agente',
    icon: '😈',
    title: 'Mano di Ferro',
    difficulty: 'Media',
    condition: 'Raggiungi almeno 1.500 punti (Grado Leggenda Felina).',
    reward: 'Buono per 1 carezza alla Morgatta... se riesci a non farti soffiare!',
    who: 'Con Morgatta'
  },
  {
    id: 'win_gigio',
    icon: '💤',
    title: 'Filosofia di Pastisso',
    difficulty: 'Facile',
    condition: 'Vinci lo Stage 1 schierando Gigio.',
    reward: 'Buono per 15 minuti di pisolino tattico senza che nessuno ti disturbi!',
    who: 'Con Gigio / Relax'
  },
  {
    id: 'volley_gold_5',
    icon: '⚡',
    title: 'Ombra Purr-fetta',
    difficulty: 'Difficile',
    condition: 'Metti a segno almeno 8 colpi ★ ORO nello Stage 2.',
    reward: 'Buono per scegliere tu il film o il gioco della prossima serata con Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'pizza_clean',
    icon: '🍕',
    title: 'Guardiana della Margherita',
    difficulty: 'Media',
    condition: 'Completa lo Stage 3 senza far cadere nessun ananas sulla pizza!',
    reward: 'Buono per 1 pizza Margherita (rigorosamente SENZA ananas) approvata CAT-SEALs!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'qte_combo_10',
    icon: '🔥',
    title: 'Combo Micio-diale',
    difficulty: 'Difficile',
    condition: 'Raggiungi almeno una Combo ×15 nello Stage 4.',
    reward: 'Buono per 1 sessione coccole VIP extra a Niko & Samira!',
    who: 'Con Niko & Samira'
  },
  {
    id: 'high_risk_win',
    icon: '🎲',
    title: 'Colpo di Rischio',
    difficulty: 'Media',
    condition: 'Vinci uno stage usando un agente ad Alto Rischio (+90 pt).',
    reward: 'Buono per un dolcetto o snack tattico offerto da Fratello Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'fusa_consolazione',
    icon: '😅',
    title: 'Tutto Calcolato... Quasi',
    difficulty: 'Facile',
    condition: 'Subisci un Imprevisto (sconfitta) in uno stage.',
    reward: 'Buono "Fusa di Consolazione": Jack deve farti i complimenti per 10 secondi di fila!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'legend_2000',
    icon: '👑',
    title: 'Miaestà dell’Atto 1',
    difficulty: 'Difficile',
    condition: 'Raggiungi almeno 2.000 punti in una singola missione!',
    reward: 'Buono VIP: gelato o dolce a scelta offerto dal Dev (Fratello Jack)!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'boss_cleared',
    icon: '🏆',
    title: 'Distruttrice di Decreti',
    difficulty: 'Difficile',
    condition: 'Sconfiggi Cat-President Trumper nella battaglia finale!',
    reward: 'Buono Supremo: 1 desiderio ragionevole a scelta riscuotibile da Jack + applauso della squadra!',
    who: 'Con Fratello Jack'
  },
  // --- 10 PREMIETTI AGGIUNTIVI: progressione da facile a difficile ---
  {
    id: 'morga_whisperer',
    icon: '🙀',
    title: 'Stuzzica-Morga',
    difficulty: 'Facile',
    condition: 'Fai soffiare Morgatta toccando il suo avatar 5 volte.',
    reward: 'Buono "Sguardo di Sfida": Morgatta ti concede 3 secondi di sguardo intenso senza soffiarti!',
    who: 'Con Morgatta'
  },
  {
    id: 'dossier_spy',
    icon: '📂',
    title: 'Occhio di Falco',
    difficulty: 'Media',
    condition: 'Consulta tutti e 4 i File Segreti dei CAT-SEALs.',
    reward: 'Buono per 1 meme o foto gattesca top secret inviata al volo da Fratello Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'win_niko',
    icon: '🕶️',
    title: 'Ombra Veloce',
    difficulty: 'Media',
    condition: 'Vinci lo Stage 2 schierando Niko (SHADOW).',
    reward: 'Buono "Scatto Lampo": Fratello Jack ti porta acqua o snack dal frigo senza fiatare!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'win_sami',
    icon: '🦷',
    title: 'Denti di Rasoio',
    difficulty: 'Media',
    condition: 'Vinci lo Stage 3 schierando Samira (CHAOS).',
    reward: 'Buono per 5 minuti di gioco scatenato VIP con Samira (cordino o pallina)!',
    who: 'Con Samira'
  },
  {
    id: 'veteran_3',
    icon: '🎖️',
    title: 'Veterana CAT-SEALs',
    difficulty: 'Media',
    condition: 'Completa almeno 10 missioni dell’Atto 1.',
    reward: 'Buono per una colazione o brioche offerta da Fratello Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'memory_fast',
    icon: '🧠',
    title: 'Memoria Felina',
    difficulty: 'Difficile',
    condition: 'Completa il Memory 8×4 (Stage 1) con almeno 50s di anticipo!',
    reward: 'Buono "DJ Ufficiale": scegli tu la playlist in macchina o a casa con Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'volley_zero_miss',
    icon: '🏐',
    title: 'Murata Invalicabile',
    difficulty: 'Difficile',
    condition: 'Completa lo Stage 2 (10 colpi) senza fare nemmeno 1 errore!',
    reward: 'Buono "Tifo da Stadio": Jack deve esultare a ogni tuo punto alla prossima partita di volley!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'all_four_squad',
    icon: '🐱',
    title: 'Squadra al Completo',
    difficulty: 'Media',
    condition: 'In una singola missione, schiera tutti e 4 i CAT-SEALs (uno per stage).',
    reward: 'Buono "Foto di Gruppo": servizio fotografico ufficiale con tutta la squadra felina!',
    who: 'Con i Mici'
  },
  {
    id: 'rank_scelto_clean',
    icon: '💎',
    title: 'Missione Purr-fetta',
    difficulty: 'Difficile',
    condition: 'Vinci tutti e 4 gli stage di fila con almeno 1.600 punti totali!',
    reward: 'Buono Aperitivo o Drink VIP offerto dal Dev (Fratello Jack)!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'boss_all_alive',
    icon: '🌟',
    title: 'Nessun Micio Indietro',
    difficulty: 'Difficile',
    condition: 'Sconfiggi Trumper nella Battaglia RPG Finale con tutti e 4 gli agenti ancora vivi!',
    reward: 'Buono Leggendario: Cena a scelta offerta da Jack + dedica nei titoli di coda dell’Atto 2!',
    who: 'Con Fratello Jack'
  }
];

function getVisiblePremietti(unlockedMap) {
  return PREMIETTI.filter(p => !p.secret || unlockedMap[p.id]);
}

function unlockPremietto(achId) {
  if (typeof dbUnlockAchievement !== 'function') return;
  const newly = dbUnlockAchievement(achId);
  if (newly) {
    const item = PREMIETTI.find(p => p.id === achId);
    if (item) {
      if (typeof haptic === 'function') haptic('hit', { silent: true });
      if (typeof sfx === 'function') sfx('perfect');
      showToast(`🍖 PREMIETTO SBLOCCATO: ${item.icon} ${item.title}!`, 'gold');
    }
  }
}
