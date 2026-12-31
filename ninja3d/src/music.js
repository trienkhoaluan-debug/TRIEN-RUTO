// Nhạc nền tự soạn riêng cho game: "Sáo Qua Triền Đê", sáo trúc dẫn suốt bài, đàn tranh rải nhẹ, giọng Sol ngũ cung. Không lấy từ bài có sẵn nào.
// Tiếng đàn và tiếng sáo đều tính bằng toán lúc mở game, không cần tải file nhạc.
const hz = m => 440 * 2 ** ((m - 69) / 12), rnd = (a, b) => a + Math.random() * (b - a);
// Mỗi nốt: [cao độ MIDI (0 là nghỉ), số phách, luyến từ nốt nào]. G5 = 79. Hai nhịp liền nhau thổi trên một hơi
const A = [
  [[74, 1.5], [76, .5], [79, 2, 76]], [[76, .5], [74, .5], [71, 1], [74, 2, 71]], [[76, 1], [79, .5], [81, .5], [83, 1.5, 81], [81, .5]], [[79, 3, 81], [0, 1]],
  [[83, 1.5, 81], [81, .5], [79, 1], [76, 1]], [[79, .5], [76, .5], [74, 2, 76], [71, 1]], [[69, 1], [71, .5], [74, .5], [76, 1, 74], [74, .5], [71, .5]], [[67, 3, 69], [0, 1]]];
const B = [
  [[86, 2, 83], [83, .5], [81, .5], [83, 1]], [[81, .5], [79, .5], [76, 1], [79, 2, 76]], [[81, .75], [83, .25], [86, 1], [88, 1.5, 86], [86, .5]], [[83, 3, 86], [0, 1]],
  [[88, 1, 86], [86, .5], [83, .5], [86, 1], [81, 1]], [[83, .5], [81, .5], [79, 1], [81, 2, 79]], [[76, .5], [79, .5], [81, 1], [83, .5], [81, .5], [79, .5], [76, .5]], [[79, 3, 76], [0, 1]]];
// Hợp âm mỗi nhịp: nốt trầm, rồi các nốt rải. Sảnh sáng và êm; trong trận ngả sang Mi thứ
const G = [43, 50, 55, 59, 62, 67], Em = [40, 47, 52, 55, 59, 64], C = [36, 43, 52, 55, 59, 64], D = [38, 45, 50, 54, 57, 62], Am = [45, 52, 57, 60, 64, 69], CA = [G, Em, C, G, Em, G, D, G], CB = [G, C, D, Em, Am, D, C, G], FA = [Em, G, C, G, Em, G, D, Em], FB = [Em, C, D, Em, Am, D, C, Em];
// Bè sáo trầm: mỗi nhịp một nốt ngân
const LA = [59, 59, 64, 62, 64, 62, 57, 59], LB = [62, 64, 66, 67, 64, 66, 64, 62];
const FORM = { calm: ['intro', 'A', 'A2', 'B', 'mid', 'A2', 'B2', 'mid'], fight: ['drive', 'A', 'B', 'A2', 'drive', 'B2'] };

// Một dây đàn tranh: gảy gần đầu dây, bội âm sáng lúc đầu rồi dịu nhanh, ngân mảnh
function string(ac, m) {
  const sr = 24000, f = hz(m), d = 3 - (m - 36) * .025, n = sr * d | 0, b = ac.createBuffer(1, n, sr), o = b.getChannelData(0), inh = .00004, P = Math.min(18, 9000 / f | 0);
  for (let k = 1; k <= P; k++) { const w = 2 * Math.PI * f * k * Math.sqrt(1 + inh * k * k) / sr, a0 = Math.abs(Math.sin(Math.PI * k * .19)) / k ** 1.15 * Math.exp(-k * (m > 70 ? .2 : .07)), q = Math.exp(-(1.1 + k * .8 + (m - 36) * .04) / sr), c = 2 * Math.cos(w); let x = -Math.sin(w), y = 0, a = a0; for (let i = 0; i < n; i++) { o[i] += y * a; const z = c * y - x; x = y; y = z; a *= q; } }
  let l = 0, mx = 0; for (let i = 0; i < sr * .012; i++) { l += (Math.random() * 2 - 1 - l) * .4; o[i] += l * .22 * Math.exp(-i / sr * 420); } for (let i = 0; i < n; i++) { const e = Math.min(1, i / 30) * Math.min(1, (n - i) / (sr * .25)); o[i] *= e; mx = Math.max(mx, Math.abs(o[i])); } for (let i = 0; i < n; i++) o[i] /= mx; return b;
}
function room(ac) { const n = ac.sampleRate * 2.3 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const o = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const k = i / n; l += (Math.random() * 2 - 1 - l) * (.6 - .45 * k); o[i] = l * (1 - k) ** 2.6 * (i < ac.sampleRate * .012 ? 0 : 1); } } return b; }

