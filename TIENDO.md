# Tiến độ đêm 30/12/2026 (giờ Việt Nam)

Đọc tệp này trước khi làm tiếp. Dừng khi xong hết hoặc quá 10h sáng 30/12.

- Nhánh làm việc: `claude/ninja-2.4.0`. Chỉ phát hành lên `main` khi mọi test qua và đã xem ảnh chụp màn hình.
- Bản mới nhất: 2.10.0 (versionCode 33, giao thức v24/nva26, KHÔNG chơi chung với 2.9.0 trở xuống). Chỗ quay về nếu bản mới hỏng: 2.9.0 `c4d48a4`, rồi 2.8.1 `559dd0f`, rồi 2.8.0 `0f09800`, rồi 2.7.2 `c6d8039`, rồi 2.7.1 `f4209fc`, rồi 2.6.0 `e6aac81`, rồi 2.5.0 `8d70c66`.
- Không xoá hay nới test, không xoá tính năng cũ. Lỗi sửa 3 lần không được thì ghi vào "Lỗi còn lại" rồi sang việc khác.
- Đổi luật hoặc thêm ninja: chạy `node test/balance.mjs 30`, chỉnh về 47-53%.

## Việc theo thứ tự
1. [xong] 2.4.0: tám ninja mới, hiệu ứng, linh thú, menu, âm thanh.
2. [xong] Solo bạn bè và mic.
3. [xong] Giảm lag, có số đo trước và sau.
4. [xong] Trang bị: đo từng món, sửa, thêm 6 món đổi cách chơi.
5. [xong] Phụ đề và tiếng hô ngắn tự tổng hợp (không dùng giọng đọc, lý do ở phần Phân vân).
6. [xong] Thêm 3 ninja gốc: Ong, Chài, Nặn.

## Đã xong
- 2.9.0, chỉ giao diện và tính năng, `data.js` `sim.js` `eight.js` `nine.js` `bag.js` `net.js` không đổi một chữ so với 2.8.1:
  - Nút X mở bảng tạm dừng; nút bánh răng mở Cài đặt, trong trận cũng mở được; thêm Rung. Đổi mức hình giữa trận được.
  - Hàng nội tại thu thành hình nhỏ (`src/pips.js`), chữ hiện một giây khi kích hoạt. Nội tại đòn nào cũng kích hoạt (cháy, chậm, xuyên giáp...) thì sáu giây mới nhắc lại một lần.
  - Chỉnh nút bấm (`src/pad.js`), lưu trong hồ sơ ở mục `pad`.
  - Bảng kết quả (`src/tally.js`): sát thương gây ra là máu đối thủ mất, không tính máu họ tự trả. Online chỉ cộng khung đã chắc chắn nên hai máy ra cùng số.
  - Lọc ninja (`src/picks.js`), Ngẫu nhiên; Chục Bóng Xanh ở hình nhẹ vẽ tám bóng (`src/few.js`), luật vẫn đủ hai mươi.
  - Thành tích Mười hai bóng tính đúng 12 ninja, thêm Đủ mặt anh tài.
  - Thử chơi chung với bản cũ: `OLD=B:<thư mục trang cũ> node test/online.mjs <thư mục ảnh> local`.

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

- Trang bị (`src/data.js`, luật món mới ở `src/bag.js`, hình ở `src/bagart.js`, test ở `test/bag.test.mjs`). Đo bằng `node test/gear.mjs` (cả bộ) và `node test/item.mjs "Tên món"` (đo kỹ một món):
  - Tỉ lệ thắng từng món: trước 42-58%, thêm món mới lúc đầu 31-62%, sau khi chỉnh 44-56%.
  - Món cũ đã sửa: Dịch Ảnh 39 → 51, Khói Mù 41 → 52, Bùa Chôn 58 → 53, Kiếm Sét 58 → 50, Búa sắt 56 → 49, Quạt Sắt 45 → 49, Ủng Gió 44 → 53, và chỉnh nhẹ Ngọc Nội Lực, Ngọc Quá Tải, Cuộn Cổ Thư, Giáp Sấm, Hộ Mệnh, Áo Bóng Ma, Kiếm Lửa Đêm, Thiên Thạch, Gọi Linh Thú, Hồi Xuân, Ngưng Đọng.
  - Sáu món mới: Ná Thun 55, Áo Khất Nợ 47, Guốc Mộc 51, Khế Ước Máu 52, Chuông Hoà Âm 54, Hoán Vị 50.
  - Sai số một lượt đo khoảng 4%. Cân bằng 22 ninja 30 lượt sau khi sửa: 47-53%.
