// Dạng vàng của Chớp: ánh vàng phủ từ chân lên đầu, trùm lên quần áo, tóc, kiếm; áo choàng ánh sáng bên ngoài; cánh ưng bằng sét; các chiêu bản vàng.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { glow, V } from './fx.js';
const PI = Math.PI;
// Vá thêm vào vật liệu sẵn có, nên nếp vải, khuôn mặt vẫn rõ dưới lớp vàng
export function gildMat(m, u) {
  if (!m.isMeshStandardMaterial || m.userData.gild) return; m.userData.gild = 1; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vGw,vGo;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvGw=(modelMatrix*vec4(transformed,1.)).xyz;vGo=position;');
    s.fragmentShader = 'varying vec3 vGw,vGo;uniform float gK,gT,gY;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat gh=vGw.y-gY,gk=gK<=0.?0.:smoothstep(0.,.14,gK*2.5-gh),gl=sqrt(dot(max(diffuseColor.rgb,vec3(0.)),vec3(.3,.59,.11)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.5,.035)*(.3+.75*gl),gk);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.36,gk);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(gk>0.){float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);vec3 q=vGo*vec3(9.,7.,9.);float w=sin(q.x*1.7+sin(q.y*2.3+gT*2.)*1.4)+sin(q.y*1.9-gT*3.+sin(q.z*2.7)*1.6)+sin(q.z*2.1+q.x);float ln=smoothstep(.09,.0,abs(w*.33))*(.6+.4*sin(vGo.y*14.-gT*11.));float ed=smoothstep(.2,.0,abs(gK*2.5-gh-.1))*step(gK,.98);
totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(1.,.36,.01)*(.12+.34*gl)+vec3(1.,.58,.08)*fr*.8+vec3(1.,.72,.24)*ln*.75,gk)+vec3(1.,.85,.5)*ed*3.;}`);
  }; m.customProgramCacheKey = () => 'gild'; m.needsUpdate = true;
}
// Áo choàng ánh sáng: gộp mọi mảnh quần áo (trừ mặt, tóc, bàn tay) thành một lưới, phồng ra và bốc lên như lửa
export function mantle(P, u) {
  const l = P.meshes.filter(m => /top|pant|coat|trim|plate|shoe|wrap/.test(m.userData.k)).map(m => { const s = m.geometry, g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, s.attributes[k]); const ix = s.index.array; g.setIndex(new T.BufferAttribute(ix instanceof Uint32Array ? ix : Uint32Array.from(ix), 1)); return g; }), g = mergeGeometries(l);
  const m = new T.SkinnedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...u, o: { value: 1 } }, vertexShader: `#include <skinning_pars_vertex>
