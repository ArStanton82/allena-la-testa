# 🧠 Allena la testa

**Gioca qui → https://arstanton82.github.io/allena-la-testa/**

**Codice sorgente → https://github.com/ArStanton82/allena-la-testa**

Giochi di ragionamento logico e ripassi delle materie di classe, per la scuola primaria:
**cinque percorsi**, dalla prima alla quinta, ciascuno con giochi e difficoltà proprie.
Si apre dal browser di telefono, tablet o computer, gratis, senza account e senza pubblicità.
Si può anche **installare come app** e continuare offline.

Dentro prima e quarta c'è la sezione **Studio**, che ricalca gli argomenti del registro
elettronico: non è solo logica, ma ripasso delle materie che la classe sta facendo.

## Come si usa

1. Si sceglie la classe. Nella home compare anche **Continua** con l'ultimo profilo usato.
2. In cima al menu c'è **Oggi**: una sola proposta fra verifica da riprendere, ripasso
   dilazionato in scadenza e allenamento misto. Se non c'è nulla di urgente, propone
   una sessione breve.
3. L'obiettivo è **3 appuntamenti alla settimana**, non una catena quotidiana: saltare
   un giorno non fa perdere niente. Accanto a «Oggi» ci sono tre strade:
   - 🎯 **Allenamento misto**: 8 esercizi, con più spazio ai giochi dove si sbaglia di più;
   - 📚 **Studio**: materie di classe, ripasso, verifiche con voto e schede pratiche
     (solo prima e quarta);
   - 🎲 **Scegli un gioco**: tutti i giochi della classe, ognuno con il proprio livello.
4. **🏅 La mia mappa e i premi** raccoglie progressi, premi deterministici e avatar.
5. I genitori trovano una sintesi compatta in **👪 Per i genitori**, in fondo alla home.

## Una spinta in più, senza meccaniche predatorie

- **Premi senza estrazioni**: l'album contiene obiettivi dichiarati («prova 4 giochi»,
  «completa una verifica», «prendi almeno 8/10»). Si sbloccano allo stesso modo per
  tutti, senza loot box, ruote, classifiche o ricompense casuali.
- **Avatar personali**: si sbloccano con i premi. Il nome del profilo e l'avatar restano
  nel browser; le etichette pubbliche delle classi non contengono nomi di minori.
- **Mappa delle competenze**: per ogni gioco mostra livello e quota di risposte perfette
  o aiutate; per Studio mostra quante unità sono state verificate e la media dei voti
  migliori.
- **Adattamento gentile**: sette livelli per gioco. Il livello sale dopo 3 risposte
  perfette di fila, ma scende solo dopo **2 esercizi non risolti consecutivi**. Una
  discesa non è annunciata come una bocciatura.
- **Ripresa generale**: misto, gioco singolo, ripasso, verifica e compito di capitolo
  ripartono dal punto in cui erano stati lasciati, anche dopo aver chiuso la pagina.
- **Niente pressione quotidiana**: niente streak da mantenere, notifiche o ricompense
  a tempo. A fine sessione compare «Per oggi basta».

## 📱 Installazione e uso offline

La pagina è una **PWA**:

- su Android/Chrome: menu del browser → **Installa app**;
- su iPhone/iPad: Condividi → **Aggiungi alla schermata Home**;
- su computer: icona di installazione nella barra degli indirizzi, se offerta.

Il service worker `sw.js` conserva l'app shell, i font e le unità. Dopo la prima visita
la pagina si apre anche senza rete. Gli **mp3** della lettura ad alta voce vengono
messi in cache man mano che vengono ascoltati, così non si scaricano 14 MB al primo
avvio. Quando è pronta una versione nuova compare un avviso con il pulsante
**Aggiorna**: la pagina non si ricarica da sola nel mezzo di un esercizio.

Su `file://` la pagina funziona normalmente, ma l'installazione e l'offline richiedono
HTTPS o localhost. Su GitHub Pages sono già attivi.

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
**d.denisi@proton.me** oppure aprire una *issue* o una *pull request* su
https://github.com/ArStanton82/allena-la-testa.
Insegnanti e genitori sono i benvenuti.