export class Music {
  constructor(ac, dest, noise) { Object.assign(this, { ac, dest, noise, on: true, mood: null, keys: new Map(), next: 0, bar: 0 }); const r = ac.createConvolver(); r.buffer = room(ac); this.rev = ac.createGain(); this.rev.gain.value = .6; this.rev.connect(r).connect(dest); this.wave = ac.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, .27, .15, .045, .03, .01, .005]));
    const L = [36, 41, 46, 51, 56, 61, 66, 71, 76, 81, 86]; const make = () => { const m = L.shift(); if (m === undefined || this.dead) return; this.keys.set(m, string(ac, m)); if (this.sync) make(); else setTimeout(make, 30); }; this.make = make; }
  // Đổi tâm trạng: bài cũ nhỏ dần, bài mới vào từ đầu
  play(mood) { if (this.mood === mood) return; this.mood = mood; this.fade(); if (mood) { const g = this.bus = this.ac.createGain(); g.gain.value = this.lv = mood === 'fight' ? .8 : 1; g.connect(this.dest); g.connect(this.rev); this.next = this.ac.currentTime + .5; this.bar = 0; } }
  fade(d = .5) { const g = this.bus; if (!g) return; const t = this.ac.currentTime; g.gain.setValueAtTime(this.lv, t); g.gain.linearRampToValueAtTime(0, t + d); setTimeout(() => g.disconnect(), d * 1000 + 200); this.bus = null; }
  // Gọi đều đặn: tới gần nhịp mới thì xếp sẵn cả nhịp
  tick(ahead = .7) { if (!this.bus || this.keys.size < 11) return; const now = this.ac.currentTime; if (this.next < now - .3) this.next = now + .1; while (this.next < now + ahead) { const T = 60 / (this.mood === 'fight' ? 92 : 66); this.write(this.next, T); this.next += T * 4; this.bar++; } }
  key(t, m, v, d = 2.6) { let b = 36; for (const k of this.keys.keys()) if (Math.abs(k - m) < Math.abs(b - m)) b = k; const s = this.ac.createBufferSource(), g = this.ac.createGain(); t += rnd(0, .014); s.buffer = this.keys.get(b); s.playbackRate.value = 2 ** ((m - b) / 12); g.gain.setValueAtTime(v * rnd(.88, 1.08), t); g.gain.setValueAtTime(v, t + d * .75); g.gain.linearRampToValueAtTime(0, t + d); s.connect(g).connect(this.bus); s.start(t); s.stop(t + d + .05); }
  // Trống cái: mặt da trầm và tiếng gõ tang trống
  drum(t, v, rim) { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = rim ? 'triangle' : 'sine'; o.frequency.setValueAtTime(rim ? 900 : 118, t); o.frequency.exponentialRampToValueAtTime(rim ? 620 : 56, t + (rim ? .03 : .16)); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + (rim ? .06 : .4)); o.connect(g).connect(this.bus); o.start(t); o.stop(t + .45); }
  // Sáo trúc trên một hơi dài: các nốt liền nhau không ngắt, vuốt từ nốt láy vào nốt chính, nốt dài phồng lên rồi rung dần, hơi gió rất nhẹ
  flute(t0, T, L, v, up = 0) {
    const { ac } = this, end = t0 + T * L.reduce((a, e) => a + e[1], 0) + .4, o = ac.createOscillator(), n = ac.createBufferSource(), bp = ac.createBiquadFilter(), ng = ac.createGain(), g = ac.createGain(), vb = ac.createOscillator(), vg = ac.createGain(), va = ac.createGain(); o.setPeriodicWave(this.wave); n.buffer = this.noise; n.loop = true; bp.type = 'bandpass'; bp.Q.value = 6; ng.gain.value = .22; g.gain.setValueAtTime(0, t0); vb.frequency.value = rnd(4.6, 5.1); vg.gain.setValueAtTime(0, t0); va.gain.value = .0035 * v; vb.connect(vg).connect(o.detune); vg.connect(va).connect(g.gain); o.connect(g); n.connect(bp).connect(ng).connect(g); g.connect(this.bus);
    let t = t0, open = 0; L.forEach(([m, b, from], i) => {
      const d = b * T; if (m) { const f = hz(m + up), s = t + rnd(0, .012), more = L[i + 1]?.[0]; if (from) { if (!open) o.frequency.setValueAtTime(hz(from + up), s); else o.frequency.setTargetAtTime(hz(from + up), s, .012); o.frequency.setTargetAtTime(f, s + Math.min(.12, d * .22), .035); } else { if (!open) o.frequency.setValueAtTime(f * .988, s); o.frequency.setTargetAtTime(f, s, open ? .014 : .03); }
        bp.frequency.setValueAtTime(f * 1.01, s); g.gain.setTargetAtTime(v * rnd(.8, .88), s, open ? .04 : .06); ng.gain.setValueAtTime(open ? .4 : .75, s); ng.gain.setTargetAtTime(.2, s + .04, .07); vg.gain.setTargetAtTime(0, s, .03);
        if (d > .8) { g.gain.setTargetAtTime(v, s + d * .15, .2); vg.gain.setTargetAtTime(15, s + d * .32, .25); g.gain.setTargetAtTime(v * .62, s + d * .62, .3); } if (more) { g.gain.setTargetAtTime(v * .55, s + d - .05, .02); open = 1; } else { g.gain.setTargetAtTime(0, s + d - Math.min(.16, d * .25), .07); open = 0; } } t += d; });
    for (const x of [o, vb]) { x.start(t0); x.stop(end); } n.start(t0, Math.random() * .5); n.stop(end);
  }
  write(t, T) {
    const S = FORM[this.mood], fight = this.mood === 'fight', sec = S[(this.bar >> 3) % S.length], i = this.bar & 7, b = sec[0] === 'B', H = (fight ? b ? FB : FA : b ? CB : CA)[i], M = b ? B : A, two = sec.endsWith('2'), K = (at, m, v, d) => this.key(t + at * T, m, v, d), run = () => { for (let j = 0; j < 9; j++) this.key(t + .055 * j, [55, 57, 59, 62, 64, 67, 69, 71, 74][j], .07 + j * .012, 2); };
    if (!fight) { // đàn tranh rải thưa như nước chảy, sáo ngân ở trên
      (i % 2 ? [0, 2, 4, 5, 3, 4] : [0, 1, 3, 4, 5, 4]).forEach((k, j) => K([0, .5, 1, 2, 2.5, 3][j], H[k] + (j ? 12 : 0), (j ? .17 + (j === 3 ? .04 : 0) : .3) * (sec === 'intro' ? 1.35 : 1), 3)); if (!i && (sec === 'B' || sec === 'B2' || sec === 'intro')) run(); if (i === 7) { K(3, H[0] + 24, .12, 3); K(3.5, H[1] + 24, .1, 3); }
      if (sec === 'intro') { if (i === 2 || i === 4) this.flute(t, T, [...A[i], ...A[i + 1]], .25, -12); if (i === 6) this.flute(t, T, [...A[6], ...A[7]], .26); }
      else if (sec === 'mid') { let at = 0; for (const [m, d] of A[i]) { if (m) K(at, m, .26, 3); at += d; } if (i % 2) this.flute(t, T, [[LA[i], 3.6], [0, .4]], .13, 12); }
      else if (i % 2 === 0) { this.flute(t, T, [...M[i], ...M[i + 1]], two ? .31 : .28); if (two) { const l = b ? LB : LA; this.flute(t, T, [[l[i], 3.9], [l[i + 1], 3.6], [0, .5]], .12); } }
    } else { // trong trận: trống nhẹ giữ nhịp, đàn tranh chạy đều, sáo vẫn hát trọn câu
      [0, 1.5, 3].forEach((at, j) => K(at, H[0], j ? .3 : .4, 1.3)); for (let j = 0; j < 8; j++) if (j % 4) K(j / 2, H[2 + (j * 2 + i) % 4] + 12, .17, 1.1); this.drum(t, .5); this.drum(t + 2.5 * T, .3); for (const at of i % 4 === 3 ? [1, 2, 3, 3.5] : [1, 3]) this.drum(t + at * T, .08, 1); if (!i && b) run();
      if (sec === 'drive') { [[0, 5], [.75, 4], [1.5, 5], [2.5, 3], [3, 4], [3.5, 5]].forEach(([at, k]) => K(at, H[k] + 12, .22, 1.5)); if (i === 6) this.flute(t, T, [[0, 2], [81, 1, 79], [83, 1], [86, 3, 83], [0, 1]], .22); } else if (i % 2 === 0) { this.flute(t, T, [...M[i], ...M[i + 1]], .3); if (two) { const l = b ? LB : LA; this.flute(t, T, [[l[i], 3.9], [l[i + 1], 3.6], [0, .5]], .12); } }
    }
  }
}
