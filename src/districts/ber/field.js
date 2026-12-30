// Berlin Life — ber/field: both runways with their real paint, 6,200 lamps and the yellow lines on the concrete · aircraft at the stands · aircraft that land and take off.
//   North runway: the same machine at the same moment as seen from the field edge in Bohnsdorf (bohnsdorf/fly.js). South runway: the other way round, half a turn later: when they land in the north they take off in the south.
//   Types are real, airlines and flights are invented. From midnight to five nothing flies here, as in reality.
import { Build, M, THREE, sign, put } from '../kit.js';
import { U } from '../../city/CityMaterials.js';
import { Ambience } from '../../systems/Ambience.js';
import { plane, flight, pose, now, east, TH, AX, GAP } from '../bohnsdorf/fly.js';
import { rnd } from '../bohnsdorf/lib.js';
import { LAMPS, LINES } from './fielddata.js';
import { STANDS } from './stands.js';

const PI = Math.PI, MID = [5900, 17600];
/** Thresholds of both runways: [name there, x, z] × 2, width. */
export const RUNWAYS = [{ a: ['24R', 7672.8, 15959.1], b: ['06L', 4852, 16986.2], w: 45 }, { a: ['24L', 7429.5, 18068.5], b: ['06R', 3671.4, 19436.6], w: 60 }];
const COL = { blue: '#3f6dff', green: '#46e07a', green2: '#46ff86', white: '#fff3d6', edge: '#ffe9b8', far: '#fff6e2', red: '#ff4a38' };
let dots = null;
function lampMat() { return (dots ||= (() => { const m = new THREE.PointsMaterial({ name: 'BER_Lamps', size: 3.2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }); m.onBeforeCompile = s => { s.uniforms.night = U.night; s.vertexShader = 'varying float vFar;\n' + s.vertexShader.replace('gl_PointSize = size;', 'vFar = length(mvPosition.xyz);\ngl_PointSize = size * clamp(700. / vFar, .4, 1.);'); s.fragmentShader = 'uniform float night;\nvarying float vFar;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= (.01 + night * 1.35) * clamp(900. / vFar, .22, 1.);'); }; m.userData.outdoor = m.userData.shared = true; return m; })()); }
function field(g) {
  const k = new Build(); for (const { a, b, w } of RUNWAYS) {
    const L = Math.hypot(b[1] - a[1], b[2] - a[2]), ux = (b[1] - a[1]) / L, uz = (b[2] - a[2]) / L, yaw = -Math.atan2(uz, ux), at = (s, o) => [a[1] + ux * s - uz * o - MID[0], a[2] + uz * s + ux * o - MID[1]], bar = (s, o, l, d) => { const [x, z] = at(s, o); k.box('#e9e8e0', l, 0.02, d, x, 0.02, z, yaw); };
    for (let s = 90; s < L - 90; s += 60) bar(s, 0, 30, 0.9); for (const o of [-1, 1]) for (let s = 50; s < L; s += 100) bar(s, o * (w / 2 - 1), 100, 0.9); for (const [t, e, q] of [[a, 0, 1], [b, L, -1]]) { const n = w > 50 ? 8 : 6; for (let i = 0; i < n; i++) for (const o of [-1, 1]) bar(e + q * 21, o * (1.8 + i * 3.4), 30, 1.8); for (const o of [-1, 1]) { bar(e + q * 430, o * 11, 60, 9); for (const s of [180, 330, 630, 780]) for (let i = 0; i < (s < 300 ? 3 : s < 700 ? 2 : 1); i++) bar(e + q * s, o * (8 + i * 3.4), 22.5, 2.2); } const [x, z] = at(e + q * 62, 0), p = sign(t[0], 17, 12, { color: '#e9e8e0', night: 0, day: 0 }); p.rotation.order = 'YXZ'; p.position.set(x, 0.05, z); p.rotation.set(-PI / 2, yaw + (q > 0 ? -PI / 2 : PI / 2), 0); p.renderOrder = 2; g.add(p); }
  }
  g.add(k.mesh(M.stone(), false));
  // yellow lines: narrow strips on the ground
  const P = [], I = []; for (const l of LINES) { let x = 0, z = 0; const q = []; for (let i = 0; i < l.length; i += 2) { x += l[i]; z += l[i + 1]; q.push([x / 2 - MID[0], z / 2 - MID[1]]); } for (let i = 1; i < q.length; i++) { const [ax, az] = q[i - 1], [bx, bz] = q[i], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 40)), nx = -(bz - az) / (L || 1) * 0.16, nz = (bx - ax) / (L || 1) * 0.16; for (let j = 0; j <= m; j++) { const f = j / m, X = ax + (bx - ax) * f, Z = az + (bz - az) * f, n = P.length / 3; P.push(X + nx, 0.03, Z + nz, X - nx, 0.03, Z - nz); if (j) I.push(n - 2, n, n - 1, n, n + 1, n - 1); } } }
  const y = new THREE.BufferGeometry(); y.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); y.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); y.setIndex(I); const ym = new THREE.MeshStandardMaterial({ name: 'BER_Lines', color: '#d8a92c', roughness: 0.85, side: THREE.DoubleSide }); ym.userData.outdoor = true; const lines = new THREE.Mesh(y, ym); lines.receiveShadow = true; g.add(lines);
  const V = [], C = [], c = new THREE.Color(); for (const [kind, L] of Object.entries(LAMPS)) { let x = 0, z = 0; c.set(COL[kind]); const h = kind === 'far' || kind === 'red' ? 1.2 : 0.3; for (let i = 0; i < L.length; i += 2) { x += L[i]; z += L[i + 1]; V.push(x - MID[0], h, z - MID[1]); C.push(c.r, c.g, c.b); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); const pts = new THREE.Points(q, lampMat()); pts.frustumCulled = false; g.add(pts);
}
export const FIELD = { n: 'Vorfeld BER', x: MID[0], z: MID[1], yaw: 0, far: 3900, near: 1, make: field };

