// Berlin Life — potsdamerplatz/square: what lies and stands on Potsdamer Platz itself. The double row of setts that shows where the Wall ran, from Ebertstraße across the square into Stresemannstraße
// (the piece in the middle is in ground.js), with the iron plates between them · the clocks of the traffic tower, which show the time.
import { M, sign, THREE } from '../kit.js';
import { clock } from '../../state/Clock.js';
import { Shell, rnd } from '../kulturforum/lib.js';
import { VT } from './towers.js';

/** The course: x, z, 1 = on the pavement (10 cm higher), 0 = in the road. */
export const LINE = [[[-2179.5, 930, 1], [-2181.3, 971, 0], [-2181.6, 975.5, 1], [-2183.5, 981, 0], [-2187.6, 994, 1], [-2190.8, 1003, 1], [-2189.7, 1034, 0], [-2187.7, 1073, 1], [-2186.4, 1100, 1], [-2186, 1128, 1]], [[-2149.5, 1174, 1], [-2131.5, 1181, 1], [-2105, 1220.5, 1], [-2098, 1236, 1]]];
const TONE = ['#8d8a83', '#a09c93', '#7b7973', '#96938b', '#aba79d'];
/** Two rows of sixteen setts, drawn once and laid along the whole course. */
function setts() { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 128; x.fillStyle = '#4a4844'; x.fillRect(0, 0, 1024, 128); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { const a = rnd(i, j) * 6, b = rnd(j, i) * 6; x.fillStyle = TONE[(i * 7 + j * 3) % 5]; x.beginPath(); x.moveTo(i * 64 + 4 + a, j * 60 + 9); x.lineTo(i * 64 + 60 - b, j * 60 + 7 + b * 0.5); x.lineTo(i * 64 + 58 - a * 0.5, j * 60 + 61 - a); x.lineTo(i * 64 + 6, j * 60 + 60 - b * 0.4); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ name: 'Kulturforum_Setts', map: t, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.userData.outdoor = true; m.addEventListener('dispose', () => t.dispose()); return m; }
const line = { n: 'Course of the Wall', x: -2170, z: 1080, yaw: 0, far: 300, near: 0.01, make(g) {
  const o = [-2170, 1080], P = [], T = [], plates = [];
  for (const L of LINE) { let run = 0; for (let i = 0; i + 1 < L.length; i++) {
    const [ax, az, up] = L[i], [bx, bz] = L[i + 1], l = Math.hypot(bx - ax, bz - az), t = [(bx - ax) / l, (bz - az) / l], n = [-t[1], t[0]], y = up ? 0.112 : 0.014, p = (u, v) => [ax - o[0] + t[0] * u + n[0] * v, y, az - o[1] + t[1] * u + n[1] * v], a = p(0, 0.2), b = p(l, 0.2), c = p(l, -0.2), d = p(0, -0.2), w = q => q / 2.96;
    P.push(...a, ...b, ...c, ...a, ...c, ...d); T.push(w(run), 0, w(run + l), 0, w(run + l), 1, w(run), 0, w(run + l), 1, w(run), 1); if (up) for (let u = 6 - run % 30 + (run % 30 > 6 ? 30 : 0); u < l - 1; u += 30) plates.push([...p(u, 0), Math.atan2(-t[1], t[0])]); run += l; } }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); G.computeVertexNormals(); const m0 = new THREE.Mesh(G, setts()); m0.receiveShadow = true; g.add(m0);
  const m = sign('BERLINER MAUER 1961–1989', 1.06, 0.3, { color: '#c9c6bd', bg: '#4d4a45', font: '700 {s}px "Helvetica Neue", Arial, sans-serif', day: 0, night: 0.04 }), I = new THREE.InstancedMesh(m.geometry, m.material, plates.length), e = new THREE.Euler(), q = new THREE.Quaternion(); plates.forEach(([x, y, z, a], i) => I.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, y + 0.012, z), q.setFromEuler(e.set(-Math.PI / 2, 0, a)), new THREE.Vector3(1, 1, 1)))); I.computeBoundingSphere(); g.add(I);
} };

