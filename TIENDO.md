# Tiến độ đêm 30/12/2026 (giờ Việt Nam)

Đọc tệp này trước khi làm tiếp. Dừng khi xong hết hoặc quá 10h sáng 30/12.

- Nhánh làm việc: `claude/ninja-2.4.0`. Chỉ phát hành lên `main` khi mọi test qua và đã xem ảnh chụp màn hình.
- Bản đang chạy trên `main`: 2.4.0 (versionCode 23, giao thức v18/nva20). Chỗ quay về nếu bản mới hỏng: bản thử `5aaa411`, rồi 2.3.2 `1b7e2d1`.
- Không xoá hay nới test, không xoá tính năng cũ. Lỗi sửa 3 lần không được thì ghi vào "Lỗi còn lại" rồi sang việc khác.
- Đổi luật hoặc thêm ninja: chạy `node test/balance.mjs 30`, chỉnh về 47-53%.

## Việc theo thứ tự
1. [xong] 2.4.0: tám ninja mới, hiệu ứng, linh thú, menu, âm thanh.
2. [xong] Solo bạn bè và mic.
3. [đang làm] Giảm lag, có số đo trước và sau.
4. [chưa] Trang bị: đo từng món, sửa, thêm 4-6 món đổi cách chơi.
5. [chưa] Giọng nói, hoặc phụ đề và tiếng hô ngắn nếu giọng nghe dở.
6. [chưa] Thêm ninja gốc, tối đa 3, chỉ khi còn giờ.

## Đã xong
- Luật đánh tám ninja (`src/eight.js`), dáng người và quần áo (`src/kit.js`, `people.js`, `hair.js`, `tailor.js`), tám linh thú (`src/zoo.js`).

- Bản thử 2.4.0-thu (versionCode 22, giao thức v17/nva19): Multi Blue, Tèo, Rối đủ hiệu ứng, icon, tiếng, hướng dẫn, chân dung; menu 17 người cuộn được.
- Cân bằng 17 người (30 lượt): 47-54%, đã chỉnh Kha, Triển, Thạch, Khang, Bảo, Long, Tèo.

- Năm người Mực, Cù, Khe, Cân, Gai (`src/five.js`): đủ hiệu ứng, chân dung, thử online. Cân bằng 22 người, 30 lượt: 47-53%.
- Solo: sai số phòng báo sau khoảng 10 giây (trước 45); rớt mạng đếm ngược 45 giây rồi tự đánh tiếp; nút tắt tiếng bạn ở phòng chờ và trong trận; nút Sẵn sàng ghim ở đáy bảng; chủ phòng thấy độ trễ cả hai đường. Bài thử mới: `test/link.mjs <thư mục ảnh> local|relay`.
- Lỗi lớn đã sửa: đứt mạng hơn 1 giây thì hai máy có thể chờ nhau mãi (18/40 lần kẹt, giờ 0/40), nằm ở `src/roll.js` chỗ gửi lại nút bấm. Có bài thử trong `roll.test.mjs`.

## Đang dở
- Việc 3: đo số lần vẽ, bộ nhớ sau mỗi trận, chỗ khựng lần đầu; rồi sửa và đo lại.

## Phân vân, đã chọn cách an toàn
- Multi Blue: ô "trúng thì địch bị gì" để trống, tao chọn cháy nhẹ + chậm + loá xanh.
- Tèo: đứng hình 0,8 giây chỉ khi đấm hụt chiêu hoặc tuyệt kỹ, đánh thường hụt thì không.
- Khe: trong 5 giây ở bến nước đen, cả hai chỉ đánh thường, không dùng chiêu.
- Tám ninja mới không hiện áo giáp đang mặc (che mất dáng riêng) nhưng chỉ số vẫn tính.

## Lỗi còn lại
- (chưa có)
