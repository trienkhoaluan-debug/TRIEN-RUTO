import test from 'node:test'; import assert from 'node:assert/strict';
import { Sim, cleanInput, STEP } from '../src/sim.js'; import { Bot } from '../src/bot.js'; import { FIGHTERS, ARENA } from '../src/data.js';
const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
const duel = (a, b) => { const s = new Sim([{ id: 'a', name: 'a', fi: a }, { id: 'b', name: 'b', fi: b }], { rng: rng(7) }); s.go = 0; const [p, q] = s.players; p.x = 5; p.z = 8; q.x = 7; q.z = 8; p.inv = q.inv = 0; return { s, p, q }; };
const run = (s, t) => { for (let i = 0; i < t / STEP; i++) s.step(); };
for (const [fi, f] of FIGHTERS.entries()) {
  for (const k of [0, 1, 3]) test(`${f.name}: chiêu ${k} gây sát thương`, () => { const { s, p, q } = duel(fi, (fi + 1) % 4); p.en = 100; p.in.n[k]++; run(s, 1.6); assert.ok(q.hp < q.max || q.dead); });
}
test('Chép Hồng có khiên và hồi máu', () => { const { s, p } = duel(2, 0); p.hp = 500; p.in.n[2]++; run(s, .2); assert.equal(p.hp, 650); assert.equal(p.shield, 230); });
test('Hết hồi chiêu mới ra được chiêu tiếp', () => { const { s, p } = duel(0, 1); p.in.n[1]++; run(s, .6); const cd = p.cd[1]; p.in.n[1]++; run(s, .5); assert.ok(p.cd[1] < cd); });
test('Đồng đội không đánh trúng nhau', () => { const s = new Sim([{ id: 'a', fi: 3, team: 0 }, { id: 'b', fi: 0, team: 0 }, { id: 'c', fi: 0, team: 1 }], { mode: 'team' }); s.go = 0; const [p, q] = s.players; p.x = 5; q.x = 6; p.z = q.z = 8; p.inv = q.inv = 0; p.en = 100; p.in.n[3]++; run(s, 1.5); assert.equal(q.hp, q.max); });
test('Dữ liệu mạng xấu bị làm sạch', () => { const i = cleanInput({ mx: 1e9, mz: NaN, n: ['x', 1], atk: 'y' }); assert.equal(i.mx, 1); assert.equal(i.mz, 0); assert.deepEqual(i.n, [0, 1, 0, 0, 0]); cleanInput(null); });
test('Trận máy đấu máy kết thúc, cân bằng, không ra khỏi sân', () => {
  const kills = [0, 0, 0, 0]; let ends = 0, len = 0;
  for (let g = 0; g < 60; g++) {
    const r = rng(g + 1), s = new Sim([0, 1, 2, 3].map(i => ({ id: '' + i, name: '' + i, fi: (i + g) % 4, bot: 1 })), { rng: r }), b = s.players.map(() => new Bot(2, r));
    for (let i = 0; i < 200 / STEP && !s.over; i++) { s.players.forEach((p, j) => { p.in = b[j].think(s, p, STEP); }); s.step(); for (const p of s.players) assert.ok(Math.abs(p.x) <= ARENA.w && Math.abs(p.z) <= ARENA.h && Number.isFinite(p.x + p.z + p.hp)); }
    ends += s.over; len += s.t; s.players.forEach(p => { kills[p.fi] += p.kills; }); JSON.stringify(s.snap());
  }
  console.log('Hạ gục theo nhân vật:', FIGHTERS.map((f, i) => f.name + ' ' + kills[i]).join(', '), '| trận trung bình', (len / 60).toFixed(0) + 's');
  assert.equal(ends, 60); assert.ok(Math.max(...kills) < Math.min(...kills) * 2.2);
});
