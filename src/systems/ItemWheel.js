// Berlin Life — ItemWheel (23 Dec 2026, roadmap 8b): two round buttons, jump and the wheel with eight things you can use.
//   hold     the wheel opens; push your thumb towards a thing and let go. Letting go in the middle closes it again
//   tap      does what the thing in your hand is for (picture, spray, put away); with empty hands the wheel opens and stays open
//   Mac      hold Q and move the mouse, let go; or Q and then 1–8. Space jumps
// The bag (Places.js) stays the full list. Here are only the ids of your eight places, save section `wheel` { slots: [id | null × 8], off: [ids you took out] }.
// Something new that can be used takes a free place by itself. What it does: HandHeld.js (USE). Console: BerlinWheel.status().
import { Tick } from '../state/Tick.js';
import { readSection, writeSection } from '../state/Store.js';
import { held } from '../state/Held.js';
import { HandHeld, USE } from '../street/HandHeld.js';
import { moves, MOVES } from '../street/Moves.js';

const N = 8, OWN = { phone: ['Phone', '📱'], camera: ['Camera', '📷'], ticket: ['Ticket', '🎫'], papers: ['Papers', '🪪'], moves: ['Gestures', '👋'], fists: ['Fists', '✊'] }, ICON = { papers: '🪪', umbrella: '☂️', torch: '🔦', camera: '📷', ticket: '🎫', spray: '🎨', guard: '✊', wear: '🧥', hat: '🧢' }, HOLD = 170, REACH = 24;
let game = null, hand = null, jump = null, gas = null, btn = null, wheel = null, svg = null, state = null, open = false, sticky = false, page = '', hot = -1, drag = null, was = null;
const S = () => globalThis.BerlinStreet, can = id => !!(OWN[id] || USE[id]), tally = id => (OWN[id] ? 1 : S()?.has(id) || 0), named = id => OWN[id] || S()?.nameOf(id) || [id, '📦'], save = () => writeSection('wheel', state);
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), cut = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function load() { const s = readSection('wheel') || {}; state = { slots: Array.from({ length: N }, (_, i) => (s.slots ? s.slots[i] ?? null : ['phone', 'camera', 'ticket'][i] ?? null)), off: s.off || [] }; for (let i = 0; i < N; i++) if (state.slots[i] && !can(state.slots[i])) state.slots[i] = null; if (!s.me) { state.me = 1; for (const id of ['moves', 'papers']) if (!state.slots.includes(id)) { const i = state.slots.lastIndexOf(null); if (i >= 0) state.slots[i] = id; } } else state.me = 1; if (!s.guard) { const i = state.slots.lastIndexOf(null); if (i >= 0 && !state.slots.includes('fists')) state.slots[i] = 'fists'; } state.guard = 1; }
/** Things from the bag find a free place; something that is used up makes room when all places are taken. */
function sync() {
  const items = game?.metroEconomy?.surfaceItems; if (!items) return; let changed = false;
  for (const id in items) { if (!(items[id] > 0) || !USE[id] || state.slots.includes(id) || state.off.includes(id)) continue; let i = state.slots.indexOf(null); if (i < 0) i = state.slots.findIndex(q => !tally(q)); if (i < 0) break; state.slots[i] = id; changed = true; } if (changed) save();
}
/** Leaves a free place alone when you took something out by hand. */
function toggle(id) { const i = state.slots.indexOf(id); if (i >= 0) { state.slots[i] = null; if (!state.off.includes(id)) state.off.push(id); } else { let k = state.slots.indexOf(null); if (k < 0) k = state.slots.findIndex(q => !tally(q)); if (k < 0) { game.ui?.notify?.('All eight places are taken · take something out first'); return false; } state.slots[k] = id; state.off = state.off.filter(q => q !== id); } save(); return true; }

function use(i) {
  if (page) { const m = MOVES[i]; page = ''; if (m) moves.start(m[0]); return; }
  const id = state.slots[i]; if (!id) return; if (!tally(id)) return game.ui?.notify?.(`No ${named(id)[0]} left`);
  if (id === 'phone') { if (document.pointerLockElement) document.exitPointerLock?.(); document.querySelector('#phoneBtnV2')?.click(); } else if (id === 'moves') return gestures(); else hand.use(id); face();
}

/** The second page: eight gestures, always in the same place, so that your thumb knows them. */
function gestures() { if (moves.on) return moves.stop(); setTimeout(() => { page = 'moves'; show(true, true); }, 0); }

