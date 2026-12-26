// Nhân vật và bối cảnh dựng hoàn toàn bằng code (không dùng model của ai khác).
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { FIGHTERS, ARENA, OBSTACLES } from './data.js';

const ramp = new T.DataTexture(new Uint8Array([95, 95, 95, 255, 165, 165, 165, 255, 225, 225, 225, 255, 255, 255, 255, 255]), 4, 1);
ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;

// Gom nhiều khối thành một mesh, tô màu theo đỉnh -> ít lệnh vẽ, mượt trên điện thoại.
class Kit {
  constructor() { this.g = []; }
  add(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv'); if (!g.attributes.normal) g.computeVertexNormals();
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(...scl)));
    const c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new T.BufferAttribute(a, 3)); this.g.push(g); return this;
  }
  geo() { return mergeGeometries(this.g); }
  mesh(mat, shadow = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = shadow; m.receiveShadow = true; return m; }
}
const sph = (r, a = 18, b = 12) => new T.SphereGeometry(r, a, b);
const cyl = (a, b, h, n = 14) => new T.CylinderGeometry(a, b, h, n);
const cone = (r, h, n = 14) => new T.ConeGeometry(r, h, n);
const box = (x, y, z) => new T.BoxGeometry(x, y, z);
const lathe = (pts, n = 18) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n);
const horn = (pts, r, n = 14) => { // ống cong thon dần
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(c, n, r, 8), p = g.attributes.position, v = new T.Vector3(), o = new T.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, o); for (let j = 0; j <= 8; j++) { const k = i * 9 + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(1 - .92 * i / n).add(o); p.setXYZ(k, v.x, v.y, v.z); } }
  g.computeVertexNormals(); return g;
};
const blade = (w, h, d = .05) => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(w, h * .35, 0, h); s.quadraticCurveTo(-w, h * .35, 0, 0); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 7 }); };

const INK = 0x1b1d22, SKIN = 0xd9a47c;

function head(k, id) {
  if (id === 'co') {
    k.add(sph(.46), 0xf6f3e8, [0, .42, 0], [0, 0, 0], [1, 1.02, 1]);
    k.add(cone(.13, .82, 10), 0xe8a33a, [0, .36, .78], [Math.PI / 2, 0, 0], [1, 1, .8]);
    for (const s of [-1, 1]) { k.add(sph(.105), INK, [s * .24, .5, .36]); k.add(sph(.035), 0xffffff, [s * .22, .54, .455]); k.add(sph(.09), 0xe9573f, [s * .33, .36, .3], [0, 0, 0], [1, .6, .5]); }
    for (let i = 0; i < 3; i++) k.add(blade(.09, .7), i === 1 ? 0x3fc7b4 : INK, [(i - 1) * .06, .78, -.15], [-1.15 - i * .13, 0, (i - 1) * .25]);
  } else if (id === 'trau') {
    k.add(sph(.5), 0x6b4a35, [0, .4, 0], [0, 0, 0], [1.05, .95, 1]);
    k.add(sph(.31), 0xc89a72, [0, .25, .34], [0, 0, 0], [1.1, .8, .8]);
    for (const s of [-1, 1]) {
      k.add(horn([[s * .32, .66, 0], [s * .85, .74, -.05], [s * 1.05, 1.1, .05], [s * .82, 1.4, .16]], .15), 0xe9dcc0);
      k.add(sph(.045), INK, [s * .1, .28, .59]); k.add(sph(.085), 0xfff3d0, [s * .23, .54, .4]); k.add(sph(.05), INK, [s * .23, .54, .47]);
      k.add(sph(.15), 0x55392a, [s * .56, .48, -.02], [0, 0, s * -.4], [1.3, .6, .5]);
    }
    k.add(new T.TorusGeometry(.1, .025, 6, 14), 0xe08a2c, [0, .13, .6]); k.add(sph(.09), 0xe08a2c, [0, .72, .38], [0, 0, 0], [1, 1.4, .5]);
  } else if (id === 'ca') {
    k.add(sph(.48), 0xf0654b, [0, .42, 0]); k.add(sph(.36), 0xfff0dc, [0, .3, .2], [0, 0, 0], [1, .75, .9]);
    for (const s of [-1, 1]) {
      k.add(sph(.14), 0xffffff, [s * .3, .52, .3]); k.add(sph(.075), INK, [s * .33, .53, .41]);
      k.add(horn([[s * .16, .24, .5], [s * .34, .14, .62], [s * .46, -.02, .56]], .035, 8), 0xf2b134);
      k.add(blade(.24, .6), 0xf2b134, [s * .4, .4, -.08], [-.5, 0, s * -1.25]);
    }
    k.add(new T.TorusGeometry(.09, .035, 6, 14), 0xc43c2c, [0, .24, .52]);
    for (let i = 0; i < 4; i++) k.add(blade(.13, .52 - i * .06), i % 2 ? 0xf2b134 : 0xc43c2c, [0, .82 - i * .09, .1 - i * .17], [-.35 - i * .4, Math.PI / 2, 0]);
  } else {
    k.add(sph(.46), 0x32313a, [0, .4, 0], [0, 0, 0], [1.08, .95, 1]);
    for (const s of [-1, 1]) {
      k.add(cone(.2, .42, 4), 0x32313a, [s * .3, .87, 0], [0, .78, s * -.25]); k.add(cone(.11, .28, 4), 0xff5136, [s * .29, .85, .075], [0, .78, s * -.25]);
      k.add(sph(.12), 0xffd24a, [s * .21, .46, .37], [0, 0, s * .3], [1.15, .85, .6]); k.add(sph(.05), INK, [s * .21, .46, .44], [0, 0, 0], [.5, 1.5, .5]);
      for (let i = 0; i < 2; i++) k.add(cyl(.012, .006, .42, 5), 0xf6f3e8, [s * .42, .3 - i * .07, .33], [0, s * .4, Math.PI / 2 + s * (.12 - i * .22)]);
    }
    k.add(sph(.15), 0xf6f3e8, [0, .28, .4], [0, 0, 0], [1.2, .75, .7]); k.add(sph(.045), 0xff5136, [0, .34, .5]);
    k.add(blade(.08, .3), 0xff5136, [0, .55, .425], [-.35, 0, 0]);
  }
  return k;
}

