// Đường dự phòng: khi hai máy không nối trực tiếp được (4G, hotspot), tin đi vòng qua máy chủ trung gian MQTT công cộng (WebSocket).
// Chỉ gửi nút bấm, tên và ninja đã chọn; tiếng mic có đi qua đây khi không nối thẳng được, nhưng đã mã hoá đầu cuối từ voice.js.
export const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
const enc = new TextEncoder(), dec = new TextDecoder();
const len = n => { const o = []; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; o.push(b); } while (n); return o; }, str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
const pkt = (h, body) => new Uint8Array([h, ...len(body.length), ...body]);

// Một kết nối MQTT 3.1.1 tối giản (QoS 0), tự nối lại khi rớt
export class Mqtt {
  constructor(url, sub, on) { Object.assign(this, { url, sub, on, up: false, dead: false, buf: new Uint8Array(0), tries: 0, heard: 0 }); this.dial(); }
  dial() {
    if (this.dead) return; let w; try { w = this.ws = new WebSocket(this.url, 'mqtt'); } catch { return; } w.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0);
    const id = 'nva' + Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join(''), kill = setTimeout(() => { if (!this.up) w.close(); }, 9000);
    w.onopen = () => { try { w.send(pkt(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str(id)])); } catch { /* sẽ nối lại */ } };
    w.onmessage = e => { if (w === this.ws) this.heard = performance.now(), this.feed(new Uint8Array(e.data)); };
    w.onclose = () => { clearTimeout(kill); clearInterval(this.ping); if (w !== this.ws) return; this.up = false; if (!this.dead && this.tries++ < 200) this.rt = setTimeout(() => this.dial(), Math.min(4000, 400 * this.tries)); };
  }
  feed(d) {
    const b = new Uint8Array(this.buf.length + d.length); b.set(this.buf); b.set(d, this.buf.length); let p = 0;
    while (p + 2 <= b.length) { let n = 0, m = 1, q = p + 1, c; do { if (q >= b.length) { this.buf = b.slice(p); return; } c = b[q++]; n += (c & 127) * m; m *= 128; } while (c & 128); if (n > 60000) { this.ws.close(); return; } if (q + n > b.length) break; this.got(b[p], b.subarray(q, q + n)); p = q + n; }
    this.buf = b.slice(p);
  }
  got(h, b) {
    const t = h >> 4; this.pong = true; if (t === 2) { if (b[1]) { this.ws.close(); return; } this.ws.send(pkt(0x82, [0, 1, ...str(this.sub), 0])); this.ping = setInterval(() => { try { this.ws.send(new Uint8Array([0xc0, 0])); } catch { /* bỏ qua */ } }, 20000); }
    else if (t === 9) { this.up = true; this.tries = 0; this.on.up?.(this); }
    else if (t === 3) { const n = b[0] << 8 | b[1], o = 2 + n + (h & 6 ? 2 : 0); let j; try { j = JSON.parse(dec.decode(b.subarray(o))); } catch { return; } if (j && typeof j === 'object') this.on.msg(j, this); }
  }
  // Điện thoại vừa mở lại game: kết nối có thể đã chết âm thầm, hỏi thử rồi nối lại nếu im
  check() { if (this.dead || this.ask) return; const w = this.ws; if (!w || w.readyState > 1) { this.tries = 0; clearTimeout(this.rt); this.dial(); return; } if (w.readyState === 1) { this.pong = false; this.ask = 1; try { w.send(new Uint8Array([0xc0, 0])); } catch { /* bỏ qua */ } setTimeout(() => { this.ask = 0; if (!this.pong && w === this.ws && !this.dead) { this.up = false; this.ws = null; w.close(); this.dial(); } }, 2500); } }
  pub(topic, o, room = 20000) { if (this.up && this.ws?.readyState === 1 && this.ws.bufferedAmount < room) this.ws.send(pkt(0x30, [...str(topic), ...enc.encode(JSON.stringify(o))])); }
  close() { this.dead = true; clearInterval(this.ping); clearTimeout(this.rt); try { this.ws.close(); } catch { /* bỏ qua */ } }
}