const open = h => h >= 5 && h < 24;
/** One model per type and airline, shared by all that look like it. */
const made = new Map(), model = f => { const k = f.t + '|' + f.l; let g = made.get(k); if (!g) { g = plane(f); g.traverse(o => { if (o.isMesh) { o.userData.keep = true; o.castShadow = false; } }); made.set(k, g); } return g.clone(true); };
/** Aircraft at the piers: every stand has turns of 50 minutes of the city's clock, two out of three with somebody there. */
export class Parked {
  constructor(o) { this.o = o; this.L = STANDS.map((s, i) => ({ s, i, n: null, g: null })); }
  who({ i }) { const C = this.o.C, m = C.cityDay * 1440 + C.minute, n = Math.floor(m / 50 + rnd(i, 3)); if (rnd(i, n, 5) > (open(C.minute / 60) ? 0.66 : 0.86)) return null; const f = flight(n * 31 + i * 7, 12); if (f.t === 6 && i !== 0) f.t = 5; return { ...f, n }; }
  slow(x, z) { for (const q of this.L) { const near = Math.hypot(q.s.p[0] - x, q.s.p[1] - z) < 1500, f = near ? this.who(q) : null, k = f ? f.n : null; if (k === q.n) continue; q.n = k; q.f = f; q.g?.removeFromParent(); q.g = null; if (!f) continue; const g = (q.g = model(f)), [a, b] = q.s.d; g.position.set(q.s.p[0] - a * 12.5, 3.6, q.s.p[1] - b * 12.5); g.rotation.y = Math.atan2(a, b); this.o.root.add(g); } }
  sleep() { for (const q of this.L) { q.g?.removeFromParent(); q.g = null; q.n = null; } }
}
/** One runway: what lands or takes off there now. */
class Runway {
  constructor(o, th, shift, back) { Object.assign(this, { o, th, shift, back, n: null, g: null, f: null, d: 1e9 }); }
  update(x, z) {
    const { o } = this, T = now() + this.shift, n = Math.floor(T / GAP), t = T - n * GAP, E = east(o.cityDay, o.season) !== this.back; if (!open(o.hour)) { if (this.g) { this.g.removeFromParent(); this.g = null; this.n = null; } this.d = 1e9; return; }
    if (n !== this.n) { this.n = n; this.g?.removeFromParent(); this.f = flight(n + (this.back ? 5000 : 0), o.hour); this.g = model(this.f); o.root.add(this.g); }
    let { q, y, pitch } = pose(t, E), e = E ? 1 : -1; if (this.back) { q = -q - (E ? 2000 : 4000); e = -e; }   // the southern one is used from the other end: they climb away from the city
    const X = this.th[0] + AX[0] * q, Z = this.th[1] + AX[1] * q; this.g.position.set(X, y, Z); this.g.rotation.set(-pitch, Math.atan2(AX[0] * e, AX[1] * e), 0, 'YXZ'); this.up = E; this.d = Math.hypot(X - x, y, Z - z); this.at = [X, y, Z];
  }
}
export class Traffic {
  constructor(o) { this.o = o; this.R = [new Runway(o, TH, 0, false), new Runway(o, [7429.5, 18068.5], GAP / 2, true)]; }
  update(dt, eye, x, z) { for (const r of this.R) r.update(x, z); const d = Math.min(...this.R.map(r => r.d)); this.hum(d < 2400 && !this.o.me.__walkInside ? Math.min(1, 240 / Math.max(120, d)) ** 1.5 : 0); }
  /** The loudest of them: a deep rushing. */
  hum(v) {
    const c = Ambience.ctx; if (!c || c.state !== 'running') return; if (!this.a) { if (v < 0.01) return; const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let y = 0; for (let i = 0; i < d.length; i++) { y += 0.22 * (Math.random() * 2 - 1 - y); d[i] = y * 2.2; } const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; g.gain.value = 0; s.connect(f).connect(g).connect(Ambience.master); s.start(); this.a = { s, f, g }; }
    const t = c.currentTime; this.a.g.gain.setTargetAtTime(document.hidden ? 0 : v * 0.42, t, 0.3); this.a.f.frequency.setTargetAtTime(280 + v * 2400, t, 0.3);
  }
  sleep() { for (const r of this.R) { r.g?.removeFromParent(); r.g = null; r.n = null; } try { this.a?.s.stop(); } catch { /* it had stopped */ } this.a = null; }
}
