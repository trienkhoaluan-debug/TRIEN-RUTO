// Luật đấu 3D thuần số, không dính tới hình ảnh. Chỉ dùng + - * / và căn bậc hai để hai máy tính ra kết quả giống hệt nhau.
import { CHARS, R, STEP, ACTS, AWAKE, BEAST_T, CINE, total, clean, passives, PAS, MAPS, FORM, WALL, FRUIT, SAW, TEN, BEAM, ITEMS, FROZEN, MONG, LONG } from './data.js'; import { EIGHT, HIT8, BODY, fresh8, tick8, bonus, after, shield, use8, mini8, realm, sail, spin, landed, spent, zone8, urge, reach, alarm } from './eight.js'; import { crawl, tug, light9, ash, ripe9, scare, seek, crackle } from './nine.js'; import { freshBag, kind, owe, struck, tickBag, loan, stepBack, trade, crave } from './bag.js';
export const input = () => ({ x: 0, z: 0, guard: 0, atk: 0, up: 0, n: { atk: 0, s1: 0, s2: 0, ult: 0, dash: 0, jump: 0, bst: 0, sx: 0 } });
const F9 = .8607079764250578, F7 = .8898932534834811, G = 24, KEYS = ['bst', 'ult', 'sx', 's2', 's1', 'dash', 'jump', 'atk'], FIX = new Set(['ch', 'in', 'st', 'gear', 'max', 'pas', 'art', 'ex']), sq = Math.sqrt;
const CLIMB = 1.7;
export class Sim {
  constructor(a, b, seed = 1, map = 0, win = 2) { // a, b: { c: số nhân vật, g: trang bị, để trống là đấu tay trắng, x: thêm của chế độ Vượt Tháp }; win: thắng mấy hiệp thì xong
    this.win = win; this.map = this.base = MAPS[map] || MAPS[0]; this.rl = null; this.so = this.map.solid || []; this.p = [a, b].map((e, i) => { const ch = CHARS[e.c], gear = e.g ? clean(e.g) : null, st = total(gear), x = e.x || {}; for (const k in x.st || {}) st[k] += x.st[k]; const pas = passives(gear); for (const k of x.pas || []) pas[k] = 1; return { i, ex: x, c: e.c, ch, gear, st, pas, art: gear ? ITEMS.x[gear[4]] : null, max: Math.max(1, Math.round((ch.hp + st.hp) * (x.mul || 1))), wins: 0, lone: 0, meter: 0, in: input() }; }); this.t = 0; this.ev = []; this.round = 0; this.rs = (seed | 0) & 0x7fffffff || 1; this.next();
  }
  next() {
    this.round++; this.phase = 'intro'; this.pt = 2.2; this.shots = []; this.zones = []; this.minis = []; this.stop = 0; this.cine = null; if (this.rl) { this.rl = null; realm(this); } this.fr = (this.map.fruit || []).map(() => FRUIT.first); // giây còn lại tới khi quả chín, 0 là ăn được
    this.p.forEach((p, i) => Object.assign(p, { x: 0, z: i ? -this.map.at : this.map.at, y: 0, gy: 0, cl: 0, cx: 0, cz: 0, stam: CLIMB, psh: 0, lip: 0, hid: 0, show: 0, bsh: 0, form: 0, spT: 0, blade: null, vx: 0, vy: 0, vz: 0, fx: 0, fz: i ? 1 : -1, hp: p.max, act: null, stun: 0, down: 0, inv: 0, guard: false, gT: 0, gp: 100, gw: 0, cd1: 0, cd2: 0, slow: 0, combo: 0, comboDmg: 0, air: 0, hurtN: 0, seen: { ...p.in.n }, buf: null, bufT: 0, dashes: 2, dr: 0, jumps: 0, mirror: null, tag: 0, block: 0, airA: 0, burn: 0, beast: 0, used: 0, ptc: 0, run: 0, god: 0, saved: 0, kimU: 0, ironU: 0, sp: 0, wT: 0, dzT: 0, stT: 0, nx: 0, hn: 0, calm: 0, sub: 0, ns: 0, cdx: 0, hot: 0, rage: 0, deep: 0, zip: null, shk: 0, slT: 0, drm: 0, drE: 0, drT: 0, drN: 0, dz: 0, und: 0, arm: 0, pow: 0, l1: 0, l1T: 0, frz: 0, fzT: 0, ...fresh8(), ...freshBag(), dm: p.pas.dash3 ? 3 : 2 })); for (const p of this.p) { p.dashes = p.dm; if (p.pas.store) p.meter = Math.max(p.meter, PAS.meter); if (p.ex.full) p.meter = 100; if (p.ex.hp) p.hp = Math.max(1, Math.round(p.max * p.ex.hp)); }
    this.emit('round', { n: this.round });
  }
  emit(k, o = {}) { this.ev.push({ k, ...o }); }
  foe(p) { return this.p[1 - p.i]; }
  rnd() { this.rs = (Math.imul(this.rs, 1103515245) + 12345) & 0x7fffffff; return (this.rs >>> 8) / 8388608; }
  save() { const { t, round, phase, pt, shots, zones, minis, stop, cine, rs, fr, rl } = this; return JSON.stringify({ t, round, phase, pt, shots, zones, minis, stop, cine, rs, fr, rl, p: this.p.map(p => { const o = {}; for (const k in p) if (!FIX.has(k)) o[k] = p[k]; return o; }) }); }
  load(j) { const { p, ...o } = JSON.parse(j); Object.assign(this, o); realm(this); p.forEach((q, i) => { const d = this.p[i]; for (const k in d) if (!(k in q) && !FIX.has(k)) delete d[k]; for (const k in q) if (!FIX.has(k)) d[k] = q[k]; }); this.ev = []; }
  busy(p) { return p.stun > 0 || p.down > 0 || p.hp <= 0; }
  // Hướng và khoảng cách từ (x,z) tới q
  to(p, q) { const dx = q.x - p.x, dz = q.z - p.z, d = sq(dx * dx + dz * dz); return d > 1e-6 ? [dx / d, dz / d, d] : [p.fx ?? 0, p.fz ?? 1, 0]; }
  // Không thấy đối thủ (đang núp) thì giữ nguyên hướng nhìn
  look(p) { if (!this.sees(p)) return; const [x, z, d] = this.to(p, this.prey(p)); if (d > .05) { p.fx = x; p.fz = z; } }
  // ---------- Sân có vật cản ----------
  // Mặt đứng cao nhất ngay dưới chân; bước lên được bậc thấp hơn 0,4 m
  floor(x, z, y) { let f = 0; for (const s of this.so) if (s.h > f && s.h <= y + .4 && this.over(s, x, z, .12)) f = s.h; return f; }
  over(s, x, z, m) { const a = x - s.x, b = z - s.z; return s.r ? a * a + b * b < (s.r + m) * (s.r + m) : a < s.w + m && a > -s.w - m && b < s.d + m && b > -s.d - m; }
  // Giữ trong sân và đẩy ra khỏi vật cản; trả về hướng bị đẩy nếu có chạm
  keep(p) {
    let hit = null; const M = this.map; if (!M.X) { const r = sq(p.x * p.x + p.z * p.z), m = M.R || R; if (r > m) { hit = [-p.x / r, -p.z / r, 0]; p.x *= m / r; p.z *= m / r; } return hit; }
    for (let n = 0; n < 2; n++) for (const s of this.so) {
      if (s.o || p.y >= s.h - .4 || p.y + 1.6 <= s.y || !this.over(s, p.x, p.z, .35)) continue; const a = p.x - s.x, b = p.z - s.z;
      if (s.r) { const d = sq(a * a + b * b) || 1, m = s.r + .35, nx = d === 1 && !a && !b ? 1 : a / d, nz = b / d; p.x = s.x + nx * m; p.z = s.z + nz * m; hit = [nx, nz, 1, 1]; }
      else { const ex = s.w + .35 - (a < 0 ? -a : a), ez = s.d + .35 - (b < 0 ? -b : b); if (ex < ez) { const k = a < 0 ? -1 : 1; p.x += k * ex; hit = [k, 0, 1]; } else { const k = b < 0 ? -1 : 1; p.z += k * ez; hit = [0, k, 1]; } }
    }
    if (p.x > M.X) { p.x = M.X; hit = [-1, 0, 0]; } else if (p.x < -M.X) { p.x = -M.X; hit = [1, 0, 0]; } if (p.z > M.Z) { p.z = M.Z; hit = [0, -1, 0]; } else if (p.z < -M.Z) { p.z = -M.Z; hit = [0, 1, 0]; } return hit;
  }
  inside(x, y, z) { for (const s of this.so) if (y > s.y && y < s.h && this.over(s, x, z, .05)) return true; return false; }
  // Đoạn thẳng từ a tới b có bị vật cản che không; trả về phần đường đi được (1 là thông suốt)
  ray(a, b, m = 0) {
    let best = 1; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; for (const s of this.so) {
      let lo = 0, hi = best; const cut = (o, d, A, B) => { if (d > -1e-9 && d < 1e-9) { if (o < A || o > B) hi = -1; return; } let t = (A - o) / d, u = (B - o) / d; if (t > u) { const w = t; t = u; u = w; } if (t > lo) lo = t; if (u < hi) hi = u; };
      cut(a.y, dy, s.y - m, s.h + m); if (lo > hi) continue;
      if (s.r) { const ox = a.x - s.x, oz = a.z - s.z, A = dx * dx + dz * dz, B = ox * dx + oz * dz, C = ox * ox + oz * oz - (s.r + m) * (s.r + m); if (A < 1e-9) { if (C > 0) continue; } else { const D = B * B - A * C; if (D <= 0) continue; const q = sq(D), t = (-B - q) / A, u = (-B + q) / A; if (t > lo) lo = t; if (u < hi) hi = u; } }
      else { cut(a.x, dx, s.x - s.w - m, s.x + s.w + m); if (lo > hi) continue; cut(a.z, dz, s.z - s.d - m, s.z + s.d + m); }
      if (lo < hi && lo < best) best = lo;
    } return best;
  }
  clear(a, b) { return this.ray({ x: a.x, y: a.y + 1.45, z: a.z }, { x: b.x, y: b.y + 1.1, z: b.z }) >= 1; }
  // Núp: trong bụi, trên tán cây hoặc sau vật cản. Ra đòn, trúng đòn hay bị áp sát là lộ; núp quá 9 giây cũng lộ.
  hidden(p) { return p.hid > .4 && p.hid < 9; }
  // Mộng đang là một con trong bầy dơi: không ai biết con nào thật
  bat(p) { return p.act?.id === 'mong1' && p.act.i > 0; }
  sees(p) { const q = this.foe(p); return !this.hidden(q) && !this.bat(q); }
  // Mọi kiểu hồi máu đi qua đây: dính Lửa Bất Diệt thì không hồi được
  mend(p, v) { if (p.und || p.hp <= 0) return 0; const h = p.hp; p.hp = Math.min(p.max, p.hp + v); return p.hp - h; }
  // Say mộng thì cần gạt bị đảo ngược
  stick(p) { return p.dz > 0 ? { ...p.in, x: -p.in.x, z: -p.in.z } : p.in; }
  cover(dt) { for (const p of this.p) { const q = this.foe(p), [, , d] = this.to(p, q); p.bsh = 0; let sm = 0; for (const z of this.zones) if (z.k === 'smoke' && z.o === p.i && z.t > .3 && this.to(z, p)[2] < z.r - .3 && p.y - z.y < 2.6) sm = p.bsh = 1; for (const h of this.map.hide || []) if (p.y > h.y && p.y < h.h && this.over(h, p.x, p.z, 0)) p.bsh = 1; if (p.act && p.act.id !== 'dash' || p.stun > 0 || p.beast > 0 || p.form > 0) p.show = .9; else if (p.show > 0) p.show -= dt; const far = d > (sm ? 2.4 : 4.2) || q.y - p.y > 2.5 || p.y - q.y > 2.5; p.hid = p.hp > 0 && this.phase === 'fight' && p.show <= 0 && far && (p.bsh || !this.clear(q, p)) ? Math.max(p.hid, sm ? .4 : 0) + dt : 0; } }
  // Đích để tự quay mặt vào: khi Multi Blue thả chục bóng thì là bóng gần nhất, không chắc là người thật
  prey(p) { const q = this.foe(p); if (q.ch.id !== 'blue') return q; let b = q, bd = this.to(p, q)[2]; for (const m of this.minis) if (m.k === 'dup' && m.o === q.i && !m.dead) { const d = this.to(p, m)[2]; if (d < bd - .05) { b = m; bd = d; } } return b; }
  start(p, id, aim = true) { if (aim) this.look(p); p.act = { id, t: 0, i: 0, hit: 0 }; kind(p, id); if (p.form > 0 && !/thach|dim/.test(p.ch.id) || p.beast > 0 && /[12]b?$/.test(id)) p.act.g = 1; // g: bản mạnh của chiêu khi đang biến thân
    p.guard = false; this.emit('act', { p: p.i, id, x: p.x, y: p.y, z: p.z }); }

