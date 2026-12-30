// Số liệu: chỉnh mạnh/yếu ở đây. Khoảng cách tính bằng mét, thời gian bằng giây.
export const CHARS = [
  { id: 'trien', name: 'Sấm', role: 'Trống trận, tốc độ', hp: 1040, run: 6.4, w: 1, dmg: 1.085, col: '#e8b23a', beast: 'Trâu Sấm',
    skills: [['Nhịp Đôi', 'Hai cú đấm sấm. Bấm lại đúng nhịp để nổ cú thứ ba'], ['Bước Trống', 'Lướt xuyên qua đối thủ. Bấm lại đúng nhịp để lướt tiếp'], ['Trống Hội', 'Mặt trống khổng lồ hiện dưới sân, sét đánh theo từng tiếng gõ']], cd: [3.4, 4.4], line: 'Nghe nhịp đi, tới lượt tao!' },
  { id: 'khang', name: 'Khang', role: 'Gương, phản đòn', hp: 970, run: 6, w: .95, dmg: 1.085, col: '#8fd3f0', beast: 'Hạc Gương',
    skills: [['Gửi Gương', 'Phóng một mảnh gương. Bấm lại để đổi chỗ với gương và chém'], ['Soi Lại', 'Giơ gương đón đòn. Bị đánh trúng thì hiện ra sau lưng đối thủ'], ['Phòng Gương', 'Nhốt đối thủ trong vòng gương, chém từ mọi phía']], cd: [4, 5], line: 'Mày đang đánh cái bóng thôi.' },
  { id: 'mua', name: 'Mưa', role: 'Nước, hồi máu', hp: 1010, run: 6, w: .92, dmg: 1.011, col: '#4fb4ff', beast: 'Chép Mưa',
    skills: [['Bung Dù', 'Xoay dù hất tung đối thủ lên trời'], ['Mưa Rào', 'Gọi cơn mưa nhỏ, đứng trong mưa thì hồi máu, đối thủ bị chậm'], ['Trời Sập', 'Cột nước khổng lồ trút xuống đầu đối thủ']], cd: [4, 9], line: 'Mang dù chưa? Sắp ướt rồi đó.' },
  { id: 'bao', name: 'Bảo', role: 'Chuông đồng, trâu bò', hp: 1060, run: 5.1, w: 1.25, dmg: 1, col: '#f0a24a', beast: 'Voi Đồng',
    skills: [['Ngân Chuông', 'Nện xuống đất, sóng âm chạy thẳng tới. Nhảy lên là né được'], ['Úp Chuông', 'Chui vào chuông chặn mọi đòn, rồi bật tung ra'], ['Chuông Trời', 'Chuông khổng lồ rơi trúng đầu đối thủ']], cd: [4, 7], line: 'Đứng sau lưng tao.' },
  { id: 'kha', name: 'Kha', role: 'Phân thân', hp: 980, run: 6.3, w: .92, dmg: 1.03, col: '#ff8fc0', beast: 'Công Giấy',
    skills: [['Phân Thân', 'Hoá ra hai bản sao, tự lao vào đánh'], ['Đánh Úp', 'Một phân thân hiện ra sau lưng đối thủ và hất tung lên'], ['Trăm Mình', 'Cả đàn phân thân ùa ra đánh hội đồng']], cd: [5, 5.5], line: 'Đoán xem đứa nào là thật?' },
  { id: 'than', name: 'Than', role: 'Hoả thuật', hp: 1040, run: 5.8, w: 1.05, dmg: 1.03, col: '#ff7a1f', beast: 'Cọp Lửa',
    skills: [['Hoả Cầu', 'Phun quả cầu lửa lớn đuổi theo đối thủ, trúng là cháy rút máu'], ['Vòng Lửa', 'Xoay người bốc lửa, quét sạch xung quanh'], ['Mặt Trời Than', 'Hít sâu rồi thổi ra một mặt trời lửa']], cd: [4, 5], line: 'Lùi lại, chỗ này sắp nóng lắm.' },
  { id: 'chop', name: 'Triển', role: 'Cáo chín đuôi, dịch chuyển', hp: 1010, run: 6.5, w: .97, dmg: .99, col: '#a06bff', beast: 'Cáo Chín Đuôi',
    skills: [['Kéo Quân', 'Ba phân thân giống hệt người thật chạy vòng quanh đối thủ. Bấm lại: cả bốn cùng ném phi tiêu buộc dây pháo, trúng là cháy và chậm'], ['Phi Kiếm', 'Ném kiếm theo hướng cần gạt. Bấm lại: hiện trên trời, tay nâng Trống Lửa đỏ rực xoay tít giáng xuống'], ['Cửu Vĩ', 'Bung đủ chín đuôi, người rực ánh trăng 10 giây. Chiêu 1 thành Cầu Kiếm khổng lồ: nghiền 3 giây rồi nổ loá mắt. Chiêu 2 thành Thập Kiếm: lướt chém qua mười thanh kiếm']], cd: [8, 5.5], line: 'Kiếm tới đâu, tao tới đó.' },
  { id: 'thach', name: 'Thạch', role: 'Hộ thần khổng lồ', hp: 1060, run: 5.4, w: 1.15, dmg: .795, col: '#2fe0a8', beast: 'Rùa Đá',
    skills: [['Chưởng Thần', 'Bàn tay thần quét ngang một vùng rộng phía trước'], ['Vách Ngọc', 'Dựng lớp ngọc chặn 100 sát thương trong 4 giây, đẩy lùi người đứng gần'], ['Hộ Thần', 'Gọi ông nghê giữ đền cao gấp ba, 9 giây: đại đao chém xa, chịu đòn tốt, không bị khựng']], cd: [5, 9], line: 'Sau lưng tao có thần đứng.' },
  { id: 'khanh', name: 'Khánh', role: 'Quyền sư rồng xanh', hp: 1040, run: 6.2, w: 1.02, dmg: 1.12, col: '#3f8cff', beast: 'Rồng Xanh',
    skills: [['Long Chưởng', 'Đẩy hai tay, phóng con rồng nước xanh dài thẳng về phía đối thủ. Né ngang là thoát'], ['Bách Quyền', 'Lao vào đấm liên hoàn chín cú, cú cuối hất tung'], ['Hoá Rồng', 'Tóc hoá xanh, mọc sừng, nổi vảy, rồng xanh quấn quanh người 12 giây: đánh đau hơn, nhanh hơn, chịu đòn tốt hơn. Hai chiêu hồi ngay và mạnh hơn']], cd: [5, 5], line: 'Để tao thở một hơi đã.' },
  { id: 'dieu', name: 'Diều', role: 'Gió và diều sáo', hp: 990, run: 6.5, w: .93, dmg: 1.03, col: '#6fe3c4', beast: 'Chim Lạc',
    skills: [['Thả Diều', 'Phóng cánh diều cắt ngang. Diều bay ra rồi lượn về tay, trúng được cả hai lượt'], ['Cưỡi Gió', 'Bám diều vọt lên trời rồi quạt ba lưỡi gió xuống đối thủ'], ['Bão Sáo Diều', 'Lốc xoáy đầy diều sáo cuốn đối thủ lên cao rồi quật xuống đất']], cd: [4.2, 6.5], line: 'Nghe tiếng sáo chưa? Gió lên rồi.' },
  { id: 'suong', name: 'Sương', role: 'Băng, hoa sen', hp: 975, run: 6.1, w: .92, dmg: 1, col: '#a5dcff', beast: 'Bướm Sương',
    skills: [['Gai Sương', 'Hàng gai băng mọc dài dưới đất, trúng là chậm. Đang chậm mà trúng nữa thì đóng băng'], ['Trượt Băng', 'Lướt một đường băng xuyên qua đối thủ. Đường băng nằm lại 3 giây, ai đạp vào là chậm'], ['Sen Băng', 'Đoá sen băng khổng lồ khép lại quanh đối thủ rồi vỡ tung']], cd: [4.6, 5.5], line: 'Đứng yên đó, sắp đẹp rồi.' },
  { id: 'tre', name: 'Tre', role: 'Sào dài, luỹ tre', hp: 1080, run: 6, w: 1.1, dmg: 1.09, col: '#9bd65a', beast: 'Gấu Trúc',
    skills: [['Măng Mọc', 'Ba bụi tre nhọn mọc lên nối nhau trước mặt, hất tung người đứng trên'], ['Sào Nhảy', 'Chống sào bay qua đầu đối thủ rồi đập sào xuống đất'], ['Luỹ Tre', 'Luỹ tre vây kín đối thủ, tre đâm từ mọi phía rồi cả bụi lớn hất lên trời']], cd: [4.4, 6], line: 'Tre già thì măng mọc.' },
  { id: 'mong', name: 'Mộng', role: 'Kẻ Dệt Chiêm Bao, ảo ảnh tầm xa', hp: 960, run: 6, w: .92, dmg: 1.14, mel: .8, col: '#e0263c', beast: 'Dơi Trầm',
    skills: [['Nguyệt Mê', 'Tan thành bầy dơi đen, bạn là một con trong đó và tự lái được. Bấm lại: hiện ra đúng chỗ con dơi của bạn, cả bầy lao vào đối thủ, trúng là đau và chậm'], ['Ảo Mộng', 'Phóng sợi tơ đỏ. Trúng thì kéo đối thủ vào cõi mộng 5 giây: treo trên khung cửi, bốn bóng Mộng thay nhau đâm. Tỉnh dậy còn say, đi ngược hướng 1,5 giây'], ['Lửa Bất Diệt', 'Hai tay đẩy ra những vòng hương lửa đen đỏ. Dính là cháy tới hết hiệp, mỗi giây mất 0,3% máu, không hồi máu, không hút máu được']], cd: [5, 10], line: 'Đừng tưởng ta hiền mà dễ bắt nạt.' },
  { id: 'long', name: 'Long', role: 'Long Đế Diệt Thế, áp sát hồi máu', hp: 1000, run: 6.2, w: 1.12, dmg: .985, col: '#8b3dff', beast: 'Hắc Thiên Long Vương',
    skills: [['Long Ảnh Bạo Kích', 'Lao tới cùng hai bóng rồng, hất tung đối thủ. Bấm lại: chém thêm bằng song kiếm, hồi máu bằng 10% sát thương của cả chiêu'], ['Long Hồn Bất Diệt', 'Khoác giáp rồng 3 giây, giảm 20% sát thương. Bấm lại: vòng xoáy hút đối thủ, trúng thì hồi 5% máu; hụt thì mất giáp và bị chậm 1 giây'], ['Thiên Long Diệt Thế', 'Hắc long từ trời lao xuống quét cả vùng. Trúng thì hồi 10% máu và đánh mạnh thêm 15% trong 5 giây']], cd: [6, 10], line: 'Quỳ xuống trước Long Đế.' },
  { id: 'blue', name: 'Multi Blue', role: 'Phân thân, lửa xanh, áp sát', hp: 930, run: 6.4, w: .97, dmg: .87, col: '#2f8bff', beast: 'Khỉ Xanh',
    skills: [['Thế Cành Cây', 'Hoá thành khúc cây, còn mình hiện ra chỗ khác và phóng bùa nổ. Trúng là màn hình đối thủ loá xanh, cháy và chậm. Bấm lại: khúc cây hoá thành phân thân, đánh giúp 3 giây'], ['Tam Ảnh Lôi Chưởng', 'Ba phân thân cùng lao vào đá đối thủ bay lên trời, bạn đợi sẵn phía trên, tay nắm sét xanh nện xuống'], ['Chục Bóng Xanh', 'Mười phân thân vây quanh, bạn lẫn vào giữa, đối thủ không thấy số mét trên bản chính. Từng bóng lần lượt lao vào đánh, trúng đòn là tan thành ánh sáng xanh']], cd: [6, 7], line: 'Đoán đi, đứa nào là tao?' },
  { id: 'teo', name: 'Tèo', role: 'Bán xôi, đấm một phát', hp: 1040, run: 5.5, w: 1.18, dmg: 1.18, col: '#ffd76a', beast: 'Heo Rừng',
    skills: [['Đấm Chơi', 'Đấm thẳng một cú, đẩy lùi đối thủ. Bấm lại: đấm móc hất tung. Đấm hụt thì đứng hình 0,8 giây'], ['Ngáp', 'Đứng ngáp 0,8 giây, chịu được một đòn không khựng, ai đánh gần thì bị bật lùi. Bấm lại: cú đấm kế tiếp mạnh thêm 30%'], ['Một Đấm Thôi', 'Sân im lặng, Tèo thở dài, gồng 0,9 giây rồi đấm đúng một cú, mây trên trời xẻ đôi. Lướt sang ngang là né được']], cd: [5, 9], line: 'Xong chưa, để tao về bán xôi.' },
  { id: 'roi', name: 'Rối', role: 'Rối nước máy hơi, đánh xa', hp: 980, run: 6, w: .97, dmg: 1.05, col: '#ff5140', beast: 'Cua Đồng',
    skills: [['Pháo Hơi', 'Bắn luồng hơi nóng thẳng tới, trúng là bỏng và bị đẩy lùi. Bấm lại: bắn phát hai'], ['Phụt Hơi', 'Phóng nhanh theo hướng cần gạt, húc văng đối thủ. Bấm lại: đổi hướng phóng thêm lần nữa. Dùng 4 lần chiêu trong 6 giây thì quá nhiệt, khoá chiêu 2 giây'], ['Xả Van', 'Hai tay ghép thành đại pháo quét hơi ngang sân rồi nổ. Dưới 35% máu thì mạnh gấp 1,3 nhưng tự mất 8% máu']], cd: [4.5, 6], line: 'Van đã mở. Tránh ra.' },
  { id: 'muc', name: 'Mực', role: 'Kiếm bút, đóng dấu rồi chém', hp: 970, run: 6.6, w: .94, dmg: 1.1, col: '#aeb9cc', beast: 'Bạch Tuộc',
    skills: [['Nét Phẩy', 'Phóng một nét mực, trúng là đóng dấu 3 giây. Bấm lại: lướt tới người bị dấu và chém'], ['Nét Ngang', 'Rút kiếm chém ngang, người đang có dấu thì choáng thêm 0,5 giây. Bấm lại: thu kiếm, lùi 3 mét'], ['Tuyệt Bút', 'Màn hình thành đen trắng, Mực rút kiếm đúng một nhát. Một giây sau vết chém mới nở thành chữ khổng lồ hất văng đối thủ']], cd: [4.5, 6], line: 'Nét cuối rồi.' },
  { id: 'cu', name: 'Cù', role: 'Con quay, né nhanh, lắm mẹo', hp: 950, run: 6.7, w: .84, dmg: 1.05, col: '#ff9a2e', beast: 'Lân Con',
    skills: [['Cù Nảy', 'Ném con quay nảy vào tường hai lần, trúng là khựng. Bấm giữ: con quay tàng hình, chỉ thấy vệt bụi. Bấm lại: con quay bay về tay, trúng thêm lần nữa'], ['Giật Dây', 'Kéo mình tới chỗ con quay, hất tung người trên đường. Bấm lại: quất dây, làm chậm 1 giây'], ['Đại Cù', 'Cưỡi con quay khổng lồ nghiền khắp sân 3 giây, lái bằng cần gạt, kết bằng cú nổ gió']], cd: [4, 6], line: 'Bắt được tui không?' },
  { id: 'khe', name: 'Khe', role: 'Lái đò, nước tối, phản công', hp: 1015, run: 5.9, w: 1.08, dmg: .98, col: '#1fae8a', beast: 'Cá Sấu',
    skills: [['Mở Bến', 'Mở cửa nước dưới chân đối thủ. Ai còn đứng đó thì rơi ra ngay trước mặt Khe. Bấm lại: đập mái chèo, đẩy văng'], ['Hoá Hư', '1,2 giây mọi đòn xuyên qua người, đi lại được nhưng không đánh được. Né đúng một đòn thì Chiêu 1 hồi ngay. Bấm lại: hiện ra sớm. Vừa hiện ra thì 0,5 giây chịu thêm 20% sát thương'], ['Bến Bên Kia', 'Lôi đối thủ sang sân nước đen, đánh tay đôi 5 giây, không ai dùng được chiêu. Hết giờ con đò khổng lồ lao qua hất họ về sân cũ']], cd: [6, 9], line: 'Qua sông thì phải trả tiền đò.' },
  { id: 'can', name: 'Cân', role: 'Quan phán xử, trọng lực', hp: 1010, run: 5.4, w: 1.04, dmg: 1.155, col: '#b06bff', beast: 'Tê Giác',
    skills: [['Hút Đẩy', 'Kéo đối thủ lại gần, làm khựng. Bấm lại: đẩy văng cả người lẫn đạn đang bay tới, trúng tường thì choáng 0,5 giây'], ['Đè Nặng', 'Tạo vùng nặng 3 giây: đi chậm, không nhảy được. Bấm lại: ép mạnh xuống, thêm sát thương'], ['Phán Quyết', 'Bay lên cao giơ một tay, hai đĩa cân khổng lồ kẹp đối thủ rồi nện xuống, cả sân lún thành hố']], cd: [5, 8], line: 'Nặng nhẹ, ta cân đủ.' },
  { id: 'gai', name: 'Gai', role: 'Giáp mít, trâu máu, phản đòn', hp: 1120, run: 4.9, w: 1.35, dmg: .82, col: '#a6d63a', beast: 'Nhím',
    skills: [['Húc Gai', 'Giơ khiên húc thẳng tới, đẩy lùi và làm chậm 1 giây. Bấm lại: dậm đất hất tung người đứng gần'], ['Xù Gai', '2,5 giây giảm 30% sát thương nhận, ai đánh gần thì bị phản 30%. Bấm lại: bắn gai ra xung quanh, chịu đòn càng nhiều bắn càng đau, tối đa 120'], ['Mít Rụng', 'Cuộn thành trái mít khổng lồ, nhảy vọt lên trời rồi rơi xuống, nổ gai khắp vùng']], cd: [6, 10], line: 'Ôm cái coi!' },
  { id: 'ong', name: 'Ong', role: 'Gác kèo ong, chỉ huy đàn ong bám đối thủ', hp: 1040, run: 5.7, w: 1, dmg: 1, col: '#ffbe2e', beast: 'Gấu Chó',
    skills: [['Thả Ong', 'Đàn ong bay đuổi rồi bám đối thủ, chích liên tục hơn 4 giây, bị bám thì không núp được. Bấm lại: gọi ong về, con nào chưa chích thì đem mật về hồi máu'], ['Hũ Mật', 'Ném hũ mật vỡ thành vũng dính: đi chậm, ong chích nhanh hơn. Bấm lại: hun khói cho mật đông thành sáp, ai còn đứng trong đó bị giữ chặt 1 giây'], ['Ong Chúa', 'Sáu vách tổ ong khép quanh đối thủ, ong chúa khổng lồ từ trên lao xuống chích, xong đàn ong còn bám thêm']], cd: [7, 8], line: 'Ong nhà ta, đừng chọc.' },
  { id: 'chai', name: 'Chài', role: 'Dân chài vạm vỡ, quăng lưới rồi vật', hp: 1140, run: 5.75, w: 1.18, dmg: 1, col: '#22c3dd', beast: 'Cá Tra Dầu',
    skills: [['Quăng Chài', 'Tấm chài bung tròn trùm đối thủ gần 2 giây: không lướt, không nhảy, chạy rất chậm. Bấm lại: kéo cả lưới lẫn người lại gần'], ['Vật Ngửa', 'Chụp người đứng gần rồi quật xuống đất, đang đỡ cũng dính; còn trong lưới thì đau thêm. Đang nhấc mà bấm lại: ném văng theo cần gạt, trúng tường thì choáng'], ['Cất Vó', 'Bốn cây sào dựng lên, tấm vó khổng lồ nhấc bổng đối thủ, Chài nhảy lên ôm rồi cắm đầu xuống đất']], cd: [7, 6], line: 'Vô lưới rồi, khỏi chạy!' },
  { id: 'nan', name: 'Nặn', role: 'Nghệ nhân tò he, thú nặn đánh giúp', hp: 1060, run: 5.95, w: .97, dmg: 1.02, col: '#ff5c8a', beast: 'Trâu Vàng',
    skills: [['Trâu Húc', 'Nặn con trâu bột chạy đuổi húc văng đối thủ. Đang chạy mà bấm lại: trâu nhảy lên rồi dậm xuống, hất tung xung quanh'], ['Gà Canh', 'Cắm con gà bột đứng canh 7 giây, thấy đối thủ là mổ hạt liên tục. Bấm lại: gà gáy vỡ tung, ai đứng gần thì choáng. Bị đánh trúng một cú là gà bẹp'], ['Đám Rước Tò He', 'Cá, thỏ, đèn sao, gà khổng lồ lần lượt rơi xuống đầu đối thủ, cuối cùng là con trâu to như cái đình']], cd: [5.2, 8.8], line: 'Nặn cho một con nè!' },
];
// Mộng: số dơi giả (thường, khi hoá thú), thời gian làm dơi, giây trong mộng, tỉnh sớm bao nhiêu mỗi lần bấm, sớm nhất là giây thứ mấy. Long: các mức hồi máu, thời gian giáp, tầm hút
export const MONG = { n: [6, 9], bat: 3.4, t: 5, tap: .13, min: 2.4, dz: 1.5, und: .003 }, LONG = { s1: .1, s2: .05, ult: .1, arm: 3, r: 4.8, pow: 5, atk: 1.15 };
// Biến thân của ba ninja: thời gian, sức đánh, phần sát thương phải chịu, tốc chạy, tốc độ hồi chiêu
export const FORM = { chop: { t: 10, atk: 1.15, def: .8, run: 1.28, cd: 2, n: 'Chín đuôi', sk: ['Cầu Kiếm', 'Thập Kiếm'], sk2: ['Dây Pháo', 'Trống Lửa'] }, khanh: { t: 12, atk: 1.3, def: .75, run: 1.22, cd: 1.6, n: 'Hoá Rồng', sk: ['Đại Long', 'Thiên Quyền'] }, thach: { t: 9, atk: 1.05, def: .72, run: .86, cd: 1.2, n: 'Hộ Thần' } }, WALL = 100;
export const FROZEN = 1.15; // Đóng băng: giây đứng yên
// Linh thú: còn dưới 35% máu thì hoá được, mỗi hiệp một lần.
// Cầu Kiếm: thời gian nghiền, bán kính nổ. Thập Kiếm: số kiếm, lúc bắt đầu lướt, thời gian mỗi chặng, bán kính vòng kiếm. Long Chưởng: tầm và nửa bề rộng (thường, khi hoá xanh)
export const SAW = { t: 3, r: 4.2 }, TEN = { n: 10, t0: .36, leg: .15, r: 3.7 }, BEAM = { l: [13, 17], r: [.5, .95] };
// Cảnh tung chiêu (giây): u tuyệt kỹ, f hoá dạng, b hoá thú
export const CINE = { u: .8, f: .85, b: .95 };
export const AWAKE = .35, BEAST_T = 9, R = 13.5, STEP = 1 / 60;
// d: thời lượng, h: các mốc ra đòn
export const ACTS = {
  a0: { d: .34, h: [.12] }, a1: { d: .34, h: [.12] }, a2: { d: .4, h: [.15] }, a3: { d: .56, h: [.22] },
  j0: { d: .28, h: [.09] }, j1: { d: .28, h: [.09] }, j2: { d: .44, h: [.16] }, dash: { d: .24, h: [] }, stag: { d: 1.1, h: [] },
  pt: { d: .36, h: [.14] }, x0: { d: .36, h: [.12] },
  trien1: { d: .62, h: [.15, .34] }, trien1b: { d: .5, h: [.14] }, trien2: { d: .4, h: [.05, .11, .17, .23] }, trien3: { d: 2.0, h: [.2, .55, .9, 1.15, 1.6] },
  khang1: { d: .36, h: [.14] }, khang1b: { d: .42, h: [.03, .14] }, khang2: { d: .7, h: [] }, khang2b: { d: .44, h: [.02, .14] }, khang3: { d: 1.7, h: [.2, .36, .52, .68, .84, 1.0, 1.35] },
  mua1: { d: .56, h: [.15, .26] }, mua2: { d: .45, h: [.18] }, mua3: { d: 1.9, h: [.3, .5, .7, .9, 1.1, 1.3, 1.6] },
  bao1: { d: .66, h: [.28] }, bao2: { d: 1.0, h: [.8] }, bao3: { d: 1.5, h: [.4, 1.0] },
  kha1: { d: .4, h: [.15] }, kha2: { d: .4, h: [.1] }, kha3: { d: 1.75, h: [.2, .33, .46, .59, .72, .85, 1.3] },
  chop1: { d: .36, h: [.14] }, chop1b: { d: .42, h: [.16] }, chop2: { d: .3, h: [.1] }, chop2b: { d: 1.5, h: [.02] }, chop2c: { d: .46, h: [.01] }, chop3: { d: .5, h: [.1] }, chopA: { d: .72, h: [.44] }, chopB: { d: 2, h: [.14] },
  thach1: { d: .62, h: [.24] }, thach2: { d: .34, h: [.08] }, thach3: { d: .6, h: [.12] },
  khanh1: { d: 1, h: [.34, .43, .52, .61, .7] }, khanh2: { d: 1.12, h: [.13, .2, .27, .34, .41, .48, .55, .62, .82] }, khanh3: { d: .5, h: [.1] },
  dieu1: { d: .44, h: [.16] }, dieu2: { d: 1.05, h: [.06, .44, .58, .72] }, dieu3: { d: 2.05, h: [.35, .55, .75, .95, 1.15, 1.35, 1.7] },
  suong1: { d: .54, h: [.2] }, suong2: { d: .44, h: [.04, .09, .14, .19, .24, .29] }, suong3: { d: 2, h: [.45, .65, .8, .95, 1.1, 1.25, 1.65] },
  tre1: { d: .66, h: [.18, .29, .4] }, tre2: { d: 1.5, h: [.1] }, tre2b: { d: .44, h: [.01] }, tre3: { d: 2, h: [.4, .65, .85, 1.05, 1.25, 1.65] },
  than1: { d: .6, h: [.3] }, than2: { d: .62, h: [.1, .22, .36] }, than3: { d: 1.95, h: [.6, .74, .88, 1.02, 1.16, 1.5] },
  mong1: { d: 3.4, h: [.12] }, mong1b: { d: .5, h: [.06] }, mong2: { d: .5, h: [.2] }, mong2b: { d: 6, h: [] }, mong3: { d: 2, h: [.4, .6, .8, 1, 1.2, 1.6] },
  long1: { d: .52, h: [.08, .16, .24] }, long1b: { d: .5, h: [.12, .26] }, long2: { d: .34, h: [.1] }, long2b: { d: .66, h: [.3] }, long3: { d: 2.05, h: [.45, .65, .85, 1.05, 1.25, 1.65] },
  blue1: { d: .52, h: [.05, .28] }, blue1b: { d: .24, h: [.05] }, blue2: { d: 1.12, h: [.08, .3, .43, .56, .84] }, blue2x: { d: .34, h: [] }, blue3: { d: .6, h: [.1] },
  teo1: { d: .46, h: [.17] }, teo1b: { d: .52, h: [.17] }, teow: { d: .8, h: [] }, teo2: { d: .8, h: [.78] }, teo3: { d: 1.7, h: [.9] },
  roi1: { d: .4, h: [.15] }, roi1b: { d: .42, h: [.13] }, roi2: { d: .38, h: [] }, roi2b: { d: .38, h: [] }, roi3: { d: 2, h: [.5, .66, .82, .98, 1.14, 1.55] },
  muc1: { d: .4, h: [.14] }, muc1b: { d: .44, h: [.17] }, muc2: { d: .48, h: [.17] }, muc2b: { d: .3, h: [] }, muc3: { d: 2.05, h: [.35, 1.35] },
  cu1: { d: .4, h: [.16] }, cu1b: { d: .3, h: [.08] }, cu2: { d: .52, h: [.08] }, cu2b: { d: .42, h: [.13] }, cu3: { d: 3.6, h: [.1, 3.2] },
  khe1: { d: .66, h: [.04, .42] }, khe1b: { d: .48, h: [.15] }, khe2: { d: 1.2, h: [] }, khe3: { d: .8, h: [.25] },
  can1: { d: .5, h: [.18] }, can1b: { d: .46, h: [.13] }, can2: { d: .46, h: [.18] }, can2b: { d: .42, h: [.13] }, can3: { d: 2.15, h: [.5, .72, .94, 1.16, 1.7] },
  gai1: { d: .58, h: [] }, gai1b: { d: .55, h: [.2] }, gai2: { d: .32, h: [.08] }, gai2b: { d: .44, h: [.13] }, gai3: { d: 1.95, h: [.25, 1.3] },
  ong1: { d: .44, h: [.17] }, ong1b: { d: .36, h: [.1] }, ong2: { d: .46, h: [.18] }, ong2b: { d: .46, h: [.16] }, ong3: { d: 2.3, h: [.6, .74, .88, 1.02, 1.16, 1.3, 1.85] },
  nan1: { d: .44, h: [.17] }, nan1b: { d: .34, h: [.05] }, nan2: { d: .5, h: [.2] }, nan2b: { d: .4, h: [.08] }, nan3: { d: 2.4, h: [.5, .76, 1.02, 1.28, 1.9] },
  chai1: { d: .46, h: [.17] }, chai1b: { d: .42, h: [.1] }, chai2: { d: .88, h: [.15, .62] }, chai3: { d: 2.5, h: [.45, .95, 1.2, 1.45, 2.05] },
};
// ---------- Sân đấu ----------
// Vật cản: hộp { x, z, w, d: nửa bề ngang, y: đáy, h: đỉnh } hoặc trụ { x, z, r, y, h }. o: 1 là sàn mỏng, nhảy từ dưới lên xuyên qua được.
// Mỗi vật khai báo một lần, nửa sân bên kia là hình đối xứng qua tâm để hai bên công bằng.
const both = l => l.flatMap(s => [s, { ...s, x: -s.x, z: -s.z }]), tree = (x, z, h) => [{ k: 'tree', x, z, r: .5, y: 0, h }, { k: 'deck', x, z, r: 2.1, y: h - .25, h, o: 1 }], wall = (x, z, w, d, h) => ({ k: 'wall', x, z, w, d, y: 0, h }), rock = (x, z, r, h) => ({ k: 'rock', x, z, r, y: 0, h });
const solid = [{ k: 'base', x: 0, z: 0, w: 4.4, d: 4.4, y: 0, h: 1 }, { k: 'step', x: 0, z: 0, w: 4.9, d: 4.9, y: 0, h: .67 }, { k: 'step', x: 0, z: 0, w: 5.4, d: 5.4, y: 0, h: .33 }, { k: 'roof', x: 0, z: 0, w: 4.3, d: 4.3, y: 4.5, h: 4.8, o: 1 },
  ...both([{ k: 'pil', x: 3.4, z: 3.4, r: .32, y: 1, h: 4.8 }, { k: 'pil', x: -3.4, z: 3.4, r: .32, y: 1, h: 4.8 },
    ...tree(-9, 12, 4.6), ...tree(8.5, 14, 5.6), ...tree(-19, 5, 5), ...tree(-21, 18, 5.4), ...tree(17, 6, 4.4), ...tree(-2, 19.5, 6),
    wall(-6, 7, 3, .5, 2.6), wall(12.5, 9.5, .5, 3.2, 3.2), wall(-14, 9, .5, 2.6, 2.6), wall(-12.5, 19, 3, .5, 3), wall(22, 12, 2.6, .5, 2.4),
    rock(4.5, 8.5, 1.5, 1.5), rock(12, 1.5, 1.7, 2.1), rock(-24.5, 11, 1.8, 2.6), rock(13, 19.5, 1.6, 1.9), rock(-4.5, 14.5, 1.1, 1.1)])];
