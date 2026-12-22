// Berlin Life — CityGrass (Dec 2026): blades of grass and a few daisies on the lawns around you. One draw call; tufts stand on a fixed grid,
// so nothing jumps when you walk. Only where the ground really is grass (CityStream.nav = green).
import * as THREE from 'three';
import { U } from './CityMaterials.js';
const CELL = 0.44, h = (a, b) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
function blades() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) { const x = 8 + r() * 240, H = 34 + r() * 84 * (1 - Math.abs(x - 128) / 190), b = (r() - 0.5) * 42, w = 2.2 + r() * 2.6, l = r(); g.fillStyle = `hsl(${70 + l * 18},${26 + r() * 12}%,${23 + l * 13}%)`; g.beginPath(); g.moveTo(x - w, 128); g.quadraticCurveTo(x - w * 0.4, 128 - H * 0.6, x + b, 128 - H); g.quadraticCurveTo(x + w, 128 - H * 0.55, x + w, 128); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 2; return t;
}
export class CityGrass {
  constructor(group, stream, low) {
    this.stream = stream; this.R = low ? 9 : 15; const N = this.N = Math.ceil((this.R * 2 / CELL) ** 2 * 0.8), P = [], T = [], I = []; for (const a of [0, 1.05, 2.1]) { const c = Math.cos(a) * 0.27, s = Math.sin(a) * 0.27, o = P.length / 3; P.push(-c, 0, -s, c, 0, s, c, 0.19, s, -c, 0.19, -s); T.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); geo.setIndex(I);
    const mat = new THREE.MeshLambertMaterial({ name: 'City_Grass', map: blades(), alphaTest: 0.42, side: THREE.DoubleSide }); mat.userData.outdoor = true; mat.onBeforeCompile = s => { s.uniforms.time = U.time; s.vertexShader = 'uniform float time;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec2 gp = instanceMatrix[3].xz; transformed.xz += position.y * position.y * 2.2 * vec2(sin(time * 1.7 + gp.x * .9 + gp.y * .4), cos(time * 1.3 + gp.y * .8)) * .5; { vec3 gv = -(modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz; float up = dot(normalize(gv), (viewMatrix * vec4(0., 1., 0., 0.)).xyz); transformed.y *= 1. - smoothstep(.34, .62, up); }   // from above you would see stars: there the blades lie down\n#endif'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);'); };
    const m = this.m = new THREE.InstancedMesh(geo, mat, N); Object.assign(m, { name: 'City_Grass', count: 0, frustumCulled: false, receiveShadow: true }); m.setColorAt(0, new THREE.Color(1, 1, 1)); group.add(m);
  }
  update(x, z) {
    if (this.at && Math.hypot(x - this.at[0], z - this.at[1]) < 1.1 && this.n === this.stream.tiles.size) return; this.at = [x, z]; this.n = this.stream.tiles.size;
    const R = this.R, m = this.m, M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color(), i0 = Math.floor((x - R) / CELL), i1 = Math.ceil((x + R) / CELL), j0 = Math.floor((z - R) / CELL), j1 = Math.ceil((z + R) / CELL); let n = 0;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = h(i, j), b = h(j + 911, i), X = (i + a) * CELL, Z = (j + b) * CELL, d = Math.hypot(X - x, Z - z); if (d > R || n >= this.N || this.stream.nav(X, Z) !== 5 || this.stream.nav(X + 0.45, Z) !== 5 || this.stream.nav(X - 0.45, Z) !== 5 || this.stream.nav(X, Z + 0.45) !== 5 || this.stream.nav(X, Z - 0.45) !== 5) continue; const k = h(i >> 3, j >> 3), f = Math.min(1, (R - d) / 9) * (0.45 + a * 0.55) * (0.6 + k * 0.6); if (f < 0.08) continue; q.setFromAxisAngle(Y, b * 6.28); m.setMatrixAt(n, M.compose(p.set(X, -0.01, Z), q, s.set(0.8 + b * 0.5, f, 0.8 + b * 0.5))); m.setColorAt(n++, c.setRGB(0.66 + a * 0.2 + k * 0.12, 0.6 + b * 0.16, 0.66 + a * 0.16)); }
    m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
