// Số liệu nhân vật: chỉnh mạnh/yếu ở đây.
export const CHARS = [
  { id: 'trien', name: 'Triển', role: 'Tốc độ', hp: 1040, run: 370, w: 1, dmg: 1.14, col: '#e8b23a', ink: '#173a2c',
    skills: [['Nhịp Đôi', 'Hai cú đấm sấm. Bấm lại đúng nhịp để nổ cú thứ ba'], ['Bước Trống', 'Lướt xuyên qua đối thủ. Bấm lại đúng nhịp để lướt tiếp'], ['Trống Hội', 'Mặt trống khổng lồ hiện dưới sân, sét đánh theo từng tiếng gõ']], cd: [3, 4], line: 'Nghe nhịp đi, tới lượt tao!' },
  { id: 'khang', name: 'Khang', role: 'Phản đòn', hp: 970, run: 345, w: .94, dmg: 1.08, col: '#8fd3f0', ink: '#27313f',
    skills: [['Gửi Gương', 'Phóng một mảnh gương. Bấm lại để đổi chỗ với gương và chém'], ['Soi Lại', 'Giơ gương đón đòn. Bị đánh trúng thì hiện ra sau lưng đối thủ'], ['Phòng Gương', 'Nhốt đối thủ trong vòng gương, chém từ mọi phía']], cd: [4, 5], line: 'Mày đang đánh cái bóng thôi.' },
  { id: 'mua', name: 'Mưa', role: 'Hỗ trợ cận chiến', hp: 980, run: 340, w: .92, dmg: 1, col: '#ff7d5c', ink: '#26284f',
    skills: [['Bung Dù', 'Hất dù từ dưới lên, tung đối thủ lên trời'], ['Mưa Rào', 'Gọi cơn mưa nhỏ, đứng trong mưa thì hồi máu, đối thủ bị chậm'], ['Trời Sập', 'Chiếc dù khổng lồ lật úp, trút nước xuống cả sân']], cd: [4, 9], line: 'Mang dù chưa? Sắp ướt rồi đó.' },
  { id: 'bao', name: 'Bảo', role: 'Đỡ đòn', hp: 1100, run: 285, w: 1.25, dmg: .98, col: '#f0a24a', ink: '#5a231c',
    skills: [['Ngân Chuông', 'Nện chuông, sóng âm chạy dọc mặt đất'], ['Úp Chuông', 'Chui vào chuông chặn mọi đòn, rồi bật tung ra'], ['Chuông Trời', 'Chuông khổng lồ rơi trúng đầu đối thủ']], cd: [4, 7], line: 'Đứng sau lưng tao.' },
  { id: 'kha', name: 'Kha', role: 'Phân thân', hp: 940, run: 360, w: .92, dmg: 1, col: '#ff8fc0', ink: '#4a1734',
    skills: [['Phân Thân', 'Thả hai hình nhân giấy hoá thành bản sao, tự lao vào đánh'], ['Đánh Úp', 'Một phân thân hiện ra sau lưng đối thủ và hất tung lên'], ['Trăm Mình', 'Cả đàn phân thân ùa ra đánh hội đồng']], cd: [5, 5.5], line: 'Đoán xem đứa nào là thật?' },
  { id: 'than', name: 'Than', role: 'Hoả thuật', hp: 1060, run: 330, w: 1.05, dmg: 1.1, col: '#ff8a2b', ink: '#3b1410',
    skills: [['Hoả Cầu', 'Phun quả cầu lửa lớn, trúng là cháy rút máu dần'], ['Vòng Lửa', 'Xoay người bốc lửa bay lên, đánh được cả trên không'], ['Lò Than Trời', 'Hít sâu rồi thổi ra một mặt trời lửa quét ngang sân']], cd: [4, 5], line: 'Lùi lại, chỗ này sắp nóng lắm.' },
];
// Linh thú: còn dưới 35% máu thì hoá được, mỗi hiệp một lần.
export const BEASTS = { trien: 'Trâu Sấm', khang: 'Hạc Gương', mua: 'Chép Mưa', bao: 'Voi Đồng', kha: 'Công Giấy', than: 'Cọp Lửa' };
export const AWAKE = .35, BEAST_T = 9;
export const STAGE = 780, STEP = 1 / 60, ROUND = 60;
// d: thời lượng, h: các mốc ra đòn (giây)
export const ACTS = {
  a0: { d: .25, h: [.08] }, a1: { d: .25, h: [.08] }, a2: { d: .32, h: [.11] }, a3: { d: .44, h: [.15] },
  j0: { d: .22, h: [.07] }, j1: { d: .22, h: [.07] }, j2: { d: .38, h: [.13] }, dash: { d: .2, h: [] },
  trien1: { d: .56, h: [.12, .27] }, trien1b: { d: .45, h: [.1] }, trien2: { d: .34, h: [.04, .1, .16] }, trien3: { d: 2.0, h: [.2, .55, .9, 1.15, 1.6] },
  khang1: { d: .3, h: [.1] }, khang1b: { d: .34, h: [.03, .1] }, khang2: { d: .62, h: [] }, khang2b: { d: .4, h: [.02, .12] }, khang3: { d: 1.7, h: [.2, .36, .52, .68, .84, 1.0, 1.35] },
  mua1: { d: .5, h: [.12, .2] }, mua2: { d: .4, h: [.15] }, mua3: { d: 1.9, h: [.3, .5, .7, .9, 1.1, 1.3, 1.6] },
  pt: { d: .3, h: [.1] }, kha1: { d: .34, h: [.12] }, kha2: { d: .4, h: [.08] }, kha3: { d: 1.75, h: [.2, .33, .46, .59, .72, .85, 1.3] },
  than1: { d: .56, h: [.27] }, than2: { d: .62, h: [.07, .17, .3] }, than3: { d: 1.95, h: [.6, .74, .88, 1.02, 1.16, 1.5] },
  bao1: { d: .56, h: [.22] }, bao2: { d: 1.0, h: [.8] }, bao3: { d: 1.5, h: [.55, 1.05] },
};
