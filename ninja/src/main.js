import { CHARS, STEP, AWAKE } from './data.js'; import { Sim, Bot, input } from './sim.js'; import { View } from './view.js'; import { unlock, sfx, setAudio } from './audio.js'; import { Roll } from './roll.js'; import { Net } from './net.js';
const $ = i => document.getElementById(i), V = new View($('c')), IN = input(), key = {}, WEB = 'https://raw.githack.com/trienkhoaluan-debug/TRIEN-RUTO/main/docs/ninja/index.html';
let S = null, bot, R = null, me = 0, acc = 0, prev = performance.now(), lag = [1, 1], midT = 0, joy = { id: null, x: 0, y: 0 }, held = {}, view = 'main', names = ['', ''], heardAt = 0, shownSt = 0;
let net = null, L = null, mic = false; // L: phòng { host, m, rdy, foe: {name, ch, rdy} | null, go }
const cfg = Object.assign({ me: 0, foe: 1, lvl: 1, name: '', snd: true }, (() => { try { return JSON.parse(localStorage.getItem('ninjava') || '{}'); } catch { return {}; } })()); for (const k of ['me', 'foe']) if (!CHARS[cfg[k]]) cfg[k] = k === 'me' ? 0 : 1; cfg.lvl = [0, 1, 2].includes(cfg.lvl) ? cfg.lvl : 1; cfg.name = String(cfg.name || '').slice(0, 12);
const save = () => { try { localStorage.setItem('ninjava', JSON.stringify(cfg)); } catch { /* chế độ riêng tư */ } }, esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), nm = () => cfg.name || (L && !L.host ? 'Khách' : 'Chủ phòng');
let toT; const toast = t => { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(toT); toT = setTimeout(() => { $('toast').hidden = true; }, t.length > 60 ? 7000 : 3800); };

// ---------- Menu ----------
function go(v) { view = v; document.querySelectorAll('#side [data-v]').forEach(e => { e.hidden = !e.dataset.v.split(' ').includes(v); }); menu(); }
function menu() {
  const c = CHARS[cfg.me]; $('pick').innerHTML = CHARS.map((c, i) => `<button data-i="${i}" style="--c:${c.col}" aria-pressed="${i === cfg.me}">${c.name}</button>`).join('');
  $('who').innerHTML = `<b class="big">${c.name}</b><p>${c.role}</p><ul>${c.skills.map(s => `<li><b>${s[0]}:</b> ${s[1]}</li>`).join('')}</ul>`;
  $('foe').innerHTML = CHARS.map((c, i) => `<button data-i="${i}" aria-pressed="${i === cfg.foe}">${c.name}</button>`).join(''); $('lvl').innerHTML = ['Dễ', 'Vừa', 'Khó'].map((n, i) => `<button data-i="${i}" aria-pressed="${i === cfg.lvl}">${n}</button>`).join('');
  $('snd').textContent = cfg.snd ? 'Tắt tiếng' : 'Bật tiếng'; if (L) lobby();
}
function lobby() {
  const f = L.foe, on = L.rdy > L.m; $('code').textContent = net.code; path();
  $('vs').innerHTML = `<div class="${on ? 'ok' : ''}"><b>${esc(nm())} (bạn)</b>${CHARS[cfg.me].name}${on ? ', sẵn sàng' : ''}</div><div class="${f && f.rdy > L.m ? 'ok' : ''}"><b>${f ? esc(f.name) : 'Chưa có ai'}</b>${f ? CHARS[f.ch].name + (f.rdy > L.m ? ', sẵn sàng' : '') : 'đang chờ vào phòng'}</div>`;
  $('rdy').disabled = !f; $('rdy').textContent = on ? 'Đang chờ bạn kia' : 'Sẵn sàng'; $('rdy').classList.toggle('on', on); drawMic();
}
for (const [id, k] of [['pick', 'me'], ['foe', 'foe'], ['lvl', 'lvl']]) $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; cfg[k] = +b.dataset.i; if (L) L.rdy = 0; save(); sfx('ui'); menu(); gossip(); };
$('snd').onclick = () => { cfg.snd = !cfg.snd; setAudio({ sfx: cfg.snd, music: cfg.snd }); save(); menu(); };
$('toBot').onclick = () => { sfx('ui'); go('bot'); }; $('toNet').onclick = () => { sfx('ui'); go('net'); }; $('back').onclick = () => { sfx('ui'); if (net) leave(); go('main'); };
for (const n of ['name', 'name2']) { $(n).value = cfg.name; $(n).oninput = e => { cfg.name = e.target.value.trim().slice(0, 12); $(n === 'name' ? 'name2' : 'name').value = cfg.name; save(); if (L) { lobby(); gossip(); } }; }

