// Luật riêng của các ninja đợt bốn: Ong, thợ gác kèo ong; Chài, dân đánh lưới (2.6.0); Nặn, nghệ nhân tò he (2.7.0); Cước, võ sĩ đá cầu (2.8.0); Dimond, kim cương (2.10.0). eight.js gọi vào đây.
// Cùng quy tắc với sim.js: chỉ + - * / và căn bậc hai; trạng thái nằm trong p và S.zones để chụp lại và tua được.
import { ACTS, FORM } from './data.js';
const mx = Math.max, mn = Math.min, sq = Math.sqrt, dy = (p, q) => (q.y > p.y ? q.y - p.y : p.y - q.y), giant = q => q.form > 0 && q.ch.id === 'thach';
export const N = { bees: 8, gap: .5, sting: 17, wild: 21, honey: 12, cling: 4.4, shake: 1, sweet: 1.7, pot: .38, pool: 4.2, net: 1.8, tug: .3, wrap: 1.25, bull: 1.5, gal: 10, hop: .24, roo: 7, peck: 1, crow: 3, hold: 3, bleed: .05, fly: 32, pin: 1.1, wind: 5, blow: 5.4, wide: 1.45, far: 15, cut: .3, gash: 5 };
// sw: đàn ong còn bám đối thủ bao lâu; swn: đã chích mấy mũi; swc: nhịp chích; swd: đối thủ đang lướt; net: bị trùm lưới; bul: con trâu nặn đang chạy; roo: con gà nặn đứng canh; chg: Cước đang đổi màu; pn: bị Cước đá bay rồi ghim vào tường; gal: đứng trong luồng gió của Cước. Mỗi hiệp Cước chỉ cháy một lần (p.lone, sang hiệp mới thì có lại). gv, gn: loạt mảnh kim cương đang trúng và đã trúng mấy mảnh
export const fresh9 = () => ({ sw: 0, swn: 0, swc: 0, swd: 0, net: 0, bul: null, roo: null, chg: 0, pn: null, gal: 0, lone: 0, gv: 0, gn: 0 });
const pool = (S, p) => S.zones.find(z => z.k === 'honey' && z.o === p.i && z.t > 0), inside = (S, z, q) => z && !(z.a > 0) && S.to(z, q)[2] < z.r && q.y - z.y < 1.2 && z.y - q.y < 1;
export function tick9(S, p, dt) {
  if (p.gal > 0) p.gal = p.gal > dt ? p.gal - dt : 0; if (p.pn) pinned(S, p, dt); if (p.ch.id === 'cuoc') blaze(S, p, dt);
  if (p.bul) bull(S, p, S.foe(p), dt); if (p.roo) cock(S, p, S.foe(p), dt);
  if (p.net > 0) { p.net = p.net > dt ? p.net - dt : 0; if (p.down > 0 || p.hp <= 0) p.net = 0; } if (!(p.sw > 0)) return; const q = S.foe(p); if (S.phase !== 'fight' || q.hp <= 0 || S.rl) { p.sw = 0; return; }
  const run = q.act?.id === 'dash' ? 1 : 0; if (run && !p.swd) { p.sw -= N.shake; S.emit('shake', { p: q.i, x: q.x, y: q.y, z: q.z }); } p.swd = run; q.show = mx(q.show, .3); // lướt thì rũ bớt ong; bị ong bám thì không núp được
  p.sw -= dt; p.swc -= dt * (inside(S, pool(S, p), q) ? N.sweet : 1); if (p.swc <= 0 && p.sw > 0) { p.swc += N.gap; p.swn++; if (q.inv <= 0 && q.god <= 0) { const v = Math.round((p.beast > 0 ? N.wild : N.sting) * p.ch.dmg * (1 + p.st.atk / 100) * (1 - mn(.4, q.st.def / 100))); q.hp = mx(1, q.hp - v); q.calm = 0; S.gain(p, 1.2); S.emit('sting', { p: q.i, x: q.x, y: q.y + 1.2, z: q.z, d: v }); } if (p.swn >= N.bees) p.sw = 0; }
  if (p.sw <= 0) { p.sw = 0; S.emit('swarmout', { p: p.i, x: q.x, y: q.y + 1.2, z: q.z }); }
}
// Bị trùm lưới: chạy gần như không nổi; bấm Lướt hay Nhảy là giằng cho lưới lỏng nhanh hơn
const edge = q => { const l = q.x * q.x + q.z * q.z; if (l > 178) { const k = sq(178 / l); q.x *= k; q.z *= k; } }; // nhấc người sát mép sân thì vẫn ở trong ranh
export const crawl = p => (p.net > 0 ? .14 : 1) * (p.gal > 0 ? .01 : 1), tug = (S, p) => { if (!(p.net > 0)) return false; p.net = mx(0, p.net - N.tug); S.emit('tug', { p: p.i, x: p.x, y: p.y, z: p.z, off: p.net > 0 ? 0 : 1 }); return true; };
// Cước: ba giây đổi màu thì bất tử và đứng yên; cháy rồi thì mỗi giây mất 5% máu, hết mười giây mà chưa hạ được đối thủ là gục
function blaze(S, p, dt) {
  if (S.phase !== 'fight' || p.hp <= 0) { p.chg = 0; return; }
  if (p.chg > 0) {
    p.god = mx(p.god, .1); p.stun = p.down = p.air = p.block = p.burn = p.net = p.slow = p.vx = p.vz = 0; p.pn = p.zip = null; if (p.act?.id !== 'cuoc3') p.act = { id: 'cuoc3', t: N.hold - p.chg, i: ACTS.cuoc3.h.filter(h => h < N.hold - p.chg).length, hit: 0 };
    if ((p.chg -= dt) > 0) return; p.chg = p.god = 0; p.act = null; p.form = FORM.cuoc.t; p.cd1 = p.cd2 = 0; p.dashes = p.dm; S.emit('form', { p: p.i, x: p.x, y: p.y, z: p.z }); S.near(p, p, 2.6, { dmg: 6, kb: 9, vy: 3, big: 1, stop: .12 }); return;
  }
  if (p.form > 0) p.hp = mx(1, p.hp - p.max * N.bleed * dt);
}
export const cost9 = (S, p) => { if (p.ch.id === 'cuoc' && p.form > 0) { p.hp = mx(1, p.hp - p.max * N.bleed); S.emit('pay', { p: p.i, x: p.x, y: p.y + 1.6, z: p.z, v: Math.round(p.max * N.bleed) }); } };
export function light9(S, p) { // bấm Tuyệt kỹ
  if (p.lone) { S.emit('lone', { p: p.i }); return false; } p.lone = 1; p.meter = 0; S.start(p, 'cuoc3'); S.cine = { p: p.i, t: .85, f: 1 }; p.chg = N.hold; p.god = .2; S.emit('ult', { p: p.i, x: p.x, z: p.z }); return true;
}
export function ash(S, p) { // hết giờ biến thân: Dimond nổ mưa kim cương; Cước cháy hết mà chưa thắng thì gục
  if (p.ch.id === 'dim') return rain(S, p); if (p.ch.id !== 'cuoc' || p.hp <= 0 || S.phase !== 'fight') return; const q = S.foe(p); p.hp = 0; p.act = null; p.stun = 9; p.vx = p.vz = 0; p.vy = 3; S.stop = .25; S.phase = 'ko'; S.pt = 3.2; q.wins++; S.emit('ash', { p: p.i, x: p.x, y: p.y + 1, z: p.z }); S.emit('ko', { p: p.i, x: p.x, y: p.y + 1, z: p.z });
}
// Bị đá bay thẳng tới khi đụng tường, vật cản hay ranh sân thì dính vào đó một lúc
function pinned(S, q, dt) {
  const P = q.pn; if (S.phase !== 'fight' || q.hp <= 0 || q.stun <= 0 || q.god > 0 || S.rl) { q.pn = null; return; } q.vx = q.vy = q.vz = 0; q.zip = null; q.stun = mx(q.stun, .2); P.t -= dt;
  if (!P.k) { q.x += P.x * N.fly * dt; q.z += P.z * N.fly * dt; q.y += (P.y - q.y) * .3; const w = S.keep(q); if (!w && P.t > 0) return; P.k = 1; P.t = N.pin; P.y = q.y; if (w) { P.x = -w[0]; P.z = -w[1]; } S.emit('pin9', { p: q.i, x: q.x, y: q.y + 1.1, z: q.z, nx: P.x, nz: P.z }); S.hit(S.foe(q), q, { dmg: 12, kb: 0, hold: 1, stun: N.pin, stop: .13, big: 1, nx: P.x, nz: P.z }); return; }
  q.y = P.y; if (P.t <= 0) { q.pn = null; q.stun = mx(q.stun, .3); }
}
// Trâu nặn: chạy sát đất, tự bẻ hướng theo đối thủ, đụng tường thì bẹp; đang nhảy (j) thì rơi xuống là dậm
function bull(S, p, q, dt) {
  const b = p.bul; if (S.phase !== 'fight' || p.hp <= 0 || S.rl) { p.bul = null; return; }
  if (b.j > 0) { b.x += b.nx * 5 * dt; b.z += b.nz * 5 * dt; S.keep(b); if ((b.j -= dt) <= 0) { b.y = S.floor(b.x, b.z, b.y + .4); p.bul = null; S.emit('stomp9', { p: p.i, x: b.x, y: b.y, z: b.z, g: b.g }); S.near(p, b, b.g ? 2.9 : 2.4, { dmg: b.g ? 108 : 89, kb: 1.6, vy: 7.2, stop: .1, big: 1 }); } return; }
  if (S.sees(p)) { const [x, z, d] = S.to(b, q); if (d > .6 && x * b.nx + z * b.nz > -.2) { const h = 2.7 * dt, a = b.nx + x * h, c = b.nz + z * h, l = sq(a * a + c * c) || 1; b.nx = a / l; b.nz = c / l; } }
  b.x += b.nx * (b.g ? 11.5 : N.gal) * dt; b.z += b.nz * (b.g ? 11.5 : N.gal) * dt; const w = S.keep(b); b.y = S.floor(b.x, b.z, b.y); b.t -= dt;
  if (S.to(b, q)[2] < 1.15 && dy(b, q) < 1.3 && q.inv <= 0 && q.god <= 0 && q.down <= 0 && q.hp > 0) { p.bul = null; S.emit('squish', { p: p.i, x: b.x, y: b.y + .6, z: b.z, w: 0 }); S.hit(p, q, { dmg: b.g ? 94 : 75, kb: 6.4, vy: 4.6, stop: .08, big: 1, nx: b.nx, nz: b.nz, from: { x: b.x - b.nx, z: b.z - b.nz } }); return; }
  if (w || b.t <= 0) { p.bul = null; S.emit('squish', { p: p.i, x: b.x, y: b.y + .6, z: b.z, w: 0 }); }
}
// Gà nặn: đứng một chỗ, thấy đối thủ thì mổ hạt; ăn một đòn đánh gần là bẹp
function cock(S, p, q, dt) {
  const b = p.roo; if (S.phase !== 'fight' || p.hp <= 0 || S.rl) { p.roo = null; return; } b.t -= dt; b.c -= dt; const [x, z, d] = S.to(b, q), A = q.act;
  if (A && A.id !== 'dash' && A.i > 0 && d < 2 && x * q.fx + z * q.fz < .3 && dy(b, q) < 1.6 || b.t <= 0) { p.roo = null; S.emit('squish', { p: p.i, x: b.x, y: b.y + .9, z: b.z, w: 1 }); return; }
  if (d < 10 && S.sees(p)) { b.fx = x; b.fz = z; if (b.c <= 0 && q.hp > 0 && (!S.so.length || S.clear(b, q))) { b.c = b.g ? .8 : N.peck; S.shoot(p, 'bean', 15, .8, b.g ? 26 : 20, 1.2); const s = S.shots[S.shots.length - 1]; s.x = b.x + x * .5; s.y = b.y + 1.2; s.z = b.z + z * .5; s.nx = x; s.nz = z; s.vy = (q.y - b.y) / mx(.15, d / 15); S.emit('peck', { p: p.i, x: s.x, y: s.y, z: s.z, fx: x, fz: z }); } }
}
// ---------- Dimond ----------
// see: đối thủ lướt lúc mảnh đã vào tầm này thì mảnh mất dấu; turn: mảnh bẻ hướng nhanh cỡ nào; daze: đủ năm mảnh thì khựng bao lâu; doll: hình nhân đứng bao lâu; far: vỡ thì mảnh văng tới đâu
// Bất Hoại: chịu nửa đòn (FORM.dim.def), trả lại back lần phần đã chịu, hồi heal lần phần đã trả. Nổ: gốc + k lần tổng đòn đã đỡ, không quá top
export const DIM = { see: 6.5, turn: 9.5, daze: .85, doll: 4, far: 5.2, again: 1.5, back: 1, heal: .4, base: 60, k: .32, top: 210, r: 5 };
export const gone = p => p.act?.id === 'dim2' && p.act.i === 1; // đang tan vào hình nhân
// Mảnh kim cương tự bẻ hướng theo đối thủ; đối thủ lướt đúng lúc mảnh tới gần thì mất dấu, bay thẳng luôn
export function seek(S, s, o, q, dt) {
  if (s.off || !S.sees(o) || q.hp <= 0) return; const [x, z, d] = S.to(s, q); if (q.act?.id === 'dash' && d < DIM.see || s.nx * x + s.nz * z < -.2) { s.off = 1; s.vy = 0; return; }
  const h = DIM.turn * dt, a = s.nx + x * h, b = s.nz + z * h, l = sq(a * a + b * b) || 1; s.nx = a / l; s.nz = b / l; s.vy = 0; s.y += (q.y + 1 - s.y) * mn(1, dt * 7);
}
// Đòn đánh vào người đang Bất Hoại
export function facet(S, a, d, dmg) {
  if (d.ch.id !== 'dim' || !(d.form > 0)) return; d.abs += dmg / FORM.dim.def; const r = dmg * DIM.back; if (a.god > 0 || a.hp <= 1) return; const h = a.hp; a.hp = mx(1, a.hp - r); a.calm = 0; const v = S.mend(d, (h - a.hp) * DIM.heal);
  S.emit('glint', { p: d.i, x: d.x, y: d.y + 1.1, z: d.z, tx: a.x, ty: a.y + 1.1, tz: a.z, d: Math.round(h - a.hp), v: Math.round(v) });
}
function rain(S, p) {
  if (p.hp <= 0 || S.phase !== 'fight') return; const v = mn(DIM.top, DIM.base + p.abs * DIM.k), k = (v - DIM.base) / (DIM.top - DIM.base); p.abs = 0; S.emit('shards', { p: p.i, x: p.x, y: p.y, z: p.z, pw: k }); S.near(p, p, DIM.r, { dmg: v, sc: 1, kb: 6, vy: 6.6, stop: .16, big: 1 });
}
// Hình nhân bị đánh vỡ (không phải tự tan): mảnh văng ngược vào kẻ đánh
export function crackle(S, m) {
  const p = S.p[m.o], q = S.foe(p), on = S.to(m, q)[2] < DIM.far && dy(m, q) < 2.6 && p.hp > 0; S.emit('burst9', { p: p.i, x: m.x, y: m.y, z: m.z, n: m.n, tx: q.x, ty: q.y + 1, tz: q.z, hit: on ? 1 : 0 }); if (on) S.hit(p, q, { dmg: m.g ? 66 : 50, kb: 1.6, stun: .42, stop: .07, slow: 1, from: { x: m.x + .01, z: m.z } });
}
export const HIT9 = { gem: { kb: .15, stun: .17, stop: .015 },  bean: { kb: .3, stun: .2, stop: .02 }, bees: { kb: .2, stun: .32, stop: .04 }, net: { kb: 0, stun: .3, stop: .06, hold: 1 } };
export function landed9(S, s, o, q, r) {
  if (s.k === 'bees' && r) { o.sw = N.cling * (r > 0 ? 1 : .6); o.swn = r > 0 ? 0 : 3; o.swc = .3; o.swd = 0; S.emit('cling', { p: q.i, x: q.x, y: q.y + 1.2, z: q.z }); } // đỡ được thì chỉ một phần đàn ong bám
  if (s.k === 'gem' && r > 0) { if (o.gv !== s.v) { o.gv = s.v; o.gn = 0; } if (++o.gn === 5 && q.hp > 0) { if (!giant(q) && q.god <= 0) { q.stun = q.ns = mx(q.stun, DIM.daze); q.act = null; q.vx = q.vz = 0; } S.emit('five', { p: q.i, x: q.x, y: q.y + 1, z: q.z }); } }
  if (s.k === 'net' && r && q.hp > 0) { q.net = giant(q) ? .6 : N.net * (r > 0 ? 1 : .6); q.guard = false; o.t1 = q.net + .15; S.emit('netted', { p: q.i, x: q.x, y: q.y, z: q.z }); }
}
// Mỗi 0,3 giây gió cắt một nhát: mất máu nhưng không khựng, để còn lướt ra được; đang đỡ đúng hướng thì chỉ xước nhẹ. Nhát cuối đi qua S.hit để tính hạ gục
function gash(S, o, q, z) {
  const g = q.guard && q.fx * z.fx + q.fz * z.fz < .1, v = Math.max(1, Math.round(N.gash * o.ch.dmg * (1 + o.st.atk / 100) * (o.form > 0 ? FORM.cuoc.atk : 1) * (o.beast > 0 ? 1.22 : 1) * (1 - mn(.4, q.st.def / 100)) * (q.form > 0 && FORM[q.ch.id] ? FORM[q.ch.id].def : 1) * (q.beast > 0 || q.arm > 0 ? .8 : 1) * (g ? .3 : 1)));
  if (v >= q.hp && !g) { S.hit(o, q, { dmg: N.gash * 3, sc: 1, kb: 2, stun: .3, stop: .06, nx: z.fx, nz: z.fz, from: { x: z.x, z: z.z } }); return; }
  let d = v; if (q.sp > 0) { const k = mn(q.sp, d); q.sp -= k; d -= k; } q.hp = mx(1, q.hp - d); q.calm = 0; q.hot = 0; S.emit('gash9', { p: q.i, x: q.x, y: q.y + 1.1, z: q.z, fx: z.fx, fz: z.fz, d: v });
}
export function zone9(S, z, o, q, dt) {
  if (z.k === 'gale') { // luồng gió đứng lại năm giây: ai ở trong thì gần như không chạy nổi và bị đẩy, sức đẩy yếu dần
    z.l = mn(z.L, z.l + 42 * dt); const x = q.x - z.x, y = q.z - z.z, a = x * z.fx + y * z.fz, b = x * z.fz - y * z.fx; if (o.hp <= 0) z.t = 0; if (a < -.2 || a > z.l + .3 || b > z.w || b < -z.w || q.y - z.y > 2.4 || z.y - q.y > 1.6 || q.inv > 0 || q.god > 0 || q.hp <= 0 || S.phase !== 'fight') return;
    if (!z.h) { z.h = 1; z.c = N.cut; S.hit(o, q, { dmg: 18, kb: 3, stun: .3, stop: .05, nx: z.fx, nz: z.fz, from: { x: z.x, z: z.z } }); S.emit('gust9', { p: q.i, x: q.x, y: q.y + 1, z: q.z }); } else if ((z.c -= dt) <= 0) { z.c += N.cut; gash(S, o, q, z); if (q.hp <= 0) return; } if (giant(q)) return; const k = z.t / N.wind, v = N.blow * k * k * dt; q.gal = .12; q.x += z.fx * v; q.z += z.fz * v; S.keep(q); return;
  }
  if (z.k !== 'honey') return; if (z.a > 0) { if ((z.a -= dt) <= 0) { S.emit('splat', { p: z.o, x: z.x, y: z.y, z: z.z, r: z.r }); S.near(o, z, z.r, { dmg: 54, kb: .2, stun: .34, stop: .05 }); } return; }
  if (inside(S, z, q) && !q.pas.wind && q.inv <= 0) q.slow = mx(q.slow, .3);
}
export const NINE = {
  ong: {
    u1(S, p, A, can) { if (!(p.sw > 0)) return; if (!can) return false; S.start(p, 'ong1b'); return true; },
    u2(S, p, A, can) { const z = pool(S, p); if (!z || z.a > 0) return; if (!can) return false; p.t2 = 0; S.start(p, 'ong2b'); return true; },
    fire(S, p, A, id, i, q) {
      if (id === 'ong1') { S.shoot(p, 'bees', 11.5, 1.5, A.g ? 46 : 36, 1.25); S.emit('release', { p: p.i, x: p.x, y: p.y + 1.3, z: p.z }); }
      else if (id === 'ong1b') { if (!(p.sw > 0)) return; const v = S.mend(p, mx(0, N.bees - p.swn) * N.honey); p.sw = 0; S.emit('homing', { p: p.i, x: q.x, y: q.y + 1.2, z: q.z, tx: p.x, ty: p.y + 1.4, tz: p.z }); if (v >= 1) S.emit('heal', { p: p.i, x: p.x, y: p.y, z: p.z, v: Math.round(v) }); }
      else if (id === 'ong2') { S.zones = S.zones.filter(z => z.k !== 'honey' || z.o !== p.i); const on = S.sees(p) && S.to(p, q)[2] < 9, m = on ? { x: q.x, y: q.gy, z: q.z } : { x: p.x + p.fx * 5, y: p.gy, z: p.z + p.fz * 5 }; S.keep(m); if (!on && S.so.length) m.y = S.floor(m.x, m.z, p.y + .4); S.zones.push({ k: 'honey', o: p.i, x: m.x, y: m.y, z: m.z, r: A.g ? 3 : 2.3, t: N.pool + N.pot, a: N.pot, n: Math.round(S.t * 60) }); S.emit('pot', { p: p.i, x: p.x + p.fx * .5, y: p.y + 1.7, z: p.z + p.fz * .5, tx: m.x, ty: m.y, tz: m.z }); }
      else if (id === 'ong2b') { const z = pool(S, p); if (!z) return; const on = inside(S, z, q); z.t = 0; S.emit('wax', { p: p.i, x: z.x, y: z.y, z: z.z, r: z.r, hit: on ? 1 : 0, fx: p.fx, fz: p.fz }); if (on) S.hit(p, q, { dmg: A.g ? 104 : 86, kb: 0, stun: 1, stop: .12, big: 1, hold: 1, from: { x: z.x + .01, z: z.z } }); }
      else if (id === 'ong3') { S.emit('queen', { p: p.i, i, x: q.x, y: q.gy, z: q.z }); S.big(p, q, i, 6, { dmg: i < 6 ? 32 : 158, vy: i < 6 ? 1.2 : 8, stop: i < 6 ? .04 : .24 }, { kb: 5 }); if (i === 6 && A.hit && q.hp > 0) { p.sw = 2.6; p.swn = 3; p.swc = .5; p.swd = 0; } }
    },
    move(S, p, A, c) { c.go(A.id === 'ong1' && c.d > 4 ? 2 : 0); },
  },
  nan: {
    u1(S, p, A, can) { if (!p.bul || p.bul.j > 0) return; if (!can) return false; S.start(p, 'nan1b'); return true; },
    u2(S, p, A, can) { if (!p.roo) return; if (!can) return false; S.start(p, 'nan2b'); return true; },
    fire(S, p, A, id, i, q) {
      if (id === 'nan1') { const b = p.bul = { x: p.x + p.fx * 1.1, y: p.y, z: p.z + p.fz * 1.1, nx: p.fx, nz: p.fz, t: N.bull, j: 0, g: A.g || 0 }; S.keep(b); S.emit('knead', { p: p.i, x: b.x, y: b.y + .6, z: b.z, w: 0 }); }
      else if (id === 'nan1b') { if (p.bul && !(p.bul.j > 0)) { p.bul.j = N.hop; S.emit('hop', { p: p.i, x: p.bul.x, y: p.bul.y, z: p.bul.z }); } }
      else if (id === 'nan2') { const b = p.roo = { x: p.x + p.fx * 1.2, y: p.y, z: p.z + p.fz * 1.2, fx: p.fx, fz: p.fz, t: N.roo, c: .45, g: A.g || 0 }; S.keep(b); b.y = S.floor(b.x, b.z, p.y + .1); S.emit('knead', { p: p.i, x: b.x, y: b.y + .8, z: b.z, w: 1 }); }
      else if (id === 'nan2b') { const b = p.roo; if (!b) return; p.roo = null; S.emit('crow', { p: p.i, x: b.x, y: b.y, z: b.z, r: b.g ? 3.6 : N.crow }); S.near(p, b, b.g ? 3.6 : N.crow, { dmg: b.g ? 86 : 67, kb: .4, stun: .85, stop: .09, big: 1, hold: 1 }); }
      else if (id === 'nan3') { S.emit('parade', { p: p.i, i, x: q.x, y: q.gy, z: q.z }); S.big(p, q, i, 4, { dmg: i < 4 ? 42 : 186, vy: i < 4 ? 1.4 : 8, stop: i < 4 ? .05 : .26 }, { kb: 5 }); }
    },
    move(S, p, A, c) { c.go(0); },
  },
  cuoc: {
    u1(S, p, A, can) { if (!(p.form > 0)) return; if (p.cd1 > 0 || !can) return false; p.cd1 = FORM.cuoc.cds[0] * (1 - mn(.4, p.st.cdr / 100)); cost9(S, p); S.start(p, 'cuoc1r'); return true; },
    u2(S, p, A, can) { if (!(p.form > 0)) return; if (p.cd2 > 0 || !can) return false; p.cd2 = FORM.cuoc.cds[1] * (1 - mn(.4, p.st.cdr / 100)); cost9(S, p); S.start(p, 'cuoc2r'); return true; },
    fire(S, p, A, id, i, q) {
      if (id === 'cuoc1') { S.emit('heel', { p: p.i, x: p.x, y: p.y + 1.1, z: p.z, fx: p.fx, fz: p.fz, g: A.g || 0 }); if (S.melee(p, { dmg: A.g ? 142 : 118, kb: 14, vy: 4.4, stop: .11, big: 1 }, A.g ? 2.6 : 2.2, -1.2, 1.9, -.1) > 0) q.wl = .9; }
      else if (id === 'cuoc2') { if (!i) { A.fl = 1; A.y = p.gy; S.emit('leap9', { p: p.i, x: p.x, y: p.y, z: p.z }); return; } A.fl = 0; p.vy = -26; const c = { x: p.x + p.fx * .7, y: p.gy, z: p.z + p.fz * .7 }; S.emit('axe', { p: p.i, x: c.x, y: c.y, z: c.z, g: A.g || 0 }); S.near(p, c, A.g ? 2.2 : 1.8, { dmg: A.g ? 150 : 124, kb: 1.6, vy: q.y > q.gy + .4 ? -20 : 6.4, stop: .13, big: 1 }); }
      else if (id === 'cuoc3') S.emit('hue', { p: p.i, i, x: p.x, y: p.y, z: p.z });
      else if (id === 'cuoc1r') { A.fl = 1; A.o = S.sees(p) && S.clear(p, q) ? 1 : 0; S.emit('zoom9', { p: p.i, x: p.x, y: p.y + 1, z: p.z, fx: p.fx, fz: p.fz }); }
      else if (id === 'cuoc2r') { const L = S.so.length ? S.ray({ x: p.x, y: p.y + 1, z: p.z }, { x: p.x + p.fx * N.far, y: p.y + 1, z: p.z + p.fz * N.far }) * N.far : N.far; S.zones = S.zones.filter(z => z.k !== 'gale' || z.o !== p.i); S.zones.push({ k: 'gale', o: p.i, x: p.x + p.fx * .5, y: p.y, z: p.z + p.fz * .5, fx: p.fx, fz: p.fz, l: 0, L, w: N.wide, h: 0, t: N.wind, n: Math.round(S.t * 60) }); S.emit('palm9', { p: p.i, x: p.x + p.fx * .7, y: p.y + 1.25, z: p.z + p.fz * .7, fx: p.fx, fz: p.fz }); }
    },
    move(S, p, A, c) {
      const q = c.q; if (A.id === 'cuoc1') c.go(A.t < .2 && c.sees && c.d > 1.4 && c.d < 5 ? 9 : 0);
      else if (A.id === 'cuoc2') { const [h0, h1] = ACTS.cuoc2.h; if (A.t < h1 && c.sees && c.d < 8) { p.fx = c.tx; p.fz = c.tz; } if (A.t < h0) c.go(c.d > 1.4 ? 15 : 0); else if (A.fl) { const k = (A.t - h0) / (h1 - h0); p.vy = 0; p.y = mx(p.gy, A.y + 2.7 * (1 - (1 - k) * (1 - k))); c.go(c.sees && c.d > .9 && c.d < 5 ? mn(8, c.d * 6) : 0); } else c.go(0); }
      else if (A.id === 'cuoc1r') {
        if (A.m || A.t < ACTS.cuoc1r.h[0]) { if (!A.m && c.sees) { p.fx = c.tx; p.fz = c.tz; } c.go(0); if (A.m) A.fl = 0; return; } if (A.t > .58) { A.m = 2; return; } // bay tới chỗ đối thủ; lướt né được thì đá hụt, dừng lại
        p.vy = 0; if (A.o) { p.fx = c.tx; p.fz = c.tz; p.y += (q.y - p.y) * .3; } c.go(48); if (c.d > 1.5 || dy(p, q) > 1.8) return; A.m = 1; A.t = mx(A.t, .5); p.vx = p.vz = 0; const r = S.hit(p, q, { dmg: 48, kb: 6, vy: 3, stop: .16, big: 1, nx: p.fx, nz: p.fz }); if (r > 0 && q.hp > 0 && !giant(q)) q.pn = { x: p.fx, z: p.fz, y: mx(q.gy + .5, q.y), t: 1, k: 0 }; if (!r) A.m = 2;
      } else c.go(0);
    },
  },
  dim: {
    fire(S, p, A, id, i, q) {
      if (id === 'dim1') { if (S.sees(p)) S.look(p); if (!i) A.v = Math.round(S.t * 60); S.shoot(p, 'gem', A.g ? 22 : 19, 1.15, A.g ? 27 : 21, 1.5); const s = S.shots[S.shots.length - 1], k = [-1, 1, -.5, .5, 0][i], x = s.nx - s.nz * k * .42, z = s.nz + s.nx * k * .42, l = sq(x * x + z * z) || 1; s.x += -p.fz * k * .6 - p.fx * .7; s.z += p.fx * k * .6 - p.fz * .7; s.nx = x / l; s.nz = z / l; s.v = A.v; s.i = i; S.emit('flick', { p: p.i, i, x: s.x, y: s.y, z: s.z, fx: p.fx, fz: p.fz }); } // mảnh toả ra hai bên rồi mới chụm lại
      else if (id === 'dim2') {
        if (!i) { S.minis = S.minis.filter(m => m.k !== 'doll' || m.o !== p.i); const m = S.mini(p, 'doll', p.x, p.z, p.y); m.g = A.g || 0; S.emit('leave9', { p: p.i, x: p.x, y: p.y, z: p.z, n: m.n }); return; }
        const on = S.sees(p) && S.to(p, q)[2] < 14 && q.hp > 0; S.blinkTo(p, on ? { x: q.x - q.fx * 1.35, z: q.z - q.fz * 1.35, y: q.y } : { x: p.x + p.fx * 5, z: p.z + p.fz * 5, y: p.y }, on ? q : p, 'gleam'); p.t2 = DIM.again; p.inv = mx(p.inv, .12); if (A.g) S.near(p, p, 2.3, { dmg: 38, kb: .6, stun: .4, stop: .05 }); /* hoá thú: hiện ra kèm một vòng mảnh */
      } else if (id === 'dim2b') { S.emit('knuckle', { p: p.i, x: p.x + p.fx * .9, y: p.y + 1.05, z: p.z + p.fz * .9, fx: p.fx, fz: p.fz, g: A.g || 0 }); const r = S.melee(p, { dmg: A.g ? 128 : 104, kb: 15, vy: 3.8, stop: .13, big: 1 }, 2.1, -1.2, 1.9, .1); if (r > 0) q.wl = .9; if (!r && p.act === A) { S.start(p, 'dimw', false); S.emit('stiff', { p: p.i, x: p.x, y: p.y, z: p.z }); } }
      else if (id === 'dim3') S.near(p, p, 2.4, { dmg: 20, kb: 6, stun: .4, stop: .06 });
    },
    move(S, p, A, c) {
      if (A.id === 'dim2' && A.i === 1) { p.inv = mx(p.inv, .05); p.vy = 0; A.fl = 1; c.go(0); return; } A.fl = 0;
      if (A.id === 'dim2b' && A.t < ACTS.dim2b.h[0]) { if (c.sees && c.d < 5.5) { p.fx = c.tx; p.fz = c.tz; } c.go(c.sees && c.d > 1.2 && c.d < 5.5 ? 13 : 4); return; } c.go(0);
    },
  },
  chai: {
    u1(S, p, A, can) { if (!(p.t1 > 0 && S.foe(p).net > 0)) return; if (!can) return false; p.t1 = 0; S.start(p, 'chai1b'); return true; },
    u2(S, p, A) { if (A?.id === 'chai2' && A.m) { if (!A.f) { const I = S.stick(p), l = sq(I.x * I.x + I.z * I.z); A.f = 1; A.q = l > .3 ? [I.x / l, I.z / l] : [p.fx, p.fz]; } return true; } }, // đang nhấc: bấm lại là ném theo cần gạt
    fire(S, p, A, id, i, q) {
      if (id === 'chai1') { S.shoot(p, 'net', 17, .62, A.g ? 46 : 36, 1.2); S.emit('cast9', { p: p.i, x: p.x, y: p.y + 1.3, z: p.z, fx: p.fx, fz: p.fz }); }
      else if (id === 'chai1b') { if (!(q.net > 0)) return; S.emit('haul', { p: p.i, x: p.x, y: p.y + 1.1, z: p.z, tx: q.x, ty: q.y + .9, tz: q.z }); const k = S.hit(p, q, { dmg: A.g ? 34 : 24, kb: 0, stun: .7, stop: .05, hold: 1 }); if (k > 0 && q.hp > 0 && !giant(q)) { q.net = mx(q.net, .7); q.zip = { x: p.x + p.fx * 1.3, y: p.y, z: p.z + p.fz * 1.3, t: .45, v: 1 }; } }
      else if (id === 'chai2') {
        const [x, z, d] = S.to(p, q); if (!i) { const on = d < (A.g ? 2.8 : 2.4) && x * p.fx + z * p.fz > .3 && dy(p, q) < 1.4 && q.inv <= 0 && q.god <= 0 && q.down <= 0 && q.hp > 0 && S.phase === 'fight'; S.emit('grab', { p: p.i, x: p.x + p.fx, y: p.y + 1.1, z: p.z + p.fz, hit: on ? 1 : 0 }); if (!on) return; if (giant(q)) { S.hit(p, q, { dmg: 90, stop: .1, big: 1 }); return; } A.m = 1; A.n = q.net > 0 ? 1 : 0; q.net = 0; q.guard = false; q.act = null; q.zip = null; q.block = q.cl = q.air = 0; q.stun = .5; p.inv = mx(p.inv, .52); return; } // vật thì đỡ cũng vô ích
        if (!A.m) return; const v = A.n ? N.wrap : 1; q.x = p.x + p.fx * 1.05; q.z = p.z + p.fz * 1.05; q.y = p.y; S.keep(q); A.m = 2; if (A.f) { const [a, b] = A.q; S.emit('hurl', { p: p.i, x: q.x, y: q.y + 1, z: q.z, fx: a, fz: b, n: A.n }); if (S.hit(p, q, { dmg: (A.g ? 140 : 116) * v, kb: 15, vy: 4.8, stop: .12, big: 1, nx: a, nz: b }) > 0) q.wl = .9; } else { S.emit('slam9', { p: p.i, x: q.x, y: q.y, z: q.z, n: A.n }); S.hit(p, q, { dmg: (A.g ? 184 : 154) * v, kb: .8, vy: 6, stop: .18, big: 1 }); }
      } else if (id === 'chai3') { S.emit('vo', { p: p.i, i, x: q.x, y: q.gy, z: q.z }); S.big(p, q, i, 4, i ? { dmg: i < 4 ? 32 : 190, vy: i < 4 ? 5 : -16, stop: i < 4 ? .03 : .26 } : { dmg: 46, stun: 1.6, stop: .08, hold: 1 }, { kb: 1.4, vy: 7 }); if (i === 3 && A.hit) A.fl = 1; if (i === 4) { A.fl = 0; p.y = p.gy; p.vx = p.vy = p.vz = 0; } }
    },
    move(S, p, A, c) {
      const q = c.q; if (A.id === 'chai2') {
        const h = ACTS.chai2.h; if (A.t < h[0]) { if (c.sees && c.d < 4) { p.fx = c.tx; p.fz = c.tz; } c.go(c.sees && c.d > 1.2 && c.d < 4 ? 12 : 0); return; } c.go(0); if (A.m !== 1) return; if (q.inv > 0 || q.stun <= 0 || q.hp <= 0) { A.m = 0; return; } // thoát bằng Thế Thân thì thôi
        const k = mn(1, (A.t - h[0]) / (h[1] - h[0])), y = k < .78 ? mn(1, k * 2.6) : 1 - (k - .78) / .22, f = k < .78 ? .95 - .8 * mn(1, k * 2.6) : .15 + .9 * (k - .78) / .22; q.x = p.x + p.fx * f; q.z = p.z + p.fz * f; edge(q); q.y = p.y + 1.95 * mx(0, y); q.vx = q.vy = q.vz = 0; q.stun = mx(q.stun, .3); p.inv = mx(p.inv, .05); if (A.f) { p.fx = A.q[0]; p.fz = A.q[1]; }
      } else if (A.id === 'chai3') { c.go(0); const h = ACTS.chai3.h; if (!A.hit || q.hp <= 0 || A.t >= h[4]) return; if (A.t > h[1] && A.t < 1.8) { q.y += (p.gy + 4.3 - q.y) * .12; q.vy = 0; q.stun = mx(q.stun, .5); } if (A.fl) { p.vy = 0; const x = q.x - p.fx * .45, z = q.z - p.fz * .45; if (A.t < 1.8) { const u = mn(1, (A.t - h[3]) / .3) * .3; p.x += (x - p.x) * u; p.z += (z - p.z) * u; p.y += (q.y + .1 - p.y) * u; } else { const g = mx(p.gy, p.y - 26 * c.dt); p.y = g; q.y = g; q.vy = 0; } } }
      else c.go(0);
    },
  },
};
// ---------- Máy đánh ----------
export function urge9(S, p, x) {
  const { real: q, d, hit, go, L, r } = x, c = p.ch.id, k = [.3, .6, .9][L]; if (p.act) { if (p.act.id === 'chai2' && p.act.m === 1 && !p.act.f && p.act.t > .24 && r() < .2) { hit('s2'); return true; } return false; }
  if (c === 'ong') { if (p.sw > 0 && p.swn < 4 && p.hp < p.max * .6 && r() < k * .3) { hit('s1'); return true; } if (inside(S, pool(S, p), q) && (q.stun <= 0 || q.stun > 2) && q.inv <= 0 && r() < k * .45) { hit('s2'); return true; } }
  if (c === 'chai') { if (p.t1 > 0 && q.net > 0 && r() < (d > 2.2 ? k : k * .2)) { hit('s1'); return true; } if (p.cd2 <= 0 && d < 3 && q.inv <= 0 && q.down <= 0 && q.y - p.y < 1 && r() < (q.guard || q.net > 0 ? k * .9 : k * .22)) { go(1, 0); hit('s2'); return true; } }
  if (c === 'cuoc' && p.form > 0) { if (p.cd1 <= 0 && d > 1.6 && d < 14 && S.sees(p) && q.inv <= 0 && q.down <= 0 && r() < k * .5) { hit('s1'); return true; } if (p.cd2 <= 0 && d < 9 && S.sees(p) && q.down <= 0 && !q.pn && r() < k * .3) { hit('s2'); return true; } }
  if (c === 'dim' && p.t2 > 0 && d < 3.6 && q.inv <= 0 && q.down <= 0 && r() < (q.guard ? k * .3 : k * .75)) { hit('s2'); return true; }
  if (c === 'nan') { if (p.bul && !(p.bul.j > 0) && S.to(p.bul, q)[2] < 3.3 && r() < k * .5) { hit('s1'); return true; } if (p.roo && S.to(p.roo, q)[2] < 2.7 && q.inv <= 0 && r() < k * .4) { hit('s2'); return true; } }
  return false;
}
export function reach9(S, p, x) {
  const { d, hit, go, r } = x, c = p.ch.id, a = p.cd1 <= 0, s = p.cd2 <= 0;
  if (c === 'ong') { if (d < 3.4) go(-.3, .9); if (a && d < 11 && r() < .36) hit('s1'); else if (s && d < 8.5 && r() < .34) hit('s2'); else return d < 3.4; }
  else if (c === 'chai') { if (a && d < 9.5 && r() < .4) hit('s1'); else return false; }
  else if (c === 'cuoc') { if (a && d < 4.4 && r() < .36) hit('s1'); else if (s && d < 7 && r() < .34) hit('s2'); else return false; }
  else if (c === 'dim') { if (p.form > 0) return false; if (a && d > 2.6 && d < 11.5 && r() < .4) hit('s1'); else if (s && d < 10 && r() < .3) hit('s2'); else return false; }
  else if (c === 'nan') { if (a && !p.bul && d < 10 && r() < .4) hit('s1'); else if (s && !p.roo && d < 8.5 && r() < .4) hit('s2'); else if (p.roo && d < 3.2 && r() < .4) go(-.6, .8); else return false; }
  return true;
}
// Máy có nên cháy lúc này không: mỗi hiệp chỉ có một lần nên để dành tới khi đủ sức hạ đối thủ, hoặc khi sắp thua
export const ripe9 = (S, p) => p.ch.id === 'dim' ? S.to(p, S.foe(p))[2] < 4.5 && p.hp < p.max * .92 : p.ch.id !== 'cuoc' || !p.lone && (S.foe(p).hp < S.foe(p).max * .8 || p.hp < p.max * .45);
// Đối thủ là Cước đang cháy: máy chạy câu giờ, bị áp sát thì đỡ
export function scare(S, p, x) {
  const { real: q, d, hit, go, L, r, o } = x; if (q.ch.id === 'dim' && q.form > 0 && !p.act && q.stun <= 0 && r() < [.2, .45, .7][L] * (q.form < .9 ? 1.3 : .8)) { if (d < 6.5) go(-1, .5); if (q.form < .35 && d < DIM.r && p.dashes > 0) hit('dash'); return true; } /* Dimond đang Bất Hoại: tránh ra, nhất là lúc sắp nổ */
  if (q.ch.id !== 'cuoc' || !(q.form > 0 || q.chg > 0) || p.act || r() > [.3, .6, .85][L]) return false;
  if (q.chg > 0) { go(d < 10 ? -1 : 0, .5); return true; } if (d < 3 && r() < .6) { o.guard = 1; return true; } go(-1, .7); if (d < 5 && p.dashes > 0 && r() < .25) hit('dash'); return true;
}
