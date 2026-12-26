# TRIEN-RUTO

## Mặt Nạ Đêm

**Chơi ngay trên web:** https://raw.githack.com/trienkhoaluan-debug/TRIEN-RUTO/main/docs/index.html (bấm *Open the page* ở trang nhắc đầu tiên)

**Tải cho Android:** https://raw.githubusercontent.com/trienkhoaluan-debug/TRIEN-RUTO/main/dist/MatNaDem.apk

Khi bật GitHub Pages (Settings > Pages > `main` / `docs`), game có link riêng không qua trang nhắc: https://trienkhoaluan-debug.github.io/TRIEN-RUTO/

Game đấu trường 3D: 4 đấu sĩ đeo mặt nạ thú, mỗi người 3 chiêu, đấu với máy hoặc với bạn (tối đa 4 người), có mic.

## Chơi
- **Android:** cài `dist/MatNaDem.apk` (cho phép "cài ứng dụng không rõ nguồn gốc").
- **iPhone / máy tính:** mở link web ở trên. Trên iPhone: Chia sẻ > Thêm vào MH chính.
- **Chơi với bạn:** một người bấm *Tạo phòng*, gửi mã 5 ký tự; người kia bấm *Vào phòng*. Android và iPhone chơi chung được.

## Sửa game
| Muốn đổi | Sửa file |
|---|---|
| Máu, sát thương, hồi chiêu, bản đồ | `src/data.js` |
| Cách chiêu hoạt động | `src/sim.js` (hàm `fire`) |
| Hình dáng nhân vật, phố | `src/models.js` |
| Hiệu ứng | `src/render.js` |
| Âm thanh, nhạc | `src/audio.js` |
| Mạng và mic | `src/net.js` |

```bash
npm install
npm test        # kiểm thử luật chơi
npm run build   # tạo dist/index.html
npm run apk     # tạo dist/MatNaDem.apk (Ubuntu, xem android/build.sh)
```

Giữ kỹ `android/game.keystore`: mất file này thì không cập nhật đè lên app đã cài được. Không đưa nó lên GitHub.

## Thư viện mã nguồn mở
three.js, PeerJS, esbuild (MIT); phông Bungee, Be Vietnam Pro (OFL).
Mặc định game dùng máy chủ ghép phòng công cộng miễn phí của PeerJS.
