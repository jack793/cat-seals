# 🐾 CAT-SEALs: Operazione Anti-Ananas 🍍❌

> *"Nessun croccantino verrà tassato sotto la nostra sorveglianza."*  
> — **GIGIO [BOSS]**, Comandante Supremo della Ciotola

![Stato Missione](https://img.shields.io/badge/STATO-TOP%20SECRET-red?style=for-the-badge)
![Pizza](https://img.shields.io/badge/ANANAS%20SULLA%20PIZZA-VIETATO-orange?style=for-the-badge)
![Crocchette](https://img.shields.io/badge/PREZZO%20CROCCHETTE-GRATIS-brightgreen?style=for-the-badge)
![Piattaforma](https://img.shields.io/badge/MOBILE-FIRST-blue?style=for-the-badge)

---

## 📋 Briefing della Missione

Benvenuto nei file classificati dell'**Operazione Anti-Ananas** (Atto 1).  
L'infame **Cat-President Trumper** ha firmato il terribile *Decreto Pay-Per-Bite* per imporre i prezzi a consumo sulle crocchette e rendere obbligatoria la pizza all'ananas.

C'è solo una squadra in grado di fermarlo: i **CAT-SEALs**, pronti a infiltrarsi oltre oceano a supporto di **Brina** per ristabilire l'ordine felino e la sacralità della Margherita.

### 🎮 [Gioca ora alla Missione!](https://jack793.github.io/cat-seals/)
*(Consigliato da smartphone, preferibilmente con un gatto che ti guarda male mentre clicchi)*

---

## 🐱 La Squadra (Roster Agenti)

| Agente | Callsign | Ruolo Tattico | Specialità |
| :--- | :---: | :--- | :--- |
| **Gigio** | `BOSS` | Comandante Veterano | Sguardo di puro disprezzo e tattica da divano |
| **Niko** | `SHADOW` | Allievo / Ombra del Boss | Velocità 5, infiltrazione molesta e agguati alle caviglie |
| **Morgatta** | `DEMON` | Soffio demoniaco | Sopracciglia incazzate e combo anti-ananas |
| **Samira** | `CHAOS` | Specialista Imprevedibile | Distrazione nemica tramite caos puro e miagolii a caso |

---

## ⚔️ Obiettivi Tattici & Boss Fight

Il gioco è strutturato per essere scalabile (pronto per futuri **Atti 2 & 3**) e culmina nello scontro finale a 4 fasi contro **Cat-President Trumper**:

1. **Cannone Tattico** — Mira e spara verso il decreto Trumper 5 volte per distruggere il *Pay-Per-Bite*, occhio alle munizioni...
2. **Bomba all’Ananas** — Disinnesca con artigli precisi una gigantesca bomba all'ananas prima che esploda su tutte le pizze
3. **Jetpack col Decreto** — Volo in stile Jetpack Joyride: tieni premuto per salire e schiva scariche, missili e laser mentre Trumper ti insegue
4. **Battaglia Finale RPG** — Eccoci alla battaglia finale contro *CAT-President Trumper* : riuscirai a sconfiggerlo schierando la squadra CAT-Seals al completo?

Vincendo partono i **titoli di coda** 🎬 con le foto vere dei CAT-SEALs e uno swing felino dedicato (traccia `credits` in `js/audio.js`): le copie leggere sono in `assets/credits/web/`, l’elenco e le didascalie in `js/ui/credits.js`. Alla fine, un click mostra in dissolvenza la foto di auguri `assets/credits/merry26.jpg` e un altro il teaser “CAT-SEALs will return in…”. Dopo la prima vittoria su Trumper si possono rivedere da ⚙️ → 🎬 Credits (fuori dalle missioni).

La prima vittoria sblocca anche **🎯 Miciaddestramento** in home: scegli uno dei quattro stage o una fase del boss e il CAT-SEAL con cui esercitarti. L'allenamento non assegna premietti o record e non modifica la missione salvata.

### 🔁 Eventi, segreti e sfide

* Per iniziare o riprendere una missione, registra un CATpitano o accedi a un profilo esistente.
* Prima di ogni stage scegli un approccio **prudente** (prova più gestibile) o **audace** (prova più difficile, bonus punti se riesci).
* Nella selezione agente, tocca un avatar per consultare gli effetti delle sue statistiche, il bonus rischio e il moltiplicatore per la missione; seleziona invece la scheda per schierarlo. Negli stage, un agente ideale (statistica 4–5) non riceve bonus rischio né moltiplicatore; con statistica 1–3 entrambi si applicano in caso di vittoria. Nel boss il moltiplicatore resta invariato.
* Le vittorie rivelano informazioni utili: lo stage collegato a una fase del boss permette di infliggere danni extra in quella fase.
* Schierare agenti diversi di seguito attiva una battuta di squadra e un piccolo bonus; nelle sfide **Staffetta Obbligata** non puoi riutilizzare lo stesso agente, salvo quando un evento riduce la squadra e non restano agenti disponibili.
* Completa tutti gli stage senza sconfitte, schiera i quattro agenti e consulta tutti i dossier per sbloccare l’epilogo segreto.
* Da **Gioca / Condividi una Sfida** puoi generare o inserire un codice `CS-XXXXXX`. Il codice riproduce eventi e regola speciale; condividi poi il risultato per confrontarti con gli amici. I record restano locali al profilo/dispositivo, senza classifica online.
* In fase di registrazione scegli **castrato (CATpitano)** o **sterilizzata (CATpitana)**; puoi modificare la forma di appellativo in qualsiasi momento dal profilo CAT-SEALs.
* Dal dossier CATpitani puoi selezionare un profilo ed eliminarlo con conferma: vengono rimossi i suoi dati e l'eventuale missione salvata associata, non gli altri profili. I backup già esportati rimangono utilizzabili.
* La missione in corso viene salvata automaticamente dopo aver completato il primo stage, quando esci o metti l’app in background. Dalla Base Segreta puoi riprendere punteggio, squadra, seed e progresso del boss; se eri dentro un minigioco, lo stage riparte dall’inizio.
* Raggiungi **2.000 punti** per sbloccare lo stage segreto; il grado più alto dipende dal punteggio e il titolo speciale da boss sconfitto è riservato alla vittoria finale.

---

## 🛠️ Specifiche Tecniche (Sezione Nerd)

* **Zero Dipendenze:** Puro **HTML5 / CSS3 / Vanilla JS** per compatibilità massima e caricamento istantaneo su GitHub Pages.
* **Architettura Modulare:** Engine riutilizzabile per nuove missioni, minigiochi ed espansioni future.
* **Rigiocabilità:** Generazione missioni con PRNG, sfide riproducibili e record locali tramite `localStorage`.
* **Mobile-First:** Ottimizzato per essere giocato con un pollice solo (mentre l'altra mano accarezza il gatto).

---

## 🚀 Deploy su GitHub Pages

1. Clona la repo:
   ```bash
   git clone https://github.com/jack793/cat-seals.git
   ```
2. Apri `index.html` in locale oppure attiva **GitHub Pages** dal branch `main`.
3. Non dare da mangiare ai gatti dopo la mezzanotte (o ti chiederanno comunque il bis alle 5 del mattino).

---

<p align="center">
  <i>Creato con ❤️, voxel e zero ananas per il Secret Santa di Brina.</i><br>
  <b>VITTORIA! CAT-SEALs TRIUMPH!</b>
</p>
