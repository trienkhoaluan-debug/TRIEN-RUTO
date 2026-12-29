// Chống văng khỏi game khi vuốt nhầm. Web không tắt được cú vuốt về màn hình chính của iPhone, nên: chừa mép đó ra, chặn vuốt lùi trang, và chỉ cách khoá hẳn bằng cài đặt của máy.
const ua = navigator.userAgent;
export const IOS = /iP(hone|od|ad)/.test(ua) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, APP = /androidplatform/.test(location.host), TOUCH = matchMedia('(pointer:coarse)').matches;
export const ALONE = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches, INAPP = /FBAN|FBAV|Messenger|Instagram|Zalo/.test(ua);

// back() trả về true khi game đã tự xử lý cú lùi, false thì lần lùi sau sẽ ra khỏi trang
export function guard(back) {
  if (APP) { globalThis.NVA_BACK = back; return; }
  let armed = history.state?.nva === 1; const arm = () => { if (armed) return; armed = true; try { history.pushState({ nva: 1 }, ''); } catch { /* trình duyệt chặn thì thôi */ } };
  for (const k of ['touchend', 'click']) addEventListener(k, arm, true);
  addEventListener('popstate', () => { if (!armed) return; armed = false; if (back()) arm(); });
}

// Dải sát mép dưới của máy iPhone: chạm bắt đầu trong dải này thì bỏ qua và nháy sáng, để ngón cái tập đặt cao hơn
export function strip(el) { let t = 0; return e => { if (!IOS || e.pointerType === 'mouse' || e.clientY < innerHeight - el.offsetHeight) return false; el.classList.add('on'); clearTimeout(t); t = setTimeout(() => el.classList.remove('on'), 260); return true; }; }

export const guide = () => IOS ? `<h2>Khoá game, vuốt không văng</h2><ol><li>Vào <b>Cài đặt &gt; Trợ năng &gt; Truy cập được hướng dẫn</b> (Guided Access), bật lên và đặt mật mã.</li><li>Mở game, bấm <b>3 lần nút nguồn</b>, chọn <b>Bắt đầu</b>. Từ lúc này vuốt kiểu gì cũng ở trong game.</li><li>Chơi xong bấm 3 lần nút nguồn, nhập mật mã, chọn <b>Kết thúc</b>.</li></ol><p>Đang khoá thì iPhone không gọi khẩn cấp được, cần gọi thì thoát ra trước.${ALONE ? '' : ' Muốn hết thanh Safari: bấm Chia sẻ, chọn Thêm vào MH chính.'}</p>`
  : '<h2>Vuốt không văng</h2><ol><li>Chạm vào game một cái là vào <b>toàn màn hình</b>. Lỡ vuốt làm hiện thanh điều hướng thì chạm lại, đừng vuốt tiếp.</li><li>Chắc nhất là cài <b>bản APK</b>: vuốt lùi hai lần liền mới thoát.</li></ol>';
