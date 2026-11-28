// Generatori per SECONDA (7 anni), TERZA (8 anni) e QUINTA (10 anni).
// Usano gli stessi tipi dell'interfaccia (choice / number / sudoku / cell) e
// riutilizzano le fabbriche di GP/GQ. Ogni classe ha 4 livelli e giochi propri.

const GC = (() => {
  const opt = (h) => ({ html: String(h) });
  const uniq = (a) => [...new Set(a)];
  const row = (items, cls = '') => `<div class="row big ${cls}">${items.map((e) => `<span class="tok">${e}</span>`).join('')}</div>`;
  const eqs = (lines, ask) => `<div class="eqs">${lines.map((l) => `<div class="eq">${l}</div>`).join('')}<div class="eq ask">${ask} = <span class="q">?</span></div></div>`;

  // Tre opzioni numeriche distinte (i trabocchetti non devono mai diventare la risposta).
  function numOpts(ans, traps) {
    const vals = [ans];
    for (const t of traps) {
      if (vals.length >= 3) break;
      if (Number.isInteger(t) && t >= 0 && !vals.includes(t)) vals.push(t);
    }
    let p = 1;
    while (vals.length < 3) {
      const c = ans + p;
      if (!vals.includes(c)) vals.push(c);
      p++;
    }
    const list = R.shuffle(vals.slice(0, 3));
    return { options: list.map((v) => opt(`<b>${v}</b>`)), answer: list.indexOf(ans) };
  }

  // Opzioni-immagine distinte prese da un serbatoio.
  function emoOpts(ans, pool, n) {
    const k = n || 3;
    const vals = [ans];
    for (const p of R.shuffle(uniq(pool))) {
      if (vals.length >= k) break;
      if (!vals.includes(p)) vals.push(p);
    }
    const list = R.shuffle(vals);
    return { options: list.map((v) => opt(v)), answer: list.indexOf(ans) };
  }

  // Catena di frutti: una riga con un solo tipo, poi righe a due frutti.
  // rows = passi dopo la prima riga (0 = si chiede il primo frutto).
  function fruitChain(rows) {
    const POOL = ['🍎', '🍌', '🍇', '🍓', '🍐', '🍒', '🍊', '🥝', '🍍', '🍉', '🍑'];
    const F = R.sample(POOL, rows + 1);
    const used = [];
    const nuovo = (min) => { let v; do { v = R.int(min, 9); } while (used.includes(v)); used.push(v); return v; };
    const v = R.range(rows + 1).map((i) => nuovo(i === 0 ? 2 : 1));
    const lines = [`${F[0]} + ${F[0]} = ${2 * v[0]}`];
    for (let i = 1; i <= rows; i++) lines.push(`${F[i - 1]} + ${F[i]} = ${v[i - 1] + v[i]}`);
    const steps = [`${F[0]} = ${2 * v[0]} : 2 = ${v[0]}.`];
    for (let i = 1; i <= rows; i++) steps.push(`${F[i]} = ${v[i - 1] + v[i]} − ${v[i - 1]} = ${v[i]}.`);
    return {
      lines, ask: F[rows], ans: v[rows],
      hints: ['Comincia dalla riga dove c’è un solo tipo di frutto: vale la metà del numero scritto.',
        'Poi usa il valore trovato nella riga dopo, e vai avanti così.'],
      explain: steps.join(' '),
    };
  }

  // Quadrato latino 3×3: il ❓ deve avere un solo candidato, e al livello 4
  // servono sia la riga sia la colonna (nessuna delle due completa).
  function latin3(level, sy) {
    const base = R.shuffle([[0, 1, 2], [1, 2, 0], [2, 0, 1]]);
    const p = R.shuffle([0, 1, 2]);
    const grid = base.map((r) => p.map((c) => r[c]));
    const nh = level === 1 ? 1 : level === 2 ? 3 : level === 3 ? 5 : 6;
    let best = null;
    for (let t = 0; t < 900 && !best; t++) {
      const hidden = R.sample(R.range(9), nh);
      const ask = hidden[0];
      const r = Math.floor(ask / 3), c = ask % 3;
      const known = (i) => !hidden.includes(i);
      const rowK = [0, 1, 2].filter((cc) => cc !== c && known(r * 3 + cc)).map((cc) => grid[r][cc]);
      const colK = [0, 1, 2].filter((rr) => rr !== r && known(rr * 3 + c)).map((rr) => grid[rr][c]);
      const cand = [0, 1, 2].filter((v) => !rowK.includes(v) && !colK.includes(v));
      if (cand.length !== 1) continue;
      const full = rowK.length === 2 || colK.length === 2;
      if (level === 2 && !full) continue;
      if (level === 3 && full && t < 650) continue;
      if (level === 4 && full) continue;
      best = { hidden, ask, rowK, colK, ans: cand[0] };
    }
    if (!best) return latin3(3, sy);
    const { hidden, ask, rowK, colK, ans } = best;
    const cells = R.range(9).map((i) => {
      const v = grid[Math.floor(i / 3)][i % 3];
      if (i === ask) return '<div class="gcell ask">❓</div>';
      if (hidden.includes(i)) return '<div class="gcell empty"></div>';
      return `<div class="gcell">${sy[v]}</div>`;
    }).join('');
    const list = (a) => (a.length ? a.map((v) => sy[v]).join(' ') : 'niente');
    return {
      type: 'choice', big: true, grid, hidden, ask, symbols: sy,
      prompt: 'Cosa va al posto del ❓?',
      speak: 'In ogni riga e in ogni colonna ogni disegno c’è una volta sola. Cosa va al posto del punto interrogativo?',
      body: `<p class="rule">In ogni riga ➡️ e in ogni colonna ⬇️ ogni disegno c’è <b>una volta sola</b>.</p><div class="mini-grid">${cells}</div>`,
      ...emoOpts(sy[ans], sy, 3),
      hints: ['Guarda la riga del ❓: quali disegni ci sono già?', 'Ora guarda anche la colonna, dall’alto in basso: il disegno giusto è quello che manca in tutte e due.'],
      explain: `Nella riga c’è: ${list(rowK)}. Nella colonna c’è: ${list(colK)}. Manca solo ${sy[ans]}.`,
    };
  }

  // Esercizi scritti a mano: una sola risposta, aiutino di ripiego sempre presente.
  function bankChoice(list, level, kid) {
    const it = pickItem(list, level, kid.seen);
    return {
      type: 'choice', id: it.id, prompt: it.q, body: '',
      options: it.opts.map(opt), answer: it.a,
      hints: it.hints || ['Rileggi una frase alla volta e segnati quello che sai di sicuro.'],
      explain: it.explain,
    };
  }
  function bankVF(list, level, kid) {
    const it = pickItem(list, level, kid.seen);
    return {
      type: 'choice', id: it.id, prompt: it.q, body: '',
      options: SI_NO_NSP.map(opt), answer: it.a,
      hints: it.hints || ['Usa solo quello che dicono le frasi, non quello che sai già.'],
      explain: it.explain,
    };
  }
  function bankAnalogie(list, level, kid) {
    const it = pickItem(list, level, kid.seen);
    const opts = R.shuffle(it.opts);
    const [x, y, z] = it.q;
    return {
      type: 'choice', id: it.id, prompt: 'Completa l’analogia.',
      body: `<div class="analogy"><b>${x}</b> sta a <b>${y.toLowerCase()}</b><br>come <b>${z.toLowerCase()}</b> sta a <span class="q">…?</span></div>`,
      options: opts.map(opt), answer: opts.indexOf(it.a),
      hints: [`Che legame c’è tra «${x.toLowerCase()}» e «${y.toLowerCase()}»? Dillo con una frase.`,
        `Ora usa la stessa frase partendo da «${z.toLowerCase()}».`],
      explain: it.explain,
    };
  }

  return { opt, uniq, row, eqs, numOpts, emoOpts, fruitChain, latin3, bankChoice, bankVF, bankAnalogie };
})();

