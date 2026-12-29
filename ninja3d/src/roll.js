// Chơi mạng kiểu rollback: máy mình phản hồi ngay, đoán trước nút của bạn; tin thật tới mà khác thì tua lại vài khung và tính lại.
import { input } from './sim.js';
const MAX = 24, FAR = 40, KEYS = ['atk', 's1', 's2', 'ult', 'dash', 'jump', 'bst', 'sx'], ZERO = Array(11).fill(0), ax = v => Math.round(Math.max(-1, Math.min(1, v || 0)) * 8) || 0;
export const pack = i => [ax(i.x), ax(i.z), (i.up ? 1 : 0) | (i.guard ? 2 : 0) | (i.atk ? 4 : 0), ...KEYS.map(k => i.n[k] || 0)];
const unpack = a => { const i = input(); i.x = a[0] / 8; i.z = a[1] / 8; i.up = a[2] & 1; i.guard = a[2] >> 1 & 1; i.atk = a[2] >> 2 & 1; KEYS.forEach((k, j) => { i.n[k] = a[j + 3]; }); return i; };
const good = a => Array.isArray(a) && a.length === 11 && a.every(Number.isSafeInteger) && Math.abs(a[0]) <= 8 && Math.abs(a[1]) <= 8 && a[2] >= 0 && a[2] < 8;
// Mốc quan trọng chỉ báo ra khi đã nhận đủ nút của cả hai bên, để không hiện nhầm
const SURE = new Set(['ko', 'time', 'over', 'round', 'go']);
const same = (a, b) => a.every((v, i) => v === b[i]);

// Gộp các khung có nút giống nhau: [số khung, nút]
const rle = l => { const o = []; for (const a of l) { const p = o[o.length - 1]; if (p && same(p[1], a)) p[0]++; else o.push([1, a]); } return o; };
const unrle = l => { const o = []; for (const e of l.slice(0, 80)) { if (!Array.isArray(e) || !Number.isInteger(e[0]) || e[0] < 1) break; for (let i = 0; i < e[0] && o.length < 80; i++) o.push(e[1]); } return o; };

