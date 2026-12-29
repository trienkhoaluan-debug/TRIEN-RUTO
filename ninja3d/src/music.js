// Nhạc nền tự soạn riêng cho game: "Khói Trên Mái Đình", piano và sáo trúc, giọng Rê ngũ cung. Không lấy từ bài có sẵn nào.
// Tiếng đàn và tiếng sáo đều tính bằng toán lúc mở game, không cần tải file nhạc.
const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);
// Mỗi nốt: [cao độ MIDI (0 là nghỉ), số phách, luyến từ nốt nào]. D5 = 74
const A = [
  [[74, 1.5], [77, .5], [79, .5, 77], [81, 1.5]], [[79, .5], [77, .5], [74, 2.5, 77], [0, .5]], [[72, .5], [74, .5], [77, 1], [81, 1, 79], [79, 1]], [[79, 2.5, 81], [77, .5], [79, 1]],
  [[81, 1], [84, 1], [86, 1.5, 84], [84, .5]], [[81, .5], [84, .5], [79, 2, 81], [77, 1]], [[79, .5], [77, .5], [74, 1], [72, .5], [74, .5], [77, 1, 74]], [[74, 3, 77], [0, 1]]];
const B = [
  [[86, 2, 84], [84, .5], [81, .5], [77, 1]], [[79, 1], [81, .5], [84, .5], [79, 2, 81]], [[81, .75], [84, .25], [86, 1], [89, 1, 86], [86, 1]], [[84, 2.5, 86], [81, .5], [0, 1]],
  [[86, 1], [84, .5], [86, .5], [81, 1], [79, 1]], [[77, 1], [79, .5], [81, .5], [84, 2, 81]], [[81, .5], [79, .5], [77, .5], [74, .5], [72, 1], [74, 1]], [[74, 3.5, 72], [0, .5]]];
// Hợp âm mỗi nhịp: nốt trầm, rồi các nốt rải
const Dm = [38, 45, 50, 53, 57, 62], Bb = [34, 41, 46, 50, 53, 58], F = [41, 48, 53, 57, 60, 65], C = [36, 43, 48, 52, 55, 60], Gm = [43, 50, 55, 58, 62, 65], Am = [33, 45, 52, 55, 60, 64], CA = [Dm, Bb, F, C, Dm, Gm, Am, Dm], CB = [Bb, C, Dm, Am, Gm, F, C, Dm];
const FORM = { calm: ['intro', 'A', 'A2', 'mid', 'B', 'B2', 'A2', 'mid'], fight: ['drive', 'A', 'B', 'drive', 'A2', 'B2'] };

// Một nốt piano: các bội âm hơi lệch nhau như dây thép thật, tắt dần nhanh ở bội âm cao, thêm tiếng búa gõ
function string(ac, m) {
  const sr = 24000, f = hz(m), d = 3.4 - (m - 36) * .03, n = sr * d | 0, b = ac.createBuffer(1, n, sr), o = b.getChannelData(0), inh = .00009 * 2 ** ((m - 48) / 14), P = Math.min(16, 9000 / f | 0);
  for (let k = 1; k <= P; k++) for (const s of [-1, 1]) { const w = 2 * Math.PI * f * k * Math.sqrt(1 + inh * k * k) * (1 + s * .00033) / sr, a0 = .5 * (k === 1 ? 1 : 1 / k ** 1.25) * (k % 7 ? 1 : .25) * Math.exp(-k * (m > 70 ? .32 : .1)), q = Math.exp(-(.9 + k * .55 + (m - 36) * .035) / sr), c = 2 * Math.cos(w); let x = -Math.sin(w), y = 0, a = a0; for (let i = 0; i < n; i++) { o[i] += y * a; const z = c * y - x; x = y; y = z; a *= q; } }
  let l = 0; for (let i = 0; i < sr * .03; i++) { l += (Math.random() * 2 - 1 - l) * .22; o[i] += l * .5 * Math.exp(-i / sr * 170); } let mx = 0; for (let i = 0; i < n; i++) { const e = Math.min(1, i / 40) * Math.min(1, (n - i) / (sr * .25)); o[i] *= e; mx = Math.max(mx, Math.abs(o[i])); } for (let i = 0; i < n; i++) o[i] /= mx; return b;
}
function room(ac) { const n = ac.sampleRate * 1.9 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const o = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const k = i / n; l += (Math.random() * 2 - 1 - l) * (.6 - .45 * k); o[i] = l * (1 - k) ** 2.6 * (i < ac.sampleRate * .012 ? 0 : 1); } } return b; }

