// Sổ đếm của một trận: sát thương gây ra, chuỗi dài nhất, số lần đỡ chuẩn, thời gian đánh. Chỉ nhìn trận đấu, không đụng vào luật.
// Sát thương gây ra = máu đối thủ mất, trừ phần họ tự trả bằng máu. Chơi online thì khung nào bị tính lại sẽ ghi đè, chắc chắn rồi mới cộng, nên hai máy ra cùng một số.
import { STEP } from './data.js'; import { N } from './nine.js';
export class Tally {
  constructor() { this.sum = [{ dmg: 0, max: 0, par: 0 }, { dmg: 0, max: 0, par: 0 }]; this.t = 0; this.pend = new Map(); this.done = -1; this.v = 0; this.hp = [0, 0]; }
  pre(S) { S.p.forEach((p, i) => { this.hp[i] = p.hp; }); }
  post(fr, S, ev) {
    if (fr <= this.done) return; const own = [0, 0], par = [0, 0]; for (const e of ev) { if (e.k === 'perfect') par[e.p]++; else if (e.k === 'loan') own[e.p] += e.d + 1; else if (e.k === 'pay') own[e.p] += e.v + 1; else if (e.k === 'ash' || e.k === 'valve' && !e.i && e.v) own[e.p] = Infinity; }
    const loss = S.p.map((p, i) => Math.max(0, this.hp[i] - p.hp - own[i] - (p.ch.id === 'cuoc' && p.form > 0 ? p.max * N.bleed * STEP * 1.01 : 0)));
    this.pend.set(fr, [loss[1], loss[0], S.p[0].combo, S.p[1].combo, par[0], par[1], S.phase === 'fight' ? STEP : 0]);
  }
  settle(to) { for (const [fr, r] of [...this.pend].sort((a, b) => a[0] - b[0])) { if (fr > to) break; this.sum.forEach((s, i) => { s.dmg += r[i]; s.max = Math.max(s.max, r[2 + i]); s.par += r[4 + i]; }); this.t += r[6]; this.done = fr; this.pend.delete(fr); this.v++; } }
}
export const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
// Các dòng của bảng, [tên, số của mình, số của bạn]; me là 0 hoặc 1
export const rows = (T, me) => { const a = T.sum[me], b = T.sum[1 - me]; return [['Sát thương gây ra', Math.round(a.dmg), Math.round(b.dmg)], ['Chuỗi dài nhất', a.max, b.max], ['Đỡ chuẩn', a.par, b.par]]; };
export const table = (T, me, names) => { const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`); return `<div class="th"><b>${esc(names[0])}</b><span>${clock(T.t)}</span><b>${esc(names[1])}</b></div>` + rows(T, me).map(([n, x, y]) => `<div class="tr" style="--a:${x + y ? Math.round(x / (x + y) * 100) : 50}%"><b class="${x > y ? 'w' : ''}">${x}</b><span>${n}</span><b class="${y > x ? 'w' : ''}">${y}</b></div>`).join(''); };
