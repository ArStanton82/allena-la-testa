// Utilità condivise: numeri casuali, mescolamento, scelta da liste.
const R = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
  shuffle: (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  sample: (arr, n) => R.shuffle(arr).slice(0, n),
  range: (n) => [...Array(n).keys()],
};

// Sette livelli di difficoltà: dalle prime stelline alla sfida da campione.
const MAX_LEVEL = 7;

// Sceglie un esercizio scritto a mano del livello giusto, evitando quelli già visti.
// Le banche scritte a mano arrivano al 4: i livelli 5-7 le riusano in modalità sfida.
function pickItem(list, level, seen) {
  const base = Math.min(level, 4);
  const tentativi = base <= 3 ? [base, base - 1, base + 1, 1, 2, 3] : [4, 3, 2, 1];
  for (const lv of tentativi) {
    const pool = list.filter((x) => x.level === lv);
    if (!pool.length) continue;
    let fresh = pool.filter((x) => !seen.includes(x.id));
    if (!fresh.length) {
      // tutti visti: si ricomincia il giro per questo livello
      pool.forEach((x) => { const k = seen.indexOf(x.id); if (k >= 0) seen.splice(k, 1); });
      fresh = pool;
    }
    const it = R.pick(fresh);
    seen.push(it.id);
    return it;
  }
  return R.pick(list);
}
