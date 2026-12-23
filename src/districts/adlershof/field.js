// Berlin Life — Adlershof/field: what is left of the airfield of Johannisthal. The nature reserve in the middle is a dry meadow that sheep keep short; you see it from three
// wooden walks along its edge (OpenStreetMap: 268, 204 and 182 metres), low walls of rubble wire baskets, the fold of the sheep, boards to read. No aeroplanes: the field closed in 1995.
import { THREE, M } from '../kit.js';
import { Kits, Sheet, TAU, infoBoard, rnd } from './lib.js';

/** The three walks: from, bend, to; the fence stands on the side of the reserve. */
export const WALKS = [[[7223.4, 9051.4], [7103.3, 9117], [6988.4, 9180.5]], [[7559.8, 9398.2], [7548.2, 9305.1], [7537.1, 9217.7]], [[7215.6, 9716.4], [7121, 9688.4], [7020, 9659]]];
const WALLS = [[[6988.5, 9384.1], [6977.1, 9209.3]], [[7005.2, 9634.4], [6989.9, 9404.1]], [[7487.5, 9481.2], [7383.6, 9575.6]], [[7368.6, 9589.8], [7265.1, 9683.2]], [[7258.3, 9066], [7364.6, 9189.5]], [[7378.8, 9203], [7515.6, 9204.3]]];
const HEART = [7275, 9400], FOLD = { x: 6941, z: 9112 };
/** Boards: x, z, headline, what they say in the game. */
export const BOARDS = [
  [7149, 9079, 'FLUGFELD\nJOHANNISTHAL', 'The old airfield', ['Opened on 26 September 1909 with a flying week. Aeroplanes with engines had their own field here, and Berliners paid to see whether they would leave the ground.', 'Around it grew hangars, flying schools and factories. In February 1919 the first German airline carried post and passengers from here to Weimar.', 'The big airport was then built at Tempelhof, and it became quiet. In 1995 the airfield closed for good.']],
  [7080, 9119, 'LEBENSRAUM\nTROCKENRASEN', 'Dry grass', ['Sand, sun and nobody who fertilises anything. That is all a dry meadow needs, and it is exactly what is hard to find.', 'The middle of the field is a nature reserve. The wooden walk goes along the edge. In the middle live skylarks, sand bees and, in summer, sheep.']],
  [7247, 9694, 'EINWANDERER\nIN DER PFLANZENWELT', 'Plants from elsewhere', ['Goldenrod came from North America as a garden flower. Then it found the gate open.', 'The sheep eat a good deal of it. They are not strict about where a plant was born.']],
  [7492, 9471, 'DIE ORTSGESCHICHTE', 'Johannisthal and Adlershof', ['First the aeroplanes, then the research station, then television, then the Academy of Sciences, then the university. All of it on the same sand.', 'Melli Beese passed her flying test here on 13 September 1911, her twenty-fifth birthday. She was the first woman in Germany with a pilot’s licence. It is said that somebody had let the petrol out of her tank to stop her.']],
];
export const GLIDE = { x: 7100.6, z: 9112.6 };

function walk(K, P, side) {
  K.line(P, L => { const n = Math.round(L / 1.6); K.plain.box('#8c7a62', L + 0.6, 0.1, 2.6, 0, 0.02, 0); for (let i = 0; i < Math.round(L / 0.62); i++) K.plain.box(['#9b8a70', '#a4937a', '#8f7e66'][i % 3], 0.58, 0.03, 2.56, -L / 2 + (i + 0.5) * 0.62, 0.115, 0); for (let i = 0; i <= n; i++) K.plain.box('#6f6150', 0.1, 1.12, 0.12, -L / 2 + i * L / n, 0, side * 1.32); for (const y of [0.42, 0.74]) K.plain.box('#7d6e5a', L, 0.05, 0.09, 0, y, side * 1.32); K.plain.box('#8c7a62', L, 0.06, 0.2, 0, 1.1, side * 1.34); });
}
const wall = () => (L, k) => { k.stone.box('#a39c8c', L, 0.62, 0.9, 0, 0, 0).box('#c3bdae', L + 0.1, 0.1, 1.04, 0, 0.62, 0); const n = Math.round(L / 2); for (let i = 0; i <= n; i++) k.metal.box('#7d8385', 0.03, 0.64, 0.94, -L / 2 + i * L / n, 0, 0); };
const mark = (n, x, z, far, f) => ({ n, x, z, yaw: 0, far, near: 40, make(g) { const K = new Kits(x, z), S = new Sheet(512); f(K, S); K.into(g); if (S.p.length) g.add(S.mesh()); } });
const board = (K, S, [x, z, t], yaw) => K.here(x, z, yaw, k => infoBoard(k, S, t, { bg: '#5a4a34', w: 1.1 }));

