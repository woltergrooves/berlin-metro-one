// Berlin Life — walk/OnMap: the map and what stands on it (CityMap.js draws).
import { clock } from '../state/Clock.js';
import { CityMap } from '../city/CityMap.js';
import { long } from '../city/CityRoute.js';
import { readSection } from '../state/Store.js';
import { mapThings } from '../city/MapThings.js';
import { you } from './Player.js';
import { game, city, local } from './City.js';
import { flyTo } from './Flight.js';
import { spotsFor } from './Doors.js';
import { under } from './Below.js';
import { marks as regioMarks } from './Regio.js';
import { target, way, secs, goTo, waysTo, stopWay } from './Way.js';
import { inAms } from '../city/Amsterdam.js';
import { quarters, roofs, decks, drive, play, points, life2, finds, law, night2, mine2 } from './World.js';

function mapPlaces() { const n = spotsFor.size + [...spotsFor.values()].reduce((a, L) => a + L.length, 0); if (mapPlaces.n !== n) { mapPlaces.n = n; mapPlaces.L = [...spotsFor.values()].flatMap(L => L.map(s => { const k = globalThis.BerlinStreet?.kind?.(s.kind); return { name: s.name, x: s.x, z: s.z, kind: s.kind, label: k?.label }; })); } return mapPlaces.L; }
function mapMarks() { if (inAms(local()[0])) return quarters?.on ? [...quarters.on].flatMap(([, l]) => l.map?.() || []) : []; const L = [], at = n => city.stations.places.find(p => p.n === n), j = game.metroEconomy?.activeDelivery, a = j?.status === 'active' && at(j.to), h = at('Rosa-Luxemburg-Platz'); if (a) L.push({ name: `Parcel for ${j.to}`, x: a.x, z: a.z, icon: 'parcel', label: j.note, far: 1e9 }); const hd = points?.homeDoor(); if (h) L.push({ name: 'Your flat', x: hd?.x ?? h.x + 14, z: hd?.z ?? h.z + 14, icon: 'home', label: 'Rosa-Luxemburg-Platz' }); const c = !drive?.kind && drive?.left; L.push(...regioMarks(), ...(mine2?.cars?.marks() || []), ...(mine2?.homes?.marks() || [])); if (c && !c.locked && !c.own && city.stream.tileAt(c[0], c[2])?.parked?.includes(c)) L.push({ name: 'Your car', x: c[0], z: c[2], icon: 'car', label: 'Where you left it', far: 700 }); return L; }
/** More for the map: people, work, and what you have seen or found. */
function mapExtra() {
  if (inAms(local()[0])) return [];
  const L = [...mapThings.list(), ...life2.onMap(), ...finds.onMap(), ...night2.onMap(), ...mine2.onMap(), ...(decks?.onMap() || []), ...(roofs?.marks() || []), ...(city.stations.entries ? play.starts() : []).map(q => ({ k: 'work', name: `Time trial · ${q.r.name}`, x: q.x, z: q.z, icon: 'flag', label: q.best ? `Your best: ${q.best}` : 'Not driven yet' }))], T = readSection('story')?.on ? {} : globalThis.BerlinTalk?.people || {};
  for (const [n, w] of Object.entries(T)) { const o = points?.live.get(`${w.id}@${n}`), p = o || city.stations.places.find(q => q.n === n); const met = game.metroEconomy?.contacts?.[w.id]?.met; if (p) L.push({ k: 'people', name: met ? w.name : 'Somebody to talk to', x: p.x, z: p.z, icon: 'person', label: `At ${n}` }); } return L;
}
export let map = null;
export function makeMap() { map?.city(game.player.__walk3d && inAms(local()[0])); map ||= new CityMap({ sights: () => (inAms(local()[0]) ? [] : play.sights()), rail: city.rail, stations: city.stations, me: () => { if (!game.player.__walk3d && under) return { x: under.x, z: under.z, yaw: under.yaw, riding: under.riding, trip: under.riding && under.l ? { l: under.l, id: under.id, s: under.s } : null, kmh: 0, below: true }; const [x, z] = local(); return { x, z, yaw: drive.kind === 'car' ? -drive.a - Math.PI / 2 : game.player.yaw, riding: !!you.riding || drive.kind === 'car', driving: drive.kind === 'car', speed: drive.kind ? drive.speed : 0, trip: you.riding?.q && city.rail.ride ? { ...city.rail.ride, s: you.riding.q.s } : null, kmh: drive.kind ? Math.round(drive.speed * 3.6) : 0, tank: drive.mine?.c.fuel ?? 1, limit: drive.kind === 'car' && !drive.hired ? drive.pace?.sign || 0 : 0 }; }, minutes: () => clock.minute, places: () => (inAms(local()[0]) ? [] : mapPlaces()), isOpen: k => globalThis.BerlinStreet?.isOpen?.(k) ?? true, extra: mapExtra, radar: () => law.radar(), marks: mapMarks, way: () => way, target: () => target, go: (x, z, n, by) => goTo(x, z, n, { own: true, by }), ways: waysTo, eta: () => (way && !way.air ? long(secs(way)) : ''), stop: stopWay, drop: flyTo }); }
