// Luật đối kháng thuần tuý, không dính tới hình ảnh, để sau này dùng lại cho chơi mạng.
import { CHARS, STAGE, STEP, ROUND, ACTS, AWAKE, BEAST_T } from './data.js';
const cl = (v, a, b) => (v < a ? a : v > b ? b : v);
export const input = () => ({ x: 0, up: 0, down: 0, atk: 0, n: { atk: 0, s1: 0, s2: 0, ult: 0, dash: 0, jump: 0, bst: 0 } });
// Hệ số giảm tốc viết sẵn (không dùng Math.exp) để mọi máy tính ra kết quả giống hệt nhau khi chơi mạng.
const F9 = .8607079764250578, F7 = .8898932534834811;
const KEYS = ['bst', 'ult', 's2', 's1', 'dash', 'jump', 'atk'], G = 2700;

export class Sim {
  constructor(a, b) {
    this.p = [a, b].map((c, i) => ({ i, c, ch: CHARS[c], wins: 0, meter: 0, in: input() }));
    this.t = 0; this.ev = []; this.round = 0; this.next();
  }
  next() {
    this.round++; this.left = ROUND; this.phase = 'intro'; this.pt = 1.7; this.shots = []; this.zones = []; this.minis = []; this.stop = 0; this.cine = null;
    this.p.forEach((p, i) => Object.assign(p, { x: i ? 230 : -230, y: 0, vx: 0, vy: 0, face: i ? -1 : 1, hp: p.ch.hp, act: null, stun: 0, down: 0, inv: 0, guard: false, cd1: 0, cd2: 0, slow: 0, combo: 0, comboDmg: 0, air: 0, hurtN: 0, seen: { ...p.in.n }, buf: null, bufT: 0, dashes: 1, jumps: 0, mirror: null, tag: 0, block: 0, airA: 0, glide: 0, burn: 0, beast: 0, used: 0, ptc: 0 }));
    this.emit('round', { n: this.round });
  }
  emit(k, o = {}) { this.ev.push({ k, ...o }); }
  foe(p) { return this.p[1 - p.i]; }
  // Lưu và nạp lại toàn bộ trạng thái, dùng cho rollback khi chơi mạng
  save() { const { t, round, left, phase, pt, shots, zones, minis, stop, cine } = this; return JSON.stringify({ t, round, left, phase, pt, shots, zones, minis, stop, cine, p: this.p.map(({ ch, in: _, ...o }) => o) }); }
  load(j) { const { p, ...o } = JSON.parse(j); Object.assign(this, o); p.forEach((q, i) => { const d = this.p[i]; for (const k in d) if (!(k in q) && k !== 'ch' && k !== 'in') delete d[k]; Object.assign(d, q); }); this.ev = []; }
  sum() { return this.p.map(p => [p.x, p.y, p.hp, p.meter, p.stun].map(v => v.toFixed(4)).join()).join('|') + '|' + this.round + this.phase; }
  busy(p) { return p.stun > 0 || p.down > 0 || p.hp <= 0; }

  start(p, id, turn = true) {
    const q = this.foe(p); if (turn && !(id === 'dash') && Math.abs(q.x - p.x) > 4) p.face = q.x > p.x ? 1 : -1;
    p.act = { id, t: 0, i: 0, hit: 0 }; p.guard = false; this.emit('act', { p: p.i, id, x: p.x, y: p.y, f: p.face });
  }

