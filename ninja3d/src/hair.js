// Tóc của Triển (đen thẳng, mái lệch) và của Khánh (vuốt sóng ra sau, buộc bờm dài). Toạ độ thế giới lúc đứng dang tay.
import * as T from 'three';
const V = (x, y, z) => new T.Vector3(x, y, z), C = V(0, 1.728, -.006), R = V(.086, .1, .106);
// Một lọn: bản dẹt, gốc rộng, ngọn nhọn, bám theo đường cong
function lock(pts, w, th, col, G) {
  const c = new T.CatmullRomCurve3(pts), N = 7, b0 = G.pos.length / 3, up = V(), t = V(), s = V();
  for (let i = 0; i <= N; i++) { const k = i / N, p = c.getPoint(k); c.getTangent(k, t); up.copy(p).sub(C).normalize(); s.crossVectors(t, up).normalize(); up.crossVectors(s, t).normalize(); const f = k < .3 ? .72 + k * .93 : Math.max(0, 1 - ((k - .3) / .7) ** 1.7), W = w * f, H = th * (.35 + .65 * f) * (k === 1 ? .1 : 1);
    for (const [x, y, d] of [[-1, -.25, .55], [-.45, .75, .95], [0, 1, 1.16], [.45, .75, .95], [1, -.25, .55]]) { G.pos.push(p.x + s.x * W * x + up.x * H * y, p.y + s.y * W * x + up.y * H * y, p.z + s.z * W * x + up.z * H * y); const e = d * (.62 + .5 * k), m = G.tip ? k * k * .8 : 0, c2 = G.tip || col; G.col.push((col.r + (c2.r - col.r) * m) * e, (col.g + (c2.g - col.g) * m) * e, (col.b + (c2.b - col.b) * m) * e); G.up?.push(k); } }
  for (let i = 0; i < N; i++) for (let q = 0; q < 4; q++) { const a = b0 + i * 5 + q, b = a + 5; G.idx.push(a, a + 1, b, b, a + 1, b + 1); }
}
// Tóc Triển: đen thẳng, rẽ lệch, mái dài phủ một bên trán tới lông mày, hai bên phủ nửa tai, vài sợi vểnh ở xoáy
export function fringe(base = '#121013') {
  const G = { pos: [], col: [], idx: [] }, A = new T.Color(base); let sd = 31; const r = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * (sd / 2147483647); };
  // sf: điểm trên đầu tính từ xoáy; a là hướng rủ xuống (0 = trước mặt, dương = bên trái nhân vật), g đi từ 0 (xoáy) tới 1 (ngang tai), h là độ phồng
  const X0 = .012, Z0 = -.026, sf = (a, g, h) => { const t = g * 1.62, o = Math.sin(t), y = Math.cos(t); return V(C.x + X0 * (1 - g) + Math.sin(a) * o * (R.x + h), C.y + y * (R.y + h) - Math.max(0, g - 1) * .02, C.z + Z0 * (1 - Math.min(1, g)) + Math.cos(a) * o * (R.z + h)); };
  const fall = (a, g0, g1, h, w, da = 0, tip = 0, col = A) => { const p = []; for (let k = 0; k < 6; k++) { const q = k / 5, g = g0 + (g1 - g0) * q; p.push(sf(a + da * q, g, h * Math.sin(Math.min(1, .25 + q * .9) * 2.6) + .004 + tip * q * q)); } lock(p, w, .01, col, G); };
  for (let l = 0; l < 3; l++) { const n = [26, 24, 20][l], h = [.008, .017, .025][l]; for (let i = 0; i < n; i++) { const a = .62 + (i + l * .37) / n * (6.283 - 1.55), side = Math.abs(Math.sin(a)), back = Math.max(0, -Math.cos(a)), end = 1.02 + .3 * back + .04 * side - l * .1 + r(-.05, .04); fall(a + r(-.05, .05), l ? r(.02, .16) : .1, end, h, r(.015, .021) * (1 + .25 * back), r(-.1, .1), -.002 + r(0, .006)); } }
  // mái: rẽ lệch bên trái nhân vật. Bên kia đổ chéo, phủ trán xuống tới lông mày; bên này vuốt ngắn sang hông, hở một mảng trán. Lọn nào cũng ôm theo đầu
  const bang = (a0, a1, g1, h, w, g0 = .05) => { const p = []; for (let k = 0; k < 8; k++) { const q = k / 7, g = g0 + (g1 - g0) * q; p.push(sf(a0 + (a1 - a0) * Math.pow(q, .75), g, .007 + h * Math.sin(Math.PI * Math.min(1, .12 + q * .8)) + (q > .85 ? .003 : 0))); } lock(p, w, .0085, A, G); };
  for (let l = 0; l < 3; l++) for (let i = 0; i < 13; i++) { const k = i / 12; bang(.34 - .5 * k * k - l * .05, .1 - 1.2 * k + r(-.05, .05), .9 + .19 * Math.sin(Math.min(1, k * 1.3) * 1.5708) - l * .05 + r(-.03, .02), .011 + l * .006, r(.0135, .0185)); }
  for (let l = 0; l < 2; l++) for (let i = 0; i < 8; i++) { const k = i / 7; bang(.42 + .3 * k, .72 + .62 * k + r(-.04, .04), .74 + .3 * k - l * .08 + r(-.03, .03), .012 + l * .006, r(.0115, .015)); }
  bang(.36, .2, .86, .012, .004); bang(.36, .3, .78, .014, .0035); bang(.34, .08, .97, .013, .0045);
  // mấy sợi vểnh ở xoáy tóc
  for (const [x, z, h, w] of [[.03, -.02, .046, .0022], [-.03, .0, .038, .002], [.055, .01, .032, .0022], [-.008, -.03, .052, .0018], [.012, .012, .036, .0018], [-.05, -.03, .028, .002]]) lock([V(X0, 1.832, Z0), V(X0 + x * .3, 1.834 + h * .55, Z0 + z * .3), V(X0 + x * .8, 1.834 + h * .95, Z0 + z * .8), V(X0 + x * 1.4, 1.834 + h * .9, Z0 + z * 1.4)], w, .002, A, G);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(G.col, 3)); g.setIndex(G.idx); g.computeVertexNormals(); return g;
}
// Tóc Khánh: đỉnh vuốt sóng ra sau, bờm dài buộc cao, vài lọn đổ xuống một bên trán. Thuộc tính up (gốc 0, ngọn 1) để tóc trôi như dưới nước khi hoá xanh.
export function rise(base = '#2a1c16') {
  const G = { pos: [], col: [], idx: [], up: [] }, A = new T.Color(base); let sd = 23; const r = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * (sd / 2147483647); };
  const on = (a, e, k = 1) => V(C.x + Math.sin(a) * Math.cos(e) * R.x * k, C.y + Math.sin(e) * R.y * k, C.z + Math.cos(a) * Math.cos(e) * R.z * k), put = (a, e, da, de, len, lift, w) => { const p = []; for (let i = 0; i < 5; i++) { const k = i / 4, q = on(a + da * k, e + de * k, 1.0 + .05 * Math.min(1, k * 3) + lift * k * k); q.addScaledVector(V(Math.sin(a + da), .25, Math.cos(a + da)).normalize(), len * k * k); p.push(q); } lock(p, w, .011, A, G); };
  for (let i = 0; i < 15; i++) { const a = .95 + i / 14 * (6.283 - 1.9); put(a, 1.0, r(-.12, .12), -.85 - .25 * Math.sin((a - .95) / 4.4 * 3.14), .003, .02, .026); }
  for (let i = 0; i < 8; i++) for (const s of [1, -1]) put(s * (1.05 + i * .02), .3 + i * .1, s * r(.7, 1), r(-.05, .15), r(.004, .012), .05, r(.012, .018));
  for (let i = 0; i < 9; i++) put(3.1416 + (i - 4) * .27, r(.3, .5), r(-.1, .1), r(-.8, -.6), r(.008, .018), .04, r(.016, .022));
  // đỉnh: từng hàng lọn vuốt ngược ra sau, lượn sóng sát đầu
  for (let j = 0; j < 5; j++) for (let i = 0, n = [6, 7, 7, 6, 5][j]; i < n; i++) { const x = ((i - (n - 1) / 2) / (n - 1)) * 1.7 + r(-.07, .07), a = Math.atan2(x, .95 - j * .4), e = 1.42 - Math.hypot(x, .95 - j * .4) * .62, q = on(a, e, .98), l = r(.1, .135), h = r(.016, .03) * (1 - j * .1); lock([q, V(q.x * 1.02, q.y + h, q.z - l * .3), V(q.x * 1.0 + r(-.006, .006), q.y + h * .7, q.z - l * .68), V(q.x * .9 + r(-.01, .01), q.y - .012 - j * .006, q.z - l)], r(.018, .024), .012, A, G); }
  // bờm: buộc cao sau gáy rồi đổ dài xuống lưng, lượn như thân rồng
  for (let i = 0; i < 15; i++) { const k = i / 14 * 2 - 1, w = r(.8, 1.15), z = r(-.012, .012); lock([V(k * .022, 1.79, -.1), V(k * .036, 1.83 - Math.abs(k) * .012, -.15 + z), V(k * .05 * w, 1.77, -.205 + z), V(k * .062 * w + .012, 1.66, -.2 + z), V(k * .05 * w - .014, 1.53 + Math.abs(k) * .03, -.175 + z), V(k * .036 * w + .012, 1.4 + Math.abs(k) * .06 + r(-.02, .02), -.2 + z)], r(.013, .019), .01, A, G); }
  const bang = (x0, x1, y1, z1, w) => lock([V(x0 * .8, 1.824, .045), V(x0 + (x1 - x0) * .2, 1.838, .092), V(x0 + (x1 - x0) * .7, 1.8, .118), V(x1, y1, z1)], w, .01, A, G);
  bang(-.02, .03, 1.752, .118, .013); bang(-.012, .05, 1.744, .108, .014); bang(0, .07, 1.74, .088, .014); bang(-.03, .008, 1.765, .12, .012); bang(.02, .084, 1.735, .06, .014);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(G.col, 3)); g.setAttribute('up', new T.Float32BufferAttribute(G.up, 1)); g.setIndex(G.idx); g.computeVertexNormals(); return g;
}

