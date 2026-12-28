import test from 'node:test'; import assert from 'node:assert/strict';
import { Game, parse, toHand, toCards, classify, beats, moves, instant, deal, rng, show } from '../src/rules.js'; import { Policy, newbie, random } from '../src/policy.js'; import { analyze, worlds, unseen, Master } from '../src/search.js'; import { ask } from '../coach.mjs';
const C = s => classify(parse(s)), H = s => toHand(parse(s)), over = (a, b) => beats(C(a), C(b));
test('Đọc bài', () => { assert.equal(show(parse('10ch 3♠, 2 cơ Abích')), '3♠ 10♣ A♠ 2♥'); assert.throws(() => parse('3♠ 3♠')); assert.throws(() => parse('3♠ xyz')); });
test('Nhận bộ', () => { assert.equal(C('Qb Kb Ab').n, 3); assert.equal(C('Kb Ab 2b'), null); assert.equal(C('3b 4b'), null); assert.equal(C('3b 3c 4b 4c 5b 5c').t, 6); assert.equal(C('3b 3c 4b 4c'), null); assert.equal(C('Kb Kt Ab At 2b 2t'), null); assert.equal(C('3b 3t 3r 3c').t, 4); });
test('So bài cùng loại', () => { assert.ok(over('5c', '5r')); assert.ok(!over('5b', '5r')); assert.ok(over('7b 7c', '7t 7r')); assert.ok(over('4b 5b 6c', '4r 5r 6r')); assert.ok(!over('4b 5b 6c 7b', '3b 4r 5r')); assert.ok(!over('9b 9t', '3b')); });
test('Chặt heo và hàng', () => {
  const t3 = '3b 3t 4b 4t 5b 5t', t3b = '6b 6t 7b 7t 8b 8t', t4 = t3 + ' 6b 6t', q = '9b 9t 9r 9c', q2 = '10b 10t 10r 10c';
  assert.ok(over(t3, '2c')); assert.ok(!over(t3, '2b 2c')); assert.ok(over(q, '2c')); assert.ok(over(q, '2b 2c')); assert.ok(over(q, t3b)); assert.ok(over(q2, q)); assert.ok(!over(q, q2)); assert.ok(!over(t3b, q));
  assert.ok(over(t4, '2b 2c')); assert.ok(over(t4, q2)); assert.ok(over(t4, t3b)); assert.ok(!over(q2, t4)); assert.ok(over(t3b, t3)); assert.ok(!over(q, '2b 2t 2r')); assert.ok(!over(q, 'Ab')); assert.ok(!over(t3, 'Ab Ac'));
});
test('Danh sách nước khớp với dò hết mọi tổ hợp', () => {
  const R = rng(4); for (let i = 0; i < 25; i++) {
    const h = i % 5 ? deal(R)[0] : H('3b 3t 3r 4b 4c 5b 5t 6b 6t 9b 9t 9r 9c'), c = toCards(h), top = i % 3 ? classify(parse(['2c', '7r', '6b 6t', '5b 6b 7b', '2b 2t'][i % 5])) : null, key = m => `${m.t}/${m.n}/${m.p}`, a = new Set(moves(h, top).map(key)), b = new Set();
    for (let s = 1; s < 8192; s++) { const m = classify(c.filter((_, j) => s >> j & 1)); if (m && (!top || beats(m, top))) b.add(key(m)); }
    assert.deepEqual([...a].sort(), [...b].sort()); for (const m of moves(h, top)) assert.ok(m.c.every(x => h[x >> 2] >> (x & 3) & 1));
  }
});
test('Tới trắng', () => { assert.equal(instant(H('3b 4b 5b 6b 7b 8b 9b 10b Jb Qb Kb Ab Ac')), 'sảnh rồng'); assert.equal(instant(H('2b 2t 2r 2c 3b 4b 5b 6b 8b 9b Jb Qb Kb')), 'tứ quý heo'); assert.equal(instant(H('3b 3t 5b 5t 7b 7t 9b 9t Jb Jt Kb Kt Ab')), 'sáu đôi'); assert.equal(instant(H('3b 4b 5b 6b 7b 8b 9b 10b Jb Qb Kb Kt 2b')), ''); });
test('Bỏ lượt thì khóa tới hết vòng, vòng mới do người thắng vòng đi', () => { const g = new Game([H('5b 9b 3b'), H('6b 10b 3t'), H('7b Jb 3r')], 0); g.play(C('5b')); g.play(null); g.play(C('7b')); g.play(C('9b')); assert.equal(g.turn, 2); g.play(C('Jb')); assert.equal(g.turn, 0); g.play(null); assert.equal(g.turn, 2); assert.equal(g.top, null); });
test('Người vừa hết bài không ai đè thì người kế tiếp được đi', () => { const g = new Game([H('Ab'), H('5b 6t'), H('7b 8b')], 0); g.play(C('Ab')); g.play(null); g.play(null); assert.equal(g.turn, 1); assert.equal(g.top, null); });
test('Chặt heo và chặt chồng: người bị chặt cuối trả hết', () => { const g = new Game([H('2c 3b 4b'), H('5b 5t 6b 6t 7b 7t 3t 3r'), H('9b 9t 9r 9c 3c')], 0); g.play(C('2c')); g.play(C('5b 5t 6b 6t 7b 7t')); g.play(C('9b 9t 9r 9c')); g.play(null); g.play(null); assert.deepEqual([...g.score], [0, -2, 2]); });
test('Bốn đôi thông chặt được dù đã bỏ lượt', () => { const g = new Game([H('5b 2c 3b'), H('8b 8t 9b 9t 10b 10t Jb Jt 3t'), H('6b 7b')], 0); g.play(C('5b')); g.play(null); g.play(C('6b')); g.play(C('2c')); assert.equal(g.turn, 1); g.play(C('8b 8t 9b 9t 10b 10t Jb Jt')); assert.equal(g.by, 1); });
test('Đếm lá: cóng và thối heo', () => { const g = new Game([H('5b'), H('6b 7b 2c'), H('3b 4b')], 0, 'dem'); g.played[1] = 1; g.play(C('5b')); assert.deepEqual([...g.score], [39, -13, -26]); });
test('Ván đầu phải có 3 bích', () => { const g = new Game([H('3b 3t 4b 5b 9b')], 0, 'hang', true); assert.ok(g.legal().every(m => m.c.includes(0))); assert.ok(g.legal().some(m => m.t === 5)); });
test('Nhiều ván ngẫu nhiên: luôn kết thúc, tiền cộng lại bằng 0', () => { const R = rng(9), P = new Policy(), pl = [P, newbie, random(R)]; for (const mode of ['hang', 'dem']) for (let i = 0; i < 900; i++) { const k = 2 + i % 3, g = new Game(deal(R, k), i % k, mode); let n = 0; while (!g.over) { g.play(pl[(i + g.turn) % 3].pick(g)); assert.ok(n++ < 400); } assert.ok(Math.abs(g.score.reduce((a, b) => a + b)) < 1e-9); } });
test('Dựng bài đối thủ: đúng số lá, không trùng, không lấy lá đã thấy', () => { const R = rng(3), P = new Policy(), g = new Game(deal(R), 0); g.log = []; for (let i = 0; i < 9; i++) g.play(P.pick(g)); const u = new Set(unseen(g)); for (const w of worlds(g, 40, R, P, [.6, .4])) { const o = []; w.forEach((h, q) => { const c = toCards(h); assert.equal(c.length, g.left[q]); if (q !== g.turn) o.push(...c); }); assert.equal(new Set(o).size, o.length); assert.ok(o.every(c => u.has(c))); } });
test('Cao thủ không nhìn bài người khác', () => { const P = new Policy(), R = rng(8), h = deal(R), g = new Game(h.map(x => x.slice()), 0), a = analyze(g, { policy: P, n: 60 })[0]; const f = new Game([h[0].slice(), h[2].slice(), h[3].slice(), h[1].slice()], 0), b = analyze(f, { policy: P, n: 60 })[0]; assert.deepEqual(a, b); });
test('Thấy nước thắng thì đánh luôn', () => { const g = new Game([H('2c 3b'), H('4b'), H('7b')], 0); g.log = []; const m = new Master(new Policy(), { n: 200 }).pick(g); assert.equal(show(m.c), '2♥'); });
test('Nghĩ hai tầng: bài ba lượt có hai heo thì ra sảnh nhỏ trước, không phí heo mở bài', () => { const { list } = ask({ bai: '3b 4r 5t 7c 7b 9r 10t Jc Qb Kr At 2b 2c', van: 60 }); assert.equal(show(list[0].m.c), '3♠ 4♦ 5♣'); });
test('Tư vấn báo lỗi khi nhập sai', () => { assert.throws(() => ask({ bai: '3b 4b', ban: '3b' })); assert.throws(() => ask({ bai: '3b 4b', ban: '5b 7b' })); });
