// Số liệu: chỉnh mạnh/yếu ở đây. Khoảng cách tính bằng mét, thời gian bằng giây.
export const CHARS = [
  { id: 'trien', name: 'Triển', role: 'Sấm trống, tốc độ', hp: 1040, run: 6.4, w: 1, dmg: 1.085, col: '#e8b23a', beast: 'Trâu Sấm',
    skills: [['Nhịp Đôi', 'Hai cú đấm sấm. Bấm lại đúng nhịp để nổ cú thứ ba'], ['Bước Trống', 'Lướt xuyên qua đối thủ. Bấm lại đúng nhịp để lướt tiếp'], ['Trống Hội', 'Mặt trống khổng lồ hiện dưới sân, sét đánh theo từng tiếng gõ']], cd: [3.4, 4.4], line: 'Nghe nhịp đi, tới lượt tao!' },
  { id: 'khang', name: 'Khang', role: 'Gương, phản đòn', hp: 970, run: 6, w: .95, dmg: 1.05, col: '#8fd3f0', beast: 'Hạc Gương',
    skills: [['Gửi Gương', 'Phóng một mảnh gương. Bấm lại để đổi chỗ với gương và chém'], ['Soi Lại', 'Giơ gương đón đòn. Bị đánh trúng thì hiện ra sau lưng đối thủ'], ['Phòng Gương', 'Nhốt đối thủ trong vòng gương, chém từ mọi phía']], cd: [4, 5], line: 'Mày đang đánh cái bóng thôi.' },
  { id: 'mua', name: 'Mưa', role: 'Nước, hồi máu', hp: 1010, run: 6, w: .92, dmg: 1.011, col: '#4fb4ff', beast: 'Chép Mưa',
    skills: [['Bung Dù', 'Xoay dù hất tung đối thủ lên trời'], ['Mưa Rào', 'Gọi cơn mưa nhỏ, đứng trong mưa thì hồi máu, đối thủ bị chậm'], ['Trời Sập', 'Cột nước khổng lồ trút xuống đầu đối thủ']], cd: [4, 9], line: 'Mang dù chưa? Sắp ướt rồi đó.' },
  { id: 'bao', name: 'Bảo', role: 'Chuông đồng, trâu bò', hp: 1060, run: 5.1, w: 1.25, dmg: 1.015, col: '#f0a24a', beast: 'Voi Đồng',
    skills: [['Ngân Chuông', 'Nện xuống đất, sóng âm chạy thẳng tới. Nhảy lên là né được'], ['Úp Chuông', 'Chui vào chuông chặn mọi đòn, rồi bật tung ra'], ['Chuông Trời', 'Chuông khổng lồ rơi trúng đầu đối thủ']], cd: [4, 7], line: 'Đứng sau lưng tao.' },
  { id: 'kha', name: 'Kha', role: 'Phân thân', hp: 980, run: 6.3, w: .92, dmg: 1.059, col: '#ff8fc0', beast: 'Công Giấy',
    skills: [['Phân Thân', 'Hoá ra hai bản sao, tự lao vào đánh'], ['Đánh Úp', 'Một phân thân hiện ra sau lưng đối thủ và hất tung lên'], ['Trăm Mình', 'Cả đàn phân thân ùa ra đánh hội đồng']], cd: [5, 5.5], line: 'Đoán xem đứa nào là thật?' },
  { id: 'than', name: 'Than', role: 'Hoả thuật', hp: 1040, run: 5.8, w: 1.05, dmg: 1.06, col: '#ff7a1f', beast: 'Cọp Lửa',
    skills: [['Hoả Cầu', 'Phun quả cầu lửa lớn đuổi theo đối thủ, trúng là cháy rút máu'], ['Vòng Lửa', 'Xoay người bốc lửa, quét sạch xung quanh'], ['Mặt Trời Than', 'Hít sâu rồi thổi ra một mặt trời lửa']], cd: [4, 5], line: 'Lùi lại, chỗ này sắp nóng lắm.' },
  { id: 'chop', name: 'Chớp', role: 'Kiếm sét, dịch chuyển', hp: 1010, run: 6.5, w: .97, dmg: 1.01, col: '#ffc928', beast: 'Ưng Sét',
    skills: [['Tam Ảnh', 'Ba phân thân chạy vây quanh đối thủ. Bấm lại: cả bốn cùng ném phi tiêu bùa nổ, trúng là cháy và chậm'], ['Phi Kiếm', 'Ném kiếm theo hướng cần gạt. Bấm lại: hiện trên trời, tay cầm cầu đỏ xoáy chưởng xuống'], ['Kim Lôi', 'Rực vàng 10 giây. Chiêu 1 thành Cầu Kiếm khổng lồ: nghiền 3 giây rồi nổ loá mắt. Chiêu 2 thành Thập Kiếm: lướt chém qua mười thanh kiếm']], cd: [8, 5.5], line: 'Kiếm tới đâu, tao tới đó.' },
  { id: 'thach', name: 'Thạch', role: 'Hộ thần khổng lồ', hp: 1060, run: 5.4, w: 1.15, dmg: 0.876, col: '#2fe0a8', beast: 'Rùa Đá',
    skills: [['Chưởng Thần', 'Bàn tay thần quét ngang một vùng rộng phía trước'], ['Vách Ngọc', 'Dựng lớp ngọc chặn 100 sát thương trong 4 giây, đẩy lùi người đứng gần'], ['Hộ Thần', 'Gọi thần giáp cao gấp ba, 9 giây: đại đao chém xa, chịu đòn tốt, không bị khựng']], cd: [5, 9], line: 'Sau lưng tao có thần đứng.' },
  { id: 'khanh', name: 'Khánh', role: 'Quyền sư khí xanh', hp: 1040, run: 6.2, w: 1.02, dmg: 1.09, col: '#3f8cff', beast: 'Rồng Xanh',
    skills: [['Lam Chưởng', 'Đẩy hai tay, phóng luồng khí xanh dài thẳng về phía đối thủ. Né ngang là thoát'], ['Bách Quyền', 'Lao vào đấm liên hoàn chín cú, cú cuối hất tung'], ['Bùng Khí', 'Tóc hoá xanh, cả người phát xanh 12 giây: đánh đau hơn, nhanh hơn, chịu đòn tốt hơn. Hai chiêu hồi ngay và mạnh hơn']], cd: [5, 5], line: 'Để tao thở một hơi đã.' },
];
// Biến thân của ba ninja: thời gian, sức đánh, phần sát thương phải chịu, tốc chạy, tốc độ hồi chiêu
export const FORM = { chop: { t: 10, atk: 1.15, def: .8, run: 1.28, cd: 2, n: 'Hoá vàng', sk: ['Cầu Kiếm', 'Thập Kiếm'], sk2: ['Bùa Nổ', 'Cầu Đỏ'] }, khanh: { t: 12, atk: 1.3, def: .75, run: 1.22, cd: 1.6, n: 'Khí Xanh', sk: ['Đại Chưởng', 'Thiên Quyền'] }, thach: { t: 9, atk: 1.05, def: .72, run: .86, cd: 1.2, n: 'Hộ Thần' } }, WALL = 100;
// Linh thú: còn dưới 35% máu thì hoá được, mỗi hiệp một lần.
// Cầu Kiếm: thời gian nghiền, bán kính nổ. Thập Kiếm: số kiếm, lúc bắt đầu lướt, thời gian mỗi chặng, bán kính vòng kiếm. Lam Chưởng: tầm và nửa bề rộng (thường, khi hoá xanh)
export const SAW = { t: 3, r: 4.2 }, TEN = { n: 10, t0: .36, leg: .15, r: 3.7 }, BEAM = { l: [13, 17], r: [.5, .95] };
export const AWAKE = .35, BEAST_T = 9, R = 13.5, STEP = 1 / 60, ROUND = 75;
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
  than1: { d: .6, h: [.3] }, than2: { d: .62, h: [.1, .22, .36] }, than3: { d: 1.95, h: [.6, .74, .88, 1.02, 1.16, 1.5] },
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
export const MAPS = [{ n: 'Hoàng hôn', at: 4.5 }, { n: 'Đêm trăng', at: 4.5 }, { n: 'Rừng cổ', at: 11, X: 28, Z: 24, time: 99, solid, hide, fruit }];