function weapon(k, id) {
  if (id === 'co') { for (let i = -3; i <= 3; i++) k.add(blade(.11, .95, .03), i % 2 ? 0x3fc7b4 : 0xf6f3e8, [0, 0, 0], [Math.PI / 2, i * .2, 0]); k.add(sph(.08), 0xe8a33a); }
  else if (id === 'trau') { k.add(cyl(.06, .07, 1.5, 8), 0x8a5a34, [0, 0, .45], [Math.PI / 2, 0, 0]); k.add(cyl(.3, .3, .75, 10), 0x777d80, [0, 0, 1.15], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) k.add(cyl(.33, .33, .1, 10), 0xe08a2c, [s * .3, 0, 1.15], [0, 0, Math.PI / 2]); }
  else if (id === 'ca') { k.add(cyl(.045, .045, 1.9, 8), 0x9c3b2c, [0, 0, .3], [Math.PI / 2, 0, 0]); k.add(new T.TorusGeometry(.24, .05, 8, 20), 0xf2b134, [0, 0, 1.4], [Math.PI / 2, 0, 0]); k.add(sph(.15), 0x7cc8ff, [0, 0, 1.4]); }
  else for (let i = -1; i <= 1; i++) k.add(horn([[i * .1, 0, .05], [i * .13, .05, .4], [i * .14, -.05, .68]], .045, 6), 0xf3e6d0);
  return k;
}

