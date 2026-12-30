// Chục Bóng Xanh ở mức hình nhẹ và siêu nhẹ: luật vẫn đủ hai mươi bóng, chỉ vẽ tám.
// Bóng đang lao vào luôn được vẽ. Lúc đầu vẽ bốn bóng sắp lao trước và bốn bóng rải quanh vòng; bóng nào tan thì bóng kế tiếp hiện ra thế chỗ, nên không bóng nào đang thấy lại biến mất.
export const FEW = 8;
export function few(l, was, n = FEW) {
  if (l.length <= n) return new Set(l.map(m => m.n)); const wait = l.filter(m => !(m.s > 0)), out = new Set(l.filter(m => m.s > 0).slice(0, n).map(m => m.n)), old = was?.size && l.some(m => was.has(m.n)), add = L => { for (const m of L) if (out.size < n) out.add(m.n); };
  if (old) { add(wait.filter(m => was.has(m.n))); add(wait); return out; }
  add(wait.slice(0, 4)); const rest = wait.slice(4), k = n - out.size; for (let i = 0; i < k; i++) out.add(rest[Math.floor((i + .5) * rest.length / k)].n); return out;
}
