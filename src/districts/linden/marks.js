// Berlin Life — linden/marks: the houses as buildings of the game: per group one mesh for all fronts and roofs, per house one mesh for what stands out from the walls (within 160 m), and the special parts (extras.js).
import { THREE, put, sign } from '../kit.js';
import { LOOK, SIGHTS } from './houses.js';
import { Faces, Relief, IDS, group, middle, raise, unpack } from './lib.js';
import { EXTRA } from './extras.js';
import { ORIGIN } from './data.js';
import { PLATES } from './stories.js';
import { plateAt } from './live.js';

const centre = H => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [, , , L] of H.W) for (const [x, z] of L) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); } return [(a + b) / 2, (c + d) / 2]; };
export const GROUPS = Object.keys(ORIGIN).map(k => ({ n: 'Linden ' + k, x: ORIGIN[k][0], z: ORIGIN[k][1], yaw: 0, far: 1300, near: 0.01, make(g) {
  const f = new Faces(); for (const id of IDS) { if (group(id) !== k) continue; const r = new Relief(), H = raise(id, LOOK[id], f, r), [cx, cz] = centre(H), near = new THREE.Group(), all = new THREE.Group(); near.position.set(-cx, 0, -cz); EXTRA[id]?.({ far: all, near, H, o: LOOK[id], f, r, m: middle(id) }); for (const p of PLATES) if (p[0] === id) { const [x, z, yaw] = plateAt(p); near.add(put(sign(p[3], 1.1, 0.55, { bg: '#6b5a3a', color: '#f3e6c4', font: '600 {s}px Georgia, serif', night: 0.4, pad: 0.3 }), x - g.position.x + Math.sin(yaw) * 0.22, 1.65, z - g.position.z + Math.cos(yaw) * 0.22, yaw)); } if (r.P.length) near.add(r.mesh()); const L = new THREE.LOD(); L.position.set(cx, 0, cz); L.addLevel(near, 0); L.addLevel(new THREE.Group(), id === 'stabi' || id === 'russ' ? 240 : 160); g.add(L); if (all.children.length) g.add(all); }
  g.add(f.mesh()); } }));
/** Marks without a shape of their own: they carry the names. */
export const NAMED = Object.entries(SIGHTS).map(([id, [n, near]]) => { const [ox, oz] = middle(id), [cx, cz] = centre(unpack(id)); return { n, x: Math.round(ox + cx), z: Math.round(oz + cz), yaw: 0, far: 120, near, make() {} }; });
export const sight = Object.fromEntries(Object.values(SIGHTS).filter(s => s[2]).map(s => [s[0], s[2]]));