  hit(a, d, h) {
    if ((d.inv > 0 && !(h.ult && a.combo > 0)) || d.hp <= 0 || this.phase !== 'fight') return 0;
    const dir = h.dir ?? (d.x >= a.x ? 1 : -1), id = d.act?.id;
    if (id === 'khang2' && !h.ult) { d.act = null; d.inv = .5; d.x = cl(a.x + (a.x > d.x ? 70 : -70), -STAGE, STAGE); d.y = 0; this.start(d, 'khang2b'); d.meter = Math.min(100, d.meter + 12); this.stop = .16; this.emit('parry', { p: d.i, x: d.x, y: d.y }); return 0; }
    if (id === 'bao2' && !h.ult) { this.stop = .05; d.meter = Math.min(100, d.meter + 5); this.emit('block', { p: d.i, x: d.x, y: 90, big: 1 }); if (Math.abs(a.x - d.x) < 200) a.vx = dir * -420; return -1; }
    const sx = h.sx ?? a.x, face = Math.sign(sx - d.x) === d.face || sx === d.x;
    if (d.guard && face && !h.ult) { d.hp = Math.max(1, d.hp - h.dmg * .12); d.vx = dir * 260; d.stun = .16; d.block = 1; d.meter = Math.min(100, d.meter + 3); this.stop = .04; this.emit('block', { p: d.i, x: d.x, y: d.y + 100 }); return -1; }
    const n = a.combo, sc = Math.max(h.ult ? .72 : .35, 1 - n * .065), dmg = Math.round(h.dmg * sc * a.ch.dmg * (a.beast > 0 ? 1.22 : 1) * (d.beast > 0 ? .8 : 1));
    d.hp = Math.max(0, d.hp - dmg); a.combo++; a.comboDmg += dmg; a.tag = 1.2;
    a.meter = Math.min(100, a.meter + (h.ult ? 0 : dmg * .13 + 1)); d.meter = Math.min(100, d.meter + dmg * .07);
    if (h.burn) d.burn = h.burn; d.act = null; d.guard = false; d.block = 0; d.stun = h.stun ?? .3; d.vx = dir * (h.vx ?? 120) / d.ch.w;
    const lift = h.vy ?? 0; if (lift || d.y > 0) { d.air++; d.vy = lift ? lift * Math.max(.45, 1 - d.air * .05) : 230; if (d.air > 10 && !h.ult) d.inv = .5; d.stun = 9; } else if (h.fall) { d.vy = 330; d.stun = 9; }
    this.stop = h.stop ?? .055; d.hurtN++;
    this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + (h.hy ?? 95), d: dmg, big: h.big ? 1 : 0, f: dir, c: a.c, n: a.combo });
    if (d.hp <= 0) { d.stun = 9; d.vy = 520; d.vx = dir * 330; this.stop = .22; this.phase = 'ko'; this.pt = 2.6; a.wins++; this.emit('ko', { p: d.i, x: d.x, y: d.y + 90 }); }
    return 1;
  }
  // Đòn cận chiến: vùng trước mặt
  melee(p, h, r = 118, lo = -70, hi = 130, back = 30) {
    if (p.beast > 0) r += 34;
    for (const m of this.minis) if (m.o !== p.i && !m.dead && (m.x - p.x) * p.face > -30 && (m.x - p.x) * p.face < r + 20) { m.dead = 1; this.emit('puff', { p: p.i, x: m.x, n: m.n }); }
    const q = this.foe(p), dx = (q.x - p.x) * p.face, dy = q.y - p.y; let k = 0;
    if (dx > -back && dx < r + q.ch.w * 14 && dy > lo && dy < hi) { k = this.hit(p, q, { ...h, dir: h.dir ?? p.face }); if (p.act && k) p.act.hit = k; }
    return k;
  }
  near(p, x, r, h) { const q = this.foe(p); return Math.abs(q.x - x) < r + 20 ? this.hit(p, q, h) : 0; }

  fire(p) {
    const A = p.act, i = A.i, id = A.id, q = this.foe(p), f = p.face;
    if (/^[aj]\d$/.test(id)) this.emit('arc', { p: p.i, id, x: p.x, y: p.y, f });
    if (id === 'a0' || id === 'a1') this.melee(p, { dmg: 36, vx: 130, stun: .3 });
    else if (id === 'a2') this.melee(p, { dmg: 48, vx: 190, stun: .36 }, 128);
    else if (id === 'a3') this.melee(p, { dmg: 62, vx: 70, vy: 900, stop: .09, big: 1 }, 122, -70, 190);
    else if (id === 'j0' || id === 'j1') { if (this.melee(p, { dmg: 34, vx: 90, vy: 330 }, 122, -120, 130) > 0) p.vy = 260; }
    else if (id === 'j2') this.melee(p, { dmg: 66, vx: 420, vy: -900, stop: .1, big: 1 }, 128, -150, 130);
    else if (id === 'trien1') this.melee(p, { dmg: i ? 58 : 46, vx: i ? 160 : 60, stun: .5, stop: .07 }, 150);
    else if (id === 'trien1b') { this.melee(p, { dmg: 96, vx: 640, vy: 520, stop: .13, big: 1 }, 190); this.emit('thunder', { x: p.x + f * 110, y: 0 }); }
    else if (id === 'trien2') { if (!A.hit) this.melee(p, { dmg: 72, vx: 40, stun: .42, dir: f }, 90, -60, 120, 90); }
    else if (id === 'trien3') { const x = i < 4 ? q.x : q.x; this.emit('thunder', { x, y: 0, big: 1 }); this.hit(p, q, { dmg: i < 4 ? 58 : 120, vx: i < 4 ? 0 : 520, vy: i < 4 ? 260 : 700, ult: 1, big: 1, stop: .08 }); }
    else if (id === 'khang1') this.shots.push({ k: 'mirror', o: p.i, x: p.x + f * 50, y: p.y + 95, vx: f * 760, life: .55, dmg: 58 });
    else if (id === 'khang1b') { if (i === 0) { const m = p.mirror; if (m) { this.emit('blink', { p: p.i, x: p.x, y: p.y }); p.x = m.x; p.y = Math.max(0, m.y - 95); p.vy = 0; p.mirror = null; p.face = q.x > p.x ? 1 : -1; p.inv = .15; } } else this.melee(p, { dmg: 88, vx: 260, vy: 480, stop: .1, big: 1 }, 150, -140, 190, 60); }
    else if (id === 'khang2b') { if (i === 0) { p.face = q.x > p.x ? 1 : -1; } else this.melee(p, { dmg: 112, vx: 480, vy: 420, stop: .12, big: 1 }, 150, -100, 200, 60); }
    else if (id === 'khang3') { this.emit('slash', { x: q.x, y: q.y + 90, i, end: i === 6 }); this.hit(p, q, { dmg: i < 6 ? 42 : 130, vx: i < 6 ? 0 : 560, vy: i < 6 ? 150 : 720, ult: 1, big: i === 6, stop: .05 }); }
    else if (id === 'mua1') this.melee(p, i ? { dmg: 64, vx: 60, vy: 960, stop: .09, big: 1 } : { dmg: 34, vx: 30, stun: .4 }, 135, -80, 210);
    else if (id === 'mua2') { this.zones = this.zones.filter(z => z.o !== p.i); this.zones.push({ k: 'rain', o: p.i, x: p.x, r: 150, t: 4.5 }); this.emit('rain', { x: p.x }); }
    else if (id === 'mua3') { this.hit(p, q, { dmg: i < 6 ? 38 : 118, vx: i < 6 ? 0 : 460, vy: i < 6 ? 120 : 640, ult: 1, big: i === 6, stop: .04 }); p.hp = Math.min(p.ch.hp, p.hp + 22); this.emit('splash', { x: q.x, big: i === 6 }); }
    else if (id === 'pt') this.shots.push({ k: 'star', o: p.i, x: p.x + f * 46, y: p.y + 98, vx: f * 940, life: .75, dmg: 26 });
    else if (id === 'kha1') { for (const k of [-1, 1]) this.mini(p, 'run', cl(p.x + k * 62, -STAGE, STAGE)); }
    else if (id === 'kha2') this.mini(p, 'amb', cl(q.x + (q.x >= p.x ? 74 : -74), -STAGE, STAGE));
    else if (id === 'kha3') { this.emit('swarm', { p: p.i, x: q.x, y: q.y, i }); this.hit(p, q, { dmg: i < 6 ? 42 : 132, vx: i < 6 ? 0 : 560, vy: i < 6 ? 170 : 720, ult: 1, big: i === 6, stop: .05 }); }
    else if (id === 'than1') { this.shots.push({ k: 'fire', o: p.i, x: p.x + f * 74, y: 92, vx: f * 500, life: 1.25, dmg: 88 }); this.emit('blaze', { p: p.i, x: p.x + f * 60, y: 100 }); }
    else if (id === 'than2') { if (i === 0) { p.vy = 640; p.y = Math.max(p.y, 1); p.inv = .16; } this.emit('blaze', { p: p.i, x: p.x, y: p.y + 90, i }); this.near(p, p.x, 112, { dmg: i < 2 ? 34 : 58, vx: i < 2 ? 40 : 330, vy: i < 2 ? 560 : 620, big: i === 2, burn: 1 }); }
    else if (id === 'than3') { this.emit('blaze', { p: p.i, x: q.x, y: q.y + 90, i, big: 1 }); this.hit(p, q, { dmg: i < 5 ? 44 : 150, vx: i < 5 ? 0 : 600, vy: i < 5 ? 150 : 740, ult: 1, big: i === 5, burn: 1.5, stop: .05 }); }
    else if (id === 'bao1') { this.shots.push({ k: 'wave', o: p.i, x: p.x + f * 60, y: 0, vx: f * 560, life: .85, dmg: 84 }); this.emit('gong', { x: p.x + f * 60, y: 60 }); }
    else if (id === 'bao2') { this.emit('gong', { x: p.x, y: 90, big: 1 }); this.near(p, p.x, 175, { dmg: 92, vx: 620, vy: 460, stop: .1, big: 1 }); p.inv = .1; }
    else if (id === 'bao3') { if (i === 0) { this.emit('belldrop', { x: q.x }); this.hit(p, q, { dmg: 190, vx: 0, stun: 1.2, ult: 1, big: 1, stop: .2 }); if (q.hp > 0) { q.y = 0; q.vy = 0; q.stun = 1.2; } } else { this.emit('gong', { x: q.x, y: 120, big: 1 }); this.hit(p, q, { dmg: 150, vx: 520, vy: 700, ult: 1, big: 1, stop: .12 }); } }
  }

  mini(p, k, x) { this.nm = (this.round * 1000 + Math.round(this.t * 60)) * 4 + this.minis.length; this.minis.push({ k, n: this.nm, o: p.i, x, f: this.foe(p).x >= x ? 1 : -1, t: 0, s: 0, h: 0 }); this.emit('puff', { p: p.i, x, n: this.nm, up: 1 }); }
  stepMini(m, dt) {
    const p = this.p[m.o], q = this.foe(p), dx = q.x - m.x; m.t += dt; if (p.stun > 0 && m.k === 'run' && !m.s) m.t += dt;
    if (m.k === 'run' && !m.s) { if (Math.abs(dx) > 4) m.f = dx > 0 ? 1 : -1; if (Math.abs(dx) > 76) { m.x += m.f * 610 * dt; if (m.t > 1.35) m.dead = 1; } else m.s = dt; }
    else if (m.k === 'amb' && !m.s) { m.f = dx > 0 ? 1 : -1; if (m.t > .2) m.s = dt; }
    else { m.s += dt; if (!m.h && m.s > .1) { m.h = 1; if (Math.abs(dx) < 122 && q.y < 170) this.hit(p, q, m.k === 'amb' ? { dmg: 74, vx: 50, vy: 900, dir: m.f, sx: m.x, big: 1, stop: .09 } : { dmg: 42, vx: 70, stun: .45, dir: m.f, sx: m.x }); } if (m.s > .32) m.dead = 1; }
    if (m.dead) this.emit('puff', { p: m.o, x: m.x, n: m.n });
  }
  // Hoá linh thú: dùng được cả khi đang bị đánh, để có cơ hội lật kèo
  awaken(p) {
    const q = this.foe(p); if (p.used || p.hp <= 0 || p.hp > p.ch.hp * AWAKE || p.down > 0 || /3$/.test(q.act?.id || '') || /3$/.test(p.act?.id || '')) return false;
    p.used = 1; p.beast = BEAST_T; p.stun = 0; p.block = 0; p.act = null; p.air = 0; p.burn = 0; p.vy = 0; p.vx = 0; p.inv = .7; p.meter = Math.min(100, p.meter + 35); this.cine = { p: p.i, t: .8, b: 1 }; this.emit('beast', { p: p.i, x: p.x, y: p.y });
    this.near(p, p.x, 250, { dmg: 40, vx: 640, vy: 420, dir: q.x >= p.x ? 1 : -1, big: 1 }); return true;
  }

  // Ra lệnh từ nút bấm; trả về true nếu dùng được
  use(p, k) {
    const c = p.ch.id, A = p.act, ground = p.y <= 0, basic = A && /^[aj]\d/.test(A.id), can = !A || (basic && A.i > 0) || (basic && (k === 'dash' && A.t < .06));
    if (k === 'ult') { if (p.meter < 100 || !ground || !can) return false; p.meter = 0; this.start(p, c + '3'); this.cine = { p: p.i, t: .95 }; p.inv = 2.1; this.emit('ult', { p: p.i }); return true; }
    if (k === 's1') {
      if (c === 'trien' && A?.id === 'trien1' && A.t > .27 && A.t < .5) { this.start(p, 'trien1b'); this.emit('beat', { p: p.i, x: p.x, y: p.y + 190 }); return true; }
      if (c === 'khang' && p.mirror && can) { this.start(p, 'khang1b'); return true; }
      if (p.cd1 > 0 || !can || (!ground && c !== 'khang')) return false; p.cd1 = p.ch.cd[0]; this.start(p, c + '1'); return true;
    }
    if (k === 's2') {
      if (c === 'trien' && A?.id === 'trien2' && A.t > .17 && !A.again) { this.start(p, 'trien2'); p.act.again = 1; this.emit('beat', { p: p.i, x: p.x, y: p.y + 190 }); return true; }
      if (p.cd2 > 0 || !can || !ground) return false; p.cd2 = p.ch.cd[1]; this.start(p, c + '2'); return true;
    }
    if (k === 'dash') { if (!can || p.dashes < 1) return false; if (Math.abs(p.in.x) > .3) p.face = Math.sign(p.in.x); if (!ground) p.dashes = 0; this.start(p, 'dash'); p.inv = .13; return true; }
    if (k === 'jump') { if (!can || (A && !A.hit) || p.jumps > 1) return false; if (!ground && p.jumps < 1) p.jumps = 1; p.jumps++; p.vy = 960; p.y = Math.max(p.y, 1); p.act = null; this.emit('jump', { p: p.i, x: p.x, y: p.y }); return true; }
    if (k === 'atk') {
      if (ground) { if (!A) { const far = Math.abs(this.foe(p).x - p.x) > 300; if (far && p.ptc > 0) return false; if (far) p.ptc = .6; this.start(p, far ? 'pt' : 'a0'); return true; } const m = /^a(\d)/.exec(A.id); if (m && A.i > 0 && +m[1] < 3) { this.start(p, 'a' + (+m[1] + 1)); return true; } return false; }
      if (!A) { if (p.airA) return false; p.airA = 1; this.start(p, 'j0'); return true; } const m = /^j(\d)/.exec(A.id); if (m && A.i > 0 && +m[1] < 2) { this.start(p, 'j' + (+m[1] + 1)); return true; }
    }
    return false;
  }

  step() {
    const dt = STEP; this.t += dt;
    if (this.cine) { if ((this.cine.t -= dt) <= 0) this.cine = null; this.read(); return; }
    if (this.stop > 0) { this.stop -= dt; this.read(); return; }
    if (this.phase === 'intro') { this.read(1); if ((this.pt -= dt) <= 0) { this.phase = 'fight'; this.emit('go'); } }
    else if (this.phase === 'ko') { if ((this.pt -= dt) <= 0) { if (this.p.some(p => p.wins >= 2)) { this.phase = 'over'; this.emit('over'); } else { this.next(); return; } } }
    else if (this.phase === 'fight') {
      this.left -= dt; if (this.left <= 0) { const [a, b] = this.p, ra = a.hp / a.ch.hp, rb = b.hp / b.ch.hp; this.phase = 'ko'; this.pt = 2; if (ra >= rb) a.wins++; if (rb >= ra) b.wins++; this.emit('time'); }
    }
    this.read();
    for (const p of this.p) this.move(p, dt);
    const [a, b] = this.p, w = 64 * (a.ch.w + b.ch.w) / 2, dx = b.x - a.x; // không đứng chồng lên nhau
    if (Math.abs(dx) < w && Math.abs(a.y - b.y) < 90 && a.act?.id !== 'dash' && b.act?.id !== 'dash' && a.act?.id !== 'trien2' && b.act?.id !== 'trien2' && !a.down && !b.down) { const s = (dx >= 0 ? 1 : -1) * (w - Math.abs(dx)) / 2; a.x = cl(a.x - s, -STAGE, STAGE); b.x = cl(b.x + s, -STAGE, STAGE); }
    for (const s of this.shots) {
      s.x += s.vx * dt; s.life -= dt; const o = this.p[s.o], q = this.foe(o);
      if (!s.done && Math.abs(q.x - s.x) < (s.k === 'fire' ? 62 : 42) && (s.k === 'wave' ? q.y < 60 : Math.abs(q.y + 85 - s.y) < 85)) {
        if (q.act?.id === 'bao2' || q.act?.id === 'khang2') { s.o = q.i; s.vx *= -1.15; s.life = .8; this.emit('block', { p: q.i, x: s.x, y: 90, big: 1 }); continue; }
        const r = this.hit(o, q, s.k === 'fire' ? { dmg: s.dmg, vx: 330, vy: 420, dir: Math.sign(s.vx), big: 1, burn: 2, sx: s.x, stop: .1 } : s.k === 'star' ? { dmg: s.dmg, vx: 70, stun: .24, dir: Math.sign(s.vx), stop: .03 } : s.k === 'wave' ? { dmg: s.dmg, vx: 200, vy: 560, dir: Math.sign(s.vx), hy: 40 } : { dmg: s.dmg, vx: 150, stun: .45, dir: Math.sign(s.vx) }); if (r) { s.done = 1; if (s.k !== 'mirror') s.life = 0; }
      }
      if (s.k === 'mirror' && s.life <= 0 && this.p[s.o].ch.id === 'khang') this.p[s.o].mirror = { x: cl(s.x, -STAGE, STAGE), y: s.y, t: 3.5 };
    }
    this.shots = this.shots.filter(s => s.life > 0);
    for (const z of this.zones) { z.t -= dt; const o = this.p[z.o], q = this.foe(o); if (Math.abs(o.x - z.x) < z.r && o.hp > 0 && this.phase === 'fight') o.hp = Math.min(o.ch.hp, o.hp + 34 * dt); if (Math.abs(q.x - z.x) < z.r) q.slow = .15; }
    for (const m of this.minis) if (!m.dead) this.stepMini(m, dt); this.minis = this.minis.filter(m => !m.dead);
    this.zones = this.zones.filter(z => z.t > 0);
  }

  read(clear) {
    for (const p of this.p) { for (const k of KEYS) if (p.in.n[k] !== p.seen[k]) { p.seen[k] = p.in.n[k]; if (!clear) { p.buf = k; p.bufT = .2; } } }
  }

  move(p, dt) {
    const I = p.in, q = this.foe(p), fight = this.phase === 'fight';
    for (const k of ['inv', 'cd1', 'cd2', 'slow', 'bufT', 'burn', 'beast', 'ptc']) p[k] = Math.max(0, p[k] - dt);
    if (p.mirror && (p.mirror.t -= dt) <= 0) p.mirror = null;
    if (fight) { p.meter = Math.min(100, p.meter + dt * (p.beast > 0 ? 6 : 1.6)); if (p.burn > 0 && p.hp > 1) p.hp = Math.max(1, p.hp - 17 * dt); if (p.buf === 'bst' && p.bufT > 0) { p.bufT = 0; p.buf = null; this.awaken(p); } }
    if (q.stun <= 0 && q.down <= 0 && (p.tag -= dt) < .9) { p.combo = 0; p.comboDmg = 0; }
    const ground = p.y <= 0 && p.vy <= 0;
    if (p.down > 0) { p.down -= dt; p.vx *= F9; if (p.down <= 0) { if (p.hp <= 0) p.down = 9; else { p.inv = .45; p.air = 0; p.stun = 0; } } }
    else if (p.stun > 0) { p.stun -= dt; if (ground) p.vx *= F7; if (p.stun <= 0) p.block = 0; }
    else {
      p.air = 0;
      if (fight && p.bufT > 0 && p.buf && this.use(p, p.buf)) { p.buf = null; p.bufT = 0; }
      else if (fight && I.atk && !p.act && p.y <= 0 && Math.abs(q.x - p.x) < 300) this.start(p, 'a0');
      const A = p.act, sp = p.ch.run * (p.slow > 0 ? .55 : 1) * (p.beast > 0 ? 1.18 : 1);
      p.guard = fight && !A && ground && !!I.down;
      if (A) {
        const D = ACTS[A.id]; A.t += dt;
        while (p.act === A && A.i < D.h.length && A.t >= D.h[A.i]) { this.fire(p); A.i++; }
        if (A.id === 'dash') { p.vx = p.face * 980; p.vy = 0; } else if (A.id === 'trien2') p.vx = p.face * 1150 * (A.t < .2 ? 1 : .15);
        else if (/^a[0-3]/.test(A.id)) p.vx = A.t < .1 && (q.x - p.x) * p.face > 74 ? p.face * 330 : 0;
        else if (A.id === 'trien1') p.vx = A.t < .25 && (q.x - p.x) * p.face > 80 ? p.face * 430 : 0; else if (A.id === 'mua1') p.vx = A.t < .15 ? p.face * 380 : 0;
        else if (/^j/.test(A.id)) p.vx *= .97; else if (A.id === 'than2') p.vx = p.face * 150; else p.vx = 0;
        if (A.t >= D.d && p.act === A) { p.act = null; if (A.id === 'dash') p.vx *= .3; }
      } else if (p.guard) { p.vx = 0; p.face = q.x > p.x ? 1 : -1; }
      else { const m = fight ? I.x : 0; if (ground) { p.vx = m * sp; if (Math.abs(m) < .1) p.face = q.x > p.x ? 1 : -1; else p.face = Math.sign(m); } else p.vx += (m * sp - p.vx) * Math.min(1, dt * 7); }
    }
    let g = G; if (p.stun > 0 && p.vy < 0) g = 1900; if (p.act?.id === 'dash') g = 0; if (/^j/.test(p.act?.id || '')) g = 1500;
    if (p.ch.id === 'mua' && I.up && p.vy < 0 && !this.busy(p) && !p.act) { p.vy = Math.max(p.vy, -190); g = 500; p.glide = 1; } else p.glide = 0;
    p.vy -= g * dt; p.x = cl(p.x + p.vx * dt, -STAGE, STAGE); p.y += p.vy * dt;
    if (p.y <= 0) { const was = p.vy; p.y = 0; p.vy = 0; p.jumps = 0; p.dashes = 1; p.airA = 0; if (/^j/.test(p.act?.id || '')) p.act = null; if (p.stun > 1.5 && was < -60) { p.stun = 0; p.down = p.hp <= 0 ? 9 : .55; p.inv = p.hp <= 0 ? 0 : .55; this.emit('land', { x: p.x, big: 1 }); } else if (was < -420) this.emit('land', { x: p.x }); }
  }
}

