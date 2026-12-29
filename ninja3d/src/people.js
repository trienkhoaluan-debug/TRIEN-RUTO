// Chín ninja 3D: dáng, quần áo, tóc, vũ khí và giáp đang mặc, cộng bộ chuyển động.
import * as T from 'three'; import { pack as bagOf } from './trio.js'; import { H, view, mesh, buffer, img } from './pack.js'; import { fringe, rise } from './hair.js'; import { mask } from './fox.js'; import { visage } from './tailor.js'; import { body, shell, skirt, shoes, rigid, join, pack } from './tailor.js';
const J = n => H.joints.indexOf(n), V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lerp = (a, b, k) => a + (b - a) * k, st = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// top: áo chính, trim: viền, pant: quần, skin: màu da, hair: [kiểu, màu], sleeve: tay áo tới đâu (m tính từ giữa thân)
export const LOOK = {
  trien: { sex: 'm', top: '#1f5a43', trim: '#e8b23a', pant: '#1b2723', wrap: '#d9cdb4', skin: '#ffe3cd', hair: ['parted', '#17120f'], sleeve: .27, coat: { y1: .74, open: .7, c: '#1f5a43' }, scarf: '#e8b23a', back: 'drum' },
  khang: { sex: 'm', top: '#31425a', trim: '#8fd3f0', pant: '#1c2532', wrap: '#2a3546', skin: '#ffe9da', hair: ['parted', '#c9d6e2'], sleeve: .74, wide: 1, coat: { y1: .3, open: .55, c: '#31425a' }, mask: '#1a222e', scarf: '#8fd3f0' },
  mua: { sex: 'f', top: '#323a78', trim: '#ff7d5c', pant: '#23264b', wrap: '#e9e2d6', skin: '#fff0e4', hair: ['buns', '#2a1a1c'], sleeve: .6, wide: 1, coat: { y1: .6, open: .8, c: '#ff7d5c' }, back: 'umbrella' },
  bao: { sex: 'b', top: '#7a2e22', trim: '#f0a24a', pant: '#33201b', wrap: '#caa97c', skin: '#e8c3a4', hair: ['buzz', '#14100e'], beard: '#14100e', sleeve: .3, bulk: 1.13, coat: { y1: .66, open: .6, c: '#7a2e22' }, back: 'bell' },
  kha: { sex: 'f', top: '#5a1f42', trim: '#ff8fc0', pant: '#2c1224', wrap: '#f3e6ee', skin: '#fff2ea', hair: ['long', '#3c1530'], sleeve: .5, wide: 1, coat: { y1: .52, open: 1, c: '#ff8fc0' }, mask: '#2c1224', scarf: '#ff8fc0' },
  than: { sex: 'm', top: '#3a1613', trim: '#ff8a2b', pant: '#1d1210', wrap: '#5a2b1c', skin: '#eac8ab', hair: ['buzz', '#0e0a09'], sleeve: .72, wide: 1, hat: 1, coat: { y1: .42, open: .5, c: '#8f1f16' }, mask: '#1d1210', scarf: '#c8321e' },
  chop: { sex: 's', street: 1, top: '#17171a', panel: '#6d655f', line: '#efece4', trim: '#efece4', pant: '#706f71', skin: '#ffeadb', hair: ['fringe', '#121013'], sleeve: .43, shoe: '#17171a', print: 'TRIỂN', alt: { top: '#e9e5db', panel: '#7e8894', line: '#1b1c20', pant: '#3c414c', print: '#1b1c20' } }, // đồ dạo phố: áo phông rộng, quần túi hộp
  thach: { sex: 'm', top: '#3c4a45', trim: '#2fe0a8', pant: '#1c2524', wrap: '#9a9482', skin: '#d6a47c', hair: ['buzz', '#5a5a58'], beard: '#5a5a58', sleeve: .33, coat: { y1: .34, open: .6, c: '#26312e' }, back: 'tablet' },
  dieu: { sex: 'm', top: '#e8efe6', trim: '#1fb598', pant: '#1f3d3a', wrap: '#e2372a', skin: '#f6d6ba', hair: ['parted', '#5a3420'], sleeve: .3, coat: { y1: .62, open: .85, c: '#1a8f7c' }, scarf: '#e2372a', back: 'kite' },
  suong: { sex: 'f', top: '#eaf2fb', trim: '#6fb8f0', pant: '#33476b', wrap: '#cfe2f6', skin: '#fff4ee', hair: ['long', '#e3ecf6'], sleeve: .72, wide: 1, coat: { y1: .26, open: .6, c: '#c4def6' }, scarf: '#ff9ad0', back: 'lotus' },
  tre: { sex: 'b', top: '#4c6e2a', trim: '#e6d27a', pant: '#2c351b', wrap: '#d8c793', skin: '#cf9f76', hair: ['parted', '#15120f'], sleeve: .1, bulk: 1.05, coat: { y1: .7, open: .7, c: '#5f8a34' }, back: 'bamboo' },
  khanh: { sex: 'm', top: '#e4e8f0', trim: '#2563e0', pant: '#141c33', wrap: '#dfe6f2', skin: '#f3cfae', hair: ['rise', '#2b1d17'], sleeve: .225, coat: { y1: .7, open: 1.0, c: '#17307c' }, shoe: '#1a2036' },
};
const mats = new Map();
export function cloth(c, kind = 'cloth', o = {}) { const k = c + kind + JSON.stringify(o); if (mats.has(k)) return mats.get(k).clone(); const m = new T.MeshStandardMaterial({ color: c, side: T.DoubleSide, roughness: 1, metalness: 0, ...o }); if (kind === 'cloth') { m.normalMap = img('cloth_n', { rep: 1 }); m.normalScale.set(.7, .7); m.roughness = .92; } else if (kind === 'leather') { m.map = img('leather_d', { srgb: true, rep: 1 }); m.normalMap = img('leather_n', { rep: 1 }); m.roughness = .62; } else if (kind === 'metal') { m.metalness = .92; m.roughness = .34; m.normalMap = img('leather_n', { rep: 1 }); m.normalScale.set(.35, .35); } else if (kind === 'gold') { m.metalness = 1; m.roughness = .24; } else if (kind === 'wood') { m.map = img('wood_d', { srgb: true, rep: 1 }); m.roughness = .6; } m.envMapIntensity = kind === 'metal' || kind === 'gold' ? 1.5 : 1; mats.set(k, m); return m.clone(); }
const parts = new Map(), memo = (k, f) => { if (!parts.has(k)) parts.set(k, f()); return parts.get(k); };

