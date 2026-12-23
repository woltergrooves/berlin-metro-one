// Berlin Life — tegel/lib: tools of this district: walls along any outline (Works), outlines moved inwards, places with their own axes, dark windows of a house
// that nobody uses, and small sounds worked out by hand.
import { Build, M, THREE, picture } from '../kit.js';
import { U } from '../../city/CityMaterials.js';
import { Ambience } from '../../systems/Ambience.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r, eur = c => `€${(c / 100).toFixed(2)}`;
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
/** Axes of a building: local x along yaw, to(u, v) → city metres. */
export const axes = (x, z, yaw) => ({ x, z, yaw, to: (u, v) => [x + u * Math.cos(yaw) + v * Math.sin(yaw), z - u * Math.sin(yaw) + v * Math.cos(yaw)], from: (X, Z) => { const a = X - x, b = Z - z; return [a * Math.cos(yaw) - b * Math.sin(yaw), a * Math.sin(yaw) + b * Math.cos(yaw)]; } });

export const area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
/** Outline moved d metres inwards (minus: outwards), corners stay corners. */
export function inset(P, d) { const s = Math.sign(area(P)), n = P.length, E = P.map((p, i) => { const q = P[(i + 1) % n], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L; return { x: p[0] - uz * s * d, z: p[1] + ux * s * d, ux, uz }; }); return E.map((e, i) => { const f = E[(i + n - 1) % n], D = f.ux * e.uz - f.uz * e.ux; if (Math.abs(D) < 1e-4) return [e.x, e.z]; const t = ((e.x - f.x) * e.uz - (e.z - f.z) * e.ux) / D; return [f.x + f.ux * t, f.z + f.uz * t]; }); }
/** All edges of an outline: a, b, length, direction, normal to the outside, and the yaw of a box whose +z looks out. */
export const edges = P => { const s = Math.sign(area(P)); return P.map((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz * s, nz = -ux * s; return { a, b, L, ux, uz, nx, nz, yaw: Math.atan2(nx, nz) }; }); };

export class Works extends Build {
  /** A band along edge e: from f0 to f1 metres, y up, h high, t thick, `out` metres outside the line (its middle). */
  band(col, e, y, h, t = 0.3, out = 0, f0 = 0, f1 = e.L) { const m = (f0 + f1) / 2; return this.box(col, f1 - f0, h, t, e.a[0] + e.ux * m + e.nx * out, y, e.a[1] + e.uz * m + e.nz * out, e.yaw); }
  /** Something upright on edge e at f metres. */
  post(col, e, f, y, h, w = 0.3, t = 0.3, out = 0) { return this.box(col, w, h, t, e.a[0] + e.ux * f + e.nx * out, y, e.a[1] + e.uz * f + e.nz * out, e.yaw); }
  quad(col, a, b, c, d) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, ...b, ...c, ...a, ...c, ...d]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(12), 2)); g.computeVertexNormals(); return this.add(g, col); }
}

const cache = {}, own = (n, f) => (cache[n] ||= (() => { const m = f(); m.name = 'Tegel_' + n; m.userData.outdoor = m.userData.shared = true; return m; })());
/** Windows of a house where the light is off. */
export const dark = () => own('dark', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.35, envMapIntensity: 1.2 }));
export const LAMPS = { value: 0 };
/** Lamps of the runway: dead by day and by night, until somebody in the tower switches them on. */
export const field = () => own('field', () => { const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); m.onBeforeCompile = s => { s.uniforms.lamps = LAMPS; s.fragmentShader = 'uniform float lamps;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .1 + lamps * 2.1;'); }; m.customProgramCacheKey = () => 'tegel-field'; return m; });
/** The same lamps from far away: a point of light that never gets smaller than three pixels. */
export const dots = () => own('dots', () => { const m = new THREE.PointsMaterial({ size: 5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }); m.onBeforeCompile = s => { s.uniforms.lamps = LAMPS; s.uniforms.night = U.night; s.fragmentShader = 'uniform float lamps, night;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float r = length(gl_PointCoord - .5) * 2.; diffuseColor.a *= lamps * (.35 + .65 * night) * smoothstep(1., .25, r); }'); }; m.customProgramCacheKey = () => 'tegel-dots'; return m; });

