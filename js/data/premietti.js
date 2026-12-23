/*************************************************************************
 * PREMIETTI — Achievement comici gatteschi riscuotibili nella vita reale!
 * Possono essere riscossi con Fratello Jack (il Dev) o con i mici.
 *************************************************************************/
const PREMIETTI = [
  {
    id: 'first_mission',
    icon: '🐾',
    title: 'Battesimo del Micio',
    condition: 'Completa la tua prima missione (Atto 1).',
    reward: 'Buono per un caffè, tè o cioccolata offerto da Fratello Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'rank_agente',
    icon: '😈',
    title: 'Mano di Ferro',
    condition: 'Raggiungi almeno 1.200 punti (Grado Agente).',
    reward: 'Buono per 1 carezza alla Morgatta... se riesci a non farti soffiare!',
    who: 'Con Morgatta'
  },
  {
    id: 'win_gigio',
    icon: '💤',
    title: 'Filosofia di Pastisso',
    condition: 'Vinci uno stage schierando Gigio.',
    reward: 'Buono per 15 minuti di pisolino tattico senza che nessuno ti disturbi!',
    who: 'Con Gigio / Relax'
  },
  {
    id: 'volley_gold_5',
    icon: '⚡',
    title: 'Ombra Purr-fetta',
    condition: 'Metti a segno almeno 5 colpi ★ ORO nello Stage 2.',
    reward: 'Buono per scegliere tu il film o il gioco della prossima serata con Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'pizza_clean',
    icon: '🍕',
    title: 'Guardiana della Margherita',
    condition: 'Completa lo Stage 3 senza far cadere nessun ananas sulla pizza!',
    reward: 'Buono per 1 pizza Margherita (rigorosamente SENZA ananas) approvata CAT-SEALs!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'qte_combo_10',
    icon: '🔥',
    title: 'Combo Micio-diale',
    condition: 'Raggiungi almeno una Combo ×10 nello Stage 4.',
    reward: 'Buono per 1 sessione coccole VIP extra a Niko & Samira!',
    who: 'Con Niko & Samira'
  },
  {
    id: 'high_risk_win',
    icon: '🎲',
    title: 'Colpo di Rischio',
    condition: 'Vinci uno stage usando un agente ad Alto Rischio (+90 pt).',
    reward: 'Buono per un dolcetto o snack tattico offerto da Fratello Jack!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'fusa_consolazione',
    icon: '😅',
    title: 'Tutto Calcolato... Quasi',
    condition: 'Subisci un Imprevisto (sconfitta) in uno stage.',
    reward: 'Buono "Fusa di Consolazione": Jack deve farti i complimenti per 10 secondi di fila!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'legend_2000',
    icon: '👑',
    title: 'Leggenda dell’Atto 1',
    condition: 'Supera i 2.000 punti in una singola missione!',
    reward: 'Buono VIP: gelato o dolce a scelta offerto dal Dev (Fratello Jack)!',
    who: 'Con Fratello Jack'
  },
  {
    id: 'boss_cleared',
    icon: '🏆',
    title: 'Distruttrice di Decreti',
    condition: 'Sconfiggi Cat-President Trumper nella battaglia finale!',
    reward: 'Buono Supremo: 1 desiderio ragionevole a scelta riscuotibile da Jack + applauso della squadra!',
    who: 'Con Fratello Jack'
  }
];

function unlockPremietto(achId) {
  if (typeof dbUnlockAchievement !== 'function') return;
  const newly = dbUnlockAchievement(achId);
  if (newly) {
    const item = PREMIETTI.find(p => p.id === achId);
    if (item) {
      if (typeof haptic === 'function') haptic('hit');
      showToast(`🍖 PREMIETTO SBLOCCATO: ${item.icon} ${item.title}!`, 'gold');
    }
  }
}
