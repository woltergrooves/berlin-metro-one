// Berlin Life — museum/Pictures: what hangs on the walls: the order of the works, the photos of the paintings, the labels and the boards at the doors.
//   hang(halls, works)     gives every work its place: true size, spread evenly over the free wall, middle at 1.55 m
//   Print                  all lettering of the house in one grey picture (one byte a point), add(w, h, draw) → uv
//   Pictures               loads /assets/art/<id>_s.webp for the rooms round you and <id>.webp for the few in front of you, blends them, throws them away again
import { THREE } from '../districts/kit.js';
import { clamp } from './Shell.js';
import { spread } from './Frames.js';

const SANS = '"Helvetica Neue",Helvetica,Arial,sans-serif', EYE = 1.55, CARD = 0.6, AIR = 0.13;
export const wrap = (x, text, w) => { const out = []; for (const part of String(text).split('\n')) { let q = ''; for (const s of part.split(' ')) { const t = q ? q + ' ' + s : s; if (x.measureText(t).width > w && q) { out.push(q); q = s; } else q = t; } out.push(q); } return out; };

// ── Where everything hangs ──
/** w in metres; o = { w, u, y, W, H, out, edge, card: [u, y] } with W × H the picture itself. */
export function hang(halls, works) {
  const by = new Map(halls.map(h => [h.id, h])), all = [], walls = new Map();
  for (const w of works) { let h = by.get(w.room), e = h?.edge(w.wall); if (!e) { h = h || halls.find(q => q.edges.some(k => k.free > 2 && !walls.has(k))) || halls[halls.length - 1]; e = [...h.edges].sort((a, b) => (walls.get(a)?.length || 0) - (walls.get(b)?.length || 0) || b.len - a.len)[0]; if (w.room) console.warn(`[Museum] ${w.id}: no wall ${w.room}/${w.wall}`); } const W = w.cm[0] / 100, H = w.cm[1] / 100, o = { w, W, H, type: w.frame || 'gold', edge: e, hall: h }; o.out = spread(o.type, W, H); o.wide = W + o.out.x * 2; all.push(o); if (!walls.has(e)) walls.set(e, []); walls.get(e).push(o); }
  for (const [e, L] of walls) {
    const free = e.hall.free(e, 0.45), n = L.length, need = o => o.wide + AIR + CARD; let best = null;
    // which works on which stretch, in their order: the way that leaves the most air
    const go = (i, k, cut) => { if (k === free.length - 1) { const c = [...cut, n]; let a = 0, worst = 1e9, sum = 0; free.forEach(([p, q], j) => { const m = L.slice(a, c[j]); a = c[j]; if (!m.length) { sum += 0.02 * (q - p); return; } const g = (q - p - m.reduce((s, o) => s + need(o), 0)) / (m.length + 1); worst = Math.min(worst, g); }); const v = worst - sum; if (!best || v > best.v) best = { v, c, worst }; return; } for (let j = i; j <= n; j++) go(j, k + 1, [...cut, j]); }; if (!free.length) { console.warn(`[Museum] ${e.hall.id}/${e.id}: no free wall`); free.push([0.3, e.len - 0.3]); } go(0, 0, []);
    if (best.worst < 0.12) console.warn(`[Museum] wall ${e.hall.id}/${e.id} is too full: ${n} works, ${Math.round(-Math.min(0, best.worst) * (n + 1) * 100)} cm short of a quiet hang (free: ${free.map(q => (q[1] - q[0]).toFixed(1)).join(' + ')} m)`);
    let a = 0; free.forEach(([p, q], j) => { const m = L.slice(a, best.c[j]); a = best.c[j]; if (!m.length) return; const wide = m.reduce((s, o) => s + o.wide, 0), g = (q - p - wide) / (m.length + 1); let u = p + g; const tight = g < AIR + CARD + 0.1, g2 = tight ? Math.max(0.05, (q - p - wide - m.length * (AIR + CARD)) / (m.length + 1)) : g; if (tight) u = p + g2; for (const o of m) { o.u = u + o.wide / 2; o.card = [u + o.wide + AIR + CARD / 2, 1.3]; u += o.wide + (tight ? AIR + CARD + g2 : g); } });
    for (const o of L) { const h = e.hall, low = o.H > 1.7 ? 0.55 : 0.72; o.y = Math.max(EYE + (o.H > 1.7 ? 0 : 0), low + o.out.bottom + o.H / 2); const top = o.y + o.H / 2 + o.out.top, lid = h.Hw - 0.28; if (top > lid) { o.y -= Math.min(top - lid, Math.max(0, o.y - o.H / 2 - o.out.bottom - 0.3)); if (o.y + o.H / 2 + o.out.top > lid + 0.02) console.warn(`[Museum] ${o.w.id} is too high for ${h.id}`); } o.x = e.a[0] + e.r[0] * o.u; o.z = e.a[1] + e.r[1] * o.u; o.R = Math.hypot(o.W, o.H) / 2; e.works.push(o); h.works.push(o); }
  }
  return all;
}

