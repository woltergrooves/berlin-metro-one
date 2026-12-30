// Berlin Life — walk/Ams: getting about in Amsterdam (30 Dec 2026, roadmap 32): the metro and the trains of the NS. The trams you simply get on, like in Berlin (CityRail.js, Button.js).
//   update      signs and stairwells of the stations round you (public/assets/city/ams_stations.json, tools/city/build_ams_lines.py)       at(x, z) → { text, fn } at a way in
//   off(q)      out of a train or a metro: you stand at a way in of that station; at Schiphol in its station under the ground       dive(q)  the train goes into a tunnel: choose where to get off, or wait for daylight
//   trains(n)   what leaves from the station n, the soonest first       board(d)  into it       abroad(on)  you came to Amsterdam or left it       goto(where), home()  there and back until the flight is built (roadmap 31)
// Everything runs by the real timetable of the GVB and the NS (Timetable.js, lines with `ams`). You never have to wait: getting in early skips the time until it leaves, like at the regional trains of Berlin (Regio.js).
import * as THREE from 'three';
import { Kit } from '../street/RoomKit.js';
import { H } from '../city/CityHeights.js';
import { clock } from '../state/Clock.js';
import { Timetable as TT } from '../state/Timetable.js';
import { you, status } from './Player.js';
import { game, city, build, setPos } from './City.js';
import { arrive, spawn } from './Arrive.js';
import { quarters, life2, drive, law, bodies, night2, mine2, play, points, finds, ground2, fairs, roofs, decks, lost, days } from './World.js';
import { hush } from './Rooms.js';
import { stopWay } from './Way.js';
import { action, fade, panel, showBar } from './Screen.js';

export const SCHIPHOL = 'Schiphol Airport', BLUE = '#1450a0', NS = '#f8c61e', INK = '#0b2f7a'; const NEAR = 170, plain = n => (n || '').replace(/^(Amsterdam|Station) /, '').replace(/ Station$/, '');
let L = null, asked = false, root = null, kit = null, t0 = 0; const tex = new Map();
const own = () => TT.of(-60000), lineOf = i => own()[i], wait = ms => new Promise(r => setTimeout(r, ms));
/** The stations: { n, x, z, l: [metro lines], ns, on: [[line, stop]], e: [{ x, z, place, ams }] }. */
export function stations() {
  if (!asked) { asked = true; fetch(new URL('/assets/city/ams_stations.json', location.href)).then(r => r.json()).then(j => { L = j.map(q => { const p = { ...q, name: q.n }; p.e = (q.e.length ? q.e : [[q.x, q.z, 1]]).map(([x, z, up], i) => ({ x, z, up, i, place: p, found: !!q.e.length, ams: () => choose(p) })); return p; }); if (city) city.stations.ams = L.filter(q => q.n !== SCHIPHOL).flatMap(q => q.e); }).catch(e => { asked = false; console.error('[City] Amsterdam', e); }); }
  return L || [];
}
/** By any of its names: the train says Amsterdam Amstel, the metro Amstelstation. */
const find = n => stations().find(q => q.n === plain(n) || q.n === n) || stations().find(q => q.on.some(([i, k]) => lineOf(i)?.stops[k]?.[1] === n));

