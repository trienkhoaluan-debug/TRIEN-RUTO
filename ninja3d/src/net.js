// Chơi mạng 2 người. Hai đường chạy song song: nối trực tiếp (WebRTC, nhanh, có mic) và đường vòng (relay.js) khi mạng chặn nối trực tiếp.
import { Peer } from 'peerjs'; import { Mqtt, BROKERS } from './relay.js';
const PRE = 'ninjava3d-v11-', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', Q = new URLSearchParams(location.search), rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ABC[b % ABC.length]).join('');
const opts = () => { const q = Q.get('peer'); if (!q) return { debug: 0 }; const [host, port] = q.split(':'); return { host, port: +port || 443, path: '/', secure: !port || port === '443', debug: 0 }; }; // ?peer= và ?mq= dùng khi kiểm thử
const now = () => performance.now();

export class Net {
  constructor(on) { Object.assign(this, { on, uid: rnd(10), conns: new Map(), via: new Map(), seen: new Map(), dseen: new Map(), pids: new Map(), rtt: new Map(), calls: new Map(), audio: new Map(), peers: [], stream: null, mq: [], n: 0, relayT: 0 }); }
  // --- Máy chủ ghép phòng PeerJS, chỉ để nối trực tiếp ---
  open(id) {
    return new Promise((ok, no) => {
      const p = this.peer = id ? new Peer(id, opts()) : new Peer(opts()); let done = false; const end = (f, v) => { if (!done) { done = true; clearTimeout(to); f(v); } }, to = setTimeout(() => end(no, new Error('timeout')), 12000);
      p.on('open', i => { this.id = i; end(ok, i); }); p.on('error', e => end(no, Object.assign(new Error(e.type), { type: e.type })));
      p.on('disconnected', () => { if (!p.destroyed && done) setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
      p.on('call', c => { c.answer(this.stream || undefined); this.hear(c); });
      if (this.isHost) p.on('connection', c => this.wire(c, String(c.metadata?.u || c.peer).slice(0, 60)));
    });
  }
  wire(c, u) {
    c.on('open', () => { this.conns.get(u)?.close(); this.conns.set(u, c); this.pids.set(u, c.peer); this.dseen.set(u, now()); this.on.path?.(); this.first?.(); });
    c.on('data', d => { if (d && typeof d === 'object' && !this.dead) { this.dseen.set(u, now()); this.take(u, d, null); } });
    const bye = () => { if (this.conns.get(u) === c) { this.conns.delete(u); this.on.path?.(); } }; c.on('close', bye); c.on('error', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); });
  }
  relay() { const l = Q.get('mq') ? [Q.get('mq')] : BROKERS; this.mq = l.map(url => new Mqtt(url, `nva13/${this.code}/${this.isHost ? 'h' : this.uid}`, { msg: (m, q) => { if (this.dead || !m.d || typeof m.d !== 'object') return; const u = this.isHost ? String(m.u).slice(0, 20) : 'host'; if (typeof m.p === 'string') this.pids.set(u, m.p); this.take(u, m.d, q); } })); }
  async host() {
    this.isHost = true; for (let i = 0; i < 4; i++) { this.code = rnd(5); try { await this.open(PRE + this.code); break; } catch (e) { this.peer?.destroy(); this.peer = null; if (e.type !== 'unavailable-id') break; } }
    if (this.dead) return; this.relay(); if (!this.peer && !await this.wait(() => this.mq.some(q => q.up), 10000)) throw new Error('Không nối được mạng. Kiểm tra 4G hoặc Wi-Fi rồi thử lại.'); this.run(); return this.code;
  }
  async join(code) {
    this.code = code; this.relay(); this.run(); this.open().then(() => this.direct()).catch(() => {});
    if (!await this.wait(() => this.linked('host'), 45000) && !this.dead) throw new Error(this.mq.some(q => q.up) || this.id ? `Không thấy phòng ${code}. Nhờ chủ phòng mở lại game, đừng để game chạy ngầm, rồi bấm Vào phòng lần nữa.` : 'Không nối được mạng. Kiểm tra 4G hoặc Wi-Fi rồi thử lại.');
  }
  wait(f, ms) { return new Promise(r => { const t = now(), i = setInterval(() => { const v = f(); if (v || this.dead || now() - t > ms) { clearInterval(i); r(!!v); } }, 60); }); }
  linked(u) { return this.conns.get(u)?.open || this.via.has(u); }
  isDirect(u) { return !!this.conns.get(u)?.open && now() - (this.dseen.get(u) || 0) < 2500; }
  // Khách thử nối trực tiếp; bật mic xong thì thử lại vì lúc đó trình duyệt cho biết địa chỉ trong mạng nội bộ
  direct() { if (this.isHost || this.dead || !this.peer || this.peer.destroyed || this.peer.disconnected || this.conns.get('host')?.open) return; this.tryT = now(); this.tries = (this.tries || 0) + 1; this.trial?.close(); const c = this.trial = this.peer.connect(PRE + this.code, { reliable: false, serialization: 'json', metadata: { u: this.uid } }); if (c) this.wire(c, 'host'); }
  run() {
    this.iv = setInterval(() => {
      this.n++; const ids = this.isHost ? [...new Set([...this.conns.keys(), ...this.via.keys()])] : ['host'];
      for (const u of ids) { const m = { k: '_p', t: now() }, c = this.conns.get(u); if (c?.open) c.send(m); if (!this.isHost) for (const q of this.mq) if (this.n < 12 || this.n % 5 === 0 || q === this.via.get(u)?.q) this.pub(q, u, { ...m, r: 1 }); if (this.seen.has(u) && now() - this.seen.get(u) > 90000) this.drop(u); }
      if (!this.isHost && !this.conns.get('host')?.open && this.tries && this.tries < 5 && now() - this.tryT > 13000) this.direct();
    }, 1000);
    this.wakeF = () => { if (!document.hidden) this.wake(); }; document.addEventListener('visibilitychange', this.wakeF); this.byeF = () => this.bye(); addEventListener('pagehide', this.byeF);
  }
  wake() { this.mq.forEach(q => q.check()); if (this.peer?.disconnected && !this.peer.destroyed) this.peer.reconnect(); }
  drop(u) { this.conns.get(u)?.close(); for (const m of [this.conns, this.via, this.seen, this.dseen, this.rtt]) m.delete(u); this.on.leave(u); }
  take(u, d, q) {
    if (d.k === '_bye') { if (this.seen.has(u)) this.drop(u); return; }
    if (d.k === '_p') { const m = { k: '_q', t: d.t }; if (q) this.pub(q, u, m); else this.conns.get(u)?.send(m); if (q && !this.via.has(u)) this.via.set(u, { q, r: 1e9 }); this.seen.set(u, now()); return; }
    if (d.k === '_q') { const r = now() - d.t; if (!(r >= 0)) return; this.seen.set(u, now()); if (q) { const v = this.via.get(u); if (!v || !v.q.up || v.q === q || r < v.r - 40) this.via.set(u, { q, r }); if (!this.isDirect(u)) this.rtt.set(u, r); } else this.rtt.set(u, r); this.on.path?.(); return; }
    if (d.k === '_m') { this.tries = 1; if (!this.conns.get('host')?.open) this.direct(); return; }
    this.seen.set(u, now()); if (q && this.isHost) this.via.set(u, { q, r: 0 }); this.on.data(u, d);
  }
  pub(q, u, d) { q.pub(`nva13/${this.code}/${u === 'host' ? 'h' : u}`, { u: this.uid, p: this.id, d }); }
  send(d, to) {
    const ids = to ? [to] : this.isHost ? [...new Set([...this.conns.keys(), ...this.via.keys()])] : ['host'];
    for (const u of ids) {
      const c = this.conns.get(u); if (c?.open && (c.dataChannel?.bufferedAmount || 0) < 60000) c.send(d);
      if (!this.isDirect(u)) { if (d.k === 'i') { if (!d.h && now() - this.relayT < 48) continue; this.relayT = now(); } const v = this.via.get(u), l = v?.q.up ? [v.q] : this.mq; for (const q of l) this.pub(q, u, d); }
    }
  }
  bye() { for (const u of this.isHost ? new Set([...this.conns.keys(), ...this.via.keys()]) : ['host']) { const c = this.conns.get(u); try { if (c?.open) c.send({ k: '_bye' }); } catch { /* bỏ qua */ } for (const q of this.mq) this.pub(q, u, { k: '_bye' }); } }