// ----- May đồ -----
function suit(id) {
  if (LOOK[id].street) return memo('suit' + id, () => street(LOOK[id]));
  return memo('suit' + id, () => {
    const L = LOOK[id], s = L.sex, B = body(s), hide = new Uint8Array(B.m.idx.length / 3), f = s === 'f', hip = f ? .98 : 1.0, out = [], put = (g, mat) => out.push([buffer(g), mat]);
    const fold = (x, y, z) => .004 * Math.sin(y * 24 + x * 31 + Math.sin(z * 26) * 1.7) * Math.sin(x * 19 - y * 11 + z * 34);
    // quần ống rộng, bo ở cổ chân
    const mn = Math.min, mx = Math.max, vee = (x, y, z) => z > .0 && !L.slim ? Math.abs(x) - (y - 1.3) * .5 : .05;
    put(shell(s, (x, y, z, p) => p === 5 || p === 6 || p === 2 ? mn(hip + .1 - y, y - .17) : -.05, (x, y, z) => { const k = st(.95, .6, y), g = st(.17, .32, y); const q = L.slim ? .35 : 1; return .006 + .024 * k * g * q + .014 * st(.5, .33, y) * g * q + fold(x, y, z) * (1 + k * 1.8 * q); }, { smooth: 9, hide }), ['pant', 'cloth']);
    // áo trong, cổ chéo
    const sl = L.sleeve, neck = f ? 1.49 : L.slim ? 1.565 : 1.535; put(shell(s, (x, y, z, p) => p === 2 || p === 8 || p === 3 || p === 1 ? mn(sl - Math.abs(x), y - hip + .04, vee(x, y, z), neck - y + (z < 0 ? .0 : -.02)) : p === 5 ? mn(.0, y - hip + .04) - .001 : -.05, (x, y, z) => { const a = Math.abs(x), w = L.wide ? st(.28, .62, a) * .034 * (1 - .35 * st(-.02, .06, y - 1.42)) : st(.2, .32, a) * .009; return .011 + w + fold(x, y, z) * (1.2 + w * 30) + .006 * st(1.3, 1.05, y); }, { smooth: f ? 6 : 9, hide, lv: 1 }), ['top', 'cloth']);
    // băng tay, băng ống chân, giày
    put(shell(s, (x, y, z, p) => p === 3 || p === 4 ? mn(Math.abs(x) - mx(.46, mn(sl + .03, .58)), (f ? .7 : .765) - Math.abs(x)) : -.05, (x) => .0045 + .0022 * Math.sin(Math.abs(x) * 260), { smooth: 1, hide, tile: 14 }), ['wrap', 'cloth']);
    put(shell(s, (x, y, z, p) => p >= 6 && p !== 8 ? Math.min(.3 - y, y - .05) : -.1, (x, y) => .01 + (y > .12 ? .004 * Math.sin(y * 210) + .003 : 0), { smooth: 9, tile: 12 }), ['shoe', 'leather']); put(shoes(s), ['shoe', 'leather']);
    for (let i = 0; i < hide.length; i++) if ([0, 1, 2].every(q => { const v = B.m.idx[i * 3 + q]; return B.m.pos[v * 3 + 1] < .27; })) hide[i] = 1;
    if (L.mask) put(shell(s, (x, y, z, p) => p === 1 || p === 8 ? mn(y - (z > .02 ? 1.47 : 1.5), (f ? 1.612 : 1.655) + (z - .06) * .25 - y) : -.05, () => .0065, { smooth: 5, hide }), ['mask', 'cloth']);
    // thắt lưng, tà áo
    put(shell(s, (x, y, z, p) => p === 2 ? mn(y - hip - .015, hip + .115 - y) : -.05, (x, y, z) => .024 + .003 * Math.sin(y * 190), { smooth: 9, tile: 10 }), ['trim', 'cloth']);
    const c = L.coat; if (c) put(skirt(s, coatOf(f, c)), ['coat', 'cloth']);
    // nẹp cổ áo chéo trước ngực
    if (L.slim) { // áo khoác lửng hở ngực, cổ dựng, viền vàng
      const jk = (x, y, z, p) => p === 2 || p === 8 || p === 3 ? mn(.27 - Math.abs(x), y - 1.17 - (z > 0 ? 0 : .02), 1.545 - y, z > .0 ? Math.abs(x) - .046 - (1.5 - y) * .1 : .05) : -.05, of = (x, y, z) => .025 + .004 * st(.2, .27, Math.abs(x)) + .012 * st(1.47, 1.54, y) + .008 * st(1.24, 1.17, y) + fold(x, y, z);
      put(shell(s, jk, of, { smooth: 9, lv: 1, edge: .008 }), ['coat', 'cloth']); put(shell(s, (x, y, z, p) => { const v = jk(x, y, z, p); return mn(v + .001, .0075 - v); }, (x, y, z) => of(x, y, z) + .004, { smooth: 9, lv: 2, edge: .005 }), ['trim', 'cloth']);
    } else put(shell(s, (x, y, z, p) => (p === 2 || p === 8) && z > -.02 ? mn(.021 - Math.abs(Math.abs(x) - (y - 1.3) * .5 - .012), y - 1.24, neck - .01 - y) : -.03, () => .019, { smooth: 3, lv: 2 }), ['trim', 'cloth']);
    const bm = B.m, keep = []; for (let i = 0; i < hide.length; i++) if (!hide[i]) keep.push(bm.idx[i * 3], bm.idx[i * 3 + 1], bm.idx[i * 3 + 2]); out.unshift([buffer({ ...bm, idx: new Uint16Array(keep) }), ['skin']]); return out;
  });
}
// Đồ dạo phố: áo phông rộng tay lỡ có dải phối màu dọc vai, quần bò ống rộng túi hộp, dây rút
const TEE = { x: .5, y0: .8, y1: 1.6 }, seamY = a => 1.47 - .026 * st(.09, .24, a);
function street(L) {
  const s = L.sex, B = body(s), hide = new Uint8Array(B.m.idx.length / 3), out = [], mn = Math.min, A = Math.abs, put = (g, m, c) => { const b = buffer(g); if (c) { const p = g.pos, a = new Float32Array(g.n * 3); for (let i = 0; i < g.n; i++) a.fill(c(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), i * 3, i * 3 + 3); b.setAttribute('color', new T.BufferAttribute(a, 3)); } out.push([b, m]); }, W = ['pant', 'cloth', { vertexColors: true }];
  const fold = (x, y, z) => .004 * Math.sin(y * 21 + x * 27 + Math.sin(z * 24) * 1.7) * Math.sin(x * 17 - y * 13 + z * 31);
  // quần: phần đùi may theo người (phía trong ôm hơn để hai ống không chạm nhau), từ gối xuống là ống suông; bạc màu ở mặt trước
  const leg = (x, y, z) => (.012 + .024 * st(.98, .74, y)) * (.45 + .55 * st(.05, .11, A(x))) + fold(x, y, z) * 1.6, wash = (x, y, z) => .82 + .42 * st(-.01, .09, z) * st(.95, .8, y) * st(.3, .5, y) + .05 * Math.sin(y * 60 + x * 40) * Math.sin(z * 50 - y * 23) - .16 * st(.13, .05, y);
  put(shell(s, (x, y, z, p) => p === 5 || p === 6 || p === 2 ? mn(1.04 - y, y - .4) : -.05, leg, { smooth: 9, hide }), W, wash); put(join([tube(B.m, 1), tube(B.m, -1)]), W, wash);
  const pk = (y0, y1) => (x, y, z, p) => p === 5 || p === 6 ? mn(y - y0, y1 - y, A(x) - .118, .062 - A(z + .02)) : -.05; put(shell(s, pk(.53, .7), (x, y, z) => leg(x, y, z) + .016, { smooth: 9, lv: 1, edge: .02 }), W, (x, y) => .84 + .16 * st(.53, .65, y)); put(shell(s, pk(.672, .72), (x, y, z) => leg(x, y, z) + .023, { smooth: 9, lv: 1, edge: .024 }), W, () => 1);
  // áo: dáng rộng, tay tới khuỷu, vạt suông phủ qua cạp quần. Dải màu nằm trong vân vải nên không bị nhấp nháy
  const tee = (x, y, z) => .017 + .012 * st(1.3, 1.05, y) + .024 * st(.2, .36, A(x)) + fold(x, y, z) * (1.3 + 1.2 * st(.2, .36, A(x))), nk = 1.553, uv = g => { for (let i = 0; i < g.n; i++) { g.uv[i * 2] = (g.pos[i * 3] + TEE.x) / (2 * TEE.x); g.uv[i * 2 + 1] = (g.pos[i * 3 + 1] - TEE.y0) / (TEE.y1 - TEE.y0); } return g; };
  put(uv(shell(s, (x, y, z, p) => p === 2 || p === 8 || p === 3 || p === 1 ? mn(L.sleeve - A(x), y - 1.03, nk - y + (z < 0 ? 0 : -.02)) : -.05, tee, { smooth: 9, hide, lv: 1 })), ['top', 'tee']); put(uv(skirt(s, { y0: 1.12, y1: .855, r0: [.146, .122], r1: [.222, .198], open: 0, seg: 36, rows: 7 })), ['top', 'tee']);
  { const x0 = .14, a = 1.215, b = 1.375, g = shell(s, (x, y, z, p) => p === 2 && z > -.01 ? mn(x0 - A(x), y - a, b - y) : -.05, (x, y, z) => tee(x, y, z) + .008, { smooth: 3, lv: 1, rim: false, edge: .02 }); for (let i = 0; i < g.n; i++) { g.uv[i * 2] = (g.pos[i * 3] + x0) / (2 * x0); g.uv[i * 2 + 1] = (g.pos[i * 3 + 1] - a) / (b - a); } put(g, ['top', 'print']); }
  // dây rút trắng thò dưới gấu áo, giày
  put(join([1, -1].map(q => rigid(new T.TubeGeometry(new T.CatmullRomCurve3([V3(q * .008, .9, .13), V3(q * .014, .84, .158), V3(q * .02, .77, .15), V3(q * .017, .7 + q * .012, .142)]), 12, .0052, 6), 'pelvis'))), ['line', 'cloth']); put(shoes(s), ['shoe', 'leather']);
  for (let i = 0; i < hide.length; i++) if ([0, 1, 2].every(q => B.m.pos[B.m.idx[i * 3 + q] * 3 + 1] < .42)) hide[i] = 1;
  const keep = []; for (let i = 0; i < hide.length; i++) if (!hide[i]) keep.push(B.m.idx[i * 3], B.m.idx[i * 3 + 1], B.m.idx[i * 3 + 2]); out.unshift([buffer({ ...B.m, idx: new Uint16Array(keep) }), ['skin']]); return out;
}
// Ống quần suông từ trên gối xuống che cổ giày, dồn nếp ở gấu
function tube(m, q) {
  const G = { pos: [], nor: [], uv: [], j: [], w: [], idx: [] }, th = J(q > 0 ? 'thigh_l' : 'thigh_r'), ca = J(q > 0 ? 'calf_l' : 'calf_r'), R = 13, N = 20, mid = y => { let x = 0, z = 0, n = 0; for (let i = 0; i < m.n; i++) if (m.pos[i * 3] * q > .02 && Math.abs(m.pos[i * 3 + 1] - y) < .035) { x += m.pos[i * 3]; z += m.pos[i * 3 + 2]; n++; } return n ? [x / n, z / n] : [.1 * q, -.02]; };
  for (let r = 0; r <= R; r++) { const k = r / R, y = .57 - .535 * k, [cx, cz] = mid(Math.max(.14, y)), w = 1 - st(.42, .55, y) * .55; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), f = .0045 * Math.sin(y * 85 + a * 2) * st(.32, .1, y) + .004 * Math.sin(a * 5 + y * 9), rx = .074 + .011 * st(0, .8, k) + f, rz = .08 + .02 * st(0, .8, k) + f; G.pos.push(cx + c * rx, y, cz + .012 * k + s * rz); G.nor.push(c, 0, s); G.uv.push(i / N * 2, k * 2.4); G.j.push(ca, th, 0, 0); const W = Math.round(255 * w); G.w.push(W, 255 - W, 0, 0); } }
  for (let r = 0; r < R; r++) for (let i = 0; i < N; i++) { const a = r * (N + 1) + i, b = a + N + 1; G.idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = pack(G), t = new T.BufferGeometry(); t.setAttribute('position', new T.BufferAttribute(g.pos, 3)); t.setIndex(new T.BufferAttribute(g.idx, 1)); t.computeVertexNormals(); g.nor = t.attributes.normal.array; return g;
}
// Vân vải áo (theo toạ độ lúc dang tay) và chữ in trước ngực
const canvas = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
function teeMap(c) {
  return canvas(1024, 820, g => {
    const X = x => (x + TEE.x) / (2 * TEE.x) * 1024, Y = y => (TEE.y1 - y) / (TEE.y1 - TEE.y0) * 820, run = (d, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 80; i++) { const x = -TEE.x + i / 80 * TEE.x * 2; g[i ? 'lineTo' : 'moveTo'](X(x), Y(seamY(Math.abs(x)) + d)); } };
    g.fillStyle = c.top; g.fillRect(0, 0, 1024, 820); run(0, 1, c.panel); g.lineTo(1024, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = c.panel; g.fill(); run(0, 11, c.line); g.stroke();
    for (const q of [1, -1]) { g.fillStyle = c.line; g.beginPath(); g.moveTo(X(q * .185), Y(1.08)); g.quadraticCurveTo(X(q * .175), Y(.98), X(q * .145), Y(.8)); g.lineTo(X(q * .3), Y(.8)); g.lineTo(X(q * .3), Y(1.06)); g.closePath(); g.fill(); g.strokeStyle = c.panel; g.lineWidth = 6; g.stroke(); }
    g.fillStyle = c.top; g.fillRect(0, 0, 1024, Y(1.541));
  });
}
const print = (text, c) => new T.MeshStandardMaterial({ map: canvas(512, 293, g => { g.fillStyle = c; g.textAlign = 'center'; g.font = 'italic 900 112px system-ui, sans-serif'; g.fillText(text, 256, 176, 340); g.fillRect(104, 200, 304, 8); g.fillRect(166, 219, 180, 5); }), alphaTest: .45, roughness: .85, side: T.DoubleSide });
const plate = (w, h, d, bend = .5) => { const g = new T.BoxGeometry(w, h, d, 6, 2, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - (p.getX(i) / w) ** 2 * w * bend); g.computeVertexNormals(); return g; };
// Giáp theo cấp: 1 vải lót, 2 da, 3 sắt, 4 vảy rồng
const coatOf = (f, c) => { const hip = f ? .98 : 1.0; return { y0: hip + .05, y1: c.y1, open: c.open, r0: f ? [.172, .14] : [.185, .15], r1: [.225 + (hip - c.y1) * .2, .2 + (hip - c.y1) * .18] }; };
function armor(id, t) {
  const L = LOOK[id], sex = L.sex;
  return memo('arm' + id + t, () => {
    const f = sex === 'f', out = []; if (t < 1) return out; const mt = [0, 'cloth', 'leather', 'metal', 'gold'][t];
    const B = sex === 'b', sx = f ? .15 : B ? .2 : .175, top = f ? 1.455 : 1.5, lo = t > 1 ? 1.07 : 1.13, ay = f ? 1.39 : 1.43;
    // tấm ngực và lưng
    out.push([buffer(shell(sex, (x, y, z, p) => p === 2 || p === 3 || p === 8 || p === 1 ? Math.min(y - lo, top - (z > 0 ? Math.max(0, .115 - Math.abs(x)) * .75 : Math.max(0, .1 - Math.abs(x)) * .3) - y, sx + (1.36 - y > 0 ? .05 : 0) - Math.abs(x)) : -.05, (x, y, z) => .04 + (t > 2 ? .007 * Math.abs(Math.sin(y * 44)) * (y < 1.27 ? 1 : .15) : .002 * Math.sin(y * 90)), { smooth: 8, tile: 5, edge: .034, lv: 2 })), [mt, 'plate']]);
    // giáp vai: các lá cong xếp lớp quanh bắp tay
    if (t > 1) { const l = [], R0 = f ? .092 : B ? .122 : .108, x0 = sx + (f ? .012 : .008); for (const q of [1, -1]) for (let i = 0; i < t; i++) { const r = R0 - i * .006, w = .068, e = .009, g = new T.LatheGeometry([[r - .004, 0], [r + .009, w], [r + .009 - e, w], [r - .004 - e, 0], [r - .004, 0]].map(v => new T.Vector2(...v)), 20, -2.1, 4.2); g.rotateZ(-Math.PI / 2); g.rotateX(-Math.PI / 2 + -.55); if (q < 0) g.rotateY(Math.PI); g.translate(q * (x0 + i * .047), ay - .002, -.036); g.computeVertexNormals(); l.push(rigid(g, q > 0 ? 'upperarm_l' : 'upperarm_r', 2)); } out.push([buffer(join(l)), [mt, 'plate']]); }
    // giáp hông: may theo đúng tà áo nên không bị tà áo đâm xuyên
    if (t > 2 && L.coat) { const c = coatOf(f, L.coat); out.push([buffer(skirt(sex, { ...c, open: c.open + .25, cut: Math.min(1, .2 / (c.y0 - c.y1)), pad: .02, lam: .014, rows: 8, tile: 5 })), [mt, 'plate']]); }
    return out;
  });
}
function boots(sex, t) { return memo('boot' + sex + t, () => t < 2 ? [] : [[buffer(shell(sex, (x, y, z, p) => p === 6 || p === 5 ? Math.min(y - .12, .41 - y, z + .055) : -.05, (x, y) => .048 + (t > 2 ? .005 * Math.abs(Math.sin(y * 40)) : 0), { smooth: 6, tile: 5, edge: .04 })), [[0, 0, 'leather', 'metal', 'gold'][t], 'plate']], ...(t > 2 ? [[buffer(shell(sex, (x, y, z, p) => p === 3 || p === 4 ? Math.min(Math.abs(x) - .47, .66 - Math.abs(x)) : -.05, () => .016, { smooth: 5, tile: 5, edge: .012 })), [t > 3 ? 'gold' : 'metal', 'plate']]] : [])]); }