export function makeFighter(fi) {
  const f = FIGHTERS[fi], big = f.id === 'trau' ? 1.18 : 1;
  const mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  const root = new T.Group(), body = new T.Group(); root.add(body); body.position.y = .62;
  const main = f.id === 'co' ? 0x2f6f78 : f.id === 'trau' ? 0x7c2f22 : f.id === 'ca' ? 0x24568c : 0x4a1f28, trim = f.accent;
  const torso = new Kit().add(lathe([[0, 0], [.42, 0], [.45, .08], [.33, .34], [.36, .6], [.24, .76], [0, .8]]), main)
    .add(cyl(.36, .37, .13, 18), trim, [0, .32, 0]).add(box(.14, .36, .05), trim, [.16, .16, .4], [-.12, 0, .12])
    .add(new T.TorusGeometry(.24, .07, 8, 18), trim, [0, .72, 0], [Math.PI / 2, 0, 0]);
  if (f.id === 'trau') for (const s of [-1, 1]) torso.add(sph(.24, 12, 8), 0x777d80, [s * .42, .62, 0], [0, 0, 0], [1, .8, 1]);
  if (f.id === 'co') for (const s of [-1, 1]) torso.add(blade(.22, .85), 0xf6f3e8, [s * .16, .6, -.26], [-2.55, 0, s * .35]);
  if (f.id === 'meo') torso.add(horn([[0, .1, -.35], [0, .1, -.8], [.1, .5, -1.05], [0, .85, -.95]], .1), 0x32313a);
  if (f.id === 'ca') for (const s of [-1, 1]) torso.add(blade(.26, .8), 0xf0654b, [s * .06, .2, -.3], [-2.2, 0, s * .4]);
  body.add(torso.mesh(mat));
  const hd = new T.Group(); hd.position.y = .74; hd.add(head(new Kit(), f.id).mesh(mat)); body.add(hd);
  const limb = (geo, x, y) => { const g = new T.Group(); g.position.set(x, y, 0); g.add(geo.mesh(mat)); body.add(g); return g; };
  const arm = () => new Kit().add(cyl(.12, .1, .34, 10), main, [0, -.16, 0]).add(cyl(.12, .12, .1, 10), trim, [0, -.33, 0]).add(sph(.115, 10, 8), SKIN, [0, -.43, 0]);
  const leg = () => new Kit().add(cyl(.15, .12, .36, 10), INK, [0, -.16, 0]).add(box(.2, .14, .32), trim, [0, -.42, .05]);
  const aL = limb(arm(), .4, .62), aR = limb(arm(), -.4, .62), lL = limb(leg(), .18, .02), lR = limb(leg(), -.18, .02);
  const hand = new T.Group(); hand.position.y = -.43; hand.add(weapon(new Kit(), f.id).mesh(mat)); aR.add(hand);
  if (f.id === 'meo') { const h2 = new T.Group(); h2.position.y = -.43; h2.add(weapon(new Kit(), f.id).mesh(mat)); aL.add(h2); }
  root.scale.setScalar(big * 1.05);
  return { root, body, head: hd, aL, aR, lL, lR, hand, mat, ph: Math.random() * 6, fi };
}

// Hoạt ảnh sinh bằng công thức theo trạng thái nhân vật.
export function poseFighter(m, s, dt, time) {
  const { body, head, aL, aR, lL, lR } = m, run = s.mv, e = 1 - Math.exp(-dt * 20);
  m.ph += dt * (4 + run * 11);
  const w = Math.sin(m.ph) * run, set = (o, x, y, z) => { o.rotation.x += (x - o.rotation.x) * e; o.rotation.y += (y - o.rotation.y) * e; o.rotation.z += (z - o.rotation.z) * e; };
  let by = .62 + Math.abs(Math.cos(m.ph)) * .1 * run + Math.sin(time * 2.4) * .015, bx = run * .2, bz = 0, ry = 0;
  let L = [-w * .9 - .1, 0, .2], Rr = [w * .7 - .7, 0, -.2], l1 = w * 1.05, l2 = -w * 1.05;
  if (s.act === 0) {
    const p = Math.min(1, s.at / .2), sw = 1 - (1 - p) ** 3;
    if (s.combo === 2) { Rr = [-2.9 + sw * 2.9, 0, 0]; bx = -.25 + sw * .7; } else { const d = s.combo ? -1 : 1; Rr = [-1.5, d * (1.3 - sw * 2.6), 0]; ry = d * (.7 - sw * 1.3); L = [-1.1, 0, .5]; }
    l1 = .5; l2 = -.5;
  } else if (s.act === 4 || (s.act === 2 && m.fi < 2)) { bx = 1; by = .5; L = [1.2, 0, .5]; Rr = m.fi === 1 ? [-1.2, 0, 0] : [1.2, 0, -.5]; l1 = .8; l2 = -.6; }
  else if (s.act === 3 && (m.fi === 0 || m.fi === 3)) { m.spin = (m.spin || 0) + dt * 17; ry = m.spin; L = [-1.5, 0, 1.2]; Rr = [-1.5, 0, -1.2]; by = .62 + (m.fi === 0 ? .5 : .1); }
  else if (s.act > 0) { const p = Math.min(1, s.at / .28); Rr = [-2.8 + p * p * 2, 0, 0]; L = [-2.4 + p * p * 1.4, 0, .2]; bx = -.25 + p * .6; by = .62 + Math.sin(p * Math.PI) * .45; }
  if (s.act !== 3) m.spin = 0;
  if (s.stun > 0) { bx = -.3; bz = Math.sin(time * 22) * .12; L = [-.3, 0, 1.3]; Rr = [-.3, 0, -1.3]; }
  set(aL, ...L); set(aR, ...Rr); set(lL, l1, 0, 0); set(lR, l2, 0, 0);
  if (m.spin) body.rotation.y = ry; else body.rotation.y += (Math.atan2(Math.sin(ry - body.rotation.y), Math.cos(ry - body.rotation.y))) * e;
  body.rotation.x += (bx - body.rotation.x) * e; body.rotation.z += (bz - body.rotation.z) * e; body.position.y += (by - body.position.y) * e;
  head.rotation.x += (-bx * .7 + Math.sin(time * 2.4) * .03 - head.rotation.x) * e;
  m.hand.rotation.x = .25;
}

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
export const glowTex = () => canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });

