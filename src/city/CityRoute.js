// Berlin Life — CityRoute (Dec 2026): the way on foot through the open city. Reads the walking pictures of the map (assets/city/m/r*.webp,
// 4 m per pixel: 0 no · 80 yard or grass · 160 path · 240 street) and searches with A*. Result: a list of points [x, z] along the streets.
const base = new URL('/assets/city/m/', location.href).href, C = 4, KM = 4000, S = KM / C, SQ = Math.SQRT2;
const grids = new Map();
async function grid(i, j) {
  const k = `${i}_${j}`; if (grids.has(k)) return grids.get(k);
  const p = new Promise(ok => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, S, S).data, a = new Uint8Array(S * S); for (let q = 0; q < a.length; q++) a[q] = Math.round(d[q * 4] / 80); c.width = 0; ok(a); }; im.onerror = () => ok(null); im.src = `${base}r${k}.webp`; });
  grids.set(k, p); if (grids.size > 9) grids.delete(grids.keys().next().value); return p;
}
export async function route(ax, az, bx, bz) {
  const len = Math.hypot(bx - ax, bz - az); if (len > 6000) return null;
  const M = 260 + len * 0.18, x0 = Math.floor((Math.min(ax, bx) - M) / C), z0 = Math.floor((Math.min(az, bz) - M) / C), W = Math.ceil((Math.max(ax, bx) + M) / C) - x0, H = Math.ceil((Math.max(az, bz) + M) / C) - z0, G = new Uint8Array(W * H);
  const I = v => Math.floor(v / S), jobs = []; for (let i = I(x0); i <= I(x0 + W); i++) for (let j = I(z0); j <= I(z0 + H); j++) jobs.push(grid(i, j).then(g => { if (!g) return; for (let z = Math.max(z0, j * S); z < Math.min(z0 + H, j * S + S); z++) { const a = Math.max(x0, i * S), b = Math.min(x0 + W, i * S + S); if (b > a) G.set(g.subarray((z - j * S) * S + a - i * S, (z - j * S) * S + b - i * S), (z - z0) * W + a - x0); } })); await Promise.all(jobs);
  const snap = (x, z) => { const cx = Math.floor(x / C) - x0, cz = Math.floor(z / C) - z0; let b = -1, bd = 1e9; for (let r = 0; r < 16 && b < 0; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const u = cx + i, v = cz + j; if (u < 1 || v < 1 || u >= W - 1 || v >= H - 1 || G[v * W + u] < (r < 5 ? 1 : 2)) continue; const d = i * i + j * j; if (d < bd) { bd = d; b = v * W + u; } } return b; };
  const s = snap(ax, az), e = snap(bx, bz); if (s < 0 || e < 0) return null;
  const COST = [0, 2.6, 1.12, 1], g = new Float32Array(W * H).fill(1e9), from = new Int32Array(W * H).fill(-1), done = new Uint8Array(W * H), ex = e % W, ez = e / W | 0, h = n => { const a = Math.abs(n % W - ex), b = Math.abs((n / W | 0) - ez); return Math.max(a, b) + (SQ - 1) * Math.min(a, b); };
  let Q = new Int32Array(4096), F = new Float32Array(4096), n = 0; const push = (v, f) => { if (n >= Q.length) { const q = new Int32Array(n * 2), r = new Float32Array(n * 2); q.set(Q); r.set(F); Q = q; F = r; } let i = n++; while (i > 0) { const p = (i - 1) >> 1; if (F[p] <= f) break; Q[i] = Q[p]; F[i] = F[p]; i = p; } Q[i] = v; F[i] = f; }, pop = () => { const r = Q[0], v = Q[--n], f = F[n]; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && F[c + 1] < F[c]) c++; if (F[c] >= f) break; Q[i] = Q[c]; F[i] = F[c]; i = c; } Q[i] = v; F[i] = f; return r; };
  g[s] = 0; push(s, h(s)); const D = [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]; let steps = 0;
  while (n) {
    const c = pop(); if (done[c]) continue; if (c === e) break; done[c] = 1; if ((++steps & 65535) === 0) await new Promise(q => setTimeout(q, 0)); const cx = c % W; if (cx < 1 || cx >= W - 1 || c < W || c >= W * (H - 1)) continue;
    for (let q = 0; q < 8; q++) { const t = c + D[q]; if (!G[t] || done[t]) continue; if (q > 3 && (!G[c + (D[q] > 0 ? W : -W)] || !G[c + (q === 4 || q === 6 ? 1 : -1)])) continue; const v = g[c] + COST[G[t]] * (q > 3 ? SQ : 1); if (v < g[t]) { g[t] = v; from[t] = c; push(t, v + h(t)); } }
  }
  if (from[e] < 0 && e !== s) return null; const P = []; for (let c = e; c >= 0; c = from[c]) P.push(c); P.reverse();
  // pull the string tight, but only over ground that is as good as the way itself
  const see = (a, b) => { const x1 = a % W, z1 = a / W | 0, x2 = b % W, z2 = b / W | 0, m = Math.max(Math.abs(x2 - x1), Math.abs(z2 - z1)) * 2 || 1; for (let i = 0; i <= m; i++) if (G[Math.round(z1 + (z2 - z1) * i / m) * W + Math.round(x1 + (x2 - x1) * i / m)] < 2) return false; return true; };
  const at = c => [(c % W + x0 + 0.5) * C, ((c / W | 0) + z0 + 0.5) * C], out = [[ax, az]]; let i = 0; while (i < P.length - 1) { let j = Math.min(P.length - 1, i + 45); while (j > i + 1 && !see(P[i], P[j])) j = j - i > 12 ? j - 4 : j - 1; out.push(at(P[j])); i = j; } out.push([bx, bz]);
  if (out.length > 2 && Math.hypot(out[1][0] - ax, out[1][1] - az) < 6) out.splice(1, 1); return out;
}
/** Where on the way you are: distance to it, how far is left, and the point a little ahead. */
export function follow(P, x, z, ahead = 22) {
  let bd = 1e9, bi = 0, bt = 0; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < bd - 0.5) { bd = d; bi = i; bt = t; } }
  const rest = []; let cx = P[bi - 1][0] + (P[bi][0] - P[bi - 1][0]) * bt, cz = P[bi - 1][1] + (P[bi][1] - P[bi - 1][1]) * bt, left = 0, aim = null; rest.push([cx, cz]); for (let i = bi; i < P.length; i++) { const l = Math.hypot(P[i][0] - cx, P[i][1] - cz); if (!aim && left + l >= ahead) { const f = (ahead - left) / l; aim = [cx + (P[i][0] - cx) * f, cz + (P[i][1] - cz) * f]; } left += l; [cx, cz] = P[i]; rest.push(P[i]); } return { off: bd, left, aim: aim || P.at(-1), rest };
}
/** Blue arrows on the ground along the next 70 metres of the way. */
export class Trail {
  constructor(THREE, group) {
    const s = new THREE.Shape(); [[0.62, 0], [-0.1, 0.55], [-0.5, 0.55], [0.14, 0], [-0.5, -0.55], [-0.1, -0.55]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: '#2f7bff', transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }); this.m = new THREE.InstancedMesh(g, mat, 26); Object.assign(this.m, { name: 'City_Trail', count: 0, frustumCulled: false, renderOrder: 520 }); group.add(this.m); this.T = THREE; this.q = new THREE.Quaternion(); this.M = new THREE.Matrix4(); this.y = new THREE.Vector3(0, 1, 0);
  }
  set(rest, t) {
    const m = this.m; if (!rest || rest.length < 2) { m.visible = false; return; } m.visible = true; const { M, q, y, T } = this, STEP = 2.7, pos = new T.Vector3(), one = new T.Vector3(1, 1, 1); let n = 0, need = 3.2 + (t * 1.6) % STEP, at = 0;
    for (let i = 1; i < rest.length && n < 26; i++) { const [ax, az] = rest[i - 1], [bx, bz] = rest[i], l = Math.hypot(bx - ax, bz - az); if (l < 0.01) continue; q.setFromAxisAngle(y, -Math.atan2(bz - az, bx - ax)); while (need <= at + l && n < 26) { const f = (need - at) / l; m.setMatrixAt(n++, M.compose(pos.set(ax + (bx - ax) * f, 0.16, az + (bz - az) * f), q, one)); need += STEP; } at += l; } m.count = n; m.instanceMatrix.needsUpdate = true;
  }
}