// ----- Vũ khí -----  trả về nhóm đặt trong bàn tay phải, chuôi ở gốc, lưỡi theo +Y
const prop = (k, h, o = {}) => { const g = memo('pr' + k, () => { const m = mesh(k), b = buffer(m); b.computeBoundingBox(); const y = b.boundingBox; b.translate(-(y.min.x + y.max.x) / 2, -y.min.y, -(y.min.z + y.max.z) / 2); b.userData.h = y.max.y - y.min.y; return b; }); const m = new T.MeshStandardMaterial({ map: img(k + '_d', { srgb: true }), normalMap: img(k + '_n'), roughnessMap: img(k + '_a'), metalnessMap: img(k + '_a'), metalness: 1, roughness: 1, envMapIntensity: 1.6, ...o }); const x = new T.Mesh(g, m); x.scale.setScalar(h / g.userData.h); x.castShadow = true; return x; };
export function weapon(kind, glow) {
  const G = new T.Group(); let len = 1;
  if (kind === 'wood') { const a = new T.Mesh(new T.CylinderGeometry(.013, .017, .98, 8), cloth('#b98b5a', 'wood')); a.position.y = .36; const w = new T.Mesh(new T.CylinderGeometry(.021, .021, .24, 8), cloth('#4a3a2c', 'leather')); w.position.y = .0; G.add(a, w); len = .85; }
  else if (kind === 'katana' || kind === 'fire') { const k = prop('katana', 1.12, glow ? { emissive: glow, emissiveIntensity: .35, emissiveMap: img('katana_a') } : {}); k.position.y = -.14; G.add(k); len = 1; }
  else if (kind === 'dagger') { const k = prop('dagger', .5); k.position.y = -.09; G.add(k); len = .42; }
  else if (kind === 'hammer') { const k = prop('hammer', 1.05); k.position.y = -.3; k.scale.multiplyScalar(1); G.add(k); len = .8; }
  else if (kind === 'spear') { // thương: cán gỗ dài, mũi thép, tua đỏ
    const a = new T.Mesh(new T.CylinderGeometry(.013, .015, 1.9, 8), cloth('#5a3a24', 'wood')), s = new T.Shape(); s.moveTo(0, .34); s.quadraticCurveTo(.052, .16, .03, .05); s.lineTo(.012, 0); s.lineTo(-.012, 0); s.lineTo(-.03, .05); s.quadraticCurveTo(-.052, .16, 0, .34); const h = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .009, bevelSize: .004, bevelSegments: 1 }), cloth('#dfe6ee', 'metal')), r = new T.Mesh(new T.CylinderGeometry(.02, .024, .09, 10), cloth('#d8a63a', 'gold')), t = new T.Mesh(new T.ConeGeometry(.045, .17, 12, 1, true), cloth('#b8301e')); a.position.y = .26; h.position.y = 1.22; r.position.y = 1.19; t.position.y = 1.09; G.add(a, h, r, t); len = 1.5; }
  else if (kind === 'fan') { // quạt sắt: nan thép xoè, mặt lụa
    const n = 9, W = 2.1, R1 = .52, p = [], ix = [], uv = []; for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2) - .5) * W, z = i % 2 ? .014 : -.004; for (const r of [.13, R1]) { p.push(Math.sin(a) * r, Math.cos(a) * r, z); uv.push(i / n, r * 2); } if (i) { const b = i * 2; ix.push(b - 2, b - 1, b, b, b - 1, b + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); G.add(new T.Mesh(g, cloth('#1f6f66', 'cloth')));
    for (let i = 0; i <= n; i++) { const a = (i / n - .5) * W, b = new T.Mesh(new T.BoxGeometry(.013, R1 + .03, .007).translate(0, (R1 + .03) / 2, -.006), cloth(i % n ? '#aab2bd' : '#d8a63a', i % n ? 'metal' : 'gold')); b.rotation.z = -a; G.add(b); } const c = new T.Mesh(new T.CylinderGeometry(.02, .02, .03, 10).rotateX(Math.PI / 2), cloth('#d8a63a', 'gold')); G.add(c); len = .62; }
  else if (kind === 'scythe') { // lưỡi hái: cán dài, lưỡi cong
    const a = new T.Mesh(new T.CylinderGeometry(.014, .017, 1.55, 8), cloth('#2b2438', 'leather')), s = new T.Shape(); s.moveTo(-.03, .02); s.quadraticCurveTo(.3, .2, .62, -.16); s.quadraticCurveTo(.3, .06, .02, -.06); s.closePath(); const h = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .008, bevelSize: .004, bevelSegments: 1 }), cloth('#c9c2dc', 'metal')), r = new T.Mesh(new T.CylinderGeometry(.026, .026, .1, 10), cloth('#8f6fd0', 'gold')); a.position.y = .32; h.position.set(0, 1.08, 0); h.rotation.y = -Math.PI / 2; r.position.y = 1.08; G.add(a, h, r); len = 1.15; }
  else return null; G.traverse(m => { m.castShadow = true; }); G.userData.len = len; return G;
}
// ----- Đồ đeo lưng -----
export function backpack(k) {
  const G = new T.Group(), add = (g, m, f) => { const x = new T.Mesh(g, m); f?.(x); x.castShadow = true; G.add(x); return x; };
  if (k === 'drum') { add(new T.CylinderGeometry(.15, .15, .2, 20, 1, true), cloth('#8a2f22', 'wood'), x => { x.rotation.x = Math.PI / 2; }); for (const s of [1, -1]) { add(new T.CircleGeometry(.145, 24), cloth('#e6d6b4', 'leather', { roughness: .8 }), x => { x.position.z = s * .102; }); add(new T.TorusGeometry(.15, .012, 8, 24), cloth('#d8a63a', 'gold'), x => { x.position.z = s * .09; }); } G.position.set(0, .06, -.24); }
  if (k === 'blades') { for (let i = 0; i < 3; i++) { const h = new T.Group(), a = new T.Mesh(new T.CylinderGeometry(.016, .012, .42, 6), cloth('#2a1d49', 'leather')), b = new T.Mesh(new T.CylinderGeometry(.012, .012, .12, 6), cloth('#d8a63a', 'gold')), g = new T.Mesh(new T.TorusGeometry(.026, .006, 6, 12), cloth('#d8a63a', 'gold')); b.position.y = .27; g.position.y = .35; h.add(a, b, g); h.rotation.z = (i - 1) * .42; h.position.set((i - 1) * -.05, 0, -i * .004); G.add(h); } G.scale.setScalar(.86); G.position.set(0, -.03, -.165); G.traverse(m => { m.castShadow = true; }); }
  if (k === 'tablet') { add(new T.BoxGeometry(.3, .46, .07), cloth('#6d756f', 'leather')); add(new T.BoxGeometry(.05, .3, .01), cloth('#2fe0a8', 'cloth', { emissive: '#2fe0a8', emissiveIntensity: 1.2 }), x => { x.position.z = -.038; }); for (const y of [.09, -.05]) add(new T.BoxGeometry(.18, .035, .01), cloth('#2fe0a8', 'cloth', { emissive: '#2fe0a8', emissiveIntensity: 1.2 }), x => { x.position.set(0, y, -.038); }); G.position.set(0, .02, -.21); }
  if (k === 'umbrella') { add(new T.CylinderGeometry(.045, .018, .72, 10), cloth('#ff7d5c', 'cloth'), x => { x.position.y = .04; }); add(new T.CylinderGeometry(.01, .01, 1.0, 6), cloth('#7a4a2a', 'wood')); add(new T.SphereGeometry(.02, 8, 6), cloth('#d8a63a', 'gold'), x => { x.position.y = .5; }); G.rotation.z = .7; G.position.set(0, .02, -.19); }
  if (k === 'bell') { const p = [[0, .3], [.035, .3], [.05, .27], [.1, .25], [.125, .18], [.132, .02], [.16, -.06], [.165, -.09], [.15, -.09]].map(a => new T.Vector2(...a)); add(new T.LatheGeometry(p, 28), cloth('#b5803a', 'gold', { roughness: .42 })); add(new T.TorusGeometry(.034, .01, 8, 16), cloth('#b5803a', 'gold'), x => { x.position.y = .32; }); for (const y of [.05, .17]) add(new T.TorusGeometry(.131, .006, 6, 28), cloth('#8a5a22', 'gold'), x => { x.rotation.x = Math.PI / 2; x.position.y = y; }); G.position.set(0, -.02, -.31); }
  return G;
}
function hat() { const g = new T.ConeGeometry(.31, .19, 36, 6, true), p = g.attributes.position; void p; const m = cloth('#cdb27a', 'cloth', { roughness: .8 }); m.map = img('plank_d', { srgb: true }); const x = new T.Mesh(g, m); const c = new T.Mesh(new T.TorusGeometry(.31, .006, 6, 40), cloth('#7d6235', 'cloth')); c.rotation.x = Math.PI / 2; c.position.y = -.095; x.add(c); x.castShadow = true; return x; }