// ── The wheel ──
const CSS = `.blRound{position:fixed;z-index:16018;display:none;place-items:center;width:52px;height:52px;padding:0;border:0;border-radius:50%;background:#16191dd9;color:#fff;box-shadow:0 0 0 2px #ffffff30,0 4px 14px #0008;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}.blRound svg{width:26px;height:26px;pointer-events:none}.blRound:active,.blRound.on{background:#f0c419;color:#16191d}.blRound:focus-visible{outline:3px solid #f0c419;outline-offset:3px}
#blWheelBtn{right:66px;bottom:66px;font-size:25px;line-height:1}#blWheelBtn.full{box-shadow:0 0 0 3px #f0c419,0 4px 14px #0008}#blJump{right:130px;bottom:62px;width:60px;height:60px}#blJump svg{width:30px;height:30px}#blJump .h,#blJump.car .j{display:none}#blJump.car .h{display:inline}#blGas{right:200px;bottom:62px;width:60px;height:60px}#blGas svg{width:30px;height:30px}
@media (orientation:portrait) and (max-width:760px){#blJump{right:8px;bottom:134px;width:56px;height:56px}#blJump.bike{display:none!important}#blJump.car{bottom:calc(env(safe-area-inset-bottom,0px) + 272px)}#blGas{right:72px;bottom:calc(env(safe-area-inset-bottom,0px) + 272px);width:56px;height:56px}}
html.bl-map .blRound,html.bl-sheet .blRound,html.bl-map #blWheel,html.bl-map #blPhoto{display:none!important}
#blWheel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:16021;display:none;--w:min(86vw,72vh,400px);user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#blWheel.on{display:block}#blWheel svg{display:block;width:var(--w);height:var(--w);touch-action:none;cursor:pointer;filter:drop-shadow(0 6px 22px #000a)}
#blWheel path{fill:#16191de6;stroke:#ffffff2b;stroke-width:1.5}#blWheel g.hot path{fill:#f0c419}#blWheel g.now path{stroke:#f0c419;stroke-width:4}#blWheel text{text-anchor:middle;pointer-events:none;font:700 15px var(--hudfont,"Helvetica Neue",Arial,sans-serif);fill:#fff}#blWheel .e{font-size:40px}#blWheel .q{font-size:14px;fill:#c9ced4}#blWheel g.hot .q{fill:#16191d}#blWheel g.none{opacity:.45}#blWheel circle{fill:#0d0f12f2;stroke:#ffffff2b;stroke-width:1.5}#blWheel .c1{font-size:18px}#blWheel .c2{font-size:13px;font-weight:500;fill:#c9ced4}`;
const at = (x, y) => Math.floor(((Math.atan2(x, -y) / (2 * Math.PI) + 1 + 0.5 / N) % 1) * N);
const HINT = { eat: 'eat it', drink: 'drink it', umbrella: 'open it', torch: 'switch it on', ticket: 'hold it up', camera: 'take pictures', spray: 'leave your tag', wear: 'put it on', hat: 'on or off', papers: 'show who you are', guard: 'hold it ready' };
function paint() {
  const list = page ? MOVES.map(m => m[0]) : state.slots; const p = (a, d) => `${(Math.sin(a) * d).toFixed(1)} ${(-Math.cos(a) * d).toFixed(1)}`, R = 197, r = 74, id = hot >= 0 ? list[hot] : null, now = page ? moves.on : held.what || held.id, count = q => (page ? 1 : tally(q)), nameOf = q => (page ? [MOVES.find(m => m[0] === q)[2], MOVES.find(m => m[0] === q)[1]] : named(q)), kind = q => (page ? q : USE[q] === 'guard' ? q : USE[q]);
  svg.innerHTML = list.map((q, i) => { const a = (i - 0.5) / N * 2 * Math.PI, b = (i + 0.5) / N * 2 * Math.PI, m = i / N * 2 * Math.PI, x = (Math.sin(m) * 138).toFixed(1), y = -Math.cos(m) * 138, n = q ? count(q) : 0, [name, e] = q ? nameOf(q) : ['Empty', ''];
    return `<g role="option" aria-label="${esc(name)}" class="${i === hot ? 'hot ' : ''}${q && now && kind(q) === now ? 'now ' : ''}${q && !n ? 'none' : ''}"><path d="M${p(a, r)}L${p(a, R)}A${R} ${R} 0 0 1 ${p(b, R)}L${p(b, r)}A${r} ${r} 0 0 0 ${p(a, r)}Z"/>${q ? `<text class="e" x="${x}" y="${(y + 14).toFixed(1)}">${e}</text>${page || OWN[q] ? '' : `<text class="q" x="${x}" y="${(y + 35).toFixed(1)}">${n}</text>`}` : ''}</g>`; }).join('')
    + `<circle r="68"/><text class="c1" y="0">${esc(cut(id ? nameOf(id)[0] : hot >= 0 ? 'Empty' : page ? 'Gestures' : sticky ? 'Choose' : 'Push and let go', 15))}</text><text class="c2" y="20">${esc(id ? (page ? (now === id ? 'stop' : 'you see yourself') : id === 'phone' ? 'open it' : id === 'moves' ? 'wave, sit, dance …' : now && kind(id) === now ? 'put it away' : count(id) ? HINT[USE[id]] : 'none left') : hot >= 0 ? 'fill it in the bag' : sticky ? 'middle = close' : '')}</text>`;
}
function show(on, stay = false) { if (on && !ready()) return; if (!on) page = ''; open = on; sticky = on && stay; hot = -1; game.input.still = on; wheel.classList.toggle('on', on); btn.classList.toggle('on', on); if (on) { sync(); paint(); } }
function pick(i) { if (i !== hot) { hot = i; if (open) paint(); } }
function done() { const i = hot, q = page; show(false); if (i < 0) return; page = q; use(i); page = page === 'moves' && open ? page : ''; }
/** Short press: use what is in your hand, or leave the wheel open. */
function tap() { if (!hand.act()) show(true, true); face(); }

