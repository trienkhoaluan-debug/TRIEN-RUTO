import test from 'node:test'; import assert from 'node:assert/strict'; import { Sim, Bot } from '../src/sim.js'; import { Roll } from '../src/roll.js'; import { STEP } from '../src/data.js';
const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
// Hai máy nối qua đường truyền trễ, giật và rớt gói
function play(lat, jit, loss, seed, frames = 5400, poke) {
  const r = rng(seed), q = [[], []], S = [new Sim(4, 5), new Sim(4, 5)]; let now = 0; const R = S.map((s, i) => new Roll(s, i, 1, d => { if (r() >= loss) q[1 - i].push([now + lat + r() * jit, JSON.stringify(d)]); })), B = S.map(() => new Bot(2, r)); let stall = 0, late = 0; const ev = [0, 0];
  for (let i = 0; i < frames; i++) { now += 1000 / 60; for (const k of [0, 1]) { q[k] = q[k].filter(([t, d]) => { if (t <= now) R[k].recv(JSON.parse(d)); return t > now; }); if (k === 1 && i % 97 === 5) continue; /* máy 2 chậm hơn chút */ if (!R[k].tick(B[k].think(S[k], S[k].p[k], STEP))) stall++; for (const e of R[k].out) if (e.k === 'ko') ev[k]++; R[k].out.length = 0; } if (poke) poke(i, S, R); }
  // ngừng bấm, chờ mọi tin tới nơi rồi so hai máy tại cùng một khung
  for (let i = 0; i < 90; i++) { now += 1000 / 60; for (const k of [0, 1]) { q[k] = q[k].filter(([t, d]) => { if (t <= now) R[k].recv(JSON.parse(d)); return t > now; }); R[k].tick(B[k].o); } }
  const c = Math.min(R[0].last, R[1].last, R[0].f, R[1].f) - 20, at = k => { const T = new Sim(4, 5); T.load(R[k].snaps.get(c)); return T.sum(); };
  return { same: at(0) === at(1), stall: stall / frames / 2, desync: R[1].desync, resim: R[0].resims / frames, gap: Math.abs(R[0].f - R[1].f), ko: ev, f: R[0].f };
}
for (const [n, ...a] of [['cùng Wi-Fi', 5, 5, 0], ['4G thường', 45, 30, .02], ['mạng yếu', 90, 60, .08]]) test('Rollback ' + n + ': hai máy luôn giống nhau', () => { for (const s of [1, 2]) { const o = play(...a, s); console.log(n, JSON.stringify(o)); assert.ok(o.same); assert.equal(o.desync, 0); assert.ok(o.f > 5000 * (n === 'mạng yếu' ? .85 : .96)); assert.equal(o.ko[0], o.ko[1]); } });
test('Lệch trạng thái thì tự đồng bộ lại theo chủ phòng', () => { const o = play(40, 20, .02, 3, 2400, (i, S) => { if (i === 600) S[1].p[0].hp -= 100; }); assert.ok(o.desync > 0 && o.same, JSON.stringify(o)); });
test('Gói tin bẩn không làm hỏng trận', () => { const S = new Sim(0, 1), R = new Roll(S, 0, 1, () => {}); for (const d of [{ k: 'i', m: 1 }, { k: 'i', m: 1, s: -5, d: [[1]] }, { k: 'i', m: 1, s: 2, d: [[1e9, 9, 0, 0, 0, 0, 0, 0, 0], 'x', null], a: 1e9 }, { k: 'st', m: 1, c: 0, s: 'x' }, { k: 'need', m: 1, c: 999 }]) R.recv(d); for (let i = 0; i < 9; i++) R.tick({ x: NaN, n: {} }); assert.ok(Number.isFinite(S.p[0].x)); });