export const FLUGFELD = mark('Landschaftspark Johannisthal', 7105, 9112, 700, (K, S) => { walk(K, WALKS[0], -1); board(K, S, BOARDS[0], 0.5); board(K, S, BOARDS[1], 0.5); K.line(WALLS[4], wall());
  // the fold: hurdles, a shed on wheels, straw, a trough
  const F = [[6927, 9091], [6957, 9093], [6959.5, 9134], [6929, 9132]]; K.ring(F, (L, q, i) => { const gap = i === 1 ? 4 : 0, n = Math.round(L / 2.4); for (let j = 0; j <= n; j++) { const x = -L / 2 + j * L / n; q.plain.box('#7d6446', 0.09, 1.25, 0.09, x, 0, 0); if (j < n && !(gap && Math.abs(x + L / n / 2) < gap / 2 + 0.4)) for (const y of [0.25, 0.55, 0.85, 1.12]) q.plain.box('#94784f', L / n, 0.09, 0.04, x + L / n / 2, y, 0); } });
  K.here(6934, 9124, 0.08, q => { q.plain.box('#7a5d3e', 6, 2.3, 3, 0, 0.5, 0); for (let i = 0; i < 20; i++) q.plain.box(i % 2 ? '#6f5437' : '#84664a', 0.28, 2.3, 0.05, -2.85 + i * 0.3, 0.5, 1.52); q.metal.box('#8d9496', 6.6, 0.1, 3.8, 0, 2.85, 0); for (const x of [-2, 2]) for (const z of [-1.3, 1.3]) q.plain.add(new THREE.CylinderGeometry(0.4, 0.4, 0.2, 14).rotateX(Math.PI / 2), '#26282a', x, 0.4, z); q.plain.box('#3a2c1e', 1.6, 1.9, 0.06, 1.6, 0.5, 1.56); });
  K.here(6943, 9100, 0.06, q => { q.metal.box('#8f9799', 3.2, 0.4, 0.6, 0, 0, 0).box('#58717c', 3, 0.04, 0.44, 0, 0.36, 0); q.plain.box('#c9b06a', 9, 0.06, 6, -4, 0, 9); for (let i = 0; i < 6; i++) q.plain.cyl('#d2ba74', 0.6, 0.6, 1.1, -9 + (i % 3) * 1.3, 0, 12 + Math.floor(i / 3) * 1.4, 14); }); });
export const FELD_OST = mark('Bohlenweg Ost', 7548, 9310, 620, (K, S) => { walk(K, WALKS[1], 1); K.line(WALLS[5], wall()); K.line(WALLS[2], wall()); board(K, S, BOARDS[3], -0.8); });
export const FELD_SUED = mark('Bohlenweg Süd', 7120, 9680, 620, (K, S) => { walk(K, WALKS[2], 1); K.line(WALLS[1], wall()); K.line(WALLS[3], wall()); board(K, S, BOARDS[2], 2.6); });
export const FELD_WEST = mark('Flugfeldpromenade', 6983, 9300, 520, K => { K.line(WALLS[0], wall()); });
export const FIELD_MARKS = [FLUGFELD, FELD_OST, FELD_SUED, FELD_WEST];