uniform float gT;varying vec3 N,E;varying float F,Y;void main(){vec3 transformed=position;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);float f=sin(w.x*19.+gT*6.)*sin(w.z*17.-gT*5.)+.6*sin(w.y*15.-gT*12.+w.x*8.);w.xyz+=n*(.03+.012*f);w.y+=max(0.,f)*.085*smoothstep(-.2,.7,n.y+.35);F=f;Y=w.y;vec4 v=viewMatrix*w;N=normalize(mat3(viewMatrix)*n);E=normalize(-v.xyz);gl_Position=projectionMatrix*v;}`,
    fragmentShader: 'varying vec3 N,E;varying float F,Y;uniform float gK,gY,o;void main(){float k=smoothstep(0.,.14,gK*2.5-(Y-gY)),f=pow(1.-abs(dot(normalize(N),normalize(E))),2.4);vec3 c=mix(vec3(1.,.36,.02),vec3(1.,.72,.2),f)*(f*.95+.012)*(.7+.35*F);gl_FragColor=vec4(max(c,vec3(0.))*k*o,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.bind(P.rig.skel, new T.Matrix4()); m.frustumCulled = false; m.renderOrder = 4; m.visible = false; return m;
}
const quill = (l, w) => { const q = [], n = 5, W = k => w * Math.sin(PI * Math.pow(k, .62)) + .003; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const e of [1, -1]) q.push(0, a * l, 0, e * W(a), a * l - W(a) * .8, 0, e * W(b), b * l - W(b) * .8, 0, 0, a * l, 0, e * W(b), b * l - W(b) * .8, 0, 0, b * l, 0); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); return g; };
// Cánh ưng bằng sét sau lưng: khép khi đứng, xoè khi lướt, tung chiêu
export class Wings {
  constructor(scene) {
    this.root = new T.Group(); this.root.visible = false; this.k = 0; this.sp = 0; this.m = glow('#ffae1a', .4, { k: 1.4 }); this.s = [1, -1].map(e => {
      const c = new T.CatmullRomCurve3([V(e * .04, 0, 0), V(e * .26, .3, -.06), V(e * .56, .4, -.05), V(e * .86, .2, 0)]), l = [new T.TubeGeometry(c, 14, .013, 5)]; for (let i = 0; i < 9; i++) { const k = i / 8, b = c.getPoint(k); l.push(quill(.34 + .42 * Math.sin(k * 2.2), .05).rotateZ(e * (PI + .1 + k * k * 1.15)).translate(b.x, b.y, b.z)); if (i % 2) l.push(quill(.2 + .16 * k, .042).rotateZ(e * (PI + .2 + k * k)).translate(b.x, b.y, b.z - .03)); }
      const g = mergeGeometries(l.map(q => { const o = q.index ? q.toNonIndexed() : q; for (const n in o.attributes) if (n !== 'position') o.deleteAttribute(n); return o; })), m = new T.Mesh(g, this.m), h = new T.Group(); m.renderOrder = 5; m.frustumCulled = false; h.add(m); h.userData.e = e; this.root.add(h); return h; }); scene.add(this.root);
  }
  sync(a, on, open, mine, t, dt) { this.k += ((on ? 1 : 0) - this.k) * Math.min(1, dt * 6); this.sp += ((open ? 1 : 0) - this.sp) * Math.min(1, dt * (open ? 14 : 5)); this.root.visible = this.k > .03; if (!this.root.visible) return; const b = a.P.bone('spine_03').matrixWorld.elements, o = this.sp; this.root.position.set(b[12] - Math.sin(a.yaw) * .14, b[13] + .02, b[14] - Math.cos(a.yaw) * .14); this.root.rotation.set(0, a.yaw, 0); this.root.scale.setScalar(this.k * (.82 + .4 * o)); this.m.opacity = (mine ? .26 : .5) * (.85 + .15 * Math.sin(t * 13)); const fl = Math.sin(t * 4.5) * .07; for (const g of this.s) { const e = g.userData.e; g.rotation.set(0, e * (.95 - .7 * o + fl), e * (-.2 + .3 * o + fl)); } }
  free() { this.root.removeFromParent(); this.s.forEach(g => g.children[0].geometry.dispose()); this.m.dispose(); }
}
// Kiếm ánh sáng và vệt chém trăng khuyết
export function ray() { const g = new T.Group(), a = new T.Mesh(quill(1.25, .05).rotateX(PI / 2).translate(0, 0, -.5), glow('#ffca45', .95, { k: 2.6 })), b = new T.Mesh(quill(1.0, .02).rotateX(PI / 2).rotateZ(PI / 2).translate(0, 0, -.4), glow('#fff3c4', 1, { k: 3 })), c = a.clone(); c.material = a.material; c.rotation.z = PI / 2; g.add(a, b, c); return g; }
export function cres() { const s = new T.Shape(), n = 18, P = (r, a, d) => [Math.sin(a) * r, Math.cos(a) * r - d]; for (let i = 0; i <= n; i++) { const a = -1.25 + 2.5 * i / n; s[i ? 'lineTo' : 'moveTo'](...P(1, a, .55)); } for (let i = n; i >= 0; i--) { const a = -1.25 + 2.5 * i / n; s.lineTo(...P(1.02 - .34 * Math.cos(a * 1.25) ** 1.2, a, .55)); } const g = new T.ShapeGeometry(s).rotateX(PI / 2), o = new T.Group(), m = new T.Mesh(g, glow('#ffc12e', .85, { k: 2.3 })), q = new T.Mesh(g, glow('#fff0b8', .7, { k: 2 })); q.scale.set(.82, 1, .86); o.add(m, q); o.rotation.z = .5; const G = new T.Group(); G.add(o); return G; }
// Cột sáng nở ra rồi tắt: giữa sáng, rìa mờ, càng cao càng nhạt nên không che màn hình
export function pillar(F, x, y, z, r, h, t, I = 1) {
  const m = new T.Mesh(new T.CylinderGeometry(.75, 1, h, 24, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, blending: T.AdditiveBlending, uniforms: { o: { value: 1 } }, vertexShader: 'varying vec3 N,E;varying float Y;void main(){Y=uv.y;vec4 v=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);E=normalize(-v.xyz);gl_Position=projectionMatrix*v;}', fragmentShader: 'varying vec3 N,E;varying float Y;uniform float o;void main(){float f=pow(max(0.,dot(normalize(N),normalize(E))),3.),k=f*pow(1.-Y,1.6)*o;gl_FragColor=vec4((vec3(1.,.5,.05)+vec3(.6,.5,.3)*f*f)*k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); m.position.set(x, y + h / 2, z); F.temp(m, t, k => { const e = 1 - (1 - k) ** 3; m.scale.set(r * (.3 + .7 * e), 1, r * (.3 + .7 * e)); m.material.uniforms.o.value = I * (1 - k) ** 1.4; });
}
