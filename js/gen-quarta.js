// Generatori per la QUARTA (9 anni).
const GQ = (() => {
  // 1. Successioni numeriche
  function successioni(level) {
    if (level >= 5) {
      const h = GC.hardSeq(level, 2);
      return {
        type: 'number',
        prompt: 'Qual è il numero che viene dopo?',
        body: `<div class="seq">${h.seq.join(', ')}, <span class="q">?</span></div>`,
        answer: h.ans,
        hints: ['Calcola quanto cambia da un numero al successivo.', h.hint2],
        explain: `${h.rule} Quindi il numero dopo è ${h.ans}.`,
      };
    }
    const t = R.pick(level === 1 ? ['add', 'sub'] : level === 2 ? ['dbl', 'grow', 'alt']
      : level === 3 ? ['sq', 'fib', 'tri', 'inter'] : ['dif2', 'sq', 'inter', 'fib']);
    let seq, ans, rule, hint2;
    if (t === 'add') {
      const k = R.int(2, 9), s = R.int(1, 30);
      seq = R.range(5).map((i) => s + k * i); ans = s + 5 * k;
      rule = `Si aggiunge sempre ${k}.`; hint2 = `Da ${seq[0]} a ${seq[1]} quanto hai aggiunto? E da ${seq[1]} a ${seq[2]}?`;
    } else if (t === 'sub') {
      const k = R.int(2, 9), s = R.int(60, 99);
      seq = R.range(5).map((i) => s - k * i); ans = s - 5 * k;
      rule = `Si toglie sempre ${k}.`; hint2 = `Da ${seq[0]} a ${seq[1]} quanto hai tolto? E da ${seq[1]} a ${seq[2]}?`;
    } else if (t === 'dbl') {
      const s = R.int(1, 6);
      seq = R.range(5).map((i) => s * 2 ** i); ans = s * 32;
      rule = 'Ogni numero è il doppio di quello prima.'; hint2 = 'Le differenze crescono sempre di più: prova con una moltiplicazione invece che con un’addizione.';
    } else if (t === 'grow') {
      const s = R.int(1, 10);
      seq = [s]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + i); ans = seq[4] + 5;
      rule = 'Si aggiunge 1, poi 2, poi 3, poi 4: ogni volta uno in più. Adesso tocca a +5.';
      hint2 = 'Scrivi sotto le differenze tra un numero e l’altro: cambiano, ma seguono una regola.';
    } else if (t === 'dif2') {
      const s = R.int(2, 12);
      seq = [s]; for (let i = 2; i <= 6; i++) seq.push(seq[seq.length - 1] + i);
      ans = seq[5] + 7;
      rule = 'Le differenze crescono sempre di uno: +2, +3, +4, +5, +6 e adesso +7.';
      hint2 = 'Scrivi sotto le differenze: non sono uguali, ma la seconda è una in più della prima.';
    } else if (t === 'alt') {
      const a = R.int(3, 9), b = R.int(1, a - 1), s = R.int(5, 20);
      seq = [s]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b)); ans = seq[5] - b;
      rule = `Si alterna: +${a}, poi −${b}, poi di nuovo +${a}… Adesso tocca a −${b}.`;
      hint2 = 'Le differenze non sono tutte uguali: guardale una sì e una no.';
    } else if (t === 'sq') {
      const n0 = level >= 4 ? R.int(5, 8) : R.int(1, 4);
      seq = R.range(5).map((i) => (n0 + i) ** 2); ans = (n0 + 5) ** 2;
      rule = `Sono i numeri moltiplicati per sé stessi: ${n0}×${n0}, ${n0 + 1}×${n0 + 1}, ${n0 + 2}×${n0 + 2}… il prossimo è ${n0 + 5}×${n0 + 5}.`;
      hint2 = 'Prova a scrivere ogni numero come un numero moltiplicato per sé stesso.';
    } else if (t === 'fib') {
      const a = R.int(1, 3), b = R.int(a, 5);
      seq = [a, b]; for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]); ans = seq[5] + seq[4];
      rule = `Ogni numero è la somma dei due prima: ${seq[4]} + ${seq[5]} = ${ans}.`;
      hint2 = 'Guarda tre numeri vicini: il terzo come si ottiene dai primi due?';
    } else if (t === 'tri') {
      const s = R.int(1, 2);
      seq = R.range(5).map((i) => s * 3 ** i); ans = s * 243;
      rule = 'Ogni numero è il triplo di quello prima (×3).'; hint2 = 'Dividi ogni numero per quello prima: cosa ottieni?';
    } else {
      const a0 = R.int(1, 5), ka = R.int(1, 3), b0 = level >= 4 ? R.int(20, 40) : R.int(10, 20), kb = R.pick([5, 10]);
      seq = R.range(6).map((i) => (i % 2 === 0 ? a0 + ka * (i / 2) : b0 + kb * ((i - 1) / 2)));
      ans = a0 + ka * 3;
      rule = `Sono due successioni mescolate: nei posti dispari ${a0}, ${a0 + ka}, ${a0 + 2 * ka}… (+${ka}); nei posti pari ${b0}, ${b0 + kb}… (+${kb}). Il prossimo è nei posti dispari.`;
      hint2 = 'Guarda i numeri a salti: il 1°, il 3°, il 5°… e poi il 2°, il 4°, il 6°.';
    }
    return {
      type: 'number',
      prompt: 'Qual è il numero che viene dopo?',
      body: `<div class="seq">${seq.join(', ')}, <span class="q">?</span></div>`,
      answer: ans,
      hints: ['Calcola quanto cambia da un numero al successivo.', hint2],
      explain: `${rule} Quindi il numero dopo è ${ans}.`,
    };
  }

  // 2. Sudoku 4×4 e 6×6 con soluzione unica
  function solveCount(g, N, BR, BC, limit) {
    const full = (1 << N) - 1;
    const row = new Array(N).fill(0), col = new Array(N).fill(0), box = new Array(N).fill(0);
    const bits = new Array(1 << N).fill(0);
    for (let m = 1; m < bits.length; m++) bits[m] = bits[m >> 1] + (m & 1);
    const boxId = (r, c) => Math.floor(r / BR) * BR + Math.floor(c / BC);
    let empty = 0;
    for (let i = 0; i < g.length; i++) {
      const v = g[i];
      if (!v) { empty++; continue; }
      const bit = 1 << (v - 1), r = Math.floor(i / N), c = i % N, b = boxId(r, c);
      row[r] |= bit; col[c] |= bit; box[b] |= bit;
    }
    const rec = (left, cap) => {
      if (!left) return 1;
      let best = -1, bestMask = 0, bestCount = 10, br = 0, bc = 0, bb = 0;
      for (let i = 0; i < g.length; i++) {
        if (g[i]) continue;
        const r = Math.floor(i / N), c = i % N, b = boxId(r, c);
        const mask = full & ~(row[r] | col[c] | box[b]);
        const n = bits[mask];
        if (!n) return 0;
        if (n < bestCount) {
          bestCount = n; best = i; bestMask = mask; br = r; bc = c; bb = b;
          if (n === 1) break;
        }
      }
      let total = 0, mask = bestMask;
      while (mask && total < cap) {
        const bit = mask & -mask;
        mask -= bit;
        g[best] = bits[bit - 1] + 1; // bit = 1<<(v−1): bits[bit−1] = v−1
        row[br] |= bit; col[bc] |= bit; box[bb] |= bit;
        total += rec(left - 1, cap - total);
        row[br] ^= bit; col[bc] ^= bit; box[bb] ^= bit; g[best] = 0;
      }
      return total;
    };
    return rec(empty, limit);
  }
  // Fabbrica condivisa: le altre classi scelgono riquadri e numero di dati.
  function makeSudoku(BR, BC, minGivens) {
    const N = BR * BC;
    const pattern = (r, c) => (BC * (r % BR) + Math.floor(r / BR) + c) % N;
    const rows = [], cols = [];
    for (const b of R.shuffle(R.range(N / BR))) for (const r of R.shuffle(R.range(BR))) rows.push(b * BR + r);
    for (const s of R.shuffle(R.range(N / BC))) for (const c of R.shuffle(R.range(BC))) cols.push(s * BC + c);
    const nums = R.shuffle(R.range(N).map((x) => x + 1));
    const solution = [];
    for (const r of rows) for (const c of cols) solution.push(nums[pattern(r, c)]);
    const puzzle = solution.slice();
    let givens = N * N;
    for (const i of R.shuffle(R.range(N * N))) {
      if (givens <= minGivens) break;
      const t = puzzle[i];
      puzzle[i] = 0;
      if (solveCount(puzzle.slice(), N, BR, BC, 2) !== 1) puzzle[i] = t; else givens--;
    }
    return {
      type: 'sudoku', N, BR, BC, puzzle, solution,
      prompt: `Completa la griglia: in ogni riga, in ogni colonna e in ogni riquadro i numeri da 1 a ${N} compaiono una volta sola.`,
      body: '',
      hints: ['Comincia dalla riga, dalla colonna o dal riquadro che ha più numeri già scritti.',
        'Per una casella vuota chiediti: quali numeri NON possono andare qui, guardando riga, colonna e riquadro?'],
      explain: `In ogni riga, colonna e riquadro ogni numero da 1 a ${N} c’è una volta sola. Ecco la soluzione completa.`,
    };
  }

  function sudoku(level) {
    const [BR, BC, minGivens] = level === 1 ? [2, 2, 10] : level === 2 ? [2, 2, 6]
      : level === 3 ? [2, 3, 16] : level === 4 ? [3, 3, 30]
        : [3, 3, [27, 25, 24][level - 5]];
    return makeSudoku(BR, BC, minGivens);
  }

  // 3-5. Esercizi scritti a mano
  function deduzione(level, kid) {
    const it = pickItem(DEDUZIONE, level, kid.seen);
    return {
      type: 'choice', id: it.id, prompt: it.q, body: '',
      options: it.opts.map((o) => ({ html: o })), answer: it.a,
      hints: it.hints || ['Rileggi una frase alla volta e scrivi quello che sai di sicuro.'],
      explain: it.explain,
    };
  }
  function verofalso(level, kid) {
    const it = pickItem(VEROFALSO, level, kid.seen);
    return {
      type: 'choice', id: it.id, prompt: it.q, body: '',
      options: VF_OPTS.map((o) => ({ html: o })), answer: it.a,
      hints: it.hints || ['Usa solo quello che dicono le frasi, non quello che pensi tu.'],
      explain: it.explain,
    };
  }
  function analogie(level, kid) {
    const it = pickItem(ANALOGIE, level, kid.seen);
    const opts = R.shuffle(it.opts);
    const [x, y, z] = it.q;
    return {
      type: 'choice', id: it.id,
      prompt: 'Completa l’analogia.',
      body: `<div class="analogy"><b>${x}</b> sta a <b>${y.toLowerCase()}</b><br>come <b>${z.toLowerCase()}</b> sta a <span class="q">…?</span></div>`,
      options: opts.map((o) => ({ html: o })), answer: opts.indexOf(it.a),
      hints: [`Che legame c’è tra «${x.toLowerCase()}» e «${y.toLowerCase()}»? Dillo con una frase.`,
        `Ora usa la stessa frase partendo da «${z.toLowerCase()}».`],
      explain: it.explain,
    };
  }

  // 6. Quanto vale? (bilance con la frutta)
  function bilance(level) {
    if (level >= 5) {
      const n = level === 5 ? 5 : level === 6 ? 6 : 7;
      const F = R.sample(['🍎', '🍌', '🍇', '🍐', '🍓', '🍒', '🍊', '🥝', '🍍'], n);
      const used = [];
      const nuovo = (min) => { let v; do { v = R.int(min, 9); } while (used.includes(v)); used.push(v); return v; };
      const v = [nuovo(2)];
      for (let i = 1; i < n; i++) v.push(nuovo(1));
      const lines = [`${F[0]} + ${F[0]} = ${2 * v[0]}`];
      for (let i = 1; i < n; i++) lines.push(`${F[i - 1]} + ${F[i]} = ${v[i - 1] + v[i]}`);
      const ask = F[n - 1];
      const explain = [`${F[0]} = ${2 * v[0]} : 2 = ${v[0]}.`];
      for (let i = 1; i < n; i++) explain.push(`${F[i]} = ${v[i - 1] + v[i]} − ${v[i - 1]} = ${v[i]}.`);
      return {
        type: 'number',
        prompt: `Ogni frutto vale un numero. Quanto vale ${ask}?`,
        body: `<div class="eqs">${lines.map((l) => `<div class="eq">${l}</div>`).join('')}<div class="eq ask">${ask} = <span class="q">?</span></div></div>`,
        answer: v[n - 1],
        hints: ['Comincia dalla riga dove c’è un solo tipo di frutto.', `La catena è lunga: vai da ${F[0]} fino a ${ask}, un frutto alla volta.`],
        explain: explain.join(' '),
      };
    }
    const [A, B, C] = R.sample(['🍎', '🍌', '🍇', '🍐', '🍓', '🍒', '🍊'], 3);
    const used = [];
    const nuovo = (min) => { let v; do { v = R.int(min, 9); } while (used.includes(v)); used.push(v); return v; };
    const a = nuovo(2), b = nuovo(1), c = nuovo(1);
    const sum = (arr) => arr.join(' + ');
    let lines, ask, ans, hints, explain;
    if (level === 1) {
      const k = R.int(2, 3);
      lines = [`${sum(Array(k).fill(A))} = ${k * a}`];
      ask = A; ans = a;
      hints = ['Tutti i frutti sono uguali: valgono tutti lo stesso numero.', `Se ${k} ${A} fanno ${k * a}, un ${A} è ${k * a} diviso ${k}.`];
      explain = `${k * a} : ${k} = ${a}. Ogni ${A} vale ${a}.`;
    } else if (level === 2) {
      lines = [`${A} + ${A} = ${2 * a}`, `${A} + ${B} = ${a + b}`];
      ask = B; ans = b;
      hints = ['Comincia dalla riga dove c’è un solo tipo di frutto.', `Quanto vale ${A}? Poi usalo nella seconda riga.`];
      explain = `${A} vale ${2 * a} : 2 = ${a}. Allora ${B} vale ${a + b} − ${a} = ${b}.`;
    } else if (level === 3) {
      lines = [`${A} + ${A} + ${A} = ${3 * a}`, `${A} + ${B} = ${a + b}`, `${B} + ${B} + ${C} = ${2 * b + c}`];
      ask = C; ans = c;
      hints = ['Comincia dalla riga donde c’è un solo tipo di frutto.'.replace('donde', 'dove'), `Trova prima ${A}, poi ${B}, e solo alla fine ${C}.`];
      explain = `${A} = ${3 * a} : 3 = ${a}. ${B} = ${a + b} − ${a} = ${b}. ${C} = ${2 * b + c} − ${b} − ${b} = ${c}.`;
    } else {
      const [D] = R.sample(['🥝', '🍍', '🥭', '🍋'], 1);
      const d = nuovo(1);
      lines = [`${A} + ${A} = ${2 * a}`, `${A} + ${B} = ${a + b}`, `${B} + ${C} = ${b + c}`, `${C} + ${D} = ${c + d}`];
      ask = D; ans = d;
      hints = ['Comincia dalla riga dove c’è un solo tipo di frutto.', `La catena è lunga: ${A}, poi ${B}, poi ${C}, e solo alla fine ${D}.`];
      explain = `${A} = ${2 * a} : 2 = ${a}. ${B} = ${a + b} − ${a} = ${b}. ${C} = ${b + c} − ${b} = ${c}. ${D} = ${c + d} − ${c} = ${d}.`;
    }
    return {
      type: 'number',
      prompt: `Ogni frutto vale un numero. Quanto vale ${ask}?`,
      body: `<div class="eqs">${lines.map((l) => `<div class="eq">${l}</div>`).join('')}<div class="eq ask">${ask} = <span class="q">?</span></div></div>`,
      answer: ans, hints, explain,
    };
  }

  // 7. Il robot sulla griglia (coordinate tipo battaglia navale)
  const DIRS = { '↑': [-1, 0], '↓': [1, 0], '←': [0, -1], '→': [0, 1] };
  const OPP = { '↑': '↓', '↓': '↑', '←': '→', '→': '←' };
  const cellName = (r, c) => 'ABCDE'[c] + (r + 1);
  function robot(level, opt) {
    const o = opt || {};
    const N = 5;
    const steps = o.steps || (level === 1 ? 3 : level === 2 ? R.int(5, 6)
      : level === 3 ? R.int(4, 5) : level === 4 ? 7 : level === 5 ? 8 : level === 6 ? 9 : 10);
    let r = R.int(0, N - 1), c = R.int(0, N - 1);
    const path = [[r, c]], moves = [];
    for (let i = 0; i < steps; i++) {
      const valid = Object.keys(DIRS).filter((d) => {
        const [dr, dc] = DIRS[d];
        const nr = r + dr, nc = c + dc;
        return nr >= 0 && nr < N && nc >= 0 && nc < N && (!moves.length || d !== OPP[moves[moves.length - 1]]);
      });
      const d = R.pick(valid);
      r += DIRS[d][0]; c += DIRS[d][1];
      moves.push(d); path.push([r, c]);
    }
    const start = path[0], end = path[path.length - 1];
    const reverse = o.reverse !== undefined ? o.reverse : level >= 3;
    const marks = {};
    if (reverse) marks[end[0] * N + end[1]] = '🏁'; else marks[start[0] * N + start[1]] = '🤖';
    const target = reverse ? start : end;
    return {
      type: 'cell', N, marks, moves, reverse,
      prompt: reverse ? 'Il robot è arrivato alla bandierina 🏁 seguendo queste frecce. Da quale casella era partito? Toccala.'
        : 'Dove arriva il robot 🤖 se segue queste frecce? Tocca la casella.',
      body: `<div class="cmds">${moves.map((m) => `<span>${m}</span>`).join('')}</div>`,
      answer: target[0] * N + target[1],
      answerName: cellName(target[0], target[1]),
      hints: reverse
        ? ['Parti dalla bandierina e rifai il percorso al contrario.', 'Al contrario si parte dall’ultima freccia e ogni freccia si gira: → diventa ←, ↑ diventa ↓.']
        : ['Segui le frecce una alla volta, con il dito sulla griglia.', `Dopo le prime 2 frecce il robot è in ${cellName(...path[2])}.`],
      explain: `Il percorso è: ${path.map((p) => cellName(p[0], p[1])).join(' → ')}. ${reverse ? 'Era partito' : 'Arriva'} in ${cellName(target[0], target[1])}.`,
    };
  }

  return { successioni, sudoku, makeSudoku, deduzione, verofalso, analogie, bilance, robot, solveCount };
})();
