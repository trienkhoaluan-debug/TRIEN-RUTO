// Tiếng đánh sinh bằng Web Audio. Nhạc nền ở music.js.
import { Music } from './music.js';
let ac, out, mus, noise, song, now = 'calm', on = { sfx: true, music: true };
export function unlock() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  ac = new C(); const cp = ac.createDynamicsCompressor(); cp.connect(ac.destination);
  out = ac.createGain(); out.gain.value = on.sfx ? .5 : 0; out.connect(cp); mus = ac.createGain(); mus.gain.value = on.music ? .34 * soft : 0; mus.connect(cp);
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  song = new Music(ac, mus, noise); song.make(); song.play(now); setInterval(() => { if (ac.state === 'running' && !document.hidden && on.music) song.tick(); }, 150);
}
export const ctx = () => { unlock(); return ac; }; // dùng chung cho tiếng nói đi đường vòng
export const mood = m => { now = m; song?.play(m); }; // 'calm' ở sảnh, 'fight' trong trận
let soft = 1; const vol = () => { if (ac) { out.gain.value = on.sfx ? .5 : 0; mus.gain.value = on.music ? .34 * soft : 0; } };
export function setAudio(o) { Object.assign(on, o); vol(); }
export const hush = v => { const s = v ? .4 : 1; if (s !== soft) { soft = s; if (ac) mus.gain.setTargetAtTime(on.music ? .34 * soft : 0, ac.currentTime, .15); } }; // bạn đang nói thì nhạc nhỏ lại cho dễ nghe
function tone(f0, f1, d, type = 'sine', v = .4, t = ac.currentTime, to = out) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(to); o.start(t); o.stop(t + d + .02); }
function hiss(f0, f1, d, v = .4, q = 1, t = ac.currentTime, to = out) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(g).connect(to); s.start(t, Math.random() * .5); s.stop(t + d); }
const S = {
  swing: () => hiss(900, 2600, .13, .3, 1.2), dash: () => hiss(500, 3000, .22, .35, .8), hit: () => { tone(190, 60, .12, 'square', .22); hiss(1800, 500, .09, .5); },
  heavy: () => { tone(130, 38, .3, 'sine', .8); hiss(900, 200, .2, .5); }, boom: () => { tone(110, 30, .5, 'sine', .9); hiss(700, 90, .45, .7, .6); }, pop: () => { for (let i = 0; i < 7; i++) hiss(2600 + 900 * Math.random(), 500, .05, .55, 1.4, ac.currentTime + i * .045 + Math.random() * .03); }, water: () => { hiss(400, 2400, .45, .5, 2); tone(300, 900, .3, 'sine', .2); },
  cast: () => { tone(420, 880, .18, 'triangle', .25); }, ult: () => { tone(90, 420, .5, 'sawtooth', .22); hiss(300, 4000, .6, .35); tone(660, 1320, .4, 'triangle', .2); },
  fire: () => { hiss(300, 1500, .5, .8, .7); tone(150, 60, .45, 'sawtooth', .2); }, puff: () => hiss(1400, 300, .2, .45, .8), beast: () => { tone(70, 240, .35, 'sawtooth', .4); tone(240, 50, .9, 'sawtooth', .35, ac.currentTime + .3); hiss(200, 1600, .9, .6); },
  slash: () => { hiss(2600, 7200, .12, .3, 1.6); hiss(700, 1900, .14, .22, 1); }, cut: () => { hiss(5200, 900, .13, .6, .8); tone(150, 52, .14, 'sine', .5); }, clang: () => { [1720, 2590, 3870, 5210].forEach((f, i) => tone(f, f * .992, .5 - i * .08, 'triangle', .13 - i * .02)); hiss(6000, 3000, .06, .5); }, guard: () => { tone(230, 90, .12, 'square', .14); hiss(1500, 500, .1, .45); }, step: () => hiss(420, 160, .06, .16, .8), coin: () => { tone(1320, 1320, .07, 'triangle', .2); tone(1980, 1980, .28, 'triangle', .2, ac.currentTime + .07); },
  heal: () => [523, 659, 784].forEach((f, i) => tone(f, f, .22, 'sine', .22, ac.currentTime + i * .07)), kill: () => { tone(98, 49, .7, 'triangle', .8); [392, 587].forEach((f, i) => tone(f, f, .3, 'triangle', .22, ac.currentTime + .08 + i * .1)); },
  // Mộng: cánh dơi, khung cửi, thoi, hương cháy, tỉnh mộng ; Long: tiếng rồng, chém chéo, giáp vảy, vòng xoáy
  bats: () => { for (let i = 0; i < 9; i++) hiss(900 + 500 * Math.random(), 2400, .05, .3, 1.5, ac.currentTime + i * .045); [3100, 3600, 2900].forEach((f, i) => tone(f, f * 1.25, .06, 'sine', .07, ac.currentTime + .05 + i * .11)); },
  dream: () => { [146.8, 220, 293.7, 440].forEach((f, i) => tone(f * 1.04, f * .97, 2.2 - i * .3, 'triangle', .22 - i * .035, ac.currentTime + i * .1)); hiss(220, 900, 1.5, .3, 3); }, loom: () => { tone(420, 210, .07, 'square', .12); hiss(3200, 900, .1, .4, 1.2); tone(1180, 1160, .16, 'triangle', .12, ac.currentTime + .03); }, wake: () => { [880, 698, 523, 392].forEach((f, i) => tone(f, f * .9, .3, 'triangle', .2, ac.currentTime + i * .06)); hiss(3000, 300, .5, .4); },
  smoulder: () => { hiss(260, 1100, .42, .55, .8); tone(96, 44, .4, 'sine', .55); }, wyrm: () => { tone(82, 190, .22, 'sawtooth', .3); tone(190, 58, .5, 'sawtooth', .28, ac.currentTime + .2); hiss(300, 1300, .55, .4, .9); }, cross: () => { for (const d of [0, .07]) { hiss(2400, 7600, .13, .32, 1.5, ac.currentTime + d); tone(1500, 620, .1, 'triangle', .08, ac.currentTime + d); } }, scale: () => [520, 780, 1170, 1560].forEach((f, i) => tone(f, f * .995, .4, 'triangle', .12, ac.currentTime + i * .035)), vortex: () => { hiss(180, 1500, .75, .6, 2.2); tone(55, 130, .7, 'sawtooth', .22); },
  tick: () => tone(660, 660, .1, 'triangle', .3), go: () => { tone(120, 50, .6, 'sine', .9); tone(880, 880, .4, 'triangle', .3); }, ui: () => tone(500, 700, .06, 'triangle', .2), over: () => [392, 440, 587, 784].forEach((f, i) => tone(f, f, .5, 'triangle', .25, ac.currentTime + i * .14)),
};
export const sfx = (k, vol = 1) => { if (ac && on.sfx && vol > .05) { try { out.gain.value = .5 * Math.min(1, .35 + vol * .65); S[k]?.(); } catch { /* bỏ qua lỗi âm thanh */ } } };
