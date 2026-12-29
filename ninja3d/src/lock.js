// Khoá khung hình trên trình duyệt điện thoại. Safari của iPhone bỏ qua "user-scalable=no", nên chặn thẳng các cử chỉ phóng to: chụm hai ngón, chạm đúp, giữ lâu hiện kính lúp, vuốt mép để lùi trang.
const vv = window.visualViewport, QUIET = '#zone,#pad,#joy,#spin,#c', SCROLL = '#side,#items,.fts,#pick', no = e => { if (e.cancelable) e.preventDefault(); };
const canScroll = t => { for (let b = t.closest?.(SCROLL); b; b = b.parentElement?.closest(SCROLL)) if (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1) return true; return false; };

export function lock() {
  const F = new Map(), on = (k, f) => document.addEventListener(k, f, { passive: false, capture: true }); let last = -1e9;
  on('touchstart', e => {
    const t = e.target, input = t.closest?.('input'), q = e.changedTouches[0], edge = q.clientX < 22 || q.clientX > innerWidth - 22; /* chạm sát hai mép: chặn luôn để Safari không lùi trang */ const stop = !input && (edge || e.touches.length > 1 || !!t.closest?.(QUIET)); if (stop) no(e);
    for (const c of e.changedTouches) F.set(c.identifier, { b: t.closest?.('button'), x: c.clientX, y: c.clientY, stop });
  });
  on('touchmove', e => { if (e.touches.length > 1 || (e.scale !== undefined && e.scale !== 1) || !(e.target.closest?.('input') || canScroll(e.target))) no(e); });
  // Chạm lần hai quá nhanh: chặn phóng to nhưng vẫn bấm nút giúp, để bấm liên tiếp không bị mất nhịp
  on('touchend', e => {
    const fast = e.timeStamp - last < 420, input = e.target.closest?.('input'); last = e.timeStamp;
    for (const c of e.changedTouches) { const f = F.get(c.identifier); F.delete(c.identifier); if (!f || input || !e.cancelable || !(f.stop || fast)) continue; no(e); if (f.b && !f.b.closest('#pad') && !f.b.disabled && Math.hypot(c.clientX - f.x, c.clientY - f.y) < 14) { document.activeElement?.blur?.(); f.b.click(); } }
  });
  on('touchcancel', e => { for (const c of e.changedTouches) F.delete(c.identifier); });
  for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) on(k, no);
  for (const k of ['contextmenu', 'selectstart', 'dragstart']) on(k, e => { if (!e.target.closest?.('input')) no(e); });
}

// Khung đang nhìn thấy. Nếu máy vẫn tự phóng (s > 1) thì trả về độ lệch để game co lại đúng bằng chừng đó: nhìn vào vẫn y như cũ
let W0 = 0, H0 = 0, timer = 0; const meta = document.querySelector('meta[name=viewport]'), base = meta?.content || '';
export function frame() {
  const s = vv?.scale || 1; if (s < 1.01 && s > .99) { W0 = innerWidth; H0 = innerHeight; return { s: 1, x: 0, y: 0, w: W0, h: H0 }; }
  let w = Math.round(vv.width * s), h = Math.round(vv.height * s); if (Math.abs(w - W0) < 4 && Math.abs(h - H0) < 4) { w = W0; h = H0; }
  clearTimeout(timer); timer = setTimeout(() => { if (!meta || Math.abs(vv.scale - 1) < .01) return; meta.content = base + ',minimum-scale=1.0'; setTimeout(() => { meta.content = base; }, 60); }, 250); // nhắc trình duyệt trả về cỡ gốc
  return { s, x: vv.offsetLeft, y: vv.offsetTop, w, h };
}
export const watch = f => { let q = 0; const g = () => { if (!q) q = requestAnimationFrame(() => { q = 0; f(); }); }; vv?.addEventListener('resize', g); vv?.addEventListener('scroll', g); };
