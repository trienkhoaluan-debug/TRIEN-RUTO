// Tóc của Chớp (đen thẳng, mái lệch) và của Khánh (vuốt sóng ra sau, buộc bờm dài). Toạ độ thế giới lúc đứng dang tay.
import * as T from 'three';
const V = (x, y, z) => new T.Vector3(x, y, z), C = V(0, 1.728, -.006), R = V(.086, .1, .106);
// Một lọn: bản dẹt, gốc rộng, ngọn nhọn, bám theo đường cong
function lock(pts, w, th, col, G) {
  const c = new T.CatmullRomCurve3(pts), N = 7, b0 = G.pos.length / 3, up = V(), t = V(), s = V();
  for (let i = 0; i <= N; i++) { const k = i / N, p = c.getPoint(k); c.getTangent(k, t); up.copy(p).sub(C).normalize(); s.crossVectors(t, up).normalize(); up.crossVectors(s, t).normalize(); const f = k < .3 ? .72 + k * .93 : Math.max(0, 1 - ((k - .3) / .7) ** 1.7), W = w * f, H = th * (.35 + .65 * f) * (k === 1 ? .1 : 1);
    for (const [x, y, d] of [[-1, -.25, .55], [-.45, .75, .95], [0, 1, 1.16], [.45, .75, .95], [1, -.25, .55]]) { G.pos.push(p.x + s.x * W * x + up.x * H * y, p.y + s.y * W * x + up.y * H * y, p.z + s.z * W * x + up.z * H * y); const e = d * (.62 + .5 * k); G.col.push(col.r * e, col.g * e, col.b * e); G.up?.push(k); } }
  for (let i = 0; i < N; i++) for (let q = 0; q < 4; q++) { const a = b0 + i * 5 + q, b = a + 5; G.idx.push(a, a + 1, b, b, a + 1, b + 1); }
}
// Tóc Chớp: đen thẳng, rẽ lệch, mái dài phủ một bên trán tới lông mày, hai bên phủ nửa tai, vài sợi vểnh ở xoáy
export function fringe(base = '#121013') {
  const G = { pos: [], col: [], idx: [] }, A = new T.Color(base); let sd = 31; const r = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * (sd / 2147483647); };
  // sf: điểm trên đầu tính từ xoáy; a là hướng rủ xuống (0 = trước mặt, dương = bên trái nhân vật), g đi từ 0 (xoáy) tới 1 (ngang tai), h là độ phồng
  const X0 = .012, Z0 = -.026, sf = (a, g, h) => { const t = g * 1.62, o = Math.sin(t), y = Math.cos(t); return V(C.x + X0 * (1 - g) + Math.sin(a) * o * (R.x + h), C.y + y * (R.y + h) - Math.max(0, g - 1) * .02, C.z + Z0 * (1 - Math.min(1, g)) + Math.cos(a) * o * (R.z + h)); };
  const fall = (a, g0, g1, h, w, da = 0, tip = 0, col = A) => { const p = []; for (let k = 0; k < 6; k++) { const q = k / 5, g = g0 + (g1 - g0) * q; p.push(sf(a + da * q, g, h * Math.sin(Math.min(1, .25 + q * .9) * 2.6) + .004 + tip * q * q)); } lock(p, w, .01, col, G); };
  for (let l = 0; l < 3; l++) { const n = [26, 24, 20][l], h = [.008, .017, .025][l]; for (let i = 0; i < n; i++) { const a = .62 + (i + l * .37) / n * (6.283 - 1.55), side = Math.abs(Math.sin(a)), back = Math.max(0, -Math.cos(a)), end = 1.02 + .3 * back + .04 * side - l * .1 + r(-.05, .04); fall(a + r(-.05, .05), l ? r(.02, .16) : .1, end, h, r(.015, .021) * (1 + .25 * back), r(-.1, .1), -.002 + r(0, .006)); } }
  // mái: từ đường rẽ bên trái nhân vật vuốt chéo qua trán, càng về bên kia càng dài
  const bang = (x0, x1, y1, z1, h, w) => lock([V(x0 - .004, 1.832 + h * .3, -.012), V(x0 + (x1 - x0) * .12, 1.841 + h, .042), V(x0 + (x1 - x0) * .42, 1.829 + h, .09), V(x0 + (x1 - x0) * .8, 1.794 + h * .5, z1 + .008), V(x1, y1, z1)], w, .01, A, G);
  for (let l = 0; l < 2; l++) for (let i = 0; i < 9; i++) { const k = i / 8, x1 = .012 - .1 * k + r(-.004, .004); bang(.03 - .03 * k, x1, 1.764 - .012 * Math.sin(k * 3.1) - (l ? 0 : .003) + r(-.005, .005), .122 - .075 * k * k - (l ? 0 : .006), l * .008, r(.0125, .017)); }
  bang(.026, .032, 1.772, .113, .004, .0055); bang(.03, .022, 1.768, .118, .006, .005);
  for (let i = 0; i < 6; i++) { const k = i / 5; bang(.036, .052 + .037 * k, 1.79 - .035 * k + r(-.004, .004), .098 - .055 * k, .004 + .003 * (i % 2), r(.012, .015)); }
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
