// Số liệu: chỉnh mạnh/yếu ở đây. Khoảng cách tính bằng mét, thời gian bằng giây.
export const CHARS = [
  { id: 'trien', name: 'Triển', role: 'Sấm trống, tốc độ', hp: 1040, run: 6.4, w: 1, dmg: 1.093, col: '#e8b23a', beast: 'Trâu Sấm',
    skills: [['Nhịp Đôi', 'Hai cú đấm sấm. Bấm lại đúng nhịp để nổ cú thứ ba'], ['Bước Trống', 'Lướt xuyên qua đối thủ. Bấm lại đúng nhịp để lướt tiếp'], ['Trống Hội', 'Mặt trống khổng lồ hiện dưới sân, sét đánh theo từng tiếng gõ']], cd: [3.4, 4.4], line: 'Nghe nhịp đi, tới lượt tao!' },
  { id: 'khang', name: 'Khang', role: 'Gương, phản đòn', hp: 970, run: 6, w: .95, dmg: 1.042, col: '#8fd3f0', beast: 'Hạc Gương',
    skills: [['Gửi Gương', 'Phóng một mảnh gương. Bấm lại để đổi chỗ với gương và chém'], ['Soi Lại', 'Giơ gương đón đòn. Bị đánh trúng thì hiện ra sau lưng đối thủ'], ['Phòng Gương', 'Nhốt đối thủ trong vòng gương, chém từ mọi phía']], cd: [4, 5], line: 'Mày đang đánh cái bóng thôi.' },
  { id: 'mua', name: 'Mưa', role: 'Nước, hồi máu', hp: 1010, run: 6, w: .92, dmg: 0.996, col: '#4fb4ff', beast: 'Chép Mưa',
    skills: [['Bung Dù', 'Xoay dù hất tung đối thủ lên trời'], ['Mưa Rào', 'Gọi cơn mưa nhỏ, đứng trong mưa thì hồi máu, đối thủ bị chậm'], ['Trời Sập', 'Cột nước khổng lồ trút xuống đầu đối thủ']], cd: [4, 9], line: 'Mang dù chưa? Sắp ướt rồi đó.' },
  { id: 'bao', name: 'Bảo', role: 'Chuông đồng, trâu bò', hp: 1060, run: 5.1, w: 1.25, dmg: 0.988, col: '#f0a24a', beast: 'Voi Đồng',
    skills: [['Ngân Chuông', 'Nện xuống đất, sóng âm chạy thẳng tới. Nhảy lên là né được'], ['Úp Chuông', 'Chui vào chuông chặn mọi đòn, rồi bật tung ra'], ['Chuông Trời', 'Chuông khổng lồ rơi trúng đầu đối thủ']], cd: [4, 7], line: 'Đứng sau lưng tao.' },
  { id: 'kha', name: 'Kha', role: 'Phân thân', hp: 980, run: 6.3, w: .92, dmg: 1.044, col: '#ff8fc0', beast: 'Công Giấy',
    skills: [['Phân Thân', 'Hoá ra hai bản sao, tự lao vào đánh'], ['Đánh Úp', 'Một phân thân hiện ra sau lưng đối thủ và hất tung lên'], ['Trăm Mình', 'Cả đàn phân thân ùa ra đánh hội đồng']], cd: [5, 5.5], line: 'Đoán xem đứa nào là thật?' },
  { id: 'than', name: 'Than', role: 'Hoả thuật', hp: 1040, run: 5.8, w: 1.05, dmg: 1.076, col: '#ff7a1f', beast: 'Cọp Lửa',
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
// ---------- Trang bị: tất cả miễn phí, khác nhau ở thuộc tính và nội tại ----------
// atk: công %, def: thủ %, hp: máu, spd: tốc chạy %, crit: chí mạng %, cdr: hồi chiêu %, vamp: hút máu %, chi: nội lực %, reach: tầm đánh (m)
export const STAT = { atk: ['Công', '%'], def: ['Thủ', '%'], hp: ['Máu', ''], spd: ['Tốc chạy', '%'], crit: ['Chí mạng', '%'], cdr: ['Hồi chiêu', '%'], vamp: ['Hút máu', '%'], chi: ['Nội lực', '%'], reach: ['Tầm đánh', 'm'] };
export const SLOTS = [['w', 'Vũ khí'], ['a', 'Áo giáp'], ['b', 'Giày'], ['c', 'Bùa']];
// Con số của nội tại, dùng chung cho luật và lời mô tả
export const PAS = { god: 2.5, kim: 1.5, iron: 170, ward: 19, daze: 8, bolt: 34, combo: .8, luck: 8, refl: 18, regen: 15, stun: 1, steady: 12, shadow: .8, meter: 60, dash: 46, flow: .7, fang: 3 }, vn = v => String(v).replace('.', ',');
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
  ],
  a: [
    { n: 'Áo vải', v: 0, col: '#cfc0a5', s: { atk: 15, spd: 8, cdr: 12, def: 5 }, p: ['light', 'Nhẹ Mình', 'Lướt hồi lại nhanh gấp rưỡi.'] },
    { n: 'Áo bông', v: 1, col: '#d9b48a', s: { hp: 130 }, p: ['regen', 'Dưỡng Thương', `3 giây không trúng đòn thì hồi ${PAS.regen} máu mỗi giây.`] },
    { n: 'Giáp Gai Da', v: 2, col: '#a5643c', s: { def: 7, hp: 40 }, p: ['refl', 'Gai Nhọn', `Phản lại ${PAS.refl}% sát thương phải chịu.`] },
    { n: 'Giáp sắt', v: 3, col: '#c9d2dc', s: { def: 7, spd: -3 }, p: ['iron', 'Tường Sắt', `Còn dưới 40% máu thì hiện khiên chặn ${PAS.iron} sát thương, mỗi hiệp một lần.`] },
    { n: 'Giáp Vảy Rồng', v: 4, col: '#ffcf4a', s: { hp: -160, spd: -5 }, p: ['undying', 'Bất Tử', `Trúng đòn chí tử vẫn còn 1 máu và bất tử ${vn(PAS.god)} giây, mỗi hiệp một lần.`] },
  ],
  b: [
    { n: 'Giày cỏ', v: 0, col: '#c9b26a', s: { spd: 4, atk: 3 }, p: ['dash3', 'Ba Bước', 'Tích được 3 lần Lướt thay vì 2.'] },
    { n: 'Giày Bóng Đêm', v: 1, col: '#8f7cc9', s: { spd: 5, crit: 3 }, p: ['shadow', 'Bóng Mờ', `Lướt né trúng một đòn thì cú đánh kế tiếp mạnh thêm ${PAS.shadow * 100}%.`] },
    { n: 'Ủng da', v: 2, col: '#a5643c', s: { hp: 25 }, p: ['ram', 'Húc Vai', `Lướt xuyên qua đối thủ gây ${PAS.dash} sát thương.`] },
    { n: 'Ủng sắt', v: 3, col: '#c9d2dc', s: { def: 2, spd: -2 }, p: ['steady', 'Vững Như Đá', `Mỗi ${PAS.steady} giây, một đòn hất tung không hất được bạn.`] },
    { n: 'Ủng Gió', v: 4, col: '#8ff0d0', s: { spd: 12, atk: 3 }, p: ['wind', 'Đạp Gió', 'Nhảy được 3 lần và không bao giờ bị làm chậm.'] },
  ],
  c: [
    { n: 'Bùa May', col: '#8fe388', s: { crit: 3 }, p: ['luck', 'Số Hên', `${PAS.luck}% cơ hội né hẳn một đòn, trừ tuyệt chiêu.`] },
    { n: 'Ngọc Nội Lực', col: '#58a6ff', s: { chi: 25, atk: 5 }, p: ['store', 'Tích Khí', `Vào hiệp đã có sẵn ${PAS.meter}% nội lực.`] },
    { n: 'Nanh Máu', col: '#ff4d5e', s: { vamp: 8, atk: 4 }, p: ['fang', 'Đường Cùng', 'Còn dưới 35% máu thì hút máu gấp ba.'] },
    { n: 'Mắt Bão', col: '#c9a2ff', s: { cdr: 20, chi: 15, atk: 6 }, p: ['reset', 'Tâm Bão', 'Tung tuyệt chiêu xong thì mọi chiêu hồi lại ngay.'] },
    { n: 'Kim Thân', col: '#ffcf4a', s: {}, p: ['kim', 'Kim Thân', `Lần đầu tụt dưới nửa máu thì bất tử ${vn(PAS.kim)} giây, mỗi hiệp một lần.`] },
    { n: 'Hộ Mệnh', col: '#9fe8ff', s: {}, p: ['ward', 'Khiên Sáng', `Mỗi ${PAS.ward} giây có một lớp khiên chặn trọn một đòn, trừ tuyệt chiêu.`] },
  ],
};
// Bộ đồ gửi qua mạng: 4 số thứ tự. Dữ liệu lạ thì lấy món đầu.
export const clean = g => SLOTS.map(([k], i) => (Array.isArray(g) && Number.isInteger(g[i]) && ITEMS[k][g[i]] ? g[i] : 0));
const list = g => clean(g).map((n, i) => ITEMS[SLOTS[i][0]][n]);
export const total = g => { const o = Object.fromEntries(Object.keys(STAT).map(k => [k, 0])); if (g) for (const it of list(g)) for (const k in it.s) o[k] += it.s[k]; return o; };
export const passives = g => Object.fromEntries((g ? list(g) : []).map(it => [it.p[0], 1]));
export const looks = g => { if (!g) return { w: 'fist', armor: 0, boots: 0 }; const [w, a, b, c] = list(g); return { w: w.k, glow: w.glow, armor: a.v, boots: b.v, charm: c.col }; };
