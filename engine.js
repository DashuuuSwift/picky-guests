// Game rules with no graphics, so the same code runs in the game and in the difficulty tool.
// Guests: G Granny (always takes), P Grandpa (only the last piece), S Miss Shy (never the last piece),
//         B Big Eater (two pieces), C Copycat (if the neighbor before took one), N Snob (only if first),
//         W Sweet Tooth (only dishes listed in SWEET), D Miss Diet (takes, then skips a round), R Rebel (unused)
(function (root) {
  // D диетчица: взяла кусок, следующий круг пропускает (r: 1, пока пропускает). Круг считается, даже если блюдо до неё не дошло
  const CAP = 3; // мест для блюд
  const SWEET = { pie: 1, cake: 1, berry: 1, melon: 1 }, isSweet = (s, d) => !!(s.foods && SWEET[s.foods[d.id]]); // foods уровня: что за блюда приносят
  function start(L) {
    return { seats: L.seats.map(([t, h], i) => ({ t, h, id: i })), wait: L.wait ? L.wait.slice() : [],
      queue: L.dishes.slice(), foods: L.foods || null, table: [], moves: 0, free: L.free || 0, lv: L, nid: L.seats.length, did: 0, over: null };
  }
  function bring(s) { // приносят следующее блюдо; false, если его некуда поставить
    if (!s.queue.length) return true;
    if (s.table.length >= CAP) return false;
    s.table.push({ id: s.did++, n: s.queue.shift() });
    return true;
  }
  function want(t, p, prev, taken, h, sweet, rest) { // сколько порций берёт гость и почему отказывается
    if (h <= 0) return [0, 'full'];
    if (t === 'G') return [1];
    if (t === 'S') return p > 1 ? [1] : [0, 'last'];
    if (t === 'P') return p === 1 ? [1] : [0, 'notlast']; // дедушка: только последний кусок
    if (t === 'N') return taken ? [0, 'notfirst'] : [1];
    if (t === 'C') return prev ? [1] : [0, 'nobody'];
    if (t === 'R') return prev ? [0, 'taken'] : [1];
    if (t === 'D') return rest ? [0, 'rest'] : [1];
    if (t === 'W') return sweet ? [1] : [0, 'notsweet'];
    return [Math.min(2, p, h)];
  }
  function send(s, di, a) { // один круг; возвращает список шагов для анимации
    const d = s.table[di], steps = []; let prev = false, taken = 0; const n = s.seats.length;
    for (let i = 0; i < n && d.n > 0; i++) {
      const k = (a + i) % n, g = s.seats[k], [t, why] = want(g.t, d.n, prev, taken, g.h, isSweet(s, d), g.r);
      d.n -= t; g.h -= t; taken += t; prev = t > 0;
      steps.push({ seat: k, take: t, why, left: d.n, h: g.h });
    }
    s.seats.forEach((g, k) => { g.r = g.t === 'D' && g.h > 0 && steps.some(x => x.seat === k && x.take) ? 1 : 0; });
    s.moves++;
    if (!d.n) s.table.splice(di, 1);
    const swaps = [];
    s.seats.forEach((g, k) => { if (g.h <= 0 && s.wait.length) { const [t, h] = s.wait.shift(); s.seats[k] = { t, h, id: s.nid++ }; swaps.push(k); } });
    if (s.seats.every(g => g.h <= 0)) s.over = 'win';
    else if (!bring(s)) s.over = 'space';
    else if (!s.queue.length && !canEat(s)) s.over = 'stuck';
    return { steps, swaps, taken };
  }
  // пересадить гостя с места a на место b: остальные сдвигаются на одно место по короткой стороне круга; ход не тратится.
  // free: сколько пересадок на вечере (сейчас одна). Пересаживать можно только до первого блюда
  function shift(n, a, b) { // [откуда, куда] для всех, кто двигается
    const cw = (b - a + n) % n, d = cw * 2 <= n ? 1 : -1, k = d > 0 ? cw : n - cw, m = [[a, b]];
    for (let i = 1; i <= k; i++) m.push([(a + d * i + n * i) % n, (a + d * (i - 1) + n * i) % n]);
    return m;
  }
  function move(s, a, b) {
    if (!s.free || s.moves || a === b) return false; s.free--;
    const old = s.seats.slice(); shift(old.length, a, b).forEach(([x, y]) => { s.seats[y] = old[x]; }); return true;
  }
  const copy = s => ({ seats: s.seats.map(g => ({ t: g.t, h: g.h, id: g.id, r: g.r })), wait: s.wait.map(w => w.slice()), queue: s.queue.slice(), foods: s.foods, table: s.table.map(d => ({ id: d.id, n: d.n })), moves: s.moves, free: s.free, lv: s.lv, nid: s.nid, did: s.did, over: s.over });
  function canEat(s) {
    return s.table.some(d => s.seats.some((g, a) => {
      let prev = false; // достаточно, чтобы кто-то взял первым
      return want(g.t, d.n, prev, 0, g.h, isSweet(s, d))[0] > 0;
    }));
  }
  const key = s => s.seats.map(g => g.h > 0 ? g.t + g.h + (g.r ? 'r' : '') : '-').join('') + '|' + s.table.map(d => d.n + (isSweet(s, d) ? 's' : '')).sort().join('') + '|' + s.queue.length + '|' + s.wait.length;
  // Кратчайший путь к победе из любого положения: [[id блюда, место] или ['x', откуда, куда] для пересадки, ...]; null, если победить уже нельзя.
  // pick(s) может сузить выбор блюд (нужно для проверки уровней)
  function solve(s0, max = 12, pick) { return s0.free && !s0.moves ? seat(s0, max) : serve(s0, max, pick); }
  function lost(s) { return s.over ? s.over !== 'win' : solve(s) === null; }
  // пересадка ещё есть: пробуем подавать как есть и с каждой возможной пересадкой, берём самый короткий вечер
  function seat(s0, max) {
    const n = s0.seats.length, seen = new Set(), ring = s => { const q = s.seats.map(g => g.t + g.h); let b = '~'; for (let i = 0; i < n; i++) { const z = q.slice(i).concat(q.slice(0, i)).join(); if (z < b) b = z; } return b; };
    seen.add(ring(s0)); let best = serve(s0, max), len = best ? best.length : max + 1;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      if (a === b) continue; const q = copy(s0); move(q, a, b); const k = ring(q); if (seen.has(k)) continue; seen.add(k); // одинаковые рассадки
      const p = serve(q, len - 1); if (p && p.length < len) { len = p.length; best = [['x', a, b]].concat(p); }
    }
    return best;
  }
  function serve(s0, max, pick) {
    let f = [[s0, null]]; const seen = new Set([key(s0)]);
    for (let m = 0; m < max && f.length; m++) {
      const g = [];
      for (const node of f) { const s = node[0], ds = pick ? pick(s) : s.table.map((_, i) => i);
        for (const d of ds) for (let a = 0; a < s.seats.length; a++) {
          if (d > 0 && s.table.findIndex(x => x.n === s.table[d].n && isSweet(s, x) === isSweet(s, s.table[d])) < d && !pick) continue; // одинаковые блюда
          const q = copy(s), id = s.table[d].id, r = send(q, d, a);
          if (q.over === 'win') { const path = [[id, a]]; let p = node; while (p[1]) { path.unshift(p[2]); p = p[1]; } return path; }
          if (q.over) continue; // пустой круг тоже может быть нужен: диетчица его пропускает
          const k = key(q); if (!seen.has(k)) { seen.add(k); g.push([q, node, [id, a]]); }
        } }
      f = g; if (seen.size > 150000) return undefined;
    }
    return null;
  }
  root.Rules = { SWEET, solve, lost, CAP, start, bring, send, move, shift, copy };
})(typeof module === 'object' ? module.exports : window);
