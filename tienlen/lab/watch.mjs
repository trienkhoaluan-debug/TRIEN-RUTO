// Xem bốn cao thủ đánh với nhau rồi đếm: họ đi đầu bằng gì, bỏ lượt lúc nào, ra heo khi nào. node lab/watch.mjs [hang|dem] [số ván mỗi luồng]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { Game, deal, rng, moves, HEO, LE, DOI, NAMES } from '../src/rules.js'; import { Policy } from '../src/policy.js'; import { policy } from '../src/players.js'; import { Master } from '../src/search.js';
const [mode = 'hang', games = 100] = process.argv.slice(2).map(x => (isNaN(x) ? x : +x));
if (isMainThread) {
  const T = {}; for (const t of await Promise.all(Array.from({ length: 4 }, (_, i) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) }).on('message', ok).on('error', no))))) for (const [k, o] of Object.entries(t)) for (const [v, n] of Object.entries(o)) (T[k] ??= {})[v] = (T[k][v] || 0) + n;
  for (const k of Object.keys(T).sort()) { const s = Object.values(T[k]).reduce((a, b) => a + b); console.log(k.padEnd(58), String(s).padStart(6), 'lần |', Object.entries(T[k]).sort((a, b) => b[1] - a[1]).map(([v, n]) => `${v} ${(n / s * 100).toFixed(0)}%`).join(', ')); }
} else {
  const R = rng(9000 + workerData), P = policy(mode), M = new Master(P, { n: 60, seed: workerData * 1e6 }), T = {}, put = (k, v) => { (T[k] ??= {})[v] = (T[k][v] || 0) + 1; };
  const U = new Policy({ s0: 1, s1: 0, p0: 1, p1: 0, t0: 1, t1: 0, q0: 1, q1: 0, q2: 0, quad: 1, d3: 1, d4: 1, heo: 0, red: 0 });
  for (let i = 0; i < games; i++) {
    const g = new Game(deal(R), i & 3, mode); g.log = [];
    while (!g.over) {
      const h = g.h[g.turn], a = moves(h, g.top), me = g.left[g.turn], near = Math.min(...[...g.left].filter((n, q) => q !== g.turn && n)), top = g.top, m = M.pick(g), stage = me > 9 ? 'a) còn 10-13 lá' : me > 5 ? 'b) còn 6-9 lá' : 'c) còn 1-5 lá';
      if (!top) {
        let l = 0; while (!h[l]) l++;
        put('1 đi đầu, ' + stage, NAMES[m.t]); if (me > m.c.length) put('2 đi đầu có kèm lá nhỏ nhất, ' + stage, m.c[0] >> 2 === l ? 'có' : 'không');
        if (near === 1 && me > m.c.length) put('3 đi đầu khi có người còn 1 lá', m.t === LE ? (m.p >> 2 >= 10 ? 'lẻ to K A 2' : 'lẻ nhỏ') : 'đôi, sám, sảnh');
      } else if (top.p >> 2 < HEO) {
        const thin = a.filter(x => x.p >> 2 < HEO && x.t === top.t), ten = top.t === LE ? 'lẻ' : top.t === DOI ? 'đôi' : null;
        if (ten && thin.length) { const now = U.hand(h), clean = thin.some(x => U.after(h, x) < now - .5); put(`4 ${ten} trên bàn, ${clean ? 'đè được bằng bài rác' : 'phải xé bộ mới đè được'}, ${stage}`, !m ? 'bỏ lượt' : m.p >> 2 === HEO ? 'ra heo' : 'đè'); }
        else if (ten && a.some(x => x.p >> 2 === HEO && x.t === top.t)) put(`5 chỉ heo mới đè được ${ten} ${near <= 3 ? '(có người còn 1-3 lá)' : '(chưa ai sắp hết)'}, ${stage}`, m ? 'ra heo' : 'bỏ lượt');
      }
      g.play(m);
    }
  }
  parentPort.postMessage(T);
}
