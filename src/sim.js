// Luật chơi thuần tuý (không đụng tới hình ảnh) - máy chủ phòng chạy file này.
import { FIGHTERS, ARENA, OBSTACLES, SPAWNS, CAKES, RULES, actDef } from './data.js';

export const STEP = 1 / 60;
const R = .55;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

export function collide(o, r = R) {
  o.x = clamp(o.x, -ARENA.w + r, ARENA.w - r);
  o.z = clamp(o.z, -ARENA.h + r, ARENA.h - r);
  let hit = false;
  for (const c of OBSTACLES) {
    const dx = o.x - c.x, dz = o.z - c.z, m = c.r + r, d2 = dx * dx + dz * dz;
    if (d2 < m * m) {
      const d = Math.sqrt(d2) || .001;
      o.x = c.x + (dx / d || 1) * m; o.z = c.z + (dz / d) * m; hit = true;
    }
  }
  return hit;
}

export const emptyInput = () => ({ mx: 0, mz: 0, atk: 0, n: [0, 0, 0, 0, 0], ax: 0, az: 0 });

// Dữ liệu từ máy người khác luôn được làm sạch trước khi dùng.
export function cleanInput(i) {
  const f = (v, m = 1) => (Number.isFinite(v) ? clamp(v, -m, m) : 0);
  const o = emptyInput();
  if (!i || typeof i !== 'object') return o;
  o.mx = f(i.mx); o.mz = f(i.mz); o.ax = f(i.ax); o.az = f(i.az); o.atk = i.atk ? 1 : 0;
  const l = Math.hypot(o.mx, o.mz); if (l > 1) { o.mx /= l; o.mz /= l; }
  if (Array.isArray(i.n)) for (let k = 0; k < 5; k++) o.n[k] = Number.isInteger(i.n[k]) ? i.n[k] : 0;
  return o;
}

export class Sim {
  // roster: [{id, name, fi, bot, team}]
  constructor(roster, { mode = 'ffa', time = RULES.time, rng = Math.random } = {}) {
    this.mode = mode; this.left = time; this.t = 0; this.rng = rng; this.over = false; this.go = 3;
    this.goal = mode === 'team' ? RULES.teamGoal : RULES.goal;
    this.players = roster.map((r, i) => ({
      id: r.id, name: r.name, fi: r.fi, bot: !!r.bot, team: mode === 'team' ? r.team : i,
      x: 0, z: 0, px: 0, pz: 0, vx: 0, vz: 0, face: 0, hp: 1, max: FIGHTERS[r.fi].hp, en: 0,
      cd: [0, 0, 0, 0, 0], act: null, combo: 0, comboT: 0, stun: 0, slow: 0, inv: 0, shield: 0, shieldT: 0,
      dead: 0, kills: 0, deaths: 0, dmg: 0, in: emptyInput(), seen: [0, 0, 0, 0, 0], buf: -1, bufT: 0, lastHit: -1, lastHitT: 0, mv: 0,
    }));
    this.shots = []; this.zones = []; this.cakes = CAKES.map(() => 0); this.events = []; this.eid = 0; this.uid = 0;
    this.players.forEach((p, i) => this.spawn(p, i));
  }

  emit(e) { e.i = ++this.eid; e.t = this.t; this.events.push(e); }
  foe(a, b) { return a !== b && a.team !== b.team && !b.dead; }

  spawn(p, slot) {
    let best = SPAWNS[slot ?? 0];
    if (slot === undefined) {
      let bd = -1;
      for (const s of SPAWNS) {
        let d = 99; for (const q of this.players) if (this.foe(p, q)) d = Math.min(d, Math.hypot(q.x - s[0], q.z - s[1]));
        d += this.rng() * 3; if (d > bd) { bd = d; best = s; }
      }
    }
    p.x = p.px = best[0]; p.z = p.pz = best[1]; p.face = Math.atan2(-p.x, -p.z);
    p.hp = p.max; p.dead = 0; p.vx = p.vz = 0; p.act = null; p.stun = p.slow = p.shield = 0; p.inv = 1.6; p.cd.fill(0);
    this.emit({ k: 'spawn', p: this.players.indexOf(p), x: p.x, z: p.z });
  }

