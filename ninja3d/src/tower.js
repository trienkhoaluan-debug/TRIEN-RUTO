// Vượt Tháp: leo từng tầng, mỗi tầng một đối thủ và một luật riêng, thắng thì chọn một trong ba ấn. Máu mang theo lên tầng sau.
import { CHARS, ITEMS, SLOTS, MAPS } from './data.js';
export const TOP = 12, REST = .35;
// st: cộng thuộc tính; pas: thêm nội tại; heal: hồi máu ngay; max: số lần nhận tối đa
export const BOONS = {
  luc: { n: 'Ấn Lực', d: 'Đánh đau hơn 10%', st: { atk: 10 }, max: 6, ic: 'atk' }, giap: { n: 'Ấn Giáp', d: 'Chịu đòn khoẻ hơn 9%', st: { def: 9 }, max: 4, ic: 'grd' }, sinh: { n: 'Ấn Sinh', d: 'Thêm 110 máu', st: { hp: 110 }, max: 6, ic: 'hp' }, phong: { n: 'Ấn Phong', d: 'Chạy nhanh hơn 8%', st: { spd: 8 }, max: 3, ic: 'dash' },
  chi: { n: 'Ấn Chí Mạng', d: 'Thêm 13% cơ hội chí mạng', st: { crit: 13 }, max: 5, ic: 'x_rage' }, mau: { n: 'Ấn Khát Máu', d: 'Hút 7% sát thương thành máu', st: { vamp: 7 }, max: 4, ic: 'x_heal' }, xoay: { n: 'Ấn Xoay Chiêu', d: 'Mọi chiêu hồi nhanh hơn 12%', st: { cdr: 12 }, max: 3, ic: 'x_time' }, khi: { n: 'Ấn Nội Lực', d: 'Nội lực đầy nhanh hơn 28%', st: { chi: 28 }, max: 4, ic: 'x_step' },
  vuon: { n: 'Ấn Vươn', d: 'Tầm đánh xa thêm 0,35 mét', st: { reach: .35 }, max: 3, ic: 'x_hook' }, com: { n: 'Cơm Nắm Lá Sen', d: 'Hồi ngay 65% máu', heal: .65, max: 99, ic: 'hp' }, lieu: { n: 'Ấn Liều Mạng', d: 'Đánh đau hơn 28% nhưng mất 130 máu', st: { atk: 28, hp: -130 }, max: 2, ic: 'x_rage' }, day: { n: 'Ấn Mở Màn', d: 'Vào tầng nào cũng có sẵn nội lực đầy', full: 1, max: 1, ic: 'ult' },
  lua: { n: 'Lửa Bám', d: 'Mọi đòn trúng đều gây cháy', pas: 'burn', rare: 1, ic: 'x_met' }, bang: { n: 'Tay Băng', d: 'Mọi đòn trúng đều làm chậm', pas: 'ice', rare: 1, ic: 'x_time' }, set: { n: 'Sét Gọi', d: 'Cứ bốn đòn trúng thì sét đánh thêm', pas: 'bolt', rare: 1, ic: 'x_rage' }, bat: { n: 'Mạng Thứ Hai', d: 'Trúng đòn chí tử thì còn 1 máu và bất tử 2,5 giây, mỗi tầng một lần', pas: 'undying', rare: 1, ic: 'hp' },
  khien: { n: 'Lồng Khiên', d: 'Cứ 21 giây có một lớp khiên chặn trọn một đòn', pas: 'ward', rare: 1, ic: 'grd' }, gio: { n: 'Chân Gió', d: 'Nhảy ba lần, không bị làm chậm', pas: 'wind', rare: 1, ic: 'jump' }, buoc: { n: 'Ba Bước', d: 'Lướt được ba lần liền', pas: 'dash3', rare: 1, ic: 'dash' }, xac: { n: 'Lột Xác', d: 'Thế Thân hồi nhanh gần gấp đôi', pas: 'subx', rare: 1, ic: 'sub' },
  dien: { n: 'Thân Sấm', d: 'Trúng sáu đòn thì sét nổ quanh người', pas: 'shock', rare: 1, ic: 'x_rage' }, can: { n: 'Chân Đá', d: 'Rơi từ trên cao xuống thì chấn động', pas: 'slam', rare: 1, ic: 'jump' }, vet: { n: 'Gót Lửa', d: 'Lướt để lại vệt lửa', pas: 'trail', rare: 1, ic: 'x_met' }, hai: { n: 'Mắt Gặt', d: 'Đối thủ dưới 35% máu thì đánh đau thêm 30%', pas: 'reap', rare: 1, ic: 'atk' },
};
export const LAWS = [null, { n: 'Nhanh Chân', d: 'Đối thủ chạy nhanh hơn 18%', st: { spd: 18 } }, { n: 'Da Thép', d: 'Đối thủ chịu đòn khoẻ hơn 16%', st: { def: 16 } }, { n: 'Khát Máu', d: 'Đối thủ đánh trúng là hồi máu', st: { vamp: 14 } }, { n: 'Tràn Nội Lực', d: 'Đối thủ vào sân đã có sẵn tuyệt chiêu', full: 1 }, { n: 'Tay Lửa', d: 'Đòn của đối thủ gây cháy', pas: 'burn' }, { n: 'Tay Băng', d: 'Đòn của đối thủ làm bạn chậm', pas: 'ice' }, { n: 'Hai Mạng', d: 'Đối thủ sống lại một lần', pas: 'undying' }, { n: 'Ra Chiêu Liên Tục', d: 'Đối thủ hồi chiêu nhanh hơn 30%', st: { cdr: 30 } }, { n: 'Đòn Nặng', d: 'Đối thủ hay đánh chí mạng', st: { crit: 25 } }];
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, pick = (r, l) => l[r() * l.length | 0];
// Đối thủ của tầng f; tầng 4, 8, 12 (và mỗi 4 tầng sau đó) là trùm
export function floor(seed, f, me) {
  const o = rng(seed * 31 + 7), ord = CHARS.map((_, i) => i).filter(i => i !== me); for (let i = ord.length - 1; i > 0; i--) { const j = o() * (i + 1) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; }
  const r = rng(seed * 131 + f * 977), boss = f % 4 === 0, c = ord[(f - 1) % ord.length], law = f < 3 ? 0 : 1 + (r() * (LAWS.length - 1) | 0), lvl = f < 4 ? 0 : f < 8 ? 1 : 2, over = Math.max(0, f - TOP), hp = (f < 3 ? .5 + .12 * f : .62 + .05 * f) * (boss ? 1.25 : 1) + over * .05;
  const L = LAWS[law], st = { atk: -34 + 4 * Math.min(f, TOP) + over * 3, ...{} }; for (const k in L?.st || {}) st[k] = (st[k] || 0) + L.st[k];
  return { f, c, boss, law, lvl, hp, st, pas: L?.pas ? [L.pas] : [], full: L?.full || 0, g: SLOTS.map(([k]) => r() * ITEMS[k].length | 0), map: (f + seed) % MAPS.length, seed: (r() * 1e9) | 0 };
}
// Ba ấn để chọn; tầng trùm chắc chắn có ấn hiếm
export function offer(seed, f, have) {
  const r = rng(seed * 57 + f * 4001), ok = Object.keys(BOONS).filter(k => have.filter(h => h === k).length < (BOONS[k].max || 1)), rare = ok.filter(k => BOONS[k].rare), com = ok.filter(k => !BOONS[k].rare), out = [];
  while (out.length < 3) { const l = (r() < (f % 4 === 0 ? .8 : .25) && rare.some(k => !out.includes(k)) ? rare : com).filter(k => !out.includes(k)); if (!l.length) break; out.push(pick(r, l)); } return out;
}
export function power(have) { const x = { st: {}, pas: [], full: 0 }; for (const h of have) { const b = BOONS[h]; if (!b) continue; for (const k in b.st || {}) x.st[k] = (x.st[k] || 0) + b.st[k]; if (b.pas) x.pas.push(b.pas); if (b.full) x.full = 1; } return x; }
// Đọc lượt leo đã lưu; dữ liệu hỏng thì bỏ
export const run = o => { const I = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; return o && I(o.f, 1, 999) && I(o.seed, 0, 1e9) && I(o.me, 0, CHARS.length - 1) && o.hp > 0 && o.hp <= 1 && Array.isArray(o.b) && o.b.every(k => BOONS[k]) ? { f: o.f, seed: o.seed, me: o.me, hp: +o.hp, b: o.b.slice(0, 200), ask: Array.isArray(o.ask) && o.ask.length && o.ask.every(k => BOONS[k]) ? o.ask.slice(0, 3) : null } : null; };
