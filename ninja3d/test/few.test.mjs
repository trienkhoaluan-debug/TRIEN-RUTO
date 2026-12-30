import test from 'node:test'; import assert from 'node:assert/strict'; import { few, FEW } from '../src/few.js'; import { Sim } from '../src/sim.js'; import { CHARS } from '../src/data.js';
const id = k => CHARS.findIndex(c => c.id === k);
test('Hình nhẹ: từ hai mươi bóng chỉ vẽ tám, bóng đang đánh luôn được vẽ, rải quanh vòng chứ không dồn một phía', () => {
  const S = new Sim({ c: id('blue'), g: null }, { c: id('trien'), g: null }, 3, 0); S.phase = 'fight'; const [p, q] = S.p; p.meter = 100; q.god = 99; p.in = { ...p.in, n: { ...p.in.n, ult: 1 } };
  let was = new Set(), most = 0, sum = 0, pop = 0, first = 0; for (let i = 0; i < 700; i++) { S.step(); S.ev.length = 0; const l = S.minis.filter(m => m.k === 'dup'); if (!l.length) { was = new Set(); continue; } const v = few(l, was); most = Math.max(most, l.length); assert.equal(v.size, Math.min(FEW, l.length)); for (const m of l) if (m.s > 0) assert.ok(v.has(m.n), 'bóng đang đánh phải thấy được'); for (const n of was) if (l.some(m => m.n === n) && !v.has(n)) pop++; if (!first) { first = 1; let x = 0, z = 0; for (const m of l) if (v.has(m.n)) { x += m.ox; z += m.oz; } sum = Math.hypot(x, z) / v.size; } was = v; }
  assert.equal(most, 20); assert.ok(sum < .4, 'dồn một phía ' + sum); assert.equal(pop, 0, 'đang thấy mà biến mất giữa chừng');
});
