// Cáo chín đuôi lấy ý từ truyện cổ Hồ Tây: cáo trắng ngồi chầu như con nghê ở đình làng, sét tím chạy ở chóp đuôi. Hình dáng tự tạc bằng hàm khoảng cách, không theo nhân vật có sẵn nào.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const PI = Math.PI, H = Math.hypot, V = (x, y, z) => new T.Vector3(x, y, z), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sm = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, el = (x, y, z, a, b, c) => (H(x / a, y / b, z / c) - 1) * Math.min(a, b, c);
export const cap = (x, y, z, a, b, c, d, e, f, r, s) => { const u = d - a, v = e - b, w = f - c, h = cl(((x - a) * u + (y - b) * v + (z - c) * w) / (u * u + v * v + w * w)); return H(x - a - u * h, y - b - v * h, z - c - w * h) - r - (s - r) * h; };
// Thân cáo ngồi chầu, mặt nhìn +Z
function body(X, y, z) {
  const x = Math.abs(X); let d = cap(x, y, z, 0, -.56, -.27, 0, .02, .02, .36, .25); d = sm(d, el(x, y - .04, z - .1, .25, .3, .23), .16); d = sm(d, el(x - .23, y + .68, z + .13, .19, .28, .33), .1); d = sm(d, el(x - .3, y + .955, z - .1, .085, .06, .2), .07);
  d = sm(d, cap(x, y, z, .14, -.1, .2, .13, -.92, .28, .1, .055), .08); d = sm(d, el(x - .13, y + .955, z - .35, .08, .058, .13), .05); d = sm(d, cap(x, y, z, 0, .16, .06, 0, .52, .15, .19, .14), .13);
  d = sm(d, el(x, y - .68, z - .16, .2, .165, .19), .08); d = sm(d, el(x - .145, y - .61, z - .15, .1, .085, .1), .07); d = sm(d, cap(x, y, z, 0, .635, .28, 0, .59, .56, .095, .038), .08); d = sm(d, el(x, y - .612, z - .6, .034, .026, .03), .012);
  const e = cap(x, y, (z - .08) * 1.9, .115, .79, 0, .2, 1.2, -.04, .1, .004) * .7, i = cap(x, y, (z - .15) * 1.5, .122, .84, 0, .19, 1.1, -.02, .062, .002) * .8; d = sm(d, Math.max(e, -i), .035);
  return Math.max(d, -el((x - .098) * .9 + (y - .7) * .42, (y - .7) * .9 - (x - .098) * .42, z - .345, .05, .017, .05)); // khe mắt xếch
}
// Lưới bề mặt từ hàm khoảng cách (surface nets)
export function skinOf(f, lo, hi, s) {
  const n = lo.map((a, i) => Math.ceil((hi[i] - a) / s) + 1), [A, B, C] = n, D = new Float32Array(A * B * C), id = (i, j, k) => i + A * (j + B * k), at = new Int32Array(A * B * C).fill(-1), P = [], N = [], I = [];
  for (let k = 0; k < C; k++) for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) D[id(i, j, k)] = f(lo[0] + i * s, lo[1] + j * s, lo[2] + k * s);
  for (let k = 0; k < C - 1; k++) for (let j = 0; j < B - 1; j++) for (let i = 0; i < A - 1; i++) {
    let c = 0, X = 0, Y = 0, Z = 0; for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) { if (a >> b & 1) continue; const e = a | 1 << b, p = D[id(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2))], q = D[id(i + (e & 1), j + (e >> 1 & 1), k + (e >> 2))]; if (p < 0 === q < 0) continue; const t = p / (p - q); c++; X += (a & 1) + (b === 0 ? t : 0); Y += (a >> 1 & 1) + (b === 1 ? t : 0); Z += (a >> 2) + (b === 2 ? t : 0); }
    if (!c) continue; const x = lo[0] + (i + X / c) * s, y = lo[1] + (j + Y / c) * s, z = lo[2] + (k + Z / c) * s, e = .012, g = V(f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)).normalize(); at[id(i, j, k)] = P.length / 3; P.push(x, y, z); N.push(g.x, g.y, g.z);
  }
  const st = [1, A, A * B]; for (let k = 1; k < C - 1; k++) for (let j = 1; j < B - 1; j++) for (let i = 1; i < A - 1; i++) { const o = id(i, j, k), p = D[o] < 0; for (let b = 0; b < 3; b++) { if (p === D[o + st[b]] < 0) continue; const u = st[(b + 1) % 3], v = st[(b + 2) % 3], q = [at[o - u - v], at[o - v], at[o], at[o - u]]; if (q.includes(-1)) continue; if (p) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2]); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
