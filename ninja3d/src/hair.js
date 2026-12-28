// Tóc của Chớp: từng lọn cong, vuốt ngược hai bên, mái rủ lệch một bên, có một lọn vàng. Toạ độ thế giới lúc đứng dang tay.
import * as T from 'three';
const V = (x, y, z) => new T.Vector3(x, y, z), C = V(0, 1.728, -.006), R = V(.086, .1, .106);
// Một lọn: bản dẹt, gốc rộng, ngọn nhọn, bám theo đường cong
function lock(pts, w, th, col, G) {
  const c = new T.CatmullRomCurve3(pts), N = 7, b0 = G.pos.length / 3, up = V(), t = V(), s = V();
  for (let i = 0; i <= N; i++) { const k = i / N, p = c.getPoint(k); c.getTangent(k, t); up.copy(p).sub(C).normalize(); s.crossVectors(t, up).normalize(); up.crossVectors(s, t).normalize(); const f = k < .3 ? .72 + k * .93 : Math.max(0, 1 - ((k - .3) / .7) ** 1.7), W = w * f, H = th * (.35 + .65 * f) * (k === 1 ? .1 : 1);
    for (const [x, y, d] of [[-1, -.25, .55], [-.45, .75, .95], [0, 1, 1.16], [.45, .75, .95], [1, -.25, .55]]) { G.pos.push(p.x + s.x * W * x + up.x * H * y, p.y + s.y * W * x + up.y * H * y, p.z + s.z * W * x + up.z * H * y); const e = d * (.62 + .5 * k); G.col.push(col.r * e, col.g * e, col.b * e); } }
  for (let i = 0; i < N; i++) for (let q = 0; q < 4; q++) { const a = b0 + i * 5 + q, b = a + 5; G.idx.push(a, a + 1, b, b, a + 1, b + 1); }
}
export function swept(base = '#1d1c33', streak = '#ffc53a') {
  const G = { pos: [], col: [], idx: [] }, A = new T.Color(base), S = new T.Color(streak); let sd = 11; const r = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * (sd / 2147483647); };
  // điểm trên hộp sọ: a là góc quanh đầu (0 = trước mặt, dương = bên trái nhân vật), e là độ cao
  const on = (a, e, k = 1) => V(C.x + Math.sin(a) * Math.cos(e) * R.x * k, C.y + Math.sin(e) * R.y * k, C.z + Math.cos(a) * Math.cos(e) * R.z * k), put = (a, e, da, de, len, lift, w, col = A, droop = 0) => { const p = []; for (let i = 0; i < 5; i++) { const k = i / 4, q = on(a + da * k, e + de * k, 1.0 + .06 * Math.min(1, k * 3) + lift * k * k); q.addScaledVector(V(Math.sin(a + da), .25, Math.cos(a + da)).normalize(), len * k * k); q.y -= droop * k * k; p.push(q); } lock(p, w, .011, col, G); };
  // lớp dưới phủ da đầu: từ xoáy toả xuống gáy và hai bên
  for (let i = 0; i < 15; i++) { const a = .95 + i / 14 * (6.283 - 1.9); put(a, 1.0, r(-.12, .12), -1.0 - .35 * Math.sin((a - .95) / 4.4 * 3.14), .004, .03, .026, A, .008); }
  // hai bên vuốt ra sau, ngọn hơi vểnh
  for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const e = .25 + i * .105; put(s * (1.05 + i * .02), e, s * r(.95, 1.25), r(-.12, .12), r(.012, .03), .08, r(.014, .02)); }
  // đỉnh đầu: chải từ trước ra sau, bồng và hơi rối; một lọn vàng nằm lệch
  const top = (x, z0, z1, h, w, col, dx) => { const p = []; for (let j = 0; j < 5; j++) { const k = j / 4, z = z0 + (z1 - z0) * k, X = x + dx * k * k, y = Math.sqrt(Math.max(0, 1 - (z / R.z) ** 2 * .82 - (X * .74) ** 2)) * R.y; p.push(V(X * R.x * .86, C.y + y + .008 + h * Math.sin(Math.min(1, .16 + k * 1.15) * 3.1) * (1 - Math.abs(x) * .4) + (j === 4 ? r(.004, .03) : 0), C.z + z - (j === 4 ? r(0, .03) : 0))); } lock(p, w, .013, col, G); };
  for (let i = 0; i < 12; i++) { const x = (i - 5.5) / 5.5; top(x + r(-.05, .05), r(.055, .085), r(-.13, -.07), r(.026, .046), r(.014, .021), A, r(-.3, .3)); } for (let i = 0; i < 9; i++) top(r(-.75, .75), r(.0, .05), r(-.12, -.05), r(.04, .058), r(.01, .015), A, r(-.45, .45)); top(.42, .08, -.09, .05, .0085, S, .12);
  // gáy: các lọn tỉa, ngọn hất nhẹ
  for (let i = 0; i < 9; i++) { const a = 3.1416 + (i - 4) * .27; put(a, r(.25, .5), r(-.1, .1), r(-1.0, -.8), r(.018, .036), .06, r(.016, .022), A, .012); }
  // mái: rẽ lệch, lọn dài rủ qua một bên trán, chừa hai mắt
  const bang = (x0, x1, y1, z1, w, col = A) => lock([V(x0 * .8, 1.826, .035), V(x0 + (x1 - x0) * .2, 1.834, .082), V(x0 + (x1 - x0) * .7, 1.785, .119), V(x1, y1, z1)], w, .01, col, G);
  bang(.03, -.024, 1.722, .12, .015); bang(.022, -.046, 1.708, .109, .017); bang(.012, -.066, 1.694, .09, .018); bang(-.004, -.083, 1.672, .062, .016); bang(-.03, -.09, 1.7, .036, .017); bang(.034, -.006, 1.733, .122, .0085, S); bang(.036, .034, 1.742, .114, .014); bang(.044, .058, 1.724, .098, .015); bang(.052, .078, 1.7, .07, .016); bang(.058, .088, 1.69, .04, .016); bang(.03, .014, 1.75, .121, .011);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(G.pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(G.col, 3)); g.setIndex(G.idx); g.computeVertexNormals(); return g;
}
