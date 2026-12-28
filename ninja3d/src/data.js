// Số liệu: chỉnh mạnh/yếu ở đây. Khoảng cách tính bằng mét, thời gian bằng giây.
export const CHARS = [
  { id: 'trien', name: 'Triển', role: 'Sấm trống, tốc độ', hp: 1040, run: 6.4, w: 1, dmg: 1.095, col: '#e8b23a', beast: 'Trâu Sấm',
    skills: [['Nhịp Đôi', 'Hai cú đấm sấm. Bấm lại đúng nhịp để nổ cú thứ ba'], ['Bước Trống', 'Lướt xuyên qua đối thủ. Bấm lại đúng nhịp để lướt tiếp'], ['Trống Hội', 'Mặt trống khổng lồ hiện dưới sân, sét đánh theo từng tiếng gõ']], cd: [3.4, 4.4], line: 'Nghe nhịp đi, tới lượt tao!' },
  { id: 'khang', name: 'Khang', role: 'Gương, phản đòn', hp: 970, run: 6, w: .95, dmg: 1.055, col: '#8fd3f0', beast: 'Hạc Gương',
    skills: [['Gửi Gương', 'Phóng một mảnh gương. Bấm lại để đổi chỗ với gương và chém'], ['Soi Lại', 'Giơ gương đón đòn. Bị đánh trúng thì hiện ra sau lưng đối thủ'], ['Phòng Gương', 'Nhốt đối thủ trong vòng gương, chém từ mọi phía']], cd: [4, 5], line: 'Mày đang đánh cái bóng thôi.' },
  { id: 'mua', name: 'Mưa', role: 'Nước, hồi máu', hp: 1010, run: 6, w: .92, dmg: 0.992, col: '#4fb4ff', beast: 'Chép Mưa',
    skills: [['Bung Dù', 'Xoay dù hất tung đối thủ lên trời'], ['Mưa Rào', 'Gọi cơn mưa nhỏ, đứng trong mưa thì hồi máu, đối thủ bị chậm'], ['Trời Sập', 'Cột nước khổng lồ trút xuống đầu đối thủ']], cd: [4, 9], line: 'Mang dù chưa? Sắp ướt rồi đó.' },
  { id: 'bao', name: 'Bảo', role: 'Chuông đồng, trâu bò', hp: 1060, run: 5.1, w: 1.25, dmg: 0.997, col: '#f0a24a', beast: 'Voi Đồng',
    skills: [['Ngân Chuông', 'Nện xuống đất, sóng âm chạy thẳng tới. Nhảy lên là né được'], ['Úp Chuông', 'Chui vào chuông chặn mọi đòn, rồi bật tung ra'], ['Chuông Trời', 'Chuông khổng lồ rơi trúng đầu đối thủ']], cd: [4, 7], line: 'Đứng sau lưng tao.' },
  { id: 'kha', name: 'Kha', role: 'Phân thân', hp: 980, run: 6.3, w: .92, dmg: 1.036, col: '#ff8fc0', beast: 'Công Giấy',
    skills: [['Phân Thân', 'Hoá ra hai bản sao, tự lao vào đánh'], ['Đánh Úp', 'Một phân thân hiện ra sau lưng đối thủ và hất tung lên'], ['Trăm Mình', 'Cả đàn phân thân ùa ra đánh hội đồng']], cd: [5, 5.5], line: 'Đoán xem đứa nào là thật?' },
  { id: 'than', name: 'Than', role: 'Hoả thuật', hp: 1040, run: 5.8, w: 1.05, dmg: 1.065, col: '#ff7a1f', beast: 'Cọp Lửa',
    skills: [['Hoả Cầu', 'Phun quả cầu lửa lớn đuổi theo đối thủ, trúng là cháy rút máu'], ['Vòng Lửa', 'Xoay người bốc lửa, quét sạch xung quanh'], ['Mặt Trời Than', 'Hít sâu rồi thổi ra một mặt trời lửa']], cd: [4, 5], line: 'Lùi lại, chỗ này sắp nóng lắm.' },
];
// Linh thú: còn dưới 35% máu thì hoá được, mỗi hiệp một lần.
export const AWAKE = .35, BEAST_T = 9, R = 13.5, STEP = 1 / 60, ROUND = 75;
// d: thời lượng, h: các mốc ra đòn
export const ACTS = {
  a0: { d: .34, h: [.12] }, a1: { d: .34, h: [.12] }, a2: { d: .4, h: [.15] }, a3: { d: .56, h: [.22] },
  j0: { d: .28, h: [.09] }, j1: { d: .28, h: [.09] }, j2: { d: .44, h: [.16] }, dash: { d: .24, h: [] }, stag: { d: 1.1, h: [] },
  pt: { d: .36, h: [.14] },
  trien1: { d: .62, h: [.15, .34] }, trien1b: { d: .5, h: [.14] }, trien2: { d: .4, h: [.05, .11, .17, .23] }, trien3: { d: 2.0, h: [.2, .55, .9, 1.15, 1.6] },
  khang1: { d: .36, h: [.14] }, khang1b: { d: .42, h: [.03, .14] }, khang2: { d: .7, h: [] }, khang2b: { d: .44, h: [.02, .14] }, khang3: { d: 1.7, h: [.2, .36, .52, .68, .84, 1.0, 1.35] },
  mua1: { d: .56, h: [.15, .26] }, mua2: { d: .45, h: [.18] }, mua3: { d: 1.9, h: [.3, .5, .7, .9, 1.1, 1.3, 1.6] },
  bao1: { d: .66, h: [.28] }, bao2: { d: 1.0, h: [.8] }, bao3: { d: 1.5, h: [.4, 1.0] },
  kha1: { d: .4, h: [.15] }, kha2: { d: .4, h: [.1] }, kha3: { d: 1.75, h: [.2, .33, .46, .59, .72, .85, 1.3] },
  than1: { d: .6, h: [.3] }, than2: { d: .62, h: [.1, .22, .36] }, than3: { d: 1.95, h: [.6, .74, .88, 1.02, 1.16, 1.5] },
};
// ---------- Trang bị ----------
// atk: công %, def: thủ %, hp: máu, spd: tốc chạy %, crit: chí mạng %, cdr: hồi chiêu %, vamp: hút máu %, chi: nội lực %, reach: tầm đánh (m)
export const STAT = { atk: ['Công', '%'], def: ['Thủ', '%'], hp: ['Máu', ''], spd: ['Tốc chạy', '%'], crit: ['Chí mạng', '%'], cdr: ['Hồi chiêu', '%'], vamp: ['Hút máu', '%'], chi: ['Nội lực', '%'], reach: ['Tầm đánh', 'm'] };
export const SLOTS = [['w', 'Vũ khí'], ['a', 'Áo giáp'], ['b', 'Giày'], ['c', 'Bùa']];
export const TIER = [['Thường', '#b9c0c7'], ['Hiếm', '#58a6ff'], ['Sử thi', '#c07bff'], ['Huyền thoại', '#ffb43a']];
export const ITEMS = {
  w: [
    { n: 'Tay không', t: 0, price: 0, k: 'fist', s: {}, d: 'Không cầm gì, đánh bằng nắm đấm.' },
    { n: 'Kiếm gỗ', t: 0, price: 200, k: 'wood', s: { atk: 4, reach: .15 }, d: 'Kiếm tập trong võ đường.' },
    { n: 'Song dao găm', t: 1, price: 600, k: 'dagger', s: { atk: 5, crit: 10 }, d: 'Hai lưỡi ngắn, hay trúng chỗ hiểm.' },
    { n: 'Kiếm thép', t: 1, price: 800, k: 'katana', s: { atk: 9, reach: .25 }, d: 'Lưỡi thép dài, chém rộng.' },
    { n: 'Búa sắt', t: 2, price: 1400, k: 'hammer', s: { atk: 16, spd: -5 }, d: 'Nặng tay, bước chậm hơn một chút.' },
    { n: 'Kiếm Lửa Đêm', t: 3, price: 3000, k: 'fire', glow: '#ff5a1f', s: { atk: 14, crit: 8, vamp: 4, reach: .25 }, d: 'Lưỡi kiếm lúc nào cũng âm ỉ cháy.' },
  ],
  a: [
    { n: 'Áo vải', t: 0, price: 0, v: 0, s: {}, d: 'Bộ đồ mặc sẵn của mỗi ninja.' },
    { n: 'Áo lót dày', t: 0, price: 250, v: 1, s: { hp: 60 }, d: 'Thêm một lớp vải bông.' },
    { n: 'Giáp da', t: 1, price: 700, v: 2, s: { def: 7, hp: 50 }, d: 'Da thuộc, nhẹ và dẻo.' },
    { n: 'Giáp sắt', t: 2, price: 1500, v: 3, s: { def: 14, hp: 60, spd: -3 }, d: 'Tấm sắt ghép, đỡ được nhiều đòn.' },
    { n: 'Giáp Vảy Rồng', t: 3, price: 3200, v: 4, s: { def: 15, hp: 140 }, d: 'Vảy vàng óng, chưa ai chém thủng.' },
  ],
  b: [
    { n: 'Giày cỏ', t: 0, price: 0, v: 0, s: {}, d: 'Đi êm, mòn nhanh.' },
    { n: 'Giày vải', t: 0, price: 200, v: 1, s: { spd: 4 }, d: 'Nhẹ chân hơn một chút.' },
    { n: 'Ủng da', t: 1, price: 600, v: 2, s: { spd: 7, hp: 30 }, d: 'Ôm chân, chạy chắc.' },
    { n: 'Ủng sắt', t: 2, price: 1200, v: 3, s: { spd: 4, def: 7, hp: 40 }, d: 'Có tấm che ống chân và bao tay.' },
    { n: 'Ủng Gió', t: 3, price: 2600, v: 4, s: { spd: 13, cdr: 6 }, d: 'Bước một bước, gió đẩy thêm một bước.' },
  ],
  c: [
    { n: 'Chưa đeo', t: 0, price: 0, s: {}, d: 'Chỗ đeo bùa còn trống.' },
    { n: 'Bùa May', t: 0, price: 250, col: '#8fe388', s: { crit: 5 }, d: 'Mẹ xin ở chùa.' },
    { n: 'Ngọc Nội Lực', t: 1, price: 700, col: '#58a6ff', s: { chi: 18 }, d: 'Tích nội lực nhanh hơn.' },
    { n: 'Nanh Máu', t: 2, price: 1500, col: '#ff4d5e', s: { vamp: 7, atk: 3 }, d: 'Đánh trúng thì hồi lại chút máu.' },
    { n: 'Mắt Bão', t: 3, price: 2800, col: '#c9a2ff', s: { cdr: 14, chi: 12, crit: 5 }, d: 'Chiêu hồi nhanh như gió xoáy.' },
  ],
};
export const MAXUP = 5, upCost = (it, l) => Math.round((it.price * .25 + 60) * (l + 1) / 10) * 10;
// Bộ đồ gửi qua mạng: [[món, cấp nâng] × 4]. Dữ liệu lạ thì trả về đồ mặc định.
export const clean = g => SLOTS.map(([k], i) => { const e = Array.isArray(g) ? g[i] : null, n = Array.isArray(e) && Number.isInteger(e[0]) && ITEMS[k][e[0]] ? e[0] : 0, l = Array.isArray(e) && Number.isInteger(e[1]) ? Math.max(0, Math.min(MAXUP, e[1])) : 0; return [n, n ? l : 0]; });
export const itemStat = (it, l) => Object.fromEntries(Object.entries(it.s).map(([k, v]) => [k, v < 0 || k === 'reach' ? v : Math.round(v * (10 + l * 1.2)) / 10]));
export const total = g => { const o = Object.fromEntries(Object.keys(STAT).map(k => [k, 0])); clean(g).forEach(([n, l], i) => { const s = itemStat(ITEMS[SLOTS[i][0]][n], l); for (const k in s) o[k] += s[k]; }); return o; };
export const looks = g => { const [w, a, b, c] = clean(g).map(([n], i) => ITEMS[SLOTS[i][0]][n]); return { w: w.k, glow: w.glow, armor: a.v, boots: b.v, charm: c.col }; };
