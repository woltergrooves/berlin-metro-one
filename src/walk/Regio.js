// Berlin Life — walk/Regio: the regional trains RE1 and RE2 and the airport express FEX, the short cut across the city (30 Dec 2026). They stop at twelve stations; at each a red board stands in the street.
//   at(x, z) → { text, fn } at the board        off(q) out of the train: you stand at the board of that station       marks() for the map        update(x, z) puts the boards up
// Up on the platform there is nothing to see yet, so you go straight into the train: it stands there, you see it leave. From then on it is a ride like any other (Ride.js). The trains: Timetable.js, regio().
import * as THREE from 'three';
import { H } from '../city/CityHeights.js';
import { Kit } from '../street/RoomKit.js';
import { special } from '../state/SpecialDay.js';
import { Timetable as TT } from '../state/Timetable.js';
import { you, status } from './Player.js';
import { game, city, setPos } from './City.js';
import { life2, points } from './World.js';
import { action, fade, panel, showBar } from './Screen.js';
import { BER, DOOR, below, depart } from './Airport.js';

/** Stations of the game that carry another name. */
const SAME = { Spandau: 'Rathaus Spandau' }, NEAR = 160, RED = '#c4121f'; let L = null, root = null, kit = null, t0 = 0; const tex = new Map();
const lines = () => (TT.lines || []).filter(l => l.k === 'r' && !l.ams);
/** The stops: { n, x, z (the board), found, on: [[line, stop]] } */
export function stops() {
  if (L || !lines().length || !city?.stations.places?.length) return L || []; const M = new Map(); for (const l of lines()) l.stops.forEach(([s, n], k) => { let q = M.get(n); if (!q) { const p = n === BER ? [DOOR.x + 3.4, DOOR.z + 1.2] : TT.at(l, s), st = city.stations.places.find(v => v.n === (SAME[n] || n)), e = st && (city.stations.arrival(st, null, [p[0], p[1]]) || st); M.set(n, q = { n, x: e?.x ?? p[0], z: e?.z ?? p[1], dir: e?.dir ?? 0, w: e?.w ?? 3, st: !!st, on: [] }); } q.on.push([l, k]); }); return (L = [...M.values()]);
}
export function update(x, z) {
  const now = performance.now(); if (now - t0 < 800) return; t0 = now; for (const q of stops()) {
    const near = Math.hypot(q.x - x, q.z - z) < NEAR; if (!near) { if (q.g) { q.g.removeFromParent(); q.g = null; } continue; } if (q.g || !city.stream.loaded(q.x, q.z, 45)) continue;
    if (!q.found) { const p = q.st && points?.find(q, 9) || city.stream.freeNear(q.x, q.z); q.x = p[0]; q.z = p[1]; q.found = true; } if (!root) { root = new THREE.Group(); root.name = 'RegioBoards'; city.root.add(root); kit = new Kit(root); }
    const g = new THREE.Group(), post = kit.c('#5a6066', 0.4, 0.5); g.position.set(q.x, 0.1, q.z); g.rotation.y = Math.atan2(x - q.x, z - q.z); kit.box(post, 0.09, 2.42, 0.09, 0, 1.21, 0, g); kit.box(kit.c(RED, 0.5), 1.5, 0.62, 0.06, 0, 2.72, 0, g); const refs = q.n === BER ? 'S9  FEX' : [...new Set(q.on.map(([l]) => l.ref))].join('  '), face = tex.get(refs) || tex.set(refs, kit.tex(512, 212, (c, w, h) => { c.fillStyle = RED; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 104px "Helvetica Neue", Arial'; c.font = `800 ${refs.length > 9 ? 78 : 104}px "Helvetica Neue", Arial`; c.fillText(refs, w / 2, 112); c.font = '600 46px Arial'; c.fillText(q.n === BER ? 'Bahnhof · Ebene U2' : 'Regionalzüge', w / 2, 178); })).get(refs); for (const a of [0, Math.PI]) kit.panel(1.44, 0.58, face, 0, 2.72, a ? -0.035 : 0.035, a, g); root.add(g); q.g = g;
  }
}
const next = (l, k) => TT.next(l, k, 1, 0)[0];
/** The trains from here, the soonest first: [{ l, k, d }]. */
const trains = q => q.on.filter(([l, k]) => k < l.stops.length - 1).map(([l, k]) => ({ l, k, d: next(l, k) })).filter(v => v.d).sort((a, b) => a.d.in - b.d.in);
export function at(x, z) {
  const q = (L || []).find(v => v.g && Math.hypot(v.x - x, v.z - z) < 3.4); if (!q) return null; if (q.n === BER) return { text: '🚆 Down to the trains · S9, S85, FEX', fn: () => void below() }; const T = special.runs('r') ? trains(q) : []; return { text: T.length ? '🚆 Regional trains' : '🚆 No regional train at this hour', fn: () => T.length && choose(q) };
}
function choose(q) {
  const T = trains(q), min = v => Math.round((v.l.P[0].A.at(-1) - v.l.P[0].A[v.k]) / 60); panel(`${q.n} · regional trains`, 'You go up to the platform, and in with the others.', [...T.map(v => [`${v.l.ref} → ${v.l.to} · ${v.l.stops.slice(v.k + 1).length} ${v.l.stops.length - v.k > 2 ? 'stops' : 'stop'}, about ${min(v)} min`, RED, () => go(q, v)]), ['Stay here', null, () => {}]]);
}
function go(q, { l, k }) {
  if (go.busy || you.riding) return; go.busy = true; fade(true, `${l.ref} · ${q.n}`); setTimeout(() => { try { TT.run(true); const d = next(l, k); if (!d) return; TT.skip(Math.max(0, d.in) + 3); if (l.ref === 'FEX') { depart(d.id, l); return; } city.rail.lastNear = 0; city.rail.start({ id: d.id, l }); you.riding = { yaw: null }; status.rides++; action('', null); showBar(true); game.ui?.notify?.(`${l.ref} to ${l.to} · you sit upstairs`); } catch (e) { console.error('[City] regio', e); } finally { go.busy = false; setTimeout(() => fade(false), 250); } }, 350);
}
export function off(q) {
  const s = stops().find(v => v.n === q.stop); if (!s) return false; if (s.n === BER) { city.rail.ride = null; you.riding = null; void below('train'); return true; } fade(true, s.n); setTimeout(() => { city.rail.ride = null; you.riding = null; H.floor = 0; life2?.rideOver(); setPos(...city.stream.freeNear(s.x + 1.2, s.z + 1.2)); showBar(true); setTimeout(() => fade(false), 250); }, 150); return true;
}
export const marks = () => stops().map(q => ({ name: `${q.n} · regional trains`, x: q.x, z: q.z, icon: 'train', label: [...new Set(q.on.map(([l]) => l.ref))].join(' and ') + ': the quick way across Berlin' }));
/** For the ways to somewhere (Way.js): where you get in and out, and the seconds from door to door: { from, to, ref, sec } or null. On foot to the board, a moment on the platform, the ride. */
export function best(x, z, tx, tz, pace = 2.1) {
  let b = null; if (!special.runs('r')) return b; const S = stops(); for (const p of S) { const a = Math.hypot(p.x - x, p.z - z) * 1.25; if (a > 2600) continue; for (const q of S) { const e = Math.hypot(q.x - tx, q.z - tz) * 1.25; if (q === p || e > 5200) continue; for (const [l, k] of p.on) { const o = q.on.find(v => v[0] === l); if (!o || o[1] <= k) continue; const A = l.P[0].A, sec = (a + e) / pace + 20 + A[o[1]] - A[k]; if (!b || sec < b.sec) b = { from: p, to: q, ref: l.ref, sec, m: a + e + l.stops[o[1]][0] - l.stops[k][0] }; } } } return b;
}
