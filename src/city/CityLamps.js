// Berlin Life — CityLamps (31 Dec 2026): the street lamps of the whole city as soft points, seen from the air, from a roof or down a long street. One call for all of them, only after dark.
// They stand every SPACE metres along the real streets (nav/car.bin, the net for the car; CityWorker.js, `lampsAt`), left and right in turn. Close by the surveyed lamps have a light of their own (CityLife.js),
// so these come up between 130 and 220 m. On top of what is higher than 95 m stands a red one, as the air traffic wants it.
import * as THREE from 'three';
import { U } from './CityMaterials.js';

const MOVE = 450, MAX = 26000;
export class CityLamps {
  constructor(stream) { this.stream = stream; this.x = 1e9; this.z = 0; this.busy = false; this.tops = []; this.on = false; }
  mesh() {
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAX * 3), 3)); g.setAttribute('aL', new THREE.BufferAttribute(new Uint8Array(MAX), 1)); g.setDrawRange(0, 0);
    const m = new THREE.PointsMaterial({ name: 'City_Lamps', size: 1, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false }); m.userData.outdoor = true;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { night: U.night, reach: (this.reach = { value: new THREE.Vector2(3600, 1) }), tall: (this.tall = { value: 900 }) });
      s.vertexShader = 'attribute float aL; uniform float night, tall; uniform vec2 reach; varying vec4 vC;\n' + s.vertexShader.replace('#include <fog_vertex>', `float D = length(mvPosition.xyz), red = step(1.5, aL), px = tall * (red > .5 ? 1.5 : 1.1) / D; gl_PointSize = clamp(px * 2.4, tall * (red > .5 ? .009 : .0042), tall * .02);
        float fade = (1. - smoothstep(reach.x * .55, reach.x, D)) * (red > .5 ? 1. : smoothstep(130., 220., D)); if (red > .5) fade = 1. - smoothstep(6000., 14000., D); vC = vec4(red > .5 ? vec3(1., .10, .05) : aL > .5 ? vec3(1., .90, .74) : vec3(1., .66, .32), fade * night * reach.y * min(1., red * .9 + .30 + px * px / (tall * tall * .00002))); if (vC.a < .004) gl_Position = vec4(0., 0., -2., 1.);`);
      s.fragmentShader = 'varying vec4 vC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'vec2 q = gl_PointCoord - .5; float r = length(q) * 2., k = exp(-r * r * 9.) * .85 + max(0., 1. - r) * .16; outgoingLight = vC.rgb * k * vC.a; diffuseColor.a = 1.;\n#include <opaque_fragment>'); };
    m.customProgramCacheKey = () => 'city-lamps'; const o = this.points = new THREE.Points(g, m); o.name = 'City_Lamps'; o.frustumCulled = false; o.renderOrder = 520; this.stream.group.add(o);
  }
  /** Tops of the towers: [x, y, z, …] in city metres. */
  high(tops) { this.tops = tops || []; this.x = 1e9; }
  update(x, z) {
    const S = this.stream, n = S.region ? 0 : U.night.value, on = n > 0.03 && !S.low; if (this.points) this.points.visible = on; if (!on) return; if (!this.points) this.mesh(); if (this.tall) { const g = globalThis.__berlinMetroGame, r = g?.renderer, f = g?.scene?.fog; if (r) this.tall.value = r.domElement.height; if (f) { this.reach.value.set(Math.min(4200, Math.max(300, f.far * 1.6)), 1); } }
    if (this.busy || Math.hypot(x - this.x, z - this.z) < MOVE) return; this.busy = true; S.post({ lamps: S.lampUrl, x, z, r: Math.min(4200, S.far * 1.25) }, r => { this.busy = false; this.x = x; this.z = z; if (!r?.lamps) return; const P = this.geo.attributes.position, L = this.geo.attributes.aL, q = r.lamps; let n = 0; for (let i = 0; i < this.tops.length && n < 600; i += 3) if (this.tops[i + 1] > 95 && Math.hypot(this.tops[i] - x, this.tops[i + 2] - z) < 14000) { P.array.set([this.tops[i], this.tops[i + 1] + 1.5, this.tops[i + 2]], n * 3); L.array[n++] = 2; }
      for (let i = 0; i < q.length && n < MAX; i += 3) { P.array[n * 3] = q[i]; P.array[n * 3 + 1] = 7.6; P.array[n * 3 + 2] = q[i + 1]; L.array[n++] = q[i + 2]; } P.needsUpdate = L.needsUpdate = true; this.geo.setDrawRange(0, n); S.stats.lamps = n; }, 950);
  }
}
