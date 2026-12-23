// Berlin Life — britz/garten: the Britzer Garten, opened in 1985 for the garden show. The Kalenderplatz with a sundial that is right (a mast that points at the pole, hour lines worked out
// for this latitude), flower beds that follow the calendar (tulips in April and May, roses in summer, dahlias from August), and the line of the park railway with its platforms.
import { Build, M, THREE, picture, put, sign } from '../kit.js';
import { track, on, STOPS } from './bahn.js';
import { PI, TAU, clamp, rnd } from './lib.js';
import { season } from '../../state/Season.js';

export const DIAL = { x: 643.5, z: 9222.5, lat: 52.434, lon: 13.42 }, BEDS = [[686, 9231, 0.05], [686, 9238, 0.05], [685, 9245, 0.05], [602, 9229, -0.05], [602, 9236, -0.05], [602, 9243, -0.05]];
const RAD = PI / 180;
/** Direction of an hour line, from north towards east, for true solar time h. */
export const line = h => { const a = (h - 12) * 15 * RAD; return Math.atan2(Math.sin(DIAL.lat * RAD) * Math.sin(a), Math.cos(a)); };
/** Solar time in hours: the sun is highest exactly between rise and set. */
export const solar = hour => ((hour - (season.rise + season.down) / 2 + 12) % 24 + 24) % 24;
/** Which flowers stand in the beds this month. */
export const bloom = () => { const m = season.md; return m >= 412 && m <= 515 ? 'tulip' : m >= 1025 || m < 312 ? 'bare' : m < 412 ? 'green' : m >= 815 ? 'dahlia' : 'summer'; };

function dial(g) {
  const k = new Build(), R = 11.5; k.cyl('#c6beae', 13.4, 13.4, 0.07, 0, 0, 0, 56).cyl('#d8d1c1', 12.9, 12.9, 0.075, 0, 0.012, 0, 56);
  // the mast leans north by exactly the latitude, like the axis of the earth
  const L = 9.4, dy = Math.sin(DIAL.lat * RAD), dz = -Math.cos(DIAL.lat * RAD); k.bar('#7d8487', [0, 0, 0], [0, dy * L, dz * L], 0.2); k.ball('#c9a24a', 0.24, 0, dy * L, dz * L, 14).cyl('#8b857a', 0.75, 0.6, 0.5, 0, 0, 0.12, 20); for (const s of [-1, 1]) k.bar('#7d8487', [s * 1.5, 0, -1.6], [0, dy * 4.6, dz * 4.6], 0.07);
  for (let h = 5; h <= 21; h++) { const a = line(h), x = Math.sin(a) * R, z = -Math.cos(a) * R; k.at(x, 0, z, -a).box(h === 12 ? '#a2624c' : '#8b857a', h === 12 ? 0.9 : 0.55, 0.34, 0.5).at(); }
  const c = document.createElement('canvas'), q = c.getContext('2d'), S = 1024, m = S / 2, u = S / 26; c.width = c.height = S; q.translate(m, m); q.strokeStyle = q.fillStyle = '#55504a'; q.textAlign = 'center'; q.textBaseline = 'middle'; for (let h = 5; h <= 21; h += 0.5) { const a = line(h), r1 = h % 1 ? 9.4 : 1.4; q.lineWidth = h === 12 ? 6 : h % 1 ? 2 : 3.4; q.beginPath(); q.moveTo(Math.sin(a) * r1 * u, -Math.cos(a) * r1 * u); q.lineTo(Math.sin(a) * 10.4 * u, -Math.cos(a) * 10.4 * u); q.stroke(); if (h % 1 === 0) { q.save(); q.rotate(a); q.font = '700 44px Georgia, serif'; q.fillText(String(h), 0, -12.25 * u); q.restore(); } }
  const p = picture(c, 26, 26, { day: 0, night: 0, cut: true, rough: 0.9 }); p.rotation.x = -PI / 2; p.position.y = 0.095; p.receiveShadow = true; g.add(p);
  // beds: earth, box hedge, flowers
  const kind = bloom(), stem = [], head = [], F = new Build(); BEDS.forEach(([bx, bz, yaw], b) => { const x = bx - DIAL.x, z = bz - DIAL.z, X = (a, d) => [x + Math.cos(yaw) * a + Math.sin(yaw) * d, z - Math.sin(yaw) * a + Math.cos(yaw) * d]; k.at(x, 0, z, yaw).box('#5b4838', 9, 0.14, 3.6).box('#6f8a56', 9.4, 0.3, 0.22, 0, 0, -1.9).box('#6f8a56', 9.4, 0.3, 0.22, 0, 0, 1.9).box('#6f8a56', 0.22, 0.3, 3.6, -4.6).box('#6f8a56', 0.22, 0.3, 3.6, 4.6).at(); if (kind === 'bare') return; const C = { tulip: [['#c8322a', '#e0b23a'], ['#e9e4da', '#a02a4c'], ['#e07a2a', '#c8322a'], ['#7a2a58', '#e6c8d2'], ['#e0b23a', '#e9e4da'], ['#d2556a', '#f0d9dc']], dahlia: [['#a5283a', '#e08a2a'], ['#d2558a', '#ead6e0'], ['#e0b23a', '#b8342a'], ['#7a2348', '#d2558a'], ['#e9dcc0', '#c8522a'], ['#b8342a', '#e0b23a']], summer: [['#d8697e', '#f1e4e0'], ['#f0e6c8', '#c23a46'], ['#c23a46', '#d8697e'], ['#e9b8a8', '#f0e6c8'], ['#d8697e', '#c23a46'], ['#f1e4e0', '#e9b8a8']], green: [['#6f9a4c', '#7fa85a'], ['#6f9a4c', '#7fa85a'], ['#6f9a4c', '#7fa85a'], ['#6f9a4c', '#7fa85a'], ['#6f9a4c', '#7fa85a'], ['#6f9a4c', '#7fa85a']] }[kind][b]; for (let i = 0; i < 140; i++) { const a = -4.2 + (i % 20) * 0.442 + (rnd(i, b) - 0.5) * 0.2, d = -1.45 + (i / 20 | 0) * 0.48 + (rnd(i, b, 1) - 0.5) * 0.2, h = (kind === 'dahlia' ? 0.62 : kind === 'green' ? 0.16 : 0.42) * (0.85 + rnd(i, b, 2) * 0.3), [px, pz] = X(a, d); stem.push([px, 0.14, pz, i, 1, h, 1, i % 3 ? '#5d8a48' : '#6f9a54']); if (kind !== 'green') head.push([px, 0.14 + h, pz, i * 1.3, 1, 1, 1, C[(Math.floor(a / 2.2 + 9) + b) % 2]]); } }); void F;
  const many = (geo, L) => { const o = new THREE.InstancedMesh(geo, M.metal(), Math.max(1, L.length)), t = new THREE.Matrix4(), e = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), cc = new THREE.Color(); const n = geo.attributes.position.count; geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); L.forEach((v, i) => { t.compose(new THREE.Vector3(v[0], v[1], v[2]), e.setFromAxisAngle(Y, v[3]), new THREE.Vector3(v[4], v[5], v[6])); o.setMatrixAt(i, t); o.setColorAt(i, cc.set(v[7])); }); o.count = L.length; o.computeBoundingSphere(); o.receiveShadow = true; return o; };
  if (stem.length) { const s = new THREE.ConeGeometry(0.075, 1, 4, 1, true).translate(0, 0.5, 0), o = many(s, stem); o.material = M.plain(); g.add(o); } if (head.length) { const h = kind === 'tulip' ? new THREE.CylinderGeometry(0.055, 0.035, 0.13, 6, 1).translate(0, 0.05, 0) : new THREE.SphereGeometry(kind === 'dahlia' ? 0.1 : 0.065, 7, 5).scale(1, 0.7, 1).translate(0, 0.02, 0), o = many(h, head); o.material = M.plain(); g.add(o); }
  g.add(k.mesh(M.stone()));
}

