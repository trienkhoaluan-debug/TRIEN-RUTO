import { FIGHTERS, RULES, BOT_NAMES, actDef } from './data.js';
import { Sim, STEP, cleanInput, collide } from './sim.js';
import { Bot } from './bot.js'; import { View } from './render.js'; import { Input } from './input.js'; import { Net } from './net.js';
import { unlock, setAudio, sfx } from './audio.js';

const $ = i => document.getElementById(i), COL = ['#ffd24a', '#ff6a55', '#5cc8ff', '#9be36b'], TCOL = ['#5cc8ff', '#ff6a55'];
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const IC = {
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'), mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'), moff: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M4 4l16 16"/>'),
  0: svg('<path d="M5 19L18 6M14 5l5-1-1 5M5 15l4 4"/>'), 4: svg('<path d="M4 7l5 5-5 5M11 7l5 5-5 5M20 7v10"/>'),
  s: [[svg('<path d="M12 21V8M12 8c-3-1-3-4 0-6 3 2 3 5 0 6M12 21L5 10M12 21l7-11M5 10c-2-2-1-4 0-5 2 1 2 4 0 5M19 10c2-2 1-4 0-5-2 1-2 4 0 5"/>'), svg('<path d="M3 8h11a3 3 0 10-3-3M3 13h15a3 3 0 11-3 3M3 18h7"/>'), svg('<path d="M4 5h16M6 9h12M8 13h9M10 17h5M12 21h1"/>')],
    [svg('<path d="M12 3v9M8 9l4 4 4-4M3 17l4-2 2 3 3-3 3 3 2-3 4 2"/>'), svg('<path d="M3 5c0 6 3 7 6 8M21 5c0 6-3 7-6 8M9 11h6v6l-3 4-3-4z"/>'), svg('<path d="M2 20h20M5 20l3-9 3 9M11 20l3-15 3 15M17 20l2-6 2 6"/>')],
    [svg('<path d="M12 2c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11M9 14a3 3 0 003 3"/>'), svg('<circle cx="12" cy="12" r="9"/><path d="M7 11a5 5 0 014-4"/>'), svg('<path d="M2 18c4 0 4-12 11-12 5 0 6 6 2 6-2 0-2-2-1-3M2 21h20"/>')],
    [svg('<path d="M12 2c1 5 6 6 6 12a6 6 0 01-12 0c0-3 2-4 3-6 1 2 2 2 3 3 1-3 0-6 0-9"/>'), svg('<path d="M4 18c2-9 9-12 15-10M15 4l4 4-5 3M4 13v5h5"/>'), svg('<path d="M6 3c0 8-1 13-3 18M12 3c0 8-1 13-3 18M18 3c0 8-1 13-3 18"/>')]],
};
const load = () => { try { return JSON.parse(localStorage.getItem('mnd') || '{}'); } catch { return {}; } };
const cfg = Object.assign({ name: '', fi: 0, mode: 'ffa', lvl: 1, q: 'auto', mus: 1, snd: 1 }, load());
if (!FIGHTERS[cfg.fi]) cfg.fi = 0;
const save = () => { try { localStorage.setItem('mnd', JSON.stringify(cfg)); } catch { /* chế độ riêng tư */ } };
let toastT; const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; }, 4200); };

const view = new View($('c'));
$('pad').innerHTML = [0, 1, 2, 3, 4].map(k => `<button data-k="${k}" aria-label="${['Đánh', 'Chiêu 1', 'Chiêu 2', 'Tuyệt kỹ', 'Lướt'][k]}"></button>`).join('');
const input = new Input($('hud'));
let net = null, room = null, G = null, menuP = null, mic = false;
const WEB = 'https://raw.githack.com/trienkhoaluan-debug/TRIEN-RUTO/main/docs/index.html'; // link web gửi kèm lời mời từ app Android
const myId = () => net?.id || 'me';
const name = () => (cfg.name || 'Bạn').slice(0, 12);

