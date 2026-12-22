// Berlin Life — Vehicles (22 Dec 2026): cars, vans, taxis and yellow double-deckers, built in code (no downloads, no brands).
// Bodies are lofted from a side profile with a tapered cabin; one instanced mesh per type, body colour per instance.
import * as THREE from 'three';

const lerp = (a, b, t) => a + (b - a) * t, C = c => new THREE.Color(c);
const at = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i], t = (x - a[0]) / (b[0] - a[0] || 1); return lerp(a[1], b[1], t * t * (3 - 2 * t) * 0.55 + t * 0.45); } return pts.at(-1)[1]; };
// x = forward. top = roof/bonnet line, belt = bottom of the side windows, glass = [rear, front] of the cabin at the belt.
const TYPES = {
  hatch: { L: 4.1, W: 1.76, top: [[-2.05, 0.95], [-1.95, 1.05], [-1.5, 1.38], [-0.9, 1.47], [0.1, 1.46], [0.5, 1.36], [1.15, 0.98], [1.75, 0.86], [2.0, 0.72], [2.05, 0.6]], belt: 0.93, cabin: [-1.8, 1.12], wheels: [-1.27, 1.27], r: 0.32 },
  sedan: { L: 4.7, W: 1.82, top: [[-2.35, 0.9], [-2.25, 1.0], [-1.65, 1.04], [-0.95, 1.36], [-0.3, 1.44], [0.35, 1.41], [1.2, 0.97], [2.0, 0.84], [2.28, 0.72], [2.35, 0.58]], belt: 0.93, cabin: [-1.6, 1.18], wheels: [-1.4, 1.42], r: 0.33 },
  van:   { L: 5.3, W: 1.98, top: [[-2.65, 1.94], [-2.55, 2.0], [0, 2.02], [1.2, 1.98], [1.5, 1.86], [2.1, 1.2], [2.5, 1.0], [2.65, 0.75]], belt: 1.12, cabin: [0.55, 2.05], wheels: [-1.55, 1.75], r: 0.35 },
};
function loft(T) {
  const P = [], Cc = [], G = [], hw = T.W / 2, n = 44, prof = [];
  const WHITE = C('#ffffff'), GLASS = C('#10161c'), DARK = C('#15171a'), LIP = C('#2a2d31');
  for (let i = 0; i <= n; i++) {
    const x = lerp(-T.L / 2, T.L / 2, i / n), e = Math.min(1, (T.L / 2 - Math.abs(x)) / 0.55), w = hw * (0.8 + 0.2 * Math.sqrt(Math.max(0, 1 - (1 - e) ** 2))), top = at(T.top, x), belt = Math.min(T.belt, top - 0.02), cab = top - belt > 0.12;
    const roofW = cab ? lerp(w, w * 0.74, Math.min(1, (top - belt) / 0.5)) : w * 0.9, sill = 0.2 + (1 - e) * 0.14;
    prof.push({ x, cab, top, ring: [[0, sill], [w * 0.9, sill], [w * 0.985, sill + 0.14], [w, belt * 0.72], [w * 0.975, belt], [cab ? lerp(w * 0.965, roofW, 0.12) : w * 0.95, belt + (top - belt) * 0.1], [cab ? roofW * 1.02 : w * 0.9, top - (cab ? 0.075 : 0.012)], [roofW * 0.86, top - 0.008], [0, top + 0.018]] });
  }
  const quad = (a, b, c, d, col) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (let k = 0; k < 6; k++) Cc.push(col.r, col.g, col.b); };
  for (let i = 0; i < n; i++) for (const s of [1, -1]) for (let k = 0; k < 8; k++) {
    const A = prof[i], B = prof[i + 1], v = (p, j) => [p.x, p.ring[j][1], p.ring[j][0] * s], x = (A.x + B.x) / 2, slope = Math.abs(B.top - A.top) / (B.x - A.x);
    const inCab = x > T.cabin[0] && x < T.cabin[1] && A.cab && B.cab, pillar = [T.cabin[0] + 0.12, (T.cabin[0] + T.cabin[1]) / 2 - 0.05, T.cabin[1] - 0.12].some(q => Math.abs(x - q) < 0.055);
    let col = WHITE; if (k === 0) col = DARK; else if (k === 1) col = LIP; else if (k === 5 && inCab && !pillar) col = GLASS; else if (k >= 6 && slope > 0.42 && A.cab && B.cab && (x > 0 || T !== TYPES.van)) col = GLASS;
    const q = [v(A, k), v(B, k), v(B, k + 1), v(A, k + 1)]; s > 0 ? quad(q[0], q[1], q[2], q[3], col) : quad(q[1], q[0], q[3], q[2], col);
  }
  for (const [p, s] of [[prof[0], -1], [prof[n], 1]]) for (let k = 0; k < 8; k++) for (const z of [1, -1]) { const a = [p.x, p.ring[k][1], p.ring[k][0] * z], b = [p.x, p.ring[k + 1][1], p.ring[k + 1][0] * z], c = [p.x, p.ring[k + 1][1], 0], d = [p.x, p.ring[k][1], 0]; s * z > 0 ? quad(d, c, b, a, k < 2 ? LIP : WHITE) : quad(a, b, c, d, k < 2 ? LIP : WHITE); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); smooth(g);
  // Wheels, arches, plates, lights (lights in their own list so they can glow).
  const parts = [g]; const add = (geo, col) => { const q = geo.index ? geo.toNonIndexed() : geo; q.deleteAttribute('uv'); const a = new Float32Array(q.attributes.position.count * 3), c = C(col); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); parts.push(q); };
  for (const x of T.wheels) for (const s of [1, -1]) {
    add(new THREE.CircleGeometry(T.r * 1.2, 18).rotateY(s > 0 ? 0 : Math.PI).translate(x, T.r + 0.02, s * (hw + 0.004)), '#0b0c0e');
    add(new THREE.CylinderGeometry(T.r, T.r, 0.2, 18).rotateX(Math.PI / 2).translate(x, T.r, s * (hw - 0.085)), '#17181a');
    add(new THREE.CylinderGeometry(T.r * 0.64, T.r * 0.6, 0.03, 10).rotateX(Math.PI / 2 * s).translate(x, T.r, s * (hw + 0.018)), '#8f959b');
    for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.05, T.r * 0.55, 0.012).translate(0, T.r * 0.3, 0).rotateZ(i * 1.2566).translate(x, T.r, s * (hw + 0.036)), '#5d6268');
  }
  add(new THREE.BoxGeometry(0.02, 0.1, 0.5).translate(T.L / 2 + 0.01, 0.42, 0), '#e8e8e4'); add(new THREE.BoxGeometry(0.02, 0.1, 0.5).translate(-T.L / 2 - 0.01, 0.6, 0), '#e8e8e4');
  for (const s of [1, -1]) add(new THREE.BoxGeometry(0.16, 0.11, 0.1).translate(T.cabin[1] - 0.12, T.belt + 0.09, s * (hw + 0.05)), '#1b1d20');
  return { body: mergeAll(parts), lights: lights(T.L, hw, 0.66, T === TYPES.van ? 1.0 : 0.8) };
}
function lights(L, hw, yf, yr) {
  const g = []; for (const s of [1, -1]) { g.push(tint(new THREE.BoxGeometry(0.06, 0.13, 0.34).translate(L / 2 - 0.05, yf, s * (hw - 0.3)), '#fff6e2')); g.push(tint(new THREE.BoxGeometry(0.06, 0.2, 0.2).translate(-L / 2 + 0.03, yr, s * (hw - 0.2)), '#d81f16')); } return mergeAll(g);
}
function tint(geo, col) { const q = geo.toNonIndexed(); q.deleteAttribute('uv'); const c = C(col), a = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; }
function mergeAll(gs) { const o = { position: [], normal: [], color: [] }; for (const g of gs) { for (const k in o) { const a = g.attributes[k].array; for (let i = 0; i < a.length; i++) o[k].push(a[i]); } g.dispose(); } const r = new THREE.BufferGeometry(); for (const k in o) r.setAttribute(k, new THREE.Float32BufferAttribute(o[k], 3)); r.computeBoundingSphere(); return r; }
/** Smooth normals over shared positions, but keep creases sharper than ~50°. */
function smooth(g) {
  const p = g.attributes.position, n = p.count, F = [], map = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), N = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); F.push(b.clone().cross(c)); }
  const key = i => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < n; i++) { const k = key(i); if (!map.has(k)) map.set(k, []); map.get(k).push((i / 3) | 0); }
  for (let i = 0; i < n; i++) { const f = F[(i / 3) | 0], fl = f.length() || 1; a.set(0, 0, 0); for (const j of map.get(key(i))) { const q = F[j]; if (q.dot(f) > 0.62 * fl * (q.length() || 1)) a.add(q); } if (!a.lengthSq()) a.copy(f); a.normalize(); N[i * 3] = a.x; N[i * 3 + 1] = a.y; N[i * 3 + 2] = a.z; }
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
}
function bus() {
  const L = 13.7, W = 2.55, g = [], box = (sx, sy, sz, x, y, z, c) => g.push(tint(new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z), c)), Y = '#f0c419', D = '#12171c';
  box(L, 3.62, W, 0, 2.2, 0, Y); box(L - 0.5, 0.12, W - 0.3, 0, 4.03, 0, '#d9b016'); box(L, 0.25, W + 0.01, 0, 0.5, 0, '#2b2e32');
  for (const s of [1, -1]) { box(L - 0.9, 0.98, 0.02, 0.05, 1.72, s * (W / 2 + 0.005), D); box(L - 0.5, 0.86, 0.02, 0.0, 3.22, s * (W / 2 + 0.005), D); for (let x = -5.6; x <= 5.7; x += 1.6) { box(0.07, 0.98, 0.03, x, 1.72, s * (W / 2 + 0.008), '#c9a315'); box(0.07, 0.86, 0.03, x, 3.22, s * (W / 2 + 0.008), '#c9a315'); } }
  for (const x of [5.6, 0.6, -3.6]) { box(1.25, 2.1, 0.03, x, 1.4, W / 2 + 0.012, '#1a2026'); box(0.05, 2.1, 0.035, x, 1.4, W / 2 + 0.014, '#8c9298'); }   // doors on the kerb side
  box(0.03, 1.5, W - 0.24, L / 2 + 0.01, 1.75, 0, D); box(0.03, 0.95, W - 0.24, L / 2 + 0.01, 3.2, 0, D); box(0.035, 0.32, 1.7, L / 2 + 0.02, 2.62, 0, '#ff9d1c'); box(0.03, 0.8, W - 0.5, -L / 2 - 0.01, 3.2, 0, D);
  for (const x of [-4.1, 4.0]) for (const s of [1, -1]) { g.push(tint(new THREE.CylinderGeometry(0.48, 0.48, 0.3, 20).rotateX(Math.PI / 2).translate(x, 0.48, s * (W / 2 - 0.12)), '#16171a')); g.push(tint(new THREE.CylinderGeometry(0.26, 0.26, 0.32, 14).rotateX(Math.PI / 2).translate(x, 0.48, s * (W / 2 - 0.11)), '#8f959b')); }
  return { body: mergeAll(g), lights: lights(L, W / 2, 0.8, 1.0) };
}
const COLORS = ['#c9ccce', '#1c1e22', '#5b6167', '#e6e6e2', '#22334f', '#6d1f22', '#8a8f86', '#2f4a3a', '#b9b4a6', '#3b3f45'];
export class Fleet {
  constructor(group, counts) {
    this.sets = {}; this.geos = []; this.mats = [];
    const paint = new THREE.MeshStandardMaterial({ name: 'Vehicle', vertexColors: true, roughness: 0.32, metalness: 0.25, envMapIntensity: 1.3 }), glow = new THREE.MeshBasicMaterial({ name: 'VehicleLights', vertexColors: true, toneMapped: false });
    paint.userData.outdoor = true; this.mats.push(paint, glow); this.glow = glow;
    for (const [type, n] of Object.entries(counts)) {
      if (!n) continue; const g = type === 'bus' ? bus() : loft(TYPES[type]), body = new THREE.InstancedMesh(g.body, paint, n), light = new THREE.InstancedMesh(g.lights, glow, n);
      body.name = 'Vehicles_' + type; light.name = 'VehicleLights_' + type; for (const m of [body, light]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(m); }
      body.castShadow = false; body.receiveShadow = true; this.geos.push(g.body, g.lights); this.sets[type] = { body, light, n: 0, max: n };
      const w = C('#ffffff'); for (let i = 0; i < n; i++) body.setColorAt(i, w);
    }
    this.shadow = null; this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1); this._y = new THREE.Vector3(0, 1, 0);
  }
  /** Reserve one vehicle; returns a handle for place(). */
  add(type, color = null, i = 0) { const s = this.sets[type]; if (!s || s.n >= s.max) return null; const k = s.n++; if (type !== 'bus') { s.body.setColorAt(k, C(color || COLORS[i % COLORS.length])); s.body.instanceColor.needsUpdate = true; } return { type, k, len: type === 'bus' ? 13.7 : TYPES[type].L }; }
  place(h, x, y, z, yaw) { const s = this.sets[h.type]; this._m.compose(this._p.set(x, y, z), this._q.setFromAxisAngle(this._y, -yaw), this._s); s.body.setMatrixAt(h.k, this._m); s.light.setMatrixAt(h.k, this._m); s.body.instanceMatrix.needsUpdate = s.light.instanceMatrix.needsUpdate = true; }
  done() { for (const s of Object.values(this.sets)) { s.body.count = s.light.count = s.n; } }
  night(n) { this.glow.color.setScalar(0.55 + 0.75 * n); }
}