// Một công thức đuôi dùng chung cho linh thú (tính sẵn) và đuôi mọc trên người (tính trên máy đồ hoạ)
const fat = k => .95 * Math.sin(PI * k ** 1.35) ** .85 + .24 * (1 - k), PTS = [4, 5, 3, 6, 2, 7, 1, 8, 0]; // đuôi mọc từ giữa ra hai bên
function tube(i, L, W, N = 26, M = 10) {
  const j = i - 4, a = j / 4 * 1.45, s = j ? Math.sign(j) : 1, C = k => { const w = Math.sin(k * 5.2 - .5) * k * .17 * L; return V(Math.sin(a) * L * .98 * k + Math.cos(a) * w * s, Math.cos(a) * L * .95 * k - Math.sin(a) * w * s + (1 - Math.cos(a)) * L * .2 * k * k, -L * .34 * Math.sin(k * 2.3) - Math.abs(j) % 2 * .1 * k); }, P = [], X = [], Q = [], ref = V(Math.cos(a), -Math.sin(a), 0);
  for (let q = 0; q <= N; q++) { const k = q / N, c = C(k), t = C(Math.min(1, k + .01)).sub(C(Math.max(0, k - .01))).normalize(), n = V().crossVectors(t, ref).normalize(), b = V().crossVectors(n, t), r = W * (q === N ? .01 : fat(k)), dr = W * (fat(Math.min(.99, k + .02)) - fat(Math.max(.01, k - .02))) / (.04 * L); for (let m = 0; m <= M; m++) { const h = m / M * PI * 2, f = 1 + .09 * Math.cos(h * 5 + k * 9), e = n.clone().multiplyScalar(Math.cos(h)).addScaledVector(b, Math.sin(h)), p = c.clone().addScaledVector(e, r * f); P.push(p.x, p.y, p.z); e.addScaledVector(t, -dr).normalize(); X.push(e.x, e.y, e.z); if (q && m) { const u = q * (M + 1) + m, w = u - M - 1; Q.push(w - 1, w, u, w - 1, u, u - 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(X, 3)); g.setIndex(Q); return g;
}
export function foxSpirit(feather) {
  const o = [skinOf(body, [-.62, -1.08, -.72], [.62, 1.28, .72], .043)]; for (let i = 0; i < 9; i++) o.push(tube(i, 2.05, .19).translate(0, -.7, -.42));
  for (let r = 0; r < 4; r++) for (let i = -2; i <= 2; i++) if (r < 3 || Math.abs(i) < 2) o.push(feather(.3 - r * .03, .05).rotateZ(PI + i * .24).rotateX(-.42).translate(i * .075, .36 - r * .12, .24 + r * .035 - Math.abs(i) * .035)); // lông ức
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) o.push(feather(.24 - i * .02, .04).rotateZ(-s * (1.75 + i * .28)).rotateY(s * .5).translate(s * .17, .64 - i * .035, .12)); // lông má
  return mergeGeometries(o.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const n in q.attributes) if (!['position', 'normal'].includes(n)) q.deleteAttribute(n); return q; })).scale(.94, .94, .94);
}

