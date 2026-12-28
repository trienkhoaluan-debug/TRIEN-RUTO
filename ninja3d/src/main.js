import { CHARS, STEP, AWAKE, STAT, SLOTS, ITEMS, clean, total } from './data.js'; import { load, wait } from './pack.js'; import { Sim, Bot, input } from './sim.js'; import { View } from './view.js'; import { unlock, sfx, setAudio } from './audio.js'; import { Roll } from './roll.js'; import { Net } from './net.js';
const $ = i => document.getElementById(i), IN = input(), key = {}, WEB = 'https://raw.githack.com/trienkhoaluan-debug/TRIEN-RUTO/main/docs/ninja3d/index.html';
let V, S = null, bot, R = null, me = 0, acc = 0, prev = performance.now(), lag = [1, 1], midT = 0, joy = { id: null, x: 0, y: 0 }, held = {}, view = 'main', names = ['', ''], heardAt = 0, shownSt = 0, spin = 0, building = false;
let net = null, L = null, mic = false; // L: phòng { host, m, rdy, foe: {name, ch, g, rdy} | null, go }
let slot = 0; // tủ đồ: đang xem loại nào

// ---------- Hồ sơ lưu trong máy ----------
const int = (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d), K = 'ninjava3d';
const cfg = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch { /* dữ liệu hỏng thì làm mới */ } return { me: int(o.me, 0, 5, 0), foe: int(o.foe, 0, 5, 1), lvl: int(o.lvl, 0, 2, 0), stage: int(o.stage, 0, 1, 0), name: String(o.name || '').slice(0, 12), snd: o.snd !== false, eq: o.eq !== false, on: clean(o.on || [3, 4, 0, 5]), hint: !!o.hint }; })();
const save = () => { try { localStorage.setItem(K, JSON.stringify(cfg)); } catch { /* chế độ riêng tư */ } }, esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), nm = () => cfg.name || (L && !L.host ? 'Khách' : 'Chủ phòng');
const gear = () => cfg.on.slice(), rndGear = () => SLOTS.map(([k]) => Math.random() * ITEMS[k].length | 0), item = (g, i) => ITEMS[SLOTS[i][0]][g[i]]; let botG = rndGear();
// Luôn chơi ngang: màn hình đang dọc thì xoay cả game 90 độ
const app = $('app'); let W = 0, H = 0, rot = false; const pt = e => (rot ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });
function layout() { if (W && document.activeElement?.tagName === 'INPUT') return; const w = innerWidth, h = innerHeight; rot = h > w; W = rot ? h : w; H = rot ? w : h; app.style.cssText = `width:${W}px;height:${H}px;--vw:${W / 100}px;${rot ? `transform:translate(${w}px,0) rotate(90deg)` : ''}`; app.className = (rot ? 'rot ' : '') + (H < 460 ? 'short' : ''); V?.resize(W, H); }
// Android trên web: vào toàn màn hình rồi khoá ngang. iPhone không cho nên dùng cách xoay ở trên
const full = () => { if (document.fullscreenElement || /androidplatform/.test(location.host) || !matchMedia('(pointer:coarse)').matches || !document.documentElement.requestFullscreen) return; document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); };
let toT; const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toT); toT = setTimeout(() => { $('toast').hidden = true; }, t.length > 60 ? 7000 : 3800); };

