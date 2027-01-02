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
// The parts live in src/walk/, one owner per subject; this file starts them and is the door for everybody else (globalThis.BerlinWalk3D):
//   Arrive  in and out          Stairs, Platforms, Below  the way to the trains      Feet, Flight, Wheels, Ride  how you move      Doors, Rooms  places and shops
//   Frame   every frame         Button  the yellow button      Way, OnMap  route and map      World  makes what lives here      Screen, Picture, GodButtons  what you see      Player, City, LatLon  where you are
//
// City metres (x east, z south; origin UTM 33N 392000 / 5820000) hang under `root`, which is moved so that the player always stays
// near AREA in the game world (numbers stay small and sharp). Player flag: player.__walk3d.
// Exits call game.goOutside(ctx) (Exits.js, LineRuntime.toStreet). When the city cannot be loaded you stay on the platform.
// Console: BerlinWalk3D.status(), .enter(line, index), .leave(), .teleport(x, z), .goto(lat, lon).
import { Tick } from '../state/Tick.js';
import { U8_STOPS } from '../data/u8.js';
import { hasOpen } from '../city/OpenStations.js';
import { route } from '../city/CityRoute.js';
import { FIRST_AT } from '../life/First.js';
import { ahead as stopsAhead } from './OnTheWay.js';
import { you, status } from '../walk/Player.js';
import { cityOf, latLonOf } from '../walk/LatLon.js';
import { game, city, setGame, build, local, setPos } from '../walk/City.js';
import { enter, arrive, hide, spawn, home, origin, restore } from '../walk/Arrive.js';
import { platform, leave } from '../walk/Stairs.js';
import { onto } from '../walk/Platforms.js';
import { move, hop, support, busy } from '../walk/Feet.js';
import { fly, flyOn, land } from '../walk/Flight.js';
import { spotsFor, link, placeNow } from '../walk/Doors.js';
import { under, near3, surface } from '../walk/Below.js';
import { streetName, frame } from '../walk/Frame.js';
import { park } from '../walk/Wheels.js';
import { ride, company } from '../walk/Ride.js';
import { way, goTo, navNow, guide } from '../walk/Way.js';
import { map } from '../walk/OnMap.js';
import { quarters, roofs, today, lost, days, drive, play, points, life2, finds, law, bodies, night2, mine2 } from '../walk/World.js';
import { room, shop, insideAt, goInside, goOutside } from '../walk/Rooms.js';
import { actionText, actionFn, fade, hookHud } from '../walk/Screen.js';
import { hookPicture } from '../walk/Picture.js';
import { godButtons } from '../walk/GodButtons.js';