// ----- Đuôi mọc trên người: một lưới duy nhất, mọi chuyển động tính trên máy đồ hoạ -----
let TG; const tailG = () => { if (TG) return TG; const N = 22, M = 9, p = [], x = []; for (let i = 0; i < 9; i++) { const o = p.length / 3; for (let q = 0; q <= N; q++) for (let m = 0; m <= M; m++) { p.push(m / M * PI * 2, q / N, i); if (q && m) { const u = o + q * (M + 1) + m, w = u - M - 1; x.push(w - 1, w, u, w - 1, u, u - 1); } } } TG = new T.BufferGeometry(); TG.setAttribute('position', new T.Float32BufferAttribute(p, 3)); TG.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(p.length), 3)); TG.setIndex(x); return TG; };
const VS = `uniform float fT,fO,fL,fW,fS,fG[9];uniform vec3 fV;varying float vK,vH;
float fat(float k){return .95*pow(max(0.,sin(3.14159*pow(k,1.35))),.85)+.24*(1.-k);}
vec3 cen(float k,float i,float g,vec2 o){float j=i-4.,s=j<0.?-1.:1.,L=fL*g,w=sin(k*5.2-.5+fT*1.3+i)*k*.15*L;
vec3 a=vec3(o.x*L*.98*k+o.y*w*s,o.y*L*.95*k-o.x*w*s,-L*(.2*k+.34*sin(k*2.3))-mod(abs(j),2.)*.09*k),b=vec3(o.x*L*.8*k+w*.7,L*(-.42*sin(k*2.7)+.55*k*k*k),-L*(.3+.5*k)*k*1.3);
vec3 p=mix(b,a,fO);p.x+=L*.09*k*k*sin(fT*1.9+i*1.7+k*2.2);p.y+=L*.06*k*k*sin(fT*2.3+i*2.1);p+=fV*k*k*L;float e=fS*k*(1.3+.12*j*sign(fS)),c=cos(e),n=sin(e);p.xz=mat2(c,n,-n,c)*p.xz;return p;}
void tail(out vec3 P,out vec3 N){float h=position.x,k=position.y,i=position.z,g=fG[int(i+.5)],a=(i-4.)/4.*mix(.62,1.4,fO);vec2 o=vec2(sin(a),cos(a));vec3 c=cen(k,i,g,o),t=normalize(cen(min(k+.02,1.),i,g,o)-cen(max(k-.02,0.),i,g,o)+vec3(0.,1e-5,0.)),r=vec3(o.y,-o.x,.0);float e=fS*k*1.3;r.xz=mat2(cos(e),sin(e),-sin(e),cos(e))*r.xz;vec3 n=normalize(cross(t,r)),b=cross(n,t),d=n*cos(h)+b*sin(h);float W=fW*sqrt(g);P=c+d*W*(k>.99?.01:fat(k))*(1.+.1*cos(h*4.+k*9.));N=normalize(d-t*W*(fat(min(.99,k+.02))-fat(max(.01,k-.02)))/(.04*max(.05,fL*g)));vK=k;vH=h+i*2.;}
`;
function furMat(u) {
  const m = new T.MeshStandardMaterial({ color: '#f1ecfb', roughness: .82, transparent: true, envMapIntensity: .8 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = VS + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 fP,objectNormal;tail(fP,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=fP;');
    s.fragmentShader = 'varying float vK,vH;uniform float fT,fE;uniform vec3 fC;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat fs=.5+.5*sin(vH*13.+sin(vK*21.+vH*3.)*1.6),tp=smoothstep(.48,.84,vK+.05*sin(vH*9.));diffuseColor.rgb*=.8+.26*fs;diffuseColor.rgb=mix(diffuseColor.rgb,fC*fC*.75+.02,tp);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2),bz=pow(max(0.,sin(vK*16.-fT*7.+vH)),18.);totalEmissiveRadiance+=(fC*fr*(.25+.5*tp)+vec3(.8,.72,1.)*(.04+.11*fs))*fE+fC*(tp*(.35+.5*fs)+bz*.35*step(.15,vK))*(.35+.65*fE);');
  }; m.customProgramCacheKey = () => 'fur'; return m;
}
export class Tails {
  constructor(col = '#a06bff') { this.u = { fT: { value: 0 }, fO: { value: 0 }, fL: { value: .7 }, fW: { value: .07 }, fS: { value: 0 }, fG: { value: new Array(9).fill(0) }, fV: { value: V(0, 0, 0) }, fE: { value: 0 }, fC: { value: new T.Color(col) } }; const m = this.m = new T.Mesh(tailG(), furMat(this.u)); m.frustumCulled = false; m.userData.keep = true; m.renderOrder = 2; this.n = 1; this.k = 0; this.s = 0; this.px = null; }
  // n: số đuôi (lẻ được, đuôi cuối đang mọc); big: 0 thường, 1 biến thân; lash: hướng quất đuôi
  sync(a, t, dt, { n = 1, big = 0, open = 0, lash = 0, see = 1 } = {}) {
    const u = this.u, q = a.P.bone('pelvis').matrixWorld.elements, s = Math.sin(a.yaw), c = Math.cos(a.yaw), f = Math.min(1, dt * 7); this.n += (n - this.n) * Math.min(1, dt * (big ? 5 : 3)); this.k += (big - this.k) * f; u.fO.value += (cl(open + big * .82) - u.fO.value) * f; this.s += (lash - this.s) * Math.min(1, dt * (lash ? 16 : 6));
    const k = this.k; u.fT.value = t % 1000; u.fL.value = .72 + .72 * k; u.fW.value = .072 + .058 * k; u.fS.value = this.s; u.fE.value = k; for (let i = 0; i < 9; i++) { const g = cl(this.n - PTS.indexOf(i)); u.fG.value[i] = g < .02 ? .0001 : .35 + .65 * g; }
    const p = [q[12], q[13], q[14]]; if (this.px && dt > 0) { const w = 1 / Math.max(dt, .008), X = (p[0] - this.px[0]) * w, Y = (p[1] - this.px[1]) * w, Z = (p[2] - this.px[2]) * w, G = v => cl(v * .07, -.55, .55); u.fV.value.lerp(H(X, Z) > 40 ? V(0, 0, 0) : V(-G(X * c - Z * s), -G(Y), -G(X * s + Z * c)), Math.min(1, dt * 8)); } this.px = p;
    a.root.worldToLocal(this.m.position.set(p[0], p[1], p[2])); this.m.position.y += .05; this.m.position.z -= .1; this.m.material.opacity = see; /* gắn vào gốc nhân vật nên ẩn, nghiêng, leo tường đều theo người */
  }
  free() { this.m.removeFromParent(); this.m.material.dispose(); }
}
// Tai cáo, chỉ dựng lên khi biến thân. Gắn vào đầu
export function ears() {
  const g = new T.Group(), a = new T.MeshStandardMaterial({ color: '#f1ecfb', roughness: .8, emissive: '#cfc4ff', emissiveIntensity: .35 }), b = new T.MeshStandardMaterial({ color: '#5a35b8', roughness: .7, emissive: '#7a3cff', emissiveIntensity: .8 }), cone = (r, h) => { const c = new T.ConeGeometry(r, h, 14, 6).translate(0, h / 2, 0), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getY(i) / h; p.setXYZ(i, p.getX(i) * (1 + .35 * Math.sin(k * PI)), p.getY(i), p.getZ(i) * .42 - .03 * k * k); } c.computeVertexNormals(); return c; };
  for (const s of [1, -1]) { const e = new T.Group(), o = new T.Mesh(cone(.056, .2), a), i = new T.Mesh(cone(.036, .145), b); i.position.set(0, .012, .014); o.castShadow = true; e.add(o, i); e.position.set(s * .066, .165, .01); e.rotation.set(-.08, s * .25, -s * .3); g.add(e); } g.visible = false; return g;
}
// Mặt nạ giấy bồi đêm Trung thu, đeo lệch sau đầu: giấy trắng, nét mực tím, ngôi sao trống đồng trên trán
let MT; export function mask() {
  MT ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), two = f => { for (const s of [1, -1]) { g.save(); g.translate(128, 0); g.scale(s, 1); f(); g.restore(); } }, path = (q, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 4) g.quadraticCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3]); g.closePath(); g.fill(); };
    two(() => { path([0, 70, 40, 62, 52, 60, 74, 20, 98, 6, 108, 60, 100, 104, 108, 150, 60, 190, 34, 236, 0, 246, 0, 150, 0, 70], '#f4eee2'); path([62, 66, 78, 34, 92, 24, 96, 62, 88, 88, 76, 72, 62, 66], '#6b3fc4'); path([18, 142, 48, 112, 84, 116, 62, 146, 18, 142], '#1c1426'); g.strokeStyle = '#6b3fc4'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(16, 122); g.quadraticCurveTo(50, 90, 92, 100); g.stroke(); path([44, 164, 66, 160, 78, 168, 70, 186, 54, 182, 44, 176, 44, 164], '#d8483c'); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 222); g.quadraticCurveTo(14, 224, 24, 210); g.stroke(); });
    g.fillStyle = '#1c1426'; g.beginPath(); g.ellipse(128, 204, 11, 8, 0, 0, 7); g.fill(); g.fillStyle = '#c99a2e'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 6 : 19, a = i / 16 * PI * 2; g.lineTo(128 + Math.sin(a) * r, 96 - Math.cos(a) * r); } g.fill(); g.strokeStyle = '#c99a2e'; g.lineWidth = 2.5; g.beginPath(); g.arc(128, 96, 23, 0, 7); g.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const p = new T.PlaneGeometry(.25, .25, 16, 16), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / .125, y = a.getY(i) / .125; a.setZ(i, .07 * Math.sqrt(Math.max(0, 1 - x * x * .8)) - .03 * Math.max(0, y) ** 2 + .05 * Math.exp(-((x / .24) ** 2) - ((y + .52) / .3) ** 2)); } p.computeVertexNormals(); const m = new T.Mesh(p, new T.MeshStandardMaterial({ map: MT, alphaTest: .5, roughness: .6, side: T.DoubleSide })); m.castShadow = true; return m;
}
