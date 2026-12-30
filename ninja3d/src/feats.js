// Sổ ninja: thành tích và sao tay nghề. Chỉ ghi trên máy người chơi, không ảnh hưởng luật đấu.
import { CHARS, MAPS } from './data.js';
export const STARS = [1, 5, 15]; // số trận thắng để ninja có 1, 2, 3 sao
export const FEATS = [
  ['first', 'Ra quân', 'Thắng trận đầu tiên'], ['w10', 'Quen tay', 'Thắng 10 trận'], ['w50', 'Cao thủ', 'Thắng 50 trận'], ['hard', 'Không ngán máy', 'Thắng máy ở mức Khó'],
  ['friend', 'Anh em tương tàn', 'Thắng một người bạn khi chơi online'], ['all', 'Mười hai bóng', 'Thắng bằng 12 ninja khác nhau'], ['every', 'Đủ mặt anh tài', `Thắng bằng đủ cả ${CHARS.length} ninja`], ['maps', 'Đi khắp nơi', 'Thắng trên cả năm sân'], ['clean', 'Không một vết xước', 'Thắng một hiệp mà không mất giọt máu nào'],
  ['clutch', 'Ngàn cân treo sợi tóc', 'Thắng một hiệp khi còn dưới 5% máu'], ['c12', 'Liên hoàn', 'Đánh chuỗi 12 đòn'], ['c20', 'Mưa đòn', 'Đánh chuỗi 20 đòn'], ['big', 'Một phát nhớ đời', 'Một đòn gây từ 200 sát thương'],
  ['ult', 'Kết màn đẹp', 'Hạ gục bằng tuyệt chiêu'], ['beast', 'Thú trong người', 'Hạ gục khi đang hoá thú'], ['sub', 'Bắt hụt rồi', 'Dùng Thế Thân ba lần trong một trận'], ['parry', 'Tay nhanh hơn mắt', 'Đỡ chuẩn ba lần trong một trận'],
  ['high', 'Chiến trường trên cao', 'Hạ gục khi đứng cao hơn 3 mét'], ['gold', 'Quả ngọt', 'Ăn quả vàng'], ['t4', 'Tầng bốn', 'Vượt trùm tầng 4 của tháp'], ['t8', 'Tầng tám', 'Vượt trùm tầng 8 của tháp'], ['t12', 'Đỉnh tháp', 'Vượt tầng 12 của tháp'],
].map(([k, n, d]) => ({ k, n, d }));
const nat = v => (Number.isInteger(v) && v > 0 ? Math.min(v, 99999) : 0);
export const book = o => { o = o && typeof o === 'object' ? o : {}; return { d: (Array.isArray(o.d) ? o.d : []).filter((k, i, l) => FEATS.some(f => f.k === k) && l.indexOf(k) === i), w: CHARS.map((c, i) => nat(o.w?.[i])), m: MAPS.map((_, i) => (o.m?.[i] ? 1 : 0)), n: nat(o.n) }; };
export const stars = w => STARS.filter(s => w >= s).length;
export const fresh = () => ({ sub: 0, par: 0, k: new Set() });
// Nghe sự kiện trong trận: r là sổ nháp của trận này, i là mình
export function hear(r, e, S, i) {
  const p = S.p[i], q = S.p[1 - i];
  if (e.k === 'sub' && e.p === i && ++r.sub >= 3) r.k.add('sub'); if ((e.k === 'perfect' || e.k === 'parry') && e.p === i && ++r.par >= 3) r.k.add('parry'); if (e.k === 'pick' && e.p === i && e.id === 'gold') r.k.add('gold');
  if (e.k === 'hit' && e.p !== i) { if (e.n >= 12) r.k.add('c12'); if (e.n >= 20) r.k.add('c20'); if (e.d >= 200) r.k.add('big'); }
  if (e.k === 'ko' && e.p !== i && p.hp > 0) { if (p.hp >= p.max && q.hp <= 0) r.k.add('clean'); if (p.hp < p.max * .05) r.k.add('clutch'); if (/3$/.test(p.act?.id || '')) r.k.add('ult'); if (p.beast > 0) r.k.add('beast'); if (p.gy > 3) r.k.add('high'); }
}
// Hết trận: trả về những thành tích vừa đạt. o: { win, c, map, lvl (-1 là không đấu máy), net, floor }
export function close(b, r, o) {
  const got = new Set(r.k); if (o.win) { b.n++; b.w[o.c]++; b.m[o.map] = 1; got.add('first'); if (b.n >= 10) got.add('w10'); if (b.n >= 50) got.add('w50'); if (o.lvl === 2) got.add('hard'); if (o.net) got.add('friend'); const won = b.w.filter(w => w).length; if (won >= 12) got.add('all'); if (won === CHARS.length) got.add('every'); if (b.m.every(m => m)) got.add('maps'); for (const f of [4, 8, 12]) if (o.floor >= f) got.add('t' + f); }
  const l = FEATS.filter(f => got.has(f.k) && !b.d.includes(f.k)); b.d.push(...l.map(f => f.k)); return l;
}
