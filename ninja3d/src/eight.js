// Luật riêng của tám ninja: Multi Blue, Tèo, Rối, Mực, Cù, Khe, Cân, Gai. sim.js gọi vào đây; các ninja sau nằm ở nine.js.
// Cùng quy tắc với sim.js: chỉ + - * / và căn bậc hai, mọi trạng thái nằm trong p (người), S.minis, S.shots, S.zones, S.rl để chụp lại và tua được.
import { ACTS, STEP } from './data.js'; import { NINE, fresh9, tick9, HIT9, landed9, zone9, urge9, reach9, facet, DIM } from './nine.js';
const sq = Math.sqrt, mx = Math.max, mn = Math.min;
export const BODY = /^(orb|bat|twin|dup|log|doll)$/; // các bóng có thể bị đánh tan
export const E = { log: 5, twin: 3, dups: 20, nigh: 4.8, gap: .32, top: 4.9, heat: 6, jam: 2, low: .35, van: 1.3, cost: .08, mark: 3, back: 1.15, raw: .5, sea: 5, wall: .5, spk: 2.5, less: .7, refl: .3, own: .08, max: 120, slip: .8, pump: 1.3 };
export const SEA = { n: 'Bến Bên Kia', at: 3, R: 7.5 }; // sân nước đen: vòng tròn nhỏ, không vật cản
// Trạng thái thêm cho mỗi người khi vào hiệp. t1, t2: còn bao lâu để bấm lần hai; mk: dính dấu mực; ht, oh: nhiệt và quá nhiệt; hv: bị đè nặng; wl: đụng tường thì choáng; blu: loá xanh
export const fresh8 = () => ({ t1: 0, t2: 0, mk: 0, ht: [], oh: 0, top: null, raw: 0, spk: 0, abs: 0, hv: 0, wl: 0, blu: 0, pun: 0, dq: 0, ...fresh9() });
export function tick8(S, p, dt) { for (const k of ['t1', 't2', 'mk', 'oh', 'raw', 'spk', 'hv', 'wl', 'blu', 'pun']) if (p[k] > 0) p[k] = p[k] > dt ? p[k] - dt : 0; if (p.top && (p.top.t -= dt) <= 0) p.top = null; if (p.ch.id === 'blue') call(S, p, dt); tick9(S, p, dt); }
const giant = q => q.form > 0 && q.ch.id === 'thach', dir = (S, p) => { const I = S.stick(p), l = sq(I.x * I.x + I.z * I.z); return l > .3 ? [I.x / l, I.z / l] : null; }, dy = (p, q) => (q.y > p.y ? q.y - p.y : p.y - q.y);
const heat = (S, p) => { p.ht = p.ht.filter(t => S.t - t < E.heat); p.ht.push(S.t); if (p.ht.length >= 4) { p.ht = []; p.oh = E.jam; S.emit('jam', { p: p.i, x: p.x, y: p.y, z: p.z }); } };
const slip = (S, p) => { S.start(p, 'teow', false); }, mine = (S, p, k) => S.minis.filter(m => m.k === k && m.o === p.i && !m.dead);

// Hệ số sát thương thêm: a đánh d
export function bonus(S, a, d, h, near) { let k = 1; if (a.pun > 0 && near) k *= E.pump; if (a.ch.id === 'muc' && !h.ult) { if (d.mk > 0) k *= 1.1; if (near) { const [x, z] = S.to(d, a); if (d.fx * x + d.fz * z < -.35) k *= E.back; } } if (d.raw > 0) k *= 1.2; if (d.spk > 0) k *= E.less; return k; }
// Sau khi trừ máu: gai phản đòn, cú đấm đã nạp thì hết
export function after(S, a, d, dmg, near) { facet(S, a, d, dmg); if (a.pun > 0 && near) { a.pun = 0; S.proc(a, 'pump'); } if (d.spk > 0) d.abs += dmg / E.less; if (d.ch.id === 'gai' && near) { const r = dmg * (E.own + (d.spk > 0 ? E.refl : 0)); if (a.god <= 0 && a.hp > 1) a.hp = mx(1, a.hp - r); if (d.spk > 0) S.emit('prick', { p: a.i, x: a.x, y: a.y + 1.1, z: a.z }); } }
// Đòn đánh vào người đang Hoá Hư hoặc đang ngáp. Trả về số thì thay luôn kết quả của đòn
export function shield(S, a, d, h, near) {
  const A = d.act; if (A?.id === 'khe2') { if (h.ult && a.combo > 0) return; if (!A.m) { A.m = 1; d.cd1 = 0; S.emit('phase', { p: d.i, x: d.x, y: d.y + 1, z: d.z }); S.gain(d, 8); } return 0; }
  if (A?.id === 'teo2' && !A.m && !h.ult) { A.m = 1; d.hp = mx(1, d.hp - h.dmg * .4); S.gain(d, 8); S.stop = .09; if (near) { const [x, z] = S.to(d, a); a.act = null; a.stun = a.ns = .55; a.vx = x * 9; a.vz = z * 9; } S.emit('bump', { p: d.i, x: d.x, y: d.y + 1, z: d.z, near: near ? 1 : 0 }); return -1; }
}

