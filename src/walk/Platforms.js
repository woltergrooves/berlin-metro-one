// Berlin Life — walk/Platforms: stations above the street. Their platforms are part of the city (CityPlatforms.js): stand there, get on, get off.
import { HALF } from '../city/CityTrains.js';
import { H } from '../city/CityHeights.js';
import { you, status } from './Player.js';
import { game, city, build, setPos } from './City.js';
import { arrive, hide } from './Arrive.js';
import { goUnder, platformBelow } from './Stairs.js';
import { resetCam } from './Wheels.js';
import { stopRide } from './Ride.js';
import { roofs, decks, drive, life2 } from './World.js';
import { action, showBar, fade } from './Screen.js';

/** No longer on a platform (you do not move). */
export function standOff() { if (you.perch?.platform) you.perch = null; if (city) city.plats.on = null; }
/** Stand on the platform of an open-air station, at the top of its stairs. k = which of its platforms. Returns a promise; when the city will not load you get the old platform. */
export async function onto(line, idx, k = 0, spot = null) {
  if (onto.busy) return true; onto.busy = true; const p0 = game.player; try {
    fade(true, ''); const c = build(); await Promise.all([c.stations.ready, c.plats.ready]); const p = c.plats.find(line, idx, k); if (!p) throw new Error(`no platform ${line} ${idx}`); if (!p0.__walk3d) you.ctx = { name: p.n, line, returnKind: 'u8', index: 18 };
    const t = c.plats.top(p), [x, , z] = c.plats.spot(p, t.u, t.v); if (!p0.__walk3d || !c.stream.loaded(x, z, 60)) await arrive(x, z, true); else { roofs?.leave(); decks?.leave(); standOff(); if (drive?.kind) { drive.drop(); resetCam(); } you.riding = null; c.rail.ride = null; you.auto = null; you.stairY = 0; } await c.plats.ensure(p);
    stand(p, spot?.u ?? t.u, spot?.v ?? t.v, spot ? null : t.yaw); status.platforms = (status.platforms || 0) + 1; game.ui?.notify?.(`${line} · ${p.n}`); return true;
  } catch (e) { status.error = String(e); console.error('[City] platform', e); if (p0.__walk3d) hide(); onto.failed = performance.now(); platformBelow(line, idx); return false; } finally { onto.busy = false; setTimeout(() => fade(false), 80); }
}
export function stand(p, u, v, yaw = null) { you.perch = city.plats.stand(p, u, v); setPos(...you.perch.xz); if (yaw !== null) { game.player.yaw = yaw; game.player.pitch = 0; } action('', null); showBar(true); }
/** Through an open door into the train. d = CityRail.doorAt. */
export function getOn(d) {
  if (you.riding || game.player.air) return false; const { rail } = city; standOff(); rail.start(d.o, { unit: d.unit, ox: d.ox, oz: d.side * (HALF - 0.5) }); you.riding = { yaw: null, keep: true }; status.rides++; action('', null); showBar(true); return true;
}
/** Out of a U-Bahn train at an open-air platform: next to the door where you stand. → false when this stop has no platform here. */
export function getOff(q) {
  const li = city.rail.ride?.l.i, p = q?.at >= 0 ? city.plats.at(li, q.at) : null; if (!p?.g) return false; const side = p.t.find(t => t[0] === li && t[1] === q.at)[2], u = city.rail.vehicles.find(o => o.id === q.id)?.units?.[city.rail.ride.unit], R = city.rail.ride; if (!u) return false; const out = side * (HALF + 0.55), x = u.x + u.dx * R.ox - u.dz * out, z = u.z + u.dz * R.ox + u.dx * out;
  city.rail.ride = null; you.riding = null; H.floor = 0; life2?.rideOver(); const [a, b] = city.plats.loc(p, x, z), s = city.plats.sec(p, a); stand(p, Math.max(0.8, Math.min(p.U - 0.8, a)), Math.max(s.a + 0.3, Math.min(s.b - 0.4, b))); return true;
}
/** Off the train at a station above the street: onto its platform. */
export function toPlatform(q) {
  const HOST = { S3: 'S5', S7: 'S5', S75: 'S5', S9: 'S5', S1: 'S2', S25: 'S2', S26: 'S2', S15: 'S41', S42: 'S41', S45: 'S41', S46: 'S41', S47: 'S41', S8: 'S41', S85: 'S41' }; let b = null, bd = 330; for (const p of city.stations.places) for (const l of p.l) if (l[0] === q.line || l[0] === HOST[q.line]) { const d = Math.hypot(l[2] - q.x, l[3] - q.z) - (l[0] === q.line ? 60 : 0); if (d < bd) { bd = d; b = [l[0], l[1], p.n]; } } if (!b) return stopRide(q); fade(true, b[2]); setTimeout(() => { city.rail.ride = null; you.riding = null; H.floor = 0; life2?.rideOver(); goUnder(...b); setTimeout(() => fade(false), 250); }, 100);
}
