// Berlin Life — SpeedTest (Dec 2026): how smooth is the city on this device, and how much more can a street hold?
//
// Always the same round, walked by itself: Alexanderplatz · Rosa-Luxemburg-Platz · Kottbusser Tor · a drive along Karl-Marx-Allee
// (the city loads while you move). Then, standing at Kottbusser Tor, more and more is added until the picture is no longer smooth:
// sharpness, people, separate things, triangles. When the round is not smooth to begin with it takes things away instead, to see what costs most.
// It also stands still on the same spot in the other graphics settings, and in Ultra without each of its passes: same street, same moment, one difference.
// Browsers do not tell how busy the graphics card is; adding until it breaks is the honest way to find out.
//
// Start: the link with ?speedtest, the button in the GOD menu under Graphics quality, or BerlinSpeedTest.open().
// Result: a card with a text to copy (also localStorage 'berlin-speedtest'). Time stands still during the test and you go back to where you were.
import * as THREE from 'three';
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { FrameGovernor } from '../state/FrameGovernor.js';

const PLACES = [['Alexanderplatz', 52.52205, 13.41220, 52.52330, 13.40960], ['Rosa-Luxemburg-Platz', 52.52640, 13.41060, 52.52905, 13.41010], ['Kottbusser Tor', 52.49915, 13.41830, 52.50080, 13.41960]];
const DRIVE = ['Drive', 52.51930, 13.42420, 52.51680, 13.44300];
const W = () => globalThis.BerlinWalk3D, game = () => globalThis.__berlinMetroGame, sleep = ms => new Promise(r => setTimeout(r, ms));
const state = { on: false, stop: false, result: null }; let ui = null;

// ── Measuring ──
/** Watch the frames for `ms`; each(dt, seconds) moves you along. */
function measure(ms, each = null) {
  return new Promise(done => {
    const L = [], j0 = Tick.stats.frameMs, n0 = Tick.stats.frames; let t0 = 0, last = 0;
    const f = t => { if (!t0) { t0 = last = t; requestAnimationFrame(f); return; } const d = t - last; last = t; if (d > 0 && d < 1500) L.push(d); each?.(Math.min(0.1, d / 1000), (t - t0) / 1000); if (t - t0 < ms && !state.stop) { requestAnimationFrame(f); return; }
      const S = [...L].sort((a, b) => a - b), sum = L.reduce((a, b) => a + b, 0), s = Tick.stats; done({ L, fps: 1000 * L.length / (sum || 1), mid: S[S.length >> 1] || 0, quick: S[Math.floor(S.length * 0.2)] || 0, worst: S.at(-1) || 0, js: (s.frameMs - j0) / Math.max(1, s.frames - n0) }); };
    requestAnimationFrame(f);
  });
}
let refresh = 16.67; const RATES = [8.33, 11.11, 16.67, 33.33];
const late = r => 100 * r.L.filter(d => d > refresh * 1.5).length / Math.max(1, r.L.length), smooth = r => r.fps > 0.94 * 1000 / refresh && late(r) < 7;
const show = r => `${r.fps.toFixed(0)} fps · late ${late(r).toFixed(0)}% · worst ${r.worst.toFixed(0)} ms · code ${r.js.toFixed(1)} ms`;