// ---------- Bấm nút ----------
export function use8(S, p, k, can, ground, cd) {
  const c = p.ch.id, n = k === 's1' ? 1 : 2, A = p.act, X = EIGHT[c], w = 't' + n, own = A?.id === c + n && A.i >= ACTS[A.id].h.length; if (p.oh > 0) return false;
  const r = X['u' + n]?.(S, p, A, can || own); if (r !== undefined) return r;
  if (p[w] > 0 && (can || own)) { p[w] = 0; S.start(p, c + n + 'b'); X.go?.(S, p, 1); return true; }
  if (p['cd' + n] > 0 || !can || !ground && !X.air) return false; p['cd' + n] = p.ch.cd[n - 1] * cd; S.start(p, c + n); X.go?.(S, p, 0); return true;
}
// fire(S, p, A, id, i, q) ra đòn, move(S, p, A, c) đi lại trong lúc ra chiêu; c: { go, tx, tz, d, sees, I, dt, q }
// Tầm bấm được Tứ Ảnh Trái Sét: đối thủ đứng gần, không lệch tầng, không bị vật cản che
export const beside = (S, p) => { const q = S.foe(p); return q.hp > 0 && S.to(p, q)[2] < (p.beast > 0 ? 5.4 : E.nigh) && dy(p, q) < 2.6 && S.clear(p, q); };
export const EIGHT = {
  blue: {
    u1(S, p, A, can) { const l = mine(S, p, 'log')[0]; if (!l || p.cd1 <= 0) return; if (!can) return false; S.start(p, 'blue1b'); return true; },
    u2(S, p, A, can) { if (p.cd2 > 0 || !can || p.y > p.gy || beside(S, p)) return; p.bufT = 0; S.emit('nigh', { p: p.i }); return false; }, // không có ai ở gần thì không ra chiêu, không tốn hồi chiêu
    fire(S, p, A, id, i, q) {
      if (id === 'blue1') {
        if (i) { S.fan(p, A.g, 'bomb', 19, 1, 62, 44); return; } const s = dir(S, p), [x, z] = S.to(p, q), k = S.rnd() < .5 ? 1 : -1, [a, b] = s || [-z * k * .92 - x * .39, x * k * .92 - z * .39], ox = p.x, oz = p.z, oy = p.gy; for (const m of mine(S, p, 'log')) m.dead = 1;
        S.blinkTo(p, { x: p.x + a * 4, z: p.z + b * 4, y: p.y }, p, 'poof'); p.inv = mx(p.inv, .3); S.mini(p, 'log', ox, oz, oy);
      } else if (id === 'blue1b') { const m = mine(S, p, 'log')[0]; if (!m) return; m.k = 'twin'; m.t = 0; m.s = 0; m.c = .15; S.emit('puff', { p: p.i, x: m.x, y: m.y, z: m.z, n: m.n, up: 1 }); }
      else if (id === 'blue2') {
        if (!i) { S.emit('trio', { p: p.i, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz }); return; }
        // Bốn bóng đá bốn cú, mỗi cú một cao; từ cú thứ ba người thật lên đợi sẵn trên đỉnh, gom trái sét, ấn vào người đối thủ rồi cùng rơi xuống đất nổ tung
        if (i < 5) { const [x, z, d] = S.to(p, q); if (i === 1) { if (d < (A.g ? 5 : 4.4) && dy(p, q) < 2.6 && S.clear(p, q)) A.m = S.hit(p, q, { dmg: A.g ? 32 : 24, kb: .2, vy: 8.6, stop: .05, nx: x, nz: z }) > 0; if (!A.m) { S.start(p, 'blue2x', false); return; } } else if (q.stun > 0) S.hit(p, q, { dmg: A.g ? 23 : 18, kb: .1, vy: [0, 0, 9, 9.8, 10.8][i], stop: .035, nx: p.fx, nz: p.fz }); S.emit('kick', { p: p.i, i, x: q.x, y: q.y + 1, z: q.z }); if (i === 3 && q.hp > 0 && p.act === A) { A.fl = A.up = 1; p.x = q.x - p.fx * .5; p.z = q.z - p.fz * .5; p.y = q.gy + E.top; p.vx = p.vy = p.vz = 0; S.keep(p); S.emit('above', { p: p.i, x: p.x, y: p.y, z: p.z }); } return; }
        if (!A.up) return; if (i === 5) { A.fl = 0; A.dn = q.stun > 0 && q.hp > 0 && !giant(q) && S.to(p, q)[2] < 2.4 ? 1 : 0; p.vy = -24; S.emit('orb8', { p: p.i, x: q.x, y: q.y + .8, z: q.z }); if (A.dn) S.hit(p, q, { dmg: A.g ? 44 : 35, kb: 0, vy: 1, stop: .1, nx: p.fx, nz: p.fz }); return; }
        A.dn = 0; p.y = p.gy; p.vy = 0; S.emit('azure', { p: p.i, x: q.x, y: q.y + .8, z: q.z }); if (S.to(p, q)[2] < 2.4) S.hit(p, q, { dmg: A.g ? 66 : 52, kb: 1.6, vy: 3.4, stop: .17, big: 1, nx: p.fx, nz: p.fz });
      } else if (id === 'blue3') { // hai mươi bóng vây hai vòng quanh đối thủ, người thật lẫn vào giữa
        for (const m of mine(S, p, 'dup')) m.dead = 1; const n = E.dups + 1, me = S.rnd() * n | 0, C = { x: q.x, z: q.z, y: q.gy }, oy = q.gy; let c = 1, s = 0; for (let j = 0; j < n; j++) { const r = (j % 2 ? 5 : 3.3) + S.rnd() * .9, f = S.so.length ? S.ray({ x: C.x, y: oy + 1, z: C.z }, { x: C.x + c * r, y: oy + 1, z: C.z + s * r }, .2) : 1, x = C.x + c * r * f, z = C.z + s * r * f; if (j === me) { S.emit('blink', { p: p.i, x: p.x, y: p.y, z: p.z }); p.x = x; p.z = z; p.y = oy; S.keep(p); p.gy = S.so.length ? S.floor(p.x, p.z, oy + .5) : 0; p.y = p.gy; S.look(p); } else { const m = S.mini(p, 'dup', x, z, oy); m.ox = c; m.oz = s; m.r = r; m.w = S.rnd() < .5 ? 1 : -1; m.c = .6 + S.rnd() * .7; } const t = c * .9555728057861407 - s * .2947551744109042; s = s * .9555728057861407 + c * .2947551744109042; c = t; } p.dq = .35; p.inv = .5; S.emit('dozen', { p: p.i, x: q.x, y: q.gy, z: q.z });
      }
    },
    move(S, p, A, c) {
      const q = c.q; if (A.id === 'blue2' && A.t < .31) { if (c.sees && c.d < 9) { p.fx = c.tx; p.fz = c.tz; } c.go(c.d > 1.3 ? 13 : 0); } else c.go(0);
      if (A.fl) { p.vy = 0; if (q.stun > 0 && q.hp > 0 && !giant(q)) { q.stun = mx(q.stun, .4); q.x += (p.x + p.fx * .45 - q.x) * .16; q.z += (p.z + p.fz * .45 - q.z) * .16; if (A.i > 3) { q.y += (p.y - 2.2 - q.y) * .14; q.vy = 0; } } } // treo đối thủ ngay dưới tay cho kịp thấy cú nện
      if (A.dn && q.hp > 0) { q.stun = mx(q.stun, .4); q.vx = q.vy = q.vz = 0; q.x += (p.x + p.fx * .5 - q.x) * .3; q.z += (p.z + p.fz * .5 - q.z) * .3; q.y = mx(q.gy + .14, mn(q.y, p.y - 1.1)); S.keep(q); } // dính vào trái sét, cùng rơi xuống
    },
  },
  teo: {
    u2(S, p, A, can) { if (A?.id === 'teo2' ? A.t > .2 : p.t2 > 0 && can) { if (p.pun > 0) return false; p.t2 = 0; p.pun = 5; S.emit('pump', { p: p.i, x: p.x, y: p.y, z: p.z }); return true; } },
    fire(S, p, A, id, i, q) {
      if (id === 'teo1') { const k = S.melee(p, { dmg: A.g ? 112 : 92, kb: 7, stun: .5, stop: .1, big: 1 }, A.g ? 2.8 : 2.4); S.emit('fist', { p: p.i, x: p.x + p.fx, y: p.y + 1.2, z: p.z + p.fz }); if (k) p.t1 = 1; else if (p.act === A) slip(S, p); }
      else if (id === 'teo1b') { const k = S.melee(p, { dmg: A.g ? 100 : 82, kb: .8, vy: 9.4, stop: .12, big: 1 }, A.g ? 2.7 : 2.2, -1, 2); S.emit('fist', { p: p.i, x: p.x + p.fx, y: p.y + 1.5, z: p.z + p.fz, up: 1 }); if (!k && p.act === A) slip(S, p); }
      else if (id === 'teo2') { if (A.g) { S.emit('bump', { p: p.i, x: p.x, y: p.y + 1, z: p.z, near: 1, g: 1 }); S.near(p, p, 3, { dmg: 72, kb: 7, vy: 4, stop: .1, big: 1 }); } } // hoá thú: ngáp xong gầm một tiếng bật tung xung quanh
      else if (id === 'teo3') { const [x, z, d] = S.to(p, q), on = d < 7.5 && x * p.fx + z * p.fz > (d < 1.6 ? .2 : .86) && dy(p, q) < 2.8 && (!S.so.length || d < 1.4 || S.clear(p, q)); S.emit('onep', { p: p.i, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz, tx: q.x, ty: q.y, tz: q.z, hit: on ? 1 : 0 }); const k = on ? S.hit(p, q, { ult: 1, dmg: 318, sc: 1, kb: 17, vy: 8.5, big: 1, stop: .3, nx: p.fx, nz: p.fz }) : 0; if (k) A.hit = 1; else { S.emit('dodge', { p: q.i, x: q.x, y: 1.2, z: q.z }); if (p.act === A) { p.inv = 0; slip(S, p); } } }
    },
    move(S, p, A, c) { const t = ACTS[A.id].h[0]; if (A.id === 'teo3') { if (A.t < .72) S.look(p); c.go(0); } else if (/^teo1b?$/.test(A.id) && A.t < t) { if (c.sees && c.d < 5) { p.fx = c.tx; p.fz = c.tz; } c.go(c.sees && c.d > 1.3 && c.d < 5 ? (A.id === 'teo1b' ? 13 : 10) : A.id === 'teo1b' ? 0 : 5); } else c.go(0); },
  },
  roi: {
    air: 1, go(S, p, b) { heat(S, p); if (/^roi2/.test(p.act.id)) { const s = dir(S, p); if (s) { p.fx = s[0]; p.fz = s[1]; } if (!b) p.t2 = .95; p.inv = mx(p.inv, .1); S.emit('jet', { p: p.i, x: p.x, y: p.y, z: p.z, fx: p.fx, fz: p.fz }); } },
    fire(S, p, A, id, i, q) {
      if (/^roi1/.test(id)) { const b = id === 'roi1b'; S.fan(p, A.g, 'steam', 20, .75, b ? 58 : 52, 38); if (!b) p.t1 = 1.1; S.emit('puffh', { p: p.i, x: p.x + p.fx * .8, y: p.y + 1.2, z: p.z + p.fz * .8, fx: p.fx, fz: p.fz }); }
      else if (id === 'roi3') { if (!i) { A.v = p.hp < p.max * E.low ? 1 : 0; if (A.v) p.hp = mx(1, p.hp - p.max * E.cost); } S.emit('valve', { p: p.i, i, v: A.v, x: q.x, y: q.y, z: q.z }); S.big(p, q, i, 5, { dmg: (i < 5 ? 33 : 112) * (A.v ? E.van : 1), vy: i < 5 ? 1.5 : 7.5, burn: .6 }, { kb: 8 }); }
    },
    move(S, p, A, c) { if (/^roi2/.test(A.id)) { c.go(A.t < .24 ? (A.g ? 25 : 21) : 4); p.vy = A.t < .24 ? 0 : p.vy; if (!A.m && A.t < .28 && c.d < 1.35 && dy(p, c.q) < 1.5) { A.m = 1; const k = S.hit(p, c.q, { dmg: A.g ? 74 : 54, kb: 6, vy: 4.8, stop: .08, big: 1, nx: p.fx, nz: p.fz }); if (k && p.act === A) A.hit = k; } } else c.go(0); },
  },
  muc: {
    u1(S, p, A, can) { const q = S.foe(p); if (!(q.mk > 0) || !S.sees(p) || S.to(p, q)[2] > 13) return; if (!can) return false; S.start(p, 'muc1b'); p.inv = mx(p.inv, .2); return true; },
    fire(S, p, A, id, i, q) {
      if (id === 'muc1') S.fan(p, A.g, 'ink', 23, .72, 46, 32);
      else if (id === 'muc1b') { S.emit('stroke', { p: p.i, x: p.x + p.fx, y: p.y + 1.1, z: p.z + p.fz, v: 1 }); S.melee(p, { dmg: A.g ? 124 : 104, kb: 2, vy: 4.4, stop: .12, big: 1 }, 2.5, -1.8, 2.2, -1); q.mk = 0; }
      else if (id === 'muc2') { const on = q.mk > 0; S.emit('stroke', { p: p.i, x: p.x + p.fx * 1.2, y: p.y + 1.1, z: p.z + p.fz * 1.2, v: 0, g: A.g || 0 }); S.melee(p, { dmg: (A.g ? 96 : 76) + (on ? 26 : 0), kb: on ? .2 : 2.6, stun: on ? .9 : .4, stop: on ? .14 : .07, big: on ? 1 : 0 }, A.g ? 3.4 : 2.7, -1, 1.8, -.1); p.t2 = .9; }
      else if (id === 'muc3') { if (!i) { S.big(p, q, 0, 9, { dmg: 42, vy: 0, stun: 1.6, stop: .16, hold: 1 }); S.emit('cut', { p: p.i, x: q.x, y: q.y, z: q.z, hit: A.hit ? 1 : 0 }); } else { S.big(p, q, 1, 1, { dmg: 270, stop: .3 }, { kb: 8, vy: 9 }); if (A.hit) S.emit('glyph', { p: p.i, x: q.x, y: q.y, z: q.z }); } }
    },
    move(S, p, A, c) { if (A.id === 'muc1b' && A.t < .16) { p.fx = c.tx; p.fz = c.tz; p.inv = mx(p.inv, .05); c.go(c.d > 1.2 ? mn(70, (c.d - 1.1) / mx(STEP, .16 - A.t)) : 0); if (dy(p, c.q) > .3) p.vy = (c.q.y - p.y) / mx(STEP, .16 - A.t); } else if (A.id === 'muc2' && A.t < .16) c.go(c.sees && c.d > 1.5 && c.d < 4.6 ? 9 : 0); else if (A.id === 'muc2b') { c.go(A.t < .23 ? -13 : -2); p.inv = mx(p.inv, A.t < .18 ? .03 : 0); } else c.go(0); },
  },
  cu: {
    u1(S, p, A, can) { if (!p.top && !S.shots.some(s => s.k === 'top' && s.o === p.i && !s.back)) return; if (!can) return false; S.start(p, 'cu1b'); return true; },
    fire(S, p, A, id, i, q) {
      if (id === 'cu1') { S.look(p); S.shoot(p, 'top', 15, 2.4, A.g ? 62 : 48, .55); const s = S.shots[S.shots.length - 1]; s.vy = 0; s.b = 0; s.g = A.g || 0; s.hid = p.in.up ? 1 : 0; S.emit('spinup', { p: p.i, x: s.x, y: s.y, z: s.z, hid: s.hid }); }
      else if (id === 'cu1b') { const f = S.shots.find(s => s.k === 'top' && s.o === p.i && !s.back), m = p.top || f; if (!m) return; p.top = null; if (f) { f.life = 0; f.gone = 1; } const [x, z] = S.to(m, p); S.shots.push({ k: 'top', o: p.i, x: m.x, y: f && m === f ? f.y : m.y + .55, z: m.z, nx: x, nz: z, vy: 0, sp: 21, life: 1.6, dmg: A.g ? 54 : 42, n: Math.round(S.t * 60) + .5, back: 1, b: 0, g: A.g || 0, hid: 0 }); }
      else if (id === 'cu2') { const f = S.shots.find(s => s.k === 'top' && s.o === p.i), t = p.top || f && { x: f.x, y: mx(0, f.y - .55), z: f.z }; let m = t; if (!m) { const s = dir(S, p) || [p.fx, p.fz], l = 6 * (S.so.length ? S.ray({ x: p.x, y: p.y + 1, z: p.z }, { x: p.x + s[0] * 6, y: p.y + 1, z: p.z + s[1] * 6 }, .3) : 1); m = { x: p.x + s[0] * l, y: p.y, z: p.z + s[1] * l }; } const [x, z, l] = S.to(p, m); if (l > .3) { p.fx = x; p.fz = z; } p.zip = { x: m.x, y: m.y, z: m.z, t: .55, me: 1 }; if (f) { f.life = 0; f.gone = 1; } p.top = null; p.t2 = 1.2; S.emit('reel', { p: p.i, x: p.x, y: p.y, z: p.z, tx: m.x, ty: m.y, tz: m.z }); }
      else if (id === 'cu2b') { S.emit('whip', { p: p.i, x: p.x, y: p.y + 1.1, z: p.z, fx: p.fx, fz: p.fz }); S.melee(p, { dmg: A.g ? 62 : 48, kb: .4, stun: .42, slow: 1, stop: .06 }, A.g ? 4.6 : 3.8, -1.2, 2, .1); }
      else if (id === 'cu3') { if (!i) { S.emit('ride', { p: p.i, x: p.x, y: p.y, z: p.z }); return; } S.emit('burst', { p: p.i, x: p.x, y: p.y, z: p.z }); q.air = 0; const k = S.near(p, p, 4.4, { ult: 1, dmg: 122, kb: 3, vy: 11, big: 1, stop: .18 }); if (!k) S.emit('dodge', { p: q.i, x: q.x, y: 1.2, z: q.z }); p.inv = .1; }
    },
    move(S, p, A, c) {
      if (A.id === 'cu2') { c.go(0); if (!A.m && A.i && c.d < 1.5 && dy(p, c.q) < 1.6) { A.m = 1; const k = S.hit(p, c.q, { dmg: A.g ? 74 : 56, kb: .5, vy: 8.6, stop: .09, big: 1, nx: p.fx, nz: p.fz }); if (k && p.act === A) A.hit = k; } }
      else if (A.id === 'cu3' && A.t > .1 && A.t < 3.2) { p.inv = mx(p.inv, .1); const s = dir(S, p) || (c.sees ? [c.tx, c.tz] : [p.fx, p.fz]); p.vx += (s[0] * 10 - p.vx) * .07; p.vz += (s[1] * 10 - p.vz) * .07; const l = sq(p.vx * p.vx + p.vz * p.vz); if (l > .5) { p.fx = p.vx / l; p.fz = p.vz / l; } A.c = (A.c || 0) - c.dt; if (A.c <= 0 && c.d < 2 && dy(p, c.q) < 2.4) { A.c = .3; S.hit(p, c.q, { ult: 1, dmg: 28, kb: 1.4, vy: 3, stop: .03, big: 0 }); } } else c.go(0);
    },
  },
  khe: {
    u2(S, p, A) { if (A?.id === 'khe2') { if (A.t < .15) return false; firm(S, p); return true; } },
    fire(S, p, A, id, i, q) {
      if (id === 'khe1') {
        const r = A.g ? 1.75 : 1.3; if (!i) { const on = S.sees(p) && S.to(p, q)[2] < 13, m = on ? { x: q.x, y: q.gy, z: q.z } : { x: p.x + p.fx * 4, y: p.gy, z: p.z + p.fz * 4 }; if (!on) { S.keep(m); if (S.so.length) m.y = S.floor(m.x, m.z, p.y + .4); } A.q = [m.x, m.y, m.z]; S.emit('gate', { p: p.i, x: m.x, y: m.y, z: m.z, r }); return; }
        const m = { x: A.q[0], y: A.q[1], z: A.q[2] }; if (S.to(m, q)[2] < r && q.y - m.y < 1.7 && m.y - q.y < .8) { const k = S.hit(p, q, { dmg: A.g ? 66 : 50, kb: 0, stun: .85, stop: .07, hold: 1, from: m }); if (k > 0 && q.hp > 0 && !giant(q)) { S.blinkTo(q, { x: p.x + p.fx * 1.35, y: p.y, z: p.z + p.fz * 1.35 }, p, 'spill'); q.stun = mx(q.stun, .7); p.t1 = 1.2; } }
      } else if (id === 'khe1b') { S.emit('oar', { p: p.i, x: p.x + p.fx * 1.2, y: p.y, z: p.z + p.fz * 1.2 }); S.melee(p, { dmg: A.g ? 94 : 76, kb: 10, vy: 4.4, stop: .13, big: 1 }, A.g ? 3.4 : 2.8, -1.2, 2, 0); }
      else if (id === 'khe3') { const k = S.hit(p, q, { ult: 1, dmg: 38, kb: 0, stun: .9, stop: .12, hold: 1 }); if (!k) S.emit('dodge', { p: q.i, x: q.x, y: 1.2, z: q.z }); else { A.hit = 1; if (q.hp > 0) cross(S, p, q); } }
    },
    move(S, p, A, c) { if (A.id !== 'khe2') { c.go(0); return; } p.inv = mx(p.inv, .05); const v = p.ch.run * 1.15 * (1 + p.st.spd / 100), s = c.I, l = sq(s.x * s.x + s.z * s.z); p.vx += (s.x * v - p.vx) * .3; p.vz += (s.z * v - p.vz) * .3; if (l > .15) { p.fx = s.x / l; p.fz = s.z / l; } if (A.t >= ACTS.khe2.d - .02) firm(S, p); },
  },
  can: {
    fire(S, p, A, id, i, q) {
      const [x, z, d] = S.to(p, q);
      if (id === 'can1') { const on = S.sees(p) && d < (A.g ? 10 : 8.5) && x * p.fx + z * p.fz > .5 && dy(p, q) < 4; S.emit('pull', { p: p.i, x: p.x, y: p.y + 1.1, z: p.z, tx: on ? q.x : p.x + p.fx * 7, ty: on ? q.y + 1 : p.y + 1.1, tz: on ? q.z : p.z + p.fz * 7, hit: on ? 1 : 0 }); if (on) { const k = S.hit(p, q, { dmg: A.g ? 66 : 54, kb: 0, stun: .8, stop: .07 }); if (k > 0) { if (q.hp > 0 && d > 1.9 && !giant(q)) q.zip = { x: p.x + p.fx * 1.6, y: p.y, z: p.z + p.fz * 1.6, t: .45, v: 1 }; p.t1 = 1.5; } else if (k < 0) p.t1 = .8; } }
      else if (id === 'can1b') { S.emit('repel', { p: p.i, x: p.x, y: p.y + 1, z: p.z }); for (const s of S.shots) if (s.o !== p.i && s.life > 0 && S.to(p, s)[2] < 5.5) { s.o = p.i; s.nx = -s.nx; s.nz = -s.nz; s.vy = 0; s.done = 0; s.r = 0; s.back = 0; s.life = mx(s.life, .8); } const k = S.near(p, p, A.g ? 5 : 4.1, { dmg: A.g ? 92 : 74, kb: 15, vy: 3, stun: .8, stop: .1, big: 1 }); if (k > 0) q.wl = .9; }
      else if (id === 'can2') { S.zones = S.zones.filter(e => e.k !== 'grav' || e.o !== p.i); const on = S.sees(p) && d < 9, m = on ? { x: q.x, y: q.gy, z: q.z } : { x: p.x + p.fx * 4, y: p.gy, z: p.z + p.fz * 4 }; S.keep(m); if (!on && S.so.length) m.y = S.floor(m.x, m.z, p.y + .4); S.zones.push({ k: 'grav', o: p.i, x: m.x, y: m.y, z: m.z, r: A.g ? 3.5 : 2.8, t: 3, n: Math.round(S.t * 60) }); p.t2 = 3; if (A.g && S.to(m, q)[2] < 3.5 && q.y - m.y < 2) S.hit(p, q, { dmg: 58, kb: 0, stun: .6, stop: .09, hold: 1, from: m }); /* hoá thú: vùng nặng sập xuống là ép luôn một cái */ }
      else if (id === 'can2b') { const e = S.zones.find(e => e.k === 'grav' && e.o === p.i); if (!e) return; e.t = 0; S.emit('crush', { p: p.i, x: e.x, y: e.y, z: e.z, r: e.r }); if (S.to(e, q)[2] < e.r + .3 && q.y - e.y < 3.4 && e.y - q.y < 1) S.hit(p, q, { dmg: A.g ? 122 : 100, kb: .6, vy: q.y > q.gy + .3 ? -14 : 5, stop: .14, big: 1, from: { x: e.x, z: e.z } }); }
      else if (id === 'can3') { S.emit('verdict', { p: p.i, i, x: q.x, y: q.gy, z: q.z }); S.big(p, q, i, 4, { dmg: i < 4 ? 46 : 168, vy: i < 3 ? 3 : i === 3 ? 5 : -16, stop: i < 4 ? .06 : .24 }, { kb: 1, vy: -16 }); }
    },
    move(S, p, A, c) { c.go(0); },
  },
  gai: {
    fire(S, p, A, id, i, q) {
      if (id === 'gai1b') { S.emit('stomp', { p: p.i, x: p.x, y: p.y, z: p.z }); S.near(p, p, A.g ? 3.5 : 2.8, { dmg: A.g ? 130 : 110, kb: 1, vy: 9, stop: .12, big: 1 }); }
      else if (id === 'gai2') { p.spk = E.spk; p.abs = 0; p.t2 = E.spk; S.emit('bristle', { p: p.i, x: p.x, y: p.y, z: p.z }); if (A.g) S.near(p, p, 3.2, { dmg: 74, kb: 6, vy: 3, stop: .08 }); }
      else if (id === 'gai2b') { const v = mn(E.max, 34 + p.abs * .9); p.spk = p.abs = 0; S.emit('quill', { p: p.i, x: p.x, y: p.y + 1, z: p.z, v }); S.near(p, p, A.g ? 4.8 : 3.9, { dmg: v, sc: 1, kb: 4, vy: 4.6, stop: .12, big: 1 }); }
      else if (id === 'gai3') { if (!i) { A.fl = 1; A.c = [p.x, p.z]; S.emit('mitup', { p: p.i, x: p.x, y: p.y, z: p.z }); return; } A.fl = 0; p.y = p.gy; p.vx = p.vy = p.vz = 0; S.emit('mitdown', { p: p.i, x: p.x, y: p.y, z: p.z }); const k = S.near(p, p, 3.5, { ult: 1, dmg: 480, sc: 1, kb: 9, vy: 9, big: 1, stop: .26 }); if (k) A.hit = 1; else S.emit('dodge', { p: q.i, x: q.x, y: 1.2, z: q.z }); p.inv = .2; }
    },
    move(S, p, A, c) {
      if (A.id === 'gai1') { if (A.t < .1 && c.sees && c.d < 8) { p.fx = c.tx; p.fz = c.tz; } if (A.t > .3 && p.t1 <= 0) p.t1 = 1; c.go(A.t < .08 || A.m || A.t > .42 ? 0 : A.g ? 18 : 15.5); if (!A.m && A.t > .08 && A.t < .46 && c.d < 1.45 && dy(p, c.q) < 1.5) { const k = S.hit(p, c.q, { dmg: A.g ? 140 : 120, kb: 5.5, stun: .55, slow: 1, stop: .1, big: 1, nx: p.fx, nz: p.fz }); if (k) { A.m = 1; p.t1 = 1; if (p.act === A) A.hit = k; } } }
      else if (A.id === 'gai3' && A.fl) { const h0 = ACTS.gai3.h, k = (A.t - h0[0]) / (h0[1] - h0[0]); c.go(0); p.vy = 0; if (A.t < 1.02 && c.sees) { p.x += (c.q.x - p.x) * .12; p.z += (c.q.z - p.z) * .12; } p.y = p.gy + 30 * k * (1 - k) + .02; } else c.go(0);
    },
  },
};
Object.assign(EIGHT, NINE);
// Khe hiện lại: nửa giây sau đó chịu thêm sát thương
function firm(S, p) { const g = p.act?.g; p.act = null; p.inv = 0; p.raw = E.raw; S.emit('firm', { p: p.i, x: p.x, y: p.y, z: p.z, g: g ? 1 : 0 }); if (g) S.near(p, p, 2.8, { dmg: 66, kb: 6, vy: 4.4, stop: .1, big: 1 }); /* hoá thú: hiện ra kèm một vòng nước hất văng */ }
// ---------- Bến Bên Kia ----------
export function realm(S) { S.map = S.rl ? SEA : S.base; S.so = S.map.solid || []; }
function cross(S, p, q) { S.rl = { o: p.i, t: E.sea, b: 0, a: [p.x, p.y, p.z, p.fx, p.fz] }; S.shots = []; S.zones = []; S.minis = []; realm(S); [p, q].forEach((e, i) => { Object.assign(e, { x: 0, z: i ? -1.7 : 1.7, y: 0, gy: 0, vx: 0, vy: 0, vz: 0, fx: 0, fz: i ? 1 : -1, act: null, zip: null, cl: 0, top: null, blade: null, mirror: null, down: 0, air: 0, stun: .3, inv: .3 }); }); S.emit('sea', { p: p.i, x: 0, y: 0, z: 0 }); }
export function sail(S, dt) { // đếm giờ trong bến; hết giờ thì đò khổng lồ lao qua, cả hai về sân cũ
  const L = S.rl; if (S.phase !== 'fight') return; L.t -= dt; const p = S.p[L.o], q = S.foe(p); if (!L.b && L.t < .75) { L.b = 1; S.emit('boat', { p: p.i, x: q.x, y: 0, z: q.z }); } if (L.t > 0) return;
  const [x, y, z, fx, fz] = L.a; S.rl = null; realm(S); S.shots = []; S.zones = []; S.minis = []; Object.assign(p, { x, y, z, gy: y, vx: 0, vy: 0, vz: 0, fx, fz, act: null, inv: .4, stun: 0, down: 0, air: 0 }); const m = { x: x + fx * 1.9, y, z: z + fz * 1.9 }, k = S.so.length ? S.ray({ x, y: y + 1, z }, { x: m.x, y: y + 1, z: m.z }, .3) : 1; Object.assign(q, { x: x + fx * 1.9 * k, z: z + fz * 1.9 * k, y, vx: 0, vy: 0, vz: 0, act: null, inv: 0, down: 0, stun: 0, drm: 0, guard: false }); S.keep(q); q.gy = S.so.length ? S.floor(q.x, q.z, y + .4) : 0; q.y = mx(q.y, q.gy); S.emit('port', { p: p.i, x: q.x, y: q.y, z: q.z }); S.hit(p, q, { ult: 1, dmg: 176, sc: .95, kb: 8, vy: 8.5, big: 1, stop: .26, nx: fx, nz: fz });
}
// ---------- Bóng của Multi Blue ----------
function call(S, p, dt) { if (p.dq <= 0) return; const l = mine(S, p, 'dup'); if (!l.length) { p.dq = 0; return; } if (S.phase !== 'fight' || (p.dq -= dt) > 0) return; const m = l.find(e => !e.s); if (!m) { p.dq = 0; return; } p.dq = E.gap; m.s = STEP; m.l = l.filter(e => !e.s).length ? 0 : 1; }
export function mini8(S, m, dt) {
  const p = S.p[m.o], q = S.foe(p), [x, z, d] = S.to(m, q); m.t += dt; if (p.hp <= 0 || S.phase !== 'fight') m.dead = 1; const run = (vx, vz) => { m.x += vx * dt; m.z += vz * dt; S.keep(m); if (S.so.length) m.y = d < 3.5 && q.y > m.y && m.k !== 'dup' ? mn(q.y, m.y + 9 * dt) : S.floor(m.x, m.z, m.y); };
  if (m.k === 'log') { if (m.t > E.log) m.dead = 1; }
  else if (m.k === 'doll') { if (m.t > DIM.doll) m.dead = 1; if (m.dead) m.old = 1; }
  else if (m.k === 'twin') { if (m.t > E.twin) m.dead = 1; else { m.fx = x; m.fz = z; if (m.s > 0) { m.s += dt; if (!m.h && m.s > .12) { m.h = 1; if (d < 1.8 && dy(m, q) < 1.9) S.hit(p, q, { cl: 1, dmg: 22, kb: .7, stun: .34, stop: .03, from: { x: m.x, z: m.z } }); } if (m.s > .36) { m.s = 0; m.h = 0; m.c = .32; } } else if (d > 1.2) run(x * 7.6, z * 7.6); else if ((m.c -= dt) <= 0) m.s = STEP; } }
  else if (m.k === 'dup') {
    if (m.t > 9) m.dead = 1; m.fx = x; m.fz = z;
    if (!m.s) { const e = (((m.t * m.c + m.r) % 1.7) < .5 ? 0 : 1.1) * m.w * dt, a = m.ox - m.oz * e, b = m.oz + m.ox * e, l = sq(a * a + b * b) || 1; m.ox = a / l; m.oz = b / l; const gx = q.x + m.ox * m.r - m.x, gz = q.z + m.oz * m.r - m.z, g = sq(gx * gx + gz * gz); if (g > .15) { const v = mn(6.4, g * 5) / g; run(gx * v, gz * v); if (g > .8) { m.fx = gx / g; m.fz = gz / g; } } }
    else { m.s += dt; if (!m.h) { if (d > 1.1) { run(x * 14, z * 14); if (dy(m, q) < 4 && q.y > m.y + .3) m.y = q.y; } else { m.h = 1; m.s = 1; S.hit(p, q, m.l ? { cl: 1, dmg: 46, kb: 5, vy: 7, big: 1, stop: .13, from: { x: m.x - x, z: m.z - z } } : { cl: 1, dmg: 8, sc: .95, kb: .3, stun: .17, stop: .015, from: { x: m.x - x, z: m.z - z } }); } if (m.s > .95 && !m.h) m.dead = 1; } else if (m.s > 1.16) m.dead = 1; }
  }
  if (m.dead) S.emit('puff', { p: m.o, x: m.x, y: m.y, z: m.z, n: m.n });
}
// ---------- Đạn ----------
export const HIT8 = { bomb: { kb: 2.4, stun: .5, stop: .1, slow: 1.3, burn: 1.2, big: 1 }, steam: { kb: 4.2, stun: .42, stop: .05, burn: .9 }, ink: { kb: .6, stun: .5, stop: .05 }, top: { kb: .5, stun: .62, stop: .06 }, ...HIT9 };
// Con quay: đụng tường thì nảy; đang về thì đuổi theo tay chủ
export function spin(S, s, o, dt) { if (s.back) { const [x, z, d] = S.to(s, o); s.nx = x; s.nz = z; s.y += (o.y + .9 - s.y) * .15; if (d < .8) { s.life = 0; s.gone = 1; } return; } const m = { x: s.x, y: mx(0, s.y - .5), z: s.z }, w = S.keep(m); if (!w) { const f = S.so.length ? S.floor(s.x, s.z, s.y) : 0; s.y += (f + .55 - s.y) * mn(1, dt * 8); return; } const v = s.nx * w[0] + s.nz * w[1]; s.x = m.x; s.z = m.z; if (v >= 0) return; s.nx -= 2 * v * w[0]; s.nz -= 2 * v * w[1]; if (S.sees(o)) { const [x, z] = S.to(s, S.foe(o)); if (x * w[0] + z * w[1] > .05) { s.nx = s.nx * .5 + x * .5; s.nz = s.nz * .5 + z * .5; } } const l = sq(s.nx * s.nx + s.nz * s.nz) || 1; s.nx /= l; s.nz /= l; s.done = 0; s.b++; S.emit('bounce', { x: s.x, y: s.y, z: s.z }); if (s.b > 2) s.life = 0; else s.life = mx(s.life, 1.8); }
// Sau khi đạn trúng (r > 0) hoặc hết đường bay
export function landed(S, s, o, q, r) { landed9(S, s, o, q, r); if (r > 0 && s.k === 'ink') q.mk = E.mark; if (r > 0 && s.k === 'bomb') q.blu = .9; }
export function spent(S, s, o, q) {
  if (s.k === 'bomb') { let k = s.done; if (!k) { k = S.near(o, s, 1.8, { dmg: s.dmg * .6, kb: 1.8, stun: .4, slow: 1, burn: .8, stop: .06 }) > 0; if (k) q.blu = .9; } S.emit('bomb', { p: s.o, x: s.x, y: s.y, z: s.z, n: s.n, hit: k ? 1 : 0 }); }
  else if (s.k === 'top' && !s.gone && !s.back && o.ch.id === 'cu') { const m = { x: s.x, y: mx(0, s.y - .55), z: s.z, t: 4.5, g: s.g, hid: s.hid }; S.keep(m); if (S.so.length) m.y = S.floor(m.x, m.z, m.y + .2); o.top = m; }
}
export const zone8 = (S, z, q, at, dt) => { if (z.k === 'honey' || z.k === 'gale') return zone9(S, z, S.p[z.o], q, dt); if (z.k !== 'grav' || !at(q) || q.pas.wind) return; q.slow = mx(q.slow, .15); q.hv = .12; if (q.y > q.gy && q.vy > -14) q.vy -= 26 * dt; };

