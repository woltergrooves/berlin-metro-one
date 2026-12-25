// Berlin Life — CarCabin (23 Dec 2026): what you see from the driver's seat. The car models have no inside, so this is our own: bonnet in the colour of the
// car, windscreen frame, dashboard, dials that run along, a steering wheel that turns with the front wheels and two hands that really work it:
//   arms       DriverArms.js: real joints, so elbow, wrist and hand follow the wheel
//   steering   each hand holds the rim at one spot and goes round with it; when it gets too far from its place it lets go, reaches back and takes a new grip,
//              never both at once
//   gears      the right hand goes to the lever when the car changes up or down (gears follow from the speed; the revs drop, you hear it)
//   navigation NavScreen.js: a screen on top of the dashboard, turned towards you; what it shows is asked from Walk3D.js (`BerlinWalk3D.nav()`)
//   radio      DashRadio.js: a real set under the screen, with the station and the song on its display; tap it (CarRadio.js plays)
//   body       your head leans in a bend and nods when you brake or pull away; wipers in rain and snow
// CityDrive.js owns the car and calls place(). Metres, x right, y up, −z forward, origin = middle of the car on the ground.
import * as THREE from 'three';
import { Build } from '../districts/kit.js';
import { season } from '../state/Season.js';
import { clock } from '../state/Clock.js';
import { U } from './CityMaterials.js';
import { DriverArm } from './DriverArms.js';
import { NavScreen } from './NavScreen.js';
import { DashRadio } from './DashRadio.js';
import { SIZE } from '../data/cars.js';
import { crackMat } from './Dents.js';

/** Per model: eye [x, y, z], top of the dashboard, bonnet [height at the screen, height in front, z of the front], half width, height of the roof. */
const CAR = {
  car_hatch: { eye: [-0.36, 1.2, 0.1], dash: 0.88, hood: [0.93, 0.76, -1.95], w: 0.8, top: 1.46 }, car_sedan: { eye: [-0.37, 1.18, 0.02], dash: 0.86, hood: [0.92, 0.74, -2.24], w: 0.84, top: 1.45 }, car_wagon: { eye: [-0.37, 1.18, -0.05], dash: 0.86, hood: [0.92, 0.74, -2.28], w: 0.84, top: 1.45 },
  car_old: { eye: [-0.35, 1.13, 0.1], dash: 0.81, hood: [0.87, 0.8, -2.1], w: 0.78, top: 1.38, old: true }, car_suv: { eye: [-0.38, 1.44, 0.02], dash: 1.09, hood: [1.14, 1.0, -2.2], w: 0.88, top: 1.74 }, car_van: { eye: [-0.42, 1.78, -0.88], dash: 1.4, hood: [1.38, 1.12, -2.45], w: 0.92, top: 2.2 },
};
// your own cars (data/cars.js): from their size. [where the eyes are, half open to the sky]
const SEAT = { banger: 0.08, city: -0.02, taxi: 0.06, stroke: 0.06, estate: 0.06, hatch: -0.02, van: -0.62, volt: 0.0, family: -0.02, cabrio: 0.22, hot: 0.06, saloon: 0, suv: 0.02, coupe: 0.06, sport: -0.16, super: -0.3 }, OLD = /^(banger|taxi|stroke|estate|van|volt|cabrio)$/;
for (const [k, [L, W, H]] of Object.entries(SIZE)) { const top = k === 'cabrio' ? 1.36 : H, y = top * (k === 'van' ? 0.8 : 0.815), d = y - 0.33; CAR['my_' + k] = { eye: [-W * 0.215, y, SEAT[k]], dash: d, hood: [d + 0.05, d - (H < 1.25 ? 0.2 : 0.1), 0.08 - L / 2], w: W / 2 - 0.05, top, old: OLD.test(k), open: k === 'cabrio' }; }
const REACH = 0.47, DROP = 0.31, RIM = 0.186, TILT = 0.42, HOME = [Math.PI - 0.3, 0.3], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), ease = t => t * t * (3 - 2 * t), V = (...a) => new THREE.Vector3(...a);
/** Gear and revs that belong to a speed (m/s). was = the gear you are in: changing down happens later than changing up. */
export function gear(v, was = 1) { const UPS = [4.2, 7.6, 11.2, 14.4], s = Math.abs(v); let g = clamp(was, 1, 5); while (g < 5 && s > UPS[g - 1]) g++; while (g > 1 && s < UPS[g - 2] - 1.3) g--; return g; }
export const revs = (v, g) => clamp(850 + Math.abs(v) * [720, 420, 290, 225, 185][g - 1], 850, 4600);

