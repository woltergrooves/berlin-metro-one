// Berlin Life — RealService (23 Dec 2026): the trains at the platforms run to the real timetable (src/state/Timetable.js), on all lines, below and above ground.
//   On a platform   the next real departures are given to the trains of that line; the boards show them. While nothing is coming the clock runs faster, so a wait of five
//                   minutes takes about fifteen seconds; as soon as a train is near, a second is a second again.
//   After the last  no train for a long time: the boards are empty, the clock keeps its usual pace and closed() says when the first one goes. You are stranded: wait, walk, or find a night tram or bus.
//   In a train      the train drives as it always did and the clock keeps up with it: at every stop it is exactly as late as the timetable says.
//   Between worlds  a train that comes to daylight goes on in the open city, and back into the tunnel here: the same trip, the same train (Walk3D.surface / dive).
// where() tells the map where you are, also below ground.
import { Tick } from '../state/Tick.js';
import { clock } from '../state/Clock.js';
import { CONFIG } from '../config.js';
import { Timetable as TT } from '../state/Timetable.js';
import { TrainTimeline } from './TrainTimeline.js';
import { WORLDS, ALL_TRAINS } from '../lines/LineTrains.js';
import { U8_STOPS, U8_ALEX_INDEX } from './U8FullLineVisual.js';
import { hasOpen } from '../city/OpenStations.js';

const APPROACH = CONFIG.train.approachDistance / CONFIG.train.approachSpeed, LEAD = APPROACH + 1.2, NIGHT = 2700, bare = s => s.replace(/^(S\+U|U\+S|S|U) /, ''), STAND = CONFIG.train.openDelaySeconds + CONFIG.train.doorOpenSeconds;
let game = null, at = '', here = null, seen = 0, shut = null;
const made = new WeakMap(), status = { on: false, trips: 0, up: 0, down: 0, error: null };
/** Everything about one train: its timeline, its line in the timetable, which stop each of its stations is. */
function adapt(tl, ref, stations, train) {
  let a = made.get(tl); if (a && (a.r || performance.now() - a.tried < 4000)) return a; const pts = stations.map((s, i) => { const q = TT.spot(ref, s.shared ? -1 : s.index ?? i, s.name) || TT.spot('', 0, s.name); return q && [q[0], q[1]]; }), d = tl.direction, L = d > 0 ? pts : [...pts].reverse(), r = TT.route(ref, L);
  a = { tl, ref, train, stations, pts, r, tried: performance.now(), stop: r ? (d > 0 ? r.m : [...r.m].reverse()) : null }; made.set(tl, a); return a;
}
/** Where the player is: { key, i (function: number of the station in the row of this train), list of trains, rider }. */
function context(p) {
  if (p.__line && WORLDS[p.__line]) { const W = WORLDS[p.__line], st = W.world.stations?.[p.__lineStation] || W.stations?.[p.__lineStation]; if (!st) return null; return { key: `${p.__line}:${p.__lineStation}`, line: p.__line, st, n: p.__lineStation, i: t => t.routeIndex(st.id), list: ALL_TRAINS.filter(t => t.zones.some(z => z.id === p.__line)).map(t => adapt(t.timeline, t.line.id, t.stations, t)), rider: p.__lineTrain ? adapt(p.__lineTrain.timeline, p.__lineTrain.line.id, p.__lineTrain.stations, p.__lineTrain) : null }; }
  const u8 = Number.isInteger(p.__u8FullStation) ? p.__u8FullStation : p.__u8Area ? U8_ALEX_INDEX : null; if (u8 !== null || p.__u8Active) { const L = (game.u8Trains || []).map(t => { const s = t.userData.u8.service; return s && adapt(s.timeline, 'U8', U8_STOPS, s); }).filter(Boolean), r = p.__u8Active ? L.find(a => game.u8Trains.find(t => t.userData.u8.service === a.train)?.userData.u8.fullId === p.__u8ActiveTrainId) : null; const n = u8 ?? r?.tl.currentStationIndex ?? 0; return { key: `U8:${n}`, line: 'U8', st: U8_STOPS[n], n, i: () => n, list: L, rider: r || null }; }
  const n = game.stations.indexOf(p.currentStation); if (n < 0) return null; const L = game.trains.map(t => adapt(t.timeline, 'U2', game.stations, t)); return { key: `U2:${n}`, line: 'U2', st: game.stations[n], n, i: () => n, list: L, rider: p.activeTrain ? L.find(a => a.train === p.activeTrain) : null };
}
const now = () => clock.totalMinutes * 60;
function shown(a) { const t = a.train; t.door = 0; if (t.setDoors) { t.group.position.z = a.tl.z; t.setDoors(false); t.updateDisplays(true); } t.setDestination?.(); t.place?.(); }
function park(a) { const tl = a.tl; tl.hold = true; tl.over = false; tl.trip = null; tl.state = 'waiting-to-approach'; tl.stateTime = 0; tl.waitSeconds = 1e9; tl.doorsOpen = false; a.train.door = 0; if (a.train.setDoors) a.train.setDoors(false); }
/** This train drives this trip. d = a departure from TT.next(). */
function give(a, d) { const last = d.P.idx.at(-1), e = a.stop.indexOf(last); a.tl.hold = false; a.tl.over = false; a.tl.trip = { id: d.id, dest: bare(d.dest), end: e >= 0 ? e : -1, P: d.P, start: now() + d.in - d.P.A[d.j] }; status.trips++; }
const pos = (a, i) => a.tl.trip?.P.idx.indexOf(a.stop[i]) ?? -1;

