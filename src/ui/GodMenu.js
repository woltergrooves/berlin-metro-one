// Berlin Life — GodMenu (⚡ GOD, bottom right): for testing and for getting somewhere quickly.
//   Teleport   chips U1 … S2 in the colour of the line, the stops of that line in a grid with the lines you can change to, and a search over all lines at once
//   Tools      time, money, tickets, a test inspector
// Others put their own things in it: flying and the weather below the title (street/Walk3D.js), the picture quality above the tools (state/RenderBase.js).
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { U8_STOPS, U8_Z_REL, U8_Y } from '../data/u8.js';
import { clock } from '../state/Clock.js';
import { money } from '../state/Money.js';
import { leaveU8, lineOf, standOnU8, u8Stop } from '../metro/Place.js';
import { newTicket, ticketValid } from '../metro/Tickets.js';
import { Kit } from '../metro/Kit.js';
import { palette } from '../metro/Paint.js';

const COLORS = { U1: '#55a822', U2: '#da421e', U3: '#16683d', U4: '#ffd900', U5: '#7e5330', U6: '#8c6dab', U7: '#528dba', U8: '#224f86', U9: '#f3791d', S5: '#eb7405', S41: '#ad5937', S2: '#007734', S1: '#da6ba2' }, TEST = { label: 'GOD menu', src: 'god', kind: 'test' };
const CSS = `
#god3{position:fixed;right:12px;bottom:14px;z-index:9300;background:#17191df2;color:#ffd928;border:1px solid #ffd92888;border-radius:11px;padding:9px 12px;font:900 12px Arial}
#gp3{display:none;position:fixed;z-index:17000;inset:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));background:#101114fa;color:#fff;border:1px solid #ffffff20;border-radius:16px;font-family:Arial;overflow:hidden auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain}
#gp3.on{display:block}
#gp3 button{border:0;border-radius:9px;padding:9px;background:#292c31;color:#fff;font-weight:800;touch-action:manipulation}
#gp3>.top3{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:7px;min-height:64px;box-sizing:border-box;padding:8px 10px;background:#101114;border-bottom:1px solid #ffffff20;color:#ffd928}
#gp3 #close3{margin-left:auto;min-width:112px;min-height:48px;background:#ffd928;color:#111;font:900 17px Arial;border-radius:10px}
#tp9{margin:4px 10px 8px;padding:8px 0 4px;border-radius:12px;background:#ffffff0c;border:1px solid #ffffff1c}
#gp3 h4{margin:0;padding:2px 10px 6px;color:#ffd928;font:900 13px Arial}#gp3 h4.t{padding:10px 12px 0}
#tabs3{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:6px;padding:0 10px 8px}
#gp3 #tabs3 button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;background:#24272c;border:2px solid transparent;min-height:46px}#gp3 #tabs3 button.on{border-color:var(--c);background:#33373e}#tabs3 small{color:#aaa;font:700 10px Arial}
#gp3 .tp9c{display:inline-block;min-width:26px;padding:2px 5px;border-radius:4px;font:900 12px Arial;text-align:center}#gp3 .tp9c.s{min-width:20px;padding:1px 3px;font-size:9px;margin-left:2px}
#search3{position:sticky;top:64px;z-index:4;display:block;width:calc(100% - 20px);box-sizing:border-box;margin:6px 10px;padding:11px;background:#25282d;color:#fff;border:0;border-radius:9px}#count3{display:block;padding:0 12px 6px;color:#aaa}
#list3{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:5px;padding:2px 10px 10px}
#gp3 #list3 button{display:flex;align-items:center;gap:5px;min-height:42px;padding:6px 8px;background:#24272c;border-left:4px solid var(--c);text-align:left;font:700 12px Arial}#gp3 #list3 .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#gp3 #list3 .t{flex:none;white-space:nowrap}#gp3 #list3 button.me{background:#3a3520;outline:1px solid #ffd92866}
#tools3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:8px 10px 28px}@media(max-width:700px){#tools3{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), chip = (id, small) => `<span class="tp9c${small ? ' s' : ''}" style="background:${COLORS[id]};color:${id === 'U4' ? '#1a1a1a' : '#fff'}">${id}</span>`;
let game = null, sel = null, panel = null; const $ = id => panel.querySelector('#' + id), L = id => globalThis.BerlinLines?.[id];

/** Every line that is in the game now, with the stops you can jump to. */
function lines() {
  return Object.keys(COLORS).flatMap(id => (id === 'U2' ? { id, stops: game.stations.map((s, i) => ({ name: s.name, i, to: [] })) } : id === 'U8' ? { id, stops: U8_STOPS.map((s, i) => ({ name: s.name, i, to: [] })) } : L(id)?.enter ? { id, stops: L(id).godStations.map(s => ({ name: s.name, i: s.index, to: (s.transfers || []).filter(t => COLORS[t] && t !== id) })) } : []));
}
function here() { const p = game.player, id = lineOf(p) || 'U2'; return { id, i: p.__line ? p.__lineStation : id === 'U8' ? u8Stop(p) : p.__walk3d ? -1 : game.stations.indexOf(p.currentStation) }; }
export function teleport(id, i) {
  const p = game.player, eye = CONFIG.player.eyeHeight; if (id !== 'U2' && id !== 'U8') { L(id).enter(i); return; } if (p.__line) L(p.__line)?.leave?.();   // first leave the other line properly (ride, place in the save)
  if (id === 'U8') { standOnU8(p, i, 4, game.stations.find(s => s.id === 'alexanderplatz').z + U8_Z_REL, eye + U8_Y); p.yaw = 0; } else { const s = game.stations[i]; leaveU8(p); p.position.set(2.75, eye, s.z + 4.5); p.yaw = p.pitch = 0; game.world.update(s.z); }
  game.ui.notify(`GOD → ${id} ${id === 'U8' ? U8_STOPS[i].name : game.stations[i].name}`);
}
function draw() {
  const all = lines(), h = here(), x = $('search3').value.trim().toLowerCase(); if (!all.some(l => l.id === sel)) sel = all.some(l => l.id === h.id) ? h.id : 'U2'; const l0 = all.find(l => l.id === sel);
  $('tabs3').innerHTML = all.map(l => `<button data-l="${l.id}" class="${l.id === sel ? 'on' : ''}" style="--c:${COLORS[l.id]}">${chip(l.id)}<small>${l.stops.length}</small></button>`).join('');
  const rows = x ? all.flatMap(l => l.stops.filter(s => s.name.toLowerCase().includes(x)).map(s => [l, s])) : l0.stops.map(s => [l0, s]); $('count3').textContent = x ? `${rows.length} stops found on all lines` : `${l0.id} · ${l0.stops[0]?.name} ⇄ ${l0.stops.at(-1)?.name} · ${l0.stops.length} stops`;
  $('list3').innerHTML = rows.map(([l, s]) => { const me = h.id === l.id && h.i === s.i; return `<button data-l="${l.id}" data-i="${s.i}" class="${me ? 'me' : ''}" style="--c:${COLORS[l.id]}">${x ? chip(l.id, true) : ''}<span class="n">${esc(s.name)}</span><span class="t">${me ? '📍' : x ? '' : s.to.map(t => chip(t, true)).join('')}</span></button>`; }).join('') || '<small style="padding:6px;color:#aaa">No stop found</small>';
}
const close = () => panel.classList.remove('on'), open = () => { panel.classList.add('on'); $('search3').value = ''; sel = here().id; draw(); panel.querySelector('.me')?.scrollIntoView({ block: 'nearest' }); };

function cash(cents) { money.earn(cents, TEST); game.metro.tickets.save(); game.ui.notify(`GOD + €${cents / 100}`); }
function ticket(type) { game.metroEconomy.ticket = newTicket(type); game.metro.tickets.save(); game.ui.notify(`GOD → ${type} ticket added`); }
let inspector = null;
/** Somebody in a blue uniform stands in front of you and looks at your ticket. */
function control() {
  if (inspector) return; close(); const P = palette(), k = new Kit(), navy = P.lam(0x172d47), dark = P.lam(0x15181c); k.post(navy, 0.21, 1.25, 0, 1.05, 0); k.add(P.lam(0xd5ad8d), new THREE.SphereGeometry(0.2, 12, 10).translate(0, 1.85, 0)); k.box(navy, 0.52, 0.09, 0.46, 0, 2.07, 0); k.box(dark, 0.27, 0.45, 0.16, 0.4, 1.08, 0.35); k.box(P.lam(0x5de08b), 0.18, 0.15, 0.04, 0.4, 1.12, 0.45); k.box(P.lam(0xf0c51a), 0.18, 0.2, 0.05, -0.2, 1.3, 0.2); for (const x of [-0.12, 0.12]) k.box(dark, 0.2, 0.85, 0.24, x, 0.4, 0);
  const g = (inspector = k.build('Inspector')), say = document.createElement('div'), p = game.player.position, yaw = game.player.yaw; g.position.set(p.x - Math.sin(yaw) * 2.8, p.y - 1.65, p.z - Math.cos(yaw) * 2.8); g.rotation.y = yaw; g.userData.outside = true; game.scene.add(g); say.style.cssText = 'position:fixed;left:50%;top:16%;transform:translateX(-50%);z-index:14000;background:#111e;color:#fff;border:2px solid #f0c51a;border-radius:12px;padding:10px 14px;font:800 14px Arial;pointer-events:none;max-width:80vw;text-align:center'; say.textContent = 'Guten Tag. Fahrausweise, bitte.'; document.body.append(say);
  setTimeout(() => { say.textContent = ticketValid(game.metroEconomy) ? 'Danke. Ticket ist gültig.' : 'Kein gültiger Fahrausweis.'; }, 900); setTimeout(() => { g.removeFromParent(); g.traverse(o => o.geometry?.dispose()); say.remove(); inspector = null; }, 3000);
}
const TOOLS = [['−1u', () => clock.addMinutes(-60)], ['+1u', () => clock.addMinutes(60)], ['12:00', () => clock.setHour(12)], ['23:00', () => clock.setHour(23)], ['+€10', () => cash(1000)], ['+€50', () => cash(5000)], ['+€100', () => cash(10000)], ['+AB', () => ticket('AB')], ['+Kurz', () => ticket('SHORT')], ['Spawn inspector', control]];

export function installGodMenu(g) {
  game = g; document.head.insertAdjacentHTML('beforeend', `<style id="godStyle">${CSS}</style>`); document.body.insertAdjacentHTML('beforeend', '<button id="god3">⚡ GOD</button><section id="gp3"><div class="top3"><b>⚡ GOD MENU</b><button id="close3" type="button" aria-label="Close the GOD menu">✕ Close</button></div><div id="tp9"><h4>🚇 Teleport</h4><div id="tabs3"></div><input id="search3" placeholder="Search a stop on all lines…"><small id="count3"></small><div id="list3"></div></div><h4 class="t">🛠 Tools</h4><div id="tools3"></div></section>');
  panel = document.querySelector('#gp3'); document.querySelector('#god3').onclick = open; $('close3').onclick = close; $('search3').oninput = draw; addEventListener('keydown', e => { if (e.key === 'Escape') close(); }); for (const ev of ['pointerdown', 'touchmove', 'touchstart']) panel.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  $('tabs3').onclick = e => { const b = e.target.closest('button'); if (b) { sel = b.dataset.l; $('search3').value = ''; draw(); } }; $('list3').onclick = e => { const b = e.target.closest('button'); if (b) { close(); teleport(b.dataset.l, +b.dataset.i); } };
  for (const [text, fn] of TOOLS) { const b = document.createElement('button'); b.textContent = text; b.onclick = fn; $('tools3').append(b); } globalThis.BerlinRender?.mountGod?.(panel, $('tools3')); (globalThis.BerlinDev ??= {}).GodTeleport = { teleport };
}
