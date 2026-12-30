// Berlin Life — walk/Airport: the station under the airport (30 Dec 2026, roadmap 30). Its six tracks lie in a tunnel, so the station is a room (districts/ber/station.js), not a place in the street.
//   dive(q)      the train you are in goes underground: → true when somebody here takes care of it. Flughafen BER: you stand on its platform. FEX under Tiergarten: Potsdamer Platz or Hauptbahnhof
//   depart(id, l)  into a train that stands in a tunnel: you see it leave from the first metre in daylight on. The minutes in the dark are not made longer than they are fun
//   below(from)  down from the street, or straight out of a train     trains()  what leaves from here, the soonest first
import { H } from '../city/CityHeights.js';
import { Timetable as TT } from '../state/Timetable.js';
import { special } from '../state/SpecialDay.js';
import { you, status } from './Player.js';
import { game, city, setPos } from './City.js';
import { quarters, life2, drive } from './World.js';
import { hush } from './Rooms.js';
import { action, fade, panel, showBar } from './Screen.js';
import { off } from './Regio.js';

export const BER = 'Flughafen BER', DOOR = { x: 6637.2, z: 17345.3, yaw: -1.22 };
const plain = n => (n || '').replace(/^(S\+U|S|U) /, ''), RED = '#c4121f';
/** Seconds until this trip comes to daylight, or null when it stays below ground. */
function dark({ l, P, t }) { for (let s = 0; t + s < P.total; s += 2) if (TT.at(l, TT.where(l, P, t + s)[0])[2] >= 0) return s; return null; }
/** The stops that are still to come: [[number in the pattern, name]]. */
const ahead = ({ l, P, t }) => P.idx.map((k, j) => [j, l.stops[k][1]]).filter(([j]) => P.A[j] > t - 1);
function out() { you.riding = null; city.rail.ride = null; H.floor = 0; life2?.rideOver(); action('', null); }

export function dive(q) {
  const R = city.rail.ride; if (!R || dive.busy) return !!dive.busy; const T = TT.trip(R.id), A = ahead(T), next = A[0]; if (!next || !(R.l.k === 'r' || plain(A.at(-1)[1]) === BER)) return false; dive.busy = true; const sec = Math.max(0, T.P.A[next[0]] - T.t);
  if (plain(next[1]) === BER) { fade(true, BER); setTimeout(() => { TT.skip(sec); out(); void below('train'); dive.busy = false; }, 200); return true; }
  fade(true, 'Tunnel'); setTimeout(() => { const go = ([j, n]) => { dive.busy = false; TT.skip(Math.max(0, T.P.A[j] - T.t)); out(); if (!off({ stop: n })) setTimeout(() => fade(false), 200); }; fade(false); if (A.length === 1) go(A[0]); else panel('Under Tiergarten', 'It is dark outside. The next light is a platform.', A.map(a => [`Get off at ${plain(a[1])}`, RED, () => go(a)])); }, 450); void q; return true;
}
export function depart(id, l) {
  TT.run(true); const T = TT.trip(id), wait = Math.max(0, -T.t); if (wait) TT.skip(wait + 1); const D = dark(TT.trip(id)); if (D === null) { const A = ahead(TT.trip(id)).at(-1); TT.skip(TT.trip(id).P.A[A[0]] - TT.trip(id).t); return off({ stop: A[1] }); }
  if (D) TT.skip(D + 2); const N = TT.trip(id), [s] = TT.where(l, N.P, N.t), p = TT.at(l, s); city.rail.lastNear = 0; city.rail.start({ id, l }); setPos(p[0], p[1]); you.riding = { yaw: null }; status.rides++; action('', null); showBar(true); game.ui?.notify?.(`${l.ref} to ${plain(TT.dest(l, N.P))}`); return true;
}
/** S9 and S85 from the first stop, and the airport express: [{ l, id, in, to, ref }]. */
export function trains() {
  const L = []; for (const l of TT.lines || []) { const k = l.stops.findIndex(s => plain(s[1]) === BER); if (k < 0 || l.k !== 'l' && l.k !== 'r' || !special.runs(l.k)) continue; for (const d of TT.next(l, k, 2, 0)) L.push({ l, id: d.id, in: d.in, to: plain(d.dest), ref: l.ref, k: l.k }); } return L.filter(d => d.to !== BER).sort((a, b) => a.in - b.in);
}
/** From the platform into the train. */
export function board(d) { if (board.busy || you.riding) return; board.busy = true; fade(true, `${d.ref} · ${d.to}`); setTimeout(() => { try { hush(); depart(d.id, d.l); } catch (e) { console.error('[City] airport', e); } finally { board.busy = false; setTimeout(() => fade(false), 700); } }, 350); }
const here = () => [...(quarters?.on || [])].find(([d]) => d.id === 'ber')?.[1];
/** You are at the airport now: its district wakes up (a second or two after a train ride), then the room opens. */
export async function below(from = 'street') {
  if (below.busy) return; below.busy = true; fade(true, BER); try {
    if (from === 'train') { if (drive?.kind) drive.drop(); setPos(DOOR.x + Math.sin(DOOR.yaw) * 1.4, DOOR.z + Math.cos(DOOR.yaw) * 1.4); } for (let i = 0; i < 90 && !here()?.station; i++) await new Promise(r => setTimeout(r, 120));
    const D = here(); if (D?.station) D.station(from); else { setPos(...city.stream.freeNear(DOOR.x + 2, DOOR.z + 2)); game.ui?.notify?.(BER); setTimeout(() => fade(false), 250); }
  } finally { below.busy = false; }
}