// Chỗ núp: bụi cỏ cao và tán cây trên chòi
const hide = [...both([[-10, 2.5, 2.2], [17, 15, 2.3], [4.5, 18.5, 2], [-24, 1.5, 2.1]].map(([x, z, r]) => ({ k: 'bush', x, z, r, y: -1, h: 1.5 }))), ...solid.filter(s => s.k === 'deck').map(s => ({ k: 'leaf', x: s.x, z: s.z, r: 2.2, y: s.h - .3, h: s.h + 2.5 }))];
// Quả chín trên cao: leo lên mà ăn. hp: hồi máu (phần máu tối đa), chi: thêm năng lượng. tx, tz: gốc cây hoặc cột để leo
const fruit = [{ k: 'hp', x: -7.7, y: 4.6, z: 12.4, tx: -9, tz: 12 }, { k: 'chi', x: -18.6, y: 5, z: 6.3, tx: -19, tz: 5 }].flatMap(f => [f, { ...f, x: -f.x, z: -f.z, tx: -f.tx, tz: -f.tz }]).concat({ k: 'gold', x: 0, y: 4.8, z: 0, tx: 3.4, tz: 3.4 });
export const FRUIT = { hp: { hp: .16, chi: 0, col: '#ff6a5a', n: 'Quả máu' }, chi: { hp: 0, chi: 40, col: '#5fc8ff', n: 'Quả lực' }, gold: { hp: .1, chi: 30, col: '#ffd24a', n: 'Quả vàng' }, first: 8, again: 20 };
// Phố đèn lồng: nhà mái bằng leo lên được, ván bắc qua ngõ, cột đèn hai tầng ở giữa quảng trường
const house = (x, z, w, d, h, c) => ({ k: 'house', x, z, w, d, y: 0, h, c }), slab = (x, z, w, d, h) => ({ k: 'slab', x, z, w, d, y: h - .2, h, o: 1 }), pair = l => l.flatMap(f => [f, { ...f, x: -f.x, z: -f.z, tx: -f.tx, tz: -f.tz }]), bush = l => both(l.map(([x, z, r]) => ({ k: 'bush', x, z, r, y: -1, h: 1.5 })));
const town = [{ k: 'base', x: 0, z: 0, r: 3.3, y: 0, h: .35 }, { k: 'col', x: 0, z: 0, r: .85, y: 0, h: 5.2 }, { k: 'disc', x: 0, z: 0, r: 2.6, y: 2.5, h: 2.7, o: 1 }, { k: 'disc', x: 0, z: 0, r: 2, y: 5, h: 5.2, o: 1 },
  ...both([house(-9, 7, 3.2, 4, 3.6, 0), house(9.5, 8, 3, 3.4, 4.4, 1), house(-9, 16.5, 3.2, 3, 5.2, 2), house(10, 16.5, 3.4, 3, 3.4, 0), house(-17.5, 3.5, 2.5, 3.5, 4, 1), house(18, 12, 2.4, 5, 5, 2),
    slab(14.05, 10, 1.75, .6, 4.5), slab(-13.6, 5.5, 1.6, .55, 3.8), slab(10, 12.45, .6, 1.3, 3.9), { k: 'cart', x: -3.8, z: 7.6, w: 1.15, d: .7, y: 0, h: 1.05 }, { k: 'cart', x: 4.3, z: 14.4, w: .7, d: 1.15, y: 0, h: 1.05 }, { k: 'crate', x: 4.9, z: 5, w: .6, d: .6, y: 0, h: 1.2 }, { k: 'crate', x: -4.6, z: 19.4, w: .6, d: .6, y: 0, h: 1.2 }, { k: 'jar', x: -14.2, z: 9.2, r: .6, y: 0, h: 1.3 }, { k: 'jar', x: 6, z: 19.6, r: .6, y: 0, h: 1.3 }])];
