// Berlin Life — CityWeather (23 Dec 2026, roadmap 13): what comes down, and what it sounds like. How much: Season.js (the real weather of Berlin).
//   one draw call: a box of 26 × 16 × 26 m that goes with you; everything that leaves it on one side comes in on the other
//   rain falls in streaks with the wind, snow in flakes that wander · in a tram or a car it stays outside
import * as THREE from 'three';
import { season } from '../state/Season.js';
import { U } from './CityMaterials.js';
import { Ambience } from '../systems/Ambience.js';
import { People } from '../people/People.js';
import { held } from '../state/Held.js';

export class CityWeather {
  constructor(group) {
    const n = this.n = People.mobile() ? 900 : 1700, g = new THREE.InstancedBufferGeometry(), S = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) S[i] = Math.random(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 4)); g.instanceCount = 0;
    this.u = { t: { value: 0 }, wind: { value: new THREE.Vector2() }, snow: { value: 0 }, near: { value: 0 }, light: { value: 1 }, fall: { value: 0 } };
    const m = new THREE.ShaderMaterial({ name: 'City_Weather', uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute vec4 aS; uniform float t, snow, near, fall; uniform vec2 wind; varying vec2 q; varying float a;
      void main() { vec3 B = vec3(26., 16., 26.), v = snow > .5 ? vec3(wind.x * .5, -1.1 - aS.w * .6, wind.y * .5) : vec3(wind.x * .35, -8.5 - aS.w * 2.5, wind.y * .35), p = aS.xyz * B + vec3(v.x, 0., v.z) * t + vec3(0., v.y, 0.) * fall * (snow > .5 ? 1. : 1.); if (snow > .5) p.xz += vec2(sin(t * .9 + aS.w * 40.), cos(t * .7 + aS.x * 40.)) * .5;
        p = mod(p - cameraPosition, B) - B * .5; float d = length(p.xz); a = smoothstep(13., 9., d) * smoothstep(near, near + .4, d); vec3 w = cameraPosition + p, to = normalize(vec3(p.z, 0., -p.x)); q = position.xy;
        vec4 mv = viewMatrix * vec4(w, 1.); if (snow > .5) { float s = .011 + .012 * aS.w; mv.xy += (position.xy - vec2(0., .5)) * vec2(1., 2.) * s; } else { vec3 dir = normalize(v); mv = viewMatrix * vec4(w + to * position.x * .0035 - dir * position.y * (.28 + .3 * aS.w), 1.); } gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'uniform float snow, light; varying vec2 q; varying float a; void main() { float k = snow > .5 ? smoothstep(1., .35, length(vec2(q.x, q.y * 2. - 1.))) * .9 : (1. - abs(q.x)) * .3 * sin(q.y * 3.14); gl_FragColor = vec4(vec3(mix(.62, .95, snow) * (.28 + .72 * light)), k * a);\n#include <colorspace_fragment>\n}' });
    m.userData.outdoor = true; const o = this.m = new THREE.Mesh(g, m); o.name = 'City_Weather'; o.frustumCulled = false; o.renderOrder = 5; group.add(o); this.s = null;
  }
  update(dt, night, covered) {
    this.on = true; const k = Math.max(season.rain, season.snowing), u = this.u; U.rain.value = season.rain; this.m.visible = k > 0.03; this.sound(covered); if (!this.m.visible) return; this.m.geometry.instanceCount = Math.round(this.n * Math.min(1, 0.25 + k)); u.snow.value = season.snowing > season.rain ? 1 : 0; u.t.value = (u.t.value + dt) % 3600; u.fall.value = u.t.value; const w = Math.min(9, season.wind / 3.6); u.wind.value.set(w * 0.8, w * 0.35); u.near.value = covered ? 2.6 : held.dry ? 1.15 : 0.3; u.light.value = 1 - night * 0.75;
  }
  /** Rain on the street: noise in two bands, softer inside a vehicle, a dull drumming under an umbrella. */
  sound(covered) {
    const c = Ambience.ctx; if (!c || c.state !== 'running') return; if (!this.s) { if (season.rain < 0.05) return; const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.02 ? 1 : 0.34); const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3400; f.Q.value = 0.35; const g = c.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(Ambience.master); s.start(); this.s = { f, g }; }
    this.s.g.gain.setTargetAtTime(document.hidden || !this.on ? 0 : 0.12 * season.rain * (covered ? 0.5 : held.dry ? 1.25 : 1), c.currentTime, 0.8); this.s.f.frequency.setTargetAtTime(covered ? 900 : held.dry ? 1700 : 3400, c.currentTime, 0.5);
  }
  sleep() { this.on = false; if (this.s) this.s.g.gain.setTargetAtTime(0, Ambience.ctx.currentTime, 0.4); }
}
