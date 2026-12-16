// Verifica i generatori in Node: migliaia di esercizi per gioco e livello, invarianti rigorose.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(['util.js', 'data.js', 'data-classi.js', 'gen-prima.js', 'gen-quarta.js', 'gen-classi.js', 'studio-nuove.js', 'studio.js']
  .map((f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n')
  + '\nObject.assign(this,{R,GP,GQ,G2,G3,G5,GC,pickItem,ST,DEDUZIONE,VEROFALSO,ANALOGIE,DEDUZIONE_3,VEROFALSO_3,ANALOGIE_3,DEDUZIONE_5,VEROFALSO_5,ANALOGIE_5,SI_NO_NSP});', ctx);
let fails = 0; const fail = (m) => { if (fails++ < 40) console.log('FAIL', m); };
const N = Number(process.env.N || 2000);

const check = (name, gen) => {
  for (const lv of [1, 2, 3, 4, 5, 6, 7]) for (let k = 0; k < N; k++) {
    const kid = { seen: [] };
    const ex = gen(lv, kid);
    const tag = `${name} L${lv}`;
    if (!ex.prompt || !Array.isArray(ex.hints) || !ex.hints.length || !ex.explain) fail(`${tag} campi mancanti`);
    if (/undefined|NaN/.test(JSON.stringify(ex))) fail(`${tag} undefined/NaN: ${JSON.stringify(ex).slice(0, 200)}`);
    if (name.startsWith('seconda.salti') && ex.body && /(^|[^0-9])-\d/.test(String(ex.body).replace(/<[^>]+>/g, ''))) {
      fail(`${tag} numero negativo nella sequenza: ${String(ex.body).replace(/<[^>]+>/g, '')}`);
    }
    if (ex.type === 'choice') {
      const h = ex.options.map((o) => o.html);
      if (h.some((x) => typeof x !== 'string')) fail(`${tag} opzione non testuale (object Object): ${JSON.stringify(h).slice(0, 120)}`);
      if (new Set(h).size !== h.length) fail(`${tag} opzioni duplicate ${h}`);
      if (!(ex.answer >= 0 && ex.answer < h.length)) fail(`${tag} risposta fuori range`);
      if (h.length < 2) fail(`${tag} meno di 2 opzioni`);
    } else if (ex.type === 'number') {
      if (!Number.isInteger(ex.answer) || ex.answer < 0) fail(`${tag} risposta non intera/negativa ${ex.answer}`);
    } else if (ex.type === 'sudoku') {
      const { N: n, BR, BC, puzzle, solution } = ex;
      for (let i = 0; i < n * n; i++) if (puzzle[i] && puzzle[i] !== solution[i]) fail(`${tag} puzzle≠soluzione`);
      for (let r = 0; r < n; r++) { const row = solution.slice(r * n, r * n + n); if (new Set(row).size !== n) fail(`${tag} riga`); }
      for (let c = 0; c < n; c++) { const col = []; for (let r = 0; r < n; r++) col.push(solution[r * n + c]); if (new Set(col).size !== n) fail(`${tag} colonna`); }
      for (let br = 0; br < n; br += BR) for (let bc = 0; bc < n; bc += BC) { const b = []; for (let r = br; r < br + BR; r++) for (let c = bc; c < bc + BC; c++) b.push(solution[r * n + c]); if (new Set(b).size !== n) fail(`${tag} riquadro`); }
      if (ctx.GQ.solveCount(puzzle.slice(), n, BR, BC, 2) !== 1) fail(`${tag} soluzione non unica`);
      if (k < 200) (globalThis.giv = globalThis.giv || {})[tag] = [...((globalThis.giv || {})[tag] || []), puzzle.filter(Boolean).length];
      if (k > 200 && lv >= 3) break;
    } else if (ex.type === 'cell') {
      if (!(ex.answer >= 0 && ex.answer < ex.N * ex.N)) fail(`${tag} cella fuori griglia`);
      const D = { '↑': [-1, 0], '↓': [1, 0], '←': [0, -1], '→': [0, 1] };
      const mk = Number(Object.keys(ex.marks)[0]);
      let r, c;
      if (ex.reverse) {
        r = Math.floor(ex.answer / ex.N); c = ex.answer % ex.N;
        for (const m of ex.moves) { r += D[m][0]; c += D[m][1]; }
        if (r * ex.N + c !== mk) fail(`${tag} partenza sbagliata`);
      } else {
        r = Math.floor(mk / ex.N); c = mk % ex.N;
        for (const m of ex.moves) { r += D[m][0]; c += D[m][1]; if (r < 0 || c < 0 || r >= ex.N || c >= ex.N) fail(`${tag} esce`); }
        if (r * ex.N + c !== ex.answer) fail(`${tag} arrivo sbagliato`);
      }
    } else fail(`${tag} tipo sconosciuto ${ex.type}`);
    // Quadrati latini (prima e seconda): il ❓ deve avere un solo candidato.
    if (ex.grid && ex.ask !== undefined) {
      const want = { 1: 1, 2: 3, 3: 5, 4: 6, 5: 6, 6: 7, 7: 7 }[lv];
      if (ex.hidden.length !== want) fail(`${tag} nascoste ${ex.hidden.length}`);
      const r = Math.floor(ex.ask / 3), c = ex.ask % 3;
      const known = (i) => !ex.hidden.includes(i);
      const rowK = [0, 1, 2].filter((cc) => cc !== c && known(r * 3 + cc)).map((cc) => ex.grid[r][cc]);
      const colK = [0, 1, 2].filter((rr) => rr !== r && known(rr * 3 + c)).map((rr) => ex.grid[rr][c]);
      const cand = [0, 1, 2].filter((v) => !rowK.includes(v) && !colK.includes(v));
      if (cand.length !== 1) fail(`${tag} candidati ${cand.length}`);
      const opts = ex.options.map((o) => o.html);
      if (cand.length === 1 && opts[ex.answer] !== ex.symbols[ex.grid[r][c]]) fail(`${tag} risposta ≠ casella`);
      if (lv === 4 && (rowK.length === 2 || colK.length === 2)) fail(`${tag} riga/colonna completa al livello 4`);
      if (lv === 4 && (rowK.length === 0 || colK.length === 0)) fail(`${tag} serve riga E colonna al livello 4`);
    }
  }
};

for (const [k, g] of Object.entries(ctx.GP)) check('prima.' + k, g);
for (const [k, g] of Object.entries(ctx.GQ)) if (!['solveCount', 'makeSudoku'].includes(k)) check('quarta.' + k, g);
for (const [k, g] of Object.entries(ctx.G2)) check('seconda.' + k, g);
for (const [k, g] of Object.entries(ctx.G3)) check('terza.' + k, g);
for (const [k, g] of Object.entries(ctx.G5)) check('quinta.' + k, g);

// ---------- dati scritti a mano ----------------------------------------------
const CHOICE_BANKS = [['deduzione', ctx.DEDUZIONE], ['deduzione3', ctx.DEDUZIONE_3], ['deduzione5', ctx.DEDUZIONE_5]];
const VF_BANKS = [['verofalso', ctx.VEROFALSO], ['verofalso3', ctx.VEROFALSO_3], ['verofalso5', ctx.VEROFALSO_5]];
const ANA_BANKS = [['analogie', ctx.ANALOGIE], ['analogie3', ctx.ANALOGIE_3], ['analogie5', ctx.ANALOGIE_5]];
const ALL = [...CHOICE_BANKS, ...VF_BANKS, ...ANA_BANKS];
const allIds = [];

for (const [name, L] of CHOICE_BANKS) {
  for (const it of L) {
    allIds.push(it.id);
    if (!(it.a >= 0 && it.a < it.opts.length)) fail(`${name} ${it.id}: indice risposta`);
    if (new Set(it.opts).size !== it.opts.length) fail(`${name} ${it.id}: opzioni duplicate`);
  }
}
for (const [name, L] of VF_BANKS) {
  for (const it of L) { allIds.push(it.id); if (!(it.a >= 0 && it.a < 3)) fail(`${name} ${it.id}: risposta VF`); }
}
for (const [name, L] of ANA_BANKS) {
  for (const it of L) {
    allIds.push(it.id);
    if (!it.opts.includes(it.a) || new Set(it.opts).size !== 4) fail(`${name} ${it.id}: analogia`);
    if (!Array.isArray(it.q) || it.q.length !== 3) fail(`${name} ${it.id}: terna`);
  }
}
if (new Set(allIds).size !== allIds.length) fail('id duplicati fra le banche');

for (const [name, L] of ALL) {
  for (const it of L) {
    if (!it.q || !it.explain || /undefined|NaN/.test(it.q + it.explain)) fail(`${name} ${it.id}: testo mancante`);
    if (it.hints && (!Array.isArray(it.hints) || !it.hints.length)) fail(`${name} ${it.id}: aiutini vuoti`);
    if (![1, 2, 3, 4].includes(it.level)) fail(`${name} ${it.id}: livello ${it.level}`);
  }
  const counts = [1, 2, 3, 4].map((l) => L.filter((x) => x.level === l).length);
  console.log(`item scritti a mano ${name} (L1/L2/L3/L4):`, counts.join('/'));
  counts.forEach((n, i) => { if (n < 6) fail(`${name} L${i + 1}: meno di 6 esercizi scritti a mano`); });
}

// ---- sezione Studio: banche per materia ----
{
  const idStudio = [];
  for (const grade of ['prima', 'quarta']) {
    const us = ctx.ST.units(grade);
    if (!us.length) fail(`studio ${grade}: nessuna unità`);
    for (const u of us) {
      idStudio.push(u.id);
      for (const campo of ['materia', 'titolo', 'dal', 'nota']) if (!u[campo]) fail(`studio ${u.id}: manca ${campo}`);
      if (!u.dal.startsWith('registro')) fail(`studio ${u.id}: origine non dichiarata`);
      if (u.items.length < ctx.ST.VERIFICA_LEN) fail(`studio ${u.id}: meno di ${ctx.ST.VERIFICA_LEN} esercizi (verifica impossibile)`);
      for (const it of u.items) {
        if (!it.prompt || !it.explain) fail(`studio ${u.id}: testo mancante`);
        if (!Array.isArray(it.hints) || !it.hints.length) fail(`studio ${u.id}: aiutini vuoti`);
        if (it.hints.includes(it.explain)) fail(`studio ${u.id}: aiutino pari alla spiegazione`);
        if (it.type === 'choice') {
          if (new Set(it.options).size !== it.options.length) fail(`studio ${u.id}: opzioni duplicate`);
          if (!(it.answer >= 0 && it.answer < it.options.length)) fail(`studio ${u.id}: risposta fuori range`);
          if (it.options.length < 3) fail(`studio ${u.id}: meno di 3 opzioni (troppo facile da indovinare)`);
          it.options.forEach((o, i) => { if (i === it.answer && /^(nessuno|tutti)$/i.test(o)) fail(`studio ${u.id}: “${o}” è la risposta esatta`); });
        } else if (it.type === 'number') {
          if (!Number.isInteger(it.answer)) fail(`studio ${u.id}: risposta non intera`);
        } else fail(`studio ${u.id}: tipo ${it.type} non gestito`);
      }
    }
    // Il generatore mescola: la risposta mescolata deve puntare al testo giusto.
    for (const u of us) {
      const per = new Map(u.items.map((it) => [it.prompt, it]));
      for (let k = 0; k < 300; k++) {
        const ex = u.gen();
        const it = per.get(ex.prompt);
        if (!it) { fail(`studio ${u.id}: prompt sconosciuto`); continue; }
        if (ex.type === 'choice') {
          const h = ex.options.map((o) => o.html);
          if (h.some((x) => typeof x !== 'string')) fail(`studio ${u.id}: opzione non testuale (object Object): ${JSON.stringify(h).slice(0, 120)}`);
          if (new Set(h).size !== h.length) fail(`studio ${u.id}: opzioni duplicate dopo il mescolamento`);
          if (h[ex.answer] !== it.options[it.answer]) fail(`studio ${u.id}: dopo il mescolamento la risposta non è più quella giusta`);
        } else if (ex.answer !== it.answer) fail(`studio ${u.id}: risposta numerica alterata`);
      }
    }
  }
  if (new Set(idStudio).size !== idStudio.length) fail('studio: id unità duplicati');
  // Ogni unità si deve poter aprire con il proprio id (niente alias che la oscurano).
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) {
    const aperta = ctx.ST.unitById(grade, u.id);
    if (!aperta || aperta.id !== u.id) fail(`studio ${u.id}: il proprio id apre invece «${aperta && aperta.id}»`);
  }
  // Id esercizio univoci in tutto il catalogo (servono a ripasso e ripresa).
  const idEs = [];
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) for (const it of u.items) idEs.push(it.id);
  if (new Set(idEs).size !== idEs.length) fail('studio: id esercizio duplicati');
  // Materie e compiti di capitolo: solo con almeno due unità, 10 esercizi distinti.
  for (const grade of ['prima', 'quarta']) {
    const mat = ctx.ST.materie(grade);
    if (!mat.length) fail(`studio ${grade}: nessuna materia con capitolo`);
    for (const m of mat) {
      if (m.units.length < 2) fail(`studio ${grade}/${m.id}: capitolo con una sola unità`);
      const cap = ctx.ST.capitoloList(grade, m.id);
      if (cap.length !== ctx.ST.CAPITOLO_LEN) fail(`studio ${grade}/${m.id}: capitolo da ${cap.length}`);
      if (new Set(cap.map((x) => x.item.id)).size !== cap.length) fail(`studio ${grade}/${m.id}: esercizi ripetuti nel capitolo`);
      if (!cap.every((x) => x.unit.mid === m.id)) fail(`studio ${grade}/${m.id}: capitolo con unità di altre materie`);
      if (new Set(cap.map((x) => x.unit.id)).size < 2) fail(`studio ${grade}/${m.id}: capitolo fatto di una sola unità`);
    }
  }
  // Pagine del libro: formato «12» o «12-34».
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) {
    if (u.pagina !== undefined && !/^\d{1,3}(-\d{1,3})?$/.test(u.pagina)) fail(`studio ${u.id}: pagina «${u.pagina}»`);
  }
  // Ripasso dilazionato: 1, 3, 7 giorni, poi l'esercizio esce.
  {
    const store = {};
    const g0 = new Date('2026-11-29T09:00:00');
    const paths = [0, 1, 2, 3];  // numero di risposte giuste dopo l'errore
    paths.forEach((k) => {
      const s2 = {};
      ctx.ST.mark(s2, 'u1', 'i1', false);
      const domani = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const d0 = s2.u1.later.i1.d;
      if (d0 !== domani) fail(`ripasso: il primo errore deve tornare domani (${domani}), non ${d0}`);
      for (let j = 0; j < k; j++) ctx.ST.mark(s2, 'u1', 'i1', true);
      const s = s2.u1.later.i1;
      if (k === 0 && !s) fail('ripasso: dopo un errore l’esercizio deve restare in coda');
      if (k === 1 && (!s || s.s !== 1)) fail(`ripasso: secondo passo atteso s=1, trovato ${s && s.s}`);
      if (k === 2 && (!s || s.s !== 2)) fail(`ripasso: terzo passo atteso s=2, trovato ${s && s.s}`);
      if (k === 3 && s) fail('ripasso: dopo tre risposte giuste l’esercizio deve uscire dalla coda');
    });
    void store; void g0;
    // scaduti: si ripresentano solo dalla data in poi
    const s3 = {}; ctx.ST.mark(s3, 'u1', 'i1', false);
    s3.u1.later.i1.d = '2000-01-01';
    if (!ctx.ST.due(s3).some((x) => x.itemId === 'i1')) fail('ripasso: un esercizio scaduto non viene ripresentato');
    s3.u1.later.i1.d = '2999-01-01';
    if (ctx.ST.due(s3).length) fail('ripasso: un esercizio futuro viene ripresentato troppo presto');
  }
  // Estrazione: mai due volte lo stesso esercizio nella stessa sessione; il giro si rinnova.
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) {
    for (let k = 0; k < 20; k++) {
      const v = [];
      const a = ctx.ST.verificaList(u, v).map((x) => x.item.id);
      const b = ctx.ST.verificaList(u, v).map((x) => x.item.id);
      if (new Set(a).size !== a.length || new Set(b).size !== b.length) fail(`estrazione ${u.id}: esercizi ripetuti nella sessione`);
      if (a.join() === b.join()) fail(`estrazione ${u.id}: seconda sessione uguale alla prima`);
      const r = ctx.ST.ripassaList(u, 6, v).map((x) => x.item.id);
      if (new Set(r).size !== r.length) fail(`ripasso ${u.id}: esercizi ripetuti`);
      if (r.length !== Math.min(6, u.items.length)) fail(`ripasso ${u.id}: ${r.length} esercizi invece di 6`);
    }
  }

  // Ingresso per la ripresa: gli id del catalogo si risolvono.
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) {
    if (!ctx.ST.itemById(u, u.items[0].id)) fail(`studio ${u.id}: itemById non trova il primo esercizio`);
    const v = ctx.ST.verificaList(u);
    if (v.length !== ctx.ST.VERIFICA_LEN) fail(`studio ${u.id}: verifica da ${v.length}`);
    if (!v.every((x) => x.item && x.item.id)) fail(`studio ${u.id}: verifica senza item`);
  }
  // Voce registrata: ogni testo della prima deve avere l'mp3, e i file devono esistere.
  {
    const w = {};
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'audio-manifest.js'), 'utf8'),
      vm.createContext({ window: w }));
    const mappa = w.AUDIO || {};
    const cercati = [];
    for (const u of ctx.ST.units('prima')) for (const it of u.items) {
      cercati.push(it.prompt, it.explain, ...it.hints);
    }
    const senza = cercati.filter((t) => !mappa[t]);
    if (senza.length) fail(`voce: ${senza.length} testi della prima senza audio (es. «${senza[0]}»)`);
    if (cercati.length < 200) fail(`voce: solo ${cercati.length} testi controllati`);
    for (const [testo, file] of Object.entries(mappa)) {
      const p = path.join(__dirname, '..', file);
      if (!fs.existsSync(p)) { fail(`voce: manca il file ${file}`); continue; }
      const peso = fs.statSync(p).size;
      if (peso < 800 || peso > 200000) fail(`voce: peso anomalo per «${testo}» (${peso} B)`);
      if (!/^audio\/[a-z0-9-]+\.mp3$/.test(file)) fail(`voce: nome file strano ${file}`);
    }
    // Le frasi fisse dei giochi devono esserci.
    for (const f of ['Cosa viene dopo?', 'Chi è l’intruso?', 'Quale numero manca?', 'Bravissima!', 'Fantastico!']) {
      if (!mappa[f]) fail(`voce: manca la frase «${f}»`);
    }
    console.log('voci registrate:', Object.keys(mappa).length);
  }

  // Immagini delle scelte: ogni src citato deve esistere e non essere vuoto.
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) for (const it of u.items) {
    if (it.type !== 'choice') continue;
    for (const o of it.options) for (const src of String(o && o.html !== undefined ? o.html : o).matchAll(/src="([^"]+)"/g)) {
      const p = path.join(__dirname, '..', src[1]);
      if (!fs.existsSync(p)) fail(`studio ${u.id}: immagine mancante ${src[1]}`);
      else if (fs.statSync(p).size < 200) fail(`studio ${u.id}: immagine vuota ${src[1]}`);
    }
  }
  // Le materie per immagini devono avere almeno una scelta illustrata.
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) {
    if (!['art', 'tec'].includes(u.mid)) continue;
    const testoOpt = (it) => String(it.options[0] && it.options[0].html !== undefined ? it.options[0].html : it.options[0]);
    if (!u.items.some((it) => it.type === 'choice' && /<img /.test(testoOpt(it)))) {
      fail(`studio ${u.id}: unità di ${u.mid} senza alcuna scelta illustrata`);
    }
  }
  // Etichette materie: niente nomi di minori.
  for (const grade of ['prima', 'quarta']) for (const u of ctx.ST.units(grade)) {
    if (/Benedetta|Greta/.test(JSON.stringify(u))) fail(`studio ${u.id}: nome di minore`);
  }
}

for (const [t, a] of Object.entries(globalThis.giv || {})) console.log(`${t}: numeri dati min ${Math.min(...a)} max ${Math.max(...a)}`);// esempi leggibili
for (const lv of [1, 2, 3, 4]) {
  const e = ctx.G5.successioni(lv); console.log(`succ5 L${lv}:`, e.body.replace(/<[^>]+>/g, ''), '→', e.answer);
  const b = ctx.G2.salti(lv); console.log(`salti2 L${lv}:`, b.body.replace(/<[^>]+>/g, ''), '→', b.options[b.answer].html);
}
console.log(fails ? `FALLITI: ${fails}` : 'TUTTO OK');
process.exit(fails ? 1 : 0);
