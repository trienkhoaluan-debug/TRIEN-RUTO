// Luật đấu 3D thuần số, không dính tới hình ảnh. Chỉ dùng + - * / và căn bậc hai để hai máy tính ra kết quả giống hệt nhau.
import { CHARS, R, STEP, ROUND, ACTS, AWAKE, BEAST_T, total, clean, passives, PAS } from './data.js';
export const input = () => ({ x: 0, z: 0, guard: 0, atk: 0, up: 0, n: { atk: 0, s1: 0, s2: 0, ult: 0, dash: 0, jump: 0, bst: 0 } });
const F9 = .8607079764250578, F7 = .8898932534834811, G = 24, KEYS = ['bst', 'ult', 's2', 's1', 'dash', 'jump', 'atk'], FIX = new Set(['ch', 'in', 'st', 'gear', 'max', 'pas']), sq = Math.sqrt;
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
export class Sim {
  constructor(a, b, seed = 1) { // a, b: { c: số nhân vật, g: trang bị, để trống là đấu tay trắng }
    this.p = [a, b].map((e, i) => { const ch = CHARS[e.c], gear = e.g ? clean(e.g) : null, st = total(gear); return { i, c: e.c, ch, gear, st, pas: passives(gear), max: Math.round(ch.hp + st.hp), wins: 0, meter: 0, in: input() }; }); this.t = 0; this.ev = []; this.round = 0; this.rs = (seed | 0) & 0x7fffffff || 1; this.next();
  }
  next() {
    this.round++; this.left = ROUND; this.phase = 'intro'; this.pt = 2.2; this.shots = []; this.zones = []; this.minis = []; this.stop = 0; this.cine = null;
    this.p.forEach((p, i) => Object.assign(p, { x: 0, z: i ? -4.5 : 4.5, y: 0, vx: 0, vy: 0, vz: 0, fx: 0, fz: i ? 1 : -1, hp: p.max, act: null, stun: 0, down: 0, inv: 0, guard: false, gT: 0, gp: 100, gw: 0, cd1: 0, cd2: 0, slow: 0, combo: 0, comboDmg: 0, air: 0, hurtN: 0, seen: { ...p.in.n }, buf: null, bufT: 0, dashes: 2, dr: 0, jumps: 0, mirror: null, tag: 0, block: 0, airA: 0, burn: 0, beast: 0, used: 0, ptc: 0, run: 0, god: 0, saved: 0, kimU: 0, ironU: 0, sp: 0, wT: 0, dzT: 0, stT: 0, nx: 0, hn: 0, calm: 0, dm: p.pas.dash3 ? 3 : 2 })); for (const p of this.p) { p.dashes = p.dm; if (p.pas.store) p.meter = Math.max(p.meter, PAS.meter); }
    this.emit('round', { n: this.round });
  }
  emit(k, o = {}) { this.ev.push({ k, ...o }); }
  foe(p) { return this.p[1 - p.i]; }
  rnd() { this.rs = (Math.imul(this.rs, 1103515245) + 12345) & 0x7fffffff; return (this.rs >>> 8) / 8388608; }
  save() { const { t, round, left, phase, pt, shots, zones, minis, stop, cine, rs } = this; return JSON.stringify({ t, round, left, phase, pt, shots, zones, minis, stop, cine, rs, p: this.p.map(p => { const o = {}; for (const k in p) if (!FIX.has(k)) o[k] = p[k]; return o; }) }); }
  load(j) { const { p, ...o } = JSON.parse(j); Object.assign(this, o); p.forEach((q, i) => { const d = this.p[i]; for (const k in d) if (!(k in q) && !FIX.has(k)) delete d[k]; for (const k in q) if (!FIX.has(k)) d[k] = q[k]; }); this.ev = []; }
  busy(p) { return p.stun > 0 || p.down > 0 || p.hp <= 0; }
  // Hướng và khoảng cách từ (x,z) tới q
  to(p, q) { const dx = q.x - p.x, dz = q.z - p.z, d = sq(dx * dx + dz * dz); return d > 1e-6 ? [dx / d, dz / d, d] : [p.fx ?? 0, p.fz ?? 1, 0]; }
  look(p) { const [x, z, d] = this.to(p, this.foe(p)); if (d > .05) { p.fx = x; p.fz = z; } }
  keep(p) { const r = sq(p.x * p.x + p.z * p.z); if (r > R) { p.x *= R / r; p.z *= R / r; return true; } return false; }
  start(p, id, aim = true) { if (aim) this.look(p); p.act = { id, t: 0, i: 0, hit: 0 }; p.guard = false; this.emit('act', { p: p.i, id, x: p.x, y: p.y, z: p.z }); }

