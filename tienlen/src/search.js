// Cao thủ: không nhìn bài ai. Dựng nhiều cách chia bài khớp với những gì đã thấy, đánh thử từng nước tới hết ván, chọn nước ăn nhiều nhất.
import { toHand, shuffle, rng } from './rules.js';

export function unseen(g, p = g.turn) { const u = []; for (let c = 0; c < 52; c++) if (!((g.seen[c >> 2] | g.h[p][c >> 2]) >> (c & 3) & 1)) u.push(c); return u; }
// Bỏ các nước chỉ khác chất mà không khác tác dụng: mỗi loại, mỗi hạng giữ nước nhỏ nhất và lớn nhất.
export function options(g) {
  const o = new Map(); for (const m of g.legal()) { const k = m.t * 1e4 + m.n * 100 + (m.p >> 2), a = o.get(k); if (!a) o.set(k, [m, m]); else { if (m.p < a[0].p) a[0] = m; if (m.p >= a[1].p) a[1] = m; } }
  const l = []; for (const [a, b] of o.values()) { l.push(a); if (a.p !== b.p) l.push(b); } if (g.top) l.push(null); return l;
}
const same = (a, b) => (a && b ? a.t === b.t && a.n === b.n && a.p >> 2 === b.p >> 2 : !a && !b);

// Độ hợp lý của một cách chia: người ta có đánh như đã thấy nếu cầm bài này không?
function trust(g, me, hands, policy, eps) {
  let w = 1; const back = hands.map(h => h.slice());
  for (let i = g.log.length; i--;) {
    const e = g.log[i]; if (e.p === me) continue;
    if (e.m) for (const c of e.m.c) back[e.p][c >> 2] |= 1 << (c & 3);
    if (!e.seen) continue;
    const want = policy.pick({ turn: e.p, h: back, k: g.k, left: e.left, seen: e.seen, top: e.top, first: false });
    if (!same(want, e.m)) w *= e.m ? eps[0] : eps[1];
  }
  return w;
}
export function worlds(g, n, R, policy, eps, over = 4) {
  const me = g.turn, u = unseen(g), make = () => { shuffle(u, R); let i = 0; return g.h.map((h, q) => (q === me ? h.slice() : toHand(u.slice(i, i += g.left[q])))); };
  if (!eps || !g.log || !g.log.some(e => e.p !== me)) return Array.from({ length: n }, make);
  const all = Array.from({ length: n * over }, make), w = all.map(h => trust(g, me, h, policy, eps)), sum = w.reduce((a, b) => a + b, 0), out = [];
  let acc = 0, at = R() / n; all.forEach((h, i) => { acc += w[i] / sum; let used = 0; while (at < acc && out.length < n) { out.push(used++ ? h.map(x => x.slice()) : h); at += 1 / n; } }); while (out.length < n) out.push(make());
  return shuffle(out, R);
}
export function analyze(g, { policy, n = 400, seed = 1, eps = null, list = options(g) }) {
  const me = g.turn, R = rng(seed); let live = list.map(m => ({ m, v: [], win: 0, last: 0 })); const all = live;
  if (list.length > 1 || n > 50) {
    const W = worlds(g, n, R, policy, eps); let done = 0;
    for (const stop of [n >> 3, n >> 2, n >> 1, n]) {
      for (; done < stop; done++) for (const o of live) {
        const s = g.clone(); s.h = W[done].map(h => h.slice()); s.play(o.m); while (!s.over) s.play(policy.pick(s));
        o.v.push(s.score[me] - g.score[me]); if (s.order[0] === me) o.win++; else if (s.mode === 'hang' && s.order[s.k - 1] === me) o.last++;
      }
      for (const o of live) o.ev = o.v.reduce((a, b) => a + b, 0) / done;
      live.sort((a, b) => b.ev - a.ev); const b = live[0];
      live = live.filter(o => { let q = 0; for (let i = 0; i < done; i++) q += (b.v[i] - o.v[i] - b.ev + o.ev) ** 2; o.se = Math.sqrt(q) / done; return b.ev - o.ev <= 2.6 * o.se || (o.se === 0 && o === b); });
      if (live.length < 2 && n < 1000) break;
    }
  }
  return all.map(o => ({ m: o.m, ev: o.ev ?? 0, se: o.se ?? 0, win: o.win / (o.v.length || 1), last: o.last / (o.v.length || 1), n: o.v.length })).sort((a, b) => (live.some(o => o.m === b.m) - live.some(o => o.m === a.m)) || b.ev - a.ev);
}
export class Master {
  constructor(policy, { n = 100, eps = [.6, .4], seed = 1 } = {}) { this.policy = policy; this.n = n; this.eps = eps; this.seed = seed; }
  pick(g) { const list = options(g); if (list.length === 1) return list[0]; const win = list.find(m => m && m.c.length === g.left[g.turn]); if (win) return win; return analyze(g, { policy: this.policy, n: this.n, eps: this.eps, seed: this.seed++, list })[0].m; }
}
// Nghĩ hai tầng: mỗi nước đáng xét được đánh tiếp tới hết ván bằng chính cao thủ (tôi) với ba người đánh chuẩn. Chậm hơn, nhưng
// đánh thử một tầng hay đánh giá thấp những nước cần chơi khéo về sau (xem bài kiểm thử "Nghĩ hai tầng").
export function deep(g, { policy, n = 1200, games = 120, keep = 5, inner = 40, seed = 1, eps = null }) {
  const first = analyze(g, { policy, n, seed, eps }), me = g.turn; if (first.length < 2) return first;
  const M = new Master(policy, { n: inner, eps: null, seed: seed * 7919 }), W = worlds(g, games, rng(seed + 99), policy, eps);
  const top = [...first].sort((a, b) => b.ev - a.ev).slice(0, keep);
  return top.map(o => {
    let win = 0, last = 0; const v = W.map(h => { const s = g.clone(); s.h = h.map(x => x.slice()); s.play(o.m); while (!s.over) s.play((s.turn === me ? M : policy).pick(s)); if (s.order[0] === me) win++; else if (s.mode === 'hang' && s.order[s.k - 1] === me) last++; return s.score[me] - g.score[me]; });
    const ev = v.reduce((a, b) => a + b, 0) / games; return { m: o.m, ev, se: Math.sqrt(v.reduce((a, b) => a + (b - ev) ** 2, 0)) / games, win: win / games, last: last / games, n: games };
  }).sort((a, b) => b.ev - a.ev);
}
