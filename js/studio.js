// Sezione «Studio»: esercizi sulle materie che la classe sta facendo davvero.
// Le unità ricalcano il registro elettronico (data di origine indicata su ogni unità).
// Tre modi: «Ripassa» (aiutini, nessun voto), «Verifica» (8 esercizi, un tentativo,
// voto finale su 10) e «Compito di fine capitolo» (10 esercizi su una materia intera).
// Gli errori tornano dopo 1, 3 e 7 giorni (ripasso dilazionato).
const ST = (() => {
  const o = (html) => ({ html });
  const primaFrase = (t) => String(t).split(/(?<=\.)\s/)[0];
  const lista = (h, explain) => (Array.isArray(h) ? h : h ? [h] : [primaFrase(explain)]);
  const ch = (prompt, options, answer, explain, hints) => ({ type: 'choice', prompt, options, answer, explain, hints: lista(hints, explain) });
  const nu = (prompt, answer, explain, hints) => ({ type: 'number', prompt, answer, explain, hints: lista(hints, explain) });

  // Ogni esercizio prende un id stabile: serve alla coda di ripasso e alla ripresa.
  const unit = (def) => Object.assign({}, def, {
    items: def.items.map((it, k) => Object.assign({}, it, { id: `${def.id}-${k}` })),
  });

  // Mescola le opzioni e riallinea la risposta: le banche restano leggibili in scrittura.
  function mix(base) {
    const ex = Object.assign({}, base);
    if (base.type === 'choice') {
      const list = base.options.map((h, i) => ({ h, i }));
      const shuffled = R.shuffle(list);
      ex.options = shuffled.map((x) => (x.h && typeof x.h === 'object' && 'html' in x.h ? x.h : o(x.h)));
      ex.answer = shuffled.findIndex((x) => x.i === base.answer);
    }
    return ex;
  }
  const gen = (u) => () => mix(R.pick(u.items));
  const genItem = (u, it) => () => mix(it);

  // --------------------------------------------------------------- PRIMA ---
  const IT = {
    sillabe: 'Sillabe con la F',
    amici: 'Amici del 10',
    sensi: 'I cinque sensi',
    giorni: 'Ieri, oggi, domani',
  };

  // Le unità scritte a mano sono la base stabile; quelle generate arrivano dal registro.
  const PRIMA = [...(SN.prima || []).map((u) => Object.assign({ _generata: true }, u)),
    {
      id: 'p-sillabe', mid: 'ita', materia: 'Italiano', icon: '🔤', titolo: IT.sillabe,
      dal: 'registro 27/11', nota: 'Lettura e riconoscimento delle sillabe FA FE FI FO FU.',
      items: [
        ch('Quale sillaba senti all’inizio di FARFALLA?', ['FA', 'FE', 'FI', 'FO'], 0, 'FARFALLA comincia con FA: F-A-R.', 'Ascolta l’inizio: dopo la F, quale vocale c’è?'),
        ch('Quale sillaba senti all’inizio di FELPA?', ['FA', 'FE', 'FI', 'FU'], 1, 'FELPA comincia con FE: F-E-L.', 'Dopo la F senti la E: la bocca si stringe.'),
        ch('Quale sillaba senti all’inizio di FILA?', ['FO', 'FA', 'FI', 'FE'], 2, 'FILA comincia con FI: F-I-L.', 'Dopo la F c’è la I.'),
        ch('Quale sillaba senti all’inizio di FOCA?', ['FO', 'FU', 'FE', 'FI'], 0, 'FOCA comincia con FO: F-O-C.', 'Dopo la F senti la O: la bocca si apre.'),
        ch('Quale sillaba senti all’inizio di FUOCO?', ['FA', 'FO', 'FU', 'FI'], 2, 'FUOCO comincia con FU: F-U-O.', 'La prima vocale di FUOCO è la U.'),
        ch('Quale sillaba manca in __TA per fare FATA?', ['FA', 'FE', 'FI', 'FO'], 0, 'FATA si scrive FA-TA: manca FA.', 'FATA è un animale con le ali: F…TA.'),
        ch('Quale sillaba manca in FE__ per fare FESTA?', ['TA', 'STA', 'SA', 'STO'], 1, 'FESTA si scrive FE-STA: dopo FE viene STA.', 'Dopo FE viene un pezzo con la S.'),
        ch('Quale parola comincia con la stessa sillaba di FUMO?', ['FATA', 'FUGA', 'FELPA', 'FILO'], 1, 'FUMO comincia con FU: uguale a FUGA.', 'Prima sillaba di FUMO: F + U.'),
        ch('Quale parola NON comincia con la F?', ['FOCA', 'MELA', 'FILO', 'FATA'], 1, 'MELA comincia con M, non con la F.', 'Guarda la prima lettera di ogni parola.'),
        ch('Quante sillabe ha la parola FATA?', ['1', '2', '3', '4'], 1, 'FATA si divide in FA-TA: due sillabe.', ['Batti le mani una volta per ogni pezzo: FA… TA.', 'FATA è fatta di due pezzi: FA e TA.']),
      ],
    },
    {
      id: 'p-amici', mid: 'mate', materia: 'Matematica', icon: '🔢', titolo: IT.amici,
      dal: 'registro 25-27/11', nota: 'Coppie che fanno 10, addizioni entro il 10, linea dei numeri.',
      items: [
        ch('Quanto fa 4 + 6?', ['9', '10', '11', '8'], 1, '4 e 6 sono amici del 10: insieme fanno 10.', 'Conta a partire da 4 con le dita.'),
        ch('Qual è l’amico del 10 di 7?', ['2', '3', '4', '5'], 1, '7 + 3 = 10, quindi l’amico di 7 è 3.', 'Quanto manca a 7 per arrivare a 10?'),
        ch('Quanto fa 8 + 2?', ['9', '10', '11', '12'], 1, '8 e 2 sono amici del 10: fanno 10.', '8 e 2 sono una coppia di amici del 10.'),
        ch('Quale coppia fa 10?', ['2 e 7', '3 e 8', '4 e 6', '5 e 4'], 2, '4 + 6 = 10: è l’unica coppia giusta.', 'Prova le coppie: quale somma dà 10?'),
        ch('Che numero manca: 6 + ? = 10?', ['3', '4', '5', '6'], 1, '6 + 4 = 10: l’amico del 10 di 6 è 4.', 'Da 6 a 10 quanto manca?'),
        ch('Sulla linea dei numeri, che numero viene subito dopo il 5?', ['4', '6', '7', '10'], 1, 'Dopo il 5 c’è il 6: si va avanti di uno.', 'Sulla linea si va avanti uno alla volta.'),
        ch('Hai 6 caramelle e ne prendi altre 4. Quante ne hai?', ['9', '10', '11', '8'], 1, '6 + 4 = 10 caramelle.', 'Prima avevi 6: adesso ne aggiungi 4.'),
        ch('Quanto fa 2 + 7?', ['8', '9', '10', '7'], 1, 'Parto da 7 e aggiungo 2: 8, 9. Il risultato è 9.', 'Parti da 7 e fai due passi in avanti.'),
        ch('Quanto fa 10 − 4?', ['5', '6', '7', '4'], 1, '10 meno 4: tolgo 4 e resta 6.', 'Togliere 4 da 10: conta all’indietro.'),
        ch('Quale numero viene prima del 9?', ['8', '10', '7', '11'], 0, 'Prima del 9 c’è l’8: si va indietro di uno.', 'Indietro di uno dal 9.'),
      ],
    },
    {
      id: 'p-sensi', mid: 'sci', materia: 'Scienze', icon: '👁️', titolo: IT.sensi,
      dal: 'registro 27/11', nota: 'I cinque sensi e l’organo che li usa.',
      items: [
        ch('Con quale organo vediamo?', ['Gli occhi', 'Le orecchie', 'Il naso', 'La lingua'], 0, 'La vista si fa con gli occhi.', 'Pensa a cosa usi per guardare.'),
        ch('Con quale organo sentiamo i suoni?', ['Gli occhi', 'Le orecchie', 'Il naso', 'La pelle'], 1, 'L’udito funziona con le orecchie.', 'I suoni entrano dalle orecchie.'),
        ch('Con quale organo sentiamo gli odori?', ['Il naso', 'La lingua', 'Gli occhi', 'Le orecchie'], 0, 'L’olfatto si fa con il naso.', 'Gli odori si sentono col naso.'),
        ch('Con quale organo riconosciamo i sapori?', ['Il naso', 'La lingua', 'La pelle', 'Gli occhi'], 1, 'Il gusto si sente con la lingua.', 'I sapori si riconoscono in bocca.'),
        ch('Con quale organo sentiamo se una cosa è ruvida?', ['Gli occhi', 'Le orecchie', 'La pelle', 'Il naso'], 2, 'Il tatto sta nella pelle.', 'Ruvido si sente con la pelle.'),
        ch('Quanti sono i sensi?', ['3', '4', '5', '6'], 2, 'I sensi sono cinque: vista, udito, olfatto, gusto e tatto.', 'Conta: vista, udito, olfatto, gusto, tatto.'),
        ch('Quale senso usi per sapere se il gelato è al cioccolato?', ['Il gusto e l’olfatto', 'L’udito', 'Il tatto', 'Nessuno'], 0, 'Il sapore si sente col gusto e l’odore con l’olfatto.', 'Servono due sensi: uno per il sapore, uno per l’odore.'),
        ch('Quale senso usi per ascoltare una canzone?', ['La vista', 'L’udito', 'Il gusto', 'Il tatto'], 1, 'La musica si ascolta con l’udito.', 'Ascoltare è compito dell’udito.'),
        ch('Quale senso ti avverte che l’acqua del mare è fredda?', ['Il tatto', 'La vista', 'L’olfatto', 'Il gusto'], 0, 'La temperatura si sente con la pelle, cioè col tatto.', 'La temperatura la sente la pelle.'),
        ch('Quale organo NON serve per i sensi?', ['Il naso', 'La lingua', 'Il gomito', 'Le orecchie'], 2, 'Il gomito non è un organo di senso.', 'Scorri gli organi: quale non è un organo di senso?'),
      ],
    },
    {
      id: 'p-giorni', mid: 'sto', materia: 'Storia', icon: '📅', titolo: IT.giorni,
      dal: 'registro 23/11', nota: 'I giorni della settimana: cosa è successo prima, cosa succederà.',
      items: [
        ch('Oggi è martedì. Che giorno era ieri?', ['domenica', 'lunedì', 'mercoledì', 'giovedì'], 1, 'Prima di martedì viene lunedì.', 'Indietro di un giorno da martedì.'),
        ch('Oggi è martedì. Che giorno sarà domani?', ['lunedì', 'mercoledì', 'giovedì', 'domenica'], 1, 'Dopo martedì viene mercoledì.', 'Avanti di un giorno da martedì.'),
        ch('Quanti giorni ha la settimana?', ['5', '6', '7', '8'], 2, 'La settimana ha sette giorni.', 'Conta i giorni da lunedì a domenica.'),
        ch('Quale giorno viene dopo il venerdì?', ['giovedì', 'sabato', 'domenica', 'lunedì'], 1, 'Dopo venerdì c’è sabato.', 'Dopo venerdì c’è il giorno senza scuola.'),
        ch('Quale giorno viene prima della domenica?', ['sabato', 'lunedì', 'venerdì', 'martedì'], 0, 'Prima della domenica c’è il sabato.', 'Il sabato viene subito prima della domenica.'),
        ch('Che giorno è oggi se domani è giovedì?', ['martedì', 'mercoledì', 'venerdì', 'sabato'], 1, 'Se domani è giovedì, oggi è mercoledì.', 'Se domani è giovedì, oggi è un giorno prima.'),
        ch('Che giorno è oggi se ieri era lunedì?', ['domenica', 'martedì', 'mercoledì', 'sabato'], 1, 'Se ieri era lunedì, oggi è martedì.', 'Se ieri era lunedì, oggi è un giorno dopo.'),
        ch('Quali giorni vengono prima del mercoledì?', ['lunedì e martedì', 'giovedì e venerdì', 'sabato e domenica', 'nessuno'], 0, 'Prima di mercoledì ci sono lunedì e martedì.', 'Guarda l’ordine della settimana: cosa viene prima di mercoledì?'),
        ch('Quali giorni sono nel fine settimana?', ['lunedì e martedì', 'mercoledì e giovedì', 'sabato e domenica', 'venerdì e lunedì'], 2, 'Il fine settimana è sabato e domenica.', 'Sono i due giorni senza scuola.'),
        ch('Che giorno viene subito dopo la domenica?', ['sabato', 'lunedì', 'venerdì', 'martedì'], 1, 'La settimana ricomincia: dopo domenica viene lunedì.', 'Dopo domenica la settimana ricomincia.'),
      ],
    },
    {
      id: 'p-vocali', mid: 'ita', materia: 'Italiano', icon: '🅰️', titolo: 'Le vocali e le lettere',
      dal: 'registro 22/09-09/10', nota: 'Riconoscere le vocali, le lettere e i suoni iniziali delle parole.',
      items: [
        ch('Quale vocale senti all’inizio di ALBERO?', ['A', 'E', 'I', 'O'], 0, 'ALBERO comincia con la A.', 'Ascolta il primo suono: A.'),
        ch('Quale vocale senti all’inizio di ELEFANTE?', ['A', 'E', 'U', 'O'], 1, 'ELEFANTE comincia con la E.', 'Il primo suono è E, come in ERBA.'),
        ch('Quale vocale senti all’inizio di IMBUTO?', ['I', 'E', 'O', 'U'], 0, 'IMBUTO comincia con la I.', 'Il primo suono è I, come in ISOLA.'),
        ch('Quale vocale senti all’inizio di ONDA?', ['A', 'U', 'O', 'E'], 2, 'ONDA comincia con la O.', 'Il primo suono è O, come in ORSO.'),
        ch('Quale vocale senti all’inizio di UVA?', ['U', 'O', 'I', 'A'], 0, 'UVA comincia con la U.', 'Il primo suono è U, come in UOVO.'),
        ch('Quante sono le vocali?', ['3', '4', '5', '6'], 2, 'Le vocali sono cinque: A, E, I, O, U.', 'Conta le vocali che conosci: A, E, I, O, U.'),
        ch('Quale lettera NON è una vocale?', ['A', 'E', 'M', 'O'], 2, 'La M è una consonante.', 'Scorri le lettere: quale non si canta?'),
        ch('Quale lettera manca in __LBERO per fare ALBERO?', ['A', 'E', 'I', 'O'], 0, 'ALBERO si scrive A-L-B-E-R-O: manca la A.', 'ALBERO: la prima lettera è una vocale, quale?'),
        ch('Quale lettera manca in __LEFANTE per fare ELEFANTE?', ['A', 'E', 'I', 'U'], 1, 'ELEFANTE comincia con E.', 'ELEFANTE comincia con la stessa vocale di ERBA.'),
        ch('Quale parola comincia con la stessa vocale di UVA?', ['ONDA', 'UOVO', 'ALBERO', 'ISOLA'], 1, 'UVA e UOVO cominciano entrambe con la U.', 'UVA comincia con la U: cerca l’altra parola con la U.'),
      ],
    },
    {
      id: 'p-confronti', mid: 'mate', materia: 'Matematica', icon: '⚖️', titolo: 'Maggiore, minore, uguale',
      dal: 'registro 12-13/11', nota: 'Confrontare quantità e numeri con i segni >, < e =.',
      items: [
        ch('Quale segno metti tra 7 e 4?', ['>', '<', '=', '+'], 0, '7 è più grande di 4: si usa >.', 'Il numero più grande vuole il segno aperto verso di sé.'),
        ch('Quale segno metti tra 3 e 3?', ['>', '<', '=', '−'], 2, '3 e 3 sono uguali: si usa =.', 'Se i due numeri sono uguali serve il segno =.'),
        ch('Quale segno metti tra 2 e 9?', ['>', '<', '=', '+'], 1, '2 è più piccolo di 9: si usa <.', 'Il 2 è più piccolo del 9: il segno si apre verso il 9.'),
        ch('5 è maggiore o minore di 8?', ['maggiore', 'minore', 'uguale', 'uguale a 10'], 1, '5 viene prima dell’8: è minore.', ['Sulla linea dei numeri il 5 sta a sinistra dell’8.']),
        ch('Quale numero è il più grande?', ['4', '9', '2', '6'], 1, 'Il 9 è il più grande di tutti.', 'Guarda la cifra: il 9 è la più alta.'),
        ch('Quale numero è il più piccolo?', ['7', '1', '5', '3'], 1, 'L’1 è il più piccolo di tutti.', 'L’1 è il primo numero della linea.'),
        ch('Quale coppia ha i due numeri uguali?', ['4 e 4', '4 e 5', '3 e 4', '5 e 6'], 0, '4 e 4 sono uguali.', 'Cerco due numeri scritti uguali.'),
        ch('Sulla linea dei numeri, il 6 sta a destra o a sinistra del 3?', ['a destra', 'a sinistra', 'sopra', 'sotto'], 0, 'I numeri crescono verso destra: il 6 sta a destra del 3.', 'I numeri crescono verso destra sulla linea.'),
        ch('Quale numero viene subito dopo il 7?', ['6', '8', '9', '10'], 1, 'Dopo il 7 c’è l’8.', 'Avanti di uno dal 7.'),
        ch('Quale gruppo ha più elementi?', ['🍎🍎', '🍎🍎🍎', '🍎', '🍎🍎🍎🍎'], 3, 'Quattro mele sono più di una, due e tre.', 'Conta le mele di ogni gruppo.'),
      ],
    },
    {
      id: 'p-corpo', mid: 'sci', materia: 'Scienze', icon: '🧍', titolo: 'Le parti del corpo',
      dal: 'registro 23/09-25/09', nota: 'Nomi e funzioni delle parti del corpo.',
      items: [
        ch('Con quale parte del corpo afferri una matita?', ['la mano', 'il piede', 'il naso', 'il gomito'], 0, 'Si afferra con la mano.', 'Pensa a cosa usi per prendere le cose.'),
        ch('Quante dita ha una mano?', ['3', '4', '5', '6'], 2, 'Una mano ha cinque dita.', 'Conta le dita di una mano tua.'),
        ch('Con quale parte cammini?', ['i piedi', 'le mani', 'le orecchie', 'i gomiti'], 0, 'Si cammina con i piedi.', 'Per muoverti in piedi usi i piedi.'),
        ch('Che cosa c’è sopra il collo?', ['la testa', 'il ginocchio', 'il piede', 'la mano'], 0, 'La testa sta sopra il collo.', 'Sopra il collo c’è la parte con occhi e bocca.'),
        ch('Con quale parte pieghi il braccio?', ['il gomito', 'il polso', 'la spalla', 'il ginocchio'], 0, 'Il braccio si piega nel gomito: è l’articolazione tra braccio e avambraccio.', 'Guarda il gomito, dove il braccio si piega.'),
        ch('Con quale parte vedi?', ['gli occhi', 'le orecchie', 'il naso', 'la bocca'], 0, 'Si vede con gli occhi.', 'Per vedere servono gli occhi.'),
        ch('Con quale parte ascolti?', ['le orecchie', 'gli occhi', 'i denti', 'le ginocchia'], 0, 'Si ascolta con le orecchie.', 'Le orecchie servono per ascoltare.'),
        ch('Quante gambe ha una persona?', ['1', '2', '3', '4'], 1, 'Una persona ha due gambe.', 'Due, come i piedi.'),
        ch('Con quale parte annusi?', ['il naso', 'la lingua', 'il mento', 'la fronte'], 0, 'Si annusa con il naso.', 'Gli odori arrivano dal naso.'),
        ch('Con quale parte mastichi?', ['la bocca e i denti', 'il naso', 'le orecchie', 'i capelli'], 0, 'Si mastica con la bocca e i denti.', 'I denti stanno in bocca.'),
      ],
    },
    {
      id: 'p-primadopo', mid: 'sto', materia: 'Storia', icon: '⏳', titolo: 'Prima, dopo, infine',
      dal: 'registro 25/09-30/10', nota: 'Ordinare le azioni nel tempo: prima, dopo, infine.',
      items: [
        ch('Per vestirti, cosa metti prima?', ['i calzini', 'le scarpe', 'la giacca', 'lo zaino'], 0, 'I calzini vengono prima delle scarpe.', 'Calzini e scarpe: cosa va a contatto col piede?'),
        ch('Per disegnare, cosa prendi prima?', ['il foglio', 'il colore', 'il temperino', 'la gomma'], 0, 'Prima serve il foglio, poi il colore.', 'Senza foglio dove disegni?'),
        ch('La mattina viene prima o dopo la sera?', ['prima', 'dopo', 'nello stesso momento', 'mai'], 0, 'La mattina viene prima della sera.', 'La giornata comincia la mattina.'),
        ch('A scuola, cosa viene dopo il pranzo?', ['la ricreazione', 'l’ingresso', 'la sveglia', 'la nanna'], 0, 'In mensa si pranza, poi si fa la ricreazione.', 'Dopo il pranzo si gioca un po’.'),
        ch('Prima di dormire ci si lava i denti. Cosa viene dopo?', ['dormire', 'giocare', 'mangiare', 'vestirsi'], 0, 'Dopo i denti si va a dormire.', 'Dopo i denti si va a letto.'),
        ch('La cena viene prima o dopo il sonno?', ['prima', 'dopo', 'mai', 'insieme'], 0, 'Prima si cena, poi si dorme.', 'Prima si mangia, poi si dorme.'),
        ch('Nel calendario, ieri viene prima o dopo oggi?', ['prima', 'dopo', 'nello stesso momento', 'mai'], 0, 'Ieri è già passato: viene prima.', 'Ieri è già passato.'),
        ch('Se la storia è: mi alzo, faccio colazione, vado a scuola, che cosa viene per primo?', ['mi alzo', 'la colazione', 'la scuola', 'il ritorno'], 0, 'Ci si alza prima di tutto.', 'Guarda l’ordine: alzarsi, colazione, scuola.'),
        ch('In una fila, chi sta per ultimo?', ['l’ultimo della fila', 'il primo della fila', 'il secondo', 'nessuno'], 0, '«Infine» vuol dire per ultimo.', '«Infine» vuol dire alla fine della fila.'),
        ch('Riordinare una storia serve a…', ['capire l’ordine degli avvenimenti', 'scegliere i colori', 'contare le parole', 'disegnare meglio'], 0, 'Pensare all’ordine aiuta a raccontare bene.', 'Pensa a cosa serve mettere le cose in ordine.'),
      ],
    },
    {
      id: 'p-topologici', mid: 'geo', materia: 'Geografia', icon: '🧭', titolo: 'Sopra, sotto, destra e sinistra',
      dal: 'registro 16/09-14/10', nota: 'Indicatori di posizione: sopra, sotto, davanti, dietro, destra, sinistra.',
      items: [
        ch('Il cielo è sopra o sotto la testa?', ['sopra', 'sotto', 'davanti', 'dietro'], 0, 'Il cielo sta sopra di noi.', 'Il cielo è in alto.'),
        ch('I piedi sono sopra o sotto le ginocchia?', ['sotto', 'sopra', 'davanti', 'dietro'], 0, 'I piedi stanno sotto le ginocchia.', 'Ginocchia sopra, piedi sotto.'),
        ch('Se la palla è posata sul tavolo, dov’è la palla?', ['sopra il tavolo', 'sotto il tavolo', 'dietro il tavolo', 'dentro il tavolo'], 0, 'Posata sul tavolo vuol dire sopra.', '«Sul» vuol dire appoggiata sopra.'),
        ch('Dove nuota il pesce?', ['nell’acqua', 'sopra l’acqua', 'dietro l’acqua', 'accanto al cielo'], 0, 'Il pesce sta dentro l’acqua.', 'Il pesce vive dentro l’acqua.'),
        ch('Dove vola l’uccello?', ['sopra gli alberi', 'sotto gli alberi', 'dentro gli alberi', 'dietro la terra'], 0, 'Gli uccelli volano in alto.', 'Gli uccelli stanno in alto.'),
        ch('Dove sta il tappeto?', ['sotto i piedi', 'sopra la testa', 'dietro la schiena', 'dentro la tasca'], 0, 'Il tappeto sta sotto i piedi.', 'Il tappeto si calpesta: sta sotto.'),
        ch('La punta sta davanti o dietro alla matita?', ['davanti', 'dietro', 'sotto', 'sopra'], 0, 'La punta è davanti, dove si scrive.', 'La punta è la parte davanti della matita.'),
        ch('Dove sta il sole?', ['in alto nel cielo', 'sotto la terra', 'dentro il mare', 'dietro la luna'], 0, 'Il sole è in alto nel cielo.', 'Il sole sta in alto.'),
        ch('Se sei davanti alla porta, dove hai la porta?', ['davanti', 'dietro', 'sopra', 'sotto'], 0, 'Chi è davanti alla porta ha la porta davanti.', '«Davanti alla porta»: la porta è davanti a te.'),
        ch('La coda è davanti o dietro al cane?', ['dietro', 'davanti', 'sopra', 'sotto'], 0, 'La coda sta dietro al cane.', 'La coda sta dalla parte opposta alla testa.'),
      ],
    },
    {
      id: 'p-inglese', mid: 'ing', materia: 'Inglese', icon: '🇬🇧', titolo: 'Saluti e colori',
      dal: 'registro 24/09-12/11', nota: 'Saluti, cortesie e colori in inglese (con la pronuncia letta ad alta voce).',
      items: [
        ch('Come si dice «ciao» in inglese?', ['Hello', 'Grazie', 'Scusa', 'Prego'], 0, 'Hello vuol dire ciao.', 'Si usa quando incontri qualcuno.'),
        ch('Come si dice «grazie» in inglese?', ['Thank you', 'Hello', 'Please', 'Goodbye'], 0, 'Thank you vuol dire grazie.', 'È una parola di cortesia.'),
        ch('What colour is the sky?', ['Blue', 'Red', 'Green', 'Black'], 0, 'Il cielo è blu: blue.', 'Guarda in alto in una giornata serena.'),
        ch('What colour is the grass?', ['Green', 'Pink', 'White', 'Brown'], 0, 'L’erba è verde: green.', 'È il colore delle foglie d’erba.'),
        ch('Come si dice «rosso»?', ['Red', 'Blue', 'Yellow', 'Grey'], 0, 'Red vuol dire rosso.', 'È il colore del pomodoro.'),
        ch('Come si dice «giallo»?', ['Yellow', 'Purple', 'Orange', 'Green'], 0, 'Yellow vuol dire giallo.', 'È il colore del limone.'),
        ch('«Good morning» vuol dire…', ['buongiorno', 'buonanotte', 'arrivederci', 'per favore'], 0, 'Good morning si dice al mattino: buongiorno.', 'Morning vuol dire mattina.'),
        ch('«Good night» vuol dire…', ['buonanotte', 'buongiorno', 'ciao', 'grazie'], 0, 'Good night si dice la sera: buonanotte.', 'Night vuol dire notte.'),
        ch('Che colore è «white»?', ['bianco', 'nero', 'rosso', 'verde'], 0, 'White vuol dire bianco.', 'È il colore della neve.'),
        ch('«Bye bye» vuol dire…', ['arrivederci', 'buongiorno', 'grazie', 'scusa'], 0, 'Bye bye si dice quando si va via: arrivederci.', 'Si dice quando saluti andando via.'),
      ],
    },
  ];

  // -------------------------------------------------------------- QUARTA ---
  const B = {
    frazioni: 'Frazioni equivalenti, proprie e improprie',
    possessivi: 'Gli aggettivi possessivi',
    sumeri: 'I Sumeri',
    acqua: 'Il ciclo dell’acqua',
    reticolo: 'Il reticolo geografico',
  };

  const QUARTA = [...(SN.quarta || []).map((u) => Object.assign({ _generata: true }, u)),
    {
      id: 'b-frazioni', mid: 'mate', materia: 'Matematica', icon: '➗', titolo: B.frazioni,
      dal: 'registro 26-27/11', nota: 'Frazioni complementari, equivalenti, proprie, improprie e apparenti.',
      pagina: '58-64',
      items: [
        ch('Quand’è che una frazione è propria?', ['Il numeratore è minore del denominatore', 'Il numeratore è maggiore', 'I due numeri sono uguali', 'Il denominatore è 1'], 0, 'In una frazione propria il numeratore è più piccolo del denominatore: vale meno di 1.', 'Una frazione propria vale meno di 1.'),
        ch('La frazione 7/3 come si chiama?', ['propria', 'impropria', 'apparente', 'intera'], 1, '7 è maggiore di 3, quindi vale più di 1: è impropria.', 'Confronta 7 e 3: vale più o meno di 1?'),
        ch('Perché 8/4 è una frazione apparente?', ['Perché 8 è dispari', 'Perché 4 sta esattamente 2 volte in 8', 'Perché i numeri sono uguali', 'Perché vale meno di 1'], 1, '8 : 4 = 2, un numero intero: la frazione è apparente.', 'Quante volte il 4 sta nell’8?'),
        ch('Quale frazione è equivalente a 1/2?', ['2/4', '1/3', '2/3', '3/4'], 0, 'Moltiplico numeratore e denominatore per 2: 1/2 = 2/4.', ['Moltiplica per lo stesso numero sopra e sotto.', 'Moltiplica sopra e sotto per lo stesso numero.']),
        ch('Quale frazione NON è equivalente a 2/3?', ['4/6', '6/9', '8/12', '3/4'], 3, '2/3 = 0,666… mentre 3/4 = 0,75: 3/4 non è equivalente.', 'Calcola il valore: 2/3 e 3/4 non sono uguali.'),
        nu('Completa: 3/4 = ?/8', 6, '4 × 2 = 8, quindi moltiplico anche 3 per 2: 3/4 = 6/8.', ['Il denominatore è raddoppiato: fai lo stesso col numeratore.', 'Il denominatore è passato da 4 a 8: per quanto hai moltiplicato?']),
        nu('Completa: 2/5 = ?/15', 6, '5 × 3 = 15, quindi 2 × 3 = 6: 2/5 = 6/15.', ['Da 5 a 15 il denominatore è triplicato.', 'Da 5 a 15: per quanto hai moltiplicato?']),
        ch('Qual è la frazione complementare di 3/7 rispetto all’intero?', ['4/7', '3/4', '7/3', '1/7'], 0, '7/7 − 3/7 = 4/7: le due parti insieme formano l’intero.', 'L’intero è 7/7: togli 3/7.'),
        nu('Un intero è diviso in 6 parti uguali. Ne ho già 4: quante parti mancano per completarlo?', 2, '6 − 4 = 2: mancano 2 sesti.', 'L’intero è 6 parti: quante ne hai già?'),
        ch('Quale frazione vale più di 1?', ['3/5', '1/5', '4/5', '5/4'], 3, '5/4 ha il numeratore maggiore del denominatore: vale più di 1.', 'Per valere più di 1 il numero sopra deve essere più grande.'),
        nu('Quante parti da 1/6 servono per formare un intero?', 6, 'Servono 6 sesti: 6 × 1/6 = 1.', 'Un intero si forma con tante parti quante ne indica il denominatore.'),
      ],
    },
    {
      id: 'b-possessivi', mid: 'ita', materia: 'Italiano', icon: '📝', titolo: B.possessivi,
      dal: 'registro 26/11', nota: 'Aggettivi possessivi: forma, concordanza, uso corretto.',
      items: [
        ch('Quale di queste parole è un aggettivo possessivo?', ['mio', 'bello', 'questo', 'grande'], 0, '«Mio» dice a chi appartiene la cosa: è possessivo.', 'Il possessivo dice a chi appartiene una cosa.'),
        ch('Scegli la forma giusta: «___ zaino è nuovo».', ['Il mio', 'La mia', 'Le mie', 'I miei'], 0, 'ZAINO è maschile singolare: «il mio zaino».', 'ZAINO è maschile singolare.'),
        ch('Scegli la forma giusta: «___ scarpe sono rosse».', ['Il mio', 'La mia', 'Le mie', 'Lo mio'], 2, 'SCARPE è femminile plurale: «le mie scarpe».', 'SCARPE è femminile plurale.'),
        ch('Scegli la forma giusta: «___ quaderni sono sul banco».', ['I miei', 'Il mio', 'Le mie', 'La mia'], 0, 'QUADERNI è maschile plurale: «i miei quaderni».', 'QUADERNI è maschile plurale.'),
        ch('Con quale nome sta bene «la tua»?', ['libro', 'penna', 'banchi', 'astucci'], 1, 'PENNA è femminile singolare, come «la tua».', '«La tua» vuole un nome femminile singolare.'),
        ch('Quale aggettivo possessivo corrisponde a «di noi»?', ['vostro', 'nostro', 'loro', 'suo'], 1, '«Nostro» indica ciò che appartiene a noi.', '«Di noi» → nostro.'),
        ch('Quale aggettivo possessivo corrisponde a «di voi»?', ['nostro', 'vostro', 'loro', 'mio'], 1, '«Vostro» indica ciò che appartiene a voi.', '«Di voi» → vostro.'),
        ch('«Loro» davanti a un nome resta uguale?', ['Sì, non cambia mai', 'No, cambia con il genere', 'Sì, ma solo al plurale', 'No, diventa «lori»'], 0, '«Loro» è invariabile: «i loro libri», «le loro penne».', '«Loro» non cambia mai forma.'),
        ch('Qual è la forma corretta?', ['Il suo amica', 'La sua amica', 'Le sue amica', 'Lo suo amica'], 1, 'AMICA è femminile singolare: «la sua amica».', 'AMICA è femminile singolare.'),
        ch('In «Ho perso il mio diario», quale parola è l’aggettivo possessivo?', ['perso', 'il', 'mio', 'diario'], 2, '«Mio» dice di chi è il diario.', 'Cerco la parola che indica il proprietario.'),
        ch('Quale frase è corretta?', ['I miei compagni sono simpatici', 'I mia compagni sono simpatici', 'Le miei compagni sono simpatici', 'Il miei compagni sono simpatici'], 0, 'COMPAGNI è maschile plurale: «i miei».', 'COMPAGNI è maschile plurale.'),
      ],
    },
    {
      id: 'b-sumeri', mid: 'sto', materia: 'Storia', icon: '🏺', titolo: B.sumeri,
      dal: 'registro 25/11', nota: 'I Sumeri: territorio, città-stato, scrittura, religione.',
      pagina: '16-28',
      items: [
        ch('In quale territorio si stabilirono i Sumeri?', ['Valle del Nilo', 'Mesopotamia, tra Tigri ed Eufrate', 'Penisola italica', 'Valle dell’Indo'], 1, 'I Sumeri vissero in Mesopotamia, la terra «tra i fiumi».', 'Mesopotamia vuol dire «tra i fiumi».'),
        ch('Che cos’erano le città-stato sumere?', ['Villaggi senza difese', 'Città con mura, leggi e un proprio re', 'Accampamenti nomadi', 'Templi isolati'], 1, 'Ogni città-stato era indipendente, con mura, leggi e un re.', 'Ognuna aveva le sue mura e il suo re.'),
        ch('Come si chiama la scrittura inventata dai Sumeri?', ['geroglifica', 'cuneiforme', 'alfabetica', 'pittografica'], 1, 'La scrittura sumera è cuneiforme: segni a forma di cuneo.', 'I segni avevano forma di cuneo.'),
        ch('Su che cosa scrivevano i Sumeri?', ['Papiro', 'Tavolette di argilla', 'Pergamena', 'Carta'], 1, 'Incisero i segni su tavolette di argilla, poi cotte.', 'Non usavano la carta: era argilla.'),
        ch('Che cos’era la ziqqurat?', ['Un palazzo del re', 'Un grande tempio a terrazze', 'Una porta della città', 'Un canale'], 1, 'La ziqqurat era il tempio a terrazze, dedicato agli dèi.', 'Era un tempio a terrazze.'),
        ch('Quale invenzione è dei Sumeri?', ['La ruota', 'La stampa', 'La bussola', 'Il motore'], 0, 'I Sumeri inventarono la ruota, insieme all’aratro.', 'Pensa a cosa serve per far muovere un carro.'),
        ch('Perché i Sumeri ebbero bisogno della scrittura?', ['Per scrivere poesie', 'Per contare merci e registrare scambi', 'Per disegnare mappe', 'Per scrivere leggi solo religiose'], 1, 'Serviva a registrare raccolti, merci e scambi: era contabilità.', 'Serviva a contare le merci.'),
        ch('Quale funzione aveva il re-sacerdote?', ['Guidava l’esercito e presiedeva i riti', 'Coltivava i campi', 'Insegnava a scuola', 'Costruiva canali'], 0, 'Era capo della città-stato: comandava l’esercito e guidava i riti.', 'Comandava l’esercito e guidava i riti.'),
        ch('Perché le città-stato avevano le mura?', ['Per il decoro', 'Per difendersi dalle altre città', 'Per ripararsi dal vento', 'Per chiudere il mercato'], 1, 'Le città-stato erano rivali: le mura servivano a difendersi.', 'Le città erano rivali tra loro.'),
        ch('Che cosa coltivavano i Sumeri grazie ai canali?', ['orzo e datteri', 'riso e tè', 'patate e mais', 'ulivi e vite'], 0, 'Con l’irrigazione coltivarono orzo, grano e datteri.', 'Con i canali irrigavano i campi.'),
        ch('Quale fra queste è una divinità sumera?', ['Enlil, dio dell’aria', 'Zeus', 'Giove', 'Ra'], 0, 'Enlil era una delle divinità sumere: i Sumeri erano politeisti.', 'I Sumeri adoravano molti dèi.'),
      ],
    },
    {
      id: 'b-acqua', mid: 'sci', materia: 'Scienze', icon: '💧', titolo: B.acqua,
      dal: 'registro 16-23/11', nota: 'Proprietà dell’acqua e ciclo dell’acqua.',
      pagina: '24-28',
      items: [
        ch('Quali sono i tre stati dell’acqua?', ['solido, liquido, aeriforme', 'caldo, freddo, tiepido', 'dolce, salata, sporca', 'pioggia, neve, ghiaccio'], 0, 'L’acqua può essere solida, liquida o aeriforme.', 'Solido, liquido, aeriforme.'),
        ch('Come si chiama il passaggio da liquido ad aeriforme?', ['fusione', 'evaporazione', 'condensazione', 'solidificazione'], 1, 'Scaldandosi, l’acqua evapora e diventa vapore.', 'Da liquido a vapore: è l’evaporazione.'),
        ch('Come si chiama il passaggio da vapore a liquido?', ['condensazione', 'evaporazione', 'fusione', 'ebollizione'], 0, 'Raffreddandosi, il vapore condensa in gocce.', 'Da vapore a liquido: è la condensazione.'),
        ch('A che temperatura bolle l’acqua?', ['0 °C', '50 °C', '100 °C', '200 °C'], 2, 'L’acqua bolle a 100 °C, al livello del mare.', 'Bolle a 100 °C.'),
        ch('A che temperatura congela l’acqua?', ['10 °C', '0 °C', '−10 °C', '100 °C'], 1, 'L’acqua congela a 0 °C.', 'Congela a 0 °C.'),
        ch('Che cosa alimenta l’evaporazione nel ciclo dell’acqua?', ['Il vento', 'Il calore del Sole', 'La pioggia', 'Le nuvole'], 1, 'Il Sole riscalda l’acqua di mari e fiumi e la fa evaporare.', 'È il calore del Sole.'),
        ch('Dove finisce il vapore che sale?', ['Nel sottosuolo', 'Nelle nuvole', 'Nei laghi', 'Nelle piante'], 1, 'Il vapore sale, condensa e forma le nuvole.', 'Il vapore sale e forma le nuvole.'),
        ch('Che cos’è la falda acquifera?', ['Un tipo di nuvola', 'Acqua raccolta sotto terra', 'Un canale', 'La pioggia ghiacciata'], 1, 'L’acqua che filtra nel terreno si raccoglie in falde sotterranee.', 'È acqua raccolta sottoterra.'),
        ch('Perché l’acqua del mare è salata e quella del fiume dolce?', ['Per caso', 'Il mare raccoglie i sali dei terreni e dei fiumi', 'Il mare è più profondo', 'Il fiume è più freddo'], 1, 'I fiumi portano sali al mare, dove restano: l’acqua evapora, il sale no.', 'Sono i fiumi a portare i sali al mare.'),
        ch('Che cos’è la capillarità?', ['La risalita dell’acqua in tubi sottili', 'Il ghiaccio che si scioglie', 'Il vapore che sale', 'L’acqua che bolle'], 0, 'L’acqua risale in spazi stretti, come i vasi delle piante.', 'L’acqua risale in tubi sottili.'),
        ch('Quale proprietà permette a un insetto di camminare sull’acqua?', ['La capillarità', 'La tensione superficiale', 'L’evaporazione', 'La condensazione'], 1, 'La superficie dell’acqua forma una pellicola: è la tensione superficiale.', 'In superficie l’acqua forma una pellicola.'),
        ch('Come si chiama l’insieme dei passaggi dell’acqua in natura?', ['ciclo dell’acqua', 'catena alimentare', 'ciclo del carbonio', 'erosione'], 0, 'Evaporazione, condensazione e precipitazioni formano il ciclo dell’acqua.', 'Evaporazione, condensazione, pioggia: è un ciclo.'),
      ],
    },
    {
      id: 'b-reticolo', mid: 'geo', materia: 'Geografia', icon: '🧭', titolo: B.reticolo,
      dal: 'registro 24-25/11', nota: 'Reticolo geografico, meridiani, paralleli, orientamento.',
      pagina: '18',
      items: [
        ch('Che cosa sono i paralleli?', ['Linee orizzontali immaginarie', 'Linee verticali immaginarie', 'Fiumi dell’Equatore', 'Confini degli Stati'], 0, 'I paralleli sono linee orizzontali immaginarie, parallele all’Equatore.', 'Sono orizzontali, come l’Equatore.'),
        ch('Che cosa sono i meridiani?', ['Linee orizzontali', 'Linee verticali che uniscono i Poli', 'Cerchi dell’Equatore', 'Misure del tempo'], 1, 'I meridiani vanno da un Polo all’altro.', 'Vanno da un Polo all’altro.'),
        ch('Come si chiama il parallelo più importante?', ['Tropico del Cancro', 'Equatore', 'Meridiano di Greenwich', 'Circolo polare'], 1, 'L’Equatore divide la Terra in due emisferi.', 'Divide la Terra in due emisferi.'),
        ch('A che cosa serve il reticolo geografico?', ['A trovare un punto con due coordinate', 'A misurare le temperature', 'A contare gli abitanti', 'A disegnare i confini'], 0, 'Latitudine e longitudine indicano un punto esatto.', 'Con due coordinate si indica un punto.'),
        ch('Che cosa misura la latitudine?', ['La distanza dall’Equatore', 'La distanza dal meridiano di Greenwich', 'L’altezza sul mare', 'La temperatura'], 0, 'La latitudine misura la distanza dall’Equatore, in gradi.', 'Si misura dall’Equatore.'),
        ch('Che cosa misura la longitudine?', ['La distanza dall’Equatore', 'La distanza dal meridiano di Greenwich', 'La profondità dei mari', 'La velocità del vento'], 1, 'La longitudine misura la distanza dal meridiano di riferimento.', 'Si misura dal meridiano di Greenwich.'),
        ch('Con che cosa si indica l’orientamento sulla carta?', ['La rosa dei venti', 'Il reticolo', 'La scala', 'La legenda'], 0, 'La rosa dei venti mostra i punti cardinali.', 'Mostra i punti cardinali.'),
        ch('Quali sono i punti cardinali?', ['Nord, Sud, Est, Ovest', 'Alto, basso, destra, sinistra', 'Mar, monte, piano, valle', 'Caldo, freddo, secco, umido'], 0, 'I quattro punti cardinali sono Nord, Sud, Est, Ovest.', 'Nord, Sud, Est, Ovest.'),
        ch('Se sei rivolto a Nord, che punto cardinale hai alle spalle?', ['Est', 'Ovest', 'Sud', 'Nord'], 2, 'Chi guarda a Nord ha il Sud alle spalle.', 'Chi guarda a Nord ha il Sud dietro.'),
        ch('A che cosa serve la scala di una carta?', ['A conoscere i colori', 'A calcolare le distanze reali', 'A trovare il Nord', 'A leggere le coordinate'], 1, 'La scala dice quante volte la realtà è rimpicciolita.', 'Dice quante volte la realtà è rimpicciolita.'),
        ch('La legenda di una carta serve a…', ['capire il significato dei simboli', 'misurare le distanze', 'trovare i meridiani', 'orientarsi col Sole'], 0, 'La legenda spiega cosa significano i simboli usati.', 'Spiega il significato dei simboli.'),
      ],
    },
    {
      id: 'b-ortografia', mid: 'ita', materia: 'Italiano', icon: '✏️', titolo: 'CU, QU, CQU, GLI e GN',
      dal: 'registro 05-08/10', nota: 'Particolarità ortografiche: CU/QU/CQU, digrammi GLI e GN.',
      items: [
        ch('Quale grafia è giusta per SCUOLA?', ['scuola', 'squola', 'scquola', 'skuola'], 0, 'Si scrive SCUOLA con CU, come CUORE.', 'CU come in CUORE: cerca la grafia con CU.'),
        ch('Quale grafia è giusta per ACQUA?', ['acqua', 'acua', 'aqua', 'acquua'], 0, 'ACQUA vuole CQU: è la grafia corretta.', 'ACQUA vuole la doppia C.'),
        ch('In quale parola si usa CQU?', ['acqua', 'quadro', 'cuore', 'scudo'], 0, 'ACQUA è l’unica con CQU.', 'Solo una parola ha CQU: pensa a quella da bere.'),
        ch('Quale parola contiene GN?', ['gnomo', 'globo', 'lume', 'nido'], 0, 'GNOMO ha il digramma GN.', 'Cerca il digramma GN, come in GNOMO.'),
        ch('Quale parola contiene GLI?', ['aglio', 'angolo', 'ago', 'gola'], 0, 'AGLIO ha il digramma GLI.', 'Cerca il digramma GLI, come in AGLIO.'),
        ch('Quale parola NON contiene GN?', ['ragno', 'gnomo', 'bagno', 'globo'], 3, 'GLOBO ha GL, non GN.', 'Tre parole hanno GN, una no.'),
        ch('Quale parola NON contiene CU?', ['cuore', 'scuola', 'quaderno', 'cubo'], 2, 'QUADERNO ha QU, non CU.', 'Tre parole hanno CU, una ha QU.'),
        ch('Scegli la grafia giusta: «il ___ » (dove ci si lava).', ['bagno', 'bagnio', 'bagno con GN', 'bagno con la I'], 0, 'Si scrive BAGNO con il digramma GN: la G e la N stanno insieme e non c’è nessuna I.', 'BAGNO ha due lettere speciali vicine: G e N.'),
        ch('Completa: a__a (da bere).', ['cqu', 'cu', 'qu', 'cq'], 0, 'ACQUA vuole CQU, con la doppia C.', 'ACQUA: due C.'),
        ch('Completa: fo__ (della pianta).', ['glie', 'gli', 'lie', 'gl'], 0, 'FOGLIE: dopo il gruppo GLI va la E; la I non si pronuncia ma fa parte di GLI.', 'FOGLIE: GLI più E, e la I non si sente.'),
      ],
    },
    {
      id: 'b-migliaia', mid: 'mate', materia: 'Matematica', icon: '🔢', titolo: 'Il periodo delle migliaia',
      dal: 'registro 29/09-01/10', nota: 'Lettura, scrittura e valore posizionale dei numeri oltre il mille.',
      pagina: '16-18',
      items: [
        ch('Che cosa separa le migliaia dalle unità?', ['un punto', 'una virgola', 'uno spazio', 'nulla'], 0, 'Il punto separa i periodi: 12.345.', 'Nel numero 12.345 c’è un segno che divide i gruppi.'),
        nu('Quante unità di migliaia ci sono in 12.345?', 12, 'Il periodo delle migliaia è 12: le migliaia sono 12.', ['Guarda il gruppo prima del punto.']),
        nu('Qual è il valore del 3 in 3.400?', 3000, 'Il 3 è nel posto delle migliaia: vale 3.000.', ['Il posto dice il valore: qui il 3 sono migliaia.']),
        nu('Scrivi in cifre: quattromiladue.', 4002, 'Quattromila + due = 4.002.', ['Migliaia 4, unità 2, e il posto delle centinaia resta vuoto.']),
        ch('Quale numero è maggiore: 9.999 o 10.000?', ['10.000', '9.999', 'sono uguali', 'non si può sapere'], 0, '10.000 ha una cifra in più: è maggiore.', 'Conta le cifre: 10.000 ne ha una in più.'),
        nu('Scrivi in cifre: ventimila.', 20000, 'Ventimila = 20.000.', ['Venti migliaia, con tre zeri dopo.']),
        nu('In 45.000, quante migliaia ci sono?', 45, 'Il periodo delle migliaia è 45.', ['Leggi solo il gruppo prima del punto.']),
        ch('Quale numero viene subito dopo 9.999?', ['10.000', '9.998', '9.999', '100.000'], 0, 'Dopo 9.999 si passa al periodo successivo: 10.000.', 'Dopo il 9.999 finisce il periodo delle migliaia.'),
        nu('Scomponi 5.207: quante migliaia?', 5, '5.207 ha 5 migliaia, 2 centinaia, 0 decine, 7 unità.', ['Le migliaia sono la prima cifra a sinistra.']),
        ch('Come si legge 12.345?', ['dodicimilatrecentoquarantacinque', 'dodicitremilaquarantacinque', 'centoventitremilaquarantacinque', 'dodicimilatrequarantacinque'], 0, 'Prima le migliaia (dodicimila), poi centinaia e decine.', 'Prima le migliaia, poi il resto.'),
      ],
    },
    {
      id: 'b-fonti', mid: 'sto', materia: 'Storia', icon: '📜', titolo: 'Le fonti storiche',
      dal: 'registro 30/09', nota: 'Fonti scritte, materiali, orali e iconografiche; il lavoro dello storico.',
      pagina: '8',
      items: [
        ch('Che cos’è una fonte storica?', ['tutto ciò che ci informa sul passato', 'un racconto inventato', 'un oggetto moderno', 'un’opinione'], 0, 'Fonte è ogni traccia che aiuta a conoscere il passato.', 'Fonte è tutto ciò che lascia una traccia del passato.'),
        ch('Qual è una fonte scritta?', ['una lettera antica', 'un vaso', 'una fotografia', 'un fossile'], 0, 'La lettera è scritta: è una fonte scritta.', 'Scritta vuol dire con parole scritte.'),
        ch('Qual è una fonte materiale?', ['un elmo', 'un diario', 'una leggenda', 'una cronaca'], 0, 'L’elmo è un oggetto: è fonte materiale.', 'Materiale vuol dire un oggetto.'),
        ch('Che cosa sono le fonti orali?', ['racconti e leggende tramandati a voce', 'gli scritti dei notai', 'gli attrezzi agricoli', 'le fotografie'], 0, 'Le fonti orali si trasmettono parlando.', 'Orale vuol dire a voce.'),
        ch('Che cosa sono le fonti iconografiche?', ['immagini e disegni', 'testi scritti', 'strumenti di lavoro', 'canti popolari'], 0, 'Le immagini sono fonti iconografiche.', 'Iconografica viene da «immagine».'),
        ch('Che cosa fa lo storico con le fonti?', ['le cerca, le studia e le confronta', 'le inventa', 'le vende', 'le dimentica'], 0, 'Lo storico raccoglie e confronta le fonti.', 'Lo storico non inventa: cerca, studia, confronta.'),
        ch('Un fossile è una fonte…', ['materiale', 'scritta', 'orale', 'iconografica'], 0, 'Il fossile è un resto materiale.', 'Il fossile è un resto, quindi materiale.'),
        ch('Perché lo storico confronta più fonti?', ['per controllare che dicano lo stesso', 'per scrivere più veloce', 'per fare collezione', 'perché è obbligatorio'], 0, 'Il confronto rende più attendibile la ricostruzione.', 'Due fonti che dicono lo stesso rendono più sicura la ricostruzione.'),
        ch('Una fonte falsa si chiama…', ['falso storico', 'fonte orale', 'fonte scritta', 'documento'], 0, 'Quando è inventata si parla di falso storico.', 'Quando un documento è inventato si chiama falso.'),
        ch('Datare una fonte vuol dire…', ['stabilire a che periodo appartiene', 'darle un nome', 'colorarla', 'copiarla'], 0, 'La data colloca la fonte nel tempo.', 'Datare vuol dire collocare nel tempo.'),
      ],
    },
    {
      id: 'b-stati', mid: 'sci', materia: 'Scienze', icon: '🧊', titolo: 'Gli stati della materia',
      dal: 'registro 12/10', nota: 'Solido, liquido, aeriforme e i passaggi di stato.',
      pagina: '18',
      items: [
        ch('Un solido ha forma…', ['propria', 'del recipiente', 'che riempie lo spazio', 'senza forma'], 0, 'Un solido tiene la propria forma.', 'Il solido non cambia forma da solo.'),
        ch('Un liquido prende la forma…', ['del recipiente', 'che vuole', 'della sua molecola', 'del solido vicino'], 0, 'Il liquido prende la forma del recipiente.', 'Il liquido si adatta al contenitore.'),
        ch('Un aeriforme…', ['riempie tutto lo spazio disponibile', 'resta sul fondo', 'ha forma propria', 'non è materia'], 0, 'Il gas si espande e occupa lo spazio.', 'Il gas occupa tutto lo spazio.'),
        ch('Il ghiaccio è materia…', ['solida', 'liquida', 'aeriforme', 'luminosa'], 0, 'Il ghiaccio è acqua allo stato solido.', 'Il ghiaccio è acqua dura.'),
        ch('Il vapore acqueo è…', ['aeriforme', 'liquido', 'solido', 'solido e liquido'], 0, 'Il vapore è acqua aeriforme.', 'Il vapore è come l’aria.'),
        ch('Come si chiama il passaggio da solido a liquido?', ['fusione', 'solidificazione', 'evaporazione', 'condensazione'], 0, 'Il ghiaccio che si scioglie fonde.', 'Il ghiaccio che si scioglie: è la fusione.'),
        ch('Come si chiama il passaggio da liquido a solido?', ['solidificazione', 'fusione', 'ebollizione', 'condensazione'], 0, 'L’acqua che gela solidifica.', 'L’acqua che gela: è la solidificazione.'),
        ch('Le molecole di un solido sono…', ['vicine e ordinate', 'lontane e disordinate', 'in fuga', 'assenti'], 0, 'Nel solido le molecole sono legate tra loro.', 'Nel solido le molecole stanno strette.'),
        ch('Riscaldando molto un solido…', ['fonde', 'solidifica', 'condensa', 'sparisce'], 0, 'Il calore fa fondere i solidi.', 'Il calore fa sciogliere.'),
        ch('Che cosa rende l’acqua una sostanza particolare?', ['si trova nei tre stati', 'non ha molecole', 'non congela mai', 'non evapora mai'], 0, 'L’acqua è l’unica sostanza comune presente nei tre stati.', 'Pensa a quante volte hai visto l’acqua in forme diverse.'),
      ],
    },
    {
      id: 'b-orientamento', mid: 'geo', materia: 'Geografia', icon: '🧭', titolo: 'Orientarsi: punti cardinali e bussola',
      dal: 'registro 13/10', nota: 'Punti cardinali, bussola, orientamento con il Sole e le stelle.',
      pagina: '10-11',
      items: [
        ch('Quali sono i punti cardinali?', ['Nord, Sud, Est, Ovest', 'alto, basso, destra, sinistra', 'mare, monte, piano, valle', 'caldo, freddo, secco, umido'], 0, 'I punti cardinali sono quattro: N, S, E, O.', 'Sono quattro, in croce.'),
        ch('La bussola indica sempre…', ['il Nord', 'il Sud', 'l’Est', 'il cammino più corto'], 0, 'L’ago calamitato della bussola punta al Nord.', 'L’ago calamitato cerca sempre lo stesso punto.'),
        ch('Se guardi a Nord, dove hai l’Est?', ['alla tua destra', 'alla tua sinistra', 'dietro', 'sopra la testa'], 0, 'Con il Nord davanti, l’Est è a destra.', 'Con il Nord davanti, la destra è l’Est.'),
        ch('Il Sole sorge…', ['a Est', 'a Ovest', 'a Nord', 'a Sud'], 0, 'Il Sole sorge a Est.', 'Il Sole nasce a Est.'),
        ch('Il Sole tramonta…', ['a Ovest', 'a Est', 'a Nord', 'a Sud'], 0, 'Il Sole tramonta a Ovest.', 'Il Sole muore a Ovest.'),
        ch('Perché l’ago della bussola punta al Nord?', ['è calamitato e segue il campo magnetico terrestre', 'è dipinto', 'è attirato dal Sole', 'è pesante'], 0, 'La calamita si allinea al campo magnetico della Terra.', 'L’ago segue il magnetismo della Terra.'),
        ch('Orientarsi vuol dire…', ['capire dove ci si trova e in che direzione andare', 'camminare veloci', 'disegnare una carta', 'misurare la pioggia'], 0, 'Orientarsi serve a trovare la direzione.', 'Orientarsi serve a sapere dove andare.'),
        ch('Di notte ci si orienta con…', ['la Stella Polare', 'la luna piena', 'le nuvole', 'il rumore del mare'], 0, 'La Stella Polare indica il Nord.', 'La stella che indica il Nord si chiama Polare.'),
        ch('Qual è il punto cardinale opposto al Sud?', ['Nord', 'Est', 'Ovest', 'Sud-est'], 0, 'Il punto opposto al Sud è il Nord.', 'Guarda i punti opposti della rosa dei venti.'),
        ch('Perché la bussola sbaglia vicino a una calamita?', ['perché il magnete la devia', 'perché si scalda', 'perché si bagna', 'perché si spegne'], 0, 'Un altro magnete sposta l’ago.', 'Due calamite si disturbano.'),
      ],
    },
    {
      id: 'b-inglese', mid: 'ing', materia: 'Inglese', icon: '🇬🇧', titolo: 'Pronomi soggetto e stagioni',
      dal: 'registro 08/10-15/10', nota: 'Pronomi personali soggetto, stagioni e mesi.',
      items: [
        ch('Quale pronome sostituisce «Marco»?', ['He', 'She', 'They', 'It'], 0, 'Per un maschio si usa HE.', 'Per un maschio: he.'),
        ch('Quale pronome sostituisce «Anna e Sara»?', ['They', 'He', 'She', 'It'], 0, 'Due persone: THEY.', 'Due persone: they.'),
        ch('Quale pronome usi parlando di te?', ['I', 'You', 'He', 'We'], 0, 'Chi parla di sé usa I.', 'Chi parla di sé dice I.'),
        ch('Completa: ___ are my friends.', ['They', 'He', 'It', 'I'], 0, '«Loro sono»: They are.', 'Loro sono my friends.'),
        ch('Come si dice «autunno»?', ['Autumn', 'Summer', 'Spring', 'Winter'], 0, 'Autumn vuol dire autunno.', 'La stagione delle foglie: autumn.'),
        ch('Come si dice «inverno»?', ['Winter', 'Autumn', 'Spring', 'Summer'], 0, 'Winter vuol dire inverno.', 'La stagione del freddo: winter.'),
        ch('A «What’s your favourite season?» si risponde con…', ['una stagione', 'un numero', 'un colore', 'un nome'], 0, 'La domanda chiede la stagione preferita.', 'La domanda chiede una stagione.'),
        ch('Quale stagione viene dopo l’estate?', ['Autumn', 'Spring', 'Winter', 'Summer'], 0, 'Dopo Summer viene Autumn.', 'Dopo summer arriva autumn.'),
        ch('«It’s cold in…»', ['winter', 'summer', 'July', 'August'], 0, 'In inverno fa freddo: winter.', '«Freddo» vuol dire d’inverno: winter.'),
        ch('Quale pronome sostituisce «the dog»?', ['It', 'He', 'She', 'They'], 0, 'Per un animale o una cosa si usa IT.', 'Animale o cosa: it.'),
      ],
    },
    {
      id: 'b-vestiti', mid: 'ing', materia: 'Inglese', icon: '👕', titolo: 'Gli indumenti e le domande',
      dal: 'registro 01/10', nota: 'Lessico degli indumenti e domande su provenienza e vestiti.',
      items: [
        ch('Come si dice «maglietta»?', ['T-shirt', 'Hat', 'Shoes', 'Socks'], 0, 'T-shirt vuol dire maglietta.', 'Si dice T-shirt, come la forma della maglietta.'),
        ch('Come si dice «pantaloni»?', ['Trousers', 'Jacket', 'Hat', 'Socks'], 0, 'Trousers vuol dire pantaloni.', 'Trousers: si indossano sulle gambe.'),
        ch('A «What are you wearing?» si risponde con…', ['un indumento', 'un colore solo', 'un numero', 'un giorno'], 0, 'La domanda chiede cosa indossi.', 'Wearing viene da «to wear»: indossare.'),
        ch('Come si dice «scarpe»?', ['Shoes', 'Hat', 'Socks', 'Trousers'], 0, 'Shoes vuol dire scarpe.', 'Le metti ai piedi: shoes.'),
        ch('Quale domanda chiede che cosa indossi?', ['What are you wearing?', 'Where are you from?', 'How old are you?', 'What colour is it?'], 0, 'What are you wearing = che cosa indossi.', 'Cerca la parola wearing.'),
        ch('Come si dice «cappello»?', ['Hat', 'Jacket', 'Shoes', 'Socks'], 0, 'Hat vuol dire cappello.', 'Si mette in testa: hat.'),
        ch('Come si dice «giacca»?', ['Jacket', 'Trousers', 'Hat', 'Socks'], 0, 'Jacket vuol dire giacca.', 'Si indossa sopra: jacket.'),
        ch('A «Where are you from?» si risponde con…', ['un paese o una città', 'un indumento', 'un numero', 'un colore'], 0, 'La domanda chiede da dove vieni.', 'From vuol dire «da».'),
        ch('Come si dice «calze»?', ['Socks', 'Shoes', 'Hat', 'Jacket'], 0, 'Socks vuol dire calze.', 'Si mettono ai piedi, sotto le scarpe.'),
        ch('Completa: I ___ wearing a jumper.', ['am', 'is', 'are', 'be'], 0, 'Con I si usa AM: I am wearing.', 'Con «I» il verbo essere è sempre am.'),
      ],
    },
  ];

  const MATERIE = [
    { id: 'ita', nome: 'Italiano', icon: '📝' },
    { id: 'mate', nome: 'Matematica', icon: '➗' },
    { id: 'sto', nome: 'Storia', icon: '🏺' },
    { id: 'sci', nome: 'Scienze', icon: '💧' },
    { id: 'geo', nome: 'Geografia', icon: '🧭' },
    { id: 'ing', nome: 'Inglese', icon: '🇬🇧' },
    { id: 'civ', nome: 'Educazione civica', icon: '🏛️' },
    { id: 'rel', nome: 'Religione', icon: '🕊️' },
    { id: 'mus', nome: 'Musica', icon: '🎵' },
    { id: 'art', nome: 'Arte e immagine', icon: '🎨' },
    { id: 'tec', nome: 'Tecnologia', icon: '🔧' },
    { id: 'mot', nome: 'Educazione fisica', icon: '🤸' },
  ];

  // ---------------------------------------------------------------------------
  // Unità canoniche: più lezioni sullo stesso concetto diventano UNA unità.
  // Le fonti restano tutte indicate; gli id delle unità assorbite diventano alias,
  // così voti, code di ripasso e verifiche aperte non vanno persi.
  // ---------------------------------------------------------------------------
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const GRUPPI = [
    // Prima: gruppi stabili per competenza.
    { g: 'prima', id: 'p-illustrare-frase', mid: 'art', kind: 'pratica', titolo: 'Illustro una frase', re: /illustra.*frase|frase.*illustra|disegn.*poesia/, idRe: /^p-(illustrazione-frase|disegno.*poesia)/ },
    { g: 'prima', id: 'p-coppie-additive', mid: 'mate', titolo: 'Le coppie additive', re: /coppie additive|coppia additiva|coppie che form/, idRe: /^p-lavoro-sul-quaderno-cerco/ },
    { g: 'prima', id: 'p-frasi-s', mid: 'ita', titolo: 'Leggo e completo frasi con la S', re: /fras.*\bs\b|frasi con la s|scrivere frasi/, idRe: /^p-lavoro-sul-quaderno-frase/ },
    { g: 'prima', id: 'p-lettera-s', mid: 'ita', titolo: 'La lettera S: la sento e la scrivo', re: /lettera s/, idRe: /^p-presentazione-lettera(?:-[23])?$/ },
    { g: 'prima', id: 'p-amici', mid: 'mate', titolo: 'Gli amici del 10', re: /amici del 10|contiamo con le dita/, idRe: /^p-(amici-del-10|contiamo-dita-dieci|completiamo-sul-quaderno-amici|amici$)/ },
    { g: 'prima', id: 'p-numeri-linea', mid: 'mate', titolo: 'Numeri in ordine e sulla linea', re: /numeri in fila|esercizi sul libro di matematica|linea dei numeri/, idRe: /^p-(completiamo-pag-rosso|linea-dei-numeri)/ },
    { g: 'prima', id: 'p-presentarsi', mid: 'ing', titolo: 'Hello! Mi presento', re: /presentarsi|mi presento|copertina del quaderno d inglese/, idRe: /^p-(copertina-quaderno-inglese-presentazione|hello-presentarsi)/ },
    { g: 'prima', id: 'p-tessere', mid: 'ita', titolo: 'Compongo parole con le tessere', re: /tessere/, idRe: /^p-(esercitazione-tessere|tessere-parole)/ },
    { g: 'prima', id: 'p-sensi', mid: 'sci', titolo: 'I cinque sensi', re: /cinque sensi|libretto dei sensi|libretto dei cinque sensi/, idRe: /^p-(finiamo-colorare-parte-libretto|libretto-cinque-sensi|sensi$)/ },
    { g: 'prima', id: 'p-canzone-natale', mid: 'mus', kind: 'pratica', titolo: 'Cantiamo il Natale', re: /canzon.*natale/, idRe: /^p-(ripassiamo-canzone-natale|canzoni-natale)/ },
    { g: 'prima', id: 'p-parole-natale', mid: 'ing', titolo: 'Parole di Natale in inglese', re: /parole di natale/, idRe: /^p-christmas-words/ },
    { g: 'prima', id: 'p-poesia-natale', mid: 'ita', titolo: 'La poesia di Natale', re: /poesia/, idRe: /^p-(completamento-controllo-poesia-natale|poesia-di-natale)/ },
    { g: 'prima', id: 'p-macchina-addizioni', mid: 'mate', titolo: 'La macchina delle addizioni', re: /macchina delle addizioni/, idRe: /^p-(macchine-addizioni|operiamo-macchine-addizioni)/ },
    { g: 'prima', id: 'p-psicomotoria', mid: 'mot', kind: 'pratica', titolo: 'Il corpo in palestra', re: /percorsi in palestra|destra e sinistra/, idRe: /^p-psicomotoria/ },
    { g: 'prima', id: 'p-udito', mid: 'sci', titolo: 'L’udito', re: /udito/, idRe: /^p-(continuiamo-lavoro-sull-udito|lettura-spiegazione-pagina-libro)$/ },
    { g: 'prima', id: 'p-giorni', mid: 'sto', titolo: 'Ieri, oggi, domani', re: /ieri oggi domani/, idRe: /^p-(giorni-settimana|giorni$)/ },
    { g: 'prima', id: 'p-sillabe-s', mid: 'ita', titolo: 'Le sillabe SA, SE, SI, SO, SU', re: /sa se si so su/, idRe: /^p-presentazione-sillabe(?:-2)?$/ },
    { g: 'prima', id: 'p-topologici', mid: 'geo', titolo: 'Sopra, sotto, destra e sinistra', re: /sopra sotto|indicatori spaziali|destra e sinistra/, idRe: /^p-(esercizio-sugli-indicatori-spaziali|topologici$)/ },
    // Quarta: gruppi stabili per competenza.
    { g: 'quarta', id: 'q-aria', mid: 'sci', anyMid: true, titolo: 'L’aria e l’atmosfera', re: /aria.*atmosfera|atmosfera.*aria|l aria/, idRe: /^q-aria-atmosfera/ },
    { g: 'quarta', id: 'q-racconto-sequenze', mid: 'ita', titolo: 'Racconto e scrivo in sequenza', re: /raccont.*fine settimana|racconto realistico|scrivere.*sequenze|scrittura guidata|sviluppando le sequenze|traccia delle domande/, idRe: /^q-(conversazione.*fine.*settimana|racconto-realistico|scrittura-guidata-sequenze|scrivere-scrittura-guidata-pag)/ },
    { g: 'quarta', id: 'q-teatro', mid: 'civ', kind: 'pratica', titolo: 'Teatro: corpo, voce e ascolto', re: /teatro|recitare una storia/, idRe: /^q-(laboratorio-teatro|recitare-una-storia|recitiamo-storia-pag)/ },
    { g: 'quarta', id: 'b-frazioni', mid: 'mate', titolo: 'Le frazioni', re: /frazion/, idRe: /^q-(frazioni|confrontare-frazioni|esercitazione-sul-confronto-tra)/ },
    { g: 'quarta', id: 'q-pixel', mid: 'mate', titolo: 'Pixel art e coordinate', re: /pixel art/, idRe: /^q-pixel-art/ },
    { g: 'quarta', id: 'q-albero-carta', mid: 'tec', kind: 'pratica', titolo: 'L’albero di carta riciclata', re: /albero di carta|albero.*riciclata|pieghe e assemblaggio/, idRe: /^q-(albero-di-carta|prosecuzione-dell-albero-natalizio)/ },
    { g: 'quarta', id: 'q-avvento', mid: 'art', kind: 'pratica', titolo: 'Il calendario dell’Avvento', re: /avvento|bicchieri/, idRe: /^q-(calendario-avvento|decorazione-bicchieri)/ },
    { g: 'quarta', id: 'q-lancio', mid: 'mot', kind: 'pratica', titolo: 'Lancio e ricezione', re: /lancio e ricezione|battaglia spaziale/, idRe: /^q-(lancio-ricezione|squadre-)/ },
    { g: 'quarta', id: 'q-riscaldamento', mid: 'mot', kind: 'pratica', titolo: 'Corsa, equilibrio e riscaldamento', re: /riscaldamento|andature/, idRe: /^q-riscaldamento/ },
    { g: 'quarta', id: 'q-batteria', mid: 'mus', kind: 'pratica', titolo: 'La batteria: parti e ritmo', re: /batteria/, idRe: /^q-(batteria|approfondimento-batteria)/ },
    { g: 'quarta', id: 'q-vivaldi', mid: 'mus', kind: 'pratica', titolo: 'L’Autunno di Vivaldi', re: /vivaldi|maracas/, idRe: /^q-autunno-di-vivaldi/ },
    { g: 'quarta', id: 'q-conseguenze', mid: 'civ', titolo: 'Le conseguenze di un gesto', re: /conseguenze di un gesto/, idRe: /^q-discussione-valutazione-conseguenze-gesto/ },
    { g: 'quarta', id: 'q-infografica', mid: 'geo', titolo: 'Leggo infografiche, dati e tabelle', re: /infografica/, idRe: /^q-infografica/ },
    { g: 'quarta', id: 'q-dizionario', mid: 'ita', titolo: 'Il dizionario e l’ordine alfabetico', re: /dizionario/, idRe: /^q-lettura-completamento-pag-libro-[23]$/ },
    { g: 'quarta', id: 'b-reticolo', mid: 'geo', titolo: 'Il reticolo geografico', re: /reticolo geografico/, idRe: /^q-(reticolo-geografico|riepilogo-orale-dell-argomento)/ },
    { g: 'quarta', id: 'b-acqua', mid: 'sci', titolo: 'Il ciclo dell’acqua', re: /ciclo dell acqua/, idRe: /^q-ciclo-dell-acqua/ },
    { g: 'quarta', id: 'b-sumeri', mid: 'sto', titolo: 'I Sumeri', re: /sumeri/, idRe: /^q-sumeri-religione/ },
    { g: 'quarta', id: 'q-verbo', mid: 'ita', titolo: 'Il verbo', re: /^il verbo\b/, idRe: /^q-(ripasso-verbo-funzione-struttura|continuazione-sul-verbo-lettura)$/ },
  ];
  const gruppoDi = (grade, u) => {
    const t = norm(`${u.titolo} ${u.nota}`);
    return GRUPPI.find((x) => x.g === grade && (x.anyMid || x.mid === u.mid)
      && (x.re.test(t) || (x.idRe && x.idRe.test(u.id))));
  };
  const kindDi = (u, gruppo) => {
    if (gruppo && gruppo.kind) return gruppo.kind;
    if (['art', 'tec', 'mot'].includes(u.mid)) return 'pratica';
    if (u.mid === 'mus' && /canzone|vivaldi|maracas|batteria|strument/.test(norm(`${u.titolo} ${u.nota}`))) return 'pratica';
    if (u.mid === 'civ' && /teatro|laboratorio|recitare|drammatizz/.test(norm(`${u.titolo} ${u.nota}`))) return 'pratica';
    return 'quiz';
  };
  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(36);
  };
  const dataBreve = (u) => {
    const d = dataDi(u);
    return d ? `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}` : '';
  };

  function canonizza(grade, grezze) {
    const buckets = new Map();
    for (const u of grezze) {
      const gruppo = gruppoDi(grade, u);
      // Le varianti future con lo stesso titolo normalizzato si uniscono da sole.
      const generico = norm(u.titolo)
        .replace(/^(ripasso|ripassiamo|esercizi|esercizio|lavoro sul quaderno|continuazione|continuo)\s+/, '')
        .trim();
      const key = gruppo ? gruppo.id : `${u.mid}:${generico}`;
      if (!buckets.has(key)) buckets.set(key, { gruppo, lista: [] });
      buckets.get(key).lista.push(u);
    }
    const out = [];
    for (const { gruppo, lista } of buckets.values()) {
      // La base scritta a mano vince; altrimenti la prima unità in ordine stabile.
      const ordinate = lista.slice().sort((a, b) => {
        if (!!a._generata !== !!b._generata) return a._generata ? 1 : -1;
        return String(a.id).localeCompare(String(b.id));
      });
      const base = ordinate[0];
      const fonti = lista.map((u) => ({ id: u.id, titolo: u.titolo, dal: u.dal, nota: u.nota }))
        .sort((a, b) => (dataDi(a) || 0) - (dataDi(b) || 0));
      const ultima = fonti[fonti.length - 1] || { dal: base.dal };
      const mid = (gruppo && gruppo.mid) || base.mid;
      const mat = MATERIE.find((m) => m.id === mid);
      const multi = lista.length > 1;
      const id = gruppo ? gruppo.id : (multi ? `c-${mid}-${hash(`${mid}:${base.titolo}`)}` : base.id);
      // Un item per prompt: le varianti quasi uguali non si ripetono nella stessa unità.
      const visti = new Set(), items = [];
      for (const u of ordinate) for (const it of u.items) {
        const k = norm(it.prompt);
        if (visti.has(k)) continue;
        visti.add(k); items.push(it);
      }
      out.push(Object.assign({}, base, {
        id, mid, materia: mat ? mat.nome : base.materia, icon: mat ? mat.icon : base.icon,
        titolo: (gruppo && gruppo.titolo) || base.titolo,
        dal: ultima.dal || base.dal,
        nota: base.nota,
        pagina: (ordinate.find((u) => u.pagina) || {}).pagina,
        items,
        kind: kindDi(base, gruppo),
        fonti,
        aliases: lista.map((u) => u.id),
        revisione: base.stato || 'controlli automatici',
      }));
    }
    return out;
  }

  const CLASSI = {
    prima: canonizza('prima', PRIMA.map(unit)),
    quarta: canonizza('quarta', QUARTA.map(unit)),
  };
  const ALIAS = {};
  for (const [grade, lista] of Object.entries(CLASSI)) {
    ALIAS[grade] = {};
    for (const u of lista) for (const a of u.aliases) ALIAS[grade][a] = u.id;
  }

  // Catalogo per la classe: unità pronte con generatore.
  function units(grade) {
    return (CLASSI[grade] || []).map((u) => Object.assign({}, u, { gen: gen(u) }));
  }
  function canonicalId(grade, id) {
    return (ALIAS[grade] && ALIAS[grade][id]) || id;
  }
  function unitById(grade, id) {
    const cid = canonicalId(grade, id);
    return units(grade).find((u) => u.id === cid);
  }
  // Le materie con compito di capitolo sono solo quelle con almeno due unità-quiz.
  function materie(grade) {
    return MATERIE.map((m) => Object.assign({}, m, {
      units: units(grade).filter((u) => u.mid === m.id && u.kind !== 'pratica'),
    })).filter((m) => m.units.length >= 2);
  }
  const itemById = (u, id) => u.items.find((x) => x.id === id);

  // ---- calendario: ogni lezione appartiene a un giorno ----
  // La data viene da «registro gg/mm» (a volte un intervallo: vale il primo giorno).
  // Senza anno si prende quello corrente; se la data cade nel futuro si intende l'anno prima.
  function dataDi(u) {
    const m = String(u.dal || '').match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
    if (!m) return null;
    const g = Number(m[1]), mo = Number(m[2]) - 1;
    const ora = new Date();
    let anno = m[3] ? Number(m[3]) : ora.getFullYear();
    if (anno < 100) anno += 2000;
    let d = new Date(anno, mo, g, 12);
    if (!m[3] && d.getTime() - ora.getTime() > 60 * 86400000) d = new Date(anno - 1, mo, g, 12);
    return d;
  }
  const isoD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const NOMI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];

  // La settimana di oggi, da lunedì a venerdì: è la griglia delle card.
  function settimana() {
    const ora = new Date();
    const lun = new Date(ora.getFullYear(), ora.getMonth(), ora.getDate());
    lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7));
    return [0, 1, 2, 3, 4].map((k) => {
      const d = new Date(lun.getFullYear(), lun.getMonth(), lun.getDate() + k, 12);
      const giorno = isoD(d);
      return {
        iso: giorno, nome: NOMI[d.getDay()], oggi: giorno === isoD(ora),
        gg: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
      };
    });
  }

  // Lezioni per giorno: stesso titolo nella stessa materia contato una volta sola.
  function calendario(grade) {
    const mappa = {};
    for (const u of units(grade)) {
      const d = dataDi(u);
      if (!d) continue;
      const lista = (mappa[isoD(d)] = mappa[isoD(d)] || []);
      if (!lista.some((x) => x.mid === u.mid && x.titolo === u.titolo)) lista.push(u);
    }
    return mappa;
  }
  // Lezioni fuori dalla settimana in corso, dalla più recente; senza data restano in fondo.
  function passate(grade) {
    const dentro = new Set(settimana().map((g) => g.iso));
    return units(grade)
      .filter((u) => { const d = dataDi(u); return !d || !dentro.has(isoD(d)); })
      .sort((a, b) => (dataDi(b) || 0) - (dataDi(a) || 0));
  }

  // Estrazione senza ripetizioni: prima gli esercizi non ancora visti, poi gli altri.
  // `visti` è la memoria del giro in corso e si azzera quando il giro è completo.
  function scegli(u, n, visti) {
    const via = visti || [];
    const presi = R.shuffle(u.items.filter((x) => !via.includes(x.id)))
      .concat(R.shuffle(u.items.filter((x) => via.includes(x.id))))
      .slice(0, Math.min(n, u.items.length));
    for (const it of presi) if (!via.includes(it.id)) via.push(it.id);
    if (via.length >= u.items.length) via.length = 0;
    return presi;
  }

  // Verifica: 8 esercizi distinti della stessa unità, mescolati.
  const VERIFICA_LEN = 8;
  const CAPITOLO_LEN = 10;
  function verificaList(unit, visti) {
    return scegli(unit, VERIFICA_LEN, visti).map((it, k) => ({
      id: `${unit.id}-v${k}`, name: unit.titolo, icon: unit.icon, unit, item: it,
      gen: genItem(unit, it),
    }));
  }
  // Ripasso: esercizi tutti diversi nella stessa sessione.
  function ripassaList(unit, n, visti) {
    return scegli(unit, n || 6, visti).map((it, k) => ({
      id: `${unit.id}-r${k}`, name: unit.titolo, icon: unit.icon, unit, item: it, gen: genItem(unit, it),
    }));
  }
  // Compito di fine capitolo: esercizi da più unità della stessa materia.
  // Un giro a testa per unità, poi si completa: niente capitoli fatti di una sola unità.
  function capitoloList(grade, mid) {
    const us = units(grade).filter((x) => x.mid === mid && x.kind !== 'pratica');
    const pile = R.shuffle(us).map((u) => ({ u, items: R.shuffle(u.items) }));
    const scelti = [];
    let giro = 0;
    while (scelti.length < CAPITOLO_LEN && pile.some((x) => x.items.length)) {
      for (const p of pile) {
        if (scelti.length >= CAPITOLO_LEN) break;
        if (p.items.length) scelti.push({ u: p.u, it: p.items.shift() });
      }
      giro++;
    }
    return R.shuffle(scelti).map(({ u, it }, k) => ({
      id: `${mid}-c${k}`, name: u.titolo, icon: u.icon, unit: u, item: it, gen: genItem(u, it),
    }));
  }
  const voto = (ok, tot) => Math.round((ok / tot) * 9) + 1;

  // ---- ripasso dilazionato: un errore torna dopo 1, poi 3, poi 7 giorni ----
  const GIORNI = [1, 3, 7];
  const iso = (d) => d.toISOString().slice(0, 10);
  const oggi = () => iso(new Date());

  function due(store) {
    const out = [];
    for (const [uid, rec] of Object.entries(store || {})) {
      const later = rec.later || {};
      for (const [iid, s] of Object.entries(later)) if (s.d <= oggi()) out.push({ unitId: uid, itemId: iid, stage: s.s });
    }
    return out;
  }
  // ok → si passa alla scadenza successiva; sbagliato di nuovo → si riparte da domani.
  function mark(store, unitId, itemId, ok) {
    if (ok && !(store[unitId] && store[unitId].later && store[unitId].later[itemId])) return;
    const rec = (store[unitId] = store[unitId] || { n: 0, best: 0, last: 0 });
    rec.later = rec.later || {};
    if (!ok) { rec.later[itemId] = { s: 0, d: iso(new Date(Date.now() + 86400000)) }; return; }
    const prev = rec.later[itemId];
    if (!prev) return;
    const next = prev.s + 1;
    if (next >= GIORNI.length) { delete rec.later[itemId]; return; }
    rec.later[itemId] = { s: next, d: iso(new Date(Date.now() + GIORNI[next] * 86400000)) };
  }

  // Migrazione dolce: i vecchi id delle unità duplicate confluiscono in quelli canonici.
  function migrateStore(store, grade) {
    if (!store) return store;
    const mergeRec = (a, b) => {
      a.n = (a.n || 0) + (b.n || 0);
      a.best = Math.max(a.best || 0, b.best || 0);
      a.ripassi = (a.ripassi || 0) + (b.ripassi || 0);
      a.fatte = (a.fatte || 0) + (b.fatte || 0);
      if ((b.ultima || '') >= (a.ultima || '')) { a.last = b.last || a.last; a.ultima = b.ultima || a.ultima; }
      a.later = Object.assign({}, a.later || {}, b.later || {});
      a.visti = [...new Set([...(a.visti || []), ...(b.visti || [])])];
      if (!a.open && b.open) a.open = b.open;
      return a;
    };
    for (const u of CLASSI[grade] || []) {
      for (const alias of u.aliases) {
        if (alias === u.id || !store[alias]) continue;
        store[u.id] = mergeRec(store[u.id] || { n: 0, best: 0, last: 0 }, store[alias]);
        delete store[alias];
      }
    }
    return store;
  }

  return {
    units, unitById, canonicalId, migrateStore, materie, itemById, mix,
    verificaList, ripassaList, capitoloList,
    VERIFICA_LEN, CAPITOLO_LEN, voto, due, mark, oggi, MATERIE,
    settimana, calendario, passate, dataDi, isoD,
  };
})();
