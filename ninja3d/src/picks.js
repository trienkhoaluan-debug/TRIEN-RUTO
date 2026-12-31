// Lọc bảng chọn ninja theo lối đánh. Một ninja có thể thuộc hai nhóm; chỉ để tìm cho nhanh, không ảnh hưởng gì tới luật.
export const KINDS = [['near', 'Áp sát'], ['far', 'Đánh xa'], ['tank', 'Trâu bò'], ['trick', 'Lắm mẹo']];
export const KIND = {
  trien: 'near', khang: 'trick', mua: 'tank', bao: 'tank', kha: 'near trick', than: 'far', chop: 'far trick', thach: 'tank', khanh: 'near', dieu: 'far', suong: 'far trick', tre: 'near trick', mong: 'far trick', long: 'near tank',
  blue: 'near trick', teo: 'near tank', roi: 'far', muc: 'near', cu: 'far trick', khe: 'trick', can: 'trick', gai: 'tank', ong: 'far', chai: 'near tank', nan: 'trick', cuoc: 'near', dim: 'far trick',
};
export const fits = (id, k) => !k || (KIND[id] || '').split(' ').includes(k);
// Chọn đại một người trong nhóm đang lọc, khác người đang chọn
export function lucky(ids, k, cur, rnd = Math.random) { const l = ids.map((_, i) => i).filter(i => i !== cur && fits(ids[i], k)); return l.length ? l[Math.floor(rnd() * l.length)] : cur; }
