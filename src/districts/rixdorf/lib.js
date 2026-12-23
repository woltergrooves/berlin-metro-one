// Berlin Life — rixdorf/lib: tools of this quarter. Skin, brick, plates, tone, noise, ride and seat come from the districts Spandau, Tegel and Zehlendorf (own copy, so that no district needs another).
// New here: horse(), coach(), ridge(), line(). Skin takes CITY metres and moves them to the origin of the mark. Outlines run with the outside on the right hand (out() turns them round).
import * as THREE from 'three';
import { Build, M, picture, sign, put, many as copies } from '../kit.js';
import { Ambience } from '../../systems/Ambience.js';

export const PI = Math.PI, TAU = PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
/** The same number for the same place, on every device. */
export const rnd = (a, b = 0, c = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
export const eur = c => `€${(c / 100).toFixed(2)}`;
const area = P => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
export const out = P => (area(P) > 0 ? [...P].reverse() : P);
/** Moves an outline outwards by d (inwards when negative), corners kept sharp. */
export function grow(P, d) { return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, m = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / l, (p[0] - a[0]) / l], n2 = [-(b[1] - p[1]) / m, (b[0] - p[0]) / m], k = 1 + n1[0] * n2[0] + n1[1] * n2[1], f = d / Math.max(0.35, k); return [p[0] + (n1[0] + n2[0]) * f, p[1] + (n1[1] + n2[1]) * f]; }); }
/** A frame standing on the ground: u along the front, v outwards when the outline comes from out() (other sign than in the other districts!). to(u, v) → city metres. */
export function frame(a, b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = (b[0] - a[0]) / l, s = (b[1] - a[1]) / l; return { a, l, c, s, yaw: Math.atan2(-s, c), to: (u, v) => [a[0] + u * c - v * s, a[1] + u * s + v * c] }; }

