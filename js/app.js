// Allena la testa: interfaccia, sessioni, progressi (salvati solo sul dispositivo).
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
  // Voce: si usano prima gli mp3 registrati (nessun servizio, nessun costo), poi la voce
  // del dispositivo se c'è. La classe parla solo se una delle due strade esiste.
  const audioDi = (t) => (window.AUDIO && t && window.AUDIO[t]) || null;
  const ttsOn = (kid) => !!kid.tts && (!!window.AUDIO || 'speechSynthesis' in window);
  const puoDire = (kid, t) => !!kid.tts && (!!audioDi(t) || 'speechSynthesis' in window);
  let voceCorrente = null;
  const stopVoce = () => {
    try { if (voceCorrente) { voceCorrente.pause(); voceCorrente.remove(); } } catch (e) { /* niente */ }
    voceCorrente = null;
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) { /* niente */ }
  };
  const kidState = (id) => (DB.kids[id] = DB.kids[id] || { cats: {}, seen: [], history: [], autoRead: true });
  const catState = (kid, cat) => {
    const k = kidState(kid);
    return (k.cats[cat] = k.cats[cat] || { level: 1, streak: 0, n: 0, perfect: 0, helped: 0, failed: 0 });
  };

  // ---------- voce (solo prima) ----------
  function speak(text) {
    if (!text) return;
    stopVoce();
    const src = audioDi(text);
    if (src) {
      try {
        const a = new Audio(src);
        a.hidden = true; a.preload = 'auto';
        a.addEventListener('ended', () => a.remove());
        document.body.appendChild(a);
        voceCorrente = a;
        a.play().catch(() => { /* autoplay negato: resta l'icona */ });
        return;
      } catch (e) { /* si prova la voce del dispositivo */ }
    }
    if (!('speechSynthesis' in window)) return;
    const pulito = String(text).replace(/[\u{1F000}-\u{1FFFF}\u2600-\u27BF]/gu, '');
    if (!pulito.trim()) return;
    try {
      const u = new SpeechSynthesisUtterance(pulito);
      u.lang = 'it-IT'; u.rate = 0.9;
      const v = speechSynthesis.getVoices().find((x) => x.lang && x.lang.startsWith('it'));
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { /* voce non disponibile */ }
  }

  const app = document.getElementById('app');
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const setTheme = (t) => { document.body.dataset.theme = t || ''; };
  // La prima elementare si legge tutta in stampatello (CSS su body[data-grade]).
  const setGrade = (g) => { document.body.dataset.grade = g || ''; };
  // Interruttore effetti per bambina: acceso di default, compatibile coi progressi già salvati.
  const fxOn = (id) => kidState(id).fx !== false;
  const syncFx = (id) => { if (window.FX) FX.setEnabled(id ? fxOn(id) : true); };
  const fx = (kind, opts) => { if (window.FX) { try { return FX.fire(kind, opts); } catch (e) { /* solo decorazione */ } } };
  let S = null; // sessione in corso

  // ---------- schermate ----------
  function home() {
    S = null; setTheme(''); setGrade(''); syncFx(null); stopVoce();
    app.innerHTML = `
      <header class="top"><span class="logo" aria-hidden="true">🧠</span><h1>Allena la testa</h1><p>Ciao! In che classe sei?</p></header>
      <div class="kids">
        ${KIDS.map((k) => `<button class="kid-card" data-kid="${k.id}" data-theme="${k.theme}">
          <span class="kid-emoji">${k.emoji}</span><span class="kid-text"><span class="kid-name">${esc(k.name)}</span><span class="kid-class">${k.classe}</span></span><span class="kid-go" aria-hidden="true">➜</span></button>`).join('')}
      </div>
      <footer class="foot"><button class="link" id="parents">👪 Per i genitori</button></footer>`;
    app.querySelectorAll('.kid-card').forEach((b) => (b.onclick = () => kidHome(b.dataset.kid)));
    app.querySelector('#parents').onclick = parents;
  }

  function levelDots(l) { return [1, 2, 3, 4].map((i) => (i <= l ? '★' : '☆')).join(''); }

  // Menu della classe: tre strade grandi (misto, studio, scegli un gioco) e le impostazioni sotto.
  // Studio compare solo nelle classi che hanno unità dal registro.
  function kidHome(id) {
    const kid = kidById(id), ks = kidState(id);
    S = null; setTheme(kid.theme); setGrade(kid.grade); syncFx(id); stopVoce();
    const cats = CATS[kid.grade];
    const hasStudio = ST.units(kid.grade).length > 0;
    const nDue = hasStudio ? ST.due(studioState(id)).length : 0;
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>${kid.emoji} ${esc(kid.name)}</h2></div>
      <p class="hello">Cosa facciamo oggi?</p>
      <div class="modes">
        <button class="mode-card m-mix" id="mix"><span class="mode-ico">🎯</span>
          <span class="mode-text"><span class="mode-name">Allenamento misto</span><span class="mode-sub">${MIX_LEN} giochi a sorpresa</span></span></button>
        ${hasStudio ? `<button class="mode-card m-studio" id="studio"><span class="mode-ico">📚</span>
          <span class="mode-text"><span class="mode-name">Studio</span><span class="mode-sub">le materie di classe, con voto</span>
          ${nDue ? `<span class="badge due">${nDue} da ripassare oggi</span>` : ''}</span></button>` : ''}
        <button class="mode-card m-games" id="games"><span class="mode-ico">🎲</span>
          <span class="mode-text"><span class="mode-name">Scegli un gioco</span><span class="mode-sub">${cats.length} giochi di logica</span></span></button>
      </div>
      <div class="settings">
        ${ttsOn(kid) ? `<label class="toggle"><input type="checkbox" id="autoread" ${ks.autoRead ? 'checked' : ''}> 🔊 Leggi le domande ad alta voce</label>` : ''}
        <label class="toggle"><input type="checkbox" id="fxon" ${ks.fx !== false ? 'checked' : ''}> ✨ Effetti e coriandoli</label>
      </div>`;
    app.querySelector('.back').onclick = home;
    app.querySelector('#mix').onclick = () => startSession(id, pickMix(id));
    app.querySelector('#games').onclick = () => gamesHome(id);
    const sb = app.querySelector('#studio');
    if (sb) sb.onclick = () => studioHome(id);
    const ar = app.querySelector('#autoread');
    if (ar) ar.onchange = () => { ks.autoRead = ar.checked; save(); };
    const fxBox = app.querySelector('#fxon');
    if (fxBox) fxBox.onchange = () => { ks.fx = fxBox.checked; syncFx(id); save(); };
  }

  // Elenco dei giochi della classe, ognuno con il suo livello (stelline).
  function gamesHome(id) {
    const kid = kidById(id);
    S = null; setTheme(kid.theme); setGrade(kid.grade); syncFx(id); stopVoce();
    const cats = CATS[kid.grade];
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>🎲 Scegli un gioco</h2></div>
      <div class="cats">
        ${cats.map((c, i) => {
          const cs = catState(id, c.id);
          return `<button class="cat-card" data-cat="${c.id}" style="--tile:var(--tile-${i % 6})"><span class="cat-icon">${c.icon}</span>
            <span class="cat-name">${c.name}</span><span class="cat-level" title="livello ${cs.level}">${levelDots(cs.level)}</span></button>`;
        }).join('')}
      </div>`;
    app.querySelector('.back').onclick = () => kidHome(id);
    app.querySelectorAll('.cat-card').forEach((b) => (b.onclick = () => startSession(id, Array(CAT_LEN).fill(b.dataset.cat))));
  }
  // Da dove si torna: una sessione su un solo gioco riporta all'elenco dei giochi.
  const menuDi = (sess) => (sess.list.length && sess.list.every((c) => c === sess.list[0]) && typeof sess.list[0] === 'string'
    ? () => gamesHome(sess.kid) : () => kidHome(sess.kid));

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

  // ---------- studio (esercizi sulle materie di classe) ----------
  const studioState = (id) => (kidState(id).studio = kidState(id).studio || {});
  const votoOf = (kidId, sid) => { const v = studioState(kidId)[sid]; return v ? v.best : null; };

  // Una lezione dentro la card del giorno: si apre toccando il titolo,
  // oppure si parte subito con «Ripassa» o «Verifica».
  function lezioneCard(id, u, store, conData) {
    const v = votoOf(id, u.id);
    const rec = store[u.id] || {};
    const nDue = Object.keys(rec.later || {}).filter((iid) => rec.later[iid].d <= ST.oggi()).length;
    return `<div class="unit-card lesson" data-unit="${u.id}">
      <span class="unit-top">${u.icon} ${esc(u.materia)}</span>
      <span class="unit-title">${esc(u.titolo)}</span>
      <span class="unit-meta">${conData && u.dal ? `${esc(u.dal)} · ` : ''}${u.pagina ? `libro p. ${esc(u.pagina)} · ` : ''}${v ? `voto <b>${v}</b>/10` : 'da provare'}</span>
      ${rec.open ? '<span class="badge">riprendi da dove eri</span>' : ''}
      ${nDue ? `<span class="badge due">${nDue} da ripassare</span>` : ''}
      <span class="lesson-actions">
        <button class="mini" data-rip="${u.id}">📖 Ripassa</button>
        <button class="mini ver" data-ver="${u.id}">✅ Verifica</button>
      </span>
    </div>`;
  }

  function studioHome(id) {
    const kid = kidById(id);
    S = null; setTheme(kid.theme); setGrade(kid.grade); syncFx(id); stopVoce();
    const store = studioState(id);
    const due = ST.due(store);
    const cal = ST.calendario(kid.grade);
    const giorni = ST.settimana();
    const vecchie = ST.passate(kid.grade);
    const caps = ST.materie(kid.grade);
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>📚 Studio · ${esc(kid.name)}</h2></div>
      <p class="note">Gli esercizi seguono <b>quello che la classe sta facendo</b>, preso dal registro, giorno per giorno.
        «Ripassa» ti dà gli aiutini, «Verifica» ti mette un voto alla fine su ${ST.VERIFICA_LEN} esercizi.</p>
      ${due.length ? `<button class="big-start studio due" id="due">⏰ Da ripassare oggi <small>${due.length} esercizi già sbagliati, uno alla volta</small></button>` : ''}
      <h3 class="section">Questa settimana</h3>
      <div class="week">${giorni.map((g) => {
        const lista = cal[g.iso] || [];
        return `<section class="day${g.oggi ? ' oggi' : ''}" data-day="${g.iso}">
          <h4 class="day-head"><span class="day-name">${g.nome}</span><span class="day-date">${g.gg}</span>${g.oggi ? '<span class="day-today">oggi</span>' : ''}</h4>
          ${lista.length ? `<div class="lessons">${lista.map((u) => lezioneCard(id, u, store, false)).join('')}</div>`
            : '<p class="day-empty">Niente registrato</p>'}
        </section>`;
      }).join('')}</div>
      ${caps.length ? `<h3 class="section">Compiti di fine capitolo</h3>
        <div class="units">${caps.map((m) => `<button class="unit-card cap" data-mid="${m.id}">
          <span class="unit-top">${m.icon} ${esc(m.nome)}</span>
          <span class="unit-title">Compito di capitolo</span>
          <span class="unit-meta">${ST.CAPITOLO_LEN} esercizi su ${m.units.length} argomenti · con voto</span></button>`).join('')}</div>` : ''}
      ${vecchie.length ? `<details class="past"><summary>🗂️ Settimane passate (${vecchie.length} lezioni)</summary>
        <div class="lessons">${vecchie.map((u) => lezioneCard(id, u, store, true)).join('')}</div></details>` : ''}`;
    app.querySelector('.back').onclick = () => kidHome(id);
    const db = app.querySelector('#due');
    if (db) db.onclick = () => startSession(id, dueList(id), { mode: 'studio' });
    app.querySelectorAll('.cap').forEach((b) => (b.onclick = () => startSession(id, ST.capitoloList(kid.grade, b.dataset.mid), { mode: 'studio', noHints: true, cap: b.dataset.mid })));
    app.querySelectorAll('.unit-card[data-unit]').forEach((b) => (b.onclick = () => unitScreen(id, b.dataset.unit)));
    app.querySelectorAll('[data-rip]').forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      const u = ST.unitById(kid.grade, b.dataset.rip);
      if (u) startSession(id, ST.ripassaList(u, 6, vistiDi(id, u)), { mode: 'studio' });
    }));
    app.querySelectorAll('[data-ver]').forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      const u = ST.unitById(kid.grade, b.dataset.ver);
      if (u) startSession(id, ST.verificaList(u, vistiDi(id, u)), { mode: 'studio', noHints: true });
    }));
  }

  // Memoria del giro di esercizi di quell'unità: serve a non ripetere gli stessi.
  function vistiDi(id, u) {
    const st = studioState(id);
    const rec = (st[u.id] = st[u.id] || { n: 0, best: 0, last: 0 });
    return (rec.visti = rec.visti || []);
  }

  // Esercizi scaduti, presi per id: si ripassano uno via l'altro.
  function dueList(id) {
    const list = ST.due(studioState(id)).map(({ unitId, itemId }) => {
      const u = ST.unitById(kidById(id).grade, unitId);
      const it = u && ST.itemById(u, itemId);
      if (!it) return null;
      return { id: itemId, name: u.titolo, icon: u.icon, unit: u, item: it, gen: () => ({ type: it.type, ...it }) };
    }).filter(Boolean);
    list.__due = true;
    return list;
  }

  function unitScreen(id, unitId) {
    const kid = kidById(id), u = ST.unitById(kid.grade, unitId);
    if (!u) return studioHome(id);
    const st = studioState(id)[u.id] || {};
    const m = ST.MATERIE.find((x) => x.id === u.mid);
    const haCapitolo = ST.units(kid.grade).filter((x) => x.mid === u.mid).length >= 2;
    const rifatta = st.ultima === ST.oggi();
    const nDue = Object.keys(st.later || {}).filter((iid) => st.later[iid].d <= ST.oggi()).length;
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>${u.icon} ${esc(u.titolo)}</h2></div>
      <div class="card">
        <div class="cat-line">${esc(u.materia)} <span class="lvl">${esc(u.dal)}</span></div>
        <p class="note">${esc(u.nota)}${u.pagina ? ` <b>Libro: p. ${esc(u.pagina)}.</b>` : ''}</p>
        ${st.n ? `<p class="note">Verifiche fatte: <b>${st.n}</b> · voto migliore: <b>${st.best}</b>/10 · ultimo: <b>${st.last}</b>/10${nDue ? ` · <b>${nDue}</b> esercizi da ripassare` : ''}</p>` : ''}
        ${st.open ? `<p class="note">Hai lasciato una verifica a metà: puoi riprenderla.</p>` : ''}
        <div class="actions wrap">
          ${st.open ? '<button class="next-btn" id="reso">↩︎ Riprendi la verifica</button>' : ''}
          <button class="hint-btn" id="rip">📖 Ripassa (${Math.min(6, u.items.length)} esercizi)</button>
          <button class="next-btn" id="ver" ${rifatta ? 'title="già fatta oggi"' : ''}>✅ ${rifatta ? 'Verifica (già fatta oggi)' : `Verifica (${ST.VERIFICA_LEN} esercizi, voto)`}</button>
          ${haCapitolo ? `<button class="hint-btn" id="cap">🗂️ Compito di ${esc(m ? m.nome : u.materia)} (${ST.CAPITOLO_LEN} esercizi)</button>` : ''}
          <a class="link" href="stampa.html?g=${esc(kid.grade)}&u=${esc(u.id)}" target="_blank" rel="noopener">🖨️ Stampa</a>
        </div>
      </div>`;
    app.querySelector('.back').onclick = () => studioHome(id);
    app.querySelector('#rip').onclick = () => startSession(id, ST.ripassaList(u, 6, vistiDi(id, u)), { mode: 'studio' });
    app.querySelector('#ver').onclick = () => startSession(id, ST.verificaList(u, vistiDi(id, u)), { mode: 'studio', noHints: true });
    if (haCapitolo) app.querySelector('#cap').onclick = () => startSession(id, ST.capitoloList(kid.grade, u.mid), { mode: 'studio', noHints: true, cap: u.mid });
    if (st.open) app.querySelector('#reso').onclick = () => resume(id, u);
  }

  // Riprende una verifica interrotta: stessi esercizi, dalle risposte già date.
  function resume(id, u) {
    const st = studioState(id)[u.id] || {};
    const open = st.open;
    if (!open || !open.ids.length) return unitScreen(id, u.id);
    const pool = ST.units(kidById(id).grade).filter((x) => x.mid === u.mid);
    const list = open.ids.map((iid) => {
      for (const un of pool) {
        const it = ST.itemById(un, iid);
        if (it) return { id: iid, name: un.titolo, icon: un.icon, unit: un, item: it, gen: () => ({ type: it.type, ...it }) };
      }
      return null;
    }).filter(Boolean);
    if (!list.length) return unitScreen(id, u.id);
    syncFx(id);
    S = {
      kid: id, list, i: Math.min(open.i || 0, list.length), mode: 'studio', hints: false, openKey: u.id,
      results: (open.res || []).map((r) => ({ result: r.result, ex: { prompt: r.prompt, explain: r.explain } })),
    };
    nextExercise();
  }

  function startSession(kidId, list, opts) {
    syncFx(kidId);
    S = {
      kid: kidId, list, i: 0, results: [], mode: (opts && opts.mode) || 'logica',
      hints: !(opts && opts.noHints), cap: (opts && opts.cap) || null, due: !!list.__due,
    };
    if (S.mode === 'studio' && !S.hints) S.openKey = saveOpen();
    nextExercise();
  }

  // Segna la verifica in corso, così si può riprendere anche dopo aver chiuso.
  function saveOpen() {
    const first = S.list[0];
    if (!first || !first.unit) return null;
    const st = studioState(S.kid);
    const rec = (st[first.unit.id] = st[first.unit.id] || { n: 0, best: 0, last: 0 });
    rec.open = { ids: S.list.map((x) => (x.item ? x.item.id : x.id)), i: S.i, res: [] };
    save();
    return first.unit.id;
  }

  function updateOpen() {
    if (!S.openKey) return;
    const rec = studioState(S.kid)[S.openKey];
    if (!rec || !rec.open) return;
    rec.open.i = S.i + 1;
    rec.open.res = S.results.map((r) => ({ result: r.result, prompt: r.ex.prompt, explain: r.ex.explain }));
    save();
  }

  function nextExercise() {
    if (S.i >= S.list.length) return endScreen();
    const kid = kidById(S.kid);
    const entry = S.list[S.i];
    const cat = typeof entry === 'string' ? CATS[kid.grade].find((c) => c.id === entry) : entry;
    const studio = S.mode === 'studio';
    const cs = studio ? { level: 2, streak: 0 } : catState(S.kid, cat.id);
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
    const canSpeak = puoDire(kid, ex.speak || ex.prompt);
    const verif = S.mode === 'studio' && !S.hints;
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Esci">✕</button>
        <div class="progress"><i style="width:${pct}%"></i></div><span class="count">${S.i + 1}/${S.list.length}</span>
        ${S.mode === 'studio' ? '' : `<span class="streak" title="3 risposte perfette di fila sbloccano un livello" aria-label="${S.streak} risposte perfette di fila su 3">${[1, 2, 3].map((i) => `<i class="${i <= S.streak ? 'on' : ''}"></i>`).join('')}</span>`}</div>
      <div class="card ex ${ex.type === 'sudoku' && ex.N > 6 ? 'wide' : ''}" data-type="${ex.type}">
        <div class="cat-line">${cat.icon} ${cat.name} <span class="lvl">${S.mode === 'studio' ? (verif ? 'verifica' : 'ripasso') : 'livello ' + levelDots(level)}</span></div>
        <h2 class="prompt">${esc(ex.prompt)} ${canSpeak ? '<button class="say" aria-label="Ascolta">🔊</button>' : ''}</h2>
        <div class="body">${ex.body || ''}</div>
        <div class="answer">${answer}</div>
        <div class="hints"></div>
        <div class="feedback" aria-live="polite"></div>
        <div class="actions">${S.hints ? '<button class="hint-btn">💡 Aiutino</button>' : '<span></span>'}<button class="next-btn hidden">Avanti ➜</button></div>
      </div>`;
    app.querySelector('.back').onclick = () => {
      if (S.mode === 'studio') return studioHome(S.kid);
      if (confirm('Vuoi uscire dall’allenamento?')) menuDi(S)();
    };
    const say = app.querySelector('.say');
    if (say) say.onclick = () => speak(ex.speak || ex.prompt);
    const hb = app.querySelector('.hint-btn');
    if (hb) hb.onclick = () => showHint(true);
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
    if (ttsOn(kidById(S.kid)) && kidState(S.kid).autoRead) speak(h);
  }

  function isCorrect(ex, v) {
    if (ex.type === 'sudoku') return v.every((x, i) => x === ex.solution[i]);
    return v === ex.answer;
  }

  function answer_(v, btn) {
    if (S.done) return;
    if (S.mode === 'studio' && !S.hints) return answerVerifica(v, btn);
    const ex = S.ex;
    if (ex.type === 'sudoku' && v.includes(0)) { feedback('Riempi prima tutte le caselle vuote.', 'info'); return; }
    if (isCorrect(ex, v)) {
      if (S.due && ex.id && S.cat.unit) ST.mark(studioState(S.kid), S.cat.unit.id, ex.id, true);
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

  // Verifica: un tentativo solo, si va avanti comunque, il voto arriva alla fine.
  const plain = (h) => String(h).replace(/<[^>]+>/g, '');

  function answerVerifica(v, btn) {
    const ex = S.ex;
    if (ex.type === 'sudoku' && v.includes(0)) { feedback('Riempi prima tutte le caselle vuote.', 'info'); return; }
    if (isCorrect(ex, v)) {
      if (btn) btn.classList.add('right');
      if (ex.type === 'sudoku') app.querySelectorAll('.sc.free').forEach((c) => c.classList.add('right'));
      feedback('👍 Giusto!', 'ok');
      return finishVerifica(true);
    }
    if (btn) btn.classList.add('wrong');
    const giusta = ex.type === 'choice' ? plain(ex.options[ex.answer].html) : ex.answer;
    if (ex.type === 'choice') app.querySelectorAll('.opt')[ex.answer].classList.add('right', 'reveal');
    if (ex.type === 'number') app.querySelector('#num').value = ex.answer;
    feedback(`✗ La risposta era <b>${esc(giusta)}</b>.<div class="why">${esc(ex.explain)}</div>`, 'explain');
    fx('think', { grade: kidById(S.kid).grade });
    if (ttsOn(kidById(S.kid)) && kidState(S.kid).autoRead) speak(`La risposta era ${giusta}. ${ex.explain}`);
    finishVerifica(false);
  }

  function finishVerifica(ok) {
    S.done = true;
    S.results.push({ cat: S.cat, result: ok ? 'perfect' : 'failed', ex: S.ex });
    if (S.openKey) { ST.mark(studioState(S.kid), S.openKey, S.ex.id, ok); updateOpen(); }
    app.querySelectorAll('.opt, .rc, .pk, .sc, .num-form button, #sud-check').forEach((b) => (b.disabled = true));
    const nb = app.querySelector('.next-btn');
    nb.classList.remove('hidden');
    nb.textContent = S.i + 1 >= S.list.length ? 'Voto 🏁' : 'Avanti ➜';
    nb.focus();
    // Nessun passaggio automatico: il prossimo esercizio arriva solo col pulsante.
  }

  function reveal() {
    const ex = S.ex;
    if (S.due && ex.id && S.cat.unit) ST.mark(studioState(S.kid), S.cat.unit.id, ex.id, false);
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
    if (ttsOn(kidById(S.kid)) && kidState(S.kid).autoRead) speak(ex.explain);
    finish('failed');
  }

  // Livello adattivo: 3 perfetti di fila → si sale (fino al 4); un esercizio non risolto → si scende.
  function finish(result) {
    S.done = true;
    const ex = S.ex;
    const studio = S.mode === 'studio';
    const cs = catState(S.kid, S.cat.id);
    let change = '';
    if (!studio) {
      cs.n++; cs[result]++;
      if (result === 'perfect') {
        cs.streak++;
        if (cs.streak >= 3 && cs.level < 4) { cs.level++; cs.streak = 0; change = 'up'; }
      } else {
        cs.streak = 0;
        if (result === 'failed' && cs.level > 1) { cs.level--; change = 'down'; }
      }
    }
    const ks = kidState(S.kid);
    ks.history.push({ t: Date.now(), cat: S.cat.id, level: S.level, result });
    if (ks.history.length > 500) ks.history.splice(0, ks.history.length - 500);
    save();
    S.results.push({ cat: S.cat, result, ex });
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
    if (S.mode === 'studio') return endStudio();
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
    app.querySelector('#menu').onclick = menuDi(S);
    if (ttsOn(kid) && kidState(kid.id).autoRead) speak(stars === 3 ? 'Fantastico!' : 'Bel lavoro!');
  }

  // Fine di una sessione di studio: voto su 10 solo per la verifica, poi cosa ripassare.
  function endStudio() {
    const kid = kidById(S.kid);
    const unit = (S.list[0] && S.list[0].unit) || null;
    const verif = !S.hints;
    const tot = S.results.length;
    const okr = S.results.filter((r) => r.result === 'perfect').length;
    const sbagliati = S.results.filter((r) => r.result !== 'perfect' && r.ex);
    let v = null, band = '';
    if (verif && unit && tot) {
      v = ST.voto(okr, tot);
      const st = studioState(S.kid);
      const rec = (st[unit.id] = st[unit.id] || { n: 0, best: 0, last: 0 });
      rec.n++; rec.last = v; rec.best = Math.max(rec.best, v); rec.ultima = ST.oggi(); delete rec.open; save();
      band = v >= 9 ? 'Ottimo: questa parte la sai.' : v >= 7 ? 'Bene: manca poco per averla tutta.'
        : v >= 6 ? 'Sufficiente: rileggi con calma i punti sbagliati.' : 'Da riprendere: rileggi e poi riprova.';
    } else {
      band = okr === tot ? 'Tutto giusto: ora puoi provare la verifica.' : 'Ripassa i punti sbagliati e riprova.';
    }
    app.innerHTML = `
      <div class="card end">
        ${v === null ? `<div class="stars">${'⭐'.repeat(Math.max(1, Math.round((okr / Math.max(1, tot)) * 3)))}</div><h2>Ripasso fatto</h2>`
          : `<div class="grade ${v >= 7 ? 'good' : v >= 6 ? 'mid' : 'weak'}"><b>${v}</b><small>/10</small></div><h2>${esc(band)}</h2>`}
        <p class="summary">${unit ? esc(unit.icon + ' ' + unit.titolo) : ''} · ${okr} giusti su ${tot}</p>
        ${sbagliati.length ? `<h3 class="section">Da ripassare</h3>
          <ol class="res">${sbagliati.map((r) => `<li><b>${esc(r.ex.prompt)}</b><br><span class="note">${esc(r.ex.explain)}</span></li>`).join('')}</ol>` : ''}
        <div class="actions center">
          ${unit && verif ? '<button class="ok" id="again">Riprova la verifica</button>' : '<button class="ok" id="again">Ancora</button>'}
          ${unit && verif ? '<button class="link" id="rip">Prima ripasso</button>' : unit ? '<button class="link" id="ver">Prova la verifica</button>' : ''}
          <button class="link" id="menu">Menu</button>
        </div>
      </div>`;
    if (ttsOn(kid) && kidState(kid.id).autoRead) speak(band);
    if (unit) {
      app.querySelector('#again').onclick = () => (verif
        ? startSession(kid.id, ST.verificaList(unit, vistiDi(kid.id, unit)), { mode: 'studio', noHints: true })
        : startSession(kid.id, ST.ripassaList(unit, 6, vistiDi(kid.id, unit)), { mode: 'studio' }));
      const rp = app.querySelector('#rip'), vr = app.querySelector('#ver');
      if (rp) rp.onclick = () => startSession(kid.id, ST.ripassaList(unit, 6, vistiDi(kid.id, unit)), { mode: 'studio' });
      if (vr) vr.onclick = () => startSession(kid.id, ST.verificaList(unit, vistiDi(kid.id, unit)), { mode: 'studio', noHints: true });
    }
    app.querySelector('#menu').onclick = () => studioHome(kid.id);
  }

  function parents() {
    setTheme(''); setGrade('');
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
          ${(() => {
            const us = ST.units(k.grade);
            if (!us.length) return '';
            const st = studioState(k.id);
            const nDue = ST.due(st).length;
            return `<h3 class="section">Studio: verifiche per materia</h3>
              ${nDue ? `<p class="note">Esercizi sbagliati in attesa di ripasso: <b>${nDue}</b>.</p>` : ''}
              <div class="table-wrap"><table><thead><tr><th>Unità</th><th>Verifiche</th><th>Voto migliore</th><th>Ultimo voto</th><th>Da ripassare</th></tr></thead><tbody>
              ${us.map((x) => {
                const r = st[x.id] || {};
                const nd = Object.keys(r.later || {}).length;
                return `<tr><td>${x.icon} ${esc(x.titolo)}</td><td>${r.n || 0}</td><td>${r.best ? r.best + '/10' : '–'}</td><td>${r.last ? r.last + '/10' : '–'}</td><td>${nd || '–'}</td></tr>`;
              }).join('')}</tbody></table></div>
              <p class="note">Le unità seguono il registro: ${us.map((x) => esc(x.dal)).join(' · ')}.</p>`;
          })()}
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
    KIDS, CATS, DB: () => DB, S: () => S, home, kidHome, gamesHome, parents, startSession, pickMix,
    studioHome, units: () => ST.units(S ? kidById(S.kid).grade : 'prima'), ST,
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