// ----- Bộ chuyển động -----
const Q = new T.Quaternion(), Q2 = new T.Quaternion();
class Rig {
  constructor(sex) {
    const b = H.body[sex], R = view(Float32Array, b.rest, H.joints.length * 7), I = view(Float32Array, b.ibm, H.joints.length * 16); this.n = H.joints.length;
    this.bones = H.joints.map((n, i) => { const o = new T.Bone(); o.name = n; o.position.fromArray(R, i * 7); o.quaternion.fromArray(R, i * 7 + 3); return o; }); this.root = new T.Group(); b.par.forEach((p, i) => (p < 0 ? this.root : this.bones[p]).add(this.bones[i]));
    this.rest = R; this.skel = new T.Skeleton(this.bones, this.bones.map((_, i) => new T.Matrix4().fromArray(I, i * 16))); this.pel = J('pelvis'); this.scale = R[this.pel * 7 + 1] ? 1 : 1; const l = Math.hypot(...R.subarray(this.pel * 7, this.pel * 7 + 3)), m = Math.hypot(...H.pelvis); this.scale = l / m;
    this.from = new Float32Array(this.n * 4); this.fromP = V3(); this.k = 1; this.fade = 0; this.clip = null; this.t = 0; this.rate = 1; this.loop = true;
  }
  play(id, { fade = .12, rate = 1, loop = true, at = 0, end = null } = {}) { if (this.clip) { this.bones.forEach((b, i) => b.quaternion.toArray(this.from, i * 4)); this.fromP.copy(this.bones[this.pel].position); this.k = fade > 0 ? 0 : 1; } else this.k = 1; this.id = id; this.clip = H.anim[id]; this.fade = fade; this.rate = rate; this.loop = loop; this.t = at; this.end = end ?? this.clip.d; }
  step(dt) {
    const c = this.clip; if (!c) return; this.t += dt * this.rate; if (this.loop) { if (this.t >= c.d) this.t %= c.d; if (this.t < 0) this.t += c.d; } else this.t = Math.min(this.t, this.end); if (this.k < 1) this.k = Math.min(1, this.k + dt / Math.max(.001, this.fade)); const k = this.k * this.k * (3 - 2 * this.k), f = Math.min(c.n - 1, Math.max(0, this.t) * 30), a = Math.floor(f), b = Math.min(c.n - 1, a + 1), u = f - a;
    for (let i = 0; i < this.n; i++) { const q = this.bones[i].quaternion, r = c.rot[i]; if (r) { const [o, n] = r, d = r.d || (r.d = view(Int16Array, o, n * 4)); if (n === 1) q.set(d[0], d[1], d[2], d[3]).normalize(); else { q.set(d[a * 4], d[a * 4 + 1], d[a * 4 + 2], d[a * 4 + 3]).normalize(); if (u > .01) { Q.set(d[b * 4], d[b * 4 + 1], d[b * 4 + 2], d[b * 4 + 3]).normalize(); q.slerp(Q, u); } } } else q.fromArray(this.rest, i * 7 + 3); if (k < 1) { Q2.fromArray(this.from, i * 4); Q2.slerp(q, k); q.copy(Q2); } }
    const P = this.bones[this.pel].position, o = c.off.pelvis; if (o) { const d = o.d || (o.d = view(Float32Array, o[0], o[1] * 3)), g = o[1] > 1 ? [a, b] : [0, 0]; P.set(lerp(d[g[0] * 3], d[g[1] * 3], u), lerp(d[g[0] * 3 + 1], d[g[1] * 3 + 1], u), lerp(d[g[0] * 3 + 2], d[g[1] * 3 + 2], u)).multiplyScalar(this.scale); } else P.fromArray(this.rest, this.pel * 7); if (k < 1) P.lerpVectors(this.fromP, P.clone(), k);
  }
}
// Da sáng ửng hồng ở má, đầu mũi, vành tai; môi hồng. Tô theo toạ độ lúc đứng dang tay nên không cần thêm ảnh
const fair = m => { m.color.setRGB(1.55, 1.55, 1.62); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <map_fragment>', '#include <map_fragment>\n{float a=abs(vB.x),l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,l*vec3(1.075,.985,.975),.88);if(vB.y>1.55){float ck=exp(-pow(length(vec2((a-.045)/.026,(vB.y-1.652)/.02)),2.))*step(.02,vB.z),ns=exp(-pow(length(vec2(a/.02,(vB.y-1.655)/.012)),2.))*step(.085,vB.z),ea=smoothstep(.088,.1,a)*step(vB.z,.03),lp=exp(-pow(length(vec2(a/.024,(vB.y-1.6235)/.0085)),4.))*step(.07,vB.z);diffuseColor.rgb*=mix(vec3(1.),vec3(1.06,.86,.84),clamp(ck*.7+ns*.7+ea*.6,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.27,.27)*(.5+l),lp*.62);}}'); }; m.customProgramCacheKey = () => 'fair'; };
export class Person {
  /* gear: { w: kiểu vũ khí, glow, armor: 0-4, boots: 0-4, charm: màu } */
  constructor(id, gear = {}, { alt = 0, ghost = null } = {}) {
    const L = LOOK[id], sx = L.sex === 'f' ? 'f' : 'm'; this.id = id; this.L = L; this.root = new T.Group(); this.rig = new Rig(sx); this.root.add(this.rig.root); this.mats = []; this.meshes = []; const hsl = {}, tint = c => { if (!alt) return c; const k = new T.Color(c); k.getHSL(hsl); k.setHSL((hsl.h + .42) % 1, hsl.s * .85, hsl.l); return '#' + k.getHexString(); };
    const skin = new T.MeshStandardMaterial({ color: L.skin, map: img('skin_' + sx, { srgb: true }), normalMap: img('skinN_' + sx), roughnessMap: img('skinR_' + sx), roughness: 1.05 }); this.skin = skin; if (id === 'chop') fair(skin);
    const col = { top: tint(L.top), trim: tint(L.trim), pant: tint(L.pant), wrap: L.wrap, shoe: L.shoe || '#4a3a30', mask: tint(L.mask || '#222'), coat: tint(L.coat?.c || L.top), panel: L.panel, line: L.line, ...(alt && L.alt) }, P = { cloth: tint(L.trim), leather: '#7a5236', metal: '#aab2bd', gold: '#e0a93c' };
    for (const [g, [k, m, o]] of [...suit(id), ...(L.street ? [] : [...armor(id, gear.armor || 0), ...boots(L.sex, gear.boots || 0)])]) this.skinned(g, m === 'plate' ? cloth(P[k], k) : m === 'print' ? print(L.print, alt ? L.alt.print : L.line) : m === 'tee' ? new T.MeshStandardMaterial({ map: teeMap(col), normalMap: img('cloth_n', { rep: 7 }), normalScale: new T.Vector2(.6, .6), roughness: .92, side: T.DoubleSide }) : k === 'skin' ? skin : cloth(col[k], m, o), true, m === 'plate' ? 'plate' : k); /* đồ dạo phố không đeo giáp ngoài, chỉ số trang bị vẫn tính đủ */
    this.skinned(memo('eg' + sx, () => buffer(mesh('eye_' + sx))), new T.MeshStandardMaterial({ map: img('eye', { srgb: true }), color: id === 'chop' ? '#8f8784' : '#ffffff', roughness: .15 }), false, 'eye');
    const hm = (n, c) => new T.MeshStandardMaterial({ color: c, map: img('hair' + n, { srgb: true }), normalMap: img('hairN' + n), roughness: .62, side: T.DoubleSide }), hk = L.hair[0]; if (/fringe|rise/.test(hk)) { this.skinned(memo('hgbz', () => buffer(mesh('hair_buzz'))), hm(1, L.hair[1]), true, 'hair'); this.skinned(memo('hg' + hk, () => { const g = hk === 'rise' ? rise(L.hair[1]) : fringe(L.hair[1]), b = buffer(rigid(g, 'Head')); for (const k of ['color', 'up']) if (g.attributes[k]) b.setAttribute(k, g.attributes[k]); return b; }), new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, side: T.DoubleSide, envMapIntensity: 1.3 }), true, 'hair'); } else this.skinned(memo('hg' + hk, () => buffer(mesh('hair_' + hk))), hm(/long|buns/.test(hk) ? 2 : 1, L.hair[1])); this.skinned(memo('bg' + (id === 'chop' ? 's' : sx), () => { const b = buffer(mesh('brow_' + sx)); if (id === 'chop') { const p = b.attributes.position = b.attributes.position.clone(); for (let i = 0; i < p.count; i++) p.setXYZ(i, ...visage(p.getX(i), p.getY(i), p.getZ(i), 1)); } return b; }), hm(L.sex === 'f' ? 2 : 1, L.hair[1]), false, 'brow'); if (L.beard) this.skinned(memo('hgb', () => buffer(mesh('hair_beard'))), hm(1, L.beard));
    if (id === 'chop') { const k = mask(); k.material.userData.gild = 1; k.scale.setScalar(.9); k.position.set(.04, .11, -.088); k.rotation.set(-.2, Math.PI - .4, .16, 'YXZ'); this.attach('Head', k); } this.hand = this.bone('hand_r'); this.handL = this.bone('hand_l'); this.arm(gear); if (L.back) { const b = this.back = /kite|bamboo|lotus/.test(L.back) ? bagOf(L.back) : backpack(L.back); this.attach('spine_03', b); } if (L.hat) { const h = hat(); h.position.set(0, .215, -.0); this.attach('Head', h, 1); }
    if (gear.charm) { const c = new T.Mesh(new T.OctahedronGeometry(.03), new T.MeshStandardMaterial({ color: gear.charm, emissive: gear.charm, emissiveIntensity: 1.6, roughness: .2 })); c.scale.y = 1.5; c.position.set(.12, .02, .17); this.attach('pelvis', c); }
    if (L.bulk) { this.root.scale.setScalar(1.04); for (const n of ['spine_02', 'upperarm_l', 'upperarm_r', 'thigh_l', 'thigh_r']) void n; }
    if (ghost && id !== 'chop') for (const m of this.mats) { m.transparent = true; m.opacity = .72; m.emissive = new T.Color(ghost); m.emissiveIntensity = .25; } /* phân thân của Triển giống hệt người thật */ this.play('idle');
  }
  bone(n) { return this.rig.bones[J(n)]; }
  skinned(g, m, shadow = true, k = '') { const s = new T.SkinnedMesh(g, m); s.bind(this.rig.skel, new T.Matrix4()); s.castShadow = shadow; s.receiveShadow = true; s.frustumCulled = false; s.userData.k = k; this.root.add(s); this.mats.push(m); this.meshes.push(s); return s; }
  // Gắn vật cứng theo trục thế giới lúc đứng dang tay
  attach(joint, o) { const b = this.bone(joint), inv = this.rig.skel.boneInverses[J(joint)], w = inv.clone().invert(), h = new T.Group(); const p = V3().setFromMatrixPosition(w); h.matrixAutoUpdate = false; h.matrix.copy(inv).multiply(new T.Matrix4().makeTranslation(p.x, p.y, p.z)); h.add(o); b.add(h); o.traverse(m => { if (m.material) this.mats.push(m.material); }); return h; }
  arm(g) { for (const o of this.held || []) o.parent.remove(o); this.held = []; const mk = (hand, side) => { const w = weapon(g.w, g.glow); if (!w) return null; w.position.set(side * -.0, .085, .03 * -side * 0); w.rotation.set(Math.PI / 2, 0, 0); hand.add(w); this.held.push(w); w.traverse(m => { if (m.material) this.mats.push(m.material); }); return w; }; this.sword = mk(this.hand, 1); if (g.w === 'dagger') mk(this.handL, -1); }
  play(id, o) { this.rig.play(id, o); }
  update(dt) { this.rig.step(dt); }
}
