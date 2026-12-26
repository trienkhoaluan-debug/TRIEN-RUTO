// Cảm ứng (joystick + kéo nút để ngắm), bàn phím/chuột và tay cầm.
export class Input {
  constructor(root) {
    this.n = [0, 0, 0, 0, 0]; this.key = {}; this.joy = { id: null, x: 0, z: 0 }; this.aim = null; this.atk = 0; this.mouse = null; this.rel = { ax: 0, az: 0, t: 0 };
    const base = root.querySelector('#joy'), nub = base.firstElementChild, zone = root.querySelector('#zone'); this.pad = [];
    const move = e => { const dx = e.clientX - this.joy.ox, dy = e.clientY - this.joy.oy, d = Math.hypot(dx, dy), m = 52, k = d > m ? m / d : 1; nub.style.transform = `translate(${dx * k}px,${dy * k}px)`; const l = Math.min(1, d / m), dead = l < .16 ? 0 : 1; this.joy.x = dead * dx / (d || 1) * l; this.joy.z = dead * dy / (d || 1) * l; };
    zone.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || this.joy.id !== null) return; zone.setPointerCapture(e.pointerId); this.joy.id = e.pointerId; this.joy.ox = e.clientX; this.joy.oy = e.clientY; base.style.left = e.clientX + 'px'; base.style.top = e.clientY + 'px'; base.style.bottom = 'auto'; base.classList.add('on'); move(e); });
    zone.addEventListener('pointermove', e => { if (e.pointerId === this.joy.id) move(e); });
    const up = e => { if (e.pointerId !== this.joy.id) return; this.joy = { id: null, x: 0, z: 0 }; nub.style.transform = ''; base.style.left = base.style.top = base.style.bottom = ''; base.classList.remove('on'); };
    zone.addEventListener('pointerup', up); zone.addEventListener('pointercancel', up);
    root.querySelectorAll('[data-k]').forEach(b => {
      const k = +b.dataset.k; let id = null, ox, oy;
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); id = e.pointerId; ox = e.clientX; oy = e.clientY; b.classList.add('down'); if (k === 0) { this.atk = 1; this.n[0]++; } });
      b.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - ox, dy = e.clientY - oy, d = Math.hypot(dx, dy), l = Math.min(1, d / 70); this.aim = d > 16 ? { k, x: dx / d * l, z: dy / d * l } : null; });
      const end = e => { if (e.pointerId !== id) return; id = null; b.classList.remove('down'); if (k === 0) this.atk = 0; else if (e.type === 'pointerup') { if (this.aim?.k === k) this.rel = { ax: this.aim.x, az: this.aim.z, t: .25 }; else this.rel.t = 0; this.n[k]++; } this.aim = null; };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('contextmenu', e => e.preventDefault());
    });
    const map = { KeyJ: 0, KeyK: 1, KeyL: 2, KeyI: 3, Space: 4, KeyQ: 1, KeyE: 2, KeyR: 3 };
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.code in map) { if (!e.repeat) { this.n[map[e.code]]++; this.mouseAim(map[e.code]); } if (this.active) e.preventDefault(); } this.key[e.code] = 1; });
    addEventListener('keyup', e => { this.key[e.code] = 0; }); addEventListener('blur', () => { this.key = {}; this.atk = 0; });
    zone.addEventListener('mousemove', e => { this.mouse = [e.clientX, e.clientY]; }); zone.addEventListener('mousedown', e => { this.mouse = [e.clientX, e.clientY]; if (e.button === 0) { this.atk = 1; this.n[0]++; } if (e.button === 2) { this.n[1]++; this.mouseAim(1); } });
    addEventListener('mouseup', () => { this.atk = 0; }); zone.addEventListener('contextmenu', e => e.preventDefault());
  }
  mouseAim() { if (this.mouse && this.self) { const dx = this.mouse[0] - this.self[0], dy = (this.mouse[1] - this.self[1]) * 1.25, d = Math.hypot(dx, dy) || 1, l = Math.min(1, d / (innerHeight * .42)); this.rel = { ax: dx / d * Math.max(.2, l), az: dy / d * Math.max(.2, l), t: .25 }; } }
  read(dt) {
    const K = this.key; let mx = this.joy.x + (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0), mz = this.joy.z + (K.KeyS || K.ArrowDown ? 1 : 0) - (K.KeyW || K.ArrowUp ? 1 : 0), atk = this.atk || K.KeyJ;
    const g = navigator.getGamepads?.()[0]; if (g) { if (Math.hypot(g.axes[0], g.axes[1]) > .2) { mx += g.axes[0]; mz += g.axes[1]; } [[2, 0], [3, 1], [1, 2], [5, 3], [0, 4]].forEach(([b, k]) => { const d = g.buttons[b]?.pressed; if (d && !this.pad[b]) this.n[k]++; if (k === 0 && d) atk = 1; this.pad[b] = d; }); }
    const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    this.rel.t -= dt; const r = this.rel.t > 0, a = !r && atk && this.aim?.k === 0 ? this.aim : null;
    return { mx, mz, atk: atk ? 1 : 0, ax: r ? this.rel.ax : a ? a.x : 0, az: r ? this.rel.az : a ? a.z : 0, n: this.n.slice() };
  }
}
