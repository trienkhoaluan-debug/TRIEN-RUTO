// Tiếng hô của ninja, tự tổng hợp trong máy: dây thanh giả lập + bộ cộng hưởng khoang miệng. Không dùng bản thu hay giọng mẫu của ai.
// Mỗi người một giọng: cao độ, cỡ khoang miệng, độ khàn, độ thở. Dựng sẵn lúc hai bên chào sân nên không phải tải gì thêm.
// Khẩu hình nguyên âm (Hz) của người lớn; nhân với cỡ khoang miệng của từng ninja
const F = { a: [760, 1260, 2550], e: [560, 1800, 2520], i: [310, 2200, 2950], o: [560, 900, 2450], u: [330, 760, 2300], w: [470, 1240, 2480], A: [650, 1180, 2500], n: [270, 1300, 2300] }, B = [85, 100, 150, 230, 300];
// Giọng: f cao độ, k khoang miệng, r khàn, b thở, s nhịp nói; rồi tiếng vào trận, tuyệt kỹ, thắng, thua. Âm: h thở ra, k bật cổ, ' chặn hơi; dấu ^ lên, _ xuống, ! hét; số là độ dài
export const VOX = {
  trien: { f: 158, k: 1.02, r: .25, b: .12, s: .95, in: "ha^2 ha!3'", ult: "hwi^2 ja!7", win: "ha_2 ha_2 ha_2", lose: "A_6" }, khang: { f: 132, k: .98, r: .1, b: .22, s: 1.05, in: "hm^4", ult: "ha!6'", win: "hm_2 hm_4", lose: "u_7" },
  mua: { f: 262, k: 1.17, r: .06, b: .2, s: .95, in: "je^3'", ult: "ha^2 i!6", win: "hi_2 hi_2 hi_2", lose: "aw_6" }, bao: { f: 104, k: .9, r: .35, b: .1, s: 1.15, in: "hu3 ha!3'", ult: "hoa!9", win: "ha_3 ha_3", lose: "hw_7" },
  kha: { f: 205, k: 1.1, r: .12, b: .16, s: .85, in: "he^2 he!2'", ult: "a^2 ja!6", win: "he_2 he_2 he_2 he_2", lose: "ue_5" }, than: { f: 118, k: .93, r: .55, b: .18, s: 1.1, in: "hw_5", ult: "hAa!9", win: "ha_4", lose: "hu_8" },
  chop: { f: 168, k: 1.04, r: .16, b: .12, s: .9, in: "hai!3'", ult: "ha^2 a!8", win: "hw^2 ha_3", lose: "a_5'" }, thach: { f: 92, k: .85, r: .45, b: .1, s: 1.25, in: "hum_5", ult: "hoa!10", win: "hu_3 hu_4", lose: "o_8" },
  khanh: { f: 142, k: .97, r: .3, b: .2, s: 1, in: "hu4 ha!3'", ult: "ha^3 a!11", win: "hA_5", lose: "ha_8" }, dieu: { f: 238, k: 1.13, r: .05, b: .3, s: 1, in: "hu^3 i^3", ult: "hui!8", win: "hi^2 a_4", lose: "ui_6" },
  suong: { f: 246, k: 1.16, r: .03, b: .38, s: 1.15, in: "hw_5", ult: "hia!7", win: "hm^4", lose: "ha_7" }, tre: { f: 126, k: .95, r: .28, b: .12, s: 1, in: "hAj!3'", ult: "zo^2 ta!7", win: "ha_3 ha_2 ha_2", lose: "oj_6" },
  mong: { f: 228, k: 1.14, r: .04, b: .42, s: 1.3, in: "hw^3 u_4", ult: "ha^4 u_6", win: "hu_2 hu_2 hu_3", lose: "A_8" }, long: { f: 98, k: .87, r: .62, b: .12, s: 1.2, in: "hm_3 ha!3'", ult: "hoa!12", win: "ha_3 ha_3 ha_4", lose: "hw_8" },
  blue: { f: 212, k: 1.09, r: .1, b: .14, s: .82, in: "ho^2 ho!2'", ult: "ja^2 ha!6", win: "hi_2 hi_2 ha_3", lose: "ui_4'" }, teo: { f: 136, k: .97, r: .08, b: .3, s: 1.4, in: "a^3 ha_6", ult: "ha!3'", win: "hA_4", lose: "hAi_8" },
  roi: { f: 110, k: .92, r: .8, b: .3, s: 1.05, in: "ku3'", ult: "hwa!9", win: "hu_3'", lose: "hw_9" }, muc: { f: 146, k: .99, r: .14, b: .24, s: 1.1, in: "hw^3'", ult: "hAj!5'", win: "hm_5", lose: "u_6" },
  cu: { f: 288, k: 1.27, r: .06, b: .12, s: .8, in: "je^2 he!2'", ult: "hui^3 i!5", win: "hi_1 hi_1 hi_1 hi_2", lose: "aw_4 u_3" }, khe: { f: 112, k: .94, r: .3, b: .6, s: 1.5, in: "hu_7", ult: "ho^3 u_9", win: "hu_5", lose: "hA_9" },
  can: { f: 124, k: .93, r: .18, b: .1, s: 1.2, in: "hm_4'", ult: "hA!4 ha!6'", win: "hm^5", lose: "w_7" }, gai: { f: 174, k: 1.01, r: .22, b: .12, s: .92, in: "ha^2 ha^2 ha!2'", ult: "ja^2 hoa!7", win: "ha_2 ha_2 hi_2 ha_3", lose: "oi_5" },
  dim: { f: 162, k: 1.04, r: .06, b: .2, s: 1, in: "hm^3 he!2'", ult: "hu^4 ha!8", win: "hm_2 hm_4", lose: "u_4 hw_5" },
  ong: { f: 224, k: 1.12, r: .09, b: .18, s: .95, in: "hm^2 je!2'", ult: "zo^2 ha!7", win: "hm_2 hi^3", lose: "u_3 a_4" }, chai: { f: 108, k: .9, r: .38, b: .16, s: 1.1, in: "ho^3 ho!3'", ult: "zo^3 ta!9", win: "ha_3 ha_3 ha_4", lose: "ho_4 hw_6" }, cuoc: { f: 146, k: .99, r: .22, b: .13, s: .95, in: "ha^2 ha^2 hi!4'", ult: "ho^3 ha^3 ha!9", win: "ha_2 hi^3'", lose: "ha_3 u_5" }, nan: { f: 252, k: 1.16, r: .05, b: .2, s: .88, in: "ne^2 ha^3'", ult: "zo^2 ha^2 i!5", win: "hi_2 hi_2 hi^3", lose: "oj_3 a_4" }
};
const ABC = { a: 'a', e: 'e', i: 'i', j: 'i', o: 'o', u: 'u', w: 'w', A: 'A', m: 'n', n: 'n' };
// "ha^2 ja!7" thành danh sách âm tiết
export const parse = t => t.split(' ').map(w => { const m = /^([hkzt]?)([aeijouwAmn]+)([\^_!]?)(\d+)?(')?$/.exec(w); if (!m) throw new Error('âm lạ ' + w); return { on: m[1], v: [...m[2]].map(c => ABC[c]), up: m[3], d: .06 + (+m[4] || 2) * .055, cut: !!m[5] }; });
let sd = 1; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 1073741823.5 - 1; };
// Tổng hợp một câu hô, trả về mảng mẫu âm. vary: lệch cao độ cho đỡ lặp
export function sing(id, text, rate = 24000, vary = 0) {
  const V = VOX[id], S = parse(text); sd = 77 + text.length * 131 + Math.round((vary + 2) * 997) + id.length * 31; const f0 = V.f * (1 + vary * .06), n = S.map(s => Math.round(s.d * V.s * rate)), gap = Math.round(.035 * V.s * rate), len = n.reduce((a, b) => a + b, 0) + gap * S.length + Math.round(rate * .12), out = new Float32Array(len), z = B.map(() => [0, 0]), hz = B.map(() => [0, 0]);
  let at = 0, ph = 0, tilt = 0, wob = 0, sub = 0, jit = 0, cur = null, nz = 0; S.forEach((s, q) => { const N = n[q], hot = s.up === '!' ? 1 : 0, on = s.on === 'h' ? .05 : s.on ? .028 : .012;
    for (let i = 0; i < N + gap; i++) { const t = i / rate, k = Math.min(1, i / N), T = N / rate, seg = Math.min(s.v.length - 1, k * s.v.length * .999), a = F[s.v[Math.floor(Math.max(0, seg - .35))]], b = F[s.v[Math.min(s.v.length - 1, Math.floor(Math.max(0, seg - .35)) + 1)]], g = s.v.length > 1 ? Math.min(1, Math.max(0, (seg - .35) % 1 * 1.6)) : 0;
      const sh = s.up === '^' ? .9 + .42 * k : s.up === '_' ? 1.1 - .34 * k : s.up === '!' ? 1.16 + .34 * Math.sin(Math.min(1, k * 1.5) * 1.57) - .3 * Math.max(0, k - .62) : 1.02 - .1 * k;
      if (i % 40 === 0) { wob = wob * .9 + rnd() * .012; const tr = [0, 1, 2].map(j => (a[j] + (b[j] - a[j]) * g) * V.k * (hot && j === 0 ? 1.1 : 1)), all = [...tr, 3500 * V.k, 4400 * V.k]; cur = all.map((f, j) => { f = Math.min(f, rate * .46); const bw = B[j] * (1 + V.b * .8) * (hot ? .85 : 1), r = Math.exp(-Math.PI * bw / rate), c = 2 * r * Math.cos(2 * Math.PI * f / rate); return [1 - c + r * r, c, -r * r]; }); }
      const f = f0 * sh * (1 + wob + Math.sin(t * 34) * .008 * k + jit), voice = t < on * .55 ? 0 : Math.min(1, (t - on * .55) / .022), env = i >= N ? Math.max(0, 1 - (i - N) / (gap * (s.cut ? .18 : .9))) * (s.cut ? .5 : .32) : Math.min(1, t / .012) * (hot ? 1 - .25 * k : 1 - .5 * k * k) * (s.cut && k > .88 ? 1 - (k - .88) * 4 : 1);
      ph += f / rate; if (ph >= 1) { ph -= 1; sub ^= 1; jit = rnd() * (.006 + V.r * .03); }
      const oq = hot ? .48 : .6, p = ph < oq ? ph / oq : 1, src = (p < 1 ? 2 * p - 3 * p * p : 0) * (1 - (sub ? V.r * .55 : 0)); tilt += (src - tilt) * (hot ? .72 : .5); nz = nz * .45 + rnd() * .55;
      const br = nz * ((V.b * .32 + V.r * .12) * (p < 1 ? 1 : .35) * voice + (t < on ? (s.on === 'h' ? .75 : s.on === 'z' ? .3 : s.on ? .9 * (t < .008 ? 1 : .12) : 0) : 0)); let x = (tilt * 1.5 * voice + br * .5) * env * (1 + hot * .3);
      for (let j = 0; j < 5; j++) { const c = cur[j], m = z[j], y = c[0] * x + c[1] * m[0] + c[2] * m[1]; m[1] = m[0]; m[0] = y; x = y; } out[at++] = x; } });
  // Bỏ tần số một chiều, gằn nhẹ cho ra tiếng hét, thêm chút vọng của sân đấu, rồi chỉnh cho mọi người to bằng nhau
  let lo = 0, pk = 0; for (let i = 0; i < len; i++) { lo += (out[i] - lo) * .012; out[i] -= lo; pk = Math.max(pk, Math.abs(out[i])); } for (let i = 0; i < len; i++) out[i] = Math.tanh(out[i] / pk * (1.5 + V.r * 1.4)); const d1 = Math.round(rate * .031), d2 = Math.round(rate * .047); for (let i = len - 1; i >= d2; i--) out[i] += out[i - d1] * .16 + out[i - d2] * .11;
  let e = 0, m = 0; for (const x of out) { e += x * x; m = Math.max(m, Math.abs(x)); } const gain = Math.min(.92 / m, .2 / Math.sqrt(e / len)); for (let i = 0; i < len; i++) out[i] *= gain * Math.min(1, (len - i) / (rate * .02)); return out;
}
// Trúng đòn: ba tiếng ngắn khác nhau, lấy nguyên âm hợp với giọng
export const OUCH = id => { const h = VOX[id].f > 200; return h ? ["a_1'", "e_1'", "ui_2'"] : ["hw_1'", "u_1'", "A_2'"]; };
// Dàn tiếng hô của một trận: dựng dần khi rảnh, mỗi lần một câu
export class Choir {
  constructor(ac, to) { this.ac = ac; this.out = ac.createGain(); this.out.gain.value = .55; this.out.connect(to); this.m = new Map(); this.q = []; this.last = {}; }
  ready(ids) { const want = new Set(ids); for (const k of this.m.keys()) if (!want.has(k.split(':')[0])) this.m.delete(k); this.q = []; for (const id of want) for (const [k, t] of [['in', VOX[id].in], ['ult', VOX[id].ult], ...OUCH(id).map((t, i) => ['o' + i, t]), ['win', VOX[id].win], ['lose', VOX[id].lose]]) if (!this.m.has(id + ':' + k)) this.q.push([id, k, t]); }
  work() { const j = this.q.shift(); if (!j) return false; this.make(...j); return true; }
  make(id, k, t) { const rate = 24000, d = sing(id, t, rate, k[0] === 'o' ? +k[1] - 1 : 0), b = this.ac.createBuffer(1, d.length, rate); b.getChannelData(0).set(d); this.m.set(id + ':' + k, b); return b; }
  // who: 0 hoặc 1; pan: đối thủ nghe lệch và nhỏ hơn
  say(id, k, who = 0, vol = 1) { const t = this.ac.currentTime; if (k === 'o') { if (t < (this.last[who] || 0)) return; this.last[who] = t + .75; k += (this.n = ((this.n || 0) + 1) % 3); } else this.last[who] = t + 1.1; const b = this.m.get(id + ':' + k) || (this.q = this.q.filter(j => j[0] !== id || j[1] !== k), this.make(id, k, k[0] === 'o' ? OUCH(id)[+k[1]] : VOX[id][k])), s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; s.playbackRate.value = 1 + (Math.random() - .5) * .06; g.gain.value = vol * (who ? .7 : 1) * (k[0] === 'o' ? .7 : 1); s.connect(g).connect(this.out); s.start(); }
}
