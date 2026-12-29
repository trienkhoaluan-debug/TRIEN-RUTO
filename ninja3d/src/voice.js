// Tiếng mic đi đường vòng, dùng khi hai máy không nối thẳng được. Máy chủ trung gian là của công cộng nên tiếng luôn được mã hoá đầu cuối (ECDH P-256 + AES-GCM):
// không có khoá thì không gửi, máy chủ chỉ thấy dữ liệu rối. Nén ADPCM 4 bit, 12 kHz, mỗi tin 100 ms, im lặng thì không gửi.
const RATE = 12000, N = 1200;
const STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IDX = [-1, -1, -1, -1, 2, 4, 6, 8];
const next = (s, c) => { const st = STEP[s.i]; let d = st >> 3; if (c & 4) d += st; if (c & 2) d += st >> 1; if (c & 1) d += st >> 2; s.p = Math.max(-32768, Math.min(32767, s.p + (c & 8 ? -d : d))); s.i = Math.max(0, Math.min(88, s.i + IDX[c & 7])); return s.p; };
// Mỗi tin tự đủ: 3 byte đầu ghi trạng thái, mất tin này không làm hỏng tin sau
export function squeeze(f, s) { const o = new Uint8Array(3 + (f.length >> 1)); o[0] = s.p >> 8 & 255; o[1] = s.p & 255; o[2] = s.i; for (let i = 0; i < f.length; i++) { let d = Math.max(-32768, Math.min(32767, f[i] * 32767)) - s.p, c = 0, st = STEP[s.i]; if (d < 0) { c = 8; d = -d; } if (d >= st) { c |= 4; d -= st; } st >>= 1; if (d >= st) { c |= 2; d -= st; } st >>= 1; if (d >= st) c |= 1; next(s, c); o[3 + (i >> 1)] |= i & 1 ? c : c << 4; } return o; }
export function expand(b) { const s = { p: (b[0] << 8 | b[1]) << 16 >> 16, i: Math.min(88, b[2]) }, o = new Float32Array((b.length - 3) * 2); for (let i = 0; i < o.length; i++) o[i] = next(s, b[3 + (i >> 1)] >> (i & 1 ? 0 : 4) & 15) / 32768; return o; }
const b64 = u => { let s = ''; for (const c of u) s += String.fromCharCode(c); return btoa(s); }, un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

// ---------- Khoá ----------
export class Lock {
  constructor() { const k = globalThis.crypto?.subtle; this.ok = !!k; if (k) this.own = k.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']).then(async p => { this.k = p; this.pub = b64(new Uint8Array(await k.exportKey('raw', p.publicKey))); }).catch(() => { this.ok = false; }); }
  // Trả về khoá chung với người kia; hai chiều dùng hai số thứ tự riêng nên không bao giờ trùng
  async meet(pub) { await this.own; const k = crypto.subtle, his = await k.importKey('raw', un(pub), { name: 'ECDH', namedCurve: 'P-256' }, false, []), h = await k.digest('SHA-256', await k.deriveBits({ name: 'ECDH', public: his }, this.k.privateKey, 256)); return k.importKey('raw', h.slice(0, 16), 'AES-GCM', false, ['encrypt', 'decrypt']); }
}
const iv = (side, n) => { const v = new Uint8Array(12); v[0] = side; new DataView(v.buffer).setUint32(8, n); return v; };
export const seal = async (key, side, n, u) => b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv(side, n) }, key, u)));
export const unseal = async (key, side, n, s) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv(side, n) }, key, un(s)));