const ready = () => !!game && !document.querySelector('#boot:not(.hidden)') && getComputedStyle(document.querySelector('#phoneModalV2') || document.head).display === 'none';
function face() { if (!btn) return; const k = held.id || ''; if (k === was) return; was = k; btn.innerHTML = k ? ICON[k] : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="3.4"/><path d="M12 2.5v6.1M12 15.4v6.1M2.5 12h6.1M15.4 12h6.1"/></svg>'; btn.classList.toggle('full', !!k); btn.setAttribute('aria-label', k ? `Use the ${k}; hold for your things` : 'Your things: hold and choose'); }
function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); const mk = (id, label) => { const b = document.createElement('button'); b.id = id; b.className = 'blRound'; b.type = 'button'; b.setAttribute('aria-label', label); return b; };
  jump = mk('blJump', 'Jump'); jump.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path class="j" d="M12 15V4M7 9l5-5 5 5M5 20h14"/><path class="h" d="M12 18.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13M5 5.2a9.8 9.8 0 0 0 0 13.6M19 5.2a9.8 9.8 0 0 1 0 13.6M12 8.6v4M12 15.4v.1"/></svg>'; gas = mk('blGas', 'Full throttle'); gas.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l7-7 7 7M5 19.5l7-7 7 7"/></svg>'; btn = mk('blWheelBtn', 'Your things'); wheel = document.createElement('div'); wheel.id = 'blWheel'; wheel.innerHTML = '<svg viewBox="-200 -200 400 400" role="listbox" aria-label="Your things"></svg>'; svg = wheel.firstChild;
  jump.addEventListener('pointerdown', e => { e.preventDefault(); if (!jump.classList.contains('car')) return game.player.jump.press(); try { jump.setPointerCapture(e.pointerId); } catch { /* a pointer that is already gone */ } globalThis.BerlinWalk3D?.handBrake(true); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) jump.addEventListener(ev, () => globalThis.BerlinWalk3D?.handBrake(false));
  gas.addEventListener('pointerdown', e => { e.preventDefault(); try { gas.setPointerCapture(e.pointerId); } catch { /* a pointer that is already gone */ } gas.classList.add('on'); globalThis.BerlinWalk3D?.throttle(true); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) gas.addEventListener(ev, () => { gas.classList.remove('on'); globalThis.BerlinWalk3D?.throttle(false); });
  btn.addEventListener('pointerdown', e => { e.preventDefault(); if (open) { show(false); drag = null; return; } try { btn.setPointerCapture(e.pointerId); } catch { /* a pointer that is already gone */ } drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: setTimeout(() => drag && show(true), HOLD) }; });
  btn.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const x = e.clientX - drag.x, y = e.clientY - drag.y, d = Math.hypot(x, y); if (!open && d > REACH) { clearTimeout(drag.t); show(true); } if (open) pick(d > REACH ? at(x, y) : -1); });
  btn.addEventListener('pointerup', e => { if (!drag || e.pointerId !== drag.id) return; clearTimeout(drag.t); drag = null; if (open) done(); else tap(); }); btn.addEventListener('pointercancel', () => { if (drag) clearTimeout(drag.t); drag = null; show(false); });
  const slice = e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400 - 200, y = (e.clientY - r.top) / r.height * 400 - 200, d = Math.hypot(x, y); return d < 72 || d > 205 ? -1 : at(x, y); }; let down = false;
  svg.addEventListener('pointerdown', e => { e.preventDefault(); down = true; pick(slice(e)); }); svg.addEventListener('pointermove', e => { if (down || e.pointerType === 'mouse') pick(slice(e)); }); svg.addEventListener('pointerup', e => { if (!down) return; down = false; pick(slice(e)); done(); }); svg.addEventListener('pointercancel', () => { down = false; pick(-1); });
  document.addEventListener('pointerdown', e => { if (open && sticky && !wheel.contains(e.target) && e.target !== btn && !e.target.closest?.('#leftZone')) show(false); }, { passive: true });
  for (const el of [jump, gas, btn, wheel]) for (const ev of ['pointerdown', 'touchstart', 'mousedown', 'click']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); document.body.append(jump, gas, btn, wheel); face();
}
function keys() {
  let q = 0, mx = 0, my = 0; const no = e => /^(input|textarea|select)$/i.test(e.target?.tagName) || e.target?.isContentEditable || e.metaKey || e.ctrlKey || e.altKey;
  addEventListener('keydown', e => { if (no(e) || e.repeat) return; if (e.code === 'KeyQ') { if (open) return show(false); q = performance.now(); mx = my = 0; show(true); } else if (open && /^Digit[1-8]$/.test(e.code)) { hot = +e.code[5] - 1; q = 0; done(); } else if (open && e.key === 'Escape') show(false); });
  addEventListener('keyup', e => { if (e.code !== 'KeyQ' || !q) return; const quick = performance.now() - q < 260; q = 0; if (!open) return; if (hot >= 0) return done(); show(false); if (quick) { tap(); if (open && document.pointerLockElement) document.exitPointerLock?.(); } });
  addEventListener('mousemove', e => { if (!q || !open) return; mx += e.movementX || 0; my += e.movementY || 0; const d = Math.hypot(mx, my); if (d > 90) { mx *= 90 / d; my *= 90 / d; } pick(d > 18 ? at(mx, my) : -1); }); addEventListener('blur', () => { q = 0; if (open) show(false); });
}
let readyAt = 0, isReady = false;   // asking the page how it looks makes the browser work it all out again: six times a second is enough
function look() { if (!game) return; const now = performance.now(); if (now - readyAt > 160) { readyAt = now; isReady = ready(); } const on = isReady, W = globalThis.BerlinWalk3D, out = !!game.player.__walk3d, bike = out && !!W?.bike?.(), car = out && !!W?.car?.(), busy = out && W?.busy?.(); if (!on && open) show(false); jump.classList.toggle('bike', !!bike); if (jump.classList.contains('car') !== car) { jump.classList.toggle('car', car); jump.setAttribute('aria-label', car ? 'Hand brake' : 'Jump'); } const j = on && (!busy || bike || car) ? 'grid' : 'none', b = on ? 'grid' : 'none'; if (jump.style.display !== j) jump.style.display = j; const g = on && out && W?.wheel?.() ? 'grid' : 'none'; if (gas.style.display !== g) { gas.style.display = g; if (g === 'none') gas.classList.remove('on'); } if (btn.style.display !== b) btn.style.display = b; face(); }

/** For the bag: a switch behind everything that can be used. */
globalThis.BerlinWheel = { can, has: id => !!state?.slots.includes(id), toggle, own: () => Object.entries(OWN).map(([id, [n, e]]) => [id, n, e]), use: id => { const i = state.slots.indexOf(id); if (i >= 0) use(i); }, status: () => ({ slots: [...state.slots], held: held.id, open, sprays: hand?.sprays.length, left: hand?.left, air: game?.player.air, y: game?.player.jump.y }), hand: () => hand, moves: () => ready() && gestures() };
globalThis.BerlinJump = () => ready() && game.player.jump.press();
(async () => { for (let i = 0; i < 900; i++) { const g = globalThis.__berlinMetroGame; if (g?.player?.jump && g.scene && g.ui && globalThis.BerlinStreet) { game = g; load(); hand = new HandHeld(g); moves.install(g, hand); build(); keys(); sync(); document.addEventListener('metro-economy-changed', () => { sync(); if (open) paint(); }); Tick.every('item-wheel', 250, look); return; } await Tick.sleep(150, 'boot.ItemWheel'); } })().catch(e => console.error('[Berlin Life] ItemWheel', e));