// ── Signs ──
function sign(e) {
  const p = e.place, g = new THREE.Group(), post = kit.c('#3c4247', 0.4, 0.5); if (!root) { root = new THREE.Group(); root.name = 'AmsStations'; city.root.add(root); } g.position.set(e.x, 0.1, e.z); g.rotation.y = e.yaw || 0; kit.box(post, 0.1, 3.1, 0.1, 0, 1.55, 0, g);
  const face = (k, f, w = 256, h = 256) => tex.get(k) || tex.set(k, kit.tex(w, h, f)).get(k); let y = 3.3; const board = (t, w, h) => { kit.box(kit.c('#22272b'), w + 0.06, h + 0.06, 0.12, 0, y, 0, g); for (const a of [0, Math.PI]) kit.panel(w, h, t, 0, y, a ? -0.066 : 0.066, a, g, true); y += h + 0.12; };
  if (p.l.length) board(face('m', (c, w, h) => { c.fillStyle = BLUE; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 200px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', w / 2, h / 2 + 12); }), 0.72, 0.72);
  if (p.ns) board(face('ns', (c, w, h) => { c.fillStyle = INK; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 120px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Trein', w / 2, h / 2 + 8); }, 384, 192), 1.1, 0.55);
  const nm = face('n' + p.n, (c, w, h) => { c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#16191d'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = 78; do c.font = `700 ${s -= 4}px Arial`; while (c.measureText(p.n).width > w - 40); c.fillText(p.n, w / 2, 62); let x = w / 2 - p.l.length * 46 + 46; for (const r of p.l) { c.fillStyle = COLS[r] || BLUE; c.fillRect(x - 40, 116, 80, 58); c.fillStyle = r === '51' || r === '53' ? '#fff' : r === '54' ? '#16191d' : '#fff'; c.font = '800 46px Arial'; c.fillText(r, x, 147); x += 92; } }, 640, 192); y = 2.45; board(nm, 1.5, 0.45);
  if (!e.up) {   // the stairwell: a railing round three sides and the steps going down
    const dark = kit.c('#15181b', 0.9), step = kit.c('#7d8184', 0.8), rail = kit.c('#3c4247', 0.4, 0.5), glass = kit.mat({ color: '#bcd0d8', transparent: true, opacity: 0.35 }), Z = 1.3; kit.box(dark, 2.6, 0.015, 5.4, 0, 0.012, Z + 2.7, g); for (let i = 0; i < 9; i++) kit.box(step, 2.5, 0.012, 0.3 - i * 0.012, 0, 0.026, Z + 0.35 + i * 0.52, g).userData.keep = true;
    for (const [x, z, w, d] of [[-1.35, Z + 2.7, 0.06, 5.4], [1.35, Z + 2.7, 0.06, 5.4], [0, Z + 5.4, 2.76, 0.06]]) { kit.box(glass, w, 0.95, d, x, 0.52, z, g); kit.box(rail, w + 0.03, 0.06, d + 0.03, x, 1.03, z, g); }
    const c = Math.cos(e.yaw || 0), s = Math.sin(e.yaw || 0), P = (x, z) => [e.x + x * c + z * s, e.z - x * s + z * c], w = (a, b) => city.stream.block(...P(...a), ...P(...b)); w([-1.35, Z], [-1.35, Z + 5.4]); w([1.35, Z], [1.35, Z + 5.4]); w([-1.35, Z + 5.4], [1.35, Z + 5.4]); w([-1.35, Z + 0.5], [1.35, Z + 0.5]);
  }
  root.add(g); return g;
}
const COLS = { 50: '#3a9f4a', 51: '#ee7d1a', 52: '#2a7fc9', 53: '#d8232a', 54: '#f2c81e' };
/** Which way round the stairwell stands: where there is most room for it. */
function room(e) { let b = 0, bs = -1; const S = city.stream; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let n = 0; for (let z = 0; z <= 8; z++) for (const x of [-1.8, 0, 1.8]) { const v = S.nav(e.x + x * c + z * s, e.z - x * s + z * c); n += v === 2 || v === 0 || v === 6 ? 1 : v === 1 ? 0.2 : 0; } if (n > bs) { bs = n; b = a; } } e.yaw = b; e.up ||= bs < 20 ? 1 : 0; }
export function update(dt, x, z) {
  const now = performance.now(); if (now - t0 < 700) return; t0 = now; if (!stations().length) return; kit ||= new Kit(city.root);
  for (const q of L) if (q.n !== SCHIPHOL) for (const e of q.e) { const on = Math.hypot(e.x - x, e.z - z) < NEAR; if (!on) { if (e.g) { e.g.removeFromParent(); e.g = null; } continue; } if (e.g || !city.stream.loaded(e.x, e.z, 45)) continue; if (!e.placed) { e.placed = true; [e.x, e.z] = city.stream.freeNear(e.x, e.z); room(e); } e.g = sign(e); }
}

// ── What leaves ──
/** The next one of every direction (metro) and to every station (train): [{ l, k, d, text, colour }]. */
export function trains(q) {
  const out = new Map(); for (const [i, k] of q.on) { const l = lineOf(i); if (!l || k >= l.stops.length - 1) continue; for (const d of TT.next(l, k, l.k === 'r' ? 4 : 1, 0)) { if (d.in > 2400) continue;
    if (l.k === 'l') { const key = `${l.ref}|${d.dest}`; if (!out.has(key) || out.get(key).d.in > d.in) out.set(key, { l, k, d, colour: COLS[l.ref] || BLUE, text: `${l.ref} → ${plain(d.dest)}` }); continue; }
    for (const s of d.P.idx.slice(d.j + 1)) { const n = plain(l.stops[s][1]), key = 'ns|' + n, arr = d.in + d.P.A[d.P.idx.indexOf(s)] - d.P.A[d.j]; if (!out.has(key) || out.get(key).arr > arr) out.set(key, { l, k, d, arr, colour: INK, text: `Train to ${n}` }); } } }
  return [...out.values()].sort((a, b) => (a.l.k === b.l.k ? a.d.in - b.d.in : a.l.k === 'l' ? -1 : 1));
}
const mins = s => (s < 45 ? 'now' : `in ${Math.max(1, Math.round(s / 60))} min`);
export function at(x, z) {
  if (you.riding || !L) return null; for (const q of L) if (q.n !== SCHIPHOL) for (const e of q.e) if (e.g && Math.hypot(e.x - x, e.z - z) < 2.6) return { text: `${q.l.length ? 'Ⓜ️' : '🚆'} ${q.n}${q.l.length && q.ns ? ' · metro and trains' : q.l.length ? ' · metro' : ' · trains'}`, fn: () => choose(q) }; return null;
}
const FIRST = ['Centraal', SCHIPHOL, 'Zuid', 'Amstel', 'Sloterdijk', 'Lelylaan', 'Bijlmer ArenA', 'Muiderpoort'], rank = v => { const i = FIRST.indexOf(v.text.replace('Train to ', '')); return i < 0 ? 99 : i; };
/** The metro first; where there are trains as well, they are one press further. */
export function choose(q, rail = !q.l.length) {
  const all = trains(q), T = all.filter(v => (v.l.k === 'r') === rail), N = all.length - T.length; if (!all.length) return void game.ui?.notify?.('Nothing leaves at this hour. The first ones go at about six.'); if (!T.length) return choose(q, !rail); if (rail) T.sort((a, b) => rank(a) - rank(b));
  panel(q.n, rail ? 'To the platform. The next train to:' : 'Down to the metro. The next one of every direction:', [...T.slice(0, 8).map(v => [`${rail ? v.text.replace('Train to ', '') : v.text} · ${mins(v.d.in)}`, v.colour, () => board(v)]), ...(N ? [[rail ? 'Ⓜ️ The metro instead' : '🚆 The trains instead', '#3a4148', () => choose(q, !rail)]] : []), ['Stay here', null, () => {}]]);
}

// ── The ride ──
/** Seconds until this trip sees daylight: 0 = it does now, null = never. */
function dark({ l, P, t }) { for (let s = 0; t + s < P.total; s += 2) if (TT.at(l, TT.where(l, P, t + s)[0])[2] >= 0) return s; return null; }
const ahead = ({ l, P, t }) => P.idx.map((k, j) => [j, l.stops[k][1]]).filter(([j]) => P.A[j] > t + 1);
function out() { you.riding = null; city.rail.ride = null; H.floor = 0; life2?.rideOver(); action('', null); }
export function board(v) {
  if (board.busy || you.riding) return; board.busy = true; fade(true, v.text || v.l.ref); setTimeout(() => { try { hush(); TT.run(true); const T = TT.trip(v.d.id), late = v.d.P.D[v.d.j] - T.t; if (late > 0) TT.skip(late + 1); pay(v.l, v.l.stops[v.k][1] === SCHIPHOL || / Schiphol /.test(v.text + ' ')); go(v.d.id, v.l); } catch (e) { console.error('[City] Amsterdam', e); fade(false); } finally { board.busy = false; } }, 350);
}
/** A ticket: €3.40 for an hour of metro and tram; a train €3.70 in the city and €6.20 to or from the airport (prices of 2026). Without money nobody stops you. */
let until = -1;
export function pay(l, far = false) { const S = globalThis.BerlinStreet, now = clock.dayNumber * 1440 + clock.minute, train = l.k === 'r'; if (!train && now < until) return; if (!S?.charge?.(train ? (far ? 620 : 370) : 340, train ? 'Train ticket' : 'Metro and tram, one hour', { where: train ? 'NS' : 'GVB', src: 'ams' })) return void game.ui?.notify?.('No money for a ticket. The gate stands open. You look the other way.'); if (!train) until = now + 60; }
/** Into the light, or, below ground, the question where to get off. */
function go(id, l) {
  const T = TT.trip(id), D = dark(T); if (D === 0 || D !== null && D < 25) { if (D) TT.skip(D + 2); const N = TT.trip(id), p = TT.at(l, TT.where(l, N.P, N.t)[0]); city.rail.lastNear = 0; city.rail.start({ id, l }); setPos(p[0], p[1]); you.riding = { yaw: null }; status.rides++; action('', null); showBar(true); setTimeout(() => fade(false), 500); return; }
  const A = ahead(T), below = A.filter(([j]) => D === null || T.P.A[j] < T.t + D); fade(false); if (!below.length && D !== null) { TT.skip(D + 2); return go(id, l); }
  if (below.length === 1 && D === null) return leave(id, below[0]); panel(l.k === 'l' ? `Metro ${l.ref}` : 'In the tunnel', 'It is dark outside. The next light is a platform.', [...below.map(a => [`Get off at ${plain(a[1])}`, l.k === 'l' ? COLS[l.ref] || BLUE : INK, () => leave(id, a)]), ...(D === null ? [] : [['Stay in until it comes up', '#3a4148', () => { fade(true, ''); setTimeout(() => { TT.skip(D + 2); go(id, l); }, 250); }]])]);
}
function leave(id, [j, n]) { fade(true, plain(n)); setTimeout(() => { const T = TT.trip(id); TT.skip(Math.max(0, T.P.A[j] - T.t)); out(); off({ stop: n }); }, 300); }
export function dive(q) { const R = city.rail.ride; if (!R?.l.ams) return false; if (dive.busy) return true; dive.busy = true; const { id, l } = R; fade(true, 'Tunnel'); setTimeout(() => { you.riding = null; city.rail.ride = null; dive.busy = false; go(id, l); }, 350); void q; return true; }
export function off(q) {
  const s = find(q.stop); if (!s) return false; out(); if (s.n === SCHIPHOL) { void below('train'); return true; } fade(true, s.n); setTimeout(() => { const e = s.e[0]; setPos(e.x, e.z); void arrive(...(e.found ? [e.x + 0.6, e.z + 0.6] : city.stream.freeNear(e.x, e.z))).then(() => showBar(true)); }, 150); return true;
}

// ── Schiphol ──
export const PLAZA = { x: -69648, z: 7671, yaw: -0.71 };
const here = () => [...(quarters?.on || [])].find(([d]) => d.id === 'schiphol')?.[1];
/** Into the station below the airport ('train', 'hall') or its arrivals hall ('plane', 'door'). */
export async function below(from = 'train') {
  if (below.busy) return; below.busy = true; fade(true, 'Schiphol'); try { if (from === 'train') { if (drive?.kind) drive.drop(); await arrive(PLAZA.x, PLAZA.z, true); } for (let i = 0; i < 90 && !here()?.enter; i++) await wait(120); const D = here(); if (D?.enter) D.enter(from === 'train' ? 'ride' : from); else fade(false); } finally { below.busy = false; }
}
/** Until the flight is built (roadmap 31): there … and back to the terminal in Berlin. */
export async function goto() { fade(true, 'Amsterdam'); build(); if (you.inside) hush(); await TT.load(); TT.run(true); await spawn(PLAZA.x, PLAZA.z, PLAZA.yaw); await below('plane'); }
export async function home() { fade(true, 'Berlin'); await wait(350); hush(); await spawn(6637.2, 17349, 0); showBar(true); }
/** Berlin's police, jobs, encounters and special days stay in Berlin. */
export function abroad(on) { stopWay(); if (!on) { if (root) for (const q of L || []) for (const e of q.e) if (e.g) { e.g.removeFromParent(); e.g = null; } return; } stations(); for (const s of [law, bodies, night2, mine2, play, points, finds, life2, ground2, fairs, roofs, decks, lost, days]) try { s?.sleep?.(); } catch (e) { console.error('[City] sleep', e); } }
/** For the map: the ways in are its stations. */
export const places = () => stations();
