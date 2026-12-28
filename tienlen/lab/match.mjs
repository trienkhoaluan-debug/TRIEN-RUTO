// Cao thủ đấu ba người khác. node lab/match.mjs hang|dem nha|moi [số bộ bài mỗi luồng] [số thế bài] [đoán bài 0|1] [số luồng]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { Game, deal, rng } from '../src/rules.js'; import { newbie } from '../src/policy.js'; import { policy } from '../src/players.js'; import { Master } from '../src/search.js';
const [mode = 'hang', foe = 'nha', deals = 30, n = 60, guess = 1, cores = 4] = process.argv.slice(2).map(x => (isNaN(x) ? x : +x));
if (isMainThread) {
  const all = await Promise.all(Array.from({ length: cores }, (_, i) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) }).on('message', ok).on('error', no))));
  const v = all.flatMap(a => a.v), rank = all.reduce((a, b) => a.map((x, i) => x + b.rank[i]), [0, 0, 0, 0]), ev = v.reduce((a, b) => a + b) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - ev) ** 2, 0) / v.length), g = v.length * 4;
  console.log(mode, foe, 'thế', n, 'đoán', guess, '|', g, 'ván | ăn mỗi ván', ev.toFixed(3), '±', (sd / Math.sqrt(v.length)).toFixed(3), '| nhất nhì ba bét %', rank.map(x => (x / g * 100).toFixed(1)).join(' '));
} else {
  const R = rng(5000 + workerData), P = policy(mode), F = foe === 'moi' ? newbie : P, M = new Master(P, { n, eps: guess ? [.6, .4] : null, seed: workerData * 1e6 }), rank = [0, 0, 0, 0], v = [];
  for (let i = 0; i < deals; i++) { const h = deal(R), lead = R() * 4 | 0; let d = 0; for (let s = 0; s < 4; s++) { const g = new Game(h.map(x => x.slice()), lead, mode); g.log = []; while (!g.over) g.play((g.turn === s ? M : F).pick(g)); rank[mode === 'hang' ? g.order.indexOf(s) : g.order[0] === s ? 0 : 3]++; d += g.score[s] / 4; } v.push(d); }
  parentPort.postMessage({ v, rank });
}