// ---------- Máy đánh ----------
// Trả về true nếu đã ra lệnh. b: bot, x: { q, real, d, hit, go, L, r }
export function urge(b, S, p, x) { // các lúc nên bấm lần hai, hoặc đang dở chiêu
  const { real: q, d, hit, go, L, r } = x, c = p.ch.id, A = p.act, k = [.3, .6, .9][L]; if (!EIGHT[c]) return false; if (NINE[c]) return urge9(S, p, x);
  if (A?.id === 'khe2') { go(d > 2.4 ? 1 : -.3, .8); if (A.m && r() < .5 || d < 2 && !q.act && r() < .25) hit('s2'); return true; }
  if (A?.id === 'cu3') { go(1, 0); return true; }
  if (A?.id === 'teo2') { if (A.t > .25 && p.pun <= 0 && r() < k) hit('s2'); return true; }
  if (A) return false;
  if (c === 'blue' && S.minis.some(m => m.k === 'log' && m.o === p.i) && r() < k) { hit('s1'); return true; }
  if (c === 'teo' && p.t1 > 0 && d < 4 && r() < k) { hit('s1'); return true; }
  if (c === 'roi' && p.oh <= 0 && (p.t1 > 0 && d < 11 && p.ht.length < 3 && r() < k && (hit('s1'), 1) || p.t2 > 0 && p.ht.length < 3 && d < 5 && r() < k * .5 && (go(1, 0), hit('s2'), 1))) return true;
  if (c === 'muc' && (q.mk > 0 && d > 2.2 && d < 12 && r() < k && (hit('s1'), 1) || q.mk > 0 && d < 2.6 && p.cd2 <= 0 && r() < k && (hit('s2'), 1) || p.t2 > 0 && q.act && d < 2.4 && r() < k * .4 && (hit('s2'), 1))) return true;
  if (c === 'cu') { const t = p.top || S.shots.find(s => s.k === 'top' && s.o === p.i && !s.back); if (t && r() < k * .7) { const near = S.to(t, q)[2] < 3; if (near && d > 3.4 && p.cd2 <= 0) hit('s2'); else hit('s1'); return true; } if (p.t2 > 0 && d < 3.8 && r() < k) { hit('s2'); return true; } }
  if (c === 'khe' && p.t1 > 0 && d < 2.6 && r() < k) { hit('s1'); return true; }
  if (c === 'can' && (p.t1 > 0 && d < 3.6 && r() < k && (hit('s1'), 1) || p.t2 > 0 && S.zones.some(z => z.k === 'grav' && z.o === p.i && (z.t < .9 || q.y > q.gy + .4) && S.to(z, q)[2] < z.r) && r() < k && (hit('s2'), 1))) return true;
  if (c === 'gai' && (p.t1 > 0 && d < 2.6 && r() < k && (hit('s1'), 1) || p.t2 > 0 && p.spk > 0 && d < 3.6 && (p.abs > 90 || p.spk < .7) && r() < k && (hit('s2'), 1))) return true;
  return false;
}
export function reach(b, S, p, x) { // còn ở xa: chọn chiêu
  const { d, hit, go, r, L } = x, c = p.ch.id, a = p.cd1 <= 0, s = p.cd2 <= 0; if (p.oh > 0) { go(-.6, .8); return true; } if (NINE[c]) return reach9(S, p, x);
  if (c === 'blue') { if (a && d < 10 && r() < .32) hit('s1'); else if (s && d < 4.8 && beside(S, p) && r() < .34) hit('s2'); else return false; }
  else if (c === 'teo') { if (a && d < 3.6 && r() < .4) hit('s1'); else if (s && d < 4 && S.foe(p).act && r() < .3) hit('s2'); else return false; }
  else if (c === 'roi') { if (d < 5) go(-.3, .9); if (a && d < 12 && r() < .42) hit('s1'); else if (s && r() < .16 && p.ht.length < 3) hit('s2'); else return d < 5; }
  else if (c === 'muc') { if (a && d < 11 && r() < .4) hit('s1'); else if (s && d < 3.6 && r() < .3) hit('s2'); else return false; }
  else if (c === 'cu') { if (a && !p.top && d < 11 && r() < .4) { b.o.up = r() < .3 ? 1 : 0; b.t = .25; hit('s1'); } else if (s && d > 3 && d < 7 && r() < .22) hit('s2'); else return false; }
  else if (c === 'khe') { if (a && d < 12 && r() < .34) hit('s1'); else return false; }
  else if (c === 'can') { if (d < 3) go(-.3, .9); if (a && d < 8 && r() < .36) hit('s1'); else if (s && d < 8.5 && r() < .3) hit('s2'); else return d < 3; }
  else if (c === 'gai') { if (a && d < 5.6 && r() < .34) hit('s1'); else if (s && d < 3.6 && S.foe(p).act && r() < .3) hit('s2'); else return false; }
  return true;
}
// Chiêu của đối thủ cần né; trả về true nếu đang nguy
export const alarm = (q, d, p) => { const A = q.act; if (!A || p.act) return 0; if (A.id === 'khe1' && A.i === 1 && A.q) { const a = p.x - A.q[0], b = p.z - A.q[2]; return a * a + b * b < 2.4 ? 2 : 0; } if (A.id === 'teo3') return A.t > .66 && d < 8 ? 2 : 0; if (A.id === 'gai3') return A.t > 1.08 && d < 4 ? 2 : 0; if (A.id === 'cu3') return A.t > .1 && d < 4.5 ? 2 : 0; if (A.id === 'cuoc1r') return A.t > .08 && !A.m && d < 12 ? 2 : 0; return /^(teo1b?|blue2|muc1b|muc2|cu2b?|gai1b?|roi2b?|khe1b|can1b?|chai2b?|cuoc[12]|dim2b)$/.test(A.id) && d < 3.2 ? 1 : 0; };
