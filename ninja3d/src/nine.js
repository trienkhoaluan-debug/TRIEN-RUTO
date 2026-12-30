// Luật riêng của các ninja đợt bốn (2.6.0): Ong, thợ gác kèo ong, và Chài, dân đánh lưới. eight.js gọi vào đây.
// Cùng quy tắc với sim.js: chỉ + - * / và căn bậc hai; trạng thái nằm trong p và S.zones để chụp lại và tua được.
import { ACTS } from './data.js';
const mx = Math.max, dy = (p, q) => (q.y > p.y ? q.y - p.y : p.y - q.y), giant = q => q.form > 0 && q.ch.id === 'thach';
export const N = { bees: 8, gap: .5, sting: 17, wild: 21, honey: 12, cling: 4.4, shake: 1, sweet: 1.7, pot: .38, pool: 4.2, net: 1.8, tug: .3, wrap: 1.25 };
// sw: đàn ong còn bám đối thủ bao lâu; swn: đã chích mấy mũi; swc: nhịp chích; swd: đối thủ đang lướt; net: bị trùm lưới
export const fresh9 = () => ({ sw: 0, swn: 0, swc: 0, swd: 0, net: 0 });
const pool = (S, p) => S.zones.find(z => z.k === 'honey' && z.o === p.i && z.t > 0), inside = (S, z, q) => z && !(z.a > 0) && S.to(z, q)[2] < z.r && q.y - z.y < 1.2 && z.y - q.y < 1;
export function tick9(S, p, dt) {
  if (p.net > 0) { p.net = p.net > dt ? p.net - dt : 0; if (p.down > 0 || p.hp <= 0) p.net = 0; } if (!(p.sw > 0)) return; const q = S.foe(p); if (S.phase !== 'fight' || q.hp <= 0 || S.rl) { p.sw = 0; return; }
  const run = q.act?.id === 'dash' ? 1 : 0; if (run && !p.swd) { p.sw -= N.shake; S.emit('shake', { p: q.i, x: q.x, y: q.y, z: q.z }); } p.swd = run; q.show = mx(q.show, .3); // lướt thì rũ bớt ong; bị ong bám thì không núp được
  p.sw -= dt; p.swc -= dt * (inside(S, pool(S, p), q) ? N.sweet : 1); if (p.swc <= 0 && p.sw > 0) { p.swc += N.gap; p.swn++; if (q.inv <= 0 && q.god <= 0) { const v = Math.round((p.beast > 0 ? N.wild : N.sting) * p.ch.dmg * (1 + p.st.atk / 100) * (1 - Math.min(.4, q.st.def / 100))); q.hp = mx(1, q.hp - v); q.calm = 0; S.gain(p, 1.2); S.emit('sting', { p: q.i, x: q.x, y: q.y + 1.2, z: q.z, d: v }); } if (p.swn >= N.bees) p.sw = 0; }
  if (p.sw <= 0) { p.sw = 0; S.emit('swarmout', { p: p.i, x: q.x, y: q.y + 1.2, z: q.z }); }
}
// Bị trùm lưới: chạy gần như không nổi; bấm Lướt hay Nhảy là giằng cho lưới lỏng nhanh hơn
export const crawl = p => (p.net > 0 ? .14 : 1), tug = (S, p) => { if (!(p.net > 0)) return false; p.net = mx(0, p.net - N.tug); S.emit('tug', { p: p.i, x: p.x, y: p.y, z: p.z, off: p.net > 0 ? 0 : 1 }); return true; };
export const HIT9 = { bees: { kb: .2, stun: .32, stop: .04 }, net: { kb: 0, stun: .3, stop: .06, hold: 1 } };
export function landed9(S, s, o, q, r) {
  if (s.k === 'bees' && r) { o.sw = N.cling * (r > 0 ? 1 : .6); o.swn = r > 0 ? 0 : 3; o.swc = .3; o.swd = 0; S.emit('cling', { p: q.i, x: q.x, y: q.y + 1.2, z: q.z }); } // đỡ được thì chỉ một phần đàn ong bám
  if (s.k === 'net' && r && q.hp > 0) { q.net = giant(q) ? .6 : N.net * (r > 0 ? 1 : .6); q.guard = false; o.t1 = q.net + .15; S.emit('netted', { p: q.i, x: q.x, y: q.y, z: q.z }); }
}
export function zone9(S, z, o, q, dt) {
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
};
// ---------- Máy đánh ----------
export function urge9(S, p, x) {
  const { real: q, d, hit, go, L, r } = x, c = p.ch.id, k = [.3, .6, .9][L]; if (p.act) return false;
  if (c === 'ong') { if (p.sw > 0 && p.swn < 4 && p.hp < p.max * .6 && r() < k * .3) { hit('s1'); return true; } if (inside(S, pool(S, p), q) && (q.stun <= 0 || q.stun > 2) && q.inv <= 0 && r() < k * .45) { hit('s2'); return true; } }
  return false;
}
export function reach9(S, p, x) {
  const { d, hit, go, r } = x, c = p.ch.id, a = p.cd1 <= 0, s = p.cd2 <= 0;
  if (c === 'ong') { if (d < 3.4) go(-.3, .9); if (a && d < 11 && r() < .36) hit('s1'); else if (s && d < 8.5 && r() < .34) hit('s2'); else return d < 3.4; }
  return true;
}
void ACTS; void dy;
