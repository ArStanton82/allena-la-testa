// Verifica i generatori in Node: 2000 esercizi per gioco e livello, invarianti rigorose.
const fs = require('fs'), vm = require('vm'), path = require('path');
const ctx = { console, Math }; vm.createContext(ctx);
vm.runInContext(['util.js', 'data.js', 'gen-prima.js', 'gen-quarta.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n')
  + '\nObject.assign(this,{R,GP,GQ,pickItem,DEDUZIONE,VEROFALSO,ANALOGIE});', ctx);
let fails = 0; const fail = (m) => { if (fails++ < 30) console.log('FAIL', m); };
const N = Number(process.env.N || 2000);
const check = (name, gen) => {
  for (const lv of [1, 2, 3, 4]) for (let k = 0; k < N; k++) {
    const kid = { seen: [] };
    const ex = gen(lv, kid);
    const tag = `${name} L${lv}`;
    if (!ex.prompt || !Array.isArray(ex.hints) || !ex.hints.length || !ex.explain) fail(`${tag} campi mancanti`);
    if (/undefined|NaN/.test(JSON.stringify(ex))) { fail(`${tag} undefined/NaN: ${JSON.stringify(ex).slice(0,200)}`); }
    if (ex.type === 'choice') {
      const h = ex.options.map((o) => o.html);
      if (new Set(h).size !== h.length) fail(`${tag} opzioni duplicate ${h}`);
      if (!(ex.answer >= 0 && ex.answer < h.length)) fail(`${tag} risposta fuori range`);
      if (h.length < 2) fail(`${tag} meno di 2 opzioni`);
    } else if (ex.type === 'number') {
      if (!Number.isInteger(ex.answer) || ex.answer < 0) fail(`${tag} risposta non intera/negativa ${ex.answer}`);
    } else if (ex.type === 'sudoku') {
      const { N: n, BR, BC, puzzle, solution } = ex;
      for (let i = 0; i < n * n; i++) if (puzzle[i] && puzzle[i] !== solution[i]) fail(`${tag} puzzle≠soluzione`);
      for (let r = 0; r < n; r++) { const row = solution.slice(r*n, r*n+n); if (new Set(row).size !== n) fail(`${tag} riga`); }
      for (let c = 0; c < n; c++) { const col = []; for (let r = 0; r < n; r++) col.push(solution[r*n+c]); if (new Set(col).size !== n) fail(`${tag} colonna`); }
      for (let br = 0; br < n; br += BR) for (let bc = 0; bc < n; bc += BC) { const b = []; for (let r = br; r < br+BR; r++) for (let c = bc; c < bc+BC; c++) b.push(solution[r*n+c]); if (new Set(b).size !== n) fail(`${tag} riquadro`); }
      if (ctx.GQ.solveCount(puzzle.slice(), n, BR, BC, 2) !== 1) fail(`${tag} soluzione non unica`);
      if (k < 200) (globalThis.giv = globalThis.giv || {})[tag] = [...((globalThis.giv||{})[tag]||[]), puzzle.filter(Boolean).length];
      if (k > 200 && lv >= 3) break;
    } else if (ex.type === 'cell') {
      if (!(ex.answer >= 0 && ex.answer < ex.N * ex.N)) fail(`${tag} cella fuori griglia`);
      // ricalcola il percorso
      const D = { '↑': [-1,0], '↓': [1,0], '←': [0,-1], '→': [0,1] };
      const mk = Number(Object.keys(ex.marks)[0]);
      let r, c;
      if (lv < 3) { r = Math.floor(mk / ex.N); c = mk % ex.N; for (const m of ex.moves) { r += D[m][0]; c += D[m][1]; if (r<0||c<0||r>=ex.N||c>=ex.N) fail(`${tag} esce`); } if (r*ex.N+c !== ex.answer) fail(`${tag} arrivo sbagliato`); }
      else { r = Math.floor(ex.answer / ex.N); c = ex.answer % ex.N; for (const m of ex.moves) { r += D[m][0]; c += D[m][1]; } if (r*ex.N+c !== mk) fail(`${tag} partenza sbagliata`); }
    } else fail(`${tag} tipo sconosciuto ${ex.type}`);
    if (name === 'prima.griglie') {
      const want = { 1: 1, 2: 3, 3: 5, 4: 6 }[lv];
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
for (const [k, g] of Object.entries(ctx.GQ)) if (k !== 'solveCount') check('quarta.' + k, g);
// dati scritti a mano
for (const it of ctx.DEDUZIONE) if (!(it.a >= 0 && it.a < it.opts.length)) fail('deduzione ' + it.id);
for (const it of ctx.VEROFALSO) if (!(it.a >= 0 && it.a < 3)) fail('verofalso ' + it.id);
for (const it of ctx.ANALOGIE) if (!it.opts.includes(it.a) || new Set(it.opts).size !== 4) fail('analogia ' + it.id);
const ids = [...ctx.DEDUZIONE, ...ctx.VEROFALSO, ...ctx.ANALOGIE].map((x) => x.id);
if (new Set(ids).size !== ids.length) fail('id duplicati');
const lvCount = (L) => [1,2,3,4].map((l) => L.filter((x) => x.level === l).length).join('/');
console.log('item scritti a mano (L1/L2/L3/L4): deduzione', lvCount(ctx.DEDUZIONE), 'vero/falso', lvCount(ctx.VEROFALSO), 'analogie', lvCount(ctx.ANALOGIE));
for (const [n, L] of [['deduzione', ctx.DEDUZIONE], ['verofalso', ctx.VEROFALSO], ['analogie', ctx.ANALOGIE]])
  for (const lv of [1, 2, 3, 4]) if (L.filter((x) => x.level === lv).length < 6) fail(`${n} L${lv}: meno di 6 esercizi scritti a mano`);
for (const [t, a] of Object.entries(globalThis.giv || {})) console.log(`${t}: numeri dati min ${Math.min(...a)} max ${Math.max(...a)}`);
// esempi leggibili
for (const lv of [1,2,3,4]) { const e = ctx.GQ.successioni(lv); console.log(`succ L${lv}:`, e.body.replace(/<[^>]+>/g,''), '→', e.answer); }
for (const lv of [1,2,3,4]) { const e = ctx.GQ.bilance(lv); console.log(`bilance L${lv}:`, e.body.replace(/<\/div>/g,' | ').replace(/<[^>]+>/g,''), '→', e.answer); }
console.log(fails ? `FALLITI: ${fails}` : 'TUTTO OK');
process.exit(fails ? 1 : 0);
