// Berlin Life — CityRoute (Dec 2026; 23 Dec: over the real streets, and by car the fastest way that is really allowed): the way through the open city, on foot, by bike or by
// car, at any distance. The searching happens in RouteWorker.js over the nets from OpenStreetMap (public/assets/city/nav and w2, made by tools/city/build_nav.py).
//   route()    → points [x, z] along the streets, exactly to the point you asked for, with
//                k  what kind of piece ends at a point (bits: build_nav.py) · l  metres from the start · t  seconds from the start · m  the turns { i, k: kind, n: street, x: exit }
//                w  seconds more because the streets are full (state/Rush.js), from the start
//                q  the line as you drive it, on the right-hand side of the road: [x, z, metres from the start, x and z of the middle of the street]
//   follow()   where on the way you are, how far and how long still, and which turn comes next
//   streets()  what lies in a square of 500 m, for the screen in the car (NavScreen.js)
import { Dips } from './Dips.js';
import { clock, MINUTES_PER_SECOND } from '../state/Clock.js';
const base = new URL('/assets/city/', location.href).href, wait = new Map(); let worker = null, no = 0;
function ask(o, ms = 25000) {
  if (!worker) { worker = new Worker(new URL('./RouteWorker.js', import.meta.url), { type: 'module' }); worker.onmessage = ({ data }) => { wait.get(data.id)?.(data.r); wait.delete(data.id); }; worker.onerror = e => { console.error('[City] way', e.message); for (const f of wait.values()) f(null); wait.clear(); worker = null; }; }
  const id = ++no; return new Promise(ok => { wait.set(id, ok); worker.postMessage({ id, base, ...o }); setTimeout(() => { if (wait.delete(id)) ok(null); }, ms); });
}
/** a = which way the car points (map angle), so that the way does not begin with turning round. */
export async function route(ax, az, bx, bz, mode = 'foot', a = null) {
  const r = await ask({ what: 'way', ax, az, bx, bz, mode, a, now: [clock.minute, clock.weekday, MINUTES_PER_SECOND] }); if (!r?.P) return null; const P = []; for (let i = 0; i < r.P.length; i += 2) P.push([r.P[i], r.P[i + 1]]); return Object.assign(line(P, r.K, r.O, r.T, r.M, mode), { w: r.W });
}
/** Lengths, and the line on the right-hand side of the road. Also for a straight line that did not come from the worker. */
export function line(P, k = P.map(() => 0), o = null, t = null, m = [], mode = 'foot') {
  const l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); Object.assign(P, { k, l, t: t || l.map(v => v / 6), m, mode }); if (mode !== 'car' || !o) { P.q = P.map((p, i) => [p[0], p[1], l[i], p[0], p[1]]); return P; }
  // a point every 14 metres at most, so that a change of lane goes gently
  const D = [[P[0][0], P[0][1], 0, 0]]; for (let i = 1; i < P.length; i++) { const L = l[i] - l[i - 1], n = Math.max(1, Math.ceil(L / 14)); for (let j = 1; j <= n; j++) D.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * j / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * j / n, l[i - 1] + L * j / n, k[i] ? o[i] : 0]); }
  const S = D.map((_, i) => { let a = 0, n = 0; for (let j = Math.max(1, i - 2); j <= Math.min(D.length - 1, i + 2); j++) { a += D[j][3]; n++; } return n ? a / n : 0; }), q = P.q = []; S[S.length - 1] = 0;
  D.forEach((p, i) => {
    const a = D[i - 1] || p, b = D[i + 1] || p; let ux = p[0] - a[0], uz = p[1] - a[1], vx = b[0] - p[0], vz = b[1] - p[1]; const A = Math.hypot(ux, uz), B = Math.hypot(vx, vz); if (A > 0.01) { ux /= A; uz /= A; } if (B > 0.01) { vx /= B; vz /= B; } if (A <= 0.01) { ux = vx; uz = vz; } if (B <= 0.01) { vx = ux; vz = uz; }
    const put = (x, z) => q.push([p[0] - z * S[i], p[1] + x * S[i], p[2], p[0], p[1]]), c = ux * vx + uz * vz; if (c < -0.55) { put(ux, uz); put(vx, vz); return; } let mx = ux + vx, mz = uz + vz; const M = Math.hypot(mx, mz) || 1, f = Math.min(1.5, 2 / M); mx = mx / M * f; mz = mz / M * f; put(mx, mz);   // right of (x, z) is (−z, x)
  }); return P;
}
const seat = (Q, s, j = 2) => { let a = 0, b = Q.length - 1; while (a < b - 1) { const m = (a + b) >> 1; if (Q[m][j] <= s) a = m; else b = m; } return a; };
/** Where on the way you are. from = the piece you were on (you go forwards, also where the way passes the same corner twice).
 *  → off: metres beside it · s: metres done · left: metres still · sec: seconds still on a free road · late: seconds more in the traffic · aim: the point a little ahead · rest: the line from here on · turn: { m, d, then } the next turn and the one right after it */