const COL = new Map(), rgb = c => { let q = COL.get(c); if (!q) { const k = new THREE.Color(c); COL.set(c, (q = [k.r, k.g, k.b])); } return q; };
export class Skin extends Build {
  constructor(ox = 0, oz = 0) { super(); this.ox = ox; this.oz = oz; this.P = []; this.C = []; }
  tri(a, b, c, col) { const { ox, oz } = this; for (const p of [a, b, c]) this.P.push(p[0] - ox, p[1], p[2] - oz); const k = rgb(col); this.C.push(...k, ...k, ...k); return this; }
  /** Counter-clockwise as seen from the front. */
  quad(a, b, c, d, col) { return this.tri(a, b, c, col).tri(a, c, d, col); }
  /** Local place of a city point, for box(), cyl() and the rest of the kit. */
  l(x, z) { return [x - this.ox, z - this.oz]; }
  /** A plain wall from A to B, the outside on the right hand. top: other foot and head outline for battered walls. */
  plain(A, B, y0, y1, col, At = A, Bt = B) { return this.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [Bt[0], y1, Bt[1]], [At[0], y1, At[1]], col); }
  /** Flat top looking up (or down): outline, height, holes. */
  cap(P, y, col, holes = [], down = false) { const V = p => new THREE.Vector2(p[0], p[1]), a = P.map(V), H = holes.map(h => h.map(V)), all = [...P, ...holes.flat()]; for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(a, H)) { const q = [all[i], all[j], all[k]], up = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[1][1] - q[0][1]) * (q[2][0] - q[0][0]) < 0; const t = q.map(p => [p[0], y, p[1]]); if (up !== down) this.tri(t[0], t[1], t[2], col); else this.tri(t[0], t[2], t[1], col); } return this; }
  /** A band that sticks out d round an outline, h high. */
  band(P, y, h, d, col) { const Q = grow(P, d); P.forEach((a, i) => { const j = (i + 1) % P.length, b = P[j], c = Q[i], e = Q[j], V = (p, v) => [p[0], v, p[1]]; this.plain(c, e, y, y + h, col).quad(V(c, y + h), V(e, y + h), V(b, y + h), V(a, y + h), col).quad(V(a, y), V(b, y), V(e, y), V(c, y), col); }); return this; }
  /** A wall with rows of openings. o: n or bay, ww, wh, sill (first sill above y0), sh (storey), rows, head 0 | rise of the arch, deep, col, trim, frame, pane, bars [across, up], skip(i, j), door. */
  wall(glass, A, B, y0, y1, o = {}) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), { bay = 3.2, ww = 1.2, wh = 1.9, sill = 1, sh = 3.6, head = 0, deep = 0.22, col = '#a0604a', trim = null, frame: fr = '#e8e4da', pane = '#2a333a', bars = [1, 1], skip = null, lintel = true } = o, n = o.n ?? Math.max(0, Math.round(L / bay)), rows = o.rows ?? Math.max(1, Math.floor((y1 - y0 - sill - wh * 0.6) / sh) + 1); if (L < 0.05) return this;
    if (!n || L < ww + 0.5) return this.plain(A, B, y0, y1, col); const dx = (B[0] - A[0]) / L, dz = (B[1] - A[1]) / L, nx = -dz, nz = dx, p = (u, y, d = 0) => [A[0] + dx * u + nx * d, y, A[1] + dz * u + nz * d], b = L / n, F = (u0, u1, v0, v1, c, d = 0) => { if (u1 - u0 > 0.004 && v1 - v0 > 0.004) this.quad(p(u0, v0, d), p(u1, v0, d), p(u1, v1, d), p(u0, v1, d), c); }, K = head ? (head > ww * 0.35 ? 6 : 4) : 0;
    for (let i = 0; i < n; i++) {
      const m = (i + 0.5) * b, a = m - ww / 2, e = m + ww / 2; F(i * b, a, y0, y1, col); F(e, (i + 1) * b, y0, y1, col); let from = y0;
      for (let j = 0; j < rows; j++) {
        const s = y0 + sill + j * sh, t = s + wh; if (t > y1 - 0.05) break; if (skip?.(i, j, n)) continue; F(a, e, from, s, col); from = t; const D = -deep, arc = K ? Array.from({ length: K + 1 }, (_, k) => { const q = PI * (1 - k / K), c = Math.cos(q); return [m + c * ww / 2, t - head + Math.sin(q) * head]; }) : [[a, t], [e, t]], sp = t - head;
        this.quad(p(a, s), p(a, s, D), p(a, sp, D), p(a, sp), col).quad(p(e, s, D), p(e, s), p(e, sp), p(e, sp, D), col).quad(p(a, s), p(e, s), p(e, s, D), p(a, s, D), trim || col); for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1]; this.quad(p(u0, v0, D), p(u1, v1, D), p(u1, v1), p(u0, v0), col); if (K) { this.quad(p(u0, v0), p(u1, v1), p(u1, t), p(u0, t), col); glass.quad(p(u0, sp, D), p(u1, sp, D), p(u1, v1, D), p(u0, v0, D), pane); } }
        glass.quad(p(a, s, D), p(e, s, D), p(e, sp, D), p(a, sp, D), pane); if (fr) { const w = 0.05, z = D + 0.03; F(a, a + w, s, sp, fr, z); F(e - w, e, s, sp, fr, z); F(a, e, s, s + w, fr, z); for (let k = 1; k <= bars[0]; k++) F(a + ww * k / (bars[0] + 1) - w / 2, a + ww * k / (bars[0] + 1) + w / 2, s, sp + head * 0.8, fr, z); for (let k = 1; k <= bars[1]; k++) F(a, e, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) - w / 2, s + (sp - s) * (k + (bars[1] === 1 ? 0.35 : 0)) / (bars[1] + 1) + w / 2, fr, z); }
        if (trim) { this.quad(p(a - 0.1, s - 0.14, 0.09), p(e + 0.1, s - 0.14, 0.09), p(e + 0.1, s, 0.09), p(a - 0.1, s, 0.09), trim).quad(p(a - 0.1, s, 0.09), p(e + 0.1, s, 0.09), p(e + 0.1, s), p(a - 0.1, s), trim); if (lintel) for (let k = 0; k + 1 < arc.length; k++) { const [u0, v0] = arc[k], [u1, v1] = arc[k + 1], g = K ? 0.22 : 0.2, q = K ? (u, v) => { const l = Math.hypot(u - m, (v - sp) * ww / 2 / head) || 1; return [u + (u - m) / l * g, v + Math.max(0.12, (v - sp) / head) * g]; } : (u, v) => [u + (u < m ? -0.1 : 0.1), v + g], c = q(u0, v0), f = q(u1, v1); this.quad(p(u0, v0, 0.03), p(u1, v1, 0.03), p(f[0], f[1], 0.03), p(c[0], c[1], 0.03), trim); } }
      } F(a, e, from, y1, col);
    } return this;
  }
  /** All sides of an outline. o.sides(i, L) → options for that side, or null for a plain one. */
  house(glass, P, y0, y1, o = {}) { P = out(P); P.forEach((a, i) => { const b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = o.sides ? o.sides(i, L, a, b) : o; if (s === null) this.plain(a, b, y0, y1, o.col || '#a0604a'); else this.wall(glass, a, b, y0, y1, s === o ? o : { ...o, ...s }); }); return this; }
  /** Roof on four corners (0→1 the long side): hip = how far the ridge ends lie inside (0 = gables), over = eaves. */
  roof(R, y, h, { hip = 0, over = 0.5, col = '#8a4432', wall = '#a0604a', ridge = null } = {}) {
    R = out(R); if (Math.hypot(R[1][0] - R[0][0], R[1][1] - R[0][1]) < Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1])) R = [R[1], R[2], R[3], R[0]]; const Q = grow(R, over), M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], e0 = M(Q[3], Q[0]), e1 = M(Q[1], Q[2]), L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), t = hip / L, r0 = [mix(e0[0], e1[0], t), mix(e0[1], e1[1], t)], r1 = [mix(e1[0], e0[0], t), mix(e1[1], e0[1], t)], g = y - over * h / (Math.hypot(R[2][0] - R[1][0], R[2][1] - R[1][1]) / 2), V = (p, q) => [p[0], q, p[1]], T = y + h;
    this.quad(V(Q[0], g), V(Q[1], g), V(r1, T), V(r0, T), col).quad(V(Q[2], g), V(Q[3], g), V(r0, T), V(r1, T), col); if (hip) this.tri(V(Q[1], g), V(Q[2], g), V(r1, T), col).tri(V(Q[3], g), V(Q[0], g), V(r0, T), col); else { const m0 = M(R[3], R[0]), m1 = M(R[1], R[2]); this.tri(V(R[1], y), V(R[2], y), V(m1, T - 0.1), wall).tri(V(R[3], y), V(R[0], y), V(m0, T - 0.1), wall); for (const [a, b, r, s] of [[Q[1], Q[2], r1, 1], [Q[3], Q[0], r0, 1]]) this.quad(V(a, g), V(r, T), V(r, T - 0.28), V(a, g - 0.28), col).quad(V(r, T), V(b, g), V(b, g - 0.28), V(r, T - 0.28), col); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.plain(Q[i], Q[j], g - 0.22, g, ridge || col); this.quad(V(R[i], g - 0.22), V(R[j], g - 0.22), V(Q[j], g - 0.22), V(Q[i], g - 0.22), ridge || col); } return this;
  }
  /** A box in a frame: u along, v outwards (its middle), y = its foot. */
  bf(F, col, w, h, t, u, y, v) { const p = this.l(...F.to(u, v)); return this.box(col, w, h, t, p[0], y, p[1], F.yaw); }
  mesh(m, shadow = true) { if (this.P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.C), 3)); g.computeVertexNormals(); this.g.push(g); this.P = []; this.C = []; } return super.mesh(m, shadow); }
}

