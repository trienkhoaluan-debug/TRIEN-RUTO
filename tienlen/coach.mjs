// Hỏi nước đánh. Ví dụ:
//   node tienlen/coach.mjs --bai "3b 4r 5t 7c 7b 9r 10t Jc Qb Kr At 2b 2c"
//   node tienlen/coach.mjs --bai "3b 7c 7b 2c" --ban "9r" --ra "Kb Kt Ac 2b" --con 5,2,9 --bo 3
// Chất: b bích, t tép (chuồn), r rô, c cơ. --ban: bài đang nằm trên bàn. --ra: lá khác đã đánh. --con: số lá còn lại của người kế tiếp, kế nữa... (bỏ trống nếu mới vào ván)
// --ai: bài trên bàn là của người thứ mấy sau tôi (mặc định người ngay trước tôi). --bo: những người đã bỏ lượt vòng này. --dem: chơi đếm lá. --dau: ván đầu, phải đi 3 bích.
// --van: số ván đánh thử cho mỗi nước (mặc định 150, tăng lên thì chắc hơn và chậm hơn).
import { parseArgs } from 'node:util';
import { Game, parse, toHand, classify, show, NAMES, MODES } from './src/rules.js'; import { policy } from './src/players.js'; import { deep } from './src/search.js';
export function ask({ bai, ban = '', ra = '', con, ai, bo = '', dem = false, dau = false, van = 150 }) {
  const mine = parse(bai), top = ban ? classify(parse(ban)) : null, left = con ? con.split(',').map(Number) : [13, 13, 13], k = left.length + 1, gone = [...parse(ra || ''), ...(top ? top.c : [])];
  if (ban && !top) throw new Error('Bài trên bàn không phải là một bộ hợp lệ');
  if (top && !con) left[(ai || 3) - 1] -= top.c.length;
  const dup = [...mine, ...gone]; if (new Set(dup).size !== dup.length) throw new Error('Có lá vừa trên tay vừa đã đánh'); if (left.reduce((a, b) => a + b, 0) + dup.length > 52) throw new Error('Tổng số lá vượt quá 52');
  const g = new Game([toHand(mine), ...left.map(() => new Uint8Array(13))], 0, dem ? 'dem' : 'hang', dau);
  g.left.set(left, 1); g.seen = toHand(gone); g.top = top; g.by = top ? ai || k - 1 : -1; for (const q of bo.split(',').filter(Boolean)) g.out |= 1 << +q; for (let q = 0; q < k; q++) g.played[q] = +((q ? left[q - 1] : mine.length) < 13);
  return { g, list: deep(g, { policy: policy(g.mode), games: +van }) };
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { values: a } = parseArgs({ options: Object.fromEntries([['bai'], ['ban'], ['ra'], ['con'], ['bo'], ['ai'], ['van'], ['dem', 1], ['dau', 1]].map(([k, b]) => [k, { type: b ? 'boolean' : 'string' }])) });
  const { g, list } = ask({ ...a, ai: a.ai && +a.ai }); console.log('Cách tính:', MODES[g.mode].name, '| bài:', show(g.h[0]), g.top ? '| trên bàn: ' + show(g.top.c) : '| đi đầu');
  for (const o of list.slice(0, 8)) console.log((o.m ? NAMES[o.m.t] + ' ' + show(o.m.c) : 'bỏ lượt').padEnd(44), 'tiền', o.ev.toFixed(2).padStart(6), ' về nhất', (o.win * 100).toFixed(0).padStart(3) + '%', g.mode === 'hang' ? ' bét ' + (o.last * 100).toFixed(0).padStart(2) + '%' : '');
  if (list[1] && list[0].ev - list[1].ev < 1.5 * list[1].se) console.log('Hai nước đầu gần như ngang nhau.');
}