// ---------- Menu ----------
function seg(id, key, fn) { const el = $(id), up = () => el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(cfg[key]) === b.dataset.v)); el.onclick = e => { const v = e.target.dataset?.v; if (v === undefined) return; cfg[key] = typeof cfg[key] === 'number' ? +v : v; save(); up(); sfx('ui'); fn?.(); }; up(); fn?.(); }
function drawMenu() {
  const f = FIGHTERS[cfg.fi]; $('who').style.setProperty('--fc', f.css);
  $('who').innerHTML = `<div class="big">${f.name}</div><p>${f.role}</p><ul>${f.skills.map((s, i) => `<li>${IC.s[cfg.fi][i]}<span><b>${s}</b>: ${f.desc[i]}</span></li>`).join('')}</ul>`;
  $('pick').innerHTML = FIGHTERS.map((f, i) => `<button data-i="${i}" aria-pressed="${i === cfg.fi}" style="--fc:${f.css}">${f.name.replace(' ', '<br>')}</button>`).join('');
  menuP = { x: 0, z: 4.6, face: .25, mv: 0, act: -1, at: 0, combo: 0, stun: 0, inv: 0, shield: 0, dead: 0, en: 0, fi: cfg.fi, demo: .6 }; view.setPlayers([{ fi: cfg.fi, color: FIGHTERS[cfg.fi].css }]);
}
$('pick').onclick = e => { const b = e.target.closest('button'); if (!b) return; cfg.fi = +b.dataset.i; save(); sfx('ui'); drawMenu(); };
$('name').value = cfg.name; $('name').oninput = e => { cfg.name = e.target.value.trim(); save(); };
seg('mode', 'mode'); seg('lvl', 'lvl'); seg('qual', 'q', () => view.setQuality(cfg.q)); seg('mus', 'mus', () => setAudio({ music: !!cfg.mus })); seg('snd', 'snd', () => setAudio({ sfx: !!cfg.snd }));
$('cfg').onclick = () => { $('set').hidden = false; }; document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => { b.closest('.dlg').hidden = true; }; });
addEventListener('pointerdown', unlock, true); addEventListener('keydown', unlock, true);
const show = s => { $('menu').hidden = s !== 'menu'; $('lobby').hidden = s !== 'lobby'; $('hud').hidden = s !== 'game'; $('end').hidden = true; $('join').hidden = true; input.active = s === 'game'; if (s !== 'game') { G = null; $('tags').textContent = ''; drawMenu(); } };