  // --- Mic: chỉ đi đường trực tiếp ---
  async mic(want) {
    if (!want) { this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; for (const c of this.calls.values()) c.close(); this.calls.clear(); return false; }
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Thiết bị này không cho game dùng mic.');
    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { throw new Error(e.name === 'NotFoundError' ? 'Không tìm thấy mic.' : 'Mic đang bị chặn. Hãy cấp quyền mic cho game trong cài đặt.'); }
    if (this.dead) { this.stream.getTracks().forEach(t => t.stop()); return false; } this.roster(this.peers); if (this.isHost) this.send({ k: '_m' }); else { this.tries = 1; this.direct(); } return true;
  }
  roster(ids) {
    this.peers = ids; const want = ids.map(u => u === 'host' ? PRE + this.code : this.pids.get(u)).filter(Boolean);
    for (const [id, c] of this.calls) if (!want.includes(id)) { c.close(); this.calls.delete(id); }
    if (this.stream && this.peer && !this.peer.destroyed) for (const id of want) if (!this.calls.has(id)) { const c = this.peer.call(id, this.stream); if (c) { this.calls.set(id, c); c.on('close', () => { if (this.calls.get(id) === c) this.calls.delete(id); }); } }
  }
  hear(c) {
    c.on('stream', s => { this.unhear(c.peer); const a = new Audio(); a.srcObject = s; a.autoplay = true; a.playsInline = true; a.play().catch(() => {}); this.audio.set(c.peer, a); this.on.voice?.(c.peer, true); });
    c.on('close', () => { this.unhear(c.peer); this.on.voice?.(c.peer, false); });
  }
  unhear(id) { const a = this.audio.get(id); if (a) { a.pause(); a.srcObject = null; this.audio.delete(id); } }
  close() { if (this.dead) return; this.bye(); this.dead = true; this.mic(false); clearInterval(this.iv); document.removeEventListener('visibilitychange', this.wakeF); removeEventListener('pagehide', this.byeF); for (const id of [...this.audio.keys()]) this.unhear(id); const { peer, mq } = this; setTimeout(() => { peer?.destroy(); mq.forEach(q => q.close()); }, 250); }
}