const townHide = bush([[-14.2, 14, 2], [3.9, 9.6, 1.7], [20.4, 3.4, 1.8], [-3.7, 14.8, 1.8]]);
const townFruit = [...pair([{ k: 'hp', x: -9, y: 3.6, z: 7, tx: -9, tz: 7 }, { k: 'chi', x: -9, y: 5.2, z: 17, tx: -9, tz: 16.5 }]), { k: 'gold', x: 0, y: 5.2, z: 1.2, tx: 0, tz: 0 }];
// Đền tuyết: hồ băng trơn ở giữa, hai điện thờ có thềm cao, thông phủ tuyết có chòi
const pine = (x, z, h) => [{ k: 'pine', x, z, r: .5, y: 0, h }, { k: 'deck', x, z, r: 2, y: h - .25, h, o: 1 }], post = (x, z, h, y = 0) => ({ k: 'post', x, z, r: .3, y, h });
const snow = [{ k: 'pagoda', x: 0, z: 0, r: .95, y: 0, h: 3.2 },
  ...both([{ k: 'terr', x: -12, z: 8, w: 5, d: 4, y: 0, h: 1.3 }, { k: 'step', x: -12, z: 8, w: 5.6, d: 2, y: 0, h: .65 }, { k: 'hall', x: -12, z: 8, w: 4.2, d: 3.2, y: 5, h: 5.2, o: 1 }, post(-8.4, 10.6, 5.2, 1.3), post(-15.6, 10.6, 5.2, 1.3), post(-8.4, 5.4, 5.2, 1.3), post(-15.6, 5.4, 5.2, 1.3), { k: 'altar', x: -13.6, z: 8, w: .7, d: 1.4, y: 1.3, h: 2.5 },
    post(-2.8, 18.6, 4.6), post(2.8, 18.6, 4.6), { k: 'beam', x: 0, z: 18.6, w: 3.8, d: .5, y: 4.3, h: 4.6, o: 1 }, ...pine(9, 14.5, 5), ...pine(-20, 16, 5.4), ...pine(18.5, 4, 4.6), ...pine(20.5, 18, 5.6),
    wall(13.5, 19.5, 3, .5, 2.8), wall(8.5, 4.2, .5, 2, 2.3), wall(-9.5, 18, 2.6, .5, 2.5), rock(4.6, 8.4, 1.3, 1.5), rock(-5.2, 15.6, 1.2, 1.6), rock(13.4, 8.8, 1.4, 1.4), rock(-20.6, 3, 1.7, 2.4)])];
