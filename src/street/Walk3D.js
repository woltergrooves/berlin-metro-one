// Berlin Life — Walk3D: the open city (22 Dec 2026; before that a trial around Kottbusser Tor).
//
// The only owner of being outside on foot. Every Ausgang of every station leads to the real place in a 3D Berlin that keeps
// loading around you (src/city/CityStream.js); every U and S sign on the street leads back down to the platform of that station.
//   CityStream    tiles of 500 m, skyline, ground, collisions      CityStations  entrances, stairs, signs
//   CityLife      furniture, trees, cars, people, shop signs       CityRail      viaducts, trains, trams, buses, riding along
//   CityPoints    people, parcels, posters, your front door      CityPlay      courier, taxi, time trials, sights
// Shops, cafés, clubs and sights: Places.js knows what you can do, Interior.js and SpaetiRoom.js are the rooms behind the doors.
// One button (#walk3dGo) says what you are standing at or looking at. There are no lists.
//
// City metres (x east, z south; origin UTM 33N 392000 / 5820000) hang under `root`, which is moved so that the player always stays
// near AREA in the game world (numbers stay small and sharp). Player flag: player.__walk3d.
// Exits call game.goOutside(ctx) (Exits.js, LineRuntime.toStreet). When the city cannot be loaded you stay on the platform.
// Console: BerlinWalk3D.status(), .enter(line, index), .leave(), .teleport(x, z), .goto(lat, lon).
import { cars } from '../state/Cars.js';
import * as THREE from 'three';
import { Tick } from '../state/Tick.js';
import { CONFIG } from '../config.js';
import { clock } from '../state/Clock.js';
import { SpaetiRoom } from './SpaetiRoom.js';
import { Interior } from './Interior.js';
import { U8_STOPS, U8_ALEX_INDEX, stopX } from '../systems/U8FullLineVisual.js';
import { CityStream, NAV } from '../city/CityStream.js';
import { CityLife } from '../city/CityLife.js';
import { CityStations } from '../city/CityStations.js';
import { CityRail } from '../city/CityRail.js';
import { CityPlatforms } from '../city/CityPlatforms.js';
import { hasOpen } from '../city/OpenStations.js';
import { HALF } from '../city/CityTrains.js';
import { CityLandmarks } from '../city/CityLandmarks.js';
import { U } from '../city/CityMaterials.js';
import { CityMap } from '../city/CityMap.js';
import { route, follow, line, far, long, Trail } from '../city/CityRoute.js';
import { NavSign } from '../city/NavSign.js';
import { CityDrive, TARIFF } from '../city/CityDrive.js';
import { CityPlay, SIGHTS } from '../city/CityPlay.js';
import { CityPolice } from '../city/CityPolice.js';
import { CityBodies } from '../city/CityBodies.js';
import { CityNight } from '../city/CityNight.js';
import { Life } from '../life/index.js';
import { FIRST_AT } from '../life/First.js';
import { CityPoints } from '../city/CityPoints.js';
import { CityFly } from '../city/CityFly.js';
import { Passing } from './Passing.js';
import { season } from '../state/Season.js';
import { Districts } from '../districts/index.js';
import { CityFairs } from '../city/CityFairs.js';
import { CityPlaces } from '../city/CityPlaces.js';
import { CityRoofs } from '../city/CityRoofs.js';
import { CityToday } from '../city/CityToday.js';
import { CityLost } from '../city/CityLost.js';
import { CityDays } from '../city/CityDays.js';
import { special } from '../state/SpecialDay.js';
import { Timetable as TT } from '../state/Timetable.js';
import { readSection, writeSection } from '../state/Store.js';
import { PlaceTitle } from './PlaceTitle.js';
import { KIEZ } from './PlaceTitle.js';
import { H } from '../city/CityHeights.js';
import { PostFX } from '../state/PostFX.js';
import { Encounters } from './Encounters.js';
import { regie } from '../systems/Regie.js';
import { ahead as stopsAhead } from './OnTheWay.js';
import { inRing, jam } from '../state/Rush.js';
import { FLOOR } from '../people/Crowd.js';
import { Finds } from './Finds.js';
import { Crossing } from './Crossing.js';
import { held } from '../state/Held.js';
import { self } from '../state/Self.js';
import { HomeView } from './HomeView.js';
import { mapThings } from '../city/MapThings.js';

const AREA = new THREE.Vector3(-3000, 0, -14000), ROOM = new THREE.Vector3(0, -60, 0), EYE = CONFIG.player.eyeHeight;
let game = null, city = null, ctx = null, ui = null, room = null, inside = false, shop = null, riding = null, lastTint = 0, idleSince = 0, spotsFor = new Map(), run = 0, stairY = 0, streetName = '', target = null;
const status = { installed: false, enters: 0, leaves: 0, blocked: 0, rides: 0, error: null };

// ── Latitude/longitude → city metres (UTM 33N, GRS80) ────────────────────────────────────────────────
export function cityOf(lat, lon) {
  const r = Math.PI / 180, a = 6378137, f = 1 / 298.257222101, k0 = 0.9996, n = f / (2 - f), A = a / (1 + n) * (1 + n * n / 4 + n ** 4 / 64), al = [n / 2 - 2 * n * n / 3 + 5 * n ** 3 / 16, 13 * n * n / 48 - 3 * n ** 3 / 5, 61 * n ** 3 / 240], ph = lat * r, dl = (lon - 15) * r, s = Math.sin(ph), q = 2 * Math.sqrt(n) / (1 + n), t = Math.sinh(Math.atanh(s) - q * Math.atanh(q * s)), xi = Math.atan2(t, Math.cos(dl)), et = Math.atanh(Math.sin(dl) / Math.sqrt(1 + t * t)); let N = xi, E = et;
  for (let j = 1; j <= 3; j++) { N += al[j - 1] * Math.sin(2 * j * xi) * Math.cosh(2 * j * et); E += al[j - 1] * Math.cos(2 * j * xi) * Math.sinh(2 * j * et); } return [500000 + k0 * A * E - 392000, 5820000 - k0 * A * N];
}
export function latLonOf(x, z) { const lat0 = 52.5200066 - (z + 0) / 111250, c = cityOf(lat0, 13.4), lon0 = 13.4 + (x - c[0]) / 67770; let la = lat0, lo = lon0; for (let i = 0; i < 4; i++) { const q = cityOf(la, lo); la += (q[1] - z) / 111250; lo += (x - q[0]) / 67770; } return [la, lo]; }

// ── The city itself (made at the first exit, thrown away a while after you went back down) ───────────────
function build() {
  if (city) return city; const root = new THREE.Group(); root.name = 'OpenCity'; const low = globalThis.BerlinRender?.quality === 'laag', stream = new CityStream(root, { low, near: low ? 330 : 430, far: low ? 1700 : 2600 });
  const stations = new CityStations(root, stream), life = new CityLife(root, stream), rail = new CityRail(root, stream), marks = new CityLandmarks(root), plats = new CityPlatforms({ root, stream, rail, stations, game, low, board2: getOn, leave: p => goDown(p), off: () => { perch = null; }, wait: sec => { fade(true, ''); setTimeout(() => { TT.skip(sec); clock.advance(sec / 60); setTimeout(() => fade(false), 260); }, 120); } }); H.hills(root, low); game.scene.add(root); root.position.copy(AREA); city = { root, stream, stations, life, rail, marks, plats }; makePlay(); return city;
}
const local = () => { const p = game.player.position, r = city.root.position; return [p.x - r.x, p.z - r.z]; };
function setPos(x, z, y = null) {
  const p = game.player, r = city.root.position; let wx = r.x + x, wz = r.z + z;
  if (Math.abs(wx - AREA.x) > 1400 || Math.abs(wz - AREA.z) > 1400) { r.x = AREA.x - Math.round(x / 100) * 100; r.z = AREA.z - Math.round(z / 100) * 100; wx = r.x + x; wz = r.z + z; game.renderer.shadowMap.needsUpdate = true; }   // new zero point
  p.position.set(wx, y ?? AREA.y + EYE + (inside ? ROOM.y : fly?.on ? fly.h : perch ? perch.y : ground(x, z) - stairY), wz);
}
let gy = 0.1; const ground = (x, z) => { const n = city.stream.nav(x, z), g = n === NAV.road ? 0 : 0.1; gy += (g - gy) * 0.35; return gy; };

function underground(p) {   // let go of trains and platforms
  p.activeTrain = null; p.__u8Active = false; p.__u8Area = false; p.__u8FullStation = null; p.__u8ActiveTrainId = null; p.__openAirStation = false; globalThis.__berlinMetroU8Passenger = false;
  if (p.__lineTrain) { p.__lineTrain.rider = false; p.__lineTrain = null; p.__lineRide = null; } p.__line = null; p.__lineStation = null; p.__lineOpenAir = false;
}
let entering = false;
async function enter(next) {
  const p = game.player; if (p.__walk3d || entering) return true; entering = true; ctx = next || { name: 'Kottbusser Tor', line: 'U8', returnKind: 'u8', index: 18 }; fade(true, `${ctx.name} · Ausgang`);
  try {
    const c = build(); await c.stations.ready; const [line, idx] = lineOf(ctx), place = c.stations.find(line, idx, ctx.name); if (!place && !Number.isFinite(ctx.lat)) throw new Error('no place for ' + ctx.name);
    const e = place ? c.stations.arrival(place, line, Number.isFinite(ctx.lat) ? cityOf(ctx.lat, ctx.lng) : null) : null, [x, z] = e ? [e.x, e.z] : cityOf(ctx.lat, ctx.lng); await arrive(x, z, true); if (e) { c.stations.settle(e); const back = e.dir + Math.PI, d = e.up ? 2.6 : 1.6, q = c.stream.freeNear(e.x + Math.cos(back) * d, e.z + Math.sin(back) * d); p.yaw = Math.atan2(-(q[0] - e.x), -(q[1] - e.z)); p.pitch = 0; c.stations.update(e.x, e.z, 0); if (firstLook(q, p.yaw)) void 0; else if (!e.up && c.stations.live.has(e)) { auto = { e, from: 4.7, to: -1.7, t: 0, T: 2.9, q }; step(0); } else setPos(...q); } setTimeout(() => fade(false), 60);
    way = via = null; if (target) reroute();   // the blue arrows go on where you come up
    status.enters++; status.from = line; status.place = place?.n; game.ui?.notify?.(`${ctx.name} · Ausgang${e?.ref ? ' ' + e.ref : ''}`); return true;
  } catch (e) { status.error = String(e); console.error('[City]', e); p.__walk3d = true; goUnder(...lineOf(ctx), ctx.name); fade(false); game.ui?.notify?.('The city could not be loaded · check your connection and try the stairs again'); return false; } finally { entering = false; }
}
/** Load the surroundings of a spot and stand there. */
async function arrive(x, z, hold = false) {
  auto = null; roofs?.leave(); standOff(); if (drive?.kind) { drive.drop(); resetCam(); }
  const p = game.player, c = city; underground(p); p.__walk3d = true; Tick.away = c.root; document.documentElement.classList.add('bl-walk3d'); c.root.visible = true; sight?.stop(); inside = p.__walkInside = false; stairY = 0; idleSince = 0; camera(true); setPos(x, z, AREA.y + EYE); showBar(true);
  await c.stream.ready; const t0 = performance.now(); while (!c.stream.loaded(x, z, 90) || !H.ready(x, z) && performance.now() - t0 < 9000) { c.stream.update(x, z); H.update(x, z); c.stream.finish(3); if (performance.now() - t0 > 40000) { if (c.stream.nav(x, z) >= 0) break; throw new Error('tiles did not load'); } await new Promise(r => setTimeout(r, 30)); } if (!hold) setTimeout(() => fade(false), 60); spots(x, z);
}
const LINES = /^(U\d|S41|S5|S2)$/;
function lineOf(n) { if (n.returnKind === 'u8') return ['U8', n.index]; if (n.returnKind === 'line') return [n.lineId || n.line, n.stationIndex]; if (n.returnKind === 'alex') return ['U2', 6]; const i = game.stations.findIndex(s => s.id === n.stationId); return ['U2', i]; }