export const NIGHT = { value: 0 }; const cache = {};
const HEAD = 'varying vec3 kW, kN;\n', PATTERN = `{ vec3 N = normalize(kN); float up = abs(N.y); vec2 t = normalize(vec2(N.z, -N.x) + vec2(1e-5)); float u = mod(dot(kW.xz, t), 480.), v = mod(kW.y, 480.); vec2 cell = up < .12 ? vec2(.29, .098) : vec2(.24, max(.05, .30 * sqrt(1. - up * up)));
  vec2 b = vec2(u / cell.x, v / cell.y); b.x += mod(floor(b.y), 2.) * .5; vec2 f = fract(b), w = fwidth(vec2(u / cell.x, v / cell.y)); float k = (1. - smoothstep(.25, .8, max(w.x, w.y))) * (up > .97 ? 0. : 1.);
  float r = fract(sin(dot(floor(b), vec2(12.9898, 78.233))) * 43758.5453); vec2 q = up > .97 ? kW.xz : vec2(u, v); vec2 i = floor(q * .7), g = fract(q * .7); g = g * g * (3. - 2. * g);
  #define H(o) fract(sin(dot(i + o, vec2(41.3, 289.1))) * 45758.5)
  float n = mix(mix(H(vec2(0., 0.)), H(vec2(1., 0.)), g.x), mix(H(vec2(0., 1.)), H(vec2(1., 1.)), g.x), g.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), .2) * (.86 + .28 * n); diffuseColor.rgb *= mix(1., .78 + .44 * r, k);
  float j = up < .12 ? 1. - smoothstep(0., .07 + w.x, min(f.x, 1. - f.x)) * smoothstep(0., .16 + w.y, min(f.y, 1. - f.y)) : (1. - smoothstep(0., .35, f.y)) * .8; diffuseColor.rgb = mix(diffuseColor.rgb, up < .12 ? diffuseColor.rgb * .5 + vec3(.30, .27, .23) : diffuseColor.rgb * .45, j * k * .75); }`;