  nearest(p, range) {
    let b = null, bd = range;
    for (const q of this.players) if (this.foe(p, q)) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } }
    return b;
  }

  // Hướng/điểm ngắm: người chơi kéo nút để ngắm, còn chạm nhanh thì tự ngắm.
  aim(p, range, assist) {
    const l = Math.hypot(p.in.ax, p.in.az);
    if (l > .15) return { x: p.x + p.in.ax * range, z: p.z + p.in.az * range };
    const q = this.nearest(p, assist);
    if (q) return { x: q.x, z: q.z };
    const m = Math.hypot(p.in.mx, p.in.mz);
    const a = m > .2 ? Math.atan2(p.in.mx, p.in.mz) : p.face;
    return { x: p.x + Math.sin(a) * range * .6, z: p.z + Math.cos(a) * range * .6 };
  }

  start(p, k) {
    if (k === 3 ? p.en < 100 : p.cd[k] > 0) return false;
    if (k === 0) { p.combo = p.comboT > 0 ? (p.combo + 1) % 3 : 0; }
    const def = actDef(p.fi, k, p.combo);
    let tgt;
    if (k === 4) {
      const m = Math.hypot(p.in.mx, p.in.mz);
      const a = Math.hypot(p.in.ax, p.in.az) > .15 ? Math.atan2(p.in.ax, p.in.az) : m > .2 ? Math.atan2(p.in.mx, p.in.mz) : p.face;
      tgt = { x: p.x + Math.sin(a) * 4, z: p.z + Math.cos(a) * 4 };
    } else tgt = this.aim(p, 8, k === 0 ? 4.5 : 10);
    if (Math.hypot(tgt.x - p.x, tgt.z - p.z) > .05) p.face = Math.atan2(tgt.x - p.x, tgt.z - p.z);
    p.act = { k, t: 0, n: 0, c: p.combo, tx: tgt.x, tz: tgt.z, hit: new Set() };
    if (k === 3) p.en = 0; else p.cd[k] = def.cd || 0;
    if (def.inv) p.inv = Math.max(p.inv, def.d);
    this.emit({ k: 'act', p: this.players.indexOf(p), a: k, c: p.combo, x: p.x, z: p.z, f: p.face });
    return true;
  }

  hurt(a, b, dmg, { kx = 0, kz = 0, stun = 0, slow = 0 } = {}) {
    if (b.dead || b.inv > 0 || this.over) return false;
    dmg = Math.round(dmg * (.94 + this.rng() * .12));
    if (b.shield > 0) { const s = Math.min(b.shield, dmg); b.shield -= s; dmg -= s; }
    b.hp -= dmg; a.dmg += dmg; a.en = Math.min(100, a.en + dmg * .062); b.en = Math.min(100, b.en + dmg * .035);
    const heavy = b.fi === 1 ? .6 : 1;
    b.vx += kx * heavy; b.vz += kz * heavy;
    if (stun) { b.stun = Math.max(b.stun, stun); if (b.act && b.act.k !== 4) b.act = null; }
    if (slow) b.slow = Math.max(b.slow, slow);
    b.lastHit = this.players.indexOf(a); b.lastHitT = 6;
    this.emit({ k: 'hit', p: this.players.indexOf(b), s: this.players.indexOf(a), d: dmg, x: b.x, z: b.z, h: stun > 0 ? 1 : 0 });
    if (b.hp <= 0) this.kill(b);
    return true;
  }

  kill(b) {
    const a = this.players[b.lastHitT > 0 ? b.lastHit : -1];
    b.hp = 0; b.dead = RULES.respawn; b.deaths++; b.act = null;
    if (a) { a.kills++; a.hp = Math.min(a.max, a.hp + a.max * .15); }
    this.emit({ k: 'kill', p: this.players.indexOf(b), s: a ? this.players.indexOf(a) : -1, x: b.x, z: b.z });
  }

  area(p, x, z, r, dmg, o = {}, set) {
    let n = 0;
    for (const q of this.players) if (this.foe(p, q) && !(set && set.has(q)) && Math.hypot(q.x - x, q.z - z) < r + R) {
      const d = Math.hypot(q.x - x, q.z - z) || 1, k = o.push || 0;
      if (this.hurt(p, q, dmg, { kx: (q.x - x) / d * k, kz: (q.z - z) / d * k, stun: o.stun, slow: o.slow })) { n++; if (set) set.add(q); }
    }
    return n;
  }

  shoot(p, a, o) {
    this.shots.push({ u: ++this.uid, o: this.players.indexOf(p), x: p.x + Math.sin(a) * .8, z: p.z + Math.cos(a) * .8, vx: Math.sin(a) * o.v, vz: Math.cos(a) * o.v, life: o.life, r: o.r, dmg: o.dmg, k: o.k, hit: new Set() });
  }

  zone(p, k, x, z, delay, r, extra = {}) {
    x = clamp(x, -ARENA.w, ARENA.w); z = clamp(z, -ARENA.h, ARENA.h);
    this.zones.push({ u: ++this.uid, o: this.players.indexOf(p), k, x, z, t: delay, r, ...extra });
    this.emit({ k: 'warn', zk: k, x, z, r, d: delay, p: this.players.indexOf(p) });
  }

  fire(p, i) {
    const f = FIGHTERS[p.fi], A = p.act, k = A.k, s = Math.sin(p.face), c = Math.cos(p.face);
    if (k === 0) {
      const last = A.c === 2;
      for (const q of this.players) if (this.foe(p, q)) {
        const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz);
        if (d < f.atk.range + R && (d < 1 || Math.abs(angDiff(Math.atan2(dx, dz), p.face)) < f.atk.arc))
          this.hurt(p, q, f.atk.dmg * (last ? 1.5 : 1), { kx: s * (last ? 11 : 3), kz: c * (last ? 11 : 3), stun: last ? .3 : .12 });
      }
      return;
    }
    if (f.id === 'co') {
      if (k === 1) for (let j = -2; j <= 2; j++) this.shoot(p, p.face + j * .15, { v: 19, life: .6, r: .4, dmg: 74, k: 0 });
      if (k === 2) this.area(p, p.x, p.z, 1.3, 110, { slow: 1.2 }, A.hit);
      if (k === 3) {
        for (const q of this.players) if (this.foe(p, q) && q.inv <= 0) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz); if (d < 5.5 && d > 1) { q.vx += dx / d * 5; q.vz += dz / d * 5; } }
        this.area(p, p.x, p.z, 3.6, 46, { slow: .4 });
      }
    } else if (f.id === 'trau') {
      if (k === 1) { this.area(p, p.x, p.z, 3.5, 120, { stun: .9, push: 4 }); this.emit({ k: 'boom', z: 1, x: p.x, z2: p.z, r: 3.5 }); }
      if (k === 2) for (const q of this.players) if (this.foe(p, q) && !A.hit.has(q) && Math.hypot(q.x - p.x - s * .6, q.z - p.z - c * .6) < 1.8) { A.hit.add(q); this.hurt(p, q, 130, { kx: s * 19, kz: c * 19, stun: .6 }); }
      if (k === 3) for (let j = 0; j < 7; j++) this.zone(p, 3, p.x + s * (1.8 + j * 1.7), p.z + c * (1.8 + j * 1.7), .05 + j * .07, 1.7, { dmg: 260, stun: 1, push: 6, g: A.hit });
    } else if (f.id === 'ca') {
      if (k === 1) {
        const dx = A.tx - p.x, dz = A.tz - p.z, d = Math.hypot(dx, dz), m = d > 8 ? 8 / d : 1;
        this.zone(p, 2, p.x + dx * m, p.z + dz * m, .5, 2.1, { dmg: 165, stun: .7, push: 3 });
      }
      if (k === 2) { p.shield = 230; p.shieldT = 4; p.hp = Math.min(p.max, p.hp + 150); this.emit({ k: 'heal', p: this.players.indexOf(p), d: 150 }); }
      if (k === 3) this.shoot(p, p.face, { v: 11, life: 1.5, r: 2.6, dmg: 270, k: 2 });
    } else {
      if (k === 1) this.shoot(p, p.face, { v: 17, life: .75, r: .45, dmg: 125, k: 1 });
      if (k === 2 && i === 0) {
        const q = this.nearest(p, 8);
        const a = Math.hypot(p.in.ax, p.in.az) > .15 || !q ? null : Math.atan2(q.x - p.x, q.z - p.z);
        if (a !== null) { p.x = q.x + Math.sin(a) * 1.4; p.z = q.z + Math.cos(a) * 1.4; p.face = a + Math.PI; } else { p.x += s * 5.5; p.z += c * 5.5; }
        collide(p); p.px = p.x; p.pz = p.z; this.emit({ k: 'blink', p: this.players.indexOf(p), x: p.x, z: p.z });
      }
      if (k === 2 && i === 1) this.area(p, p.x, p.z, 2.3, 125, { slow: 1, stun: .25 });
      if (k === 3) this.area(p, p.x, p.z, 3.3, i === 8 ? 85 : 36, { slow: .5, stun: i === 8 ? .5 : 0, push: i === 8 ? 12 : 0 });
    }
  }

  blast(s, x, z) {
    const p = this.players[s.o];
    if (s.k === 1) { this.area(p, x, z, 1.9, s.dmg, { push: 6, stun: .2 }); this.emit({ k: 'boom', z: 0, x, z2: z, r: 1.9 }); }
  }

  step() {
    const dt = STEP; this.t += dt;
    while (this.events.length && this.events[0].t < this.t - .5) this.events.shift();
    if (this.over) return;
    if (this.go > 0) { this.go -= dt; for (const p of this.players) { p.px = p.x; p.pz = p.z; p.seen = p.in.n.slice(); } return; }
    this.left -= dt;

    for (const p of this.players) {
      p.px = p.x; p.pz = p.z;
      for (let k = 0; k < 5; k++) if (p.in.n[k] !== p.seen[k]) { p.seen[k] = p.in.n[k]; p.buf = k; p.bufT = .22; }
      if (p.dead) { p.dead -= dt; p.mv = 0; p.buf = -1; if (p.dead <= 0) this.spawn(p); continue; }
      for (let k = 0; k < 5; k++) p.cd[k] = Math.max(0, p.cd[k] - dt);
      for (const k of ['stun', 'slow', 'inv', 'comboT', 'bufT', 'lastHitT']) p[k] = Math.max(0, p[k] - dt);
      if (p.shield > 0 && (p.shieldT -= dt) <= 0) p.shield = 0;
      p.en = Math.min(100, p.en + dt * 1.6);

      if (p.stun <= 0) {
        const want = p.bufT > 0 ? p.buf : p.in.atk ? 0 : -1;
        const busy = p.act && !(p.act.k === 0 && want > 0 && p.act.n > 0) && !(want === 4 && p.act.k !== 4 && !actDef(p.fi, p.act.k, p.act.c).free);
        if (want >= 0 && !busy && this.start(p, want)) { p.buf = -1; p.bufT = 0; }
      }
      let mx = 0, mz = 0;
      const sp = FIGHTERS[p.fi].speed * (p.slow > 0 ? .6 : 1);
      if (p.act) {
        const A = p.act, def = actDef(p.fi, A.k, A.c);
        A.t += dt;
        while (p.act === A && A.n < def.h.length && A.t >= def.h[A.n]) this.fire(p, A.n++);
        if (def.mv) { mx = Math.sin(p.face) * def.mv; mz = Math.cos(p.face) * def.mv; }
        else if (A.k === 0 && A.t < .14) { mx = Math.sin(p.face) * 4.5; mz = Math.cos(p.face) * 4.5; }
        else if (def.free || A.k === 0) { const m = def.free ? 1 : .35; mx = p.in.mx * sp * m; mz = p.in.mz * sp * m; }
        if (A.t >= def.d) { if (A.k === 0) p.comboT = .45; if (p.act === A) p.act = null; }
        p.mv = def.free ? Math.hypot(mx, mz) / sp : 0;
      } else if (p.stun <= 0) {
        mx = p.in.mx * sp; mz = p.in.mz * sp; p.mv = Math.hypot(p.in.mx, p.in.mz);
        if (p.mv > .1) p.face += angDiff(Math.atan2(p.in.mx, p.in.mz), p.face) * Math.min(1, dt * 18);
      } else p.mv = 0;
      p.x += (mx + p.vx) * dt; p.z += (mz + p.vz) * dt;
      const fr = Math.exp(-dt * 7); p.vx *= fr; p.vz *= fr;
      if (collide(p) && Math.hypot(p.vx, p.vz) > 9) { p.stun = Math.max(p.stun, .5); p.vx = p.vz = 0; this.emit({ k: 'wall', x: p.x, z: p.z }); }
    }
    for (let i = 0; i < this.players.length; i++) for (let j = i + 1; j < this.players.length; j++) {
      const a = this.players[i], b = this.players[j]; if (a.dead || b.dead || a.inv > 0 || b.inv > 0) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, o = (R * 2 - d) / 2;
      if (o > 0) { a.x -= dx / d * o; a.z -= dz / d * o; b.x += dx / d * o; b.z += dz / d * o; collide(a); collide(b); }
    }
    for (const s of this.shots) {
      const p = this.players[s.o];
      s.x += s.vx * dt; s.z += s.vz * dt; s.life -= dt;
      for (const q of this.players) if (s.life > 0 && this.foe(p, q) && !s.hit.has(q) && q.inv <= 0 && Math.hypot(q.x - s.x, q.z - s.z) < s.r + R) {
        s.hit.add(q);
        if (s.k === 0) { this.hurt(p, q, s.dmg, { kx: s.vx * .15, kz: s.vz * .15 }); s.life = 0; }
        else if (s.k === 1) { this.blast(s, s.x, s.z); s.life = 0; s.done = 1; }
        else this.hurt(p, q, s.dmg, { kx: s.vx * 1.7, kz: s.vz * 1.7, stun: .7 });
      }
      if (s.k !== 2 && s.life > 0) {
        if (Math.abs(s.x) > ARENA.w || Math.abs(s.z) > ARENA.h || OBSTACLES.some(o => Math.hypot(o.x - s.x, o.z - s.z) < o.r + .15)) s.life = 0;
      }
      if (s.life <= 0 && s.k === 1 && !s.done) this.blast(s, s.x, s.z);
    }
    this.shots = this.shots.filter(s => s.life > 0);
    for (const z of this.zones) if ((z.t -= dt) <= 0) {
      this.area(this.players[z.o], z.x, z.z, z.r, z.dmg, { stun: z.stun, push: z.push }, z.g);
      this.emit({ k: 'boom', z: z.k, x: z.x, z2: z.z, r: z.r });
    }
    this.zones = this.zones.filter(z => z.t > 0);
    this.cakes.forEach((c, i) => {
      if (c > 0) { this.cakes[i] = Math.max(0, c - dt); return; }
      for (const p of this.players) if (!p.dead && p.hp < p.max && Math.hypot(p.x - CAKES[i][0], p.z - CAKES[i][1]) < 1.2) {
        p.hp = Math.min(p.max, p.hp + 280); this.cakes[i] = 14; this.emit({ k: 'heal', p: this.players.indexOf(p), d: 280 }); break;
      }
    });
    if (this.left <= 0 || Math.max(...this.scores().map(s => s.kills)) >= this.goal) { this.over = true; this.emit({ k: 'over' }); }
  }

  scores() {
    if (this.mode !== 'team') return this.players.map(p => ({ team: p.team, kills: p.kills }));
    const m = new Map(); for (const p of this.players) m.set(p.team, (m.get(p.team) || 0) + p.kills);
    return [...m].map(([team, kills]) => ({ team, kills }));
  }

  // Ảnh chụp trạng thái gọn để gửi qua mạng (20 lần/giây).
  snap() {
    const r = v => Math.round(v * 100) / 100;
    return {
      t: r(this.t), l: Math.max(0, r(this.left)), g: r(this.go), o: this.over ? 1 : 0, c: this.cakes.map(v => (v > 0 ? 0 : 1)),
      p: this.players.map(p => [r(p.x), r(p.z), r(p.face), Math.ceil(p.hp), r(p.en), p.act ? p.act.k : -1, p.act ? r(p.act.t) : 0, p.combo,
        r(p.stun), r(p.slow), r(p.inv), Math.ceil(p.shield), r(p.dead), p.kills, p.deaths, p.dmg, r(p.mv), p.cd.map(r)]),
      s: this.shots.map(s => [s.u, r(s.x), r(s.z), r(s.vx), r(s.vz), s.k]),
      e: this.events.filter(e => e.t > this.t - .35),
    };
  }
}
