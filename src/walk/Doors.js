// Berlin Life — walk/Doors: the places of Places.js at their real doors, and which station you are close to.
import { you } from './Player.js';
import { cityOf, latLonOf } from './LatLon.js';
import { city } from './City.js';

export let spotsFor = new Map();
const nm = s => (s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export async function spots(x, z) {
  const S = globalThis.BerlinStreet; if (!S?.load || !city?.stations.places) return;
  for (const p of city.stations.places) { if (spotsFor.has(p.n) || Math.hypot(p.x - x, p.z - z) > 620) continue; spotsFor.set(p.n, []); const k = await S.load(p.n).catch(() => null); if (k?.places) spotsFor.set(p.n, k.places.map((s, i) => { const [sx, sz] = cityOf(s.lat, s.lon); return { name: s.name, kind: s.kind, station: p.n, spot: i, x: sx, z: sz, key: nm(s.name) }; })); link(); }
}
export function link() {   // shop signs of the tiles that are also a place with a card
  for (const [t] of city.life.lists) { for (const p of t.pois || []) { if (p.spot) continue; const k = nm(p.name); for (const L of spotsFor.values()) { const s = L.find(q => q.key === k && Math.hypot(q.x - p.x, q.z - p.z) < 60); if (s) { p.spot = s; s.door = p; break; } } } }
}
export function looseSpot(x, z) { let b = null, bd = 10; for (const L of spotsFor.values()) for (const s of L) { if (s.door) continue; const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; b = s; } } return b; }
/** A shop sign without a card of its own: thousands of real shops in the city tiles. */
export function signPlace(s) { if (s.place === undefined) { const kind = globalThis.BerlinStreet?.fromSign(s); if (!kind) s.place = null; else { const [lat, lon] = latLonOf(s.x, s.z); s.place = { name: s.name, kind, lat, lon }; } } return s.place; }
// The station you are close to: jobs, home, missions and stories listen to this (event metro-walk-place).
export let placeNow = null, told = undefined;
export function leavePlace() { placeNow = null; if (told) document.dispatchEvent(new CustomEvent('metro-walk-place', { detail: { ctx: null } })); told = undefined; }
export function tellPlace(x, z) { if (globalThis.BerlinSpeedTest?.on) return; const n = you.riding || x < -40000 ? null : city.stations.nearest(x, z); placeNow = n && n.d < 220 ? n.e.place : null; const k = placeNow?.n || null; if (k === told) return; told = k; document.dispatchEvent(new CustomEvent('metro-walk-place', { detail: { ctx: k ? { name: k } : null } })); }