// ---------- Trang bị: tất cả miễn phí, khác nhau ở thuộc tính và nội tại ----------
// atk: công %, def: thủ %, hp: máu, spd: tốc chạy %, crit: chí mạng %, cdr: hồi chiêu %, vamp: hút máu %, chi: nội lực %, reach: tầm đánh (m)
export const STAT = { atk: ['Công', '%'], def: ['Thủ', '%'], hp: ['Máu', ''], spd: ['Tốc chạy', '%'], crit: ['Chí mạng', '%'], cdr: ['Hồi chiêu', '%'], vamp: ['Hút máu', '%'], chi: ['Nội lực', '%'], reach: ['Tầm đánh', 'm'] };
export const SLOTS = [['w', 'Vũ khí'], ['a', 'Áo giáp'], ['b', 'Giày'], ['c', 'Bùa'], ['x', 'Bí thuật']];
// Con số của nội tại, dùng chung cho luật và lời mô tả
export const PAS = { god: 2.5, kim: 1.5, iron: 170, ward: 21, daze: 8, bolt: 34, combo: .8, luck: 8, refl: 18, regen: 15, stun: 1, steady: 12, shadow: .8, meter: 60, dash: 46, flow: .7, fang: 3, far: .25, reap: .3, gust: 42, shock: 6, shockD: 58, slam: 50, over: .15, frost: 1.7, sub: 14, subx: .6, wise: .5, rage: .25, smoke: 5.5, heal: .18 }, vn = v => String(v).replace('.', ',');
// p: [mã, tên nội tại, mô tả]
export const ITEMS = {
  w: [
    { n: 'Tay không', k: 'fist', col: '#e6c9a8', s: { spd: 6, atk: 6 }, p: ['combo', 'Liên Hoàn Quyền', `Cứ đòn thứ 5 liên tiếp gây thêm ${PAS.combo * 100}% sát thương.`] },
    { n: 'Kiếm gỗ', k: 'wood', col: '#b98b5a', s: { atk: 6, cdr: 12, reach: .2 }, p: ['flow', 'Tâm Tịnh', `Mỗi đòn đánh thường trúng rút ngắn hồi chiêu ${vn(PAS.flow)} giây.`] },
    { n: 'Song dao găm', k: 'dagger', col: '#a9b8c9', s: { crit: 14, atk: 2 }, p: ['sip', 'Khát Máu', 'Đòn chí mạng hồi máu bằng 45% sát thương gây ra.'] },
    { n: 'Kiếm thép', k: 'katana', col: '#dfe8f2', s: { atk: 4, reach: .25 }, p: ['pierce', 'Xuyên Giáp', 'Bỏ qua chỉ số Thủ, chém vào người đang đỡ vẫn gây 35% sát thương.'] },
    { n: 'Búa sắt', k: 'hammer', col: '#8d8f98', s: { atk: 6, spd: -4 }, p: ['daze', 'Chấn Động', `Mỗi ${PAS.daze} giây, một cú trúng làm đối thủ choáng ${vn(PAS.stun)} giây.`] },
    { n: 'Kiếm Lửa Đêm', k: 'fire', glow: '#ff5a1f', col: '#ff7a3a', s: { reach: .15 }, p: ['burn', 'Âm Ỉ', 'Chém trúng thì đối thủ cháy, mất máu dần 1,6 giây.'] },
    { n: 'Kiếm Băng', k: 'fire', glow: '#5fd0ff', col: '#7fdcff', s: { atk: 8, reach: .25 }, p: ['ice', 'Giá Buốt', 'Chém trúng thì đối thủ chạy chậm gần một nửa trong 1,4 giây.'] },
    { n: 'Kiếm Sét', k: 'fire', glow: '#ffd23a', col: '#ffe06a', s: { crit: 3, reach: .25 }, p: ['bolt', 'Thiên Lôi', `Cứ 4 đòn trúng thì sét đánh thêm ${PAS.bolt} sát thương.`] },
    { n: 'Trường Thương', k: 'spear', col: '#c9a36a', s: { reach: .6, atk: 8 }, p: ['far', 'Tầm Xa', `Đánh thường trúng từ xa hơn 1,9 mét thì mạnh thêm ${PAS.far * 100}%.`] },
    { n: 'Quạt Sắt', k: 'fan', col: '#9fe0d0', s: { atk: 5, cdr: 6 }, p: ['gust', 'Gió Quạt', `Đòn thứ tư của chuỗi đánh quạt ra một lưỡi gió bay xa, gây ${PAS.gust} sát thương.`] },
    { n: 'Lưỡi Hái', k: 'scythe', col: '#b9a0e0', s: { reach: .35, spd: -3 }, p: ['reap', 'Thu Hoạch', `Đối thủ còn dưới 35% máu thì mọi đòn của bạn mạnh thêm ${PAS.reap * 100}%.`] },
  ],
  a: [
    { n: 'Áo vải', v: 0, col: '#cfc0a5', s: { atk: 15, spd: 8, cdr: 12, def: 5 }, p: ['light', 'Nhẹ Mình', 'Lướt hồi lại nhanh gấp rưỡi.'] },
    { n: 'Áo bông', v: 1, col: '#d9b48a', s: { hp: 130 }, p: ['regen', 'Dưỡng Thương', `3 giây không trúng đòn thì hồi ${PAS.regen} máu mỗi giây.`] },
    { n: 'Giáp Gai Da', v: 2, col: '#a5643c', s: { def: 7, hp: 40 }, p: ['refl', 'Gai Nhọn', `Phản lại ${PAS.refl}% sát thương phải chịu.`] },
    { n: 'Giáp sắt', v: 3, col: '#c9d2dc', s: { def: 7, spd: -3 }, p: ['iron', 'Tường Sắt', `Còn dưới 40% máu thì hiện khiên chặn ${PAS.iron} sát thương, mỗi hiệp một lần.`] },
    { n: 'Giáp Vảy Rồng', v: 4, col: '#ffcf4a', s: { hp: -200, spd: -6 }, p: ['undying', 'Bất Tử', `Trúng đòn chí tử vẫn còn 1 máu và bất tử ${vn(PAS.god)} giây, mỗi hiệp một lần.`] },
    { n: 'Áo Bóng Ma', v: 1, col: '#8d86b8', s: { spd: 6, cdr: 10, def: 5, atk: 8 }, p: ['subx', 'Thoát Xác', `Thế Thân hồi nhanh hơn, chỉ còn ${vn(Math.round(PAS.sub * PAS.subx * 10) / 10)} giây.`] },
    { n: 'Giáp Sương', v: 3, col: '#a8e4ff', s: { def: 8, hp: 65 }, p: ['frost', 'Buốt Giá', `Ai đánh cận chiến trúng bạn thì bị chậm ${vn(PAS.frost)} giây.`] },
    { n: 'Giáp Sấm', v: 3, col: '#ffe06a', s: { def: 4, atk: 4 }, p: ['shock', 'Tích Điện', `Cứ trúng ${PAS.shock} đòn thì sét nổ quanh người, gây ${PAS.shockD} sát thương và đẩy lùi.`] },
  ],
  b: [
    { n: 'Giày cỏ', v: 0, col: '#c9b26a', s: { spd: 4, atk: 3 }, p: ['dash3', 'Ba Bước', 'Tích được 3 lần Lướt thay vì 2.'] },
    { n: 'Giày Bóng Đêm', v: 1, col: '#8f7cc9', s: { spd: 5, crit: 3 }, p: ['shadow', 'Bóng Mờ', `Lướt né trúng một đòn thì cú đánh kế tiếp mạnh thêm ${PAS.shadow * 100}%.`] },
    { n: 'Ủng da', v: 2, col: '#a5643c', s: { hp: 25 }, p: ['ram', 'Húc Vai', `Lướt xuyên qua đối thủ gây ${PAS.dash} sát thương.`] },
    { n: 'Ủng sắt', v: 3, col: '#c9d2dc', s: { def: 2, spd: -2 }, p: ['steady', 'Vững Như Đá', `Mỗi ${PAS.steady} giây, một đòn hất tung không hất được bạn.`] },
    { n: 'Ủng Gió', v: 4, col: '#8ff0d0', s: { spd: 12, atk: 3 }, p: ['wind', 'Đạp Gió', 'Nhảy được 3 lần và không bao giờ bị làm chậm.'] },
    { n: 'Giày Lửa', v: 2, col: '#ff8a4a', s: { spd: 6, atk: 3 }, p: ['trail', 'Dấu Lửa', 'Lướt để lại vệt lửa hơn 2 giây, đối thủ đạp vào là cháy.'] },
    { n: 'Giày Thiên Thạch', v: 3, col: '#b58ad0', s: { hp: 20, atk: 2 }, p: ['slam', 'Thiên Cân', `Rơi từ trên cao xuống thì chấn động quanh chân, gây ${PAS.slam} sát thương. Nhảy hai lần là đủ cao.`] },
  ],
  c: [
    { n: 'Bùa May', col: '#8fe388', s: { crit: 3 }, p: ['luck', 'Số Hên', `${PAS.luck}% cơ hội né hẳn một đòn, trừ tuyệt chiêu.`] },
    { n: 'Ngọc Nội Lực', col: '#58a6ff', s: { chi: 25, atk: 5 }, p: ['store', 'Tích Khí', `Vào hiệp đã có sẵn ${PAS.meter}% nội lực.`] },
    { n: 'Nanh Máu', col: '#ff4d5e', s: { vamp: 8, atk: 4 }, p: ['fang', 'Đường Cùng', 'Còn dưới 35% máu thì hút máu gấp ba.'] },
    { n: 'Mắt Bão', col: '#c9a2ff', s: { cdr: 20, chi: 15, atk: 6 }, p: ['reset', 'Tâm Bão', 'Tung tuyệt chiêu xong thì mọi chiêu hồi lại ngay.'] },
    { n: 'Kim Thân', col: '#ffcf4a', s: {}, p: ['kim', 'Kim Thân', `Lần đầu tụt dưới nửa máu thì bất tử ${vn(PAS.kim)} giây, mỗi hiệp một lần.`] },
    { n: 'Hộ Mệnh', col: '#9fe8ff', s: {}, p: ['ward', 'Khiên Sáng', `Mỗi ${PAS.ward} giây có một lớp khiên chặn trọn một đòn, trừ tuyệt chiêu.`] },
    { n: 'Ngọc Quá Tải', col: '#ff9ae0', s: { chi: 18, atk: 2 }, p: ['over', 'Quá Tải', `Khi nội lực đầy mà chưa dùng, mọi đòn mạnh thêm ${PAS.over * 100}%.`] },
    { n: 'Cuộn Cổ Thư', col: '#e8d7a0', s: { cdr: 14, atk: 5 }, p: ['wise', 'Thông Tuệ', `Bí thuật hồi nhanh hơn ${Math.round((1 - PAS.wise) * 100)}%.`] },
  ],
  // Bí thuật: phép tự chọn, có nút bấm riêng. k: mã phép, cd: giây hồi
  x: [
    { n: 'Dịch Ảnh', k: 'step', cd: 11, col: '#b7a2ff', s: { spd: 2 }, p: ['x_step', 'Dịch Ảnh', 'Biến mất rồi hiện ra ngay sau lưng đối thủ. Không thấy đối thủ thì vọt thẳng 5 mét.'] },
    { n: 'Thiên Thạch', k: 'met', cd: 15, col: '#ff8a4a', s: { atk: 1 }, p: ['x_met', 'Thiên Thạch', 'Gọi thiên thạch rơi xuống chỗ đối thủ đứng sau hơn một giây. Vòng đỏ dưới đất báo chỗ rơi.'] },
    { n: 'Gọi Linh Thú', k: 'call', cd: 14, col: '#7fd8ff', s: { atk: 1 }, p: ['x_call', 'Gọi Linh Thú', 'Linh thú của bạn lao thẳng về phía trước, húc tung người trên đường.'] },
    { n: 'Móc Câu', k: 'hook', cd: 9, col: '#c8b48a', s: { spd: 3 }, p: ['x_hook', 'Móc Câu', 'Phóng dây móc. Trúng người thì kéo họ lại gần; trúng tường, cây, mái nhà thì kéo mình tới đó.'] },
    { n: 'Bùa Chôn', k: 'mine', cd: 10.5, col: '#ffd24a', s: { atk: 2 }, p: ['x_mine', 'Bùa Chôn', 'Chôn bùa nổ dưới đất, tối đa hai lá. Đối thủ lại gần là nổ hất tung và cháy.'] },
    { n: 'Khói Mù', k: 'smoke', cd: 16, col: '#b9c2cc', s: { spd: 2 }, p: ['x_smoke', 'Khói Mù', `Ném bom khói ${vn(PAS.smoke)} giây. Đứng trong khói thì đối thủ mất dấu bạn, ra đòn là lộ.`] },
    { n: 'Hồi Xuân', k: 'heal', cd: 22, col: '#8ff0ae', s: { hp: 20 }, p: ['x_heal', 'Hồi Xuân', `Hồi ${PAS.heal * 100}% máu trong 3 giây. Trúng đòn giữa chừng thì ngắt.`] },
    { n: 'Cuồng Khí', k: 'rage', cd: 19, col: '#ff5a5a', s: { atk: 1 }, p: ['x_rage', 'Cuồng Khí', `6 giây đánh mạnh thêm ${PAS.rage * 100}% và chạy nhanh hơn, nhưng chịu đòn yếu hơn 10%.`] },
    { n: 'Ngưng Đọng', k: 'time', cd: 14, col: '#9fb8ff', s: { cdr: 6, atk: 2 }, p: ['x_time', 'Ngưng Đọng', 'Vòng tròn 3 giây quanh chỗ bạn đứng: đối thủ trong vòng chậm như rùa và chịu thêm 20% sát thương, đạn bay vào thì tan.'] },
  ],
};
// Bộ đồ gửi qua mạng: 4 số thứ tự. Dữ liệu lạ thì lấy món đầu.
export const clean = g => SLOTS.map(([k], i) => (Array.isArray(g) && Number.isInteger(g[i]) && ITEMS[k][g[i]] ? g[i] : 0));
const list = g => clean(g).map((n, i) => ITEMS[SLOTS[i][0]][n]);
export const total = g => { const o = Object.fromEntries(Object.keys(STAT).map(k => [k, 0])); if (g) for (const it of list(g)) for (const k in it.s) o[k] += it.s[k]; return o; };
export const passives = g => Object.fromEntries((g ? list(g) : []).map(it => [it.p[0], 1]));
export const looks = g => { if (!g) return { w: 'fist', armor: 0, boots: 0 }; const [w, a, b, c] = list(g); return { w: w.k, glow: w.glow, armor: a.v, boots: b.v, charm: c.col }; };