const snowHide = [...bush([[-4.8, 12.6, 1.8], [16.6, 12.6, 2.1], [5.2, 20.2, 1.9], [-20.6, 9.4, 1.9]]), ...snow.filter(s => s.k === 'deck').map(s => ({ k: 'leaf', x: s.x, z: s.z, r: 2.1, y: s.h - .3, h: s.h + 2.5 }))];
const snowFruit = [...pair([{ k: 'hp', x: -12, y: 5.2, z: 8, tx: -8.4, tz: 10.6 }, { k: 'chi', x: 10.3, y: 5, z: 14.5, tx: 9, tz: 14.5 }]), { k: 'gold', x: 0, y: 3.2, z: 0, tx: 0, tz: 0 }];
// up: chỗ leo trong bài tập; ice: bán kính hồ băng trơn ở giữa sân
export const MAPS = [{ n: 'Hoàng hôn', at: 4.5 }, { n: 'Đêm trăng', at: 4.5 }, { n: 'Rừng cổ', at: 11, X: 28, Z: 24, solid, hide, fruit, up: ['Leo lên chòi trên cây', 'Cứ đẩy cần thẳng vào thân cây'] }, { n: 'Phố đèn', at: 11, X: 23, Z: 21.5, solid: town, hide: townHide, fruit: townFruit, up: ['Leo lên mái nhà', 'Cứ đẩy cần thẳng vào tường nhà'] }, { n: 'Đền tuyết', at: 11, X: 25, Z: 22, solid: snow, hide: snowHide, fruit: snowFruit, ice: 6.2, up: ['Leo lên cây thông hoặc mái điện', 'Cứ đẩy cần thẳng vào thân cây hoặc cột'] }];

