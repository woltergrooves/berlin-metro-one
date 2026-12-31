// Berlin Life — CityFly: god mode, fly freely over the whole city (GOD menu → "Fly over the city", or key F).
// Stick = fly where you look, faster the higher you are. The yellow button lands you on the ground below. While you fly, the map picture of the
// whole of Berlin lies under the houses, so that there is ground everywhere, also where no tiles are loaded: the city's own aerial photo of 2024
// (public/assets/city/air0.webp, air/<i>_<j>.webp, tools/city/build_air.py). glide(): the flight by itself, to a point on the map.
import { inAms } from './Amsterdam.js';
import * as THREE from 'three';
import { SKYW } from '../state/Season.js';
import { H, heightUniforms } from './CityHeights.js';
const base = new URL('/assets/city/', location.href).href, MAX = 1500;
/** A piece of ground with an aerial photograph on it, w × h metres in nx × nz squares. Painted first and without depth: what stands on it always covers it. */
function photoGround(w, h, nx, nz) {
    const m = new THREE.ShaderMaterial({ name: 'City_FlyGround', depthWrite: false, uniforms: { ...heightUniforms, map: { value: null }, day: { value: 1 }, snow: { value: SKYW }, fogC: { value: new THREE.Color() }, fogR: { value: new THREE.Vector2(1, 2) } },
      vertexShader: '#include <common>\nvarying vec2 u; varying float d; void main(){ u = uv; vec4 p = modelViewMatrix * vec4(position, 1.); ' + (H.off ? '' : 'if (chO.z > .5) p.xyz += viewMatrix[1].xyz * cityHeight((modelMatrix * vec4(position, 1.)).xz); ') + 'd = -p.z; gl_Position = projectionMatrix * p; }',
      fragmentShader: `uniform sampler2D map; uniform float day; uniform vec4 snow; uniform vec3 fogC; uniform vec2 fogR; varying vec2 u; varying float d; void main(){ vec3 c = texture2D(map, u).rgb; float l = dot(c, vec3(.3, .6, .1)), stone = 1. - clamp((max(c.g, c.b) - c.r) * 22., 0., 1.);
        { float v = smoothstep(-.10, .14, (2. * c.g - c.r - c.b) / max(l, .01)), br = smoothstep(.10, .35, (c.r - c.b) / max(l, .01)) * smoothstep(.30, .12, l); c = mix(c, vec3(.70, 1.05, .33) * clamp(l, .035, .20) * 1.05, max(v * .75, br * .7 * snow.z) * smoothstep(.016, .034, l)); c *= mix(1., .62, smoothstep(.22, .55, l)); }   // lawns and woodland floor as green as on the tiles, light paving less glaring
        c = mix(c, vec3(l) * vec3(1.12, 1.02, .78), .35 * (1. - snow.z)); c = mix(c, vec3(.42, .45, .49), snow.x * .85 * smoothstep(.010, .035, l));   // bare grass in winter, snow on all but water
        vec3 o = c * 1.4 * (.02 + .98 * day) * mix(vec3(1.), vec3(.55, .62, .8), .6 * (1. - day)) + vec3(1., .72, .45) * stone * smoothstep(.05, .3, l) * .011 * (1. - day);   // at night a breath of light on the streets, the lamps do the rest (CityLamps.js)
        gl_FragColor = vec4(o, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, fogC, smoothstep(fogR.x, fogR.y, d));   // last, as three.js does it for all the rest: else a band of another colour lies along the horizon
        }` }); m.userData.outdoor = true;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h, nx, nz).rotateX(-Math.PI / 2), m); o.visible = false; o.name = 'City_FlyGround';
    o.onBeforeRender = r => { const f = globalThis.__berlinMetroGame?.scene?.fog, u = m.uniforms; u.day.value = Math.min(1, (globalThis.BerlinRender?.daylight ?? 1) * 1.5); if (f) { f.color.getRGB(u.fogC.value, r.getRenderTarget() ? THREE.LinearSRGBColorSpace : r.outputColorSpace); u.fogR.value.set(f.near, f.far); } };   // the haze of this very picture
    return o;
}
/** On foot: what lies beyond the tiles, one small picture of the whole of Berlin (ground.webp, 90 m a point), so that no sky shows between the last lawn and the trees behind it. */
export class Beyond {
  constructor(group) { const o = this.mesh = photoGround(5600, 5600, 32, 32); o.name = 'City_Beyond'; o.renderOrder = -21; o.position.y = -1.2; group.add(o); fetch(base + 'map.json').then(r => r.json()).then(j => { this.box = [j.o[0], j.o[1], j.w * 16, j.h * 16]; }).catch(() => {}); new THREE.TextureLoader().load(base + 'ground.webp', t => { t.colorSpace = THREE.SRGBColorSpace; o.material.uniforms.map.value = t; this.ok = true; }); }
  update(x, z, on) { const o = this.mesh; o.visible = !!(on && this.ok && this.box); if (!o.visible) return; const X = Math.round(x / 128) * 128, Z = Math.round(z / 128) * 128; if (this.X === X && this.Z === Z) return; this.X = X; this.Z = Z; o.position.x = X; o.position.z = Z; const u = o.geometry.attributes.uv, P = o.geometry.attributes.position, [bx, bz, bw, bh] = this.box; for (let i = 0; i < u.count; i++) u.setXY(i, (X + P.getX(i) - bx) / bw, 1 - (Z + P.getZ(i) - bz) / bh); u.needsUpdate = true; }
}
export class CityFly {
  constructor(city) { this.city = city; this.on = false; this.h = 0; this.v = 0; this.tiles = new Map(); this.group = new THREE.Group(); this.group.name = 'City_FlyGround'; this.group.visible = false; city.root.add(this.group); this.index = null; }
  start(h = 40) { this.on = true; this.auto = null; this.h = 0; this.lift = h; this.v = 0; this.group.visible = true; this.city.stream.flying = true; this.load(); }
  stop() { this.on = false; this.auto = null; this.h = 0; this.group.visible = false; this.city.stream.setAir(null); this.city.stream.flying = false; for (const t of this.tiles.values()) { t.removeFromParent(); t.material.uniforms.map.value?.dispose(); t.material.dispose(); } this.tiles.clear(); this.city.stream.far = this.far0 ?? this.city.stream.far; }
  async load() { this.far0 ??= this.city.stream.far; const west = !!this.city.stream.region; if (west !== this.west) { this.west = west; this.index = null; } if (!this.index) { const j = await fetch(base + (west ? 'map_ams.json' : 'map.json')).then(r => r.json()).catch(() => null); if (!j) return; this.index = { o: j.o, w: j.w, h: j.h, b: new Set(j.b) }; } if (this.on && !this.tiles.has('all')) { const m = this.index; this.plane('all', west ? 'airA' : 'air0', m.o[0], m.o[1], m.w * 16, m.h * 16, -1.2, -20); } }
  plane(key, file, x, z, w, h, y, order) {
    const o = photoGround(w, h, w > 5000 ? 150 : 62, w > 5000 ? 130 : 62), m = o.material; o.position.set(x + w / 2, y, z + h / 2); o.renderOrder = order; this.group.add(o); this.tiles.set(key, o);
    new THREE.TextureLoader().load(`${base}${file}.webp`, t => { if (this.tiles.get(key) !== o) return t.dispose(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m.uniforms.map.value = t; o.visible = true; this.photos(); });
  }
  /** The roofs of the skyline take their colours from the pictures that lie here. */
  photos() { const A = new Map(); for (const [k, t] of this.tiles) { if (k === 'all' || !t.material.uniforms.map.value) continue; const [i, j] = k.split('_').map(Number); A.set(k, (t.userData.air ||= { map: t.material.uniforms.map, at: { value: new THREE.Vector4() }, i, j })); } this.air = A; this.city.stream.setAir(this.on ? A : null); }
  /** A flight by itself: up, over the roofs and down to (x, z). from = { x, z, h }: start somewhere else (the first look at Berlin). */
  glide(x, z, me, from = null) { const [x0, z0] = from ? [from.x, from.z] : me, D = Math.hypot(x - x0, z - z0), h0 = from ? from.h : this.h; this.lift = 0; this.auto = { x0, z0, x, z, h0, top: from ? h0 : Math.max(h0, Math.min(820, 70 + D * 0.14)), T: from ? 8.5 : Math.min(17, 6 + D / 700), t: 0 }; if (from) this.h = h0; }
  steer(p, dt) {
    const a = this.auto, S = this.city.stream; dt = Math.min(dt, 0.05); if (a.t / a.T > 0.72 && !S.loaded(a.x, a.z, 60)) dt *= 0.05; a.t += dt; const k = Math.min(1, a.t / a.T), e = k * k * k * (k * (k * 6 - 15) + 10), up = Math.min(1, k / 0.32), dn = Math.max(0, (k - 0.5) / 0.5), s = v => v * v * (3 - 2 * v);
    this.h = Math.max(1.6, (a.h0 + (a.top - a.h0) * s(up)) * (1 - s(dn)) + 1.6 * s(dn)); this.v = 20; const yaw = Math.atan2(-(a.x - a.x0), -(a.z - a.z0)), t = 1 - Math.exp(-dt * 1.8); if (Math.hypot(a.x - a.x0, a.z - a.z0) > 5) p.yaw += Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)) * t; p.pitch += (-0.36 * Math.sin(Math.PI * Math.min(1, k * 1.04)) - p.pitch) * t; if (k >= 1) { this.auto = null; this.v = 0; this.done?.(); } return [a.x0 + (a.x - a.x0) * e, a.z0 + (a.z - a.z0) * e];
  }
  /** One frame: → [x, z]; this.h = height above the street. */
  move(p, dt, x, z) {
    if (this.auto) { if (Math.hypot(p.input.moveX, p.input.moveY) > 0.5) this.auto = null; else return this.steer(p, dt); }   // the stick takes over
    if (this.lift > 0) { const k = Math.min(this.lift, dt * 45); this.lift -= k; this.h += k; }
    const f = p.input.moveY, s = p.input.moveX, len = Math.min(1, Math.hypot(f, s)), goal = len * (14 + Math.min(330, this.h * 0.75)); this.v += (goal - this.v) * (1 - Math.exp(-dt * (len ? 1.6 : 5))); if (this.v < 0.05) return [x, z]; if (len > 0.02) this.dir = [f / Math.hypot(f, s), s / Math.hypot(f, s)]; const [a, b] = this.dir || [1, 0], k = this.v * dt, c = Math.cos(p.pitch);
    this.h = Math.max(1.5, Math.min(MAX, this.h + Math.sin(p.pitch) * a * k)); const E = inAms(x) ? [-72400, -56000, -2300, 9000] : [-23000, 24000, -19500, 20500]; return [Math.max(E[0], Math.min(E[1], x + (b * Math.cos(p.yaw) - a * Math.sin(p.yaw) * c) * k)), Math.max(E[2], Math.min(E[3], z + (-b * Math.sin(p.yaw) - a * Math.cos(p.yaw) * c) * k))];
  }
  update(x, z) {
    const st = this.city.stream, want = this.h > 90 ? Math.min(4300, 2600 + this.h * 4) : this.far0; if (Math.abs(want - st.far) > 250) st.far = want;
    if (this.index) { const T = 4000, need = new Set(); for (let i = Math.floor((x - 2600) / T); i <= Math.floor((x + 2600) / T); i++) for (let j = Math.floor((z - 2600) / T); j <= Math.floor((z + 2600) / T); j++) { const k = `${i}_${j}`; if (!this.index.b.has(k)) continue; need.add(k); if (!this.tiles.has(k)) this.plane(k, `air/${k}`, i * T, j * T, T, T, -0.7, -15); } for (const [k, t] of this.tiles) if (k !== 'all' && !need.has(k)) { t.removeFromParent(); t.material.uniforms.map.value?.dispose(); t.material.dispose(); t.geometry.dispose(); this.tiles.delete(k); this.photos(); } }
    const R = this.city.root.position; for (const a of this.air?.values() || []) a.at.value.set(R.x + a.i * 4000, R.z + a.j * 4000, 4000, 1);
  }
}