// ── The sheep ──
const N = 46;
function shapes(B) {
  const b = new B(), W = ['#d8d0bd', '#cfc6b1', '#e0d9c8'], K = '#4a4038', ell = (c, a, y, l, x, Y, z) => b.add(new THREE.SphereGeometry(1, 8, 6).scale(a, y, l), c, x, Y, z); ell(W[0], 0.29, 0.28, 0.48, 0, 0.62, 0); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 1 - i / 15 * 2, r = Math.sqrt(1 - q * q); b.add(new THREE.IcosahedronGeometry(0.15, 0), W[i % 3], Math.cos(a) * r * 0.2, 0.64 + Math.sin(a) * r * 0.18, q * 0.4); } for (const x of [-1, 1]) for (const z of [-1, 1]) b.cyl(K, 0.028, 0.04, 0.45, x * 0.15, 0, z * 0.28, 5);
  const h = new B(); h.bar(W[1], [0, 0.0, -0.12], [0, -0.12, 0.12], 0.19); h.add(new THREE.SphereGeometry(1, 7, 6).scale(0.08, 0.09, 0.17), K, 0, -0.17, 0.24); for (const s of [-1, 1]) h.add(new THREE.SphereGeometry(1, 6, 5).scale(0.08, 0.025, 0.04), K, s * 0.12, -0.1, 0.16); return [b.mesh(M.stone()).geometry, h.mesh(M.stone()).geometry];
}
/** One flock for everybody: day and hour decide where it grazes, always a stone's throw from one of the walks. From April to the end of October; at night in the fold. */
export class Sheep {
  constructor(root, B) { this.g = new THREE.Group(); root.add(this.g); const [a, b] = shapes(B), im = g => { const o = new THREE.InstancedMesh(g, M.stone(), N); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.g.add(o); return o; }; this.b = im(a); this.h = im(b); this.X = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler(0, 0, 0, 'YXZ'); this.V = new THREE.Vector3(); this.I = new THREE.Vector3(); this.t = 0; }
  static month(m) { return m >= 4 && m <= 10; }
  /** Middle of the flock at an hour: along a line 40 m inside the reserve. */
  static at(day, hour) { const w = WALKS[(day * 7 + 1) % 3], u = 0.5 + 0.36 * Math.sin(hour * 0.55 + day), p = [w[0][0] + (w[2][0] - w[0][0]) * u, w[0][1] + (w[2][1] - w[0][1]) * u], d = [HEART[0] - p[0], HEART[1] - p[1]], L = Math.hypot(...d); return [p[0] + d[0] / L * 30, p[1] + d[1] / L * 30]; }
  static inFold(hour) { return hour < 7.5 || hour >= 20; }
  update(dt, day, hour, month) {
    this.t += dt; const fold = Sheep.inFold(hour); this.g.visible = Sheep.month(month) || fold; const [cx, cz] = fold ? [FOLD.x + 4, FOLD.z] : Sheep.at(day, hour);
    for (let i = 0; i < N; i++) { const a = i * 2.4, r = (fold ? 1.5 : 2.5) * Math.sqrt(i + 0.6), slow = this.t * 0.05 + rnd(i) * TAU, x = cx + Math.cos(a) * r * (fold ? 1 : 1.6) + Math.sin(slow) * 0.7, z = cz + Math.sin(a) * r + Math.cos(slow * 0.8) * 0.7, yaw = rnd(i, 3) * TAU + Math.sin(slow * 0.7) * 0.5, up = Math.sin(this.t * 0.22 + rnd(i, 5) * 40) > 0.72, s = i % 9 === 4 ? 0.62 : 0.94 + rnd(i, 8) * 0.14; this.E.set(0, yaw, 0); this.Q.setFromEuler(this.E); this.I.setScalar(s); this.b.setMatrixAt(i, this.X.compose(this.V.set(x, 0.02, z), this.Q, this.I)); this.E.set(up || fold ? -0.35 : 0.75, yaw + (up ? Math.sin(this.t * 0.4 + i) * 0.6 : 0), 0); this.Q.setFromEuler(this.E); this.h.setMatrixAt(i, this.X.compose(this.V.set(x + Math.sin(yaw) * 0.46 * s, (up || fold ? 0.92 : 0.62) * s, z + Math.cos(yaw) * 0.46 * s), this.Q, this.I)); } this.b.instanceMatrix.needsUpdate = this.h.instanceMatrix.needsUpdate = true;
  }
  drop() { this.g.removeFromParent(); this.b.dispose(); this.h.dispose(); }
}
