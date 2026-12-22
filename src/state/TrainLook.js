// Berlin Life — TrainLook (22 Dec 2026): the U-Bahn cars get glossy paint, steel, moquette seats and doors you can look through.
// The models colour every part from a 4 × 4 palette (one flat texel per part), so the shader knows from the palette cell what a part is made of.
import * as THREE from 'three';

const glass = new THREE.MeshStandardMaterial({ name: 'TrainDoorGlass', color: '#13232a', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.34, depthWrite: false, envMapIntensity: 1.6, side: THREE.DoubleSide }); glass.userData.outdoor = true;
const pane = new Map();
function dress(m) {
  m.userData.outdoor = true; m.roughness = 0.45; m.metalness = 0; m.envMapIntensity = 1.15;
  m.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 vTp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTp = position;');
    s.fragmentShader = `varying vec3 vTp; float tR, tM;
      float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `
        { vec2 c = floor(vMapUv * 4.0); float id = c.x + c.y * 4.0; tR = 0.5; tM = 0.0; vec3 n = abs(normalize(cross(dFdx(vTp), dFdy(vTp))));
          if (id == 12.0 || id == 2.0) { tR = 0.2; float low = smoothstep(0.95, 0.25, vTp.y); float streak = 0.5 + 0.5 * h21(floor(vTp.xz * 26.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.12, 0.07), low * 0.3 * streak); tR += low * 0.35;
            if (n.y > 0.7) { diffuseColor.rgb *= 0.72; tR = 0.7; } }                                                  // paint: gloss, road dirt low down, dull roof
          else if (id == 7.0 || id == 10.0 || id == 13.0) { tR = 0.12; tM = 0.1; }                                      // dark glass and rubber
          else if (id == 0.0 || id == 1.0 || id == 14.0) { tR = 0.32; tM = 0.75; }                                       // steel
          else if (id == 9.0) { vec2 q = (n.y > 0.5 ? vTp.xz : n.x > 0.5 ? vTp.zy : vTp.xy) * 24.0; q += 0.45 * sin(q.yx * 1.7); vec2 k = floor(q); float r = h21(k + floor(h21(k * 0.5) * 2.0)); // seats: small bright marks on blue
            vec3 a = r < 0.5 ? vec3(0.03, 0.07, 0.2) : r < 0.66 ? vec3(0.02, 0.02, 0.03) : r < 0.78 ? vec3(0.45, 0.04, 0.05) : r < 0.9 ? vec3(0.5, 0.52, 0.55) : vec3(0.06, 0.22, 0.5); diffuseColor.rgb = a; tR = 0.95; }
          else if (id == 8.0) { float g = h21(floor(vTp.xz * 90.0)); diffuseColor.rgb *= 0.75 + 0.5 * g; tR = 0.75; }            // speckled floor and under-frame
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = tR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = tM;');
  };
  m.customProgramCacheKey = () => 'berlin-train'; m.needsUpdate = true;
}
/** One time per loaded train model (BlenderTrainsV1). */
export function dressTrain(root) {
  const seen = new Set(); root.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (!seen.has(m)) { seen.add(m); if (m.name === 'BVG_Painted_Metal_Atlas') { if (m.map) { m.map.magFilter = m.map.minFilter = THREE.NearestFilter; m.map.generateMipmaps = false; m.map.needsUpdate = true; } dress(m); } else if (m.name === 'Smoked_Safety_Glass') { m.color.set('#1a2c33'); m.opacity = 0.3; m.roughness = 0.05; m.metalness = 0.3; m.envMapIntensity = 1.5; m.depthWrite = false; m.userData.outdoor = true; } } });
  const doors = []; root.traverse(o => { if (/^Door_[pn]_\d_[LR]$/.test(o.name)) doors.push(o); });
  for (const d of doors) {
    const mesh = d.isMesh ? d : d.children.find(c => c.isMesh); if (!mesh) continue; const g = mesh.geometry, uv = g.attributes.uv, p = g.attributes.position, idx = g.index, keep = [], b = new THREE.Box3(), v = new THREE.Vector3();
    for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i); if (Math.floor(uv.getX(a) * 4) === 2 && Math.floor(uv.getY(a) * 4) === 2) for (let k = 0; k < 3; k++) b.expandByPoint(v.fromBufferAttribute(p, idx.getX(i + k))); else keep.push(idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)); }
    if (b.isEmpty()) continue; const s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), q = g.clone(); q.setIndex(keep); mesh.geometry = q;
    const key = s.x.toFixed(2) + s.y.toFixed(2); if (!pane.has(key)) pane.set(key, new THREE.PlaneGeometry(s.x, s.y)); const w = new THREE.Mesh(pane.get(key), glass); w.name = 'DoorPane'; w.position.copy(c); mesh.add(w);
  }
}