export function brick(kind = 'day') {
  return (cache[kind] ||= (() => { const m = new THREE.MeshStandardMaterial({ name: 'Rix_brick_' + kind, vertexColors: true, roughness: 0.92 }); m.userData = { outdoor: true, shared: true };
    m.onBeforeCompile = s => { s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nkN = mat3(modelMatrix) * normal; kW = (modelMatrix * vec4(position, 1.)).xyz;'); s.fragmentShader = HEAD + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + PATTERN); }; m.customProgramCacheKey = () => 'rix-brick-' + kind; return m; })());
}

/** many() of the kit for geometry without colours of its own: with a material that wants them it would turn black. */
export function many(geo, mat, L, shadow) { if (!geo.attributes.color) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3)); return copies(geo, mat, L, shadow); }
/** Short sounds, only while the ears of the player are open. */
const audio = f => { const c = Ambience.ctx; if (c && c.state === 'running' && Ambience.master) try { f(c, Ambience.master, c.currentTime + 0.02); } catch { /* no sound then */ } };
export const tone = (hz, t0 = 0, len = 0.4, vol = 0.08, type = 'sine') => audio((c, out, t) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = hz; g.gain.setValueAtTime(0, t + t0); g.gain.linearRampToValueAtTime(vol, t + t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + t0 + len); o.connect(g).connect(out); o.start(t + t0); o.stop(t + t0 + len + 0.05); });
export const noise = (t0 = 0, len = 0.05, vol = 0.12, hz = 1800, q = 0.8) => audio((c, out, t) => { const n = Math.max(1, c.sampleRate * len | 0), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t + t0); });

/** Many small boards in one draw call: L = [{ t text (\n), w, h, x, y, z, yaw, bg, col], drawn on one sheet. Boards look to +z before turning. */
export function plates(L, { day = 0.06, night: lit = 0.05, res = 96 } = {}) {
  const c = document.createElement('canvas'), W = 1024; let x = 0, y = 0, row = 0; const P = L.map(o => { let pw = Math.min(1024, Math.max(24, Math.round(o.w * (o.res || res)))), ph = Math.max(16, Math.round(o.h * (o.res || res))); if (x + pw > W) { x = 0; y += row + 2; row = 0; } const q = [x, y, pw, ph]; x += pw + 2; row = Math.max(row, ph); return q; }); const H = Math.min(1024, 2 ** Math.ceil(Math.log2(y + row + 2))); c.width = W; c.height = H; const g = c.getContext('2d'), sc = Math.min(1, H / (y + row + 2)); g.setTransform(1, 0, 0, sc, 0, 0);
  const pos = [], uv = [], nor = []; L.forEach((o, i) => {
    const [a, b, w, h] = P[i], T = String(o.t).split('\n'); g.fillStyle = o.bg || '#e8b92b'; g.fillRect(a, b, w, h); g.fillStyle = o.col || '#1c1a16'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = Math.min(h * 0.78 / T.length, o.size ? o.size * (o.res || res) : 999); g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; const m = Math.max(...T.map(t => g.measureText(t).width)); if (m > w * 0.9) { s *= w * 0.9 / m; g.font = `${o.font || 700} ${s}px "Helvetica Neue", Arial, sans-serif`; } T.forEach((t, j) => g.fillText(t, a + w / 2, b + h / 2 + (j - (T.length - 1) / 2) * s * 1.16));
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), V = (u, v) => [o.x + u * cy, o.y + v, o.z - u * sy], u0 = a / W, u1 = (a + w) / W, v1 = 1 - b * sc / H, v0 = 1 - (b + h) * sc / H, A = V(-o.w / 2, -o.h / 2), B = V(o.w / 2, -o.h / 2), C = V(o.w / 2, o.h / 2), D = V(-o.w / 2, o.h / 2); pos.push(...A, ...B, ...C, ...A, ...C, ...D); uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1); for (let k = 0; k < 6; k++) nor.push(sy, 0, cy); });
  const m = picture(c, 1, 1, { day, night: lit }), geo = new THREE.BufferGeometry(); m.geometry.dispose(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); m.geometry = geo; return m;
}