/** Fence of steel mesh for building sites: panels of 3.5 m on concrete feet, along points [[x, z], …]. */
export function siteFence(k, P, closed = false) { const n = closed ? P.length : P.length - 1; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % P.length], D = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(1, Math.round(D / 3.5)), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let j = 0; j < c; j++) { const x = a[0] + (b[0] - a[0]) * (j + 0.5) / c, z = a[1] + (b[1] - a[1]) * (j + 0.5) / c, w = D / c; k.at(x, 0, z, yaw); for (const y of [0.18, 1.05, 1.96]) k.box('#a9aeb0', w - 0.08, 0.04, 0.04, 0, y, 0); for (const u of [-w / 2 + 0.04, w / 2 - 0.04]) k.box('#a9aeb0', 0.045, 1.95, 0.045, u, 0.05, 0); for (let q = 1; q < 9; q++) k.box('#b9bebf', 0.018, 1.8, 0.018, -w / 2 + w * q / 9, 0.18, 0); k.box('#8f8d86', 0.24, 0.14, 0.7, -w / 2, 0, 0); } } k.at(); return k; }
/** Lamp post, bench and bin of a promenade, at a place with a yaw (the bench looks to +z). */
export const bench = (k, x, z, yaw, wood = '#7c5a38') => { k.at(x, 0, z, yaw); for (const s of [-0.75, 0.75]) k.box('#2c332f', 0.07, 0.44, 0.44, s, 0, 0).box('#2c332f', 0.06, 0.5, 0.06, s, 0.44, -0.2); for (let i = 0; i < 4; i++) k.box(wood, 1.9, 0.035, 0.09, 0, 0.44, -0.16 + i * 0.11); for (let i = 0; i < 3; i++) k.box(wood, 1.9, 0.09, 0.035, 0, 0.56 + i * 0.13, -0.23 - i * 0.02); k.at(); };
export const lamp = (k, g, x, z, h = 4.2, col = '#2c332f') => { k.cyl('#2c332f', 0.11, 0.07, 0.8, x, 0, z, 10).cyl(col, 0.055, 0.045, h - 0.8, x, 0.8, z, 8).cyl(col, 0.05, 0.2, 0.18, x, h, z, 10).spire(col, 0.24, 0.2, x, h + 0.5, z, 10); g.ball('#ffe2a6', 0.17, x, h + 0.34, z, 10); };

/** Short sounds, only while the ears of the player are open. */
const audio = f => { const c = Ambience.ctx; if (c && c.state === 'running' && Ambience.master) try { f(c, Ambience.master, c.currentTime + 0.02); } catch { /* no sound then */ } };
export const tone = (hz, t0 = 0, len = 0.4, vol = 0.08, type = 'sine') => audio((c, out, t) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0, t + t0); g.gain.linearRampToValueAtTime(vol, t + t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + t0 + len); o.connect(g).connect(out); o.start(t + t0); o.stop(t + t0 + len + 0.05); });
export const noise = (t0 = 0, len = 0.05, vol = 0.12, hz = 1800, q = 0.8) => audio((c, out, t) => { const n = Math.max(1, c.sampleRate * len | 0), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t + t0); });
/** The gong before an announcement. */
export const gong = () => [[659, 0], [523, 0.42], [392, 0.84]].forEach(([h, t]) => { tone(h, t, 1.5, 0.07); tone(h * 2, t, 0.9, 0.02); });
export { M, THREE };

/** Many small boards in one draw call: L = [{ t text (\n), w, h, x, y, z, yaw, bg, col, a align, font, size }], drawn on one sheet. Boards look to +z before turning. */
export function plates(L, { day = 0.06, night: lit = 0.05, res = 96 } = {}) {
  const c = document.createElement('canvas'), W = 1024; let x = 0, y = 0, row = 0; const P = L.map(o => { let pw = Math.min(1024, Math.max(24, Math.round(o.w * (o.res || res)))), ph = Math.max(16, Math.round(o.h * (o.res || res))); if (x + pw > W) { x = 0; y += row + 2; row = 0; } const q = [x, y, pw, ph]; x += pw + 2; row = Math.max(row, ph); return q; }); const H = Math.min(1024, 2 ** Math.ceil(Math.log2(y + row + 2))); c.width = W; c.height = H; const g = c.getContext('2d'), sc = Math.min(1, H / (y + row + 2)); g.setTransform(1, 0, 0, sc, 0, 0);
  const pos = [], uv = [], nor = []; L.forEach((o, i) => {
    const [a, b, w, h] = P[i], T = String(o.t).split('\n'), al = o.a || 'center'; g.fillStyle = o.bg || '#e8b92b'; g.fillRect(a, b, w, h); if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = 3; g.strokeRect(a + 3, b + 3, w - 6, h - 6); } g.fillStyle = o.col || '#1c1a16'; g.textAlign = al; g.textBaseline = 'middle'; let s = Math.min(h * 0.78 / T.length, o.size ? o.size * (o.res || res) : 999); g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; const m = Math.max(...T.map(t => g.measureText(t).width)); if (m > w * 0.9) { s *= w * 0.9 / m; g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; } T.forEach((t, j) => g.fillText(t, al === 'left' ? a + w * 0.05 : a + w / 2, b + h / 2 + (j - (T.length - 1) / 2) * s * 1.16)); o.draw?.(g, a, b, w, h);
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), V = (u, v) => [o.x + u * cy, o.y + v, o.z - u * sy], u0 = a / W, u1 = (a + w) / W, v1 = 1 - b * sc / H, v0 = 1 - (b + h) * sc / H, A = V(-o.w / 2, -o.h / 2), B = V(o.w / 2, -o.h / 2), C = V(o.w / 2, o.h / 2), D = V(-o.w / 2, o.h / 2); pos.push(...A, ...B, ...C, ...A, ...C, ...D); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let k = 0; k < 6; k++) nor.push(sy, 0, cy); });
  const m = picture(c, 1, 1, { day, night: lit }), geo = new THREE.BufferGeometry(); m.geometry.dispose(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); m.geometry = geo; return m;
}