function dispatch(c) {
  if (c.key !== at) { at = c.key; for (const a of c.list) park(a); }
  const G = new Map(); let busy = false, wait = 1e9, first = '';
  for (const a of c.list) { const i = c.i(a.train), tl = a.tl; if (!tl.hold && (!tl.trip || tl.state === 'recycling' || tl.state === 'cruising' && (tl.segmentOriginIndex !== i || tl.routeProgress > 0.6) || tl.currentStationIndex !== i && tl.state !== 'cruising')) park(a); a.i = i; const k = a.ref + a.tl.direction; if (!G.has(k)) G.set(k, []); G.get(k).push(a); if (!tl.hold) busy = true; }
  for (const L of G.values()) {
    const a0 = L[0]; if (!a0.r || a0.i < 0 || a0.stop[a0.i] < 0) { for (const a of L) a.tl.plan = { index: a.i, in: Infinity, dest: null }; continue; }
    const D = TT.next(a0.r.l, a0.stop[a0.i], 6, 0), used = new Set(L.map(a => a.tl.trip?.id)); let rest = D.filter(d => !used.has(d.id));
    for (const d of [...rest]) { if (d.in > LEAD) break; const a = L.find(q => q.tl.hold); if (!a) break; give(a, d); a.tl.resetToApproachAt(a.i, Math.max(0, d.in - APPROACH)); shown(a); busy = true; rest = rest.filter(q => q !== d); }
    if (rest[0] && rest[0].in - LEAD < wait) { wait = rest[0].in - LEAD; first = a0.ref; } let k = 0;
    for (const a of L) { const tl = a.tl; if (tl.trip && tl.state !== 'cruising') { tl.plan = { index: a.i, in: /approach/.test(tl.state) ? tl.secondsUntilCurrentArrival : 0, dest: tl.trip.dest }; continue; } const n = rest[k++], d = n && n.in < NIGHT ? n : null; tl.plan = { index: a.i, in: d ? d.in : Infinity, dest: d ? bare(d.dest) : null }; }
  }
  shut = !busy && wait > NIGHT && wait < 1e8 ? { line: first, at: now() + wait + LEAD } : null;
  clock.pace = shut ? null : busy || wait > 1e8 ? 1 : Math.max(1, Math.min(120, 1 + wait / 3));
}
/** The clock keeps up with the train you are in. */
function follow(a) {
  const tl = a.tl; if (!tl.trip) { const i = tl.currentStationIndex, d = a.r && a.stop[i] >= 0 ? TT.next(a.r.l, a.stop[i], 1, 40)[0] : null; if (!d || d.in > 900) { if (a.stop[i] >= 0 && tl.state !== 'cruising' && (!d || d.in > NIGHT)) tl.over = true; clock.pace = 1; return; } give(a, d); }   // over: that was the last one, everybody out
  clock.pace = 0; const T = tl.trip, i = tl.currentStationIndex, j = pos(a, tl.state === 'cruising' ? tl.segmentOriginIndex : i), { A, D } = T.P; if (j < 0) { clock.pace = 1; return; } if (j === A.length - 1 && tl.destinationIndex !== null) { tl.trip = null; return; } let t = D[j];
  if (tl.state === 'cruising') { const n = Math.min(A.length - 1, j + 1); t = D[j] + (A[n] - D[j]) * tl.routeProgress; } else if (/approach/.test(tl.state)) t = A[j]; else if (/opening/.test(tl.state)) t = A[j]; else if (tl.state === 'boarding') t = A[j] + (D[j] - A[j]) * Math.min(1, tl.stateTime / STAND);
  const d = T.start + t - now(); if (d > 0 && d < 3600) clock.advance(d / 60); else if (d < -240) T.start = now() - t;   // you made it wait (a conversation, the phone): it is late now
}
/** Where you are in the city: { x, z, yaw, l, s, riding }. */
function where() {
  const p = game?.player; if (!p || p.__walk3d || !TT.lines || !here) return null; const a = here.rider; if (a?.r) {
    const tl = a.tl, i = tl.state === 'cruising' ? tl.segmentOriginIndex : tl.currentStationIndex, st = a.r.l.stops, s0 = st[a.stop[i]]?.[0]; if (s0 === undefined) return null; let s = s0; if (tl.state === 'cruising') { const n = a.stop[tl.segmentDestinationIndex]; if (n >= 0) { let s1 = st[n][0]; if (s1 < s0 - 50) s1 = a.r.l.L; s = s0 + (s1 - s0) * tl.routeProgress; } }
    const q = TT.at(a.r.l, s), b = TT.at(a.r.l, Math.min(a.r.l.L, s + 25)), c = TT.at(a.r.l, Math.max(0, s - 25)); return { x: q[0], z: q[1], h: q[2], yaw: Math.atan2(-(b[0] - c[0]), -(b[1] - c[1])), l: a.r.l, s, riding: true, id: tl.trip?.id };
  }
  const q = TT.spot(here.line, here.n, here.st.name); if (!q) return null; const L = here.list.find(b => b.r && b.stop[here.n] >= 0); let yaw = 0; if (L) { const s = L.r.l.stops[L.stop[here.n]][0], b = TT.at(L.r.l, Math.min(L.r.l.L, s + 40)), c = TT.at(L.r.l, Math.max(0, s - 40)), along = Math.atan2(-(b[0] - c[0]), -(b[1] - c[1])), look = here.line === 'U2' ? p.yaw : p.yaw + Math.PI / 2; yaw = along + (L.tl.direction > 0 ? look : look + Math.PI) + (here.line === 'U2' ? Math.PI : 0); } return { x: q[0], z: q[1], yaw, place: q[2], riding: false };
}
/** Daylight ahead? Then the ride goes on in the city. */
function daylight(a, w) {
  const l = a.r.l, tl = a.tl; if (tl.state !== 'cruising' || !tl.trip || tl.routeProgress < 0.1 || tl.routeProgress > 0.8) return; const n = a.stop[tl.segmentDestinationIndex]; if (!(n >= 0)) return; const e = l.stops[n][0]; if (e < w.s) return; for (let s = w.s; s <= e; s += 40) if (TT.at(l, s)[2] < 0) return; globalThis.BerlinWalk3D?.surface?.(tl.trip.id, w.x, w.z).then(ok => { if (ok) status.up++; });
}
/** The train stands at a station that is part of the open city, and you are still in it down here (the city was not ready on the way): over to the same train there. */
function landed(a, c, w) { if (!a.tl.trip || !/opening|boarding/.test(a.tl.state) || !hasOpen(c.line, c.n)) return; globalThis.BerlinWalk3D?.near3?.(w); globalThis.BerlinWalk3D?.surface?.(a.tl.trip.id, w.x, w.z).then(ok => { if (ok) status.up++; }); }
function frame() {
  const p = game.player; if (!TT.lines) return; shut = null; if (p.__walk3d) { TT.run(true); at = ''; here = null; const R = globalThis.BerlinWalk3D?.riding?.() || globalThis.BerlinWalk3D?.standing?.(); clock.pace = R ? 0 : null; if (R) { const d = TT.S - clock.minute * 60; if (d > 0 && d < 900) clock.advance(d / 60); else TT.again(); } return; }
  TT.run(false); const c = context(p); here = c; if (!c) { clock.pace = 1; at = ''; return; } if (c.rider) { at = ''; if (c.rider.r) { follow(c.rider); for (const a of c.list) if (a !== c.rider && !a.tl.hold && !a.tl.trip) park(a); const t = performance.now(); if (t - seen > 200) { seen = t; const w = where(); if (w?.l) { daylight(c.rider, w); landed(c.rider, c, w); if (globalThis.BerlinWalk3D?.near3 && near(c.rider, w)) globalThis.BerlinWalk3D.near3(w); } } } else clock.pace = 1; } else dispatch(c);
}
/** Is the next stretch above ground? Then the city there is made ready. */
function near(a, w) { const n = a.stop[a.tl.state === 'cruising' ? a.tl.segmentDestinationIndex : a.tl.destinationIndex ?? -1]; if (!(n >= 0)) return false; const e = a.r.l.stops[n][0]; for (let s = w.s + 60; s <= e; s += 60) if (TT.at(a.r.l, s)[2] < 0) return false; return e > w.s; }
/** From the city back into the metro: you sit in this trip, somewhere between two stations. Returns false when that stretch is not in the game below ground. */
function dive(id) {
  const { l, P, t } = TT.trip(id), [s, , stop, nx] = TT.where(l, P, t), from = stop >= 0 ? stop : nx - 1, to = Math.min(P.idx.length - 1, from + 1), S = l.stops; const all = [...ALL_TRAINS.map(q => adapt(q.timeline, q.line.id, q.stations, q)), ...game.trains.map(q => adapt(q.timeline, 'U2', game.stations, q)), ...(game.u8Trains || []).map(q => q.userData.u8.service && adapt(q.userData.u8.service.timeline, 'U8', U8_STOPS, q.userData.u8.service)).filter(Boolean)];
  for (const a of all) {
    if (a.ref !== l.ref || a.r?.l !== l) continue; const i = a.stop.indexOf(P.idx[from]), k = a.stop.indexOf(P.idx[to]); if (i < 0 || k < 0 || a.ref === 'U8') continue; const tl = a.tl, f = Math.max(0, Math.min(1, (s - S[P.idx[from]][0]) / (S[P.idx[to]][0] - S[P.idx[from]][0] || 1)));
    if (!globalThis.BerlinWalk3D.leaveCity()) return false; TT.run(false); tl.hold = false; tl.trip = { id, dest: bare(TT.dest(l, P)), end: a.stop.indexOf(P.idx.at(-1)), P, start: now() - t }; Object.assign(tl, { currentStationIndex: i, segmentOriginIndex: i, segmentDestinationIndex: k, state: 'cruising', stateTime: 0, __rideKey: null, doorsOpen: false, z: tl.route[i].z + ((tl.aheadZ && k !== i ? tl.route[i].z + tl.sp * tl.direction : tl.route[k].z) - tl.route[i].z) * f }); shown(a);
    const p = game.player; if (a.ref === 'U2') { p.activeTrain = a.train; p.position.set(a.train.trackX, CONFIG.player.eyeHeight, tl.z); a.train.group.position.z = tl.z; p.lastTrainPositions.set(a.train.id, tl.z); p.yaw = a.train.direction > 0 ? Math.PI : 0; game.world?.update?.(tl.z); } else { const zone = a.train.trackZone(tl.z); WORLDS[zone.id]?.api?.join?.(a.train); }
    status.down++; return true;
  }
  return false;
}
async function boot() {
  for (let i = 0; i < 900; i++) { const g = globalThis.__berlinMetroGame; if (g?.player && g.trains && Array.isArray(g.u8Trains) && globalThis.BerlinLines?.U1) { game = g; break; } await Tick.sleep(200, 'boot.RealService'); } if (!game) return;
  await TT.load(); TrainTimeline.real = true; status.on = true; clock.subscribe(() => { const off = Math.abs(TT.S - clock.minute * 60); if ((off > 7200 || off > 1800 && Math.floor(clock.minute / 60) === 2) && game.player.__walk3d && !globalThis.BerlinWalk3D?.riding?.()) TT.again(); });
  Tick.frame('RealService', { before: () => { try { frame(); } catch (e) { if (!status.error) console.error('[Berlin Life] real service', e); status.error = String(e); clock.pace = null; } } }); console.info('[Metro] real timetable ready');
}
boot().catch(e => { status.error = String(e); });
/** After the last train: { line, time } of the first one in the morning, for the display and the route bar. Else null. */
function closed() { if (!shut) return null; const m = Math.floor(shut.at / 60 - clock.totalMinutes + clock.minute + 0.01), t = ((m % 1440) + 1440) % 1440; return { line: shut.line, time: `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }; }
export const RealService = { where, dive, closed, status: () => ({ ...status, at, pace: clock.pace, S: Math.round(TT.S), rider: here?.rider?.tl.trip || null, plan: here?.list.map(a => [a.ref, a.tl.direction, a.tl.hold ? 'parked' : a.tl.state, a.tl.trip?.dest || '', Math.round(a.tl.plan?.in ?? -1), a.tl.plan?.dest]) }) };
globalThis.BerlinRealService = RealService;