function hide() {
  const p = game.player; if (fly?.on) endFly(); standOff(); p.__walk3d = false; Tick.away = null; document.documentElement.classList.remove('bl-walk3d', 'bl-inside'); titles?.hide(); night2?.sleep(); mine2?.sleep(); law?.sleep(); bodies?.sleep(); way = null; turnSign?.show(null); trail?.set(null); map?.close(); auto = null; if (drive?.kind) { drive.drop(); resetCam(); } p.__speed = 0; play?.sleep(); points?.sleep(); life2?.sleep(); finds?.sleep(); ground2?.sleep(); fairs?.sleep(); quarters?.sleep(); roofs?.sleep(); lost?.sleep(); days?.sleep(); placeNow = null; if (told) document.dispatchEvent(new CustomEvent('metro-walk-place', { detail: { ctx: null } })); told = undefined; if (city) { city.root.visible = false; city.life.sleep(); city.rail.sleep(); city.plats.sleep(); city.rail.ride = null; } riding = null; sight?.stop(); inside = p.__walkInside = false; if (room) { room.group.visible = false; room.music?.stop?.(); } globalThis.BerlinStreet?.closeSheet?.(); showBar(false); camera(false); if (target && !target.hold) { if (via) { globalThis.BerlinPhoneNetz?.setDest?.(via.to); game.ui?.notify?.(`📍 ${target.name} · ${via.text} · get off at ${via.to}`); via = null; } else belowGoal(target); } idleSince = performance.now(); credit(false);
}
/** Down the stairs: onto the platform of this line. */
function goUnder(line, idx, name) {
  if (!game.player.__walk3d) return false; if (hasOpen(line, idx)) { status.leaves++; return onto(line, idx); } hide(); status.leaves++; return platform(line, idx, name);
}
// ── Stations above the street: their platforms are part of the city (CityPlatforms.js) ──
/** No longer on a platform (you do not move). */
function standOff() { if (perch?.platform) perch = null; if (city) city.plats.on = null; }
/** Stand on the platform of an open-air station, at the top of its stairs. k = which of its platforms. Returns a promise; when the city will not load you get the old platform. */
async function onto(line, idx, k = 0, spot = null) {
  if (onto.busy) return true; onto.busy = true; const p0 = game.player; try {
    fade(true, ''); const c = build(); await Promise.all([c.stations.ready, c.plats.ready]); const p = c.plats.find(line, idx, k); if (!p) throw new Error(`no platform ${line} ${idx}`); if (!p0.__walk3d) ctx = { name: p.n, line, returnKind: 'u8', index: 18 };
    const t = c.plats.top(p), [x, , z] = c.plats.spot(p, t.u, t.v); if (!p0.__walk3d || !c.stream.loaded(x, z, 60)) await arrive(x, z, true); else { roofs?.leave(); standOff(); if (drive?.kind) { drive.drop(); resetCam(); } riding = null; c.rail.ride = null; auto = null; stairY = 0; } await c.plats.ensure(p);
    stand(p, spot?.u ?? t.u, spot?.v ?? t.v, spot ? null : t.yaw); status.platforms = (status.platforms || 0) + 1; game.ui?.notify?.(`${line} · ${p.n}`); return true;
  } catch (e) { status.error = String(e); console.error('[City] platform', e); if (p0.__walk3d) hide(); onto.failed = performance.now(); platformBelow(line, idx); return false; } finally { onto.busy = false; setTimeout(() => fade(false), 80); }
}
function stand(p, u, v, yaw = null) { perch = city.plats.stand(p, u, v); setPos(...perch.xz); if (yaw !== null) { game.player.yaw = yaw; game.player.pitch = 0; } action('', null); showBar(true); }
/** Through an open door into the train. d = CityRail.doorAt. */
function getOn(d) {
  if (riding || game.player.air) return false; const { rail } = city; standOff(); rail.start(d.o, { unit: d.unit, ox: d.ox, oz: d.side * (HALF - 0.5) }); riding = { yaw: null, keep: true }; status.rides++; action('', null); showBar(true); return true;
}
/** Out of a U-Bahn train at an open-air platform: next to the door where you stand. → false when this stop has no platform here. */
function getOff(q) {
  const li = city.rail.ride?.l.i, p = q?.at >= 0 ? city.plats.at(li, q.at) : null; if (!p?.g) return false; const side = p.t.find(t => t[0] === li && t[1] === q.at)[2], u = city.rail.vehicles.find(o => o.id === q.id)?.units?.[city.rail.ride.unit], R = city.rail.ride; if (!u) return false; const out = side * (HALF + 0.55), x = u.x + u.dx * R.ox - u.dz * out, z = u.z + u.dz * R.ox + u.dx * out;
  city.rail.ride = null; riding = null; H.floor = 0; life2?.rideOver(); const [a, b] = city.plats.loc(p, x, z), s = city.plats.sec(p, a); stand(p, Math.max(0.8, Math.min(p.U - 0.8, a)), Math.max(s.a + 0.3, Math.min(s.b - 0.4, b))); return true;
}
/** Down the stairs into the hall of a station: the street, the other platform, or another line. */
function goDown(p) {
  if (goDown.busy) return; const st = p.st, go = fn => () => { goDown.busy = false; fn(); }, L = []; const street = () => { const e = city.stations.arrival(city.stations.find(p.line, p.i, p.n), p.line); fade(true, 'Ausgang'); setTimeout(() => { standOff(); const b = e.dir + Math.PI, d = e.up ? 2.6 : 1.6; city.stations.settle(e); setPos(...city.stream.freeNear(e.x + Math.cos(b) * d, e.z + Math.sin(b) * d)); game.player.yaw = Math.atan2(-Math.cos(b), -Math.sin(b)); game.player.pitch = 0; if (target) reroute(); setTimeout(() => fade(false), 200); }, 120); };
  const back = () => stand(p, ...(t => [t.u, t.v, t.yaw])(city.plats.top(p))); p.own.forEach((q, k) => { if (q !== p) L.push([`${p.line} → ${city.plats.towards(q).join(' · ')}`, lineColour(p.line), go(() => onto(p.line, p.i, k))]); }); for (const [l, i] of st.others) L.push(...lineChoices(l, i, go, p.n)); if (!L.length) return street(); goDown.busy = true; panel(p.n, 'Where to?', [['Ausgang · street', '#1b4b9a', go(street)], ...L, ['Back to the platform', null, go(back)]]);
}
const lineColour = l => globalThis.BerlinLines?.[l]?.line?.color || { U2: '#da421e', U8: '#224f86' }[l] || '#17803f', LNAMES = { S41: 'S41 · S42 Ring', S5: 'S3 · S5 · S7 · S9', S2: 'S1 · S2 · S25 · S26' };
/** Buttons for one line at a station: one for each platform when it stands in the open city. */
function lineChoices(l, i, go, name) { const P = hasOpen(l, i) ? city.plats.L.filter(q => q.line === l && q.i === i) : []; return P.length > 1 ? P.map((q, k) => [`${l} → ${city.plats.towards(q).join(' · ')}`, lineColour(l), go(() => onto(l, i, k))]) : [[LNAMES[l] || l, lineColour(l), go(() => { fade(true, name); setTimeout(() => { goUnder(l, i, name); if (!hasOpen(l, i)) setTimeout(() => fade(false), 250); }, 100); })]]; }
/** Everything that still puts you on the old platform of such a station (GOD menu, transfers, a train of the metro world): on to the real one. */
function watch(p) {
  const t = performance.now(); if (t - (watch.t || 0) < 160 || entering || onto.busy || surface.busy || t - (onto.failed || -1e9) < 60000) return; watch.t = t; if (p.__lineTrain || p.activeTrain || p.__u8Active || p.__u8Area || Number.isInteger(p.__u8FullStation)) return; const at = p.__line ? [p.__line, p.__lineStation] : p.currentStation ? ['U2', game.stations.indexOf(p.currentStation)] : null; if (at && hasOpen(...at)) void onto(...at);
}
/** Stand on a platform, at the foot of the stairs. U8: the id of the stop. */
function platform(line, idx, name) { return hasOpen(line, idx) ? onto(line, idx) : platformBelow(line, idx, name); }
function platformBelow(line, idx, name) {
  const p = game.player; p.pitch = 0;
  if (line === 'U8') { if (idx === U8_ALEX_INDEX) return goUnder2(6, name); const alex = game.stations.find(s => s.id === 'alexanderplatz'); p.__line = null; p.__u8Active = false; p.__u8ActiveTrainId = null; p.__u8FullStation = idx; p.__u8Area = true; p.position.set(stopX(idx) + 20.4, EYE - 4, alex.z + 49); p.yaw = Math.PI / 2; for (const s of U8_STOPS) { if (s.id === U8_ALEX_INDEX) continue; const q = game.scene.getObjectByName(`U8:${s.name}`); if (q) q.visible = s.id === idx; } }
  else if (line === 'U2') return goUnder2(idx, name); else { const L = globalThis.BerlinLines?.[line]; if (!L?.enter) return goUnder2(6, 'Alexanderplatz'); L.enter(idx, { at: 'exit', below: true }); }
  if (name) game.ui?.notify?.(`${line} · ${name}`); return true;
}
function goUnder2(i, name) { const p = game.player, st = game.stations[i] || game.stations[6]; p.__line = null; p.__u8Area = false; p.__u8FullStation = null; if (st.id === 'alexanderplatz') p.position.set(2.6, EYE + 4.2, st.z + 63.4); else p.position.set(4.7, EYE, st.z + 29.8); p.yaw = 0; game.ui?.notify?.(`U2 · ${name || st.name}`); return true; }
/** Begin in the street (SpawnPoint.js): no stairs, no flight, no black picture. */
async function spawn(x, z, yaw = 0) { build(); await city.stations.ready; if (!game.player.__walk3d) ctx = { name: 'Berlin', line: 'U8', returnKind: 'u8', index: 18 }; await arrive(x, z, true); setPos(...city.stream.freeNear(x, z)); game.player.yaw = yaw; game.player.pitch = 0; }
/** Begin at your own front door, with your back to it. */
async function home() {
  build(); await city.stations.ready; const h = city.stations.places.find(p => p.n === 'Rosa-Luxemburg-Platz'), e = city.stations.arrival(h, 'U2') || h; await spawn(e.x, e.z); const t0 = performance.now(); while (!points.homeDoor() && performance.now() - t0 < 15000) await new Promise(r => setTimeout(r, 60));
  const d = points.homeDoor(); if (!d) return; const nx = Math.sin(d.yaw), nz = Math.cos(d.yaw); setPos(...city.stream.freeNear(d.x + nx * 1.8, d.z + nz * 1.8)); game.player.yaw = Math.atan2(-nx, -nz); game.player.pitch = 0;
}
const linesOf = e => e.place.l.filter((l, i, a) => LINES.test(l[0]) && a.findIndex(q => q[0] === l[0]) === i);
// Walking the stairs by itself: up into the street on arrival, the last steps down before the platform.
let auto = null;
function step(dt) {
  const o = auto; if (!o) return; o.t += Math.min(dt, 0.08); const k = Math.min(1, o.t / o.T), s = o.down ? k : k * k * (3 - 2 * k), a = o.from + (o.to - o.from) * s, c = Math.cos(o.e.dir), q = Math.sin(o.e.dir); stairY = Math.max(0, Math.min(3.3, a / 5.6 * 3.3)); setPos(o.e.x + c * a, o.e.z + q * a); if (!o.down) game.player.pitch = 0.2 * (1 - s);
  if (k >= 1) { auto = null; if (o.down) descend(o.e); else { stairY = 0; const [x, z] = local(); if (!city.stream.free(x, z)) setPos(...o.q); } }
}
function descend(e) {
  if (descend.busy) return; const L = linesOf(e), only = L.length === 1 ? lineChoices(L[0][0], L[0][1], fn => fn, e.place.n) : []; if (L.length === 1 && only.length === 1) { descend.busy = true; fade(true, e.place.n); setTimeout(() => { goUnder(L[0][0], L[0][1], e.place.n); descend.busy = false; if (!hasOpen(L[0][0], L[0][1])) setTimeout(() => fade(false), 250); }, 120); return; }
  descend.busy = true; const el = panel(`${e.place.n}`, 'Which platform?', [...L.flatMap(l => lineChoices(l[0], l[1], fn => () => { descend.busy = false; fn(); }, e.place.n)), ['Stay outside', null, () => { const [x, z] = local(), b = e.dir + Math.PI; stairY = 0; setPos(...city.stream.freeNear(e.x + Math.cos(b) * 2.4, e.z + Math.sin(b) * 2.4)); game.player.yaw = Math.atan2(-Math.cos(b), -Math.sin(b)); setTimeout(() => { descend.busy = false; }, 400); void x; void z; }]]); void el;
}
// Where you are, to come back to later (SpeedTest). null while you ride or drive.
function origin() {
  const p = game.player; if (p.__walk3d) { if (riding || inside || drive?.kind || auto) return null; const [x, z] = local(); return { x, z, yaw: p.yaw }; } if (p.__lineTrain || p.activeTrain || p.__u8Active) return null;
  const pos = p.position.clone(), yaw = p.yaw, i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : null, at = p.__line ? [p.__line, p.__lineStation] : i !== null ? ['U8', i] : ['U2', Math.max(0, game.stations.indexOf(p.currentStation))]; return { under: at, pos, yaw };
}
async function restore(o) { if (!o) return; if (!o.under) { await globalThis.BerlinWalk3D.teleport(o.x, o.z); setPos(o.x, o.z); game.player.yaw = o.yaw; return; } goUnder(o.under[0], o.under[1], placeOf(o.under)); if (o.under[0] === 'U2' && !game.player.__line) game.player.position.copy(o.pos); game.player.yaw = o.yaw; }
const placeOf = ([l, i]) => (l === 'U2' ? game.stations[i]?.name : city?.stations.places?.find(q => q.l.some(k => k[0] === l && k[1] === i))?.n) || '';
function leave(line = null) { if (!game.player.__walk3d) return false; const n = city.stations.nearest(...local()); if (!n) return false; const l = n.e.place.l.find(q => q[0] === line) || n.e.place.l[0]; return goUnder(l[0], l[1], n.e.place.n); }

