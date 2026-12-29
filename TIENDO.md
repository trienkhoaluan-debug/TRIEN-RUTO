# Tiến độ đêm 30/12/2026 (giờ Việt Nam)

Đọc tệp này trước khi làm tiếp. Dừng khi xong hết hoặc quá 10h sáng 30/12.

- Nhánh làm việc: `claude/ninja-2.4.0`. Chỉ phát hành lên `main` khi mọi test qua và đã xem ảnh chụp màn hình.
- Bản đang chạy trên `main`: 2.3.2, commit `1b7e2d1` (chỗ quay về nếu bản mới hỏng).
- Không xoá hay nới test, không xoá tính năng cũ. Lỗi sửa 3 lần không được thì ghi vào "Lỗi còn lại" rồi sang việc khác.
- Đổi luật hoặc thêm ninja: chạy `node test/balance.mjs 30`, chỉnh về 47-53%.

## Việc theo thứ tự
1. [đang làm] 2.4.0: tám ninja mới, hiệu ứng, linh thú, menu, âm thanh. Ba người đầu (Multi Blue, Tèo, Rối) xong thì ra bản thử trước.
2. [chưa] Solo bạn bè và mic.
3. [chưa] Giảm lag, có số đo trước và sau.
4. [chưa] Trang bị: đo từng món, sửa, thêm 4-6 món đổi cách chơi.
5. [chưa] Giọng nói, hoặc phụ đề và tiếng hô ngắn nếu giọng nghe dở.
6. [chưa] Thêm ninja gốc, tối đa 3, chỉ khi còn giờ.

## Đã xong
- Luật đánh tám ninja (`src/eight.js`), dáng người và quần áo (`src/kit.js`, `people.js`, `hair.js`, `tailor.js`), tám linh thú (`src/zoo.js`).

- Bản thử 2.4.0-thu (versionCode 22, giao thức v17/nva19): Multi Blue, Tèo, Rối đủ hiệu ứng, icon, tiếng, hướng dẫn, chân dung; menu 17 người cuộn được.
- Cân bằng 17 người (30 lượt): 47-54%, đã chỉnh Kha, Triển, Thạch, Khang, Bảo, Long, Tèo.

## Đang dở
- Năm người Mực, Cù, Khe, Cân, Gai: luật và dáng xong, còn hiệu ứng chiêu (viết tiếp trong `src/octo.js`), chân dung, thử online. Đang khoá bằng `SOON = CHARS.splice(17)` trong `src/data.js`; xong thì bỏ dòng đó.

## Phân vân, đã chọn cách an toàn
- Multi Blue: ô "trúng thì địch bị gì" để trống, tao chọn cháy nhẹ + chậm + loá xanh.

## Lỗi còn lại
- (chưa có)
