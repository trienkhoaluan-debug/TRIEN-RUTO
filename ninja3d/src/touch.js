// Ngón nào đang chạm thật. Safari trên iPhone có lúc nuốt mất tin "nhấc ngón" (vuốt mép, thanh địa chỉ thò ra, thông báo rơi xuống, nút bị ẩn khi đang giữ),
// làm cần di chuyển kẹt và nhân vật tự chạy. Nên ngoài pointerup còn đối chiếu với danh sách ngón mà trình duyệt báo trong mỗi sự kiện chạm.
const P = new Map();
export const press = (e, end) => { lift(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', end }); };
export const lift = (id, t) => { const p = P.get(id); if (p) { P.delete(id); p.end(id, t); } }; // t chỉ có khi nhấc ngón thật
export const liftAll = f => { for (const [id, p] of [...P]) if (!f || f(p)) lift(id); };
const on = (o, k, f) => o.addEventListener(k, f, { capture: true, passive: true });
for (const k of ['pointerup', 'pointercancel']) on(window, k, e => lift(e.pointerId, k === 'pointerup' ? e.timeStamp : undefined));
on(window, 'touchstart', e => { for (const t of e.changedTouches) for (const p of P.values()) if (p.touch && p.id === undefined && Math.hypot(t.clientX - p.x, t.clientY - p.y) < 3) { p.id = t.identifier; break; } });
for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) on(window, k, e => { if (!P.size) return; const live = new Set(Array.from(e.touches, t => t.identifier)); liftAll(p => p.touch && (!live.size || p.id !== undefined && !live.has(p.id))); /* còn nhiều hơn số ngón thật: bỏ ngón không rõ gốc gác, cũ nhất trước */ let n = 0; for (const p of P.values()) if (p.touch) n++; if (n > live.size) liftAll(p => p.touch && p.id === undefined && n-- > live.size); });
for (const k of ['blur', 'pagehide', 'orientationchange']) on(window, k, () => liftAll());
document.addEventListener('visibilitychange', () => { if (document.hidden) liftAll(); });