// Five clocks, one on every side of the tower: a rim, strokes for the hours, hands that go with the city's time
const uhr = { n: 'Clocks of the traffic tower', x: VT.x, z: VT.z, yaw: 0, far: 220, near: 0.01, make(g) {
  const TAU = Math.PI * 2, face = new Shell(), Y = VT.y + 3.37, R = 1.12, at = i => { const a = (i + 0.5) / 5 * TAU; return [Math.sin(a), Math.cos(a), a]; }, q = (i, r, a, d) => { const [sx, sz] = at(i), c = Math.sin(a) * r; return [sx * (R + d) + sz * c, Y + Math.cos(a) * r, sz * (R + d) - sx * c]; };
  for (let i = 0; i < 5; i++) { for (let j = 0; j < 24; j++) { const a = -j / 24 * TAU, b = -(j + 1) / 24 * TAU; face.tri(q(i, 0, 0, 0.012), q(i, 0.36, a, 0.012), q(i, 0.36, b, 0.012), '#f0ede2').quad(q(i, 0.36, b, 0.02), q(i, 0.36, a, 0.02), q(i, 0.405, a, 0.02), q(i, 0.405, b, 0.02), '#20302b'); } for (let h = 0; h < 12; h++) { const a = h / 12 * TAU, w = h % 3 ? 0.03 : 0.055; face.quad(q(i, 0.27, a + w * 0.8, 0.02), q(i, 0.27, a - w * 0.8, 0.02), q(i, 0.34, a - w * 0.62, 0.02), q(i, 0.34, a + w * 0.62, 0.02), '#20302b'); } }
  const f = face.mesh(M.plain(), false); f.material = f.material.clone(); f.material.side = THREE.DoubleSide; f.material.userData = { outdoor: true }; f.material.emissive = new THREE.Color('#fff3d0'); f.material.emissiveIntensity = 0.12; g.add(f);
  const mat = new THREE.MeshBasicMaterial({ name: 'Kulturforum_Hands', color: '#161d1b' }), hands = [[0.2, 0.05], [0.31, 0.032]].map(([l, w]) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(w, l, 0.012).translate(0, l / 2 - 0.03, 0), mat, 5); m.frustumCulled = false; g.add(m); return m; }), X = new THREE.Matrix4(), Z = new THREE.Matrix4(); let last = -1;
  const set = () => { const t = Math.floor(clock.minute); if (t === last) return; last = t; hands.forEach((m, j) => { for (let i = 0; i < 5; i++) { const [sx, sz, a] = at(i), d = R + 0.03 + j * 0.012; X.makeRotationY(a).setPosition(sx * d, Y, sz * d).multiply(Z.makeRotationZ(-(j ? t % 60 / 60 : t % 720 / 720) * TAU)); m.setMatrixAt(i, X); } m.instanceMatrix.needsUpdate = true; }); }; set(); f.onBeforeRender = set;
} };
// The middle of Potsdamer Straße is paved in red between its two rows of trees (seen on the aerial view 2025); it begins as a narrow tongue near the crossing
const MID = [[[-2236, 1058, 1060], [-2250, 1056.6, 1063], [-2262, 1057, 1065], [-2300, 1061, 1069], [-2352.5, 1066, 1074]], [[-2360, 1067, 1075], [-2410, 1073, 1081], [-2450, 1079, 1085.4], [-2474, 1083, 1088.6]]];
const mitte = { n: 'Middle strip of Potsdamer Straße', x: -2350, z: 1070, yaw: 0, far: 500, near: 0.01, make(g) { const s = new Shell(), y = 0.115; for (const L of MID) for (let i = 0; i + 1 < L.length; i++) { const [a, a0, a1] = L[i], [b, b0, b1] = L[i + 1], q = (x, z) => [x + 2350, y, z - 1070]; s.quad(q(b, b1), q(a, a1), q(a, a0), q(b, b0), '#a9696a'); } const m = s.mesh(M.stone(), false); m.receiveShadow = true; g.add(m); } };
export const A_SQUARE = [line, uhr, mitte];