// ── Lettering ──
export class Print {
  constructor(px = 740) { this.px = px; this.W = 2048; this.c = document.createElement('canvas'); this.c.width = this.W; this.c.height = 64; this.x = this.c.getContext('2d', { willReadFrequently: true }); this.L = []; this.cx = this.cy = this.row = 0; this.add(0.02, 0.02, () => {}); }   // the first spot stays white: everything without lettering looks there
  get white() { return [6 / this.W, 6 / this.H]; }
  /** draw(ctx, w, h) in units of a centimetre. Returns the place, filled in by done(). */
  add(w, h, draw) { const p = Math.min(this.px, (this.W - 4) / w), W = Math.ceil(w * p), H = Math.ceil(h * p); if (this.cx + W + 2 > this.W) { this.cx = 0; this.cy += this.row + 2; this.row = 0; } const o = { x: this.cx, y: this.cy, W, H, p, draw, w, h }; this.cx += W + 2; this.row = Math.max(this.row, H); this.L.push(o); return o; }
  done(stuff) {
    const H = this.H = Math.min(4096, Math.ceil((this.cy + this.row) / 64) * 64 || 64); if (this.cy + this.row > 4096) console.warn('[Museum] too much lettering for one picture'); this.c.height = H; const x = this.x; x.fillStyle = '#fff'; x.fillRect(0, 0, this.W, H); for (const o of this.L) { x.save(); x.beginPath(); x.rect(o.x, o.y, o.W, o.H); x.clip(); x.translate(o.x, o.y); x.scale(o.p / 100, o.p / 100); o.draw(x, o.w * 100, o.h * 100); x.restore(); o.uv = [[o.x / this.W, (o.y + o.H) / H], [(o.x + o.W) / this.W, (o.y + o.H) / H], [(o.x + o.W) / this.W, o.y / H], [o.x / this.W, o.y / H]]; }
    const d = x.getImageData(0, 0, this.W, H).data, q = new Uint8Array(this.W * H); for (let i = 0; i < q.length; i++) q[i] = d[i * 4 + 1]; const t = new THREE.DataTexture(q, this.W, H, THREE.RedFormat); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.unpackAlignment = 1; t.needsUpdate = true; stuff.texs.push(t); this.bytes = q.length * 1.33; this.c.width = this.c.height = 1; this.L = [];
    return stuff.house(t);
  }
}
/** The size and the drawing of a label: title, maker and year, one sentence. Centimetres. */
const measure = (() => { let x = null; return () => (x ||= document.createElement('canvas').getContext('2d')); })();
const setText = (blocks, w) => { const x = measure(); let y = 3.4; const L = []; for (const [text, s, weight, col, gap] of blocks) { if (!text) continue; x.font = `${weight} ${s * 10}px ${SANS}`; for (const t of wrap(x, text, (w - 6) * 10)) { y += s * 0.98; L.push([t, y, s, weight, col]); y += s * 0.24; } y += gap; } return { h: y + 1.9, draw: x2 => { x2.textBaseline = 'alphabetic'; for (const [t, v, s, weight, col] of L) { x2.fillStyle = col; x2.save(); x2.translate(3, v); x2.scale(0.1, 0.1); x2.font = `${weight} ${s * 10}px ${SANS}`; x2.fillText(t, 0, 0); x2.restore(); } } }; };
export function label(w) { return setText([[w.n, 4.1, 700, '#16181a', 0.6], [[w.by, w.year].filter(Boolean).join(', '), 3.2, 500, '#3b3e41', 1.5], [w.line, 3.2, 400, '#1f2224', 0]], CARD * 100); }
export function board(r, w = 0.7) { return setText([[r.no ? `Room ${r.no}` : '', 2.4, 500, '#5a5e60', 0.6], [r.n, 4.4, 700, '#16181a', 1.4], [r.text, 3.1, 400, '#1f2224', 0]], w * 100); }
export function above(r) { return { h: 11, draw: (x, w) => { let s = 6; const m = measure(); m.font = `600 60px ${SANS}`; s = Math.min(6, 6 * (w - 6) / (m.measureText(r.n).width / 10)); x.translate(w / 2, 5.6 + s * 0.35); x.scale(0.1, 0.1); x.textAlign = 'center'; x.fillStyle = '#16181a'; x.font = `600 ${s * 10}px ${SANS}`; x.fillText(r.n, 0, 0); } }; }
export { CARD, SANS, setText };

