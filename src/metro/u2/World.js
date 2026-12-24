// Berlin Life — U2World: everything you see along the U2, station by station. Only what is close exists: two stations each way, and of those only the ones within sight are drawn.
//   chunk = { index, station, structure (its group, middle of the platform = 0), objects (PlatformObjects.js), boards }
// Stations stand 180 m apart and look the same from the outside, so tunnels, tracks and the stairs to the street are built once and shared; the station itself is a model (StationModels.js).
import * as THREE from 'three';
import { CONFIG } from '../../config.js';
import { buildTracks } from '../../state/Track.js';
import { Kit } from '../Kit.js';
import { palette } from '../Paint.js';
import { sleeper, still } from '../Rest.js';
import { exitStairsU2 } from '../ExitStairs.js';
import { DepartureBoard } from './DepartureBoard.js';

const HALF = 34, MID = CONFIG.train.stationSpacing / 2, SIGHT = 125, FAR_SIGHT = 400, TRACKS = Object.values(CONFIG.train.tracks), P = palette();
/** Concrete with thin joints, as on the walls of the tunnel. */
let wallMaterial = null;
function wall() {
  if (wallMaterial) return wallMaterial; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f0eee8'; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(60,60,55,.16)'; x.lineWidth = 2; for (let p = 0; p <= 128; p += 32) { x.beginPath(); x.moveTo(p, 0); x.lineTo(p, 128); x.moveTo(0, p); x.lineTo(128, p); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 9); t.anisotropy = 4; return (wallMaterial = new THREE.MeshLambertMaterial({ color: 0x3a3a39, map: t }));
}
const made = new Map(), once = (key, make) => { if (!made.has(key)) made.set(key, make()); const g = new THREE.Group(); for (const o of made.get(key).children) g.add(o.clone()); return g; };
/** The two tracks through the station and the tunnel up to halfway the next one, on the sides that have one (−1, 1). alex: there the stairs to the hall go up where the first lamp would hang. */
const way = (sides, alex) => once(`way${sides}${alex}`, () => {
  const k = new Kit(), dark = P.lam(0x3a3a39), L = MID - HALF, rails = [];
  for (const x of TRACKS) {
    const third = x > 2.55 ? -1 : 1, turn = -Math.PI / 2; rails.push({ len: 2 * HALF, at: [x, -0.6, 0], turn, third });
    for (const s of sides) { const z = s * (HALF + MID) / 2; for (const d of [-2.05, 2.05]) k.box(wall(), 0.25, 4, L, x + d, 1.5, z); k.box(dark, 4.4, 0.25, L, x, 3.9, z); rails.push({ len: L, at: [x, -0.6, z], turn, third, walls: [-1.97, 1.97], wallTop: 0.2 }); }
  }
  for (const s of sides) for (let z = (s < 0 ? -MID : HALF) + 7; z < (s < 0 ? -HALF : MID) - 4; z += 20) if (!alex || z < 0 || z > 45) k.box(P.glow(0xfff3d8), 0.7, 0.05, 1.8, 2.6, 3.75, z);
  const g = k.build('U2:Bore'), t = buildTracks(rails), box = new THREE.Group(); box.add(...g.children, ...t.children); return box;
});
/** A bare platform, for as long as the model of the station is not there. */
const shell = () => once('shell', () => {
  const k = new Kit(), dark = P.lam(0x3a3a39); k.box(P.lam(0xa9a9a4), 9.4, 0.45, 2 * HALF, 2.55, -0.22, 0); for (const x of [-6.25, 11.75]) k.box(dark, 0.28, 4.4, 2 * HALF, x, 2, 0); k.box(dark, 18, 0.35, 2 * HALF, 2.75, 4.2, 0);
  for (let z = -28; z <= 28; z += 8) for (const x of [0.1, 5]) k.box(P.glow(0xfff3d8), 3.5, 0.05, 0.22, x, 3.78, z); return k.build('U2:Shell');
});

export class U2World {
  constructor(scene, stations, trains, { models, objects }) {
    this.stations = stations; this.trains = trains; this.models = models; this.objects = objects; this.chunks = new Map(); this.anchorIndex = -1; this.boardAt = 0;
    this.root = sleeper(new THREE.Group()); this.root.name = 'U2'; scene.add(this.root);
  }
  nearestIndex(z) { return Math.max(0, Math.min(this.stations.length - 1, Math.round((z - this.stations[0].z) / CONFIG.train.stationSpacing))); }
  load(index) {
    if (this.chunks.has(index)) return; const station = this.stations[index], alex = station.id === 'alexanderplatz', g = sleeper(new THREE.Group()), sides = [-1, 1].filter(s => this.stations[index + s]); g.name = `U2:${station.id}`; g.position.z = station.z;
    const fixed = way(sides, alex); if (!alex) fixed.add(...exitStairsU2().children); still(fixed); g.add(fixed); const bare = shell(); still(bare); bare.name = 'Shell'; g.add(bare);
    const chunk = { index, station, structure: g, objects: null, boards: [], shell: bare }; this.root.add(g);
    if (sides.includes(1)) chunk.boards.push(new DepartureBoard(g, { x: 0.25, z: -11, station, train: this.trains.find(t => t.direction > 0) })); if (sides.includes(-1)) chunk.boards.push(new DepartureBoard(g, { x: 5.25, z: 11, station, train: this.trains.find(t => t.direction < 0) }));
    chunk.objects = this.objects.u2(g, station); this.chunks.set(index, chunk);
    this.models.want(g, 'U2', station.id, { at: [2.55, 0, 0], turn: -Math.PI / 2, station, ready: ok => { bare.visible = !ok; } });
  }
  unload(index) { const c = this.chunks.get(index); this.chunks.delete(index); this.objects.drop(c.objects); this.models.drop(c.structure); for (const b of c.boards) b.dispose(); c.structure.removeFromParent(); }
  /** Follow the player: z along the line, open = under the open sky (you see further). */
  update(z, open = false) {
    const at = this.nearestIndex(z); if (at !== this.anchorIndex) { this.anchorIndex = at; const R = CONFIG.render.stationStreamRadius; for (let i = Math.max(0, at - R); i <= Math.min(this.stations.length - 1, at + R); i++) this.load(i); for (const i of [...this.chunks.keys()]) if (Math.abs(i - at) > R) this.unload(i); }
    const far = open ? FAR_SIGHT : SIGHT, now = performance.now(), boards = now - this.boardAt > 250; if (boards) this.boardAt = now;
    for (const c of this.chunks.values()) { const d = Math.abs(z - c.station.z); c.structure.visible = d - MID < far; if (boards && d < 70) for (const b of c.boards) b.update(); }
    return at;
  }
}