export class Music {
  constructor(ac, dest, noise) { Object.assign(this, { ac, dest, noise, on: true, mood: null, keys: new Map(), next: 0, bar: 0 }); const r = ac.createConvolver(); r.buffer = room(ac); this.rev = ac.createGain(); this.rev.gain.value = .5; this.rev.connect(r).connect(dest); this.wave = ac.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, .34, .2, .06, .035, .012, .006]));
    const L = [36, 41, 46, 51, 56, 61, 66, 71, 76, 81, 86]; const make = () => { const m = L.shift(); if (m === undefined || this.dead) return; this.keys.set(m, string(ac, m)); if (this.sync) make(); else setTimeout(make, 30); }; this.make = make; }
  // Đổi tâm trạng: bài cũ nhỏ dần, bài mới vào từ đầu
  play(mood) { if (this.mood === mood) return; this.mood = mood; this.fade(); if (mood) { const g = this.bus = this.ac.createGain(); g.gain.value = this.lv = mood === 'fight' ? .75 : 1; g.connect(this.dest); g.connect(this.rev); this.next = this.ac.currentTime + .5; this.bar = 0; } }
  fade(d = .5) { const g = this.bus; if (!g) return; const t = this.ac.currentTime; g.gain.setValueAtTime(this.lv, t); g.gain.linearRampToValueAtTime(0, t + d); setTimeout(() => g.disconnect(), d * 1000 + 200); this.bus = null; }
  // Gọi đều đặn: tới gần nhịp mới thì xếp sẵn cả nhịp
  tick(ahead = .7) { if (!this.bus || this.keys.size < 11) return; const now = this.ac.currentTime; if (this.next < now - .3) this.next = now + .1; while (this.next < now + ahead) { const T = 60 / (this.mood === 'fight' ? 112 : 74); this.write(this.next, T); this.next += T * 4; this.bar++; } }
  key(t, m, v, d = 2.6) { let b = 36; for (const k of this.keys.keys()) if (Math.abs(k - m) < Math.abs(b - m)) b = k; const s = this.ac.createBufferSource(), g = this.ac.createGain(); t += rnd(0, .012); s.buffer = this.keys.get(b); s.playbackRate.value = 2 ** ((m - b) / 12); g.gain.setValueAtTime(v * rnd(.9, 1.08), t); g.gain.setValueAtTime(v, t + d * .75); g.gain.linearRampToValueAtTime(0, t + d); s.connect(g).connect(this.bus); s.start(t); s.stop(t + d + .05); }
  // Trống cái: mặt da trầm và tiếng gõ tang trống
  drum(t, v, rim) { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = rim ? 'triangle' : 'sine'; o.frequency.setValueAtTime(rim ? 900 : 128, t); o.frequency.exponentialRampToValueAtTime(rim ? 620 : 52, t + (rim ? .03 : .16)); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (rim ? .06 : .42)); o.connect(g).connect(this.bus); o.start(t); o.stop(t + .45); }
  // Sáo trúc cả nhịp trên một hơi: vuốt từ nốt láy vào nốt chính, rung dần ở nốt dài, có tiếng gió ở miệng sáo
  flute(t0, T, bar, v, up = 0) {
    const { ac } = this, end = t0 + T * 4 + .3, o = ac.createOscillator(), n = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain(), g = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(); o.setPeriodicWave(this.wave); n.buffer = this.noise; n.loop = true; bp.type = 'bandpass'; bp.Q.value = 5; ng.gain.value = .55; g.gain.setValueAtTime(0, t0); vb.frequency.value = rnd(4.9, 5.5); vg.gain.setValueAtTime(0, t0); vb.connect(vg).connect(o.detune); o.connect(g); n.connect(bp).connect(ng).connect(g); g.connect(this.bus);
    let t = t0; for (const [m, b, from] of bar) { const d = b * T; if (m) { const f = hz(m + up), s = t + rnd(0, .015); if (from) { o.frequency.setValueAtTime(hz(from + up), s); o.frequency.setTargetAtTime(f, s + Math.min(.09, d * .2), .022); } else { o.frequency.setValueAtTime(f * .985, s); o.frequency.setTargetAtTime(f, s, .02); } bp.frequency.setValueAtTime(f * 1.02, s); g.gain.setTargetAtTime(v * rnd(.92, 1.05), s, .03); ng.gain.setValueAtTime(1.5, s); ng.gain.setTargetAtTime(.4, s + .03, .05); vg.gain.setTargetAtTime(0, s, .02); if (d > .7) { vg.gain.setTargetAtTime(17, s + d * .35, .18); g.gain.setTargetAtTime(v * .72, s + d * .55, .25); } g.gain.setTargetAtTime(0, s + d - Math.min(.07, d * .2), .035); } t += d; }
    for (const x of [o, vb]) { x.start(t0); x.stop(end); } n.start(t0, Math.random() * .5); n.stop(end);
  }
  write(t, T) {
    const S = FORM[this.mood], fight = this.mood === 'fight', sec = S[(this.bar >> 3) % S.length], i = this.bar & 7, b = sec[0] === 'B', H = (b ? CB : CA)[i], L = (b ? B : A)[i], two = sec.endsWith('2'), K = (at, m, v, d) => this.key(t + at * T, m, v, d);
    if (!fight) { // rải chậm: trầm, năm, tám, ba, tám, năm
      const p = i % 2 ? [0, 1, 3, 4, 5, 4, 3, 2] : [0, 1, 2, 3, 4, 5, 4, 3]; p.forEach((k, j) => K(j / 2, H[k], j ? .2 + (j % 4 ? 0 : .05) + (sec === 'mid' ? .05 : 0) : .4, 2.8)); if (i === 7) K(3, H[0] + 24, .16, 3);
      if (sec === 'intro') { if (i > 3) { let at = 0; for (const [m, d] of A[i]) { if (m) K(at, m, .2, 3); at += d; } } } else if (sec === 'mid') { let at = 0; for (const [m, d] of L) { if (m) { K(at, m, .42, 3); if (d >= 1) K(at, m - 12, .2, 3); } at += d; } } else { this.flute(t, T, L, two ? .3 : .27); if (two) for (const [m, at] of [[H[4] + 12, 1], [H[5] + 12, 2.5]]) K(at, m, .15, 2.6); }
    } else { // dồn dập: tay trái 3-3-2, trống cái, sáo vút lên
      [0, 1.5, 3].forEach((at, j) => { K(at, H[0], j ? .42 : .56, 1.2); K(at, H[0] + 12, .3, 1); }); for (let j = 0; j < 8; j++) if (j % 3) K(j / 2, H[2 + (j * 2 + i) % 4] + 12, .23, .9); this.drum(t, .8); this.drum(t + 1.5 * T, .5); this.drum(t + 3 * T, .62); for (const at of i % 4 === 3 ? [1, 2, 2.5, 3.25, 3.5, 3.75] : [1, 2, 2.5]) this.drum(t + at * T, .16, 1);
      if (sec === 'drive') { [[0, 5], [.75, 4], [1.5, 5], [2.5, 3], [3, 4], [3.5, 5]].forEach(([at, k]) => K(at, H[k] + 12, .34, 1.4)); if (i > 5) this.flute(t, T, i === 6 ? [[0, 2], [81, 1, 79], [84, 1]] : [[86, 3, 84], [0, 1]], .22); } else { this.flute(t, T, L, .3); if (two) { let at = 0; for (const [m, d] of L) { if (m && d >= .5) K(at, m - 12, .3, 1.6); at += d; } } }
    }
  }
}