const RO = [640, 9720];
function rail(g) {
  track(g, RO); const k = new Build(), gl = new Build(); for (const s of STOPS) { const [x, z, dx, dz] = on(s.s), w = Math.atan2(dx, dz), side = [-dz, dx], X = x - RO[0], Z = z - RO[1]; for (const q of [-1, 1]) k.at(X + side[0] * q * 1.75, 0, Z + side[1] * q * 1.75, w).box('#b7b0a2', 1.5, 0.24, 16).box('#e9e4d6', 0.12, 0.25, 16, -q * 0.7 * 1, 0.005, 0).at(); const bx = X + side[0] * 2.3, bz = Z + side[1] * 2.3; k.at(bx, 0.24, bz, w); for (const t of [-1.25, 1.25]) k.box('#3f6b52', 0.09, 2.5, 0.09, 0, 0, t); k.box('#a98054', 0.5, 0.06, 1.8, 0, 0.42, 4.2).box('#a98054', 0.06, 0.45, 1.8, 0.24, 0.5, 4.2).box('#3f6b52', 0.4, 0.42, 0.08, 0, 0, 3.5).box('#3f6b52', 0.4, 0.42, 0.08, 0, 0, 4.9).at(); for (const f of [PI / 2, -PI / 2]) g.add(put(sign(s.n.toUpperCase(), 2.4, 0.5, { color: '#f4efe0', bg: '#3f6b52' }), bx + Math.sin(w + f) * 0.06, 2.3, bz + Math.cos(w + f) * 0.06, w + f)); }
  g.add(k.mesh(M.stone())); void gl; void TAU; void clamp;
}
export const GARTEN_MARKS = [{ n: 'Kalenderplatz', x: DIAL.x, z: DIAL.z, yaw: 0, far: 700, near: 45, make: dial }, { n: 'Britzer Parkbahn', x: RO[0], z: RO[1], yaw: 0, far: 1150, near: 1, make: rail }];
