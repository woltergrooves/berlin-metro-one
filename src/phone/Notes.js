// Berlin Life — phone/Notes: what comes in on your telephone, on a card above the buttons at the bottom right (24 Dec 2026). Everything goes through ping() (phone/ping.js).
//   At most two cards (one on a telephone that lies on its side), the newest one next to the telephone; the rest waits. Tap = open the app (a message: that chat). Push to the right = away. It never lies over the yellow button: then it stands above it.
//   It waits while you look at something else: the telephone itself, the map, a mirror, the character creator, a book, the loading card.
import { Tick } from '../state/Tick.js';
import { phone } from './ping.js';
import { NAMES } from '../data/chats.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), $ = q => document.querySelector(q), MOST = () => (innerHeight < 480 ? 1 : 2), WAITING = 6;
const CSS = `#blNotes{position:fixed;z-index:16019;right:12px;bottom:136px;width:min(330px,calc(100vw - 24px));display:flex;flex-direction:column;gap:8px;pointer-events:none;font-family:-apple-system,"SF Pro Text",system-ui,Arial}
#blNotes button{position:relative;display:flex;gap:11px;align-items:flex-start;width:100%;margin:0;padding:11px 14px 12px 11px;border:0;border-radius:20px;background:linear-gradient(180deg,#2b2e36f5,#1c1e24f5);color:#fff;text-align:left;font:inherit;cursor:pointer;pointer-events:auto;touch-action:pan-y;-webkit-tap-highlight-color:transparent;box-shadow:0 10px 30px #0008,0 1px 3px #0006,inset 0 0 0 .5px #ffffff2e,inset 0 1px 0 #ffffff1f;transform-origin:calc(100% - 20px) 100%;animation:blNoteIn .42s cubic-bezier(.2,1.1,.3,1) both;transition:transform .22s ease-out,opacity .22s ease-out}
#blNotes button.out{opacity:0;transform:translateX(calc(100% + 30px))}#blNotes button.old{transform:scale(.965);opacity:.93}#blNotes button.old.out{transform:translateX(calc(100% + 30px))}#blNotes button:focus-visible{outline:3px solid #f0c419;outline-offset:2px}
#blNotes .ic{position:relative;flex:none;width:42px;height:42px}#blNotes .ic i{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:11px;font:normal 23px/1 system-ui;box-shadow:inset 0 0 0 .5px #ffffff40}#blNotes .ic.who i{border-radius:50%;font:600 20px/1 -apple-system,system-ui,Arial}#blNotes .ic u{position:absolute;right:-4px;bottom:-4px;display:flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:6px;font-size:11px;text-decoration:none;box-shadow:0 0 0 2px #22252b}
#blNotes .tx{flex:1;min-width:0}#blNotes .tx b{display:flex;gap:10px;align-items:baseline;justify-content:space-between;font-size:15px;line-height:1.25;font-weight:650}#blNotes .tx b span{overflow-wrap:anywhere}#blNotes .tx b small{flex:none;font-size:12.5px;font-weight:400;color:#b9bcc6}#blNotes .tx p{margin:2px 0 0;font-size:14.5px;line-height:1.32;color:#eceef2;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;overflow-wrap:anywhere}
@keyframes blNoteIn{from{opacity:0;transform:translateY(26px) scale(.82)}}@keyframes blBuzz{0%,100%{transform:rotate(0)}15%,45%,75%{transform:rotate(-7deg)}30%,60%,90%{transform:rotate(7deg)}}#phoneBtnV2.buzz{animation:blBuzz .5s linear}
html.bl-phone #blNotes,html.bl-map #blNotes,html.bl-look #blNotes,html.bl-make #blNotes{visibility:hidden}html.bl-phone #blNotes *,html.bl-map #blNotes *,html.bl-look #blNotes *,html.bl-make #blNotes *{pointer-events:none}@media (max-height:480px){#blNotes{width:min(300px,42vw)}#blNotes .tx p{-webkit-line-clamp:2}}
@media (prefers-reduced-motion:reduce){#blNotes button,#phoneBtnV2.buzz{animation:none;transition:none}}`;
let box = null, apps = {}, open = null; const wait = [], cards = [];

