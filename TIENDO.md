# Tiến độ đêm 30/12/2026 (giờ Việt Nam)

Đọc tệp này trước khi làm tiếp. Dừng khi xong hết hoặc quá 10h sáng 30/12.

- Nhánh làm việc: `claude/ninja-2.4.0`. Chỉ phát hành lên `main` khi mọi test qua và đã xem ảnh chụp màn hình.
- Bản đang chạy trên `main`: 2.4.1 (versionCode 24, giao thức vẫn v18/nva20). Chỗ quay về nếu bản mới hỏng: 2.4.0 `4b7851b`, rồi 2.3.2 `1b7e2d1`.
- Không xoá hay nới test, không xoá tính năng cũ. Lỗi sửa 3 lần không được thì ghi vào "Lỗi còn lại" rồi sang việc khác.
- Đổi luật hoặc thêm ninja: chạy `node test/balance.mjs 30`, chỉnh về 47-53%.

## Việc theo thứ tự
1. [xong] 2.4.0: tám ninja mới, hiệu ứng, linh thú, menu, âm thanh.
2. [xong] Solo bạn bè và mic.
3. [xong] Giảm lag, có số đo trước và sau.
4. [đang làm] Trang bị: đo từng món, sửa, thêm 4-6 món đổi cách chơi.
5. [chưa] Giọng nói, hoặc phụ đề và tiếng hô ngắn nếu giọng nghe dở.
6. [chưa] Thêm ninja gốc, tối đa 3, chỉ khi còn giờ.

## Đã xong
- Luật đánh tám ninja (`src/eight.js`), dáng người và quần áo (`src/kit.js`, `people.js`, `hair.js`, `tailor.js`), tám linh thú (`src/zoo.js`).

- Bản thử 2.4.0-thu (versionCode 22, giao thức v17/nva19): Multi Blue, Tèo, Rối đủ hiệu ứng, icon, tiếng, hướng dẫn, chân dung; menu 17 người cuộn được.
- Cân bằng 17 người (30 lượt): 47-54%, đã chỉnh Kha, Triển, Thạch, Khang, Bảo, Long, Tèo.

- Năm người Mực, Cù, Khe, Cân, Gai (`src/five.js`): đủ hiệu ứng, chân dung, thử online. Cân bằng 22 người, 30 lượt: 47-53%.
- Solo: sai số phòng báo sau khoảng 10 giây (trước 45); rớt mạng đếm ngược 45 giây rồi tự đánh tiếp; nút tắt tiếng bạn ở phòng chờ và trong trận; nút Sẵn sàng ghim ở đáy bảng; chủ phòng thấy độ trễ cả hai đường. Bài thử mới: `test/link.mjs <thư mục ảnh> local|relay`.
- Lỗi lớn đã sửa: đứt mạng hơn 1 giây thì hai máy có thể chờ nhau mãi (18/40 lần kẹt, giờ 0/40), nằm ở `src/roll.js` chỗ gửi lại nút bấm. Có bài thử trong `roll.test.mjs`.

- Giảm lag (`src/lean.js`, `src/view.js`, `src/fx.js`), đo bằng `node test/perf.mjs lenh|nho|khung`, trước là 2.4.0, sau là 2.4.1:
  - Lệnh vẽ mỗi khung: sân đình 109 → 83, rừng 104 → 79, phố đèn 118 → 91 (mức đẹp). Hình không đổi.
  - Thời gian vẽ một khung, vẽ bằng CPU nên chỉ để so: rừng mức nhẹ 740 → 283 ms, siêu nhẹ 247 → 128; phố đèn nhẹ 325 → 230, siêu nhẹ 163 → 112; sân đình nhẹ 260 → 173, siêu nhẹ 120 → 90; rừng mức vừa 1293 → 850. Mức đẹp gần như không đổi.
  - Tam giác: mức nhẹ trước bằng mức đẹp, giờ rừng 296 → 228 nghìn, siêu nhẹ 192 → 169 nghìn.
  - Bộ nhớ: trước rò 2 ảnh vân mỗi trận, giờ đứng yên từ trận 4 (54 vân, 270 khối).
  - Khựng khi ra chiêu 1 lần đầu (ninja 6, 17, 20): 87, 26, 18 → 9, 22, 11 ms; biên dịch giữa trận 1 → 0.
  - Vào trận: 256 → 219 ms trận đầu, 21 → 3 ms trận sau.

## Đang dở
- Việc 4: đo từng món bằng `node test/gear.mjs`, sửa món quá mạnh hoặc vô dụng, rồi thêm 4-6 món.

## Phân vân, đã chọn cách an toàn
- Multi Blue: ô "trúng thì địch bị gì" để trống, tao chọn cháy nhẹ + chậm + loá xanh.
- Tèo: đứng hình 0,8 giây chỉ khi đấm hụt chiêu hoặc tuyệt kỹ, đánh thường hụt thì không.
- Khe: trong 5 giây ở bến nước đen, cả hai chỉ đánh thường, không dùng chiêu.
- Tám ninja mới không hiện áo giáp đang mặc (che mất dáng riêng) nhưng chỉ số vẫn tính.

## Lỗi còn lại
- (chưa có)
