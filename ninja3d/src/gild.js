// Dạng vàng của Chớp và dạng xanh của Khánh: ánh sáng phủ từ chân lên đầu; áo choàng ánh sáng, cánh ưng bằng sét, luồng khí; Cầu Kiếm, mười kiếm, luồng chưởng xanh.
import * as T from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'; import { glow, V } from './fx.js';
const PI = Math.PI;
// Vá thêm vào vật liệu sẵn có, nên nếp vải, khuôn mặt vẫn rõ dưới lớp vàng
const SKIN = '#include <project_vertex>\nvGw=(modelMatrix*vec4(transformed,1.)).xyz;vGo=position;';
// kind: loại mảnh ('skin' da mặt, 'eye' mắt để nguyên, '' là vật cứng gắn ngoài, còn lại là quần áo). Thân vàng tự sáng: giữa vàng nhạt, nếp gấp và rìa cam, thêm hoa văn tia sét sẫm màu
export function gildMat(m, u, kind = '') {
  if (!m.isMeshStandardMaterial || m.userData.gild || kind === 'eye') return; m.userData.gild = 1; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { gS: { value: kind === 'skin' ? 1 : 0 }, gR: { value: /^(|skin|hair|brow)$/.test(kind) ? 0 : 1 } }); s.vertexShader = 'varying vec3 vGw,vGo;\n' + s.vertexShader.replace('#include <project_vertex>', SKIN);
    s.fragmentShader = `varying vec3 vGw,vGo;uniform float gK,gT,gY,gS,gR;
float gz(float x){return abs(fract(x)-.5)*2.;}
float gmark(vec3 p){float x=abs(p.x),k=0.;
if(p.y>1.41&&x>.19){vec2 q=vec2((x-.285)/.08,(p.z+.03)/.062);float d=abs(q.x)+abs(q.y),b=abs(q.y-(gz(q.x*.9+.25)-.5)*.75);k=max(k,smoothstep(.66,.72,d)*smoothstep(1.04,.98,d));k=max(k,smoothstep(.2,.14,b)*smoothstep(.62,.54,d));}
if(x<.21&&p.y>.98&&p.y<1.44){float c=.078+.03*(gz(p.y*7.)-.5)+(p.y-1.2)*.06,w=.015*smoothstep(.98,1.12,p.y)*smoothstep(1.45,1.36,p.y);k=max(k,smoothstep(w,w-.004,abs(x-c)));}
if(x>.46){float a=atan(p.z+.03,p.y-1.43)*1.592,w=.012+.012*gz(a);k=max(k,max(smoothstep(w,w-.004,abs(x-.55)),smoothstep(w*.7,w*.7-.004,abs(x-.615))));}
if(p.y<.62&&x<.3){float a=atan(p.z,x-.1)*1.592,w=.014+.02*gz(a);k=max(k,max(smoothstep(w,w-.005,abs(p.y-.47)),smoothstep(w*.7,w*.7-.005,abs(p.y-.39))));}
return k;}
` + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat gh=vGw.y-gY,gk=gK<=0.?0.:smoothstep(0.,.14,gK*2.5-gh),gl=sqrt(dot(max(diffuseColor.rgb,vec3(0.)),vec3(.3,.59,.11))),gm=0.;\ngm=gk>0.&&gR>.5?gmark(vGo):0.;\ndiffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.,.56,.05)*.42,vec3(.02,.008,.004),gm),gk);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,gk);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(gk>0.){float fc=abs(dot(normalize(vViewPosition),normal)),up=normal.y*.5+.5,s=fc*.72+up*.28,fl=sin(vGo.x*41.+vGo.z*33.+sin(vGo.y*8.-gT*2.6)*1.5)*sin(vGo.y*5.-gT*3.7+vGo.x*17.);
vec3 c=mix(vec3(.9,.15,.0),vec3(1.06,.42,.01),smoothstep(.25,.6,s));c=mix(c,vec3(1.18,.8,.13),smoothstep(.62,.95,s)*(.75+.25*fl));c=mix(c,vec3(1.,.27,.0),smoothstep(.5,.95,fl)*.55);
c*=mix(.86,.3+.72*gl,gS);float ed=smoothstep(.2,.0,abs(gK*2.5-gh-.1))*step(gK,.98);
totalEmissiveRadiance=mix(totalEmissiveRadiance,mix(c*.84,vec3(.05,.012,.0),gm),gk)+vec3(1.,.85,.5)*ed*3.;}`);
  }; m.customProgramCacheKey = () => 'gild'; m.needsUpdate = true;
}
// Khánh hoá xanh: tóc xanh sáng, ngọn bốc lên như lửa; quần áo và da giữ màu, viền rực xanh, mạch sáng chạy khắp người
export function azureMat(m, u, kind = '') {
  if (!m.isMeshStandardMaterial || m.userData.gild || kind === 'eye') return; const hair = /hair|brow/.test(kind), lift = m.vertexColors; m.userData.gild = 1; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = 'varying vec3 vGw,vGo;uniform float gK,gT;\n' + (lift ? 'attribute float up;varying float vUp;\n' : '') + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>' + (lift ? '\nvUp=up;transformed+=vec3(.012*sin(gT*11.+position.x*70.),.062+.016*sin(gT*14.+position.x*90.+position.z*60.),-.012)*up*up*gK;' : '')).replace('#include <project_vertex>', SKIN);
    s.fragmentShader = 'varying vec3 vGw,vGo;uniform float gK,gT,gY;\n' + (lift ? 'varying float vUp;\n' : '') + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat gh=vGw.y-gY,gk=gK<=0.?0.:smoothstep(0.,.14,gK*2.5-gh);' + (hair ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.015,.16,.75),gk);' : ''))
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(gk>0.){float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);${hair ? `float w=${lift ? 'vUp' : '.3'};vec3 c=mix(vec3(.0,.05,.5),vec3(.015,.3,1.25),w)+vec3(.05,.35,1.)*fr*.5;` : 'vec3 q=vGo*vec3(9.,7.,9.);float w=sin(q.x*1.7+sin(q.y*2.3+gT*2.)*1.4)+sin(q.y*1.9-gT*3.+sin(q.z*2.7)*1.6)+sin(q.z*2.1+q.x),ln=smoothstep(.08,.0,abs(w*.33))*(.5+.5*sin(vGo.y*14.-gT*11.));vec3 c=vec3(.0,.03,.13)+vec3(.02,.36,1.5)*fr*1.5+vec3(.1,.6,1.4)*ln*.6;'}
float ed=smoothstep(.2,.0,abs(gK*2.5-gh-.1))*step(gK,.98);totalEmissiveRadiance+=c*gk+vec3(.4,.8,1.)*ed*3.;}`);
  }; const key = 'azu' + (hair ? 1 : 0) + (lift ? 1 : 0); m.customProgramCacheKey = () => key; m.needsUpdate = true;
}
// Áo choàng ánh sáng: gộp mọi mảnh quần áo (trừ mặt, tóc, bàn tay) thành một lưới, phồng ra và bốc lên như lửa
export function mantle(P, u, c = ['1.,.36,.02', '1.,.72,.2']) {
  const l = P.meshes.filter(m => /top|pant|coat|trim|plate|shoe|wrap/.test(m.userData.k)).map(m => { const s = m.geometry, g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, s.attributes[k]); const ix = s.index.array; g.setIndex(new T.BufferAttribute(ix instanceof Uint32Array ? ix : Uint32Array.from(ix), 1)); return g; }), g = mergeGeometries(l);
  const m = new T.SkinnedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...u, o: { value: 1 } }, vertexShader: `#include <skinning_pars_vertex>
uniform float gT;varying vec3 N,E;varying float F,Y;void main(){vec3 transformed=position;vec3 objectNormal=normal;
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vec3 n=normalize(mat3(modelMatrix)*objectNormal);float f=sin(w.x*19.+gT*6.)*sin(w.z*17.-gT*5.)+.6*sin(w.y*15.-gT*12.+w.x*8.);w.xyz+=n*(.02+.01*f);w.y+=max(0.,f)*.055*smoothstep(-.2,.7,n.y+.35);F=f;Y=w.y;vec4 v=viewMatrix*w;N=normalize(mat3(viewMatrix)*n);E=normalize(-v.xyz);gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 N,E;varying float F,Y;uniform float gK,gY,o;void main(){float k=smoothstep(0.,.14,gK*2.5-(Y-gY)),f=pow(1.-abs(dot(normalize(N),normalize(E))),2.4);vec3 c=mix(vec3(${c[0]}),vec3(${c[1]}),f)*(f*.95+.012)*(.7+.35*F);gl_FragColor=vec4(max(c,vec3(0.))*k*o,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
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
// Vệt chém trăng khuyết
export function cres() { const s = new T.Shape(), n = 18, P = (r, a, d) => [Math.sin(a) * r, Math.cos(a) * r - d]; for (let i = 0; i <= n; i++) { const a = -1.25 + 2.5 * i / n; s[i ? 'lineTo' : 'moveTo'](...P(1, a, .55)); } for (let i = n; i >= 0; i--) { const a = -1.25 + 2.5 * i / n; s.lineTo(...P(1.02 - .34 * Math.cos(a * 1.25) ** 1.2, a, .55)); } const g = new T.ShapeGeometry(s).rotateX(PI / 2), o = new T.Group(), m = new T.Mesh(g, glow('#ffc12e', .85, { k: 2.3 })), q = new T.Mesh(g, glow('#fff0b8', .7, { k: 2 })); q.scale.set(.82, 1, .86); o.add(m, q); o.rotation.z = .5; const G = new T.Group(); G.add(o); return G; }
// Cột sáng nở ra rồi tắt: giữa sáng, rìa mờ, càng cao càng nhạt nên không che màn hình
export function pillar(F, x, y, z, r, h, t, I = 1, c = '1.,.5,.05') {
  const m = new T.Mesh(new T.CylinderGeometry(.75, 1, h, 24, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, blending: T.AdditiveBlending, uniforms: { o: { value: 1 } }, vertexShader: 'varying vec3 N,E;varying float Y;void main(){Y=uv.y;vec4 v=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);E=normalize(-v.xyz);gl_Position=projectionMatrix*v;}', fragmentShader: `varying vec3 N,E;varying float Y;uniform float o;void main(){float f=pow(max(0.,dot(normalize(N),normalize(E))),3.),k=f*pow(1.-Y,1.6)*o;gl_FragColor=vec4((vec3(${c})+vec3(.6,.5,.3)*f*f)*k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.position.set(x, y + h / 2, z); F.temp(m, t, k => { const e = 1 - (1 - k) ** 3; m.scale.set(r * (.3 + .7 * e), 1, r * (.3 + .7 * e)); m.material.uniforms.o.value = I * (1 - k) ** 1.4; });
}
const GLSL = 'float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}', OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
const add = (vs, fs, u, side = T.FrontSide, blending = T.AdditiveBlending) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending, side, uniforms: u, vertexShader: vs, fragmentShader: fs });
const VS = 'varying vec3 P,N,E;void main(){P=position;vec4 v=modelViewMatrix*vec4(position,1.);N=normalize(normalMatrix*normal);E=normalize(-v.xyz);gl_Position=projectionMatrix*v;}';
const VB = VS.replace('varying vec3 P,N,E;', 'varying vec3 P,N,E,X;').replace('E=normalize', 'X=normalMatrix*vec3(0.,0.,1.);E=normalize'); // X: trục của luồng chưởng
// Luồng khí xanh bốc quanh người: vỏ hình ngọn lửa, chỉ sáng ở rìa nên không che nhân vật
export function kiAura() {
  const pr = new T.SplineCurve([[.34, 0], [.54, .14], [.63, .55], [.6, 1.05], [.48, 1.6], [.3, 2.1], [.1, 2.5], [.01, 2.7]].map(a => new T.Vector2(...a))).getPoints(34), g = new T.LatheGeometry(pr, 48), u = { t: { value: 0 }, o: { value: 0 } }, m = new T.Mesh(g, add('uniform float t;varying vec3 P,N,E;void main(){vec3 p=position;float a=atan(p.x,p.z),k=p.y/2.7,w=sin(a*5.+k*9.-t*13.)+.7*sin(a*9.-k*14.-t*19.+1.7*sin(a*2.));p.xz*=1.+w*.11*smoothstep(.02,.5,k);p.y+=(.2*sin(a*7.+t*6.)+.16*sin(a*4.-t*10.))*k*k*1.6;P=vec3(a,k,w);vec4 v=modelViewMatrix*vec4(p,1.);N=normalize(normalMatrix*normal);E=normalize(-v.xyz);gl_Position=projectionMatrix*v;}', `varying vec3 P,N,E;uniform float t,o;${GLSL}void main(){float f=1.-abs(dot(normalize(N),normalize(E))),s=sin(P.x),q=cos(P.x),z=n(vec3(s*5.,P.y*3.2-t*3.6,q*5.))*.62+n(vec3(s*11.,P.y*7.-t*6.,q*11.))*.38,k=smoothstep(.3+.32*P.y,.62+.3*P.y,z+.12*f)*(.1+.9*pow(f,1.5))*smoothstep(0.,.06,P.y)*pow(max(0.,1.-P.y),.35);vec3 c=mix(vec3(.0,.13,1.),vec3(.3,.8,1.4),smoothstep(.25,.75,k));gl_FragColor=vec4(c*k*o*1.6,1.);${OUT}}`, u, T.DoubleSide)); m.frustumCulled = false; m.renderOrder = 5; m.userData.u = u; return m;
}
// Một thanh kiếm, mũi hướng +Y; dùng cho vành kiếm và mười kiếm
const flat = l => mergeGeometries(l.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k in q.attributes) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k); return q; }));
let SW; export const sword = () => (SW ||= flat([new T.CylinderGeometry(.052, .062, .74, 4, 1).scale(1, 1, .3).translate(0, .37, 0), new T.ConeGeometry(.052, .2, 4).scale(1, 1, .3).translate(0, .84, 0), new T.BoxGeometry(.24, .045, .06).translate(0, -.02, 0), new T.CylinderGeometry(.02, .024, .24, 7).translate(0, -.16, 0), new T.SphereGeometry(.035, 8, 6).translate(0, -.3, 0)]));
let SM; const steel = () => (SM ||= new T.MeshStandardMaterial({ color: '#ffc23a', metalness: .85, roughness: .26, emissive: '#ff9a14', emissiveIntensity: .75, envMapIntensity: 1.5 }));
// Cầu Kiếm: lõi sáng cuộn xoáy, ba vành kiếm quay khác hướng như lưỡi cưa
const RG = new Map(), wheel = (n, r) => { const k = n + ':' + r; if (!RG.has(k)) RG.set(k, flat(Array.from({ length: n }, (_, i) => sword().clone().rotateZ(-.5).translate(0, r, 0).rotateZ(i / n * PI * 2)))); return RG.get(k); };
export function swordBall() {
  const g = new T.Group(), u = { t: { value: 0 }, o: { value: 1 } }, core = new T.Mesh(new T.SphereGeometry(.66, 36, 26), new T.ShaderMaterial({ transparent: true, uniforms: u, vertexShader: VS, fragmentShader: `varying vec3 P,N,E;uniform float t,o;void main(){float f=max(0.,dot(normalize(N),normalize(E))),a=atan(P.z,P.x),y=P.y*1.5;float s=sin(a*4.+y*8.-t*17.+1.5*sin(y*6.+t*5.)),q=sin(a*7.-y*12.-t*26.+sin(a*2.+t*7.)),b=smoothstep(.1,.95,s*.6+q*.5);vec3 c=mix(vec3(.75,.2,.0),vec3(1.2,.62,.05),b)+vec3(1.6,1.2,.5)*pow(b,5.)*.7+vec3(1.2,.9,.45)*pow(f,7.)*.5+vec3(1.4,.5,.03)*pow(1.-f,2.);gl_FragColor=vec4(c,o);${OUT}}` })), hu = { t: u.t, o: { value: 1 } }, halo = new T.Mesh(new T.SphereGeometry(.98, 28, 20), add(VS, `varying vec3 P,N,E;uniform float t,o;${GLSL}void main(){float f=pow(1.-abs(dot(normalize(N),normalize(E))),2.4),z=n(P*4.+vec3(0.,t*3.,t*2.));gl_FragColor=vec4(mix(vec3(1.,.35,.02),vec3(1.2,.85,.3),z*f)*f*(.35+z)*o,1.);${OUT}}`, hu));
  const w = [[10, .72, 0, 0], [8, .7, PI / 2, .35], [8, .7, .5, PI / 2]].map(([n, r, x, y]) => { const h = new T.Group(), m = new T.Mesh(wheel(n, r), steel()); m.userData.keep = true; h.rotation.set(x, y, 0); h.add(m); g.add(h); return m; }); g.add(core, halo);
  g.userData.f = (t, k, see = 1) => { g.scale.setScalar(Math.max(.001, k)); u.t.value = t % 100; u.o.value = see; hu.o.value = .6 + .4 * see; core.scale.setScalar(.97 + .05 * Math.sin(t * 27)); w.forEach((m, i) => { m.rotation.z = t * [19, -16, 14][i]; }); }; return g;
}
// Mười thanh kiếm cắm quanh sân cùng cột sáng mảnh
export function tenSwords() { const g = new T.Group(), a = new T.InstancedMesh(sword(), steel(), 10), b = new T.InstancedMesh(new T.CylinderGeometry(.02, .035, 3.4, 6, 1, true).translate(0, 1.7, 0), glow('#ffc53a', .5, { k: 2 }), 10); a.userData.keep = true; for (const m of [a, b]) { m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); } g.add(a, b); g.userData = { a, b }; return g; }
// Lam Chưởng: luồng khí dài 1 m theo +Z rồi kéo giãn; lõi trắng xanh, vỏ cuộn chạy, hai dải xoắn quấn quanh
export function kiBeam() {
  const g = new T.Group(), body = new T.Group(), u = { t: { value: 0 }, o: { value: 1 }, l: { value: 1 } }, cy = (a, b) => new T.CylinderGeometry(a, b, 1, 28, 1, true).rotateX(PI / 2).translate(0, 0, .5), core = new T.Mesh(cy(.62, .5), add(VB, `varying vec3 P,N,E,X;uniform float t,o,l;${GLSL}void main(){vec3 e=normalize(E),x=normalize(X);float f=abs(dot(normalize(N),normalize(e-x*dot(e,x)))),z=n(vec3(P.xy*5.,P.z*l*1.2-t*22.)),a=smoothstep(.0,.55,f);vec3 c=mix(vec3(.01,.16,1.1),vec3(.12,.62,1.5),smoothstep(.25,.7,f+.25*z));c=mix(c,vec3(1.1,1.3,1.5),smoothstep(.72,1.,f+.18*z-.08));gl_FragColor=vec4(c,a*o);${OUT}}`, u, T.FrontSide, T.NormalBlending)), sh = new T.Mesh(cy(1, .8), add(VB, `varying vec3 P,N,E,X;uniform float t,o,l;${GLSL}void main(){vec3 e=normalize(E),x=normalize(X);float f=1.-abs(dot(normalize(N),normalize(e-x*dot(e,x)))),a=atan(P.y,P.x),z=n(vec3(sin(a)*2.5,cos(a)*2.5,P.z*l*.9-t*17.)),r=smoothstep(.72,1.,sin(a*2.+P.z*l*2.2-t*24.));gl_FragColor=vec4((vec3(.0,.16,1.1)*pow(f,1.6)*(.5+z)+vec3(.15,.6,1.4)*r*(.25+f*.6))*o,1.);${OUT}}`, u)), head = new T.Mesh(new T.SphereGeometry(1.25, 24, 16), add(VS, `varying vec3 P,N,E;uniform float t,o;${GLSL}void main(){float f=abs(dot(normalize(N),normalize(E))),z=n(P*3.+vec3(0.,0.,t*16.));gl_FragColor=vec4((vec3(.05,.35,1.3)*pow(1.-f,1.5)*(.4+z)+vec3(.5,.85,1.2)*pow(f,3.)*.8)*o,1.);${OUT}}`, u));
  const tail = new T.Mesh(new T.SphereGeometry(1, 24, 16), add(VS, `varying vec3 P,N,E;uniform float t,o;${GLSL}void main(){float f=abs(dot(normalize(N),normalize(E))),z=n(P*4.+vec3(0.,t*9.,0.));gl_FragColor=vec4(mix(vec3(.02,.22,1.2),vec3(1.,1.25,1.5),smoothstep(.45,1.,f+.2*z-.05)),smoothstep(.0,.6,f)*o);${OUT}}`, u, T.FrontSide, T.NormalBlending)); // quả khí ở lòng bàn tay, che miệng ống
  body.add(core, sh); g.add(body, head, tail); for (const m of [core, sh, head, tail]) { m.frustumCulled = false; m.renderOrder = 6; }
  g.userData.f = (t, l, r, o) => { u.t.value = t % 100; u.o.value = o; u.l.value = l; body.scale.set(r, r, Math.max(.05, l)); tail.scale.setScalar(r * (.7 + .05 * Math.sin(t * 34))); head.position.z = l; head.scale.setScalar(r * (1 + .08 * Math.sin(t * 40))); }; return g;
}
export const kiBall = () => { const g = new T.Group(), a = new T.Mesh(new T.SphereGeometry(.13, 14, 10), glow('#8fd0ff', 1, { k: 2.6, m: { side: T.FrontSide } })), b = new T.Mesh(new T.SphereGeometry(.24, 14, 10), glow('#1f5cff', .4, { k: 1.8, m: { side: T.FrontSide } })); g.add(a, b); return g; };