// ── The round ──
async function settle(max = 14000) { const S = W().city().stream, t = performance.now(); while (performance.now() - t < max && (S.jobs.size || S.queue.length) && !state.stop) await sleep(100); await sleep(1500); }
async function walk([name, la, lo, lb, lp], speed, ms) {
  const [ax, az] = W().cityOf(la, lo), [bx, bz] = W().cityOf(lb, lp), q = await W().teleport(ax, az); await settle();
  const P = await W().routeOf(q[0], q[1], bx, bz) || [q, [bx, bz]]; let i = 1, [x, z] = q, yaw = null; const life = W().life();
  const drawn = game().renderer.info.render, r = await measure(ms, dt => {
    let k = speed * dt; while (k > 0 && i < P.length) { const dx = P[i][0] - x, dz = P[i][1] - z, d = Math.hypot(dx, dz); if (d <= k) { [x, z] = P[i++]; k -= d; } else { x += dx / d * k; z += dz / d * k; k = 0; } }
    if (i < P.length) { const want = Math.atan2(-(P[i][0] - x), -(P[i][1] - z)); yaw ??= want; yaw += Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * Math.min(1, dt * 3); }
    life.speed = speed > 3 ? speed : 0; game().player.__speed = life.speed; W().place(x, z, yaw ?? 0);
  });
  life.speed = game().player.__speed = 0; return { name, ...r, calls: drawn.calls, tris: drawn.triangles, people: life.stats.people, cars: life.stats.cars };
}
/** Add in steps until it is no longer smooth; gives the last amount that was. */
async function climb(name, steps, set, note) { let good = 0, broke = null; for (const s of steps) { if (state.stop) break; note(`${name} +${s}`); set(s); await sleep(900); const r = await measure(1700); if (!smooth(r)) { broke = r; break; } good = s; } set(0); await sleep(500); return { name, good, max: steps.at(-1), broke: broke && show(broke) }; }
function extras() {   // plain things in the street in front of you
  const g = new THREE.Group(), p = game().player, [x, z] = W().status().at, m = new THREE.MeshStandardMaterial({ name: 'Test_Thing', color: '#c8b070', roughness: 0.7 }), box = new THREE.SphereGeometry(0.22, 16, 10), ball = new THREE.SphereGeometry(0.22, 50, 34); m.userData.outdoor = true; W().city().root.add(g);
  const at = i => { const a = p.yaw + ((i * 0.618) % 1 - 0.5) * 0.9, d = 7 + (i * 0.377 % 1) * 38; return [x - Math.sin(a) * d, 0.4 + (i % 5) * 0.55, z - Math.cos(a) * d]; }; let balls = null;
  return { things(n) { while (g.children.length > n) g.children.at(-1).removeFromParent(); while (g.children.length < n) { const o = new THREE.Mesh(box, m); o.position.set(...at(g.children.length)); g.add(o); } },
    triangles(k) { const n = Math.round(k * 1000 / 3300); if (!balls) { balls = new THREE.InstancedMesh(ball, m, 700); balls.frustumCulled = false; W().city().root.add(balls); const M = new THREE.Matrix4(); for (let i = 0; i < 700; i++) balls.setMatrixAt(i, M.makeTranslation(...at(i))); } balls.count = Math.min(700, n); balls.visible = n > 0; },
    drop() { g.removeFromParent(); balls?.removeFromParent(); balls?.dispose(); box.dispose(); ball.dispose(); m.dispose(); } };
}
async function without(name, re, note) { note('without ' + name); const M = new Set(); W().city().root.traverse(o => { if (!o.isMesh) return; const k = re === 'people' ? o.isSkinnedMesh : re.test(o.name); if (k) for (const m of [o.material].flat()) if (m.visible) M.add(m); }); for (const m of M) m.visible = false; await sleep(700); const r = await measure(1700); for (const m of M) m.visible = true; await sleep(300); return `without ${name}: ${show(r)}`; }

/** The same view with one thing different at a time: sharpness, the passes of Ultra, the other settings. */
async function compare(q0, pr0, ratio, note, R) {
  const B = globalThis.BerlinRender, P = globalThis.BerlinPostFX, one = async (name, set) => { if (state.stop) return; note(name); set(); await sleep(2500); R.push(`${name}: ${show(await measure(2500))}`); };   // 2.5 s first: a new setting makes new shaders
  try {
    for (const v of [1.7, 1.5, 1.2]) if (v < pr0 - 0.05) await one(`sharpness ${v}`, () => ratio(v));
    ratio(pr0);
    if (P?.on) { await one('ultra without corner shade', () => { P.skip = 'ao'; }); await one('ultra without glow', () => { P.skip = 'glow'; }); await one('ultra without smooth edges', () => { P.skip = 'edges'; }); P.skip = null; await one('ultra without all effects', () => P.set(false)); }
    for (const [q, name] of [['hoog', 'High'], ['midden', 'Medium']]) if (q !== q0) await one(`${name} at ${pr0.toFixed(2)}`, () => { B.trial(q); ratio(pr0); });
  } finally { if (P) P.skip = null; B.trial(q0); }
  await sleep(2000); if (!state.stop) R.push(`Standing again: ${show(await measure(2500))}`);   // the same as the first time? Then the device did not slow down from heat
}

