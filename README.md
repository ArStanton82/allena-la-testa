# 🧠 Palestra di logica

Esercizi di ragionamento logico per la scuola primaria, in due percorsi:

| Percorso | Giochi |
|---|---|
| **Prima** (6 anni) — per immagini, con lettura ad alta voce | Cosa viene dopo? · Trova l'intruso · Più o meno? · Il numero che manca · Prima e dopo · La griglia magica |
| **Quarta** (9 anni) | Successioni · Sudoku 4×4, 6×6 e 9×9 · Il detective · Si può sapere? · Analogie · Quanto vale? · Il robot |

## Come funziona

- Ogni gioco ha **4 livelli** (dal più semplice all'esperto): si sale dopo 3 esercizi giusti di fila al primo colpo, si scende dopo un esercizio non risolto.
- Gli **aiutini** arrivano uno alla volta (anche da soli dopo un errore); la soluzione compare solo alla fine, con il ragionamento spiegato.
- L'**allenamento misto** (8 esercizi) dà più spazio ai giochi dove si sbaglia di più.
- La pagina **Per i genitori** mostra per ogni gioco livello, esercizi fatti, percentuale di perfetti e non risolti, e cosa rinforzare.
- Il **feedback visivo** distingue tre esiti: coriandoli per la risposta giusta al primo colpo, un bagliore sobrio quando c'è stato un aiutino, e una pausa con indizio nuovo quando si sbaglia (nessun rosso, nessun rimprovero). Tre pallini mostrano i perfetti di fila; l'effetto è più vivace per la prima e più sobrio per la quarta. Si spegne dal menu della classe e rispetta `prefers-reduced-motion`.
- I progressi stanno **solo nel browser** del dispositivo (localStorage): nessun account, nessun dato inviato.

Successioni, sudoku, bilance, robot, sequenze, griglie e confronti sono generati a caso, quindi sono sempre nuovi. Detective, vero/falso e analogie sono scritti a mano in `js/data.js`.

## Uso

Pagina statica, senza build: basta aprire `index.html` o pubblicarla con GitHub Pages.
Le classi (etichette, emoji, colori) si cambiano in cima a `js/app.js` (lista `KIDS`).

## Collaudi

```bash
node tests/generators.test.js            # 2000 esercizi per gioco e livello: risposte valide, sudoku a soluzione unica, percorsi del robot
python tests/smoke_cdp.py                # Chromium headless: tutti i giochi, anche al livello 4, risposte giuste e sbagliate, layout a 390 px, nessun errore in console
python tests/live_check.py               # dopo il push: la pagina pubblicata serve il livello 4, il sudoku 9x9 e gli effetti
python tests/contact_sheet.py            # foglio di contatto delle 6 schermate degli effetti
```

`smoke_cdp.py` scrive in `tests/out/` anche le schermate degli effetti (`09-fx-*.png`), comprese le due varianti A/B per la quarta.
