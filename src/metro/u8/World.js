// Berlin Life — U8World: everything you see along the U8. On a platform you see your own station and the dark tunnel on both sides, never the next station in the distance;
// in a train the tunnel, and the station you leave or arrive at. Only the stations around you exist. Nothing here is drawn or counted while you are on another line.
//   station(i) = { index, group (middle of the platform = 0, floor at −4), objects, bare }
// The tunnels are all alike and built once; only the signals differ, and the one north of Alexanderplatz has an opening in its roof for the stairs (Hub.js).
import * as THREE from 'three';
import { buildTracks } from '../../state/Track.js';
import { Kit } from '../Kit.js';
import { palette } from '../Paint.js';
import { sleeper, still } from '../Rest.js';
import { exitStairsU8 } from '../ExitStairs.js';
import { U8_STOPS, U8_ALEX_INDEX, U8_SPACING, U8_Y, stopX } from '../../data/u8.js';

const P = palette(), EDGE = 24, LONG = U8_SPACING - 2 * EDGE, KEEP = 3, AHEAD = 2, HOLE = { x: [23.7, 41.6], z: 4.25 }, made = new Map();
function tunnelShape(i) {
  const roof = i === U8_ALEX_INDEX - 1, key = `${i % 3}${roof}`; if (made.has(key)) return made.get(key); const k = new Kit(), dark = P.lam(0x242729), black = P.lam(0x1a1d1f), metal = P.lam(0x555b5d), cable = P.lam(0x25282a), light = P.glow(0xfff3cf), Y = -U8_Y;   // 0 = the middle of the tunnel, on the height of the platforms
  for (const s of [-1, 1]) { k.box(dark, LONG, 4.8, 0.22, 0, Y - 1.6, s * 12); k.box(dark, LONG, 1.3, 0.2, 0, Y - 4.5, s * 12); k.box(cable, 52, 0.1, 0.18, 0, Y - 1.05, s * 11.55); k.box(metal, 52, 0.08, 0.08, 0, Y - 2.2, s * 11.28); for (const x of [-18, 0, 18]) { k.box(black, 0.45, 1.55, 0.16, x, Y - 1.9, s * 11.62); k.box(P.glow(0xe7e0cb), 0.12, 0.34, 0.04, x, Y - 1.65, s * 11.48); } }
  k.box(dark, LONG, 0.12, 24, 0, Y - 5.1, 0); for (let x = -LONG / 2 + 6; x < LONG / 2 - 6; x += 18) k.box(light, 3, 0.05, 0.18, x, Y + 0.12, -11.72);
  if (!roof) k.box(dark, LONG, 0.3, 24.2, 0, Y + 0.6, 0); else { const mid = stopX(i) + U8_SPACING / 2, a = -LONG / 2, b = HOLE.x[0] - mid, c = LONG / 2; k.box(dark, b - a, 0.3, 24.2, (a + b) / 2, Y + 0.6, 0); for (const s of [-1, 1]) k.box(dark, c - b, 0.3, 12.1 - HOLE.z, (b + c) / 2, Y + 0.6, s * (12.1 + HOLE.z) / 2); }
  const red = P.glow(0xe13232), go = P.glow(0x48d474), amber = P.glow(0xf0b536), lamps = [[go, red], [amber, go], [go, amber]][i % 3]; for (const s of [-1, 1]) { const z = s * 10.25; k.box(metal, 0.11, 1.65, 0.11, 17, Y - 2.65, z); k.box(black, 0.36, 0.52, 0.18, 17, Y - 1.72, z); k.box(lamps[s < 0 ? 0 : 1], 0.2, 0.2, 0.05, 17, Y - 1.65, z - s * 0.1); k.box(black, 7.5, 3.8, 0.22, s * 12, Y - 1.65, s * 11.45, 0, -s * 0.18); }
  const g = k.build('U8:tunnel'), t = buildTracks([-1, 1].map(s => ({ len: LONG, at: [0, -0.6, s * 9.1], width: 4.6, third: s, step: 0.75 }))); g.add(...t.children); made.set(key, g); return g;
}
const shell = () => { if (!made.has('shell')) { const k = new Kit(), wall = P.lam(0x86b9ae); k.box(P.lam(0x5c5f60), 50, 0.36, 14, 0, -0.18, 0); for (const s of [-1, 1]) { k.box(wall, 52, 5, 0.28, 0, 2.48, s * 12); for (let x = -21; x <= 21; x += 6.2) k.box(P.glow(0xfff3cf), 3.1, 0.06, 0.22, x, 4.28, s * 5.15); } k.box(P.lam(0xd9d4c8), 52, 0.38, 24.2, 0, 4.55, 0); made.set('shell', k.build('U8:Shell')); } return copy(made.get('shell')); };
const copy = g => { const q = new THREE.Group(); q.name = g.name; q.add(...g.children.map(o => o.clone())); return q; };

export class U8World {
  constructor(scene, zc, { models, objects }) { this.zc = zc; this.models = models; this.objects = objects; this.stations = new Map(); this.tunnels = new Map(); this.root = sleeper(new THREE.Group()); this.root.name = 'U8'; this.root.visible = false; scene.add(this.root); this.gone = 0; this.on = new Set(); }
  station(i) {
    let s = this.stations.get(i); if (s) return s; const g = sleeper(new THREE.Group()), bare = still(shell()); g.name = `U8:${U8_STOPS[i].name}`; g.position.set(stopX(i), U8_Y, this.zc); g.visible = false; g.add(bare); if (i !== U8_ALEX_INDEX) g.add(still(exitStairsU8())); this.root.add(g);
    s = { index: i, group: g, objects: this.objects.u8(g, i) }; this.stations.set(i, s); this.models.want(g, 'U8', i, { at: [0, 0, 0], ready: ok => { bare.visible = !ok; } }); return s;
  }
  tunnel(i) { let g = this.tunnels.get(i); if (!g && U8_STOPS[i + 1] && i >= 0) { g = sleeper(still(copy(tunnelShape(i)))); g.position.set(stopX(i) + U8_SPACING / 2, U8_Y, this.zc); g.visible = false; this.root.add(g); this.tunnels.set(i, g); } return g; }
  drop(i) { const s = this.stations.get(i); this.stations.delete(i); this.dropped?.(i); this.objects.drop(s.objects); this.models.drop(s.group); s.group.removeFromParent(); }
  /** at = the stop where you are, or null when you are not on the U8. train = the one you are in. */
  update(at, train, dt) {
    this.root.visible = at !== null; if (at === null) { if (this.stations.size && (this.gone += dt) > 20) for (const i of [...this.stations.keys()]) this.drop(i); return; } this.gone = 0;
    const on = this.on, tl = train?.timeline, go = tl?.state === 'cruising', next = go ? tl.segmentDestinationIndex : at, f = go ? tl.routeProgress : 0; on.clear(); if (!go || f < 0.16) on.add(at); if (go && f > 0.78) on.add(next);
    for (let i = Math.max(0, at - AHEAD); i <= Math.min(U8_STOPS.length - 1, at + AHEAD); i++) this.station(i); for (const i of [...this.stations.keys()]) if (Math.abs(i - at) > KEEP) this.drop(i);
    if (go) this.tunnel(Math.min(at, next)); else { this.tunnel(at - 1); this.tunnel(at); }
    for (const [i, s] of this.stations) s.group.visible = on.has(i); for (const [i, g] of this.tunnels) g.visible = go ? i === Math.min(at, next) : i === at || i === at - 1;
  }
}