export function follow(P, x, z, ahead = 22, from = 1) {
  let bd = 1e9, bi = 1, bt = 0; const look = (a, b) => { for (let i = Math.max(1, a); i < Math.min(P.length, b); i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t) + (i < from ? 6 : i > from + 40 ? 8 : 0); if (d < bd - 0.3) { bd = d; bi = i; bt = t; } } };
  look(from - 3, from + 40); if (bd > 24) look(1, P.length); const cx = P[bi - 1][0] + (P[bi][0] - P[bi - 1][0]) * bt, cz = P[bi - 1][1] + (P[bi][1] - P[bi - 1][1]) * bt, s = P.l[bi - 1] + (P.l[bi] - P.l[bi - 1]) * bt, Q = P.q, at = v => { const i = seat(Q, v), a = Q[i], b = Q[i + 1] || a, f = Math.max(0, Math.min(1, (v - a[2]) / (b[2] - a[2] || 1))); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, v, a[3] + (b[3] - a[3]) * f, a[4] + (b[4] - a[4]) * f]; };
  const total = P.l.at(-1), still = L => (L ? L.at(-1) - L[bi - 1] - (L[bi] - L[bi - 1]) * bt : 0), rest = [at(s), ...Q.slice(seat(Q, s) + 1)]; if (P.mode !== 'car') rest.k = [0, ...P.k.slice(seat(Q, s) + 1)]; let turn = null; for (let i = 0; i < P.m.length; i++) { const d = P.l[P.m[i].i] - s; if (d > 1 || i === P.m.length - 1) { const n = P.m[i + 1], g = n ? P.l[n.i] - P.l[P.m[i].i] : 1e9; turn = { m: P.m[i], d: Math.max(0, d), then: g < 90 ? n : null }; break; } }
  return { off: Math.hypot(cx - x, cz - z), s, left: total - s, sec: still(P.t), late: still(P.w), aim: at(Math.min(total, s + ahead)), rest, turn, i: bi, ux: P[bi][0] - P[bi - 1][0], uz: P[bi][1] - P[bi - 1][1] };
}
/** Streets, water and parks in the square (i, j) of 500 m; null while it is on its way. */
const squares = new Map(); export function streets(i, j) { const k = i + '_' + j; let q = squares.get(k); if (!q) { squares.set(k, q = { v: null }); if (squares.size > 40) squares.delete(squares.keys().next().value); ask({ what: 'cell', i, j }).then(v => { if (v) q.v = v; else squares.delete(k); }); } return q.v; }
/** The turn in words, for signs and screens. */
export const TURN = { left: 'Turn left', right: 'Turn right', 'slight-left': 'Bear left', 'slight-right': 'Bear right', 'sharp-left': 'Sharp left', 'sharp-right': 'Sharp right', 'keep-left': 'Keep left', 'keep-right': 'Keep right', 'ramp-left': 'Slip road on the left', 'ramp-right': 'Slip road on the right', uturn: 'Turn round', round: 'Roundabout', end: 'Destination' };
export const far = d => (d < 1000 ? `${d < 100 ? Math.max(0, Math.round(d / 5) * 5) : Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(d < 9950 ? 1 : 0)} km`), long = s => (s < 45 ? '< 1 min' : s < 3570 ? `${Math.max(1, Math.round(s / 60))} min` : `${Math.floor((s + 30) / 3600)} h ${Math.round(s / 60) % 60} min`);
/** Draws the arrow of a turn in a box of size r around (0, 0). */
export function sign(g, k, r, col = '#fff', dim = null) {
  g.save(); g.lineCap = 'butt'; g.lineJoin = 'round'; g.lineWidth = r * 0.3; const head = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -r * 0.46); g.lineTo(r * 0.42, r * 0.12); g.lineTo(-r * 0.42, r * 0.12); g.closePath(); g.fillStyle = c; g.fill(); g.restore(); }, path = (P, c) => { g.beginPath(); P.forEach((p, i) => (i ? p.length > 2 ? g.quadraticCurveTo(...p.map(v => v * r)) : g.lineTo(p[0] * r, p[1] * r) : g.moveTo(p[0] * r, p[1] * r))); g.strokeStyle = c; g.stroke(); };
  if (/left/.test(k)) g.scale(-1, 1); const w = dim || 'rgba(255,255,255,.35)';
  if (k === 'end') { g.beginPath(); g.arc(0, -r * 0.25, r * 0.5, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(0, r * 0.85); g.closePath(); g.fillStyle = col; g.fill(); g.beginPath(); g.arc(0, -r * 0.25, r * 0.18, 0, 7); g.fillStyle = dim || '#14171b'; g.fill(); }
  else if (k === 'uturn') { g.scale(-1, 1); path([[-0.42, 0.9], [-0.42, -0.2], [-0.42, -0.75, 0.05, -0.75], [0.5, -0.75, 0.5, -0.2], [0.5, 0.15]], col); head(r * 0.5, r * 0.3, Math.PI, col); }
  else if (k === 'round') { g.beginPath(); g.arc(0, -r * 0.05, r * 0.42, 0, 7); g.strokeStyle = w; g.stroke(); g.beginPath(); g.arc(0, -r * 0.05, r * 0.42, Math.PI / 2, -Math.PI / 5, true); g.strokeStyle = col; g.stroke(); path([[0, 0.95], [0, 0.4]], col); head(r * 0.62, -r * 0.5, 0.85, col); }
  else if (/slight|keep|ramp/.test(k)) { path([[-0.15, 0.1], [-0.3, -0.75]], w); path([[-0.15, 0.95], [-0.15, 0.25], [-0.15, -0.05, 0.12, -0.3], [0.38, -0.52]], col); head(r * 0.42, -r * 0.56, 0.8, col); }
  else if (/sharp/.test(k)) { path([[-0.3, 0.95], [-0.3, -0.55], [0.32, 0.12]], col); head(r * 0.38, r * 0.18, 2.35, col); }
  else { path([[-0.32, 0.95], [-0.32, 0], [-0.32, -0.32, 0, -0.32], [0.35, -0.32]], col); head(r * 0.42, -r * 0.32, Math.PI / 2, col); }
  g.restore();
}
/** Blue arrows on the ground along the next 90 metres of the way: on the pavement when you walk, on the right-hand side of the road when you ride. */
export class Trail {
  constructor(THREE, group) {
    const s = new THREE.Shape(); [[0.62, 0], [-0.1, 0.55], [-0.5, 0.55], [0.14, 0], [-0.5, -0.55], [-0.1, -0.55]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: '#2f7bff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); this.m = new THREE.InstancedMesh(g, mat, 40); Object.assign(this.m, { name: 'City_Trail', count: 0, frustumCulled: false, renderOrder: 520 }); group.add(this.m); this.T = THREE; this.q = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.y = new THREE.Vector3(0, 1, 0); this.side = 1; this.memo = new Map();
  }
  /** How far beside the middle of the street you should be here. nav(x, z): 1 road, 2 pavement, 6 path, 3 house. */
  beside(nav, x, z, nx, nz, k, mode) {
    const key = `${mode}${Math.round(x)}.${Math.round(z)}.${Math.round(nx * 4)}.${Math.round(nz * 4)}${mode === 'foot' ? this.side : ''}`, m = this.memo.get(key); if (m !== undefined) return m; if (this.memo.size > 900) this.memo.clear(); let o = 0;
    if (mode !== 'foot') { if (nav(x, z) === 1 && !(k & 256)) { let r = 0; while (r < 12 && nav(x + nx * (r + 0.6), z + nz * (r + 0.6)) === 1) r += 0.6; o = Math.max(0, r > 5 ? r - 2.6 : r * 0.5); } }
    else if (k & 16 && nav(x, z) === 1) { const look = s => { for (let r = 1; r < 24; r += 0.7) { const n = nav(x + nx * r * s, z + nz * r * s); if (n === 3 || n < 0) return 0; if ((n === 2 || n === 6) && nav(x + nx * (r + 1.2) * s, z + nz * (r + 1.2) * s) === n) return (r + 1.2) * s; } return 0; }; o = look(this.side) || look(-this.side); }
    this.memo.set(key, o); return o;
  }
  set(rest, t, { nav = null, mode = 'foot', x = 0, z = 0, low = false } = {}) {
    const m = this.m; if (!rest || rest.length < 2) { m.visible = false; return; } m.visible = true; const { M, q, y, T } = this, STEP = mode === 'foot' ? 2.7 : 4.2, pos = new T.Vector3(), one = new T.Vector3(1, 1, 1).multiplyScalar(mode === 'foot' ? 1 : 1.35), L = []; let need = 1.2 + (t * 1.6) % STEP, at = 0;
    if (nav && t - (this.st || 0) > 0.5) { this.st = t; const [ax, az] = rest[0]; for (let i = 1; i < rest.length; i++) { const dx = rest[i][0] - ax, dz = rest[i][1] - az, l = Math.hypot(dx, dz); if (l < 3) continue; const s = ((x - ax) * -dz + (z - az) * dx) / l; if (Math.abs(s) > 2.2) this.side = s > 0 ? 1 : -1; break; } }
    for (let i = 1; i < rest.length && L.length < 40; i++) { const [ax, az] = rest[i - 1], [bx, bz] = rest[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; const ux = (bx - ax) / l, uz = (bz - az) / l; while (need <= at + l && L.length < 40) { const f = need - at; let px = ax + ux * f, pz = az + uz * f; if (mode === 'car') { const F = f / l, A = rest[i - 1], B = rest[i], mx = A[3] + (B[3] - A[3]) * F, mz = A[4] + (B[4] - A[4]) * F; if (nav && A.length > 3 && B.length > 3) { const key = `c${Math.round(px)}.${Math.round(pz)}.${Math.round(ux * 2)}`; let b = this.memo.get(key); if (b === undefined) { b = 0; for (const t of [0, 0.35, 0.65]) if (nav(px + (mx - px) * t, pz + (mz - pz) * t) === 1) { b = t; break; } if (this.memo.size > 900) this.memo.clear(); this.memo.set(key, b); } px += (mx - px) * b; pz += (mz - pz) * b; } L.push([px, pz, -uz, ux, 0]); need += STEP; continue; } const gx = Math.round((px + ux * 0) * 1), gz = Math.round(pz), o = nav ? this.beside(nav, gx, gz, -uz, ux, rest.k?.[i] || 0, mode) : 0; L.push([px, pz, -uz, ux, o]); need += STEP; } at += l; }
    // the step from the middle to the pavement goes slowly, so the arrows make a line and not a zigzag
    const S = L.map((_, i) => { let a = 0, n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(L.length - 1, i + 2); j++) if (L[j][2] * L[i][2] + L[j][3] * L[i][3] > 0.8) { a += L[j][4]; n++; } return a / n; }), W = L.map((p, i) => [p[0] + p[2] * S[i], p[1] + p[3] * S[i]]); let n = 0;
    W.forEach((p, i) => { const a = W[Math.max(0, i - 1)], b = W[Math.min(W.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1]; if (Math.hypot(dx, dz) < 0.05) return; q.setFromAxisAngle(y, -Math.atan2(dz, dx)); low = mode === 'car' && Dips.level(low, p[0], p[1]); m.setMatrixAt(n++, M.compose(pos.set(p[0], low ? Dips.y(true, p[0], p[1]) + 0.07 : nav && nav(p[0], p[1]) === 1 ? 0.07 : 0.17, p[1]), q, one)); }); m.count = n; m.instanceMatrix.needsUpdate = true;
  }
}
