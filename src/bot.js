// Trí tuệ của máy: 0 dễ, 1 vừa, 2 khó.
import { FIGHTERS, CAKES, OBSTACLES } from './data.js';
export class Bot {
  constructor(level = 1, rng = Math.random) { this.l = level; this.rng = rng; this.t = 0; this.side = 1; this.n = [0, 0, 0, 0, 0]; this.out = { mx: 0, mz: 0, atk: 0, ax: 0, az: 0, n: this.n }; }
  think(sim, p, dt) {
    if ((this.t -= dt) > 0) return this.out;
    this.t = [.38, .2, .1][this.l] * (.7 + this.rng() * .6);
    const o = this.out; o.atk = 0; o.ax = o.az = 0;
    if (p.dead) return o;
    if (this.rng() < .12) this.side *= -1;
    const q = sim.nearest(p, 60);
    let tx = 0, tz = 0, d = 99;
    if (q) { tx = q.x - p.x; tz = q.z - p.z; d = Math.hypot(tx, tz) || 1; tx /= d; tz /= d; }
    const f = FIGHTERS[p.fi], low = p.hp < p.max * .35;
    let mx = tx, mz = tz;
    const cake = sim.cakes.findIndex(c => c <= 0);
    if (low && cake >= 0) { mx = CAKES[cake][0] - p.x; mz = CAKES[cake][1] - p.z; }
    else if (low && d < 5) { mx = -tx + -tz * this.side; mz = -tz + tx * this.side; }
    else if (d < f.atk.range) { mx = -tz * this.side * .7; mz = tx * this.side * .7; }
    else { mx += -tz * this.side * .35; mz += tx * this.side * .35; }
    for (const c of OBSTACLES) { const dx = p.x - c.x, dz = p.z - c.z, e = Math.hypot(dx, dz); if (e < c.r + 1.6) { mx += dx / e * .9 - dz / e * this.side * .8; mz += dz / e * .9 + dx / e * this.side * .8; } }
    const m = Math.hypot(mx, mz) || 1; o.mx = mx / m; o.mz = mz / m;
    if (!q || q.inv > .3) return o;
    const will = [.25, .55, .9][this.l], press = k => { this.n[k]++; };
    if (d < f.atk.range + .4) o.atk = this.rng() < [.55, .85, 1][this.l] ? 1 : 0;
    if (this.rng() > will) return o;
    if (p.en >= 100 && d < [3.6, 9, 9, 3.2][p.fi]) press(3);
    else if (p.cd[1] <= 0 && d < [8, 3.2, 7.5, 8][p.fi]) press(1);
    else if (p.cd[2] <= 0 && (p.fi === 2 ? p.hp < p.max * .7 : d > 2 && d < 7)) press(2);
    else if (p.cd[4] <= 0 && (d > 7 || (low && d < 3)) && this.rng() < .5) press(4);
    return o;
  }
}
