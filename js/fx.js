/* Feedback visivo: burst one-shot, nessuna libreria, nessun loop permanente.
   Un solo punto d'ingresso: FX.fire(esito, opts). Tutto il resto è decorazione:
   se qualcosa va storto l'esercizio deve continuare comunque. */
(() => {
  'use strict';

  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const reduced = () => !!(mq && mq.matches);

  const PAL = {
    prima: ['#ffd166', '#ff8fab', '#8ac926', '#ffb703', '#ffffff'],
    seconda: ['#8ac926', '#ffd166', '#2e8b57', '#ffb703', '#ffffff'],
    terza: ['#7a4fb5', '#b79ced', '#4f7cff', '#c9b6e8', '#ffffff'],
    quarta: ['#1478a8', '#4f7cff', '#1f9d55', '#9fb3c8', '#ffffff'],
    quinta: ['#c2531f', '#e8a13a', '#1f9d55', '#f2b179', '#ffffff'],
  };
  // Prime due classi: coriandoli vivaci. Dalla terza in su: bagliore sobrio.
  const festive = (g) => g === 'prima' || g === 'seconda';

  let canvas = null, ctx = null, raf = 0, parts = [], running = false, prev = 0;
  let enabled = true, canVibrate = false;
  let last = null, count = 0, spawned = 0;

  // navigator.vibrate è bloccato prima di un gesto reale e logga un errore in console.
  window.addEventListener('pointerdown', () => { canVibrate = true; }, { once: true, passive: true });

  function cssVar(name, fallback) {
    try { return getComputedStyle(document.body).getPropertyValue(name).trim() || fallback; }
    catch (e) { return fallback; }
  }

  function ensureCanvas() {
    if (canvas) return true;
    const c = document.createElement('canvas');
    c.id = 'fx-canvas';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    const g = c.getContext('2d');
    if (!g) { c.remove(); return false; }
    canvas = c; ctx = g; resize();
    window.addEventListener('resize', resize, { passive: true });
    return true;
  }

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    // Le dimensioni CSS le dà il foglio di stile (100% del viewport): qui solo il bitmap.
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function originRect(o) {
    let r = o;
    if (o && o.nodeType === 1) r = o.getBoundingClientRect();
    if (!r || typeof r.left !== 'number') return null;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }

  function tick(t) {
    const dt = prev ? Math.min(32, t - prev) : 16;
    prev = t;
    const w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    parts = parts.filter((p) => p.age < p.life);
    for (const p of parts) {
      p.age += dt;
      p.vy += 0.13 * dt / 16;
      p.vx *= 0.995;
      p.x += p.vx * dt / 16;
      p.y += p.vy * dt / 16;
      p.rot += p.vr * dt / 16;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (p.life - p.age) / 260));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.col;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(tick);
    else { running = false; prev = 0; ctx.clearRect(0, 0, w, h); }
  }

  function burst(opts, grade, confetti) {
    if (!confetti || reduced() || !enabled || !ensureCanvas()) return 0;
    const n = opts.count || (festive(grade) ? 52 : 28);
    const life = opts.life || (festive(grade) ? 950 : 720);
    const colors = (PAL[grade] || PAL.prima).concat([cssVar('--accent', '#4f7cff')]);
    const r = originRect(opts.origin) || { x: window.innerWidth / 2, y: window.innerHeight * 0.35, w: 60, h: 40 };
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (festive(grade) ? 2.2 : 1.7) + Math.random() * 3.4;
      parts.push({
        x: r.x + (Math.random() - 0.5) * r.w * 0.6,
        y: r.y + (Math.random() - 0.5) * r.h * 0.5,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.2,
        w: festive(grade) ? 6 + Math.random() * 6 : 4 + Math.random() * 4,
        h: festive(grade) ? 8 + Math.random() * 8 : 5 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.28,
        col: colors[(Math.random() * colors.length) | 0],
        age: 0,
        life: life * (0.75 + Math.random() * 0.4),
      });
    }
    spawned += n;
    if (!running) { running = true; prev = 0; raf = requestAnimationFrame(tick); }
    return n;
  }

  function pulse(el, cls, ms) {
    if (!el || reduced() || !enabled) return;
    try {
      el.classList.remove(cls);
      void el.offsetWidth; // riavvia l'animazione se la classe era già presente
      el.classList.add(cls);
      setTimeout(() => el.classList.remove(cls), ms || 800);
    } catch (e) { /* nodo staccato o non animabile */ }
  }

  function buzz(ms) {
    if (!ms || !canVibrate || reduced() || !enabled || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(ms); } catch (e) { /* non supportato */ }
  }

  function streak(n) {
    const dots = document.querySelectorAll('.streak i');
    if (!dots.length) return;
    dots.forEach((d, i) => {
      const on = i < n;
      if (on && !d.classList.contains('on')) pulse(d, 'fx-dot', 500);
      d.classList.toggle('on', on);
    });
    const box = document.querySelector('.streak');
    if (box) box.setAttribute('aria-label', n + ' risposte perfette di fila su 3');
  }

  function fire(kind, o) {
    const opts = o || {};
    const grade = opts.grade || 'prima';
    count++;
    last = {
      kind, grade, enabled, reduced: reduced(),
      confetti: false, particles: 0, streak: typeof opts.streak === 'number' ? opts.streak : null,
    };
    try {
      if (!enabled) return last;
      const card = document.querySelector('.card.ex') || document.querySelector('.card');
      const right = opts.origin || document.querySelector('.opt.right, .rc.right, .sc.right') || card;
      switch (kind) {
        case 'perfect': {
          const popEl = document.querySelector('.opt.right, .rc.right, .sc.right');
          if (popEl) pulse(popEl, 'fx-pop', 500);
          pulse(card, 'fx-win', 700);
          // Dalla terza in su la variante di default è sobria; opts.confetti forza l'A/B.
          last.confetti = opts.confetti !== undefined ? !!opts.confetti : festive(grade);
          last.particles = burst(Object.assign({}, opts, { origin: right }), grade, last.confetti);
          buzz(festive(grade) ? 12 : 0);
          break;
        }
        case 'helped':
          pulse(right, 'fx-glow', 700);
          break;
        case 'think':
          pulse(card, 'fx-think', 1300);
          break;
        case 'reflect':
          pulse(document.querySelector('.feedback.explain'), 'fx-explain', 700);
          break;
        case 'levelup':
          pulse(opts.origin || document.querySelector('.lvlup'), 'fx-levelup', 900);
          break;
        case 'finish': {
          pulse(opts.origin, 'fx-stars', 700);
          last.confetti = opts.confetti !== undefined ? !!opts.confetti : (opts.stars === 3 && festive(grade));
          last.particles = burst(Object.assign({}, opts, {
            count: festive(grade) ? 40 : 22,
            origin: opts.origin || card,
          }), grade, last.confetti);
          break;
        }
        case 'failed':
          // Nessun rimprovero grafico: si azzerano solo i pallini della streak.
          break;
      }
      if (last.streak !== null) streak(last.streak);
      if (opts.change === 'up') pulse(document.querySelector('.lvlup'), 'fx-levelup', 900);
    } catch (e) {
      last.error = String((e && e.message) || e);
    }
    return last;
  }

  function setEnabled(v) {
    enabled = !!v;
    document.body.classList.toggle('fx-off', !enabled);
    if (!enabled && canvas) {
      parts = [];
      if (running) { cancelAnimationFrame(raf); running = false; prev = 0; }
      try { ctx.clearRect(0, 0, window.innerWidth, window.innerHeight); } catch (e) { /* già chiuso */ }
    }
    return enabled;
  }

  window.FX = {
    fire,
    streak,
    setEnabled,
    isEnabled: () => enabled,
    state: () => ({
      last, count, spawned, running, enabled,
      reduced: reduced(), particles: parts.length,
    }),
  };
})();
