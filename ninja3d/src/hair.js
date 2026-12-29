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