async function run() {
  if (state.on) return; const from = W().origin(); if (!from) { card('Get off first', ['Step out of the train, tram or car and start the test again.'], [['OK', close]]); return; }
  state.on = true; state.stop = false; const g = game(), note = t => { ui.querySelector('.now').textContent = t; }, R = [], lock = await navigator.wakeLock?.request?.('screen').catch(() => null); let life = null, X = null;
  bar(); clock.speed = 0; FrameGovernor.hold(true); const ratio = v => g.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, v)), pr0 = g.renderer.getPixelRatio(), busy0 = Tick.busy(), f0 = Tick.stats.frames, h = globalThis.BerlinClock?.hhmm; let busy = [];
  try {
    const rows = []; for (const [i, p] of [...PLACES, DRIVE].entries()) { if (state.stop) throw 0; note(`${i + 1}/5 · ${p[0]}`); if (W().life()) W().life().testMinutes = 1050; rows.push(await walk(p, i === 3 ? 16 : 1.9, i === 3 ? 20000 : 11000)); life = W().life(); life.testMinutes = 1050; }
    if (state.stop) throw 0; { const b = Tick.busy(), n = Math.max(1, Tick.stats.frames - f0); busy = Object.entries(b).map(([k, v]) => [k, (v - (busy0[k] || 0)) / n]).sort((a, b) => b[1] - a[1]).slice(0, 7).map(([k, v]) => `${k} ${v.toFixed(2)}`); }
    const q = Math.min(...rows.map(r => r.quick)); refresh = RATES.reduce((a, b) => (Math.abs(b - q) < Math.abs(a - q) ? b : a)); if (refresh > 30 && !rows.every(smooth)) refresh = 16.67;   // 30 on the dot everywhere = Low Power Mode; anything else is just slow
     for (const r of rows) R.push(`${r.name}: ${show(r)} · ${r.calls} draws · ${(r.tris / 1000).toFixed(0)}k triangles · ${r.people} people · ${r.cars} cars`);
    note('5/5 · Kottbusser Tor'); const [kx, kz] = W().cityOf(PLACES[2][1], PLACES[2][2]), [tx, tz] = W().cityOf(PLACES[2][3], PLACES[2][4]), s = await W().teleport(kx, kz); W().place(s[0], s[1], Math.atan2(-(tx - s[0]), -(tz - s[1]))); await settle(); const base = await measure(2500); R.push(`Standing: ${show(base)}`); const room = []; X = extras();
    if (smooth(base)) {
      const dpr = devicePixelRatio || 1; room.push(await climb('sharpness', [...new Set([1.6, 1.85, 2, 2.4, 2.7, 3, dpr])].filter(v => v > pr0 + 0.01 && v <= dpr + 0.01).sort((a, b) => a - b), v => ratio(v || pr0), note)); room.push(await climb('people', [10, 20, 30, 45, 60, 80], n => { life.extra = n; }, note)); life.extra = 0; await sleep(1500);
      room.push(await climb('things', [100, 200, 350, 500, 750, 1000], n => X.things(n), note)); room.push(await climb('k triangles', [200, 400, 700, 1100, 1600, 2200], n => X.triangles(n), note));
      for (const r of room) if (Number.isFinite(r.max)) R.push(`Room for ${r.name}: ${r.good ? (r.name === 'sharpness' ? '' : '+') + r.good + (r.good === r.max ? ' or more' : '') : 'none'}${r.broke ? ` (then ${r.broke})` : ''}`);
    } else { await compare(globalThis.BerlinRender.quality, pr0, ratio, note, R); for (const [n, re] of [['people', 'people'], ['cars and street things', /^(Prop_|City_x)/], ['trees and grass', /Trees|Crowns|Trunks|Grass/], ['skyline', /City_(Far|Tall)/], ['houses', /City_(walls|detail|rail|fence|House)/], ['ground', /City_(Ground|Street)/]]) { if (state.stop) break; R.push(await without(n, re, note)); } }
    if (state.stop) throw 0; const ok = rows.filter(smooth).length, slow = refresh > 30, head = slow ? 'Your device draws 30 pictures a second at most: switch off Low Power Mode and run the test again.' : ok === rows.length && smooth(base) ? 'Smooth everywhere, with room to spare. The numbers below say how much.' : `Smooth in ${ok} of ${rows.length} places. The numbers below say what costs the most.`;
    const top = `BERLIN LIFE SPEED TEST 4 · ${new Date().toISOString().slice(0, 16)} · ${/iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 ? 'iPad' : /iPhone/.test(navigator.userAgent) ? 'iPhone' : 'computer'} · ${innerWidth}×${innerHeight} @${devicePixelRatio} · ${globalThis.BerlinRender?.quality} ${pr0.toFixed(2)} · ${(1000 / refresh).toFixed(0)} Hz · in-game ${h}`, st = W().city().stream.stats, ph = W().drive?.()?.phys?.stats, text = [top, ...R, ph?.steps ? `Physics (your last drive): ${ph.ms.toFixed(2)} ms per picture · up to ${ph.most} bodies` : 'Physics: drive a car first, then test again', `Busy per picture (ms): ${busy.join(' · ')}`, `Tiles ${st.loads} · errors ${st.errors}`].join('\n');
    state.result = text; try { localStorage.setItem('berlin-speedtest', text); } catch {} finish(); await W().restore(from); result(head, text);
  } catch (e) { finish(); if (W()?.status().active) await W().restore(from).catch(() => {}); if (e) { console.error('[SpeedTest]', e); card('The test stopped', [String(e.message || e)], [['Close', close]]); } else close(); }
  function finish() { state.on = false; X?.drop(); X = null; if (life) { life.testMinutes = null; life.extra = 0; } clock.speed = 1; FrameGovernor.hold(false); lock?.release?.().catch?.(() => {}); }
}