export const near = (x, z, p, r) => Math.hypot(x - p[0], z - p[1]) < r;
/** Is (x, z) inside the outline? */
export const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > z !== P[j][1] > z && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };



// ── Eyes on something that moves ── button() is what the yellow button says meanwhile
export function ride(ctx, act, button) { const G = ctx.ground(), me = ctx.game.player; if (!G.rixAt) { const own = G.at.bind(G); G.rixAt = true; G.at = (x, z) => { const b = G.act?.rix?.(); return b ? { ...b, hold: true } : own(x, z); }; } me.pitch = 0; me.__speed = 0; act.t = 0; act.x = act.z = act.yaw = 0; act.rix = button; G.act = act; return act; }
/** Sit down at a place and look along yaw (camera yaw: 0 = north). Walking off ends it. */
export function seat(ctx, x, z, yaw, h, button, over) { let push = 0, end = false; const me = ctx.game.player, act = ride(ctx, { n: 'rixsit', f: () => { const i = me.input, k = i ? Math.hypot(i.moveX || 0, i.moveY || 0) : 0; push = k > 0.5 ? push + 0.03 : 0; if (push > 0.5) end = true; if (end && !act.told) { act.told = true; over?.(); } return { x, y: h - 0.1, z, turn: yaw - PI, end }; } }, () => button(() => { end = true; })); return act; }
export { THREE, M };

