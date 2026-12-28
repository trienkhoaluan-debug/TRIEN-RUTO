// Tự chỉnh hệ số bằng cross-entropy: mỗi thế hệ sinh nhiều người chơi, giữ nhóm ăn nhiều nhất. node lab/tune.mjs [hang|dem]
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import fs from 'node:fs';
import { Policy, BASE, newbie } from '../src/policy.js'; import { TUNED } from '../src/players.js'; import { duel } from './arena.mjs'; import { rng } from '../src/rules.js';
const mode = process.argv[2] || workerData || 'hang';
if (!isMainThread) parentPort.on('message', ({ i, w, champ, deals, seed }) => { const f = new Policy(champ); parentPort.postMessage({ i, v: duel(new Policy(w), f, deals, seed, mode).ev }); });
else {
  const W = Array.from({ length: 2 }, () => new Worker(new URL(import.meta.url), { workerData: mode, argv: [mode] })), K = Object.keys(BASE), R = rng(77), gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2831853 * R());
  const run = jobs => new Promise(ok => { const out = []; let next = 0, done = 0; for (const w of W) { w.removeAllListeners('message'); const go = () => { if (next < jobs.length) w.postMessage({ i: next, ...jobs[next++] }); }; w.on('message', r => { out[r.i] = r.v; if (++done === jobs.length) ok(out); else go(); }); go(); } });
  let champ = { ...TUNED[mode] };
  for (let round = 0; round < 3; round++) {
    let mu = K.map(k => champ[k]), sd = K.map(k => (round ? .5 : 1) * Math.max(.15, Math.abs(BASE[k]) * .4));
    for (let gen = 0; gen < 14; gen++) {
      const pop = Array.from({ length: 36 }, (_, i) => (i ? mu.map((m, j) => m + sd[j] * gauss()) : mu)), v = await run(pop.map(x => ({ w: Object.fromEntries(K.map((k, j) => [k, x[j]])), champ, deals: 300 + gen * 40, seed: round * 1000 + gen })));
      const top = v.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0]).slice(0, 9).map(x => pop[x[1]]);
      mu = mu.map((m, j) => .3 * m + .7 * top.reduce((a, x) => a + x[j], 0) / 9); sd = sd.map((s, j) => .3 * s + .7 * Math.sqrt(top.reduce((a, x) => a + (x[j] - mu[j]) ** 2, 0) / 9) + .004);
    }
    const w = Object.fromEntries(K.map((k, j) => [k, +mu[j].toFixed(3)])), r = duel(new Policy(w), new Policy(champ), 3000, 999 + round, mode), n = duel(new Policy(w), newbie, 3000, 5, mode);
    console.log(round, 'thắng bản trước', r.ev.toFixed(3), '±', r.se.toFixed(3), '| với người mới', n.ev.toFixed(3), n.rank.map(x => (x * 100).toFixed(1)).join(' ')); console.log(JSON.stringify(w));
    if (r.ev > r.se) { champ = w; fs.writeFileSync(new URL(`best-${mode}.json`, import.meta.url), JSON.stringify(champ)); }
  }
  process.exit();
}