// ---------- Phòng ----------
function fill(humans, mode) { // thêm máy cho đủ 4 đấu sĩ
  const r = humans.map(h => ({ ...h })), used = new Set(r.map(p => p.fi)); let i = 0; const names = [...BOT_NAMES].sort(() => Math.random() - .5);
  while (r.length < 4) { let fi = [0, 1, 2, 3].find(f => !used.has(f)) ?? (Math.random() * 4 | 0); used.add(fi); const a = r.filter(p => p.team === 0).length; r.push({ id: 'bot' + i, name: names[i++] + ' (máy)', fi, bot: 1, team: mode === 'team' ? (a < 2 ? 0 : 1) : 0 }); }
  return r;
}
$('solo').onclick = () => { sfx('ui'); room = null; startHost(fill([{ id: 'me', name: name(), fi: cfg.fi, team: 0 }], cfg.mode), cfg.mode); };
const busy = (b, t) => { const o = b.textContent; b.disabled = true; b.textContent = t; return () => { b.disabled = false; b.textContent = o; }; };
$('mk').onclick = async e => {
  const done = busy(e.target, 'Đang tạo…'); leaveNet(); net = new Net({ data: hostData, leave: hostLeave, voice });
  try { const code = await net.host(); room = { code, mode: cfg.mode, host: 1, ps: [{ id: net.id, name: name(), fi: cfg.fi, team: 0 }] }; show('lobby'); drawLobby(); } catch (err) { leaveNet(); toast(err.message); } done();
};
$('jn').onclick = () => { $('join').hidden = false; $('jc').focus(); };
$('jf').onsubmit = async e => {
  e.preventDefault(); const code = $('jc').value.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(code)) return toast('Mã phòng gồm 5 chữ hoặc số.');
  const done = busy($('jgo'), 'Đang vào…'); leaveNet(); net = new Net({ data: guestData, leave: () => { toast('Chủ phòng đã rời đi.'); leaveNet(); show('menu'); }, voice });
  try { await net.join(code); net.send({ k: 'hi', name: name(), fi: cfg.fi }); } catch (err) { leaveNet(); toast(err.message); } done();
};
function leaveNet() { net?.close(); net = null; room = null; mic = false; drawMic(); }
const pubRoom = () => ({ k: 'room', code: room.code, mode: room.mode, ps: room.ps });
function sync() { net.send(pubRoom()); net.roster(room.ps.map(p => p.id)); drawLobby(); }
function hostData(id, d) {
  if (d.k === 'hi' && !room.ps.some(p => p.id === id)) {
    if (room.ps.length >= 4 || G) return net.send({ k: 'no', m: G ? 'Trận đang diễn ra, chờ hết trận rồi vào lại.' : 'Phòng đã đủ 4 người.' }, id);
    room.ps.push({ id, name: String(d.name || 'Bạn').slice(0, 12), fi: FIGHTERS[d.fi] ? d.fi : 0, team: room.ps.filter(p => p.team === 0).length < 2 ? 0 : 1 }); sfx('ui'); sync();
  } else if (d.k === 'in' && G?.sim) { const p = G.sim.players.find(p => p.id === id); if (p) p.in = cleanInput(d.i); if (Number.isFinite(d.t)) G.echo[id] = d.t; }
  else if (d.k === 'fi' && FIGHTERS[d.fi]) { const p = room.ps.find(p => p.id === id); if (p) { p.fi = d.fi; sync(); } }
}
function hostLeave(id) { if (!room) return; const p = room.ps.find(p => p.id === id); room.ps = room.ps.filter(p => p.id !== id); if (p) toast(p.name + ' đã rời phòng.'); const q = G?.sim?.players.find(p => p.id === id); if (q) { q.bot = true; G.bots.set(q, new Bot(1)); G.bots.get(q).n = q.in.n.slice(); G.bots.get(q).out.n = G.bots.get(q).n; } sync(); }
const okRoster = a => Array.isArray(a) && a.length > 0 && a.length <= 4 && a.every(p => p && typeof p.id === 'string' && FIGHTERS[p.fi]);
function guestData(id, d) {
  if (d.k === 'room' && okRoster(d.ps)) { room = { code: String(d.code).slice(0, 5), mode: d.mode === 'team' ? 'team' : 'ffa', ps: d.ps.map(p => ({ id: p.id, name: String(p.name).slice(0, 12), fi: p.fi, team: p.team ? 1 : 0 })) }; net.roster(room.ps.map(p => p.id)); if (!G) { show('lobby'); drawLobby(); } }
  else if (d.k === 'no') { toast(String(d.m).slice(0, 120)); leaveNet(); show('menu'); }
  else if (d.k === 'start' && okRoster(d.r)) startGuest(d.r.map(p => ({ id: p.id, name: String(p.name).slice(0, 18), fi: p.fi, team: p.team | 0 })), d.mode === 'team' ? 'team' : 'ffa');
  else if (d.k === 'snap' && G && Array.isArray(d.s?.p) && d.s.p.length === G.info.length) G.recv(d);
}
function drawLobby() {
  if (!room) return; $('code').textContent = room.code; const h = room.host;
  $('ltip').textContent = h ? 'Gửi mã này cho bạn bè. Chỗ trống sẽ do máy đánh thay.' : 'Đang chờ chủ phòng bắt đầu.';
  $('go').hidden = !h; $('lpl').textContent = '';
  for (const p of room.ps) { const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span'), i = document.createElement('i'); li.style.setProperty('--pc', room.mode === 'team' ? TCOL[p.team] : COL[room.ps.indexOf(p)]); b.textContent = p.name + (p.id === myId() ? ' (bạn)' : ''); s.textContent = FIGHTERS[p.fi].name; li.append(i, b, s);
    if (p.id === myId()) { const c = document.createElement('button'); c.textContent = 'Đổi'; c.onclick = () => { cfg.fi = (cfg.fi + 1) % 4; save(); drawMenu(); if (h) { p.fi = cfg.fi; sync(); } else net.send({ k: 'fi', fi: cfg.fi }); }; li.append(c); }
    if (h && room.mode === 'team') { const c = document.createElement('button'); c.textContent = p.team ? 'Đội đỏ' : 'Đội xanh'; c.onclick = () => { p.team ^= 1; sync(); }; li.append(c); }
    $('lpl').append(li); }
}
$('lout').onclick = () => { leaveNet(); show('menu'); };
$('copy').onclick = async () => { const web = /^https?:$/.test(location.protocol) && !/androidplatform/.test(location.host), t = `Vào đấu Mặt Nạ Đêm với mình! Mã phòng: ${room.code}` + ` ${web ? location.origin + location.pathname : WEB}#${room.code}`; try { await navigator.clipboard.writeText(t); toast('Đã chép lời mời.'); } catch { toast('Mã phòng: ' + room.code); } };
$('go').onclick = () => {
  if (room.mode === 'team' && [0, 1].some(t => room.ps.filter(p => p.team === t).length > 2)) return toast('Mỗi đội tối đa 2 người.');
  const r = fill(room.ps, room.mode); net.send({ k: 'start', r, mode: room.mode }); startHost(r, room.mode);
};
function voice(id, on) { const p = room?.ps.find(p => p.id === id); if (p && on) toast(p.name + ' đã bật mic.'); }
function drawMic() { $('micG').innerHTML = mic ? IC.mic : IC.moff; $('micG').classList.toggle('on', mic); $('micL').textContent = mic ? 'Tắt mic' : 'Bật mic'; $('micL').classList.toggle('gold', mic); $('micG').hidden = !net; }
const togMic = async () => { if (!net) return; try { mic = await net.mic(!mic); if (mic) toast('Mic đang bật, bạn bè trong phòng nghe được bạn.'); } catch (e) { mic = false; toast(e.message); } drawMic(); };
$('micG').onclick = $('micL').onclick = togMic; $('quit').innerHTML = IC.x;
$('quit').onclick = () => { if (net) leaveNet(); show('menu'); }; $('ehome').onclick = () => { if (net) leaveNet(); show('menu'); };
$('again').onclick = () => { if (!room) $('solo').click(); else if (room.host) $('go').click(); else { show('lobby'); drawLobby(); } };

