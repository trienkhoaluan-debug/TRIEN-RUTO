import * as T from 'three';
import { FIGHTERS, CAKES } from './data.js';
import { buildWorld, makeFighter, poseFighter, makeCake, glowTex } from './models.js';

const MAXP = 900;
export class View {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap;
    this.scene = new T.Scene(); this.scene.background = new T.Color(0x0d2b2e); this.scene.fog = new T.Fog(0x0d2b2e, 24, 58);
    this.cam = new T.PerspectiveCamera(38, 1, .5, 90); this.look = new T.Vector3(); this.shake = 0; this.time = 0;
    this.scene.add(new T.HemisphereLight(0xa9d8d2, 0x3a4a3c, 1.5));
    const sun = this.sun = new T.DirectionalLight(0xffdfb0, 2.3); sun.position.set(-9, 17, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 18, bottom: -18, near: 1, far: 50 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .03; this.scene.add(sun);
    buildWorld(this.scene);
    this.cakes = CAKES.map(([x, z]) => { const m = makeCake(); m.position.set(x, 0, z); this.scene.add(m); return m; });
    this.f = []; this.shots = new Map(); this.fx = []; this.glow = glowTex();
    this.mkParticles(); this.q = 'auto'; this.ratio = 1; this.ft = 16; this.adj = 0; this.resize();
  }
  setQuality(q) { this.q = q; this.ratio = q === 'low' ? .8 : q === 'high' ? 2 : 1.5; const s = q !== 'low'; if (this.r.shadowMap.enabled !== s) { this.r.shadowMap.enabled = s; this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); } this.resize(); }
  resize() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.ratio)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 58 : 38; this.cam.updateProjectionMatrix(); }
  // Tự hạ/tăng độ phân giải để giữ khung hình mượt.
  adapt(dt) {
    this.ft += (Math.min(60, dt * 1000) - this.ft) * .04; if (this.q !== 'auto' || (this.adj += dt) < 1.5) return; this.adj = 0;
    const top = Math.min(devicePixelRatio || 1, 2); let n = this.ratio;
    if (this.ft > 19.5 && n > .7) n = Math.max(.7, n - .2); else if (this.ft < 14 && n < top) n = Math.min(top, n + .1);
    if (n !== this.ratio) { this.ratio = n; this.resize(); }
  }
  mkParticles() {
    const g = new T.BufferGeometry(), n = MAXP; this.P = { pos: new Float32Array(n * 3), col: new Float32Array(n * 4), size: new Float32Array(n), v: new Float32Array(n * 3), life: new Float32Array(n), max: new Float32Array(n), gr: new Float32Array(n), s0: new Float32Array(n), i: 0 };
    g.setAttribute('position', new T.BufferAttribute(this.P.pos, 3)); g.setAttribute('aC', new T.BufferAttribute(this.P.col, 4)); g.setAttribute('aS', new T.BufferAttribute(this.P.size, 1));
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { h: { value: 600 } },
      vertexShader: 'attribute vec4 aC;attribute float aS;varying vec4 c;uniform float h;void main(){c=aC;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=aS*h/-p.z;}',
      fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d);if(a*c.a<.01)discard;gl_FragColor=vec4(mix(c.rgb,vec3(1.),smoothstep(.5,0.,d)*.55),a*c.a);}' });
    this.pm = new T.Points(g, m); this.pm.frustumCulled = false; this.scene.add(this.pm);
  }
  puff(x, y, z, n, { c = 0xffffff, sp = 4, up = 3, life = .5, size = .4, gr = 8, dir = null, spread = 6.28 } = {}) {
    const P = this.P, col = new T.Color(c); if (this.q === 'low') n = Math.ceil(n / 2);
    while (n--) {
      const i = P.i = (P.i + 1) % MAXP, a = dir === null ? Math.random() * 6.28 : dir + (Math.random() - .5) * spread, s = sp * (.3 + Math.random() * .8);
      P.pos.set([x, y, z], i * 3); P.v.set([Math.sin(a) * s, Math.random() * up, Math.cos(a) * s], i * 3); P.col.set([col.r, col.g, col.b, 1], i * 4);
      P.life[i] = P.max[i] = life * (.6 + Math.random() * .6); P.gr[i] = gr; P.s0[i] = size * (.6 + Math.random() * .8);
    }
  }
  mesh(geo, c, x, y, z, life, tick, op = .9) {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
    m.position.set(x, y, z); this.scene.add(m); this.fx.push({ m, t: 0, life, tick, op }); return m;
  }
  ring(x, z, r, c, life = .45, y = .08) { const m = this.mesh(this.gR ||= new T.RingGeometry(.78, 1, 48).rotateX(-Math.PI / 2), c, x, y, z, life, (o, k) => o.scale.setScalar(.2 + r * (1 - (1 - k) ** 3))); return m; }
  slash(x, z, f, r, c, tilt = 0, dir = 1, y = 1) {
    const g = this.gS ||= (() => { const g = new T.RingGeometry(.55, 1, 28, 1, 0, 2.5).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i <= 28; i++) { const k = Math.sin(i / 28 * Math.PI) ** .6, j = i; const ox = p.getX(j + 29), oz = p.getZ(j + 29); p.setXYZ(j, ox * (1 - .42 * k), 0, oz * (1 - .42 * k)); } return g; })();
    const m = this.mesh(g, c, x, y, z, .2, (o, k) => { o.scale.setScalar(r * (.75 + k * .35)); o.rotation.y = f - 2.82 + dir * (k - .5) * 1.5; }, 1);
    m.rotation.order = 'YXZ'; m.rotation.set(0, f - 2.82, tilt); m.scale.setScalar(r); return m;
  }
  pillar(x, z, r, c, h, life = .55) { return this.mesh(this.gC ||= new T.CylinderGeometry(1, 1, 1, 22, 1, true).translate(0, .5, 0), c, x, 0, z, life, (o, k) => o.scale.set(r * (1 - k * .5), h * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2), r * (1 - k * .5)), .65); }

  setPlayers(list) {
    for (const m of this.f) { this.scene.remove(m.g); m.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
    this.f = list.map((p, i) => {
      const m = makeFighter(p.fi), g = new T.Group(); g.add(m.root); m.g = g;
      const c = p.color; m.ring = new T.Mesh(new T.RingGeometry(.68, .82, 36).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .95, depthWrite: false })); m.ring.position.y = .04; g.add(m.ring);
      m.bub = new T.Mesh(new T.SphereGeometry(1.25, 20, 14), new T.MeshBasicMaterial({ color: 0x7cc8ff, transparent: true, opacity: .28, blending: T.AdditiveBlending, depthWrite: false })); m.bub.position.y = 1.1; m.bub.visible = false; g.add(m.bub);
      m.flash = 0; m.i = i; this.scene.add(g); return m;
    });
  }

  event(e, ps, me) {
    const p = ps[e.p], f = p && FIGHTERS[p.fi], c = f?.accent, dir = e.f || 0;
    const near = (x, z) => ps[me] ? Math.max(0, 1 - Math.hypot(x - ps[me].x, z - ps[me].z) / 11) : 0;
    if (e.k === 'act' && f) {
      if (e.a === 0) this.slash(e.x + Math.sin(dir) * .5, e.z + Math.cos(dir) * .5, dir, f.atk.range, c, e.c === 2 ? .5 : 0, e.c === 1 ? -1 : 1);
      if (e.a === 4 || (e.a === 2 && p.fi < 2)) this.puff(e.x, .3, e.z, 12, { c: e.a === 4 ? 0xbfe0d6 : c, dir: dir + Math.PI, spread: 1, sp: 7, up: 2, size: .5 });
      if (e.a === 3) { this.ring(e.x, e.z, 3, c, .5); this.puff(e.x, 1, e.z, 30, { c, sp: 6, up: 8, size: .4 }); this.shake = Math.max(this.shake, .25 * near(e.x, e.z)); }
    } else if (e.k === 'hit') {
      const m = this.f[e.p]; if (m) m.flash = 1; const sc = FIGHTERS[ps[e.s]?.fi]?.accent || 0xffffff;
      this.puff(e.x, 1.1, e.z, e.h ? 14 : 8, { c: sc, sp: 7, up: 5, size: .34, life: .35 }); if (e.p === me || e.s === me) this.shake = Math.max(this.shake, e.h ? .22 : .1);
    } else if (e.k === 'warn') this.ring(e.x, e.z, e.r, e.zk === 2 ? 0x4aa8ff : c || 0xffffff, Math.max(.3, e.d + .1));
    else if (e.k === 'boom') {
      const x = e.x, z = e.z2;
      if (e.z === 0) { this.ring(x, z, e.r, 0xff7a3a); this.puff(x, .7, z, 34, { c: 0xff6a2a, sp: 8, up: 7, size: .6 }); this.puff(x, .7, z, 12, { c: 0xffd24a, sp: 4, up: 9, size: .4 }); }
      if (e.z === 1) { this.ring(x, z, e.r, 0xe08a2c, .5); this.ring(x, z, e.r * .65, 0xffd08a, .4); this.puff(x, .2, z, 40, { c: 0xd9a066, sp: 10, up: 5, size: .6 }); }
      if (e.z === 2) { this.pillar(x, z, e.r * .8, 0x4aa8ff, 6); this.ring(x, z, e.r, 0xaadcff); this.puff(x, .4, z, 40, { c: 0x8fd0ff, sp: 5, up: 13, size: .5, life: .8, gr: 18 }); }
      if (e.z === 3) { this.pillar(x, z, e.r * .55, 0xe08a2c, 3.4, .4); this.puff(x, .2, z, 16, { c: 0xd9a066, sp: 5, up: 10, size: .7, gr: 20 }); }
      this.shake = Math.max(this.shake, .4 * near(x, z));
    } else if (e.k === 'heal' && p) { this.puff(p.x, .4, p.z, 18, { c: 0x8ff0b0, sp: 1.6, up: 5, gr: 0, size: .35, life: .8 }); this.ring(p.x, p.z, 1.5, 0x8ff0b0); }
    else if (e.k === 'spawn') { this.pillar(e.x, e.z, .9, c || 0xffffff, 5, .6); this.ring(e.x, e.z, 2, c || 0xffffff); }
    else if (e.k === 'blink') { this.puff(e.x, .8, e.z, 24, { c: 0xff5136, sp: 4, up: 4, size: .5 }); }
    else if (e.k === 'wall') { this.puff(e.x, .8, e.z, 14, { c: 0xd8e6d8, sp: 6, up: 4 }); this.shake = Math.max(this.shake, .3 * near(e.x, e.z)); }
    else if (e.k === 'kill') { this.puff(e.x, 1, e.z, 50, { c: c || 0xffffff, sp: 7, up: 10, size: .6, life: .9, gr: 7 }); this.ring(e.x, e.z, 3.4, c || 0xffffff, .6); this.shake = Math.max(this.shake, .5 * near(e.x, e.z)); }
  }

  shotMesh(k) {
    const B = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, blending: o < 1 ? T.AdditiveBlending : T.NormalBlending, depthWrite: o === 1, side: T.DoubleSide });
    const g = new T.Group();
    if (k === 0) { const m = new T.Mesh(new T.ConeGeometry(.16, .95, 6).rotateX(Math.PI / 2), B(0xf6fff8)); m.scale.y = .4; g.add(m); }
    else if (k === 1) { g.add(new T.Mesh(new T.IcosahedronGeometry(.28, 1), B(0xffe08a)), new T.Mesh(new T.IcosahedronGeometry(.5, 1), B(0xff5a26, .55))); }
    else { const w = new T.CylinderGeometry(2.7, 2.9, 2.6, 28, 1, true, -1.15, 2.3).translate(0, 1.3, -1.6); g.add(new T.Mesh(w, B(0x3f9dff, .6))); const f = new T.Mesh(new T.TorusGeometry(2.7, .2, 8, 30, 2.3).rotateZ(-1.15 + Math.PI / 2 - 2.3 + 1.15).rotateX(Math.PI / 2), B(0xe8f8ff)); f.position.set(0, 2.6, -1.6); f.rotation.y = 0; g.add(f); }
    g.position.y = k === 2 ? 0 : 1; return g;
  }

  frame(dt, st, me) { // st: {p:[...], s:[...], c:[...]}
    this.time += dt; this.adapt(dt);
    st.p.forEach((s, i) => {
      const m = this.f[i]; if (!m) return; m.g.visible = !s.dead; if (s.dead) return;
      m.g.position.set(s.x, 0, s.z); m.root.rotation.y = s.face; poseFighter(m, s, dt, this.time);
      m.flash = Math.max(0, m.flash - dt * 7); m.mat.emissive.setRGB(m.flash * .9, m.flash * .8, m.flash * .7);
      m.bub.visible = s.shield > 0; if (s.shield > 0) m.bub.scale.setScalar(1 + Math.sin(this.time * 6) * .03);
      m.mat.transparent = s.inv > 0; m.mat.opacity = s.inv > 0 ? .55 + Math.sin(this.time * 30) * .2 : 1;
      const c = FIGHTERS[s.fi].accent;
      if (s.act === 3 && s.fi === 0) for (let j = 0; j < 2; j++) { const a = this.time * 14 + j * 3.14, r = .8 + Math.random() * 2.7; this.puff(s.x + Math.sin(a) * r, .2 + Math.random() * 2.4, s.z + Math.cos(a) * r, 1, { c: j ? c : 0xe8fff8, dir: a + 1.6, spread: .3, sp: 9, up: 3, gr: 0, size: .5, life: .4 }); }
      if (s.act === 3 && s.fi === 3 && Math.random() < dt * 14) this.slash(s.x, s.z, Math.random() * 6.28, 3.4, Math.random() < .5 ? 0xff5136 : 0xffc05a, (Math.random() - .5) * .9, Math.random() < .5 ? 1 : -1, .6 + Math.random());
      if ((s.act === 4 || (s.act === 2 && s.fi < 2)) && Math.random() < dt * 70) this.puff(s.x, .7, s.z, 1, { c, sp: .5, up: 1, gr: 0, size: .9, life: .3 });
      if (s.en >= 100 && Math.random() < dt * 14) this.puff(s.x + (Math.random() - .5), .1, s.z + (Math.random() - .5), 1, { c, sp: .2, up: 3, gr: 0, size: .3, life: .7 });
    });
    const seen = new Set();
    for (const s of st.s) {
      seen.add(s.u); let m = this.shots.get(s.u); if (!m) { m = this.shotMesh(s.k); this.shots.set(s.u, m); this.scene.add(m); }
      m.position.x = s.x; m.position.z = s.z; m.rotation.y = Math.atan2(s.vx, s.vz);
      if (s.k === 1) this.puff(s.x, 1, s.z, 1, { c: 0xff7a2a, sp: 1, up: 1, gr: 0, size: .55, life: .35 });
      if (s.k === 0 && Math.random() < .4) this.puff(s.x, 1, s.z, 1, { c: 0x3fc7b4, sp: .3, up: .3, gr: 0, size: .3, life: .25 });
      if (s.k === 2) this.puff(s.x + (Math.random() - .5) * 4, .2 + Math.random() * 2, s.z + (Math.random() - .5) * 2, 2, { c: 0x9ad8ff, sp: 2, up: 5, size: .45, life: .5 });
    }
    for (const [u, m] of this.shots) if (!seen.has(u)) { this.scene.remove(m); m.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.shots.delete(u); }
    this.cakes.forEach((m, i) => { m.visible = !!st.c[i]; m.position.y = .15 + Math.sin(this.time * 2.5 + i) * .1; m.rotation.y += dt; });
    this.fx = this.fx.filter(o => { o.t += dt; const k = Math.min(1, o.t / o.life); o.tick(o.m, k); o.m.material.opacity = o.op * (1 - k * k); if (k < 1) return true; this.scene.remove(o.m); o.m.material.dispose(); return false; });
    const P = this.P; for (let i = 0; i < MAXP; i++) if (P.life[i] > 0) { P.life[i] -= dt; const j = i * 3; P.v[j + 1] -= P.gr[i] * dt; for (let a = 0; a < 3; a++) P.pos[j + a] += P.v[j + a] * dt; if (P.pos[j + 1] < .05) P.pos[j + 1] = .05; const k = Math.max(0, P.life[i] / P.max[i]); P.col[i * 4 + 3] = k; P.size[i] = P.s0[i] * (.4 + k * .6); }
    const at = this.pm.geometry.attributes; at.position.needsUpdate = at.aC.needsUpdate = at.aS.needsUpdate = true;
    this.pm.material.uniforms.h.value = this.r.domElement.height / (2 * Math.tan(this.cam.fov * Math.PI / 360));
    const s = st.p[me]; this.shake = Math.max(0, this.shake - dt * 1.3);
    if (st.menu) { const m = this.cam.aspect > 1.15, t = s; this.look.set(t.x + (m ? 1.5 : 0), m ? 1.15 : .35, t.z); this.cam.position.set(t.x + (m ? 1.5 : 0) + Math.sin(this.time * .3) * .3, m ? 2.1 : 2.4, t.z + (m ? 6.2 : 8.5)); this.cam.lookAt(this.look); }
    else if (s) {
      const e = 1 - Math.exp(-dt * 7), tx = Math.max(-10, Math.min(10, s.x)), tz = Math.max(-8, Math.min(7, s.z)); if (this.look.y > .3) this.look.set(tx, 0, tz);
      this.look.x += (tx - this.look.x) * e; this.look.z += (tz - this.look.z) * e; this.look.y = 0; const h = this.shake * .6;
      this.cam.position.set(this.look.x + (Math.random() - .5) * h, 16.5 + (Math.random() - .5) * h, this.look.z + 13); this.cam.lookAt(this.look.x, .6, this.look.z);
    }
    this.r.render(this.scene, this.cam);
  }
  toScreen(x, y, z) { const v = (this._v ||= new T.Vector3()).set(x, y, z).project(this.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z < 1]; }
}
