// Berlin Life — Contact (1 Jan 2027): the dark place where a thing touches the ground. Without it everything floats, above all under a grey sky when the sun throws no shadow.
//   shape('box')    a rectangle with soft edges: cars, benches, cabinets. Scale = length and width of the thing × GROW, the darkness runs out just beside it
//   shape('round')  a trunk, a post, a bin: darkest right at the foot
// One small picture each, no light is worked out: the cheapest way to have ambient occlusion on every setting. Ultra adds the real thing on top (PostFX.js).
import * as THREE from 'three';

/** How much larger than the thing the picture has to be, so that its soft edge lies outside. */
export const GROW = 1.34;
const N = 64, made = {}; let geo = null;
function draw(kind) {
  const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), im = x.createImageData(N, N), E = 1 / GROW, soft = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = Math.abs((i + 0.5) / N * 2 - 1), v = Math.abs((j + 0.5) / N * 2 - 1); let a;
    if (kind === 'box') { const dx = Math.max(0, u - E * 0.8), dy = Math.max(0, v - E * 0.72), d = Math.hypot(dx / (1 - E * 0.8), dy / (1 - E * 0.72)); a = 0.86 * soft(1 - d) ** 1.25; }
    else { const r = Math.hypot(u, v); a = 0.72 * soft(1 - r) ** 1.7 + 0.16 * soft(1 - r * 1.9); }
    im.data[(j * N + i) * 4 + 3] = Math.round(255 * a);
  }
  x.putImageData(im, 0, 0); return new THREE.CanvasTexture(c);
}
export function shape(kind) {
  geo ||= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const material = (made[kind] ||= (() => { const m = new THREE.MeshBasicMaterial({ name: 'ContactShadow', map: draw(kind), transparent: true, depthWrite: false, toneMapped: false, ...(kind === 'box' ? { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 } : {}) }); m.userData.people = m.userData.outdoor = m.userData.shared = true; return m; })());
  return { geometry: geo, material };
}
/** Many at once: put(x, y, z, yaw, length, width) between begin() and end(). */
export class Contacts {
  constructor(group, kind, max, name) { const s = shape(kind), m = this.m = new THREE.InstancedMesh(s.geometry, s.material, max); m.name = name; m.frustumCulled = false; m.renderOrder = 1; m.count = 0; group.add(m); this.max = max; this.n = 0; this.M = new THREE.Matrix4(); }
  begin() { this.n = 0; return this; }
  put(x, y, z, yaw, l, w) { if (this.n >= this.max) return; const c = Math.cos(yaw), s = Math.sin(yaw); this.m.setMatrixAt(this.n++, this.M.set(l * c, 0, w * s, x, 0, 1, 0, y, -l * s, 0, w * c, z, 0, 0, 0, 1)); }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; }
}
