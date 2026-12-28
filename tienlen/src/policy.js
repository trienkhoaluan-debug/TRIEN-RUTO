// Lối đánh nhanh: chia bài sao cho còn ít lượt nhất, rồi chọn nước để lại bài đẹp nhất. Các hệ số do máy tự chỉnh (lab/tune.mjs).
import { POP, LE, DOI, SAM, TUQUY, SANH, THONG, HEO, moves } from './rules.js';
export const P5 = Int32Array.from({ length: 12 }, (_, i) => 5 ** i);
// s lẻ, p đôi, t sám, q sảnh (số 0: giá gốc, số 1: giảm theo hạng); ctl, lead: giá trị của việc cầm lượt; dump: đi đầu kèm lá nhỏ nhất.
export const BASE = { s0: 1.605, s1: 0.959, p0: 1.218, p1: 1.184, t0: 0.954, t1: 0.516, q0: 1.246, q1: 0.481, q2: -0.092, quad: -0.393, d3: -0.377, d4: -1.281, heo: 0.558, red: 0.123, ctl: 0.598, late: 1.992, lead: 0.299, pass: -0.144, decay: 0.999, danger: 1.191, chop: 1.28, dump: 0.3 };
const N = 1 << 20;
export class Policy {
  constructor(w = BASE) { this.w = { ...BASE, ...w }; this.K = new Int32Array(N).fill(-1); this.V = new Float32Array(N); this.c = new Uint8Array(13); this.cost = this.tables(); }
  tables() { const w = this.w, f = (a, b) => Float64Array.from({ length: 12 }, (_, r) => a - b * r / 11); return [null, f(w.s0, w.s1), f(w.p0, w.p1), f(w.t0, w.t1), new Float64Array(12).fill(w.quad)]; }
  // Giá của phần bài từ 3 tới A theo cách chia tốt nhất: càng thấp càng dễ hết bài.
  part(key, r) {
    const c = this.c; while (r < 12 && !c[r]) r++; if (r === 12) return 0;
    const slot = Math.imul(key, 0x9E3779B1) >>> 12; if (this.K[slot] === key) return this.V[slot];
    const w = this.w, n = c[r]; c[r] = 0; let best = this.cost[n][r] + this.part(key - n * P5[r], r + 1); c[r] = n;
    let k = key, e = r; for (; e < 12 && c[e]; e++) { c[e]--; k -= P5[e]; if (e - r >= 2) { const v = w.q0 - w.q1 * e / 11 - w.q2 * (e - r - 2) + this.part(k, r); if (v < best) best = v; } } while (e-- > r) c[e]++;
    if (n > 1) { k = key; e = r; for (; e < 12 && c[e] > 1; e++) { c[e] -= 2; k -= 2 * P5[e]; if (e - r >= 2) { const v = (e - r > 2 ? w.d4 : w.d3) + this.part(k, r); if (v < best) best = v; } } while (e-- > r) c[e] += 2; }
    this.K[slot] = key; this.V[slot] = best; return best;
  }
  hand(h) { let key = 0; for (let r = 0; r < 12; r++) key += (this.c[r] = POP[h[r]]) * P5[r]; const t = h[HEO]; return this.part(key, 0) - this.w.heo * POP[t] - this.w.red * POP[t & 12]; }
  after(h, m) { for (const x of m.c) h[x >> 2] &= ~(1 << (x & 3)); const v = this.hand(h); for (const x of m.c) h[x >> 2] |= 1 << (x & 3); return v; }
  // Khả năng nước này không ai đè, dựa vào số lá lớn hơn còn chưa thấy.
  hold(m, h, seen) {
    const r = m.p >> 2; let n = 0;
    if (m.t === LE) { for (let i = r + 1; i < 13; i++) n += 4 - POP[seen[i] | h[i]]; n += POP[~(seen[r] | h[r]) & 15 & ~((2 << (m.p & 3)) - 1)]; }
    else if (m.t <= SAM) { for (let i = r; i < 13; i++) { const u = 4 - POP[seen[i] | h[i]]; if (u >= m.t) n += m.t === DOI ? u - 1 : 1; } }
    else if (m.t === SANH) { n = (12 - r) * Math.pow(.55, m.n - 3); } else n = .3;
    return Math.exp(-this.w.decay * n);
  }
  score(g, m, h, near) {
    const w = this.w, left = g.left[g.turn]; if (!m) return w.pass - this.hand(h);
    const rest = left - m.c.length; if (!rest) return 1e3;
    const ctl = this.hold(m, h, g.seen); let v = -this.after(h, m) + ctl * (g.top ? w.ctl : w.lead) * (1 + w.late / rest);
    if (!g.top) { let l = 0; while (!h[l]) l++; if (m.c[0] >> 2 === l) v += w.dump; } else if (m.t >= TUQUY && m.t !== SANH) v += w.chop;
    if (near <= 3 && m.t <= SAM && near >= m.t) v -= w.danger * (1 - ctl) * (near === m.t ? 1 : .3);
    return v;
  }
  pick(g) {
    const p = g.turn, h = g.h[p]; let near = 13; for (let q = 0; q < g.k; q++) if (q !== p && g.left[q] && g.left[q] < near) near = g.left[q];
    let list = g.first ? g.legal() : moves(h, g.top), best = null, bv = g.top ? this.score(g, null, h, near) : -1e9;
    for (const m of list) { const v = this.score(g, m, h, near); if (v > bv) { bv = v; best = m; } }
    return best;
  }
}
// Người mới chơi: đè được là đè bằng nước nhỏ nhất, đi đầu thì ra nước nhỏ nhất dài nhất.
export const newbie = { pick(g) { const o = g.legal(); if (!o.length) return null; if (g.top) return o.reduce((a, b) => (b.t === g.top.t && (a.t !== g.top.t || b.p < a.p) ? b : a)); const c = g.low(); return o.filter(m => m.c[0] === c).reduce((a, b) => (b.c.length > a.c.length ? b : a)); } };
export const random = R => ({ pick(g) { const o = g.legal(); if (g.top) o.push(null); return o[R() * o.length | 0]; } });