// =============================================================== SECONDA ===
const G2 = (() => {
  const EM = ['🔴', '🔵', '🟡', '🟢', '⭐', '🍎', '🐶', '🌸', '🚗', '🎈', '🟣', '🟠', '🧩', '🚀', '🐸', '🍇', '🦋', '🌙'];
  const UNITS = { 1: ['AB', 'ABC'], 2: ['AAB', 'ABB', 'ABBA', 'ABBB'], 3: ['AABB', 'ABAC', 'ABCB', 'AABC'], 4: ['ABAC', 'ABCB', 'AABBC', 'ABBCC', 'ABCAB'] };

  function sequenze(level) {
    const unit = R.pick(UNITS[level]);
    const letters = GC.uniq([...unit]);
    const em = R.sample(EM, letters.length + 1);
    const map = {}; letters.forEach((l, i) => (map[l] = em[i]));
    const L = unit.length;
    const shown = L * 2 + R.int(0, L - 1);
    const seq = R.range(shown).map((i) => map[unit[i % L]]);
    const ans = map[unit[shown % L]];
    const group = unit.split('').map((l) => map[l]).join(' ');
    const o = GC.emoOpts(ans, EM, 3);
    return {
      type: 'choice', big: true, prompt: 'Cosa viene dopo?',
      speak: 'Guarda i disegni. Quale viene dopo?',
      body: GC.row([...seq, '❓']), options: o.options, answer: o.answer,
      hints: ['Dì i disegni ad alta voce, uno alla volta: quali si ripetono?', `Il gruppo che si ripete è: ${group}`],
      explain: `Il gruppo ${group} si ripete sempre uguale, quindi dopo viene ${ans}.`,
    };
  }

  const SIMPLE = [
    { n: 'frutti', one: 'un frutto', e: ['🍎', '🍌', '🍐', '🍇', '🍓', '🍊', '🍉'] },
    { n: 'animali', one: 'un animale', e: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐸'] },
    { n: 'mezzi di trasporto', one: 'un mezzo di trasporto', e: ['🚗', '🚌', '🚲', '✈️', '🚂', '⛵', '🚜'] },
    { n: 'vestiti', one: 'un vestito', e: ['👕', '👖', '🧦', '🧢', '👗', '🧤', '👟'] },
    { n: 'strumenti musicali', one: 'uno strumento musicale', e: ['🎸', '🎹', '🥁', '🎻', '🎺', '🎷', '🪗'] },
  ];
  const SUBTLE = [
    { n: 'animali che volano', e: ['🐦', '🦋', '🐝', '🦉', '🦇', '🦆'], out: ['🐟', '🐶', '🐢', '🐘'], why: 'non vola' },
    { n: 'cose con le ruote', e: ['🚗', '🚌', '🚲', '🛴', '🚚', '🚜'], out: ['⛵', '🪑', '🍎', '🐸'], why: 'non ha le ruote' },
    { n: 'cose gialle', e: ['🍌', '🌻', '⭐', '🧀', '🍋', '🌽'], out: ['🍎', '🔵', '🐸', '🍇'], why: 'non è giallo' },
    { n: 'cose che si bevono', e: ['🥛', '🧃', '☕', '🍵', '🥤', '🧋'], out: ['🍞', '🍕', '🧀', '🍎'], why: 'non si beve' },
    { n: 'animali con 4 zampe', e: ['🐶', '🐱', '🐮', '🐴', '🐷', '🐻'], out: ['🐔', '🐟', '🐍', '🦋'], why: 'non ha 4 zampe' },
    { n: 'cose da indossare', e: ['👕', '👖', '🧢', '🧦', '👗', '🧤'], out: ['🪑', '📚', '🍎', '🚗'], why: 'non si indossa' },
    { n: 'cose fredde', e: ['❄️', '🧊', '🍦', '⛄', '🥶', '🍧'], out: ['🔥', '☀️', '☕', '🌶️'], why: 'non è freddo' },
  ];
  function intruso(level) {
    const k = level === 1 ? 3 : level === 4 ? 5 : 4;
    let cat, out, why;
    if (level >= 3) {
      cat = R.pick(SUBTLE); out = R.pick(cat.out); why = cat.why;
    } else {
      cat = R.pick(SIMPLE);
      const b = R.pick(SIMPLE.filter((g) => g !== cat));
      out = R.pick(b.e); why = `non è ${cat.one}`;
    }
    const ins = R.sample(cat.e, k);
    const all = R.shuffle([...ins, out]);
    return {
      type: 'choice', big: true, prompt: 'Chi è l’intruso?',
      speak: 'Uno di questi disegni non va con gli altri. Qual è l’intruso?',
      body: '', options: all.map(GC.opt), answer: all.indexOf(out),
      hints: ['Che cosa hanno in comune quasi tutti i disegni?', `Quasi tutti sono ${cat.n}. Chi non lo è?`],
      explain: `${ins.join(' ')} sono ${cat.n}. ${out} no: ${why}.`,
    };
  }

  function salti(level) {
    const step = level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 5 : 10;
    const back = level >= 2 && Math.random() < 0.35;
    const start = level === 1 ? R.int(1, 10)
      : level === 2 ? (back ? R.int(16, 30) : R.int(1, 20))
        : level === 3 ? (back ? R.int(40, 70) : R.int(1, 40))
          : (back ? R.int(60, 95) : R.int(1, 40));
    const seq = R.range(6).map((i) => start + (back ? -step : step) * i);
    const miss = level === 1 ? 5 : R.int(1, 4);
    const ans = seq[miss], prev = seq[miss - 1];
    const shown = seq.map((n, i) => (i === miss ? '❓' : `<b>${n}</b>`));
    const o = GC.numOpts(ans, [prev + 1, prev - 1, ans + step, ans - step]);
    return {
      type: 'choice', big: true, prompt: 'Quale numero manca?',
      speak: 'Quale numero manca al posto del punto interrogativo?',
      body: GC.row(shown, 'nums'), options: o.options, answer: o.answer,
      hints: ['Leggi i numeri ad alta voce, uno dopo l’altro.', `Qui si ${back ? 'torna indietro' : 'va avanti'} di ${step} alla volta.`],
      explain: `Si conta ${back ? 'all’indietro' : 'in avanti'} di ${step} alla volta: dopo ${prev} viene ${ans}.`,
    };
  }

  const ST = [
    [['🛏️', 'mi sveglio'], ['🥛', 'faccio colazione'], ['🎒', 'vado a scuola'], ['🏠', 'torno a casa']],
    [['🌰', 'il seme'], ['🌱', 'il germoglio'], ['🌿', 'la piantina'], ['🌻', 'il fiore']],
    [['📄', 'il foglio'], ['✏️', 'il disegno'], ['🖍️', 'i colori'], ['🖼️', 'il quadro']],
    [['🧴', 'lo shampoo'], ['🚿', 'l’acqua'], ['🧼', 'la schiuma'], ['✨', 'i capelli puliti']],
    [['🌾', 'il grano'], ['🥣', 'la farina'], ['🍞', 'l’impasto'], ['🥖', 'il pane']],
    [['📦', 'il pacco'], ['🎀', 'il nastro'], ['🎁', 'il regalo'], ['🎉', 'la festa']],
    [['🌧️', 'la pioggia'], ['☂️', 'l’ombrello'], ['💧', 'le pozzanghere'], ['🌈', 'l’arcobaleno']],
    [['🔔', 'la sveglia'], ['🪥', 'i denti'], ['👕', 'mi vesto'], ['🚌', 'l’autobus']],
  ];
  function storie(level) {
    const st = R.pick(ST);
    const miss = level === 1 ? 3 : level === 2 ? 2 : level === 3 ? 0 : R.pick([1, 2]);
    const ans = st[miss][0];
    const cur = st.map((x) => x[0]);
    const pool = GC.uniq(ST.flat().map((x) => x[0]).filter((e) => !cur.includes(e)));
    const o = GC.emoOpts(ans, pool, 3);
    const shown = st.map((x, i) => (i === miss ? '❓' : x[0]));
    return {
      type: 'choice', big: true, prompt: 'Cosa manca nella storia?',
      speak: 'Guarda la storia da sinistra a destra. Cosa manca al posto del punto interrogativo?',
      body: `<div class="row big story">${shown.map((e) => `<span class="tok">${e}</span>`).join('<span class="arrow">➜</span>')}</div>`,
      options: o.options, answer: o.answer,
      hints: ['Racconta la storia: cosa succede prima e cosa dopo?',
        miss === 0 ? 'Cosa c’era prima di tutto?' : miss === 3 ? 'Come finisce la storia?' : 'Cosa succede in mezzo?'],
      explain: `La storia è: ${st.map((x) => x[1]).join(', poi ')}. Mancava ${st[miss][1]} ${st[miss][0]}.`,
    };
  }

  function griglie(level) {
    const sy = R.sample(['🍎', '🍌', '🍇', '🐶', '🐱', '🐰', '⭐', '❤️', '🌸', '🔴', '🔵', '🟡', '🟢', '🦋'], 3);
    return GC.latin3(level, sy);
  }

  function bilance(level) {
    const f = GC.fruitChain([0, 1, 1, 2][level - 1]);
    const o = GC.numOpts(f.ans, [f.ans + 1, f.ans - 1, f.ans * 2]);
    return {
      type: 'choice', prompt: `Ogni frutto vale un numero. Quanto vale ${f.ask}?`,
      body: GC.eqs(f.lines, f.ask), options: o.options, answer: o.answer,
      hints: f.hints, explain: f.explain,
    };
  }

  return { sequenze, intruso, salti, storie, griglie, bilance };
})();

// ================================================================= TERZA ===
const G3 = (() => {
  function successioni(level) {
    const t = R.pick(level === 1 ? ['add', 'sub'] : level === 2 ? ['dbl', 'grow', 'alt']
      : level === 3 ? ['sq', 'tri', 'inter'] : ['dif2', 'fib', 'sq', 'inter']);
    let seq, ans, rule, hint2;
    if (t === 'add') {
      const k = R.int(2, 7), s = R.int(1, 20);
      seq = R.range(5).map((i) => s + k * i); ans = s + 5 * k;
      rule = `Si aggiunge sempre ${k}.`; hint2 = `Da ${seq[0]} a ${seq[1]} quanto aggiungi? E da ${seq[1]} a ${seq[2]}?`;
    } else if (t === 'sub') {
      const k = R.int(2, 7), s = R.int(40, 80);
      seq = R.range(5).map((i) => s - k * i); ans = s - 5 * k;
      rule = `Si toglie sempre ${k}.`; hint2 = `Da ${seq[0]} a ${seq[1]} quanto togli? E da ${seq[1]} a ${seq[2]}?`;
    } else if (t === 'dbl') {
      const s = R.int(1, 5);
      seq = R.range(5).map((i) => s * 2 ** i); ans = s * 32;
      rule = 'Ogni numero è il doppio di quello prima.'; hint2 = 'Le differenze crescono: prova una moltiplicazione invece di un’addizione.';
    } else if (t === 'grow') {
      const s = R.int(1, 8); seq = [s];
      for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + i);
      ans = seq[4] + 5;
      rule = 'Si aggiunge 1, poi 2, poi 3, poi 4: adesso tocca a +5.';
      hint2 = 'Scrivi sotto le differenze: cambiano, ma crescono di uno alla volta.';
    } else if (t === 'alt') {
      const a = R.int(3, 8), b = R.int(1, a - 1), s = R.int(5, 15);
      seq = [s]; for (let i = 1; i < 5; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b));
      ans = seq[4] + a;
      rule = `Si alterna: +${a}, −${b}, +${a}, −${b}… il prossimo passo è +${a}.`;
      hint2 = 'Le differenze non sono tutte uguali: guardale una sì e una no.';
    } else if (t === 'sq') {
      const n0 = level >= 4 ? R.int(3, 5) : R.int(1, 3);
      seq = R.range(5).map((i) => (n0 + i) ** 2); ans = (n0 + 5) ** 2;
      rule = `Sono i numeri moltiplicati per sé stessi: ${n0}×${n0}, ${n0 + 1}×${n0 + 1}… il prossimo è ${n0 + 5}×${n0 + 5}.`;
      hint2 = 'Prova a scrivere ogni numero come un numero per sé stesso.';
    } else if (t === 'tri') {
      const s = R.int(1, 2);
      seq = R.range(5).map((i) => s * 3 ** i); ans = s * 243;
      rule = 'Ogni numero è il triplo di quello prima (×3).'; hint2 = 'Dividi ogni numero per quello prima: cosa ottieni?';
    } else if (t === 'dif2') {
      const s = R.int(1, 6); seq = [s];
      for (let i = 2; i <= 6; i++) seq.push(seq[seq.length - 1] + i);
      ans = seq[5] + 7;
      rule = 'Le differenze crescono di uno: +2, +3, +4, +5, +6 e adesso +7.';
      hint2 = 'Scrivi le differenze: la seconda è sempre una in più della prima.';
    } else if (t === 'fib') {
      const a = R.int(1, 3), b = R.int(a, 4);
      seq = [a, b]; for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]);
      ans = seq[5] + seq[4];
      rule = `Ogni numero è la somma dei due prima: ${seq[4]} + ${seq[5]} = ${ans}.`;
      hint2 = 'Guarda tre numeri vicini: il terzo come si ottiene dai primi due?';
    } else {
      const a0 = R.int(1, 4), ka = R.int(1, 3), b0 = R.int(10, 25), kb = R.pick([5, 10]);
      seq = R.range(6).map((i) => (i % 2 === 0 ? a0 + ka * (i / 2) : b0 + kb * ((i - 1) / 2)));
      ans = a0 + ka * 3;
      rule = `Due successioni mescolate: nei posti dispari si aggiunge ${ka}, nei posti pari si aggiunge ${kb}. Il prossimo è nei posti dispari.`;
      hint2 = 'Guarda i numeri a salti: il 1°, il 3°, il 5°… e poi il 2°, il 4°, il 6°.';
    }
    return {
      type: 'number', prompt: 'Qual è il numero che viene dopo?',
      body: `<div class="seq">${seq.join(', ')}, <span class="q">?</span></div>`,
      answer: ans, hints: ['Calcola quanto cambia da un numero al successivo.', hint2],
      explain: `${rule} Quindi il numero dopo è ${ans}.`,
    };
  }

  function sudoku(level) {
    return level === 4 ? GQ.makeSudoku(2, 3, 16) : GQ.makeSudoku(2, 2, [12, 10, 8][level - 1]);
  }

  function bilance(level) {
    const f = GC.fruitChain([0, 1, 2, 3][level - 1]);
    return {
      type: 'number', prompt: `Ogni frutto vale un numero. Quanto vale ${f.ask}?`,
      body: GC.eqs(f.lines, f.ask), answer: f.ans, hints: f.hints, explain: f.explain,
    };
  }

  function robot(level) {
    return GQ.robot(level, { steps: [3, 4, 5, 6][level - 1], reverse: false });
  }

  return {
    successioni, sudoku, bilance, robot,
    deduzione: (lv, kid) => GC.bankChoice(DEDUZIONE_3, lv, kid),
    verofalso: (lv, kid) => GC.bankVF(VEROFALSO_3, lv, kid),
    analogie: (lv, kid) => GC.bankAnalogie(ANALOGIE_3, lv, kid),
  };
})();