// ---------- Chơi mạng ----------
async function open(code) {
  if (net) return; const b = [$('mk'), $('jn')]; b.forEach(x => { x.disabled = true; }); $(code ? 'jn' : 'mk').textContent = code ? 'Đang tìm…' : 'Đang nối…'; const N = net = new Net({ data, leave: gone, path: () => { if (L && view === 'lobby') path(); }, voice: (id, on) => { if (on) toast((L?.foe?.name || 'Bạn của bạn') + ' đã bật mic.'); } });
  try { if (code) await N.join(code); else await N.host(); if (net === N) { L = { host: !code, m: 0, rdy: 0, foe: null, go: null, id: code ? 'host' : null }; go('lobby'); gossip(); } } catch (e) { N.close(); if (net === N) { net = null; toast(e.message); } }
  b.forEach(x => { x.disabled = false; }); $('mk').textContent = 'Tạo phòng'; $('jn').textContent = 'Vào phòng';
}
function path() { const r = net?.rtt.get(L?.id); $('ln').textContent = L.foe ? (net.isDirect(L.id) ? 'Đã nối trực tiếp' : 'Đã nối qua đường vòng') + (r ? `, trễ ${Math.round(r / 2)} ms. ` : '. ') + 'Cả hai bấm Sẵn sàng là đấu.' : L.host ? 'Gửi link hoặc mã cho bạn của bạn, rồi quay lại đây chờ.' : 'Đang chờ chủ phòng…'; }
$('mk').onclick = () => { sfx('ui'); open(); }; $('jn').onclick = () => { const c = $('jc').value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) return toast('Mã phòng gồm 5 chữ hoặc số.'); sfx('ui'); open(c); };
function leave() { net?.close(); net = null; L = null; R = null; mic = false; drawMic(); }
function gone(id) { if (!L || (L.host && id !== L.id)) return; toast((L.foe?.name || 'Bạn kia') + ' đã rời phòng.'); L.foe = null; L.go = null; L.rdy = 0; L.id = null; net.roster([]); const h = L.host; if (S && R) { S = null; R = null; $('hud').hidden = $('end').hidden = true; $('menu').hidden = false; } if (!h) { leave(); go('net'); } else go('lobby'); }
function gossip() { if (L && net) net.send({ k: 'me', name: nm(), ch: cfg.me, rdy: L.rdy, m: L.m, go: L.host ? L.go : null }, L.id || undefined); }
setInterval(gossip, 350);
function data(id, d) {
  if (!L) return; if (L.host && L.id && id !== L.id) { if (d.k === 'me') net.send({ k: 'no' }, id); return; }
  heardAt = performance.now();
  if (d.k === 'no') { toast('Phòng này đã đủ hai người.'); leave(); go('net'); }
  else if (d.k === 'me') {
    const first = !L.foe, f = { name: String(d.name || 'Bạn').slice(0, 12), ch: CHARS[d.ch] ? d.ch : 0, rdy: Number.isInteger(d.rdy) ? d.rdy : 0 }; if (first) { L.id = id; heardAt = performance.now(); net.roster([id]); sfx('go'); if (navigator.vibrate) navigator.vibrate(60); }
    const chg = first || JSON.stringify(f) !== JSON.stringify(L.foe); L.foe = f;
    if (!L.host && !d.go && Number.isInteger(d.m) && !S) L.m = d.m;
    if (!L.host && d.go && Number.isInteger(d.go.m) && d.go.m > L.m && Array.isArray(d.go.c) && d.go.c.every(c => CHARS[c])) { L.m = d.go.m; return fight(d.go.c, d.go.st ? 1 : 0, 1, d.go.d === 5 ? 5 : 2); }
    if (L.host && (!S || S.phase === 'over') && L.rdy > L.m && f.rdy > L.m) { L.m++; L.go = { m: L.m, c: [cfg.me, f.ch], st: Math.random() * 2 | 0, d: net.isDirect(id) ? 2 : 5 }; gossip(); return fight(L.go.c, L.go.st, 0, L.go.d); }
    if (chg) { if (view === 'lobby') lobby(); if (!$('end').hidden) endNote(); }
  } else R?.recv(d);
}
function fight(c, st, who, D) { L.rdy = 0; start(c[0], c[1], st, who); R = new Roll(S, who, L.m, d => net?.send(d, L?.id || undefined), D); names = who ? [L.foe.name, nm()] : [nm(), L.foe.name]; bars(); }
$('rdy').onclick = () => { sfx('ui'); L.rdy = L.rdy > L.m ? 0 : L.m + 1; lobby(); gossip(); };
$('share').onclick = async () => { const web = /^https?:$/.test(location.protocol) && !/androidplatform/.test(location.host), url = `${web ? location.origin + location.pathname : WEB}#${net.code}`, text = `Solo Ninja Vọng Âm với tao! Mã phòng: ${net.code}`; try { if (navigator.share) return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Đã chép link mời. Dán vào Zalo hoặc Messenger để gửi.'); } catch { toast('Máy không cho chép. Hãy gửi mã phòng: ' + net.code); } };
function drawMic() { for (const i of ['micL', 'mic']) { $(i).textContent = mic ? 'Tắt mic' : 'Bật mic'; $(i).classList.toggle('on', mic); } $('mic').hidden = !net; }
$('micL').onclick = $('mic').onclick = async () => { if (!net) return; const N = net; try { const v = await N.mic(!mic); if (net === N) { mic = v; if (v) setTimeout(() => { if (net === N && mic && L?.foe && !N.isDirect(L.id)) toast('Mạng này chặn tiếng mic. Vẫn đấu được; muốn nói chuyện thì gọi Zalo song song nhé.'); }, 14000); } } catch (e) { mic = false; toast(e.message); } drawMic(); };

// ---------- Trận đấu ----------
function start(a, b, st, who) { document.activeElement?.blur?.(); S = new Sim(a, b); S.p[1].alt = a === b ? 1 : 0; R = null; me = who; acc = 0; lag = [1, 1]; shownSt = 0; heardAt = performance.now(); bot = new Bot(cfg.lvl); V.stage(st); V.fx = []; V.pose = [null, null]; $('menu').hidden = $('end').hidden = $('wait').hidden = true; $('hud').hidden = false; $('mid').textContent = ''; names = ['', ''];
  const n = S.p[me].ch.skills; $('pad').innerHTML = [['atk', 'Đánh'], ['jump', 'Nhảy'], ['dash', 'Lướt'], ['s1', n[0][0]], ['s2', n[1][0]], ['ult', n[2][0]], ['bst', 'Hoá thú']].map(([k, t]) => `<button data-k="${k}"${k === 'bst' ? ' hidden' : ''}><em></em><span>${t}</span></button>`).join(''); $('pad').querySelectorAll('button').forEach(bind); bars(); drawMic(); }
function bars() { const s = i => `<div class="${i ? 'R' : 'L'}" style="--o:${i ? '100%' : '0'}"><div class="hp" id="h${i}"><u></u><i></i></div><div class="inf"><span class="nm">${esc(names[i] || S.p[i].ch.name)}</span><span class="pip"></span><span class="pip"></span><div class="mt" id="m${i}"><i></i></div></div></div>`; $('bars').innerHTML = s(0) + '<div id="clk" class="big"></div>' + s(1); }
$('go').onclick = () => { sfx('ui'); start(cfg.me, cfg.foe, Math.random() * 2 | 0, 0); };
const home = () => { S = null; R = null; $('hud').hidden = $('end').hidden = true; $('menu').hidden = false; if (L) leave(); go('main'); };
$('again').onclick = () => { sfx('ui'); if (!L) return $('go').click(); L.rdy = L.m + 1; gossip(); endNote(); }; $('quit').onclick = home;
$('home').onclick = () => { if (!L) return home(); S = null; R = null; $('hud').hidden = $('end').hidden = true; $('menu').hidden = false; go('lobby'); };
function endNote() { if (!L) { $('again').textContent = 'Đấu lại'; $('again').disabled = false; return; } const on = L.rdy > L.m; $('again').textContent = on ? 'Đang chờ bạn kia' : 'Đấu lại'; $('again').disabled = on; if (L.foe?.rdy > L.m) $('ep').textContent = L.foe.name + ' muốn đấu lại!'; }
const tap = k => { IN.n = { ...IN.n, [k]: IN.n[k] + 1 }; };
function bind(b) { const k = b.dataset.k, up = () => { held[k] = 0; b.classList.remove('dn'); }; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* bỏ qua */ } held[k] = 1; b.classList.add('dn'); tap(k); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault()); }
{ const z = $('zone'), n = $('joy').firstElementChild, mv = e => { const dx = e.clientX - joy.ox, dy = e.clientY - joy.oy, d = Math.hypot(dx, dy), k = d > 50 ? 50 / d : 1; n.style.transform = `translate(${dx * k}px,${dy * k}px)`; const u = joy.y; joy.x = Math.abs(dx) > 11 ? Math.max(-1, Math.min(1, dx / 34)) : 0; joy.y = dy > 26 && dy > Math.abs(dx) * .8 ? 1 : dy < -32 && -dy > Math.abs(dx) * .9 ? -1 : 0; if (joy.y === -1 && u !== -1) tap('jump'); }, up = e => { if (e.pointerId === joy.id) { joy = { id: null, x: 0, y: 0 }; n.style.transform = $('joy').style.cssText = ''; } };
  z.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || joy.id !== null) return; z.setPointerCapture(e.pointerId); joy = { id: e.pointerId, x: 0, y: 0, ox: e.clientX, oy: e.clientY }; $('joy').style.cssText = `left:${e.clientX}px;top:${e.clientY}px;bottom:auto`; }); z.addEventListener('pointermove', e => { if (e.pointerId === joy.id) mv(e); }); z.addEventListener('pointerup', up); z.addEventListener('pointercancel', up); }