export class Roll {
  constructor(sim, me, m, send, D = 2) { Object.assign(this, { D, S: sim, me, m, send, f: 0, last: D - 1, ack: D - 1, rf: 0, radv: 0, rb: Infinity, snaps: new Map(), loc: [], rem: [], used: [], late: new Map(), shown: new Map(), out: [], n: 0, wait: 0, resims: 0, desync: 0, sums: new Map() }); for (let i = 0; i < D; i++) this.loc[i] = this.rem[i] = ZERO; }
  sim(fr) {
    const S = this.S, r = this.rem[fr] || this.rem[this.last] || ZERO; this.used[fr] = r; this.snaps.set(fr, S.save());
    S.p[this.me].in = unpack(this.loc[fr]); S.p[1 - this.me].in = unpack(r); S.step();
    this.late.delete(fr); for (const e of S.ev) { if (SURE.has(e.k)) { const l = this.late.get(fr) || []; l.push(e); this.late.set(fr, l); continue; } const key = [e.k, e.p, e.id, e.i, e.n].join(), was = this.shown.get(key); if (was === undefined || Math.abs(was - fr) > 9) this.out.push(e); this.shown.set(key, fr); } S.ev.length = 0;
  }
  // Gọi 60 lần/giây; trả về false nếu phải đứng chờ bạn
  tick(IN) {
    const D = this.D;
    this.n++; if (!this.loc[this.f + D]) this.loc[this.f + D] = pack(IN);
    if (this.rb < this.f) { const g = this.rb; this.S.load(this.snaps.get(g)); this.resims += this.f - g; for (let i = g; i < this.f; i++) this.sim(i); } this.rb = Infinity;
    // lead: mình đang đi trước bạn bao nhiêu khung (đã bù độ trễ mạng). Đi trước nhiều thì nhường dày hơn; tụt lại phía sau (máy yếu, vừa khựng) thì chạy đuổi vài khung một lượt.
    const lead = (this.f - this.rf - this.radv) / 2, skip = lead > 8 ? 2 : lead > 4 ? 3 : lead > 1.5 ? 8 : 0; let ok = true;
    if (this.f - this.last > (D > 2 ? FAR : MAX)) { ok = false; this.wait++; }
    else if (skip && this.n % skip === 0) this.wait = 0;
    else {
      this.sim(this.f++); this.wait = 0;
      for (let k = Math.min(4, this.last - this.f - D >> 1); k > 0; k--) { this.loc[this.f + D] ||= pack(IN); this.sim(this.f++); }
    }
    for (const [fr, l] of this.late) if (fr <= this.last && fr < this.f) { this.out.push(...l); this.late.delete(fr); }
    const c = Math.min(this.last, this.f - 1) - Math.min(this.last, this.f - 1) % 60; // khung đã chắc chắn, dùng để đối chiếu hai máy
    if (c > 0 && !this.sums.has(c) && this.snaps.has(c)) { const T = JSON.parse(this.snaps.get(c)); this.sums.set(c, T.p.map(p => [p.x, p.y, p.z, p.hp, p.meter].map(v => v.toFixed(3)).join()).join('|') + '|' + T.rs); this.chk = [c, this.sums.get(c)]; }
    const s = Math.max(D, this.ack + 1, this.f + D - 70); this.send({ k: 'i', m: this.m, s, d: rle(this.loc.slice(s, this.f + D)), h: same(this.loc[this.f + D - 1], this.loc[this.f + D - 2] || ZERO) ? 0 : 1, a: this.last, f: this.f, v: this.f - this.rf, c: this.chk });
    const old = this.f - 400; if (old > 0) { this.snaps.delete(old); delete this.loc[old]; delete this.rem[old]; delete this.used[old]; } if (this.sums.size > 8) this.sums.delete(this.sums.keys().next().value); if (this.shown.size > 300) this.shown.clear();
    return ok;
  }
  recv(d) {
    const D = this.D;
    if (d.m !== this.m) return;
    if (d.k === 'i') {
      if (!Array.isArray(d.d) || !Number.isInteger(d.s) || d.s < 0) return;
      unrle(d.d).forEach((a, i) => { const fr = d.s + i; if (fr <= this.last || this.rem[fr] || fr > this.f + 300 || !good(a)) return; this.rem[fr] = a; });
      const from = this.last + 1; while (this.rem[this.last + 1]) this.last++;
      for (let i = from; i < this.f; i++) { const t = this.rem[i] || this.rem[this.last]; if (this.used[i] && !same(this.used[i], t)) { this.rb = Math.min(this.rb, i); break; } }
      if (Number.isInteger(d.a)) this.ack = Math.min(this.f + D - 1, Math.max(this.ack, d.a)); if (d.f > this.rf) { this.rf = d.f; this.radv = +d.v || 0; }
      if (this.me === 1 && Array.isArray(d.c) && this.sums.has(d.c[0]) && this.sums.get(d.c[0]) !== d.c[1] && this.n > (this.asked || 0)) { this.desync++; this.asked = this.n + 60; this.send({ k: 'need', m: this.m, c: d.c[0] }); }
    } else if (d.k === 'need' && this.me === 0 && this.snaps.has(d.c) && d.c <= this.last) this.send({ k: 'st', m: this.m, c: d.c, s: this.snaps.get(d.c) });
    else if (d.k === 'st' && this.me === 1 && this.snaps.has(d.c) && typeof d.s === 'string' && d.s.length < 40000) { try { if (JSON.parse(d.s).p.length !== 2) return; } catch { return; } this.snaps.set(d.c, d.s); this.sums.clear(); this.rb = Math.min(this.rb, d.c); }
  }
}