  // Trả về 1 nếu trúng, -1 nếu bị đỡ, 0 nếu hụt. kb: đẩy lùi (m/s), vy: hất lên
  hit(a, d, h) {
    if (d.god > 0 && d.hp > 0 && this.phase === 'fight') { this.emit('immune', { p: d.i, x: d.x, y: d.y + 1.2, z: d.z }); return 0; }
    if (d.inv > 0 && d.act?.id === 'dash' && d.pas.shadow && !d.nx && this.phase === 'fight') { d.nx = 1; this.proc(d, 'shadow'); }
    if ((d.inv > 0 && !(h.ult && a.combo > 0)) || d.hp <= 0 || this.phase !== 'fight') return 0;
    let [nx, nz] = h.from ? this.to(h.from, d) : this.to(a, d); if (h.nx !== undefined) { nx = h.nx; nz = h.nz; } const id = d.act?.id, src = h.from || a, near = this.to(a, d)[2] < 3.4 && !h.from;
    if (id === 'khang2' && !h.ult) { d.act = null; d.inv = .55; d.x = a.x + nx * -1.1; d.z = a.z + nz * -1.1; d.y = 0; this.keep(d); this.start(d, 'khang2b'); this.gain(d, 12); this.stop = .16; this.emit('parry', { p: d.i, x: d.x, y: 1, z: d.z }); return 0; }
    if (id === 'bao2' && !h.ult) { this.stop = .05; this.gain(d, 5); this.emit('block', { p: d.i, x: d.x, y: 1, z: d.z, big: 1 }); if (near) { a.vx = -nx * 5; a.vz = -nz * 5; } return -1; }
    const [tx, tz] = this.to(d, src);
    if (d.guard && d.fx * tx + d.fz * tz > -.1 && !h.ult) {
      if (d.gT < .16) { this.gain(d, 10); this.stop = .12; d.vx = d.vz = 0; if (near) { a.act = null; a.stun = .62; a.vx = -nx * 4; a.vz = -nz * 4; } this.emit('perfect', { p: d.i, x: d.x + tx * .5, y: 1.2, z: d.z + tz * .5 }); return -1; }
      d.hp = Math.max(1, d.hp - h.dmg * (a.pas.pierce ? .35 : .1)); d.gp -= h.dmg * (h.big ? .52 : .4); d.gw = 1; d.vx = nx * 3; d.vz = nz * 3; this.gain(d, 3); this.stop = .04;
      if (d.gp <= 0) { d.gp = 60; d.guard = false; d.stun = 1.15; d.block = 0; this.stop = .14; this.emit('break', { p: d.i, x: d.x, y: 1.2, z: d.z }); return -1; }
      d.stun = .14; d.block = 1; this.emit('block', { p: d.i, x: d.x + tx * .5, y: 1.2, z: d.z + tz * .5 }); return -1;
    }
    if (!h.ult && d.pas.luck && this.rnd() * 100 < PAS.luck) { d.inv = .25; this.proc(d, 'luck'); return 0; }
    if (!h.ult && d.pas.ward && d.wT <= 0) { d.wT = PAS.ward; d.inv = .3; this.stop = .07; this.proc(d, 'ward'); return 0; }
    const n = a.combo, sc = Math.max(h.ult ? .72 : .35, 1 - n * .065), P = a.pas, cr = !h.ult && this.rnd() * 100 < 3 + a.st.crit, five = P.combo && !h.ult && n % 5 === 4, bolt = P.bolt && !h.ult && ++a.hn % 4 === 0; let dmg = Math.max(1, Math.round((bolt ? PAS.bolt : 0) + h.dmg * (five ? 1 + PAS.combo : 1) * (a.nx ? 1 + PAS.shadow : 1) * sc * a.ch.dmg * (1 + a.st.atk / 100) * (P.pierce ? 1 : 1 - Math.min(.4, d.st.def / 100)) * (cr ? 1.5 : 1) * (a.beast > 0 ? 1.22 : 1) * (d.beast > 0 ? .8 : 1)));
    a.nx = 0; if (five) this.proc(a, 'combo'); if (bolt) { this.proc(a, 'bolt'); this.emit('thunder', { x: d.x, z: d.z }); }
    if (d.sp > 0) { const k = Math.min(d.sp, dmg); d.sp -= k; dmg = Math.round(dmg - k); }
    const last = d.hp - dmg <= 0 && d.pas.undying && !d.saved, half = !last && d.pas.kim && !d.kimU && d.hp - dmg > 0 && d.hp - dmg < d.max * .5;
    d.hp = last ? 1 : Math.max(0, d.hp - dmg); d.calm = 0; a.combo++; a.comboDmg += dmg; a.tag = 1.2;
    const heal = (a.st.vamp * (P.fang && a.hp < a.max * .35 ? PAS.fang : 1)) / 100 + (cr && P.sip ? .45 : 0); if (heal && a.hp > 0) a.hp = Math.min(a.max, a.hp + dmg * heal);
    if (d.pas.refl && a.hp > 1 && a.god <= 0) a.hp = Math.max(1, a.hp - dmg * PAS.refl / 100);
    if (P.burn) d.burn = Math.max(d.burn, 1.6); if (P.ice && !d.pas.wind) d.slow = Math.max(d.slow, 1.4); if (P.flow && /^[aj]\d/.test(a.act?.id || '')) { a.cd1 = Math.max(0, a.cd1 - PAS.flow); a.cd2 = Math.max(0, a.cd2 - PAS.flow); }
    if (d.pas.iron && !d.ironU && d.hp > 0 && d.hp < d.max * .4) { d.ironU = 1; d.sp = PAS.iron; this.proc(d, 'iron'); }
    if (last || half) { if (last) d.saved = 1; else d.kimU = 1; d.god = last ? PAS.god : PAS.kim; d.act = null; d.stun = d.down = d.block = d.air = d.burn = d.vx = d.vz = 0; this.stop = .3; this.gain(a, 4); this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + 1.15, z: d.z, d: dmg, big: 0, cr: 0, nx, nz, c: a.c, n: a.combo }); this.proc(d, last ? 'undying' : 'kim'); this.emit('god', { p: d.i, x: d.x, y: d.y, z: d.z }); return 1; }
    if (d.pas.steady && h.vy > 0 && !h.ult && d.y <= 0 && d.stT <= 0 && d.hp > 0) { d.stT = PAS.steady; this.stop = .05; this.gain(d, dmg * .07); this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + 1.15, z: d.z, d: dmg, big: 0, cr: cr ? 1 : 0, nx, nz, c: a.c, n: a.combo }); this.proc(d, 'steady'); return 1; }
    if (P.daze && !h.ult && a.dzT <= 0 && d.y <= 0 && d.hp > 0) { a.dzT = PAS.daze; h = { ...h, stun: PAS.stun, vy: 0, kb: .3, stop: .14 }; this.proc(a, 'daze'); }
    if (!h.ult) this.gain(a, dmg * .13 + 1); this.gain(d, dmg * .07); if (h.burn) d.burn = h.burn;
    d.act = null; d.guard = false; d.block = 0; d.stun = h.stun ?? .34; const k = (h.kb ?? 1.2) / d.ch.w; d.vx = nx * k; d.vz = nz * k; d.fx = tx; d.fz = tz;
    const lift = h.vy ?? 0; if (lift || d.y > 0) { d.air++; d.vy = lift ? lift * Math.max(.45, 1 - d.air * .05) : 2.4; if (d.air > 10 && !h.ult) d.inv = .5; d.stun = 9; }
    this.stop = h.stop ?? .055; d.hurtN++; this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + (h.hy ?? 1.15), z: d.z, d: dmg, big: h.big ? 1 : 0, cr: cr ? 1 : 0, nx, nz, c: a.c, n: a.combo });
    if (d.hp <= 0) { d.stun = 9; d.vy = 5; d.vx = nx * 4; d.vz = nz * 4; this.stop = .25; this.phase = 'ko'; this.pt = 3.2; a.wins++; this.emit('ko', { p: d.i, x: d.x, y: d.y + 1, z: d.z }); }
    return 1;
  }
  proc(p, id) { this.emit('proc', { p: p.i, id, x: p.x, y: p.y + 2, z: p.z }); }
  gain(p, v) { p.meter = Math.min(100, p.meter + v * (1 + p.st.chi / 100)); }
  // Đòn cận chiến trước mặt; cos: độ rộng góc đánh
  melee(p, h, r = 1.75, lo = -1, hi = 1.6, cos = .1) {
    r += p.st.reach + (p.beast > 0 ? .4 : 0); for (const m of this.minis) if (m.o !== p.i && !m.dead) { const [x, z, d] = this.to(p, m); if (d < r + .3 && x * p.fx + z * p.fz > cos) { m.dead = 1; this.emit('puff', { p: 1 - p.i, x: m.x, z: m.z, n: m.n }); } }
    const q = this.foe(p), [x, z, d] = this.to(p, q), dy = q.y - p.y; let k = 0; if (d < r + q.ch.w * .3 && dy > lo && dy < hi && (d < .8 || x * p.fx + z * p.fz > cos)) { k = this.hit(p, q, h); if (p.act && k) p.act.hit = k; } return k;
  }
  near(p, o, r, h) { const q = this.foe(p); return this.to(o, q)[2] < r + .3 ? this.hit(p, q, { from: o === p ? undefined : { x: o.x, z: o.z }, ...h }) : 0; }
  // Tuyệt chiêu: nhát đầu né được bằng Lướt; đã dính nhát đầu thì ăn trọn
  big(p, q, i, last, h, e) { const A = p.act; if (i > 0 && !A.hit) return; const r = this.hit(p, q, { ult: 1, big: i === last ? 1 : 0, kb: 0, vy: i === last ? 7 : 1.9, stop: .05, ...h, ...(i === last ? { kb: 6, ...e } : {}) }); if (p.act === A && r) A.hit = 1; if (i === 0 && !r) this.emit('dodge', { p: q.i, x: q.x, y: 1.2, z: q.z }); }
  shoot(p, k, sp, life, dmg, y = 1.15) { const q = this.foe(p); this.shots.push({ k, o: p.i, x: p.x + p.fx * .8, y: k === 'wave' ? 0 : p.y + y, z: p.z + p.fz * .8, nx: p.fx, nz: p.fz, vy: k === 'wave' ? 0 : (q.y - p.y) / Math.max(.3, this.to(p, q)[2] / sp), sp, life, dmg, n: Math.round(this.t * 60) }); }

  fire(p) {
    const A = p.act, i = A.i, id = A.id, q = this.foe(p);
    if (/^[aj]\d$/.test(id)) this.emit('arc', { p: p.i, id, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz });
    if (id === 'a0' || id === 'a1') this.melee(p, { dmg: 36, kb: 1.6, stun: .36 });
    else if (id === 'a2') this.melee(p, { dmg: 48, kb: 2.2, stun: .42 }, 1.85);
    else if (id === 'a3') this.melee(p, { dmg: 62, kb: .9, vy: 8.6, stop: .1, big: 1 }, 1.9, -1, 2);
    else if (id === 'j0' || id === 'j1') { if (this.melee(p, { dmg: 34, kb: .8, vy: 3.6 }, 1.95, -1.4, 1.6, -.2) > 0) p.vy = 3; }
    else if (id === 'j2') this.melee(p, { dmg: 66, kb: 4.5, vy: -9, stop: .11, big: 1 }, 2, -1.8, 1.6, -.2);
    else if (id === 'pt') { this.look(p); this.shoot(p, 'star', 17, .85, 26); }
    else if (id === 'trien1') this.melee(p, { dmg: i ? 58 : 46, kb: i ? 1.8 : .8, stun: .56, stop: .08 }, 2.1);
    else if (id === 'trien1b') { this.melee(p, { dmg: 96, kb: 7, vy: 5, stop: .14, big: 1 }, 2.6); this.emit('thunder', { x: p.x + p.fx * 1.4, z: p.z + p.fz * 1.4 }); }
    else if (id === 'trien2') { if (!A.hit && this.to(p, q)[2] < 1.35 && Math.abs(q.y - p.y) < 1.4) { const k = this.hit(p, q, { dmg: 72, kb: .6, stun: .5, nx: p.fx, nz: p.fz }); if (p.act === A && k) A.hit = 1; } }
    else if (id === 'trien3') { this.emit('thunder', { x: q.x, z: q.z, big: 1 }); this.big(p, q, i, 4, { dmg: i < 4 ? 58 : 120, stop: .08 }); }
    else if (id === 'khang1') this.shoot(p, 'mirror', 13, .75, 58);
    else if (id === 'khang1b') { if (i === 0) { const m = p.mirror; if (m) { this.emit('blink', { p: p.i, x: p.x, y: p.y, z: p.z }); p.x = m.x; p.z = m.z; p.y = Math.max(0, m.y - 1.15); p.vy = 0; p.mirror = null; this.look(p); p.inv = .18; } } else this.melee(p, { dmg: 88, kb: 2.6, vy: 5, stop: .11, big: 1 }, 2.4, -1.6, 2, -1); }
    else if (id === 'khang2b') { if (i === 0) this.look(p); else this.melee(p, { dmg: 112, kb: 5, vy: 4.4, stop: .13, big: 1 }, 2.3, -1, 2, -1); }
    else if (id === 'khang3') { this.emit('slash', { x: q.x, y: q.y + 1, z: q.z, i, end: i === 6 ? 1 : 0 }); this.big(p, q, i, 6, { dmg: i < 6 ? 42 : 130 }); }
    else if (id === 'mua1') { this.emit('spin', { p: p.i, i }); this.melee(p, i ? { dmg: 64, kb: .8, vy: 9, stop: .1, big: 1 } : { dmg: 34, kb: .4, stun: .45 }, 2.1, -1, 2.2, -.3); }
    else if (id === 'mua2') { this.zones = this.zones.filter(z => z.o !== p.i); this.zones.push({ k: 'rain', o: p.i, x: p.x, z: p.z, r: 2.8, t: 4.5 }); this.emit('rain', { x: p.x, z: p.z }); }
    else if (id === 'mua3') { this.big(p, q, i, 6, { dmg: i < 6 ? 38 : 118, stop: .04 }); if (A.hit) p.hp = Math.min(p.max, p.hp + 22); this.emit('splash', { x: q.x, z: q.z, big: i === 6 ? 1 : 0 }); }
    else if (id === 'bao1') { this.shoot(p, 'wave', 11, 1, 84); this.emit('gong', { x: p.x + p.fx * .8, y: .1, z: p.z + p.fz * .8 }); }
    else if (id === 'bao2') { this.emit('gong', { x: p.x, y: 1, z: p.z, big: 1 }); this.near(p, p, 3, { dmg: 92, kb: 7, vy: 4.6, stop: .11, big: 1 }); p.inv = .1; }
    else if (id === 'bao3') { if (i === 0) { this.big(p, q, 0, 9, { dmg: 185, big: 1, vy: 0, stop: .2, stun: 1.2 }); if (A.hit && q.hp > 0) { q.y = 0; q.vy = 0; q.stun = 1.2; } this.emit('gong', { x: q.x, y: .1, z: q.z, big: 1 }); } else { this.emit('gong', { x: q.x, y: 1, z: q.z, big: 1 }); this.big(p, q, 1, 1, { dmg: 150, stop: .12 }); } }
    else if (id === 'kha1') { for (const s of [-1, 1]) this.mini(p, 'run', p.x - p.fz * s * .8, p.z + p.fx * s * .8); }
    else if (id === 'kha2') { const [x, z] = this.to(p, q); this.mini(p, 'amb', q.x + x * .95, q.z + z * .95); }
    else if (id === 'kha3') { this.emit('swarm', { p: p.i, x: q.x, y: q.y, z: q.z, i }); this.big(p, q, i, 6, { dmg: i < 6 ? 42 : 132 }); }
    else if (id === 'than1') { this.look(p); this.shoot(p, 'fire', 9.5, 1.6, 88); this.emit('blaze', { x: p.x + p.fx * .7, y: 1.3, z: p.z + p.fz * .7 }); }
    else if (id === 'than2') { if (i === 0) p.inv = .16; this.emit('blaze', { p: p.i, x: p.x, y: p.y + .9, z: p.z, i, ring: 1 }); this.near(p, p, 2.35, { dmg: i < 2 ? 34 : 60, kb: i < 2 ? .3 : 5, vy: i < 2 ? 3.4 : 6, big: i === 2, burn: 1 }); }
    else if (id === 'than3') { this.emit('blaze', { x: q.x, y: q.y + 1, z: q.z, i, big: 1 }); this.big(p, q, i, 5, { dmg: i < 5 ? 44 : 150, burn: 1.5 }); }
  }

  mini(p, k, x, z) { const m = { k, n: Math.round(this.t * 60) * 4 + this.minis.length, o: p.i, x, z, fx: p.fx, fz: p.fz, t: 0, s: 0, h: 0 }; this.keep(m); this.minis.push(m); this.emit('puff', { p: p.i, x: m.x, z: m.z, n: m.n, up: 1 }); }
  stepMini(m, dt) {
    const p = this.p[m.o], q = this.foe(p), [x, z, d] = this.to(m, q); m.t += dt; if (p.stun > 0 && m.k === 'run' && !m.s) m.t += dt;
    if (!m.s) { m.fx = x; m.fz = z; }
    if (m.k === 'run' && !m.s) { if (d > 1.15) { m.x += x * 8 * dt; m.z += z * 8 * dt; if (m.t > 1.5) m.dead = 1; } else m.s = dt; }
    else if (m.k === 'amb' && !m.s) { if (m.t > .26) m.s = dt; }
    else { m.s += dt; if (!m.h && m.s > .13) { m.h = 1; if (d < 1.8 && q.y < 1.9) this.hit(p, q, m.k === 'amb' ? { dmg: 74, kb: .6, vy: 8.6, from: { x: m.x, z: m.z }, big: 1, stop: .1 } : { dmg: 42, kb: .9, stun: .5, from: { x: m.x, z: m.z } }); } if (m.s > .4) m.dead = 1; }
    if (m.dead) this.emit('puff', { p: m.o, x: m.x, z: m.z, n: m.n });
  }
  awaken(p) {
    const q = this.foe(p); if (p.used || p.hp <= 0 || p.hp > p.max * AWAKE || p.down > 0 || /3$/.test(q.act?.id || '') || /3$/.test(p.act?.id || '')) return false;
    p.used = 1; p.beast = BEAST_T; p.stun = p.block = p.air = p.burn = p.vx = p.vy = p.vz = 0; p.act = null; p.inv = .7; this.gain(p, 35); p.calm = 3; this.cine = { p: p.i, t: 1.3, b: 1 }; this.emit('beast', { p: p.i, x: p.x, y: p.y, z: p.z }); this.near(p, p, 4, { dmg: 40, kb: 8, vy: 4.4, big: 1 }); return true;
  }
  // Ra lệnh từ nút bấm; trả về true nếu dùng được
  use(p, k) {
    const c = p.ch.id, A = p.act, ground = p.y <= 0, basic = A && /^[aj]\d/.test(A.id), can = !A || (basic && A.i > 0) || (basic && k === 'dash' && A.t < .08), cd = 1 - Math.min(.4, p.st.cdr / 100), q = this.foe(p);
    if (k === 'ult') { if (p.meter < 100 || !ground || !can) return false; p.meter = 0; if (p.pas.reset) p.cd1 = p.cd2 = 0; this.start(p, c + '3'); this.cine = { p: p.i, t: 1.15 }; p.inv = 2.1; this.emit('ult', { p: p.i, x: p.x, z: p.z }); return true; }
    if (k === 's1') {
      if (c === 'trien' && A?.id === 'trien1' && A.t > .34 && A.t < .58) { this.start(p, 'trien1b'); this.emit('beat', { p: p.i }); return true; }
      if (c === 'khang' && p.mirror && can) { this.start(p, 'khang1b'); return true; }
      if (p.cd1 > 0 || !can || (!ground && c !== 'khang')) return false; p.cd1 = p.ch.cd[0] * cd; this.start(p, c + '1'); return true;
    }
    if (k === 's2') {
      if (c === 'trien' && A?.id === 'trien2' && A.t > .2 && !A.again) { this.start(p, 'trien2'); p.act.again = 1; this.emit('beat', { p: p.i }); return true; }
      if (p.cd2 > 0 || !can || !ground) return false; p.cd2 = p.ch.cd[1] * cd; this.start(p, c + '2'); return true;
    }
    if (k === 'dash') { if (!can || p.dashes < 1) return false; const l = sq(p.in.x * p.in.x + p.in.z * p.in.z); if (l > .3) { p.fx = p.in.x / l; p.fz = p.in.z / l; } else this.look(p); p.dashes--; if (p.dr <= 0) p.dr = p.pas.light ? .93 : 1.4; this.start(p, 'dash', false); p.inv = .2; return true; }
    if (k === 'jump') { if (!can || (A && !A.hit) || p.jumps >= (p.pas.wind ? 3 : 2)) return false; if (!ground && p.jumps < 1) p.jumps = 1; p.jumps++; p.vy = 8.9; p.y = Math.max(p.y, .01); p.act = null; this.emit('jump', { p: p.i, x: p.x, y: p.y, z: p.z, n: p.jumps }); return true; }
    if (k === 'atk') {
      if (ground) { if (!A) { const far = this.to(p, q)[2] > 5.2; if (far && p.ptc > 0) return false; if (far) p.ptc = .7; this.start(p, far ? 'pt' : 'a0'); return true; } const m = /^a(\d)/.exec(A.id); if (m && A.i > 0 && +m[1] < 3) { this.start(p, 'a' + (+m[1] + 1)); return true; } return false; }
      if (!A) { if (p.airA) return false; p.airA = 1; this.start(p, 'j0'); return true; } const m = /^j(\d)/.exec(A.id); if (m && A.i > 0 && +m[1] < 2) { this.start(p, 'j' + (+m[1] + 1)); return true; }
    }
    return false;
  }

  step() {
    const dt = STEP; this.t += dt;
    if (this.cine) { if ((this.cine.t -= dt) <= 0) this.cine = null; this.read(); return; }
    if (this.stop > 0) { this.stop -= dt; this.read(); return; }
    if (this.phase === 'intro') { if ((this.pt -= dt) <= 0) { this.phase = 'fight'; this.emit('go'); } }
    else if (this.phase === 'ko') { if ((this.pt -= dt) <= 0) { if (this.p.some(p => p.wins >= 2)) { this.phase = 'over'; this.emit('over'); } else { this.next(); return; } } }
    else if (this.phase === 'fight') { this.left -= dt; if (this.left <= 0) { const [a, b] = this.p, ra = a.hp / a.max, rb = b.hp / b.max; this.phase = 'ko'; this.pt = 2; if (ra >= rb) a.wins++; if (rb >= ra) b.wins++; this.emit('time'); } }
    this.read(this.phase !== 'fight'); for (const p of this.p) this.move(p, dt);
    const [a, b] = this.p, w = .36 * (a.ch.w + b.ch.w), [x, z, d] = this.to(a, b), pass = p => p.act?.id === 'dash' || p.act?.id === 'trien2';
    if (d < w && Math.abs(a.y - b.y) < 1.2 && !pass(a) && !pass(b) && !a.down && !b.down) { const s = (w - d) / 2; a.x -= x * s; a.z -= z * s; b.x += x * s; b.z += z * s; this.keep(a); this.keep(b); }
    for (const s of this.shots) {
      const o = this.p[s.o], q = this.foe(o); s.life -= dt; if (s.k === 'fire') { const [tx, tz] = this.to(s, q), nx = s.nx + tx * 1.7 * dt, nz = s.nz + tz * 1.7 * dt, l = sq(nx * nx + nz * nz) || 1; s.nx = nx / l; s.nz = nz / l; }
      s.x += s.nx * s.sp * dt; s.z += s.nz * s.sp * dt; s.y = Math.max(s.k === 'wave' ? 0 : .5, s.y + s.vy * dt); const dd = this.to(s, q)[2];
      if (!s.done && dd < (s.k === 'fire' ? .95 : s.k === 'wave' ? 1.05 : .62) && (s.k === 'wave' ? q.y < .5 : Math.abs(q.y + 1 - s.y) < 1.25)) {
        if ((q.act?.id === 'bao2' || q.act?.id === 'khang2') && q.inv <= 0) { s.o = q.i; s.nx = -s.nx; s.nz = -s.nz; s.sp *= 1.15; s.vy = 0; s.life = 1; this.emit('block', { p: q.i, x: s.x, y: 1.1, z: s.z, big: 1 }); continue; }
        const f = { nx: s.nx, nz: s.nz, from: { x: s.x - s.nx, z: s.z - s.nz }, dmg: s.dmg }, r = this.hit(o, q, s.k === 'fire' ? { ...f, kb: 3.6, vy: 4.4, big: 1, burn: 2, stop: .1 } : s.k === 'star' ? { ...f, kb: .8, stun: .26, stop: .03 } : s.k === 'wave' ? { ...f, kb: 2.2, vy: 5.8, hy: .4 } : { ...f, kb: 1.6, stun: .5 }); if (r) { s.done = 1; if (s.k !== 'mirror') s.life = 0; if (s.k === 'fire') this.emit('boom', { x: s.x, y: s.y, z: s.z }); }
      }
      if (s.x * s.x + s.z * s.z > (R + 2) * (R + 2)) s.life = 0;
      if (s.k === 'mirror' && s.life <= 0 && this.p[s.o].ch.id === 'khang') { const m = { x: s.x, y: s.y, z: s.z, t: 3.5 }; this.keep(m); this.p[s.o].mirror = m; }
    }
    this.shots = this.shots.filter(s => s.life > 0);
    for (const z of this.zones) { z.t -= dt; const o = this.p[z.o], q = this.foe(o); if (this.to(z, o)[2] < z.r && o.hp > 0 && this.phase === 'fight') o.hp = Math.min(o.max, o.hp + 34 * dt); if (this.to(z, q)[2] < z.r && !q.pas.wind) q.slow = Math.max(q.slow, .15); } this.zones = this.zones.filter(z => z.t > 0);
    for (const m of this.minis) if (!m.dead) this.stepMini(m, dt); this.minis = this.minis.filter(m => !m.dead);
  }
  read(clear) { for (const p of this.p) for (const k of KEYS) if (p.in.n[k] !== p.seen[k]) { p.seen[k] = p.in.n[k]; if (!clear) { p.buf = k; p.bufT = .22; } } }

  move(p, dt) {
    const I = p.in, q = this.foe(p), fight = this.phase === 'fight', dn = (v, d = dt) => (v > d ? v - d : 0);
    p.inv = dn(p.inv); p.cd1 = dn(p.cd1); p.cd2 = dn(p.cd2); p.slow = dn(p.slow); p.bufT = dn(p.bufT); p.burn = dn(p.burn); p.beast = dn(p.beast); p.ptc = dn(p.ptc); p.gw = dn(p.gw); if (p.dashes < p.dm && (p.dr -= dt) <= 0) { p.dashes++; p.dr = p.pas.light ? .93 : 1.4; }
    p.god = dn(p.god); p.wT = dn(p.wT); p.dzT = dn(p.dzT); p.stT = dn(p.stT); p.calm += dt; if (p.pas.regen && fight && p.calm > 3 && p.hp > 0) p.hp = Math.min(p.max, p.hp + PAS.regen * dt);
    if (p.gw <= 0 && !p.guard) p.gp = Math.min(100, p.gp + 24 * dt); if (p.mirror && (p.mirror.t -= dt) <= 0) p.mirror = null;
    if (fight) { this.gain(p, dt * (p.beast > 0 ? 6 : 1.6)); if (p.burn > 0 && p.hp > 1 && p.god <= 0) p.hp = Math.max(1, p.hp - 17 * dt); if (p.buf === 'bst' && p.bufT > 0) { p.bufT = 0; p.buf = null; this.awaken(p); } }
    if (q.stun <= 0 && q.down <= 0 && (p.tag -= dt) < .9) { p.combo = 0; p.comboDmg = 0; }
    const ground = p.y <= 0 && p.vy <= 0; p.run = 0;
    if (p.down > 0) { p.down -= dt; p.vx *= F9; p.vz *= F9; if (p.down <= 0) { if (p.hp <= 0) p.down = 9; else { p.inv = .5; p.air = 0; p.stun = 0; } } }
    else if (p.stun > 0) { p.stun -= dt; if (ground) { p.vx *= F7; p.vz *= F7; } if (p.stun <= 0) p.block = 0; }
    else {
      p.air = 0; const [tx, tz, d] = this.to(p, q);
      if (fight && p.bufT > 0 && p.buf && this.use(p, p.buf)) { p.buf = null; p.bufT = 0; } else if (fight && I.atk && !p.act && p.y <= 0 && !I.guard && d < 5.2) this.start(p, 'a0');
      const A = p.act, sp = p.ch.run * (1 + p.st.spd / 100) * (p.slow > 0 ? .55 : 1) * (p.beast > 0 ? 1.15 : 1), g = fight && !A && ground && !!I.guard; if (g) p.gT = p.guard ? p.gT + dt : 0; p.guard = g;
      if (A) {
        const D = ACTS[A.id], go = (v, a = p.fx, b = p.fz) => { p.vx = a * v; p.vz = b * v; }; A.t += dt; while (p.act === A && A.i < D.h.length && A.t >= D.h[A.i]) { this.fire(p); A.i++; }
        if (A.id === 'dash') { go(A.t < .19 ? 17 : 7); p.vy = 0; if (p.pas.ram && !A.hit && d < 1.1 && Math.abs(q.y - p.y) < 1.4 && this.hit(p, q, { dmg: PAS.dash, kb: 1, stun: .42, nx: p.fx, nz: p.fz }) && p.act === A) A.hit = 1; } else if (A.id === 'trien2') go(A.t < .25 ? 17 : 2);
        else if (/^a[0-3]/.test(A.id)) { if (A.t < D.h[0] + .02 && d > 1.15 && d < 4.6 && Math.abs(q.y - p.y) < 2) { p.fx = tx; p.fz = tz; go(Math.min(9, (d - 1) * 9)); } else go(0); }
        else if (A.id === 'trien1') go(A.t < .32 && d > 1.2 ? 6 : 0); else if (A.id === 'mua1') go(A.t < .2 && d > 1.1 ? 5.5 : 0);
        else if (/^j/.test(A.id)) { if (d > 1.1 && d < 3.4) go(Math.min(6, (d - .9) * 7), tx, tz); else { p.vx *= .95; p.vz *= .95; } } else if (A.id === 'than2') go(I.x || I.z ? 2.5 : 0, I.x, I.z); else go(0);
        if (A.t >= D.d && p.act === A) { p.act = null; if (A.id === 'dash') { p.vx *= .5; p.vz *= .5; } }
      } else if (p.guard) { p.vx = p.vz = 0; p.fx = tx; p.fz = tz; }
      else {
        let x = fight ? I.x : 0, z = fight ? I.z : 0, l = sq(x * x + z * z); if (l > 1) { x /= l; z /= l; l = 1; } const k = ground ? .3 : .09; p.vx += (x * sp - p.vx) * k; p.vz += (z * sp - p.vz) * k;
        if (l > .15) { p.run = l; const a = p.fx + x / l * .38, b = p.fz + z / l * .38, m = sq(a * a + b * b); if (m > .05) { p.fx = a / m; p.fz = b / m; } else { p.fx = z / l; p.fz = -x / l; } }
        else if (ground) { const a = p.fx + tx * .3, b = p.fz + tz * .3, m = sq(a * a + b * b); if (m > .05) { p.fx = a / m; p.fz = b / m; } else { p.fx = tz; p.fz = -tx; } }
      }
    }
    let g = G; if (p.stun > 0 && p.vy < 0) g = 17; if (p.act?.id === 'dash') g = 0; if (/^j/.test(p.act?.id || '')) g = 12;
    p.vy -= g * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; const v = p.vx * p.vx + p.vz * p.vz; if (this.keep(p) && p.stun > .3 && v > 20 && p.hp > 0) { p.vx *= -.25; p.vz *= -.25; this.stop = .08; this.emit('wall', { p: p.i, x: p.x, y: p.y + 1, z: p.z }); }
    if (p.y <= 0) { const was = p.vy; p.y = 0; p.vy = 0; p.jumps = 0; p.airA = 0; if (/^j/.test(p.act?.id || '')) p.act = null; if (p.stun > 1.5 && was < -.6) { p.stun = 0; p.down = p.hp <= 0 ? 9 : .75; p.inv = p.hp <= 0 ? 0 : .75; this.emit('land', { p: p.i, x: p.x, z: p.z, big: 1 }); } else if (was < -4) this.emit('land', { p: p.i, x: p.x, z: p.z }); }
  }
}

