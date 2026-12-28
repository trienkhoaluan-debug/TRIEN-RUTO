// Âm thanh & nhạc sinh bằng Web Audio. Giai điệu ngũ cung được chọn ngẫu nhiên mỗi lần chơi.
let ac, out, mus, noise, timer, on = { sfx: true, music: true };
export function unlock() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); const cp = ac.createDynamicsCompressor(); cp.connect(ac.destination);
  out = ac.createGain(); out.gain.value = on.sfx ? .5 : 0; out.connect(cp); mus = ac.createGain(); mus.gain.value = on.music ? .11 : 0; mus.connect(cp);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  loop();
}
export function setAudio(o) { Object.assign(on, o); if (ac) { out.gain.value = on.sfx ? .5 : 0; mus.gain.value = on.music ? .11 : 0; } }
function tone(f0, f1, d, type = 'sine', v = .4, t = ac.currentTime, to = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .02); }
function hiss(f0, f1, d, v = .4, q = 1, t = ac.currentTime, to = out) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * .5); s.stop(t + d); }
const S = {
  swing: () => hiss(900, 2600, .13, .3, 1.2), dash: () => hiss(500, 3000, .22, .35, .8), hit: () => { tone(190, 60, .12, 'square', .22); hiss(1800, 500, .09, .5); },
  heavy: () => { tone(130, 38, .3, 'sine', .8); hiss(900, 200, .2, .5); }, boom: () => { tone(110, 30, .5, 'sine', .9); hiss(700, 90, .45, .7, .6); }, pop: () => { for (let i = 0; i < 7; i++) hiss(2600 + 900 * Math.random(), 500, .05, .55, 1.4, ac.currentTime + i * .045 + Math.random() * .03); }, water: () => { hiss(400, 2400, .45, .5, 2); tone(300, 900, .3, 'sine', .2); },
  cast: () => { tone(420, 880, .18, 'triangle', .25); }, ult: () => { tone(90, 420, .5, 'sawtooth', .22); hiss(300, 4000, .6, .35); tone(660, 1320, .4, 'triangle', .2); },
  fire: () => { hiss(300, 1500, .5, .8, .7); tone(150, 60, .45, 'sawtooth', .2); }, puff: () => hiss(1400, 300, .2, .45, .8), beast: () => { tone(70, 240, .35, 'sawtooth', .4); tone(240, 50, .9, 'sawtooth', .35, ac.currentTime + .3); hiss(200, 1600, .9, .6); },
  slash: () => { hiss(2600, 7200, .12, .3, 1.6); hiss(700, 1900, .14, .22, 1); }, cut: () => { hiss(5200, 900, .13, .6, .8); tone(150, 52, .14, 'sine', .5); }, clang: () => { [1720, 2590, 3870, 5210].forEach((f, i) => tone(f, f * .992, .5 - i * .08, 'triangle', .13 - i * .02)); hiss(6000, 3000, .06, .5); }, guard: () => { tone(230, 90, .12, 'square', .14); hiss(1500, 500, .1, .45); }, step: () => hiss(420, 160, .06, .16, .8), coin: () => { tone(1320, 1320, .07, 'triangle', .2); tone(1980, 1980, .28, 'triangle', .2, ac.currentTime + .07); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, f, .22, 'sine', .22, ac.currentTime + i * .07)), kill: () => { tone(98, 49, .7, 'triangle', .8); [392, 587].forEach((f, i) => tone(f, f, .3, 'triangle', .22, ac.currentTime + .08 + i * .1)); },
  tick: () => tone(660, 660, .1, 'triangle', .3), go: () => { tone(120, 50, .6, 'sine', .9); tone(880, 880, .4, 'triangle', .3); }, ui: () => tone(500, 700, .06, 'triangle', .2), over: () => [392, 440, 587, 784].forEach((f, i) => tone(f, f, .5, 'triangle', .25, ac.currentTime + i * .14)),
};
export const sfx = (k, vol = 1) => { if (ac && on.sfx && vol > .05) { try { out.gain.value = .5 * Math.min(1, .35 + vol * .65); S[k]?.(); } catch { /* bỏ qua lỗi âm thanh */ } } };
function loop() {
  const sc = [0, 2, 5, 7, 9, 12, 14, 17], beat = .27; let next = ac.currentTime + .2, n = 0, at = 3, ph = [];
  const mk = () => Array.from({ length: 16 }, (_, i) => { if (Math.random() < (i % 2 ? .55 : .15)) return -1; at = Math.max(0, Math.min(7, at + (Math.random() * 5 | 0) - 2)); return at; });
  let A = mk(), B = mk(); clearInterval(timer);
  timer = setInterval(() => { if (ac.state !== 'running' || document.hidden) { next = ac.currentTime + .2; return; }
    while (next < ac.currentTime + .4) { const s = n % 16, bar = (n / 16 | 0); if (s === 0) { if (bar % 16 === 15) { A = mk(); B = mk(); } ph = bar % 4 < 2 ? A : B; }
      if (on.music) { const root = [0, 0, 5, 7][bar % 4]; if (s % 8 === 0) tone(73.4 * 2 ** (root / 12), 73.4 * 2 ** (root / 12), beat * 5, 'triangle', .6, next, mus); if ([0, 6, 8, 14].includes(s)) tone(120, 48, .2, 'sine', .9, next, mus); if (s % 4 === 2) hiss(5000, 7000, .05, .22, 1, next, mus);
        if (ph[s] >= 0) { const f = 293.7 * 2 ** (sc[ph[s]] / 12); tone(f * 1.02, f, .5, 'triangle', .42, next, mus); tone(f * 2, f * 2, .18, 'sine', .15, next, mus); } }
      n++; next += beat; } }, 120);
}