// ---------- Menu ----------
function go(v) { view = v; spin = 0; document.querySelectorAll('#side [data-v]').forEach(e => { e.hidden = !e.dataset.v.split(' ').includes(v); }); $('side').scrollTop = 0; $('back').hidden = v === 'main'; menu(); }
const seg = (id, l, on) => { $(id).innerHTML = l.map((n, i) => `<button data-i="${i}" aria-pressed="${i === on}">${n}</button>`).join(''); };
let free = .5; // phần trống bên trái để đứng nhân vật
function menu() { free = Math.max(.2, 1 - ($('side').offsetWidth + 28) / (W || 844));
  const c = CHARS[cfg.me]; $('pick').innerHTML = CHARS.map((c, i) => `<button data-i="${i}" style="--c:${c.col}" aria-pressed="${i === cfg.me}">${c.name}</button>`).join('');
  $('who').innerHTML = `<h2>${c.name}</h2><p>${c.role}. Linh thú: ${c.beast}</p><ul>${c.skills.map(s => `<li><b>${s[0]}:</b> ${s[1]}</li>`).join('')}</ul>`;
  seg('foe', CHARS.map(c => c.name), cfg.foe); seg('lvl', ['Dễ', 'Vừa', 'Khó'], cfg.lvl); seg('stg', ['Hoàng hôn', 'Đêm trăng'], cfg.stage); seg('eqb', ['Có trang bị', 'Tay trắng'], cfg.eq ? 0 : 1); $('bn').textContent = cfg.eq ? 'Đối thủ mang ' + botG.map((_, i) => item(botG, i).n).join(', ') + '.' : 'Cả hai không mang gì, chỉ hơn nhau ở tay nghề.';
  $('snd').textContent = cfg.snd ? 'Tắt tiếng' : 'Bật tiếng'; if (view === 'shop') shop(); if (L) lobby();
}
const fmt = (k, v) => `${STAT[k][0]} ${v > 0 ? '+' : ''}${String(v).replace('.', ',')}${STAT[k][1]}`;
function shop() {
  const list = ITEMS[SLOTS[slot][0]], it = list[cfg.on[slot]], st = Object.keys(it.s); seg('slots', SLOTS.map(s => s[1]), slot);
  $('items').innerHTML = list.map((t, i) => `<button data-i="${i}" style="--c:${t.col}" aria-pressed="${i === cfg.on[slot]}"><b>${t.n}</b><small>${t.p[1]}</small></button>`).join('');
  $('det').style.setProperty('--c', it.col); $('det').innerHTML = `<h2>${it.n}<small>Đang mang</small></h2><p class="pas"><b>${it.p[1]}</b>${it.p[2]}</p>${st.length ? `<ul>${st.map(s => `<li${it.s[s] < 0 ? ' style="color:#ff9a86"' : ''}>${fmt(s, it.s[s])}</li>`).join('')}</ul>` : ''}`;
  const a = total(cfg.on); $('sum').innerHTML = Object.keys(STAT).filter(s => a[s]).map(s => `<div>${STAT[s][0]} <b>${String(Math.round(a[s] * 100) / 100).replace('.', ',')}${STAT[s][1]}</b></div>`).join('');
}
$('slots').onclick = e => { const b = e.target.closest('button'); if (!b) return; slot = +b.dataset.i; sfx('ui'); shop(); }; $('items').onclick = e => { const b = e.target.closest('button'); if (!b) return; cfg.on[slot] = +b.dataset.i; sfx('clang'); save(); shop(); if (L) { L.rdy = 0; gossip(); } };
function lobby() {
  const f = L.foe, on = L.rdy > L.m; $('code').textContent = net.code; path(); seg('eqs', ['Có trang bị', 'Tay trắng'], (L.host ? cfg.eq : L.eq !== false) ? 0 : 1); $('eqs').querySelectorAll('button').forEach(b => { b.disabled = !L.host; });
  $('vs').innerHTML = `<div class="${on ? 'ok' : ''}"><b>${esc(nm())} (bạn)</b>${CHARS[cfg.me].name}${on ? ', sẵn sàng' : ''}</div><div class="${f && f.rdy > L.m ? 'ok' : ''}"><b>${f ? esc(f.name) : 'Chưa có ai'}</b>${f ? CHARS[f.ch].name + (f.rdy > L.m ? ', sẵn sàng' : '') : 'đang chờ vào phòng'}</div>`;
  $('rdy').disabled = !f; $('rdy').textContent = on ? 'Đang chờ bạn kia' : 'Sẵn sàng'; $('rdy').classList.toggle('on', on); drawMic();
}
for (const [id, k] of [['pick', 'me'], ['foe', 'foe'], ['lvl', 'lvl'], ['stg', 'stage']]) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; cfg[k] = +b.dataset.i; if (L) L.rdy = 0; save(); sfx('ui'); menu(); gossip(); };
$('eqb').onclick = e => { const b = e.target.closest('button'); if (!b) return; cfg.eq = b.dataset.i === '0'; save(); sfx('ui'); menu(); };
$('eqs').onclick = e => { const b = e.target.closest('button'); if (!b || !L?.host) return; cfg.eq = b.dataset.i === '0'; L.rdy = 0; save(); sfx('ui'); lobby(); gossip(); };
$('snd').onclick = () => { cfg.snd = !cfg.snd; setAudio({ sfx: cfg.snd, music: cfg.snd }); save(); menu(); };
$('toBot').onclick = () => { sfx('ui'); go('bot'); }; $('toNet').onclick = () => { sfx('ui'); go('net'); }; $('toShop').onclick = $('gearL').onclick = () => { sfx('ui'); slot = 0; go('shop'); }; $('back').onclick = () => { sfx('ui'); if (view === 'shop' && L) return go('lobby'); if (net) leave(); go('main'); };
for (const n of ['name', 'name2']) { $(n).value = cfg.name; $(n).oninput = e => { cfg.name = e.target.value.trim().slice(0, 12); $(n === 'name' ? 'name2' : 'name').value = cfg.name; save(); if (L) { lobby(); gossip(); } }; }
{ let x = null; const z = $('spin'); z.addEventListener('pointerdown', e => { x = pt(e).x; z.setPointerCapture(e.pointerId); }); z.addEventListener('pointermove', e => { if (x !== null) { const q = pt(e).x; spin += (q - x) * .012; x = q; } }); for (const k of ['pointerup', 'pointercancel']) z.addEventListener(k, () => { x = null; }); }

