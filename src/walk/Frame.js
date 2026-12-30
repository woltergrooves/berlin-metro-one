// Berlin Life — walk/Frame: what happens every frame while you are outside, in a fixed order.
import * as THREE from 'three';
import { clock } from '../state/Clock.js';
import { U } from '../city/CityMaterials.js';
import { Passing } from '../street/Passing.js';
import { special } from '../state/SpecialDay.js';
import { PlaceTitle, KIEZ } from '../street/PlaceTitle.js';
import { H } from '../city/CityHeights.js';
import { AREA, ROOM, you } from './Player.js';
import { game, city, local } from './City.js';
import { hide } from './Arrive.js';
import { watch, step } from './Stairs.js';
import { fly, skipFlight, land } from './Flight.js';
import { spots, link, tellPlace } from './Doors.js';
import { ahead, below } from './Below.js';
import { offer } from './Button.js';
import { mount } from './Wheels.js';
import { ride } from './Ride.js';
import { stepWay } from './Way.js';
import { map, makeMap } from './OnMap.js';
import { ground2, fairs, quarters, roofs, today, lost, days, decks, drive, play, points, life2, finds, law, bodies, night2, mine2 } from './World.js';
import { room, insideAt, sight } from './Rooms.js';
import { action, credit, compass } from './Screen.js';
import { update as regio } from './Regio.js';
import { inAms } from '../city/Amsterdam.js';
import { abroad, update as amsterdam } from './Ams.js';

