// Berlin Life — the show outfit of the David figure: a piano-key scarf and a jacket full of little lights
// (New Year's Eve 1989 at the Wall). Clothes only: the face of the figure is invented, not a likeness.
import * as THREE from 'three';

function keys() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 64, 512); g.fillStyle = '#15161a';
  for (let i = 0; i < 28; i++) { const y = i * 18.3; g.fillRect(0, y, 64, 1.6); if (![2, 6].includes(i % 7)) g.fillRect(0, y + 13, 38, 10); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function dressHoff(fig) {
  const chest = fig.bones.spine_03; if (!chest || fig.lights) return;
  fig.body.updateMatrixWorld(true);
  const holder = new THREE.Group(); holder.name = 'HoffOutfit'; fig.body.add(holder); holder.updateMatrixWorld(true);
  const neck = fig.rest.neck_01.wp, mat = new THREE.MeshStandardMaterial({ name: 'PersonScarf', map: keys(), roughness: 0.8, side: THREE.DoubleSide }); mat.userData.people = true;
  const strip = (pts, w) => {                                                     // ribbon along a curve, facing outwards from the spine
    const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = 26, P = [], U = [], I = [];
    for (let i = 0; i <= n; i++) { const t = i / n, c = cv.getPoint(t), d = cv.getTangent(t), out = new THREE.Vector3(c.x * 0.6, 0, c.z - neck.z + 0.02).normalize(), s = d.cross(out).normalize().multiplyScalar(w / 2);
      P.push(c.x - s.x, c.y - s.y, c.z - s.z, c.x + s.x, c.y + s.y, c.z + s.z); U.push(0, t * 2.4, 1, t * 2.4); if (i < n) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return new THREE.Mesh(g, mat);
  };
  const y = neck.y, z = neck.z, f = z + 0.205;
  holder.add(strip([[-0.10, y - 0.50, f + 0.005], [-0.105, y - 0.28, f + 0.02], [-0.10, y - 0.08, f - 0.03], [-0.095, y + 0.035, z + 0.05], [0, y + 0.06, z - 0.09], [0.095, y + 0.035, z + 0.05], [0.10, y - 0.08, f - 0.03], [0.105, y - 0.28, f + 0.02], [0.10, y - 0.56, f + 0.005]], 0.105));
  // Lights sewn on the jacket: points close to the front and the sleeves' shoulders.
  const L = []; for (let i = 0; i < 90; i++) { const a = (i * 2.399) % 6.283, h = y - 0.06 - ((i * 0.618) % 1) * 0.46, w = 0.235 + 0.03 * Math.sin((y - h) * 7), dz = 0.2; const x = Math.cos(a) * w, zz = z + 0.03 + Math.sin(a) * dz; if (Math.abs(x) < 0.15 && zz > z) continue; L.push(x * 1.06, h, zz * 1.0 + Math.sign(Math.sin(a)) * 0.02); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3));
  const pm = new THREE.PointsMaterial({ name: 'PersonLights', color: 0xffe7a8, size: 0.034, sizeAttenuation: true, toneMapped: false, fog: true }); pm.userData.people = true;
  const pts = new THREE.Points(g, pm); holder.add(pts); fig.lights = pts;
  chest.attach(holder); fig.info = { ...fig.info, fixed: true };
}
export function twinkle(fig, now) { if (fig?.lights) fig.lights.material.size = 0.028 + 0.012 * (0.5 + 0.5 * Math.sin(now * 0.006)); }
