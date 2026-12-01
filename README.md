# 🧠 Allena la testa

**Gioca qui → https://arstanton82.github.io/allena-la-testa/**

Giochi di ragionamento logico e ripassi delle materie di classe, per la scuola primaria:
**cinque percorsi**, dalla prima alla quinta, ciascuno con giochi e difficoltà proprie.
Si apre dal browser di telefono, tablet o computer, gratis, senza account e senza pubblicità.
Non è solo logica: dentro prima e quarta c'è anche la sezione Studio, che ricalca gli
argomenti del registro elettronico (vedi sotto).

## Come si usa

1. Si sceglie la classe.
2. Si sceglie una delle tre strade:
   - 🎯 **Allenamento misto**: 8 giochi a sorpresa, con più spazio a quelli dove si sbaglia di più;
   - 📚 **Studio**: le materie di classe, con ripasso e verifica con voto (solo prima e quarta);
   - 🎲 **Scegli un gioco**: l'elenco dei giochi della classe, ognuno con il suo livello.
3. I genitori trovano i progressi in **👪 Per i genitori**, in fondo alla prima pagina.

## 🤖 Come è nato e da dove vengono i contenuti

Un genitore ha costruito questo progetto con l'aiuto di un **agente AI**, che ha
scritto il codice, i giochi e gli esercizi.
Per la sezione Studio l'agente **ha avuto accesso al registro elettronico Nuvola** delle
classi dei figli, con le credenziali del genitore e **in sola lettura**. Dal registro prende
solo gli **argomenti delle lezioni** («le frazioni complementari», «le sillabe FA FE FI»)
e li trasforma in esercizi. Nel repo e nella pagina non finiscono nomi, voti, assenze né
altri dati personali.

Gli esercizi di Studio sono controllati in automatico nella forma (una sola risposta giusta,
aiutino e spiegazione per ognuno), ma **non sono rivisti dagli insegnanti**. Sono un aiuto
per ripassare a casa, non sostituiscono il libro né le indicazioni della maestra. Il voto
su 10 è un punteggio di gioco, non un voto scolastico.

## ✉️ Suggerimenti e modifiche

Chiunque voglia migliorare il progetto (un esercizio sbagliato, un gioco nuovo, una
correzione alla grafica, un'idea per un'altra classe) può scrivere a
**d.denisi@proton.me** oppure aprire una *issue* o una *pull request* qui su GitHub.
Insegnanti e genitori sono i benvenuti.

| Percorso | Giochi |
|---|---|
| **Prima** (6 anni) — per immagini, con lettura ad alta voce | Cosa viene dopo? · Trova l'intruso · Più o meno? · Il numero che manca · Prima e dopo · La griglia magica |
| **Seconda** (7 anni) — immagini e prime parole, con lettura ad alta voce | Cosa viene dopo? · Trova l'intruso · Conta a salti · Prima e dopo · La griglia magica · Quanto vale? |
| **Terza** (8 anni) — testo e numeri | Successioni · Sudoku 4×4 e 6×6 · Il detective · Si può sapere? · Analogie · Quanto vale? · Il robot |
| **Quarta** (9 anni) | Successioni · Sudoku 4×4, 6×6 e 9×9 · Il detective · Si può sapere? · Analogie · Quanto vale? · Il robot |
| **Quinta** (10 anni) | Successioni · Sudoku fino al 9×9 · Il detective · Si può sapere? · Analogie · La frutta segreta (sistemi) · Quanti modi? (combinatoria) · Il robot |

## 📚 Studio: le materie di classe

Dentro prima e quarta c'è una seconda sezione, separata dai giochi di logica, che allena
**le materie che la classe sta facendo davvero**. Le unità ricalcano gli argomenti del registro
elettronico: ogni unità dichiara materia, argomento e **data di origine** («registro 27/11»),
così si vede a colpo d'occhio cosa è stato chiesto in classe. Dove l'indice del libro è
disponibile, l'unità riporta anche la pagina da rileggere.

La schermata è **un calendario**: una card per ogni giorno della settimana, da lunedì a
venerdì, con la data. Dentro ogni card ci sono soltanto le lezioni registrate quel giorno,
e da lì si parte subito con «Ripassa» o «Verifica», senza aprire altro. Il giorno di oggi
è evidenziato; un giorno senza lezioni lo dice. Le lezioni delle settimane passate restano
raggiungibili in fondo, sotto «Settimane passate».

Solo prima e quarta hanno questa sezione: sono le uniche due classi di cui esiste un
registro con gli argomenti.

Tre modi, tutti con voto solo alla fine:

- **Ripassa**: esercizi con aiutini, nessun voto.
- **Verifica**: 8 esercizi di una unità, un solo tentativo, nessun aiutino; alla fine un
  **voto su 10**, il commento e l'elenco **«da ripassare»** con la spiegazione di ogni errore.
- **Compito di fine capitolo**: 10 esercizi su due o più unità della stessa materia.
- Una verifica al giorno per unità è il ritmo consigliato: se è già stata fatta oggi il
  pulsante lo dice.
- Una verifica lasciata a metà resta segnata: badge sull'unità e pulsante **«Riprendi»**,
  senza rifare gli esercizi già risposti.
- **Ripasso dilazionato**: gli esercizi sbagliati tornano dopo **1, poi 3, poi 7 giorni**;
  finché sono in coda compare «⏰ Da ripassare oggi». Rispondere bene li allontana.
- **Foglio stampabile**: `stampa.html?g=quarta&u=<unità>` produce la verifica in A4 con la
  griglia di correzione; `scripts/verifica_pdf.py` la salva in PDF.