export let lastTint = 0, streetName = '';
export let titles = null, passing = null, dark = 0;
export function title() { return (titles ||= new PlaceTitle((x, z) => { let b = null, bd = 230; for (const [a, c, r, n] of map?.m?.d || []) if (r === 2 && KIEZ[n]) { const d = Math.hypot(a - x, c - z); if (d < bd) { bd = d; b = n; } } return b || map?.hood(x, z) || ''; }, (x, z) => ground2?.sign(x, z))); }
export const _e = new THREE.Vector3();
export function frame() {
  const p = game.player; if (!p.__walk3d) { watch(p); ahead(p); below(p); if (city && you.idleSince && performance.now() - you.idleSince > 90000 && city.stream.tiles.size) { city.stream.clear(); you.idleSince = 0; } return; } if (!city) return;
  if (Math.abs(p.position.x - AREA.x) > 1700 || Math.abs(p.position.z - AREA.z) > 1700) { hide(); return; }   // teleported away (GOD menu, phone)
  const t = performance.now(), dt = Math.min(0.2, (t - (frame.last || t)) / 1000); frame.last = t; let [x, z] = local(); const d = globalThis.BerlinRender?.daylight ?? 1, night = Math.round(Math.max(0, Math.min(1, (0.5 - d) * 2.4)) * 50) / 50 * (1 - dark), e = game.camera.getWorldPosition(_e); U.eye.value.copy(e); U.time.value = t / 1000; U.night.value = night; e.sub(city.root.position);
  city.rail.update(dt, x, z, clock.minute, night); if (you.riding) { const q = ride(p); if (q) [x, z] = q; }
  if (you.auto) { step(dt); if (!p.__walk3d) return; [x, z] = local(); }
  if (you.inside) { law?.noise(null, dt); const lx = x - insideAt[0], lz = z - insideAt[1]; e.set(e.x - insideAt[0], e.y - ROOM.y, e.z - insideAt[1]); room.update(dt, e, d); if (!you.inside) return; mine2?.inside(dt, room, e); if (sight?.on) try { sight.frame(dt, e, { minute: clock.minute, night, t: t / 1000, more: (sx, sz, se) => { fairs.update(dt, se, sx, sz, night); quarters.update(dt, se, sx, sz, night); } }); } catch (err) { console.error('[City] window', err); sight.stop(); } const s = you.sit?.at() || mine2?.kiez?.holding(); if (s) { action(s.text, s.fn); return; } const f = room.focus(lx, lz, p.yaw); action(f ? f.label() : '', f?.fn); return; }
  const out = inAms(x); if (out !== frame.out) { frame.out = out; abroad(out); }   // in Amsterdam only the city itself runs, and Ams.js: police, jobs, encounters and special days belong to Berlin
  city.stream.update(x, z); H.update(x, z); H.follow(x, z); if (fly?.on) fly.update(x, z); if (t - (frame.st || 0) > 1000) { frame.st = t; city.life.stationNear = city.stations.nearest(x, z)?.d ?? 1e9; } city.life.riding = !!you.riding || !!fly?.on || drive?.kind === 'car'; drive?.after(dt); drive?.debris(dt, x, z); { const g = !drive?.kind && !you.riding && !you.inside && drive?.grabbed(x, z); if (g) { mount(g); if (drive.kind) { drive.hot = drive.seen = true; drive.since = performance.now(); law.report('steal', x, z, { by: city.life.people[0]?.w }); } } } const mine = city.life.mine = drive?.asCar(); if (!fly?.on && !out) bodies.update(dt, x, z); if (!out) try { law.update(dt, x, z, { riding: !!you.riding, up: !!you.perch || !!fly?.on || !!drive.deck }); } catch (e) { console.error('[City] police', e); law.case = null; city.life.siren = null; } city.life.update(dt, e, clock.minute, night, mine ? [...city.rail.cars, mine] : city.rail.cars); if (!out) { law.draw(dt, x, z); city.stations.update(x, z, night); city.plats.update(dt, e, x, z); if (!you.riding) regio(x, z); } else amsterdam(dt, x, z, night); city.marks.update(x, z, t / 1000); if (!out) points.update(dt, e, x, z); if (fly?.on) action(fly.auto ? 'Skip the flight' : '🪂 Land here', fly.auto ? skipFlight : land); else if (!you.riding && !you.auto && t - (offer.t || 0) > 110) { offer.t = t; offer(x, z); } stepWay(x, z, t); makeMap(); if (out) mine2.away(); else { play.update(dt, e); if (!fly?.on) { night2.update(dt, x, z); if (!you.riding && !you.perch) mine2.update(dt, x, z); else mine2.away(); } else mine2?.away(); fairs.update(dt, e, x, z, night); roofs.update(dt, e, x, z); if (!you.riding && !fly?.on) decks.update(dt, x, z, e); today.update(dt, x, z, you.riding ? 'ride' : drive.kind || (fly?.on ? 'fly' : null)); lost.update(dt, e, x, z); days.update(dt, e, x, z); } quarters.update(dt, e, x, z, night); title().update(dt, x, z, { quiet: !!life2.talk || !!law?.after || !!fly?.on && !fly.auto || !!you.auto, fast: !!you.riding || drive.kind === 'car' }); if (!out && !you.riding && !fly?.on && !you.perch) (passing ||= new Passing({ city, life2, drive })).update(dt, x, z, p.yaw); if (!out && !you.perch && (!fly?.on || fly.h < 12)) { finds.update(dt, e, x, z, night); ground2.update(dt, e, x, z); if (!you.riding) life2.update(dt, e, x, z); } map.tick(t);
  if (t - lastTint > 700) { lastTint = t; dark = !fly?.on && !out && special.dark(x, z) ? 1 : 0; credit(true); if (city.life.day !== clock.cityDay) city.life.bottles(clock.cityDay); if (Math.hypot(x - (spots.x ?? 1e9), z - (spots.z ?? 0)) > 120 || spots.n !== city.life.lists.size) { spots.x = x; spots.z = z; spots.n = city.life.lists.size; spots(x, z); link(); } streetName = you.perch?.platform ? you.perch.p.n : city.marks.name(x, z) || city.life.street(x, z) || streetName; tellPlace(x, z); compass(x, z); }
}
