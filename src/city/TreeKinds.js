// Berlin Life — TreeKinds (31 Dec 2026): the sorts of trees as plain numbers, and which one stands where (settle, runs in CityWorker: no three.js here). Drawn by CityTrees.js.
//   base, top   where the crown begins and ends (share of the height) · r  its outline from below to above (share of its width) · n × m  clusters × sprays of leaves · clump  size of a cluster
//   trunk       radius in metres of a tree of 13 m · fork  where the first limb leaves · lead  how high the trunk runs on · limbs, limb  number and thickness · up  leaves point up (+) or hang (−)
//   leaf        length of a spray in metres · cell  picture in sprays.webp · tint, autumn  colour (× the picture; × its brightness) · w0, h0  width and height the shape was drawn for · ever  green all year
const K = o => ({ base: 0.32, top: 1, n: 17, m: 8, clump: 0.21, trunk: 0.21, fork: 0.34, lead: 0.84, limbs: 5, limb: 0.46, spread: 0.6, up: 0.25, leaf: 1.35, lean: 0.03, wave: 0.006, w0: 8.5, h0: 13, tint: [1, 1, 1], ...o });
export const KINDS = [
  K({ name: 'lime', r: [0.62, 0.95, 1, 0.84, 0.52, 0.16], n: 18, cell: 0, up: 0.05, autumn: [[2.35, 1.48, 0.34], [2.0, 1.15, 0.30]] }),
  K({ name: 'maple', r: [0.55, 0.92, 1, 0.98, 0.80, 0.42], cell: 1, limbs: 6, up: 0.4, tint: [1.02, 1.03, 0.92], autumn: [[2.5, 1.38, 0.28], [2.6, 0.80, 0.20]] }),
  K({ name: 'oak', r: [0.66, 0.95, 1, 0.98, 0.84, 0.52], n: 18, cell: 2, limbs: 5, limb: 0.56, trunk: 0.24, wave: 0.012, lead: 0.72, autumn: [[1.8, 1.0, 0.28], [1.6, 0.8, 0.25]] }),
  K({ name: 'plane', base: 0.36, r: [0.60, 0.92, 1, 0.98, 0.82, 0.48], cell: 1, limbs: 4, limb: 0.62, trunk: 0.25, fork: 0.36, lead: 0.70, wave: 0.012, up: 0.15, clump: 0.23, leaf: 1.5, tint: [1.16, 1.10, 1.02], autumn: [[2.0, 1.35, 0.32], [1.9, 0.98, 0.3]] }),
  K({ name: 'chestnut', base: 0.28, r: [0.74, 1, 1, 0.92, 0.70, 0.34], n: 18, cell: 3, trunk: 0.23, up: -0.1, limb: 0.52, leaf: 1.45, tint: [0.92, 0.94, 0.9], autumn: [[2.1, 1.15, 0.25], [1.7, 0.75, 0.2]] }),
  K({ name: 'birch', base: 0.26, r: [0.60, 0.92, 1, 0.78, 0.48, 0.18], n: 20, m: 7, cell: 4, trunk: 0.135, fork: 0.30, lead: 0.96, limbs: 6, limb: 0.34, spread: 0.9, up: -0.55, clump: 0.24, leaf: 1.25, w0: 6.5, tint: [1.12, 1.10, 0.95], autumn: [[2.5, 1.75, 0.2], [2.4, 1.6, 0.2]] }),
  K({ name: 'pine', base: 0.50, r: [0.52, 0.85, 1, 0.92, 0.66, 0.30], n: 14, cell: 5, trunk: 0.19, fork: 0.52, lead: 0.95, limbs: 6, limb: 0.32, spread: 0.85, up: 0.3, clump: 0.24, leaf: 1.2, w0: 6, h0: 15, ever: 1, autumn: [[1, 1, 1], [1, 1, 1]] }),
  K({ name: 'poplar', base: 0.12, r: [0.62, 0.95, 1, 0.88, 0.62, 0.22], n: 22, m: 7, cell: 4, trunk: 0.23, fork: 0.14, lead: 0.95, limbs: 7, limb: 0.34, spread: 0.85, up: 0.9, clump: 0.30, leaf: 1.35, w0: 5, h0: 18, tint: [0.98, 1, 0.95], autumn: [[2.4, 1.6, 0.22], [2.2, 1.4, 0.22]] }),
  K({ name: 'cherry', base: 0.28, r: [0.70, 1, 1, 0.92, 0.72, 0.38], n: 15, cell: 4, trunk: 0.23, fork: 0.27, lead: 0.62, limbs: 6, limb: 0.5, up: 0.5, leaf: 1.15, w0: 6, h0: 8, tint: [0.96, 0.92, 0.95], autumn: [[2.5, 1.0, 0.25], [2.4, 0.7, 0.25]] }),
  K({ name: 'robinia', base: 0.38, r: [0.55, 0.85, 1, 0.95, 0.86, 0.52], n: 14, cell: 6, trunk: 0.215, fork: 0.32, lead: 0.66, limbs: 4, limb: 0.6, up: 0.2, wave: 0.022, clump: 0.25, leaf: 1.5, lean: 0.06, tint: [1.06, 1.08, 1.02], autumn: [[2.3, 1.75, 0.3], [2.1, 1.6, 0.3]] }),
  K({ name: 'young', base: 0.42, r: [0.60, 0.95, 1, 0.80, 0.50, 0.18], n: 11, m: 6, cell: 0, trunk: 0.09, fork: 0.44, lead: 0.92, limbs: 4, limb: 0.42, up: 0.5, leaf: 0.95, clump: 0.27, w0: 2.6, h0: 5.5, stakes: 1, tint: [1.05, 1.06, 1], autumn: [[2.4, 1.6, 0.25], [2.5, 1.1, 0.2]] }),
  K({ name: 'bush', base: 0.02, r: [0.80, 1, 0.98, 0.72, 0.35], n: 11, m: 7, cell: 4, trunk: 0, up: 0.55, leaf: 0.62, clump: 0.36, w0: 2, h0: 1.5, tint: [0.90, 0.96, 0.92], autumn: [[2.0, 1.2, 0.3], [2.3, 0.75, 0.25]] }),
];
export const YOUNG = 10, BUSH = 11, ROBINIA = 9;
/** t = { v: x, z …, h: fifths of a metre, c: decimetres, g: sort of the survey }, nav: what every square metre is (3 = house, 2 = pavement, 1 = road), X0, Z0: city metres of the middle of the tile. Gives the same lists back, put right. */
export function settle(t, nav, X0, Z0) {
  const n = t.g.length, at = (x, z) => { const i = Math.floor(x + 250), j = Math.floor(z + 250); return i < 0 || j < 0 || i > 499 || j > 499 ? 0 : nav[j * 500 + i]; }, wall = new Float32Array(n).fill(9), cell = new Map(), key = (x, z) => Math.floor(x / 8) * 1000 + Math.floor(z / 8), ok = [];
  const next = (i, x, z) => { let m = 99; const kx = Math.floor(x / 8), kz = Math.floor(z / 8); for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (const j of cell.get((kx + a) * 1000 + kz + b) || []) if (j !== i) m = Math.min(m, Math.hypot(t.v[j * 2] - x, t.v[j * 2 + 1] - z)); return m; };
  for (let i = 0; i < n; i++) {
    const x = t.v[i * 2], z = t.v[i * 2 + 1], h = t.h[i] / 5; let c = Math.max(1.6, t.c[i] / 10), g = t.g[i];
    // The survey only says which family. Robinias went in with the maples: they stand in rows, so a whole piece of street is one or the other.
    if (g === 1) { const q = Math.sin(Math.floor((X0 + x) / 130) * 12.9898 + Math.floor((Z0 + z) / 130) * 78.233) * 43758.5453; if (q - Math.floor(q) < 0.27) g = ROBINIA; } if (g === 7 && h < 3.6) g = BUSH; else if (g !== 6 && g !== 7 && g < 9 && h < 6.6 && h > 2.4) { const s = at(x, z); if (s === 1 || s === 2 || at(x + 1.5, z) === 2 || at(x, z + 1.5) === 2) g = YOUNG; }
    t.g[i] = g; if (g !== BUSH) { search: for (let r = 1; r <= 7; r++) for (let a = 0; a < 12; a++) if (at(x + Math.cos(a * 0.5236) * r, z + Math.sin(a * 0.5236) * r) === 3) { wall[i] = r; break search; } }
    if (g === BUSH) { ok.push(i); continue; } if (wall[i] < 7) c = Math.min(c, Math.max(2.2, 2 * wall[i] + 0.6));   // no branches in the living room
    t.c[i] = c * 10; const near = next(i, x, z); if (wall[i] < 8 && near < 5.2) continue; const k = key(x, z); (cell.get(k) || cell.set(k, []).get(k)).push(i); ok.push(i);   // along a house front: closer than 5.2 m to the one before it is left out
  }
  // Closer than 11 m: slimmer, most of all along a house front, so that the houses can be seen. In parks crowns grow into each other.
  for (const i of ok) { if (t.g[i] === BUSH) continue; const x = t.v[i * 2], z = t.v[i * 2 + 1], q = at(x, z); if (q === 5 || q === 0) continue; const near = next(i, x, z); if (near < 11) t.c[i] = Math.min(t.c[i], Math.max(2.4, near * (wall[i] < 8 ? 0.76 : 0.92)) * 10); }
  if (ok.length === n) return t; const r = { v: new Float32Array(ok.length * 2), h: new t.h.constructor(ok.length), c: new t.c.constructor(ok.length), g: new Uint8Array(ok.length) }; ok.forEach((i, k) => { r.v[k * 2] = t.v[i * 2]; r.v[k * 2 + 1] = t.v[i * 2 + 1]; r.h[k] = t.h[i]; r.c[k] = t.c[i]; r.g[k] = t.g[i]; }); return r;
}
