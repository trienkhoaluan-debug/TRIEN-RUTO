// Đo thói quen nào lời, thói quen nào lỗ: một người có thói quen đó ngồi với ba người đánh chuẩn. node lab/study.mjs [hang|dem]
import { Policy } from '../src/policy.js'; import { TUNED } from '../src/players.js'; import { duel } from './arena.mjs'; import { Game, deal, rng, moves, POP, HEO, LE, DOI, SAM, SANH } from '../src/rules.js';
const mode = process.argv[2] || 'hang', W = TUNED[mode], P = new Policy(W);
const near = g => { let n = 13; for (let q = 0; q < g.k; q++) if (q !== g.turn && g.left[q] && g.left[q] < n) n = g.left[q]; return n; };
class Habit extends Policy {
  constructor(keep) { super(W); this.keep = keep; }
  pick(g) { const h = g.h[g.turn], a = moves(h, g.top), win = a.find(m => m.c.length === g.left[g.turn]); if (win) return win; const l = this.keep(g, a, h, this), d = near(g); let b = null, bv = -1e9; for (const m of l) { const v = this.score(g, m, h, d); if (v > bv) { bv = v; b = m; } } return b; }
}
const some = (a, f) => { const x = a.filter(f); return x.length ? x : a; }, heo = m => m && m.p >> 2 === HEO, std = (g, a) => (g.top ? [...a, null] : a), best = (a, f) => { const t = Math.max(...a.map(f)); return a.filter(m => f(m) === t); };
const intact = (m, h, P) => { const w = P.w, r = m.p >> 2, own = heo(m) ? -9 : m.t <= SAM ? P.cost[m.t][r] : m.t === SANH ? w.q0 - w.q1 * r / 11 - w.q2 * (m.n - 3) : -9; return P.hand(h) - P.after(h, m) >= own - .02; };
const habits = {
  'chuẩn (mốc so sánh)': std,
  'đè được là đè, không bao giờ bỏ lượt': (g, a) => (g.top && a.length ? a : std(g, a)),
  'ôm heo tới khi còn 4 lá': (g, a) => some(std(g, a), m => !heo(m) || g.left[g.turn] <= 4),
  'có dịp là ra heo ngay': (g, a) => (g.top && a.some(heo) ? a.filter(heo) : std(g, a)),
  'không bao giờ xé bộ để đè': (g, a, h, P) => (g.top ? [...a.filter(m => heo(m) || intact(m, h, P)), null] : a),
  'xé bộ thoải mái để đè lá lẻ': (g, a) => (g.top?.t === LE && a.some(m => !heo(m)) ? a.filter(m => !heo(m)) : std(g, a)),
  'đi đầu: ra lá lẻ nhỏ trước': (g, a) => (g.top ? std(g, a) : some(a, m => m.t === LE && m.p >> 2 < 9)),
  'đi đầu: ra sảnh dài trước': (g, a) => (g.top ? std(g, a) : some(best(a.filter(m => m.t === SANH).concat(a.some(m => m.t === SANH) ? [] : a), m => (m.t === SANH ? m.n : 0)), () => true)),
  'đi đầu: ra đôi trước': (g, a) => (g.top ? std(g, a) : some(a, m => m.t === DOI && m.p >> 2 < 9)),
  'đi đầu: ra bộ có lá nhỏ nhất': (g, a) => { if (g.top) return std(g, a); const l = Math.min(...a.map(m => m.c[0] >> 2)); return a.filter(m => m.c[0] >> 2 === l); },
  'đi đầu: ra bài to trước': (g, a) => (g.top ? std(g, a) : best(a.filter(m => !heo(m)).length ? a.filter(m => !heo(m)) : a, m => m.p >> 2)),
  'kệ người còn 1 lá, vẫn ra lẻ nhỏ': (g, a) => (g.top || near(g) > 1 ? std(g, a) : some(a, m => m.t === LE && m.p >> 2 < 9)),
};
console.log('== Thói quen (tiền mỗi ván so với chuẩn), cách tính:', mode);
for (const [k, f] of Object.entries(habits)) { const r = duel(new Habit(f), P, 5000, 42, mode); console.log(r.ev.toFixed(3).padStart(8), '±', r.se.toFixed(3), ' nhất', (r.rank[0] * 100).toFixed(1) + '%', ' bét', (r.rank[3] * 100).toFixed(1) + '%', k); }

console.log('== Bài chia và kết quả, bốn người đánh chuẩn');
const U = new Policy({ s0: 1, s1: 0, p0: 1, p1: 0, t0: 1, t1: 0, q0: 1, q1: 0, q2: 0, quad: 1, d3: 1, d4: 1, heo: 0, red: 0 }), R = rng(7), T = {}, put = (k, v, s, w) => { const o = ((T[k] ??= {})[v] ??= [0, 0, 0]); o[0]++; o[1] += w; o[2] += s; };
for (let i = 0; i < 40000; i++) {
  const h = deal(R), lead = i & 3, g = new Game(h.map(x => x.slice()), lead, mode); while (!g.over) g.play(P.pick(g));
  for (let p = 0; p < 4; p++) { const s = g.score[p], w = +(g.order[0] === p), t = Math.round(U.hand(h[p])); put('số heo', POP[h[p][HEO]], s, w); put('số lượt để hết bài (chưa kể heo)', t, s, w); put('số xì', POP[h[p][11]], s, w); put('thứ tự đi', (p - lead + 4) % 4 + 1, s, w); let low = 0; for (let r = 0; r < 4; r++) low += POP[h[p][r]]; put('số lá 3 4 5 6', low, s, w); }
}
for (const [k, o] of Object.entries(T)) { console.log(k); for (const [v, [n, w, s]] of Object.entries(o)) if (n > 400) console.log('  ', v.padStart(2), ' gặp', (n / 1600).toFixed(1) + '%', ' về nhất', (w / n * 100).toFixed(1) + '%', ' tiền', (s / n).toFixed(2)); }