// ---------- Chơi mạng ----------
async function open(code) {
  if (net) return; const b = [$('mk'), $('jn')]; b.forEach(x => { x.disabled = true; }); $(code ? 'jn' : 'mk').textContent = code ? 'Đang tìm…' : 'Đang nối…'; const N = net = new Net({ data, leave: gone, path: () => { if (L && view === 'lobby') path(); }, voice: (id, on) => { if (on) toast((L?.foe?.name || 'Bạn của bạn') + ' đã bật mic.'); } });
  try { if (code) await N.join(code); else await N.host(); if (net === N) { L = { host: !code, m: 0, rdy: 0, foe: null, go: null, id: code ? 'host' : null }; go('lobby'); gossip(); } } catch (e) { N.close(); if (net === N) { net = null; toast(e.message); } }
  b.forEach(x => { x.disabled = false; }); $('mk').textContent = 'Tạo phòng'; $('jn').textContent = 'Vào phòng';
}
function path() { const r = net?.rtt.get(L?.id); $('ln').textContent = L.foe ? (net.isDirect(L.id) ? 'Đã nối trực tiếp' : 'Đã nối qua đường vòng') + (r ? `, trễ ${Math.round(r / 2)} ms. ` : '. ') + 'Cả hai bấm Sẵn sàng là đấu.' : L.host ? 'Gửi link hoặc mã cho bạn của bạn, rồi quay lại đây chờ.' : 'Đang chờ chủ phòng…'; }
$('mk').onclick = () => { sfx('ui'); open(); }; $('jn').onclick = () => { const c = $('jc').value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) return toast('Mã phòng gồm 5 chữ hoặc số.'); sfx('ui'); open(c); };
function leave() { net?.close(); net = null; L = null; R = null; mic = false; drawMic(); }
const lobbyView = () => { S = null; R = null; V.clear(); $('hud').hidden = $('end').hidden = true; $('menu').hidden = false; };
function gone(id) { if (!L || (L.host && id !== L.id)) return; toast((L.foe?.name || 'Bạn kia') + ' đã rời phòng.'); L.foe = null; L.go = null; L.rdy = 0; L.id = null; net.roster([]); const h = L.host; if (S && R) lobbyView(); if (!h) { leave(); go('net'); } else go('lobby'); }
function gossip() { if (L && net) net.send({ k: 'me', name: nm(), ch: cfg.me, g: gear(), rdy: L.rdy, m: L.m, eq: L.host ? cfg.eq : undefined, go: L.host ? L.go : null }, L.id || undefined); }
setInterval(gossip, 350);
function data(id, d) {
  if (!L) return; if (L.host && L.id && id !== L.id) { if (d.k === 'me') net.send({ k: 'no' }, id); return; }
  heardAt = performance.now();
  if (d.k === 'no') { toast('Phòng này đã đủ hai người.'); leave(); go('net'); }
  else if (d.k === 'me') {
    const first = !L.foe, f = { name: String(d.name || 'Bạn').slice(0, 12), ch: CHARS[d.ch] ? d.ch : 0, g: clean(d.g), rdy: Number.isInteger(d.rdy) ? d.rdy : 0 }; if (first) { L.id = id; heardAt = performance.now(); net.roster([id]); sfx('go'); if (navigator.vibrate) navigator.vibrate(60); }
    let chg = first || JSON.stringify(f) !== JSON.stringify(L.foe); L.foe = f; if (!L.host && typeof d.eq === 'boolean' && d.eq !== L.eq) { L.eq = d.eq; chg = true; }
    if (!L.host && !d.go && Number.isInteger(d.m) && !S) L.m = d.m;
    const G = d.go; if (!L.host && G && Number.isInteger(G.m) && G.m > L.m && Array.isArray(G.c) && G.c.length === 2 && G.c.every(c => CHARS[c?.c])) { L.m = G.m; return fight(G.c.map(c => ({ c: c.c, g: c.g ? clean(c.g) : null })), G.st ? 1 : 0, 1, G.d === 5 ? 5 : 2, G.s | 0); }
    if (L.host && !building && (!S || S.phase === 'over') && L.rdy > L.m && f.rdy > L.m) { L.m++; L.go = { m: L.m, c: [{ c: cfg.me, g: cfg.eq ? gear() : null }, { c: f.ch, g: cfg.eq ? f.g : null }], st: Math.random() * 2 | 0, s: Math.random() * 1e9 | 0, d: net.isDirect(id) ? 2 : 5 }; gossip(); return fight(L.go.c, L.go.st, 0, L.go.d, L.go.s); }
    if (chg) { if (view === 'lobby') lobby(); if (!$('end').hidden) endNote(); }
  } else R?.recv(d);
}
function fight(c, st, who, D, seed) { L.rdy = 0; const m = L.m; start(c[0], c[1], st, who, seed, () => { if (!L || L.m !== m) return; R = new Roll(S, who, m, d => net?.send(d, L?.id || undefined), D); names = who ? [L.foe?.name || '', nm()] : [nm(), L.foe?.name || '']; bars(); }); }
$('rdy').onclick = () => { sfx('ui'); L.rdy = L.rdy > L.m ? 0 : L.m + 1; lobby(); gossip(); };
$('share').onclick = async () => { const web = /^https?:$/.test(location.protocol) && !/androidplatform/.test(location.host), url = `${web ? location.origin + location.pathname : WEB}#${net.code}`, text = `Solo Ninja Vọng Âm 3D với tao! Mã phòng: ${net.code}`; try { if (navigator.share) return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Đã chép link mời. Dán vào Zalo hoặc Messenger để gửi.'); } catch { toast('Máy không cho chép. Hãy gửi mã phòng: ' + net.code); } };
function drawMic() { for (const i of ['micL', 'mic']) { $(i).textContent = mic ? 'Tắt mic' : 'Bật mic'; $(i).classList.toggle('on', mic); } $('mic').hidden = !net; }
$('micL').onclick = $('mic').onclick = async () => { if (!net) return; const N = net; try { const v = await N.mic(!mic); if (net === N) { mic = v; if (v) setTimeout(() => { if (net === N && mic && L?.foe && !N.isDirect(L.id)) toast('Mạng này chặn tiếng mic. Vẫn đấu được; muốn nói chuyện thì gọi Zalo song song nhé.'); }, 14000); } } catch (e) { mic = false; toast(e.message); } drawMic(); };

// ---------- Trận đấu ----------
const PAD = [['atk', 'Đánh', 0, 0, 84], ['jump', 'Nhảy', 94, 0, 56], ['dash', 'Lướt', 78, 62, 56], ['grd', 'Đỡ', 14, 94, 56], ['s1', '', 160, 0, 60], ['s2', '', 146, 66, 60], ['ult', '', 90, 128, 66], ['bst', 'Hoá thú', 14, 160, 64]];
function start(a, b, st, who, seed, then) {
  document.activeElement?.blur?.(); building = true; S = null; R = null; $('load').className = 'dim'; $('lt').textContent = 'Hai bên đang vào sân'; $('load').hidden = false; $('menu').hidden = $('end').hidden = $('wait').hidden = true; const L0 = L;
  setTimeout(() => { // chờ một nhịp cho màn chờ hiện ra rồi mới dựng nhân vật
    building = false; $('load').hidden = true; if (L0 !== L) { $('menu').hidden = false; return; }
    S = new Sim(a, b, seed); if (globalThis.__T && globalThis.NVA_HP) for (const p of S.p) p.hp = p.max = Math.round(p.max * globalThis.NVA_HP); /* chỉ dùng khi kiểm thử */ me = who; acc = 0; lag = [1, 1]; shownSt = 0; heardAt = performance.now(); bot = new Bot(cfg.lvl); held = {}; V.setStage(st); V.begin(S, me); names = ['', '']; $('hud').hidden = false; $('hud').className = ''; $('mid').textContent = '';
    const n = S.p[me].ch.skills, col = S.p[me].ch.col; $('pad').innerHTML = PAD.map(([k, t, x, y, w]) => `<button data-k="${k}" class="${/^s|ult/.test(k) ? 'sk' : ''}" style="--x:${x}px;--y:${y}px;--w:${w}px;--c:${col}"${k === 'bst' ? ' hidden' : ''}><em></em><span>${t || n[{ s1: 0, s2: 1, ult: 2 }[k]][0]}</span>${k === 'dash' ? `<u>${'<b></b>'.repeat(S.p[me].dm)}</u>` : ''}</button>`).join(''); $('pad').querySelectorAll('button').forEach(bind); bars(); drawMic(); then?.(); if (!cfg.hint) { cfg.hint = true; save(); toast('Nửa trái màn hình để di chuyển, kéo nửa phải để xoay camera. Giữ Đỡ để chặn đòn, Lướt đúng lúc để né.'); } prev = performance.now();
  }, 60);
}
function bars() { const s = i => `<div class="${i ? 'R' : 'L'}" style="--o:${i ? '100%' : '0'}"><div class="hp" id="h${i}"><u></u><i></i></div><div class="gp" id="g${i}"><i></i></div><div class="inf"><span class="nm">${esc(names[i] || S.p[i].ch.name)}</span><span class="pip"></span><span class="pip"></span><div class="mt" id="m${i}"><i></i></div><span class="sta"></span></div><div class="ps">${S.p[i].gear ? S.p[i].gear.map((_, j) => { const it = item(S.p[i].gear, j); return `<span data-p="${it.p[0]}" style="--c:${it.col}">${it.p[1]}</span>`; }).join('') : ''}</div></div>`; $('bars').innerHTML = s(0) + '<div id="clk" class="big"></div>' + s(1); }
$('go').onclick = () => { sfx('ui'); start({ c: cfg.me, g: cfg.eq ? gear() : null }, { c: cfg.foe, g: cfg.eq ? botG : null }, cfg.stage, 0, Math.random() * 1e9 | 0); };
const home = () => { lobbyView(); if (L) leave(); go('main'); };
$('again').onclick = () => { sfx('ui'); if (!L) return $('go').click(); L.rdy = L.m + 1; gossip(); endNote(); }; $('quit').onclick = home; $('home').onclick = () => { if (!L) return home(); lobbyView(); go('lobby'); };
function endNote() { if (!L) { $('again').textContent = 'Đấu lại'; $('again').disabled = false; return; } const on = L.rdy > L.m; $('again').textContent = on ? 'Đang chờ bạn kia' : 'Đấu lại'; $('again').disabled = on; if (L.foe?.rdy > L.m) $('ep').textContent = L.foe.name + ' muốn đấu lại!'; }
const tap = k => { if (k !== 'grd') IN.n = { ...IN.n, [k]: IN.n[k] + 1 }; };
function bind(b) { const k = b.dataset.k, up = () => { held[k] = 0; b.classList.remove('dn'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } held[k] = 1; b.classList.add('dn'); tap(k); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault()); }
{ const z = $('zone'), n = $('joy').firstElementChild; let cam = null; const mv = e => { const q = pt(e), dx = q.x - joy.ox, dy = q.y - joy.oy, d = Math.hypot(dx, dy), k = d > 52 ? 52 / d : 1; n.style.transform = `translate(${dx * k}px,${dy * k}px)`; const m = d < 9 ? 0 : Math.min(1, (d - 4) / 34); joy.x = d ? dx / d * m : 0; joy.y = d ? -dy / d * m : 0; };
  const up = e => { if (e.pointerId === joy.id) { joy = { id: null, x: 0, y: 0 }; n.style.transform = $('joy').style.cssText = ''; } if (cam && e.pointerId === cam.id) cam = null; };
  z.addEventListener('pointerdown', e => { const q = pt(e), left = q.x < W * .5 && e.pointerType !== 'mouse'; if (left && joy.id === null) { joy = { id: e.pointerId, x: 0, y: 0, ox: q.x, oy: q.y }; $('joy').style.cssText = `left:${q.x}px;top:${q.y}px;bottom:auto`; } else if (!cam) cam = { id: e.pointerId, x: q.x }; else return; z.setPointerCapture(e.pointerId); });
  z.addEventListener('pointermove', e => { if (e.pointerId === joy.id) mv(e); else if (cam?.id === e.pointerId) { const q = pt(e).x; V.turn((cam.x - q) * .0075); cam.x = q; } }); z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up); }
const MAP = { KeyJ: 'atk', KeyK: 's1', KeyL: 's2', KeyI: 'ult', KeyU: 'bst', Space: 'jump', ShiftLeft: 'dash', ShiftRight: 'dash' };
addEventListener('keydown', e => { if (!S) return; if (MAP[e.code] || /^Arrow/.test(e.code)) e.preventDefault(); if (MAP[e.code] && !e.repeat) tap(MAP[e.code]); key[e.code] = 1; }); addEventListener('keyup', e => { key[e.code] = 0; }); addEventListener('blur', () => { for (const k in key) key[k] = 0; held = {}; });
addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true); addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 250)); addEventListener('focusout', () => setTimeout(layout, 300)); $('menu').addEventListener('click', e => { if (e.target.closest('button')) full(); }); layout(); addEventListener('visibilitychange', () => { prev = performance.now(); });
// Hướng cần gạt tính theo camera, đổi ra hướng trên sân rồi làm tròn 1/8 để gửi qua mạng
function read() { let x = joy.x + (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0), y = joy.y + (key.KeyW || key.ArrowUp ? 1 : 0) - (key.KeyS || key.ArrowDown ? 1 : 0); const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const a = V.view || 0, s = Math.sin(a), c = Math.cos(a); IN.x = Math.round((s * y - c * x) * 8) / 8; IN.z = Math.round((c * y + s * x) * 8) / 8; IN.guard = held.grd || key.KeyE ? 1 : 0; IN.atk = held.atk || key.KeyJ ? 1 : 0; }
const mid = (t, d) => { $('mid').textContent = t; midT = d; }, armed = p => p && p.gear && p.gear[0] > 0, buzz = t => navigator.vibrate?.(t);
function events(ev) { for (const e of ev) { V.event(e, S); const w = armed(S.p[e.s ?? e.p]); switch (e.k) { case 'act': sfx(e.id === 'dash' || e.id === 'trien2' ? 'dash' : /^([aj]\d|pt)$/.test(e.id) ? (w ? 'slash' : 'swing') : 'cast'); break; case 'hit': sfx(e.big ? 'heavy' : w ? 'cut' : 'hit'); if (e.big && w) sfx('cut'); if (e.p === me) buzz(e.big ? 40 : 15); break; case 'block': sfx(w ? 'clang' : 'guard'); break; case 'perfect': case 'parry': sfx('clang'); buzz(25); break; case 'proc': if (/ward|steady|iron/.test(e.id)) sfx('clang'); else if (/shadow|luck|combo/.test(e.id)) sfx('dash'); else if (e.id === 'daze') sfx('heavy'); break; case 'immune': sfx('clang'); break; case 'god': sfx('beast'); if (e.p === me) { mid('Bất tử!', 1); buzz(90); } break; case 'break': case 'wall': sfx('boom'); break; case 'beat': sfx('heal'); break; case 'thunder': case 'gong': sfx('boom'); break; case 'splash': case 'rain': sfx('water'); break; case 'blaze': case 'boom': sfx('fire'); break; case 'puff': case 'swarm': case 'blink': sfx('puff'); break; case 'land': sfx(e.big ? 'heavy' : 'step', .5); break; case 'jump': sfx('swing'); break; case 'beast': sfx('beast'); buzz(120); break; case 'ult': sfx('ult'); break; case 'ko': sfx('kill'); mid('Hạ gục!', 1.8); buzz(80); break; case 'time': mid('Hết giờ!', 1.6); break; case 'round': mid('Hiệp ' + e.n, 1.6); break; case 'go': sfx('go'); mid('Đánh!', .7); break; } } ev.length = 0; }
function finish() { const a = S.p[me], b = S.p[1 - me], w = a.wins >= b.wins ? a : b, win = a.wins > b.wins; sfx('over'); $('eh').textContent = win ? 'Bạn thắng!' : a.wins < b.wins ? (names[1 - me] || b.ch.name) + ' thắng' : 'Hoà nhau'; $('ep').textContent = `“${w.ch.line}”`; if (!R) botG = rndGear(); $('home').textContent = L ? 'Đổi ninja, trang bị' : 'Về sảnh'; endNote(); $('hud').className = 'fin'; $('end').hidden = false; }
// Nội tại: 'off' là đang hồi hoặc đã dùng, 'hot' là đang có tác dụng
const pasState = (p, k) => ({ ward: p.wT > 0 && 'off', daze: p.dzT > 0 && 'off', steady: p.stT > 0 && 'off', undying: p.god > 0 && p.saved ? 'hot' : p.saved && 'off', kim: p.god > 0 && p.kimU ? 'hot' : p.kimU && 'off', iron: p.sp > 0 ? 'hot' : p.ironU && 'off', shadow: p.nx && 'hot', regen: p.calm > 3 && p.hp < p.max && 'hot', fang: p.hp < p.max * .35 && 'hot' }[k] || '');
function hud(dt) {
  S.p.forEach((p, i) => { const h = p.hp / p.max, e = $('h' + i); if (p.stun <= 0 || h > lag[i]) lag[i] += (h - lag[i]) * Math.min(1, dt * 6); e.children[1].style.transform = `scaleX(${h})`; e.children[0].style.transform = `scaleX(${Math.max(h, lag[i])})`; e.classList.toggle('low', h < AWAKE); $('g' + i).firstChild.style.transform = `scaleX(${Math.max(0, p.gp / 100)})`; const m = $('m' + i); m.firstChild.style.transform = `scaleX(${p.meter / 100})`; m.classList.toggle('full', p.meter >= 100); e.parentNode.querySelector('.sta').textContent = p.god > 0 ? 'Bất tử ' + p.god.toFixed(1).replace('.', ',') : p.sp > 0 ? 'Khiên ' + Math.ceil(p.sp) : ''; e.parentNode.querySelectorAll('.ps span').forEach(x => { const c = pasState(p, x.dataset.p); if (x.className !== c) x.className = c; }); [...e.parentNode.querySelectorAll('.pip')].forEach((x, k) => x.classList.toggle('on', p.wins > k)); const c = $('c' + i), t = p.combo > 1 ? p.combo + '' : ''; if (c.dataset.v !== t + p.comboDmg) { c.dataset.v = t + p.comboDmg; c.innerHTML = t ? `${t} đòn<small>${p.comboDmg} sát thương</small>` : ''; } });
  $('clk').textContent = Math.max(0, Math.ceil(S.left)); const p = S.p[me], cd = 1 - Math.min(.4, p.st.cdr / 100); for (const b of $('pad').children) { const k = b.dataset.k, v = k === 's1' ? (p.ch.id === 'khang' && p.mirror ? 0 : p.cd1 / p.ch.cd[0] / cd) : k === 's2' ? p.cd2 / p.ch.cd[1] / cd : k === 'ult' ? 1 - p.meter / 100 : k === 'grd' ? 1 - Math.max(0, p.gp) / 100 : 0; b.firstChild.style.setProperty('--p', v.toFixed(2)); if (k === 'ult') b.classList.toggle('rdy', p.meter >= 100); if (k === 'dash') [...b.lastChild.children].forEach((x, i) => x.classList.toggle('on', p.dashes > i)); if (k === 'bst') b.hidden = !!p.used || p.hp <= 0 || p.hp > p.max * AWAKE || S.phase !== 'fight'; } if (midT > 0 && (midT -= dt) <= 0) $('mid').textContent = '';
}
let gateT = 0;
function pump(dt) { // tính trận; tách khỏi phần vẽ
  read(); acc = Math.min(.2, acc + dt); let ok = true;
  while (acc >= STEP) { acc -= STEP; if (R) ok = R.tick(IN); else { S.p[0].in = IN; S.p[1].in = bot.think(S, S.p[1], STEP); S.step(); } }
  events(R ? R.out : S.ev); if (S.phase === 'over') { if ((shownSt += dt) > 1 && $('end').hidden) finish(); } else shownSt = 0;
  if (R) { const q = performance.now() - heardAt, w = (!ok && R.wait > 24) || q > 1500; gateT = w ? gateT + dt : 0; $('wait').hidden = !w || S.phase === 'over'; if (w) $('wait').textContent = `Đang chờ ${names[1 - me]}…`; if (q > 20000 && !document.hidden) gone(L.id); }
}
function shown() { const m = { c: cfg.me, g: gear() }; if (view === 'lobby' && L?.foe) return [m, { c: L.foe.ch, g: L.foe.g, alt: L.foe.ch === cfg.me ? 1 : 0 }]; if (view === 'bot') return [cfg.eq ? m : { ...m, g: null }, { c: cfg.foe, g: cfg.eq ? botG : null, alt: cfg.foe === cfg.me ? 1 : 0 }]; return [m]; }
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(.001, (t - prev) / 1000)); prev = t; if (building) return; if (!S) return V.menu(shown(), dt, free, spin); pump(dt); if (S) { V.frame(S, dt); hud(dt); } }