// ── New for this quarter ──
/** A roof with one ridge over any outline: every corner runs to the nearer end of the ridge. rA, rB = [x, z]; ends that lie on the outline make a gable (wall = its colour). */
export function ridge(k, P, y, rA, rB, H, col, { over = 0.45, wall = null } = {}) {
  P = out(P); const Q = grow(P, over), dx = rB[0] - rA[0], dz = rB[1] - rA[1], L = dx * dx + dz * dz, end = p => ((p[0] - rA[0]) * dx + (p[1] - rA[1]) * dz) / L < 0.5, V = (p, h) => [p[0], h, p[1]], g = y - 0.22;
  Q.forEach((a, i) => { const j = (i + 1) % Q.length, b = Q[j], ea = end(a) ? rA : rB, eb = end(b) ? rA : rB; if (ea === eb) { if (wall) k.tri(V(P[i], y), V(P[j], y), V(ea, y + H - 0.12), wall); else k.tri(V(a, g), V(b, g), V(ea, y + H), col); } else k.quad(V(a, g), V(b, g), V(eb, y + H), V(ea, y + H), col).quad(V(b, g), V(a, g), V(ea, y + H - 0.02), V(eb, y + H - 0.02), col); if (!wall || ea !== eb) { k.plain(a, b, g - 0.18, g, col); k.quad(V(P[i], g - 0.18), V(P[j], g - 0.18), V(b, g - 0.18), V(a, g - 0.18), wall || col); } }); return k;
}
/** Doors and shutters: a leaf of boards with a frame, u and v in a frame F (v outwards). */
export function door(k, F, u, y, v, w, h, col, frame, boards = 5) { k.bf(F, frame, w + 0.3, h + 0.16, 0.1, u, y, v).bf(F, col, w, h, 0.12, u, y, v + 0.03); for (let i = 1; i < boards; i++) k.bf(F, frame, 0.03, h - 0.1, 0.13, u - w / 2 + i * w / boards, y + 0.05, v + 0.03); return k; }
/** A lettered board on a wall: F.to(u, v), looking outwards. */
export function board(g, k, F, text, w, h, u, y, v, o) { const s = put(sign(text, w, h, o), 0, 0, 0, F.yaw), [x, z] = k.l(...F.to(u, v)); s.position.set(x, y, z); g.add(s); return s; }
/** Metres along a line of points, open or closed: { L, at(s) → [x, z, yaw of travel] } */
export function line(P, closed = false) { const Q = closed ? [...P, P[0]] : P, S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const L = S[S.length - 1], raw = s => { s = closed ? ((s % L) + L) % L : clamp(s, 0, L - 0.001); let i = 1; while (i < S.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = Q[i - 1], b = Q[i]; return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; }; return { L, raw, at: (s, w = 0) => { const a = raw(s - 1.4), b = raw(s + 1.4), y = Math.atan2(b[0] - a[0], b[1] - a[1]), m = raw(s); return [m[0] * 0.5 + (a[0] + b[0]) * 0.25 - Math.cos(y) * w, m[1] * 0.5 + (a[1] + b[1]) * 0.25 + Math.sin(y) * w, y]; } }; }

/** A horse that looks to +z: body, neck (g.neck turns), four legs (g.legs). Same build as in Gatow, with collar and bridle when tack is set. */
export function horse(col, mane, sock = col, s = 1, tack = null) {
  const g = new THREE.Group(), k = new Skin(), E = (r, sx, sy, sz, x, y, z) => k.add(new THREE.SphereGeometry(r, 12, 9).scale(sx, sy, sz), col, x, y, z); E(0.4, 0.82, 0.95, 1.75, 0, 1.22, 0); E(0.42, 0.88, 1, 0.95, 0, 1.27, -0.55); E(0.38, 0.85, 1.05, 0.85, 0, 1.24, 0.5); k.bar(mane, [0, 1.45, -0.9], [0, 0.72, -1.12], 0.13, 0.1); if (tack) { k.add(new THREE.TorusGeometry(0.36, 0.06, 6, 16).scale(0.9, 1.15, 1).rotateX(-0.35), tack, 0, 1.3, 0.72).add(new THREE.TorusGeometry(0.39, 0.025, 4, 16).scale(0.85, 1, 1), tack, 0, 1.22, 0); for (const e of [-1, 1]) k.bar(tack, [e * 0.33, 1.2, 0.7], [e * 0.36, 1.05, -1.1], 0.04); } g.add(k.mesh(M.plain()));
  const n = new Skin(), N = (r, sx, sy, sz, x, y, z, a, c = col) => n.add(new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz).rotateX(a), c, x, y, z); N(0.25, 0.68, 0.95, 2.1, 0, 0.32, 0.24, -0.95); N(0.17, 0.78, 0.95, 1.95, 0, 0.72, 0.68, 0.62); N(0.1, 0.9, 0.95, 1.2, 0, 0.55, 0.93, 0.6, '#3b2f28'); for (const e of [-1, 1]) n.add(new THREE.ConeGeometry(0.05, 0.17, 5), col, e * 0.09, 0.97, 0.48).ball('#17120e', 0.028, e * 0.125, 0.79, 0.66, 6); for (let i = 0; i < 6; i++) n.box(mane, 0.05, 0.2, 0.13, 0, 0.12 + i * 0.145, -0.1 + i * 0.085); if (tack) n.add(new THREE.TorusGeometry(0.15, 0.018, 4, 12).rotateX(0.9), tack, 0, 0.63, 0.8).bar(tack, [0.13, 0.68, 0.76], [0.1, 0.92, 0.48], 0.025).bar(tack, [-0.13, 0.68, 0.76], [-0.1, 0.92, 0.48], 0.025); const m = n.mesh(M.plain()); m.position.set(0, 1.32, 0.68); g.add(m); g.neck = m;
  g.legs = [[-0.2, 0.55], [0.2, 0.55], [-0.2, -0.62], [0.2, -0.62]].map(([x, z], i) => { const l = new Skin(), q = i > 1 ? -0.06 : 0.02; l.bar(col, [0, 0, 0], [0, -0.5, q], 0.17).bar(sock, [0, -0.5, q], [0, -0.95, 0], 0.1).cyl('#2a221c', 0.075, 0.06, 0.09, 0, -1.02, 0.02, 8); const o = l.mesh(M.plain()); o.position.set(x, 1.02, z); g.add(o); return o; }); g.scale.setScalar(s); return g;
}
/** Walk or trot: w = metres gone, v = speed. */
export function gait(h, w, v, t, nod = 0) { const a = Math.min(1, v / 1.2) * (v > 2.4 ? 0.62 : 0.42); h.legs.forEach((l, j) => { l.rotation.x = Math.sin(w * 2.6 + (v > 2.4 ? [0, PI, PI, 0] : [0, PI, PI * 1.5, PI * 0.5])[j]) * a; }); h.neck.rotation.x = nod + Math.sin(w * 2.6) * 0.05 * Math.min(1, v) + Math.sin(t * 0.8) * 0.03; }
/** An open carriage for four, looking to +z: shaft in front, two seats facing each other, box for the driver. → { g, wheels: [[mesh, radius], …] } */
export function coach(col = '#efe9dc', trim = '#7a1f2a', seatc = '#8c2f38') {
  const g = new THREE.Group(), k = new Skin(), T = '#2a2420'; k.prism(col, [[-1.25, 0.95], [-1.05, 0.62], [0.75, 0.62], [1.05, 0.95], [1.05, 1.42], [0.62, 1.3], [-0.72, 1.3], [-1.25, 1.62]], 0.06, 0.66, 0, 0, -PI / 2).prism(col, [[-1.25, 0.95], [-1.05, 0.62], [0.75, 0.62], [1.05, 0.95], [1.05, 1.42], [0.62, 1.3], [-0.72, 1.3], [-1.25, 1.62]], 0.06, -0.6, 0, 0, -PI / 2);
  k.box(T, 1.24, 0.06, 1.9, 0, 0.62, -0.1).box(col, 1.24, 0.72, 0.06, 0, 0.9, -1.24).box(col, 1.24, 0.5, 0.06, 0, 0.92, 1.04).box(seatc, 1.16, 0.16, 0.5, 0, 0.96, -0.92).box(seatc, 1.16, 0.52, 0.14, 0, 1.1, -1.14).box(seatc, 1.16, 0.16, 0.46, 0, 0.96, 0.76).box(trim, 1.34, 0.05, 2.36, 0, 0.58, -0.1).box(T, 1.1, 0.06, 0.42, 0, 1.3, 1.36).box(seatc, 1.04, 0.14, 0.4, 0, 1.36, 1.34).box(T, 1.1, 0.05, 0.5, 0, 0.92, 1.72).bar(T, [-0.5, 0.94, 1.95], [-0.5, 1.3, 2.05], 0.05).bar(T, [0.5, 0.94, 1.95], [0.5, 1.3, 2.05], 0.05).box(T, 1.1, 0.4, 0.04, 0, 0.94, 2).bar(T, [0, 0.6, 1.6], [0, 0.75, 4.4], 0.08).bar(T, [-0.7, 0.62, 2.2], [0.7, 0.62, 2.2], 0.07);
  for (const e of [-1, 1]) k.box(T, 0.1, 0.24, 0.1, e * 0.72, 1.28, 1.06).ball('#e9b43a', 0.07, e * 0.72, 1.6, 1.06, 8).bar(trim, [e * 0.67, 1.32, -0.72], [e * 0.67, 1.32, 0.62], 0.05); k.bar(T, [-0.8, 0.52, -0.85], [0.8, 0.52, -0.85], 0.07).bar(T, [-0.75, 0.42, 1.1], [0.75, 0.42, 1.1], 0.07); g.add(k.mesh(M.plain()));
  const W = r => { const w = new Skin(); w.add(new THREE.TorusGeometry(r - 0.04, 0.045, 5, 26).rotateY(PI / 2), trim, 0, 0, 0).add(new THREE.CylinderGeometry(0.08, 0.08, 0.18, 10).rotateZ(PI / 2), T, 0, 0, 0); for (let i = 0; i < 7; i++) w.add(new THREE.BoxGeometry(0.035, (r - 0.05) * 2, 0.035).rotateX(i / 7 * PI), trim, 0, 0, 0); return w.mesh(M.plain()); };
  const wheels = [[-0.82, 0.52, -0.85], [0.82, 0.52, -0.85], [-0.78, 0.42, 1.1], [0.78, 0.42, 1.1]].map(([x, r, z]) => { const m = W(r); m.position.set(x, r, z); g.add(m); return [m, r]; }); return { g, wheels };
}
