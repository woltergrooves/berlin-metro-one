// Berlin Life — CityRoute (Dec 2026; 23 Dec: over the real streets): the way through the open city, on foot, by bike or by car, at any distance.
// The searching happens in RouteWorker.js over the network of streets and paths from OpenStreetMap (public/assets/city/w). Result: points [x, z]
// along the streets, exactly to the point you asked for; P.k[n] = what kind of piece ends at point n (bits: tools/city/build_ways.py).
const base = new URL('/assets/city/w/', location.href).href, wait = new Map(); let worker = null, no = 0;
export async function route(ax, az, bx, bz, mode = 'foot') {
  if (!worker) { worker = new Worker(new URL('./RouteWorker.js', import.meta.url), { type: 'module' }); worker.onmessage = ({ data }) => { wait.get(data.id)?.(data); wait.delete(data.id); }; worker.onerror = e => { console.error('[City] way', e.message); for (const f of wait.values()) f({ P: null }); wait.clear(); worker = null; }; }
  const id = ++no, r = await new Promise(ok => { wait.set(id, ok); worker.postMessage({ id, base, ax, az, bx, bz, mode }); setTimeout(() => { if (wait.delete(id)) ok({ P: null }); }, 25000); }); if (!r.P) return null;
  const P = []; for (let i = 0; i < r.P.length; i += 2) P.push([r.P[i], r.P[i + 1]]); P.k = r.K; return P;
}
/** Where on the way you are: distance to it, how far is left, and the point a little ahead. from = the piece you were on (you go forwards, also where the way passes the same corner twice). */
export function follow(P, x, z, ahead = 22, from = 1) {
  let bd = 1e9, bi = 1, bt = 0; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t) + (i < from ? 6 : i > from + 40 ? 8 : 0); if (d < bd - 0.3) { bd = d; bi = i; bt = t; } }
  const rest = [], k = [0]; let cx = P[bi - 1][0] + (P[bi][0] - P[bi - 1][0]) * bt, cz = P[bi - 1][1] + (P[bi][1] - P[bi - 1][1]) * bt, left = 0, aim = null; const off = Math.hypot(cx - x, cz - z); rest.push([cx, cz]); for (let i = bi; i < P.length; i++) { const l = Math.hypot(P[i][0] - cx, P[i][1] - cz); if (!aim && left + l >= ahead) { const f = (ahead - left) / l; aim = [cx + (P[i][0] - cx) * f, cz + (P[i][1] - cz) * f]; } left += l; [cx, cz] = P[i]; rest.push(P[i]); k.push(P.k?.[i] ?? 0); } rest.k = k; return { off, left, aim: aim || P.at(-1), rest, i: bi };
}
/** Blue arrows on the ground along the next 90 metres of the way: on the pavement when you walk, in the right-hand lane when you ride. */
export class Trail {
  constructor(THREE, group) {
    const s = new THREE.Shape(); [[0.62, 0], [-0.1, 0.55], [-0.5, 0.55], [0.14, 0], [-0.5, -0.55], [-0.1, -0.55]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: '#2f7bff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); this.m = new THREE.InstancedMesh(g, mat, 40); Object.assign(this.m, { name: 'City_Trail', count: 0, frustumCulled: false, renderOrder: 520 }); group.add(this.m); this.T = THREE; this.q = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.y = new THREE.Vector3(0, 1, 0); this.side = 1; this.memo = new Map();
  }
  /** How far beside the middle of the street you should be here. nav(x, z): 1 road, 2 pavement, 6 path, 3 house. */
  beside(nav, x, z, nx, nz, k, mode) {
    const key = `${mode}${Math.round(x)}.${Math.round(z)}.${Math.round(nx * 4)}.${Math.round(nz * 4)}${mode === 'foot' ? this.side : ''}`, m = this.memo.get(key); if (m !== undefined) return m; if (this.memo.size > 900) this.memo.clear(); let o = 0;
    if (mode !== 'foot') { if (nav(x, z) === 1 && k & 6 && (k & 6) === 6) { let r = 0; while (r < 9 && nav(x + nx * (r + 0.6), z + nz * (r + 0.6)) === 1) r += 0.6; o = Math.max(0, Math.min(3.4, r * 0.5)); } }
    else if (k & 16 && nav(x, z) === 1) { const look = s => { for (let r = 1; r < 24; r += 0.7) { const n = nav(x + nx * r * s, z + nz * r * s); if (n === 3 || n < 0) return 0; if ((n === 2 || n === 6) && nav(x + nx * (r + 1.2) * s, z + nz * (r + 1.2) * s) === n) return (r + 1.2) * s; } return 0; }; o = look(this.side) || look(-this.side); }
    this.memo.set(key, o); return o;
  }
  set(rest, t, { nav = null, mode = 'foot', x = 0, z = 0 } = {}) {
    const m = this.m; if (!rest || rest.length < 2) { m.visible = false; return; } m.visible = true; const { M, q, y, T } = this, STEP = mode === 'foot' ? 2.7 : 4.2, pos = new T.Vector3(), one = new T.Vector3(1, 1, 1).multiplyScalar(mode === 'foot' ? 1 : 1.35), L = []; let need = 1.2 + (t * 1.6) % STEP, at = 0;
    if (nav && t - (this.st || 0) > 0.5) { this.st = t; const [ax, az] = rest[0]; for (let i = 1; i < rest.length; i++) { const dx = rest[i][0] - ax, dz = rest[i][1] - az, l = Math.hypot(dx, dz); if (l < 3) continue; const s = ((x - ax) * -dz + (z - az) * dx) / l; if (Math.abs(s) > 2.2) this.side = s > 0 ? 1 : -1; break; } }
    for (let i = 1; i < rest.length && L.length < 40; i++) { const [ax, az] = rest[i - 1], [bx, bz] = rest[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; const ux = (bx - ax) / l, uz = (bz - az) / l; while (need <= at + l && L.length < 40) { const f = need - at, px = ax + ux * f, pz = az + uz * f, gx = Math.round((px + ux * 0) * 1), gz = Math.round(pz), o = nav ? this.beside(nav, gx, gz, -uz, ux, rest.k?.[i] || 0, mode) : 0; L.push([px, pz, -uz, ux, o]); need += STEP; } at += l; }
    // the step from the middle to the pavement goes slowly, so the arrows make a line and not a zigzag
    const S = L.map((_, i) => { let a = 0, n = 0; for (let j = Math.max(0, i - 2); j <= Math.min(L.length - 1, i + 2); j++) if (L[j][2] * L[i][2] + L[j][3] * L[i][3] > 0.8) { a += L[j][4]; n++; } return a / n; }), W = L.map((p, i) => [p[0] + p[2] * S[i], p[1] + p[3] * S[i]]); let n = 0;
    W.forEach((p, i) => { const a = W[Math.max(0, i - 1)], b = W[Math.min(W.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1]; if (Math.hypot(dx, dz) < 0.05) return; q.setFromAxisAngle(y, -Math.atan2(dz, dx)); m.setMatrixAt(n++, M.compose(pos.set(p[0], nav && nav(p[0], p[1]) === 1 ? 0.07 : 0.17, p[1]), q, one)); }); m.count = n; m.instanceMatrix.needsUpdate = true;
  }
}
