// Palestra di logica: interfaccia, sessioni, progressi (salvati solo sul dispositivo).
(() => {
  // Per cambiare etichette o aggiungere una classe basta modificare questa lista.
  // tts = le domande vengono lette ad alta voce (prime due classi).
  const KIDS = [
    { id: 'prima', name: 'Prima elementare', classe: '6 anni', grade: 'prima', emoji: '🌼', theme: 'sun', tts: true },
    { id: 'seconda', name: 'Seconda elementare', classe: '7 anni', grade: 'seconda', emoji: '🌿', theme: 'leaf', tts: true },
    { id: 'terza', name: 'Terza elementare', classe: '8 anni', grade: 'terza', emoji: '🔎', theme: 'violet', tts: false },
    { id: 'quarta', name: 'Quarta elementare', classe: '9 anni', grade: 'quarta', emoji: '🚀', theme: 'sea', tts: false },
    { id: 'quinta', name: 'Quinta elementare', classe: '10 anni', grade: 'quinta', emoji: '🏅', theme: 'ember', tts: false },
  ];
  const CATS = {
    prima: [
      { id: 'sequenze', name: 'Cosa viene dopo?', icon: '🔁', gen: GP.sequenze },
      { id: 'intruso', name: 'Trova l’intruso', icon: '🕵️', gen: GP.intruso },
      { id: 'quanti', name: 'Più o meno?', icon: '⚖️', gen: GP.quanti },
      { id: 'numeri', name: 'Il numero che manca', icon: '🔢', gen: GP.numeri },
      { id: 'storie', name: 'Prima e dopo', icon: '📖', gen: GP.storie },
      { id: 'griglie', name: 'La griglia magica', icon: '🧩', gen: GP.griglie },
    ],
    seconda: [
      { id: 'sequenze', name: 'Cosa viene dopo?', icon: '🔁', gen: G2.sequenze },
      { id: 'intruso', name: 'Trova l’intruso', icon: '🕵️', gen: G2.intruso },
      { id: 'salti', name: 'Conta a salti', icon: '🦘', gen: G2.salti },
      { id: 'storie', name: 'Prima e dopo', icon: '📖', gen: G2.storie },
      { id: 'griglie', name: 'La griglia magica', icon: '🧩', gen: G2.griglie },
      { id: 'bilance', name: 'Quanto vale?', icon: '⚖️', gen: G2.bilance },
    ],
    terza: [
      { id: 'successioni', name: 'Successioni', icon: '🔢', gen: G3.successioni },
      { id: 'sudoku', name: 'Sudoku', icon: '🧩', gen: G3.sudoku },
      { id: 'deduzione', name: 'Il detective', icon: '🕵️', gen: G3.deduzione },
      { id: 'verofalso', name: 'Si può sapere?', icon: '🤔', gen: G3.verofalso },
      { id: 'analogie', name: 'Analogie', icon: '🔗', gen: G3.analogie },
      { id: 'bilance', name: 'Quanto vale?', icon: '⚖️', gen: G3.bilance },
      { id: 'robot', name: 'Il robot', icon: '🤖', gen: G3.robot },
    ],
    quarta: [
      { id: 'successioni', name: 'Successioni', icon: '🔢', gen: GQ.successioni },
      { id: 'sudoku', name: 'Sudoku', icon: '🧩', gen: GQ.sudoku },
      { id: 'deduzione', name: 'Il detective', icon: '🕵️', gen: GQ.deduzione },
      { id: 'verofalso', name: 'Si può sapere?', icon: '🤔', gen: GQ.verofalso },
      { id: 'analogie', name: 'Analogie', icon: '🔗', gen: GQ.analogie },
      { id: 'bilance', name: 'Quanto vale?', icon: '⚖️', gen: GQ.bilance },
      { id: 'robot', name: 'Il robot', icon: '🤖', gen: GQ.robot },
    ],
    quinta: [
      { id: 'successioni', name: 'Successioni', icon: '🔢', gen: G5.successioni },
      { id: 'sudoku', name: 'Sudoku', icon: '🧩', gen: G5.sudoku },
      { id: 'deduzione', name: 'Il detective', icon: '🕵️', gen: G5.deduzione },
      { id: 'verofalso', name: 'Si può sapere?', icon: '🤔', gen: G5.verofalso },
      { id: 'analogie', name: 'Analogie', icon: '🔗', gen: G5.analogie },
      { id: 'sistemi', name: 'La frutta segreta', icon: '🍎', gen: G5.sistemi },
      { id: 'combinatoria', name: 'Quanti modi?', icon: '🎲', gen: G5.combinatoria },
      { id: 'robot', name: 'Il robot', icon: '🤖', gen: G5.robot },
    ],
  };
  const MIX_LEN = 8, CAT_LEN = 6;
  const PRAISE = ['Bravissima!', 'Esatto!', 'Ottimo ragionamento!', 'Perfetto!', 'Grande!', 'Giusto!'];
  const PRAISE_HELPED = ['Ce l’hai fatta!', 'Brava, ci sei arrivata!', 'Ottimo, con un aiutino!', 'Bene, ragionando insieme!'];
  const KEY = 'logica.v1';

  // ---------- stato salvato ----------
  let DB;
  try { DB = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { DB = {}; }
  DB.kids = DB.kids || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* storage pieno o disattivato */ } };
  const kidById = (id) => KIDS.find((k) => k.id === id);
  const ttsOn = (kid) => !!kid.tts && 'speechSynthesis' in window;
  const kidState = (id) => (DB.kids[id] = DB.kids[id] || { cats: {}, seen: [], history: [], autoRead: true });
  const catState = (kid, cat) => {
    const k = kidState(kid);
    return (k.cats[cat] = k.cats[cat] || { level: 1, streak: 0, n: 0, perfect: 0, helped: 0, failed: 0 });
  };

  // ---------- voce (solo prima) ----------
  function speak(text) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'it-IT'; u.rate = 0.9;
      const v = speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith('it'));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* voce non disponibile */ }
  }

  const app = document.getElementById('app');
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const setTheme = (t) => { document.body.dataset.theme = t || ''; };
  // Interruttore effetti per bambina: acceso di default, compatibile coi progressi già salvati.
  const fxOn = (id) => kidState(id).fx !== false;
  const syncFx = (id) => { if (window.FX) FX.setEnabled(id ? fxOn(id) : true); };
  const fx = (kind, opts) => { if (window.FX) { try { return FX.fire(kind, opts); } catch (e) { /* solo decorazione */ } } };
  let S = null; // sessione in corso

  // ---------- schermate ----------
  function home() {
    S = null; setTheme(''); syncFx(null);
    app.innerHTML = `
      <header class="top"><h1>🧠 Palestra di logica</h1><p>Scegli la classe</p></header>
      <div class="kids">
        ${KIDS.map((k) => `<button class="kid-card" data-kid="${k.id}" data-theme="${k.theme}">
          <span class="kid-emoji">${k.emoji}</span><span class="kid-name">${esc(k.name)}</span><span class="kid-class">${k.classe}</span></button>`).join('')}
      </div>
      <footer class="foot"><button class="link" id="parents">👪 Per i genitori</button></footer>`;
    app.querySelectorAll('.kid-card').forEach((b) => (b.onclick = () => kidHome(b.dataset.kid)));
    app.querySelector('#parents').onclick = parents;
  }

  function levelDots(l) { return [1, 2, 3, 4].map((i) => (i <= l ? '★' : '☆')).join(''); }

  function kidHome(id) {
    const kid = kidById(id), ks = kidState(id);
    S = null; setTheme(kid.theme); syncFx(id);
    const cats = CATS[kid.grade];
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>${kid.emoji} ${esc(kid.name)}</h2></div>
      <button class="big-start" id="mix">▶ Allenamento misto <small>${MIX_LEN} esercizi</small></button>
      ${ttsOn(kid) ? `<label class="toggle"><input type="checkbox" id="autoread" ${ks.autoRead ? 'checked' : ''}> 🔊 Leggi le domande ad alta voce</label>` : ''}
      <label class="toggle"><input type="checkbox" id="fxon" ${ks.fx !== false ? 'checked' : ''}> ✨ Effetti e coriandoli</label>
      <h3 class="section">Oppure scegli un gioco</h3>
      <div class="cats">
        ${cats.map((c) => {
          const cs = catState(id, c.id);
          return `<button class="cat-card" data-cat="${c.id}"><span class="cat-icon">${c.icon}</span>
            <span class="cat-name">${c.name}</span><span class="cat-level" title="livello ${cs.level}">${levelDots(cs.level)}</span></button>`;
        }).join('')}
      </div>`;
    app.querySelector('.back').onclick = home;
    app.querySelector('#mix').onclick = () => startSession(id, pickMix(id));
    const ar = app.querySelector('#autoread');
    if (ar) ar.onchange = () => { ks.autoRead = ar.checked; save(); };
    const fxBox = app.querySelector('#fxon');
    if (fxBox) fxBox.onchange = () => { ks.fx = fxBox.checked; syncFx(id); save(); };
    app.querySelectorAll('.cat-card').forEach((b) => (b.onclick = () => startSession(id, Array(CAT_LEN).fill(b.dataset.cat))));
  }

  // Allenamento misto: più spazio ai giochi dove si sbaglia di più, al massimo 2 per tipo.
  function pickMix(id) {
    const cats = CATS[kidById(id).grade];
    const score = (c) => { const s = catState(id, c.id); return s.n ? (s.perfect + 0.5 * s.helped) / s.n : 0.5; };
    const ranked = cats.map((c) => ({ id: c.id, w: score(c) + Math.random() * 0.4 })).sort((a, b) => a.w - b.w);
    const list = [];
    for (const c of ranked) list.push(c.id);
    for (const c of ranked) if (list.length < MIX_LEN) list.push(c.id);
    return R.shuffle(list.slice(0, MIX_LEN));
  }

  function startSession(kidId, list) {
    syncFx(kidId);
    S = { kid: kidId, list, i: 0, results: [] };
    nextExercise();
  }

  function nextExercise() {
    if (S.i >= S.list.length) return endScreen();
    const kid = kidById(S.kid);
    const cat = CATS[kid.grade].find((c) => c.id === S.list[S.i]);
    const cs = catState(S.kid, cat.id);
    const ex = cat.gen(cs.level, kidState(S.kid));
    save(); // pickItem aggiorna gli esercizi già visti
    Object.assign(S, { ex, cat, level: cs.level, streak: cs.streak, errors: 0, hintsShown: 0, usedHint: false, done: false, sel: null });
    if (ex.type === 'sudoku') S.values = ex.puzzle.slice();
    renderExercise();
    if (ttsOn(kid) && kidState(S.kid).autoRead) speak(ex.speak || ex.prompt);
  }

  function maxErrors(ex) { return ex.type === 'choice' ? Math.min(3, ex.options.length - 1) : 3; }

  function renderExercise() {
    const { ex, cat, level } = S;
    const kid = kidById(S.kid);
    const pct = Math.round((S.i / S.list.length) * 100);
    let answer = '';
    if (ex.type === 'choice') {
      answer = `<div class="opts ${ex.big ? 'big' : ''} ${ex.cols === 2 ? 'two' : ''}">${ex.options
        .map((o, i) => `<button class="opt" data-i="${i}">${o.html}</button>`).join('')}</div>`;
    } else if (ex.type === 'number') {
      answer = `<form class="num-form" autocomplete="off"><input id="num" type="text" inputmode="numeric" pattern="[0-9]*" placeholder="?" aria-label="Risposta">
        <button class="ok" type="submit">Controlla</button></form>`;
    } else if (ex.type === 'sudoku') {
      answer = `<div class="sudoku${ex.N > 6 ? ' n9' : ''}" style="--n:${ex.N}">${ex.puzzle.map((v, i) => {
        const r = Math.floor(i / ex.N), c = i % ex.N;
        const cls = [v ? 'given' : 'free', r === 0 ? 'fr' : '', r % ex.BR === 0 ? 'bt' : '', c % ex.BC === 0 ? 'bl' : ''].join(' ');
        return `<button class="sc ${cls}" data-i="${i}" ${v ? 'disabled' : ''}>${v || ''}</button>`;
      }).join('')}</div>
      <div class="pad">${R.range(ex.N).map((n) => `<button class="pk" data-v="${n + 1}">${n + 1}</button>`).join('')}<button class="pk" data-v="0">⌫</button></div>
      <button class="ok" id="sud-check">Controlla</button>`;
    } else if (ex.type === 'cell') {
      const head = `<div class="rl"></div>${'ABCDE'.slice(0, ex.N).split('').map((l) => `<div class="rl">${l}</div>`).join('')}`;
      let cells = '';
      for (let r = 0; r < ex.N; r++) {
        cells += `<div class="rl">${r + 1}</div>`;
        for (let c = 0; c < ex.N; c++) {
          const i = r * ex.N + c;
          cells += `<button class="rc" data-i="${i}">${ex.marks[i] || ''}</button>`;
        }
      }
      answer = `<div class="rgrid" style="--n:${ex.N}">${head}${cells}</div>`;
    }
    const canSpeak = ttsOn(kid);
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Esci">✕</button>
        <div class="progress"><i style="width:${pct}%"></i></div><span class="count">${S.i + 1}/${S.list.length}</span>
        <span class="streak" title="3 risposte perfette di fila sbloccano un livello" aria-label="${S.streak} risposte perfette di fila su 3">${[1, 2, 3].map((i) => `<i class="${i <= S.streak ? 'on' : ''}"></i>`).join('')}</span></div>
      <div class="card ex ${ex.type === 'sudoku' && ex.N > 6 ? 'wide' : ''}" data-type="${ex.type}">
        <div class="cat-line">${cat.icon} ${cat.name} <span class="lvl">livello ${levelDots(level)}</span></div>
        <h2 class="prompt">${esc(ex.prompt)} ${canSpeak ? '<button class="say" aria-label="Ascolta">🔊</button>' : ''}</h2>
        <div class="body">${ex.body}</div>
        <div class="answer">${answer}</div>
        <div class="hints"></div>
        <div class="feedback" aria-live="polite"></div>
        <div class="actions"><button class="hint-btn">💡 Aiutino</button><button class="next-btn hidden">Avanti ➜</button></div>
      </div>`;
    app.querySelector('.back').onclick = () => { if (confirm('Vuoi uscire dall’allenamento?')) kidHome(S.kid); };
    const say = app.querySelector('.say');
    if (say) say.onclick = () => speak(ex.speak || ex.prompt);
    app.querySelector('.hint-btn').onclick = () => showHint(true);
    app.querySelector('.next-btn').onclick = () => { S.i++; nextExercise(); };

    if (ex.type === 'choice') app.querySelectorAll('.opt').forEach((b) => (b.onclick = () => answer_(Number(b.dataset.i), b)));
    if (ex.type === 'number') {
      const f = app.querySelector('.num-form'), inp = app.querySelector('#num');
      f.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (v === '') return; answer_(Number(v)); };
      setTimeout(() => inp.focus(), 50);
    }
    if (ex.type === 'sudoku') {
      app.querySelectorAll('.sc.free').forEach((b) => (b.onclick = () => {
        if (S.done) return;
        app.querySelectorAll('.sc.sel').forEach((x) => x.classList.remove('sel'));
        b.classList.add('sel'); S.sel = Number(b.dataset.i);
      }));
      app.querySelectorAll('.pk').forEach((b) => (b.onclick = () => {
        if (S.done || S.sel === null) return;
        const v = Number(b.dataset.v);
        S.values[S.sel] = v;
        const cell = app.querySelector(`.sc[data-i="${S.sel}"]`);
        cell.textContent = v || ''; cell.classList.remove('wrong');
      }));
      app.querySelector('#sud-check').onclick = () => answer_(S.values);
    }
    if (ex.type === 'cell') app.querySelectorAll('.rc').forEach((b) => (b.onclick = () => answer_(Number(b.dataset.i), b)));
  }

  function feedback(html, cls) {
    const f = app.querySelector('.feedback');
    f.className = `feedback ${cls || ''}`; f.innerHTML = html;
  }

  function showHint(manual) {
    if (S.done) return;
    const ex = S.ex;
    if (S.hintsShown >= ex.hints.length) {
      if (manual) feedback('Gli aiutini sono finiti: adesso ragiona tu, ce la puoi fare! 💪', 'info');
      return;
    }
    const h = ex.hints[S.hintsShown++];
    app.querySelector('.hints').insertAdjacentHTML('beforeend', `<div class="hint">💡 ${esc(h)}</div>`);
    if (manual) S.usedHint = true;
    if (ttsOn(kidById(S.kid)) && kidState(S.kid).autoRead) speak(h.replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/gu, ''));
  }

  function isCorrect(ex, v) {
    if (ex.type === 'sudoku') return v.every((x, i) => x === ex.solution[i]);
    return v === ex.answer;
  }

  function answer_(v, btn) {
    if (S.done) return;
    const ex = S.ex;
    if (ex.type === 'sudoku' && v.includes(0)) { feedback('Riempi prima tutte le caselle vuote.', 'info'); return; }
    if (isCorrect(ex, v)) {
      if (btn) btn.classList.add('right');
      if (ex.type === 'sudoku') app.querySelectorAll('.sc.free').forEach((c) => c.classList.add('right'));
      const perfect = S.errors === 0 && !S.usedHint;
      feedback(`${perfect ? '🎉' : '👍'} ${R.pick(perfect ? PRAISE : PRAISE_HELPED)}`, 'ok');
      return finish(perfect ? 'perfect' : 'helped');
    }
    S.errors++;
    if (btn) { btn.classList.add('wrong'); if (ex.type === 'choice') btn.disabled = true; }
    if (ex.type === 'sudoku') {
      const wrong = v.map((x, i) => (ex.puzzle[i] === 0 && x !== ex.solution[i] ? i : -1)).filter((i) => i >= 0);
      if (S.errors >= 2) wrong.forEach((i) => app.querySelector(`.sc[data-i="${i}"]`).classList.add('wrong'));
      feedback(`Non ancora: ${wrong.length === 1 ? 'c’è 1 casella da rivedere' : `ci sono ${wrong.length} caselle da rivedere`}.${S.errors >= 2 ? ' Te le ho segnate.' : ''}`, 'no');
    }
    if (S.errors >= maxErrors(ex)) return reveal();
    if (ex.type !== 'sudoku') feedback(S.errors === 1 ? 'Non ancora. Rileggiamo insieme 🤔' : 'Fermati un attimo: c’è un indizio nuovo 💡', 'no');
    if (btn && ex.type === 'cell') setTimeout(() => btn.classList.remove('wrong'), 900);
    if (ex.type === 'number') { const inp = app.querySelector('#num'); inp.select(); }
    fx('think', { grade: kidById(S.kid).grade });
    showHint(false);
  }

  function reveal() {
    const ex = S.ex;
    if (ex.type === 'choice') app.querySelectorAll('.opt')[ex.answer].classList.add('right', 'reveal');
    if (ex.type === 'cell') app.querySelector(`.rc[data-i="${ex.answer}"]`).classList.add('right', 'reveal');
    if (ex.type === 'number') app.querySelector('#num').value = ex.answer;
    if (ex.type === 'sudoku') {
      ex.solution.forEach((v, i) => {
        if (ex.puzzle[i]) return;
        const c = app.querySelector(`.sc[data-i="${i}"]`);
        c.textContent = v; c.classList.remove('wrong'); c.classList.add('reveal');
      });
    }
    feedback(`<b>Ecco come si ragiona:</b> ${esc(ex.explain)}`, 'explain');
    fx('reflect', { grade: kidById(S.kid).grade, origin: app.querySelector('.feedback.explain') });
    if (ttsOn(kidById(S.kid)) && kidState(S.kid).autoRead) speak(ex.explain.replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/gu, ''));
    finish('failed');
  }

  // Livello adattivo: 3 perfetti di fila → si sale (fino al 4); un esercizio non risolto → si scende.
  function finish(result) {
    S.done = true;
    const cs = catState(S.kid, S.cat.id);
    cs.n++; cs[result]++;
    let change = '';
    if (result === 'perfect') {
      cs.streak++;
      if (cs.streak >= 3 && cs.level < 4) { cs.level++; cs.streak = 0; change = 'up'; }
    } else {
      cs.streak = 0;
      if (result === 'failed' && cs.level > 1) { cs.level--; change = 'down'; }
    }
    const ks = kidState(S.kid);
    ks.history.push({ t: Date.now(), cat: S.cat.id, level: S.level, result });
    if (ks.history.length > 500) ks.history.splice(0, ks.history.length - 500);
    save();
    S.results.push({ cat: S.cat, result });
    if (change === 'up') app.querySelector('.feedback').insertAdjacentHTML('beforeend', '<div class="lvlup">⬆️ Livello nuovo sbloccato!</div>');
    // La discesa di livello non si annuncia come retrocessione: solo un invito neutro.
    if (change === 'down') app.querySelector('.feedback').insertAdjacentHTML('beforeend', '<div class="lvlmsg">Ripassiamo questo gioco 🔁</div>');
    fx(result, {
      grade: kidById(S.kid).grade, streak: cs.streak, change,
      origin: app.querySelector('.opt.right, .rc.right, .sc.right') || app.querySelector('.card.ex'),
    });
    app.querySelectorAll('.opt, .rc, .pk, .sc, .num-form button, #sud-check').forEach((b) => (b.disabled = true));
    app.querySelector('.hint-btn').classList.add('hidden');
    const nb = app.querySelector('.next-btn');
    nb.textContent = S.i + 1 >= S.list.length ? 'Fine 🏁' : 'Avanti ➜';
    nb.classList.remove('hidden'); nb.focus();
  }

  function endScreen() {
    const kid = kidById(S.kid);
    const p = S.results.filter((r) => r.result === 'perfect').length;
    const h = S.results.filter((r) => r.result === 'helped').length;
    const tot = S.results.length;
    const stars = p + h * 0.5 >= tot * 0.8 ? 3 : p + h * 0.5 >= tot * 0.5 ? 2 : 1;
    const icon = { perfect: '🌟', helped: '👍', failed: '🔁' };
    app.innerHTML = `
      <div class="card end">
        <div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
        <h2>${stars === 3 ? 'Fantastico' : stars === 2 ? 'Bel lavoro' : 'Brava che ci hai provato'}!</h2>
        <p class="summary">🌟 ${p} al primo colpo · 👍 ${h} con un aiutino · 🔁 ${tot - p - h} da ripassare</p>
        <ol class="res">${S.results.map((r) => `<li>${icon[r.result]} ${r.cat.icon} ${r.cat.name}</li>`).join('')}</ol>
        <div class="actions center"><button class="ok" id="again">Ancora!</button><button class="link" id="menu">Menu</button></div>
      </div>`;
    fx('finish', { grade: kid.grade, stars, origin: app.querySelector('.stars') });
    const list = S.list.every((c) => c === S.list[0]) ? S.list : null;
    app.querySelector('#again').onclick = () => startSession(kid.id, list || pickMix(kid.id));
    app.querySelector('#menu').onclick = () => kidHome(kid.id);
    if (ttsOn(kid) && kidState(kid.id).autoRead) speak(stars === 3 ? 'Fantastico!' : 'Bel lavoro!');
  }

  function parents() {
    setTheme('');
    const day = 86400000;
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>👪 Per i genitori</h2></div>
      <p class="note">I progressi restano solo su questo dispositivo (nessun dato esce dal browser).
      <b>Perfetti</b> = giusti al primo colpo senza aiutini. Il livello sale dopo 3 perfetti di fila e scende dopo un esercizio non risolto.</p>
      ${KIDS.map((k) => {
        const ks = kidState(k.id);
        const week = ks.history.filter((h) => h.t > Date.now() - 7 * day).length;
        const rows = CATS[k.grade].map((c) => {
          const s = catState(k.id, c.id);
          const pp = s.n ? Math.round((s.perfect / s.n) * 100) : null;
          const fp = s.n ? Math.round((s.failed / s.n) * 100) : null;
          let tag = '<span class="tag">pochi dati</span>';
          if (s.n >= 5) {
            if (fp >= 30 || pp < 40) tag = '<span class="tag weak">da rinforzare</span>';
            else if (pp >= 70) tag = '<span class="tag good">va bene</span>';
            else tag = '<span class="tag mid">in crescita</span>';
          }
          return `<tr><td>${c.icon} ${c.name}</td><td>${levelDots(s.level)}</td><td>${s.n}</td><td>${pp === null ? '–' : pp + '%'}</td><td>${fp === null ? '–' : fp + '%'}</td><td>${tag}</td></tr>`;
        }).join('');
        return `<section class="card parent">
          <h3>${k.emoji} ${esc(k.name)} <small>(${k.classe})</small></h3>
          <p>Esercizi negli ultimi 7 giorni: <b>${week}</b> · in totale: <b>${ks.history.length}</b></p>
          <div class="table-wrap"><table><thead><tr><th>Gioco</th><th>Livello</th><th>Fatti</th><th>Perfetti</th><th>Non risolti</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
          <button class="link danger" data-reset="${k.id}">Azzera i progressi (${esc(k.name)})</button>
        </section>`;
      }).join('')}`;
    app.querySelector('.back').onclick = home;
    app.querySelectorAll('[data-reset]').forEach((b) => (b.onclick = () => {
      const k = kidById(b.dataset.reset);
      if (!confirm(`Azzerare tutti i progressi di ${k.name}?`)) return;
      delete DB.kids[k.id]; save(); parents();
    }));
  }

  // Aggancio per i collaudi automatici
  window.__app = {
    KIDS, CATS, DB: () => DB, S: () => S, home, kidHome, parents, startSession, pickMix,
    fx: (kind, opts) => window.FX && FX.fire(kind, opts),
    fxState: () => window.FX && FX.state(),
    fxEnabled: (v) => window.FX && FX.setEnabled(v),
    correct: () => {
      const ex = S.ex;
      if (ex.type === 'choice') return app.querySelectorAll('.opt')[ex.answer].click();
      if (ex.type === 'cell') return app.querySelector(`.rc[data-i="${ex.answer}"]`).click();
      if (ex.type === 'number') { app.querySelector('#num').value = ex.answer; return app.querySelector('.num-form .ok').click(); }
      if (ex.type === 'sudoku') { S.values = ex.solution.slice(); return app.querySelector('#sud-check').click(); }
    },
  };
  home();
})();