// ---------- Thu ----------
const CODE = `registerProcessor('nva-ear',class extends AudioWorkletProcessor{constructor(){super();this.k=sampleRate/${RATE};this.a=0;this.s=0;this.c=0;this.b=new Float32Array(${N});this.n=0}process(i){const x=i[0][0];if(x)for(let j=0;j<x.length;j++){this.s+=x[j];this.c++;this.a++;if(this.a>=this.k){this.a-=this.k;this.b[this.n++]=this.s/this.c;this.s=this.c=0;if(this.n===${N}){this.port.postMessage(this.b.slice());this.n=0}}}return true}})`;
export class Ear { // on(khúc 100 ms, độ to, có đang nói không)
  constructor(ac, stream, on) { this.ac = ac; this.on = on; this.floor = .004; this.hang = 0; this.src = ac.createMediaStreamSource(stream); const a = this.lp = ac.createBiquadFilter(), h = this.hp = ac.createBiquadFilter(); a.type = 'lowpass'; a.frequency.value = 5000; h.type = 'highpass'; h.frequency.value = 110; this.src.connect(h).connect(a); this.go(); }
  async go() {
    const ac = this.ac; try { if (!ac.nvaEar) { const u = URL.createObjectURL(new Blob([CODE], { type: 'text/javascript' })); ac.nvaEar = ac.audioWorklet.addModule(u); } await ac.nvaEar; if (this.dead) return; this.w = new AudioWorkletNode(ac, 'nva-ear', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit' }); this.w.port.onmessage = e => this.take(e.data); }
    catch { if (this.dead) return; const w = this.w = ac.createScriptProcessor(4096, 1, 1), k = ac.sampleRate / RATE; let a = 0, s = 0, c = 0, n = 0; const b = new Float32Array(N); w.onaudioprocess = e => { for (const x of e.inputBuffer.getChannelData(0)) { s += x; c++; a++; if (a >= k) { a -= k; b[n++] = s / c; s = c = 0; if (n === N) { this.take(b.slice()); n = 0; } } } }; }
    this.mute = ac.createGain(); this.mute.gain.value = 0; this.lp.connect(this.w).connect(this.mute).connect(ac.destination); // phải nối tới loa thì trình duyệt mới chạy; âm lượng bằng 0 nên không vọng
  }
  take(f) { let s = 0; for (const x of f) s += x * x; const v = Math.sqrt(s / f.length); this.floor = v < this.floor ? v * .3 + this.floor * .7 : Math.min(.02, this.floor * 1.015 + 1e-5); const talk = v > Math.max(.006, this.floor * 2.4); this.hang = talk ? 6 : Math.max(0, this.hang - 1); this.level = v; this.on(f, v, this.hang > 0); }
  close() { this.dead = true; try { this.src.disconnect(); this.lp.disconnect(); this.w?.disconnect(); this.mute?.disconnect(); if (this.w?.port) this.w.port.onmessage = null; } catch { /* đã đóng */ } }
}

// ---------- Phát ----------
export class Mouth { // giữ sẵn một chút tiếng để mạng rung không làm vấp
  constructor(ac) { this.ac = ac; this.out = ac.createMediaStreamDestination(); this.gain = ac.createGain(); this.gain.gain.value = 1.5; const c = ac.createDynamicsCompressor(); this.gain.connect(c).connect(this.out); this.stream = this.out.stream; this.t = 0; this.n = 0; this.lag = .22; this.level = 0; this.at = -9; }
  play(n, f) {
    const ac = this.ac, now = ac.currentTime; if (n <= this.n || ac.state !== 'running') return false; const miss = n - this.n - 1; this.n = n; let s = 0; for (const x of f) s += x * x; this.level = Math.sqrt(s / f.length); this.at = performance.now();
    if (this.t < now + .01) { if (this.t > now - .6 && this.t > 0) this.lag = Math.min(.5, this.lag + .05); this.t = now + this.lag; } else if (miss > 0 && miss < 4) this.t += miss * N / RATE; if (this.t > now + 1.3) { this.t = now + this.lag; } // dồn quá nhiều thì bỏ phần cũ
    const b = ac.createBuffer(1, f.length, RATE), d = b.getChannelData(0); d.set(f); if (miss) for (let i = 0; i < 48; i++) d[i] *= i / 48; const q = ac.createBufferSource(); q.buffer = b; q.connect(this.gain); q.start(this.t); this.t += f.length / RATE; return true;
  }
  close() { try { this.gain.disconnect(); } catch { /* đã đóng */ } }
}
