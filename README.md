# 🧠 Palestra di logica

Esercizi di ragionamento logico per la scuola primaria: **cinque percorsi**, dalla prima
alla quinta, ciascuno con giochi e difficoltà proprie.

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
così si vede a colpo d'occhio cosa è stato chiesto in classe.

- **Ripassa**: esercizi con aiutini, nessun voto.
- **Verifica**: 8 esercizi, un solo tentativo, nessun aiutino; alla fine un **voto su 10**,
  il commento e l'elenco **«da ripassare»** con la spiegazione di ogni errore. Poi si può
  riprovare (gli esercizi cambiano) o tornare a ripassare.
- I voti restano nel browser e compaiono nella pagina **Per i genitori**, unità per unità.

Le banche sono scritte a mano in `js/studio.js` (10-12 esercizi per unità, tutti con
aiutino e spiegazione): niente generazione automatica, perché il contenuto deve combaciare
con il libro e con la lezione. Aggiungere un'unità = aggiungere una voce con `dal:` e `items`.

Le etichette sono neutre («Prima elementare», …): nessun nome di minore compare nel codice,
negli id o nella storia git.

## Come funziona

- Ogni gioco ha **4 livelli** (dal più semplice all'esperto): si sale dopo 3 esercizi giusti di fila al primo colpo, si scende dopo un esercizio non risolto.
- Gli **aiutini** arrivano uno alla volta (anche da soli dopo un errore); la soluzione compare solo alla fine, con il ragionamento spiegato. L'opzione sbagliata si ritira, senza rossi né rimproveri.
- L'**allenamento misto** (8 esercizi) dà più spazio ai giochi dove si sbaglia di più.
- La pagina **Per i genitori** mostra per ogni gioco livello, esercizi fatti, percentuale di perfetti e non risolti, e cosa rinforzare.
- Il **feedback visivo** distingue tre esiti: coriandoli per la risposta giusta al primo colpo, un bagliore sobrio quando c'è stato un aiutino, e una pausa con indizio nuovo quando si sbaglia. Prime due classi = effetti vivaci; dalla terza in su = registro sobrio. Si spegne dal menu della classe e rispetta `prefers-reduced-motion`.
- La **lettura ad alta voce** (`speechSynthesis` it-IT) è disponibile per prima e seconda, con interruttore nel menu.
- I progressi stanno **solo nel browser** del dispositivo (localStorage): nessun account, nessun dato inviato.

Successioni, sudoku, bilance, sistemi di frutta, combinatoria, robot, sequenze, griglie,
salti e confronti sono generati a caso, quindi sono sempre nuovi. Detective, vero/falso e
analogie sono scritti a mano in `js/data.js` (quarta) e `js/data-classi.js` (terza e quinta):
6 esercizi per livello per gioco, ognuno con una sola risposta difendibile.

## Uso

Pagina statica, senza build: basta aprire `index.html` o pubblicarla con GitHub Pages.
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
