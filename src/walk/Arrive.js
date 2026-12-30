// Berlin Life — walk/Arrive: coming into the city and leaving it: up the stairs, at your door, in the street, and back below.
import { Tick } from '../state/Tick.js';
import { leaveU8 } from '../metro/Place.js';
import { H } from '../city/CityHeights.js';
import { AREA, EYE, you, status } from './Player.js';
import { cityOf } from './LatLon.js';
import { game, city, build, local, setPos } from './City.js';
import { lineOf, goUnder, step } from './Stairs.js';
import { standOff } from './Platforms.js';
import { camera } from './Feet.js';
import { fly, endFly, firstLook } from './Flight.js';
import { spots, leavePlace } from './Doors.js';
import { titles } from './Frame.js';
import { resetCam } from './Wheels.js';
import { cameUp, offTheWay, wayBelow } from './Way.js';
import { map } from './OnMap.js';
import { ground2, fairs, quarters, roofs, lost, days, decks, drive, play, points, life2, finds, law, bodies, night2, mine2 } from './World.js';
import { room, sight } from './Rooms.js';
import { showBar, fade, credit } from './Screen.js';

function underground(p) {   // let go of trains and platforms
  leaveU8(p);
  if (p.__lineTrain) { p.__lineTrain.rider = false; p.__lineTrain = null; p.__lineRide = null; } p.__line = null; p.__lineStation = null; p.__lineOpenAir = false;
}
export let entering = false;
export async function enter(next) {
  const p = game.player; if (p.__walk3d || entering) return true; entering = true; you.ctx = next || { name: 'Kottbusser Tor', line: 'U8', returnKind: 'u8', index: 18 }; fade(true, `${you.ctx.name} · Ausgang`);
  try {
    const c = build(); await c.stations.ready; const [line, idx] = lineOf(you.ctx), place = c.stations.find(line, idx, you.ctx.name); if (!place && !Number.isFinite(you.ctx.lat)) throw new Error('no place for ' + you.ctx.name);
    const e = place ? c.stations.arrival(place, line, Number.isFinite(you.ctx.lat) ? cityOf(you.ctx.lat, you.ctx.lng) : null) : null, [x, z] = e ? [e.x, e.z] : cityOf(you.ctx.lat, you.ctx.lng); await arrive(x, z, true); if (e) { c.stations.settle(e); const back = e.dir + Math.PI, d = e.up ? 2.6 : 1.6, q = c.stream.freeNear(e.x + Math.cos(back) * d, e.z + Math.sin(back) * d); p.yaw = Math.atan2(-(q[0] - e.x), -(q[1] - e.z)); p.pitch = 0; c.stations.update(e.x, e.z, 0); if (firstLook(q, p.yaw)) void 0; else if (!e.up && c.stations.live.has(e)) { you.auto = { e, from: 4.7, to: -1.7, t: 0, T: 2.9, q }; step(0); } else setPos(...q); } setTimeout(() => fade(false), 60);
    cameUp();   // the blue arrows go on where you come up
    status.enters++; status.from = line; status.place = place?.n; game.ui?.notify?.(`${you.ctx.name} · Ausgang${e?.ref ? ' ' + e.ref : ''}`); return true;
  } catch (e) { status.error = String(e); console.error('[City]', e); p.__walk3d = true; goUnder(...lineOf(you.ctx), you.ctx.name); fade(false); game.ui?.notify?.('The city could not be loaded · check your connection and try the stairs again'); return false; } finally { entering = false; }
}
/** Load the surroundings of a spot and stand there. */
export async function arrive(x, z, hold = false) {
  you.auto = null; roofs?.leave(); decks?.leave(); standOff(); if (drive?.kind) { drive.drop(); resetCam(); }
  const p = game.player, c = city; underground(p); p.__walk3d = true; Tick.away = c.root; document.documentElement.classList.add('bl-walk3d'); c.root.visible = true; sight?.stop(); you.inside = p.__walkInside = false; you.stairY = 0; you.idleSince = 0; camera(true); setPos(x, z, AREA.y + EYE); showBar(true);
  await c.stream.city(x); const t0 = performance.now(); while (!c.stream.loaded(x, z, 90) || !H.ready(x, z) && performance.now() - t0 < 9000) { c.stream.update(x, z); H.update(x, z); c.stream.finish(3); if (performance.now() - t0 > 40000) { if (c.stream.nav(x, z) >= 0) break; throw new Error('tiles did not load'); } await new Promise(r => setTimeout(r, 30)); } if (!hold) setTimeout(() => fade(false), 60); spots(x, z);
}
export function hide() {
  const p = game.player; if (fly?.on) endFly(); standOff(); p.__walk3d = false; Tick.away = null; document.documentElement.classList.remove('bl-walk3d', 'bl-inside'); titles?.hide(); night2?.sleep(); mine2?.sleep(); law?.sleep(); bodies?.sleep(); offTheWay(); map?.close(); you.auto = null; if (drive?.kind) { drive.drop(); resetCam(); } p.__speed = 0; play?.sleep(); points?.sleep(); life2?.sleep(); finds?.sleep(); ground2?.sleep(); fairs?.sleep(); quarters?.sleep(); roofs?.sleep(); decks?.sleep(); lost?.sleep(); days?.sleep(); leavePlace(); if (city) { city.root.visible = false; city.life.sleep(); city.rail.sleep(); city.plats.sleep(); city.rail.ride = null; } you.riding = null; sight?.stop(); you.inside = p.__walkInside = false; if (room) { room.group.visible = false; room.music?.stop?.(); } globalThis.BerlinStreet?.closeSheet?.(); showBar(false); camera(false); wayBelow(); you.idleSince = performance.now(); credit(false);
}
/** Begin in the street (SpawnPoint.js): no stairs, no flight, no black picture. */
export async function spawn(x, z, yaw = 0) { build(); await city.stations.ready; if (!game.player.__walk3d) you.ctx = { name: 'Berlin', line: 'U8', returnKind: 'u8', index: 18 }; await arrive(x, z, true); setPos(...city.stream.freeNear(x, z)); game.player.yaw = yaw; game.player.pitch = 0; }
/** Begin at your own front door, with your back to it. */
export async function home() {
  build(); await city.stations.ready; const h = city.stations.places.find(p => p.n === 'Rosa-Luxemburg-Platz'), e = city.stations.arrival(h, 'U2') || h; await spawn(e.x, e.z); const t0 = performance.now(); while (!points.homeDoor() && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 60));
  const d = points.homeDoor(); if (!d) return; const nx = Math.sin(d.yaw), nz = Math.cos(d.yaw); setPos(...city.stream.freeNear(d.x + nx * 1.8, d.z + nz * 1.8)); game.player.yaw = Math.atan2(-nx, -nz); game.player.pitch = 0;
}
// Where you are, to come back to later (SpeedTest). null while you ride or drive.
export function origin() {
  const p = game.player; if (p.__walk3d) { if (you.riding || you.inside || drive?.kind || you.auto) return null; const [x, z] = local(); return { x, z, yaw: p.yaw }; } if (p.__lineTrain || p.activeTrain || p.__u8Active) return null;
  const pos = p.position.clone(), yaw = p.yaw, i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : null, at = p.__line ? [p.__line, p.__lineStation] : i !== null ? ['U8', i] : ['U2', Math.max(0, game.stations.indexOf(p.currentStation))]; return { under: at, pos, yaw };
}
export async function restore(o) { if (!o) return; if (!o.under) { await globalThis.BerlinWalk3D.teleport(o.x, o.z); setPos(o.x, o.z); game.player.yaw = o.yaw; return; } goUnder(o.under[0], o.under[1], placeOf(o.under)); if (o.under[0] === 'U2' && !game.player.__line) game.player.position.copy(o.pos); game.player.yaw = o.yaw; }
const placeOf = ([l, i]) => (l === 'U2' ? game.stations[i]?.name : city?.stations.places?.find(q => q.l.some(k => k[0] === l && k[1] === i))?.n) || '';