const MAP = { KeyJ: 'atk', KeyK: 's1', KeyL: 's2', KeyI: 'ult', KeyU: 'bst', Space: 'dash', KeyW: 'jump', ArrowUp: 'jump' };
addEventListener('keydown', e => { if (!S) return; if (MAP[e.code] || /^Arrow/.test(e.code)) e.preventDefault(); if (MAP[e.code] && !e.repeat) tap(MAP[e.code]); key[e.code] = 1; }); addEventListener('keyup', e => { key[e.code] = 0; }); addEventListener('blur', () => { for (const k in key) key[k] = 0; held = {}; });
addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true); addEventListener('resize', () => V.resize()); addEventListener('visibilitychange', () => { prev = performance.now(); });
function read() { IN.x = Math.max(-1, Math.min(1, joy.x + (key.KeyD || key.ArrowRight ? 1 : 0) - (key.KeyA || key.ArrowLeft ? 1 : 0))); IN.down = joy.y === 1 || key.KeyS || key.ArrowDown ? 1 : 0; IN.up = held.jump || joy.y === -1 || key.KeyW || key.ArrowUp ? 1 : 0; IN.atk = held.atk || key.KeyJ ? 1 : 0; }
const mid = (t, d) => { $('mid').textContent = t; midT = d; };
function events(ev) { for (const e of ev) { V.event(e, S); switch (e.k) { case 'act': sfx(e.id === 'dash' || e.id === 'trien2' ? 'dash' : /^([aj]\d|pt)$/.test(e.id) ? 'swing' : 'cast'); break; case 'hit': sfx(e.big ? 'heavy' : 'hit'); if (e.p === me && e.big) navigator.vibrate?.(25); break; case 'block': sfx('swing'); break; case 'parry': case 'beat': sfx('heal'); break; case 'thunder': case 'gong': case 'belldrop': sfx('boom'); break; case 'splash': case 'rain': sfx('water'); break; case 'blaze': sfx('fire'); break; case 'puff': case 'swarm': sfx('puff'); break; case 'beast': sfx('beast'); navigator.vibrate?.(120); break; case 'ult': sfx('ult'); break; case 'ko': sfx('kill'); mid('Hạ gục!', 1.8); navigator.vibrate?.(80); break; case 'time': mid('Hết giờ!', 1.6); break; case 'round': mid('Hiệp ' + e.n, 1.6); break; case 'go': sfx('go'); mid('Đánh!', .7); break; } } ev.length = 0; }
function finish() { const a = S.p[me], b = S.p[1 - me], w = a.wins >= b.wins ? a : b; sfx('over'); $('eh').textContent = a.wins > b.wins ? 'Bạn thắng!' : a.wins < b.wins ? (names[1 - me] || b.ch.name) + ' thắng' : 'Hoà nhau'; $('ep').textContent = `“${w.ch.line}”`; $('home').textContent = L ? 'Đổi ninja' : 'Chọn ninja'; endNote(); $('end').hidden = false; }
function hud(dt) { S.p.forEach((p, i) => { const h = p.hp / p.ch.hp, e = $('h' + i); if (p.stun <= 0 || h > lag[i]) lag[i] += (h - lag[i]) * Math.min(1, dt * 6); e.children[1].style.transform = `scaleX(${h})`; e.children[0].style.transform = `scaleX(${Math.max(h, lag[i])})`; e.classList.toggle('low', h < AWAKE); const m = $('m' + i); m.firstChild.style.transform = `scaleX(${p.meter / 100})`; m.classList.toggle('full', p.meter >= 100); [...e.parentNode.querySelectorAll('.pip')].forEach((x, k) => x.classList.toggle('on', p.wins > k)); const c = $('c' + i), t = p.combo > 1 ? p.combo + '' : ''; if (c.dataset.v !== t + p.comboDmg) { c.dataset.v = t + p.comboDmg; c.innerHTML = t ? `${t} đòn<small>${p.comboDmg} sát thương</small>` : ''; } }); $('clk').textContent = Math.max(0, Math.ceil(S.left)); const p = S.p[me]; for (const b of $('pad').children) { const k = b.dataset.k, v = k === 's1' ? (p.ch.id === 'khang' && p.mirror ? 0 : p.cd1 / p.ch.cd[0]) : k === 's2' ? p.cd2 / p.ch.cd[1] : k === 'ult' ? 1 - p.meter / 100 : 0; b.firstChild.style.setProperty('--p', v.toFixed(2)); if (k === 'ult') b.classList.toggle('rdy', p.meter >= 100); if (k === 'bst') b.hidden = !!p.used || p.hp <= 0 || p.hp > p.ch.hp * AWAKE || S.phase !== 'fight'; } if (midT > 0 && (midT -= dt) <= 0) $('mid').textContent = ''; }
let gateT = 0;
function pump(dt) { // tính trận; tách khỏi phần vẽ
  read(); acc = Math.min(.2, acc + dt); let ok = true;
  while (acc >= STEP) { acc -= STEP; if (R) ok = R.tick(IN); else { S.p[0].in = IN; S.p[1].in = bot.think(S, S.p[1], STEP); S.step(); } }
  events(R ? R.out : S.ev); if (S.phase === 'over') { if ((shownSt += dt) > 1 && $('end').hidden) finish(); } else shownSt = 0;
  if (R) { const q = performance.now() - heardAt, w = (!ok && R.wait > 24) || q > 1500; gateT = w ? gateT + dt : 0; $('wait').hidden = !w || S.phase === 'over'; if (w) $('wait').textContent = `Đang chờ ${names[1 - me]}…`; if (q > 20000 && !document.hidden) gone(L.id); }
}
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(.001, (t - prev) / 1000)); prev = t; if (!S) return V.menu(cfg.me, L ? L.foe?.ch ?? cfg.me : cfg.foe, dt, L?.foe ? L.foe.ch === cfg.me : !L && cfg.foe === cfg.me, !!L && !L.foe); pump(dt); if (S) { V.frame(S, dt); hud(dt); } }
if (globalThis.__T) globalThis.__T = { get S() { return S; }, V, tap, get bot() { return bot; }, get R() { return R; }, get net() { return net; }, get L() { return L; } };
if (globalThis.NVA_OFFLINE) $('toNet').hidden = true; setAudio({ sfx: cfg.snd, music: cfg.snd }); go('main'); const h = location.hash.slice(1).toUpperCase(); if (/^[A-Z0-9]{5}$/.test(h) && !globalThis.NVA_OFFLINE) { $('jc').value = h; go('net'); open(h); } requestAnimationFrame(loop);
