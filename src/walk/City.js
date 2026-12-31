// Berlin Life — walk/City: the city itself (made at the first exit, thrown away a while after you went back down), and where you stand in it.
import * as THREE from 'three';
import { clock } from '../state/Clock.js';
import { device } from '../state/Device.js';
import { CityStream, NAV } from '../city/CityStream.js';
import { CityLife } from '../city/CityLife.js';
import { CityStations } from '../city/CityStations.js';
import { CityRail } from '../city/CityRail.js';
import { CityPlatforms } from '../city/CityPlatforms.js';
import { CityLandmarks } from '../city/CityLandmarks.js';
import { Timetable as TT } from '../state/Timetable.js';
import { H } from '../city/CityHeights.js';
import { AREA, ROOM, EYE, you } from './Player.js';
import { goDown } from './Stairs.js';
import { getOn } from './Platforms.js';
import { fly } from './Flight.js';
import { makePlay } from './World.js';
import { fade } from './Screen.js';

export let game = null, city = null;
export function setGame(g) { game = g; }
export function build() {
  if (city) return city; const root = new THREE.Group(); root.name = 'OpenCity'; const low = globalThis.BerlinRender?.quality === 'laag', short = low || device.lean > 1, stream = new CityStream(root, { low, near: short ? 330 : 430, keep: device.lean ? 560 : 640, far: short ? 1700 : 2600 });
  const stations = new CityStations(root, stream), life = new CityLife(root, stream), rail = new CityRail(root, stream), marks = new CityLandmarks(root), plats = new CityPlatforms({ root, stream, rail, stations, game, low, board2: getOn, leave: p => goDown(p), off: () => { you.perch = null; }, wait: sec => { fade(true, ''); setTimeout(() => { TT.skip(sec); clock.advance(sec / 60); setTimeout(() => fade(false), 260); }, 120); } }); H.hills(root, low); game.scene.add(root); root.position.copy(AREA); rail.traffic = () => life.cars; city = { root, stream, stations, life, rail, marks, plats }; makePlay(); return city;
}
export const local = () => { const p = game.player.position, r = city.root.position; return [p.x - r.x, p.z - r.z]; };
export function setPos(x, z, y = null) {
  const p = game.player, r = city.root.position; let wx = r.x + x, wz = r.z + z;
  if (Math.abs(wx - AREA.x) > 1400 || Math.abs(wz - AREA.z) > 1400) { r.x = AREA.x - Math.round(x / 100) * 100; r.z = AREA.z - Math.round(z / 100) * 100; wx = r.x + x; wz = r.z + z; game.renderer.shadowMap.needsUpdate = true; }   // new zero point
  p.position.set(wx, y ?? AREA.y + EYE + (you.inside ? ROOM.y : fly?.on ? fly.h : you.perch ? you.perch.y : ground(x, z) - you.stairY), wz);
}
let gy = 0.1;
const ground = (x, z) => { const n = city.stream.nav(x, z), g = n === NAV.road ? 0 : 0.1; gy += (g - gy) * 0.35; return gy; };
