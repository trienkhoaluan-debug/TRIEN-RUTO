// Luật tiến lên miền Nam. Bài trên tay là 13 ô (3, 4 ... A, 2), mỗi ô là 4 bit chất: bích 1, chuồn 2, rô 4, cơ 8.
// Mã lá = hạng * 4 + chất, nên so hai lá chỉ là so hai số.
export const RANKS = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'], SUITS = ['♠', '♣', '♦', '♥'];
export const LE = 1, DOI = 2, SAM = 3, TUQUY = 4, SANH = 5, THONG = 6, HEO = 12;
export const POP = Uint8Array.from({ length: 16 }, (_, m) => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1) + (m >> 3 & 1));
export const TOPBIT = Uint8Array.from({ length: 16 }, (_, m) => (m ? 31 - Math.clz32(m) : 0));

// Cách tính tiền. Mỗi bàn mỗi khác, sửa ở đây. heo = [đen, đỏ].
export const MODES = {
  hang: { name: 'Nhất nhì ba bét', pay: { 2: [1, -1], 3: [1, 0, -1], 4: [2, 1, -1, -2] }, heo: [.5, 1], thong3: 1, tuquy: 2, thong4: 2 },
  dem: { name: 'Đếm lá, nhất ăn cả', cong: 26, heo: [5, 10], thong3: 10, tuquy: 15, thong4: 20 },
};

export const cardName = c => RANKS[c >> 2] + SUITS[c & 3];
export function parse(text) {
  const out = [], re = /(10|[3-9jqka2])\s*(♠|♣|♦|♥|bích|chuồn|tép|rô|cơ|ch|[bctrshd])/giu;
  const s = { '♠': 0, 'bích': 0, b: 0, s: 0, '♣': 1, 'chuồn': 1, 'tép': 1, t: 1, ch: 1, '♦': 2, 'rô': 2, r: 2, d: 2, '♥': 3, 'cơ': 3, c: 3, h: 3 };
  const rest = text.normalize('NFC').replace(re, (_, r, x) => { out.push(RANKS.indexOf(r.toUpperCase()) * 4 + s[x.toLowerCase()]); return ''; });
  if (/[^\s,.;-]/.test(rest)) throw new Error('Không đọc được: ' + rest.trim());
  if (new Set(out).size !== out.length) throw new Error('Có lá bị trùng');
  return out.sort((a, b) => a - b);
}
export const toHand = cards => { const h = new Uint8Array(13); for (const c of cards) h[c >> 2] |= 1 << (c & 3); return h; };
export const toCards = h => { const o = []; for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) if (h[r] >> s & 1) o.push(r * 4 + s); return o; };
export const show = x => (Array.isArray(x) ? x : toCards(x)).map(cardName).join(' ');
export const NAMES = ['', 'lẻ', 'đôi', 'sám', 'tứ quý', 'sảnh', 'đôi thông'];

// Nước đánh: t loại, n số hạng (sảnh, đôi thông), p mã lá lớn nhất, c các lá.
const mv = (t, n, c) => ({ t, n, p: c[c.length - 1], c });
export function classify(cards) {
  const c = [...cards].sort((a, b) => a - b), k = c.length, r = c.map(x => x >> 2);
  if (!k) return null;
  if (k <= 4 && r.every(x => x === r[0])) return mv(k, 1, c);
  if (r[k - 1] === HEO) return null;
  if (k >= 3 && r.every((x, i) => x === r[0] + i)) return mv(SANH, k, c);
  if (k >= 6 && k % 2 === 0 && r.every((x, i) => x === r[0] + (i >> 1))) return mv(THONG, k / 2, c);
  return null;
}
export function beats(m, top) {
  if (m.t === top.t && m.n === top.n) return m.p > top.p;
  const heo = top.p >> 2 === HEO;
  if (m.t === THONG) return (m.n > 3 && (top.t === TUQUY || (heo && top.t <= DOI))) || (top.t === THONG && m.n > top.n) || (heo && top.t === LE);
  if (m.t === TUQUY) return (heo && top.t <= DOI) || (top.t === THONG && top.n === 3);
  return false;
}

const low = m => m & -m, bits = m => { const o = []; for (let s = 0; s < 4; s++) if (m >> s & 1) o.push(s); return o; };
// Mọi nước hợp lệ. Trong sảnh và đôi thông, các hạng không phải đầu to luôn dùng chất nhỏ nhất (chất ở đó không có tác dụng).
export function moves(h, top = null) {
  const out = [], add = m => { if (!top || beats(m, top)) out.push(m); };
  const want = t => !top || t === top.t, heo = top && top.p >> 2 === HEO, bomb = !top || top.t === TUQUY || top.t === THONG || (heo && top.t <= DOI);
  for (let r = 0; r < 13; r++) {
    const b = bits(h[r]), id = s => r * 4 + s;
    if (want(LE)) for (const s of b) add(mv(LE, 1, [id(s)]));
    if (want(DOI)) for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) add(mv(DOI, 1, [id(b[i]), id(b[j])]));
    if (want(SAM) && b.length > 2) for (let i = b.length; i--;) { const c = b.length === 3 ? b : b.filter((_, k) => k !== i); add(mv(SAM, 1, c.map(id))); if (b.length === 3) break; }
    if (b.length === 4 && r < HEO && bomb) add(mv(TUQUY, 1, b.map(id)));
  }
  if (want(SANH)) for (let a = 0; a < 10; a++) {
    const c = [];
    for (let r = a; r < HEO && h[r]; r++) {
      if (r - a >= 2 && (!top || top.n === r - a + 1)) for (const s of bits(h[r])) add(mv(SANH, r - a + 1, [...c, r * 4 + s]));
      c.push(r * 4 + TOPBIT[low(h[r])]);
    }
  }
  if (bomb) for (let a = 0; a < 10; a++) {
    const c = [];
    for (let r = a; r < HEO && POP[h[r]] > 1; r++) {
      const b = bits(h[r]);
      if (r - a >= 2) for (let j = 1; j < b.length; j++) add(mv(THONG, r - a + 1, [...c, r * 4 + b[0], r * 4 + b[j]]));
      c.push(r * 4 + b[0], r * 4 + b[1]);
    }
  }
  return out;
}
// Tới trắng: thắng ngay khi chia.
export function instant(h) {
  let run = true, pairs = 0, seq = 0, best = 0;
  for (let r = 0; r < HEO; r++) { if (!h[r]) run = false; const p = POP[h[r]] >> 1; pairs += p; seq = p ? seq + 1 : 0; best = Math.max(best, seq); }
  if (h[HEO] === 15) return 'tứ quý heo'; if (run) return 'sảnh rồng'; if (best >= 5) return 'năm đôi thông'; if (pairs + (POP[h[HEO]] >> 1) >= 6) return 'sáu đôi';
  return '';
}

