# Tiến lên miền Nam: bộ máy tính nước đánh

Không cần cài gì thêm, chỉ cần Node 22.

```bash
node tienlen/coach.mjs --bai "3b 4r 5t 7c 7b 9r 10t Jc Qb Kr At 2b 2c"            # đi đầu
node tienlen/coach.mjs --bai "3b 7c 7b 2c" --ban "9r" --ra "Kb Kt Ac 2b" --con 5,2,9 --bo 2
node --test tienlen/test/rules.test.mjs
```

Chất: `b` bích, `t` tép (chuồn), `r` rô, `c` cơ. Các lựa chọn khác ghi ở đầu `coach.mjs`.

## Đo được gì
Máy đấu với máy, không phải với người thật. Mỗi dòng 1.600 ván bốn người, đi ngẫu nhiên thì về nhất 25%.

| Cách tính tiền | Ba đối thủ | Về nhất | Bét | Ăn mỗi ván |
|---|---|---|---|---|
| Nhất nhì ba bét | Người mới (đè được là đè lá nhỏ nhất) | 45,1% | 7,1% | +0,98 ± 0,03 |
| Nhất nhì ba bét | Lối đánh nhanh đã luyện | 33,9% | 12,8% | +0,58 ± 0,03 |
| Đếm lá | Người mới | 45,8% | | +6,4 ± 0,3 lá |
| Đếm lá | Lối đánh nhanh đã luyện | 37,2% | | +2,9 ± 0,3 lá |

## Luật đang dùng
- Ba đôi thông chặt một heo. Tứ quý chặt một heo, đôi heo, ba đôi thông. Bốn đôi thông chặt tất cả, kể cả khi đã bỏ lượt.
- Bỏ lượt thì nghỉ tới hết vòng. Được về bằng heo. Bài tới trắng không đưa vào thống kê.
- Nhất nhì ba bét: +2, +1, -1, -2; heo đen 0,5, heo đỏ 1; không tính cóng.
- Đếm lá: mỗi lá 1, cóng 26, thối heo đen 5, đỏ 10. Chưa tính thối tứ quý và đôi thông.

Bàn bạn khác thì sửa `MODES` trong `src/rules.js`, sau đó nên chạy lại `lab/tune.mjs`.

## Mã nguồn
| Tệp | Việc |
|---|---|
| `src/rules.js` | Luật, chia bài, tính tiền |
| `src/policy.js`, `src/players.js` | Lối đánh nhanh và hệ số đã luyện |
| `src/search.js` | Cao thủ: đoán bài đối thủ, đánh thử từng nước |
| `lab/tune.mjs` | Tự luyện hệ số |
| `lab/match.mjs` | Đo tỷ lệ thắng |
| `lab/study.mjs`, `lab/watch.mjs` | Đo thói quen nào lời, xem cao thủ đánh thế nào |
