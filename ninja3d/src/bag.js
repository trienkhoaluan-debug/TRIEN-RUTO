// Luật của sáu món đổi cách chơi (2.5.0). Chỉ dùng + - * / và căn bậc hai như sim.js để hai máy ra kết quả giống hệt nhau.
import { PAS } from './data.js';
// bk: dấu guốc để lại; debt: sổ nợ; pc, pcT: số lần vay chiêu gần đây; lk: kiểu đòn vừa ra; mxS, mxT, mxB: chuông hoà âm
export const freshBag = () => ({ bk: null, debt: 0, pc: 0, pcT: 0, lk: 0, mxS: 0, mxT: 0, mxB: 0, sn: 0 });
// Kiểu đòn: 0 đánh thường, 1 chiêu một, 2 chiêu hai, 3 bí thuật; tuyệt kỹ và Lướt không tính
export function kind(p, id) { if (/^([aj]\d|pt)$/.test(id)) p.lk = 0; else if (id === 'x0') p.lk = 3; else if (/(1b?|A)$/.test(id)) p.lk = 1; else if (/(2[bc]?|B)$/.test(id)) p.lk = 2; }
// Áo Khất Nợ: trả ngay một phần, phần còn lại ghi sổ. Trả về số máu mất ngay
export function owe(d, dmg, h) { if (!d.pas.debt || h.ult) return dmg; const k = Math.round(dmg * PAS.debt); d.debt += k; return Math.max(1, dmg - k); }
export function struck(S, a, d, dmg, h) {
  if (a.pas.debt && a.debt > 0) a.debt = Math.max(0, a.debt - dmg * PAS.debtK);
  if (a.pas.mix && !h.ult && a.mxB <= 0 && a.mxT !== -1) { if (a.mxT <= 0) a.mxS = 0; const b = 1 << a.lk; if (!(a.mxS & b)) { a.mxS |= b; a.mxT = PAS.mixT; S.emit('note', { p: a.i, i: a.lk, x: d.x, y: d.y, z: d.z }); } const n = (a.mxS & 1) + (a.mxS >> 1 & 1) + (a.mxS >> 2 & 1) + (a.mxS >> 3 & 1); if (n >= 3) { a.mxS = 0; a.mxT = 0; a.mxB = .22; } }
}
export function tickBag(S, p, dt, fight) {
  if (p.bk && (p.bk.t -= dt) <= 0) p.bk = null; if (p.pcT > 0 && (p.pcT -= dt) <= 0) { p.pcT = 0; p.pc = 0; } if (p.mxT > 0) p.mxT = p.mxT > dt ? p.mxT - dt : 0;
  if (p.debt > 0 && fight && p.hp > 0) { const v = Math.min(p.debt, (p.max * .012 + p.debt * .22) * dt); p.debt -= v; if (p.debt < .5) p.debt = 0; if (p.god <= 0) p.hp = Math.max(1, p.hp - v); }
  if (p.mxB > 0 && (p.mxB -= dt) <= 0) { p.mxB = 0; const q = S.foe(p); if (fight && q.hp > 0) { S.proc(p, 'mix'); S.emit('chime', { p: p.i, x: q.x, y: q.y, z: q.z }); S.near(p, { x: q.x, y: q.y, z: q.z }, 1.8, { dmg: PAS.mix, sc: .85, kb: 2.6, vy: 5.4, stop: .1, big: 1 }); p.mxS = 0; p.mxT = 0; } }
}
// Khế Ước Máu: chiêu chưa hồi vẫn ra được, trả bằng máu; vay dồn thì càng đắt
export const price = p => p.max * (PAS.pact + PAS.pactUp * p.pc);
export const canOwe = p => !!p.pas.pact && p.hp > price(p) + p.max * .12;
export function loan(S, p, k, go) {
  if (go()) return true; const c = k === 's1' ? 'cd1' : 'cd2', v = p[c]; if (v <= .35 || !canOwe(p)) return false;
  p[c] = 0; if (!go()) { p[c] = v; return false; } const b = price(p); p.hp = Math.max(1, p.hp - b); p.pc = Math.min(5, p.pc + 1); p.pcT = PAS.pactT; p.calm = 0; S.emit('loan', { p: p.i, x: p.x, y: p.y, z: p.z, d: Math.round(b) }); return true;
}
// Guốc Mộc: lướt xong, thả cần rồi bấm Lướt lần nữa thì về lại chỗ dấu guốc, không tốn lượt lướt
export function stepBack(S, p, can) {
  const I = p.in, m = p.bk; if (!p.pas.back || !m || m.t > PAS.back - .16 || I.x * I.x + I.z * I.z > .09 || !can) return false;
  const ox = p.x, oy = p.y, oz = p.z; p.bk = null; p.act = null; p.x = m.x; p.y = m.y; p.z = m.z; p.vx = p.vy = p.vz = 0; p.cl = 0; p.zip = null; S.keep(p); p.gy = S.so.length ? S.floor(p.x, p.z, p.y) : 0; p.y = Math.max(p.y, p.gy); p.inv = .24; S.look(p); S.emit('back', { p: p.i, x: ox, y: oy, z: oz, tx: p.x, ty: p.y, tz: p.z }); return true;
}
// Hoán Vị: đổi chỗ hai người, đạn đang bay của đối thủ thành của mình. Đang lướt né, bất tử hoặc đang ra tuyệt kỹ thì không đổi được
export function trade(S, p) {
  const q = S.foe(p), d = S.to(p, q)[2]; if (!S.sees(p) || d > PAS.trade || q.inv > 0 || q.god > 0 || q.hp <= 0 || q.drm > 0 || q.form > 0 && q.ch.id === 'thach' || /3$/.test(q.act?.id || '')) { p.cdx *= .4; S.emit('dodge', { p: q.i, x: q.x, y: 1.2, z: q.z }); return; }
  const a = [p.x, p.y, p.z, p.gy], b = [q.x, q.y, q.z, q.gy]; [p.x, p.y, p.z, p.gy] = b; [q.x, q.y, q.z, q.gy] = a; for (const e of [p, q]) { e.vx = e.vy = e.vz = 0; e.cl = 0; e.zip = null; } q.act = null; q.guard = false; q.stun = Math.max(q.stun, .55); p.inv = Math.max(p.inv, .15);
  for (const s of S.shots) if (s.o === q.i && !s.done && s.k !== 'kite' && s.k !== 'hook' && s.k !== 'top') { s.o = p.i; s.life = Math.max(s.life, .5); const [x, z] = S.to(s, q); s.nx = x; s.nz = z; s.vy = 0; }
  S.look(p); q.fx = -p.fx; q.fz = -p.fz; S.emit('trade', { p: p.i, x: a[0], y: a[1], z: a[2], tx: b[0], ty: b[1], tz: b[2] });
}
// Máy chơi biết dùng món đang mang: ná thì giữ khoảng cách, guốc thì đánh xong rút về, khế ước thì vay lúc còn khoẻ máu
export function crave(S, p, { d, hit, go, L, r, danger, o }) {
  if (p.pas.back && p.bk && p.bk.t < PAS.back - .2 && (danger && r() < [.1, .35, .6][L] || p.act?.hit && /^a[23]$/.test(p.act.id) && r() < [.05, .2, .35][L])) { o.x = o.z = 0; hit('dash'); return true; }
  if (p.act || !S.sees(p)) return false; if (p.pas.back && !p.bk && p.dashes > 0 && d > 3 && d < 6.5 && r() < [.05, .14, .24][L]) { go(1, 0); hit('dash'); return true; }
  if (p.pas.sling && p.form <= 0 && d > 2.5 && d < 11 && (p.meter < 100 || d > 7) && r() < [.35, .6, .85][L]) { go(d < 5 ? -.7 : d > 8 ? .7 : 0, d < 8 ? 1 : .4); if (p.ptc <= .12) hit('atk'); return true; }
  if (p.pas.pact && d < 3.2 && p.pc < 2 && p.hp > p.max * .35 && r() < [.03, .08, .14][L]) { const k = p.cd1 > .4 ? 's1' : p.cd2 > .4 ? 's2' : ''; if (k && canOwe(p)) { hit(k); return true; } }
  return false;
}
