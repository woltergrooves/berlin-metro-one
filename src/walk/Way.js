// Berlin Life — walk/Way: the way to a place, along the real streets (CityRoute.js), on foot, on wheels and by train.
import { best as regioBest } from './Regio.js';
import * as THREE from 'three';
import { clock } from '../state/Clock.js';
import { NAV } from '../city/CityStream.js';
import { hasOpen } from '../city/OpenStations.js';
import { route, follow, line, far, long, Trail } from '../city/CityRoute.js';
import { NavSign } from '../city/NavSign.js';
import { SIGHTS } from '../data/discoveries.js';
import { readSection, writeSection } from '../state/Store.js';
import { inRing, jam } from '../state/Rush.js';
import { you } from './Player.js';
import { cityOf } from './LatLon.js';
import { game, city, local } from './City.js';
import { fly } from './Flight.js';
import { under } from './Below.js';
import { streetName } from './Frame.js';
import { map } from './OnMap.js';
import { drive } from './World.js';
import { compass } from './Screen.js';

export let target = null;
// The way to a place, along the real streets (CityRoute.js). Two goals: `mine` = what you chose yourself; it stays until you are there or stop it yourself, also in the
// metro, in a shop, after a job and after closing the game. `job` = where a job or a person sends you; when that is over, your own goal comes back.
export let way = null, trail = null, wayRun = 0, wayAt = 0, mine = null, job = null, via = null, turnSign = null;
// How fast you really are compared with what the way reckons with (speed limits, lights): learned while you go, so that the minutes on the signs are right.
const PACE = { car: 1.25, bike: 1, foot: 1, ...(readSection('waypoint')?.pace || {}) };
try { mine = readSection('waypoint')?.goal || null; } catch { mine = null; }
export const mode = () => (drive?.kind === 'car' ? 'car' : drive?.kind ? 'bike' : 'foot'), keep = () => writeSection('waypoint', { goal: mine, pace: PACE }), secs = w => w.sec / (PACE[w.how] || 1) + (w.late || 0), full = (x, z) => inRing(x, z) && jam(clock.minute, clock.weekday) > 0.15;
/** The goal has changed: look for the way again. The old line disappears only when there is a new goal. */
export function aimAt() { const t = job || mine; if (t === target) return; target = t; way = null; if (t !== mine || !t) via = null; wayRun++; trail?.set(null); if (game?.player.__walk3d && city) { compass(...local()); reroute(); } }
/** reach = how close counts as there. hold: a job decides itself when you have arrived (courier, taxi, time trial). own: you chose it yourself on the map. */
export async function goTo(tx, tz, name, { hold = false, own = false, by = null } = {}) {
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
export async function waysTo(tx, tz) {
  if (!game.player.__walk3d || !city) return []; const [x, z] = local(), how = mode(), L = [], add = (k, icon, text, sec, m, can) => L.push({ k, icon, text, sec, m, can }), one = async (k, icon, text, can) => { const P = await route(x, z, tx, tz, k, k === 'car' && drive.kind === 'car' ? drive.a : null).catch(() => null); if (P) add(k, icon, text + (P.w?.at(-1) > 45 ? ` · ${long(P.w.at(-1))} in traffic` : ''), P.t.at(-1) / (PACE[k] || 1) + (P.w?.at(-1) || 0) + (k === 'car' ? space : 0), P.l.at(-1), can); }, space = inRing(tx, tz) ? 25 + 35 * jam(clock.minute, clock.weekday) : 0;   // a car has to find a space inside the Ring; a bike never
  await Promise.all([one('foot', 'walk', 'On foot', how === 'foot'), one('car', 'car', `${how === 'car' ? 'By car' : 'With a car'}${space ? ' · and a parking space' : ''}`, how === 'car'), how === 'bike' ? one('bike', drive.kind === 'scooter' ? 'scooter' : 'bike', drive.kind === 'scooter' ? 'E-scooter' : 'By bike', true) : how === 'foot' && one('bike', 'bike', 'With a bike', false)]); const r = byRail(x, z, tx, tz); if (r) add('rail', 'train', r.via.text, r.sec, 0, how === 'foot'); const q = how === 'foot' && regioBest(x, z, tx, tz, 5); if (q) add('regio', 'train', `${q.ref} from ${q.from.n} to ${q.to.n}`, q.sec, 0, false); return L.sort((a, b) => b.can - a.can || a.sec - b.sec);
}
/** Nothing in between: no house, no fence. */
function open3(ax, az, bx, bz) { const S = city.stream, n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let i = 0; i < n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (i && S.nav(x, z) === NAV.house || S.crosses(x, z, ax + (bx - ax) * (i + 1) / n, az + (bz - az) * (i + 1) / n)) return false; } return true; }
export async function reroute() {
  if (reroute.busy) { reroute.more = true; return; } if (!target || !city) return; reroute.busy = true; wayAt = performance.now(); const how = mode(); if (how !== 'foot') via = null; const t = target, g = via || t, v0 = via;
  try { const [x, z] = local(), d = Math.hypot(g.x - x, g.z - z); let P = null; if (d < 45 && how !== 'car' && city.stream.loaded(x, z, 60) && open3(x, z, g.x, g.z)) P = line([[x, z], [g.x, g.z]]); else P = await route(x, z, g.x, g.z, how, how === 'car' ? drive.a : null).catch(e => { console.error('[City] route', e); return null; }); if (t !== target || v0 !== via) return; if (P) { way = { P, how, ...follow(P, ...local()) }; reroute.miss = 0; } else { reroute.miss = (reroute.miss || 0) + 1; if (!way) { const L = line([[x, z], [g.x, g.z]]); way = { P: L, how, air: true, ...follow(L, x, z) }; } } }
  finally { reroute.busy = false; if (reroute.more || t !== target || v0 !== via) { reroute.more = false; reroute(); } }
}
/** Up the stairs: the way starts anew from here. */
export function cameUp() { way = via = null; if (target) reroute(); }
/** Out of the city: no line, no sign. */
export function offTheWay() { way = null; turnSign?.show(null); trail?.set(null); }
/** Down below the goal stays: the BVG app takes over. */
export function wayBelow() { if (target && !target.hold) { if (via) { globalThis.BerlinPhoneNetz?.setDest?.(via.to); game.ui?.notify?.(`📍 ${target.name} · ${via.text} · get off at ${via.to}`); via = null; } else belowGoal(target); } }
/** Every frame: are you there? Close to the point itself, or at the end of the walkable way when the point lies inside a house or behind a fence. */
function arrived(x, z) {
  const t = target; if (!t || t.hold || you.riding || you.inside || you.auto || fly?.on && (fly.auto || fly.h > 15)) return; const more = drive.kind === 'car' ? 9 : drive.kind ? 3 : 0, e = way && !way.air && way.P.length > 2 ? way.P.at(-2) : null; if (Math.hypot(t.x - x, t.z - z) > t.reach + more && !(e && Math.hypot(e[0] - x, e[1] - z) < 6 + more && Math.hypot(e[0] - t.x, e[1] - t.z) < 90)) { if (drive.kind === 'car' && e && !way.told && way.left - Math.hypot(e[0] - t.x, e[1] - t.z) < 15 && Math.hypot(e[0] - x, e[1] - z) < 30) { way.told = true; game.ui?.notify?.(`Park here · the last ${far(Math.hypot(e[0] - t.x, e[1] - t.z))} on foot`); } return; } game.ui?.notify?.(`You're there · ${t.name}`); if (job) stopJob(); else stopWay();
}
/** You stop your own way (map → Stop the route), or you are there. */
export function stopWay() { if (job) job = null; else { mine = null; keep(); } aimAt(); if (city && game.player.__walk3d) compass(...local()); }
/** A job or a person is done with you: back to your own goal. */
export function stopJob() { job = null; aimAt(); }
export function stepWay(x, z, t) {
  if (!target && (mine || job)) aimAt(); arrived(x, z); turning(); if (!target) { trail?.set(null); return; } if (!way && t - wayAt > 1500 || way?.air && t - wayAt > 8000 && !you.riding || way && way.how !== mode() && !you.riding && !you.inside && t - wayAt > 1200) reroute(); if (!way || you.riding || you.inside || fly?.on || you.perch) { trail?.set(null); if (!way || you.riding) return; }
  if (t - (stepWay.t || 0) > 45) {
    const dt = Math.min(0.5, (t - (stepWay.t || t)) / 1000), car = drive.kind === 'car', was = way.sec, P0 = stepWay.P; stepWay.t = t; stepWay.P = way.P; Object.assign(way, follow(way.P, x, z, drive.kind ? 40 : 22, way.i || 1));
    // the real pace, from a good minute of moving along the way
    if (P0 === way.P && way.off < 15 && !way.air && (car ? drive.speed > 1.5 && !full(x, z) : true)) { const g = was - way.sec; if (g > 0 && g < 30) { stepWay.g = (stepWay.g || 0) + g; stepWay.d = (stepWay.d || 0) + dt; } if (stepWay.d > 40) { PACE[way.how] = Math.max(0.6, Math.min(2.6, PACE[way.how] * 0.7 + stepWay.g / stepWay.d * 0.3)); stepWay.g = stepWay.d = 0; if (mine) keep(); } } else if (P0 !== way.P) stepWay.g = stepWay.d = 0;
    // off the way, or driving away from it: look again from here
    const l = Math.hypot(way.ux, way.uz) || 1, back = car && drive.v > 3 && (Math.cos(drive.a) * way.ux + Math.sin(drive.a) * way.uz) / l < -0.45; stepWay.b = back ? (stepWay.b || 0) + dt : 0; if ((way.off > (car ? 24 : 30) || stepWay.b > 1.6) && t - wayAt > 1500 && !you.inside && !you.perch && !(fly?.on && fly.h > 15)) { stepWay.b = 0; reroute(); }
    if (t - (stepWay.c || 0) > 160) { stepWay.c = t; compass(x, z); }
  }
  if (you.riding || you.inside || fly?.on || you.perch) return; const rest = way.off < 14 ? way.rest : Object.assign([[x, z], ...way.rest], way.rest.k ? { k: [0, 0, ...way.rest.k.slice(1)] } : {}); (trail ||= new Trail(THREE, city.root)).set(rest, t / 1000, { nav: (a, b) => city.stream.nav(a, b), mode: way.how, x, z, low: !!drive?.low });
}
/** The sign with the next turn, on the glass: when you look at the car from outside, or when the screen inside does not fit into the picture. */
function turning() { const on = way?.turn && way.how === 'car' && drive.kind === 'car' && !way.air && !map?.on && !(drive.seat && innerWidth > innerHeight * 1.15); if (on || turnSign) (turnSign ||= new NavSign()).show(on ? { turn: way.turn, sec: secs(way), left: way.left, goal: target?.name } : null); }
/** What the screen in the car shows. */
export function navNow() { return { way: way && way.how === 'car' ? { rest: way.rest, turn: way.air ? null : way.turn, left: way.left, sec: secs(way) } : null, goal: target?.name || null, street: streetName }; }
export function guide(lat, lon, name) { return goTo(...cityOf(lat, lon), name, { own: true }); }
