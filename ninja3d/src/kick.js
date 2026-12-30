// Thế đá: gói động tác chỉ có tay, nên chân được bẻ bằng tay ở đây, đè lên động tác đang chạy.
import * as T from 'three';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), A = V(), B = V(), C = V(), Q0 = new T.Quaternion(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion();
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = k => k * k * (3 - 2 * k), S2 = (a, b, x) => ease(cl((x - a) / (b - a)));
// Xoay xương n cho đoạn n tới c chỉ về hướng d (hướng ngoài đời), pha w
function aim(a, n, c, d, w) {
  const b = a.P.bone(n), e = a.P.bone(c); b.updateWorldMatrix(true, false); e.updateWorldMatrix(false, false); A.setFromMatrixPosition(b.matrixWorld); B.setFromMatrixPosition(e.matrixWorld).sub(A).normalize(); b.getWorldQuaternion(Q0); Q1.setFromUnitVectors(B, C.copy(d).normalize()).multiply(Q0); b.parent.getWorldQuaternion(Q2).invert(); b.quaternion.slerp(Q2.multiply(Q1), w);
}
// R, L: chân đá và chân trụ, mỗi đoạn [tới, lên, sang phải]; tilt: ngả người quanh hông; r: 'r' là đá chân phải
export function legs(a, { w = 1, tilt = 0, roll = 0, turn = 0, up = .95, R, L, toe, arm, r = 'r' }) {
  if (w < .01) return; const o = a.root, y = a.yaw ?? o.rotation.y, fx = Math.sin(y), fz = Math.cos(y), s = r === 'r' ? 1 : -1, l = r === 'r' ? 'l' : 'r', D = ([f, u, k]) => V(fx * f - fz * k * s, u, fz * f + fx * k * s);
  if (turn) o.rotation.y += turn * w; if (tilt || roll) { const t = tilt * w; if (roll) o.rotateZ(roll * w); o.rotateX(t); o.position.x -= fx * up * Math.sin(t); o.position.z -= fz * up * Math.sin(t); o.position.y += up * (1 - Math.cos(t)); } o.updateMatrixWorld(true);
  if (R) { aim(a, 'thigh_' + r, 'calf_' + r, D(R[0]), w); aim(a, 'calf_' + r, 'foot_' + r, D(R[1]), w); } if (toe) aim(a, 'foot_' + r, 'ball_' + r, D(toe), w); if (L) { aim(a, 'thigh_' + l, 'calf_' + l, D(L[0]), w); aim(a, 'calf_' + l, 'foot_' + l, D(L[1]), w); }
  if (arm) for (const [q, k] of [[r, 1], [l, -1]]) { const M = ([f, u, v]) => V(fx * f - fz * v * k * s, u, fz * f + fx * v * k * s); aim(a, 'upperarm_' + q, 'lowerarm_' + q, M(arm[0]), w * .85); aim(a, 'lowerarm_' + q, 'hand_' + q, M(arm[1]), w * .85); }
}
// Cú đá hất lên của bốn bóng trong Tứ Ảnh Trái Sét
export const lift = (a, t, h, i) => { const w = S2(h - .1, h - .01, t) * (1 - S2(h + .12, h + .3, t)); legs(a, { w, tilt: -.5, R: [[.72, .8, .05], [.62, .86, .02]], toe: [.75, .5, 0], L: [[.05, -1, -.06], [-.1, -1, -.04]], arm: [[-.5, -.4, .7], [-.2, .5, .7]], r: i % 2 ? 'l' : 'r' }); };
// Các cú đá của Cước, theo giây trong chiêu
export const KICK = {
  // Multi Blue ôm trái sét trên đầu rồi úp xuống bằng hai tay
  blue2(a, A) { if (!A.up) return; const t = A.t, w = S2(.46, .58, t), d = S2(1.24, 1.35, t), M = (p, q) => p.map((v, i) => v + (q[i] - v) * d); legs(a, { w: w * (1 - S2(1.44, 1.52, t)), tilt: -.18 + .62 * d, R: [[.72, -.6, .1], [-.55, -.8, .05]], L: [[.2, -.95, -.1], [-.8, -.55, -.05]] }); legs(a, { w: w * (1 - S2(1.6, 1.82, t)), arm: [M([.12, 1, .42], [.8, -.42, .3]), M([.22, 1, -.3], [.8, -.6, -.14])] }); },
  cuoc1(a, A) { const t = A.t, w = S2(.03, .12, t) * (1 - S2(.36, .56, t)), k = 2.3 * (1 - S2(.08, .21, t)) - .5 * S2(.24, .4, t), c = Math.cos(k), s = Math.sin(k); legs(a, { w, tilt: -.42, turn: (1 - S2(.02, .22, t)) * -2.4, R: [[c, .1, s], [c, .14, s]], toe: [c * .35, .95, s * .35], L: [[.02, -1, -.05], [-.12, -1, 0]], arm: [[-.35, -.25, .8], [.4, .2, .75]] }); },
  cuoc2(a, A) { const t = A.t; if (t < .24) return; const w = S2(.24, .34, t) * (1 - S2(.74, .96, t)), up = S2(.27, .46, t), dn = S2(.52, .61, t), e = -.5 + 2.15 * up - 2.35 * dn, c = Math.cos(e), s = Math.sin(e); legs(a, { w, tilt: -.28 * up + .72 * dn, R: [[c, s, .02], [c * .98, s * .98 + .03, 0]], toe: [c * .5 - s * .8, s * .5 + c * .8, 0], L: dn > .9 ? [[.35, -.95, -.1], [-.5, -.86, -.06]] : [[.5, -.8, -.12], [-.8, -.5, -.08]], arm: [[-.3 + .2 * dn, .25 - .5 * dn, .9], [-.35, .55 - .7 * dn, .6]] }); },
  cuoc1r(a, A) { const t = A.t, m = A.m ? 1 : 0; a.kr = m ? a.kr || t : 0; const w = S2(.1, .17, t) * (m ? 1 - S2(a.kr + .12, a.kr + .3, t) : 1); legs(a, { w, tilt: -1.12, R: [[1, .02, 0], [1, .04, 0]], toe: [.3, .95, 0], L: [[.55, -.35, -.2], [-.75, -.62, -.12]], arm: [[-.7, -.3, .55], [-.9, .05, .3]] }); },
  cuoc2r(a, A) { const t = A.t, w = S2(.02, .1, t) * (1 - S2(.34, .5, t)); legs(a, { w: w * .8, tilt: .1, R: [[-.55, -.85, .15], [-.45, -.9, .1]], L: [[.62, -.78, -.12], [-.05, -1, -.08]] }); },
};