- Tiếng hô (`src/shout.js`), lời thoại (`src/say.js`): 22 người, mỗi người 7 tiếng hô và 4 câu phụ đề. Dựng trong máy 3,5 ms một câu, không tải thêm. Nút Giọng ở menu: bật, phụ đề, tắt.
- Vào trận: mấy khung đầu chỉ vẽ sân và người, mẫu hiệu ứng dời sang các khung sau (cặp có Triển trước đây chậm quá 6 giây trên máy thử khi mở hai trang cùng lúc).

- Ninja thứ 23, Ong (luật `src/nine.js`, hình `src/hive.js`, test `test/nine.test.mjs`): chỉ huy đàn ong bám đối thủ, gọi về hồi máu, hũ mật giữ chân rồi hun khói cho đông sáp, tuyệt kỹ Ong Chúa, linh thú Gấu Chó.
- Ninja thứ 24, Chài (hình `src/chai.js`): quăng lưới (không lướt, không nhảy, bấm Lướt để giằng), kéo lưới, vật ngửa xuyên đỡ, đang nhấc thì ném được, tuyệt kỹ Cất Vó, linh thú Cá Tra Dầu.
- Cân bằng 24 người, 30 lượt, 16 560 trận: 47-53% (Ong 50, Chài 48). Khựng khi ra chiêu lần đầu của hai người mới: nhiều nhất 30 ms, không biên dịch giữa trận.
- Lỗi đã sửa lúc làm Chài: nhấc người sát mép sân thì người bị nhấc bị đặt ra ngoài ranh. Có test cho cả hai thứ tự người chơi.

- Ninja thứ 25, Nặn (hình `src/clay.js`): trâu bột đuổi húc, bấm lại thì nhảy dậm; gà bột đứng canh mổ hạt, bấm lại thì gáy choáng; tuyệt kỹ Đám Rước Tò He, linh thú Trâu Vàng.
- Cân bằng 25 người, 30 lượt, 18 000 trận: 47-53% (Ong 50, Chài 48, Nặn 52). Ra chiêu lần đầu của ba người mới: chậm nhất 42 ms, không biên dịch giữa trận.
- Bảng chọn ninja: 5 cột, màn hẹp dưới 700 thì 4 cột thấp hơn, đủ 25 người không phải cuộn. `test/ui.mjs` giờ bắt được cả ô bị cắt ngang.

## Đang dở
- Không còn việc nào dở. Bước kế: chờ chủ game chơi thử trên máy thật rồi góp ý.

## Phân vân, đã chọn cách an toàn
- Multi Blue: ô "trúng thì địch bị gì" để trống, tao chọn cháy nhẹ + chậm + loá xanh.
- Tèo: đứng hình 0,8 giây chỉ khi đấm hụt chiêu hoặc tuyệt kỹ, đánh thường hụt thì không.
- Khe: trong 5 giây ở bến nước đen, cả hai chỉ đánh thường, không dùng chiêu.
- Giọng nói: có một giọng đọc tiếng Việt tải được, nhưng nó học tiếp từ một giọng gốc có điều khoản không rõ là miễn phí, lại chỉ có một người đọc cho 22 ninja, và tao không nghe được bằng tai để chắc là ổn. Nên làm phụ đề và tiếng hô tự tổng hợp. Tiếng hô mới kiểm bằng số đo và phổ âm, chưa có ai nghe thử.
- Tám ninja mới không hiện áo giáp đang mặc (che mất dáng riêng) nhưng chỉ số vẫn tính.

## Lỗi còn lại
- 2.7.2 sửa hai lỗi đứng hình: Tèo bấm Dồn Sức rồi đấm trúng (thiếu tên chữ hiện ra), Triển ném Phi Kiếm ở mức hình nhẹ (trùng chỗ chứa với bóng đổ). `test/fuzz.mjs` bấm loạn cả game để bắt loại lỗi này, chạy trước mỗi lần phát hành.
- Link web `main` qua githack có lúc trả bản lưu cũ (đo 30/12: 2/6 lần mở ra bản cũ). Từ 2.7.1 game tự đọc `docs/ninja3d/ver.json` rồi nhảy sang bản mới; bản cũ hơn 2.7.1 chưa biết tự nhảy nên phải đưa link khoá theo commit.
- Mỗi lần phát hành: tăng số trong `src/ver.js` và `AndroidManifest.xml`, đẩy game lên `main`, rồi mới commit `ver.json` trỏ vào commit của game.
- Chưa thử trên điện thoại thật, chỉ thử trên trình duyệt giả lập.
- Tiếng hô chưa có ai nghe bằng tai.
- Mạng quá chặt không cho nối thẳng thì trận đấu và mic đi đường vòng, trễ hơn.

