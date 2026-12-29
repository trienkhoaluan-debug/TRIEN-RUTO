// Giảm việc cho máy: gộp mảnh trên người, chỉ vẽ cây cỏ trong tầm nhìn. Hình ra vẫn như cũ.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const plain = T.Material.prototype.onBeforeCompile, sig = m => [m.map?.uuid, m.normalMap?.uuid, m.normalScale?.x, m.roughnessMap?.uuid, m.roughness?.toFixed(2), m.metalness?.toFixed(2), m.side, m.emissive?.getHex() ? m.emissive.getHex() + ':' + m.emissiveIntensity : 0, m.envMapIntensity, m.alphaTest].join(), kept = new Map();
// Mỗi ninja có hơn chục mảnh vải, da, giáp; mảnh nào cùng chất liệu, chỉ khác màu thì gộp làm một, màu chuyển vào từng đỉnh. Bản gộp giữ lại cho trận sau, tối đa 10 bộ
export function fuse(P, key) {
  const G = new Map(); for (const s of P.meshes) { const m = s.material, a = s.geometry.attributes; if (!m.isMeshStandardMaterial || m.transparent || m.onBeforeCompile !== plain || !s.visible || a.up || !a.uv || a.position.isInterleavedBufferAttribute) continue; const k = sig(m) + s.castShadow + (s.userData.k === 'eye'); G.has(k) ? G.get(k).push(s) : G.set(k, [s]); }
  let n = 0; for (const [k, l] of G) {
    if (l.length < 2) continue; const id = key + '|' + n++ + '|' + l.map(s => s.geometry.id + s.material.color.getHexString()).join(); let g = kept.get(id); if (g) kept.delete(id);
    else {
      const parts = l.map(s => { const q = s.geometry, o = new T.BufferGeometry(), N = q.attributes.position.count, c = new Float32Array(N * 3), e = s.material.vertexColors && q.attributes.color, K = s.material.color; for (let i = 0; i < N; i++) { c[i * 3] = K.r * (e ? e.getX(i) : 1); c[i * 3 + 1] = K.g * (e ? e.getY(i) : 1); c[i * 3 + 2] = K.b * (e ? e.getZ(i) : 1); } for (const a of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) { const t = q.attributes[a], w = t.itemSize, v = a === 'skinIndex' ? new Uint16Array(N * w) : new Float32Array(N * w); for (let i = 0; i < N; i++) for (let j = 0; j < w; j++) v[i * w + j] = t.getComponent(i, j); o.setAttribute(a, new T.BufferAttribute(v, w)); } o.setAttribute('color', new T.BufferAttribute(c, 3)); o.setIndex(q.index ? Array.from(q.index.array) : Array.from({ length: N }, (_, i) => i)); return o; });
      g = mergeGeometries(parts); if (!g) continue; g.userData.fused = 1;
    }
    kept.set(id, g); const f = l[0], m = f.material.clone(); m.color.set(1, 1, 1); m.vertexColors = true; const old = l.map(s => s.material); for (const s of l) { s.removeFromParent(); s.material.dispose(); } P.meshes = P.meshes.filter(s => !l.includes(s)); P.mats = P.mats.filter(q => !old.includes(q)); P.skinned(g, m, f.castShadow, f.userData.k);
  }
  while (kept.size > 40) { const [k, g] = kept.entries().next().value; kept.delete(k); g.dispose(); }
  // Cúc áo, dây buộc, khoen nhỏ: bóng của chúng không ai thấy, khỏi vẽ thêm một lượt
  const hold = new Set(P.held || []); P.root.traverse(o => { if (!o.isMesh || o.isSkinnedMesh || !o.castShadow) return; for (let q = o; q; q = q.parent) if (hold.has(q)) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) < .125) o.castShadow = false; });
}
// Cây cỏ, tre, lá rụng: mỗi loại là một lệnh vẽ hàng trăm bụi. Chỉ đưa cho máy vẽ những bụi nằm trong tầm nhìn (chừa mép 12 độ); mức hình thấp thì cỏ nhỏ ở xa thưa dần, tre và tán cây vẫn đủ
const FAR = [[7, 20, .12], [9, 26, .3], [18, 40, .6], null];
export class Sight {
  constructor(G) { this.l = []; G.traverse(o => { if (!o.isInstancedMesh || o.castShadow || o.count < 40 || o.frustumCulled) return; const n = o.count, M = o.instanceMatrix.array.slice(0, n * 16), C = o.instanceColor?.array.slice(0, n * 3); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const b = o.geometry.boundingSphere, r = new Float32Array(n), h = new Float32Array(n); for (let i = 0; i < n; i++) { const j = i * 16; r[i] = (b.radius + b.center.length()) * Math.max(Math.hypot(M[j], M[j + 1], M[j + 2]), Math.hypot(M[j + 4], M[j + 5], M[j + 6])); h[i] = ((i + 1) * 0.61803398875) % 1; } o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.instanceColor?.setUsage(T.DynamicDrawUsage); this.l.push({ o, n, M, C, r, h }); }); this.k = ''; }
  look(cam, gfx) {
    const e = cam.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10], L = Math.hypot(fx, fz) || 1, yaw = Math.atan2(fx, fz), x = cam.position.x, z = cam.position.z, all = Math.abs(fy) > .55 ? 1 : 0; const q = this.q;
    if (q && q.g === gfx && q.f === cam.fov && q.all === all && Math.hypot(x - q.x, z - q.z) < 1 && Math.abs(Math.atan2(Math.sin(yaw - q.y), Math.cos(yaw - q.y))) < .09) return; this.q = { g: gfx, f: cam.fov, all, x, z, y: yaw };
    const half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect / Math.max(.6, Math.sqrt(1 - fy * fy))) + .21, c = all || half > 1.45 ? -1 : Math.cos(half), ux = fx / L, uz = fz / L, F = FAR[gfx];
    for (const s of this.l) { const A = s.o.instanceMatrix.array, B = s.o.instanceColor?.array; let k = 0; for (let i = 0; i < s.n; i++) { const j = i * 16, dx = s.M[j + 12] - x, dz = s.M[j + 14] - z, d = Math.sqrt(dx * dx + dz * dz), r = s.r[i] + 1.2; if (d > r && dx * ux + dz * uz + r < c * d) continue; if (F && s.r[i] < .9 && d > F[0] && s.h[i] > Math.max(F[2], 1 - (d - F[0]) / (F[1] - F[0]) * (1 - F[2]))) continue; const t = k * 16; for (let a = 0; a < 16; a++) A[t + a] = s.M[j + a]; if (B) { B[k * 3] = s.C[i * 3]; B[k * 3 + 1] = s.C[i * 3 + 1]; B[k * 3 + 2] = s.C[i * 3 + 2]; } k++; } s.o.count = k; s.o.visible = k > 0; for (const [t, w] of [[s.o.instanceMatrix, 16], [s.o.instanceColor, 3]]) if (t) { t.clearUpdateRanges(); t.addUpdateRange(0, k * w); t.needsUpdate = true; } }
  }
}
// Ánh sáng môi trường đo sẵn của năm sân, theo sáu hướng: lên, trước, phải, sau, trái, xuống. Nhờ vậy khỏi tra ảnh bầu trời ở từng điểm ảnh
const AIR = [
  [[.704, .958, 1.512], [1.203, 1.268, 1.308], [1.295, 1.349, 1.359], [.546, .644, .886], [.571, .678, .926], [.343, .244, .141]],
  [[.292, .483, .748], [.529, .649, .775], [.636, .784, .919], [.288, .343, .449], [.298, .347, .452], [.226, .158, .11]],
  [[.795, 1.082, 1.708], [1.359, 1.432, 1.477], [1.462, 1.523, 1.535], [.616, .727, 1.001], [.645, .766, 1.045], [.387, .276, .16]],
  [[.429, .711, 1.099], [.778, .954, 1.139], [.936, 1.153, 1.351], [.423, .504, .661], [.438, .51, .664], [.332, .232, .161]],
  [[.909, 1.236, 1.952], [1.553, 1.637, 1.688], [1.671, 1.74, 1.754], [.704, .83, 1.144], [.737, .875, 1.195], [.442, .315, .182]],
];
const air = i => { const [u, f, r, b, l, d] = AIR[i], m = g => new T.Vector3(...[0, 1, 2].map(g)); return { aH: { value: m(k => (f[k] + r[k] + b[k] + l[k]) / 4) }, aV: { value: m(k => (u[k] + d[k]) / 2) }, aX: { value: m(k => (r[k] - l[k]) / 2) }, aY: { value: m(k => (u[k] - d[k]) / 2) }, aZ: { value: m(k => (f[k] - b[k]) / 2) } }; };
function cheap(m, U, bump) {
  const L = new T.MeshLambertMaterial({ color: m.color, map: m.map, vertexColors: m.vertexColors, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, depthWrite: m.depthWrite, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, emissiveMap: m.emissiveMap }), old = m.onBeforeCompile; if (bump && m.normalMap) { L.normalMap = m.normalMap; L.normalScale.copy(m.normalScale); }
  L.onBeforeCompile = (s, g) => { old.call(m, s, g); Object.assign(s.uniforms, U); s.fragmentShader = '#undef USE_ENVMAP\n' + s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 aH,aV,aX,aY,aZ;').replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n{vec3 w=normalize((vec4(normal,0.)*viewMatrix).xyz);vec3 e=mix(aH,aV,w.y*w.y)+aX*w.x+aY*w.y+aZ*w.z;irradiance+=e;reflectedLight.indirectDiffuse+=e*.0135;}'); }; L.customProgramCacheKey = () => 'nhe' + old.toString(); L.userData = m.userData; return L;
}
// Mức 2: chỉ cây cỏ dùng chất liệu rẻ. Mức 1: cả sân, còn vân lồi và bóng đổ. Mức 0: cả sân, không vân lồi, không bóng. Đồ kim loại giữ nguyên vì cần phản chiếu
export function thrift(G, gfx, id) {
  if (gfx > 2) return; const U = air(id), seen = new Map(); G.traverse(o => { if (!o.isMesh) return; const one = m => { if (!m.isMeshStandardMaterial || m.metalness > .5 || gfx === 2 && !(o.isInstancedMesh && !m.normalMap)) return m; if (!seen.has(m)) seen.set(m, cheap(m, U, gfx > 0)); return seen.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); for (const m of seen.keys()) m.dispose();
}
