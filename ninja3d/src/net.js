// Chơi mạng 2 người. Ba ngả chạy song song: nối thẳng (rtc.js: nhanh nhất, có mic), nối qua PeerJS (dự phòng khi MQTT bị chặn), và đường vòng (relay.js) khi mạng chặn mọi kiểu nối thẳng.
import { Peer } from 'peerjs'; import { Mqtt, BROKERS } from './relay.js'; import { Rtc, servers } from './rtc.js'; import { Lock, Ear, Mouth, squeeze, expand, seal, unseal } from './voice.js'; import { ctx } from './audio.js';
const PRE = 'ninjava3d-v23-', NVA = 'nva25/', ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', Q = new URLSearchParams(location.search), rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => ABC[b % ABC.length]).join('');
const opts = async () => { const q = Q.get('peer'); if (!q) return { debug: 0, config: { iceServers: await servers() } }; const [host, port] = q.split(':'); return { host, port: +port || 443, path: '/', secure: !port || port === '443', debug: 0 }; }; // ?peer= và ?mq= dùng khi kiểm thử
const now = () => performance.now(), TAPS = ['pointerup', 'touchend', 'click', 'keydown']; // Safari chỉ nhận vài kiểu chạm là được phép phát tiếng

export class Net {
  constructor(on) { Object.assign(this, { on, uid: rnd(10), conns: new Map(), via: new Map(), seen: new Map(), dseen: new Map(), pids: new Map(), rtt: new Map(), links: new Map(), stream: null, mq: [], n: 0, relayT: 0, keys: new Map(), mouths: new Map(), mate: null, vn: 0, zip: { p: 0, i: 0 }, lock: new Lock() }); }
  // --- Máy chủ ghép phòng PeerJS, chỉ để nối trực tiếp ---
  async open(id) {
    const o = await opts(); if (this.dead) return; return new Promise((ok, no) => {
      const p = this.peer = id ? new Peer(id, o) : new Peer(o); let done = false; const end = (f, v) => { if (!done) { done = true; clearTimeout(to); f(v); } }, to = setTimeout(() => end(no, new Error('timeout')), 12000);
      p.on('open', i => { this.id = i; end(ok, i); }); p.on('error', e => { if (e.type === 'peer-unavailable') this.none = now(); end(no, Object.assign(new Error(e.type), { type: e.type })); });
      p.on('disconnected', () => { if (!p.destroyed && done) setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
      if (this.isHost) p.on('connection', c => this.wire(c, String(c.metadata?.u || c.peer).slice(0, 60)));
    });
  }
  wire(c, u) {
    c.on('open', () => { this.conns.get(u)?.close(); this.conns.set(u, c); this.pids.set(u, c.peer); this.dseen.set(u, now()); this.on.path?.(); this.first?.(); });
    c.on('data', d => { if (d && typeof d === 'object' && !this.dead) { this.dseen.set(u, now()); this.take(u, d, null); } });
    const bye = () => { if (this.conns.get(u) === c) { this.conns.delete(u); this.on.path?.(); } }; c.on('close', bye); c.on('error', bye); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') bye(); });
  }
  relay() { const l = Q.get('mq') ? [Q.get('mq')] : BROKERS; this.mq = l.map(url => new Mqtt(url, `${NVA}${this.code}/${this.isHost ? 'h' : this.uid}`, { up: q => { if (this.isHost && !this.sure) this.pub(q, 'host', { k: '_here' }); }, msg: (m, q) => { if (this.dead || !m.d || typeof m.d !== 'object') return; if (this.isHost && /^_(here|mine)$/.test(m.d.k)) return this.claim(m, q); const u = this.isHost ? String(m.u).slice(0, 20) : 'host'; if (typeof m.p === 'string') this.pids.set(u, m.p); this.take(u, m.d, q); } })); }
  async host() {
    this.isHost = true; for (let i = 0; ; i++) { // số phòng 1 đến 999: số nào đang có người dùng thì bốc số khác
      this.code = String(1 + crypto.getRandomValues(new Uint32Array(1))[0] % 999); this.taken = false; this.relay(); try { await this.open(PRE + this.code); } catch (e) { this.peer?.destroy(); this.peer = null; if (e.type === 'unavailable-id') this.taken = true; }
      if (!this.taken) { const up = await this.wait(() => this.mq.some(q => q.up), this.peer ? 2500 : 10000); if (this.dead) return; if (!up && !this.peer) throw new Error('Không nối được mạng. Kiểm tra 4G hoặc Wi-Fi rồi thử lại.'); if (up) await this.wait(() => this.taken, 900); }
      if (this.dead) return; if (!this.taken) break; this.peer?.destroy(); this.peer = null; this.mq.forEach(q => q.close()); this.mq = []; if (i > 7) throw new Error('Mấy số phòng vừa thử đều có người. Bấm Tạo phòng lần nữa.');
    }
    this.sure = true; this.run(); return this.code;
  }
  // Hai máy cùng muốn một số phòng: ai có trước thì giữ; cùng lúc thì so mã máy
  claim(m, q) { const u = String(m.u); if (u === this.uid) return; if (m.d.k === '_mine') { if (!this.sure) this.taken = true; } else if (this.sure || this.uid < u) this.pub(q, 'host', { k: '_mine' }); else this.taken = true; }
  async join(code) {
    this.code = code; this.relay(); this.run(); this.link('host'); this.open().then(() => { setTimeout(() => { if (!this.linked('host')) this.direct(); }, this.mq.some(q => q.up) ? 2500 : 500); setTimeout(() => this.direct(), 7000); }).catch(() => {});
    // Hỏi hai nơi cùng lúc: máy chủ trung gian (chủ phòng tự trả lời) và PeerJS (biết số phòng có ai giữ không). Cả hai đều không thấy thì báo ngay, khoảng 10 giây, chậm nhất 14 giây
    const t0 = now(); let up = 0, told = 0; const v = await this.wait(() => { if (this.linked('host')) return 1; const t = now(), w = t - t0; if (!up && this.mq.some(q => q.up)) up = t; if (this.none && w > 8000 && (!up || t - up > 6000)) return 2; if (w < 14000) return 0; if (!this.trial || this.none || t - this.tryT < 6500) return 2; if (!told) { told = 1; this.on.note?.(`Có phòng ${code} rồi, nhưng máy chủ phòng đang tắt màn hình hoặc ở app khác. Đang chờ…`); } return 0; }, 45000);
    if (v !== 1 && !this.linked('host') && !this.dead) throw new Error(up || this.id ? told ? `Chủ phòng ${code} chưa mở lại game. Nhờ bạn ấy mở game lên, đừng để chạy ngầm, rồi bấm Vào phòng lần nữa.` : `Không có phòng ${code}. Xem lại số phòng, hoặc nhờ chủ phòng mở game lên rồi bấm Vào phòng lần nữa.` : 'Không nối được mạng. Kiểm tra 4G hoặc Wi-Fi rồi thử lại.');
  }
  wait(f, ms) { return new Promise(r => { const t = now(), i = setInterval(() => { const v = f(); if (v || this.dead || now() - t > ms) { clearInterval(i); r(v); } }, 60); }); }
  linked(u) { return this.conns.get(u)?.open || this.via.has(u); }
  isDirect(u) { return !!this.links.get(u)?.live || !!this.conns.get(u)?.open && now() - (this.dseen.get(u) || 0) < 2500; }
  // Tên đường đang dùng, để hiện cho người chơi
  way(u) { return this.links.get(u)?.live ? (this.links.get(u).far ? 'trạm chuyển tiếp' : 'trực tiếp') : this.isDirect(u) ? 'trực tiếp' : ''; }
  // Đường nối thẳng tới u; khách là bên gọi
  link(u) { let l = this.links.get(u); if (!l && !this.dead && typeof RTCPeerConnection === 'function') { l = new Rtc(!this.isHost, m => { const d = { k: '_s', ...m }, c = this.conns.get(u); if (c?.open) c.send(d); for (const q of this.mq) this.pub(q, u, d); }, { data: d => this.take(u, d, null, l), up: () => this.on.path?.(), voice: s => this.sound(u, s) }); this.links.set(u, l); l.voice(this.track(u)); } return l; }
  // Dự phòng: khách nối qua PeerJS
  direct() { if (this.isHost || this.dead || !this.peer || this.peer.destroyed || this.peer.disconnected || this.isDirect('host')) return; this.tryT = now(); this.tries = (this.tries || 0) + 1; this.trial?.close(); const c = this.trial = this.peer.connect(PRE + this.code, { reliable: false, serialization: 'json', metadata: { u: this.uid } }); if (c) this.wire(c, 'host'); }
  run() {
    this.iv = setInterval(() => {
      this.n++; const ids = this.isHost ? [...new Set([...this.conns.keys(), ...this.via.keys()])] : ['host'];
      for (const u of ids) { const m = { k: '_p', t: now() }, c = this.conns.get(u); if (c?.open) c.send(m); this.links.get(u)?.put(m); if (!this.isHost) for (const q of this.mq) if (this.n < 12 || this.n % 5 === 0 || q === this.via.get(u)?.q) this.pub(q, u, { ...m, r: 1 }); if (this.isHost && !this.isDirect(u) && this.via.has(u)) this.pub(this.via.get(u).q, u, { ...m, r: 1 }); if (this.seen.has(u) && now() - this.seen.get(u) > 90000) this.drop(u); }
      for (const q of this.mq) if (q.up && now() - q.heard > 6500) q.check(); // máy chủ trung gian im lâu: hỏi thử, chết thì nối lại
      { const u = this.mate, s = u && now() - this.seen.get(u); if (s > 2500 && s < 60000 && this.n % 3 === 0) this.wake(); } // bạn im bặt: có khi chính máy mình vừa đổi Wi-Fi sang 4G, hỏi lại mọi đường
      if (this.stream && this.mate && !this.keys.get(this.mate)) this.hello(1);
      if (!this.isHost && !this.isDirect('host') && this.tries && this.tries < 5 && now() - this.tryT > 13000) this.direct();
    }, 1000);
    this.wakeF = () => { if (!document.hidden) this.wake(); }; document.addEventListener('visibilitychange', this.wakeF); this.netF = () => this.wake(); addEventListener('online', this.netF); this.byeF = () => this.bye(); addEventListener('pagehide', this.byeF);
  }
  wake() { this.mq.forEach(q => q.check()); if (this.peer?.disconnected && !this.peer.destroyed) this.peer.reconnect(); }
  drop(u) { this.conns.get(u)?.close(); this.links.get(u)?.close(); this.links.delete(u); this.unhear(u); for (const m of [this.conns, this.via, this.seen, this.dseen, this.rtt, this.keys]) m.delete(u); this.on.leave(u); }
  // q: tin tới bằng đường vòng nào; l: tin tới bằng đường nối thẳng; cả hai trống là qua PeerJS
  take(u, d, q, l) {
    if (d.k === '_s') { if (!this.isHost || this.seen.has(u) || this.links.size < 4) { this.seen.set(u, now()); this.link(u)?.hear(d); } return; }
    if (d.k === '_k') { if (typeof d.p === 'string' && d.p.length < 200) this.greet(u, d); return; } if (d.k === '_v') { this.seen.set(u, now()); this.voiceIn(u, d); return; }
    if (d.k === '_bye') { if (this.seen.has(u)) this.drop(u); return; }
    if (d.k === '_p') { const m = { k: '_q', t: d.t }; if (l) l.put(m); else if (q) this.pub(q, u, m); else this.conns.get(u)?.send(m); if (q && !this.via.has(u)) this.via.set(u, { q, r: 1e9 }); this.seen.set(u, now()); return; }
    if (d.k === '_q') { const r = now() - d.t; if (!(r >= 0)) return; this.seen.set(u, now()); if (q) { q.rtt = q.rtt ? q.rtt * .7 + r * .3 : r; const v = this.via.get(u); if (!v || !v.q.up || v.q === q || r < v.r - 40) this.via.set(u, { q, r }); if (!this.isDirect(u)) this.rtt.set(u, r); } else if (l) { l.rtt = r; this.rtt.set(u, r); } else if (!this.links.get(u)?.live) this.rtt.set(u, r); this.on.path?.(); return; }
    this.seen.set(u, now()); if (q && this.isHost) this.via.set(u, { q, r: 0 }); this.on.data(u, d);
  }
  pub(q, u, d) { q.pub(`${NVA}${this.code}/${u === 'host' ? 'h' : u}`, { u: this.uid, p: this.id, d }); }
  send(d, to) {
    const ids = to ? [to] : this.isHost ? [...new Set([...this.conns.keys(), ...this.via.keys()])] : ['host'];
    for (const u of ids) {
      const c = this.conns.get(u), l = this.links.get(u); if (!l?.put(d) && c?.open && (c.dataChannel?.bufferedAmount || 0) < 60000) c.send(d);
      if (!this.isDirect(u) || d.k === 'i' && now() - Math.max(l?.seen || 0, this.dseen.get(u) || 0) > 350) { /* đường thẳng im hơn 1/3 giây giữa trận: gửi kèm đường vòng ngay, đừng đợi nó chết hẳn */ if (d.k === 'i') { if (!d.h && now() - this.relayT < 48) continue; this.relayT = now(); } for (const q of this.best(u)) this.pub(q, u, d); }
    }
  }
  // Đường vòng: gửi song song qua hai máy chủ nhanh nhất, bên kia dùng tin nào tới trước. Một bên nghẽn thì bên kia vẫn chạy.
  best(u) { const v = this.via.get(u), l = this.mq.filter(q => q.up); if (!v?.q.up || l.length < 3 || now() - (this.seen.get(u) || 0) > 400) return l; /* đang im: gửi hết mọi ngả */ const o = l.filter(q => q !== v.q).sort((a, b) => (a.rtt || 1e9) - (b.rtt || 1e9)); return [v.q, o[0]]; }
  bye() { for (const u of this.isHost ? new Set([...this.conns.keys(), ...this.via.keys()]) : ['host']) { const c = this.conns.get(u); this.links.get(u)?.put({ k: '_bye' }); try { if (c?.open) c.send({ k: '_bye' }); } catch { /* bỏ qua */ } for (const q of this.mq) this.pub(q, u, { k: '_bye' }); } }

  // --- Mic: nối thẳng được thì đi chung đường đó; không thì đi đường vòng, mã hoá đầu cuối bằng khoá riêng của hai máy ---
  track(u) { return u === this.mate ? this.stream?.getAudioTracks()[0] || null : null; }
  tune() { for (const [u, l] of this.links) l.voice(this.track(u)); }
  // Chỉ gửi tiếng cho người đang đấu với mình, không cho người lạ gõ nhầm số phòng
  pal(u) { if (this.mate === u) return; this.mate = u; this.tune(); if (this.stream && u) { this.hello(1); this.links.get(u)?.again(); } }
  async hello(w) { const u = this.mate; await this.lock.own; if (!this.lock.ok || !u || this.dead) return; for (const q of this.mq) this.pub(q, u, { k: '_k', p: this.lock.pub, w }); }
  async greet(u, d) { if (u !== this.mate || !this.lock.ok) return; if (d.w) this.hello(0); if (this.keys.has(u)) return; this.keys.set(u, null); try { const k = await this.lock.meet(d.p); this.keys.set(u, k); } catch { this.keys.delete(u); } }
  async ear(f, v, on) {
    this.mine = on ? v : 0; const u = this.mate, key = u && this.keys.get(u), last = this.wasOn; this.wasOn = on; const pre = this.pre; this.pre = on ? null : f; if (!on && !last || !key || this.links.get(u)?.live) return;
    for (const x of [!last && pre, f]) if (x) { const n = ++this.vn, b = await seal(key, this.isHost ? 1 : 0, n, squeeze(x, this.zip)).catch(() => 0); if (!b) return; const l = this.mq.filter(q => q.up).sort((a, c) => (a.rtt || 1e9) - (c.rtt || 1e9)), to = l.length > 2 ? l.slice(1, 3) : l; /* chừa ngả nhanh nhất cho nút bấm */ for (const q of to) q.pub(`${NVA}${this.code}/${u === 'host' ? 'h' : u}`, { u: this.uid, p: this.id, d: { k: '_v', n, b } }, 6000); }
  }
  async voiceIn(u, d) {
    const key = this.keys.get(u); if (!key || u !== this.mate || !Number.isSafeInteger(d.n) || d.n < 1 || typeof d.b !== 'string' || d.b.length > 3000) return; let m = this.mouths.get(u); if (m && d.n <= m.n) return; let f; try { f = expand(await unseal(key, this.isHost ? 0 : 1, d.n, d.b)); } catch { return; }
    m = this.mouths.get(u); if (!m) { const ac = ctx(); if (!ac) return; m = new Mouth(ac); this.mouths.set(u, m); this.sound(u + '~', m.stream); } this.vin = (this.vin || 0) + (m.play(d.n, f) ? 1 : 0);
  }
  // Độ to lúc này của tiếng bạn, để hiện chữ đang nói
  loud(u) { const m = this.mouths.get(u); if (m && now() - m.at < 260 + m.lag * 1000 && m.level > .006) return m.level; const r = this.links.get(u)?.tx?.receiver; try { const s = r?.getSynchronizationSources?.()[0]; return s && performance.timeOrigin + now() - s.timestamp < 1500 && s.audioLevel > .008 ? s.audioLevel : 0; } catch { return 0; } }
  async mic(want) {
    if (!want) { this.ears?.close(); this.ears = null; this.mine = 0; this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; this.tune(); return false; }
    ctx(); this.stream = await listen(); if (this.dead) { this.stream.getTracks().forEach(t => t.stop()); return false; } this.tune();
    try { const ac = ctx(); if (ac.state !== 'running') ac.resume().catch(() => {}); this.ears = new Ear(ac, this.stream, (f, v, on) => { this.ear(f, v, on); }); } catch { /* không thu được cho đường vòng thì vẫn còn đường nối thẳng */ }
    if (this.mate) { this.hello(1); this.links.get(this.mate)?.again(); } return true;
  }
  // Tiếng của bạn: chỉ mở loa khi bên kia bật mic. Trình duyệt đòi phải chạm màn hình mới cho phát thì đợi lần chạm tới.
  sound(u, s) { this.voices ||= new Map(); let a = this.voices.get(u); if (!a) { a = new Audio(); a.playsInline = true; this.voices.set(u, a); } a.srcObject = s; if (this.talk) this.speak(true); }
  speak(on) { this.talk = on; for (const a of this.voices?.values() || []) if (on) a.play().catch(() => { if (this.tap) return; this.tap = () => { this.untap(); if (this.talk && !this.dead) this.speak(true); }; for (const k of TAPS) addEventListener(k, this.tap, true); }); else a.pause(); }
  untap() { if (this.tap) for (const k of TAPS) removeEventListener(k, this.tap, true); this.tap = null; }
  unhear(u) { this.mouths.get(u)?.close(); this.mouths.delete(u); if (!u.endsWith('~')) this.unhear(u + '~'); const a = this.voices?.get(u); if (a) { a.pause(); a.srcObject = null; this.voices.delete(u); } }
  close() { if (this.dead) return; this.bye(); this.dead = true; this.mic(false); clearInterval(this.iv); document.removeEventListener('visibilitychange', this.wakeF); removeEventListener('pagehide', this.byeF); removeEventListener('online', this.netF); for (const u of [...this.voices?.keys() || []]) this.unhear(u); this.untap(); const { peer, mq, links } = this; setTimeout(() => { links.forEach(l => l.close()); peer?.destroy(); mq.forEach(q => q.close()); }, 250); }
}

// Xin mic. Mỗi kiểu hỏng báo một câu riêng để người chơi biết phải bấm gì.
async function listen() {
  const ua = navigator.userAgent, app = /FBAN|FBAV|Instagram|Zalo|Line\/|TikTok|musical_ly|MicroMessenger/i.test(ua), own = /androidplatform/.test(location.host), ios = /iPhone|iPad/.test(ua), err = m => Object.assign(new Error(m), { long: 1 }), md = navigator.mediaDevices;
  const out = 'Đang mở game trong một app khác (Zalo, Facebook…) nên mic bị chặn. ' + (ios ? 'Bấm nút chia sẻ hoặc dấu ba chấm rồi chọn "Mở bằng Safari".' : 'Bấm dấu ba chấm rồi chọn "Mở bằng Chrome", hoặc cài bản APK.');
  if (!md?.getUserMedia) throw err(app ? out : 'Trình duyệt này không cho dùng mic. ' + (ios ? 'Hãy mở link bằng Safari.' : 'Hãy mở link bằng Chrome hoặc cài bản APK.'));
  let e; for (const audio of [{ echoCancellation: true, noiseSuppression: true, autoGainControl: true }, true]) { try { return await md.getUserMedia({ audio }); } catch (x) { e = x; if (x.name === 'NotAllowedError' || x.name === 'SecurityError' || x.name === 'NotFoundError') break; await new Promise(r => setTimeout(r, 250)); } }
  if (e.name === 'NotFoundError') throw err('Máy này không có mic, hoặc tai nghe chưa cắm hẳn.');
  if (e.name === 'NotAllowedError' || e.name === 'SecurityError') throw err(app ? out : own ? 'Game chưa được phép dùng mic. Vào Cài đặt > Ứng dụng > Ninja Vọng Âm 3D > Quyền > Micrô, chọn Cho phép, rồi bấm lại.' : ios ? 'Mic đang bị chặn. Trong Safari bấm nút "AA" (hoặc biểu tượng trang) cạnh địa chỉ > Cài đặt trang web > Micrô > Cho phép, rồi tải lại trang.' : 'Mic đang bị chặn. Bấm biểu tượng cạnh địa chỉ trang > Quyền > Micrô > Cho phép, rồi tải lại trang.');
  throw err('Mic đang bị app khác giữ (cuộc gọi Zalo, Messenger, ghi âm…). Tắt app đó rồi bấm lại.');
}
