// Generatori per la PRIMA (6 anni): quasi tutto per immagini, poche parole, lettura ad alta voce.
const GP = (() => {
  const row = (items, cls = '') => `<div class="row big ${cls}">${items.map((e) => `<span class="tok">${e}</span>`).join('')}</div>`;

  // 1. Sequenze: quale disegno viene dopo?
  const SEQ_EMOJI = ['🔴', '🔵', '🟡', '🟢', '⭐', '❤️', '🍎', '🍌', '🐶', '🐱', '🌸', '🚗', '🌙', '🎈'];
  const SEQ_UNITS = { 1: ['AB'], 2: ['ABC', 'AAB', 'ABB'], 3: ['AABB', 'ABCC', 'AABC', 'ABAC'],
    4: ['ABAC', 'ABCB', 'AABBC', 'ABBCC'],
    5: ['AABBC', 'ABCCB', 'AABCC', 'ABCAC'],
    6: ['AABBCC', 'ABCCBA', 'ABCACB', 'AABCB'],
    7: ['ABCDABC', 'AABBCCD', 'ABCDDCB'] };
  function sequenze(level) {
    const unit = R.pick(SEQ_UNITS[level]);
    const letters = [...new Set(unit)];
    const em = R.sample(SEQ_EMOJI, letters.length + 1);
    const map = {};
    letters.forEach((l, i) => (map[l] = em[i]));
    const L = unit.length;
    const shown = L * 2 + R.int(0, L - 1);
    const seq = R.range(shown).map((i) => map[unit[i % L]]);
    const ans = map[unit[shown % L]];
    let opts = letters.map((l) => map[l]);
    if (opts.length < 3) opts.push(em[letters.length]);
    opts = R.shuffle(opts);
    const group = unit.split('').map((l) => map[l]).join(' ');
    return {
      type: 'choice', big: true,
      prompt: 'Cosa viene dopo?',
      speak: 'Guarda i disegni. Quale viene dopo?',
      body: row([...seq, '❓']),
      options: opts.map((e) => ({ html: e })), answer: opts.indexOf(ans),
      hints: ['Dì ad alta voce i disegni, uno alla volta: quali si ripetono?', `Il gruppo che si ripete è: ${group}`],
      explain: `Il gruppo ${group} si ripete sempre uguale, quindi dopo viene ${ans}.`,
    };
  }

  // 2. L'intruso
  const GROUPS = [
    { n: 'frutti', one: 'un frutto', e: ['🍎', '🍌', '🍐', '🍇', '🍓', '🍊', '🍉', '🍒', '🍑'] },
    { n: 'animali', one: 'un animale', e: ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐸', '🐷', '🐮'] },
    { n: 'mezzi di trasporto', one: 'un mezzo di trasporto', e: ['🚗', '🚕', '🚌', '🚓', '🚑', '🚒', '🚜', '🚲', '✈️', '🚂'] },
    { n: 'vestiti', one: 'un vestito', e: ['👕', '👖', '🧦', '🧢', '👗', '🧤', '🧣', '👟'] },
    { n: 'verdure', one: 'una verdura', e: ['🥕', '🥦', '🌽', '🍆', '🥒', '🧅', '🥔'] },
  ];
  const SUBTLE = [
    { n: 'animali che volano', e: ['🐦', '🦋', '🐝', '🦉', '🦅'], out: ['🐟', '🐶', '🐌', '🐢'], why: 'non vola' },
    { n: 'animali che vivono nell’acqua', e: ['🐟', '🐙', '🐬', '🐳', '🦀'], out: ['🐄', '🐱', '🦒', '🐘'], why: 'non vive nell’acqua' },
    { n: 'cerchi', e: ['🔴', '🔵', '🟢', '🟡', '🟣'], out: ['🟥', '🟦', '🟩', '🟨'], why: 'è un quadrato' },
    { n: 'cose rosse', e: ['🍎', '🍓', '🚒', '❤️', '🍒'], out: ['🍌', '🐸', '💙', '🥦'], why: 'non è rosso' },
    { n: 'cose fredde', e: ['❄️', '⛄', '🧊', '🍦', '🧣', '🥶'], out: ['🔥', '☀️', '☕'], why: 'è caldo' },
    { n: 'cose che si bevono', e: ['🥛', '☕', '🧃', '🥤', '🍵', '🧋'], out: ['🍞', '🍕', '🧀'], why: 'non si beve' },
    { n: 'animali con le ali', e: ['🐦', '🦋', '🐝', '🦉', '🦇', '🦆'], out: ['🐘', '🐢', '🐍'], why: 'non ha le ali' },
  ];
  function intruso(level) {
    const k = level === 1 ? 3 : level <= 3 ? 4 : level === 4 ? 5 : level === 5 ? 6 : level === 6 ? 7 : 8;
    let ins, out, name, why;
    if (level >= 3 && level <= 6 && Math.random() < (level === 4 ? 1 : 0.75)) {
      const g = R.pick(SUBTLE);
      ins = R.sample(g.e, Math.min(k, g.e.length)); out = R.pick(g.out); name = g.n; why = g.why;
    } else {
      const a = R.pick(GROUPS);
      const food = ['frutti', 'verdure'];
      let others = GROUPS.filter((g) => g !== a);
      // frutta contro verdura è sottile: solo al livello 3
      if (level < 3 && food.includes(a.n)) others = others.filter((g) => !food.includes(g.n));
      if (level >= 3 && food.includes(a.n)) others = GROUPS.filter((g) => g !== a && food.includes(g.n));
      const b = R.pick(others);
      ins = R.sample(a.e, Math.min(k, a.e.length)); out = R.pick(b.e); name = a.n; why = `non è ${a.one}`;
    }
    const opts = R.shuffle([...ins, out]);
    return {
      type: 'choice', big: true,
      prompt: 'Chi è l’intruso?',
      speak: 'Uno di questi disegni non va con gli altri. Qual è l’intruso?',
      body: '', options: opts.map((e) => ({ html: e })), answer: opts.indexOf(out),
      hints: ['Che cosa hanno in comune quasi tutti i disegni?', `Quasi tutti sono ${name}. Chi non lo è?`],
      explain: `${ins.join(' ')} sono ${name}. ${out} no: ${why}.`,
    };
  }

  // 3. Più o meno?
  function quanti(level) {
    const sym = R.pick(['⭐', '🍎', '🐞', '⚽', '🌸', '🐟']);
    let a, b;
    if (level === 1) { a = R.int(1, 5); b = a + R.int(3, 4); }
    else if (level === 2) { a = R.int(3, 7); b = a + R.int(1, 2); }
    else if (level === 3) { a = R.int(5, 9); b = a + 1; }
    else if (level === 4) { a = R.int(7, 11); b = a + 1; }
    else if (level === 5) { a = R.int(12, 40); b = a + R.int(1, 2); }
    else if (level === 6) { a = R.int(25, 70); b = a + R.int(1, 2); }
    else { a = R.int(50, 120); b = a + R.int(1, 2); }
    const more = level === 1 ? true : Math.random() < 0.5;
    const g = R.shuffle([a, b]);
    const target = more ? Math.max(a, b) : Math.min(a, b);
    const other = target === a ? b : a;
    const word = more ? 'più' : 'meno';
    const cluster = (n) => `<span class="cluster">${R.range(n).map(() => `<i>${sym}</i>`).join('')}</span>`;
    return {
      type: 'choice', cols: 2,
      prompt: `Dove ce ne sono di ${word}?`,
      speak: `Tocca il gruppo dove ci sono ${word} disegni.`,
      body: '', options: g.map((n) => ({ html: cluster(n) })), answer: g.indexOf(target),
      hints: ['Conta piano piano, toccando ogni disegno con il dito.'],
      explain: `Contiamo: da una parte ${g[0]}, dall’altra ${g[1]}. ${target} è ${word} di ${other}.`,
    };
  }

  // 4. Il numero che manca
  function numeri(level) {
    let seq;
    if (level === 1) { const s = R.int(1, 5); seq = R.range(5).map((i) => s + i); }
    else if (level === 2) {
      if (Math.random() < 0.5) { const s = R.int(6, 10); seq = R.range(5).map((i) => s - i); }
      else { const s = R.int(6, 11); seq = R.range(5).map((i) => s + i); }
    } else if (level === 3) {
      const back = Math.random() < 0.35;
      if (back) { const s = R.pick([10, 9, 12]); seq = R.range(5).map((i) => s - 2 * i); }
      else { const s = R.int(1, 4); seq = R.range(5).map((i) => s + 2 * i); }
    } else if (level === 4) {
      const back = Math.random() < 0.5;
      if (back) { const s = R.pick([17, 18, 20]); seq = R.range(5).map((i) => s - 3 * i); }
      else { const s = R.int(1, 6); seq = R.range(5).map((i) => s + 3 * i); }
    } else if (level === 5) {
      const s = R.int(1, 10); seq = R.range(5).map((i) => s + 4 * i);
    } else if (level === 6) {
      const back = Math.random() < 0.5;
      if (back) { const s = R.pick([24, 29, 35]); seq = R.range(5).map((i) => s - 5 * i); }
      else { const s = R.int(1, 8); seq = R.range(5).map((i) => s + 5 * i); }
    } else {
      const salto = R.pick([4, 5, 10]), back = Math.random() < 0.5;
      const s = back ? R.int(40, 60) : R.int(1, 10);
      seq = R.range(5).map((i) => s + (back ? -1 : 1) * salto * i);
    }
    const miss = level === 1 ? R.int(3, 4) : level === 7 ? R.int(1, 4) : R.int(1, 3);
    const ans = seq[miss];
    const step = seq[1] - seq[0];
    const trap = [...new Set([ans, ans + 1, ans - 1 >= 0 ? ans - 1 : ans + 2])];
    const opts = R.shuffle(trap);
    const shown = seq.map((n, i) => (i === miss ? '❓' : `<b>${n}</b>`));
    const prev = seq[miss - 1];
    const abs = Math.abs(step);
    return {
      type: 'choice', big: true,
      prompt: 'Quale numero manca?',
      speak: 'Quale numero manca al posto del punto interrogativo?',
      body: row(shown, 'nums'),
      options: opts.map((n) => ({ html: `<b>${n}</b>` })), answer: opts.indexOf(ans),
      hints: ['Leggi i numeri ad alta voce, uno dopo l’altro.',
        abs === 1 ? `I numeri vanno ${step > 0 ? 'avanti' : 'indietro'} di uno alla volta.`
          : `Qui si salta: ogni numero è ${abs} ${step > 0 ? 'più grande' : 'più piccolo'} di quello prima.`],
      explain: abs === 1 ? `Dopo ${prev} ${step > 0 ? 'contando avanti' : 'contando indietro'} viene ${ans}.`
        : `Da ${prev} si salta di ${abs} ${step > 0 ? 'in avanti' : 'all’indietro'}: ${ans}.`,
    };
  }

  // 5. Prima e dopo: piccole storie in tre tempi
  const STORIES = [
    [['🥚', 'l’uovo'], ['🐣', 'il pulcino'], ['🐔', 'la gallina']],
    [['🌱', 'il germoglio'], ['🌿', 'la piantina'], ['🌻', 'il fiore']],
    [['🌅', 'il mattino'], ['☀️', 'il mezzogiorno'], ['🌙', 'la notte']],
    [['🧒', 'il bambino'], ['🧑', 'il grande'], ['🧓', 'il nonno']],
    [['❄️', 'la neve'], ['⛄', 'il pupazzo'], ['💧', 'il pupazzo che si scioglie']],
    [['🧦', 'i calzini'], ['👟', 'le scarpe'], ['🏃', 'si esce a correre']],
    [['🛒', 'la spesa'], ['🍳', 'si cucina'], ['🍽️', 'si mangia']],
    [['🎁', 'il regalo'], ['🎉', 'lo apro'], ['🧸', 'ci gioco']],
  ];
  const STORIE4 = [
    [['🌰', 'il seme'], ['🌱', 'il germoglio'], ['🌳', 'l’alberello'], ['🍎', 'le mele']],
    [['👶', 'la neonata'], ['🧒', 'la bambina'], ['👩', 'la donna'], ['🧓', 'la nonna']],
    [['🍞', 'il pane'], ['🥪', 'il panino'], ['🎒', 'nello zaino'], ['🏫', 'mangiato a scuola']],
    [['🎨', 'i colori'], ['✏️', 'il disegno'], ['🖼️', 'nel quadro'], ['🎁', 'regalato']],
    [['🥛', 'il latte'], ['🧀', 'il formaggio'], ['🍕', 'sulla pizza'], ['😋', 'mangiata']],
    [['☁️', 'le nuvole'], ['🌧️', 'la pioggia'], ['🌈', 'l’arcobaleno'], ['☀️', 'il sole']],
    [['📚', 'i libri'], ['📖', 'si legge'], ['✍️', 'si scrive'], ['🎓', 'si impara']],
    [['🧶', 'la lana'], ['🧵', 'il filo'], ['🧣', 'la sciarpa'], ['🥶', 'il freddo']],
    [['🌾', 'il grano'], ['🌽', 'il mais'], ['🍿', 'i popcorn'], ['🎬', 'il film']],
    [['🧊', 'il ghiaccio'], ['💧', 'l’acqua'], ['🌊', 'il ruscello'], ['🏞️', 'il fiume']],
  ];
  function storie(level) {
    const st = R.pick(level >= 4 ? STORIE4 : STORIES);
    const reverse = level >= 5;
    const miss = level === 1 ? 2 : level === 2 ? 1 : level === 3 ? 0
      : level === 4 ? R.pick([1, 2]) : level === 5 ? 1 : level === 6 ? 2 : R.pick([0, 1, 2, 3]);
    const ans = st[miss][0];
    const pool = [...new Set([...STORIES, ...STORIE4].filter((s) => s !== st).flat().map((x) => x[0]).filter((e) => !st.some((x) => x[0] === e)))];
    const opts = R.shuffle([ans, ...R.sample(pool, 2)]);
    const shown = st.map((x, i) => (i === miss ? '❓' : x[0]));
    const display = reverse ? shown.slice().reverse() : shown;
    return {
      type: 'choice', big: true,
      prompt: reverse ? 'La storia è scritta all’indietro: cosa manca?' : 'Cosa manca nella storia?',
      speak: reverse ? 'Attenzione: la storia va letta da destra a sinistra. Cosa manca?' : 'Guarda la storia, da sinistra a destra. Cosa manca al posto del punto interrogativo?',
      body: `<div class="row big story">${display.map((e) => `<span class="tok">${e}</span>`).join('<span class="arrow">➜</span>')}</div>`,
      options: opts.map((e) => ({ html: e })), answer: opts.indexOf(ans),
      hints: [reverse ? 'Racconta la storia al contrario, partendo dalla fine.' : 'Racconta la storia: cosa succede all’inizio, cosa alla fine?',
        miss === 0 ? 'Cosa c’era prima di tutto?' : miss === st.length - 1 ? 'Come finisce la storia?' : 'Cosa succede in mezzo?'],
      explain: `${st.map((x) => `${x[1]} ${x[0]}`).join(', poi ')}: qui manca ${st[miss][1]} ${st[miss][0]}.`,
    };
  }

  // 6. La griglia magica: quadrato 3×3, ogni disegno una volta per riga e per colonna
  function griglie(level) {
    const sy = R.sample(['🍎', '🍌', '🍇', '🐶', '🐱', '🐰', '⭐', '❤️', '🌸', '🔴', '🔵', '🟡'], 3);
    const base = R.shuffle([[0, 1, 2], [1, 2, 0], [2, 0, 1]]);
    const p = R.shuffle([0, 1, 2]);
    const grid = base.map((r) => p.map((c) => r[c]));
    const nh = level === 1 ? 1 : level === 2 ? 3 : level === 3 ? 5
      : level === 4 ? 6 : level === 5 ? 6 : 7;
    let best = null;
    for (let t = 0; t < 1200 && !best; t++) {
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
      if (level === 3 && full && t < 500) continue;
      if (level === 4 && full) continue;
      if (level >= 5 && full) continue;
      if (level === 5 && (!rowK.length || !colK.length)) continue;
      if (level === 7 && (!rowK.length || !colK.length)) continue;
      best = { hidden, ask, rowK, colK, ans: cand[0] };
    }
    if (!best) return griglie(Math.max(3, level - 2));
    const { hidden, ask, rowK, colK, ans } = best;
    const cells = R.range(9).map((i) => {
      const v = grid[Math.floor(i / 3)][i % 3];
      if (i === ask) return '<div class="gcell ask">❓</div>';
      if (hidden.includes(i)) return '<div class="gcell empty"></div>';
      return `<div class="gcell">${sy[v]}</div>`;
    }).join('');
    const opts = R.shuffle([0, 1, 2]);
    const list = (a) => (a.length ? a.map((v) => sy[v]).join(' ') : 'niente');
    return {
      type: 'choice', big: true, grid, hidden, ask, symbols: sy,
      prompt: 'Cosa va al posto del ❓?',
      speak: 'In ogni riga e in ogni colonna ogni disegno c’è una volta sola. Cosa va al posto del punto interrogativo?',
      body: `<p class="rule">In ogni riga ➡️ e in ogni colonna ⬇️ ogni disegno c’è <b>una volta sola</b>.</p><div class="mini-grid">${cells}</div>`,
      options: opts.map((v) => ({ html: sy[v] })), answer: opts.indexOf(ans),
      hints: ['Guarda la riga del ❓: quali disegni ci sono già?', 'Ora guarda anche la colonna del ❓, dall’alto in basso. Il disegno giusto è quello che non c’è né in riga né in colonna.'],
      explain: `Nella riga c’è: ${list(rowK)}. Nella colonna c’è: ${list(colK)}. Manca solo ${sy[ans]}.`,
    };
  }

  return { sequenze, intruso, quanti, numeri, storie, griglie };
})();
