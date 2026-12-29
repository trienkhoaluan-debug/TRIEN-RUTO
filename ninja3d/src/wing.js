// Hai linh thú có cánh, tự tạc bằng hàm khoảng cách: Dơi Trầm của Mộng (đeo vầng trăng khuyết, khói trầm quấn quanh) và Hắc Thiên Long Vương của Long. Không theo nhân vật có sẵn nào.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { skinOf, sm, cap } from './fox.js';
const PI = Math.PI, H = Math.hypot, V = (x, y, z) => new T.Vector3(x, y, z), el = (x, y, z, a, b, c) => (H(x / a, y / b, z / c) - 1) * Math.min(a, b, c);
export const merge = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const n in q.attributes) if (!['position', 'normal'].includes(n)) q.deleteAttribute(n); return q; }));
// Ống thuôn: bán kính đi từ r0 tới r1 theo đường cong
export function taper(P, r0, r1, n = 16, m = 8, w = null) { const c = new T.CatmullRomCurve3(P.map(q => (Array.isArray(q) ? V(...q) : q))), g = new T.TubeGeometry(c, n, 1, m), a = g.attributes.position; for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), k = i / n, f = w ? w(k) : r0 + (r1 - r0) * k; for (let j = 0; j <= m; j++) { const o = i * (m + 1) + j; a.setXYZ(o, q.x + (a.getX(o) - q.x) * f, q.y + (a.getY(o) - q.y) * f, q.z + (a.getZ(o) - q.z) * f); } } g.computeVertexNormals(); return g; }
// Cánh màng: arm là vai, khuỷu, cổ tay; tips là các đầu ngón; mép màng võng giữa hai ngón, gốc màng dính vào sườn
export function wing(s, arm, tips, root, r = .05, sag = .24) {
  const o = [], M = p => V(p[0] * s, p[1], p[2]), W = M(arm[2]), L = tips.map(M), bow = (a, b, k, e = .1) => { const p = a.clone().lerp(b, k); p.y += Math.sin(k * PI) * a.distanceTo(b) * e; p.z += Math.sin(k * PI) * .07; return p; };
  o.push(taper(arm.map(M), r, r * .72, 14, 8)); L.forEach((t, i) => o.push(taper([0, .33, .66, 1].map(k => bow(W, t, k)), r * .55, r * .1, 12, 6))); o.push(new T.ConeGeometry(r * .75, r * 4.6, 7).rotateZ(-s * .5).rotateX(.35).translate(W.x, W.y + r * 2, W.z + r)); // vuốt ở cổ tay
  const P = [], N = 7, K = 9, sheet = (A, B) => { const q = []; for (let i = 0; i <= N; i++) { const u = i / N, row = []; for (let j = 0; j <= K; j++) { const v = j / K, a = A(v), b = B(v), p = a.clone().lerp(b, u), e = Math.sin(u * PI) * v; p.lerp(A(0), e * sag * v); p.z -= Math.sin(u * PI) * Math.sin(v * PI * .8) * .1; row.push(p); } q.push(row); } for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) for (const [a, b] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) P.push(q[a][b].x, q[a][b].y, q[a][b].z); };
  for (let i = 0; i < L.length - 1; i++) sheet(v => bow(W, L[i], v), v => bow(W, L[i + 1], v));
  const E = M(arm[1]), S = M(arm[0]), R0 = M(root), last = L[L.length - 1]; sheet(v => bow(W, last, v), v => (v < .5 ? W.clone().lerp(E, v * 2) : E.clone().lerp(R0, v * 2 - 1))); { const q = [S, E, R0]; P.push(...q.flatMap(p => [p.x, p.y, p.z])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); { const n = g.attributes.normal, a = g.attributes.position; for (let i = 0; i < n.count; i++) if (n.getZ(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); void a; } o.push(g); return o;
}
function batBody(X, y, z) {
  const x = Math.abs(X); let d = el(x, y + .02, z, .27, .36, .23); d = sm(d, el(x, y + .34, z + .02, .17, .24, .16), .14); d = sm(d, el(x - .12, y - .14, z - .06, .15, .15, .15), .1);
  d = sm(d, el(x, y - .5, z - .1, .21, .19, .2), .1); d = sm(d, el(x - .1, y - .43, z - .2, .09, .08, .09), .06); d = sm(d, cap(x, y, z, 0, .47, .22, 0, .43, .37, .085, .055), .05); d = sm(d, cap(x, y, z, 0, .39, .2, 0, .33, .31, .05, .03), .03); d = sm(d, cap(x, y, z, 0, .5, .35, 0, .57, .38, .03, .008), .03); // mũi lá
  const e = cap((x - .03) * 1, y, z * 1.5 - .1, .11, .6, 0, .26, 1.16, -.06, .125, .006) * .72, i = cap(x - .03, y, z * 1.4 - .2, .12, .62, 0, .25, 1.06, -.02, .078, .003) * .74; d = sm(d, Math.max(e, -i), .05);
  d = sm(d, cap(x, y, z, .1, -.5, .04, .13, -.72, .12, .045, .025), .05); return Math.max(d, -el((x - .1) * .9 + (y - .53) * .5, (y - .53) * .87 - (x - .1) * .5, z - .29, .055, .02, .06));
}
export function batSpirit() {
  const o = [skinOf(batBody, [-.55, -.9, -.45], [.55, 1.3, .55], .04)]; for (const s of [1, -1]) { o.push(...wing(s, [[.2, .16, -.02], [.78, .72, -.2], [1.12, 1.16, -.16]], [[1.95, 1.62, -.34], [2.3, .7, -.42], [1.98, -.1, -.4], [1.3, -.62, -.32], [.7, -.72, -.22]], [.16, -.34, -.08], .05)); o.push(new T.ConeGeometry(.017, .1, 5).rotateX(PI).translate(s * .032, .345, .37)); for (const k of [-1, 0, 1]) o.push(new T.ConeGeometry(.016, .13, 5).rotateX(PI - .4).translate(s * .13 + k * .035, -.78, .15)); }
  for (let r = 0; r < 3; r++) for (let i = -3; i <= 3; i++) o.push(new T.ConeGeometry(.045, .24, 5).rotateX(PI - .5).rotateZ(i * .12).translate(i * .062, .26 - r * .11, .16 + r * .02 - Math.abs(i) * .025)); // lông cổ
  { const a = [], n = 28, q = k => { const b = -.95 + 1.9 * k; return [Math.sin(b) * 1.26, -Math.cos(b) * 1.26 + .62, -.48]; }; for (let i = 0; i <= n; i++) a.push(q(i / n)); o.push(taper(a, 0, 0, 40, 8, k => .012 + .085 * Math.sin(PI * k) ** .8)); } // vầng trăng khuyết sau lưng
  return merge(o).translate(0, .02, 0);
}
function drakeBody(X, y, z) {
  const x = Math.abs(X); let d = el(x, y + .02, z + .06, .31, .38, .29); d = sm(d, cap(x, y, z, 0, -.3, -.08, 0, -.72, -.16, .25, .2), .14); d = sm(d, cap(x, y, z, 0, .22, .02, 0, .66, -.02, .19, .125), .12); d = sm(d, cap(x, y, z, 0, .66, -.02, 0, .98, .14, .125, .105), .08);
  d = sm(d, el(x, y - 1.04, z - .26, .135, .115, .18), .07); d = sm(d, cap(x, y, z, 0, 1.04, .36, 0, .985, .68, .092, .05), .06); d = sm(d, el(x - .045, y - 1.015, z - .69, .032, .03, .035), .025); d = sm(d, cap(x, y, z, .05, 1.13, .2, .085, 1.12, .42, .045, .022), .035); // gờ mày
  d = sm(d, cap(x, y, z, 0, .93, .26, 0, .83, .56, .06, .03), .03); d = sm(d, el(x - .3, y + .66, z + .1, .14, .25, .2), .08); d = sm(d, cap(x, y, z, .33, -.8, -.02, .34, -1.02, -.16, .085, .05), .05); d = sm(d, cap(x, y, z, .34, -1.02, -.16, .36, -1.12, .12, .05, .06), .04);
  d = sm(d, cap(x, y, z, .27, .12, .1, .46, -.12, .2, .1, .065), .07); d = sm(d, cap(x, y, z, .46, -.12, .2, .4, -.22, .46, .062, .045), .04); return Math.max(d, -el((x - .1) * .9 + (y - 1.075) * .3, (y - 1.075) * .95 - (x - .1) * .3, z - .37, .045, .02, .055));
}
export function drake() { // hắc long đứng thẳng, cánh dang, đuôi quấn sang bên
  const o = [skinOf(drakeBody, [-.62, -1.24, -.5], [.62, 1.26, .86], .04), taper([[0, -.62, -.2], [-.1, -.98, -.42], [-.55, -1.2, -.5], [-1.05, -1.08, -.32], [-1.3, -.72, -.1], [-1.18, -.4, .05]], .2, .015, 30, 9)], cone = (r, h, x, y, z, d) => o.push(new T.ConeGeometry(r, h, 6).translate(0, h * .4, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V(...d).normalize())).translate(x, y, z));
  for (const s of [1, -1]) {
    o.push(...wing(s, [[.2, .2, -.2], [.86, .92, -.42], [1.24, 1.5, -.34]], [[2.35, 1.86, -.6], [2.62, .82, -.66], [2.22, -.12, -.6], [1.42, -.72, -.46]], [.2, -.42, -.24], .062, .26));
    o.push(taper([[s * .075, 1.12, .16], [s * .15, 1.3, .02], [s * .2, 1.44, -.2], [s * .13, 1.64, -.36]], .048, .006, 14, 7), taper([[s * .1, 1.04, .1], [s * .22, 1.08, -.06], [s * .3, 1.2, -.2]], .03, .005, 10, 6), taper([[s * .07, .97, .2], [s * .17, .9, .04], [s * .24, .94, -.1]], .024, .004, 8, 6));
    for (const k of [-1, 0, 1]) { cone(.024, .13, s * .4 + k * .045, -.24, .5, [k * .2, -.7, 1]); cone(.028, .13, s * .36 + k * .06, -1.16, .2, [k * .2, -.3, 1]); } for (let i = 0; i < 4; i++) { cone(.012, .06, s * (.062 - i * .008), .95, .5 + i * .05, [0, -1, .1]); cone(.01, .05, s * (.046 - i * .006), .885, .42 + i * .045, [0, 1, .1]); } cone(.07, .2, s * .3, .28, -.06, [s * .7, 1, -.4]);
  }
  for (let i = 0; i < 13; i++) { const k = i / 12, y = 1.0 - k * 1.6, z = k < .35 ? -.0 - k * .4 : -.16 - k * .22; cone(.045, .15 + .1 * Math.sin(PI * k), 0, y, z - .05, [0, .55, -1]); } return merge(o).scale(.95, .95, .95).translate(0, -.02, 0);
}
// Bóng rồng lao tới: đầu rồng và thân thuôn uốn lượn, mặt nhìn +Z
export function wyrm() {
  const head = (X, y, z) => { const x = Math.abs(X); let d = el(x, y, z, .15, .13, .22); d = sm(d, cap(x, y, z, 0, .02, .12, 0, -.03, .46, .1, .055), .07); d = sm(d, cap(x, y, z, .05, .09, -.05, .09, .09, .18, .045, .02), .04); d = sm(d, cap(x, y, z, 0, -.1, .02, 0, -.2, .34, .06, .03), .03); return Math.max(d, -el(x - .1, y - .045, z - .13, .04, .018, .05)); }, o = [skinOf(head, [-.3, -.36, -.34], [.3, .3, .62], .035), taper([[0, 0, -.1], [.12, .1, -.55], [-.1, -.02, -1.1], [.14, .06, -1.7], [0, 0, -2.4]], 0, 0, 34, 9, k => .15 * (1 - k) ** .8 * (1 + .1 * Math.sin(k * 40)) + .004)];
  for (const s of [1, -1]) { o.push(taper([[s * .07, .1, -.05], [s * .15, .22, -.22], [s * .13, .34, -.46]], .034, .004, 10, 6)); for (let i = 0; i < 4; i++) { const f = new T.BufferGeometry(), z = -.35 - i * .14, l = .75 - i * .1; f.setAttribute('position', new T.Float32BufferAttribute([s * .1, .06, z, s * (.1 + l), .3 - i * .05, z - .5, s * .1, .02, z - .2], 3)); f.computeVertexNormals(); o.push(f); } }
  for (let i = 0; i < 10; i++) o.push(new T.ConeGeometry(.032, .16, 5).rotateX(-.9).translate(Math.sin(i * 1.1) * .05, .15 - i * .008, -.25 - i * .17)); return merge(o);
}
// Dơi nhỏ bay thành bầy: thân tròn, tai nhọn, hai cánh màng nằm ngang; màu ở đỉnh: đen, gân đỏ, mắt đỏ
export function batGeo() {
  const L = [], put = (g, c) => { const q = g.index ? g.toNonIndexed() : g; for (const n in q.attributes) if (!['position', 'normal'].includes(n)) q.deleteAttribute(n); const a = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set(c, i); q.setAttribute('color', new T.BufferAttribute(a, 3)); L.push(q); }, K = [.012, .006, .012], B = [.62, .03, .06];
  put(new T.SphereGeometry(.085, 8, 6).scale(1, .95, 1.5), K); put(new T.SphereGeometry(.07, 8, 6).translate(0, .035, .14), K); for (const s of [1, -1]) { put(new T.ConeGeometry(.03, .12, 4).rotateZ(-s * .3).translate(s * .045, .12, .13), K); put(new T.SphereGeometry(.014, 5, 4).translate(s * .032, .05, .198), [6, .5, .35]);
    const S = [s * .06, .02, .06], W = [s * .36, .03, .2], T3 = [[.86, 0, .1], [.8, 0, -.18], [.52, 0, -.3], [.22, 0, -.26]].map(p => [p[0] * s, p[1], p[2]]), R0 = [s * .05, 0, -.12], tri = (a, b, c, col) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); put(g, col); }, mid = (a, b) => [(a[0] + b[0]) / 2 * .86 + W[0] * .14, 0, (a[2] + b[2]) / 2 * .72 + W[2] * .28], M = [.03, .006, .014];
    tri(S, W, R0, M); for (let i = 0; i < 3; i++) { const m = mid(T3[i], T3[i + 1]); tri(W, T3[i], m, M); tri(W, m, T3[i + 1], M); } tri(W, T3[3], R0, M); const bone = (a, b, w) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = H(dx, dz) || 1, nx = -dz / l * w, nz = dx / l * w; const y = .008; tri([a[0] + nx, a[1] + y, a[2] + nz], [a[0] - nx, a[1] + y, a[2] - nz], [b[0], b[1] + y, b[2]], B); }; bone(S, W, .014); T3.forEach(t => bone(W, t, .009)); }
  return mergeGeometries(L);
}