export class Game {
  constructor(hands, lead = 0, mode = 'hang', first = false) {
    this.h = hands; this.k = hands.length; this.left = Uint8Array.from(hands, h => h.reduce((a, m) => a + POP[m], 0));
    this.mode = mode; this.turn = lead; this.top = null; this.by = -1; this.out = 0; this.order = []; this.score = new Float64Array(this.k);
    this.pot = 0; this.from = this.to = -1; this.over = false; this.first = first; this.seen = new Uint8Array(13); this.played = new Uint8Array(this.k); this.log = null;
  }
  clone() {
    const g = Object.create(Game.prototype); g.h = this.h.map(h => h.slice()); g.k = this.k; g.left = this.left.slice(); g.mode = this.mode; g.turn = this.turn; g.top = this.top; g.by = this.by;
    g.out = this.out; g.order = this.order.slice(); g.score = this.score.slice(); g.pot = this.pot; g.from = this.from; g.to = this.to; g.over = this.over; g.first = this.first; g.seen = this.seen.slice(); g.played = this.played.slice(); g.log = null; return g;
  }
  legal() { let o = moves(this.h[this.turn], this.top); if (this.first) o = o.filter(m => m.c[0] === this.low()); return o; }
  low() { return toCards(this.h[this.turn])[0]; }
  worth(m) { const M = MODES[this.mode]; if (m.t === THONG) return m.n > 3 ? M.thong4 : M.thong3; if (m.t === TUQUY) return M.tuquy; let v = 0; for (const c of m.c) if (c >> 2 === HEO) v += M.heo[c >> 1 & 1]; return v; }
  play(m) {
    const p = this.turn;
    if (this.log) this.log.push({ p, m, top: this.top, seen: this.seen.slice(), left: this.left.slice() });
    if (m) {
      for (const c of m.c) { this.h[p][c >> 2] &= ~(1 << (c & 3)); this.seen[c >> 2] |= 1 << (c & 3); }
      if (this.top && m.t >= TUQUY && m.t !== SANH) { this.pot += this.worth(this.top); this.from = this.by; this.to = p; }
      this.left[p] -= m.c.length; this.played[p] = 1; this.top = m; this.by = p; this.first = false;
      if (!this.left[p]) { this.order.push(p); if (this.mode === 'dem' || this.order.length >= this.k - 1) return this.end(); }
    } else this.out |= 1 << p;
    for (let i = 1; i <= this.k; i++) {
      const q = (p + i) % this.k;
      if (q === this.by) { this.settle(); this.top = null; this.out = 0; let l = q; while (!this.left[l]) l = (l + 1) % this.k; this.by = -1; this.turn = l; return; }
      if (this.left[q] && (!(this.out >> q & 1) || (q !== p && this.jump(q)))) { this.turn = q; return; }
    }
  }
  // Bốn đôi thông được chặt cả khi đã bỏ lượt.
  jump(q) {
    const t = this.top; if (t.t === SANH || t.t === SAM || (t.t <= DOI && t.p >> 2 !== HEO)) return false;
    for (let r = 0, n = 0; r < HEO; r++) { n = POP[this.h[q][r]] > 1 ? n + 1 : 0; if (n > 3) return moves(this.h[q], t).some(m => m.t === THONG && m.n > 3); }
    return false;
  }
  settle() { if (this.pot) { this.score[this.from] -= this.pot; this.score[this.to] += this.pot; this.pot = 0; } }
  end() {
    this.settle(); this.over = true; const M = MODES[this.mode], rot = q => { let v = 0; for (let s = 0; s < 4; s++) if (this.h[q][HEO] >> s & 1) v += M.heo[s >> 1]; return v; };
    if (this.mode === 'dem') { const w = this.order[0]; for (let q = 0; q < this.k; q++) if (q !== w) { const v = (this.played[q] ? this.left[q] : M.cong) + rot(q); this.score[q] -= v; this.score[w] += v; } return; }
    let last = 0; while (this.order.includes(last)) last++; const v = rot(last); this.score[last] -= v; this.score[this.order[this.k - 2]] += v; this.order.push(last);
    this.order.forEach((q, i) => { this.score[q] += M.pay[this.k][i]; });
  }
}

export const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
export function deal(R, k = 4) { for (;;) { const d = shuffle(Array.from({ length: 52 }, (_, i) => i), R), h = Array.from({ length: k }, (_, i) => toHand(d.slice(i * 13, i * 13 + 13))); if (!h.some(instant)) return h; } }
