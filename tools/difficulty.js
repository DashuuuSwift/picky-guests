// Prints the difficulty of every dinner: node tools/difficulty.js
// "attentive" is the chance to win on the first try for a simulated player who prefers moves that feed
// more people (weight e^0.6 per piece) and walks into a dead end three times less often than chance.
// On dinners with a seat change the player picks one of all possible changes, avoiding hopeless ones the same way.
const { Rules } = require('../engine.js'), { LEVELS } = require('../levels.js');
const start = L => { const s = Rules.start({ ...L, free: 0 }); Rules.bring(s); return s; };
function chance(L, dead) {
  const memo = new Map(), name = g => g.h > 0 ? g.t + g.h + (g.r ? 'r' : '') : '-', sweet = (s, d) => !!(s.foods && Rules.SWEET[s.foods[d.id]]);
  const f = (s, depth) => {
    if (s.over) return s.over === 'win' ? 1 : 0; if (depth > 14) return 0;
    const k = [s.seats.map(name), s.table.map(d => d.n + (sweet(s, d) ? 's' : '')).sort(), s.queue.length, s.wait.length, depth].join('|');
    if (memo.has(k)) return memo.get(k);
    let W = 0, R = 0;
    s.table.forEach((d, i) => { for (let a = 0; a < s.seats.length; a++) { const q = Rules.copy(s), t = Rules.send(q, i, a).taken, v = f(q, depth + 1), w = Math.exp(.6 * t) * (v ? 1 : dead); W += w; R += w * v; } });
    memo.set(k, R / W); return R / W;
  };
  return f(start(L), 0);
}
const ring = seats => { const q = seats.map(x => x.join('')); return q.map((_, i) => q.slice(i).concat(q.slice(0, i)).join()).sort()[0]; };
function seatings(L) { // the table as it is and after every possible seat change
  const n = L.seats.length, all = new Map([[ring(L.seats), L.seats]]);
  if (L.free) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) { const s = L.seats.slice(); Rules.shift(n, a, b).forEach(([x, y]) => { s[y] = L.seats[x]; }); if (!all.has(ring(s))) all.set(ring(s), s); }
  return [...all.values()];
}
function measure(L, dead) { let W = 0, R = 0, good = 0; const all = seatings(L); for (const seats of all) { const v = chance({ ...L, seats }, dead), w = v ? 1 : dead; W += w; R += w * v; good += v > 0; } return { p: R / W, good, all: all.length }; }
module.exports = { measure };
if (require.main === module) LEVELS.forEach((L, i) => { const m = measure(L, .35); console.log(String(i + 1).padStart(2), (Math.round(m.p * 100) + '%').padStart(5), L.free ? `  ${m.good} of ${m.all} seatings work` : '', L.hard ? '  hard' : ''); });
