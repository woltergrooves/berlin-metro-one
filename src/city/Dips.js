// Berlin Life — Dips (30 Dec 2026, roadmap 44; the other motorways since 31 Dec, B4): the A100, A103, A111, A113, A114 and A115 go under every street that crosses them. The city stays flat for everybody else: only who is down there knows how deep.
//   Data: public/assets/city/h/dips.bin (tools/city/build_dips.py). Used by the page and by CityWorker (hole in the ground, road, walls: DipMesh.js).
//   Since 1 Jan 2027 (B10) a motorway that really lies above the street goes up instead: its depth is below zero, a "deck" is then the motorway itself as a bridge over the street. Everything else stays the same: low = on the motorway, whichever way it went.
//   Dips.depth(x, z)     how far the sunken road lies below the street (m, 0 = there is none, below 0 = above it)
//   Dips.inside(x, z)    is there a sunken road?      Dips.deck(x, z)   does a street lie over it?
//   Dips.level(low, x, z) → true = you are on the sunken road. Under a deck and on it are the same spot on the map: who came in from below stays below. low = undefined: put down here from nowhere
//   Dips.y(low, x, z)    height of the ground for somebody who is (or is not) down there: 0, negative below the street, positive above it
const N = 250, tiles = new Map(); let ready = null, D = null, B = null, from = null, off = null, gates = [], tunnel = [];
/** The sunken roads are narrow: of every row of 2 m only the part between the first and the last square that says something is kept (2 MB instead of 16, on the page and in every worker). */
function pack(raw, n) { from = new Uint8Array(n * N); off = new Uint32Array(n * N + 1); const M = N * N, end = new Uint8Array(n * N); let t = 0; for (let k = 0; k < n; k++) for (let r = 0; r < N; r++) { const a = k * 2 * M + r * N, q = k * N + r; let i = 0, e = N; while (i < N && !raw[a + i] && !raw[a + M + i]) i++; while (e > i && !raw[a + e - 1] && !raw[a + M + e - 1]) e--; from[q] = i < N ? i : 0; end[q] = i < N ? e : 0; off[q] = t; t += end[q] - from[q]; } off[n * N] = t; D = new Uint8Array(t); B = new Uint8Array(t); for (let k = 0; k < n; k++) for (let r = 0; r < N; r++) { const a = k * 2 * M + r * N, q = k * N + r; D.set(raw.subarray(a + from[q], a + end[q]), off[q]); B.set(raw.subarray(a + M + from[q], a + M + end[q]), off[q]); } }
const cell = (A, x, z) => { const i = Math.floor(x / 500), j = Math.floor(z / 500), k = tiles.get(i * 4096 + j); if (k === undefined) return 0; const q = k * N + Math.min(N - 1, (z - j * 500) >> 1), c = Math.min(N - 1, (x - i * 500) >> 1) - from[q]; return c < 0 || c >= off[q + 1] - off[q] ? 0 : A[off[q] + c]; };
const bit = (x, z, b) => (cell(B, x, z) & b ? 1 : 0), raw = (x, z) => cell(D, x, z) * (cell(B, x, z) & 4 ? -0.03 : 0.03);
/** Between the four squares of 2 m around a spot. */
const soft = (f, x, z, b) => { const gx = (x - 1) / 2, gz = (z - 1) / 2, a = Math.floor(gx), c = Math.floor(gz), u = gx - a, v = gz - c, X = a * 2 + 1, Z = c * 2 + 1; return (f(X, Z, b) * (1 - u) + f(X + 2, Z, b) * u) * (1 - v) + (f(X, Z + 2, b) * (1 - u) + f(X + 2, Z + 2, b) * u) * v; };
export const Dips = {
  load(url) { return (ready ||= fetch(url).then(r => { if (!r.ok) throw new Error('dips ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); }).then(b => { const h = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))); const T = Object.entries(m.t); pack(new Uint8Array(b, 4 + h), T.length); for (const [k, n] of T) { const [i, j] = k.split('_').map(Number); tiles.set(i * 4096 + j, n); } gates = m.g || []; tunnel = m.l || []; return true; }).catch(e => { console.warn('[City] dips', e); return false; })); },
  has: (i, j) => tiles.has(i * 4096 + j),
  /** 0 … 1: how much of the sunken road, or of a deck, there is here. The edge is at 0.5. */
  road: (x, z) => soft(bit, x, z, 1), over: (x, z) => soft(bit, x, z, 2), bed: (x, z) => soft(raw, x, z),
  /** The road in the Britz tunnel: [[lanes, x, z, x, z …] …]. The network of the tiles does not have it. */
  get tunnel() { return tunnel; },
  /** A road goes through the line of the wall here. */
  gate: (x, z) => gates.some(g => Math.abs(g[0] - x) < 6 && Math.abs(g[1] - z) < 6),
  near(x, z) { const i = Math.floor(x / 500), j = Math.floor(z / 500); return tiles.has(i * 4096 + j); },
  inside: (x, z) => Dips.near(x, z) && soft(bit, x, z, 1) > 0.5,
  deck: (x, z) => Dips.near(x, z) && soft(bit, x, z, 2) > 0.5,
  depth: (x, z) => (Dips.inside(x, z) ? soft(raw, x, z) : 0),
  level(low, x, z) { if (!Dips.near(x, z) || !Dips.inside(x, z)) return false; return low || (Dips.deck(x, z) ? false : low === undefined || Math.abs(soft(raw, x, z)) < 2.2); },
  y: (low, x, z) => (low ? -Dips.depth(x, z) : 0),
};
/** Two things that are not on the same level cannot touch or see each other. a, b = heights. */
export const apart = (a, b) => Math.abs((a || 0) - (b || 0)) > 2.4;