// Máy đánh; l: 0 dễ, 1 vừa, 2 khó
export class Bot {
  constructor(l = 1, r = Math.random) { this.l = l; this.r = r; this.t = 0; this.o = input(); this.side = 1; }
  think(S, p, dt) {
    const o = this.o, r = this.r, L = this.l; if ((this.t -= dt) > 0) return o; this.t = [.34, .2, .11][L] * (.7 + r() * .6);
    const q = S.foe(p), [tx, tz, d] = S.to(p, q), c = p.ch.id, hit = k => { o.n = { ...o.n, [k]: o.n[k] + 1 }; }, go = (f, s) => { const x = tx * f - tz * s * this.side, z = tz * f + tx * s * this.side, l = Math.max(1, Math.hypot(x, z)); o.x = Math.round(x / l * 8) / 8; o.z = Math.round(z / l * 8) / 8; };
    o.x = o.z = o.guard = o.atk = 0; if (r() < .06) this.side *= -1; if (!p.used && p.hp > 0 && p.hp < p.max * .33 && r() < [.15, .35, .6][L]) hit('bst'); if (S.busy(p)) return o;
    const shot = S.shots.find(z => z.o !== p.i && S.to(z, p)[2] < 3.6), danger = (q.act && /^(a|j|trien[12]|khang[12]b|khang1b|mua1|than2)/.test(q.act.id) && d < 2.6 && !p.act) || shot;
    if (danger && r() < [.12, .4, .7][L]) { if (shot && r() < .55) { go(0, 1); hit(shot.k === 'wave' ? 'jump' : r() < .5 ? 'dash' : 'jump'); } else if (r() < .2) { go(-.3, 1); hit('dash'); } else if (c === 'khang' && p.cd2 <= 0 && r() < .5) hit('s2'); else if (c === 'bao' && p.cd2 <= 0 && r() < .4) hit('s2'); else { o.guard = 1; this.t = .25; } return o; }
    if (q.act && /3$/.test(q.act.id) && !S.cine && q.act.t < .2 && r() < [.05, .3, .7][L]) { go(0, 1); hit('dash'); return o; }
    if (p.meter >= 100 && d < 7 && p.y <= 0 && r() < [.15, .4, .7][L]) { hit('ult'); return o; }
    if (p.act) { if (p.act.hit > 0) { if (p.act.id === 'a3' && r() < [.2, .6, .95][L]) { hit('jump'); this.t = .05; } else if (/trien/.test(p.act.id) && r() < [.2, .6, .9][L]) hit(p.act.id === 'trien2' ? 's2' : 's1'); else if (/^[aj]/.test(p.act.id) && r() < [.6, .85, 1][L]) hit('atk'); } return o; }
    if (c === 'mua' && p.cd2 <= 0 && p.hp < p.max * .7 && d > 2.4 && r() < .5) { hit('s2'); return o; }
    if (d > 2.1) { go(1, r() < .5 ? .5 : 0); if (c === 'khang' && r() < .3) hit('s1'); else if (c === 'kha' && r() < .35) hit(r() < .6 ? 's1' : 's2'); else if (c === 'than' && d > 2.8 && r() < .32) hit('s1'); else if (d > 5.4 && r() < .25) hit('atk'); else if (c === 'bao' && r() < .3) hit('s1'); else if (c === 'trien' && d < 4.6 && r() < .25) hit('s2'); else if (d > 4 && r() < .16) hit('dash'); else if (r() < .04) hit('jump'); return o; }
    if (q.y - p.y > 1) { hit(r() < .5 ? 'jump' : 'atk'); return o; }
    if (q.guard && r() < .3) { go(.2, 1); if (p.cd1 <= 0) hit('s1'); return o; }
    if (r() < [.45, .76, .95][L]) { if (p.cd1 <= 0 && r() < .28) hit('s1'); else if (p.cd2 <= 0 && /than|trien/.test(c) && r() < .2) hit('s2'); else hit('atk'); } else go(r() < .5 ? -.6 : 0, 1); return o;
  }
}
