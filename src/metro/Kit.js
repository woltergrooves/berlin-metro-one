// Berlin Life — Kit: builds things out of many simple pieces and hands them over as one mesh per material, so that a whole station part costs a few draw calls.
import * as THREE from 'three';
import { mergeGeometries } from '../vendor/utils/BufferGeometryUtils.js';
import { MaterialBase } from '../state/MaterialBase.js';

export class Kit {
  constructor() { this.parts = new Map(); }
  add(mat, geo) { if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(geo); }
  box(mat, sx, sy, sz, x, y, z, uvScale = 0, ry = 0) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    if (uvScale) MaterialBase.station.boxUV(g, uvScale);
    if (ry) g.rotateY(ry);
    g.translate(x, y, z); this.add(mat, g); return g;
  }
  /** Upright wall along x at z, with its good side towards the track or the platform. */
  wallX(mat, x0, x1, y0, y1, z, facing, W = 3, H = 4.4, Y0 = -0.2) {
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, (x0 + u * (x1 - x0)) / W, (y0 + v * (y1 - y0) - Y0) / H); }
    if (facing < 0) g.rotateY(Math.PI);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, z); this.add(mat, g);
  }
  /** Level plane: a floor looks up, a ceiling looks down. */
  flat(mat, x0, x1, z0, z1, y, up = true, tile = 4) {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * (x1 - x0)) / tile, (z0 + uv.getY(i) * (z1 - z0)) / tile);
    g.rotateX(up ? -Math.PI / 2 : Math.PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); this.add(mat, g);
  }
  plane(mat, w, h, matrix) { const g = new THREE.PlaneGeometry(w, h); g.applyMatrix4(matrix); this.add(mat, g); }
  /** A sheet w × h at (x, y, z), turned by ry around the upright axis. */
  sheet(mat, w, h, x, y, z, ry = 0) { const g = new THREE.PlaneGeometry(w, h); if (ry) g.rotateY(ry); g.translate(x, y, z); this.add(mat, g); return g; }
  /** A round post, standing with its middle at (x, y, z). */
  post(mat, r, h, x, y, z, sides = 10) { const g = new THREE.CylinderGeometry(r, r, h, sides); g.translate(x, y, z); this.add(mat, g); return g; }
  /** A bar of size t from point a to point b. */
  bar(mat, a, b, t = 0.08) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), g = new THREE.BoxGeometry(t, t, A.distanceTo(B)); g.applyMatrix4(new THREE.Matrix4().lookAt(B, A, new THREE.Vector3(0, 1, 0))); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); this.add(mat, g); return g;
  }
  build(name) {
    const group = new THREE.Group(); group.name = name;
    for (const [mat, geos] of this.parts) {
      const clean = geos.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); if (!n.attributes.uv) n.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)); return n; });
      const merged = mergeGeometries(clean, false); clean.forEach(g => g.dispose()); geos.forEach(g => g.dispose());
      if (!merged) continue;
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mat); mesh.name = name + ':' + mat.name; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      mesh.receiveShadow = true; mesh.castShadow = !!this.open && !mat.transparent; group.add(mesh);
    }
    return group;
  }
}