- I voti restano nel browser e compaiono nella pagina **Per i genitori** con la coda di ripasso.

Le banche scritte a mano stanno in `js/studio.js` (10-12 esercizi per unità, tutti con
aiutino e spiegazione), perché il contenuto deve combaciare con il libro e con la lezione.

### Unità dalla settimana di scuola

Ogni venerdì l'agente legge gli argomenti della settimana dal registro e scrive una unità
per argomento. Le unità generate stanno in `js/studio-nuove.js` e `js/studio.js` le mette
davanti alle sue. Ogni unità è un file JSON tenuto fuori dal repo: uno script lo valida,
ricompila il file generato, registra la voce per la prima, esegue i collaudi e pubblica
solo se è tutto verde. Le unità più vecchie di 28 giorni escono da sole.

### Foglio di proposta

Uno script che sta fuori dal repo legge gli argomenti del registro degli ultimi 14 giorni
e scrive un foglio di lavoro: argomenti coperti, argomenti scoperti e unità non più citate
da 21 giorni. Non tocca il repo: serve a guardare la settimana prima di scrivere a mano.

Le etichette sono neutre («Prima elementare», …): nessun nome di minore compare nel codice,
negli id o nella storia git.

## Come funziona

- Ogni gioco ha **4 livelli** (dal più semplice all'esperto): si sale dopo 3 esercizi giusti di fila al primo colpo, si scende dopo un esercizio non risolto.
- Gli **aiutini** arrivano uno alla volta (anche da soli dopo un errore); la soluzione compare solo alla fine, con il ragionamento spiegato. L'opzione sbagliata si ritira, senza rossi né rimproveri.
- Grafica pensata per bambini: pulsanti grandi (almeno 44 px), caratteri arrotondati (Fredoka e Nunito, licenza OFL, salvati in `fonts/`, nessuna richiesta a siti esterni), nessuna animazione continua. In prima tutto è in stampatello.
- L'**allenamento misto** (8 esercizi) dà più spazio ai giochi dove si sbaglia di più.
- La pagina **Per i genitori** mostra per ogni gioco livello, esercizi fatti, percentuale di perfetti e non risolti, e cosa rinforzare.
- Il **feedback visivo** distingue tre esiti: coriandoli per la risposta giusta al primo colpo, un bagliore sobrio quando c'è stato un aiutino, e una pausa con indizio nuovo quando si sbaglia. Prime due classi = effetti vivaci; dalla terza in su = registro sobrio. Si spegne dal menu della classe e rispetta `prefers-reduced-motion`.
- La **lettura ad alta voce** esiste per prima e seconda, con interruttore nel menu. Non passa da nessun servizio a pagamento: le domande sono **mp3 già registrati** in `audio/` (voce piper italiana, generata una volta in locale) e il browser riproduce il file; se un testo non è registrato si ripiega sulla voce del dispositivo (`speechSynthesis`). Così la pagina resta pubblica e gratuita anche senza chiavi.
- `scripts/genera_audio.py` rigenera i file: serve `piper` con la voce `it_IT-paola-medium`, poi `pip install piper-tts` e il modello da Hugging Face; il manifest `js/audio-manifest.js` si riscrive da solo.
- I progressi stanno **solo nel browser** del dispositivo (localStorage): nessun account, nessun dato inviato.

Successioni, sudoku, bilance, sistemi di frutta, combinatoria, robot, sequenze, griglie,
salti e confronti sono generati a caso, quindi sono sempre nuovi. Detective, vero/falso e
analogie sono scritti a mano in `js/data.js` (quarta) e `js/data-classi.js` (terza e quinta):
6 esercizi per livello per gioco, ognuno con una sola risposta difendibile.

## Uso

Pagina statica, senza build: basta aprire `index.html` o pubblicarla con GitHub Pages.
Per la verifica su carta: `stampa.html?g=quarta&u=b-frazioni` nel browser, oppure
`python scripts/verifica_pdf.py quarta b-frazioni` (o `--materia mate` per un capitolo).
Le classi (etichette, emoji, colori) si cambiano in cima a `js/app.js` (lista `KIDS`);
i giochi di ciascuna classe nella lista `CATS`, i generatori in `js/gen-*.js`.

## Collaudi

```bash
node tests/generators.test.js            # 2000 esercizi per gioco e livello: risposte valide, sudoku a soluzione unica, percorsi del robot, banche scritte a mano
python tests/smoke_cdp.py                # Chromium headless: tutte e 5 le classi, tutti i giochi (anche al livello 4), risposte giuste e sbagliate, layout a 390 px, nessun errore in console
python tests/studio_cdp.py               # Chromium headless: sezione Studio (unità, ripasso, verifica a 8 esercizi, voto, report genitori, layout a 390 px)
python tests/live_check.py               # DOPO il push: la pagina pubblicata serve le 5 classi, le tre strade, il livello 4 e il sudoku 9x9
python tests/contact_sheet.py            # foglio di contatto delle schermate degli effetti
python tests/contact_sheet_classi.py     # foglio di contatto delle 5 classi + controllo schermate non vuote
```

`smoke_cdp.py` scrive in `tests/out/` le schermate di tutti i giochi e degli effetti
(`09-fx-*.png`), comprese le due varianti A/B per la quarta. Il collaudo locale usa
l'URL `file://`; `live_check.py` va lanciato solo dopo aver pubblicato.

Il progetto non è collegato alla scuola né al registro Nuvola: è un lavoro privato di un
genitore, messo a disposizione di tutti.
