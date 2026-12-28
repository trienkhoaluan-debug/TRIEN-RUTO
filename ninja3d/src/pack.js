// Mở tệp data.bin: lưới, cử động, ảnh.
import * as T from 'three'; import { gunzipSync } from 'fflate';
export let H; let raw, base; const geo = new Map(), tex = new Map();
export async function load(url, prog) {
  const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); const n = +r.headers.get('content-length') || 3.9e6, parts = []; let got = 0;
  if (r.body?.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; prog?.(Math.min(.98, got / n)); } } else parts.push(new Uint8Array(await r.arrayBuffer()));
  const z = new Uint8Array(parts.reduce((a, b) => a + b.length, 0)); let o = 0; for (const p of parts) { z.set(p, o); o += p.length; }
  const u = z[0] === 0x1f && z[1] === 0x8b ? gunzipSync(z) : z; raw = u.buffer.slice(u.byteOffset, u.byteOffset + u.length); const len = new DataView(raw).getUint32(4, true); H = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 8, len))); base = Math.ceil((8 + len) / 4) * 4;
}
export const view = (A, o, n) => new A(raw, base + o, n);
// Dữ liệu lưới dạng số thực để còn may quần áo
export function mesh(k) {
  if (geo.has(k)) return geo.get(k); const m = H.mesh[k], n = m.n, P = view(Uint16Array, m.p, n * 3), N = view(Int8Array, m.no, n * 3), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let i = 0; i < n * 3; i++) { pos[i] = m.lo[i % 3] + P[i] / 65535 * m.ex[i % 3]; nor[i] = N[i] / 127; } if (m.u >= 0) { const U = view(Uint16Array, m.u, n * 2); for (let i = 0; i < n * 2; i++) uv[i] = m.ul[i % 2] + U[i] / 65535 * m.ue[i % 2]; }
  const o = { n, pos, nor, uv, j: m.j >= 0 ? view(Uint8Array, m.j, n * 4) : null, w: m.w >= 0 ? view(Uint8Array, m.w, n * 4) : null, idx: view(Uint16Array, m.i, m.t) }; geo.set(k, o); return o;
}
export function buffer(m) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(m.nor, 3)); g.setAttribute('uv', new T.BufferAttribute(m.uv, 2)); if (m.j) { g.setAttribute('skinIndex', new T.BufferAttribute(m.j, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(m.w, 4, true)); } g.setIndex(new T.BufferAttribute(m.idx, 1)); return g; }
export const wait = [];
export function img(k, { srgb = false, rep = 0, flip = false } = {}) {
  const id = k + srgb + rep; if (tex.has(id)) return tex.get(id); const [o, n] = H.tex[k], t = new T.Texture(); t.flipY = flip; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); } t.anisotropy = 8;
  const im = new Image(); wait.push(new Promise(ok => { im.onload = () => { t.image = im; t.needsUpdate = true; ok(); }; im.onerror = ok; })); im.src = URL.createObjectURL(new Blob([new Uint8Array(raw, base + o, n)], { type: 'image/webp' })); tex.set(id, t); return t;
}