// ---------- Trang bị: tất cả miễn phí, khác nhau ở thuộc tính và nội tại ----------
// atk: công %, def: thủ %, hp: máu, spd: tốc chạy %, crit: chí mạng %, cdr: hồi chiêu %, vamp: hút máu %, chi: nội lực %, reach: tầm đánh (m)
export const STAT = { atk: ['Công', '%'], def: ['Thủ', '%'], hp: ['Máu', ''], spd: ['Tốc chạy', '%'], crit: ['Chí mạng', '%'], cdr: ['Hồi chiêu', '%'], vamp: ['Hút máu', '%'], chi: ['Nội lực', '%'], reach: ['Tầm đánh', 'm'] };
export const SLOTS = [['w', 'Vũ khí'], ['a', 'Áo giáp'], ['b', 'Giày'], ['c', 'Bùa'], ['x', 'Bí thuật']];
// Con số của nội tại, dùng chung cho luật và lời mô tả
export const PAS = { god: 2.5, kim: 1.5, iron: 170, ward: 25, daze: 8, bolt: 30, combo: .8, luck: 7, refl: 18, regen: 15, stun: 1, steady: 12, shadow: .8, meter: 55, dash: 46, flow: .7, fang: 3, far: .25, reap: .3, gust: 54, shock: 6, shockD: 52, slam: 50, over: .22, frost: 1.7, sub: 14, subx: .6, wise: .5, rage: .25, smoke: 5.5, heal: .18, sling: 40, slingB: 70, slingC: .44, slingN: .9, debt: .5, debtK: .6, back: 1.6, pact: .045, pactUp: .025, pactT: 7, mix: 115, mixT: 6, trade: 13 }, vn = v => String(v).replace('.', ',');
// p: [mã, tên nội tại, mô tả]
export const ITEMS = {
  w: [
    { n: 'Tay không', k: 'fist', col: '#e6c9a8', s: { spd: 6, atk: 6 }, p: ['combo', 'Liên Hoàn Quyền', `Cứ đòn thứ 5 liên tiếp gây thêm ${PAS.combo * 100}% sát thương.`] },
    { n: 'Kiếm gỗ', k: 'wood', col: '#b98b5a', s: { atk: 9, cdr: 12, reach: .2 }, p: ['flow', 'Tâm Tịnh', `Mỗi đòn đánh thường trúng rút ngắn hồi chiêu ${vn(PAS.flow)} giây.`] },
    { n: 'Song dao găm', k: 'dagger', col: '#a9b8c9', s: { crit: 14, atk: 2 }, p: ['sip', 'Khát Máu', 'Đòn chí mạng hồi máu bằng 45% sát thương gây ra.'] },
    { n: 'Kiếm thép', k: 'katana', col: '#dfe8f2', s: { atk: 4, reach: .25 }, p: ['pierce', 'Xuyên Giáp', 'Bỏ qua chỉ số Thủ, chém vào người đang đỡ vẫn gây 35% sát thương.'] },
    { n: 'Búa sắt', k: 'hammer', col: '#8d8f98', s: { atk: 8, spd: -4 }, p: ['daze', 'Chấn Động', `Mỗi ${PAS.daze} giây, một cú trúng làm đối thủ choáng ${vn(PAS.stun)} giây.`] },
    { n: 'Kiếm Lửa Đêm', k: 'fire', glow: '#ff5a1f', col: '#ff7a3a', s: { reach: .05 }, p: ['burn', 'Âm Ỉ', 'Chém trúng thì đối thủ cháy, mất máu dần 1,6 giây.'] },
    { n: 'Kiếm Băng', k: 'fire', glow: '#5fd0ff', col: '#7fdcff', s: { atk: 8, reach: .25 }, p: ['ice', 'Giá Buốt', 'Chém trúng thì đối thủ chạy chậm gần một nửa trong 1,4 giây.'] },
    { n: 'Kiếm Sét', k: 'fire', glow: '#ffd23a', col: '#ffe06a', s: { crit: 3, reach: .25 }, p: ['bolt', 'Thiên Lôi', `Cứ 4 đòn trúng thì sét đánh thêm ${PAS.bolt} sát thương.`] },
    { n: 'Trường Thương', k: 'spear', col: '#c9a36a', s: { reach: .6, atk: 10 }, p: ['far', 'Tầm Xa', `Đánh thường trúng từ xa hơn 1,9 mét thì mạnh thêm ${PAS.far * 100}%.`] },
    { n: 'Quạt Sắt', k: 'fan', col: '#9fe0d0', s: { atk: 9, cdr: 8 }, p: ['gust', 'Gió Quạt', `Đòn thứ tư của chuỗi đánh quạt ra một lưỡi gió bay xa, gây ${PAS.gust} sát thương.`] },
    { n: 'Lưỡi Hái', k: 'scythe', col: '#b9a0e0', s: { reach: .35, spd: -3 }, p: ['reap', 'Thu Hoạch', `Đối thủ còn dưới 35% máu thì mọi đòn của bạn mạnh thêm ${PAS.reap * 100}%.`] },
    { n: 'Ná Thun', k: 'sling', col: '#c98a4a', s: { spd: 7, atk: 8 }, p: ['sling', 'Bắn Sỏi', `Cách hơn 2,4 mét thì Đánh thường thành bắn sỏi liên tục, viên thứ tư là bi sắt hất lùi. Đánh gần yếu đi ${Math.round((1 - PAS.slingN) * 100)}%.`] },
  ],
  a: [
    { n: 'Áo vải', v: 0, col: '#cfc0a5', s: { atk: 15, spd: 8, cdr: 12, def: 5 }, p: ['light', 'Nhẹ Mình', 'Lướt hồi lại nhanh gấp rưỡi.'] },
    { n: 'Áo bông', v: 1, col: '#d9b48a', s: { hp: 130 }, p: ['regen', 'Dưỡng Thương', `3 giây không trúng đòn thì hồi ${PAS.regen} máu mỗi giây.`] },
    { n: 'Giáp Gai Da', v: 2, col: '#a5643c', s: { def: 7, hp: 40 }, p: ['refl', 'Gai Nhọn', `Phản lại ${PAS.refl}% sát thương phải chịu.`] },
    { n: 'Giáp sắt', v: 3, col: '#c9d2dc', s: { def: 7, spd: -3 }, p: ['iron', 'Tường Sắt', `Còn dưới 40% máu thì hiện khiên chặn ${PAS.iron} sát thương, mỗi hiệp một lần.`] },
    { n: 'Giáp Vảy Rồng', v: 4, col: '#ffcf4a', s: { hp: -250, spd: -6 }, p: ['undying', 'Bất Tử', `Trúng đòn chí tử vẫn còn 1 máu và bất tử ${vn(PAS.god)} giây, mỗi hiệp một lần.`] },
    { n: 'Áo Bóng Ma', v: 1, col: '#8d86b8', s: { spd: 7, cdr: 12, def: 7, atk: 10 }, p: ['subx', 'Thoát Xác', `Thế Thân hồi nhanh hơn, chỉ còn ${vn(Math.round(PAS.sub * PAS.subx * 10) / 10)} giây.`] },
    { n: 'Giáp Sương', v: 3, col: '#a8e4ff', s: { def: 11, hp: 85 }, p: ['frost', 'Buốt Giá', `Ai đánh cận chiến trúng bạn thì bị chậm ${vn(PAS.frost)} giây.`] },
    { n: 'Giáp Sấm', v: 3, col: '#ffe06a', s: { def: 3, atk: 3 }, p: ['shock', 'Tích Điện', `Cứ trúng ${PAS.shock} đòn thì sét nổ quanh người, gây ${PAS.shockD} sát thương và đẩy lùi.`] },
    { n: 'Áo Khất Nợ', v: 1, col: '#c79ad8', s: { hp: 10 }, p: ['debt', 'Ghi Sổ', `Trúng đòn chỉ mất ngay ${Math.round((1 - PAS.debt) * 100)}% máu, phần còn lại ghi sổ rồi trừ dần. Đánh trúng đối thủ thì xoá bớt nợ. Tuyệt kỹ không khất được.`] },
  ],
  b: [
    { n: 'Giày cỏ', v: 0, col: '#c9b26a', s: { spd: 4, atk: 3 }, p: ['dash3', 'Ba Bước', 'Tích được 3 lần Lướt thay vì 2.'] },
    { n: 'Giày Bóng Đêm', v: 1, col: '#8f7cc9', s: { spd: 5, crit: 3 }, p: ['shadow', 'Bóng Mờ', `Lướt né trúng một đòn thì cú đánh kế tiếp mạnh thêm ${PAS.shadow * 100}%.`] },
    { n: 'Ủng da', v: 2, col: '#a5643c', s: { hp: 25 }, p: ['ram', 'Húc Vai', `Lướt xuyên qua đối thủ gây ${PAS.dash} sát thương.`] },
    { n: 'Ủng sắt', v: 3, col: '#c9d2dc', s: { def: 2, spd: -2 }, p: ['steady', 'Vững Như Đá', `Mỗi ${PAS.steady} giây, một đòn hất tung không hất được bạn.`] },
    { n: 'Ủng Gió', v: 4, col: '#8ff0d0', s: { spd: 12, atk: 5, hp: 15 }, p: ['wind', 'Đạp Gió', 'Nhảy được 3 lần và không bao giờ bị làm chậm.'] },
    { n: 'Giày Lửa', v: 2, col: '#ff8a4a', s: { spd: 6, atk: 3 }, p: ['trail', 'Dấu Lửa', 'Lướt để lại vệt lửa hơn 2 giây, đối thủ đạp vào là cháy.'] },
    { n: 'Giày Thiên Thạch', v: 3, col: '#b58ad0', s: { hp: 20, atk: 2 }, p: ['slam', 'Thiên Cân', `Rơi từ trên cao xuống thì chấn động quanh chân, gây ${PAS.slam} sát thương. Nhảy hai lần là đủ cao.`] },
    { n: 'Guốc Mộc', v: 0, col: '#d08a52', s: { spd: 6, atk: 5, hp: 25 }, p: ['back', 'Quay Gót', `Lướt để lại dấu guốc ${vn(PAS.back)} giây. Thả cần, bấm Lướt lần nữa thì về lại chỗ đó, không tốn lượt lướt.`] },
  ],
  c: [
    { n: 'Bùa May', col: '#8fe388', s: { crit: 3 }, p: ['luck', 'Số Hên', `${PAS.luck}% cơ hội né hẳn một đòn, trừ tuyệt chiêu.`] },
    { n: 'Ngọc Nội Lực', col: '#58a6ff', s: { chi: 25, atk: 3 }, p: ['store', 'Tích Khí', `Vào hiệp đã có sẵn ${PAS.meter}% nội lực.`] },
    { n: 'Nanh Máu', col: '#ff4d5e', s: { vamp: 8, atk: 4 }, p: ['fang', 'Đường Cùng', 'Còn dưới 35% máu thì hút máu gấp ba.'] },
    { n: 'Mắt Bão', col: '#c9a2ff', s: { cdr: 20, chi: 15, atk: 6 }, p: ['reset', 'Tâm Bão', 'Tung tuyệt chiêu xong thì mọi chiêu hồi lại ngay.'] },
    { n: 'Kim Thân', col: '#ffcf4a', s: {}, p: ['kim', 'Kim Thân', `Lần đầu tụt dưới nửa máu thì bất tử ${vn(PAS.kim)} giây, mỗi hiệp một lần.`] },
    { n: 'Hộ Mệnh', col: '#9fe8ff', s: {}, p: ['ward', 'Khiên Sáng', `Mỗi ${PAS.ward} giây có một lớp khiên chặn trọn một đòn, trừ tuyệt chiêu.`] },
    { n: 'Ngọc Quá Tải', col: '#ff9ae0', s: { chi: 18, atk: 5 }, p: ['over', 'Quá Tải', `Khi nội lực đầy mà chưa dùng, mọi đòn mạnh thêm ${PAS.over * 100}%.`] },
    { n: 'Cuộn Cổ Thư', col: '#e8d7a0', s: { cdr: 16, atk: 13 }, p: ['wise', 'Thông Tuệ', `Bí thuật hồi nhanh hơn ${Math.round((1 - PAS.wise) * 100)}%.`] },
    { n: 'Khế Ước Máu', col: '#d8283c', s: { atk: 10, hp: 80, cdr: 8 }, p: ['pact', 'Vay Chiêu', `Chiêu chưa hồi vẫn bấm ra được, trả bằng ${vn(PAS.pact * 100)}% máu. Vay dồn trong ${PAS.pactT} giây thì mỗi lần đắt thêm ${vn(PAS.pactUp * 100)}%.`] },
    { n: 'Chuông Hoà Âm', col: '#ffe9a8', s: { cdr: 12, atk: 9, hp: 25 }, p: ['mix', 'Hoà Âm', `Trong ${PAS.mixT} giây đánh trúng bằng 3 kiểu khác nhau (đánh thường, chiêu 1, chiêu 2, bí thuật) thì chuông ngân nổ ${PAS.mix} sát thương.`] },
  ],
  // Bí thuật: phép tự chọn, có nút bấm riêng. k: mã phép, cd: giây hồi
  x: [
    { n: 'Dịch Ảnh', k: 'step', cd: 8.5, col: '#b7a2ff', s: { spd: 4, atk: 6 }, p: ['x_step', 'Dịch Ảnh', 'Biến mất rồi hiện ra ngay sau lưng đối thủ. Không thấy đối thủ thì vọt thẳng 5 mét.'] },
    { n: 'Thiên Thạch', k: 'met', cd: 17.5, col: '#ff8a4a', s: { atk: 1 }, p: ['x_met', 'Thiên Thạch', 'Gọi thiên thạch rơi xuống chỗ đối thủ đứng sau hơn một giây. Vòng đỏ dưới đất báo chỗ rơi.'] },
    { n: 'Gọi Linh Thú', k: 'call', cd: 14.5, col: '#7fd8ff', s: { atk: 1 }, p: ['x_call', 'Gọi Linh Thú', 'Linh thú của bạn lao thẳng về phía trước, húc tung người trên đường.'] },
    { n: 'Móc Câu', k: 'hook', cd: 9, col: '#c8b48a', s: { spd: 3 }, p: ['x_hook', 'Móc Câu', 'Phóng dây móc. Trúng người thì kéo họ lại gần; trúng tường, cây, mái nhà thì kéo mình tới đó.'] },
    { n: 'Bùa Chôn', k: 'mine', cd: 13, col: '#ffd24a', s: {}, p: ['x_mine', 'Bùa Chôn', 'Chôn bùa nổ dưới đất, tối đa hai lá. Đối thủ lại gần là nổ hất tung và cháy.'] },
    { n: 'Khói Mù', k: 'smoke', cd: 11, col: '#b9c2cc', s: { spd: 6, atk: 7 }, p: ['x_smoke', 'Khói Mù', `Ném bom khói ${vn(PAS.smoke)} giây. Đứng trong khói thì đối thủ mất dấu bạn, ra đòn là lộ.`] },
    { n: 'Hồi Xuân', k: 'heal', cd: 23, col: '#8ff0ae', s: { hp: 20 }, p: ['x_heal', 'Hồi Xuân', `Hồi ${PAS.heal * 100}% máu trong 3 giây. Trúng đòn giữa chừng thì ngắt.`] },
    { n: 'Cuồng Khí', k: 'rage', cd: 19, col: '#ff5a5a', s: { atk: 1 }, p: ['x_rage', 'Cuồng Khí', `6 giây đánh mạnh thêm ${PAS.rage * 100}% và chạy nhanh hơn, nhưng chịu đòn yếu hơn 10%.`] },
    { n: 'Ngưng Đọng', k: 'time', cd: 14, col: '#9fb8ff', s: { cdr: 6, atk: 5 }, p: ['x_time', 'Ngưng Đọng', 'Vòng tròn 3 giây quanh chỗ bạn đứng: đối thủ trong vòng chậm như rùa và chịu thêm 20% sát thương, đạn bay vào thì tan.'] },
    { n: 'Hoán Vị', k: 'swap', cd: 12, col: '#6fe0c8', s: { spd: 2 }, p: ['x_swap', 'Hoán Vị', `Đổi chỗ với đối thủ trong tầm ${PAS.trade} mét, làm họ khựng lại. Đạn họ đang bắn quay sang đuổi họ. Đang lướt né thì không bị đổi.`] },
  ],
};
// Bộ đồ gửi qua mạng: 4 số thứ tự. Dữ liệu lạ thì lấy món đầu.
export const clean = g => SLOTS.map(([k], i) => (Array.isArray(g) && Number.isInteger(g[i]) && ITEMS[k][g[i]] ? g[i] : 0));
const list = g => clean(g).map((n, i) => ITEMS[SLOTS[i][0]][n]);
export const total = g => { const o = Object.fromEntries(Object.keys(STAT).map(k => [k, 0])); if (g) for (const it of list(g)) for (const k in it.s) o[k] += it.s[k]; return o; };
export const passives = g => Object.fromEntries((g ? list(g) : []).map(it => [it.p[0], 1]));
export const looks = g => { if (!g) return { w: 'fist', armor: 0, boots: 0 }; const [w, a, b, c] = list(g); return { w: w.k, glow: w.glow, armor: a.v, boots: b.v, charm: c.col }; };