// ── The paintings ──
const VERT = 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const FRAG = `uniform sampler2D far, near; uniform float kf, kn, level; uniform vec2 size; uniform vec3 tint; varying vec2 u;
  void main(){ vec3 c = vec3(.055, .042, .03); if (kf > 0.) c = mix(c, texture2D(far, u).rgb, kf); if (kn > 0.) c = mix(c, texture2D(near, u, -.5).rgb, kn);
  vec2 m = u * size; float s = mix(.42, 1., smoothstep(-.004, .030, m.y)) * mix(.70, 1., smoothstep(-.004, .014, m.x)) * mix(.70, 1., smoothstep(-.004, .014, size.x - m.x)) * mix(.85, 1., smoothstep(-.002, .006, size.y - m.y));
  gl_FragColor = vec4(c * s * level * tint, 1.);
  #include <colorspace_fragment>
  }`;
export const url = id => new URL(`/assets/art/${id}.webp`, location.href).href, MAX = 4, REACH = 5.2;
export class Pictures {
  constructor(stuff, renderer) { this.stuff = stuff; this.renderer = renderer; this.L = []; this.open = true; this.busy = 0; this.big = 0; this.geo = new THREE.PlaneGeometry(1, 1); const v = this.geo.attributes.uv; for (let i = 0; i < v.count; i++) v.setY(i, 1 - v.getY(i)); this.blank = new THREE.DataTexture(new Uint8Array([20, 16, 12, 255]), 1, 1); this.blank.needsUpdate = true; stuff.texs.push(this.blank); }
  add(o, group, d) { const m = this.stuff.own(new THREE.ShaderMaterial({ name: 'Painting', vertexShader: VERT, fragmentShader: FRAG, uniforms: { far: { value: this.blank }, near: { value: this.blank }, kf: { value: 0 }, kn: { value: 0 }, level: { value: 1 }, tint: { value: this.stuff.warm ||= new THREE.Color(1, 1, 1) }, size: { value: new THREE.Vector2(o.W, o.H) } } })), q = new THREE.Mesh(this.geo, m); q.name = 'Painting_' + o.w.id; q.position.set(o.x + o.edge.n[0] * d, o.y, o.z + o.edge.n[1] * d); q.rotation.y = o.edge.yaw; q.scale.set(o.W, o.H, 1); group.add(q); Object.assign(o, { mesh: q, m, far: { on: false, tex: null }, near: { on: false, tex: null, idle: 0 } }); this.L.push(o); }
  async load(o, k) {
    const s = o[k], id = o.w.id + (k === 'far' ? '_s' : ''); s.on = true; const mine = s.key = {}; if (k === 'near') this.busy++; try { const r = await fetch(url(id)); if (!r.ok) throw new Error(`${r.status} ${id}`); const b = await createImageBitmap(await r.blob()); if (!this.open || s.key !== mine || !s.on) { b.close(); return; } const t = new THREE.Texture(b); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; this.renderer?.initTexture?.(t); s.tex = t; s.bytes = b.width * b.height * 4 * 1.33; o.m.uniforms[k].value = t; if (k === 'far' && o.quick) o.m.uniforms.kf.value = 1; }
    catch (e) { if (s.key === mine) { s.on = false; s.fail = (s.fail || 0) + 1; s.wait = 6 * s.fail; if (s.fail < 2) console.warn('[Museum] picture', String(e.message || e)); } } finally { if (k === 'near') this.busy--; }
  }
  drop(o, k) { const s = o[k]; s.on = false; s.key = null; if (s.tex) { s.tex.image?.close?.(); s.tex.dispose(); s.tex = null; } o.m.uniforms[k].value = this.blank; o.m.uniforms[k === 'far' ? 'kf' : 'kn'].value = 0; }
  /** rooms = Map(hall → 0 you can see it, 1 next door); keep = the work you are looking at closely. */
  update(dt, eye, yaw, rooms, keep = null) {
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), want = []; for (const o of this.L) {
      const near = rooms.has(o.hall), U = o.m.uniforms, e = o.edge; for (const s of [o.far, o.near]) if (s.wait > 0) s.wait -= dt; if (near && !o.far.on && !(o.far.wait > 0)) { o.quick = rooms.get(o.hall) > 0; void this.load(o, 'far'); } if (!near) { o.gone = (o.gone || 0) + dt; if (o.gone > 8 && o.far.on) this.drop(o, 'far'); } else o.gone = 0;
      if (o.far.tex && U.kf.value < 1) U.kf.value = Math.min(1, U.kf.value + dt * 3); if (o.near.tex && U.kn.value < 1) U.kn.value = Math.min(1, U.kn.value + dt * 2.2); U.level.value = this.stuff.level || 1;
      const dx = o.x - eye.x, dz = o.z - eye.z, out = -(dx * e.n[0] + dz * e.n[1]), side = Math.max(0, Math.abs(dx * e.r[0] + dz * e.r[1]) - o.W / 2), d = Math.hypot(Math.max(0, out), side), l = Math.hypot(dx, dz) || 1, front = (dx * fx + dz * fz) / l; o.d = d; if (o === keep) want.push([-1, o]); else if (rooms.get(o.hall) === 0 && out > 0 && d < REACH && (front > 0.45 || d < 1.4 && front > -0.2)) want.push([d - o.R * 0.6 - front, o]);
    }
    want.sort((a, b) => a[0] - b[0]); const top = new Set(want.slice(0, MAX).map(q => q[1])), held = this.L.filter(o => o.near.on); for (const o of held) { if (top.has(o)) { o.near.idle = 0; continue; } o.near.idle += dt; if (o.near.idle > 5 || (held.length >= MAX && [...top].some(q => !q.near.on))) { const U = o.m.uniforms.kn; if (!o.near.tex) this.drop(o, 'near'); else if ((U.value -= dt * 5) <= 0) this.drop(o, 'near'); } } if (!this.busy && this.L.filter(o => o.near.on).length < MAX) for (const o of top) if (!o.near.on && !(o.near.wait > 0)) { void this.load(o, 'near'); break; }
  }
  get bytes() { return this.L.reduce((s, o) => s + (o.far.tex ? o.far.bytes : 0) + (o.near.tex ? o.near.bytes : 0), 0); }
  /** When you leave: all photos go. */
  empty() { for (const o of this.L) { this.drop(o, 'far'); this.drop(o, 'near'); } }
  dispose() { this.open = false; this.empty(); this.geo.dispose(); }
}
export const inFront = (o, D) => [o.x + o.edge.n[0] * D, o.z + o.edge.n[1] * D];
export { clamp };
