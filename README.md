# 🧠 Allena la testa

Giochi di ragionamento logico e ripassi delle materie di classe, per la scuola primaria:
**cinque percorsi**, dalla prima alla quinta, ciascuno con giochi e difficoltà proprie.
Non è solo logica: dentro prima e quarta c'è anche la sezione Studio, che ricalcola il
registro elettronico (vedi sotto).

| Percorso | Giochi |
|---|---|
| **Prima** (6 anni) — per immagini, con lettura ad alta voce | Cosa viene dopo? · Trova l'intruso · Più o meno? · Il numero che manca · Prima e dopo · La griglia magica |
| **Seconda** (7 anni) — immagini e prime parole, con lettura ad alta voce | Cosa viene dopo? · Trova l'intruso · Conta a salti · Prima e dopo · La griglia magica · Quanto vale? |
| **Terza** (8 anni) — testo e numeri | Successioni · Sudoku 4×4 e 6×6 · Il detective · Si può sapere? · Analogie · Quanto vale? · Il robot |
| **Quarta** (9 anni) | Successioni · Sudoku 4×4, 6×6 e 9×9 · Il detective · Si può sapere? · Analogie · Quanto vale? · Il robot |
| **Quinta** (10 anni) | Successioni · Sudoku fino al 9×9 · Il detective · Si può sapere? · Analogie · La frutta segreta (sistemi) · Quanti modi? (combinatoria) · Il robot |

## 📚 Studio: le materie di classe

Dentro prima e quarta c'è una seconda sezione, separata dai giochi di logica, che allena
**le materie che la classe sta facendo davvero**. Le unità ricalcano il registro
elettronico: ogni unità dichiara materia, argomento e **data di origine** («registro 27/11»),
così si vede a colpo d'occhio cosa è stato chiesto in classe. Dove l'indice del libro è
disponibile, l'unità riporta anche la pagina da rileggere.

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

Una parte delle unità arriva da sola dal registro elettronico: sta in
`js/studio-nuove.js`, generato, e `js/studio.js` le mette davanti alle sue. Le unità vivono
come un file JSON ciascuna in `Documenti/nuvola-palestra/unita/<classe>/` (fuori dal repo):
`applica_unita.py` le valida, ricompila il file generato, registra la voce per la prima,
esegue i collaudi e pubblica solo se è tutto verde. Le unità più vecchie di 28 giorni
escono da sole.

### Foglio di proposta

`scripts/proponi_unita.py` (nel profilo, non nel repo) legge il registro degli ultimi 14 giorni
e scrive un foglio di lavoro in `Documenti/nuvola-palestra/`: argomenti coperti, argomenti
scoperti, unità non più citate da 21 giorni. Non tocca il repo: resta lo strumento manuale
per guardare la settimana prima di scrivere, mentre il giro del venerdì lo fa
`aggiorna_studio.py`.

Le etichette sono neutre («Prima elementare», …): nessun nome di minore compare nel codice,
negli id o nella storia git.

## Come funziona

- Ogni gioco ha **4 livelli** (dal più semplice all'esperto): si sale dopo 3 esercizi giusti di fila al primo colpo, si scende dopo un esercizio non risolto.
- Gli **aiutini** arrivano uno alla volta (anche da soli dopo un errore); la soluzione compare solo alla fine, con il ragionamento spiegato. L'opzione sbagliata si ritira, senza rossi né rimproveri.
- Dopo la classe il **menu ha tre strade grandi**: «Allenamento misto», «Studio» (solo nelle classi con unità dal registro) e «Scegli un gioco», che apre l'elenco dei giochi con il livello di ciascuno. Grafica con caratteri arrotondati (Fredoka e Nunito, OFL, in `fonts/`, nessuna richiesta esterna).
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
python tests/live_check.py               # DOPO il push: la pagina pubblicata serve le 5 classi, il livello 4 e il sudoku 9x9
python tests/contact_sheet.py            # foglio di contatto delle schermate degli effetti
python tests/contact_sheet_classi.py     # foglio di contatto delle 5 classi + controllo schermate non vuote
```

`smoke_cdp.py` scrive in `tests/out/` le schermate di tutti i giochi e degli effetti
(`09-fx-*.png`), comprese le due varianti A/B per la quarta. Il collaudio locale usa
l'URL `file://`; `live_check.py` va lanciato solo dopo aver pubblicato.