// ── Camera: the city needs a longer view than a platform ──
function camera(on) { const c = game.camera; if (!c) return; if (on) { c.__near ??= c.near; c.__far ??= c.far; c.near = 0.14; c.far = 4200; } else if (c.__far) { c.near = c.__near; c.far = c.__far; } c.updateProjectionMatrix(); }

// ── Walking ──
function move(p, delta) {
  if (riding && city.rail.ride?.l.k === 'u') return walkTrain(p, delta); if (riding || auto || ground2?.act && !ground2.act.ball) return; if (fly?.on) { const q = fly.move(p, Math.min(0.1, delta), ...local()); if (!fly.on) return; setPos(...q); p.__speed = Math.min(30, fly.v); p.__flyH = fly.h; return; } if (drive?.kind) { const [a, b] = local(), q = drive.kind === 'car' ? drive.car(p, delta) : drive.kind === 'bike' ? drive.bike(p, Math.min(0.1, delta), a, b) : drive.scooter(p, delta, a, b); setPos(q[0], q[1]); p.__speed = city.life.speed = drive.speed; return; } const f = p.input.moveY, s = p.input.moveX, len = Math.hypot(f, s); if (len < 0.02) { run = 0; self.breath(delta, 0); return; } if (descend.busy) return;
  run = f > 0.8 ? run + delta : 0; const speed = CONFIG.player.speed * (inside ? 0.85 : 1.1 + Math.min(0.75, Math.max(0, run - 1.6) * 0.5) + (inside ? 0 : self.breath(delta, run))) * held.pace * self.hurt.pace, k = speed * delta / Math.max(1, len), mx = (s * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * k, mz = (-s * Math.sin(p.yaw) - f * Math.cos(p.yaw)) * k; let [x, z] = local();   // straight on for a while = a brisk pace
  if (inside) { const [a, b] = room.resolve(x - insideAt[0], z - insideAt[1], x - insideAt[0] + mx, z - insideAt[1] + mz); if (room.leaving(a, b)) return goOutside(); setPos(a + insideAt[0], b + insideAt[1]); return; }
  if (perch) { const q = perch.resolve(x, z, x + mx, z + mz); if (!riding) setPos(...q); return; }
  const x9 = x, z9 = z;
  const st = city.stream, over = p.jump.over, n = Math.max(1, Math.ceil(Math.hypot(mx, mz) / 0.15)); for (let i = 0; i < n; i++) { const [rx, rz, hit] = st.resolve(x, z, x + mx / n, z + mz / n, 0.34, over); if (hit) status.blocked++; x = rx; z = rz; }
  const up = city.plats.foot(x9, z9, x, z); if (up) { perch = up; stairY = 0; setPos(x, z); return; }
  if (!p.air && !ground2?.act) { const [bx, bz] = bodies.walk(x, z, run > 2.2); x = bx; z = bz; }
  const q = city.stations.stairs(x, z); stairY = q ? q.depth : 0; setPos(x, z); if (q?.in) { if (q.e.up || linesOf(q.e).length > 1) descend(q.e); else auto = { e: q.e, from: 3.9, to: 5.5, t: 0, T: 0.55, down: true }; }
}

/** Walking about in the U-Bahn; out through an open door. */
function walkTrain(p, delta) {
  const f = p.input.moveY, s = p.input.moveX, len = Math.hypot(f, s); if (len < 0.02 || p.air) return; const k = CONFIG.player.speed * 0.8 * delta / Math.max(1, len); if (city.rail.walk((s * Math.cos(p.yaw) - f * Math.sin(p.yaw)) * k, (-s * Math.sin(p.yaw) - f * Math.cos(p.yaw)) * k) && riding.q) { if (!getOff(riding.q)) toPlatform(riding.q); }
}

// ── Jumping (Jump.js) ──
/** How high you can jump here, in metres; 0 = not now. On a bike the bike hops. */
function hop() {
  if (!city || auto || descend.busy || fly?.on || ground2?.act || entering) return 0; if (drive?.kind) { if (drive.kind === 'bike') drive.hop(); return 0; } return riding ? 0.16 : inside ? 0.32 : perch ? 0.5 : 0.95;
}
/** What is under your feet when they are y metres up: the seat of a bench, else the ground (0). */
function support(y) {
  if (y < 0.3 || !city || inside || riding || perch || auto || fly?.on || drive?.kind) return 0; const [x, z] = local();
  for (const [t, L] of city.life.lists) { if (t.d > 5) continue; for (const q of L.bench_city || []) { const dx = x - q[0], dz = z - q[2]; if (dx * dx + dz * dz > 1.2) continue; const c = Math.cos(q[3]), s = Math.sin(q[3]); if (Math.abs(dx * c - dz * s) < 0.95 && Math.abs(dx * s + dz * c) < 0.42) return 0.45; } } return 0;
}
/** Your hands are not free: you drive, sit, fly or hold an old photo. */
const busy = () => !!(drive?.kind || ground2?.act || fly?.on || auto || finds?.view);

// ── God mode: fly over the city (GOD menu, key F) ──
let fly = null;
function endFly() { fly.stop(); game.player.__flyH = 0; game.player.__speed = 0; camera(true); }
async function flyOn(h = 40) {
  if (fly?.on) return land(); const p = game.player; if (riding || inside || auto || drive?.kind || perch) { game.ui?.notify?.('Get out first, then fly'); return false; }
  if (!p.__walk3d) { const o = origin(); if (!o?.under) { game.ui?.notify?.('Get off the train first, then fly'); return false; } build(); await city.stations.ready; const q = city.stations.places.find(k => k.l.some(l => l[0] === o.under[0] && l[1] === o.under[1])); await globalThis.BerlinWalk3D.teleport(...(q ? [q.x, q.z] : [81, -300])); }
  fly ||= new CityFly(city); fly.start(h); fly.done = () => { if (fly.on) land(); }; const c = game.camera; c.near = 0.3; c.far = 16000; c.updateProjectionMatrix(); showBar(true); game.ui?.notify?.('🪂 Flying · stick: go where you look · higher = faster'); return true;
}
/** The flight by itself to a point (map: "Fly there"). */
async function flyTo(x, z, name) { if (drive?.kind) return game.ui?.notify?.('Park first, then fly'); if (!fly?.on && !(await flyOn(0))) return; fly.glide(x, z, local()); game.ui?.notify?.(`🪂 ${name || 'On the way'} · push the stick to take over`); }
function skipFlight() { const a = fly.auto; if (!a) return; fly.auto = null; const { x, z } = a; endFly(); globalThis.BerlinWalk3D.teleport(x, z); }
/** The first time you ever come up the stairs: down from the sky, over the roofs, to the exit where you belong. */
function firstLook(q, yaw) {
  try { if (localStorage.getItem('berlin-first-look')) return false; localStorage.setItem('berlin-first-look', '1'); } catch { return false; } if (globalThis.BerlinSpeedTest?.on || city.stream.low) return false;
  fly ||= new CityFly(city); fly.start(0); const c = game.camera; c.near = 0.3; c.far = 16000; c.updateProjectionMatrix(); const s = Math.sin(yaw), k = Math.cos(yaw); fly.done = () => { if (fly.on) { endFly(); setPos(...q); game.player.yaw = yaw; game.player.pitch = 0; action('', null); showBar(true); } }; fly.glide(q[0], q[1], local(), { x: q[0] + s * 620, z: q[1] + k * 620, h: 330 }); game.player.yaw = yaw; game.player.pitch = -0.35; setPos(q[0] + s * 620, q[1] + k * 620); title().show('Berlin', 'You are down there somewhere.', 6500); return true;
}
let titles = null, passing = null, ground2 = null, fairs = null, quarters = null, roofs = null, today = null, lost = null, days = null, perch = null, dark = 0;   // ground2: yards, markets, playgrounds (CityPlaces.js)
function title() { return (titles ||= new PlaceTitle((x, z) => { let b = null, bd = 230; for (const [a, c, r, n] of map?.m?.d || []) if (r === 2 && KIEZ[n]) { const d = Math.hypot(a - x, c - z); if (d < bd) { bd = d; b = n; } } return b || map?.hood(x, z) || ''; }, (x, z) => ground2?.sign(x, z))); }
function land() { const [x, z] = local(); if (!city.stream.loaded(x, z, 20)) { game.ui?.notify?.('Wait a moment, the street below is loading'); return false; } endFly(); const q = city.stream.freeNear(x, z); if (city.stream.nav(...q) === NAV.water || city.stream.nav(...q) < 0) { fly.start(Math.max(6, fly.h)); game.ui?.notify?.('No ground to stand on here'); return false; } setPos(...q); game.player.pitch = 0; action('', null); showBar(true); return true; }

// ── Places (Places.js) at their real doors ──
const nm = s => (s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
async function spots(x, z) {
  const S = globalThis.BerlinStreet; if (!S?.load || !city?.stations.places) return;
  for (const p of city.stations.places) { if (spotsFor.has(p.n) || Math.hypot(p.x - x, p.z - z) > 620) continue; spotsFor.set(p.n, []); const k = await S.load(p.n).catch(() => null); if (k?.places) spotsFor.set(p.n, k.places.map((s, i) => { const [sx, sz] = cityOf(s.lat, s.lon); return { name: s.name, kind: s.kind, station: p.n, spot: i, x: sx, z: sz, key: nm(s.name) }; })); link(); }
}
function link() {   // shop signs of the tiles that are also a place with a card
  for (const [t] of city.life.lists) { for (const p of t.pois || []) { if (p.spot) continue; const k = nm(p.name); for (const L of spotsFor.values()) { const s = L.find(q => q.key === k && Math.hypot(q.x - p.x, q.z - p.z) < 60); if (s) { p.spot = s; s.door = p; break; } } } }
}
function looseSpot(x, z) { let b = null, bd = 10; for (const L of spotsFor.values()) for (const s of L) { if (s.door) continue; const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; }

// ── The street above the platform where you stand is made ready in advance, so that the exit opens at once ──
let seen = '', since = 0, warm = null;
function ahead(p) {
  const t = performance.now(); if (t - (ahead.t || 0) < 60 || inside) return; ahead.t = t; const riding2 = p.__lineTrain || p.activeTrain || p.__u8Active, i = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : null, ref = riding2 ? null : p.__line ? [p.__line, p.__lineStation] : i !== null ? ['U8', i] : p.currentStation ? ['U2', game.stations.indexOf(p.currentStation)] : null, k = ref ? ref.join() : ''; if (k !== seen) { seen = k; since = t; warm = null; return; }
  if (!k || t - since < 2500 || warm === 'done') return; const c = build(); c.root.visible = false; idleSince = t; if (!c.stations.places.length) return; if (!warm) { const pl = c.stations.find(ref[0], ref[1], ''), e = pl && c.stations.arrival(pl, ref[0]); if (!e) { warm = 'done'; return; } warm = [e.x, e.z]; status.warm = (status.warm || 0) + 1; }
  c.stream.update(...warm); c.stream.finish(2); if (!c.stream.loaded(...warm, 90)) return; if (!c.compiled) { c.compiled = true; game.renderer.compileAsync?.(c.root, game.camera, game.scene)?.catch?.(() => {}); } if (!c.stream.queue.length && !c.stream.jobs.size) warm = 'done';
}

// ── The map below ground: where you are comes from the real tracks (RealService.js) ──
let under = null;
function below(p) {
  const t = performance.now(); if (t - (below.t || 0) < 60) { if (under && city) map?.tick(t); return; } below.t = t; const w = !globalThis.BerlinSpeedTest?.on && globalThis.BerlinRealService?.where(), D = document.documentElement; if (!w) { D.classList.remove('bl-metro'); under = null; return; }
  under = w; if (!city) { if (t - (below.at ||= t) < 1800) return; build(); city.root.visible = false; } idleSince = t; if (!city.stations.places.length || !city.rail.lines) return; makeMap(); if (!target && (mine || job)) aimAt(); D.classList.add('bl-metro'); map.tick(t); void p;
}
/** Daylight ahead: the city there gets ready while you are still in the tunnel. */
function near3(w) { const c = build(); if (game.player.__walk3d || !c.stations.places.length) return; c.root.visible = false; idleSince = performance.now(); c.stream.update(w.x, w.z); H.update(w.x, w.z); c.stream.finish(2); }
/** The train you are in comes to daylight: the ride goes on in the city, in the same train. */
async function surface(id, x, z) {
  if (surface.busy || life2?.talk || !city?.rail.lines || !city.stream.loaded(x, z, 90)) return false; { const { l, P, t } = TT.trip(id); if (TT.at(l, TT.where(l, P, t)[0])[2] < 0) return false; }   // by the timetable it is still in the tunnel: up there you would stand without a train
  surface.busy = true;
  try { fade(true, ''); await new Promise(r => setTimeout(r, 90)); if (game.player.__walk3d) return false; const { l } = TT.trip(id); TT.run(true); ctx = { name: 'Berlin', line: l.ref, returnKind: 'u8', index: 18 }; const go = arrive(x, z, true); city.rail.lastNear = 0; city.rail.start({ id, l }); riding = { yaw: null }; status.rides++; await go; document.documentElement.classList.remove('bl-metro'); under = null; return true; } catch (e) { console.error('[City] daylight', e); return false; } finally { setTimeout(() => fade(false), 60); setTimeout(() => { surface.busy = false; }, 1500); }
}
/** Off the train at a station above the street: onto its platform. */
function toPlatform(q) {
  const HOST = { S3: 'S5', S7: 'S5', S75: 'S5', S9: 'S5', S1: 'S2', S25: 'S2', S26: 'S2', S15: 'S41', S42: 'S41', S45: 'S41', S46: 'S41', S47: 'S41', S8: 'S41', S85: 'S41' }; let b = null, bd = 330; for (const p of city.stations.places) for (const l of p.l) if (l[0] === q.line || l[0] === HOST[q.line]) { const d = Math.hypot(l[2] - q.x, l[3] - q.z) - (l[0] === q.line ? 60 : 0); if (d < bd) { bd = d; b = [l[0], l[1], p.n]; } } if (!b) return stopRide(q); fade(true, b[2]); setTimeout(() => { city.rail.ride = null; riding = null; H.floor = 0; life2?.rideOver(); goUnder(...b); setTimeout(() => fade(false), 250); }, 100);
}

// ── Every frame ──
const _e = new THREE.Vector3();
function frame() {
  const p = game.player; if (!p.__walk3d) { watch(p); ahead(p); below(p); if (city && idleSince && performance.now() - idleSince > 90000 && city.stream.tiles.size) { city.stream.clear(); idleSince = 0; } return; } if (!city) return;
  if (Math.abs(p.position.x - AREA.x) > 1700 || Math.abs(p.position.z - AREA.z) > 1700) { hide(); return; }   // teleported away (GOD menu, phone)
  const t = performance.now(), dt = Math.min(0.2, (t - (frame.last || t)) / 1000); frame.last = t; let [x, z] = local(); const d = globalThis.BerlinRender?.daylight ?? 1, night = Math.round(Math.max(0, Math.min(1, (0.5 - d) * 2.4)) * 50) / 50 * (1 - dark), e = game.camera.getWorldPosition(_e); U.eye.value.copy(e); U.time.value = t / 1000; U.night.value = night; e.sub(city.root.position);
  city.rail.update(dt, x, z, clock.minute, night); if (riding) { const q = ride(p); if (q) [x, z] = q; }
  if (auto) { step(dt); if (!p.__walk3d) return; [x, z] = local(); }
  if (inside) { law?.noise(null, dt); const lx = x - insideAt[0], lz = z - insideAt[1]; e.set(e.x - insideAt[0], e.y - ROOM.y, e.z - insideAt[1]); room.update(dt, e, d); if (!inside) return; mine2?.inside(dt, room, e); if (sight?.on) try { sight.frame(dt, e, { minute: clock.minute, night, t: t / 1000, more: (sx, sz, se) => { fairs.update(dt, se, sx, sz, night); quarters.update(dt, se, sx, sz, night); } }); } catch (err) { console.error('[City] window', err); sight.stop(); } const f = room.focus(lx, lz, p.yaw); action(f ? f.label() : '', f?.fn); return; }
  city.stream.update(x, z); H.update(x, z); H.follow(x, z); if (fly?.on) fly.update(x, z); if (t - (frame.st || 0) > 1000) { frame.st = t; city.life.stationNear = city.stations.nearest(x, z)?.d ?? 1e9; } city.life.riding = !!riding || !!fly?.on || drive?.kind === 'car'; drive?.after(dt); drive?.debris(dt, x, z); { const g = !drive?.kind && !riding && !inside && drive?.grabbed(x, z); if (g) { mount(g); if (drive.kind) { drive.hot = drive.seen = true; drive.since = performance.now(); law.report('steal', x, z, { by: city.life.people[0]?.w }); } } } const mine = city.life.mine = drive?.asCar(); if (!fly?.on) bodies.update(dt, x, z); try { law.update(dt, x, z, { riding: !!riding, up: !!perch || !!fly?.on }); } catch (e) { console.error('[City] police', e); law.case = null; city.life.siren = null; } city.life.update(dt, e, clock.minute, night, mine ? [...city.rail.cars, mine] : city.rail.cars); law.draw(dt, x, z); city.stations.update(x, z, night); city.plats.update(dt, e, x, z); city.marks.update(x, z, t / 1000); points.update(dt, e, x, z); if (fly?.on) action(fly.auto ? 'Skip the flight' : '🪂 Land here', fly.auto ? skipFlight : land); else if (!riding && !auto && t - (offer.t || 0) > 110) { offer.t = t; offer(x, z); } stepWay(x, z, t); makeMap(); play.update(dt, e); if (!fly?.on) { night2.update(dt, x, z); if (!riding && !perch) mine2.update(dt, x, z); else mine2.away(); } else mine2?.away(); fairs.update(dt, e, x, z, night); roofs.update(dt, e, x, z); today.update(dt, x, z, riding ? 'ride' : drive.kind || (fly?.on ? 'fly' : null)); lost.update(dt, e, x, z); days.update(dt, e, x, z); quarters.update(dt, e, x, z, night); title().update(dt, x, z, { quiet: !!life2.talk || !!law?.after || !!fly?.on && !fly.auto || !!auto, fast: !!riding || drive.kind === 'car' }); if (!riding && !fly?.on && !perch) (passing ||= new Passing({ city, life2, drive })).update(dt, x, z, p.yaw); if (!perch && (!fly?.on || fly.h < 12)) { finds.update(dt, e, x, z, night); ground2.update(dt, e, x, z); if (!riding) life2.update(dt, e, x, z); } map.tick(t);
  if (t - lastTint > 700) { lastTint = t; dark = !fly?.on && special.dark(x, z) ? 1 : 0; credit(true); if (city.life.day !== clock.dayNumber) city.life.bottles(clock.dayNumber); if (Math.hypot(x - (spots.x ?? 1e9), z - (spots.z ?? 0)) > 120 || spots.n !== city.life.lists.size) { spots.x = x; spots.z = z; spots.n = city.life.lists.size; spots(x, z); link(); } streetName = perch?.platform ? perch.p.n : city.marks.name(x, z) || city.life.street(x, z) || streetName; tellPlace(x, z); compass(x, z); }
}
function offer(x, z) {
  if (perch) { const a = perch.at(x, z); return action(a?.text || '', a?.fn); }
  const lh = !fly?.on && mine2.at(x, z, true); if (lh) return action(lh.text, lh.fn);
  if (ground2?.act) { const a = ground2.at(x, z); return action(a.text, a.fn); }
  const en = life2.at(x, z); if (en?.hold) return action(en.text, en.fn); if (!drive.kind) { const f = finds.at(x, z), b = en || f; if (b) return action(b.text, b.fn); }
  if (drive.kind === 'bike' && drive.speed >= 1.1) return action('🔔 Ring the bell', () => drive.ring()); const uw = drive.kind === 'car' && drive.speed < 1.1 && (night2.wheel(x, z) || mine2.wheel(x, z)); if (uw) return action(uw.text, uw.fn); if (drive.kind) return action(drive.speed < 1.1 ? `Park here${drive.cost() ? ` · €${(drive.cost() / 100).toFixed(2)}` : ''}` : '', park);
  const li = !fly?.on && mine2.at(x, z); if (li) return action(li.text, li.fn);
  const hu = bodies.at(x, z); if (hu) return action(hu.text, hu.fn);
  const qa = !fly?.on && quarters.at(x, z); if (qa) return action(qa.text, qa.fn);
  const L = city.life, b = L.bottleAt(x, z); if (b) return action('♻ Pick up the bottle', () => { const n = L.take(b); finds.bottles(n); today.count('pfand', n); globalThis.BerlinStreet?.addPfand?.(n); });
  if (!fly?.on) { const a = lost.at(x, z) || roofs.at(x, z) || days.at(x, z); if (a) return action(a.text, a.fn); }
  const at = points.at(x, z); if (at && !at.bare) return action(at.text, at.fn);
  const v = city.rail.board(x, z, game.player.position.y - EYE); if (v) return action(`Get on · ${v.l.k === 'b' ? 'Bus ' : v.l.k === 't' ? 'Tram ' : ''}${v.l.ref}${v.l.to ? ' → ' + v.l.to.replace(/^(S\+U|S|U) /, '') : ''}`, () => { city.rail.start(v); riding = { yaw: null }; status.rides++; showBar(true); });
  const o = drive.find(x, z, L.shopAt(x, z) ? null : game.player.yaw); if (o) return action(o.kind === 'car' && !o.q?.mine ? `Take this car · ${law.witness(x, z) ? '👁 somebody is watching' : 'nobody is looking'}` : o.kind === 'bike' ? 'Ride this bike' : o.q?.own ? 'Drive your car' : o.kind === 'car' ? 'Drive this car' : 'Ride e-scooter · €1 + €0.25/min', () => (o.c ? drive.seize(o.c) : take(o)));
  const fa = !fly?.on && fairs.at(x, z); if (fa) return action(fa.text, fa.fn); const pl = !L.shopAt(x, z) && ground2.at(x, z); if (pl) return action(pl.text, pl.fn);
  const td = today.at(x, z);
  const s = L.shopAt(x, z), q = s ? null : looseSpot(x, z), S = globalThis.BerlinStreet, k = s?.spot || q, p = k ? S?.at(k.station, k.spot) : s && signPlace(s), o2 = p && S?.outdoors(p);
  if (o2) return action(o2.text, o2.room ? () => goInside(p, s || { x: q.x, z: q.z, yaw: Math.atan2(x - q.x, z - q.z) }) : o2.fn); if (at) return action(at.text, at.fn); if (td) return action(td.text, td.fn); action('', null);
}
/** A car that is not yours. Whoever sees it calls the police; a driver who has to get out always does. */
function take(o) { const theft = o.kind === 'car' && !o.q.mine, [x, z] = local(), w = theft && law.witness(x, z); mount(o); if (!theft || !drive.kind) return; drive.hot = true; drive.seen = !!w; drive.since = performance.now(); if (w) law.report('steal', x, z, { by: w }); else { game.ui?.notify?.('Nobody saw you take it'); night2.garage?.hint(); } }
/** The car stays with somebody else; you stand next to it. */
function give(x, z) { fade(true, ''); setTimeout(() => { drive.drop(); game.player.__speed = city.life.speed = 0; resetCam(); setPos(...city.stream.freeNear(x, z, false)); showBar(true); setTimeout(() => fade(false), 200); }, 90); }
/** Off you go on it or in it. */
function mount(o) { if ((globalThis.BerlinStreet?.balance?.() ?? 0) < TARIFF[o.kind].start) return game.ui?.notify?.('Not enough money to unlock it'); drive.start(o); game.player.pitch = o.kind === 'car' ? 0 : -0.1; if (o.kind === 'bike') game.player.yaw = o.q[3] - Math.PI / 2; if (o.kind !== 'car') setPos(...city.stream.free(o.q[0], o.q[2]) ? [o.q[0], o.q[2]] : local()); showBar(true); game.ui?.notify?.(o.say ? o.say : o.kind === 'bike' ? 'Stick up: pedal · down: brake · sideways: steer' : o.kind === 'car' ? 'Stick up: drive · down: brake and reverse · sideways: steer · View: into the driver\'s seat' : 'Stick up: go · down: brake · sideways: steer'); }
/** A shop sign without a card of its own: thousands of real shops in the city tiles. */
function signPlace(s) { if (s.place === undefined) { const kind = globalThis.BerlinStreet?.fromSign(s); if (!kind) s.place = null; else { const [lat, lon] = latLonOf(s.x, s.z); s.place = { name: s.name, kind, lat, lon }; } } return s.place; }
// The station you are close to: jobs, home, missions and stories listen to this (event metro-walk-place).
let placeNow = null, told = undefined;
function tellPlace(x, z) { if (globalThis.BerlinSpeedTest?.on) return; const n = riding ? null : city.stations.nearest(x, z); placeNow = n && n.d < 220 ? n.e.place : null; const k = placeNow?.n || null; if (k === told) return; told = k; document.dispatchEvent(new CustomEvent('metro-walk-place', { detail: { ctx: k ? { name: k } : null } })); }
// ── The way to a place, along the real streets (CityRoute.js). Two goals: `mine` = what you chose yourself; it stays until you are there or stop it yourself, also in the
// metro, in a shop, after a job and after closing the game. `job` = where a job or a person sends you; when that is over, your own goal comes back.
let way = null, trail = null, wayRun = 0, wayAt = 0, mine = null, job = null, via = null, turnSign = null;
// How fast you really are compared with what the way reckons with (speed limits, lights): learned while you go, so that the minutes on the signs are right.
const PACE = { car: 1.25, bike: 1, foot: 1, ...(readSection('waypoint')?.pace || {}) };
try { mine = readSection('waypoint')?.goal || null; } catch { mine = null; }
const mode = () => (drive?.kind === 'car' ? 'car' : drive?.kind ? 'bike' : 'foot'), keep = () => writeSection('waypoint', { goal: mine, pace: PACE }), secs = w => w.sec / (PACE[w.how] || 1) + (w.late || 0), full = (x, z) => inRing(x, z) && jam(clock.minute, clock.weekday) > 0.15;
/** The goal has changed: look for the way again. The old line disappears only when there is a new goal. */
function aimAt() { const t = job || mine; if (t === target) return; target = t; way = null; if (t !== mine || !t) via = null; wayRun++; trail?.set(null); if (game?.player.__walk3d && city) { compass(...local()); reroute(); } }
/** reach = how close counts as there. hold: a job decides itself when you have arrived (courier, taxi, time trial). own: you chose it yourself on the map. */
async function goTo(tx, tz, name, { hold = false, own = false, by = null } = {}) {
  const s = SIGHTS.find(q => q.name === name && Math.hypot(q.x - tx, q.z - tz) < 5), t = { x: tx, z: tz, name, hold, reach: s ? Math.max(11, Math.min(40, s.r * 0.5)) : 9 }; if (own) { mine = t; job = null; keep(); } else job = t; target = null; via = null; if (own && game.player.__walk3d && city && !drive?.kind && by !== 'foot') { const [x, z] = local(), q = byRail(x, z, tx, tz); if (q && (by === 'rail' || q.sec + 60 < Math.hypot(tx - x, tz - z) * 1.22 / 6.2)) via = q.via; } aimAt(); if (!game.player.__walk3d) return belowGoal(t);
  const run = wayRun; for (let i = 0; i < 60 && !way && run === wayRun && target === t; i++) await new Promise(r => setTimeout(r, 100)); if (target !== t) return; game.ui?.notify?.(via ? `${name} · fastest by train · first to ${via.name}, then ${via.text}` : `${name} · ${far(way ? way.left : Math.hypot(tx - local()[0], tz - local()[1]))}${way && !way.air ? ` · ${long(secs(way))}` : ''} ${way?.late > 45 ? ` (${long(way.late)} of it in traffic)` : ''} · follow the blue arrows`);
}
/** Chosen in the metro: the BVG app says which train, the arrows go on where you come up. */
function belowGoal(t) { let b = null, bd = 1e9; for (const p of city?.stations.places || []) { const d = Math.hypot(p.x - t.x, p.z - t.z); if (d < bd && p.l.some(l => l[0] !== 'S2' || bd > 900)) { bd = d; b = p; } } if (b && under?.place === b || b && city && !under && Math.hypot(b.x - local()[0], b.z - local()[1]) < 300) return; if (b) globalThis.BerlinPhoneNetz?.setDest?.(b.n); game.ui?.notify?.(`📍 ${t.name}${b ? ` · get off at ${b.n}` : ''}`); }
/** From here to there with U-Bahn and S-Bahn: walk to a station, ride, walk on. → { sec, via: { x, z, name, to, text } } or null (also when nothing runs at night). */
function byRail(x, z, tx, tz) {
  const N = globalThis.BerlinPhoneNetz; if (!N?.plan || !city?.stations.entries || globalThis.BerlinRealService?.closed?.()) return null; const near = (a, b) => { const M = new Map(); for (const e of city.stations.entries) { const d = Math.hypot(e.x - a, e.z - b), q = M.get(e.place); if (!q || d < q.d) M.set(e.place, { d, e, p: e.place }); } return [...M.values()].sort((u, v) => u.d - v.d).slice(0, 4).filter(q => q.d < 2600); }; let best = null;
  for (const a of near(x, z)) for (const b of near(tx, tz)) { if (a.p === b.p) continue; const walk = (a.d + b.d) * 1.25 / 6.2; if (best && walk > best.sec) continue; const r = N.plan(a.p.n, b.p.n); if (!r?.legs?.length) continue; const sec = walk + 60 + r.legs.reduce((s, g) => s + 30 + g.via.reduce((q, n, i) => q + (i ? (open2(g.line, n) && open2(g.line, g.via[i - 1]) ? 110 : 16) : 0), 0), 0); if (!best || sec < best.sec) best = { sec, via: { x: a.e.x, z: a.e.z, name: a.p.n, to: b.p.n, text: r.legs.map(g => N.label?.[g.chip || g.line] || g.chip || g.line).join(' + ') } }; } return best;
}
/** Is this station above ground? There a train takes as long as in the timetable; in the tunnel it takes a quarter of a minute to the next station (TrainTimeline.js). */
const open2 = (line, name) => { if (line === 'U8') return false; if (line === 'U2') return hasOpen('U2', game.stations.findIndex(s => s.name === name)); const s = globalThis.BerlinLines?.[line]?.stations?.find(q => q.name === name); return s ? s.kind !== 'tunnel' : hasOpen('U1', globalThis.BerlinLines?.U1?.stations?.findIndex(q => q.name === name)); };
/** For the card on the map: every way to get there with its time, the fastest one you can take now first. */
async function waysTo(tx, tz) {
  if (!game.player.__walk3d || !city) return []; const [x, z] = local(), how = mode(), L = [], add = (k, icon, text, sec, m, can) => L.push({ k, icon, text, sec, m, can }), one = async (k, icon, text, can) => { const P = await route(x, z, tx, tz, k, k === 'car' && drive.kind === 'car' ? drive.a : null).catch(() => null); if (P) add(k, icon, text + (P.w?.at(-1) > 45 ? ` · ${long(P.w.at(-1))} in traffic` : ''), P.t.at(-1) / (PACE[k] || 1) + (P.w?.at(-1) || 0), P.l.at(-1), can); };
  await Promise.all([one('foot', 'walk', 'On foot', how === 'foot'), one('car', 'car', how === 'car' ? 'By car' : 'With a car', how === 'car'), how === 'bike' && one('bike', drive.kind === 'scooter' ? 'scooter' : 'bike', drive.kind === 'scooter' ? 'E-scooter' : 'By bike', true)]); const r = byRail(x, z, tx, tz); if (r) add('rail', 'train', r.via.text, r.sec, 0, how === 'foot'); return L.sort((a, b) => b.can - a.can || a.sec - b.sec);
}
/** Nothing in between: no house, no fence. */
function open3(ax, az, bx, bz) { const S = city.stream, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let i = 0; i < n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (i && S.nav(x, z) === NAV.house || S.crosses(x, z, ax + (bx - ax) * (i + 1) / n, az + (bz - az) * (i + 1) / n)) return false; } return true; }
async function reroute() {
  if (reroute.busy) { reroute.more = true; return; } if (!target || !city) return; reroute.busy = true; wayAt = performance.now(); const how = mode(); if (how !== 'foot') via = null; const t = target, g = via || t, v0 = via;
  try { const [x, z] = local(), d = Math.hypot(g.x - x, g.z - z); let P = null; if (d < 45 && how !== 'car' && city.stream.loaded(x, z, 60) && open3(x, z, g.x, g.z)) P = line([[x, z], [g.x, g.z]]); else P = await route(x, z, g.x, g.z, how, how === 'car' ? drive.a : null).catch(e => { console.error('[City] route', e); return null; }); if (t !== target || v0 !== via) return; if (P) { way = { P, how, ...follow(P, ...local()) }; reroute.miss = 0; } else { reroute.miss = (reroute.miss || 0) + 1; if (!way) { const L = line([[x, z], [g.x, g.z]]); way = { P: L, how, air: true, ...follow(L, x, z) }; } } }
  finally { reroute.busy = false; if (reroute.more || t !== target || v0 !== via) { reroute.more = false; reroute(); } }
}
/** Every frame: are you there? Close to the point itself, or at the end of the walkable way when the point lies inside a house or behind a fence. */
function arrived(x, z) {
  const t = target; if (!t || t.hold || riding || inside || auto || fly?.on && (fly.auto || fly.h > 15)) return; const more = drive.kind === 'car' ? 9 : drive.kind ? 3 : 0, e = way && !way.air && way.P.length > 2 ? way.P.at(-2) : null; if (Math.hypot(t.x - x, t.z - z) > t.reach + more && !(e && Math.hypot(e[0] - x, e[1] - z) < 6 + more && Math.hypot(e[0] - t.x, e[1] - t.z) < 90)) { if (drive.kind === 'car' && e && !way.told && way.left - Math.hypot(e[0] - t.x, e[1] - t.z) < 15 && Math.hypot(e[0] - x, e[1] - z) < 30) { way.told = true; game.ui?.notify?.(`Park here · the last ${far(Math.hypot(e[0] - t.x, e[1] - t.z))} on foot`); } return; } game.ui?.notify?.(`You're there · ${t.name}`); if (job) stopJob(); else stopWay();
}
/** You stop your own way (map → Stop the route), or you are there. */
function stopWay() { if (job) job = null; else { mine = null; keep(); } aimAt(); if (city && game.player.__walk3d) compass(...local()); }
/** A job or a person is done with you: back to your own goal. */
function stopJob() { job = null; aimAt(); }
function stepWay(x, z, t) {
  if (!target && (mine || job)) aimAt(); arrived(x, z); turning(); if (!target) { trail?.set(null); return; } if (!way && t - wayAt > 1500 || way?.air && t - wayAt > 8000 && !riding || way && way.how !== mode() && !riding && !inside && t - wayAt > 1200) reroute(); if (!way || riding || inside || fly?.on || perch) { trail?.set(null); if (!way || riding) return; }
  if (t - (stepWay.t || 0) > 45) {
    const dt = Math.min(0.5, (t - (stepWay.t || t)) / 1000), car = drive.kind === 'car', was = way.sec, P0 = stepWay.P; stepWay.t = t; stepWay.P = way.P; Object.assign(way, follow(way.P, x, z, drive.kind ? 40 : 22, way.i || 1));
    // the real pace, from a good minute of moving along the way
    if (P0 === way.P && way.off < 15 && !way.air && (car ? drive.speed > 1.5 && !full(x, z) : true)) { const g = was - way.sec; if (g > 0 && g < 30) { stepWay.g = (stepWay.g || 0) + g; stepWay.d = (stepWay.d || 0) + dt; } if (stepWay.d > 40) { PACE[way.how] = Math.max(0.6, Math.min(2.6, PACE[way.how] * 0.7 + stepWay.g / stepWay.d * 0.3)); stepWay.g = stepWay.d = 0; if (mine) keep(); } } else if (P0 !== way.P) stepWay.g = stepWay.d = 0;
    // off the way, or driving away from it: look again from here
    const l = Math.hypot(way.ux, way.uz) || 1, back = car && drive.v > 3 && (Math.cos(drive.a) * way.ux + Math.sin(drive.a) * way.uz) / l < -0.45; stepWay.b = back ? (stepWay.b || 0) + dt : 0; if ((way.off > (car ? 24 : 30) || stepWay.b > 1.6) && t - wayAt > 1500 && !inside && !perch && !(fly?.on && fly.h > 15)) { stepWay.b = 0; reroute(); }
    if (t - (stepWay.c || 0) > 160) { stepWay.c = t; compass(x, z); }
  }
  if (riding || inside || fly?.on || perch) return; const rest = way.off < 14 ? way.rest : Object.assign([[x, z], ...way.rest], way.rest.k ? { k: [0, 0, ...way.rest.k.slice(1)] } : {}); (trail ||= new Trail(THREE, city.root)).set(rest, t / 1000, { nav: (a, b) => city.stream.nav(a, b), mode: way.how, x, z });
}
/** The sign with the next turn, on the glass: when you look at the car from outside, or when the screen inside does not fit into the picture. */
function turning() { const on = way?.turn && way.how === 'car' && drive.kind === 'car' && !way.air && !map?.on && !(drive.seat && innerWidth > innerHeight * 1.15); if (on || turnSign) (turnSign ||= new NavSign()).show(on ? { turn: way.turn, sec: secs(way), left: way.left, goal: target?.name } : null); }
/** What the screen in the car shows. */
function navNow() { return { way: way && way.how === 'car' ? { rest: way.rest, turn: way.air ? null : way.turn, left: way.left, sec: secs(way) } : null, goal: target?.name || null, street: streetName }; }
function guide(lat, lon, name) { return goTo(...cityOf(lat, lon), name, { own: true }); }
function mapPlaces() { const n = spotsFor.size + [...spotsFor.values()].reduce((a, L) => a + L.length, 0); if (mapPlaces.n !== n) { mapPlaces.n = n; mapPlaces.L = [...spotsFor.values()].flatMap(L => L.map(s => { const k = globalThis.BerlinStreet?.kind?.(s.kind); return { name: s.name, x: s.x, z: s.z, kind: s.kind, label: k?.label }; })); } return mapPlaces.L; }
function mapMarks() { const L = [], at = n => city.stations.places.find(p => p.n === n), j = game.metroEconomy?.activeDelivery, a = j?.status === 'active' && at(j.to), h = at('Rosa-Luxemburg-Platz'); if (a) L.push({ name: `Parcel for ${j.to}`, x: a.x, z: a.z, icon: 'parcel', label: j.note, far: 1e9 }); const hd = points?.homeDoor(); if (h) L.push({ name: 'Your flat', x: hd?.x ?? h.x + 14, z: hd?.z ?? h.z + 14, icon: 'home', label: 'Rosa-Luxemburg-Platz' }); const c = !drive?.kind && drive?.left; L.push(...(mine2?.cars?.marks() || []), ...(mine2?.homes?.marks() || [])); if (c && !c.locked && !c.own && city.stream.tileAt(c[0], c[2])?.parked?.includes(c)) L.push({ name: 'Your car', x: c[0], z: c[2], icon: 'car', label: 'Where you left it', far: 700 }); return L; }
/** More for the map: people, work, and what you have seen or found. */
function mapExtra() {
  const L = [...mapThings.list(), ...life2.onMap(), ...finds.onMap(), ...night2.onMap(), ...mine2.onMap(), ...(roofs?.marks() || []), ...(city.stations.entries ? play.starts() : []).map(q => ({ k: 'work', name: `Time trial · ${q.r.name}`, x: q.x, z: q.z, icon: 'flag', label: q.best ? `Your best: ${q.best}` : 'Not driven yet' }))], T = readSection('story')?.on ? {} : globalThis.BerlinTalk?.people || {};
  for (const [n, w] of Object.entries(T)) { const o = points?.live.get(`${w.id}@${n}`), p = o || city.stations.places.find(q => q.n === n); const met = game.metroEconomy?.contacts?.[w.id]?.met; if (p) L.push({ k: 'people', name: met ? w.name : 'Somebody to talk to', x: p.x, z: p.z, icon: 'person', label: `At ${n}` }); } return L;
}
const SHARED = { where: 'Sharing', src: 'sharing' };
function park() { if (!drive.kind) return; const c = drive.cost(), k = TARIFF[drive.kind].name, m = drive.metres, [x, z] = local(), at = drive.stop(x, z, game.player.yaw); game.player.__speed = city.life.speed = 0; resetCam(); setPos(...at); if (c && !(globalThis.BerlinStreet?.charge?.(c, `the ${k}`, SHARED))) { const b = globalThis.BerlinStreet?.balance?.() || 0; globalThis.BerlinStreet?.charge?.(b, `the ${k}`, SHARED); } game.ui?.notify?.(`Parked · ${(m / 1000).toFixed(1)} km${c ? ` · €${(c / 100).toFixed(2)}` : ''}`); showBar(true); }
function resetCam() { const c = game.camera; c.rotation.z = 0; c.fov = 68; drive.f = undefined; c.updateProjectionMatrix(); }
let map = null, drive = null, play = null, points = null, life2 = null, finds = null;
let law = null, bodies = null, night2 = null, mine2 = null;   // what follows when you hurt somebody or take a car (CityBodies.js, CityPolice.js)
function makePlay() { drive ||= new CityDrive(city); if (!law) { law = city.law = new CityPolice({ city, game, drive: () => drive, life2: () => life2, at: local, say: t => game.ui?.notify?.(t), out: () => { if (drive.kind === 'car') park(); if (drive.left) drive.left.locked = true; } }); bodies = law.bodies = new CityBodies({ city, drive: () => drive, law: () => law, life2: () => life2 }); } play ||= new CityPlay({ city, me: () => { const [x, z] = local(); return { x, z }; }, vehicle: () => (drive.hired ? 'hired' : drive.kind), speed: () => drive.speed, bumps: () => drive.bumps, mine: () => drive.mine && { klass: cars.klass(drive.mine.c) }, go: (x, z, name) => goTo(x, z, name, { hold: true }), stop: stopJob, notify: t => game.ui?.notify?.(t) }); if (!night2) { const S = () => globalThis.BerlinStreet; night2 = new CityNight({ city, play, drive: () => drive, law: () => law, life2: () => life2, say: t => game.ui?.notify?.(t), earn: (c, what, o) => S()?.earn(c, what, o), pay: (c, what, o) => S()?.charge(c, what, o), go: (x, z, n) => goTo(x, z, n, { hold: true }), stop: stopJob, give }); law.onLost = () => night2.garage?.hint(); } if (!points) { points = new CityPoints({ city, game, play, cityOf, goHome: door => mine2?.goHome(door) || goInside({ kind: 'flat', name: 'Home' }, door) }); points.near = () => placeNow?.n || null; } if (!life2) { life2 = new Encounters({ city, game, cityOf, go: goTo, stop: stopJob, points: () => points }); finds = new Finds({ city, game, enter: through }); ground2 = new CityPlaces({ city, game, finds, enter: through, title }); fairs = new CityFairs({ city, game, ground: () => ground2, life2: () => life2 }); quarters = new Districts({ city, game, enterRoom: (make, name, door) => goInside({ kind: 'district', name, make }, door), leaveRoom: () => inside && goOutside(), through, go: goTo, stop: stopJob, life2: () => life2, ground: () => ground2, finds: () => finds, fairs: () => fairs, title, drive: () => drive }); globalThis.BerlinStreetLife = life2; regie.watch('talk', () => !!life2?.talk || !!mine2?.first?.talker?.on || !!mine2?.kutsche?.talker?.on || !!mine2?.cars?._t?.on || !!mine2?.homes?._t?.on || !!room?.talker?.on); regie.watch('chase', () => !!law?.after); regie.watch('drive', () => !riding && drive?.kind === 'car' && !drive.hired); regie.watch('ride', () => !!riding || !!below2?.on); regie.watch('work', () => !!play?.job); roofs = new CityRoofs({ city, game, yards: () => ground2.doors, perch: o => { const a = perch; perch = o; if (o) { setPos(...o.start); game.player.yaw = o.yaw + Math.PI; game.player.pitch = 0; } else if (a) action('', null); }, through, today: () => today }); today = new CityToday({ city, game, title, go: (x, z, n) => goTo(x, z, n) }); lost = new CityLost({ city, game, title, stop: () => { stopJob(); stopWay(); }, teleport: (x, z) => globalThis.BerlinWalk3D.teleport(x, z), home: () => { const h = points?.homeDoor(); return h && [h.x, h.z]; } }); days = new CityDays({ city, game }); mine2 = new Life({ city, game, life2: () => life2, points: () => points, drive: () => drive, law: () => law, play: () => play, goInside, goOutside, inside: () => inside, room: () => room, at: local, goTo, mount, give, resetCam, setPos: (...q) => setPos(...q), showBar: () => showBar(true), stop: stopJob, say: t => game.ui?.notify?.(t), busy: () => busy() || !!riding || !!perch || !!life2?.talk, teleport: (x, z) => globalThis.BerlinWalk3D.teleport(x, z) }); } }
function makeMap() { map ||= new CityMap({ sights: () => play.sights(), rail: city.rail, stations: city.stations, me: () => { if (!game.player.__walk3d && under) return { x: under.x, z: under.z, yaw: under.yaw, riding: under.riding, trip: under.riding && under.l ? { l: under.l, id: under.id, s: under.s } : null, kmh: 0, below: true }; const [x, z] = local(); return { x, z, yaw: drive.kind === 'car' ? -drive.a - Math.PI / 2 : game.player.yaw, riding: !!riding || drive.kind === 'car', driving: drive.kind === 'car', speed: drive.kind ? drive.speed : 0, trip: riding?.q && city.rail.ride ? { ...city.rail.ride, s: riding.q.s } : null, kmh: drive.kind ? Math.round(drive.speed * 3.6) : 0 }; }, minutes: () => clock.minute, places: mapPlaces, isOpen: k => globalThis.BerlinStreet?.isOpen?.(k) ?? true, extra: mapExtra, radar: () => law.radar(), marks: mapMarks, way: () => way, target: () => target, go: (x, z, n, by) => goTo(x, z, n, { own: true, by }), ways: waysTo, eta: () => (way && !way.air ? long(secs(way)) : ''), stop: stopWay, drop: flyTo }); }
// Riding along: you stand at the front window.
function ride(p) {
  const q = city.rail.passenger();
  if (q?.over && q.under) { if (ride.dark !== q.id && globalThis.BerlinRealService?.dive(q.id)) { fade(false); return null; } if (ride.dark !== q.id) { ride.dark = q.id; fade(true, 'Tunnel'); } const o = city.rail.vehicles.find(v => v.id === q.id); action('', null); if (o) { setPos(o.P[0], o.P[1], AREA.y + EYE); return [o.P[0], o.P[1]]; } }
  if (ride.dark && q && !q.over) { ride.dark = null; fade(false); }
  if (!q || q.over) { if (ride.dark) { ride.dark = null; fade(false); } stopRide(q); return null; } if (riding.yaw === null) { if (!riding.keep) { p.yaw = q.yaw; p.pitch = 0; } } else { let d = q.yaw - riding.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d; } riding.yaw = q.yaw; setPos(q.x, q.z, AREA.y + q.y + EYE - 0.15); riding.q = q; H.floor = Math.min(0, q.h); { const n = performance.now(); const R = city.rail.ride, u = q.kind === 'u', fx = -Math.sin(q.yaw), fz = -Math.cos(q.yaw), ox = u ? R.ox : 0, oz = u ? R.oz : 0; life2.ride(Math.min(0.1, (n - (ride.t || n)) / 1000), { id: q.id, s: q.s, l: R.l, stop: !!q.stop, x: q.x, z: q.z, eye: _e.set(q.x, q.y + EYE - 0.15, q.z), host: life2.root, at: { x: q.x - fx * ox + fz * oz, y: q.y - 0.15, z: q.z - fz * ox - fx * oz }, f: [fx, fz], r: [-fz, fx], ox, oz, lo: -9.5, hi: 9.5, fix: !u }); ride.t = n; const h = life2.aboard.at(); if (h && (h.hold || !q.stop)) { action(h.text, h.fn); return [q.x, q.z]; } }
  { const T = game.metroEconomy?.ticket, ok = T && (T.type === 'AB' ? (T.remainingMinutes ?? 0) > 0 : (T.remainingStops ?? 0) > 0); if (!q.stop && !ok) action('🎫 Buy a ticket · AB €4.00', buyTicket); else action(q.stop ? `Get off · ${q.stop.replace(/^(S\+U|S|U) /, '')}` : '', () => { if (q.kind === 'u' && getOff(q)) return; q.h < 1 || q.kind === 't' || q.kind === 'b' ? stopRide(q) : toPlatform(q); }); } if (q.end && q.stop) { game.ui?.notify?.(`${q.stop} · last stop`); if (q.kind === 'u' && getOff(q)) return null; if (q.h < 1 || q.kind === 't' || q.kind === 'b') stopRide(q); else toPlatform(q); return null; } return [q.x, q.z];
}
/** Below ground: the same people get on (OnTheWay.js). After the player has moved, so that nobody shakes. */
let below2 = null, hushed = false;
/** The bars at the top make room for what somebody says (HudSkin.js). */
const hush = on => { if (on !== hushed) { hushed = on; document.documentElement.classList.toggle('bl-talk', on); } };
function company(p, dt) {
  const w = p.__walk3d || !life2 ? null : under; if (!w?.riding || !w.id) { if (below2?.on) { below2.on = false; hush(false); life2.rideOver(); action('', null); } return; } if (!below2) { below2 = { g: new THREE.Group(), on: false }; below2.g.name = 'Prop_Company'; game.scene.add(below2.g); }
  const t = p.__lineTrain, r = p.__lineRide, a = p.activeTrain, P = p.position, o = t ? { ox: r.ox, oz: r.oz, f: [1, 0], r: [0, 1], m: r.ox > 0 ? 12.5 : -12.5 } : a ? { ox: P.z - a.group.position.z, oz: P.x - a.trackX, f: [0, 1], r: [1, 0], m: 0 } : { ox: p.__u8LocalX ?? 0, oz: p.__u8LocalZ ?? 0, f: [1, 0], r: [0, 1], m: 0 }; below2.on = true;
  life2.ride(Math.min(0.1, dt), { id: w.id, s: w.s, l: w.l, stop: t ? t.state !== 'cruising' : (a?.timeline || globalThis.__berlinMetroU8Train?.userData?.u8?.service?.timeline)?.state !== 'cruising', x: w.x, z: w.z, eye: game.camera.position, host: below2.g, at: { x: P.x - o.f[0] * o.ox - o.r[0] * o.oz, y: P.y - EYE + (t?.template?.userData?.cabs ? 0 : FLOOR), z: P.z - o.f[1] * o.ox - o.r[1] * o.oz }, f: o.f, r: o.r, ox: o.ox, oz: o.oz, lo: o.m - 9.5, hi: o.m + 9.5 });
  const h = life2.aboard.at(); action(h?.text || '', h?.fn); hush(!!life2.talk);
}
function buyTicket() { if (!globalThis.BerlinStreet?.charge(400, 'Ticket Berlin AB', { where: 'BVG', src: 'bvg' })) return; const s = game.metroEconomy; s.ticket = { type: 'AB', remainingMinutes: 120, boughtAt: game.phase12State?.minutes ?? 0 }; globalThis.BerlinStreet.earn(0); game.ui?.notify?.('🎫 AB ticket · two hours'); }
/** Through a gate into a yard, or back out. */
function through(to, name) { fade(true, name); setTimeout(() => { setPos(to.x, to.z); if (city.stream.nav(to.x, to.z) === NAV.house) setPos(...city.stream.freeNear(to.x, to.z, false)); game.player.yaw = to.yaw + Math.PI; game.player.pitch = 0; setTimeout(() => fade(false), 160); }, 90); }
function stopRide(q) { if (!riding) return; life2?.rideOver(); if (q?.line === '200') document.dispatchEvent(new CustomEvent('metro-surface-arrived', { detail: { id: `walk-${Date.now()}`, line: '200' } })); riding = null; H.floor = 0; city.rail.ride = null; if (!q) return; const [sx, sz] = q.side, S = city.stream; let at = null; for (let r = 2; r < 14 && !at; r += 0.8) { const x = q.x + sx * r, z = q.z + sz * r, n = S.nav(x, z); if ((n === NAV.walk || n === NAV.path || n === NAV.yard) && S.free(x, z)) at = [x, z]; } setPos(...(at || S.freeNear(q.x, q.z))); showBar(true); }

// ── Inside: a Späti, any other shop, or your flat ──
let insideAt = [0, 0], roomKey = '', sight = null;   // sight: the real street in the windows of your own flat (HomeView.js)
function makeRoom(p) {
  const key = p.kind + '|' + p.name; if (room && key === roomKey) return; room?.dispose(); roomKey = key; if (p.make) { room = p.make(); return; } const S = globalThis.BerlinStreet, info = S.kind(p.kind) || {}, o = { kind: p.kind, name: p.name, info, items: info.items || [], buy: id => S.buy(p, id), act: id => S.act(p, id), pfand: () => S.pfand(), home: game.home, upgrades: game.homeUpgradesV1, say: t => game.ui?.notify?.(t) }; room = p.kind === 'spati' ? new SpaetiRoom(o) : new Interior(o);
}
function goInside(p, door) {
  if (inside || !p || drive?.kind) return; shop = { p, name: p.name, x: door.x, z: door.z, yaw: door.yaw }; fade(true, p.name);
  setTimeout(() => { try { makeRoom(p); const [x, z] = local(); insideAt = [Math.round(x), Math.round(z)]; room.group.position.set(insideAt[0], ROOM.y, insideAt[1]); if (room.group.parent !== city.root) city.root.add(room.group); room.group.visible = true; if (room.sight) (sight ||= new HomeView({ city, game })).start(room); inside = game.player.__walkInside = true; document.documentElement.classList.add('bl-inside'); status.shops = (status.shops || 0) + 1; const e = room.entry(); setPos(e[0] + insideAt[0], e[1] + insideAt[1]); game.player.yaw = e[2]; game.player.pitch = -0.1; showBar(true); } catch (e) { status.error = String(e); console.error('[City] room', e); } finally { setTimeout(() => fade(false), 120); } }, 60);
}
function goOutside() { fade(true, ''); sight?.stop(); inside = game.player.__walkInside = false; document.documentElement.classList.remove('bl-inside'); room.group.visible = false; room.music?.stop?.(); globalThis.BerlinStreet?.closeSheet?.(); action('', null); const nx = Math.sin(shop.yaw), nz = Math.cos(shop.yaw); setPos(...city.stream.freeNear(shop.x + nx * 1.2, shop.z + nz * 1.2)); game.player.yaw = Math.atan2(-nx, -nz); game.player.pitch = 0; showBar(true); setTimeout(() => fade(false), 160); }

// ── Screen ──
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
  const bar = document.createElement('div'); bar.id = 'walk3dBar'; bar.innerHTML = '<span class="t"></span><button class="u"><span class="arr">↑</span> <span class="n">U-Bahn</span></button>'; bar.querySelector('.u').onclick = () => { const n = city?.stations.nearest(...local()); if (riding) return; if (target && !(n && n.d < 14)) { makeMap(); map.open(target); return; } if (n && n.d < 14) descend(n.e); else if (n) goTo(n.e.x, n.e.z, n.e.place.n, { own: true }); else game.ui?.notify?.('No station nearby'); };
  const go = document.createElement('button'); go.id = 'walk3dGo'; go.onclick = () => actionFn?.(); const fadeEl = document.createElement('div'); fadeEl.id = 'walk3dFade'; const cr = document.createElement('div'); cr.id = 'walk3dCredit'; cr.textContent = '© OpenStreetMap contributors · Geoportal Berlin'; for (const el of [bar, go]) for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); document.body.append(bar, go, fadeEl, cr); return (ui = { bar, go, fade: fadeEl, credit: cr });
}
let actionText = null, actionFn = null;
function action(text, fn) { actionFn = fn; if (text === actionText) return; actionText = text; const b = ensureUi().go; b.textContent = text; b.style.display = text ? 'block' : 'none'; }
function showBar(on) { const u = ensureUi(); u.bar.style.display = on && !inside ? 'flex' : 'none'; if (!on) action('', null); }
function fade(on, text = '') { ensureUi(); if (on) Crossing.hold(game.renderer, () => game.renderer.render(game.scene, game.camera), text); else Crossing.release(); }
function credit(on) { ensureUi().credit.style.display = on ? 'block' : 'none'; }
function compass(x, z) {
  const u = ensureUi(); u.bar.querySelector('.t').textContent = riding?.q ? `${riding.q.line} · next: ${riding.q.next.replace(/^(S\+U|S|U) /, '')}` : streetName; const n = target ? { e: target, d: way ? way.left : Math.hypot(target.x - x, target.z - z) } : city.stations.nearest(x, z); if (!n) return; const [gx, gz] = target && way ? way.aim : [n.e.x, n.e.z], a = Math.atan2(gx - x, -(gz - z)) + game.player.yaw; u.bar.querySelector('.arr').style.transform = `rotate(${a}rad)`; u.bar.querySelector('.n').textContent = `${target ? via && way ? `📍 ${target.name} · via ${via.name}` : '📍 ' + target.name : (n.e.s ? 'S ' : 'U ') + n.e.place.n} · ${n.d < 1000 ? Math.round(n.d / 10) * 10 + ' m' : (n.d / 1000).toFixed(1) + ' km'}${target && way && !way.air ? ` · ${long(secs(way))}` : ''}`;
}
function panel(title, text, opts) {
  ensureUi(); document.getElementById('walk3dChoice')?.remove(); const el = document.createElement('div'); el.id = 'walk3dChoice'; const box = document.createElement('div'); box.className = 'box'; const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = title; p.textContent = text; box.append(h, p); for (const [label, colour, fn] of opts) { const b = document.createElement('button'); b.className = colour ? 'a' : 'c'; b.textContent = label; if (colour) b.style.setProperty('background', colour, 'important'); b.onclick = () => { el.remove(); fn(); }; box.append(b); } el.append(box); for (const ev of ['pointerdown', 'touchstart']) el.addEventListener(ev, e => e.stopPropagation(), { passive: true }); document.body.appendChild(el); return el;
}

