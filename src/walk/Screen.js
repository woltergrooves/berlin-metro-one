// Berlin Life — walk/Screen: what the city puts on the screen: the bar with the compass, the button, a choice, the black in between, and the texts at the top.
import { long } from '../city/CityRoute.js';
import { Crossing } from '../street/Crossing.js';
import { you, status } from './Player.js';
import { game, city, local } from './City.js';
import { descend } from './Stairs.js';
import { streetName } from './Frame.js';
import { target, way, via, secs, goTo } from './Way.js';
import { map, makeMap } from './OnMap.js';
import { shop } from './Rooms.js';
import { inAms } from '../city/Amsterdam.js';

let ui = null;
const CSS = `
html.bl-walk3d *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
#walk3dChoice{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(6,8,11,.55);font:600 15px system-ui,-apple-system,Arial}
#walk3dChoice .box{width:min(340px,88vw);background:#15181d;color:#fff;border-radius:18px;padding:18px 16px 14px;box-shadow:0 10px 40px rgba(0,0,0,.5)}
#walk3dChoice h3{margin:0 0 4px;font-size:17px}#walk3dChoice p{margin:0 0 14px;color:#aab2bc;font-weight:500;font-size:13px}
#walk3dChoice button{display:block;width:100%;margin:8px 0 0;padding:13px 14px;border:0;border-radius:12px;font:700 15px system-ui,-apple-system,Arial;text-align:left;cursor:pointer}
#walk3dChoice .a{background:#224f86;color:#fff}#walk3dChoice .b{background:#2a2f36;color:#fff}#walk3dChoice .c{background:none;color:#8d96a1;text-align:center;font-weight:600}
#walk3dChoice small{display:block;font-weight:500;font-size:12px;opacity:.75;margin-top:2px}
#walk3dBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 92px);z-index:30;display:none;gap:6px;align-items:center;background:rgba(16,18,22,.82);color:#fff;border-radius:14px;padding:6px 6px 6px 12px;font:700 13px system-ui,-apple-system,Arial}
#walk3dBar button{border:0;border-radius:10px;padding:8px 10px;font:700 12px system-ui,-apple-system,Arial;color:#fff;background:#2e343c;cursor:pointer}
#walk3dBar button.u{background:#224f86}
#walk3dGo{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 150px);z-index:31;display:none;border:0;border-radius:14px;padding:13px 20px;min-height:46px;font:800 15px system-ui,-apple-system,Arial;color:#1a1a1a;background:#f0c419;box-shadow:0 6px 22px rgba(0,0,0,.45);cursor:pointer;touch-action:manipulation}
#walk3dFade{position:fixed;inset:0;z-index:59;background:#080a0d;color:#fff;display:none;place-items:center;font:700 14px system-ui,-apple-system,Arial;pointer-events:none}`;
function ensureUi() {
  if (ui) return ui; const st = document.createElement('style'); st.textContent = CSS + '#walk3dBar .t{max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#walk3dBar .arr{display:inline-block;transition:transform .3s}#walk3dCredit{position:fixed;right:calc(env(safe-area-inset-right,0px) + 6px);bottom:calc(env(safe-area-inset-bottom,0px) + 2px);z-index:20;font:500 9px system-ui,Arial;color:#fff;opacity:.6;text-shadow:0 1px 2px #000;pointer-events:none;display:none}'; document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'walk3dBar'; bar.innerHTML = '<span class="t"></span><button class="u"><span class="arr">↑</span> <span class="n">U-Bahn</span></button>'; bar.querySelector('.u').onclick = () => { const n = city?.stations.nearest(...local()); if (you.riding) return; if (target && !(n && n.d < 14)) { makeMap(); map.open(target); return; } if (n?.e.ams) { if (n.d < 14) n.e.ams(); else goTo(n.e.x, n.e.z, n.e.place.n, { own: true }); } else if (n && n.d < 14) descend(n.e); else if (n) goTo(n.e.x, n.e.z, n.e.place.n, { own: true }); else game.ui?.notify?.('No station nearby'); };
  const go = document.createElement('button'); go.id = 'walk3dGo'; go.onclick = () => actionFn?.(); const fadeEl = document.createElement('div'); fadeEl.id = 'walk3dFade'; const cr = document.createElement('div'); cr.id = 'walk3dCredit';  for (const el of [bar, go]) for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); document.body.append(bar, go, fadeEl, cr); return (ui = { bar, go, fade: fadeEl, credit: cr });
}
export let actionText = null, actionFn = null;
export function action(text, fn) { actionFn = fn; if (text === actionText) return; actionText = text; const b = ensureUi().go; b.textContent = text; b.style.display = text ? 'block' : 'none'; }
export function showBar(on) { const u = ensureUi(); u.bar.style.display = on && !you.inside ? 'flex' : 'none'; if (!on) action('', null); }
export function fade(on, text = '') { ensureUi(); if (on) Crossing.hold(game.renderer, () => game.renderer.render(game.scene, game.camera), text); else Crossing.release(); }
export function credit(on) { const c = ensureUi().credit, a = on && city && inAms(local()[0]); c.style.display = on ? 'block' : 'none'; if (c._a !== a) { c._a = a; c.textContent = a ? '© OpenStreetMap contributors · 3D BAG by TU Delft and 3DGI · Kadaster PDOK' : '© OpenStreetMap contributors · Geoportal Berlin'; } }
export function compass(x, z) {
  const u = ensureUi(); u.bar.querySelector('.t').textContent = you.riding?.q ? `${you.riding.q.line} · next: ${you.riding.q.next.replace(/^(S\+U|S|U) /, '')}` : streetName; u.bar.classList.toggle('near', !target); const n = target ? { e: target, d: way ? way.left : Math.hypot(target.x - x, target.z - z) } : city.stations.nearest(x, z); if (!n) return; const [gx, gz] = target && way ? way.aim : [n.e.x, n.e.z], a = Math.atan2(gx - x, -(gz - z)) + game.player.yaw; u.bar.querySelector('.arr').style.transform = `rotate(${a}rad)`; u.bar.querySelector('.n').textContent = `${target ? via && way ? `📍 ${target.name} · via ${via.name}` : '📍 ' + target.name : (n.e.ams ? '' : n.e.s ? 'S ' : 'U ') + n.e.place.n} · ${n.d < 1000 ? Math.round(n.d / 10) * 10 + ' m' : (n.d / 1000).toFixed(1) + ' km'}${target && way && !way.air ? ` · ${long(secs(way))}` : ''}`;
}
export function panel(title, text, opts) {
  ensureUi(); document.getElementById('walk3dChoice')?.remove(); const el = document.createElement('div'); el.id = 'walk3dChoice'; const box = document.createElement('div'); box.className = 'box'; const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = title; p.textContent = text; box.append(h, p); for (const [label, colour, fn] of opts) { const b = document.createElement('button'); b.className = colour ? 'a' : 'c'; b.textContent = label; if (colour) b.style.setProperty('background', colour, 'important'); b.onclick = () => { el.remove(); fn(); }; box.append(b); } el.append(box); for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); document.body.appendChild(el); return el;
}
export function hookHud(g) {
  const hud = g.ui; if (hud?.updatePlayer) { const h0 = hud.updatePlayer.bind(hud), q = id => document.querySelector(id); let hudAt = 0, hudKey = ''; hud.updatePlayer = function (player, ...args) {
    if (player?.__walk3d) { const t = performance.now(), k = `${you.inside}|${you.riding?.q?.stop}|${you.riding?.q?.next}|${streetName}`; if (k === hudKey && t - hudAt < 500) return; hudKey = k; hudAt = t; }   // every text change makes the browser lay out the page again
    h0(player, ...args); if (!player?.__walk3d) return; const badge = q('#hud')?.querySelector?.('.station-chip .u-badge'); if (badge) { badge.textContent = you.riding?.q?.line || (you.perch?.platform ? you.perch.p.line : 'B'); badge.style.background = you.riding?.q?.kind === 'r' ? '#c4121f' : '#224f86'; badge.style.color = '#fff'; } q('#routeProgress')?.classList?.add('hidden');
    const n = q('#stationName'), t = q('#trainStatus'), h = q('#hint'); const town = inAms(local()[0]) ? 'Amsterdam' : 'Berlin'; if (n) n.textContent = you.inside ? shop?.name : you.riding?.q ? `${you.riding.q.line} · ${you.riding.q.stop || you.riding.q.next}` : streetName || town; if (t) t.textContent = you.inside ? (shop?.p.kind === 'flat' ? 'Rosa-Luxemburg-Platz' : globalThis.BerlinStreet?.kind(shop?.p.kind)?.label || '') : you.riding ? 'Riding through the city' : `Outside · ${town}`; if (h) h.textContent = you.inside ? (shop?.p.make ? 'Look at something or somebody · the yellow button does it.' : shop?.p.kind === 'flat' ? 'Look at something to use it · the door takes you back outside.' : shop?.p.kind === 'restaurant' ? 'Sit down at the free chair to eat · the door takes you back outside.' : 'Look at something on the counter to buy it · the door takes you back outside.') : you.riding ? 'Look around · get off at any stop.' : 'Walk anywhere · blue U and green S signs lead down to the trains · step up to a tram or bus at a stop to get on.'; }; }
}
