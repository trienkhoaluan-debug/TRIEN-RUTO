// Nối thẳng hai máy bằng WebRTC. Lời chào đi bằng bất cứ ngả nào đang thông (net.js lo), gửi lặp lại tới khi nối được nên rớt vài tin cũng không sao.
// Một kết nối lo cả nút bấm (kênh không gửi lại: tin cũ rớt thì bỏ, khỏi nghẽn) lẫn tiếng mic. Mọi thứ đều mã hoá đầu cuối, kể cả khi đi qua máy chủ chuyển tiếp TURN.
const STUN = ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'], b64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
// Danh sách máy chủ: STUN để hai máy biết địa chỉ của nhau, TURN công cộng miễn phí để chuyển tiếp khi 4G chặn nối thẳng
let ice; export const servers = () => ice ||= (async () => {
  const l = [{ urls: STUN }, { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }];
  try { const e = new TextEncoder(), h = 'staticauth.openrelay.metered.ca', username = Math.floor(Date.now() / 1000) + 86400 + ':ninja', k = await crypto.subtle.importKey('raw', e.encode('openrelayprojectsecret'), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']), credential = b64(await crypto.subtle.sign('HMAC', k, e.encode(username))); l.splice(1, 0, { urls: [`turn:${h}:80`, `turn:${h}:443?transport=tcp`, `turns:${h}:443?transport=tcp`], username, credential }); } catch { /* trang không phải https thì thôi */ }
  return l;
})();

export class Rtc {
  // call: bên gọi trước; post(m): gửi lời chào sang bên kia; on: { data, up, voice }
  constructor(call, post, on) { Object.assign(this, { call, post, on, track: null, fresh: 0, his: '', seen: 0, rtt: 0, tries: 0, open: false, dead: false, q: Promise.resolve() }); if (call) this.dial(); this.iv = setInterval(() => this.beat(), 700); }
  get live() { return this.open && performance.now() - this.seen < 2500; }
  do(f) { return this.q = this.q.then(() => this.dead ? 0 : f()).catch(() => {}); }
  make(sid) {
    this.drop(); this.sid = sid; this.mine = null; this.cs = []; this.got = 0; this.hasDesc = false; this.t0 = performance.now(); this.tries++;
    return servers().then(iceServers => {
      if (this.dead || this.sid !== sid) return; const pc = this.pc = new RTCPeerConnection({ iceServers, bundlePolicy: 'max-bundle', iceCandidatePoolSize: 1 }), ok = () => this.pc === pc;
      pc.onicecandidate = e => { if (ok() && e.candidate?.candidate) { this.cs.push([e.candidate.candidate, e.candidate.sdpMid, e.candidate.sdpMLineIndex]); clearTimeout(this.soon); this.soon = setTimeout(() => this.say(), 60); } };
      pc.ontrack = e => { if (ok()) this.on.voice?.(e.streams[0] || new MediaStream([e.track])); };
      pc.onconnectionstatechange = () => { if (ok() && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) this.lost(); };
      const dc = this.dc = pc.createDataChannel('i', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
      dc.onopen = () => { if (!ok()) return; this.open = true; this.seen = performance.now(); this.tries = 0; this.say(); this.on.up?.(true); pc.getStats().then(s => { const v = [...s.values()], t = v.find(x => x.type === 'transport' && x.selectedCandidatePairId), p = t ? s.get(t.selectedCandidatePairId) : v.find(x => x.type === 'candidate-pair' && x.state === 'succeeded' && x.nominated); this.far = p ? [p.localCandidateId, p.remoteCandidateId].some(i => s.get(i)?.candidateType === 'relay') : false; this.on.up?.(true); }).catch(() => {}); }; dc.onclose = () => { if (ok()) this.lost(); };
      dc.onmessage = e => { if (!ok() || typeof e.data !== 'string') return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d && typeof d === 'object') { this.seen = performance.now(); this.on.data(d); } };
    });
  }
  dial() { const sid = Date.now(); this.do(async () => { await this.make(sid); this.tx = this.pc.addTransceiver('audio', { direction: 'sendrecv' }); await this.voice(); await this.pc.setLocalDescription(); this.mine = this.pc.localDescription; this.say(); }); }
  // Vừa được phép dùng mic: trình duyệt mới chịu đưa địa chỉ thật trong nhà (trước đó chỉ đưa tên giả), nên chưa nối được thì thử lại từ đầu ngay
  again() { if (this.dead || this.live || this.fresh) return; this.fresh = 1; if (this.call) { this.tries = 0; this.dial(); } else this.post({ re: 1 }); }
  // Các loại địa chỉ hai bên tìm được: trong nhà (n), ngoài mạng (m), trạm chuyển tiếp (t). Hiện ở phòng chờ để biết vì sao chưa nối thẳng
  get note() { const f = l => { let n = 0, m = 0, t = 0; for (const c of l || []) { const s = c[0]; / typ host/.test(s) ? n++ : / typ relay/.test(s) ? t++ : m++; } return `n${n}m${m}t${t}`; }; return `${f(this.cs)}-${f(this.rc)}`; }
  // Gửi nguyên trạng thái của mình: lời mời hoặc lời đáp, cùng mọi địa chỉ đã tìm được
  say() { if (!this.dead && this.mine) this.post({ i: this.sid, o: this.call ? 1 : 0, d: [this.mine.type, this.mine.sdp], c: this.cs }); }
  hear(m) {
    if (m?.re && this.call && !this.live && !this.dead) { if (performance.now() - this.t0 > 2500) { this.tries = 0; this.dial(); } return; }
    if (this.dead || !Number.isSafeInteger(m?.i) || !Array.isArray(m.d) || !Array.isArray(m.c) || !!m.o === this.call) return;
    this.do(async () => {
      if (!this.call && m.i > (this.sid || 0)) await this.make(m.i); // bên gọi làm lại từ đầu; lời mời cũ tới muộn thì bỏ qua
      if (m.i !== this.sid || !this.pc) return; const pc = this.pc;
      if (!this.hasDesc) { this.hasDesc = true; await pc.setRemoteDescription({ type: m.d[0], sdp: m.d[1] }); if (!this.call) { this.tx = pc.getTransceivers()[0]; if (this.tx) this.tx.direction = 'sendrecv'; await this.voice(); await pc.setLocalDescription(); this.mine = pc.localDescription; this.say(); } }
      this.rc = m.c; while (this.got < m.c.length && this.got < 60) { const [candidate, sdpMid, sdpMLineIndex] = m.c[this.got++]; await pc.addIceCandidate({ candidate, sdpMid, sdpMLineIndex }).catch(() => {}); }
    });
  }
  beat() {
    if (this.dead) return; if (this.live) return; const w = performance.now() - this.t0;
    if (this.open && performance.now() - this.seen > 6000) return this.lost(); if (this.mine && !this.open && w < 25000) this.say();
    if (this.call && !this.open && w > (this.tries < 4 ? 14000 : 30000)) this.dial();
  }
  lost() { const was = this.open; this.drop(); if (was) this.on.up?.(false); this.t0 = performance.now() - 12000; }
  put(d) { if (!this.live || this.dc.readyState !== 'open' || this.dc.bufferedAmount > 60000) return false; try { this.dc.send(JSON.stringify(d)); return true; } catch { return false; } }
  // Đổi tiếng gửi đi, không phải bắt tay lại
  async voice(track = this.track) { this.track = track; try { await this.tx?.sender.replaceTrack(track); } catch { /* kết nối vừa đóng */ } }
  drop() { this.open = false; const { pc, dc } = this; this.pc = this.dc = this.tx = null; clearTimeout(this.soon); try { dc?.close(); } catch { /* bỏ qua */ } try { pc?.close(); } catch { /* bỏ qua */ } }
  close() { this.dead = true; clearInterval(this.iv); this.drop(); }
}
