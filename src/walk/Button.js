// Berlin Life — walk/Button: the one yellow button. What it says, from the most urgent to the least: the first that has something to say wins.
import { EYE, you, status } from './Player.js';
import { game, city } from './City.js';
import { fly } from './Flight.js';
import { looseSpot, signPlace } from './Doors.js';
import { take, park } from './Wheels.js';
import { ground2, fairs, quarters, roofs, today, lost, days, drive, points, life2, finds, law, bodies, night2, mine2 } from './World.js';
import { goInside } from './Rooms.js';
import { action, showBar } from './Screen.js';
import { inRing } from '../state/Rush.js';
import { at as regioAt } from './Regio.js';
import { inAms } from '../city/Amsterdam.js';
import { at as amsAt, pay } from './Ams.js';

export function offer(x, z) {
  if (you.perch) { const a = you.perch.at(x, z); return action(a?.text || '', a?.fn); }
  if (inAms(x)) return offerAms(x, z);
  const lh = !fly?.on && mine2.at(x, z, true); if (lh) return action(lh.text, lh.fn);
  if (ground2?.act) { const a = ground2.at(x, z); return action(a.text, a.fn); }
  const en = life2.at(x, z); if (en?.hold) return action(en.text, en.fn); if (!drive.kind) { const f = finds.at(x, z), b = en || f; if (b) return action(b.text, b.fn); }
  if (drive.kind === 'bike' && drive.speed >= 1.1) return action('🔔 Ring the bell', () => drive.ring()); const uw = drive.kind === 'car' && drive.speed < 1.1 && (night2.wheel(x, z) || mine2.wheel(x, z)); if (uw) return action(uw.text, uw.fn); if (drive.kind) return action(drive.speed < 1.1 ? `Park here${drive.cost() ? ` · €${(drive.cost() / 100).toFixed(2)}` : ''}` : '', park);
  const li = !fly?.on && mine2.at(x, z); if (li) return action(li.text, li.fn);
  const hu = bodies.at(x, z); if (hu) return action(hu.text, hu.fn);
  const qa = !fly?.on && quarters.at(x, z); if (qa) return action(qa.text, qa.fn);
  const L = city.life, b = L.bottleAt(x, z); if (b) return action('♻ Pick up the bottle', () => { const n = L.take(b); finds.bottles(n); today.count('pfand', n); globalThis.BerlinStreet?.addPfand?.(n); });
  if (!fly?.on) { const a = lost.at(x, z) || roofs.at(x, z) || days.at(x, z); if (a) return action(a.text, a.fn); }
  const re = !fly?.on && regioAt(x, z); if (re) return action(re.text, re.fn);
  const at = points.at(x, z); if (at && !at.bare) return action(at.text, at.fn);
  const v = city.rail.board(x, z, game.player.position.y - EYE); if (v) return action(`Get on · ${v.l.k === 'b' ? 'Bus ' : v.l.k === 't' ? 'Tram ' : ''}${v.l.ref}${v.l.to ? ' → ' + v.l.to.replace(/^(S\+U|S|U) /, '') : ''}`, () => { city.rail.start(v); you.riding = { yaw: null }; status.rides++; showBar(true); });
  const o = drive.find(x, z, L.shopAt(x, z) ? null : game.player.yaw); if (o) return action(o.kind === 'car' && !o.q?.mine ? `Take this car · ${law.witness(x, z) ? '👁 somebody is watching' : 'nobody is looking'}` : o.kind === 'bike' ? 'Ride this bike' : o.q?.own ? 'Drive your car' : o.kind === 'car' ? 'Drive this car' : inRing(x, z) ? 'Ride e-scooter · €0.25/min' : 'Ride e-scooter · €1 + €0.25/min', () => (o.c ? drive.seize(o.c) : take(o)));
  const fa = !fly?.on && fairs.at(x, z); if (fa) return action(fa.text, fa.fn); const pl = !L.shopAt(x, z) && ground2.at(x, z); if (pl) return action(pl.text, pl.fn);
  const td = today.at(x, z);
  const s = L.shopAt(x, z), q = s ? null : looseSpot(x, z), S = globalThis.BerlinStreet, k = s?.spot || q, p = k ? S?.at(k.station, k.spot) : s && signPlace(s), o2 = p && S?.outdoors(p);
  if (o2 && !(at && o2.last)) return action(o2.text, o2.room ? () => goInside(p, s || { x: q.x, z: q.z, yaw: Math.atan2(x - q.x, z - q.z) }) : o2.fn); if (at) return action(at.text, at.fn); if (td) return action(td.text, td.fn); action('', null);
}
/** Amsterdam: the districts, the trains, the trams, the shops. No police and no jobs there, so no cars to take either. */
function offerAms(x, z) {
  if (drive.kind) return action(drive.speed < 1.1 ? 'Park here' : drive.kind === 'bike' ? '🔔 Ring the bell' : '', drive.speed < 1.1 ? park : () => drive.ring?.()); if (fly?.on) return action('', null);
  const a = quarters.at(x, z) || amsAt(x, z); if (a) return action(a.text, a.fn);
  const v = city.rail.board(x, z, game.player.position.y - EYE); if (v) return action(`Get on · Tram ${v.l.ref} → ${v.l.to}`, () => { pay(v.l); city.rail.start(v); you.riding = { yaw: null }; status.rides++; showBar(true); });
  const L = city.life, o = drive.find(x, z, L.shopAt(x, z) ? null : game.player.yaw); if (o?.kind === 'bike') return action('Ride this bike', () => take(o));
  const s = L.shopAt(x, z), p = s && signPlace(s), S = globalThis.BerlinStreet, o2 = p && S?.outdoors(p); if (o2) return action(o2.text, o2.room ? () => goInside(p, s) : o2.fn); action('', null);
}
