// Sezione «Studio»: esercizi sulle materie che la classe sta facendo davvero.
// Le unità ricalcano il registro elettronico (data di origine indicata su ogni unità).
// Due modalità: «Ripassa» (aiutini, nessun voto) e «Verifica» (8 esercizi, un solo
// tentativo, voto finale su 10 e elenco di cosa ripassare).
const ST = (() => {
  const o = (html) => ({ html });
  const primaFrase = (t) => String(t).split(/(?<=\.)\s/)[0];
  const lista = (h, explain) => (Array.isArray(h) ? h : h ? [h] : [primaFrase(explain)]);
  const ch = (prompt, options, answer, explain, hints) => ({ type: 'choice', prompt, options, answer, explain, hints: lista(hints, explain) });
  const nu = (prompt, answer, explain, hints) => ({ type: 'number', prompt, answer, explain, hints: lista(hints, explain) });

  // Mescola le opzioni e riallinea la risposta: le banche restano leggibili in scrittura.
  function mix(base) {
    const ex = Object.assign({}, base);
    if (base.type === 'choice') {
      const list = base.options.map((h, i) => ({ h, i }));
      const shuffled = R.shuffle(list);
      ex.options = shuffled.map((x) => o(x.h));
      ex.answer = shuffled.findIndex((x) => x.i === base.answer);
    }
    return ex;
  }
  const gen = (unit) => () => mix(R.pick(unit.items));

  // --------------------------------------------------------------- PRIMA ---
  const IT = {
    sillabe: 'Sillabe con la F',
    amici: 'Amici del 10',
    sensi: 'I cinque sensi',
    giorni: 'Ieri, oggi, domani',
  };

  const PRIMA = [
    {
      id: 'p-sillabe', materia: 'Italiano', icon: '🔤', titolo: IT.sillabe,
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
        ch('Quante sillabe ha la parola FATA?', ['1', '2', '3', '4'], 1, 'FATA si divide in FA-TA: due sillabe.', ['Batti le mani una volta per ogni pezzo: FA… TA.', 'Batti le mani per ogni pezzo: FA… TA.']),
      ],
    },
    {
      id: 'p-amici', materia: 'Matematica', icon: '🔢', titolo: IT.amici,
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
      id: 'p-sensi', materia: 'Scienze', icon: '👁️', titolo: IT.sensi,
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
      id: 'p-giorni', materia: 'Storia', icon: '📅', titolo: IT.giorni,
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
  ];

  // -------------------------------------------------------------- QUARTA ---
  const B = {
    frazioni: 'Frazioni equivalenti, proprie e improprie',
    possessivi: 'Gli aggettivi possessivi',
    sumeri: 'I Sumeri',
    acqua: 'Il ciclo dell’acqua',
    reticolo: 'Il reticolo geografico',
  };

  const QUARTA = [
    {
      id: 'b-frazioni', materia: 'Matematica', icon: '➗', titolo: B.frazioni,
      dal: 'registro 26-27/11', nota: 'Frazioni complementari, equivalenti, proprie, improprie e apparenti.',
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
      id: 'b-possessivi', materia: 'Italiano', icon: '📝', titolo: B.possessivi,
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
      id: 'b-sumeri', materia: 'Storia', icon: '🏺', titolo: B.sumeri,
      dal: 'registro 25/11', nota: 'I Sumeri: territorio, città-stato, scrittura, religione.',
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
      id: 'b-acqua', materia: 'Scienze', icon: '💧', titolo: B.acqua,
      dal: 'registro 16-23/11', nota: 'Proprietà dell’acqua e ciclo dell’acqua.',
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
      id: 'b-reticolo', materia: 'Geografia', icon: '🧭', titolo: B.reticolo,
      dal: 'registro 24-25/11', nota: 'Reticolo geografico, meridiani, paralleli, orientamento.',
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
  ];

  const CLASSI = { prima: PRIMA, quarta: QUARTA };

  // Catalogo per la classe: unità pronte con generatore.
  function units(grade) {
    return (CLASSI[grade] || []).map((u) => Object.assign({}, u, { gen: gen(u) }));
  }
  function unitById(grade, id) {
    return units(grade).find((u) => u.id === id);
  }

  // Verifica: 8 esercizi distinti della stessa unità, mescolati.
  const VERIFICA_LEN = 8;
  function verificaList(unit) {
    const items = R.shuffle(unit.items).slice(0, Math.min(VERIFICA_LEN, unit.items.length));
    return items.map((it, k) => ({
      id: `${unit.id}-v${k}`, name: unit.titolo, icon: unit.icon, unit,
      gen: () => mix(it),
    }));
  }
  function ripassaList(unit, n) {
    return R.range(n || 6).map(() => ({ id: unit.id, name: unit.titolo, icon: unit.icon, unit, gen: gen(unit) }));
  }
  const voto = (ok, tot) => Math.round((ok / tot) * 9) + 1;

  return { units, unitById, verificaList, ripassaList, VERIFICA_LEN, voto };
})();