// ── Install ──
function installHooks(g) {
  g.goOutside = enter;
  const p = g.player, move0 = p.updateMovement; p.updateMovement = function (delta) { if (this.__walk3d) return move(this, delta); return move0.call(this, delta); }; const update0 = p.update; p.update = function (delta) { update0.call(this, delta); company(this, delta); };
  const hud = g.ui; if (hud?.updatePlayer) { const h0 = hud.updatePlayer.bind(hud), q = id => document.querySelector(id); let hudAt = 0, hudKey = ''; hud.updatePlayer = function (player, ...args) {
    if (player?.__walk3d) { const t = performance.now(), k = `${inside}|${riding?.q?.stop}|${riding?.q?.next}|${streetName}`; if (k === hudKey && t - hudAt < 500) return; hudKey = k; hudAt = t; }   // every text change makes the browser lay out the page again
    h0(player, ...args); if (!player?.__walk3d) return; const badge = q('#hud')?.querySelector?.('.station-chip .u-badge'); if (badge) { badge.textContent = riding?.q?.line || (perch?.platform ? perch.p.line : 'B'); badge.style.background = '#224f86'; badge.style.color = '#fff'; } q('#routeProgress')?.classList?.add('hidden');
    const n = q('#stationName'), t = q('#trainStatus'), h = q('#hint'); if (n) n.textContent = inside ? shop?.name : riding?.q ? `${riding.q.line} · ${riding.q.stop || riding.q.next}` : streetName || 'Berlin'; if (t) t.textContent = inside ? (shop?.p.kind === 'flat' ? 'Rosa-Luxemburg-Platz' : globalThis.BerlinStreet?.kind(shop?.p.kind)?.label || '') : riding ? 'Riding through the city' : status.place ? `Outside · Berlin` : 'Outside · Berlin'; if (h) h.textContent = inside ? (shop?.p.make ? 'Look at something or somebody · the yellow button does it.' : shop?.p.kind === 'flat' ? 'Look at something to use it · the door takes you back outside.' : shop?.p.kind === 'restaurant' ? 'Sit down at the free chair to eat · the door takes you back outside.' : 'Look at something on the counter to buy it · the door takes you back outside.') : riding ? 'Look around · get off at any stop.' : 'Walk anywhere · blue U and green S signs lead down to the trains · step up to a tram or bus at a stop to get on.'; }; }
  const r = g.renderer, render = r.render, sky = new THREE.Color(); r.render = function (scene, camera) { if (scene === g.scene && map?.on) return; if (scene !== g.scene || !g.player.__walk3d) return render.call(this, scene, camera); if (ground2?.act && !inside) { const n = performance.now(); ground2.camera(camera, city.root.position, Math.min(0.1, (n - (ground2.ct || n)) / 1000)); ground2.ct = n; camera.updateMatrixWorld(); } if (drive?.kind) { const n = performance.now(); drive.camera(camera, city.root.position, Math.min(0.1, (n - (drive.ct || 0)) / 1000)); drive.ct = n; camera.updateMatrixWorld(); } const bg = scene.background; sky.copy(globalThis.BerlinRender?.sky || sky.setHex(0x9db7c5)); scene.background = sky; const all = scene.children, up = inside || !city ? 0 : H.begin(city.root, camera.position.x - city.root.position.x, camera.position.z - city.root.position.z, () => { r.shadowMap.needsUpdate = true; }); camera.position.y += up; camera.updateMatrixWorld(); scene.children = all.filter(o => o === city?.root || o.userData.outside); try { if (inside && sight?.on) return sight.draw(r, g.drawDirect, scene, camera, insideAt, city.root.position.y + ROOM.y); return PostFX.on && !inside ? PostFX.render(r, g.drawDirect, scene, camera) : g.drawDirect(scene, camera); } finally { H.end(); camera.position.y -= up; camera.updateMatrixWorld(); scene.children = all; scene.background = bg; } };   // only the city: 14,000 objects of the underground stay out of it
  Tick.frame('Walk3D', { before: frame });
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey && !/^(input|textarea)$/i.test(e.target?.tagName) && (p.__walk3d || document.querySelector('#gp3.on'))) flyOn(); });
  const god = setInterval(() => { const head = document.querySelector('#gp3')?.firstElementChild; if (!head) return; clearInterval(god); const b = document.createElement('button'); b.id = 'flyGod'; b.textContent = '🪂 Fly over the city'; b.style.cssText = 'display:block;width:calc(100% - 20px);margin:4px 10px 8px;background:#ffd928;color:#111;min-height:46px;font:800 15px Arial'; b.onclick = ev => { ev.stopPropagation(); document.querySelector('#gp3')?.classList.remove('on'); flyOn(); }; head.after(b); const W = ['', 'clear', 'grey', 'rain', 'storm', 'snow', 'winter', 'fog'], D = ['', '01-15', '04-18', '05-01', '07-10', '10-22', '12-20', '12-31'], row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;margin:0 10px 8px'; const mk = (list, key, name) => { const q = document.createElement('button'); q.style.cssText = 'flex:1;min-height:42px;background:#ffffff18;color:#fff;border:1px solid #ffffff33;border-radius:8px;font:700 13px Arial'; const draw = () => { q.textContent = `${name}: ${season.test[key] || 'real'}`; }; q.onclick = ev => { ev.stopPropagation(); const v = list[(list.indexOf(season.test[key] || '') + 1) % list.length]; season.set({ [key]: v || undefined }); for (const x of row.children) x.redraw(); if (city) city.life.at = null; game.ui?.notify?.(`${season.day}.${season.month}. · ${season.text}`); }; q.redraw = draw; draw(); return q; }; row.append(mk(W, 'weather', 'Weather'), mk(D, 'date', 'Date'), mk(['', 'strike', 'blackout', 'snow', 'marathon'], 'special', 'Day')); b.after(row); }, 500);
}
async function install() {
  for (let i = 0; i < 900; i++) { const g = globalThis.__berlinMetroGame; if (g?.player && g.scene && g.renderer && globalThis.BerlinStreet && globalThis.BerlinLines?.U1) { await Tick.sleep(400, 'boot.Walk3D'); game = g; installHooks(g); status.installed = true; console.info('[Metro] open city ready'); return; } await Tick.sleep(150, 'boot.Walk3D'); }
}
install().catch(e => { status.error = String(e); console.error('[City]', e); });

globalThis.BerlinWalk3D = {
  setAt: (x, z) => setPos(x, z), finds: () => finds, hop, support, busy, at: () => (game?.player.__walk3d && city ? local() : null), inside: () => inside, bike: () => drive?.kind === 'bike', car: () => !!drive?.physical, wheel: () => drive?.kind === 'car' && !drive.hired,
  /** On a train, tram or bus: { line, next: the stops still to come }, else null. */
  aboard: () => { const q = game?.player.__walk3d ? riding?.q && city.rail.ride && { l: city.rail.ride.l, s: riding.q.s, id: riding.q.id } : under?.riding && under; return q ? { line: q.l.ref, next: stopsAhead(q.l, q.s, q.id) } : null; }, meet: id => life2?.aboard.force(id), handBrake: on => { if (drive) drive.hand = !!on; },
  /** Press the yellow button, but only when its words fit. */
  press: re => { if (!actionFn || !re.test(actionText || '')) return false; actionFn(); return true; },
  surface, near3, riding: () => !!riding, open: (line, i, k) => { if (!hasOpen(line, i) || performance.now() - (onto.failed || -1e9) < 60000) return false; void onto(line, i, k); return true; },
  /** On which open-air platform you stand: { line, i, n } or null. */
  standing: () => (perch?.platform ? { line: perch.p.line, i: perch.p.i, n: perch.p.n } : null), plats: () => city?.plats.status() ?? null, leaveCity: () => { if (!game.player.__walk3d) return false; ride.dark = null; hide(); return true; }, under: () => under,
  roofs: () => roofs, today: () => today, lost: () => lost, days: () => days,
  status: () => ({ ...status, name: inside ? shop?.name : streetName || status.place || 'Berlin', active: !!game?.player?.__walk3d, at: game?.player?.__walk3d ? local().map(v => Math.round(v * 10) / 10) : null, inside, riding: riding?.q?.line || null, stream: city?.stream.stats, life: city?.life.stats, rail: city?.rail.stats }),
  enter: (line = 'U8', i = 18) => { const p = city?.stations.places?.find(q => q.l.some(l => l[0] === line && l[1] === i)); return enter(line === 'U8' ? { name: U8_STOPS[i]?.name, line, returnKind: 'u8', index: i } : line === 'U2' ? { name: game.stations[i].name, line, returnKind: 'u2', stationId: game.stations[i].id } : { name: globalThis.BerlinLines?.[line]?.stations?.[i]?.name || p?.n, line, lineId: line, returnKind: 'line', stationIndex: i }); },
  law: () => law, night: () => night2, bodies: () => bodies, drive: () => drive, play: () => play, park, auto: () => auto, map: () => map, goTo, nav: navNow, way: () => way, near: () => placeNow?.n || null, guide, points: () => points, room: () => room,
  here: () => { if (!game?.player?.__walk3d || !city) return null; const [lat, lng] = latLonOf(...local()); return { lat, lng }; },
  spots: () => [...spotsFor].map(([n, L]) => [n, L]), leave, goInside, goOutside, hall: () => (inside ? { room, at: [insideAt[0] + city.root.position.x, insideAt[1] + city.root.position.z] } : null), life: () => city?.life, districts: () => quarters, city: () => city, shop: () => shop, link,
  teleport: async (x, z) => { build(); await city.stations.ready; if (!game.player.__walk3d) { ctx = { name: 'Berlin', line: 'U8', returnKind: 'u8', index: 18 }; } fade(true, 'Berlin'); await arrive(x, z); const q = city.stream.freeNear(x, z); setPos(...q); return q; },
  origin, restore, spawn, home, first: async () => { await spawn(...FIRST_AT); mine2.begin(); }, mine: () => mine2, platform: (line, i, name) => { if (game.player.__walk3d) hide(); return platform(line, i, name); }, routeOf: route, place: (x, z, yaw) => { setPos(x, z); game.player.yaw = yaw; game.player.pitch = 0; },
  fly: flyOn, land, flying: () => (fly?.on ? fly : null),
  goto: (lat, lon) => globalThis.BerlinWalk3D.teleport(...cityOf(lat, lon)), cityOf, latLonOf, entrances: () => [...(city?.stations.live.keys() || [])].map(e => e.place.n + ' ' + e.ref),
};
