// Bố cục nút trong trận: chỗ mặc định, chỗ người chơi tự dời, cỡ và độ mờ
// tên nút, chữ, cách mép phải, cách mép dưới (px), bề ngang
export const PAD = [['atk', 'Đánh', 0, 0, 88], ['jump', 'Nhảy', 98, 0, 62], ['dash', 'Lướt', 86, 70, 60], ['grd', 'Đỡ', 6, 98, 60], ['s1', '', 170, 0, 70], ['s2', '', 156, 76, 70], ['ult', '', 88, 142, 80], ['bst', 'Hoá thú', 2, 168, 68], ['sx', '', 232, 62, 58]];
export const SMIN = 60, SMAX = 160, OMAX = 80, TOP = 112; // cỡ tính bằng phần trăm; mờ nhất 80% để còn thấy nút; chừa dải trên cho thanh máu và số liên hoàn
const base = Object.fromEntries(PAD.map(([k, , x, y, w]) => [k, { x, y, w }])), num = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v))) : null;
export const fresh = () => ({ o: 0, b: {} });
// Đọc lại từ máy: chỗ nào hỏng thì bỏ chỗ đó, không làm mất nút nào
export function okPad(p) { const r = fresh(); if (!p || typeof p !== 'object') return r; r.o = num(p.o, 0, OMAX) ?? 0; for (const k in base) { const v = p.b?.[k]; if (!Array.isArray(v)) continue; const x = num(v[0], 0, 4000), y = num(v[1], 0, 4000), s = num(v[2], SMIN, SMAX); if (x !== null && y !== null && s !== null) r.b[k] = [x, y, s]; } return r; }
export const at = (P, k) => { const b = base[k], v = P.b[k]; return { x: v ? v[0] : b.x, y: v ? v[1] : b.y, s: v ? v[2] : 100, w: b.w * (v ? v[2] : 100) / 100 }; };
// box: vùng được đặt nút, tính từ góc dưới bên phải
export function put(P, k, x, y, s, box) { s = num(s, SMIN, SMAX); const w = base[k].w * s / 100; x = num(x, 0, Math.max(0, box.w - w)); y = num(y, 0, Math.max(0, box.h - w)); const b = base[k]; if (x === b.x && y === b.y && s === 100) delete P.b[k]; else P.b[k] = [x, y, s]; }
// Đổi cỡ một nút: nở đều quanh tâm nút
export function grow(P, k, s, box) { const a = at(P, k), w = base[k].w * num(s, SMIN, SMAX) / 100, d = (w - a.w) / 2; put(P, k, a.x - d, a.y - d, s, box); }
// Đổi cỡ cả bộ: khoảng cách giữa các nút nở theo, nên không nút nào đè nút nào thêm. from là bố cục lúc bắt đầu bấm
export function growAll(P, from, r, box) { for (const k in base) { const a = at(from, k); put(P, k, a.x * r, a.y * r, a.s * r, box); } }
export const mean = P => Math.round(PAD.reduce((t, [k]) => t + at(P, k).s, 0) / PAD.length);
export function clash(P, box) { const l = PAD.map(([k]) => { const a = at(P, k), x = Math.min(a.x, Math.max(0, box.w - a.w)), y = Math.min(a.y, Math.max(0, box.h - a.w)); return [k, x + a.w / 2, y + a.w / 2, a.w / 2]; }), o = new Set(); l.forEach((a, i) => l.slice(i + 1).forEach(b => { if (Math.hypot(a[1] - b[1], a[2] - b[2]) < a[3] + b[3] - 5) { o.add(a[0]); o.add(b[0]); } })); return o; }
export const css = (P, k) => { const a = at(P, k); return `--x:${a.x}px;--y:${a.y}px;--w:${base[k].w}px;--k:${a.s / 100}`; };
export const label = k => ({ s1: 'Chiêu 1', s2: 'Chiêu 2', ult: 'Tuyệt kỹ', sx: 'Bí thuật' })[k] || PAD.find(p => p[0] === k)?.[1] || '';
