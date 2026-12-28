// Đấu thử: một người lạ ngồi cùng ba người nhà, mỗi bộ bài chia ra được đánh lại ở cả bốn ghế cho công bằng.
import { Game, deal, rng } from '../src/rules.js';
export function duel(me, foe, deals, seed = 1, mode = 'hang') {
  const R = rng(seed), rank = [0, 0, 0, 0]; let sum = 0, sq = 0;
  for (let i = 0; i < deals; i++) {
    const h = deal(R), lead = R() * 4 | 0; let d = 0;
    for (let s = 0; s < 4; s++) {
      const g = new Game(h.map(x => x.slice()), lead, mode); while (!g.over) g.play((g.turn === s ? me : foe).pick(g));
      rank[mode === 'hang' ? g.order.indexOf(s) : (g.order[0] === s ? 0 : 3)]++; d += g.score[s] / 4;
    }
    sum += d; sq += d * d;
  }
  const n = deals, ev = sum / n; return { ev, se: Math.sqrt((sq / n - ev * ev) / n), rank: rank.map(x => x / n / 4) };
}
