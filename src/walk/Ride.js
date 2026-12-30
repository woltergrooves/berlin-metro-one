// Berlin Life — walk/Ride: riding a train, tram or bus through the city, and the people who ride along, also below ground.
import * as THREE from 'three';
import { clock } from '../state/Clock.js';
import { NAV } from '../city/CityStream.js';
import { H } from '../city/CityHeights.js';
import { FLOOR } from '../people/Crowd.js';
import { AREA, EYE, you } from './Player.js';
import { game, city, setPos } from './City.js';
import { getOff, toPlatform } from './Platforms.js';
import { under } from './Below.js';
import { _e } from './Frame.js';
import { life2 } from './World.js';
import { action, showBar, fade } from './Screen.js';
import { off } from './Regio.js';
import { dive } from './Airport.js';
import { dive as amsDive, off as amsOff } from './Ams.js';

// Riding along: you stand at the front window.
export function ride(p) {
  const q = city.rail.passenger();
  if (q?.over && q.under && (amsDive(q) || dive(q))) return null;
  if (q?.over && q.under) { if (ride.dark !== q.id && globalThis.BerlinRealService?.dive(q.id)) { fade(false); return null; } if (ride.dark !== q.id) { ride.dark = q.id; fade(true, 'Tunnel'); } const o = city.rail.vehicles.find(v => v.id === q.id); action('', null); if (o) { setPos(o.P[0], o.P[1], AREA.y + EYE); return [o.P[0], o.P[1]]; } }
  if (ride.dark && q && !q.over) { ride.dark = null; fade(false); }
  if (!q || q.over) { if (ride.dark) { ride.dark = null; fade(false); } stopRide(q); return null; } if (you.riding.yaw === null) { if (!you.riding.keep) { p.yaw = q.yaw; p.pitch = 0; } } else { let d = q.yaw - you.riding.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d; } you.riding.yaw = q.yaw; setPos(q.x, q.z, AREA.y + q.y + EYE - 0.15); you.riding.q = q; H.floor = Math.min(0, q.h); { const n = performance.now(); const R = city.rail.ride, u = q.kind === 'u', fx = -Math.sin(q.yaw), fz = -Math.cos(q.yaw), ox = u ? R.ox : 0, oz = u ? R.oz : 0; life2.ride(Math.min(0.1, (n - (ride.t || n)) / 1000), { id: q.id, s: q.s, l: R.l, stop: !!q.stop, x: q.x, z: q.z, eye: _e.set(q.x, q.y + EYE - 0.15, q.z), host: life2.root, at: { x: q.x - fx * ox + fz * oz, y: q.y - 0.15, z: q.z - fz * ox - fx * oz }, f: [fx, fz], r: [-fz, fx], ox, oz, lo: -9.5, hi: 9.5, fix: !u }); ride.t = n; const h = life2.aboard.at(); if (h && (h.hold || !q.stop)) { action(h.text, h.fn); return [q.x, q.z]; } }
  { const T = game.metroEconomy?.ticket, ok = q.ams || T && (T.type === 'AB' ? (T.remainingMinutes ?? 0) > 0 : (T.remainingStops ?? 0) > 0); if (!q.stop && !ok) action('🎫 Buy a ticket · AB €4.00', buyTicket); else action(q.stop ? `Get off · ${q.stop.replace(/^(S\+U|S|U) /, '')}` : '', () => { if (q.ams && q.kind !== 't' && amsOff(q)) return; if (q.kind === 'r' && off(q) || q.kind === 'u' && getOff(q)) return; q.h < 1 || q.kind === 't' || q.kind === 'b' ? stopRide(q) : toPlatform(q); }); } if (q.end && q.stop) { game.ui?.notify?.(`${q.stop} · last stop`); if (q.ams && q.kind !== 't' && amsOff(q)) return null; if (q.kind === 'r' && off(q) || q.kind === 'u' && getOff(q)) return null; if (q.h < 1 || q.kind === 't' || q.kind === 'b') stopRide(q); else toPlatform(q); return null; } return [q.x, q.z];
}
/** Below ground: the same people get on (OnTheWay.js). After the player has moved, so that nobody shakes. */
export let below2 = null, hushed = false;
/** The bars at the top make room for what somebody says (HudSkin.js). */
const hush = on => { if (on !== hushed) { hushed = on; document.documentElement.classList.toggle('bl-talk', on); } };
export function company(p, dt) {
  const w = p.__walk3d || !life2 ? null : under; if (!w?.riding || !w.id) { if (below2?.on) { below2.on = false; hush(false); life2.rideOver(); action('', null); } return; } if (!below2) { below2 = { g: new THREE.Group(), on: false }; below2.g.name = 'Prop_Company'; game.scene.add(below2.g); }
  const t = p.__lineTrain, r = p.__lineRide, a = p.activeTrain, P = p.position, o = t ? { ox: r.ox, oz: r.oz, f: [1, 0], r: [0, 1], m: r.ox > 0 ? 12.5 : -12.5 } : a ? { ox: P.z - a.group.position.z, oz: P.x - a.trackX, f: [0, 1], r: [1, 0], m: 0 } : { ox: p.__u8LocalX ?? 0, oz: p.__u8LocalZ ?? 0, f: [1, 0], r: [0, 1], m: 0 }; below2.on = true;
  life2.ride(Math.min(0.1, dt), { id: w.id, s: w.s, l: w.l, stop: t ? t.state !== 'cruising' : (a?.timeline || game.metro.trainU8?.timeline)?.state !== 'cruising', x: w.x, z: w.z, eye: game.camera.position, host: below2.g, at: { x: P.x - o.f[0] * o.ox - o.r[0] * o.oz, y: P.y - EYE + (t?.template?.userData?.cabs ? 0 : FLOOR), z: P.z - o.f[1] * o.ox - o.r[1] * o.oz }, f: o.f, r: o.r, ox: o.ox, oz: o.oz, lo: o.m - 9.5, hi: o.m + 9.5 });
  const h = life2.aboard.at(); action(h?.text || '', h?.fn); hush(!!life2.talk);
}
function buyTicket() { if (!globalThis.BerlinStreet?.charge(400, 'Ticket Berlin AB', { where: 'BVG', src: 'bvg' })) return; const s = game.metroEconomy; s.ticket = { type: 'AB', remainingMinutes: 120, boughtAt: clock.minute }; globalThis.BerlinStreet.earn(0); game.ui?.notify?.('🎫 AB ticket · two hours'); }
export function stopRide(q) { if (!you.riding) return; life2?.rideOver(); if (q?.line === '200') document.dispatchEvent(new CustomEvent('metro-surface-arrived', { detail: { id: `walk-${Date.now()}`, line: '200' } })); you.riding = null; H.floor = 0; city.rail.ride = null; if (!q) return; const [sx, sz] = q.side, S = city.stream; let at = null; for (let r = 2; r < 14 && !at; r += 0.8) { const x = q.x + sx * r, z = q.z + sz * r, n = S.nav(x, z); if ((n === NAV.walk || n === NAV.path || n === NAV.yard) && S.free(x, z)) at = [x, z]; } setPos(...(at || S.freeNear(q.x, q.z))); showBar(true); }
