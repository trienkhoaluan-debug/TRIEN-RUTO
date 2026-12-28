// Hệ số đã luyện cho từng cách tính tiền (kết quả của lab/tune.mjs).
import { Policy } from './policy.js';
export const TUNED = {
  hang: { s0: 1.536, s1: 0.875, p0: 1.327, p1: 1.227, t0: 0.975, t1: 0.463, q0: 1.468, q1: 0.615, q2: -0.093, quad: -0.504, d3: -0.377, d4: -1.105, heo: 0.498, red: 0.397, ctl: 0.509, late: 2.529, lead: 0.582, pass: -0.269, decay: 1.619, danger: 0.788, chop: 1.52, dump: 0.388 },
  dem: { s0: 1.546, s1: 0.904, p0: 1.62, p1: 1.331, t0: 1.208, t1: 0.482, q0: 1.628, q1: 0.706, q2: -0.028, quad: -0.731, d3: -0.299, d4: -1.348, heo: -0.205, red: 0.287, ctl: 0.18, late: 3.485, lead: 0.483, pass: -0.332, decay: 0.076, danger: 1.923, chop: 2.18, dump: 0.39 },
};
export const policy = mode => new Policy(TUNED[mode]);
