// Số bản và việc tự cập nhật. Trang trung gian (githack) hay giữ bản cũ của link main, nên game tự đọc ver.json trên GitHub: { v: số bản mới nhất, c: mã commit của bản đó }
export const VER = '2.10.0'; const REPO = 'trienkhoaluan-debug/TRIEN-RUTO', page = c => `https://raw.githack.com/${REPO}/${c}/docs/ninja3d/index.html`;
export const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
const APP = /androidplatform/, WEBH = /(^|\.)githack\.com$/; let pin = '';
// Link mời: khoá đúng bản đang chơi để bạn không mở nhầm bản cũ
export const invite = (l = location) => pin || (/^https?:$/.test(l.protocol) && !APP.test(l.host) ? l.origin + l.pathname : page('main'));
// free(): đang rảnh ở menu hay không; say(): báo cho người chơi
export async function fresh(free, say, l = location, get = fetch) {
  if (!APP.test(l.host) && !WEBH.test(l.host)) return ''; let o; try { const r = await get(`https://raw.githubusercontent.com/${REPO}/main/docs/ninja3d/ver.json`, { cache: 'no-store' }); if (!r.ok) return ''; o = await r.json(); } catch { return ''; /* mất mạng thì chơi bản đang có */ }
  if (!/^\d+\.\d+\.\d+$/.test(o?.v) || !/^[0-9a-f]{40}$/.test(o.c)) return ''; if (o.v === VER) pin = page(o.c); if (!newer(o.v, VER)) return '';
  if (APP.test(l.host)) { say(`Đã có bản ${o.v}, máy này đang chơi bản ${VER}. Tải lại APK rồi cài đè thì mới vào chung phòng với bạn được.`); return 'app'; }
  if (l.pathname.includes(o.c)) return ''; if (!free()) { say(`Đã có bản ${o.v}. Đánh xong thì tải lại trang để lên bản mới.`); return 'busy'; } l.replace(page(o.c) + l.hash); return 'go';
}