  // Trả về 1 nếu trúng, -1 nếu bị đỡ, 0 nếu hụt. kb: đẩy lùi (m/s), vy: hất lên
  hit(a, d, h) {
    if (d.god > 0 && d.hp > 0 && this.phase === 'fight') { this.emit('immune', { p: d.i, x: d.x, y: d.y + 1.2, z: d.z }); return 0; }
    if (d.inv > 0 && d.act?.id === 'dash' && d.pas.shadow && !d.nx && this.phase === 'fight') { d.nx = 1; this.proc(d, 'shadow'); }
    if (d.act && d.hp > 0 && this.phase === 'fight') { const r = shield(this, a, d, h, this.to(a, d)[2] < 3.4 && !h.from); if (r !== undefined) return r; }
    if ((d.inv > 0 && !(h.ult && a.combo > 0)) || d.hp <= 0 || this.phase !== 'fight') return 0;
    let [nx, nz] = h.from ? this.to(h.from, d) : this.to(a, d); if (h.nx !== undefined) { nx = h.nx; nz = h.nz; } const id = d.act?.id, src = h.from || a, near = this.to(a, d)[2] < 3.4 && !h.from;
    if (id === 'khang2' && !h.ult) { d.act = null; d.inv = .55; d.x = a.x + nx * -1.1; d.z = a.z + nz * -1.1; d.y = a.y; this.keep(d); this.start(d, 'khang2b'); this.gain(d, 12); this.stop = .16; this.emit('parry', { p: d.i, x: d.x, y: 1, z: d.z }); return 0; }
    if (id === 'bao2' && !h.ult) { this.stop = .05; this.gain(d, 5); this.emit('block', { p: d.i, x: d.x, y: 1, z: d.z, big: 1 }); if (near) { a.vx = -nx * 5; a.vz = -nz * 5; } return -1; }
    const [tx, tz] = this.to(d, src);
    const giant = d.form > 0 && d.ch.id === 'thach'; if (d.guard && (giant || d.fx * tx + d.fz * tz > -.1) && !h.ult) {
      if (d.gT < .16) { this.gain(d, 10); this.stop = .12; d.vx = d.vz = 0; if (near) { a.act = null; a.stun = a.ns = .62; a.vx = -nx * 4; a.vz = -nz * 4; } this.emit('perfect', { p: d.i, x: d.x + tx * .5, y: 1.2, z: d.z + tz * .5 }); return -1; }
      d.hp = Math.max(1, d.hp - h.dmg * (a.pas.pierce ? .35 : .1)); d.gp -= h.dmg * (h.big ? .52 : .4) * (giant ? .55 : 1); d.gw = 1; d.vx = nx * 3; d.vz = nz * 3; this.gain(d, 3); this.stop = .04;
      if (d.gp <= 0) { d.gp = 60; d.guard = false; d.stun = d.ns = 1.15; d.block = 0; this.stop = .14; this.emit('break', { p: d.i, x: d.x, y: 1.2, z: d.z }); return -1; }
      d.stun = .14; d.block = 1; this.emit('block', { p: d.i, x: d.x + tx * .5, y: 1.2, z: d.z + tz * .5 }); return -1;
    }
    if (!h.ult && d.pas.luck && this.rnd() * 100 < PAS.luck) { d.inv = .25; this.proc(d, 'luck'); return 0; }
    if (!h.ult && d.pas.ward && d.wT <= 0) { d.wT = PAS.ward; d.inv = .3; this.stop = .07; this.proc(d, 'ward'); return 0; }
    const n = a.combo, sc = h.sc ?? Math.max(h.ult ? .72 : .35, 1 - n * .065), P = a.pas, cr = !h.ult && this.rnd() * 100 < 3 + a.st.crit, five = P.combo && !h.ult && n % 5 === 4, bolt = P.bolt && !h.ult && ++a.hn % 4 === 0; let dmg = Math.max(1, Math.round((bolt ? PAS.bolt : 0) + h.dmg * (five ? 1 + PAS.combo : 1) * (a.nx ? 1 + PAS.shadow : 1) * sc * a.ch.dmg * (1 + a.st.atk / 100) * (P.pierce ? 1 : 1 - Math.min(.4, d.st.def / 100)) * (cr ? 1.5 : 1) * (a.beast > 0 ? 1.22 : 1) * (d.beast > 0 || d.arm > 0 ? .8 : 1) * (a.pow > 0 ? LONG.atk : 1) * bonus(this, a, d, h, near) * (a.form > 0 ? FORM[a.ch.id].atk : 1) * (d.form > 0 ? FORM[d.ch.id].def : 1) * (a.rage > 0 ? 1 + PAS.rage : 1) * (d.rage > 0 ? 1.1 : 1) * (d.deep > 0 ? 1.2 : 1) * (P.reap && d.hp < d.max * .35 ? 1 + PAS.reap : 1) * (P.over && a.meter >= 100 ? 1 + PAS.over : 1) * (P.sling && !h.from && !h.ult && a.lk === 0 ? PAS.slingN : 1) * (P.far && !h.from && /^[aj]\d/.test(a.act?.id || '') && this.to(a, d)[2] > 1.9 ? 1 + PAS.far : 1)));
    a.nx = 0; if (five) this.proc(a, 'combo'); if (bolt) { this.proc(a, 'bolt'); this.emit('thunder', { x: d.x, z: d.z }); }
    if (d.sp > 0) { const k = Math.min(d.sp, dmg); d.sp -= k; dmg = Math.round(dmg - k); } const full = dmg; dmg = owe(d, dmg, h);
    const last = d.hp - dmg <= 0 && d.pas.undying && !d.saved, half = !last && d.pas.kim && !d.kimU && d.hp - dmg > 0 && d.hp - dmg < d.max * .5;
    d.hp = last ? 1 : Math.max(0, d.hp - dmg); d.calm = 0; d.hot = 0; if (d.pas.shock) d.shk++; if (d.pas.frost && near && !a.pas.wind) a.slow = Math.max(a.slow, PAS.frost); a.combo++; a.comboDmg += dmg; a.tag = 1.2;
    const heal = (a.st.vamp * (P.fang && a.hp < a.max * .35 ? PAS.fang : 1)) / 100 + (cr && P.sip ? .45 : 0); if (heal) this.mend(a, dmg * heal); if (a.beast > 0 && a.ch.id === 'long') d.burn = Math.max(d.burn, .9);
    after(this, a, d, dmg, near); struck(this, a, d, full, h); if (d.pas.refl && a.hp > 1 && a.god <= 0) a.hp = Math.max(1, a.hp - dmg * PAS.refl / 100);
    if (P.burn) d.burn = Math.max(d.burn, 1.6); if (P.ice && !d.pas.wind) d.slow = Math.max(d.slow, 1.4); if (P.flow && /^[aj]\d/.test(a.act?.id || '')) { a.cd1 = Math.max(0, a.cd1 - PAS.flow); a.cd2 = Math.max(0, a.cd2 - PAS.flow); }
    if (d.pas.iron && !d.ironU && d.hp > 0 && d.hp < d.max * .4) { d.ironU = 1; d.sp = PAS.iron; this.proc(d, 'iron'); }
    if (last || half) { if (last) d.saved = 1; else d.kimU = 1; d.god = last ? PAS.god : PAS.kim; d.act = null; d.stun = d.down = d.block = d.air = d.burn = d.vx = d.vz = 0; this.stop = .3; this.gain(a, 4); this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + 1.15, z: d.z, d: dmg, big: 0, cr: 0, nx, nz, c: a.c, n: a.combo }); this.proc(d, last ? 'undying' : 'kim'); this.emit('god', { p: d.i, x: d.x, y: d.y, z: d.z }); return 1; }
    if (giant && !h.ult && d.hp > 0) { this.stop = .05; this.gain(a, dmg * .13 + 1); this.gain(d, dmg * .07); this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + 1.15, z: d.z, d: dmg, big: 0, cr: cr ? 1 : 0, nx, nz, c: a.c, n: a.combo }); return 1; }
    if (d.pas.steady && h.vy > 0 && !h.ult && d.y <= d.gy && d.stT <= 0 && d.hp > 0) { d.stT = PAS.steady; this.stop = .05; this.gain(d, dmg * .07); this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + 1.15, z: d.z, d: dmg, big: 0, cr: cr ? 1 : 0, nx, nz, c: a.c, n: a.combo }); this.proc(d, 'steady'); return 1; }
    if (P.daze && !h.ult && a.dzT <= 0 && d.y <= d.gy && d.hp > 0) { a.dzT = PAS.daze; h = { ...h, stun: PAS.stun, vy: 0, kb: .3, stop: .14 }; this.proc(a, 'daze'); }
    if (!h.ult && !h.cl) this.gain(a, dmg * .13 + 1); this.gain(d, dmg * .07); if (h.burn) d.burn = Math.max(d.burn, h.burn); if (h.slow && !d.pas.wind) d.slow = Math.max(d.slow, h.slow);
    d.act = null; d.cl = 0; d.guard = false; d.block = 0; d.stun = h.stun ?? .34; const k = (h.kb ?? 1.2) / d.ch.w; if (!(d.wl > 0) || h.big) { d.vx = nx * k; d.vz = nz * k; } /* đang bị Cân đẩy văng thì đòn nhỏ không ngắt đà */ d.fx = tx; d.fz = tz;
    const lift = h.vy ?? 0; if (!h.hold && (lift || d.y > d.gy)) { d.air++; d.vy = lift ? lift * Math.max(.45, 1 - d.air * .05) : 2.4; if (d.air > 10 && !h.ult) d.inv = .5; d.stun = 9; }
    this.stop = h.stop ?? .055; d.hurtN++; this.emit('hit', { p: d.i, s: a.i, x: d.x, y: d.y + (h.hy ?? 1.15), z: d.z, d: dmg, big: h.big ? 1 : 0, cr: cr ? 1 : 0, nx, nz, c: a.c, n: a.combo });
    if (d.hp <= 0) { d.stun = 9; d.vy = 5; d.vx = nx * 4; d.vz = nz * 4; this.stop = .25; this.phase = 'ko'; this.pt = 3.2; a.wins++; this.emit('ko', { p: d.i, x: d.x, y: d.y + 1, z: d.z }); }
    return 1;
  }
  proc(p, id) { this.emit('proc', { p: p.i, id, x: p.x, y: p.y + 2, z: p.z }); }
  gain(p, v) { p.meter = Math.min(100, p.meter + v * (1 + p.st.chi / 100) * (p.form > 0 ? .3 : 1)); }
  // Đòn cận chiến trước mặt; cos: độ rộng góc đánh
  melee(p, h, r = 1.75, lo = -1, hi = 1.6, cos = .1) {
    if (p.ch.mel) h = { ...h, dmg: h.dmg * p.ch.mel };
    r += p.st.reach + (p.beast > 0 ? .4 : 0); if (p.form > 0 && p.ch.id === 'thach') { r += 1.9; hi += 2.6; lo -= .6; } for (const m of this.minis) if (m.o !== p.i && !m.dead) { const [x, z, d] = this.to(p, m); if (d < r + .3 && x * p.fx + z * p.fz > cos) { m.dead = 1; this.emit('puff', { p: 1 - p.i, x: m.x, z: m.z, n: m.n }); } }
    const q = this.foe(p), [x, z, d] = this.to(p, q), dy = q.y - p.y; let k = 0; if (d < r + q.ch.w * .3 && dy > lo && dy < hi && (d < .8 || x * p.fx + z * p.fz > cos) && (!this.so.length || d < 1.2 || this.clear(p, q))) { k = this.hit(p, q, h); if (p.act && k) p.act.hit = k; } return k;
  }
  near(p, o, r, h) { for (const m of this.minis) if (BODY.test(m.k) && m.o !== p.i && !m.dead && this.to(o, m)[2] < r) { m.dead = 1; this.emit('puff', { p: m.o, x: m.x, y: m.y, z: m.z, n: m.n }); } const q = this.foe(p), y = q.y - (o.y || 0); return this.to(o, q)[2] < r + .3 && y < 3.2 && y > -2.4 ? this.hit(p, q, { from: o === p ? undefined : { x: o.x, z: o.z }, ...h }) : 0; }
  // Tuyệt chiêu: nhát đầu né được bằng Lướt; đã dính nhát đầu thì ăn trọn
  big(p, q, i, last, h, e) { const A = p.act; if (i > 0 && !A.hit) return; const r = this.hit(p, q, { ult: 1, big: i === last ? 1 : 0, kb: 0, vy: i === last ? 7 : 1.9, stop: .05, ...h, ...(i === last ? { kb: 6, ...e } : {}) }); if (p.act === A && r) A.hit = 1; if (i === 0 && !r) this.emit('dodge', { p: q.i, x: q.x, y: 1.2, z: q.z }); }
  shoot(p, k, sp, life, dmg, y = 1.15, aim = true) { const q = this.foe(p); aim = aim && this.sees(p); this.shots.push({ k, o: p.i, x: p.x + p.fx * .8, y: k === 'wave' || k === 'spike' ? p.gy : p.y + y, z: p.z + p.fz * .8, nx: p.fx, nz: p.fz, vy: k === 'wave' || k === 'spike' || !aim ? 0 : (q.y - p.y) / Math.max(.3, this.to(p, q)[2] / sp), sp, life, dmg, n: Math.round(this.t * 60) }); }

  // Long Chưởng: đoạn thẳng từ tay ra trước mặt, dài dần tới vật cản; ai nằm trên đường thì trúng
  lance(p, last) {
    const A = p.act, g = A.g || 0, r = BEAM.r[g], reach = Math.min(A.l, (A.t - ACTS.khanh1.h[0]) * 70 + 3), on = m => { const x = m.x - p.x, z = m.z - p.z, a = x * p.fx + z * p.fz, b = x * p.fz - z * p.fx, y = m.y + 1 - (p.y + 1.25 + A.v * a); return a > -.2 && a < reach + .4 && b < r + .4 && b > -r - .4 && y < 1.15 + r && y > -1.15 - r; };
    for (const m of this.minis) if (BODY.test(m.k) && m.o !== p.i && !m.dead && on(m)) { m.dead = 1; this.emit('puff', { p: m.o, x: m.x, y: m.y, z: m.z, n: m.n }); } const q = this.foe(p); if (on(q)) this.hit(p, q, last ? { dmg: g ? 66 : 52, kb: 6.5, vy: 4.4, big: 1, stop: .12, nx: p.fx, nz: p.fz } : { dmg: g ? 30 : 24, kb: .9, stun: .42, stop: .03, nx: p.fx, nz: p.fz });
  }
  // Thập Kiếm: mười kiếm cắm thành vòng quanh đối thủ; thứ tự nhảy qua lại hai bên nên chặng nào cũng cắt ngang giữa vòng
  ten(p) {
    const A = p.act, q = this.foe(p), near = this.sees(p) && this.to(p, q)[2] < 13, c = near ? q : { x: p.x + p.fx * 3.4, z: p.z + p.fz * 3.4, y: p.y }, y = near && q.y > q.gy ? Math.max(q.gy, q.y - .8) : c.y; let x = -p.fx, z = -p.fz; A.o = [p.x, p.y, p.z]; A.s = [];
    for (let i = 0; i < TEN.n; i++) { const m = { x: c.x + x * TEN.r, y, z: c.z + z * TEN.r }, k = this.so.length ? this.ray({ x: c.x, y: y + 1, z: c.z }, { x: m.x, y: y + 1, z: m.z }, .2) : 1; m.x = c.x + x * TEN.r * k; m.z = c.z + z * TEN.r * k; this.keep(m); if (this.so.length) m.y = Math.max(y, this.floor(m.x, m.z, y + .7)); A.s.push([m.x, m.y, m.z]); const a = x * -.9510565162951535 + z * .3090169943749474; z = z * -.9510565162951535 - x * .3090169943749474; x = a; } // mỗi lần quay 198 độ
  }
  rush(p, A) { // lướt tới từng thanh kiếm, mỗi chặng chém một lần
    const u = (A.t - TEN.t0) / TEN.leg, i = Math.floor(u); p.vx = p.vy = p.vz = 0; if (!A.s || u < 0) return; if (i >= TEN.n) { if (A.n !== TEN.n) { A.n = TEN.n; [p.x, p.y, p.z] = A.s[TEN.n - 1]; this.look(p); } return; }
    const a = i ? A.s[i - 1] : A.o, b = A.s[i], k = u - i, q = this.foe(p), ox = p.x, oy = p.y, oz = p.z, [dx, dz] = this.to({ x: a[0], z: a[2] }, { x: b[0], z: b[2] }); if (A.n !== i) { A.n = i; this.emit('leg', { p: p.i, i, x: a[0], y: a[1], z: a[2], tx: b[0], ty: b[1], tz: b[2] }); }
    p.x = a[0] + (b[0] - a[0]) * k; p.y = a[1] + (b[1] - a[1]) * k; p.z = a[2] + (b[2] - a[2]) * k; p.fx = dx; p.fz = dz; p.inv = .1; if (A.m === i) return; const vx = p.x - ox, vz = p.z - oz, l = vx * vx + vz * vz, w = l > 1e-6 ? Math.max(0, Math.min(1, ((q.x - ox) * vx + (q.z - oz) * vz) / l)) : 1, ex = q.x - ox - vx * w, ez = q.z - oz - vz * w, last = i === TEN.n - 1; void oy;
    if (ex * ex + ez * ez < 1.7 && q.y - p.y < 1.9 && p.y - q.y < 1.9) { A.m = i; this.hit(p, q, last ? { dmg: 68, sc: .8, kb: 4.6, vy: 7.4, big: 1, stop: .15, nx: dx, nz: dz } : { dmg: 16, sc: .8, kb: .2, stun: .5, stop: .015, nx: dx, nz: dz }); }
  }
  // Cầu Kiếm: chạm trúng thì giữ chặt đối thủ mà nghiền, hết giờ thì nổ lớn. on: đã bắt được người
  saw(o, x, y, z, t, on, n) { this.zones.push({ k: 'saw', o: o.i, x, y, z, t, on, h: .2, n }); }
  grind(z, dt) {
    const o = this.p[z.o], q = this.foe(o); if (z.on && q.hp > 0 && this.phase === 'fight' && q.god <= 0 && q.inv <= 0 && this.to(z, q)[2] < 1.7 && q.y - z.y < 2.4 && z.y - q.y < 1.4) {
      if (!(q.form > 0 && q.ch.id === 'thach')) { q.act = null; q.guard = false; q.down = 0; q.cl = 0; q.stun = .3; q.vx = q.vz = q.vy = 0; q.x += (z.x - q.x) * .2; q.z += (z.z - q.z) * .2; q.y = Math.max(q.gy, q.y + (z.y + .32 - q.y) * .15); }
      if ((z.h -= dt) <= 0) { z.h += .25; this.hit(o, q, { dmg: 7, sc: .8, kb: 0, stun: .3, stop: 0, hold: 1, from: { x: z.x, z: z.z } }); }
    }
    if (z.t <= 0) { const hit = this.near(o, z, SAW.r, { dmg: z.on ? 104 : 80, sc: z.on ? .8 : undefined, kb: 7, vy: 8.4, stop: .2, big: 1 }); this.emit('nova', { p: z.o, x: z.x, y: z.y, z: z.z, n: z.n, hit: hit ? 1 : 0 }); }
  }

  fire(p) {
    const A = p.act, i = A.i, id = A.id, q = this.foe(p); if (EIGHT[p.ch.id] && id.startsWith(p.ch.id)) { EIGHT[p.ch.id].fire(this, p, A, id, i, q); return; }
    if (/^[aj]\d$/.test(id)) this.emit('arc', { p: p.i, id, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz });
    if (id === 'a0' || id === 'a1') this.melee(p, { dmg: 36, kb: 1.6, stun: .36 });
    else if (id === 'a2') this.melee(p, { dmg: 48, kb: 2.2, stun: .42 }, 1.85);
    else if (id === 'a3') { this.melee(p, { dmg: 62, kb: .9, vy: 8.6, stop: .1, big: 1 }, 1.9, -1, 2); if (p.pas.gust) this.shoot(p, 'gust', 15, .7, PAS.gust); }
    else if (id === 'x0') this.art(p);
    else if (id === 'j0' || id === 'j1') { if (this.melee(p, { dmg: 34, kb: .8, vy: 3.6 }, 1.95, -1.4, 1.6, -.2) > 0) p.vy = 3; }
    else if (id === 'j2') this.melee(p, { dmg: 66, kb: 4.5, vy: -9, stop: .11, big: 1 }, 2, -1.8, 1.6, -.2);
    else if (id === 'pt') { this.look(p); if (p.pas.sling && p.form <= 0) { const b = ++p.sn % 4 === 0; this.shoot(p, b ? 'ball' : 'peb', b ? 21 : 24, .62, b ? PAS.slingB : PAS.sling); } else if (p.form > 0 && p.ch.id === 'chop') this.shoot(p, 'cres', 19, .7, 36); else if (p.ch.id === 'khanh') this.shoot(p, 'ki', 18, .85, p.form > 0 ? 32 : 26); else if (p.ch.id === 'mong') this.shoot(p, 'bat', 18, .95, 32); else if (p.ch.id === 'long') this.shoot(p, 'star', 17, .7, 18); else this.shoot(p, 'star', 17, .85, 26); }
    else if (id === 'trien1') this.melee(p, { dmg: i ? 58 : 46, kb: i ? 1.8 : .8, stun: .56, stop: .08 }, 2.1);
    else if (id === 'trien1b') { const h = { dmg: A.g ? 118 : 96, kb: 7, vy: 5, stop: .14, big: 1 }; if (A.g) this.near(p, p, 3.5, h); else this.melee(p, h, 2.6); this.emit('thunder', { x: p.x + p.fx * 1.4, z: p.z + p.fz * 1.4 }); if (A.g) for (const s of [-1, 1]) this.emit('thunder', { x: p.x - p.fx * .9 - p.fz * s * 1.9, z: p.z - p.fz * .9 + p.fx * s * 1.9 }); }
    else if (id === 'trien2') { if (!A.hit && this.to(p, q)[2] < 1.35 && Math.abs(q.y - p.y) < 1.4) { const k = this.hit(p, q, A.g ? { dmg: 104, kb: .8, vy: 7, stop: .1, big: 1, nx: p.fx, nz: p.fz } : { dmg: 72, kb: .6, stun: .5, nx: p.fx, nz: p.fz }); if (A.g && k) this.emit('thunder', { x: q.x, z: q.z }); if (p.act === A && k) A.hit = 1; } }
    else if (id === 'trien3') { this.emit('thunder', { x: q.x, z: q.z, big: 1 }); this.big(p, q, i, 4, { dmg: i < 4 ? 58 : 120, stop: .08 }); }
    else if (id === 'khang1') this.fan(p, A.g, 'mirror', 13, .75, 58, 44, 'shard');
    else if (id === 'khang1b') { if (i === 0) { const m = p.mirror; if (m) { this.emit('blink', { p: p.i, x: p.x, y: p.y, z: p.z }); p.x = m.x; p.z = m.z; p.y = Math.max(0, m.y - 1.15); p.vy = 0; p.mirror = null; this.keep(p); p.gy = this.floor(p.x, p.z, p.y); this.look(p); p.inv = .18; } } else this.melee(p, { dmg: 88, kb: 2.6, vy: 5, stop: .11, big: 1 }, 2.4, -1.6, 2, -1); }
    else if (id === 'khang2b') { if (i === 0) this.look(p); else { this.melee(p, { dmg: A.g ? 146 : 112, kb: 5, vy: 4.4, stop: .13, big: 1 }, A.g ? 3 : 2.3, -1, 2, -1); if (A.g) this.emit('slash', { x: p.x + p.fx, y: p.y + 1, z: p.z + p.fz, i, end: 1 }); } }
    else if (id === 'khang3') { this.emit('slash', { x: q.x, y: q.y + 1, z: q.z, i, end: i === 6 ? 1 : 0 }); this.big(p, q, i, 6, { dmg: i < 6 ? 42 : 130 }); }
    else if (id === 'mua1') { this.emit('spin', { p: p.i, i }); this.melee(p, i ? { dmg: A.g ? 88 : 64, kb: .8, vy: A.g ? 10 : 9, stop: .1, big: 1 } : { dmg: A.g ? 46 : 34, kb: .4, stun: .45 }, A.g ? 3 : 2.1, -1, 2.2, -.3); if (A.g) this.emit('splash', { x: p.x + p.fx * 1.3, z: p.z + p.fz * 1.3, big: i }); }
    else if (id === 'mua2') { this.zones = this.zones.filter(z => z.o !== p.i || z.k !== 'rain'); this.zones.push({ k: 'rain', o: p.i, x: p.x, y: p.gy, z: p.z, r: A.g ? 4.1 : 2.8, t: A.g ? 6.5 : 4.5 }); this.emit('rain', { x: p.x, z: p.z }); }
    else if (id === 'mua3') { this.big(p, q, i, 6, { dmg: i < 6 ? 38 : 118, stop: .04 }); if (A.hit) this.mend(p, 22); this.emit('splash', { x: q.x, z: q.z, big: i === 6 ? 1 : 0 }); }
    else if (id === 'bao1') { this.fan(p, A.g, 'wave', 11, 1, 84, 64); this.emit('gong', { x: p.x + p.fx * .8, y: .1, z: p.z + p.fz * .8 }); }
    else if (id === 'bao2') { this.emit('gong', { x: p.x, y: 1, z: p.z, big: 1 }); this.near(p, p, A.g ? 4.4 : 3, { dmg: A.g ? 124 : 92, kb: 7, vy: 4.6, stop: .11, big: 1 }); p.inv = .1; }
    else if (id === 'bao3') { if (i === 0) { this.big(p, q, 0, 9, { dmg: 185, big: 1, vy: 0, stop: .2, stun: 1.2 }); if (A.hit && q.hp > 0) { q.y = q.gy; q.vy = 0; q.stun = 1.2; } this.emit('gong', { x: q.x, y: .1, z: q.z, big: 1 }); } else { this.emit('gong', { x: q.x, y: 1, z: q.z, big: 1 }); this.big(p, q, 1, 1, { dmg: 150, stop: .12 }); } }
    else if (id === 'dieu1') this.fan(p, A.g, 'kite', 15, 1.5, 52);
    else if (id === 'dieu2') { if (i === 0) { p.vy = 12.4; p.y = Math.max(p.y, p.gy + .05); p.jumps = 1; this.emit('lift', { p: p.i, x: p.x, y: p.y, z: p.z }); this.near(p, p, A.g ? 2.6 : 1.9, { dmg: 34, kb: 1.2, vy: 7 }); } else { this.look(p); this.shoot(p, 'gust', 21, .75, A.g ? 52 : 40); } }
    else if (id === 'dieu3') { this.emit('twist', { p: p.i, x: q.x, y: q.gy, z: q.z, i }); this.big(p, q, i, 6, { dmg: i < 6 ? 42 : 134, vy: 4.6 }, { kb: 1.5, vy: -15 }); }
    else if (id === 'suong1') this.fan(p, A.g, 'spike', 14, .72, 66);
    else if (id === 'suong2') { this.zones.push({ k: 'ice', o: p.i, x: p.x, y: p.gy, z: p.z, r: 1, t: A.g ? 4.5 : 3, n: Math.round(this.t * 60), a: Math.round(p.fx * 100) / 100, b: Math.round(p.fz * 100) / 100 }); if (!A.hit && this.to(p, q)[2] < 1.45 && Math.abs(q.y - p.y) < 1.4) { const k = this.hit(p, q, { dmg: A.g ? 92 : 74, kb: .6, stun: .55, nx: p.fx, nz: p.fz }); if (k > 0) this.chill(q, 2.2); if (p.act === A && k) A.hit = 1; } }
    else if (id === 'suong3') { this.emit('lotus', { p: p.i, x: q.x, y: q.gy, z: q.z, i }); this.big(p, q, i, 6, { dmg: i < 6 ? 40 : 142, vy: 0, stun: .6 }, { vy: 7.4 }); if (A.hit && q.hp > 0) q.frz = i < 6 ? .3 : 0; }
    else if (id === 'tre1') { const l = 1.5 + 1.55 * i, x = p.x + p.fx * l, z = p.z + p.fz * l, k = this.so.length ? this.ray({ x: p.x, y: p.y + 1, z: p.z }, { x, y: p.y + 1, z }, .1) : 1; if (k > .98) { const y = this.so.length ? this.floor(x, z, p.y + .5) : 0; this.emit('sprout', { p: p.i, x, y, z, g: A.g || 0 }); this.near(p, { x, y, z }, A.g ? 1.6 : 1.15, { dmg: A.g ? 56 : 44, kb: .5, vy: 6.6, stop: .06, nx: p.fx, nz: p.fz }); } }
    else if (id === 'tre2') { p.vy = 9.4; p.y = Math.max(p.y, p.gy + .05); p.jumps = 2; this.emit('vault', { p: p.i, x: p.x, y: p.y, z: p.z }); }
    else if (id === 'tre2b') { this.emit('pole', { p: p.i, x: p.x, y: p.y, z: p.z, g: A.g || 0 }); this.near(p, p, A.g ? 3.1 : 2.4, { dmg: A.g ? 118 : 98, kb: 3, vy: 6.2, stop: .14, big: 1 }); }
    else if (id === 'tre3') { this.emit('grove', { p: p.i, x: q.x, y: q.gy, z: q.z, i }); this.big(p, q, i, 5, { dmg: i < 5 ? 46 : 158, vy: i < 5 ? 2.6 : 9 }, { kb: 2 }); }
    else if (id === 'mong1') { // tan thành bầy dơi: một con thật do người chơi lái, còn lại là bóng giả
      this.minis = this.minis.filter(m => m.k !== 'bat' || m.o !== p.i); const n = MONG.n[A.g || 0]; let c = p.fx, s = p.fz; for (let k = 0; k < n; k++) { const m = this.mini(p, 'bat', p.x + c * .5, p.z + s * .5); m.ox = c; m.oz = s; m.r = 1.6 + this.rnd() * 3; m.w = k % 2 ? 1 : -1; m.c = .5 + this.rnd(); const t = c * (n === 6 ? .5 : .766044443118978) - s * (n === 6 ? .8660254 : .6427876096865394); s = s * (n === 6 ? .5 : .766044443118978) + c * (n === 6 ? .8660254 : .6427876096865394); c = t; } p.inv = Math.max(p.inv, .25); this.emit('bats', { p: p.i, x: p.x, y: p.y, z: p.z }); }
    else if (id === 'mong1b') { this.look(p); let k = 0; for (const m of this.minis) if (m.k === 'bat' && m.o === p.i && !m.s && !m.dead) m.s = STEP - k++ * .05; this.emit('form1', { p: p.i, x: p.x, y: p.y, z: p.z, n: k }); }
    else if (id === 'mong2') this.fan(p, A.g, 'silk', 18, .8, 20);
    else if (id === 'mong3') { this.emit('incense', { p: p.i, x: q.x, y: q.y, z: q.z, i }); this.big(p, q, i, 5, { dmg: i < 5 ? 34 : 112, vy: i < 5 ? 1.4 : 7 }); if (A.hit && q.hp > 0 && !q.und) { q.und = 1; this.emit('undy', { p: q.i, x: q.x, y: q.y, z: q.z }); } }
    else if (id === 'long1') { if (!A.m && this.to(p, q)[2] < 1.9 && Math.abs(q.y - p.y) < 1.6 || A.m && this.to(p, q)[2] < 3.2) { const h0 = q.hp, last = i === 2, k = this.hit(p, q, last ? { dmg: A.g ? 58 : 46, kb: 1, vy: 8.2, stop: .1, big: 1, nx: p.fx, nz: p.fz } : { dmg: A.g ? 34 : 27, kb: .4, stun: .5, stop: .04, nx: p.fx, nz: p.fz }); if (k > 0) { p.l1 += h0 - q.hp; if (p.act === A) { A.m = A.hit = 1; } } } this.emit('shade2', { p: p.i, i, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz }); if (i === 2) p.l1T = .9; }
    else if (id === 'long1b') { const h0 = q.hp, k = this.melee(p, i ? { dmg: A.g ? 74 : 60, kb: 4.5, vy: 5.4, stop: .13, big: 1 } : { dmg: 32, kb: .5, vy: 3, stop: .05 }, 2.6, -1.6, 2.8, -.2); if (k > 0) p.l1 += h0 - q.hp; this.emit('cross', { p: p.i, i, x: p.x + p.fx, y: p.y + 1.1, z: p.z + p.fz }); if (i) { if (k > 0) { const v = this.mend(p, p.l1 * LONG.s1); if (v >= 1) this.emit('heal', { p: p.i, x: p.x, y: p.y, z: p.z, v: Math.round(v) }); } p.l1 = 0; } }
    else if (id === 'long2') { p.arm = LONG.arm; this.emit('scale', { p: p.i, x: p.x, y: p.y, z: p.z }); }
    else if (id === 'long2b') { const r = LONG.r + (A.g ? 1.2 : 0), d = this.to(p, q)[2], k = d < r && Math.abs(q.y - p.y) < 2.4 && (!this.so.length || this.clear(p, q)) ? this.hit(p, q, { dmg: A.g ? 52 : 40, kb: 0, stun: .75, stop: .08 }) : 0; this.emit('vortex', { p: p.i, x: p.x, y: p.y, z: p.z, r, hit: k > 0 ? 1 : 0 });
      if (k > 0) { if (q.hp > 0 && d > 1.4 && !(q.form > 0 && q.ch.id === 'thach')) q.zip = { x: p.x + p.fx * 1.2, y: p.y, z: p.z + p.fz * 1.2, t: .45, v: 1 }; const v = this.mend(p, p.max * LONG.s2); if (v >= 1) this.emit('heal', { p: p.i, x: p.x, y: p.y, z: p.z, v: Math.round(v) }); } else { p.arm = 0; if (!p.pas.wind) p.slow = Math.max(p.slow, 1); } }
    else if (id === 'long3') { this.emit('dragon', { p: p.i, x: q.x, y: q.gy, z: q.z, i }); this.big(p, q, i, 5, { dmg: i < 5 ? 45 : 152 }); if (i === 5 && A.hit) { p.pow = LONG.pow; const v = this.mend(p, p.max * LONG.ult); if (v >= 1) this.emit('heal', { p: p.i, x: p.x, y: p.y, z: p.z, v: Math.round(v) }); } }
    else if (id === 'kha1') for (const s of A.g ? [-2, -1, 1, 2] : [-1, 1]) this.mini(p, 'run', p.x - p.fz * s * .8, p.z + p.fx * s * .8);
    else if (id === 'kha2') { const [x, z] = this.to(p, q); if (this.sees(p)) { this.mini(p, 'amb', q.x + x * .95, q.z + z * .95, q.gy); if (A.g) for (const s of [-1, 1]) this.mini(p, 'run', q.x - z * s * 1.6, q.z + x * s * 1.6, q.gy); } else this.mini(p, 'run', p.x + p.fx, p.z + p.fz); }
    else if (id === 'kha3') { this.emit('swarm', { p: p.i, x: q.x, y: q.y, z: q.z, i }); this.big(p, q, i, 6, { dmg: i < 6 ? 42 : 132 }); }
    else if (id === 'chop1') { this.minis = this.minis.filter(m => m.k !== 'orb' || m.o !== p.i); for (const [c, s] of [[1, 0], [-.5, .8660254], [-.5, -.8660254]]) { const x = p.fx * c - p.fz * s, z = p.fz * c + p.fx * s, m = this.mini(p, 'orb', p.x + x * .9, p.z + z * .9); m.ox = x; m.oz = z; } }
    else if (id === 'chop1b') { this.look(p); this.tag(p, p, 0); }
    else if (id === 'chop2') this.shoot(p, 'blade', 25, .72, 48, 1.15, this.to(p, q)[0] * p.fx + this.to(p, q)[1] * p.fz > .9);
    else if (id === 'chop2b') { // hiện ra trên trời, ngay phía trên kiếm (hoặc trên đầu người đang dính kiếm); vướng mái, sàn chòi thì thấp hơn
      const s = this.shots.find(s => s.k === 'blade' && s.o === p.i), m = p.blade || s; if (!m) return; const ox = p.x, oy = p.y, oz = p.z, y = p.blade ? m.y : Math.max(0, m.y - 1.15); p.x = m.x; p.z = m.z; if (s) { s.life = 0; s.gone = 1; } p.blade = null; p.y = y; this.keep(p); p.y = y + Math.max(0, this.ray({ x: p.x, y: y + 1.75, z: p.z }, { x: p.x, y: y + 5, z: p.z }) * 3.25 - .1);
      p.vx = p.vy = p.vz = 0; p.gy = this.floor(p.x, p.z, p.y); p.y = Math.max(p.y, p.gy); p.inv = .32; p.jumps = 2; p.airA = 0; p.stam = CLIMB; if (this.to(p, q)[2] < 7) this.look(p); this.emit('tele', { p: p.i, x: ox, y: oy, z: oz, tx: p.x, ty: p.y, tz: p.z });
    }
    else if (id === 'chop2c') { this.emit('crash', { p: p.i, x: p.x, y: p.y, z: p.z, g: A.g || 0 }); this.near(p, p, A.g ? 3.4 : 2.5, { dmg: A.g ? 128 : 108, kb: 3.4, vy: 6.4, stop: A.g ? .18 : .15, big: 1 }); }
    else if (id === 'chopA') { this.look(p); this.shoot(p, 'saw', 12.5, 1.5, 34, 1.5); this.emit('hurl', { p: p.i, x: p.x, y: p.y, z: p.z }); }
    else if (id === 'chopB') this.ten(p);
    else if (id === 'khanh1') { if (!i) { this.look(p); const g = A.g || 0, L = BEAM.l[g], d = this.to(p, q)[2]; A.v = this.sees(p) ? Math.max(-.8, Math.min(.8, (q.y - p.y) / Math.max(1.5, d))) : 0; const y = p.y + 1.25; A.l = L * (this.so.length ? this.ray({ x: p.x, y, z: p.z }, { x: p.x + p.fx * L, y: y + A.v * L, z: p.z + p.fz * L }) : 1); this.emit('lance', { p: p.i, x: p.x, y: p.y, z: p.z, g }); } this.lance(p, i === 4); }
    else if (id === 'khanh2') { const last = i === 8, g = A.g || 0; if (this.sees(p) && this.to(p, q)[2] < 3) this.look(p); this.emit('jab', { p: p.i, i, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz, g }); this.melee(p, last ? { dmg: g ? 74 : 62, sc: .8, kb: 3, vy: 8.4, stop: .13, big: 1 } : { dmg: 14, sc: .9, kb: .35, stun: .4, stop: .02 }, last ? 2.2 : 2, -1, 1.9, 0); }
    else if (id === 'chop3' || id === 'khanh3') this.near(p, p, 3.4, { dmg: 110, kb: 7, vy: 4.6, big: 1 });
    else if (id === 'thach1') { const g = p.form > 0; this.emit('palm', { p: p.i, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz, big: g ? 1 : 0 }); this.melee(p, { dmg: g || A.g ? 104 : 82, kb: 6, vy: 4.4, stop: .12, big: 1 }, A.g ? 4 : 3.1, -1.6, 2.2, .25); if (A.g) this.emit('quake', { x: p.x + p.fx * 1.6, y: p.y, z: p.z + p.fz * 1.6, s: 1 }); }
    else if (id === 'thach2') { p.sp = Math.max(p.sp, 0) + WALL * (A.g ? 1.5 : 1); p.spT = 4; this.emit('jade', { p: p.i, x: p.x, y: p.y, z: p.z }); if (A.g) this.emit('quake', { x: p.x, y: p.y, z: p.z, s: 1 }); this.near(p, p, A.g ? 3.2 : 2.1, { dmg: A.g ? 58 : 26, kb: 7, stun: .5 }); }
    else if (id === 'thach3') { this.near(p, p, 4, { dmg: 70, kb: 8, vy: 4.6, big: 1 }); this.emit('quake', { x: p.x, y: p.y, z: p.z }); }
    else if (id === 'than1') { this.fan(p, A.g, 'fire', 9.5, 1.6, 88, 50); this.emit('blaze', { x: p.x + p.fx * .7, y: 1.3, z: p.z + p.fz * .7 }); }
    else if (id === 'than2') { if (i === 0) p.inv = .16; this.emit('blaze', { p: p.i, x: p.x, y: p.y + .9, z: p.z, i, ring: 1 }); if (A.g && i === 2) for (let c = 1, s = 0, k = 0; k < 6; k++) { this.zones.push({ k: 'fl', o: p.i, x: p.x + c * 1.9, y: this.so.length ? this.floor(p.x + c * 1.9, p.z + s * 1.9, p.y) : 0, z: p.z + s * 1.9, r: .85, t: 2.3, n: Math.round(this.t * 60) + k * .1 }); const t = c * .5 - s * .8660254; s = s * .5 + c * .8660254; c = t; } this.near(p, p, A.g ? 3.3 : 2.35, { dmg: (i < 2 ? 34 : 60) * (A.g ? 1.3 : 1), kb: i < 2 ? .3 : 5, vy: i < 2 ? 3.4 : 6, big: i === 2, burn: 1 }); }
    else if (id === 'than3') { this.emit('blaze', { x: q.x, y: q.y + 1, z: q.z, i, big: 1 }); this.big(p, q, i, 5, { dmg: i < 5 ? 44 : 150, burn: 1.5 }); }
  }

  // Bí thuật: phép tự chọn trong tủ đồ
  art(p) {
    const a = p.art.k, q = this.foe(p), s = this.sees(p), [x, z, d] = this.to(p, q), zone = o => { const e = { o: p.i, x: p.x, y: p.gy, z: p.z, n: Math.round(this.t * 60), ...o }; this.zones.push(e); return e; }; this.look(p); this.emit('art', { p: p.i, id: a, x: p.x, y: p.y, z: p.z });
    if (a === 'smoke') { zone({ k: 'smoke', r: 3.5, t: PAS.smoke }); p.show = 0; }
    else if (a === 'mine') { const old = this.zones.filter(e => e.k === 'mine' && e.o === p.i); if (old.length > 1) old[0].t = 0; const m = { x: p.x + p.fx * .9, z: p.z + p.fz * .9, y: p.gy }; this.keep(m); zone({ k: 'mine', x: m.x, z: m.z, y: this.so.length ? this.floor(m.x, m.z, p.gy) : 0, t: 25, a: .5 }); }
    else if (a === 'step') this.blinkTo(p, s && d < 14 ? { x: q.x + x * 1.35, z: q.z + z * 1.35, y: q.y } : { x: p.x + p.fx * 5, z: p.z + p.fz * 5, y: p.y }, s && d < 14 ? q : p, 'shade');
    else if (a === 'heal') p.hot = 3;
    else if (a === 'hook') this.shoot(p, 'hook', 27, .42, 28);
    else if (a === 'met') { const m = s ? { x: q.x + q.vx * .3, z: q.z + q.vz * .3, y: q.gy } : { x: p.x + p.fx * 6, z: p.z + p.fz * 6, y: p.gy }; this.keep(m); zone({ k: 'met', x: m.x, z: m.z, y: this.so.length ? this.floor(m.x, m.z, m.y + .5) : 0, t: 1.15 }); }
    else if (a === 'rage') p.rage = 6;
    else if (a === 'time') zone({ k: 'time', r: 4.4, t: 3 });
    else if (a === 'call') this.shoot(p, 'call', 12.5, 1.15, 80);
    else if (a === 'swap') trade(this, p);
  }
  // Hiện ra ở chỗ m; from: điểm chắc chắn đứng được, để không bị nhét vào trong tường
  blinkTo(p, m, from, k) {
    const ox = p.x, oy = p.y, oz = p.z, f = this.so.length ? this.ray({ x: from.x, y: from.y + 1, z: from.z }, { x: m.x, y: m.y + 1, z: m.z }, .2) : 1; p.x = from.x + (m.x - from.x) * f; p.z = from.z + (m.z - from.z) * f; p.y = m.y; this.keep(p); p.gy = this.so.length ? this.floor(p.x, p.z, p.y) : 0; if (p.y < p.gy + .5) p.y = Math.max(p.y, p.gy);
    p.vx = p.vy = p.vz = 0; p.cl = 0; p.zip = null; const [x, z] = this.to(p, this.foe(p)); p.fx = x; p.fz = z; this.emit(k, { p: p.i, x: ox, y: oy, z: oz, tx: p.x, ty: p.y, tz: p.z });
  }
  // Lạnh: lần đầu thì chậm, đang chậm mà dính nữa thì đóng băng (sau đó 4 giây không bị đóng băng lại)
  chill(q, t) { if (q.pas.wind || q.hp <= 0 || q.god > 0 || q.form > 0 && q.ch.id === 'thach') return; if (q.slow > .2 && q.fzT <= 0) { q.slow = 0; q.fzT = 4 + FROZEN; q.frz = q.stun = q.ns = FROZEN; q.act = null; q.vx = q.vz = 0; q.vy = Math.min(0, q.vy); this.emit('freeze', { p: q.i, x: q.x, y: q.y, z: q.z }); } else q.slow = Math.max(q.slow, t); }
  // Thế Thân: đang trúng đòn mà bấm Lướt thì để lại khúc gỗ, hiện ra sau lưng đối thủ (bị bắn từ xa thì né sang bên)
  canSub(p) { const A = this.foe(p).act; return p.stun > 0 && !p.block && p.down <= 0 && p.hp > 0 && p.sub <= 0 && p.ns <= 0 && this.phase === 'fight' && !(A && /3$/.test(A.id) && A.hit); }
  swap(p) { const q = this.foe(p), [x, z, d] = this.to(p, q); p.sub = PAS.sub * (p.pas.subx ? PAS.subx : 1); p.stun = p.air = 0; p.act = null; p.inv = .4; q.combo = q.comboDmg = 0; this.stop = .08; this.blinkTo(p, d < 5 ? { x: q.x + x * 1.6, z: q.z + z * 1.6, y: q.y } : { x: p.x - z * 3, z: p.z + x * 3, y: p.y }, d < 5 ? q : p, 'sub'); for (const e of this.zones) if (e.k === 'saw' && e.on && e.o === q.i) e.on = 0; }
  // Vùng phép trên sân: mưa, khói, bùa chôn, thiên thạch, ngưng đọng, vệt lửa
  zone(z, dt) {
    const o = this.p[z.o], q = this.foe(o), at = p => this.to(z, p)[2] < z.r && p.y - z.y < 3 && z.y - p.y < 1, fight = this.phase === 'fight';
    if (z.k === 'rain') { if (at(o) && fight) this.mend(o, 34 * dt); if (at(q) && !q.pas.wind) q.slow = Math.max(q.slow, .15); }
    else if (z.k === 'time') { if (at(q) && !q.pas.wind && q.god <= 0) q.deep = .12; for (const s of this.shots) if (s.o !== z.o && s.life > 0 && this.to(z, s)[2] < z.r && s.y - z.y < 3.4) { s.life = 0; s.gone = 1; if (s.k === 'tag' || s.k === 'saw') s.done = 1; this.emit('fizz', { x: s.x, y: s.y, z: s.z, n: s.n }); } }
    else if (z.k === 'ice') { if (at(q) && q.y - z.y < .6 && !q.pas.wind) q.slow = Math.max(q.slow, .3); }
    else if (z.k === 'fl') { if (at(q) && q.y - z.y < .7 && q.inv <= 0 && q.hp > 0) q.burn = Math.max(q.burn, .7); }
    else if (z.k === 'mine') { if (z.a > 0) z.a -= dt; else if (fight && q.hp > 0 && q.inv <= 0 && this.to(z, q)[2] < 1.25 && q.y - z.y < 1.1 && z.y - q.y < .6) { z.t = 0; this.emit('mineb', { p: z.o, x: z.x, y: z.y, z: z.z }); this.near(o, z, 1.9, { dmg: 50, kb: 1.4, vy: 7.6, burn: 1.6, stop: .12, big: 1 }); } }
    else if (z.k === 'grav' || z.k === 'honey' || z.k === 'gale') zone8(this, z, q, at, dt);
    else if (z.k === 'met' && z.t <= 0) { this.emit('metb', { p: z.o, x: z.x, y: z.y, z: z.z }); this.near(o, z, 2.5, { dmg: 110, kb: 4, vy: 7.4, burn: 1.2, stop: .16, big: 1 }); }
  }
  // Phi tiêu dây pháo: ném từ chỗ m (người thật hay phân thân) về phía đối thủ; không thấy đối thủ thì ném theo hướng đang nhìn
  tag(p, m, i) { const q = this.foe(p), s = this.sees(p), [x, z, d] = s ? this.to(m, q) : [p.fx, p.fz, 9], g = p.form > 0 ? 1 : 0, sp = g ? 24 : 20; this.shots.push({ k: 'tag', o: p.i, x: m.x + x * .6, y: m.y + 1.25, z: m.z + z * .6, nx: x, nz: z, vy: s ? (q.y - m.y) / Math.max(.2, d / sp) : 0, sp, life: .95, dmg: g ? 32 : 30, n: Math.round(this.t * 60) * 8 + i, g }); this.emit('toss', { p: p.i, i, x: m.x, y: m.y + 1.25, z: m.z }); }
  // Bắn một phát giữa; bản mạnh thì thêm hai phát chếch hai bên
  fan(p, g, k, sp, life, dmg, side = dmg, kind = k) { this.look(p); for (const [c, s] of g ? [[1, 0], [.9205, .3907], [.9205, -.3907]] : [[1, 0]]) { this.shoot(p, s ? kind : k, sp, life, s ? side : dmg); const m = this.shots[this.shots.length - 1], x = m.nx * c - m.nz * s; m.nz = m.nz * c + m.nx * s; m.nx = x; m.n += s * .5; } }
  mini(p, k, x, z, y = p.gy) { const m = { k, y, n: Math.round(this.t * 60) * 16 + this.minis.length, o: p.i, x, z, fx: p.fx, fz: p.fz, t: 0, s: 0, h: 0 }; this.keep(m); this.minis.push(m); this.emit('puff', { p: p.i, x: m.x, y: m.y, z: m.z, n: m.n, up: 1 }); return m; }
  // Phân thân của Triển: chạy vòng quanh đối thủ (không thấy đối thủ thì quanh chủ), chờ lệnh rồi cùng ném bùa nổ
  orbit(m, dt) {
    const p = this.p[m.o], q = this.foe(p); m.t += dt; if (p.hp <= 0 || m.t > 8 && !m.s) m.dead = 1;
    if (!m.s) {
      const on = this.sees(p) && this.to(p, q)[2] < 16, c = on ? q : p, r = on ? 4.3 : 2.4, e = (on ? 1.6 : 2.2) * dt, a = m.ox - m.oz * e, b = m.oz + m.ox * e, l = sq(a * a + b * b) || 1; m.ox = a / l; m.oz = b / l;
      const x = c.x + m.ox * r - m.x, z = c.z + m.oz * r - m.z, d = sq(x * x + z * z); if (d > .01) { const v = Math.min(11, d * 9) * dt / d; m.x += x * v; m.z += z * v; m.fx = x / d; m.fz = z / d; } this.keep(m); if (this.so.length) m.y = this.floor(m.x, m.z, m.y);
    } else { if (this.sees(p)) { const [x, z] = this.to(m, q); m.fx = x; m.fz = z; } m.s += dt; if (m.s > .16 && !m.h) { m.h = 1; this.tag(p, m, m.i + 3); } if (m.s > .46) m.dead = 1; }
    if (m.dead) this.emit('puff', { p: m.o, x: m.x, y: m.y, z: m.z, n: m.n });
  }
  // Bầy dơi: bóng giả lượn quanh đối thủ, lúc bay lúc khựng cho giống người lái; có lệnh thì lao thẳng vào
  flock(m, dt) {
    const p = this.p[m.o], q = this.foe(p); m.t += dt; if (p.hp <= 0 || !m.s && !this.bat(p) && p.act?.id !== 'mong1b' || m.s > 1.3) m.dead = 1;
    if (!m.s) {
      const on = this.to(p, q)[2] < 12, c = on ? q : p, k = (m.t * m.c + m.r) % 1.4, e = (k < .35 ? .15 : 2.1) * m.w * dt, a = m.ox - m.oz * e, b = m.oz + m.ox * e, l = sq(a * a + b * b) || 1; m.ox = a / l; m.oz = b / l;
      const x = c.x + m.ox * m.r - m.x, z = c.z + m.oz * m.r - m.z, d = sq(x * x + z * z); if (d > .05 && k >= .35) { const v = Math.min(p.ch.run * 1.4, d * 6) * dt / d; m.x += x * v; m.z += z * v; m.fx = x / d; m.fz = z / d; } this.keep(m); if (this.so.length) m.y = this.floor(m.x, m.z, m.y);
    } else if ((m.s += dt) > 0) { const [x, z, d] = this.to(m, q), v = Math.min(d, 17 * dt); m.fx = x; m.fz = z; m.x += x * v; m.z += z * v; const y = q.y - m.y; m.y += Math.max(-14 * dt, Math.min(14 * dt, y)); if (d < .9 && y < 1.6 && y > -1.6) { m.dead = 1; this.hit(p, q, { dmg: 19, sc: .85, kb: .5, stun: .4, stop: .02, slow: 2, from: { x: m.x - x, z: m.z - z } }); } }
    if (m.dead) this.emit('puff', { p: m.o, x: m.x, y: m.y, z: m.z, n: m.n });
  }
  // Ảo Mộng: q bị treo trong mộng của o. Mỗi nhịp một bóng đâm; vùng vẫy (bấm nút) thì tỉnh sớm; hoá thú là phá được ngay
  dream(o, q) { if (o.ch.id !== 'mong' || q.hp <= 0 || q.god > 0 || q.form > 0 && q.ch.id === 'thach') return; q.drm = MONG.t; q.drE = 0; q.drT = .75; q.drN = 0; q.act = null; q.y = Math.max(q.gy, q.y); q.vx = q.vy = q.vz = 0; q.air = 0; q.zip = null; q.down = 0; this.start(o, 'mong2b', false); o.vx = o.vz = 0; this.minis = this.minis.filter(m => m.k !== 'bat' || m.o !== o.i); this.emit('dream', { p: q.i, o: o.i, x: q.x, y: q.y, z: q.z }); }
  wake(q, free) { const o = this.foe(q); q.drm = 0; q.stun = 0; if (o.act?.id === 'mong2b') { o.act = null; o.cd2 = o.ch.cd[1] * (1 - Math.min(.4, o.st.cdr / 100)); } this.emit('wake', { p: q.i, x: q.x, y: q.y, z: q.z }); if (free || q.hp <= 0 || this.phase !== 'fight') return; q.inv = 0; this.hit(o, q, { dmg: 34, sc: .8, kb: 3, vy: 5, stop: .1, big: 1 }); q.dz = MONG.dz; }
  asleep(q, dt) {
    const o = this.foe(q); q.stun = q.ns = .3; q.vx = q.vy = q.vz = 0; o.inv = Math.max(o.inv, .1); if (this.phase !== 'fight' || o.hp <= 0 || o.act?.id !== 'mong2b') return this.wake(q, 1);
    q.drE += dt; if ((q.drm -= dt) <= 0) return this.wake(q); if ((q.drT -= dt) <= 0) { q.drT += .5; this.emit('stab', { p: q.i, o: o.i, i: q.drN, x: q.x, y: q.y, z: q.z }); q.drN++; this.hit(o, q, { dmg: 11, sc: .9, kb: 0, stun: .3, stop: 0, hold: 1 }); }
  }
  stepMini(m, dt) {
    if (m.k === 'orb') return this.orbit(m, dt); if (m.k === 'bat') return this.flock(m, dt); if (m.k === 'dup' || m.k === 'twin' || m.k === 'log' || m.k === 'doll') return mini8(this, m, dt);
    const p = this.p[m.o], q = this.foe(p), [x, z, d] = this.to(m, q); m.t += dt; if (p.stun > 0 && m.k === 'run' && !m.s) m.t += dt;
    if (!m.s) { m.fx = x; m.fz = z; }
    if (m.k === 'run' && !m.s) { if (d > 1.15) { m.x += x * 8 * dt; m.z += z * 8 * dt; if (this.so.length) { this.keep(m); if (d < 3.5 && q.y > m.y) m.y = Math.min(q.y, m.y + 9 * dt); else m.y = this.floor(m.x, m.z, m.y); } if (m.t > 1.5) m.dead = 1; } else m.s = dt; }
    else if (m.k === 'amb' && !m.s) { if (m.t > .26) m.s = dt; }
    else { m.s += dt; if (!m.h && m.s > .13) { m.h = 1; if (d < 1.8 && q.y - m.y < 1.9 && q.y - m.y > -1.9) this.hit(p, q, m.k === 'amb' ? { dmg: 74, kb: .6, vy: 8.6, from: { x: m.x, z: m.z }, big: 1, stop: .1 } : { dmg: 42, kb: .9, stun: .5, from: { x: m.x, z: m.z } }); } if (m.s > .4) m.dead = 1; }
    if (m.dead) this.emit('puff', { p: m.o, x: m.x, y: m.y, z: m.z, n: m.n });
  }
  awaken(p) {
    const q = this.foe(p); if (p.used || p.hp <= 0 || p.hp > p.max * AWAKE || p.down > 0 || /3$/.test(q.act?.id || '') || /3$/.test(p.act?.id || '')) return false;
    if (p.drm > 0) this.wake(p, 1); p.used = 1; p.beast = BEAST_T; p.stun = p.block = p.air = p.burn = p.vx = p.vy = p.vz = 0; p.act = null; p.inv = .7; this.gain(p, 35); p.calm = 3; this.cine = { p: p.i, t: CINE.b, b: 1 }; this.emit('beast', { p: p.i, x: p.x, y: p.y, z: p.z }); this.near(p, p, 4, { dmg: 40, kb: 8, vy: 4.4, big: 1 }); return true;
  }
  // Ra lệnh từ nút bấm; trả về true nếu dùng được
  use(p, k, loaned) {
    const c = p.ch.id, A = p.act, ground = p.y <= p.gy, basic = A && /^[aj]\d/.test(A.id), chop = c === 'chop', can = !A || (basic && A.i > 0) || (basic && k === 'dash' && A.t < .08), cd = 1 - Math.min(.4, p.st.cdr / 100), q = this.foe(p);
    if (this.rl && /^(ult|s1|s2|sx)$/.test(k)) return false; // ở Bến Bên Kia chỉ đánh tay đôi
    if ((k === 'dash' || k === 'jump') && tug(this, p)) return true; // bị trùm lưới: giằng ra
    if (p.pas.pact && !loaned && (k === 's1' || k === 's2')) return loan(this, p, k, () => this.use(p, k, 1));
    if (k === 'ult') { if (p.meter < 100 || !ground || !can) return false; if (c === 'cuoc') return light9(this, p);
      if (FORM[c]) { p.meter = 0; if (p.pas.reset) p.cd1 = p.cd2 = 0; this.start(p, c + '3'); this.cine = { p: p.i, t: CINE.f, f: 1 }; p.inv = c === 'dim' ? .2 : .9; p.abs = 0; p.form = FORM[c].t; if (c !== 'thach' && c !== 'dim') p.cd1 = p.cd2 = 0; this.emit('ult', { p: p.i, x: p.x, z: p.z }); this.emit('form', { p: p.i, x: p.x, y: p.y, z: p.z }); return true; }
      if (this.so.length && (!this.sees(p) || this.to(p, q)[2] > 15)) { this.emit('far', { p: p.i }); return false; } p.meter = 0; if (p.pas.reset) p.cd1 = p.cd2 = 0; this.start(p, c + '3'); this.cine = { p: p.i, t: CINE.u }; p.inv = 2.1; this.emit('ult', { p: p.i, x: p.x, z: p.z }); return true; }
    if (EIGHT[c] && (k === 's1' || k === 's2')) return use8(this, p, k, can, ground, cd);
    if (k === 's1') {
      if (c === 'trien' && A?.id === 'trien1' && A.t > .34 && A.t < .58) { this.start(p, 'trien1b'); this.emit('beat', { p: p.i }); return true; }
      if (c === 'khang' && p.mirror && can) { this.start(p, 'khang1b'); return true; }
      if (chop && can) { const l = this.minis.filter(m => m.k === 'orb' && m.o === p.i && !m.s && !m.dead); if (l.length) { l.forEach((m, i) => { m.i = i; m.s = STEP - i * .04; }); this.start(p, 'chop1b'); return true; } }
      if (c === 'mong' && A?.id === 'mong1') { if (A.t < .3) return false; this.start(p, 'mong1b'); return true; }
      if (c === 'long' && (A?.id === 'long1' && A.i > 2 || p.l1T > 0 && can)) { p.l1T = 0; this.start(p, 'long1b'); return true; }
      if (c === 'long' && p.cd1 <= 0) p.l1 = 0;
      if (p.cd1 > 0 || !can || (!ground && c !== 'khang' && c !== 'khanh' && !chop)) return false; p.cd1 = p.ch.cd[0] * cd; this.start(p, chop && p.form > 0 ? 'chopA' : c + '1'); return true;
    }
    if (k === 's2') {
      if (c === 'trien' && A?.id === 'trien2' && A.t > .2 && !A.again) { this.start(p, 'trien2'); p.act.again = 1; this.emit('beat', { p: p.i }); return true; }
      if (chop && can && (p.blade || this.shots.some(s => s.k === 'blade' && s.o === p.i))) { this.start(p, 'chop2b', false); return true; }
      if (chop && p.form > 0) { if (p.cd2 > 0 || !can) return false; p.cd2 = p.ch.cd[1] * cd; this.start(p, 'chopB'); return true; }
      if (chop) { if (p.cd2 > 0 || !can) return false; const l = sq(p.in.x * p.in.x + p.in.z * p.in.z); if (l > .3) { const [x, z] = this.to(p, q); p.fx = p.in.x / l; p.fz = p.in.z / l; if (p.fx * x + p.fz * z > .9) this.look(p); } else this.look(p); p.cd2 = p.ch.cd[1] * cd; this.start(p, 'chop2', false); return true; }
      if (c === 'long' && p.arm > 0 && p.arm < LONG.arm - .2 && can) { this.start(p, 'long2b'); return true; }
      if (p.cd2 > 0 || !can || !ground) return false; p.cd2 = p.ch.cd[1] * cd; this.start(p, c + '2'); return true;
    }
    if (k === 'dash') { if (stepBack(this, p, can || A?.id === 'dash')) return true; if (!can || p.dashes < 1) return false; const I = this.stick(p), l = sq(I.x * I.x + I.z * I.z); if (p.pas.back) p.bk = { x: p.x, y: p.y, z: p.z, t: PAS.back }; if (l > .3) { p.fx = I.x / l; p.fz = I.z / l; } else this.look(p); p.dashes--; if (p.dr <= 0) p.dr = p.pas.light ? .93 : 1.4; this.start(p, 'dash', false); p.inv = .2; return true; }
    if (k === 'sx') { if (!p.art || p.cdx > 0 || !can) return false; p.cdx = p.art.cd * cd * (p.pas.wise ? PAS.wise : 1); this.start(p, 'x0'); return true; }
    if (k === 'jump' && p.lip > 0 && !ground) return true; // vừa trèo tới mép thì đáp xuống đã, khỏi bay lố
    if (k === 'jump' && p.cl > 0 && p.in.x * p.cx + p.in.z * p.cz < -.2) { if (p.stam <= .25) return false; p.stam -= .12; p.y += .22; this.emit('jump', { p: p.i, x: p.x, y: p.y, z: p.z, n: 1 }); return true; } // còn đẩy cần vào thì nhún leo tiếp, không bật ra
    if (k === 'jump' && p.cl > 0) { p.cl = 0; p.stam -= .3; p.vx = p.cx * 6.5; p.vz = p.cz * 6.5; p.vy = 8.4; p.fx = p.cx; p.fz = p.cz; p.jumps = 1; this.emit('jump', { p: p.i, x: p.x, y: p.y, z: p.z, n: 1 }); return true; }
    if (k === 'jump' && p.hv > 0) return false; // bị đè nặng: không nhảy nổi
    if (k === 'jump') { if (!can || (A && !A.hit) || p.jumps >= (p.pas.wind ? 3 : 2)) return false; if (!ground && p.jumps < 1) p.jumps = 1; p.jumps++; p.vy = 8.9; p.y = Math.max(p.y, p.gy + .01); p.act = null; this.emit('jump', { p: p.i, x: p.x, y: p.y, z: p.z, n: p.jumps }); return true; }
    if (k === 'atk') {
      if (ground) { if (!A) { const sl = p.pas.sling && p.form <= 0, far = this.to(p, this.prey(p))[2] > (sl ? 2.4 : 5.2) + (p.form > 0 && c === 'thach' ? 1 : 0); if (far && p.ptc > 0) return false; if (far) p.ptc = sl ? PAS.slingC : .7; this.start(p, far ? 'pt' : 'a0'); return true; } const m = /^a(\d)/.exec(A.id); if (m && A.i > 0 && +m[1] < 3) { this.start(p, 'a' + (+m[1] + 1)); return true; } return false; }
      if (!A) { if (p.airA) return false; p.airA = 1; this.start(p, 'j0'); return true; } const m = /^j(\d)/.exec(A.id); if (m && A.i > 0 && +m[1] < 2) { this.start(p, 'j' + (+m[1] + 1)); return true; }
    }
    return false;
  }

  step() {
    const dt = STEP; this.t += dt;
    if (this.cine) { if ((this.cine.t -= dt) <= 0) this.cine = null; this.read(); return; }
    if (this.stop > 0) { this.stop -= dt; this.read(); return; }
    if (this.phase === 'intro') { if ((this.pt -= dt) <= 0) { this.phase = 'fight'; this.emit('go'); } }
    else if (this.phase === 'ko') { if ((this.pt -= dt) <= 0) { if (this.p.some(p => p.wins >= this.win)) { this.phase = 'over'; this.emit('over'); } else { this.next(); return; } } }
    if (this.rl) sail(this, dt);
    this.read(this.phase !== 'fight'); this.cover(dt); for (const p of this.p) this.move(p, dt);
    const [a, b] = this.p, w = .36 * (a.ch.w + b.ch.w), [x, z, d] = this.to(a, b), pass = p => /^(dash|trien2|suong2|mong1|long1|roi2b?|muc1b|khe2|cu[23]|gai3|blue2|chai[23]|cuoc2|cuoc1r|cuoc3|dim2)$/.test(p.act?.id || '');
    if (d < w && Math.abs(a.y - b.y) < 1.2 && !pass(a) && !pass(b) && !a.down && !b.down) { const s = (w - d) / 2; a.x -= x * s; a.z -= z * s; b.x += x * s; b.z += z * s; this.keep(a); this.keep(b); }
    for (const s of this.shots) {
      const o = this.p[s.o], q = this.foe(o); s.life -= dt; if ((s.k === 'fire' || s.k === 'saw' || s.k === 'tag' || s.k === 'bees') && this.sees(o)) { const [tx, tz] = this.to(s, q), h = (s.k === 'tag' ? 3 : s.k === 'bees' ? 3.6 : 1.7) * dt, nx = s.nx + tx * h, nz = s.nz + tz * h, l = sq(nx * nx + nz * nz) || 1; s.nx = nx / l; s.nz = nz / l; }
      if (s.k === 'gem') seek(this, s, o, q, dt);
      if (s.k === 'kite') { if (!s.r && s.life < .92) { s.r = 1; s.done = 0; s.vy = 0; } if (s.r) { const [ox, oz, l] = this.to(s, o), [ex, ez, el] = this.to(s, q), via = !s.done && q.hp > 0 && el > .5 && el < l + 1 && ex * ox + ez * oz > 0 && this.sees(o), tx = via ? ex : ox, tz = via ? ez : oz, k = via ? .13 : .2, w = s.nx * tx + s.nz * tz < 0 ? .14 : 0, a = s.nx + tx * k - s.nz * w, b = s.nz + tz * k + s.nx * w, m = sq(a * a + b * b) || 1; s.nx = a / m; s.nz = b / m; s.y += (o.y + 1.2 - s.y) * .08; if (l < 1 && s.life < .8) s.life = 0; } }
      const low = s.k === 'wave' || s.k === 'spike'; s.x += s.nx * s.sp * dt; s.z += s.nz * s.sp * dt; if (s.k === 'top') spin(this, s, o, dt); s.y = low ? this.floor(s.x, s.z, s.y) : Math.max(.5, s.y + s.vy * dt); const bx = s.x, bz = s.z, wall = s.k !== 'top' && this.so.length && this.inside(s.x, s.y + (low ? .5 : 0), s.z); if (wall) { s.x -= s.nx * .45; s.z -= s.nz * .45; s.life = 0; if (s.k === 'hook' && !s.done) { o.zip = { x: s.x, y: Math.max(0, s.y - .6), z: s.z, t: .7, up: 1 }; s.done = 1; } this.emit('thud', { x: bx, y: s.y, z: bz, id: s.k, n: s.n }); } const dd = this.to(s, q)[2];
      if (!s.done && dd < (s.k === 'saw' ? 1.5 : s.k === 'call' ? 1.35 : s.k === 'gust' ? .95 : s.k === 'hook' ? .8 : s.k === 'fire' ? .95 : s.k === 'kite' ? 1.2 : low || s.k === 'cres' ? 1.05 : s.k === 'top' || s.k === 'bees' ? .95 : s.k === 'net' ? 1.25 : s.k === 'steam' || s.k === 'ink' ? .85 : .62) && (low ? q.y - s.y < .5 && s.y - q.y < 1 : Math.abs(q.y + 1 - s.y) < (s.k === 'saw' || s.k === 'call' ? 2.1 : 1.25))) {
        if ((q.act?.id === 'bao2' || q.act?.id === 'khang2') && q.inv <= 0) { s.o = q.i; s.nx = -s.nx; s.nz = -s.nz; s.sp *= 1.15; s.vy = 0; s.life = 1; this.emit('block', { p: q.i, x: s.x, y: 1.1, z: s.z, big: 1 }); continue; }
        const f = { nx: s.nx, nz: s.nz, from: { x: s.x - s.nx, z: s.z - s.nz }, dmg: s.dmg }, r = this.hit(o, q, HIT8[s.k] ? { ...f, ...HIT8[s.k] } : s.k === 'fire' ? { ...f, kb: 3.6, vy: 4.4, big: 1, burn: 2, stop: .1 } : s.k === 'blade' ? { ...f, kb: .6, stun: .55, stop: .07 } : s.k === 'star' || s.k === 'ki' || s.k === 'shard' ? { ...f, kb: .8, stun: .26, stop: .03 } : s.k === 'saw' ? { ...f, kb: 0, stun: .6, stop: .14, big: 1, hold: 1 } : s.k === 'cres' ? { ...f, kb: 1.6, stun: .36, stop: .05 } : s.k === 'tag' ? { ...f, kb: .5, stun: .46, stop: .045, burn: 3, slow: 2.6 } : s.k === 'wave' ? { ...f, kb: 2.2, vy: 5.8, hy: .4 } : s.k === 'kite' ? { ...f, kb: s.r ? 3.2 : .8, stun: .5, stop: .05, vy: s.r ? 3.6 : 0 } : s.k === 'spike' ? { ...f, kb: .5, stun: .5, hy: .5, stop: .07 } : s.k === 'call' ? { ...f, kb: 4, vy: 6.6, big: 1, stop: .13 } : s.k === 'gust' ? { ...f, kb: 2.4, stun: .42 } : s.k === 'peb' ? { ...f, kb: .5, stun: .24, stop: .02 } : s.k === 'ball' ? { ...f, kb: 5.2, stun: .5, stop: .07, big: 1 } : s.k === 'hook' ? { ...f, kb: 0, stun: .8, stop: .08 } : s.k === 'silk' ? { ...f, kb: 0, stun: .5, stop: .1, hold: 1 } : s.k === 'bat' ? { ...f, kb: .7, stun: .3, stop: .03 } : { ...f, kb: 1.6, stun: .5 }); if (r) { s.done = 1; landed(this, s, o, q, r); if (s.k === 'spike' && r > 0) this.chill(q, 2.6); if (s.k === 'blade' && r > 0) s.on = 1; if (s.k === 'silk' && r > 0) this.dream(o, q); if (s.k === 'hook' && r > 0 && q.hp > 0 && !(q.form > 0 && q.ch.id === 'thach')) q.zip = { x: o.x + s.nx * 1.25, y: o.y, z: o.z + s.nz * 1.25, t: .5 }; if (!/^(mirror|call|kite)$/.test(s.k) && !s.back) s.life = 0; if (s.k === 'fire') this.emit('boom', { x: s.x, y: s.y, z: s.z }); if (s.k === 'saw') { if (r > 0) this.saw(o, q.x, q.gy, q.z, SAW.t, 1, s.n); else this.saw(o, s.x, Math.max(q.gy, s.y - 1.2), s.z, .12, 0, s.n); } }
      }
      if (this.map.X ? s.x > this.map.X + 1 || s.x < -this.map.X - 1 || s.z > this.map.Z + 1 || s.z < -this.map.Z - 1 : s.x * s.x + s.z * s.z > (R + 2) * (R + 2)) s.life = 0;
      if (s.k === 'blade' && s.life <= 0 && this.p[s.o].ch.id === 'chop' && !s.gone) { const m = { x: s.x, y: Math.max(0, s.y - 1.15), z: s.z, t: s.on ? 2.6 : 5, on: s.on ? 1 : 0 }; this.keep(m); if (!wall) m.y = this.floor(m.x, m.z, m.y); this.p[s.o].blade = m; this.emit('stick', { p: s.o, x: m.x, y: m.y, z: m.z, n: s.n }); }
      for (const m of this.minis) if (BODY.test(m.k) && m.o !== s.o && !m.dead && s.life > 0 && !low && this.to(s, m)[2] < .55 && s.y > m.y && s.y < m.y + 1.9) { m.dead = 1; this.emit('puff', { p: m.o, x: m.x, y: m.y, z: m.z, n: m.n }); } // phi tiêu trúng phân thân thì phân thân tan
      if (s.life <= 0 && (s.k === 'bomb' || s.k === 'top')) spent(this, s, o, q);
      if (s.k === 'tag' && s.life <= 0) { this.emit('tagb', { p: s.o, x: s.x, y: s.y, z: s.z, n: s.n, g: s.g }); if (!s.done) this.near(o, s, 1.5, { dmg: s.dmg * .5, kb: 1.4, stun: .3, stop: .04, burn: 1.6, slow: 1.6 }); } // hụt hay đụng tường thì nổ lan
      if (s.k === 'saw' && s.life <= 0 && !s.done) this.saw(o, s.x, Math.max(0, this.floor(s.x, s.z, s.y)), s.z, .45, 0, s.n); // không trúng ai thì cắm xuống xoáy một chút rồi nổ
      if (s.k === 'mirror' && s.life <= 0 && this.p[s.o].ch.id === 'khang') { const m = { x: s.x, y: s.y, z: s.z, t: 3.5 }; this.keep(m); this.p[s.o].mirror = m; }
    }
    this.shots = this.shots.filter(s => s.life > 0);
    for (const z of this.zones) { z.t -= dt; if (z.k === 'saw') this.grind(z, dt); else this.zone(z, dt); } this.zones = this.zones.filter(z => z.t > 0);
    if (this.phase === 'fight' && !this.rl) this.fr.forEach((t, i) => {
      const f = this.map.fruit[i]; if (t > 0) { if ((this.fr[i] = t > dt ? t - dt : 0) === 0) this.emit('ripe', { n: i, x: f.x, y: f.y, z: f.z }); return; }
      let g = null, gd = 1.15; for (const p of this.p) { const d = this.to(f, p)[2]; if (p.hp > 0 && p.y > f.y - .9 && p.y < f.y + 1.3 && d < gd) { g = p; gd = d; } } if (!g) return;
      const e = FRUIT[f.k]; this.mend(g, g.max * e.hp); g.meter = Math.min(100, g.meter + e.chi); this.fr[i] = FRUIT.again; this.emit('pick', { p: g.i, id: f.k, n: i, x: f.x, y: f.y, z: f.z });
    });
    for (const m of this.minis) if (!m.dead) this.stepMini(m, dt); for (const m of this.minis) if (m.k === 'doll' && m.dead && !m.old) crackle(this, m); this.minis = this.minis.filter(m => !m.dead);
  }
  read(clear) { for (const p of this.p) for (const k of KEYS) if (p.in.n[k] !== p.seen[k]) { p.seen[k] = p.in.n[k]; if (p.drm > 0 && k !== 'bst') { p.drm = Math.min(p.drm, Math.max(p.drm - MONG.tap, MONG.min - p.drE, .02)); continue; } if (!clear) { p.buf = k; p.bufT = .22; } } }

  move(p, dt) {
    const I = this.stick(p), q = this.foe(p), fight = this.phase === 'fight', dn = (v, d = dt) => (v > d ? v - d : 0);
    p.inv = dn(p.inv); const fk = p.form > 0 ? FORM[p.ch.id].cd : 1; p.cd1 = dn(p.cd1, dt * fk); p.cd2 = dn(p.cd2, dt * fk); p.cl = dn(p.cl); p.slow = dn(p.slow); p.bufT = dn(p.bufT); p.burn = dn(p.burn); p.beast = dn(p.beast); p.ptc = dn(p.ptc); p.gw = dn(p.gw); if (p.dashes < p.dm && (p.dr -= dt * fk) <= 0) { p.dashes++; p.dr = p.pas.light ? .93 : 1.4; }
    p.god = dn(p.god); p.wT = dn(p.wT); p.dzT = dn(p.dzT); p.stT = dn(p.stT); p.calm += dt; p.sub = dn(p.sub); p.ns = dn(p.ns); p.cdx = dn(p.cdx); p.rage = dn(p.rage); p.deep = dn(p.deep); p.slT = dn(p.slT); p.fzT = dn(p.fzT); p.frz = p.stun > 0 && p.air < 1 ? dn(p.frz) : 0; if (p.hot > 0 && fight && p.hp > 0) { p.hot = dn(p.hot); this.mend(p, p.max * PAS.heal / 3 * dt); } p.dz = dn(p.dz); p.pow = dn(p.pow); p.arm = dn(p.arm); p.l1T = dn(p.l1T); tick8(this, p, dt); tickBag(this, p, dt, fight);
    if (p.pas.shock && p.shk >= PAS.shock && p.hp > 0 && fight) { p.shk = 0; this.proc(p, 'shock'); this.emit('thunder', { x: p.x, z: p.z }); this.near(p, p, 2.8, { dmg: PAS.shockD, kb: 6, vy: 3.6, sc: 1 }); } if (p.pas.regen && fight && p.calm > 3) this.mend(p, PAS.regen * dt);
    if (p.form > 0 && fight && (p.form = dn(p.form)) <= 0) { this.emit('unform', { p: p.i, x: p.x, y: p.y, z: p.z }); ash(this, p); } if (p.spT > 0 && (p.spT = dn(p.spT)) <= 0) p.sp = 0;
    if (p.blade) { if (p.blade.on) { p.blade.x = q.x; p.blade.y = q.y; p.blade.z = q.z; } if ((p.blade.t -= dt) <= 0) p.blade = null; }
    if (p.gw <= 0 && !p.guard) p.gp = Math.min(100, p.gp + 24 * dt); if (p.mirror && (p.mirror.t -= dt) <= 0) p.mirror = null;
    if (fight) { this.gain(p, dt * (p.beast > 0 ? 6 : 1.6)); if (p.burn > 0 && p.hp > 1 && p.god <= 0) p.hp = Math.max(1, p.hp - 17 * dt); if (p.und && p.hp > 1 && p.god <= 0) p.hp = Math.max(1, p.hp - p.max * MONG.und * dt); if (p.buf === 'bst' && p.bufT > 0) { p.bufT = 0; p.buf = null; this.awaken(p); } }
    if (p.drm > 0) this.asleep(p, dt);
    if (q.stun <= 0 && q.down <= 0 && (p.tag -= dt) < .9) { p.combo = 0; p.comboDmg = 0; }
    const ground = p.y <= p.gy && p.vy <= 0, sees = this.sees(p), big = p.form > 0 && p.ch.id === 'thach'; p.run = 0;
    if (p.buf === 'dash' && p.bufT > 0 && this.canSub(p)) { p.buf = null; p.bufT = 0; this.swap(p); }
    if (p.down > 0) { p.down -= dt; p.vx *= F9; p.vz *= F9; if (p.down <= 0) { if (p.hp <= 0) p.down = 9; else { p.inv = .5; p.air = 0; p.stun = 0; } } }
    else if (p.stun > 0) { p.stun -= dt; if (ground) { p.vx *= F7; p.vz *= F7; } if (p.stun <= 0) p.block = 0; }
    else {
      p.air = 0; const [tx, tz, d] = this.to(p, this.prey(p));
      if (fight && p.bufT > 0 && p.buf && this.use(p, p.buf)) { p.buf = null; p.bufT = 0; } else if (fight && I.atk && !p.act && ground && sees && !I.guard && d < (p.pas.sling && p.form <= 0 ? 12 : 5.2)) p.pas.sling && p.form <= 0 ? this.use(p, 'atk') : this.start(p, 'a0'); else if (fight && I.atk && p.act && /^[aj][0-2]$/.test(p.act.id) && p.act.i > 0 && p.act.t > ACTS[p.act.id].h[0] + .08) this.use(p, 'atk'); // giữ nút Đánh thì tự ra hết chuỗi đòn
      const A = p.act, sp = p.ch.run * (1 + p.st.spd / 100) * (p.deep > 0 ? .3 : p.slow > 0 ? .55 : 1) * crawl(p) * (p.rage > 0 ? 1.15 : 1) * (p.beast > 0 ? 1.15 : 1) * (p.form > 0 ? FORM[p.ch.id].run : 1), g = fight && !A && ground && !!I.guard; if (g) p.gT = p.guard ? p.gT + dt : 0; p.guard = g;
      if (A) {
        const D = ACTS[A.id], go = (v, a = p.fx, b = p.fz) => { p.vx = a * v; p.vz = b * v; }; A.t += dt; while (p.act === A && A.i < D.h.length && A.t >= D.h[A.i]) { this.fire(p); A.i++; }
        if (A.id === 'dash') { go((A.t < .19 ? 17 : 7) * (p.deep > 0 ? .4 : 1)); p.vy = 0; if (p.pas.trail && (A.f = (A.f || 0) + 1) % 4 === 1) this.zones.push({ k: 'fl', o: p.i, x: p.x, y: this.so.length ? this.floor(p.x, p.z, p.y) : 0, z: p.z, r: .85, t: 2.3, n: Math.round(this.t * 60) }); if (p.pas.ram && !A.hit && d < 1.1 && Math.abs(q.y - p.y) < 1.4 && this.hit(p, q, { dmg: PAS.dash, kb: 1, stun: .42, nx: p.fx, nz: p.fz }) && p.act === A) A.hit = 1; } else if (EIGHT[p.ch.id] && A.id.startsWith(p.ch.id)) { EIGHT[p.ch.id].move(this, p, A, { go, tx, tz, d: this.to(p, q)[2], sees, I, dt, q }); if (p.act !== A) return this.fall(p, q, I, fight, ground, dt); } else if (A.id === 'trien2') go(A.t < .25 ? 17 : 2); else if (A.id === 'long1') go(A.t < .27 ? (A.m ? 9 : 19) : 1.5); else if (A.id === 'mong1') { const l = sq(I.x * I.x + I.z * I.z), v = p.ch.run * 1.4; if (l > .15) { p.vx += (I.x * v - p.vx) * .25; p.vz += (I.z * v - p.vz) * .25; p.fx = I.x / l; p.fz = I.z / l; } else { p.vx *= .8; p.vz *= .8; } if (A.t > MONG.bat - .03) this.start(p, 'mong1b'); } else if (A.id === 'long1b') go(sees && d > 1.2 && d < 5 && A.t < .26 ? 9 : 0); else if (A.id === 'suong2') go(A.t < .3 ? (A.g ? 22 : 18) : 3); else if (A.id === 'dieu2') { if (A.t > .38) p.vy = Math.max(p.vy, -1); go(0); if (sees) { p.fx = tx; p.fz = tz; } } else if (A.id === 'tre2') { if (A.t < .1) go(0); else if (p.vy > 0 || !sees || d > 7.5) go(7); else if (d > .5) go(Math.min(9, d * 4), tx, tz); else go(0); }
        else if (/^a[0-3]/.test(A.id)) { if (A.t < D.h[0] + .02 && sees && d > (big ? 2.7 : 1.15) && d < (big ? 5.8 : 4.6) && Math.abs(q.y - p.y) < 2) { p.fx = tx; p.fz = tz; go(Math.min(9, (d - (big ? 2.4 : 1)) * 9)); } else go(0); }
        else if (A.id === 'trien1') go(A.t < .32 && d > 1.2 ? 6 : 0); else if (A.id === 'mua1') go(A.t < .2 && d > 1.1 ? 5.5 : 0);
        else if (A.id === 'chopB') this.rush(p, A); else if (A.id === 'chopA' || A.id === 'khanh1') { go(0); p.vy = 0; }
        else if (A.id === 'khanh2') { if (A.t < .13) { if (sees && d < 5.2) { p.fx = tx; p.fz = tz; } go(d > 1.1 ? (A.g ? 27 : 23) : 0); } else go(sees && d > 1.15 && d < 3 && A.t < .8 ? (A.g ? 6 : 4.6) : 0); }
        else if (A.id === 'chop2b') { if (A.t < (A.g ? .24 : .32)) { go(0); p.vy = 0; } else { p.vy = -19; const near = sees && d < 7; if (near) { p.fx = tx; p.fz = tz; } go(near ? Math.min(13, d * 12) : 0); if (d < 1.2 && Math.abs(p.y - q.y) < 1.3 || p.y <= p.gy) this.start(p, 'chop2c', false); } } // giơ cầu đỏ rồi bổ nhào xuống
        else if (/3$/.test(A.id) && FORM[p.ch.id]) go(0); else if (/^j/.test(A.id)) { if (sees && d > 1.1 && d < 3.4) go(Math.min(6, (d - .9) * 7), tx, tz); else { p.vx *= .95; p.vz *= .95; } } else if (A.id === 'than2') go(I.x || I.z ? 2.5 : 0, I.x, I.z); else go(0);
        if (A.t >= D.d && p.act === A) { p.act = null; if (A.id === 'dash') { p.vx *= .5; p.vz *= .5; } }
      } else if (p.guard) { p.vx = p.vz = 0; if (sees) { p.fx = tx; p.fz = tz; } }
      else {
        let x = fight ? I.x : 0, z = fight ? I.z : 0, l = sq(x * x + z * z); if (l > 1) { x /= l; z /= l; l = 1; } const k = ground ? (this.map.ice && p.y < .05 && p.x * p.x + p.z * p.z < this.map.ice * this.map.ice ? .055 : .3) : .09; p.vx += (x * sp - p.vx) * k; p.vz += (z * sp - p.vz) * k;
        if (l > .15) { p.run = l; const a = p.fx + x / l * .38, b = p.fz + z / l * .38, m = sq(a * a + b * b); if (m > .05) { p.fx = a / m; p.fz = b / m; } else { p.fx = z / l; p.fz = -x / l; } }
        else if (ground && sees) { const a = p.fx + tx * .3, b = p.fz + tz * .3, m = sq(a * a + b * b); if (m > .05) { p.fx = a / m; p.fz = b / m; } else { p.fx = tz; p.fz = -tx; } }
      }
    }
    this.fall(p, q, I, fight, ground, dt);
  }
  // Rơi, leo, đụng tường, chạm đất
  fall(p, q, I, fight, ground, dt) {
    let g = G; if (p.act?.fl) g = 0; else if (p.stun > 0 && p.vy < 0) g = 17; if (p.act?.id === 'dash') g = 0; if (/^j/.test(p.act?.id || '')) g = 12;
    if (/^(chop2b|chop[AB]|khanh1)$/.test(p.act?.id || '')) g = 0; if (p.act?.id === 'dieu2' && p.act.t > .38) g = 4; if (p.act?.id === 'tre2' && p.vy < 0) g = 34;
    if (p.zip) { const Z = p.zip, dx = Z.x - p.x, dy = Z.y - p.y, dz = Z.z - p.z, l = sq(dx * dx + dy * dy + dz * dz), own = Z.up || Z.me; if (l < .7 || (Z.t -= dt) <= 0 || own && p.stun > 0) { p.zip = null; p.vx *= .2; p.vz *= .2; if (Z.up && p.stun <= 0) { p.vy = 7.4; p.jumps = 1; } else p.vy = 0; } else { p.vx = dx / l * 23; p.vy = dy / l * 23; p.vz = dz / l * 23; g = 0; if (p.y <= p.gy) p.y = p.gy + .02; } }
    const py = p.y; p.vy -= g * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.y += p.vy * dt; const v = p.vx * p.vx + p.vz * p.vz, w = this.keep(p);
    if (p.lip > 0) p.lip = p.lip > dt ? p.lip - dt : 0; if (p.cl > 0 && !w && p.vy > 0) { p.vy = p.vy < 3.2 ? p.vy : 3.2; p.lip = .4; p.cl = 0; }
    // Leo: đang ở trên không mà đẩy cần vào tường, cây, đá thì chạy thẳng lên
    // Đứng đất mà cứ đẩy cần vào thì sau 0,2 giây tự bám lên, khỏi cần bấm nhảy (trừ lúc đang giáp lá cà)
    { const to = w && w[2] && fight && ground && !p.act && !p.guard && p.stun <= 0 && p.down <= 0 && I.x * w[0] + I.z * w[1] < (w[3] ? -.3 : -.55); if (to) { const c = p.vx * w[1] - p.vz * w[0]; p.x -= c * w[1] * dt; p.z += c * w[0] * dt; } /* không trượt vòng quanh thân cây */ p.psh = to && !(this.sees(p) && this.to(p, q)[2] < 4.5) ? p.psh + dt : 0; if (p.psh > .32) { p.psh = 0; p.y = Math.max(p.y, p.gy + .1); } }
    if (w && w[2] && fight && !p.act && p.stun <= 0 && p.down <= 0 && p.y > p.gy + .05 && p.stam > 0 && I.x * w[0] + I.z * w[1] < -.3) { p.cl = .09; p.cx = w[0]; p.cz = w[1]; p.vy = 5.8; p.stam -= dt; p.jumps = 1; p.fx = -w[0]; p.fz = -w[1]; p.vx = -w[0] * 2.2; p.vz = -w[1] * 2.2; }
    if (w && p.wl > 0 && v > 9 && p.stun > 0 && p.hp > 0) { p.wl = 0; p.vx = p.vz = 0; p.vy = Math.min(p.vy, 0); p.stun = p.ns = .5; p.air = 0; this.stop = .1; this.emit('wall', { p: p.i, x: p.x, y: p.y + 1, z: p.z }); }
    if (w && p.stun > .3 && v > 20 && p.hp > 0) { p.vx *= -.25; p.vz *= -.25; this.stop = .08; this.emit('wall', { p: p.i, x: p.x, y: p.y + 1, z: p.z }); }
    const g0 = p.gy; p.gy = this.so.length ? this.floor(p.x, p.z, Math.max(py, p.y) - (p.vy > 0 ? .4 : 0)) : 0;
    if (py <= g0 && p.vy <= 0 && p.gy < g0 && g0 - p.gy <= .4) p.y = p.gy; // xuống bậc thềm thì chân vẫn bám đất
    if (p.y <= p.gy) { const was = p.vy; p.y = p.gy; p.vy = 0; p.jumps = 0; p.cl = 0; p.stam = CLIMB; p.airA = 0; if (/^j/.test(p.act?.id || '')) p.act = null; if (p.pas.slam && was < -10.5 && p.slT <= 0 && p.stun <= 0 && p.hp > 0 && fight) { p.slT = 2.5; this.proc(p, 'slam'); this.emit('quake', { x: p.x, y: p.y, z: p.z, s: 1 }); this.near(p, p, 2.5, { dmg: PAS.slam, kb: 3.4, vy: 4.6 }); } if (p.act?.id === 'chop2b' && p.act.t > .1 && was < -9) this.start(p, 'chop2c', false); if (p.act?.id === 'tre2' && p.act.t > .2) this.start(p, 'tre2b', false); if (p.stun > 1.5 && was < -.6) { p.stun = 0; p.down = p.hp <= 0 ? 9 : .75; p.inv = p.hp <= 0 ? 0 : .75; this.emit('land', { p: p.i, x: p.x, y: p.y, z: p.z, big: 1 }); } else if (was < -4) this.emit('land', { p: p.i, x: p.x, y: p.y, z: p.z }); }
  }
}

