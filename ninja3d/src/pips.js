// Hàng nội tại dưới thanh máu: mỗi nội tại một hình nhỏ, lúc kích hoạt mới hiện chữ một giây
import { icon } from './icons.js';
export const SAY = 1, CALM = 6; // hiện chữ mấy giây; loại đòn nào cũng kích hoạt thì cách mấy giây mới nhắc lại
const ONHIT = ['burn', 'ice', 'pierce'];
// Sự kiện trong trận ra danh sách [người, nội tại, 1 nếu là loại xảy ra liên tục]
export function fired(e, S) {
  const o = [], P = i => S.p[i]?.pas || {}, add = (i, k, q) => { if (P(i)[k] || k === 'sub') o.push([i, k, q ? 1 : 0]); };
  if (e.k === 'proc') { if (S.p[e.p]) o.push([e.p, e.id, 0]); }
  else if (e.k === 'sub') add(e.p, 'sub'); else if (e.k === 'loan') add(e.p, 'pact'); else if (e.k === 'back') add(e.p, 'back'); else if (e.k === 'ult') add(e.p, 'reset');
  else if (e.k === 'go') S.p.forEach((_, i) => add(i, 'store'));
  else if (e.k === 'art' && S.p[e.p]?.art) o.push([e.p, 'x_' + e.id, 0]);
  else if (e.k === 'hit' && S.p[e.s] && e.s !== e.p) { const a = S.p[e.s], id = a.act?.id || ''; if (e.cr) add(e.s, 'sip'); if (id === 'dash') add(e.s, 'ram'); if (/^[aj]\d/.test(id)) add(e.s, 'flow', 1); for (const k of ONHIT) add(e.s, k, 1); add(e.p, 'refl', 1); add(e.p, 'frost', 1); }
  return o;
}
// Bật sáng cũng tính là kích hoạt, trừ mấy cái sáng để báo "bấm được" hoặc đang tích
export const lit = k => !/^(sub|back|pact|mix|shadow)$|^x_/.test(k);
export const chip = (k, n, col) => `<span data-p="${k}" style="--c:${col}" aria-label="${n}">${icon(k)}<b>${n}</b></span>`;
export class Pips {
  constructor() { this.now = [null, null]; this.at = new Map(); this.t = 0; }
  fire(i, k, quiet) { const id = i + k, l = this.at.get(id); if (quiet && l !== undefined && this.t - l < CALM) return; if (quiet && this.now[i] && this.t - this.now[i].t < SAY) return; this.at.set(id, this.t); this.now[i] = { k, t: this.t }; }
  hear(e, S) { for (const [i, k, q] of fired(e, S)) this.fire(i, k, q); }
  tick(dt) { this.t += dt; for (let i = 0; i < 2; i++) if (this.now[i] && this.t - this.now[i].t >= SAY) this.now[i] = null; }
  says(i, k) { return this.now[i]?.k === k; }
}