// ================================================================= QUINTA ===
const G5 = (() => {
  function successioni(level) {
    const t = R.pick(level === 1 ? ['add', 'sub'] : level === 2 ? ['grow', 'dbl', 'alt']
      : level === 3 ? ['sq', 'tri', 'fib', 'inter'] : ['dif2', 'cube', 'inter', 'sq']);
    let seq, ans, rule, hint2;
    if (t === 'add') {
      const k = R.int(3, 9), s = R.int(2, 40);
      seq = R.range(6).map((i) => s + k * i); ans = s + 6 * k;
      rule = `Si aggiunge sempre ${k}.`; hint2 = `Da ${seq[0]} a ${seq[1]} quanto aggiungi? È sempre lo stesso?`;
    } else if (t === 'sub') {
      const k = R.int(3, 9), s = R.int(60, 120);
      seq = R.range(6).map((i) => s - k * i); ans = s - 6 * k;
      rule = `Si toglie sempre ${k}.`; hint2 = 'Scrivi le differenze: sono tutte negative e uguali.';
    } else if (t === 'grow') {
      const s = R.int(2, 12); seq = [s];
      for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + i);
      ans = seq[5] + 6;
      rule = 'Si aggiunge 1, 2, 3, 4, 5: adesso tocca a +6.';
      hint2 = 'Le differenze non sono uguali: scrivile sotto, crescono di uno.';
    } else if (t === 'dbl') {
      const s = R.int(1, 6);
      seq = R.range(6).map((i) => s * 2 ** i); ans = s * 64;
      rule = 'Ogni numero è il doppio di quello prima.'; hint2 = 'Dividi ogni numero per quello prima.';
    } else if (t === 'alt') {
      const a = R.int(4, 9), b = R.int(1, a - 1), s = R.int(10, 30);
      seq = [s]; for (let i = 1; i < 6; i++) seq.push(seq[i - 1] + (i % 2 ? a : -b));
      ans = seq[5] - b;
      rule = `Si alterna: +${a}, −${b}, +${a}, −${b}, +${a}, e adesso −${b}.`;
      hint2 = 'Guarda le differenze una sì e una no: sono due regole che si alternano.';
    } else if (t === 'sq') {
      const n0 = level >= 4 ? R.int(4, 7) : R.int(2, 5);
      seq = R.range(6).map((i) => (n0 + i) ** 2); ans = (n0 + 6) ** 2;
      rule = `Sono i quadrati dei numeri da ${n0} in poi: il prossimo è ${n0 + 6}×${n0 + 6}.`;
      hint2 = 'Scrivi ogni numero come un numero moltiplicato per sé stesso.';
    } else if (t === 'tri') {
      const s = R.int(1, 2);
      seq = R.range(6).map((i) => s * 3 ** i); ans = s * 729;
      rule = 'Ogni numero è il triplo di quello prima (×3).'; hint2 = 'Dividi ogni numero per quello prima.';
    } else if (t === 'fib') {
      const a = R.int(1, 4), b = R.int(a, 6);
      seq = [a, b]; for (let i = 2; i < 6; i++) seq.push(seq[i - 1] + seq[i - 2]);
      ans = seq[5] + seq[4];
      rule = `Ogni numero è la somma dei due prima: ${seq[4]} + ${seq[5]} = ${ans}.`;
      hint2 = 'Guarda tre numeri vicini: il terzo come si ottiene dai primi due?';
    } else if (t === 'dif2') {
      const s = R.int(2, 10); seq = [s];
      for (let i = 2; i <= 6; i++) seq.push(seq[seq.length - 1] + i);
      ans = seq[5] + 7;
      rule = 'Le differenze crescono di uno: +2, +3, +4, +5, +6 e adesso +7.';
      hint2 = 'Scrivi le differenze: la seconda è sempre una in più della prima.';
    } else if (t === 'cube') {
      const n0 = R.int(1, 3);
      seq = R.range(6).map((i) => (n0 + i) ** 3); ans = (n0 + 6) ** 3;
      rule = `Sono i numeri moltiplicati per sé stessi tre volte: il prossimo è ${n0 + 6}×${n0 + 6}×${n0 + 6}.`;
      hint2 = 'Prova a scrivere ogni numero come un numero per sé stesso per sé stesso.';
    } else {
      const a0 = R.int(2, 7), ka = R.int(2, 5), b0 = R.int(40, 80), kb = R.pick([5, 10]);
      seq = R.range(6).map((i) => (i % 2 === 0 ? a0 + ka * (i / 2) : b0 + kb * ((i - 1) / 2)));
      ans = a0 + ka * 3;
      rule = `Due successioni mescolate: nei posti dispari +${ka}, nei posti pari +${kb}. Il prossimo è nei posti dispari.`;
      hint2 = 'Guarda i numeri a salti: il 1°, il 3°, il 5°… e poi il 2°, il 4°, il 6°.';
    }
    return {
      type: 'number', prompt: 'Qual è il numero che viene dopo?',
      body: `<div class="seq">${seq.join(', ')}, <span class="q">?</span></div>`,
      answer: ans, hints: ['Calcola quanto cambia da un numero al successivo.', hint2],
      explain: `${rule} Quindi il numero dopo è ${ans}.`,
    };
  }

  function sudoku(level) {
    return level === 1 ? GQ.makeSudoku(2, 2, 10)
      : level === 2 ? GQ.makeSudoku(2, 2, 6)
        : level === 3 ? GQ.makeSudoku(2, 3, 16)
          : GQ.makeSudoku(3, 3, 30);
  }

  // Sistemi di equazioni con la frutta: da due righe fino a tre incognite.
  function sistemi(level) {
    const F = R.sample(['🍎', '🍌', '🍇', '🍓', '🍐', '🥝', '🍍', '🍒', '🍉'], 3);
    const used = [];
    const nuovo = (min) => { let v; do { v = R.int(min, 9); } while (used.includes(v)); used.push(v); return v; };
    const a = nuovo(2), b = nuovo(1), c = nuovo(1);
    const s1 = a + b, s2 = b + c, s3 = a + c;
    let lines, ask, ans, hints, explain;
    if (level === 1) {
      lines = [`${F[0]} + ${F[0]} = ${2 * a}`, `${F[0]} + ${F[1]} = ${s1}`];
      ask = F[1]; ans = b;
      hints = ['Comincia dalla riga con un solo tipo di frutto.', 'Poi usa il valore trovato nella seconda riga.'];
      explain = `${F[0]} = ${2 * a} : 2 = ${a}. ${F[1]} = ${s1} − ${a} = ${b}.`;
    } else if (level === 2) {
      lines = [`${F[0]} + ${F[1]} = ${s1}`, `${F[0]} + ${F[0]} + ${F[1]} = ${s1 + a}`];
      ask = F[0]; ans = a;
      hints = ['Confronta le due righe: cosa cambia?', 'Nella seconda riga c’è un frutto in più: la differenza è proprio il suo valore.'];
      explain = `La seconda riga ha un ${F[0]} in più della prima: ${s1 + a} − ${s1} = ${a}.`;
    } else if (level === 3) {
      lines = [`${F[0]} + ${F[1]} = ${s1}`, `${F[1]} + ${F[2]} = ${s2}`, `${F[0]} + ${F[2]} = ${s3}`];
      ask = `${F[0]} + ${F[1]} + ${F[2]}`; ans = a + b + c;
      hints = ['Somma tutte e tre le righe: ogni frutto quante volte compare?', 'Nella somma ogni frutto è contato due volte: dividi per 2.'];
      explain = `Sommando le tre righe ogni frutto compare due volte: ${s1} + ${s2} + ${s3} = ${2 * (a + b + c)}. La metà è ${a + b + c}.`;
    } else {
      lines = [`${F[0]} + ${F[1]} = ${s1}`, `${F[1]} + ${F[2]} = ${s2}`, `${F[0]} + ${F[2]} = ${s3}`];
      ask = `2 × ${F[0]} + ${F[2]}`; ans = 2 * a + c;
      hints = ['Somma le righe dove compare un frutto e togli quella dove non compare: ottieni il doppio di quel frutto.', 'Fallo per due frutti, poi calcola l’espressione richiesta.'];
      explain = `(${s1} + ${s3} − ${s2}) : 2 = ${a}, quindi ${F[0]} = ${a}. (${s2} + ${s3} − ${s1}) : 2 = ${c}, quindi ${F[2]} = ${c}. Allora 2 × ${a} + ${c} = ${2 * a + c}.`;
    }
    return {
      type: 'number', prompt: `Ogni frutto vale un numero. Quanto vale ${ask}?`,
      body: GC.eqs(lines, ask), answer: ans, hints, explain,
    };
  }

  // Quanti modi? Combinatoria concreta, sempre con risposta intera.
  function combinatoria(level) {
    const t = R.pick(level === 1 ? ['outfit', 'coppie'] : level === 2 ? ['partite', 'lettere2']
      : level === 3 ? ['cifre2', 'scelte2'] : ['scelte2', 'cifre3', 'lettere3']);
    let prompt, body, ans, explain, hints;
    if (t === 'outfit') {
      const A = R.int(2, 4), B = R.int(2, 4);
      prompt = `Hai ${A} magliette e ${B} pantaloni. Quanti abbinamenti diversi puoi fare, scegliendo una maglietta e un pantalone?`;
      body = `<div class="row big"><span class="tok">${'👕'.repeat(A)}</span><span class="tok">${'👖'.repeat(B)}</span></div>`;
      ans = A * B;
      hints = [`Fissa una maglietta: con quanti pantaloni la puoi mettere?`, `Poi moltiplichi per le ${A} magliette.`];
      explain = `Per ogni maglietta ci sono ${B} pantaloni: ${A} × ${B} = ${ans}.`;
    } else if (t === 'coppie') {
      const A = R.int(2, 4), B = R.int(2, 5);
      prompt = `In una classe ci sono ${A} bambini e ${B} bambine. Quante coppie diverse (un bambino e una bambina) si possono formare?`;
      body = `<div class="row big"><span class="tok">${'🧒'.repeat(A)}</span><span class="tok">${'👧'.repeat(B)}</span></div>`;
      ans = A * B;
      hints = ['Fissa un bambino: con quante bambine puoi farlo accoppiare?', 'Poi moltiplichi per il numero di bambini.'];
      explain = `Ogni bambino può fare coppia con ${B} bambine: ${A} × ${B} = ${ans}.`;
    } else if (t === 'partite') {
      const N = R.int(3, 6);
      prompt = `In un torneo ci sono ${N} squadre: ognuna gioca una volta contro tutte le altre. Quante partite si disputano in tutto?`;
      body = '<p class="rule">Ogni partita mette in campo DUE squadre.</p>';
      ans = N * (N - 1) / 2;
      hints = ['Ogni squadra gioca con tutte le altre: quante partite fa una squadra?', 'Così ogni partita è contata due volte: dividi per 2.'];
      explain = `Ogni squadra incontra le altre ${N - 1}: ${N} × ${N - 1} = ${N * (N - 1)}, ma ogni partita è contata due volte. ${N * (N - 1)} : 2 = ${ans}.`;
    } else if (t === 'lettere2') {
      const K = R.int(2, 4);
      prompt = `Con ${K} lettere diverse, quante parole di 2 lettere puoi scrivere se puoi RIPETERE le lettere?`;
      body = '<p class="rule">Le parole non devono avere senso: conta tutte le sequenze.</p>';
      ans = K * K;
      hints = ['Quante scelte hai per la prima lettera?', 'E quante per la seconda, se le puoi ripetere?'];
      explain = `${K} scelte per la prima lettera e ${K} per la seconda: ${K} × ${K} = ${ans}.`;
    } else if (t === 'cifre2') {
      const K = R.int(3, 5);
      prompt = `Con le cifre ${R.range(K).map((i) => i + 1).join(', ')}, quanti numeri di 2 cifre puoi scrivere SENZA ripetere la stessa cifra?`;
      body = '<p class="rule">La prima cifra e la seconda devono essere diverse.</p>';
      ans = K * (K - 1);
      hints = ['Quante scelte hai per la prima cifra?', 'Dopo averla scelta, quante ne restano per la seconda?'];
      explain = `${K} scelte per la prima cifra e ${K - 1} per la seconda: ${K} × ${K - 1} = ${ans}.`;
    } else if (t === 'scelte2') {
      const N = R.int(5, 9);
      prompt = `In un gruppo di ${N} alunni devi scegliere 2 alunni per una gara. Quante coppie diverse puoi scegliere?`;
      body = '<p class="rule">L’ordine non conta: scegliere Ada e Bea è come scegliere Bea e Ada.</p>';
      ans = N * (N - 1) / 2;
      hints = ['Per il primo posto ci sono N scelte, per il secondo N−1.', 'Ma ogni coppia è contata due volte: dividi per 2.'];
      explain = `${N} × ${N - 1} = ${N * (N - 1)} coppie ordinate; ogni coppia compare due volte. ${N * (N - 1)} : 2 = ${ans}.`;
    } else if (t === 'cifre3') {
      const K = R.int(4, 5);
      prompt = `Con le cifre ${R.range(K).map((i) => i + 1).join(', ')}, quanti numeri di 3 cifre puoi scrivere SENZA ripetere nessuna cifra?`;
      body = '<p class="rule">Ogni cifra si può usare una volta sola.</p>';
      ans = K * (K - 1) * (K - 2);
      hints = ['Quante scelte per la prima cifra? E per la seconda?', 'E per la terza, dopo averne usate due?'];
      explain = `${K} × ${K - 1} × ${K - 2} = ${ans}.`;
    } else {
      const K = R.int(2, 4);
      prompt = `Con ${K} lettere diverse, quante sequenze di 3 lettere puoi scrivere se puoi RIPETERE le lettere?`;
      body = '<p class="rule">Non devono essere parole vere: conta tutte le sequenze.</p>';
      ans = K ** 3;
      hints = ['Quante scelte hai per ciascuna delle tre posizioni?', 'Moltiplichi le scelte dei tre posti.'];
      explain = `${K} × ${K} × ${K} = ${ans}.`;
    }
    return { type: 'number', prompt, body, answer: ans, hints, explain };
  }

  function robot(level) {
    return GQ.robot(level, { steps: [4, 5, 6, 7][level - 1], reverse: true });
  }

  return {
    successioni, sudoku, sistemi, combinatoria, robot,
    deduzione: (lv, kid) => GC.bankChoice(DEDUZIONE_5, lv, kid),
    verofalso: (lv, kid) => GC.bankVF(VEROFALSO_5, lv, kid),
    analogie: (lv, kid) => GC.bankAnalogie(ANALOGIE_5, lv, kid),
  };
})();
