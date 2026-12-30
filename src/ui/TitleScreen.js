// Berlin Life — TitleScreen (24 Dec 2026): the title, the main menu and what opens from it. One screen in three stages (data-stage of #boot): title → menu → load (ui/LoadingScreen.js).
//   Title.choose({ saves, last })   the menu; resolves with the save to play, or 'new'. saves = SaveSlots.list(), last = the one that was played last
//   train                           a life has just ended (life/Lives.js): straight on, without the menu
//   Title.leave()                   the picture fades and you are in the game
//   Title.back()                    from the game to the main menu (button in the app Me): the page starts again, straight at the menu
// The words, the picture and the line stand in index.html and styles.css, so that you see them at once. Settings here are the same keys that the game reads itself.
import { CREDITS } from '../data/credits.js';
import { Loading } from './LoadingScreen.js';
import { device } from '../state/Device.js';

const boot = document.getElementById('boot'), $ = q => boot.querySelector(q), sheet = $('.tl-sheet'), menu = $('.tl-menu'), MENU = 'berlin-to-menu', NEXT = 'berlin-next-life';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), euro = c => `€${((c || 0) / 100).toFixed(2)}`;
const mobile = matchMedia('(pointer: coarse)').matches || /iPad|iPhone|iPod/i.test(navigator.userAgent), START = 'Berlin Hauptbahnhof';
let ready = false, asked = false, train = false, open = '', take = null, saves = [];
try { asked = sessionStorage.getItem(MENU) === '1'; sessionStorage.removeItem(MENU); train = sessionStorage.getItem(NEXT) === '1'; sessionStorage.removeItem(NEXT); asked ||= train; } catch { /* private mode */ }

// ── sound: birds and wind of the Tiergarten, from the first tap until you are in the game ──
let ctx = null, vol = null;
async function sound() {
  if (ctx) return; const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return;
  try { ctx = new AC(); vol = ctx.createGain(); vol.gain.value = 0; vol.connect(ctx.destination); void ctx.resume?.()?.catch?.(() => {}); const raw = await (await fetch('/assets/sound/park.mp3')).arrayBuffer(), buf = await new Promise((ok, no) => { ctx.decodeAudioData(raw, ok, no)?.catch?.(no); }); if (!ctx) return; const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(vol); s.start(); level(); } catch { /* no sound: the menu works without */ }
}
const level = () => vol?.gain.setTargetAtTime(get('berlin-ambience') === '0' || document.hidden ? 0 : 0.6, ctx.currentTime, 0.8);
document.addEventListener('visibilitychange', level);

// ── the stages ──
function stage(s) { boot.dataset.stage = s; size(); }
const size = () => boot.style.setProperty('--band', $('.tl-band').offsetHeight + 'px');
function begin() { asked = true; void sound(); if (ready) stage('menu'); }
const tap = () => { if (boot.dataset.stage === 'title') begin(); };
boot.addEventListener('click', tap); addEventListener('resize', size);
addEventListener('keydown', e => { if (boot.classList.contains('hidden')) return; if (e.key === 'Escape') close(); else if (boot.dataset.stage === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); begin(); menu.querySelector('button')?.focus(); } });