Dentro ogni esercizio c'è anche **🚩 Segnala questo esercizio**: salva in locale una
segnalazione con motivo, note e diagnostica tecnica (classe, modalità, unità, ID o
traccia dell'esercizio, livello, prompt). Non invia nulla: il genitore può copiarla
o ritrovarla nella pagina genitori.

| Percorso | Giochi |
|---|---|
| **Prima** (6 anni) — per immagini, con lettura ad alta voce | Cosa viene dopo? · Trova l'intruso · Più o meno? · Il numero che manca · Prima e dopo · La griglia magica |
| **Seconda** (7 anni) — immagini e prime parole, con lettura ad alta voce | Cosa viene dopo? · Trova l'intruso · Conta a salti · Prima e dopo · La griglia magica · Quanto vale? |
| **Terza** (8 anni) — testo e numeri | Successioni · Sudoku 4×4 e 6×6 · Il detective · Si può sapere? · Analogie · Quanto vale? · Il robot |
| **Quarta** (9 anni) | Successioni · Sudoku 4×4, 6×6 e 9×9 · Il detective · Si può sapere? · Analogie · Quanto vale? · Il robot |
| **Quinta** (10 anni) | Successioni · Sudoku fino al 9×9 · Il detective · Si può sapere? · Analogie · La frutta segreta (sistemi) · Quanti modi? (combinatoria) · Il robot |

## 📚 Studio: le materie di classe

Dentro prima e quarta c'è una sezione separata dai giochi di logica, che allena
**le materie che la classe sta facendo davvero**. Ogni unità dichiara materia, argomento,
**data di origine** («registro 27/11») e, quando disponibile, pagina del libro.

La vista predefinita è **un calendario**: una card per ogni giorno della settimana, da
lunedì a venerdì. Dentro ogni card ci sono le lezioni registrate quel giorno e i pulsanti
«Ripassa» e «Verifica». Il giorno di oggi è evidenziato; un giorno senza lezioni lo dice.
Le settimane passate restano nell'archivio.

Accanto al calendario ci sono:

- **Tutti gli argomenti**: archivio completo, ordinato per data;
- filtri per **materia** e **stato** (da provare, da ripassare, già fatte, pratiche);
- **ricerca** per titolo o materia;
- nelle unità con più lezioni, il riquadro **Origine e stato** elenca tutte le fonti,
  lo stato editoriale e l'ID tecnico.

Le lezioni sullo stesso concetto sono **unite in una unità canonica**: per esempio un
ripasso sulle frazioni non diventa una seconda unità scollegata. Le date e i titoli
originari restano nelle fonti. I vecchi ID sono **alias**: voti, verifiche aperte e code
di ripasso salvati con un ID precedente vengono migrati e sommati, non persi.

### Modi di lavoro

- **Ripassa**: fino a 6 esercizi con aiutini, nessun voto.
- **Verifica**: 8 esercizi di una unità, un solo tentativo, nessun aiutino; alla fine
  **voto su 10**, commento e lista «da ripassare» con la spiegazione degli errori. Il voto
  è `Math.round(giusti / tot × 9) + 1`: con 8 domande, 4 giuste danno 6, 3 giuste danno 4,
  zero giuste danno 1.
- **Compito di fine capitolo**: 10 esercizi su due o più unità della stessa materia,
  pescati a giro fra le unità (così nessuna unità occupa da sola il compito). Il voto
  resta sul compito di quella materia, non viene scritto su una singola unità; gli errori
  tornano in coda sul ripasso della loro unità.
- **Scheda pratica**: teatro, motoria, costruzioni, musica e altre attività che si fanno
  lontano dallo schermo. Gli esercizi diventano una checklist; si segna «Ho completato
  la scheda», senza voto. Conta aver provato davvero.
- Una verifica al giorno per unità è il ritmo consigliato: se è già stata fatta oggi
  il pulsante lo dice.
- **Ripasso dilazionato**: gli esercizi sbagliati tornano dopo **1, poi 3, poi 7 giorni**;
  finché sono in coda compare «⏰ Da ripassare oggi». Rispondere bene li allontana.
- **Foglio stampabile**: `stampa.html?g=quarta&u=<unità>` produce la verifica in A4 con
  griglia di correzione; `scripts/verifica_pdf.py` la salva in PDF.
- I voti restano nel browser e compaiono nella pagina **Per i genitori** con la coda
  di ripasso.

Le banche scritte a mano stanno in `js/studio.js`; le unità arrivate dal registro in
`js/studio-nuove.js`. Ogni unità ha 10-12 esercizi con aiutino e spiegazione, perché il
contenuto deve combaciare con il libro e con la lezione.

### Unità dalla settimana di scuola

Ogni venerdì l'agente legge gli argomenti della settimana dal registro e scrive una unità
per argomento. Le unità generate stanno in `js/studio-nuove.js` e `js/studio.js` le
canonizza e le mette davanti alle sue. Ogni unità è un file JSON tenuto fuori dal repo:
uno script lo valida, ricompila il file generato, registra la voce per la prima, esegue
i collaudi e pubblica solo se è tutto verde. Le unità più vecchie di 28 giorni escono
da sole.

Il foglio di proposta, sempre fuori dal repo, legge gli argomenti degli ultimi 14 giorni
e mostra argomenti coperti, scoperti e unità non più citate da 21 giorni. Non pubblica
nulla: serve a guardare la settimana prima di scrivere.

Le etichette sono neutre («Prima elementare», …): nessun nome di minore compare nel
codice, negli ID o nella storia git.

## Come funziona

- Ogni gioco ha **7 livelli** (dal più semplice all'esperto): si sale dopo 3 esercizi
  perfetti di fila, si scende dopo 2 non risolti consecutivi. Ai livelli 5-7 i giochi
  generati cambiano regola o aumentano i passaggi; detective, vero/falso e analogie
  propongono due o tre quesiti insieme. A fine sessione le stelline vanno da 1 a 7:
  il punteggio pieno, con sette stelle, richiede tutte le risposte al primo colpo.
- Gli **aiutini** arrivano uno alla volta (anche da soli dopo un errore); la soluzione
  compare solo alla fine, con il ragionamento. L'opzione sbagliata si ritira, senza
  rossi né rimproveri.
- Grafica per bambini: pulsanti grandi (almeno 44 px), Fredoka e Nunito con licenza OFL
  salvate in `fonts/`, nessuna richiesta a siti esterni, nessuna animazione continua.
  In prima tutto è in stampatello.
- L'**allenamento misto** (8 esercizi) dà più spazio ai giochi deboli, ma riserva due
  posti anche a ciò che riesce bene o è quasi padroneggiato; massimo due esercizi per tipo.
- La pagina **Per i genitori** apre la classe attiva con esercizi degli ultimi 7 giorni
  e al massimo due raccomandazioni. Le altre classi sono riassunti compatti apribili;
  le righe mai usate restano nascoste finché non si chiede di mostrarle.
- **Backup JSON**: esporta e importa progressi, profili, voti, code di ripasso e
  segnalazioni. L'importazione valida la struttura, accetta solo le cinque classi note
  e non invia dati. Serve a cambiare dispositivo senza account.
- **Feedback visivo**: coriandoli per il perfetto nelle prime due classi, bagliore
  sobrio con aiutino, pausa con indizio dopo un errore; dalla terza in su registro
  sobrio. Si spegne dal menu e rispetta `prefers-reduced-motion`.
- **Lettura ad alta voce** per prima e seconda, con interruttore. Le domande sono mp3
  in `audio/` (voce piper italiana generata in locale); se un testo non è registrato
  si usa `speechSynthesis`. Nessun servizio a pagamento o chiave API.
- `scripts/genera_audio.py` rigenera i file: serve `piper` con `it_IT-paola-medium`;
  il manifest `js/audio-manifest.js` si riscrive da solo.
- I progressi stanno **solo nel browser** (localStorage): nessun account, nessuna
  analytics, nessun dato inviato. Il backup è un file che sceglie l'utente.

Successioni, sudoku, bilance, sistemi di frutta, combinatoria, robot, sequenze, griglie,
salti e confronti sono generati a caso, quindi sono sempre nuovi. Detective, vero/falso e
analogie sono scritti a mano in `js/data.js` (quarta) e `js/data-classi.js` (terza e
quinta): 6 esercizi per livello per gioco, ognuno con una sola risposta difendibile.

## File principali

| File | Ruolo |
|---|---|
| `index.html` | pagina statica e collegamento al manifest |
| `js/app.js` | interfaccia, sessioni, progressi, profili, premi, backup |
| `js/studio.js` | unità scritte a mano, canonizzazione, calendario, verifiche |
| `js/studio-nuove.js` | unità generate dal registro |
| `js/gen-*.js`, `js/data*.js` | generatori e banche dei giochi |
| `style.css` | grafica, layout mobile, temi |
| `manifest.webmanifest`, `sw.js`, `icons/` | installazione e offline |
| `stampa.html` | verifica A4 stampabile |
| `tests/` | collaudi dei generatori e collaudi in Chromium |

## Uso

Pagina statica, senza build: basta aprire `index.html` o pubblicarla con GitHub Pages.
Per provarla con service worker e offline: `python3 -m http.server` e poi
`http://localhost:8000`.

Per la verifica su carta: `stampa.html?g=quarta&u=b-frazioni` nel browser, oppure
`python scripts/verifica_pdf.py quarta b-frazioni` (o `--materia mate` per un capitolo).
Le classi (etichette, emoji, colori) si cambiano in cima a `js/app.js` (lista `KIDS`);
i giochi di ciascuna classe nella lista `CATS`, i generatori in `js/gen-*.js`.

## Collaudi

```bash
node tests/generators.test.js            # 2000 esercizi per gioco e livello (1-7): risposte valide, sudoku a soluzione unica, percorsi del robot, banche scritte a mano
python tests/smoke_cdp.py                # Chromium: 5 classi, tutti i giochi ai livelli 4 e 7, risposte giuste/sbagliate, layout 390 px, effetti
python tests/studio_cdp.py               # Studio: calendario, filtri, unità, ripasso, verifica, ripresa, stampa, report genitori
python tests/features_cdp.py             # Oggi, premi, profili, filtri, pratica, alias, ripresa, segnalazioni, backup, PWA offline
python tests/live_check.py               # DOPO il push: pagina pubblicata, classi, strade, livelli 4 e 7 e sudoku 9x9
python tests/contact_sheet.py            # foglio di contatto delle schermate degli effetti
python tests/contact_sheet_classi.py     # foglio di contatto delle 5 classi + controllo schermate non vuote
```

`smoke_cdp.py` scrive in `tests/out/` le schermate di tutti i giochi e degli effetti;
`features_cdp.py` prova anche il service worker con un server locale e una ricarica
offline. I collaudi locali usano `file://`, tranne la parte PWA; `live_check.py` va
lanciato solo dopo aver pubblicato.

Il progetto non è collegato alla scuola né al registro Nuvola: è un lavoro privato di un
genitore, messo a disposizione di tutti.