function ground(rand) {
  return canvasTex(2048, 1536, (g, w, h) => {
    g.fillStyle = '#2b4746'; g.fillRect(0, 0, w, h);
    const rows = 26, rh = h / rows, tint = ['#47685f', '#40605b', '#4f7066', '#3b5956', '#56756a', '#4a6a66'];
    for (let r = 0; r < rows; r++) { let x = -rand() * 80; while (x < w) { const bw = 58 + rand() * 62; g.fillStyle = tint[rand() * 6 | 0]; g.beginPath(); g.roundRect(x + 3, r * rh + 3, bw - 6, rh - 6, 9); g.fill(); g.fillStyle = 'rgba(210,235,215,.09)'; g.fillRect(x + 9, r * rh + 6, bw - 20, 4); x += bw; } }
    // Hoa văn mặt trống ở giữa sân
    g.save(); g.translate(w / 2, h / 2); const u = w / 40;
    g.fillStyle = '#c08a3e'; g.beginPath(); g.arc(0, 0, u * 5.2, 0, 7); g.fill(); g.fillStyle = '#33524e'; g.beginPath(); g.arc(0, 0, u * 4.9, 0, 7); g.fill();
    g.strokeStyle = '#c08a3e'; g.lineWidth = 5; for (const r of [4.4, 3.4, 2.6]) { g.beginPath(); g.arc(0, 0, u * r, 0, 7); g.stroke(); }
    g.fillStyle = '#c08a3e'; for (let i = 0; i < 28; i++) { g.save(); g.rotate(i / 28 * Math.PI * 2); g.beginPath(); g.moveTo(-8, -u * 3.5); g.lineTo(8, -u * 3.5); g.lineTo(0, -u * 4.3); g.fill(); g.beginPath(); g.arc(0, -u * 3, 7, 0, 7); g.fill(); g.restore(); }
    g.restore();
    for (const [x, z] of [[-7.5, -5], [7.5, -5], [-7.5, 5], [7.5, 5]]) { const px = w / 2 + x * u, py = h / 2 + z * u, gr = g.createRadialGradient(px, py, 0, px, py, u * 6); gr.addColorStop(0, 'rgba(255,190,95,.62)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = gr; g.fillRect(px - u * 6, py - u * 6, u * 12, u * 12); }
    for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(180,235,225,.07)'; g.beginPath(); g.ellipse(rand() * w, rand() * h, 40 + rand() * 90, 14 + rand() * 26, rand(), 0, 7); g.fill(); }
  });
}

export function buildWorld(scene) {
  let sd = 11; const rand = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }), glow = new T.MeshBasicMaterial({ vertexColors: true });
  const fl = new T.Mesh(new T.PlaneGeometry(40, 30), new T.MeshLambertMaterial({ map: ground(rand) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const out = new T.Mesh(new T.PlaneGeometry(160, 120), new T.MeshBasicMaterial({ color: 0x0d2b2e })); out.rotation.x = -Math.PI / 2; out.position.y = -.06; scene.add(out);
  const k = new Kit(), L = new Kit(), halos = [];
  const lantern = (x, y, z, s, c = 0xff5a3a) => { L.add(sph(.34, 12, 9), c, [x, y, z], [0, 0, 0], [s, s * 1.15, s]); k.add(cyl(.15, .15, .08, 8), 0xe8b04a, [x, y + .4 * s, z], [0, 0, 0], [s, 1, s]); k.add(cyl(.05, .01, .35, 6), 0xe8b04a, [x, y - .55 * s, z], [0, 0, 0], [s, s, s]); halos.push([x, y, z, s, c]); };
  const W = ARENA.w, H = ARENA.h;
  // Dãy nhà phố quanh sân
  const house = (x, z, w, h, rot, c) => {
    const M = new T.Matrix4().makeRotationY(rot).setPosition(x, 0, z), a = new Kit(), b = new Kit();
    a.add(box(w, h, 3), c, [0, h / 2, 0]).add(box(w + .1, .35, 3.1), 0x5d3b2c, [0, h * .5, 0]);
    const roof = new T.CylinderGeometry(2.35, 2.35, w + 1, 3, 1); a.add(roof, 0x8d3a2b, [0, h + .55, 0], [Math.PI / 2, 0, Math.PI / 2], [1, 1, .62]);
    for (let i = 0; i <= w + .6; i += .55) a.add(box(.12, .1, 2.5), 0xb4523b, [-w / 2 - .3 + i, h + .74, 1.02], [.62, 0, 0]);
    const n = Math.max(1, Math.round(w / 2.4));
    for (let i = 0; i < n; i++) { const px = (i - (n - 1) / 2) * 2.2; a.add(box(1.25, 1.9, .12), 0x4a2d22, [px, .95, 1.52]); (rand() < .7 ? b : a).add(box(1.0, .95, .1), rand() < .5 ? 0xffc766 : 0xf59a45, [px, h * .74, 1.53]); a.add(box(.08, 1, .14), 0x4a2d22, [px, h * .74, 1.55]).add(box(1.05, .08, .14), 0x4a2d22, [px, h * .74, 1.55]); }
    for (const g of a.g) k.g.push(g.applyMatrix4(M)); for (const g of b.g) L.g.push(g.applyMatrix4(M));
  };
  const cols = [0xd9a441, 0xcf8f35, 0x3f8f88, 0xe0b65a, 0xb9653f];
  let x = -W - 2, i = 0; while (x < W + 2) { const w = 4 + rand() * 2.6; house(x + w / 2, -H - 3, w - .15, 3.4 + rand() * 1.6, 0, cols[i++ % 5]); x += w; }
  for (const s of [-1, 1]) { let z = -H - 1; while (z < H) { const w = 4 + rand() * 2.4; house(s * (W + 3), z + w / 2, w - .15, 3 + rand() * 1.4, -s * Math.PI / 2, cols[i++ % 5]); z += w; } }
  // Bờ nước phía trước với đèn hoa đăng
  k.add(box(W * 2 + 2, .45, .5), 0x9aa79a, [0, .2, H + .7]);
  const water = new T.Mesh(new T.PlaneGeometry(70, 14), new T.MeshBasicMaterial({ color: 0x12484c })); water.rotation.x = -Math.PI / 2; water.position.set(0, -.03, H + 8); scene.add(water);
  for (let j = 0; j < 16; j++) { const px = -W + rand() * W * 2, pz = H + 2 + rand() * 6; k.add(cyl(.5, .3, .16, 8), 0xf08a8a, [px, .1, pz]); L.add(sph(.2, 8, 6), 0xffd27a, [px, .32, pz]); halos.push([px, .35, pz, .8, 0xffb35a]); }
  for (const o of OBSTACLES) {
    const p = (y, dx = 0, dz = 0) => [o.x + dx, y, o.z + dz];
    if (o.k === 'well') { k.add(cyl(1.6, 1.75, .95, 16), 0x8fa096, p(.47)).add(new T.TorusGeometry(1.5, .2, 8, 24), 0xb9c4b4, p(.98), [Math.PI / 2, 0, 0]); L.add(cyl(1.35, 1.35, .05, 20), 0x2c9c98, p(.8)); for (const s of [-1, 1]) k.add(cyl(.09, .09, 2.4, 8), 0x6a4430, p(1.9, s * 1.45)); k.add(cone(2.3, .9, 4), 0x9a4030, p(3.4), [0, Math.PI / 4, 0]); lantern(o.x, 2.55, o.z, .75, 0xffb347); }
    if (o.k === 'post') { k.add(cyl(.34, .42, .4, 8), 0x8fa096, p(.2)).add(cyl(.1, .12, 3.3, 8), 0x6a4430, p(1.8)).add(box(1.7, .1, .1), 0x6a4430, p(3.3)); lantern(o.x - .7, 2.75, o.z, 1); lantern(o.x + .7, 2.75, o.z, 1, 0xffb347); }
    if (o.k === 'tree') { k.add(horn([[o.x, 0, o.z], [o.x + .3, 1.8, o.z], [o.x - .3, 3.6, o.z - .2]], 1.25), 0x6b4d38); for (let j = 0; j < 5; j++) k.add(horn([[o.x, .7, o.z], [o.x + Math.sin(j * 1.26) * 1.1, .35, o.z + Math.cos(j * 1.26) * 1.1], [o.x + Math.sin(j * 1.26) * 1.7, 0, o.z + Math.cos(j * 1.26) * 1.7]], .3, 6), 0x5c4030); for (const [a, b, c, r] of [[0, 4.4, -.4, 1.7], [-1.5, 3.9, -.2, 1.25], [1.5, 4, -.5, 1.3], [.4, 5.3, -.8, 1.2]]) k.add(new T.IcosahedronGeometry(r, 1), a > 1 ? 0x3f7d5c : 0x2f6a55, p(b, a, c), [0, 0, 0], [1, .75, 1]); lantern(o.x + 1.5, 2.6, o.z + .8, .8); }
    if (o.k === 'jars') for (const [a, b, s, c] of [[-.5, -.3, 1, 0x9c5a35], [.6, -.2, .85, 0x7e4630], [.05, .65, .75, 0xb36d3f]]) k.add(lathe([[0, 0], [.4, 0], [.62, .5], [.5, 1], [.32, 1.12], [.4, 1.25], [0, 1.2]], 14), c, p(0, a, b), [0, 0, 0], [s, s, s]);
    if (o.k === 'cart' || o.k === 'stall') { const c = o.k === 'cart' ? 0x2f8f86 : 0xd1493a; k.add(box(2.4, .85, 1.5), 0x8a5a34, p(.6)).add(box(2.6, .1, 1.7), 0xb98149, p(1.07)); for (const a of [-1.1, 1.1]) for (const b of [-.65, .65]) k.add(cyl(.05, .05, 1.8, 6), 0x5d3b2c, p(1.9, a, b)); for (let j = 0; j < 6; j++) k.add(box(.46, .08, 2), j % 2 ? 0xf3e6d0 : c, p(2.8, -1.15 + j * .46), [.18, 0, 0]); for (let j = 0; j < 5; j++) k.add(sph(.16, 8, 6), [0xf2b134, 0xe9573f, 0x7fb069][j % 3], p(1.22, -.9 + j * .45, .2)); lantern(o.x, 2.35, o.z + .9, .65, 0xffb347); }
  }
  // Dây đèn vắt ngang sân
  for (const [z, y] of [[-8, 5.2], [-11, 4.6]]) for (let j = -7; j <= 7; j++) { const yy = y - Math.cos(j / 7 * Math.PI / 2) * .9; lantern(j * 2.3, yy, z, .62, [0xff5a3a, 0xffb347, 0x4fd0b8][(j + 9) % 3]); k.add(cyl(.015, .015, 2.35, 4), 0x20302e, [j * 2.3 + 1.1, yy + .45, z], [0, 0, Math.PI / 2]); }
  scene.add(k.mesh(mat)); const lm = L.mesh(glow, false); lm.receiveShadow = false; scene.add(lm);
  const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(halos.flatMap(h => h.slice(0, 3)), 3)); hg.setAttribute('color', new T.Float32BufferAttribute(halos.flatMap(h => new T.Color(h[4]).multiplyScalar(.5).toArray()), 3));
  scene.add(new T.Points(hg, new T.PointsMaterial({ size: 2.6, map: glowTex(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
}

export function makeCake() {
  const g = new Kit().add(cyl(.42, .46, .28, 16), 0xd98a35, [0, .16, 0]).add(cyl(.34, .34, .06, 16), 0xf2b75a, [0, .32, 0]);
  for (let i = 0; i < 8; i++) g.add(sph(.1, 8, 6), 0xf2b75a, [Math.sin(i * .785) * .4, .2, Math.cos(i * .785) * .4]);
  return g.mesh(new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp, emissive: 0x5a2c08 }));
}
