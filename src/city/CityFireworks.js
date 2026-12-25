// Berlin Life — CityFireworks (23 Dec 2026): New Year's Eve over the whole city. One draw call; rockets everywhere, a few from dusk, hundreds at midnight.
// The bang comes later the further away it is (340 m/s). Console: BerlinDev.Fireworks.test() for one minute of midnight.
import * as THREE from 'three';
import { clock } from '../state/Clock.js';
import { season } from '../state/Season.js';
import { Ambience } from '../systems/Ambience.js';
import { People } from '../people/People.js';

const PER = 110, COL = [['#ffd98a', '#fff4d8'], ['#ff4a5a', '#ffd34a'], ['#5ac8ff', '#ffffff'], ['#6aff8a', '#fff0a0'], ['#c88aff', '#ff8ad0'], ['#ff9a3a', '#ffe2a0']];
export class CityFireworks {
  constructor(group) { this.group = group; this.i = 0; this.wait = 0; this.n = People.mobile() ? 26 : 44; this.end = 0; (globalThis.BerlinDev ??= {}).Fireworks = { test: (s = 60) => { this.end = performance.now() + s * 1000; } }; }
  make() {
    const N = this.n * PER, g = this.g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['aV', 3], ['aC', 3], ['aT', 2]]) { const a = new THREE.BufferAttribute(new Float32Array(N * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.attributes.aT.array.fill(-99); this.u = { t: { value: 0 }, s: { value: 1 } };
    const m = new THREE.ShaderMaterial({ name: 'City_Fireworks', uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec3 aV, aC; attribute vec2 aT; uniform float t, s; varying vec4 c; void main() { float q = t - aT.x, L = aT.y; vec3 p = position; float a = 0.; if (q > 0. && q < L) { float k = (1. - exp(-1.7 * q)) / 1.7; p += aV * k - vec3(0., 1.9 * q * q, 0.); a = pow(1. - q / L, 1.2) * (q > L * .55 ? .55 + .45 * sin(q * 40. + position.x * 9. + aV.x * 50.) : 1.); } a *= .2 + .8 * min(1., q * 3.5); vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = a > 0. ? clamp(s * 3.2 / -mv.z, 2.6, 22.) : 0.; if (a <= 0.) gl_Position = vec4(2., 2., 2., 1.); c = vec4(aC * (q < .25 ? 3. : 1.8), a); }`, fragmentShader: 'varying vec4 c; void main() { float l = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c.rgb, c.a * smoothstep(1., .1, l));\n#include <colorspace_fragment>\n}' });
    m.userData.outdoor = true; this.m = new THREE.Points(g, m); this.m.frustumCulled = false; this.m.renderOrder = 6; this.group.add(this.m);
  }
  /** Rockets per second at this hour. */
  rate() { if (performance.now() < this.end) return 5; if (season.md !== 1231 && season.md !== 101) return 0; const h = clock.minute / 60; if (season.md === 101 && h > 4) return 0; if (h > 23.9 || h < 0.6) return 6; if (h < 1.5) return 2.2; if (h < 4) return 0.4; return h > 22 ? 0.8 : h > season.down ? 0.25 : 0; }
  burst(x, z) {
    const a = Math.random() * 6.283, d = 60 + Math.random() ** 1.5 * 800, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d, H = 80 + Math.random() * 90, t = this.u.t.value, o = (this.i++ % this.n) * PER, A = this.g.attributes, [c1, c2] = COL[(Math.random() * COL.length) | 0].map(q => new THREE.Color(q)), v = 48 + Math.random() * 46, willow = Math.random() < 0.25, L = willow ? 3.6 : 2.1;
    for (let i = 0; i < PER; i++) { const k = o + i, up = i < 14; let vx, vy, vz; if (up) { A.position.setXYZ(k, X, H * i / 14, Z); vx = vz = 0; vy = 1; A.aT.setXY(k, t + i * 0.085, 0.4); A.aC.setXYZ(k, 1, 0.7, 0.35); } else { const y = 1 - 2 * (i - 13.5) / (PER - 14), q = i * 2.39996, r = Math.sqrt(1 - y * y), s = v * (0.86 + Math.random() * 0.2) * (i % 3 ? 1 : 0.55); vx = Math.cos(q) * r * s; vy = y * s; vz = Math.sin(q) * r * s; A.position.setXYZ(k, X, H, Z); A.aT.setXY(k, t + 1.2, L * (0.75 + Math.random() * 0.35)); const c = i % 3 ? c1 : c2; A.aC.setXYZ(k, c.r, c.g, c.b); } A.aV.setXYZ(k, vx, vy, vz); }
    for (const k in A) { A[k].clearUpdateRanges(); A[k].needsUpdate = true; } this.bang(1.2 + d / 340, d, a);
  }
  bang(wait, d, a) { const c = Ambience.ctx; if (!c || c.state !== 'running' || document.hidden) return; if (!this.buf) { const b = this.buf = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate), q = b.getChannelData(0); let l = 0; for (let i = 0; i < q.length; i++) { l += ((Math.random() * 2 - 1) - l) * 0.25; q[i] = l * 3 * Math.exp(-i / c.sampleRate * 6); } } const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); s.buffer = this.buf; s.playbackRate.value = 0.8 + Math.random() * 0.5; f.type = 'lowpass'; f.frequency.value = Math.max(260, 3800 - d * 4.5); g.gain.value = Math.min(0.7, 60 / (d + 60)); s.connect(f).connect(g); const p = c.createStereoPanner?.(); if (p) { p.pan.value = Math.sin(a) * 0.6; g.connect(p).connect(Ambience.master); } else g.connect(Ambience.master); s.start(c.currentTime + wait); }
  update(dt, x, z) {
    const r = this.rate(); if (!r && !this.m) return; if (!this.m) this.make(); this.u.t.value += dt; this.u.s.value = innerHeight * 0.9; if (r > 0 && (this.wait -= dt) <= 0) { this.wait = (0.4 + Math.random() * 1.2) / r; this.last = this.u.t.value; this.burst(x, z); } this.m.visible = this.u.t.value - (this.last ?? -99) < 6;
    const h = clock.minute; if (season.md === 1231 && h < 3 && this.greet !== clock.dayNumber) { this.greet = clock.dayNumber; globalThis.__berlinMetroGame?.ui?.notify?.('🎆 Frohes neues Jahr!'); }
  }
  sleep() { if (this.m) this.m.visible = false; }
}