const away = () => /\bbl-(phone|map|look|make|read)\b/.test(document.documentElement.className) || !!$('#boot:not(.hidden)');
/** Just above the telephone; above the yellow button or the bar when those are in the way. */
function place() {
  if (!cards.length) return; const b = $('#phoneBtnV2')?.getBoundingClientRect(), H = innerHeight, W = innerWidth, seen = b && b.height > 0, up = ['#blJump', '#blWheelBtn'].map(q => $(q)?.getBoundingClientRect()).filter(r => r?.height), top = seen ? Math.min(b.top, ...up.map(r => r.top)) : H - 126; box.style.right = Math.max(10, seen ? W - b.right : 12) + 'px';
  let low = H - top + 12; const w = box.offsetWidth, h = box.offsetHeight, x1 = W - Math.max(10, seen ? W - b.right : 12) - w; for (const q of ['#walk3dBar', '#walk3dGo', '#interactionButton', '#carRadio']) { const e = $(q), r = e?.getBoundingClientRect(); if (r?.height && getComputedStyle(e).visibility !== 'hidden' && r.right > x1 - 6 && r.top < H - low && r.bottom > H - low - h) low = H - r.top + 10; } box.style.bottom = Math.min(low, H - h - 8) + 'px';
}
function drop(c) { if (c.gone) return; c.gone = true; c.el.classList.add('out'); setTimeout(() => { c.el.remove(); cards.splice(cards.indexOf(c), 1); place(); next(); }, 230); }
/** Somebody writes: a round picture with the first letter, and the app small in the corner. Everything else: the app. */
function face(n, A) { const who = n.name; return who ? `<span class="ic who"><i style="background:${NAMES[n.from]?.[1] || '#5a5a66'}">${esc([...who][0])}</i><u style="background:${A.bg}">${A.icon}</u></span>` : `<span class="ic"><i style="background:${A.bg};color:${A.text || '#fff'}">${A.icon}</i></span>`; }
function next() {
  if (!wait.length || cards.filter(c => !c.gone).length >= MOST() || cards.length > MOST() || away()) return; const n = wait.shift(), A = apps[n.app] || { name: 'Phone', icon: '📱', bg: '#3a3f78' }, el = document.createElement('button'), c = { el, n, left: Math.min(9500, 4200 + n.text.length * 45) + wait.length * -400 };
  el.type = 'button'; el.innerHTML = `${face(n, A)}<span class="tx"><b><span>${esc(n.name || n.title || A.name)}</span><small>now</small></b><p>${esc(n.text)}</p></span>`; el.setAttribute('aria-label', `${n.name || A.name}: ${n.text}`); for (const e of ['touchstart', 'mousedown', 'pointerup']) el.addEventListener(e, q => q.stopPropagation(), { passive: true });
  let x = null, dx = 0; el.onpointerdown = e => { e.stopPropagation(); x = e.clientX; dx = 0; }; el.onpointermove = e => { if (x === null || !e.buttons) return; dx = Math.max(0, e.clientX - x); if (dx > 6) { el.style.transition = 'none'; el.style.transform = `translateX(${dx}px)`; } }; const end = () => { if (x === null) return; x = null; el.style.transition = ''; el.style.transform = ''; if (dx > 60) drop(c); }; el.addEventListener('pointerup', end); el.onpointercancel = el.onpointerleave = end;
  el.onclick = e => { e.stopPropagation(); if (dx > 6) return; for (const q of [...cards]) if (q.n.app === n.app && q.n.from === n.from) drop(q); open(n.app, n.from); };
  for (const q of cards) q.el.classList.add('old'); cards.push(c); box.append(el); place(); const b = $('#phoneBtnV2'); if (b) { b.classList.remove('buzz'); void b.offsetWidth; b.classList.add('buzz'); }
}
/** list: APPS of PhoneSkin.js · to(app, id): open the telephone there */
export function install(list, to) {
  if (box) return; apps = Object.fromEntries(list.map(a => [a.tab, a])); open = to; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); box = document.createElement('div'); box.id = 'blNotes'; box.setAttribute('role', 'status'); document.body.append(box);
  phone.show = n => { const m = { ...n }; if (m.from) m.name ||= NAMES[m.from]?.[0] || m.from[0].toUpperCase() + m.from.slice(1); if (wait.some(q => q.text === m.text) || cards.some(q => q.n.text === m.text)) return; wait.push(m); if (wait.length > WAITING) wait.shift(); next(); };
  let t = performance.now(); Tick.every('phone.notes', 250, () => { const n = performance.now(), dt = Math.min(1000, n - t); t = n; if (document.hidden || away()) return; for (const c of [...cards]) if (!c.gone && (c.left -= dt) < 0) drop(c); place(); next(); });
}