## 2.10.0: Dimond, nhạc sáo, chỉnh Mộng và Cước
- Ninja gốc thứ 27, Dimond (luật `src/nine.js`, hình `src/gem.js`, test `test/nine.test.mjs`): theo tờ mô tả của chủ game, dáng và hình tự vẽ. Năm mảnh sau lưng, hình nhân, đấm kim cương, Bất Hoại, tê tê vảy kim cương.
  - Tự chọn: mưa kim cương tối đa 210 sát thương trước khi tính chỉ số; Bất Hoại không phản lại chính đòn phản; hình nhân đứng 4 giây rồi tự tan.
  - Trong `src/view.js`, `this.dim` là độ tối màn hình, nên phần hình của Dimond gắn vào tên `dia`.
- Mộng: hồi chiêu 1 từ 5 lên 12 giây. Bù lại máu và sát thương nhích lên để giữ tỉ lệ thắng gần 50%.
- Cước: tuyệt kỹ mỗi hiệp một lần (trước là mỗi trận). Cháy được hiệp nào cũng cháy thì thắng khoảng 80%, nên hạ máu 1330 xuống 1080, sát thương 1,34 xuống 0,98.
- Rối khắc Dimond nên lên 54%, hạ sát thương 1,05 xuống 1,03 (đo lại 50,6%).
- Tên chiêu dài trong nút giờ luôn được rút gọn, kể cả sau khi trận bắt đầu (Long, Dimond).
- Cân bằng 27 người, 30 lượt, 21 060 trận: 48-53% (Dimond 52, Mộng 52, Cước 49, Rối 49).
- Bộ nhớ đứng yên qua 19 trận (55 vân); chiêu của Dimond không biên dịch giữa trận.
- Sửa trong lúc làm: áo choàng của Long suýt hỏng vì cách ghi kích thước mới, `test/ui.mjs` bắt được trước khi phát hành.
- Nhạc nền mới "Sáo Qua Triền Đê" (`src/music.js`), tự soạn. Mới đo cao độ và độ lớn bằng máy, chưa có ai nghe bằng tai trong game.

## 2.8.1: chỉnh Multi Blue và Cước
- Multi Blue chiêu 2, tên mới Tứ Ảnh Trái Sét: chỉ bấm được khi địch ở gần (4,8 mét, 5,4 khi hoá thú, không lệch tầng, không bị che). Ở xa thì nút mờ, bấm vào chỉ báo "Lại gần địch hơn nữa", không mất hồi chiêu. Bốn bóng đá địch lên trời, người thật ôm trái sét trên đầu, ấn vào địch rồi cùng rơi xuống đất mới nổ (`src/eight.js`, `fruit()` trong `src/octo.js`, thế ôm trong `src/kick.js`).
- Trái sét là hình riêng của game: trái rừng xù gai, vỏ xanh sẫm nứt vàng, có cuống và lá hình tia chớp.
- Cước: hai chiêu hồi 4 giây lúc thường; đang cháy vẫn 7 và 6 giây (`FORM.cuoc.cds`). Gió Lùa cắt máu mỗi 0,3 giây (`N.cut`, `N.gash`), không làm khựng, đỡ đúng hướng thì còn 30%.
- Cân bằng: Cước giảm sát thương gốc 1,36 xuống 1,34.

## 2.8.0: theo yêu cầu sau khi quay video
- Ninja gốc thứ 26, Cước (`src/nine.js` luật, `src/foot.js` hình, `src/kick.js` thế đá): võ sĩ đá cầu hồn gà chọi. Tuyệt kỹ một lần mỗi trận; đang cháy mất 5% máu mỗi giây và 5% mỗi lần ra chiêu; hết 10 giây chưa hạ được đối thủ thì thua hiệp.
  - Tự chọn: tốc chạy chỉ gấp đôi (gấp bốn thì không lái nổi); phí ra chiêu không tự giết mình; máu +300% làm bằng cách chỉ nhận một phần tư sát thương.
- Multi Blue: Tam Ảnh Lôi Chưởng có ba bóng đá thật, chủ hiện ở trên cao gần 5 mét rồi nện xuống; Chục Bóng Xanh hai mươi bóng. Lưới rút gọn cho bóng (`src/lite.js`): 2,6 xuống 1,8 triệu tam giác ở mức nhẹ.
- Viết lại mô tả 26 ninja trong `src/data.js` (câu giới thiệu, nhãn, từng chiêu, phần bấm lại riêng), thẻ mới không tràn ở 667x375, 740x360, 844x390, 1366x650.
- Kiểm: 171 bài luật qua; cân bằng 30 lượt 46-53%, sau đó tăng nhẹ sức đánh của Kha (46%) và đo lại riêng Kha; online thẳng và đường vòng lệch 0; bấm loạn 10 cặp không lỗi. Chưa thử trên điện thoại thật.