export class Bot {
  constructor(l = 1, r = Math.random) { this.l = l; this.r = r; this.t = 0; this.o = input(); }
  think(S, p, dt) {
    const o = this.o, r = this.r, L = this.l; if ((this.t -= dt) > 0) return o; this.t = [.34, .2, .11][L] * (.7 + r() * .6);
    const q = S.foe(p), dx = q.x - p.x, d = Math.abs(dx), s = Math.sign(dx) || 1, hit = k => { o.n = { ...o.n, [k]: o.n[k] + 1 }; }, y = q.y - p.y, c = p.ch.id;
    o.x = 0; o.down = 0; o.atk = 0; o.up = 0; if (!p.used && p.hp > 0 && p.hp < p.ch.hp * .33 && r() < [.15, .35, .6][L]) hit('bst'); if (S.busy(p)) return o;
    const danger = (q.act && d < 190 && !p.act) || S.shots.some(z => z.o !== p.i && Math.abs(z.x - p.x) < 240);
    if (danger && r() < [.12, .4, .72][L]) { if (r() < .22) hit('dash'); else if (c === 'khang' && p.cd2 <= 0 && r() < .5) hit('s2'); else if (c === 'bao' && p.cd2 <= 0 && r() < .4) hit('s2'); else o.down = 1; return o; }
    if (p.meter >= 100 && d < 420 && p.y <= 0 && r() < [.15, .4, .7][L]) { hit('ult'); return o; }
    if (p.act) { if (p.act.hit > 0) { if (p.act.id === 'a3' && r() < [.2, .6, .95][L]) { hit('jump'); this.t = .05; } else if (/trien/.test(p.act.id) && r() < [.2, .6, .9][L]) hit(p.act.id === 'trien2' ? 's2' : 's1'); else if (/^[aj]/.test(p.act.id) && r() < [.6, .85, 1][L]) hit('atk'); } return o; }
    if (c === 'mua' && p.cd2 <= 0 && p.hp < p.ch.hp * .7 && d > 160 && r() < .5) { hit('s2'); return o; }
    if (d > 135) { o.x = s; if (c === 'khang' && d > 220 && r() < .3) hit('s1'); else if (c === 'kha' && r() < .35) hit(r() < .6 ? 's1' : 's2'); else if (c === 'than' && d > 190 && r() < .32) hit('s1'); else if (d > 320 && r() < .2) hit('atk'); else if (c === 'bao' && d > 170 && r() < .3) hit('s1'); else if (c === 'trien' && d < 330 && r() < .2) hit('s2'); else if (d > 280 && r() < .2) hit('dash'); else if (r() < .06) hit('jump'); return o; }
    if (y > 90) { if (r() < .5) hit('jump'); hit(c === 'than' && p.cd2 <= 0 && r() < .6 ? 's2' : 'atk'); return o; }
    if (r() < [.5, .78, .95][L]) { if (p.cd1 <= 0 && r() < .28) hit('s1'); else hit('atk'); } else o.x = -s; return o;
  }
}
