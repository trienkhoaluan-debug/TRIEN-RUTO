// Chơi mạng ngang hàng (WebRTC) + mic. Người tạo phòng là máy chủ của trận.
import { Peer } from 'peerjs';
const PRE = 'matnadem-v1-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const q = new URLSearchParams(location.search).get('peer'); // ?peer=localhost:9000 để dùng máy chủ kết nối riêng
const opts = () => { if (!q) return { debug: 1 }; const [host, port] = q.split(':'); return { host, port: +port || 443, path: '/', secure: !port || port === '443', debug: 1 }; };
const ERR = { 'peer-unavailable': 'Không tìm thấy phòng này. Kiểm tra lại mã hoặc nhờ bạn tạo phòng mới.', network: 'Không nối được máy chủ ghép phòng. Kiểm tra mạng rồi thử lại.', 'browser-incompatible': 'Trình duyệt này không hỗ trợ chơi mạng.' };

export class Net {
  constructor(on) { this.on = on; this.conns = new Map(); this.calls = new Map(); this.audio = new Map(); this.stream = null; this.peers = []; }
  open(id) {
    return new Promise((ok, no) => {
      const p = this.peer = id ? new Peer(id, opts()) : new Peer(opts()); let done = false;
      const to = setTimeout(() => { if (!done) { done = true; no(new Error(ERR.network)); } }, 12000);
      p.on('open', i => { done = true; clearTimeout(to); this.id = i; ok(i); });
      p.on('error', e => { const m = ERR[e.type] || (['server-error', 'socket-error', 'socket-closed'].includes(e.type) ? ERR.network : 'Lỗi kết nối: ' + e.type); if (!done) { done = true; clearTimeout(to); no(Object.assign(new Error(m), { type: e.type })); } else if (e.type === 'peer-unavailable') this.fail?.(new Error(m)); });
      p.on('disconnected', () => { if (!p.destroyed && done) setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
      p.on('call', c => { c.answer(); this.hear(c); });
    });
  }
  async host() {
    for (let i = 0; ; i++) { const code = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => ABC[b % ABC.length]).join(''); try { await this.open(PRE + code); this.code = code; break; } catch (e) { this.peer?.destroy(); if (e.type !== 'unavailable-id' || i > 3) throw e; } }
    this.isHost = true;
    this.peer.on('connection', c => { c.on('open', () => this.conns.set(c.peer, c)); c.on('data', d => { if (d && typeof d === 'object') this.on.data(c.peer, d); }); const bye = () => { if (this.conns.delete(c.peer)) { this.unhear(c.peer); this.on.leave(c.peer); } }; c.on('close', bye); c.on('error', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); }); });
    return this.code;
  }
  async join(code) {
    await this.open(); this.code = code;
    return new Promise((ok, no) => {
      const c = this.peer.connect(PRE + code, { reliable: false, serialization: 'json' }); let open = false;
      const to = setTimeout(() => no(new Error('Hết thời gian chờ. Mạng của một trong hai máy có thể đang chặn kết nối trực tiếp; thử đổi sang Wi-Fi khác hoặc 4G.')), 15000);
      this.fail = e => { clearTimeout(to); if (!open) no(e); };
      c.on('open', () => { open = true; clearTimeout(to); this.conns.set(c.peer, c); ok(); });
      c.on('data', d => { if (d && typeof d === 'object') this.on.data(c.peer, d); });
      const bye = () => { if (open) { open = false; this.on.leave(c.peer); } }; c.on('close', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); });
    });
  }
  send(d, to) { for (const [id, c] of this.conns) if ((!to || to === id) && c.open && (d.k !== 'snap' || (c.dataChannel?.bufferedAmount || 0) < 60000)) c.send(d); }

  // --- Mic: mỗi người bật mic sẽ gọi tới từng người trong phòng ---
  async mic(want) {
    if (!want) { this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; for (const c of this.calls.values()) c.close(); this.calls.clear(); return false; }
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Thiết bị này không cho game dùng mic.');
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { throw new Error(e.name === 'NotFoundError' ? 'Không tìm thấy mic.' : 'Mic đang bị chặn. Hãy cấp quyền mic cho game trong cài đặt.'); }
    this.roster(this.peers); return true;
  }
  roster(ids) {
    this.peers = ids.filter(i => typeof i === 'string' && i !== this.id);
    for (const [id, c] of this.calls) if (!this.peers.includes(id)) { c.close(); this.calls.delete(id); }
    if (this.stream) for (const id of this.peers) if (!this.calls.has(id)) { const c = this.peer.call(id, this.stream); if (c) { this.calls.set(id, c); c.on('close', () => { if (this.calls.get(id) === c) this.calls.delete(id); }); } }
  }
  hear(c) {
    c.on('stream', s => { this.unhear(c.peer); const a = new Audio(); a.srcObject = s; a.autoplay = true; a.playsInline = true; a.play().catch(() => {}); this.audio.set(c.peer, a); this.on.voice?.(c.peer, true); });
    c.on('close', () => { this.unhear(c.peer); this.on.voice?.(c.peer, false); });
  }
  unhear(id) { const a = this.audio.get(id); if (a) { a.pause(); a.srcObject = null; this.audio.delete(id); } }
  close() { this.mic(false); for (const id of [...this.audio.keys()]) this.unhear(id); this.conns.clear(); this.peer?.destroy(); }
}