/** The hand on the knob of the gear lever: palm down, thumb to the inside. */
const KNOB = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 1, 0), V(-1, 0, 0), V(0, 0, 1)));

const PUMP = globalThis.Path2D && new Path2D('M4 20.5V5.5A1.5 1.5 0 0 1 5.5 4h6A1.5 1.5 0 0 1 13 5.5v15zM6.3 6.300v3.800h4.400V6.300zM14.500 11.500H16a1 1 0 0 1 1 1V17a2.200 2.200 0 0 0 4.400 0V9l-3.200-3.200-1.200 1.200 2.500 2.600V17a.500.500 0 0 1-1 0v-4.500A2.500 2.500 0 0 0 16 10h-1.500z'), BOLT = globalThis.Path2D && new Path2D('M13 2.5 5 13.5h6l-1 8 8-11h-6z');
export class CarCabin {
  constructor(root) { this.root = root; this.g = null; this.key = ''; this.wheel = 0; this.hands = null; this.lean = this.nod = 0; this.gear = 1; this.rpm = 850; this.shift = 9; this.v = 0; this.wipe = 0; }
  mat(name, color, o = {}) { const m = new THREE.MeshStandardMaterial({ name: 'Cabin_' + name, color, roughness: 0.75, metalness: 0, ...o }); m.userData.outdoor = true; return m; }
  build(name, paint) {
    const key = name + paint; if (this.key === key) return; this.key = key; this.drop(); const c = this.c = CAR[name] || CAR.car_hatch, g = this.g = new THREE.Group(), [ex, ey, ez] = c.eye, w = c.w, zs = ez - 0.98, dz = ez - 0.7; g.name = 'CarCabin'; this.geos = []; this.mats = [];
    const vc = this.vc = this.mat('Trim', '#ffffff', { vertexColors: true, roughness: 0.82 }), pm = this.mat('Paint', paint || '#8f979c', { roughness: 0.3, metalness: 0.2, envMapIntensity: 1.35, side: THREE.DoubleSide }), leather = this.mat('Wheel', '#2a2c2e', { roughness: 0.55 }), chrome = this.mat('Chrome', '#c4c8ca', { roughness: 0.25, metalness: 0.9 }), skin = this.mat('Skin', '#cda084', { roughness: 0.62, vertexColors: true }), cloth = this.mat('Sleeve', '#4c5661', { roughness: 0.96, vertexColors: true }), glow = this.glow = new THREE.MeshBasicMaterial({ name: 'Cabin_Glow', vertexColors: true, toneMapped: false }); glow.userData.outdoor = true; this.mats.push(vc, pm, leather, chrome, skin, cloth, glow);
    const add = (to, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); to.add(o); this.geos.push(geo); return o; }, rod = (to, a, b, r0, r1, m, n = 10) => { const o = add(to, new THREE.CylinderGeometry(r1, r0, a.distanceTo(b), n), m); o.position.copy(a).lerp(b, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return o; };
    // bonnet: a softly rounded sheet, two folds, falling off towards the lamps
    { const nx = 16, nz = 12, P = [], I = [], z0 = zs - 0.02, z1 = c.hood[2]; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const s = i / nx * 2 - 1, t = j / nz, half = w * (1 - 0.1 * t * t), y = c.hood[0] + (c.hood[1] - c.hood[0]) * (c.old ? t : t * t * 0.55 + t * 0.45) - 0.11 * Math.abs(s) ** 4 - (t > 0.86 ? (t - 0.86) ** 2 * 4.5 : 0) + 0.018 * Math.exp(-(((Math.abs(s) - 0.62) / 0.1) ** 2)) * (1 - t * 0.6); P.push(s * half, y, z0 + (z1 - z0) * t); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); add(g, q, pm); }
    // frame, roof, doors, seats: one mesh
    const k = new Build(), D = '#3d4043', D2 = '#4a4e52', L = '#cbc7bd', S = '#565b61', T0 = '#7c8387', yt = c.top - 0.04, zr = ez + 1.55; k.box('#111315', w * 2, 0.03, 0.16, 0, c.hood[0] - 0.02, zs - 0.02);
    for (const s of [-1, 1]) { k.bar(D2, [s * (w - 0.02), c.dash - 0.02, zs + 0.02], [s * (w - 0.17), yt, ez - 0.36], 0.07, 0.055); if (!c.open) k.bar(L, [s * (w - 0.17), yt, ez - 0.36], [s * (w - 0.17), yt, zr - 0.3], 0.08, 0.06).bar(D2, [s * (w - 0.01), c.dash - 0.1, ez + 0.38], [s * (w - 0.16), yt, ez + 0.3], 0.1, 0.06).bar(D2, [s * (w - 0.03), c.dash - 0.05, zr], [s * (w - 0.2), yt, zr - 0.35], 0.13, 0.08);
      k.box(D, 0.09, 0.09, 1.42 + 0.9, s * (w - 0.03), c.dash - 0.13, ez + 0.36).box(S, 0.05, 0.42, 2.3, s * (w + 0.0), c.dash - 0.55, ez + 0.36).box(D2, 0.09, 0.05, 0.42, s * (w - 0.09), c.dash - 0.27, ez + 0.02).box('#0d0e0f', 0.012, 0.012, 0.1, s * (w - 0.075), c.dash - 0.1, ez - 0.2);
      k.box(D2, 0.17, 0.115, 0.07, s * (w + 0.13), c.dash - 0.015, zs + 0.26).box(D2, 0.09, 0.025, 0.04, s * (w + 0.02), c.dash - 0.02, zs + 0.27); }
    if (!c.open) k.box(L, (w - 0.15) * 2, 0.03, zr - ez, 0, yt + 0.02, (zr + ez - 0.7) / 2); k.box(D2, (w - 0.15) * 2, 0.06, 0.07, 0, yt - 0.02, ez - 0.37).box(D2, w * 2, 0.1, 0.1, 0, c.dash - 0.08, zr + 0.02).box(L, 0.34, 0.02, 0.15, ex, yt - 0.015, ez - 0.24).box(L, 0.34, 0.02, 0.15, -ex, yt - 0.015, ez - 0.24);
    for (const x of [ex, -ex]) { const y = ey - 1.2; k.box(S, 0.5, 0.13, 0.52, x, y + 0.42, ez + 0.02); if (x > 0) k.bar(S, [x, y + 0.5, ez + 0.32], [x, y + 1.02, ez + 0.5], 0.47, 0.12).box(S, 0.26, 0.18, 0.1, x, y + 1.06, ez + 0.5); } k.box(S, w * 1.7, 0.14, 0.5, 0, ey - 0.78, ez + 1.05).box(S, w * 1.7, 0.55, 0.13, 0, ey - 0.68, ez + 1.36);
    // dashboard: rounded top, hood over the dials, vents, middle console with lever and hand brake
    { const q = new THREE.ExtrudeGeometry([new THREE.Shape([[-0.34, -0.34], [-0.06, -0.34], [0.02, -0.2], [0.045, -0.09], [0.03, -0.03], [-0.02, 0], [-0.34, 0.012]].map(p => new THREE.Vector2(...p)))], { depth: w * 2 - 0.02, bevelEnabled: false }); q.rotateY(-Math.PI / 2); k.add(q, D, w - 0.01, c.dash, dz); }
    k.box('#101113', 0.4, 0.03, 0.17, ex, c.dash + 0.045, dz - 0.04).box('#101113', 0.02, 0.05, 0.16, ex - 0.195, c.dash, dz - 0.04).box('#101113', 0.02, 0.05, 0.16, ex + 0.195, c.dash, dz - 0.04); for (const x of [-w + 0.12, 0.2, 0.35, w - 0.12]) { k.box('#0c0d0e', 0.13, 0.075, 0.012, x, c.dash - 0.12, dz + 0.043); for (let i = 0; i < 4; i++) k.box('#3a3e42', 0.12, 0.006, 0.012, x, c.dash - 0.108 + i * 0.017, dz + 0.049); }
    k.box(D, 0.26, 0.3, 0.3, 0.0, c.dash - 0.57, dz - 0.02).box(D, 0.25, 0.16, 0.95, 0, ey - 0.8, ez - 0.18).box('#0e0f10', 0.12, 0.012, 0.15, 0.0, ey - 0.638, ez - 0.36); k.bar('#2a2d30', [0.07, ey - 0.62, ez + 0.02], [0.07, ey - 0.56, ez - 0.2], 0.03); for (let i = 0; i < 3; i++) k.cyl('#2c3034', 0.018, 0.016, 0.02, -0.07 + i * 0.07, c.dash - 0.27, dz + 0.06, 14); for (const [x, h] of [[-0.05, 0.1], [0.07, 0.13]]) k.box('#0c0d0e', 0.07, h, 0.02, ex + x, ey - 1.03, dz - 0.02);
    k.box('#2a2c2e', w * 2, 0.03, zr - zs + 0.2, 0, ey - 1.1, (zr + zs) / 2).box('#26282a', w * 2, 0.62, 0.04, 0, ey - 1.1, dz - 0.3).box('#26282a', 0.04, c.dash - ey + 1.04, 0.62, w - 0.01, ey - 1.1, dz - 0.02).box('#26282a', 0.04, c.dash - ey + 1.04, 0.62, 0.01 - w, ey - 1.1, dz - 0.02).box(T0, w - 0.2, 0.012, 0.012, (w + 0.02) / 2, c.dash - 0.172, dz + 0.045).box('#2b2d30', w - 0.3, 0.006, 0.01, (w + 0.14) / 2, c.dash - 0.2, dz + 0.03).box('#2b2d30', 0.09, 0.02, 0.012, (w + 0.14) / 2, c.dash - 0.235, dz + 0.02);
    add(g, k.mesh(vc, false).geometry, vc); { const m = g.children.at(-1); m.receiveShadow = true; }
    // mirror inside: the road behind you as a calm, dim picture (a real one would draw the whole city twice)
    { const mm = this.mat('Mirror', '#c3ccd0', { roughness: 0.05, metalness: 1, envMapIntensity: 1.2 }), q = new Build(), mg = new THREE.Group(); this.mats.push(mm); mg.position.set(0.02, yt - 0.1, ez - 0.44); mg.rotation.set(0.06, -0.36, 0); g.add(mg); q.box('#1c1e20', 0.25, 0.066, 0.022, 0, -0.033, -0.012).box('#1c1e20', 0.02, 0.08, 0.02, 0, 0.02, -0.03); add(mg, q.mesh(vc, false).geometry, vc); add(mg, new THREE.PlaneGeometry(0.236, 0.054), mm, 0, 0, 0.0005); for (const s of [-1, 1]) { const o = add(g, new THREE.PlaneGeometry(0.15, 0.096), mm, s * (w + 0.13), c.dash + 0.043, zs + 0.302); o.rotation.y = s < 0 ? 0.12 : -0.12; } }
    // dials
    const cv = this.cv = document.createElement('canvas'); cv.width = 512; cv.height = 208; this.tx = new THREE.CanvasTexture(cv); this.tx.colorSpace = THREE.SRGBColorSpace; this.tx.anisotropy = 4; const fm = this.fm = new THREE.MeshBasicMaterial({ name: 'Cabin_Dials', map: this.tx, toneMapped: false }); fm.userData.outdoor = true; this.mats.push(fm); const dials = this.dials = new THREE.Group(); dials.position.set(ex, c.dash - 0.035, dz + 0.047); dials.rotation.x = -0.24; g.add(dials); add(dials, new THREE.PlaneGeometry(0.345, 0.14), fm); this.needles = [-0.088, 0.088].map(x => { const o = new THREE.Group(); o.position.set(x, -0.004, 0.004); const nm = this.nm ||= Object.assign(new THREE.MeshBasicMaterial({ name: 'Cabin_Needle', color: '#ff5a36', toneMapped: false }), { userData: { outdoor: true } }); add(o, new THREE.BoxGeometry(0.0032, 0.056, 0.002), nm, 0, 0.022, 0); add(o, new THREE.CylinderGeometry(0.007, 0.007, 0.004, 14).rotateX(Math.PI / 2), leather, 0, 0, 0.002); dials.add(o); return o; }); this.shown = ''; this.face();
    // the navigation: a screen that stands on the dashboard, turned towards the driver; in the old car a loose one on a foot
    { const n = this.nav ||= new NavScreen(), W = 0.25, H = W * n.cv.height / n.cv.width, sg = new THREE.Group(), q = new Build(); this.st = new THREE.CanvasTexture(n.cv); this.st.colorSpace = THREE.SRGBColorSpace; this.st.anisotropy = 4; this.st.generateMipmaps = false; this.st.minFilter = THREE.LinearFilter; const sm = this.sm = new THREE.MeshBasicMaterial({ name: 'Cabin_Screen', map: this.st, toneMapped: false }); sm.userData.outdoor = true; this.mats.push(sm);
      this.sg = sg; this.sgAt = [c.dash, H, dz + 0.07];  sg.rotation.set(-0.1, -0.3, 0, 'YXZ'); g.add(sg); q.box('#0d0f11', W + 0.018, H + 0.018, 0.014, 0, -(H + 0.018) / 2, -0.0085).box('#24282c', W * 0.5, 0.09, 0.02, 0, -H / 2 - 0.075, -0.024); if (c.old) q.cyl('#15181a', 0.045, 0.04, 0.02, 0, -H / 2 - 0.085, -0.03, 20); add(sg, q.mesh(vc, false).geometry, vc); add(sg, new THREE.PlaneGeometry(W, H), sm); n.at = 0; }
    { const R = this.radio ||= new DashRadio(); R.build(g, vc, chrome, leather, c.old); this.geos.push(...R.geos); this.mats.push(...R.mats); }
    // steering wheel on its column
    const col = this.col = new THREE.Group(); col.position.set(ex, ey - DROP, ez - REACH); col.rotation.x = -TILT; g.add(col); rod(col, V(0, 0, -0.02), V(0, 0, -0.34), 0.032, 0.045, leather); for (const s of [-1, 1]) rod(col, V(s * 0.03, 0.005, -0.075), V(s * 0.135, 0.02, -0.07), 0.006, 0.0045, leather); const wh = this.wh = new THREE.Group(); col.add(wh); add(wh, new THREE.TorusGeometry(RIM, c.old ? 0.0115 : 0.0155, 12, 56), leather); add(wh, new THREE.CylinderGeometry(0.052, 0.06, 0.04, 24).rotateX(Math.PI / 2), leather, 0, 0, -0.012); add(wh, new THREE.CylinderGeometry(0.018, 0.018, 0.004, 20).rotateX(Math.PI / 2), chrome, 0, 0, 0.0095); for (const a of [0, Math.PI, -Math.PI / 2]) { const o = add(wh, new THREE.BoxGeometry(RIM - 0.045, a < 0 ? 0.034 : 0.03, 0.013), c.old ? chrome : leather, Math.cos(a) * (RIM + 0.045) / 2, Math.sin(a) * (RIM + 0.045) / 2, -0.012); o.rotation.z = a; }
    // gear lever
    const lv = this.lever = new THREE.Group(); lv.position.set(0.0, ey - 0.63, ez - 0.36); g.add(lv); rod(lv, V(0, 0, 0), V(0, 0.15, 0.015), 0.007, 0.006, chrome); add(lv, new THREE.SphereGeometry(0.026, 14, 10), leather, 0, 0.165, 0.016);
    // arms and hands: DriverArms.js
    this.hands = [-1, 1].map((s, i) => { const A = new DriverArm(s, c.eye, skin, cloth); g.add(A.group); this.geos.push(...A.geos); return { A, s, i, grip: HOME[i], from: null, t: 1, busy: 0 }; });
    // wipers
    this.wipers = [-0.5, 0.22].map(x => { const o = new THREE.Group(); o.position.set(x * w / 0.8, c.dash + 0.005, zs + 0.035); o.rotation.x = -Math.atan2(0.62, yt - c.dash); const q = new THREE.Group(); add(q, new THREE.BoxGeometry(0.46, 0.012, 0.008), leather, 0.25, 0.01, 0); o.add(q); g.add(o); return q; });
    this.root.add(g);
  }
  face() {
    const g = this.cv.getContext('2d'); g.fillStyle = '#0b0d0f'; g.fillRect(0, 0, 512, 208); const dial = (x, max, step, small, unit, red) => { g.strokeStyle = '#2b3136'; g.lineWidth = 3; g.beginPath(); g.arc(x, 110, 92, 0, 7); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; for (let v = 0; v <= max; v += small) { const a = (-220 + 260 * v / max) * Math.PI / 180, big = v % step === 0; g.strokeStyle = red && v >= red ? '#ff5a36' : '#f3f5f2'; g.lineWidth = big ? 4 : 2; g.beginPath(); g.moveTo(x + Math.cos(a) * 88, 110 + Math.sin(a) * 88); g.lineTo(x + Math.cos(a) * (big ? 74 : 80), 110 + Math.sin(a) * (big ? 74 : 80)); g.stroke(); if (big) { g.fillStyle = '#f3f5f2'; g.font = '700 17px Arial'; g.fillText(v, x + Math.cos(a) * 58, 110 + Math.sin(a) * 58); } } g.fillStyle = '#9aa3a8'; g.font = '600 13px Arial'; g.fillText(unit, x, 150); };
    dial(125, 120, 20, 10, 'km/h'); dial(387, 6, 1, 0.5, '× 1000 / min', 5); this.tank = ''; this.fuel(0.6);
  }
  /** The tank between the two dials: eight lights above the hub of the wheel, amber when it gets low and red when it is nearly empty. */
  fuel(k, km = 99, power = false) {
    const n = k > 0 ? Math.max(1, Math.ceil(k * 8 - 0.01)) : 0, low = km < 5 ? 2 : km < 15 ? 1 : 0, key = `${n}|${low}|${power}`; if (key === this.tank || !this.cv) return; this.tank = key; const g = this.cv.getContext('2d'); g.fillStyle = '#0b0d0f'; g.fillRect(222, 6, 68, 190);
    for (let i = 0; i < 8; i++) { g.fillStyle = i < n ? (low === 2 ? '#ff5a36' : low ? '#ffb02e' : '#f3f5f2') : '#343b41'; g.fillRect(234, 75 - i * 6, 44, 4); } g.fillStyle = low === 2 ? '#ff5a36' : low ? '#ffb02e' : '#dfe4e2'; g.save(); g.translate(244, 6); if (PUMP) g.fill(power ? BOLT : PUMP); g.restore(); if (this.tx) this.tx.needsUpdate = true;
  }
  drop() { if (!this.g) return; this.g.removeFromParent(); for (const q of this.geos) q.dispose(); for (const m of this.mats) { m.map?.dispose(); m.dispose(); } this.g = null; this.key = this.key || ''; }
  hide() { if (this.g) this.g.visible = false; }
  /** The back of the driver's seat: only there when you sit behind it (a taxi). */
  chair() { if (this.seat1?.parent === this.g) return; const [x, ey, z] = this.c.eye, y = ey - 1.2, k = new Build(); k.bar('#565b61', [x, y + 0.5, z + 0.32], [x, y + 0.98, z + 0.46], 0.47, 0.12).box('#565b61', 0.26, 0.17, 0.1, x, y + 1.02, z + 0.47); this.seat1 = k.mesh(this.vc, false); this.geos.push(this.seat1.geometry); this.g.add(this.seat1); }

  /** Runs every frame while you drive, also when you look from behind (the sound needs the revs). */
  drive(dt, v) { const g = gear(v, this.gear); if (g !== this.gear) { this.shift = 0; this.gear = g; } this.shift += dt; const want = this.shift < 0.35 ? this.rpm * 0.93 : revs(v, this.gear); this.rpm += (want - this.rpm) * Math.min(1, dt * 7); this.acc = (this.acc || 0) + ((v - this.v) / Math.max(dt, 0.004) - (this.acc || 0)) * Math.min(1, dt * 5); this.v = v; }
  /** The windscreen: 0 whole, 1 cracked, 2 gone (then there is nothing to see). */
  screen(k) { if (k !== 1) { if (this.ck) this.ck.visible = false; return; } if (this.ck?.parent !== this.g) { const c = this.c, w = c.w - 0.1, [, , ez] = c.eye, z0 = ez - 0.96, z1 = ez - 0.38, y1 = c.top - 0.05, dy = y1 - c.dash, dz = z1 - z0, g = new THREE.PlaneGeometry(w * 2, Math.hypot(dy, dz)); this.ck = new THREE.Mesh(g, crackMat()); this.geos.push(g); this.ck.position.set(0, (c.dash + y1) / 2, (z0 + z1) / 2 - 0.02); this.ck.rotation.x = Math.atan2(dz, dy); this.ck.renderOrder = 5; this.g.add(this.ck); } this.ck.visible = true; }
  /** car: { name, col, x, y, z, rot | a, crack }, steer −1…1 (right = +), v m/s. */
  place(dt, car, steer, v) {
    this.build(car.name, car.col); this.screen(car.crack || 0); const g = this.g, c = this.c, T = performance.now() / 1000; g.visible = true; if (this.rear) this.chair(); if (this.seat1) this.seat1.visible = !!this.rear; g.position.set(car.x, car.y, car.z); const Q = (this.Q ||= new THREE.Quaternion()), Y = V(0, 1, 0); if (car.rot) Q.copy(car.rot); else Q.setFromAxisAngle(Y, -car.a); g.quaternion.copy(Q).multiply(this.R ||= new THREE.Quaternion().setFromAxisAngle(Y, -Math.PI / 2));
    // the wheel: about one and a quarter turn each way; it does not jump
    const goal = -steer * 7.6 / (1 + Math.abs(v) * 0.085), step = clamp(goal - this.wheel, -7.5 * dt, 7.5 * dt); this.wheel += step; this.wh.rotation.z = this.wheel;
    // hands
    const [ex, ey, ez] = c.eye, col = this.col, shifting = this.shift < 0.75 && this.gear > 0 && Math.abs(v) > 0.5; for (const H of this.hands) {
      const other = this.hands[1 - H.i], a = H.grip + this.wheel, off = wrap(a - HOME[H.i]); if (H.t >= 1 && other.t >= 1 && Math.abs(off) > 0.98 && !(H.i === 1 && shifting)) { H.from = off; H.t = 0; } let at = H.from !== null ? 0 : off, lift = 0; if (H.t < 1) { H.t = Math.min(1, H.t + dt / 0.22); const e = ease(H.t), end = clamp(-Math.sign(H.from) * 0.55, -0.6, 0.6); at = H.from + (end - H.from) * e; lift = Math.sin(Math.PI * e) * 0.05; if (H.t >= 1) { H.grip = HOME[H.i] + end - this.wheel; H.from = null; } } else at = clamp(off, -1.5, 1.5);
      const ang = HOME[H.i] + at, r = RIM + lift * 0.55, p = V(Math.cos(ang) * r, Math.sin(ang) * r, lift).applyEuler(col.rotation).add(col.position), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-TILT, 0, ang - (H.i ? 0 : Math.PI), 'XYZ')); let open = lift / 0.05;
      if (H.i === 1) { const k = shifting ? Math.min(1, this.shift / 0.2) * (this.shift > 0.52 ? Math.max(0, 1 - (this.shift - 0.52) / 0.23) : 1) : 0; H.busy += (k - H.busy) * Math.min(1, dt * 22); if (H.busy > 0.01) { const l = V(0, 0.176, 0.018).applyEuler(this.lever.rotation).add(this.lever.position), e = ease(clamp(H.busy, 0, 1)); p.lerp(l, e); p.y += Math.sin(Math.PI * e) * 0.04; q.slerp(KNOB, e); open = Math.max(open, Math.sin(Math.PI * e), e * 0.12); } }
      H.A.pose(p, q, clamp(open, 0, 1), 1 + 1.1 * (H.busy > 0.01 ? ease(clamp(H.busy, 0, 1)) : 0));
    }
    // lever: odd gears forward, even ones back, in three gates
    { const k = Math.min(1, Math.max(0, (this.shift - 0.18) / 0.22)), gx = [-0.16, -0.16, 0, 0, 0.16][this.gear - 1], gz = this.gear % 2 ? -0.2 : 0.2, L = this.lever.rotation; L.z += (-gx - L.z) * k * Math.min(1, dt * 16); L.x += (gz - L.x) * k * Math.min(1, dt * 16); }
    // dials
    if (car.tank) this.fuel(...car.tank);
    const deg = f => (130 - 260 * clamp(f, 0, 1.02)) * Math.PI / 180; this.needles[0].rotation.z = deg(Math.abs(v) * 3.6 / 120); this.needles[1].rotation.z = deg((this.rpm + Math.sin(T * 31) * 14) / 6000); const n = U.night.value; this.vc.emissive.setRGB(0.016 * n, 0.017 * n, 0.02 * n); this.fm.color.setScalar(0.62 + 0.3 * n); this.sm.color.setScalar(0.92 - 0.22 * n);
    // where the screen stands: always whole in the picture on an iPad, above the buttons of the game
    { const r = innerWidth / innerHeight, [d, H, z] = this.sgAt; const x = r > 1.8 ? 0.02 : 0.025 - Math.max(0, 1.44 - r) * 0.3; this.sg.position.set(x, d + 0.108 + H / 2, z); this.radio.group.position.set(x, d + 0.052, z + 0.012); }   // the radio stands under it
    { const w = globalThis.BerlinWalk3D?.nav?.() || {}; if (this.nav.draw({ x: car.x, z: car.z, a: car.a, v, night: n, way: w.way || null, goal: w.goal || null, street: w.street || '', clock: clock.hhmm, gear: v < -0.2 ? 'R' : Math.abs(v) < 0.3 ? 'N' : String(this.gear) })) this.st.needsUpdate = true; }
    this.radio.draw(n);
    // wipers
    const wet = Math.max(season.rain, season.snowing); this.wipe = wet ? this.wipe + dt * (wet > 0.6 ? 5.6 : 3.4) : this.wipe % 6.283 > 0.2 ? this.wipe + dt * 3.4 : 0; const sw = (1 - Math.cos(this.wipe)) / 2 * 1.65; for (const q of this.wipers) q.rotation.z = 0.03 + sw;
    // head
    const lat = v * v * steer * 0.012 / (1 + Math.abs(v) * 0.085); this.lean += (clamp(lat, -0.6, 0.6) - this.lean) * Math.min(1, dt * 4); this.nod += (clamp((this.acc || 0) * 0.006, -0.05, 0.03) - this.nod) * Math.min(1, dt * 6);
  }
  /** The camera at the driver's eyes. orbit, pit = where you look; up = the root of the city. */
  /** lie 0 … 1: the seat goes back and you with it (life/Nights.js). */
  eyes(cam, root, orbit, pit) { const g = this.g, e = this.rear ? [-this.c.eye[0] * 0.95, this.c.eye[1] + 0.02, this.c.eye[2] + 0.98] : this.c.eye, l = this.lie || 0, q = V(e[0] - this.lean * 0.05, e[1] - 0.2 * l, e[2] + this.nod * 0.5 + 0.42 * l).applyQuaternion(g.quaternion).add(g.position).add(root), E = new THREE.Euler(-0.11 + pit + this.nod + 0.34 * l, orbit, -this.lean * 0.05, 'YXZ'); cam.position.copy(q); cam.quaternion.copy(g.quaternion).multiply(new THREE.Quaternion().setFromEuler(E)); }
}
export const CABINS = Object.keys(CAR);