// ── Screen ──
function box() { ui?.remove(); ui = document.createElement('div'); ui.id = 'blSpeed'; for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'click']) ui.addEventListener(ev, e => e.stopPropagation()); if (!document.querySelector('#blSpeedCss')) { const s = document.createElement('style'); s.id = 'blSpeedCss'; s.textContent = '#blSpeed{position:fixed;inset:0;z-index:2147483000;font:500 15px/1.45 system-ui,-apple-system,Arial;color:#fff;touch-action:none}#blSpeed .top{position:absolute;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:#1b4b9a;padding:7px 8px 7px 14px;border-radius:4px;white-space:nowrap;font-weight:700}#blSpeed.card{display:grid;place-items:center;background:rgba(6,8,11,.6)}#blSpeed .box{width:min(520px,90vw);max-height:86vh;overflow:auto;background:#15181d;border-radius:12px;padding:16px;touch-action:pan-y;-webkit-overflow-scrolling:touch}#blSpeed h3{margin:0 0 6px;font-size:18px}#blSpeed p{margin:0 0 8px;color:#cdd3da}#blSpeed pre{margin:8px 0;padding:10px;background:#0c0e11;border-radius:8px;font:500 11px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap;user-select:text;-webkit-user-select:text}#blSpeed button{border:0;border-radius:8px;min-height:44px;padding:10px 16px;margin:6px 8px 0 0;font:700 15px system-ui,-apple-system,Arial;background:#2e343c;color:#fff}#blSpeed .top button{min-height:32px;margin:0;padding:4px 12px;background:#0003}#blSpeed button.a{background:#f0c51a;color:#111}'; document.head.append(s); } document.body.append(ui); return ui; }
function bar() { box().innerHTML = '<div class="top"><span>Speed test</span><span class="now"></span><button>Stop</button></div>'; ui.querySelector('button').onclick = () => { state.stop = true; ui.querySelector('.now').textContent = 'stopping…'; }; }
function card(title, lines, buttons, pre = '') { box().className = 'card'; const b = document.createElement('div'), h = document.createElement('h3'); b.className = 'box'; h.textContent = title; b.append(h); for (const l of lines) { const p = document.createElement('p'); p.textContent = l; b.append(p); } const act = document.createElement('div'); buttons.forEach(([t, fn], i) => { const q = document.createElement('button'); q.textContent = t; if (!i) q.className = 'a'; q.onclick = () => fn(q); act.append(q); }); b.append(act); if (pre) { const q = document.createElement('pre'); q.className = 'may-select'; q.textContent = pre; b.append(q); } ui.append(b); }
function close() { ui?.remove(); ui = null; }
function result(head, text) { card('Speed test done', [head], [['Copy the result', async b => { try { await navigator.clipboard.writeText(text); b.textContent = 'Copied ✓'; } catch { const r = document.createRange(); r.selectNodeContents(ui.querySelector('pre')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected · tap Copy'; } }], ['Close', close]], text); }
export const SpeedTest = {
  get on() { return state.on; }, get result() { return state.result; }, run,
  open() { if (state.on) return; card('Speed test', ['The game walks a fixed round through the city by itself and measures how smooth it runs. It takes two to three minutes.', 'Put your device down and leave the screen alone. Switch off Low Power Mode first. You go back to where you are now.'], [['Start', () => { close(); run(); }], ['Not now', close]]); },
};
globalThis.BerlinSpeedTest = SpeedTest;
if (new URLSearchParams(location.search).has('speedtest')) (async () => { for (let i = 0; i < 1800; i++) { if (W()?.status().installed && Tick.stats.frames > 90) { await sleep(1200); SpeedTest.open(); return; } await Tick.sleep(500, 'boot.SpeedTest'); } })();