// ---------- Trận đấu ----------
const unpack = (a, fi) => ({ x: a[0], z: a[1], face: a[2], hp: a[3], en: a[4], act: a[5], at: a[6], combo: a[7], stun: a[8], slow: a[9], inv: a[10], shield: a[11], dead: a[12], kills: a[13], deaths: a[14], dmg: a[15], mv: a[16], cd: a[17], fi });
function begin(roster, mode, extra) {
  show('game'); const me = roster.findIndex(p => p.id === myId()); drawMic();
  G = Object.assign({ mode, me, info: roster.map((p, i) => ({ ...p, team: mode === 'team' ? p.team : i, max: FIGHTERS[p.fi].hp, color: mode === 'team' ? TCOL[p.team] : COL[i] })), last: 0, ended: false, mid: '', midT: 0, cd: 4 }, extra);
  view.setPlayers(G.info); const f = FIGHTERS[roster[me].fi]; $('pad').style.setProperty('--fc', f.css);
  $('pad').querySelectorAll('button').forEach(b => { const k = +b.dataset.k; b.innerHTML = (k === 0 || k === 4 ? IC[k] : IC.s[roster[me].fi][k - 1]) + '<em></em><span></span>'; });
  $('tags').textContent = ''; $('feed').textContent = ''; G.tags = G.info.map((p, i) => { const d = document.createElement('div'); d.className = 'tag'; d.style.setProperty('--pc', i === me ? '#7be08a' : p.color); d.append(p.name); d.insertAdjacentHTML('beforeend', '<s><u></u></s>' + (i === me ? '<s><u></u></s>' : '')); $('tags').append(d); return { d, u: d.querySelectorAll('u') }; });
  $('top').innerHTML = ''; const teams = mode === 'team' ? [0, 1] : G.info.map((_, i) => i); G.sc = teams.map(t => { const e = document.createElement('div'); e.className = 'sc' + (G.info[me].team === t ? ' me' : ''); e.style.setProperty('--pc', mode === 'team' ? TCOL[t] : COL[t]); return e; }); const ck = document.createElement('div'); ck.id = 'clock'; ck.className = 'big'; const h = teams.length / 2; $('top').append(...G.sc.slice(0, h), ck, ...G.sc.slice(h)); G.ck = ck;
}
function startHost(roster, mode) {
  const sim = new Sim(roster, { mode }), bots = new Map(); sim.players.forEach(p => { if (p.bot) bots.set(p, new Bot(cfg.lvl)); });
  begin(roster, mode, { sim, bots, acc: 0, sendT: 0, echo: {} });
}
function startGuest(roster, mode) {
  begin(roster, mode, { buf: [], pred: null, sendT: 0, off: null, recv(d) {
    const s = d.s; if (this.buf.length && s.t <= this.buf[this.buf.length - 1].t) return;
    const o = performance.now() / 1000 - s.t; this.off = this.off === null ? o : Math.min(o, this.off + .002); this.buf.push(s); if (this.buf.length > 30) this.buf.shift();
    const e = d.e?.[net.id]; if (e) this.rtt = performance.now() - e; if (Array.isArray(s.e)) onEvents(s.e, s.p.map((a, i) => unpack(a, this.info[i].fi)));
  } });
}
function sampleGuest(dt, inp) {
  const b = G.buf; if (!b.length) return null; const now = performance.now() / 1000 - G.off - .1; let i = b.length - 1; while (i > 0 && b[i].t > now) i--;
  const A = b[i], B = b[i + 1] || A, L = b[b.length - 1], k = B === A ? 0 : Math.max(0, Math.min(1, (now - A.t) / (B.t - A.t)));
  const p = A.p.map((a, j) => { const o = unpack(a, G.info[j].fi), q = B.p[j]; if (Math.hypot(q[0] - a[0], q[1] - a[1]) < 4) { o.x += (q[0] - a[0]) * k; o.z += (q[1] - a[1]) * k; } o.face += Math.atan2(Math.sin(q[2] - a[2]), Math.cos(q[2] - a[2])) * k; if (o.act >= 0) o.at += (now - A.t); return o; });
  // Dự đoán di chuyển của chính mình để điều khiển không bị trễ
  const m = unpack(L.p[G.me], G.info[G.me].fi), P = G.pred ||= { x: m.x, z: m.z, face: m.face }, sp = FIGHTERS[m.fi].speed * (m.slow > 0 ? .6 : 1), def = m.act >= 0 ? actDef(m.fi, m.act, m.combo) : null, free = !m.dead && m.stun <= 0 && L.g <= 0 && !L.o && (!def || def.free);
  if (free) { P.x += inp.mx * sp * dt; P.z += inp.mz * sp * dt; if (Math.hypot(inp.mx, inp.mz) > .1) { const a = Math.atan2(inp.mx, inp.mz); P.face += Math.atan2(Math.sin(a - P.face), Math.cos(a - P.face)) * Math.min(1, dt * 18); } collide(P); } else P.face = m.face;
  const lag = Math.min(.25, (G.rtt || 80) / 1000), gx = m.x + (free ? inp.mx * sp * lag : 0), gz = m.z + (free ? inp.mz * sp * lag : 0), d = Math.hypot(gx - P.x, gz - P.z), e = d > 4 ? 1 : 1 - Math.exp(-dt * (free ? 5 : 16)); P.x += (gx - P.x) * e; P.z += (gz - P.z) * e;
  p[G.me] = Object.assign(m, { x: P.x, z: P.z, face: P.face, mv: free ? Math.hypot(inp.mx, inp.mz) : m.mv });
  return { p, s: A.s.map(s => ({ u: s[0], x: s[1] + s[3] * (now - A.t), z: s[2] + s[4] * (now - A.t), vx: s[3], vz: s[4], k: s[5] })), c: A.c, l: L.l, g: L.g, o: L.o };
}
const pops = [];
function pop(x, z, t, c) { const [sx, sy, ok] = view.toScreen(x, 2.4, z); if (!ok || pops.length > 24) return; const d = document.createElement('div'); d.className = 'num ' + c; d.textContent = t; $('tags').append(d); pops.push({ d, x: sx + (Math.random() - .5) * 34 - 16, y: sy, t: 0 }); }
const midText = (t, s = '', d = 1.4) => { $('mid').textContent = t; if (s) { const e = document.createElement('small'); e.textContent = s; $('mid').append(e); } G.midT = d; };
function onEvents(ev, ps) {
  for (const e of ev) {
    if (!(e?.i > G.last)) continue; G.last = e.i; if (e.p !== undefined && !ps[e.p]) continue; view.event(e, ps, G.me);
    const m = ps[G.me], v = Number.isFinite(e.x) ? Math.max(0, 1 - Math.hypot(e.x - m.x, (e.z2 ?? e.z) - m.z) / 20) : 1, fi = ps[e.p]?.fi;
    if (e.k === 'act') sfx(e.a === 0 ? 'swing' : e.a === 4 || (e.a === 2 && fi < 2) ? 'dash' : e.a === 3 ? 'ult' : 'cast', v);
    if (e.k === 'hit') { sfx(e.h ? 'heavy' : 'hit', v); if (e.d > 0 && (e.p === G.me || e.s === G.me)) pop(e.x, e.z, e.d, e.p === G.me ? 'me' : e.h ? 'h' : ''); }
    if (e.k === 'boom') sfx(e.z === 2 ? 'water' : 'boom', v); if (e.k === 'heal') { sfx('heal', e.p === G.me ? 1 : .3); if (e.p === G.me) pop(m.x, m.z, '+' + e.d, 'g'); }
    if (e.k === 'kill') { sfx('kill', e.s === G.me || e.p === G.me ? 1 : .5); const d = document.createElement('div'); d.textContent = e.s >= 0 && G.info[e.s] ? `${G.info[e.s].name} hạ ${G.info[e.p].name}` : `${G.info[e.p].name} gục`; $('feed').prepend(d); while ($('feed').childElementCount > 4) $('feed').lastChild.remove(); setTimeout(() => d.remove(), 5000); if (e.s === G.me) { G.streak = (G.streak || 0) + 1; midText(['Hạ gục!', 'Hạ đôi!', 'Hạ ba!', 'Bất bại!'][Math.min(3, G.streak - 1)]); navigator.vibrate?.(40); } if (e.p === G.me) { G.streak = 0; navigator.vibrate?.(120); } }
  }
}
function finish(ps) {
  G.ended = true; sfx('over'); const team = G.mode === 'team', tot = t => ps.reduce((s, p, i) => s + (G.info[i].team === t ? p.kills : 0), 0), mine = tot(G.info[G.me].team), best = Math.max(...G.info.map(p => tot(p.team))), tie = new Set(G.info.filter(p => tot(p.team) === best).map(p => p.team)).size > 1;
  $('eh').textContent = mine < best ? 'Thua rồi, đấu lại nào' : tie ? 'Hoà nhau' : team ? 'Đội bạn thắng!' : 'Bạn thắng!'; $('epl').textContent = '';
  ps.map((p, i) => ({ p, i })).sort((a, b) => b.p.kills - a.p.kills || a.p.deaths - b.p.deaths).forEach(({ p, i }) => { const li = document.createElement('li'), d = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'); li.style.setProperty('--pc', G.info[i].color); b.textContent = G.info[i].name + (i === G.me ? ' (bạn)' : ''); s.textContent = `Hạ ${p.kills}, gục ${p.deaths}, sát thương ${p.dmg.toLocaleString('vi')}`; li.append(d, b, s); $('epl').append(li); });
  $('again').textContent = room && !room.host ? 'Về phòng chờ' : 'Đấu lại'; const g = G; setTimeout(() => { if (G === g) { input.active = false; $('end').hidden = false; } }, 1300); midText('Hết trận', '', 9);
}
function hud(st, dt) {
  const me = st.p[G.me]; st.p.forEach((p, i) => { const t = G.tags[i], [x, y, ok] = view.toScreen(p.x, 2.75, p.z); t.d.style.display = p.dead || !ok ? 'none' : ''; t.d.style.transform = `translate3d(${x.toFixed(1)}px,${(y - 34).toFixed(1)}px,0)`; t.u[0].style.transform = `scaleX(${Math.max(0, p.hp / G.info[i].max)})`; if (t.u[1]) t.u[1].style.transform = `scaleX(${p.en / 100})`; });
  const s = Math.ceil(st.l), ck = `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; if (G.ck.textContent !== ck) G.ck.textContent = ck;
  G.sc.forEach((e, t) => { const v = String(st.p.reduce((a, p, i) => a + (G.info[i].team === t ? p.kills : 0), 0)); if (e.textContent !== v) e.textContent = v; });
  $('pad').querySelectorAll('button').forEach(b => { const k = +b.dataset.k; if (!k) return; const mx = k === 3 ? 100 : actDef(me.fi, k).cd, c = k === 3 ? 100 - me.en : me.cd[k]; b.children[1].style.setProperty('--p', (c / mx).toFixed(3)); const t = k === 3 ? (c > 0 ? (me.en | 0) + '%' : '') : c > .05 ? (c >= 1 ? Math.ceil(c) + '' : c.toFixed(1)) : ''; if (b.lastChild.textContent !== t) b.lastChild.textContent = t; b.classList.toggle('rdy', k === 3 && c <= 0); });
  for (let i = pops.length; i--;) { const o = pops[i]; o.t += dt; if (o.t > .8 || !o.d.isConnected) { o.d.remove(); pops.splice(i, 1); continue; } o.d.style.transform = `translate3d(${o.x}px,${o.y - 60 * Math.sqrt(o.t)}px,0) scale(${o.t < .08 ? 1.6 - o.t * 7 : 1})`; o.d.style.opacity = o.t > .5 ? 1 - (o.t - .5) / .3 : 1; }
  if (st.g > 0) { const c = Math.ceil(st.g); if (c < G.cd) { G.cd = c; sfx('tick'); midText(c, G.mode === 'team' ? `Đội nào hạ ${RULES.teamGoal} mạng trước sẽ thắng` : `Hạ ${RULES.goal} mạng trước để thắng`, 2); } } else if (G.cd > 0) { G.cd = 0; sfx('go'); midText('Đánh!', '', .9); }
  if (me.dead && !G.ended) midText('Bạn đã gục', `Trở lại sau ${Math.ceil(me.dead)} giây`, .1); if (G.midT > 0 && (G.midT -= dt) <= 0) $('mid').textContent = '';
  $('ping').textContent = G.rtt ? Math.round(G.rtt) + ' ms' : ''; input.self = view.toScreen(me.x, .6, me.z);
  if (st.o && !G.ended) finish(st.p);
}
let prev = performance.now();
function loop(t) {
  requestAnimationFrame(loop); const dt = Math.min(.1, Math.max(.001, (t - prev) / 1000)); prev = t;
  if (!G) { const m = menuP; if ((m.demo -= dt) < 0) { m.demo = 3; m.act = 0; m.at = 0; m.combo = (m.combo + 1) % 3; view.event({ k: 'act', a: 0, c: m.combo, p: 0, x: m.x, z: m.z, f: m.face }, [m], 0); } if (m.act >= 0 && (m.at += dt) > .4) m.act = -1; view.frame(dt, { p: [m], s: [], c: [0, 0], menu: 1 }, 0); return; }
  const inp = input.read(dt); let st;
  if (G.sim) {
    const S = G.sim; S.players[G.me].in = inp; G.acc += dt; while (G.acc >= STEP) { G.acc -= STEP; for (const [p, b] of G.bots) p.in = { ...b.think(S, p, STEP), n: b.n.slice() }; S.step(); }
    const k = G.acc / STEP; st = { p: S.players.map(p => ({ ...p, act: p.act ? p.act.k : -1, at: p.act ? p.act.t : 0, x: p.px + (p.x - p.px) * k, z: p.pz + (p.z - p.pz) * k })), s: S.shots, c: S.cakes.map(c => c <= 0), l: S.left, g: S.go, o: S.over };
    onEvents(S.events, st.p); if (net && (G.sendT -= dt) <= 0) { G.sendT = .05; net.send({ k: 'snap', s: S.snap(), e: G.echo }); }
  } else { if ((G.sendT -= dt) <= 0) { G.sendT = 1 / 30; net?.send({ k: 'in', i: inp, t: performance.now() }); } st = sampleGuest(dt, inp); if (!st) return; }
  if (!G) return; view.frame(dt, st, G.me); hud(st, dt);
}
addEventListener('resize', () => view.resize()); addEventListener('visibilitychange', () => { prev = performance.now(); if (!document.hidden) unlock(); });
// Trang xem thử trong khung nhúng không cho phép WebRTC, nên ẩn nút chơi mạng ở đó.
if (globalThis.MND_OFFLINE || !window.RTCPeerConnection) $('online').hidden = true;
if (globalThis.__TEST) globalThis.__TEST = { get G() { return G; }, get net() { return net; }, get room() { return room; }, view };
show('menu'); drawMic(); const h = location.hash.slice(1).toUpperCase(); if (/^[A-Z0-9]{5}$/.test(h) && !$('online').hidden) { $('jc').value = h; $('join').hidden = false; }
requestAnimationFrame(loop);