// Máy đánh; l: 0 dễ, 1 vừa, 2 khó
export class Bot {
  constructor(l = 1, r = Math.random) { this.l = l; this.r = r; this.t = 0; this.o = input(); this.side = 1; this.lx = this.lz = 9; this.mem = null; }
  think(S, p, dt) {
    const o = this.o, r = this.r, L = this.l; if ((this.t -= dt) > 0) return o; this.t = [.34, .2, .11][L] * (.7 + r() * .6);
    if (p.drm > 0) { this.t = [.4, .22, .13][L]; o.x = o.z = o.guard = o.atk = 0; o.n = { ...o.n, atk: o.n.atk + 1 }; if (!p.used && p.hp < p.max * .33 && r() < .4) o.n.bst++; return o; } // trong mộng: vùng vẫy cho tỉnh
    // Đối thủ hoá bầy dơi: máy cũng không biết con nào thật, chọn đại một con mà đuổi; con đó tan thì đoán con khác
    let q = S.foe(p); const real = q; o.up = 0; if (p.blu > 0 && r() < .7) { o.x = -o.x; this.t = .3; return o; } /* loá mắt */ if (S.bat(q) || S.minis.some(m => m.k === 'dup' && m.o === q.i)) { const l = S.minis.filter(m => (m.k === 'bat' || m.k === 'dup') && m.o === q.i && !m.dead); if (this.mk === undefined || this.mk && !l.some(m => m.n === this.mk) || r() < .03) this.mk = l.length && r() * (l.length + 1) >= [.6, 1, 1.5][L] ? l[r() * l.length | 0].n : 0; const m = this.mk && l.find(m => m.n === this.mk); if (m) q = m; } else this.mk = undefined;
    const [tx, tz, d] = S.to(p, q), c = p.ch.id, hit = k => { o.n = { ...o.n, [k]: o.n[k] + 1 }; }, go = (f, s) => { const x = tx * f - tz * s * this.side, z = tz * f + tx * s * this.side, l = Math.max(1, Math.hypot(x, z)); o.x = Math.round(x / l * 8) / 8; o.z = Math.round(z / l * 8) / 8; };
    o.x = o.z = o.guard = o.atk = 0; if (r() < .06) this.side *= -1; if (!p.used && p.hp > 0 && p.hp < p.max * .33 && r() < [.15, .35, .6][L]) hit('bst'); if (S.canSub(p) && r() < [.02, .07, .16][L]) { hit('dash'); return o; } if (S.busy(p)) return o;
    if (p.act?.id === 'mong1') { go(d > 3.4 ? .8 : -.2, 1); if (p.act.t > .5 + r() * 1.6) hit('s1'); return o; }
    if (scare(S, p, { real, d: S.to(p, real)[2], hit, go, L, r, o })) return o;
    if (urge(this, S, p, { real, d: S.to(p, real)[2], hit, go, L, r })) return o;
    if (q !== real) { go(1, 0); if (d < 1.9 && !p.act) hit('atk'); else if (p.act?.i > 0 && r() < .7) hit('atk'); else if (d > 4 && r() < .12) hit('dash'); return o; }
    if (c === 'long' && !p.act && (p.l1T > 0 && d < 3.6 && r() < [.4, .7, .95][L] && (hit('s1'), 1) || p.arm > 0 && d < LONG.r - .3 && S.sees(p) && !q.guard && r() < [.1, .25, .5][L] && (hit('s2'), 1))) return o;
    if (S.so.length && this.roam(S, p, q, d, hit)) return o;
    const al = alarm(q, d, p), shot = S.shots.find(z => z.o !== p.i && !z.hid && S.to(z, p)[2] < (z.k === 'saw' ? 4.6 : 3.6)), danger = (q.act && /^(a|j|trien[12]|khang[12]b|khang1b|mua1|than2|chop2b|khanh2|suong2|tre2|tre1)/.test(q.act.id) && d < 2.6 && !p.act) || q.act?.id === 'khanh1' && q.act.t < .5 && d < 15 && !p.act || q.act && /^long1b?$/.test(q.act.id) && d < 3.4 && !p.act || shot || al;
    if (al === 2 && r() < [.15, .45, .75][L]) { go(-.4, 1); hit('dash'); return o; }
    if (crave(S, p, { d, hit, go, L, r, danger, o })) return o;
    if (danger && r() < [.12, .4, .7][L]) { if (q.act?.id === 'khanh1') { go(0, 1); hit(r() < .75 ? 'dash' : 'jump'); } else if (shot && r() < .55) { go(0, 1); hit(/wave|spike/.test(shot.k) ? 'jump' : r() < .5 ? 'dash' : 'jump'); } else if (r() < .2) { go(-.3, 1); hit('dash'); } else if (c === 'khang' && p.cd2 <= 0 && r() < .5) hit('s2'); else if (c === 'bao' && p.cd2 <= 0 && r() < .4) hit('s2'); else { o.guard = 1; this.t = .25; } return o; }
    if (q.act && /3$/.test(q.act.id) && !S.cine && q.act.t < .2 && r() < [.05, .3, .7][L]) { go(0, 1); hit('dash'); return o; }
    if (c === 'chop' && (p.blade && (p.blade.on || S.to(p.blade, q)[2] < 4) || S.shots.some(s => s.k === 'blade' && s.o === p.i && S.to(s, q)[2] < 3 && d > 4)) && r() < [.3, .6, .9][L]) { hit('s2'); return o; }
    if (c === 'chop' && d < 11 && S.sees(p) && !p.act && S.minis.some(m => m.k === 'orb' && m.o === p.i && !m.s && m.t > .7 + r()) && r() < [.3, .6, .9][L]) { hit('s1'); return o; }
    if (p.art && p.cdx <= 0 && !p.act && r() < [.08, .16, .28][L] && { smoke: p.hp < p.max * .5 && d > 3, mine: d < 6, step: d > 4 && d < 13, heal: p.hp < p.max * .7 && d > 4, hook: d > 3.4 && d < 9.5, met: d > 2 && d < 14, rage: d < 5, time: d < 3.6, call: d > 2 && d < 11, swap: d > 1.6 && d < PAS.trade && (d > 4 || S.shots.some(s => s.o !== p.i)) }[p.art.k] && (S.sees(p) || /smoke|heal|mine/.test(p.art.k))) { hit('sx'); return o; }
    if (c === 'thach' && p.cd2 <= 0 && d < 5 && p.sp <= 0 && r() < [.06, .14, .25][L]) { hit('s2'); return o; }
    if (p.meter >= 100 && d < 7 && p.y <= p.gy && ripe9(S, p) && r() < [.15, .4, .7][L]) { hit('ult'); return o; }
    if (p.act) { if (p.act.hit > 0) { if (p.act.id === 'a3' && r() < [.2, .6, .95][L]) { hit('jump'); this.t = .05; } else if (/trien/.test(p.act.id) && r() < [.2, .6, .9][L]) hit(p.act.id === 'trien2' ? 's2' : 's1'); else if (/^[aj]/.test(p.act.id) && r() < [.6, .85, 1][L]) hit('atk'); } return o; }
    if (c === 'mua' && p.cd2 <= 0 && p.hp < p.max * .7 && d > 2.4 && r() < .5) { hit('s2'); return o; }
    if (d > 2.1 && EIGHT[c] && (go(1, r() < .5 ? .4 : 0), reach(this, S, p, { d, hit, go, r, L }))) return o;
    if (d > 2.1) { go(c === 'mong' && d < 6 ? -.35 : 1, c === 'mong' ? .9 : r() < .5 ? .5 : 0); if (c === 'khang' && r() < .3) hit('s1'); else if (c === 'mong' && d < 9 && p.cd2 <= 0 && r() < .32) hit('s2'); else if (c === 'mong' && d < 9 && p.cd1 <= 0 && r() < .3) hit('s1'); else if (c === 'long' && d < 5.6 && p.cd1 <= 0 && r() < .36) hit('s1'); else if (c === 'long' && d < 6 && p.cd2 <= 0 && r() < .16) hit('s2'); else if (c === 'kha' && r() < .35) hit(r() < .6 ? 's1' : 's2'); else if (c === 'khanh' && d < 11 && p.cd1 <= 0 && r() < .32) hit('s1'); else if (c === 'khanh' && d < 4 && p.cd2 <= 0 && r() < .4) hit('s2'); else if (c === 'chop' && p.form > 0 && d < 9 && p.cd2 <= 0 && r() < .4) hit('s2'); else if (c === 'chop' && d < 13 && p.cd1 <= 0 && r() < .3) hit('s1'); else if (c === 'chop' && d > 3.5 && p.cd2 <= 0 && r() < .35) hit('s2'); else if (c === 'thach' && d < (p.form > 0 ? 5 : 3.4) && r() < .4) hit(p.form > 0 && r() < .5 ? 'atk' : 's1'); else if (c === 'than' && d > 2.8 && r() < .32) hit('s1'); else if (c === 'dieu' && d < 10 && p.cd1 <= 0 && r() < .34) hit('s1'); else if (c === 'dieu' && d < 6.5 && p.cd2 <= 0 && r() < .3) hit('s2'); else if (c === 'suong' && d < 5 && p.cd2 <= 0 && r() < .34) hit('s2'); else if (c === 'suong' && d < 9.5 && p.cd1 <= 0 && r() < .36) hit('s1'); else if (c === 'tre' && d > 2.6 && d < 7.5 && p.cd2 <= 0 && r() < .34) hit('s2'); else if (c === 'tre' && d < 5.2 && p.cd1 <= 0 && r() < .36) hit('s1'); else if (d > 5.4 && r() < .25) hit('atk'); else if (c === 'bao' && r() < .3) hit('s1'); else if (c === 'trien' && d < 4.6 && r() < .25) hit('s2'); else if (d > 4 && r() < .16) hit('dash'); else if (r() < .04) hit('jump'); return o; }
    if (q.y - p.y > 1) { hit(r() < .5 ? 'jump' : 'atk'); return o; }
    if (q.guard && r() < .3) { go(.2, 1); if (p.cd1 <= 0) hit('s1'); return o; }
    if (r() < [.45, .76, .95][L]) { if (p.cd1 <= 0 && r() < .28) hit('s1'); else if (p.cd2 <= 0 && (/than|trien|khanh|dieu|suong|mong|long|blue|teo|muc|cu|can|gai|ong|chai|nan|cuoc|dim/.test(c) || c === 'chop' && p.form > 0) && r() < .22) hit('s2'); else hit('atk'); } else go(r() < .5 ? -.6 : 0, 1); return o;
  }
  // Sân có vật cản: tìm người đang núp, leo lên chỗ đối thủ đứng, kẹt thì nhảy
  roam(S, p, q, d, hit) {
    const o = this.o, r = this.r, move = (x, z) => { const a = x - p.x, b = z - p.z, l = Math.hypot(a, b) || 1; o.x = Math.round(a / l * 8) / 8; o.z = Math.round(b / l * 8) / 8; return l; }, still = Math.hypot(p.x - this.lx, p.z - this.lz) < .25 && !p.act; this.lx = p.x; this.lz = p.z; if (p.act) return false;
    if (S.map.fruit && p.hp < p.max * [.3, .45, .55][this.l] && !(S.sees(p) && d < 4.5)) { let f = null, fd = 17; S.fr.forEach((t, i) => { const e = S.map.fruit[i], l = Math.hypot(e.x - p.x, e.z - p.z); if (t <= 0 && e.k !== 'chi' && l < fd) { f = e; fd = l; } }); if (f) { f.y - p.y > 1 ? move(f.tx, f.tz) : move(f.x, f.z); if (still) hit('jump'); return true; } } // yếu máu thì đi tìm quả
    if (S.sees(p)) this.mem = { x: q.x, z: q.z, y: q.y }; else { const m = this.mem ||= { x: (r() - .5) * S.map.X * 1.6, z: (r() - .5) * S.map.Z * 1.6, y: 0 }; if (move(m.x, m.z) < 1.6) this.mem = null; if (still || p.cl > 0 && p.y < 1) hit('jump'); return true; }
    if (q.y - p.y > 1.5) { let b = null, bd = 9; for (const s of S.so) { if (s.o || s.h < q.y - .6 || s.y > p.y + 1.5) continue; const e = Math.hypot(s.x - q.x, s.z - q.z) - (s.r || Math.min(s.w, s.d)); if (e < bd) { bd = e; b = s; } } if (b) { const l = move(b.x, b.z); if (p.y <= p.gy && l < (b.r || Math.max(b.w, b.d)) + 1.3) hit('jump'); this.t = Math.min(this.t, .15); return true; } }
    if (still && d > 2.4) { move(q.x, q.z); if (r() < .6) hit('jump'); else { const x = o.x; o.x = o.z * this.side; o.z = -x * this.side; } return true; }
    return false;
  }
}
