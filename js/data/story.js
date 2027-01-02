/*************************************************************************
 * STORY — Intermezzi a fumetti (Intro prima apertura + Pre-Stage + Boss)
 * Modifica liberamente le battute: ogni scena ha:
 *   splash: percorso dell'immagine splash a fumetti (in assets/story/)
 *   panels: array di vignette con:
 *     speaker: 'gigio' | 'niko' | 'morga' | 'sami' | 'narrator' | 'trumper'
 *     sfx: onomatopea fumetto opzionale (es. 'FSSSSSH!', 'BZZT!', 'CRUNCH!')
 *     text: battuta nella nuvoletta
 *************************************************************************/
const STORY_SCENES = {
  nikoInfirmary: {
    chapter: 'RAPPORTO SPECIALE • INFERMERIA',
    title: 'Operazione Zampetta',
    splash: 'assets/story/niko-special-event/niko-rooftop.jpg',
    ctaLabel: 'Cambio tattico ▶',
    panels: [
      {
        speaker: 'narrator',
        sfx: '📡 RAPPORTO',
        text: 'Stamattina l’agente NIKO è uscito in ricognizione sui tetti per testare il visore notturno. Ha avvistato un uccellino e tentato un’intercettazione aerea non autorizzata...'
      },
      {
        speaker: 'narrator',
        splash: 'assets/story/niko-special-event/niko-roof-fall.jpg',
        sfx: '⚠️ CRACK!',
        text: 'Ma il tetto malridotto cede sotto le sue zampe! Shadow perde l’equilibrio mentre l’uccellino vola via...'
      },
      {
        speaker: 'narrator',
        splash: 'assets/story/niko-special-event/niko-infirmary.jpg',
        sfx: '🏥 INFERMERIA',
        text: 'Dopo la caduta, diagnosi: zampetta posteriore destra slogata. Prognosi: gesso e riposo per 3 missioni consecutive, compresa questa. Shadow è al sicuro e ha bisogno di coccole!'
      },
      {
        speaker: 'gigio',
        splash: 'assets/story/niko-special-event/niko-team.jpg',
        sfx: '🐾 CAMBIO TATTICO',
        text: 'Niko, riposati: qui ci pensiamo noi! CATpitano, scegli un sostituto tra gli agenti disponibili. La squadra si dà il cambio finché Shadow non torna in servizio.'
      }
    ]
  },
  intro: {
    chapter: 'PROLOGO • BASE SEGRETA CAT-SEALs',
    title: 'Allarme Rosso: Operazione Anti-Ananas',
    splash: 'assets/story/0-Intro.png',
    ctaLabel: 'Alla Base Operativa ▶',
    panels: [
      {
        speaker: 'narrator',
        sfx: '🚨 BEEP! BEEP!',
        text: 'Marzo. Una minaccia gialla e tropicale incombe: cat-signori, la Brina sta per partire per gli Stati Uniti tra lavoro e tornei di pallavolo...'
      },
      {
        speaker: 'niko',
        sfx: '⚡ ZOOOM!',
        text: 'ALLARME! Ho intercettato i menu americani! Là mettono l’ANANAS sulla PIZZA! Ripeto: ANANAS! SULLA! PIZZA!'
      },
      {
        speaker: 'gigio',
        sfx: '💤 ZZZ... HM?',
        text: 'Calma Shadow... sei sempre attaccato a me anche durante il pisolino tattico. Se Brina cede al lato hawaiano sarà una vera cat-astrofe. Attiviamo la squadra CAT-SEALs.'
      },
      {
        speaker: 'morga',
        sfx: '😈 FSSSSSH!',
        text: 'Che seccatura. Non voglio nessuno intorno... MA nessuno osa rovinare una pizza sotto il mio naso. E guai a chi tocca il buffet! FFFHHHHHHH'
      },
      {
        speaker: 'sami',
        sfx: '🔥 CRUNCH!',
        text: 'Basta chiacchiere, CATpitano! Se si muove lo mordo, se è giallo e pieno di spine lo DISINTEGRO in modo micio-diale! Andiamo negli USA!'
      }
    ]
  },

  s1: {
    chapter: 'CAPITOLO 1 • GATE AEROPORTO',
    title: 'Controllo Bagagli',
    splash: 'assets/story/1_1-infiltration.png',
    ctaLabel: 'Scegli l’Agente ▶',
    panels: [
      {
        speaker: 'narrator',
        sfx: '✈️ DING-DONG!',
        text: 'Aeroporto, gate d’imbarco per gli USA. I 4 CAT-SEALs si sono intrufolati nel nastro bagagli prima del decollo...'
      },
      {
        speaker: 'niko',
        sfx: '🔍 BZZT!',
        text: 'Scanner notturno acceso! Nel borsone da pallavolo di Brina c’è un segnale sospetto tra ginocchiere, passaporto e scatolette...'
      },
      {
        speaker: 'gigio',
        sfx: '🐾 TACTICAL',
        text: 'Qualche sabotatore ha infilato un ananas di contrabbando. Abbiniamo gli oggetti e ripuliamo quel borsone prima dell’imbarco!'
      }
    ]
  },

  s2: {
    chapter: 'CAPITOLO 2 • QUOTA 10.000 METRI',
    title: 'Turbolenza Hawaiana',
    splash: 'assets/story/1_2-turbolence.png',
    ctaLabel: 'Tutti a Muro! ▶',
    panels: [
      {
        speaker: 'narrator',
        sfx: '🛫 WHOOOSH!',
        text: 'Borsone bonificato! L’aereo è ormai sopra l’Oceano Atlantico, ma dal corridoio avanza lo steward con il carrello dei pasti...'
      },
      {
        speaker: 'morga',
        sfx: '😈 Grrr...',
        text: 'Sento quell’odore dolciastro fin dalla cappelliera... stanno servendo pizza hawaiana a bordo! Che orrore!'
      },
      {
        speaker: 'niko',
        sfx: '🏐 SLAM!',
        text: 'Brina è una pallavolista, no? Allora rispondiamo con una MURATA FELINA miao-ravigliosa! Respingiamo quelle fette al volo!'
      }
    ]
  },

  s3: {
    chapter: 'CAPITOLO 3 • PALESTRA USA',
    title: 'Imboscata a Bordo Campo',
    splash: 'assets/story/1_3-ambush.png',
    ctaLabel: 'Difendi la Pizza! ▶',
    panels: [
      {
        speaker: 'narrator',
        sfx: '🇺🇸 FIIIII!',
        text: 'Atterrati in America! Brina è in palestra per l’allenamento di volley, ma a bordo campo i colleghi USA preparano un’imboscata gastronomica...'
      },
      {
        speaker: 'sami',
        sfx: '💥 GNAM!',
        text: 'PIOVONO FETTE DI ANANAS DAL SOFFITTO! Finalmente un po’ di azione vera! Lasciate fare ai miei dentini!'
      },
      {
        speaker: 'gigio',
        sfx: '🥩 ALT!',
        text: 'Occhio però, furia: in mezzo alla pioggia ci sono anche i nostri croccantini. Colpisci solo gli ananas e salva le provviste!'
      }
    ]
  },

  s4: {
    chapter: 'CAPITOLO 4 • PIZZERIA AMERICANA',
    title: 'Il Morso Proibito',
    splash: 'assets/story/1_4-pizza.png',
    ctaLabel: 'Ultimo Assalto! ▶',
    panels: [
      {
        speaker: 'narrator',
        sfx: '🍕 DUN DUN DUN!',
        text: 'Cena post-partita. Brina è stanchissima, guarda la scatola fumante di "Hawaiian Special" e sussurra: "Beh, magari un assaggino..."'
      },
      {
        speaker: 'morga',
        sfx: '⚡ FSSSSSH!!',
        text: 'FERMI TUTTI! Sta alzando la fetta verso la bocca! È il momento della persuasione felina a massima potenza!'
      },
      {
        speaker: 'sami',
        sfx: '🚨 GO! GO!',
        text: 'Non possiamo fallire adesso! Buttiamole giù quella fetta prima che l’onore della pizza italiana venga distrutto!'
      }
    ]
  },

  boss: {
    chapter: 'CAPITOLO SEGRETO • CASA BIANCA',
    title: 'Il Decreto Pay-per-Bite',
    splash: 'assets/story/1_final-payperbite.png',
    ctaLabel: 'Allo Studio Ovale! 🔥',
    panels: [
      {
        speaker: 'narrator',
        sfx: '📡 KZZZT!',
        text: 'Brina è salva... ma le cuffie tattiche dei CAT-SEALs captano una trasmissione top secret direttamente dallo Studio Ovale!'
      },
      {
        speaker: 'trumper',
        sfx: '✍️ STAMP!',
        text: 'Miao! È ora di fare i conti! Firmerò il decreto "PAY-PER-BITE": da domani ogni gatto pagherà i croccantini A CONSUMO! Geniale, no?'
      },
      {
        speaker: 'morga',
        sfx: '💢 KABOOM!',
        text: 'PAGARE IN BASE A QUANTO MANGIO?! MA È PAZZO?! Io sono un pozzo senza fondo certificato! DISTRUGGIAMO QUEL DECRETO!'
      },
      {
        speaker: 'gigio',
        sfx: '🐾 ALL IN!',
        text: 'Questa volta scendiamo in campo TUTTI E QUATTRO insieme. Squadra CAT-SEALs, formazione d’attacco!'
      }
    ]
  },

  ending: {
    chapter: 'EPILOGO • RIENTRO ALLA BASE CAT-SEALs',
    title: 'Missione Compiuta: Onore Salvo!',
    splash: 'assets/story/1-Win.png',
    ctaLabel: 'Vedi Trofeo Finale 🏆',
    panels: [
      {
        speaker: 'narrator',
        sfx: '🏆 MISSION CLEAR!',
        text: 'Il Decreto Pay-per-Bite è ridotto in coriandoli, il Timbro di Zampa è stato sequestrato e la squadra CAT-SEALs rientra trionfante alla Base Segreta!'
      },
      {
        speaker: 'gigio',
        sfx: '🎖️ SALUTE!',
        text: 'Lavoro purr-fetto, CATpitano... sono davvero soddis-gatto! E soprattutto: tantissimi auguri, Brina! Spacca tutto negli USA tra lavoro e pallavolo. L’onore della pizza italiana è al sicuro.'
      },
      {
        speaker: 'niko',
        sfx: '⚡ SHADOW OUT!',
        text: 'Miao-raviglioso! Ricorda: ovunque tu sia nel mondo, se vedi un’ombra gialla avvicinarsi a una Margherita, lancia il segnale CAT-SEALs. Io e Pastisso saremo già lì!'
      },
      {
        speaker: 'sami',
        sfx: '🔥 GRRR-YEAH!',
        text: 'Esatto! Per qualsiasi futura emergenza — ananas, cattivi, o avversari sottorete — basta una chiamata... CAT-SEALs: ASSEMBLE!'
      },
      {
        speaker: 'morga',
        sfx: '😈 FSSSSSH!!',
        text: 'FSSSSSH!! Non abituatevi a tutti questi abbracci! Io l’ho fatto solo per il buffet illimitato di croccantini... ...però buona fortuna in America, Brina. FSSSSSH!'
      }
    ]
  },

  secretEnding: {
    chapter: 'EPILOGO SEGRETO • ARCHIVIO CAT-SEALs',
    title: 'Protocollo Segreto: Vittoria Totale',
    splash: 'assets/story/1-Win.png',
    ctaLabel: 'Rientra alla Base 🐾',
    panels: [
      {
        speaker: 'narrator',
        sfx: '🔐 ACCESSO AUTORIZZATO!',
        text: 'Dopo aver consultato ogni dossier e aver completato la missione senza perdere un colpo, la squadra usa la falla scoperta per annullare il decreto dall’interno!'
      },
      {
        speaker: 'niko',
        sfx: '⚡ DECRIPTATO!',
        text: 'Quattro agenti, quattro file, una sola missione purr-fetta! Ho trovato il cavillo: i croccantini restano a buffet!'
      },
      {
        speaker: 'gigio',
        sfx: '💤 PIANO RIUSCITO!',
        text: 'Ottimo lavoro, CATpitano. La strategia era così precisa che quasi non ho dovuto interrompere il pisolino.'
      },
      {
        speaker: 'morga',
        sfx: '😈 FSSSSSH!',
        text: 'E il buffet resta illimitato. Per una volta ammetto che tutta questa collaborazione è servita... ma non montatevi la testa!'
      },
      {
        speaker: 'sami',
        sfx: '🔥 CAT-SEALs!',
        text: 'Decreto smontato, pizza salva e squadra al completo! Questa sì che è una missione da leggenda!'
      }
    ]
  }
};