const done = G => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(G.col, 3)); g.setIndex(G.idx); g.computeVertexNormals(); return g; }, seed = sd => (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * (sd / 2147483647); };
// Tóc Mộng: hai bên cạo sát (lộ lớp tóc ngắn bên dưới), phần đỉnh để dài, trắng bạc, rối, đổ ngược ra sau tới vai, vài lọn rủ trước trán
export function wild(base = '#e9edf6') {
  const G = { pos: [], col: [], idx: [], tip: new T.Color('#aab4d6') }, A = new T.Color(base), r = seed(77), top = (x, z, k = 1) => { const u = Math.min(.96, H2(x / R.x, z / R.z)); return V(C.x + x, C.y + Math.sqrt(1 - u * u) * R.y * k, C.z + z); }, H2 = (a, b) => Math.sqrt(a * a + b * b);
  for (let l = 0; l < 4; l++) for (let i = 0; i < 17; i++) { const k = i / 16 * 2 - 1, x = k * (.052 + l * .003) + r(-.006, .006), z = .05 - l * .035 + r(-.01, .01), s = k * r(.7, 1.25), q = top(x, z), up = r(.012, .06) * (1.15 - l * .14) * (1 - .62 * k * k), end = r(1.44, 1.6) + Math.abs(k) * .05 + (l < 1 ? .07 : 0), w = r(-.02, .02);
    lock([q, V(q.x * 1.25 + w * .4, 1.832 + up, -.05 - l * .01), V(s * .06 + w, 1.8 + up * .5, -.128 - r(0, .02)), V(s * .07 - w, 1.7 + r(-.02, .02), -.152 - r(0, .02)), V(s * .076 + w * 1.4, (1.7 + end) / 2 - .01, -.146 - r(0, .035)), V(s * .1 + r(-.045, .045), end, -.13 - r(0, .06))], r(.014, .023), .011, A, G); }
  for (let i = 0; i < 12; i++) { const k = i / 11 * 2 - 1, x = k * .046, q = top(x, .045), side = k < -.1 ? -1 : 1, long = i % 3 === 0; lock([q, V(x * 1.2 + side * .008, 1.842 + r(0, .014), .082), V(x * 1.16 + side * .008, 1.796 + r(-.008, .01), .103 - Math.abs(k) * .022), V(x * 1.12 + side * r(.006, .03), long ? r(1.7, 1.72) : r(1.74, 1.764), .098 - Math.abs(k) * .034)], r(.005, .0135), .006, A, G); } // mái lưa thưa, chừa hai mắt
  for (const s of [1, -1]) for (let i = 0; i < 1; i++) { const q = top(s * .05, .028 - i * .018); lock([q, V(s * .094, 1.822 - i * .004, .036 - i * .02), V(s * (.108 + i * .004), 1.74, .03 - i * .024), V(s * (.098 + r(-.006, .008)), r(1.585, 1.65), .026 - i * .026)], r(.006, .01), .006, A, G); }
  for (let i = 0; i < 9; i++) { const a = r(0, 6.28), q = top(r(-.03, .03), r(-.05, .03)); lock([q, V(q.x + Math.sin(a) * .02, q.y + .035, q.z - .01), V(q.x + Math.sin(a) * .05, q.y + r(.03, .06), q.z - .035)], .0035, .003, A, G); }
  return done(G);
}
// Tóc Long: đen ánh tím, dày, rẽ giữa, xoã dài qua lưng; hai lọn dài rủ trước vai
export function mane(base = '#0d0a14') {
  const G = { pos: [], col: [], idx: [], tip: new T.Color('#2c1378') }, A = new T.Color(base), r = seed(41), X0 = 0, Z0 = -.01, sf = (a, g, h) => { const t = g * 1.6, o = Math.sin(t), y = Math.cos(t); return V(C.x + X0 + Math.sin(a) * o * (R.x + h), C.y + y * (R.y + h), C.z + Z0 * (1 - Math.min(1, g)) + Math.cos(a) * o * (R.z + h)); };
  for (let l = 0; l < 3; l++) { const n = [30, 28, 22][l]; for (let i = 0; i < n; i++) { const a = .98 + (i + l * .4) / n * (6.283 - 1.96), back = Math.max(0, -Math.cos(a)), h = [.009, .02, .032][l], s = Math.sin(a), len = 1.5 - back * .32 + (1 - back) * .02 + l * .05 + r(-.05, .05), q = sf(a, .96, h + .006); lock([sf(a, .06, h), sf(a, .42, h + .006), q, V(q.x * (1.02 + back * .12) + r(-.008, .008), 1.6, q.z - .018 - back * .02), V(q.x * (1.0 + back * .35) + r(-.014, .014), (1.6 + len) / 2, q.z - .04 - back * .045), V(q.x * (.92 + back * .5) + r(-.02, .02), len, q.z - .035 - back * .06 + r(-.02, .02))], r(.012, .025) * (1 + .3 * back), r(.008, .014), A, G); void s; } }
  for (const s of [1, -1]) { for (let i = 0; i < 5; i++) { const k = i / 4; lock([V(s * .006, 1.834, .028 - k * .03), V(s * (.042 + k * .012), 1.838 + k * .004, .062 - k * .03), V(s * (.082 + k * .01), 1.782, .066 - k * .03), V(s * (.096 + k * .006), 1.7, .036 - k * .026), V(s * (.098 + r(-.004, .008)), 1.6 + r(-.02, .02), .05 - k * .03), V(s * (.108 + r(-.01, .014)), r(1.34, 1.44) + k * .06, .078 - k * .04)], r(.007, .011), .007, A, G); }
    lock([V(s * .004, 1.834, .035), V(s * .02, 1.842, .09), V(s * .056, 1.79, .106), V(s * .074, 1.715, .088), V(s * .078, 1.655, .078)], .005, .005, A, G); }
  return done(G);
}
// ----- Tóc của tám ninja đợt ba -----
const fresh = (base, tip) => [{ pos: [], col: [], idx: [], tip: tip ? new T.Color(tip) : null }, new T.Color(base)], onH = (a, e, k = 1) => V(C.x + Math.sin(a) * Math.cos(e) * R.x * k, C.y + Math.sin(e) * R.y * k, C.z + Math.cos(a) * Math.cos(e) * R.z * k);
// Multi Blue: hai bên cắt sát, đỉnh dài vuốt ngược lệch về một phía thành từng mảng nhọn như lưỡi sóng
export function spike(base = '#1c6cf0') {
  const [G, A] = fresh(base, '#8fd0ff'), r = seed(19);
  for (let j = 0; j < 6; j++) for (let i = 0, n = [6, 7, 7, 7, 6, 5][j]; i < n; i++) { const x = (i - (n - 1) / 2) / ((n - 1) / 2), a = Math.atan2(x * .95, .95 - j * .38), e = 1.45 - Math.hypot(x * .95, .95 - j * .38) * .72, q = onH(a, e, .98), l = r(.075, .115) * (1 - .18 * x * x) * (j > 3 ? .85 : 1), sx = .035 + x * .03, up = (j < 2 ? .062 : .046) * r(.85, 1.2); lock([q, V(q.x + sx * .25, q.y + up * .62, q.z - l * .16 + (j ? 0 : .012)), V(q.x + sx * .7, q.y + up, q.z - l * .52), V(q.x + sx * 1.25, q.y + up * (.7 + r(0, .5)), q.z - l * 1.05)], r(.02, .027), .014, A, G); }
  for (const s of [1, -1]) for (let i = 0; i < 7; i++) { const a = s * (1.0 + i * .27), q = onH(a, .5 - i * .02, 1.0); lock([q, onH(a + s * .12, .34, 1.05), onH(a + s * .3, .1 + r(-.05, .05), 1.045)], r(.013, .018), .007, A, G); }
  for (const [x, x1, y, z, w] of [[.0, -.034, 1.772, .118, .0125], [.018, -.008, 1.758, .121, .009], [-.02, -.062, 1.782, .1, .012], [.03, .034, 1.785, .116, .008]]) lock([onH(Math.atan2(x, .06), 1.05, 1), V(x * .7 + x1 * .3, 1.852, .1), V((x + x1) / 2, 1.828, .124), V(x1, y, z)], w, .009, A, G);
  return done(G);
}
// Tèo: đen, xù tứ phía như mới ngủ dậy, một bên bẹp vì nằm
export function messy(base = '#141110') {
  const [G, A] = fresh(base, '#3a302b'), r = seed(57);
  for (let i = 0; i < 170; i++) { const e = Math.asin(-.12 + 1.1 * ((i * .7549) % 1)), a = i * 2.399, f = Math.cos(a), low = e < .55; if (f > .55 && e < .72) continue; const flat = Math.sin(a) < -.4 && e < .9 ? .55 : 1, l = r(.045, .075) * flat, d = r(-.75, .75), q = onH(a, e, .97), m = onH(a + d * .28, e + r(-.12, .2), 1.0 + l * 5), t = onH(a + d * .6, e - (low ? .3 : r(-.1, .4)), 1.0 + l * 9.2 * r(.8, 1)); lock([q, onH(a + d * .1, e + .05, 1 + l * 2.6), m, t], r(.013, .021), .011, A, G); }
  for (let i = 0; i < 8; i++) { const x = (i - 3.5) * .017; lock([onH(x * 9, 1.0, .99), V(x * 1.1, 1.858, .098), V(x * 1.25 + r(-.01, .01), 1.822, .127), V(x * 1.35 + r(-.02, .02), r(1.752, 1.785), .118 - Math.abs(x) * .28)], r(.009, .014), .008, A, G); }
  lock([V(.01, 1.83, -.02), V(.02, 1.9, -.03), V(.05, 1.94, -.05), V(.085, 1.93, -.055)], .009, .006, A, G); lock([V(-.02, 1.83, -.03), V(-.03, 1.89, -.05), V(-.06, 1.915, -.075), V(-.09, 1.9, -.09)], .008, .006, A, G); return done(G);
}
// Mực: vuốt hết ra sau, búi cao, một suối tóc dài đổ xuống lưng, hai lọn mảnh bên thái dương
export function knot(base = '#0d0d10', f) { // f: đầu nữ, thấp hơn một chút; búi gọn trong mũ, không có suối tóc
  const [G, A] = fresh(base), r = seed(29), K = V(0, 1.848, -.035);
  for (let l = 0; l < 2; l++) for (let i = 0; i < 40; i++) { const a = (i + l * .5) / 40 * 6.283, fr = Math.cos(a), e = fr > .3 ? .62 + .12 * fr : fr > -.4 ? .12 : -.22, q = onH(a, e, 1.0 + l * .02), m = onH(a, (e + 1.45) / 2 + .1, 1.05 + l * .035); lock([q, onH(a, e + .22, 1.045 + l * .03), m, V(m.x * .4 + K.x * .6, 1.838, m.z * .4 + K.z * .6), K], .0155, .008, A, G); }
  if (!f) for (let i = 0; i < 16; i++) { const k = i / 15 * 2 - 1, z = r(-.014, .014); lock([V(k * .014, 1.865, -.05), V(k * .036, 1.885 - Math.abs(k) * .02, -.1 + z), V(k * .05, 1.8, -.155 + z), V(k * .052 + r(-.008, .008), 1.62, -.165 + z), V(k * .06 + r(-.012, .012), 1.42, -.185 + z), V(k * .04 + r(-.02, .02), 1.2 + Math.abs(k) * .09 + r(-.03, .03), -.18 + z)], r(.014, .02), .01, A, G); }
  for (const s of [1, -1]) lock([onH(s * .75, .72, 1.0), V(s * .078, 1.79, .062), V(s * .092, 1.7, .05), V(s * .086, 1.6, .046), V(s * .092, 1.51, .055)], .0055, .005, A, G); return f ? done(G).translate(0, -.042, 0) : done(G);
}
// Cù: tóc nâu ngắn, chỏm buộc dựng trên đỉnh, mái lởm chởm
export function tuft(base = '#5b3118') {
  const [G, A] = fresh(base, '#a05a24'), r = seed(63);
  for (let l = 0; l < 2; l++) for (let i = 0; i < 26; i++) { const a = .7 + (i + l * .4) / 26 * (6.283 - 1.4); lock([onH(a, 1.2, 1.0), onH(a + r(-.05, .05), .8, 1.06 + l * .03), onH(a + r(-.08, .08), .35, 1.075 + l * .03), onH(a + r(-.14, .14), -.02 - .3 * Math.max(0, -Math.cos(a)) + r(-.07, .07), 1.09 + l * .04 + r(0, .05))], r(.014, .02), .009, A, G); }
  for (let i = 0; i < 9; i++) { const x = (i - 4) * .0165, d = r(-.022, .022); lock([onH(x * 8, 1.15, 1), V(x * 1.1, 1.84 + r(-.004, .008), .09), V(x * 1.2 + d * .4, 1.808, .112), V(x * 1.28 + d, r(1.738, 1.782), .108 - Math.abs(x) * .3)], r(.007, .0145), .006, A, G); }
  for (let i = 0; i < 13; i++) { const a = i * 2.399, k = Math.sqrt((i + .5) / 13); lock([V(Math.sin(a) * .006, 1.835, -.045 + Math.cos(a) * .006), V(Math.sin(a) * .016 * k, 1.876, -.056 + Math.cos(a) * .014 * k), V(Math.sin(a) * .046 * k, 1.92 - .012 * k, -.066 + Math.cos(a) * .042 * k), V(Math.sin(a) * .085 * k, 1.94 - .05 * k * k + r(-.01, .01), -.075 + Math.cos(a) * .08 * k)], .0105, .008, A, G); }
  return done(G);
}
// Khe: muối tiêu, dài chấm vai, ướt bết thành từng lọn mảnh
export function wet(base = '#55575a') {
  const [G, B] = fresh(base), r = seed(71), Z0 = -.01, sf = (a, g, h) => { const t = g * 1.6, o = Math.sin(t), y = Math.cos(t); return V(C.x + Math.sin(a) * o * (R.x + h), C.y + y * (R.y + h), C.z + Z0 * (1 - Math.min(1, g)) + Math.cos(a) * o * (R.z + h)); };
  for (let l = 0; l < 3; l++) for (let i = 0; i < 27; i++) { const a = .72 + (i + l * .35) / 27 * (6.283 - 1.44), back = Math.max(0, -Math.cos(a)), h = [.005, .011, .017][l], A = B.clone().multiplyScalar(r(0, 1) > .62 ? r(1.6, 2.4) : r(.45, .8)), q = sf(a, .97, h), end = r(1.47, 1.545); lock([sf(a, .06, h), sf(a, .5, h + .003), q, V(q.x * 1.0 + r(-.006, .006), 1.63, q.z - .012 - back * .01), V(q.x * (1 + back * .1) + r(-.012, .012), (1.63 + end) / 2, q.z - .02 - back * .02), V(q.x * 1.06 + r(-.016, .016), end, q.z - .014 - back * .025)], r(.008, .017), .007, A, G); }
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) lock([V(s * .01, 1.834, .03), V(s * (.04 + i * .01), 1.828, .082 - i * .012), V(s * (.066 + i * .009), 1.755, .092 - i * .02), V(s * (.07 + i * .01 + r(-.006, .006)), r(1.63, 1.69), .082 - i * .02)], r(.005, .008), .005, B.clone().multiplyScalar(r(.6, 1.8)), G); return done(G);
}
// Dimond: two block. Hai bên và gáy cắt sát, phần trên để dài úp xuống tới ngang tai, mái rẽ lệch, trắng ánh xanh
export function block(base = '#eaf3fc') {
  const [G, B] = fresh(base, '#6fb6f2'), r = seed(83), Z0 = -.03, sf = (a, g, h) => { const t = g * 1.55, o = Math.sin(t), y = Math.cos(t); return V(C.x + Math.sin(a) * o * (R.x + h), C.y + y * (R.y + h), C.z + Z0 * (1 - Math.min(1, g)) + Math.cos(a) * o * (R.z + h)); };
  for (let l = 0; l < 3; l++) for (let i = 0, n = [25, 24, 22][l]; i < n; i++) { const a = .66 + (i + l * .37) / n * (6.283 - 1.32), back = Math.max(0, -Math.cos(a)), h = [.011, .021, .031][l], end = .99 + .12 * back - l * .07 + r(-.06, .05), d = r(-.09, .09), A = B.clone().multiplyScalar(r(.86, 1.06)), q = []; for (let k = 0; k < 6; k++) { const u = k / 5, g = .04 + (end - .04) * u; q.push(sf(a + d * u, g, .004 + h * Math.sin(Math.min(1, .2 + u) * 2.5) + (u > .9 ? r(.0, .007) : 0))); } lock(q, r(.015, .021), .0105, A, G); }
  const bang = (a0, a1, g1, h, w, k0 = 1) => { const q = []; for (let k = 0; k < 7; k++) { const u = k / 6; q.push(sf(a0 + (a1 - a0) * Math.pow(u, .8), .05 + (g1 - .05) * u, .006 + h * Math.sin(Math.PI * Math.min(1, .14 + u * .78)))); } lock(q, w, .0085, B.clone().multiplyScalar(k0), G); };
  for (let l = 0; l < 2; l++) for (let i = 0; i < 10; i++) { const k = i / 9; bang(.16 - .3 * k, -.02 - .86 * k + r(-.05, .05), 1.1 + .06 * Math.sin(k * 3.1) - l * .07 + r(-.06, .035), .019 + l * .008, r(.0115, .0175), r(.9, 1.05)); }
  for (let l = 0; l < 2; l++) for (let i = 0; i < 7; i++) { const k = i / 6; bang(.24 + .26 * k, .34 + .52 * k + r(-.04, .04), 1.02 + .06 * k - l * .07 + r(-.05, .03), .022 + l * .007, r(.0115, .016), r(.9, 1.05)); }
  bang(.18, .12, 1.13, .023, .0045); bang(.14, -.12, 1.19, .022, .005); bang(.2, .3, 1.1, .024, .004);
  for (const [x, z, h] of [[.03, -.03, .03], [-.026, -.01, .026], [.006, -.05, .034], [-.05, -.04, .022]]) lock([V(0, 1.83, -.034), V(x * .4, 1.832 + h * .7, -.034 + z * .4), V(x * 1.3, 1.832 + h, -.034 + z * 1.5)], .0032, .003, B, G);
  return done(G);
}