(async () => {
  try { V = new View($('c')); } catch { $('lt').textContent = 'Máy này không mở được đồ hoạ 3D. Hãy cập nhật trình duyệt rồi thử lại.'; return; }
  for (let i = 0; ; i++) { try { await load(globalThis.NVA_DATA || 'data.bin', p => { $('lb').style.width = p * 85 + '%'; }); break; } catch { if (i > 2) { $('lt').innerHTML = 'Mạng yếu nên chưa tải xong. <button class="go s" onclick="location.reload()">Tải lại</button>'; return; } await new Promise(r => setTimeout(r, 900)); } }
  $('lt').textContent = 'Đang dựng nhân vật'; V.setStage(0); await Promise.all(wait); $('lb').style.width = '100%'; V.layer = $('nums'); layout(); await new Promise(r => setTimeout(r, 30));
  if (globalThis.__T) globalThis.__T = { get S() { return S; }, V, IN, tap, held, cfg, menu, get bot() { return bot; }, get R() { return R; }, get net() { return net; }, get L() { return L; } };
  setAudio({ sfx: cfg.snd, music: cfg.snd }); $('menu').hidden = false; go('main'); prev = performance.now(); requestAnimationFrame(loop); requestAnimationFrame(() => requestAnimationFrame(() => { $('load').hidden = true; })); const h = location.hash.slice(1).toUpperCase(); if (/^[A-Z0-9]{5}$/.test(h)) { $('jc').value = h; go('net'); open(h); }
})();