// ── what opens above the line ──
function close() { const was = open; open = ''; sheet.hidden = true; sheet.innerHTML = ''; mark(); if (was && document.activeElement === document.body) menu.querySelector(`[data-go="${was}"]`)?.focus(); }
const mark = () => menu.querySelectorAll('button').forEach(b => { if (b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded', String(b.dataset.go === open)); });
function show(name) { if (open === name) return close(); open = name; sheet.innerHTML = SHEETS[name](); sheet.setAttribute('aria-label', sheet.querySelector('h2').textContent); sheet.hidden = false; sheet.scrollTop = 0; size(); mark(); }
const day = t => { if (!t) return ''; const d = new Date(t), h = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5); return `, played ${n < 1 ? 'today' : n === 1 ? 'yesterday' : 'on ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} at ${h}`; };
const name = s => (s.id === 'main' ? 'Your game' : 'Kept test save'), facts = s => s.next ? 'Somebody with a suitcase gets off the train' : `Day ${s.day}, ${euro(s.cents)}`;
const PICTURE = [['laag', 'Low'], ['midden', 'Medium'], ['hoog', 'High'], ['ultra', 'Ultra']];
const SWITCHES = [['berlin-ambience', 'City sounds', 'Traffic, birds, footsteps and the hum of the stations.', 1], ['berlin-announce', 'Stop announcements', 'A German voice names the next station.', 1], ['berlin-voices', 'Voices in the street', 'Some people you pass say their line out loud.', 1], ['berlin-easy-drive', 'Easy driving', 'The car brakes for people and stays out of trouble.', 0]];
const isOn = ([k, , , on]) => (on ? get(k) !== '0' : get(k) === '1');
const SHEETS = {
  load: () => `<h2>Load game</h2>${saves.map(s => `<button class="row" data-save="${s.id}"><span><b>${name(s)}</b><small>${facts(s)}${s.where ? ', ' + esc(s.where) : ''}${day(s.savedAt)}</small></span><span class="play">Play</span></button>`).join('')}`,
  new: () => { const s = saves.find(q => q.id === 'main'); return `<h2>Start a new game?</h2><p>This replaces your game on day ${s.day} with ${euro(s.cents)}. You cannot get it back.${saves.some(q => q.id === 'test') ? ' Your kept test save stays.' : ''}</p><div class="do"><button data-save="new" class="go">Start new game</button><button data-close>Keep my game</button></div>`; },
  settings: () => { const q = PICTURE.some(p => p[0] === get('berlinLife.quality')) ? get('berlinLife.quality') : mobile ? 'midden' : 'hoog'; return `<h2>Settings</h2><div class="row wrap"><span><b>Picture</b><small>${device.crashed || device.lean > (device.phone ? 1 : 0) ? 'The memory was full last time, so the city is drawn lighter now. Choose a picture to try the full one again.' : 'Lower runs smoother, higher looks better.'}</small></span><span class="seg">${PICTURE.map(([k, n]) => `<button data-pic="${k}" aria-pressed="${k === q}">${n}</button>`).join('')}</span></div>${SWITCHES.map((s, i) => `<button class="row" role="switch" aria-checked="${isOn(s)}" data-sw="${i}"><span><b>${s[1]}</b><small>${s[2]}</small></span><span class="sw"></span></button>`).join('')}<div class="row"><span><b>Controls</b><small>${mobile ? 'Left thumb walks, right thumb looks around. The yellow button does what it says.' : 'Walk with WASD or the arrows, click to look around with the mouse, Esc lets go. E is the yellow button, space jumps, P is your phone, M is the map.'}</small></span></div>`; },
  credits: () => `<h2>Credits</h2><div class="credits">${CREDITS}</div>`,
};
sheet.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.save) return pick(b.dataset.save); if ('close' in b.dataset) return close();
  if (b.dataset.pic) { put('berlinLife.quality', b.dataset.pic); device.reset(); sheet.querySelectorAll('[data-pic]').forEach(q => q.setAttribute('aria-pressed', String(q === b))); }
  if (b.dataset.sw) { const s = SWITCHES[+b.dataset.sw], v = !isOn(s); put(s[0], v ? '1' : '0'); b.setAttribute('aria-checked', String(v)); level(); }
});
boot.querySelector('.tl-scene').addEventListener('click', () => { if (open) close(); });

function pick(id) { if (!take) return; const s = saves.find(q => q.id === id); Loading.goal = s?.next ? START : s?.where || (s ? 'Berlin' : START); close(); void sound(); stage('load'); const t = take; take = null; requestAnimationFrame(() => setTimeout(() => t(id), 30)); }

export const Title = {
  choose(o) {
    saves = o.saves; const now = saves.find(s => s.id === o.last) || saves.find(s => s.id === 'main') || saves[0], own = saves.some(s => s.id === 'main'), item = (go, text, sub = '', cls = '', opens = true) => `<button type="button" data-go="${go}" class="${cls}"${opens ? ' aria-expanded="false"' : ''}><b>${text}</b><i></i>${sub ? `<small>${sub}</small>` : ''}</button>`;
    menu.innerHTML = (now ? item('continue', 'Continue', `${now.where && !now.next ? esc(now.where) + '<br>' : ''}${facts(now)}${now.id === 'test' ? ', test save' : ''}`, 'first', false) : '') + item('new', 'New game', now ? '' : 'Make your character and arrive in Berlin.', now ? '' : 'first', own) + (saves.length > 1 ? item('load', 'Load game') : '') + item('settings', 'Settings') + item('credits', 'Credits');
    menu.onclick = e => { const b = e.target.closest('button'); if (!b) return; const go = b.dataset.go; if (go === 'continue') pick(now.id); else if (go === 'new' && !own) pick('new'); else show(go); };
    ready = true; $('.tl-tap').textContent = 'Tap to begin'; if (!mobile) $('.tl-tap').textContent = 'Click to begin';
    if (asked) stage('menu'); return new Promise(ok => { take = ok; if (train && now?.next) pick(now.id); });   // you got on the train: no menu in between
  },
  leave() {
    const f = document.createElement('div'); f.className = 'tl-fade'; f.style.cssText = 'opacity:1;--p:100'; f.append($('.tl-scene')); boot.classList.add('hidden'); document.body.append(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 1000);
    if (ctx) { const c = ctx; vol.gain.cancelScheduledValues(c.currentTime); vol.gain.setTargetAtTime(0, c.currentTime, 0.35); ctx = vol = null; setTimeout(() => c.close?.(), 1600); }
  },
  back() { globalThis.BerlinSaveSlots?.saveNow(); try { sessionStorage.setItem(MENU, '1'); } catch { /* private mode */ } location.reload(); },
};
Loading.leave = () => Title.leave();
