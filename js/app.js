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
  const APP_VERSION = 2;
  const WEEK_GOAL = 3; // tre appuntamenti, non una catena da non interrompere

  // ---------- stato salvato ----------
  let DB;
  try { DB = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { DB = {}; }
  if (!DB || typeof DB !== 'object' || Array.isArray(DB)) DB = {};
  if (!DB.kids || typeof DB.kids !== 'object' || Array.isArray(DB.kids)) DB.kids = {};
  if (!Array.isArray(DB.reports)) DB.reports = [];
  DB.reports = DB.reports.filter((r) => r && typeof r === 'object' && !Array.isArray(r)).slice(-100);
  if (typeof DB.lastKid !== 'string') DB.lastKid = null;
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
  const kidState = (id) => {
    const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
    const arr = (x) => (Array.isArray(x) ? x : []);
    const k = (DB.kids[id] = obj(DB.kids[id]));
    k.cats = obj(k.cats);
    k.seen = arr(k.seen).filter((x) => typeof x === 'string');
    k.history = arr(k.history).filter((x) => x && typeof x === 'object' && !Array.isArray(x));
    k.sessions = arr(k.sessions).filter((x) => x && typeof x === 'object' && !Array.isArray(x));
    k.studio = obj(k.studio);
    k.profileName = typeof k.profileName === 'string' ? k.profileName.slice(0, 24) : '';
    k.avatar = typeof k.avatar === 'string' && [...k.avatar].length <= 4 ? k.avatar : '🦊';
    k.stickers = arr(k.stickers).filter((x) => typeof x === 'string');
    if (k.autoRead === undefined) k.autoRead = true; else k.autoRead = !!k.autoRead;
    if (k.fx !== undefined) k.fx = !!k.fx;
    return k;
  };
  const catState = (kid, cat) => {
    const k = kidState(kid);
    const c = (k.cats[cat] = (k.cats[cat] && typeof k.cats[cat] === 'object' && !Array.isArray(k.cats[cat]) ? k.cats[cat] : {}));
    for (const f of ['level', 'streak', 'n', 'perfect', 'helped', 'failed', 'failStreak']) {
      c[f] = Number.isFinite(c[f]) ? c[f] : 0;
    }
    if (c.level < 1 || c.level > MAX_LEVEL) c.level = 1;
    c.failStreak = c.failStreak || 0;
    return c;
  };
  const displayName = (id) => kidState(id).profileName.trim() || kidById(id).name;
  const settimanaDi = (t) => {
    const d = new Date(t), lun = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
    lun.setDate(lun.getDate() - ((lun.getDay() + 6) % 7));
    return `${lun.getFullYear()}-${lun.getMonth() + 1}-${lun.getDate()}`;
  };
  const sessioniSettimana = (id) => {
    const key = settimanaDi(Date.now());
    return kidState(id).sessions.filter((s) => settimanaDi(s.t) === key).length;
  };
  const logSessione = (id, dati) => {
    const ks = kidState(id);
    ks.sessions.push(Object.assign({ t: Date.now() }, dati));
    if (ks.sessions.length > 300) ks.sessions.splice(0, ks.sessions.length - 300);
    save();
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
    const last = DB.lastKid && kidById(DB.lastKid) ? DB.lastKid : null;
    app.innerHTML = `
      <header class="top"><span class="logo" aria-hidden="true">🧠</span><h1>Allena la testa</h1><p>Ciao! In che classe sei?</p></header>
      ${last ? `<button class="big-start continue" id="continue">${kidState(last).avatar} Continua: ${esc(displayName(last))} <small>${sessioniSettimana(last)}/${WEEK_GOAL} appuntamenti questa settimana</small></button>` : ''}
      <div class="kids">
        ${KIDS.map((k) => {
          const studio = ST.units(k.grade).length > 0;
          return `<button class="kid-card" data-kid="${k.id}" data-theme="${k.theme}">
          <span class="kid-emoji">${k.emoji}</span><span class="kid-text"><span class="kid-name">${esc(k.name)}</span><span class="kid-class">${k.classe}${studio ? ' · 📚 Studio' : ''}</span></span><span class="kid-go" aria-hidden="true">➜</span></button>`;
        }).join('')}
      </div>
      <p class="note home-note">📚 <b>Studio</b> segue le materie di classe ed è disponibile in <b>prima</b> e <b>quarta</b>. Nelle altre classi trovi i giochi di logica.</p>
      <footer class="foot"><button class="link" id="parents">👪 Per i genitori</button>
        <a class="link repo" href="https://github.com/ArStanton82/allena-la-testa" target="_blank" rel="noopener">💻 Codice su GitHub</a></footer>`;
    app.querySelectorAll('.kid-card').forEach((b) => (b.onclick = () => kidHome(b.dataset.kid)));
    app.querySelector('#parents').onclick = parents;
    const cont = app.querySelector('#continue');
    if (cont) cont.onclick = () => kidHome(last);
  }

  function levelDots(l) { return R.range(MAX_LEVEL).map((i) => (i < l ? '★' : '☆')).join(''); }

  // La proposta del giorno è una sola. Niente catene da mantenere: se salti, si ricomincia.
  function todayPlan(id) {
    const kid = kidById(id), saved = kidState(id).resume;
    if (saved && saved.i < (saved.total || 0)) {
      return { kind: 'resume', icon: '↩️', title: 'Riprendi da dove eri', sub: `${saved.label || 'Allenamento'} · passaggio ${Math.min(saved.i + 1, saved.total)} di ${saved.total}` };
    }
    const nDue = ST.units(kid.grade).length ? ST.due(studioState(id)).length : 0;
    if (nDue) return { kind: 'due', icon: '⏰', title: 'Il ripasso di oggi', sub: `${nDue} ${nDue === 1 ? 'esercizio sbagliato torna' : 'esercizi sbagliati tornano'} al momento giusto` };
    return { kind: 'mix', icon: '🎯', title: 'L’allenamento di oggi', sub: `${MIX_LEN} esercizi brevi, scelti anche in base a come ti vanno i giochi` };
  }

  // Menu della classe: prima «Oggi», poi le tre strade grandi.
  // Studio compare solo nelle classi che hanno unità dal registro.
  function kidHome(id) {
    const kid = kidById(id), ks = kidState(id);
    S = null; setTheme(kid.theme); setGrade(kid.grade); syncFx(id); stopVoce();
    DB.lastKid = id; save();
    const cats = CATS[kid.grade];
    const hasStudio = ST.units(kid.grade).length > 0;
    const nDue = hasStudio ? ST.due(studioState(id)).length : 0;
    const plan = todayPlan(id), fatte = sessioniSettimana(id);
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>${ks.avatar} ${esc(displayName(id))}</h2></div>
      <button class="today-card" id="today"><span class="today-ico">${plan.icon}</span>
        <span class="today-text"><span class="today-kicker">OGGI · ${fatte}/${WEEK_GOAL} appuntamenti</span>
        <span class="today-title">${esc(plan.title)}</span><span class="today-sub">${esc(plan.sub)}</span>
        <span class="week-goal" aria-label="${fatte} appuntamenti su ${WEEK_GOAL}">${[1, 2, 3].map((i) => `<i class="${i <= fatte ? 'on' : ''}"></i>`).join('')}<small>${fatte >= WEEK_GOAL ? 'obiettivo della settimana raggiunto!' : 'tre appuntamenti bastano'}</small></span></span></button>
      <p class="hello">Oppure scegli una strada</p>
      <div class="modes secondary">
        <button class="mode-card m-mix" id="mix"><span class="mode-ico">🎯</span>
          <span class="mode-text"><span class="mode-name">Allenamento misto</span><span class="mode-sub">${MIX_LEN} giochi a sorpresa</span></span></button>
        ${hasStudio ? `<button class="mode-card m-studio" id="studio"><span class="mode-ico">📚</span>
          <span class="mode-text"><span class="mode-name">Studio</span><span class="mode-sub">le materie di classe, con voto</span>
          ${nDue ? `<span class="badge due">${nDue} da ripassare oggi</span>` : ''}</span></button>` : ''}
        <button class="mode-card m-games" id="games"><span class="mode-ico">🎲</span>
          <span class="mode-text"><span class="mode-name">Scegli un gioco</span><span class="mode-sub">${cats.length} giochi di logica</span></span></button>
      </div>
      <div class="quick"><button class="link" id="album">🏅 La mia mappa e i premi</button></div>
      <div class="settings">
        ${ttsOn(kid) ? `<label class="toggle"><input type="checkbox" id="autoread" ${ks.autoRead ? 'checked' : ''}> 🔊 Leggi le domande ad alta voce</label>` : ''}
        <label class="toggle"><input type="checkbox" id="fxon" ${ks.fx !== false ? 'checked' : ''}> ✨ Effetti e coriandoli</label>
      </div>`;
    app.querySelector('.back').onclick = home;
    app.querySelector('#today').onclick = () => {
      if (plan.kind === 'resume') return resumeSaved(id);
      if (plan.kind === 'due') return startSession(id, dueList(id), { mode: 'studio' });
      startSession(id, pickMix(id));
    };
    app.querySelector('#mix').onclick = () => startSession(id, pickMix(id));
    app.querySelector('#games').onclick = () => gamesHome(id);
    app.querySelector('#album').onclick = () => albumScreen(id);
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

  // Allenamento misto: metà spazio ai punti deboli, ma anche due posti per ciò che
  // riesce bene o è quasi padroneggiato. Massimo due esercizi per tipo.
  function pickMix(id) {
    const cats = CATS[kidById(id).grade];
    const score = (c) => { const s = catState(id, c.id); return s.n ? (s.perfect + 0.5 * s.helped) / s.n : 0.5; };
    const deboli = cats.map((c) => ({ id: c.id, w: score(c) + Math.random() * 0.25 })).sort((a, b) => a.w - b.w);
    const forti = cats.filter((c) => catState(id, c.id).n > 0)
      .map((c) => ({ id: c.id, w: score(c) + Math.random() * 0.15 })).sort((a, b) => b.w - a.w);
    const list = [], counts = {};
    const add = (cid) => {
      if (list.length >= MIX_LEN || (counts[cid] || 0) >= 2) return;
      counts[cid] = (counts[cid] || 0) + 1; list.push(cid);
    };
    forti.slice(0, 2).forEach((c) => add(c.id));
    deboli.forEach((c) => add(c.id));
    for (const c of deboli) add(c.id);
    return R.shuffle(list);
  }

  // ---------- studio (esercizi sulle materie di classe) ----------
  const studioState = (id) => {
    const k = kidState(id);
    k.studio = k.studio || {};
    for (const uid of Object.keys(k.studio)) {
      const r = k.studio[uid];
      if (!r || typeof r !== 'object' || Array.isArray(r)) k.studio[uid] = { n: 0, best: 0, last: 0 };
    }
    if (!k.studioMigratedV2) {
      ST.migrateStore(k.studio, kidById(id).grade);
      k.studioMigratedV2 = true;
      save();
    }
    return k.studio;
  };
  const votoOf = (kidId, sid) => { const v = studioState(kidId)[sid]; return v ? v.best : null; };
  const statoUnita = (rec) => {
    if (!rec || (!rec.n && !rec.fatte)) return 'da-provare';
    const nd = Object.keys(rec.later || {}).filter((iid) => rec.later[iid].d <= ST.oggi()).length;
    if (nd) return 'ripassare';
    return 'fatte';
  };

  // Una lezione dentro la card del giorno: si apre toccando il titolo,
  // oppure si parte subito con «Ripassa» o «Verifica».
  function lezioneCard(id, u, store, conData) {
    const v = votoOf(id, u.id);
    const rec = store[u.id] || {};
    const pratica = u.kind === 'pratica';
    const nDue = Object.keys(rec.later || {}).filter((iid) => rec.later[iid].d <= ST.oggi()).length;
    return `<div class="unit-card lesson" data-unit="${u.id}" data-kind="${u.kind}">
      <span class="unit-top">${u.icon} ${esc(u.materia)}${pratica ? ' · <span class="badge pratica">pratica</span>' : ''}</span>
      <span class="unit-title">${esc(u.titolo)}</span>
      <span class="unit-meta">${conData && u.dal ? `${esc(u.dal)} · ` : ''}${u.fonti && u.fonti.length > 1 ? `${u.fonti.length} lezioni · ` : ''}${u.pagina ? `libro p. ${esc(u.pagina)} · ` : ''}${pratica ? 'scheda offline' : v ? `voto <b>${v}</b>/10` : 'da provare'}</span>
      ${rec.open ? '<span class="badge">riprendi da dove eri</span>' : ''}
      ${nDue ? `<span class="badge due">${nDue} da ripassare</span>` : ''}
      <span class="lesson-actions">
        <button class="mini" data-rip="${u.id}">${pratica ? '🛠️ Scheda pratica' : '📖 Ripassa'}</button>
        ${pratica ? `<button class="mini ver" data-pratica="${u.id}">✅ Ci sono riuscito</button>` : `<button class="mini ver" data-ver="${u.id}">✅ Verifica</button>`}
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
    const tutte = ST.units(kid.grade);
    const f = (studioHome.filtri = studioHome.filtri || { mid: 'tutte', stato: 'tutti', q: '' });
    if (!studioHome.vista) studioHome.vista = 'settimana';
    const filtra = (u) => {
      if (f.mid !== 'tutte' && u.mid !== f.mid) return false;
      if (f.stato !== 'tutti') {
        if (f.stato === 'pratica' ? u.kind !== 'pratica' : statoUnita(store[u.id]) !== f.stato) return false;
      }
      if (f.q && !`${u.titolo} ${u.materia}`.toLowerCase().includes(f.q.toLowerCase())) return false;
      return true;
    };
    const filtroAttivo = f.mid !== 'tutte' || f.stato !== 'tutti' || !!f.q;
    if (filtroAttivo) studioHome.vista = 'tutti';
    const risultati = tutte.filter(filtra).sort((a, b) => (ST.dataDi(b) || 0) - (ST.dataDi(a) || 0));
    const nPratica = tutte.filter((u) => u.kind === 'pratica').length;
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>📚 Studio · ${esc(kid.name)}</h2></div>
      <p class="note">Gli esercizi seguono <b>quello che la classe sta facendo</b>, preso dal registro.
        Le lezioni sullo stesso argomento sono unite: le date restano nell’archivio dell’unità.
        ${nPratica ? `Le <b>schede pratiche</b> (${nPratica}) si fanno lontano dallo schermo.` : ''}</p>
      <div class="filters" aria-label="Filtra gli argomenti">
        <select id="f-materia" aria-label="Materia"><option value="tutte">Tutte le materie</option>${ST.MATERIE.map((m) => `<option value="${m.id}" ${f.mid === m.id ? 'selected' : ''}>${m.icon} ${esc(m.nome)}</option>`).join('')}</select>
        <select id="f-stato" aria-label="Stato"><option value="tutti">Tutti gli stati</option>
          <option value="da-provare" ${f.stato === 'da-provare' ? 'selected' : ''}>Da provare</option>
          <option value="ripassare" ${f.stato === 'ripassare' ? 'selected' : ''}>Da ripassare</option>
          <option value="fatte" ${f.stato === 'fatte' ? 'selected' : ''}>Già fatte</option>
          <option value="pratica" ${f.stato === 'pratica' ? 'selected' : ''}>Schede pratiche</option></select>
        <input id="f-q" type="search" placeholder="Cerca un argomento" value="${esc(f.q)}" aria-label="Cerca un argomento">
      </div>
      <div class="view-switch" role="group" aria-label="Vista">
        <button class="mini ${studioHome.vista === 'settimana' && !filtroAttivo ? 'on' : ''}" data-vista="settimana">📅 Settimana</button>
        <button class="mini ${studioHome.vista === 'tutti' || filtroAttivo ? 'on' : ''}" data-vista="tutti">📚 Tutti gli argomenti (${tutte.length})</button>
      </div>
      ${due.length ? `<button class="big-start studio due" id="due">⏰ Da ripassare oggi <small>${due.length} esercizi già sbagliati, uno alla volta</small></button>` : ''}
      ${studioHome.vista === 'tutti' || filtroAttivo ? `
        <h3 class="section">${filtroAttivo ? 'Risultati' : 'Tutti gli argomenti'} <small>${risultati.length} su ${tutte.length}</small></h3>
        ${risultati.length ? `<div class="lessons compact">${risultati.map((u) => lezioneCard(id, u, store, true)).join('')}</div>` : '<p class="note">Nessun argomento con questi filtri.</p>'}
      ` : `
        <h3 class="section">Questa settimana</h3>
        <div class="week">${giorni.map((g) => {
          const lista = cal[g.iso] || [];
          return `<section class="day${g.oggi ? ' oggi' : ''}" data-day="${g.iso}">
            <h4 class="day-head"><span class="day-name">${g.nome}</span><span class="day-date">${g.gg}</span>${g.oggi ? '<span class="day-today">oggi</span>' : ''}</h4>
            ${lista.length ? `<div class="lessons">${lista.map((u) => lezioneCard(id, u, store, false)).join('')}</div>`
              : '<p class="day-empty">Niente registrato</p>'}
          </section>`;
        }).join('')}</div>
        ${vecchie.length ? `<details class="past"><summary>🗂️ Archivio delle settimane passate (${vecchie.length} argomenti)</summary>
          <div class="lessons compact">${vecchie.map((u) => lezioneCard(id, u, store, true)).join('')}</div></details>` : ''}
      `}
      ${caps.length ? `<h3 class="section">Compiti di fine capitolo</h3>
        <div class="units">${caps.map((m) => `<button class="unit-card cap" data-mid="${m.id}">
          <span class="unit-top">${m.icon} ${esc(m.nome)}</span>
          <span class="unit-title">Compito di capitolo</span>
          <span class="unit-meta">${ST.CAPITOLO_LEN} esercizi su ${m.units.length} argomenti · con voto</span></button>`).join('')}</div>` : ''}`;
    app.querySelector('.back').onclick = () => { studioHome.vista = 'settimana'; kidHome(id); };
    app.querySelector('#f-materia').onchange = (e) => { f.mid = e.target.value; studioHome.vista = 'tutti'; studioHome(id); };
    app.querySelector('#f-stato').onchange = (e) => { f.stato = e.target.value; studioHome.vista = 'tutti'; studioHome(id); };
    app.querySelector('#f-q').onchange = (e) => { f.q = e.target.value.trim(); studioHome.vista = 'tutti'; studioHome(id); };
    app.querySelector('#f-q').onkeydown = (e) => { if (e.key === 'Enter') { f.q = e.target.value.trim(); studioHome.vista = 'tutti'; studioHome(id); } };
    app.querySelectorAll('[data-vista]').forEach((b) => (b.onclick = () => {
      studioHome.vista = b.dataset.vista;
      if (b.dataset.vista === 'settimana') { f.mid = 'tutte'; f.stato = 'tutti'; f.q = ''; }
      studioHome(id);
    }));
    const db = app.querySelector('#due');
    if (db) db.onclick = () => startSession(id, dueList(id), { mode: 'studio' });
    app.querySelectorAll('.cap').forEach((b) => (b.onclick = () => startSession(id, ST.capitoloList(kid.grade, b.dataset.mid), { mode: 'studio', noHints: true, cap: b.dataset.mid })));
    app.querySelectorAll('.unit-card[data-unit]').forEach((b) => (b.onclick = () => unitScreen(id, b.dataset.unit)));
    app.querySelectorAll('[data-rip]').forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      const u = ST.unitById(kid.grade, b.dataset.rip);
      if (!u) return;
      if (u.kind === 'pratica') return praticaScreen(id, u);
      startSession(id, ST.ripassaList(u, 6, vistiDi(id, u)), { mode: 'studio' });
    }));
    app.querySelectorAll('[data-ver]').forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      const u = ST.unitById(kid.grade, b.dataset.ver);
      if (u) startSession(id, ST.verificaList(u, vistiDi(id, u)), { mode: 'studio', noHints: true });
    }));
    app.querySelectorAll('[data-pratica]').forEach((b) => (b.onclick = (e) => {
      e.stopPropagation();
      const u = ST.unitById(kid.grade, b.dataset.pratica);
      if (u) praticaScreen(id, u);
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
      return { id: itemId, name: u.titolo, icon: u.icon, unit: u, item: it, gen: () => ST.mix(it) };
    }).filter(Boolean);
    list.__due = true;
    return list;
  }

  function unitScreen(id, unitId) {
    const kid = kidById(id), u = ST.unitById(kid.grade, unitId);
    if (!u) return studioHome(id);
    const st = studioState(id)[u.id] || {};
    const m = ST.MATERIE.find((x) => x.id === u.mid);
    const pratica = u.kind === 'pratica';
    const haCapitolo = !pratica && ST.materie(kid.grade).some((x) => x.id === u.mid);
    const rifatta = st.ultima === ST.oggi();
    const nDue = Object.keys(st.later || {}).filter((iid) => st.later[iid].d <= ST.oggi()).length;
    const fonti = (u.fonti || [{ titolo: u.titolo, dal: u.dal }]).slice().sort((a, b) => (ST.dataDi(a) || 0) - (ST.dataDi(b) || 0));
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>${u.icon} ${esc(u.titolo)}</h2></div>
      <div class="card" data-kind="${u.kind}">
        <div class="cat-line">${esc(u.materia)} <span class="lvl">${pratica ? 'scheda pratica · senza voto' : esc(u.dal)}</span></div>
        <p class="note">${esc(u.nota)}${u.pagina ? ` <b>Libro: p. ${esc(u.pagina)}.</b>` : ''}</p>
        ${pratica ? '<p class="note">🛠️ Qui il computer non corregge: leggi i passaggi, prova con le mani o con la voce, poi segna quello che hai fatto.</p>' : ''}
        ${st.n && !pratica ? `<p class="note">Verifiche fatte: <b>${st.n}</b> · voto migliore: <b>${st.best}</b>/10 · ultimo: <b>${st.last}</b>/10${nDue ? ` · <b>${nDue}</b> esercizi da ripassare` : ''}</p>` : ''}
        ${st.fatte ? `<p class="note">Schede pratiche completate: <b>${st.fatte}</b>.</p>` : ''}
        ${st.open ? `<p class="note">Hai lasciato una verifica a metà: puoi riprenderla.</p>` : ''}
        <div class="actions wrap">
          ${st.open ? '<button class="next-btn" id="reso">↩︎ Riprendi la verifica</button>' : ''}
          <button class="hint-btn" id="rip">${pratica ? '🛠️ Apri la scheda pratica' : `📖 Ripassa (${Math.min(6, u.items.length)} esercizi)`}</button>
          ${pratica ? '<button class="next-btn" id="pratica">✅ Ci sono riuscito</button>' : `<button class="next-btn" id="ver" ${rifatta ? 'title="già fatta oggi"' : ''}>✅ ${rifatta ? 'Verifica (già fatta oggi)' : `Verifica (${ST.VERIFICA_LEN} esercizi, voto)`}</button>`}
          ${haCapitolo ? `<button class="hint-btn" id="cap">🗂️ Compito di ${esc(m ? m.nome : u.materia)} (${ST.CAPITOLO_LEN} esercizi)</button>` : ''}
          ${pratica ? '' : `<a class="link" href="stampa.html?g=${esc(kid.grade)}&u=${esc(u.id)}" target="_blank" rel="noopener">🖨️ Stampa</a>`}
        </div>
        <details class="fonti"><summary>🗂️ Origine e stato dell’unità</summary>
          <p class="note">Stato editoriale: <b>${esc(u.revisione || 'controlli automatici')}</b> · ID tecnico: <code>${esc(u.id)}</code></p>
          <ul>${fonti.map((x) => `<li>${esc(x.dal || 'data non indicata')} — ${esc(x.titolo)} <small>(${esc(x.id)})</small></li>`).join('')}</ul>
          <p class="note">Le unità simili sono state unite per non ripetere lo stesso esercizio. Se qualcosa non torna, usa «Segnala» durante un esercizio.</p>
        </details>
      </div>`;
    app.querySelector('.back').onclick = () => studioHome(id);
    app.querySelector('#rip').onclick = () => (pratica ? praticaScreen(id, u)
      : startSession(id, ST.ripassaList(u, 6, vistiDi(id, u)), { mode: 'studio' }));
    if (pratica) app.querySelector('#pratica').onclick = () => praticaScreen(id, u);
    else app.querySelector('#ver').onclick = () => startSession(id, ST.verificaList(u, vistiDi(id, u)), { mode: 'studio', noHints: true });
    if (haCapitolo) app.querySelector('#cap').onclick = () => startSession(id, ST.capitoloList(kid.grade, u.mid), { mode: 'studio', noHints: true, cap: u.mid });
    if (st.open) app.querySelector('#reso').onclick = () => resume(id, u);
  }

  // Scheda pratica: attività dal registro (teatro, motoria, costruzioni, musica)
  // senza punteggio. Gli esercizi diventano una checklist di cose da fare davvero.
  function praticaScreen(id, u) {
    const kid = kidById(id);
    S = null; setTheme(kid.theme); setGrade(kid.grade); syncFx(id); stopVoce();
    // Passi concreti da fare lontano dallo schermo: l'aiutino di ogni esercizio è l'azione da provare.
    const passi = [];
    for (const it of u.items) {
      if (passi.some((p) => p.testo === it.prompt)) continue;
      const hint = (it.hints || []).map((h) => String(h || '').trim()).find(Boolean);
      const testo = hint || it.prompt;
      if (passi.some((p) => p.testo === testo)) continue;
      passi.push({ testo });
      if (passi.length === 6) break;
    }
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>${u.icon} ${esc(u.titolo)}</h2></div>
      <div class="card pratica-card">
        <div class="cat-line">${esc(u.materia)} <span class="lvl">scheda pratica · senza voto</span></div>
        <p class="note">${esc(u.nota)}</p>
        <p><b>Cosa fare:</b> leggi un passaggio alla volta e provalo lontano dallo schermo. Poi spunta quello che hai fatto davvero.</p>
        <div class="checklist">${passi.map((it, i) => `<label class="check"><input type="checkbox" data-step="${i}"><span>${esc(it.testo)}</span></label>`).join('')}</div>
        <p class="note" id="pratica-stato">0 di ${passi.length} passaggi fatti</p>
        <div class="actions center"><button class="next-btn" id="pratica-fatta" disabled>✅ Ho completato la scheda</button></div>
      </div>`;
    app.querySelector('.back').onclick = () => unitScreen(id, u.id);
    const checks = [...app.querySelectorAll('[data-step]')];
    checks.forEach((c) => (c.onchange = () => {
      const n = checks.filter((x) => x.checked).length;
      app.querySelector('#pratica-stato').textContent = `${n} di ${passi.length} passaggi fatti`;
      app.querySelector('#pratica-fatta').disabled = n !== passi.length;
    }));
    app.querySelector('#pratica-fatta').onclick = () => {
      const st = studioState(id);
      const rec = (st[u.id] = st[u.id] || { n: 0, best: 0, last: 0 });
      rec.fatte = (rec.fatte || 0) + 1; rec.ultima = ST.oggi(); save();
      logSessione(id, { kind: 'pratica', unit: u.id, title: u.titolo, total: passi.length, perfect: passi.length });
      const nuovi = sbloccaPremi(id);
      app.innerHTML = `<div class="card end"><div class="stars">🛠️🌟</div><h2>Scheda completata!</h2>
        <p class="summary">${esc(u.titolo)} · ${passi.length} passaggi fatti davvero</p>
        ${nuovi.length ? `<p class="unlock">🏅 Nuovo premio: <b>${esc(nuovi.join(', '))}</b></p>` : '<p class="note">Niente voto: qui conta aver provato.</p>'}
        <div class="actions center"><button class="ok" id="menu">Per oggi basta</button><button class="link" id="album">La mia mappa</button></div></div>`;
      app.querySelector('#menu').onclick = () => kidHome(id);
      app.querySelector('#album').onclick = () => albumScreen(id);
    };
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
        if (it) return { id: iid, name: un.titolo, icon: un.icon, unit: un, item: it, gen: () => ST.mix(it) };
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
    if (S.mode === 'studio' && !S.hints && !S.cap) S.openKey = saveOpen();
    saveResume();
    nextExercise();
  }

  // Ripresa generale: vale per il misto, per un gioco scelto e per i ripassi.
  // Le verifiche continuano a usare la loro fotografia per unità (saveOpen).
  function saveResume() {
    if (!S) return;
    const ks = kidState(S.kid);
    const studioVerifica = S.mode === 'studio' && !S.hints && !S.cap;
    const first = S.list[0];
    const capMat = S.cap ? ST.MATERIE.find((m) => m.id === S.cap) : null;
    const label = S.mode === 'logica'
      ? (S.list.every((x) => x === S.list[0]) ? (CATS[kidById(S.kid).grade].find((c) => c.id === S.list[0]) || {}).name : 'Allenamento misto')
      : S.cap ? `Compito di ${capMat ? capMat.nome : 'materia'}`
        : (first && first.unit ? first.unit.titolo : 'Ripasso');
    ks.resume = {
      mode: S.mode, hints: S.hints, cap: S.cap, due: S.due, openKey: studioVerifica ? S.openKey : null,
      i: Math.min(S.list.length, S.i + (S.done ? 1 : 0)), total: S.list.length,
      label: label || 'Allenamento', ts: Date.now(),
      list: studioVerifica ? [] : S.list.map((x) => (typeof x === 'string' ? { t: 'c', id: x }
        : { t: 's', unit: x.unit ? x.unit.id : null, item: x.item ? x.item.id : x.id })),
      res: S.results.map((r) => ({ cat: r.cat && r.cat.id, result: r.result, prompt: r.ex && r.ex.prompt, explain: r.ex && r.ex.explain })),
    };
    save();
  }

  function clearResume(id) {
    const ks = kidState(id);
    if (ks.resume) { delete ks.resume; save(); }
  }

  // Riprende il misto, un gioco o un ripasso dopo chiusura/reload.
  function resumeSaved(id) {
    const ks = kidState(id), saved = ks.resume;
    if (!saved) return kidHome(id);
    if (saved.openKey && saved.mode === 'studio' && !saved.hints) {
      const u = ST.unitById(kidById(id).grade, saved.openKey);
      const rec = studioState(id)[saved.openKey];
      if (u && rec && rec.open) return resume(id, u);
      clearResume(id);
      return kidHome(id);
    }
    const grade = kidById(id).grade;
    const list = (saved.list || []).map((x) => {
      if (x.t === 'c') return x.id;
      const u = ST.unitById(grade, x.unit);
      const it = u && ST.itemById(u, x.item);
      if (!u || !it) return null;
      return { id: x.item, name: u.titolo, icon: u.icon, unit: u, item: it, gen: () => ST.mix(it) };
    }).filter(Boolean);
    if (!list.length || saved.i >= (saved.total || list.length)) { clearResume(id); return kidHome(id); }
    const results = (saved.res || []).map((r) => {
      const cat = saved.mode === 'logica'
        ? CATS[grade].find((c) => c.id === r.cat)
        : { id: r.cat || 'studio', name: saved.label, icon: '📚' };
      return { cat: cat || { id: r.cat || 'x', name: saved.label, icon: '🧠' }, result: r.result,
        ex: { prompt: r.prompt, explain: r.explain } };
    });
    syncFx(id);
    S = {
      kid: id, list, i: Math.min(saved.i || 0, list.length), results, mode: saved.mode,
      hints: saved.hints !== false, cap: saved.cap || null, due: !!saved.due,
    };
    if (S.due) S.list.__due = true;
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
    saveResume();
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
      </div>
      <div class="report-row"><button class="link" id="segnala">🚩 Segnala questo esercizio</button></div>`;
    app.querySelector('.back').onclick = () => {
      if (S.mode === 'studio') return studioHome(S.kid);
      if (confirm('Vuoi uscire dall’allenamento? Potrai riprendere da «Oggi».')) menuDi(S)();
    };
    const say = app.querySelector('.say');
    if (say) say.onclick = () => speak(ex.speak || ex.prompt);
    const hb = app.querySelector('.hint-btn');
    if (hb) hb.onclick = () => showHint(true);
    app.querySelector('#segnala').onclick = () => apriSegnalazione();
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

  // Segnalazione locale: conserva ID tecnico e contesto, senza inviare dati.
  function apriSegnalazione() {
    if (!S || !S.ex) return;
    const tech = {
      app: 'allena-la-testa', versione: APP_VERSION, quando: new Date().toISOString(),
      classe: S.kid, modalita: S.mode, categoria: S.cat && S.cat.id,
      unita: S.cat && S.cat.unit ? S.cat.unit.id : null,
      esercizio: S.ex.id || (S.cat && S.cat.item ? S.cat.item.id : null)
        || [S.cat && S.cat.id, S.ex.type, S.level].filter(Boolean).join(':'),
      livello: S.level, prompt: S.ex.prompt,
    };
    const testo = JSON.stringify(tech, null, 2);
    const old = document.getElementById('report-dialog');
    if (old) old.remove();
    const d = document.createElement('dialog');
    d.id = 'report-dialog';
    d.innerHTML = `<h3>🚩 Segnala un problema</h3>
      <p class="note">La segnalazione resta su questo dispositivo: salvala e, se vuoi, copiala per il genitore. Non viene inviato nulla.</p>
      <label class="field">Cosa non va?<select id="rep-motivo"><option value="risposta">Risposta o correzione sbagliata</option><option value="testo">Testo poco chiaro</option><option value="audio">Audio o lettura</option><option value="altro">Altro</option></select></label>
      <label class="field">Dettagli (facoltativi)<textarea id="rep-note" rows="3" maxlength="500" placeholder="Es. la risposta giusta mi sembra un’altra"></textarea></label>
      <details class="fonti"><summary>Dati tecnici dell’esercizio</summary><pre>${esc(testo)}</pre></details>
      <div class="actions wrap"><button class="next-btn" id="rep-save">Salva segnalazione</button><button class="hint-btn" id="rep-copy">Copia dati</button><button class="link" id="rep-close">Chiudi</button></div>`;
    document.body.appendChild(d);
    d.querySelector('#rep-close').onclick = () => d.close();
    d.addEventListener('close', () => d.remove());
    d.querySelector('#rep-save').onclick = () => {
      DB.reports.push({ motivo: d.querySelector('#rep-motivo').value, note: d.querySelector('#rep-note').value.trim(), tech });
      if (DB.reports.length > 100) DB.reports.splice(0, DB.reports.length - 100);
      save();
      d.querySelector('#rep-save').textContent = '✓ Salvata';
    };
    d.querySelector('#rep-copy').onclick = async () => {
      const full = `${testo}\nMotivo: ${d.querySelector('#rep-motivo').value}\nNote: ${d.querySelector('#rep-note').value.trim()}`;
      try { await navigator.clipboard.writeText(full); d.querySelector('#rep-copy').textContent = '✓ Copiati'; }
      catch (e) {
        const ta = document.createElement('textarea'); ta.value = full; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); d.querySelector('#rep-copy').textContent = '✓ Copiati'; } catch (x) { /* resta il testo visibile */ }
        ta.remove();
      }
    };
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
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
      if (S.due && ex.id && S.cat.unit && S.errors === 0) ST.mark(studioState(S.kid), S.cat.unit.id, ex.id, true);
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
    else if (S.cap) {
      // Nel compito di capitolo ogni esercizio appartiene alla sua unità: l'errore torna lì.
      const entry = S.list[S.i];
      const un = entry && entry.unit;
      if (un && S.ex.id) ST.mark(studioState(S.kid), un.id, S.ex.id, ok);
      save();
    }
    saveResume();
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

  // Livello adattivo più tollerante: 3 perfetti di fila fanno salire;
  // un solo esercicio non risolto non fa scendere. Servono due non risolti di fila.
  function finish(result) {
    S.done = true;
    const ex = S.ex;
    const studio = S.mode === 'studio';
    const cs = catState(S.kid, S.cat.id);
    let change = '';
    if (!studio) {
      cs.n++; cs[result]++;
      if (result === 'perfect') {
        cs.streak++; cs.failStreak = 0;
        if (cs.streak >= 3 && cs.level < MAX_LEVEL) { cs.level++; cs.streak = 0; change = 'up'; }
      } else {
        cs.streak = 0;
        if (result === 'failed') {
          cs.failStreak = (cs.failStreak || 0) + 1;
          if (cs.failStreak >= 2 && cs.level > 1) { cs.level--; cs.failStreak = 0; change = 'down'; }
        } else cs.failStreak = 0;
      }
    }
    const ks = kidState(S.kid);
    ks.history.push({ t: Date.now(), cat: S.cat.id, level: S.level, result });
    if (ks.history.length > 500) ks.history.splice(0, ks.history.length - 500);
    save();
    S.results.push({ cat: S.cat, result, ex });
    saveResume();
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
    const quota = (p + h * 0.5) / Math.max(1, tot);
    const stars = p === tot ? MAX_LEVEL : Math.max(1, Math.min(MAX_LEVEL - 1, Math.ceil(quota * (MAX_LEVEL - 1))));
    const icon = { perfect: '🌟', helped: '👍', failed: '🔁' };
    clearResume(kid.id);
    if (!S.logged) {
      logSessione(kid.id, { kind: 'logica', total: tot, perfect: p, helped: h, failed: tot - p - h, stars });
      S.logged = true;
    }
    const nuovi = sbloccaPremi(kid.id), fatte = sessioniSettimana(kid.id);
    const prossimo = prossimoPremio(kid.id);
    app.innerHTML = `
      <div class="card end">
        <div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(MAX_LEVEL - stars)}</div>
        <h2>${stars === MAX_LEVEL ? 'Fantastico' : stars >= 5 ? 'Bel lavoro' : 'Brava che ci hai provato'}!</h2>
        <p class="summary">🌟 ${p} al primo colpo · 👍 ${h} con un aiutino · 🔁 ${tot - p - h} da ripassare</p>
        <p class="next-goal">Settimana: <b>${Math.min(fatte, WEEK_GOAL)}/${WEEK_GOAL}</b> appuntamenti${prossimo ? ` · prossimo premio: <b>${esc(prossimo)}</b>` : ' · settimana completa!'}</p>
        ${nuovi.length ? `<p class="unlock">🏅 Nuovo premio: <b>${esc(nuovi.join(', '))}</b></p>` : ''}
        <ol class="res">${S.results.map((r) => `<li>${icon[r.result]} ${r.cat.icon} ${r.cat.name}</li>`).join('')}</ol>
        <div class="actions center"><button class="ok" id="again">Ancora!</button><button class="link" id="menu">Menu</button><button class="link" id="done">Per oggi basta</button></div>
      </div>`;
    fx('finish', { grade: kid.grade, stars, origin: app.querySelector('.stars') });
    const list = S.list.every((c) => c === S.list[0]) ? S.list : null;
    app.querySelector('#again').onclick = () => startSession(kid.id, list || pickMix(kid.id));
    app.querySelector('#menu').onclick = menuDi(S);
    app.querySelector('#done').onclick = () => home();
    if (ttsOn(kid) && kidState(kid.id).autoRead) speak(stars === MAX_LEVEL ? 'Fantastico!' : 'Bel lavoro!');
  }

  // Fine di una sessione di studio: voto su 10 per la verifica e per il compito di capitolo.
  function endStudio() {
    const kid = kidById(S.kid);
    const cap = S.cap || null;
    const capMat = cap ? ST.MATERIE.find((m) => m.id === cap) : null;
    const unit = cap ? null : (S.list[0] && S.list[0].unit) || null;
    const verif = !S.hints;
    const tot = S.results.length;
    const okr = S.results.filter((r) => r.result === 'perfect').length;
    const sbagliati = S.results.filter((r) => r.result !== 'perfect' && r.ex);
    let v = null, band = '';
    if (((verif && unit) || cap) && tot) {
      v = ST.voto(okr, tot);
      const st = studioState(S.kid);
      const rec = cap
        ? (st[`cap:${cap}`] = st[`cap:${cap}`] || { n: 0, best: 0, last: 0 })
        : (st[unit.id] = st[unit.id] || { n: 0, best: 0, last: 0 });
      rec.n++; rec.last = v; rec.best = Math.max(rec.best, v); rec.ultima = ST.oggi();
      if (!cap) delete rec.open;
      save();
      band = v >= 9 ? 'Ottimo: questa parte la sai.' : v >= 7 ? 'Bene: manca poco per averla tutta.'
        : v >= 6 ? 'Sufficiente: rileggi con calma i punti sbagliati.' : 'Da riprendere: rileggi e poi riprova.';
    } else {
      band = okr === tot ? 'Tutto giusto: ora puoi provare la verifica.' : 'Ripassa i punti sbagliati e riprova.';
    }
    const titoloSess = cap
      ? `${capMat ? capMat.icon : '📚'} Compito di fine capitolo · ${capMat ? capMat.nome : 'materia'}`
      : unit ? `${unit.icon} ${unit.titolo}` : '';
    clearResume(kid.id);
    if (!S.logged) {
      logSessione(kid.id, { kind: cap ? 'compito' : verif ? 'verifica' : 'ripasso', unit: unit && unit.id,
        title: cap ? `Compito di ${capMat ? capMat.nome : 'materia'}` : unit && unit.titolo,
        total: tot, perfect: okr, voto: v });
      S.logged = true;
    }
    const nuovi = sbloccaPremi(kid.id), fatte = sessioniSettimana(kid.id);
    const prossimo = prossimoPremio(kid.id);
    app.innerHTML = `
      <div class="card end">
        ${v === null ? `<div class="stars">${'⭐'.repeat(Math.max(1, Math.round((okr / Math.max(1, tot)) * 3)))}</div><h2>Ripasso fatto</h2>`
          : `<div class="grade ${v >= 7 ? 'good' : v >= 6 ? 'mid' : 'weak'}"><b>${v}</b><small>/10</small></div><h2>${esc(band)}</h2>`}
        <p class="summary">${esc(titoloSess)} · ${okr} giusti su ${tot}</p>
        <p class="next-goal">Settimana: <b>${Math.min(fatte, WEEK_GOAL)}/${WEEK_GOAL}</b> appuntamenti${prossimo ? ` · prossimo premio: <b>${esc(prossimo)}</b>` : ' · settimana completa!'}</p>
        ${nuovi.length ? `<p class="unlock">🏅 Nuovo premio: <b>${esc(nuovi.join(', '))}</b></p>` : ''}
        ${sbagliati.length ? `<h3 class="section">Da ripassare</h3>
          <ol class="res">${sbagliati.map((r) => `<li><b>${esc(r.ex.prompt)}</b><br><span class="note">${esc(r.ex.explain)}</span></li>`).join('')}</ol>` : ''}
        <div class="actions center">
          ${cap ? '<button class="ok" id="again">Rifai il compito</button>'
            : unit && verif ? '<button class="ok" id="again">Riprova la verifica</button>' : '<button class="ok" id="again">Ancora</button>'}
          ${cap ? '' : unit && verif ? '<button class="link" id="rip">Prima ripasso</button>' : unit ? '<button class="link" id="ver">Prova la verifica</button>' : ''}
          <button class="link" id="menu">Menu</button>
          <button class="link" id="done">Per oggi basta</button>
        </div>
      </div>`;
    if (ttsOn(kid) && kidState(kid.id).autoRead) speak(band);
    if (cap) {
      app.querySelector('#again').onclick = () => startSession(kid.id, ST.capitoloList(kid.grade, cap), { mode: 'studio', noHints: true, cap });
    } else if (unit) {
      app.querySelector('#again').onclick = () => (verif
        ? startSession(kid.id, ST.verificaList(unit, vistiDi(kid.id, unit)), { mode: 'studio', noHints: true })
        : startSession(kid.id, ST.ripassaList(unit, 6, vistiDi(kid.id, unit)), { mode: 'studio' }));
      const rp = app.querySelector('#rip'), vr = app.querySelector('#ver');
      if (rp) rp.onclick = () => startSession(kid.id, ST.ripassaList(unit, 6, vistiDi(kid.id, unit)), { mode: 'studio' });
      if (vr) vr.onclick = () => startSession(kid.id, ST.verificaList(unit, vistiDi(kid.id, unit)), { mode: 'studio', noHints: true });
    }
    app.querySelector('#menu').onclick = () => studioHome(kid.id);
    app.querySelector('#done').onclick = () => home();
  }

  // ---------- mappa, album e profilo locale ----------
  const AVATAR = [
    { icon: '🦊', need: 0 }, { icon: '🐼', need: 1 }, { icon: '🦉', need: 2 },
    { icon: '🐸', need: 4 }, { icon: '🦄', need: 6 }, { icon: '🐯', need: 8 },
  ];
  const maxAppuntamenti = (ks) => {
    const per = {};
    for (const s of ks.sessions) { const k = settimanaDi(s.t); per[k] = (per[k] || 0) + 1; }
    return Math.max(0, ...Object.values(per));
  };
  const PREMI = [
    { id: 'primo', icon: '🌟', nome: 'Primo passo', regola: 'completa un allenamento', test: (ks) => ks.sessions.length >= 1 },
    { id: 'settimana', icon: '🗓️', nome: 'Settimana piena', regola: '3 appuntamenti in una settimana', test: (ks) => maxAppuntamenti(ks) >= WEEK_GOAL },
    { id: 'esploratore', icon: '🧭', nome: 'Esploratore', regola: 'prova 4 giochi diversi', test: (ks, id) => CATS[kidById(id).grade].filter((c) => catState(id, c.id).n > 0).length >= 4 },
    { id: 'salita', icon: '🚀', nome: 'In salita', regola: 'raggiungi il livello 2 in un gioco', test: (ks, id) => CATS[kidById(id).grade].some((c) => catState(id, c.id).level >= 2) },
    { id: 'campione', icon: '🏆', nome: 'Campione', regola: 'raggiungi il livello 4 in un gioco', test: (ks, id) => CATS[kidById(id).grade].some((c) => catState(id, c.id).level >= 4) },
    { id: 'leggenda', icon: '🌟', nome: 'Leggenda', regola: 'raggiungi il livello 7 in un gioco', test: (ks, id) => CATS[kidById(id).grade].some((c) => catState(id, c.id).level >= 7) },
    { id: 'verifica', icon: '✅', nome: 'Prima verifica', regola: 'completa una verifica di Studio', test: (ks) => Object.values(ks.studio).some((r) => r.n > 0) },
    { id: 'otto', icon: '🎖️', nome: 'Occhio allenato', regola: 'prendi almeno 8/10 in una verifica', test: (ks) => Object.values(ks.studio).some((r) => r.best >= 8) },
    { id: 'ripasso', icon: '🔁', nome: 'Ripasso fatto', regola: 'completa un ripasso', test: (ks) => ks.sessions.some((s) => s.kind === 'ripasso' || s.kind === 'verifica') },
    { id: 'pratica', icon: '🛠️', nome: 'Mani in pasta', regola: 'completa una scheda pratica', test: (ks) => Object.values(ks.studio).some((r) => r.fatte > 0) },
    { id: 'dieci', icon: '🌈', nome: 'Dieci appuntamenti', regola: 'completa 10 allenamenti', test: (ks) => ks.sessions.length >= 10 },
  ];
  const premiGuadagnati = (id) => {
    const ks = kidState(id);
    return PREMI.filter((p) => p.test(ks, id)).map((p) => p.id);
  };
  function sbloccaPremi(id) {
    const ks = kidState(id), earned = premiGuadagnati(id);
    const nuovi = earned.filter((x) => !ks.stickers.includes(x));
    if (nuovi.length) { ks.stickers.push(...nuovi); save(); }
    return nuovi.map((x) => PREMI.find((p) => p.id === x).nome);
  }
  function prossimoPremio(id) {
    const earned = new Set(premiGuadagnati(id));
    const p = PREMI.find((x) => !earned.has(x.id));
    return p ? `${p.icon} ${p.nome}` : null;
  }

  function albumScreen(id) {
    const kid = kidById(id), ks = kidState(id);
    S = null; setTheme(kid.theme); setGrade(kid.grade); syncFx(id); stopVoce();
    sbloccaPremi(id);
    const earned = new Set(ks.stickers), fatte = sessioniSettimana(id);
    const cats = CATS[kid.grade];
    const studio = ST.units(kid.grade);
    const votoMedio = (() => {
      const voti = studio.map((u) => (ks.studio[u.id] || {}).best).filter((v) => v > 0);
      return voti.length ? (voti.reduce((a, b) => a + b, 0) / voti.length).toFixed(1) : null;
    })();
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>🏅 La mia mappa</h2></div>
      <div class="card profile">
        <div class="avatar-now">${ks.avatar}</div>
        <form id="profile-form"><label for="profile-name">Il mio nome su questo dispositivo</label>
          <div class="profile-row"><input id="profile-name" maxlength="24" value="${esc(ks.profileName)}" placeholder="${esc(kid.name)}" autocomplete="off"><button class="ok" type="submit">Salva</button></div></form>
        <p class="note">Profilo locale: resta nel browser, non serve un account.</p>
        <div class="avatars" aria-label="Scegli l’avatar">${AVATAR.map((a) => `<button class="avatar ${ks.avatar === a.icon ? 'on' : ''}" data-avatar="${a.icon}" ${earned.size < a.need ? 'disabled' : ''} title="${earned.size < a.need ? `Si sblocca con ${a.need} premi` : 'Scegli'}">${a.icon}${earned.size < a.need ? '<small>🔒</small>' : ''}</button>`).join('')}</div>
      </div>
      <div class="card week-card"><h3 class="section">Questa settimana</h3>
        <p><b>${Math.min(fatte, WEEK_GOAL)}/${WEEK_GOAL}</b> appuntamenti. ${fatte >= WEEK_GOAL ? 'Obiettivo raggiunto: se vuoi fermarti, va benissimo.' : 'Ne bastano tre, non serve allenarsi tutti i giorni.'}</p>
        <span class="week-goal big" aria-label="${fatte} appuntamenti su ${WEEK_GOAL}">${[1, 2, 3].map((i) => `<i class="${i <= fatte ? 'on' : ''}"></i>`).join('')}</span></div>
      <h3 class="section">I giochi</h3>
      <div class="map">${cats.map((c, i) => {
        const s = catState(id, c.id), score = s.n ? Math.round(((s.perfect + 0.5 * s.helped) / s.n) * 100) : 0;
        return `<div class="map-node" style="--tile:var(--tile-${i % 6})"><span class="map-ico">${c.icon}</span><b>${esc(c.name)}</b>
          <span class="lvl">${levelDots(s.level)}</span><span class="meter"><i style="width:${score}%"></i></span>
          <small>${s.n ? `${score}% di risposte perfette o aiutate` : 'ancora da scoprire'}</small></div>`;
      }).join('')}</div>
      ${studio.length ? `<h3 class="section">Le materie di classe</h3>
        <div class="card"><p>Unità con almeno una verifica: <b>${studio.filter((u) => (ks.studio[u.id] || {}).n > 0).length}</b>/${studio.filter((u) => u.kind !== 'pratica').length}
          ${votoMedio ? ` · media dei voti migliori: <b>${votoMedio}</b>/10` : ''}</p>
          <p class="note">I premi arrivano completando attività e verifiche: niente estrazioni, classifiche o ricompense casuali.</p></div>` : ''}
      <h3 class="section">Album dei premi <small>${earned.size}/${PREMI.length}</small></h3>
      <div class="stickers">${PREMI.map((p) => `<div class="sticker ${earned.has(p.id) ? 'on' : ''}" data-premio="${p.id}">
        <span>${earned.has(p.id) ? p.icon : '🔒'}</span><b>${esc(p.nome)}</b><small>${esc(p.regola)}</small></div>`).join('')}</div>`;
    app.querySelector('.back').onclick = () => kidHome(id);
    app.querySelector('#profile-form').onsubmit = (e) => {
      e.preventDefault();
      ks.profileName = app.querySelector('#profile-name').value.trim().slice(0, 24);
      save(); albumScreen(id);
    };
    app.querySelectorAll('[data-avatar]').forEach((b) => (b.onclick = () => { ks.avatar = b.dataset.avatar; save(); albumScreen(id); }));
  }

  function parents() {
    setTheme(''); setGrade('');
    const day = 86400000;
    const activeId = DB.lastKid && kidById(DB.lastKid) ? DB.lastKid : 'prima';
    const active = kidById(activeId), aks = kidState(activeId);
    const recs = [];
    const openVer = ST.units(active.grade).filter((u) => (studioState(activeId)[u.id] || {}).open).length;
    const activeDue = ST.units(active.grade).length ? ST.due(studioState(activeId)).length : 0;
    if (openVer) recs.push(`C’è ${openVer === 1 ? 'una verifica' : openVer + ' verifiche'} da riprendere.`);
    if (activeDue) recs.push(`${activeDue} esercizi sono pronti per il ripasso dilazionato.`);
    for (const c of CATS[active.grade]) {
      const s = catState(activeId, c.id);
      if (s.n >= 5 && (s.failed / s.n >= 0.3 || s.perfect / s.n < 0.4)) recs.push(`Fai una sessione breve di «${c.name}».`);
      if (recs.length >= 2) break;
    }
    if (!recs.length) recs.push('Nessuna urgenza: scegli un gioco o un argomento di Studio e fermati dopo una sessione.');
    const exportData = () => JSON.stringify({ app: 'allena-la-testa', versione: APP_VERSION,
      esportato: new Date().toISOString(), data: DB }, null, 2);
    const scarica = () => {
      const blob = new Blob([exportData()], { type: 'application/json' });
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = `allena-la-testa-backup-${ST.oggi()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    app.innerHTML = `
      <div class="bar"><button class="back" aria-label="Indietro">←</button><h2>👪 Per i genitori</h2></div>
      <div class="card parent-today">
        <h3>${active.emoji} ${esc(displayName(activeId))} · ultimi 7 giorni</h3>
        <p><b>${aks.history.filter((h) => h.t > Date.now() - 7 * day).length}</b> esercizi ·
          <b>${sessioniSettimana(activeId)}/${WEEK_GOAL}</b> appuntamenti questa settimana ·
          <b>${aks.sessions.length}</b> sessioni in totale</p>
        <ul class="recs">${recs.slice(0, 2).map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        <div class="actions wrap backup">
          <button class="hint-btn" id="export">⬇️ Esporta progressi</button>
          <button class="hint-btn" id="import">⬆️ Importa backup</button>
          <input type="file" id="import-file" accept="application/json,.json" hidden>
          <label class="toggle"><input type="checkbox" id="show-zeros"> Mostra anche le righe vuote</label>
        </div>
        <p class="note" id="import-stato">Il backup contiene solo i progressi locali, in formato JSON. Nessun dato viene inviato.</p>
      </div>
      <p class="note">I progressi restano solo su questo dispositivo. <b>Perfetti</b> = giusti al primo colpo senza aiutini.
      Il livello sale dopo 3 perfetti di fila; per scendere servono 2 esercizi non risolti di fila.</p>
      ${DB.reports.length ? `<details class="card reports"><summary>🚩 Segnalazioni salvate (${DB.reports.length})</summary>
        ${DB.reports.slice(-10).reverse().map((r) => `<p><b>${esc(r.motivo)}</b> · ${esc((r.tech && r.tech.classe) || '?')} · <code>${esc((r.tech && (r.tech.esercizio || r.tech.categoria)) || 'esercizio')}</code><br><span class="note">${esc(r.note || 'senza dettagli')}</span></p>`).join('')}
        <button class="link danger" id="clear-reports">Cancella le segnalazioni</button></details>` : ''}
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
          return `<tr class="${s.n ? '' : 'zero'}"><td>${c.icon} ${c.name}</td><td>${levelDots(s.level)}</td><td>${s.n}</td><td>${pp === null ? '–' : pp + '%'}</td><td>${fp === null ? '–' : fp + '%'}</td><td>${tag}</td></tr>`;
        }).join('');
        const us = ST.units(k.grade), st = studioState(k.id), nDue = ST.due(st).length;
        return `<section class="card parent ${k.id === activeId ? 'open' : ''}" data-parent="${k.id}">
          <button class="parent-head" data-parent-toggle="${k.id}"><span>${k.emoji} <b>${esc(displayName(k.id))}</b> <small>(${k.classe})</small></span><span>${week} esercizi / 7 giorni ${k.id === activeId ? '▴' : '▾'}</span></button>
          <p class="parent-summary">${week ? `Ultimi 7 giorni: <b>${week}</b>` : 'Nessun esercizio negli ultimi 7 giorni'} · totale: <b>${ks.history.length}</b>${nDue ? ` · <b>${nDue}</b> da ripassare` : ''}</p>
          <div class="table-wrap"><table><thead><tr><th>Gioco</th><th>Livello</th><th>Fatti</th><th>Perfetti</th><th>Non risolti</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
          <div class="parent-extra">
            ${us.length ? `<h3 class="section">Studio: verifiche per materia</h3>
              ${nDue ? `<p class="note">Esercizi sbagliati in attesa di ripasso: <b>${nDue}</b>.</p>` : ''}
              <div class="table-wrap"><table><thead><tr><th>Unità</th><th>Verifiche</th><th>Voto migliore</th><th>Ultimo voto</th><th>Da ripassare</th></tr></thead><tbody>
              ${us.map((x) => {
                const r = st[x.id] || {};
                const nd = Object.keys(r.later || {}).length;
                return `<tr class="${r.n || r.fatte || nd ? '' : 'zero'}"><td>${x.icon} ${esc(x.titolo)}${x.kind === 'pratica' ? ' <span class="tag">pratica</span>' : ''}</td><td>${r.n || 0}</td><td>${r.best ? r.best + '/10' : '–'}</td><td>${r.last ? r.last + '/10' : '–'}</td><td>${nd || '–'}</td></tr>`;
              }).join('')}
              ${ST.materie(k.grade).map((m) => {
                const r = st['cap:' + m.id];
                if (!r || !r.n) return '';
                return `<tr><td>${m.icon} Compito di fine capitolo · ${esc(m.nome)}</td><td>${r.n}</td><td>${r.best ? r.best + '/10' : '–'}</td><td>${r.last ? r.last + '/10' : '–'}</td><td>–</td></tr>`;
              }).join('')}</tbody></table></div>
              <p class="note">Le unità seguono il registro: ${us.map((x) => esc(x.dal)).join(' · ')}.</p>` : ''}
            <label class="field">Nome del profilo su questo dispositivo
              <input data-profile="${k.id}" maxlength="24" value="${esc(ks.profileName)}" placeholder="${esc(k.name)}"></label>
            <button class="link danger" data-reset="${k.id}">Azzera i progressi (${esc(k.name)})</button>
          </div>
        </section>`;
      }).join('')}`;
    app.querySelector('.back').onclick = home;
    app.querySelector('#export').onclick = scarica;
    app.querySelector('#import').onclick = () => app.querySelector('#import-file').click();
    app.querySelector('#import-file').onchange = (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const out = importaTesto(String(reader.result || ''));
        const stato = app.querySelector('#import-stato');
        if (out.ok) { stato.textContent = '✓ Backup importato. I progressi sono stati ripristinati.'; home(); }
        else { stato.textContent = `✗ ${out.error}`; }
      };
      reader.readAsText(file);
    };
    app.querySelector('#show-zeros').onchange = (e) => document.body.classList.toggle('show-zeros', e.target.checked);
    app.querySelectorAll('[data-parent-toggle]').forEach((b) => (b.onclick = () => {
      const sec = b.closest('.parent');
      sec.classList.toggle('open');
    }));
    app.querySelectorAll('[data-profile]').forEach((inp) => (inp.onchange = () => {
      kidState(inp.dataset.profile).profileName = inp.value.trim().slice(0, 24); save();
    }));
    app.querySelectorAll('[data-reset]').forEach((b) => (b.onclick = () => {
      const k = kidById(b.dataset.reset);
      if (!confirm(`Azzerare tutti i progressi di ${k.name}?`)) return;
      delete DB.kids[k.id]; save(); parents();
    }));
    const cr = app.querySelector('#clear-reports');
    if (cr) cr.onclick = () => { if (confirm('Cancellare le segnalazioni salvate?')) { DB.reports = []; save(); parents(); } };
  }

  // Ripristino controllato: accetta solo il formato dell'app e le cinque classi note.
  function importaTesto(text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { return { ok: false, error: 'il file non è un JSON valido.' }; }
    const raw = parsed && parsed.data ? parsed.data : parsed;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !raw.kids || typeof raw.kids !== 'object') {
      return { ok: false, error: 'il file non sembra un backup di Allena la testa.' };
    }
    const clean = { kids: {}, reports: [], lastKid: null };
    const fields = ['cats', 'seen', 'history', 'sessions', 'studio', 'profileName', 'avatar', 'stickers', 'fx', 'autoRead'];
    for (const k of KIDS) {
      const src = raw.kids[k.id];
      if (!src || typeof src !== 'object' || Array.isArray(src)) continue;
      const dst = {};
      for (const f of fields) if (src[f] !== undefined) {
        try { dst[f] = JSON.parse(JSON.stringify(src[f])); } catch (e) { /* campo scartato */ }
      }
      clean.kids[k.id] = dst;
    }
    if (raw.lastKid && kidById(raw.lastKid)) clean.lastKid = raw.lastKid;
    if (Array.isArray(raw.reports)) clean.reports = raw.reports.filter((r) => r && typeof r === 'object').slice(-100);
    DB = clean; save();
    return { ok: true };
  }

  // Aggancio per i collaudi automatici
  window.__app = {
    KIDS, CATS, MAX_LEVEL, DB: () => DB, S: () => S, home, kidHome, gamesHome, parents, startSession, pickMix,
    studioHome, albumScreen, praticaScreen, resumeSaved, todayPlan, sessioniSettimana, sbloccaPremi, PREMI,
    units: () => ST.units(S ? kidById(S.kid).grade : 'prima'), ST,
    importData: (text) => { const r = importaTesto(text); if (r.ok) home(); return r; },
    exportData: () => JSON.stringify({ app: 'allena-la-testa', versione: APP_VERSION, data: DB }),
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

  // PWA: installabile e consultabile offline. Il service worker si aggiorna solo su richiesta.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('sw.js');
        const mostra = () => {
          if (document.getElementById('sw-update') || !reg.waiting) return;
          const box = document.createElement('div');
          box.id = 'sw-update';
          box.innerHTML = '<span>È pronta una nuova versione.</span><button id="sw-reload">Aggiorna</button>';
          document.body.appendChild(box);
          box.querySelector('#sw-reload').onclick = () => reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        };
        if (reg.waiting) mostra();
        reg.addEventListener('updatefound', () => {
          const w = reg.installing;
          if (!w) return;
          w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) mostra(); });
        });
        let ricaricato = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (ricaricato) return;
          ricaricato = true; location.reload();
        });
      } catch (e) { /* offline o browser senza service worker: la pagina funziona lo stesso */ }
    });
  }
})();
