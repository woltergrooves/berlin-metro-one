// Berlin Life — walk/Stairs: every way down to the trains: which line, which platform, and the walk down the steps.
import { U8_ALEX_INDEX, U8_Y } from '../data/u8.js';
import { standOnU8 } from '../metro/Place.js';
import { hasOpen } from '../city/OpenStations.js';
import { EYE, you, status } from './Player.js';
import { game, city, local, setPos } from './City.js';
import { entering, hide } from './Arrive.js';
import { standOff, onto, stand } from './Platforms.js';
import { surface } from './Below.js';
import { target, reroute } from './Way.js';
import { fade, panel } from './Screen.js';

const LINES = /^(U\d|S41|S5|S2|S1)$/;
export function lineOf(n) { if (n.returnKind === 'u8') return ['U8', n.index]; if (n.returnKind === 'line') return [n.lineId || n.line, n.stationIndex]; if (n.returnKind === 'alex') return ['U2', 6]; const i = game.stations.findIndex(s => s.id === n.stationId); return ['U2', i]; }
/** Down the stairs: onto the platform of this line. */
export function goUnder(line, idx, name) {
  if (!game.player.__walk3d) return false; if (hasOpen(line, idx)) { status.leaves++; return onto(line, idx); } hide(); status.leaves++; return platform(line, idx, name);
}
/** Down the stairs into the hall of a station: the street, the other platform, or another line. */
export function goDown(p) {
  if (goDown.busy) return; const st = p.st, go = fn => () => { goDown.busy = false; fn(); }, L = []; const street = () => { const e = city.stations.arrival(city.stations.find(p.line, p.i, p.n), p.line); fade(true, 'Ausgang'); setTimeout(() => { standOff(); const b = e.dir + Math.PI, d = e.up ? 2.6 : 1.6; city.stations.settle(e); setPos(...city.stream.freeNear(e.x + Math.cos(b) * d, e.z + Math.sin(b) * d)); game.player.yaw = Math.atan2(-Math.cos(b), -Math.sin(b)); game.player.pitch = 0; if (target) reroute(); setTimeout(() => fade(false), 200); }, 120); };
  const back = () => stand(p, ...(t => [t.u, t.v, t.yaw])(city.plats.top(p))); p.own.forEach((q, k) => { if (q !== p) L.push([`${p.line} → ${city.plats.towards(q).join(' · ')}`, lineColour(p.line), go(() => onto(p.line, p.i, k))]); }); for (const [l, i] of st.others) L.push(...lineChoices(l, i, go, p.n)); if (!L.length) return street(); goDown.busy = true; panel(p.n, 'Where to?', [['Ausgang · street', '#1b4b9a', go(street)], ...L, ['Back to the platform', null, go(back)]]);
}
const lineColour = l => globalThis.BerlinLines?.[l]?.line?.color || { U2: '#da421e', U8: '#224f86' }[l] || '#17803f', LNAMES = { S41: 'S41 · S42 Ring', S5: 'S3 · S5 · S7 · S9', S2: 'S2 · S25 · S26', S1: 'S1 to Schöneberg' };
/** Buttons for one line at a station: one for each platform when it stands in the open city. */
function lineChoices(l, i, go, name) { const P = hasOpen(l, i) ? city.plats.L.filter(q => q.line === l && q.i === i) : []; return P.length > 1 ? P.map((q, k) => [`${l} → ${city.plats.towards(q).join(' · ')}`, lineColour(l), go(() => onto(l, i, k))]) : [[LNAMES[l] || l, lineColour(l), go(() => { fade(true, name); setTimeout(() => { goUnder(l, i, name); if (!hasOpen(l, i)) setTimeout(() => fade(false), 250); }, 100); })]]; }
/** Everything that still puts you on the old platform of such a station (GOD menu, transfers, a train of the metro world): on to the real one. */
export function watch(p) {
  const t = performance.now(); if (t - (watch.t || 0) < 160 || entering || onto.busy || surface.busy || t - (onto.failed || -1e9) < 60000) return; watch.t = t; if (p.__lineTrain || p.activeTrain || p.__u8Active || p.__u8Area || Number.isInteger(p.__u8FullStation)) return; const at = p.__line ? [p.__line, p.__lineStation] : p.currentStation ? ['U2', game.stations.indexOf(p.currentStation)] : null; if (at && hasOpen(...at)) void onto(...at);
}
/** Stand on a platform, at the foot of the stairs. U8: the id of the stop. */
export function platform(line, idx, name) { return hasOpen(line, idx) ? onto(line, idx) : platformBelow(line, idx, name); }
export function platformBelow(line, idx, name) {
  const p = game.player; p.pitch = 0;
  if (line === 'U8') { if (idx === U8_ALEX_INDEX) return goUnder2(6, name); standOnU8(p, idx, 20.4, game.metro.zc, EYE + U8_Y); p.yaw = Math.PI / 2; }
  else if (line === 'U2') return goUnder2(idx, name); else { const L = globalThis.BerlinLines?.[line]; if (!L?.enter) return goUnder2(6, 'Alexanderplatz'); L.enter(idx, { at: 'exit', below: true }); }
  if (name) game.ui?.notify?.(`${line} · ${name}`); return true;
}
function goUnder2(i, name) { const p = game.player, st = game.stations[i] || game.stations[6]; p.__line = null; p.__u8Area = false; p.__u8FullStation = null; if (st.id === 'alexanderplatz') p.position.set(2.6, EYE + 4.2, st.z + 63.4); else p.position.set(4.7, EYE, st.z + 29.8); p.yaw = 0; game.ui?.notify?.(`U2 · ${name || st.name}`); return true; }
export const linesOf = e => e.place.l.filter((l, i, a) => LINES.test(l[0]) && a.findIndex(q => q[0] === l[0]) === i);
export function step(dt) {
  const o = you.auto; if (!o) return; o.t += Math.min(dt, 0.08); const k = Math.min(1, o.t / o.T), s = o.down ? k : k * k * (3 - 2 * k), a = o.from + (o.to - o.from) * s, c = Math.cos(o.e.dir), q = Math.sin(o.e.dir); you.stairY = Math.max(0, Math.min(3.3, a / 5.6 * 3.3)); setPos(o.e.x + c * a, o.e.z + q * a); if (!o.down) game.player.pitch = 0.2 * (1 - s);
  if (k >= 1) { you.auto = null; if (o.down) descend(o.e); else { you.stairY = 0; const [x, z] = local(); if (!city.stream.free(x, z)) setPos(...o.q); } }
}
export function descend(e) {
  if (descend.busy) return; const L = linesOf(e), only = L.length === 1 ? lineChoices(L[0][0], L[0][1], fn => fn, e.place.n) : []; if (L.length === 1 && only.length === 1) { descend.busy = true; fade(true, e.place.n); setTimeout(() => { goUnder(L[0][0], L[0][1], e.place.n); descend.busy = false; if (!hasOpen(L[0][0], L[0][1])) setTimeout(() => fade(false), 250); }, 120); return; }
  descend.busy = true; const el = panel(`${e.place.n}`, 'Which platform?', [...L.flatMap(l => lineChoices(l[0], l[1], fn => () => { descend.busy = false; fn(); }, e.place.n)), ['Stay outside', null, () => { const [x, z] = local(), b = e.dir + Math.PI; you.stairY = 0; setPos(...city.stream.freeNear(e.x + Math.cos(b) * 2.4, e.z + Math.sin(b) * 2.4)); game.player.yaw = Math.atan2(-Math.cos(b), -Math.sin(b)); setTimeout(() => { descend.busy = false; }, 400); void x; void z; }]]); void el;
}
export function leave(line = null) { if (!game.player.__walk3d) return false; const n = city.stations.nearest(...local()); if (!n) return false; const l = n.e.place.l.find(q => q[0] === line) || n.e.place.l[0]; return goUnder(l[0], l[1], n.e.place.n); }
