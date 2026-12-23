// Berlin Life — Prenzlauer Berg/brick: what the brewery, the churches and the water tower are made of. Bricks are worked out in the shader (no picture),
// walls follow the surveyed outline, windows are one shape drawn many times.
//   const w = new Works(); w.hall(outline, height, { … }); w.into(group)
import { Build, M, THREE } from '../kit.js';

const N = { value: 0 }, cache = {};
/** round = a tower whose middle is the middle of its mesh: the courses run round it. lit = floodlights at night. */
export function brick(round = false, lit = false) {
  const k = `pb-brick-${+round}${+lit}`; if (cache[k]) return cache[k]; const m = new THREE.MeshStandardMaterial({ name: 'District_Brick', vertexColors: true, roughness: 0.9 }); m.userData.outdoor = m.userData.shared = true;
  m.onBeforeCompile = s => {
    s.uniforms.pbN = N; s.vertexShader = 'varying vec3 bP, bN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbP = position; bN = normal;');
    s.fragmentShader = 'varying vec3 bP, bN; uniform float pbN;\nfloat bh(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(bN); if (abs(n.y) < .6) { float u = ${round ? 'atan(bP.z, bP.x) * floor(length(bP.xz) * 2. + .5) * .5' : 'dot(bP.xz, normalize(vec2(-n.z, n.x) + 1e-5))'}, v = bP.y / .077, r = floor(v); u = u / .25 + .5 * mod(r, 2.) + 200.;
        float fu = fwidth(u), fv = fwidth(v), near = 1. - smoothstep(.35, .9, max(fv, fu * .6)); vec2 f = vec2(fract(u), fract(v)); float j = min(smoothstep(.0, .05 + fu, min(f.x, 1. - f.x)), smoothstep(.0, .13 + fv, min(f.y, 1. - f.y)));
        float c = bh(vec2(floor(u), r)); diffuseColor.rgb *= mix(1., mix(.72, 1., j) * (.84 + .3 * c), near); float big = bh(floor(vec2(u * .17, v * .035))); diffuseColor.rgb *= .95 + .1 * big; diffuseColor.rgb *= .9 + .1 * smoothstep(0., 2.5, bP.y); } }`);
  };
  if (lit) { const own = m.onBeforeCompile; m.onBeforeCompile = s => { own(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vec3(1., .78, .5) * pbN * (1. - abs(normalize(bN).y)) * mix(.62, .12, smoothstep(0., 40., bP.y));'); }; }
  m.customProgramCacheKey = () => k; return (cache[k] = m);
}
export const setNight = n => { N.value = n; };

/** A round-arched shape w wide, h high, foot at y = 0. point = pointed instead of round. */
export const archShape = (w, h, point = false) => { const r = w / 2, q = new THREE.Shape(); q.moveTo(-r, 0); q.lineTo(r, 0); q.lineTo(r, h - (point ? w * 0.87 : r)); if (point) { q.quadraticCurveTo(r, h - w * 0.32, 0, h); q.quadraticCurveTo(-r, h - w * 0.32, -r, h - w * 0.87); } else q.absarc(0, h - r, r, 0, Math.PI, false); q.lineTo(-r, 0); return q; };
/** The shape around it: b = how wide the brick edge is. */
const ringShape = (w, h, b, point) => { const o = archShape(w + b * 2, h + b, point); o.holes.push(archShape(w, h, point)); return o; };
const geo = {};
/** One window: brick arch, bars, sill. kind: 'arch' (industry), 'house' (straight), 'church' (tall). Few triangles: there are hundreds, and bars are only flat strips. */
function windowGeo(kind, wall, edge, frame) {
  const id = kind + wall + edge + frame; if (geo[id]) return geo[id].clone(); const k = new Build(), W = kind === 'church' ? 1 : 1.3, H = kind === 'church' ? 4.6 : 2.5, bar = (col, w, h, x, y, z) => k.add(new THREE.PlaneGeometry(w, h), col, x, y + h / 2, z), front = g => { const q = g.toNonIndexed ? (g.index ? g.toNonIndexed() : g) : g, p = q.attributes.position, n = q.attributes.normal, P = [], N = []; for (let i = 0; i < p.count; i += 3) { if (n.getZ(i) < -0.5) continue; for (let e = i; e < i + 3; e++) { P.push(p.getX(e), p.getY(e), p.getZ(e)); N.push(n.getX(e), n.getY(e), n.getZ(e)); } } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return o; };
  if (kind === 'house') { k.add(front(new THREE.BoxGeometry(W + 0.36, 0.24, 0.12)), edge, 0, H + 0.12, 0.04).add(front(new THREE.BoxGeometry(W + 0.36, 0.14, 0.2)), edge, 0, -0.07, 0.06); for (const s of [-1, 1]) { bar(frame, 0.09, H, s * (W / 2 - 0.045), 0, 0.06); k.add(front(new THREE.BoxGeometry(0.16, H, 0.07)), edge, s * (W / 2 + 0.08), H / 2, 0.03); } bar(frame, W, 0.09, 0, 0, 0.06); bar(frame, W, 0.09, 0, H - 0.09, 0.06); bar(frame, 0.09, H, 0, 0, 0.065); bar(frame, W, 0.08, 0, H * 0.66, 0.065); }
  else { k.add(front(new THREE.ExtrudeGeometry(ringShape(W, H, kind === 'church' ? 0.17 : 0.24, false), { depth: 0.1, bevelEnabled: false, curveSegments: 5 })), edge, 0, 0, 0); k.add(front(new THREE.BoxGeometry(W + 0.4, 0.13, 0.22)), edge, 0, -0.065, 0.06); const n = kind === 'church' ? 1 : 3; for (let i = 1; i <= n; i++) bar(frame, 0.055, H - (n === 1 || i === 2 ? 0.06 : 0.26), -W / 2 + i * W / (n + 1), 0, 0.055); for (let y = 0.5; y < H - 0.3; y += kind === 'church' ? 0.75 : 0.62) bar(frame, W - 0.02, 0.05, 0, y, 0.055); bar(frame, 0.06, H - W / 2, -W / 2 + 0.03, 0, 0.055); bar(frame, 0.06, H - W / 2, W / 2 - 0.03, 0, 0.055); bar(frame, W, 0.07, 0, 0, 0.055); }
  const m = k.mesh(M.plain()); geo[id] = m.geometry; return m.geometry.clone();
}
export const WIN = { arch: [1.3, 2.5], house: [1.3, 2.5], church: [1, 4.6] };

export class Works {
  constructor({ wall = '#c9a35c', edge = '#9c4a32', frame = '#2f4038', pane = '#1f2a30', round = false, lit = false } = {}) { Object.assign(this, { wall, edge, frame, pane, round, lit, k: new Build(), p: new Build(), g: new Build(), w: {}, all: [] }); }
  /** A window: u, v on a wall at (x, y, z) that looks to yaw. */
  win(kind, x, y, z, yaw, sx = 1, sy = 1) { const [W, H] = WIN[kind], w = W * sx, h = H * sy; (this.w[kind] ||= []).push([x, y, z, yaw, sx, sy, 1]); const pane = kind === 'house' ? new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0) : new THREE.ShapeGeometry(archShape(w, h), 4); pane.rotateY(yaw).translate(x + Math.sin(yaw) * 0.02, y, z + Math.cos(yaw) * 0.02); this.g.add(pane, this.pane); return this; }
  /** Is this point inside one of the halls already known (then there is no outside wall)? */
  inside(x, z, h = 0) { return this.all.some(([P, H]) => { if (H < h) return false; let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }); }
  /**
   * A brick hall on its outline [[x, z], …]. o: floors, y0 (sill of the first row), sh (storey), bay (metres per window), kind, sx, sy, frieze, crenel, plinth, roof colour, gone(x, z) → no windows here
   */
  hall(P, H, { floors = 2, y0 = 1.3, sh = 4.2, bay = 3.4, kind = 'arch', sx = 1, sy = 1, frieze = true, crenel = false, plinth = '#6b625a', roof = '#4a4c4e', wall = this.wall, edge = this.edge, pilaster = true, min = 2.6, gone = null } = {}) {
    let A = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) A += P[j][0] * P[i][1] - P[i][0] * P[j][1]; const sgn = A > 0 ? 1 : -1, k = this.k; k.slab(wall, P, H + 1, -1); this.p.slab(roof, P, 0.12, H);
    P.forEach((a, i) => {
      const b = P[(i + 1) % P.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.4) return; const nx = sgn * dz / L, nz = -sgn * dx / L, yaw = Math.atan2(nx, nz), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, O = (u, d) => [mx + dx / L * u + nx * d, mz + dz / L * u + nz * d], hidden = h => this.inside(...O(0, 0.7), h), band = (col, y, h, d, w = L + d) => { const [x, z] = O(0, d / 2); k.box(col, w, h, d, x, y, z, yaw); };
      if (hidden(H)) return; if (!hidden(1)) band(plinth, -1, 1.75, 0.12); band(edge, H - 0.34, 0.34, 0.34); band(wall, H - 0.6, 0.26, 0.2); if (frieze && L > 1) { const n = Math.max(1, Math.round(L / 0.95)); for (let q = 0; q < n; q++) { const [x, z] = O(((q + 0.5) / n - 0.5) * L, 0.09); k.box(q % 2 ? edge : wall, 0.34, 0.5, 0.18, x, H - 1.1, z, yaw); } band(edge, H - 1.3, 0.12, 0.1); }
      if (crenel) { const n = Math.max(2, Math.round(L / 1.5)); for (let q = 0; q < n; q++) { const [x, z] = O(((q + 0.5) / n - 0.5) * L, -0.1); k.box(wall, L / n * 0.55, 0.7, 0.42, x, H, z, yaw).box(edge, L / n * 0.6, 0.12, 0.5, x, H + 0.7, z, yaw); } }
      if (L < min) return; const n = Math.max(1, Math.round((L - 0.6) / bay)), step = L / n; for (let f = 0; f < floors; f++) { const y = y0 + f * sh; if (y + WIN[kind][1] * sy > H - 1.2) break; if (f) band(edge, y - 0.62, 0.2, 0.08); for (let q = 0; q < n; q++) { const [x, z] = O(((q + 0.5) / n - 0.5) * L, 0.01); if (gone?.(x, z, f) || hidden(y + 1)) continue; this.win(kind, x, y, z, yaw, sx, sy); } }
      if (pilaster && L > 5) for (let q = 0; q <= n; q++) { const [x, z] = O((q / n - 0.5) * L * (1 - 0.5 / L), 0.08); if (!hidden(1)) k.box(wall, 0.46, H - 1.95, 0.16, x, 0.75, z, yaw); } void step;
    }); this.all.push([P, H]); return this;
  }
  into(g) {
    if (this.k.g.length) g.add(this.k.mesh(brick(this.round, this.lit))); if (this.p.g.length) g.add(this.p.mesh(M.plain())); if (this.g.g.length) g.add(this.g.mesh(M.glass(), false));
    const sets = []; for (const [kind, L] of Object.entries(this.w)) { if (L.length < 400) { sets.push([kind, L, 330]); continue; } const C = new Map(); for (const o of L) { const c = `${Math.round(o[0] / 75)},${Math.round(o[2] / 75)}`; if (!C.has(c)) C.set(c, []); C.get(c).push(o); } for (const l of C.values()) sets.push([kind, l, 170]); }   // a whole brewery: in pieces, so that only the near ones are drawn
    for (const [kind, L, far] of sets) { const m = new THREE.InstancedMesh(windowGeo(kind, this.wall, this.edge, this.frame), M.plain(), L.length), X = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); L.forEach((o, i) => m.setMatrixAt(i, X.compose(p.set(o[0], o[1], o[2]), q.setFromAxisAngle(Y, o[3]), s.set(o[4], o[5], 1)))); m.computeBoundingSphere(); m.receiveShadow = true; g.add(m); const all = L.length, at = new THREE.Vector3(); m.onBeforeRender = (r, sc, cam) => { at.copy(m.boundingSphere.center).applyMatrix4(m.matrixWorld); m.count = at.distanceTo(cam.getWorldPosition(p)) > far + m.boundingSphere.radius ? 0 : all; }; }   // far away the panes alone will do
    return g;
  }
}