function installHooks(g) {
  g.goOutside = enter;
  const p = g.player, move0 = p.updateMovement; p.updateMovement = function (delta) { if (this.__walk3d) return move(this, delta); return move0.call(this, delta); }; const update0 = p.update; p.update = function (delta) { update0.call(this, delta); company(this, delta); };
  hookHud(g);
  hookPicture(g);
  Tick.frame('Walk3D', { before: frame });
  addEventListener('keydown', e => { if (e.key.toLowerCase() === 'f' && !e.metaKey && !e.ctrlKey && !/^(input|textarea)$/i.test(e.target?.tagName) && (p.__walk3d || document.querySelector('#gp3.on'))) flyOn(); });
  godButtons();
}
async function install() {
  for (let i = 0; i < 900; i++) { const g = globalThis.__berlinMetroGame; if (g?.player && g.scene && g.renderer && globalThis.BerlinStreet && globalThis.BerlinLines?.U1) { await Tick.sleep(400, 'boot.Walk3D'); setGame(g); installHooks(g); status.installed = true; console.info('[Metro] open city ready'); return; } await Tick.sleep(150, 'boot.Walk3D'); }
}
install().catch(e => { status.error = String(e); console.error('[City]', e); });
globalThis.BerlinWalk3D = {
  setAt: (x, z) => setPos(x, z), finds: () => finds, hop, support, busy, at: () => (game?.player.__walk3d && city ? local() : null), inside: () => you.inside, bike: () => drive?.kind === 'bike', car: () => !!drive?.physical, wheel: () => drive?.kind === 'car' && !drive.hired,
  /** On a train, tram or bus: { line, next: the stops still to come }, else null. */
  aboard: () => { const q = game?.player.__walk3d ? you.riding?.q && city.rail.ride && { l: city.rail.ride.l, s: you.riding.q.s, id: you.riding.q.id } : under?.riding && under; return q ? { line: q.l.ref, next: stopsAhead(q.l, q.s, q.id) } : null; }, meet: id => life2?.aboard.force(id), handBrake: on => { if (drive) drive.hand = !!on; }, throttle: on => { if (drive) drive.gas = !!on && drive.kind === 'car'; },
  /** Press the yellow button, but only when its words fit. */
  press: re => { if (!actionFn || !re.test(actionText || '')) return false; actionFn(); return true; },
  surface, near3, riding: () => !!you.riding, open: (line, i, k) => { if (!hasOpen(line, i) || performance.now() - (onto.failed || -1e9) < 60000) return false; void onto(line, i, k); return true; },
  /** On which open-air platform you stand: { line, i, n } or null. */
  standing: () => (you.perch?.platform ? { line: you.perch.p.line, i: you.perch.p.i, n: you.perch.p.n } : null), plats: () => city?.plats.status() ?? null, leaveCity: () => { if (!game.player.__walk3d) return false; ride.dark = null; hide(); return true; }, under: () => under,
  roofs: () => roofs, today: () => today, lost: () => lost, days: () => days,
  status: () => ({ ...status, name: you.inside ? shop?.name : streetName || status.place || 'Berlin', active: !!game?.player?.__walk3d, at: game?.player?.__walk3d ? local().map(v => Math.round(v * 10) / 10) : null, inside: you.inside, riding: you.riding?.q?.line || null, stream: city?.stream.stats, life: city?.life.stats, rail: city?.rail.stats }),
  enter: (line = 'U8', i = 18) => { const p = city?.stations.places?.find(q => q.l.some(l => l[0] === line && l[1] === i)); return enter(line === 'U8' ? { name: U8_STOPS[i]?.name, line, returnKind: 'u8', index: i } : line === 'U2' ? { name: game.stations[i].name, line, returnKind: 'u2', stationId: game.stations[i].id } : { name: globalThis.BerlinLines?.[line]?.stations?.[i]?.name || p?.n, line, lineId: line, returnKind: 'line', stationIndex: i }); },
  law: () => law, night: () => night2, bodies: () => bodies, drive: () => drive, play: () => play, park, auto: () => you.auto, map: () => map, goTo, nav: navNow, way: () => way, near: () => placeNow?.n || null, guide, points: () => points, room: () => room,
  here: () => { if (!game?.player?.__walk3d || !city) return null; const [lat, lng] = latLonOf(...local()); return { lat, lng }; },
  spots: () => [...spotsFor].map(([n, L]) => [n, L]), leave, goInside, goOutside, hall: () => (you.inside ? { room, at: [insideAt[0] + city.root.position.x, insideAt[1] + city.root.position.z] } : null), life: () => city?.life, districts: () => quarters, city: () => city, shop: () => shop, link,
  teleport: async (x, z) => { build(); await city.stations.ready; if (!game.player.__walk3d) { you.ctx = { name: 'Berlin', line: 'U8', returnKind: 'u8', index: 18 }; } fade(true, 'Berlin'); await arrive(x, z); const q = city.stream.freeNear(x, z); setPos(...q); return q; },
  origin, restore, spawn, home, first: async () => { await spawn(...FIRST_AT); mine2.begin(); }, mine: () => mine2, platform: (line, i, name) => { if (game.player.__walk3d) hide(); return platform(line, i, name); }, routeOf: route, place: (x, z, yaw) => { setPos(x, z); game.player.yaw = yaw; game.player.pitch = 0; },
  fly: flyOn, land, flying: () => (fly?.on ? fly : null),
  goto: (lat, lon) => globalThis.BerlinWalk3D.teleport(...cityOf(lat, lon)), cityOf, latLonOf, entrances: () => [...(city?.stations.live.keys() || [])].map(e => e.place.n + ' ' + e.ref),
};
