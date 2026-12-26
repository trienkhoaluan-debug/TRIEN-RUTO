// Dữ liệu cân bằng: sửa số ở đây để chỉnh độ mạnh/yếu của nhân vật.
// Mỗi chiêu: d = thời gian ra chiêu (giây), h = các mốc gây hiệu ứng, cd = hồi chiêu.
const every = (from, step, n) => Array.from({ length: n }, (_, i) => +(from + i * step).toFixed(3));

export const FIGHTERS = [
  {
    id: 'co', name: 'Cò Trắng', role: 'Cơ động, đánh xa', color: 0xf2efe2, accent: 0x3fc7b4, css: '#3fc7b4',
    hp: 1020, speed: 6.6, atk: { dmg: 58, range: 2.8, arc: 1.15 },
    skills: ['Lông vũ', 'Lướt gió', 'Bão cánh'],
    desc: ['Phóng 5 chiếc lông vũ hình quạt', 'Lướt xuyên qua đối thủ, không thể bị đánh trúng', 'Lốc xoáy quanh người, hút đối thủ vào'],
    acts: { 1: { d: .34, h: [.13], cd: 5 }, 2: { d: .28, h: every(0, .045, 6), cd: 7, mv: 25, inv: 1 }, 3: { d: 2.4, h: every(.1, .2, 12), cd: 1, free: 1 } },
  },
  {
    id: 'trau', name: 'Trâu Đất', role: 'Đỡ đòn, khống chế', color: 0x6b4a35, accent: 0xe08a2c, css: '#e08a2c',
    hp: 1350, speed: 5.5, atk: { dmg: 66, range: 2.9, arc: 1.25 },
    skills: ['Dậm đất', 'Húc', 'Động thổ'],
    desc: ['Dậm chân làm choáng mọi đối thủ xung quanh', 'Lao tới, húc văng đối thủ', 'Nứt đất thành đường dài, hất tung tất cả'],
    acts: { 1: { d: .55, h: [.28], cd: 6.5 }, 2: { d: .5, h: every(.05, .045, 10), cd: 8, mv: 19 }, 3: { d: .75, h: [.35], cd: 1 } },
  },
  {
    id: 'ca', name: 'Chép Hồng', role: 'Phép nước, hồi máu', color: 0xe9573f, accent: 0x4aa8ff, css: '#4aa8ff',
    hp: 1000, speed: 5.9, atk: { dmg: 48, range: 3.1, arc: .95 },
    skills: ['Cột nước', 'Bong bóng', 'Sóng cả'],
    desc: ['Cột nước phun lên tại điểm ngắm', 'Tạo khiên bong bóng và hồi máu', 'Cơn sóng lớn cuốn đối thủ đi'],
    acts: { 1: { d: .34, h: [.12], cd: 5 }, 2: { d: .25, h: [.05], cd: 10 }, 3: { d: .6, h: [.3], cd: 1 } },
  },
  {
    id: 'meo', name: 'Mèo Than', role: 'Sát thủ, áp sát', color: 0x2c2b33, accent: 0xff5136, css: '#ff5136',
    hp: 880, speed: 6.8, atk: { dmg: 43, range: 2.4, arc: 1.2 },
    skills: ['Tàn lửa', 'Vồ bóng', 'Chín vuốt'],
    desc: ['Ném cầu lửa nổ khi chạm', 'Nhảy ra sau lưng đối thủ rồi cào', 'Chín nhát cào liên tiếp quanh người'],
    acts: { 1: { d: .3, h: [.1], cd: 4 }, 2: { d: .34, h: [.02, .16], cd: 7.5 }, 3: { d: 1.35, h: every(.1, .13, 9), cd: 1, free: 1, inv: 1 } },
  },
];

export const ATTACK = [{ d: .3, h: [.1] }, { d: .3, h: [.1] }, { d: .46, h: [.18] }];
export const DASH = { d: .2, h: [], cd: 1.6, mv: 17, inv: 1 };
export const actDef = (fi, k, combo = 0) => (k === 0 ? ATTACK[combo] : k === 4 ? DASH : FIGHTERS[fi].acts[k]);

export const ARENA = { w: 17, h: 12 };
export const OBSTACLES = [
  { x: 0, z: 0, r: 1.7, k: 'well' },
  { x: -7.5, z: -5, r: .45, k: 'post' }, { x: 7.5, z: -5, r: .45, k: 'post' },
  { x: -7.5, z: 5, r: .45, k: 'post' }, { x: 7.5, z: 5, r: .45, k: 'post' },
  { x: -13, z: -8, r: 1.6, k: 'tree' }, { x: 13.2, z: 8, r: 1.2, k: 'jars' },
  { x: 12.8, z: -7.4, r: 1.5, k: 'cart' }, { x: -13, z: 7.4, r: 1.5, k: 'stall' },
];
export const SPAWNS = [[-14, 0], [14, 0], [-3, 9.5], [3, -9.5], [-10, 0], [10, 0]];
export const CAKES = [[0, -7], [0, 7]];
export const RULES = { time: 180, goal: 12, teamGoal: 20, respawn: 3 };
export const BOT_NAMES = ['Tí', 'Sửu', 'Bống', 'Cuội', 'Tễu', 'Mận'];
