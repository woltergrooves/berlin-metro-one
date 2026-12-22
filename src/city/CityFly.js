// Berlin Life — CityFly: god mode, fly freely over the whole city (GOD menu → "Fly over the city", or key F).
// Stick = fly where you look, faster the higher you are. The yellow button lands you on the ground below. While you fly, the map picture of the
// whole of Berlin lies under the houses, so that there is ground everywhere, also where no tiles are loaded (public/assets/city/map0.webp, m/b).
import * as THREE from 'three';
import { H, heightUniforms } from './CityHeights.js';
const base = new URL('/assets/city/', location.href).href, MAX = 1500;
export class CityFly {
  constructor(city) { this.city = city; this.on = false; this.h = 0; this.v = 0; this.tiles = new Map(); this.group = new THREE.Group(); this.group.name = 'City_FlyGround'; this.group.visible = false; city.root.add(this.group); this.index = null; }
  start(h = 40) { this.on = true; this.h = 0; this.lift = h; this.v = 0; this.group.visible = true; this.load(); }
  stop() { this.on = false; this.h = 0; this.group.visible = false; for (const t of this.tiles.values()) { t.removeFromParent(); t.material.uniforms.map.value?.dispose(); t.material.dispose(); } this.tiles.clear(); this.city.stream.far = this.far0 ?? this.city.stream.far; }
  async load() { this.far0 ??= this.city.stream.far; if (!this.index) { const j = await fetch(base + 'map.json').then(r => r.json()).catch(() => null); if (!j) return; this.index = { o: j.o, w: j.w, h: j.h, b: new Set(j.b) }; } if (this.on && !this.tiles.has('all')) { const m = this.index; this.plane('all', 'map0', m.o[0], m.o[1], m.w * 16, m.h * 16, -1.2, -20); } }
  plane(key, file, x, z, w, h, y, order) {
    const m = new THREE.ShaderMaterial({ name: 'City_FlyGround', depthWrite: false, uniforms: { ...heightUniforms, map: { value: null }, day: { value: 1 }, fogC: { value: new THREE.Color() }, fogR: { value: new THREE.Vector2(1, 2) } },
      vertexShader: '#include <common>\nvarying vec2 u; varying float d; void main(){ u = uv; vec4 p = modelViewMatrix * vec4(position, 1.); ' + (H.off ? '' : 'if (chO.z > .5) p.xyz += viewMatrix[1].xyz * cityHeight((modelMatrix * vec4(position, 1.)).xz); ') + 'd = -p.z; gl_Position = projectionMatrix * p; }',
      fragmentShader: `uniform sampler2D map; uniform float day; uniform vec3 fogC; uniform vec2 fogR; varying vec2 u; varying float d; void main(){ vec3 c = texture2D(map, u).rgb; float g = clamp((c.g - max(c.r, c.b)) * 7., 0., 1.), w = clamp((c.b - c.r) * 6., 0., 1.), l = dot(c, vec3(.3, .6, .1));
        vec3 o = mix(vec3(.34, .33, .31) * (.55 + .5 * smoothstep(1., .72, l)), vec3(.15, .2, .085) * (.7 + l * .5), g); o = mix(o, vec3(.045, .085, .1), w); o *= .06 + .94 * day; gl_FragColor = vec4(mix(o, fogC, smoothstep(fogR.x, fogR.y, d)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` }); m.userData.outdoor = true;
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h, ...(w > 5000 ? [150, 130] : [62, 62])).rotateX(-Math.PI / 2), m); o.position.set(x + w / 2, y, z + h / 2); o.renderOrder = order; o.visible = false; o.name = 'City_FlyGround'; this.group.add(o); this.tiles.set(key, o);
    new THREE.TextureLoader().load(`${base}${file}.webp`, t => { if (this.tiles.get(key) !== o) return t.dispose(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; m.uniforms.map.value = t; o.visible = true; });
  }
  /** One frame: → [x, z]; this.h = height above the street. */
  move(p, dt, x, z) {
    if (this.lift > 0) { const k = Math.min(this.lift, dt * 45); this.lift -= k; this.h += k; }
    const f = p.input.moveY, s = p.input.moveX, len = Math.min(1, Math.hypot(f, s)), goal = len * (14 + Math.min(330, this.h * 0.75)); this.v += (goal - this.v) * (1 - Math.exp(-dt * (len ? 1.6 : 5))); if (this.v < 0.05) return [x, z]; if (len > 0.02) this.dir = [f / Math.hypot(f, s), s / Math.hypot(f, s)]; const [a, b] = this.dir || [1, 0], k = this.v * dt, c = Math.cos(p.pitch);
    this.h = Math.max(1.5, Math.min(MAX, this.h + Math.sin(p.pitch) * a * k)); return [Math.max(-23000, Math.min(24000, x + (b * Math.cos(p.yaw) - a * Math.sin(p.yaw) * c) * k)), Math.max(-19500, Math.min(20500, z + (-b * Math.sin(p.yaw) - a * Math.cos(p.yaw) * c) * k))];
  }
  update(x, z) {
    const st = this.city.stream, want = this.h > 90 ? Math.min(4300, 2600 + this.h * 4) : this.far0; if (Math.abs(want - st.far) > 250) st.far = want;
    if (this.index) { const T = 4000, need = new Set(); for (let i = Math.floor((x - 2600) / T); i <= Math.floor((x + 2600) / T); i++) for (let j = Math.floor((z - 2600) / T); j <= Math.floor((z + 2600) / T); j++) { const k = `${i}_${j}`; if (!this.index.b.has(k)) continue; need.add(k); if (!this.tiles.has(k)) this.plane(k, `m/b${k}`, i * T, j * T, T, T, -0.7, -15); } for (const [k, t] of this.tiles) if (k !== 'all' && !need.has(k)) { t.removeFromParent(); t.material.uniforms.map.value?.dispose(); t.material.dispose(); t.geometry.dispose(); this.tiles.delete(k); } }
    const g = globalThis.__berlinMetroGame, fog = g?.scene?.fog, d = globalThis.BerlinRender?.daylight ?? 1; for (const t of this.tiles.values()) { const u = t.material.uniforms; u.day.value = Math.min(1, d * 1.5); if (fog) { u.fogC.value.copy(fog.color); u.fogR.value.set(fog.near, fog.far); } }
  }
}
