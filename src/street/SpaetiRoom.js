// Berlin Life — SpaetiRoom (22 Dec 2026): the inside of a Späti. Walk around, look at the fridges; what you can buy stands on the counter
// (look at it and tap, see RoomKit.js). Same interface as Interior.js.
// Local axes: door at z = +4 (street side), counter on the left near the door, fridges along the back wall.
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { photo } from '../state/Outdoor.js';
import { surface } from '../state/Surface.js';
import { Props } from '../state/Props.js';
import { Kit, display, focus, lift } from './RoomKit.js';
import { look } from '../state/Chance.js';

const W = 6.2, D = 8, H = 2.9, C = c => new THREE.Color(c);
const DRINKS = [['#7a4a1c', '#e9b93a'], ['#2f5c33', '#d9d2b8'], ['#6b3a18', '#c8392b'], ['#7a4a1c', '#f2f0e6'], ['#b9c9d2', '#3b7fc4'], ['#2a1a14', '#d8261c'], ['#2f5c33', '#f0c419'], ['#a8c7a0', '#ffffff']];
export class SpaetiRoom {
  /** o: { items, buy(id), act(id), pfand() → n } */
  constructor(o = {}) {
    const g = this.group = new THREE.Group(); g.name = 'SpaetiRoom'; this.geos = []; this.mats = []; this.texs = [];
    const mat = (o, basic) => { const m = basic ? new THREE.MeshBasicMaterial({ toneMapped: false, ...o }) : new THREE.MeshStandardMaterial({ roughness: 0.8, ...o }); m.userData.outdoor = true; this.mats.push(m); return m; };
    const box = (m, sx, sy, sz, x, y, z) => { const q = new THREE.BoxGeometry(sx, sy, sz); this.geos.push(q); const o = new THREE.Mesh(q, m); o.position.set(x, y, z); g.add(o); return o; };
    const tex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; this.texs.push(t); return t; };
    const tiles = tex(256, 256, (x, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 176 + ((i * 7 + j * 13) % 5) * 7; x.fillStyle = (i + j) % 2 ? `rgb(${v},${v - 6},${v - 16})` : `rgb(${v - 62},${v - 64},${v - 66})`; x.fillRect(i * 64, j * 64, 64, 64); } x.fillStyle = 'rgba(40,36,30,.5)'; for (let i = 0; i <= 4; i++) { x.fillRect(i * 64 - 1, 0, 2, w); x.fillRect(0, i * 64 - 1, w, 2); } }); tiles.repeat.set(W / 1.6, D / 1.6);
    const pl = photo('plaster_c').clone(); pl.repeat.set(3, 1.2); this.texs.push(pl); const wall = mat({ color: '#d6cdb8', map: pl }), dark = mat({ color: '#2a2622' }), wood = surface(mat({ color: '#8a6440' }), 'planks', { tile: 0.8 }), metal = mat({ color: '#9aa0a4', metalness: 0.7, roughness: 0.35 });
    box(mat({ map: tiles, roughness: 0.35 }), W, 0.1, D, 0, -0.05, 0); box(mat({ color: '#e4dfd2' }), W, 0.1, D, 0, H + 0.05, 0);
    box(wall, 0.1, H, D, -W / 2 - 0.05, H / 2, 0); box(wall, 0.1, H, D, W / 2 + 0.05, H / 2, 0); box(wall, W, H, 0.1, 0, H / 2, -D / 2 - 0.05);
    // Street side: window full of stickers and light, open door.
    const day = this.day = mat({ color: '#dfe9ef' }, true); box(day, 2.6, 1.7, 0.04, -1.6, 1.55, D / 2 + 0.06); box(day, 1.05, 2.2, 0.04, 1.2, 1.1, D / 2 + 0.06);
    for (const [sx, sy, x, y] of [[W, 0.5, 0, H - 0.25], [2.8, 0.7, -1.6, 0.35], [0.28, H, -3.0, H / 2], [0.98, H, 0.18, H / 2], [1.36, H, 2.42, H / 2]]) box(wall, sx, sy, 0.12, x, y, D / 2 + 0.02);
    for (const [x, h] of [[0.7, 2.2], [1.72, 2.2]]) box(dark, 0.06, h, 0.1, x, h / 2, D / 2); box(dark, 1.08, 0.06, 0.1, 1.2, 2.23, D / 2); box(dark, 0.05, 1.7, 0.08, -1.6, 1.55, D / 2);
    // Fluorescent tubes.
    const tube = mat({ color: '#fff6e0' }, true); for (const z of [-2.6, 0, 2.6]) box(tube, 1.5, 0.05, 0.09, 0.2, H - 0.06, z);
    // Bottles, bags, magazines: instanced.
    const bottle = new THREE.LatheGeometry([[0, 0], [0.033, 0.002], [0.034, 0.13], [0.03, 0.155], [0.014, 0.19], [0.013, 0.235], [0, 0.238]].map(p => new THREE.Vector2(...p)), 9), label = new THREE.CylinderGeometry(0.0352, 0.0352, 0.07, 9, 1, true), pack = new THREE.BoxGeometry(0.16, 0.2, 0.09); this.geos.push(bottle, label, pack);
    const B = [], K = []; const row = (z, y, x0, x1, kind, step = 0.082, face = 0) => { for (let x = x0, i = 0; x < x1; x += step, i++) B.push([x, y, z, kind(i), face]); };
    // Three fridges with glass doors along the back wall.
    const glow = mat({ color: '#eaf4ff' }, true), glass = mat({ color: '#bcd3dc', transparent: true, opacity: 0.16, roughness: 0.05 });
    for (let f = 0; f < 4; f++) { const x = -2.25 + f * 1.32; box(dark, 1.28, 2.25, 0.62, x, 1.125, -D / 2 + 0.31).position.z -= 0.0; box(glow, 1.14, 0.05, 0.03, x, 2.02, -D / 2 + 0.64); box(mat({ color: '#d7e2e6', emissive: '#aebfc6', emissiveIntensity: 0.55 }), 1.14, 1.86, 0.02, x, 1.06, -D / 2 + 0.63); for (let s = 0; s < 5; s++) { const y = 0.2 + s * 0.36; box(metal, 1.12, 0.015, 0.16, x, y - 0.008, -D / 2 + 0.72); row(-D / 2 + 0.72, y, x - 0.5, x + 0.52, i => (f * 3 + s + (i >> 2)) % DRINKS.length); } box(glass, 1.18, 1.92, 0.015, x, 1.08, -D / 2 + 0.83); box(metal, 0.03, 0.5, 0.04, x + 0.52, 1.1, -D / 2 + 0.86); }
    // Shelves right: crisps, noodles, sweets; crates of Mate.
    for (let s = 0; s < 5; s++) { const y = 0.28 + s * 0.44; box(wood, 0.36, 0.03, 4.4, W / 2 - 0.18, y, -0.7); for (let z = -2.78, i = 0; z < 1.4; z += 0.185, i++) K.push([W / 2 - 0.2, y + 0.115, z, (s * 5 + (i >> 1)) % 11, Math.PI / 2]); }
    for (let c = 0; c < 6; c++) { const x = 1.7 + (c % 2) * 0.44, y = 0.15 + ((c / 2) | 0) * 0.3; box(mat({ color: c % 3 === 1 ? '#c8392b' : '#e2a51c' }), 0.41, 0.28, 0.31, x, y, 2.75); } for (let i = 0; i < 24; i++) B.push([1.53 + (i % 6) * 0.068 + (i >= 12 ? 0.44 : 0), 0.84, 2.65 + ((i / 6) | 0) % 2 * 0.11, 0, 0]);
    // Counter left with till, sweets, lighters and cigarettes behind it.
    box(wood, 0.62, 1.0, 2.5, -1.75, 0.5, 1.15); box(mat({ color: '#d8d2c4', roughness: 0.4 }), 0.74, 0.05, 2.6, -1.75, 1.025, 1.15); box(dark, 0.36, 0.26, 0.32, -1.85, 1.18, 0.5); box(mat({ color: '#8fd0ff' }, true), 0.02, 0.12, 0.2, -1.66, 1.24, 0.5);
    for (let s = 0; s < 4; s++) { box(wood, 0.24, 0.025, 2.6, -W / 2 + 0.12, 1.25 + s * 0.34, 1.15); for (let i = 0; i < 22; i++) K.push([-W / 2 + 0.13, 1.33 + s * 0.34, 0 + i * 0.112, (i * 3 + s) % 11, Math.PI / 2, 0.55]); }
    // Neon sign and price board.
    const neon = tex(512, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = 'italic 800 92px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ff2f6d'; x.shadowBlur = 26; x.strokeStyle = '#ff5b8d'; x.lineWidth = 7; x.strokeText('Späti', w / 2, h / 2); x.shadowBlur = 0; x.strokeStyle = '#ffe3ec'; x.lineWidth = 2.5; x.strokeText('Späti', w / 2, h / 2); });
    const nq = new THREE.PlaneGeometry(1.7, 0.43); this.geos.push(nq); const nm = new THREE.Mesh(nq, mat({ map: neon, transparent: true }, true)); nm.position.set(-W / 2 + 0.03, 2.55, 1.15); nm.rotation.y = Math.PI / 2; g.add(nm);
    const price = tex(256, 340, (x, w, h) => { x.fillStyle = '#1d2a22'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ecd8'; x.font = '800 30px Arial'; x.fillText('GETRÄNKE', 20, 44); x.font = '600 22px Arial'; [['Club-Mate', '2,20'], ['Sternburg', '1,30'], ['Wasser', '1,20'], ['Cola', '1,80'], ['Chips', '2,50'], ['Kaugummi', '1,00']].forEach(([a, b], i) => { x.textAlign = 'left'; x.fillText(a, 20, 92 + i * 38); x.textAlign = 'right'; x.fillText(b + ' €', w - 18, 92 + i * 38); x.textAlign = 'left'; }); x.font = '600 16px Arial'; x.fillText('zzgl. Pfand', 20, h - 14); });
    const pq = new THREE.PlaneGeometry(0.75, 1); this.geos.push(pq); const pm = new THREE.Mesh(pq, mat({ map: price })); pm.position.set(2.42, 1.65, D / 2 - 0.05); pm.rotation.y = Math.PI; g.add(pm);
    // Packets with printed labels (invented brands): six kinds, one instanced mesh each.
    const BR = [['SPREE', 'Paprika', '#c8281c', '#ffd23f'], ['KNUSPER', 'Salz', '#1f4f9b', '#ffffff'], ['BÄRCHEN', 'Frucht', '#3f8f3a', '#fff3b0'], ['NUDELN', 'Huhn', '#e3b01c', '#7a1c12'], ['KIEZKAFFEE', 'gemahlen', '#4a2c1a', '#e8d2a0'], ['WAFFEL', 'Haselnuss', '#7a3f98', '#ffe1f0']];
    const wrap = k => tex(256, 320, (x, w, h) => { const [a, b, bg, fg] = BR[k], g = x.createLinearGradient(0, 0, w, 0); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.beginPath(); x.ellipse(w / 2, 206, 78, 62, k * 0.5, 0, 7); x.fill(); x.fillStyle = bg; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(w / 2 - 40 + (i % 3) * 38, 188 + ((i / 3) | 0) * 34, 15, 9, i, 0, 7); x.fill(); } x.fillStyle = fg; x.textAlign = 'center'; x.font = `900 ${a.length > 7 ? 36 : 46}px Arial`; x.fillText(a, w / 2, 78, 232); x.font = '700 26px Arial'; x.fillText(b, w / 2, 116); x.fillRect(0, 0, w, 14); x.fillRect(0, h - 14, w, 14); for (const [p, c] of [[0, 0.28], [0.16, 0], [0.5, 0], [0.62, 0.0], [1, 0.32]]) g.addColorStop(p, `rgba(0,0,0,${c})`); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(w * 0.2, 0, 16, h); });
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s1 = new THREE.Vector3(1, 1, 1);
    const inst = (geo, m, list, col, dy = 0) => { const im = new THREE.InstancedMesh(geo, m, list.length); list.forEach((b, i) => { const k = b[5] || 1; m4.compose(v.set(b[0], b[1] + dy * k, b[2]), q.setFromAxisAngle(Y, b[4] || 0), s1.setScalar(k)); im.setMatrixAt(i, m4); im.setColorAt(i, C(col(b))); }); g.add(im); };
    inst(bottle, mat({ roughness: 0.15, metalness: 0.05 }), B, b => DRINKS[b[3]][0]); inst(label, mat({ roughness: 0.7 }), B, b => DRINKS[b[3]][1], 0.075); for (let k = 0; k < 6; k++) { const L = K.filter(b => b[3] % 6 === k); if (L.length) inst(pack, mat({ roughness: k < 3 ? 0.28 : 0.6, map: wrap(k) }), L, () => '#ffffff'); }
    // Real crates, a display counter with rolls and the döner spit behind it.
    Props.scatter(g, 'crate', [[1.72, 0, 1.95, 0.1], [1.72, 0.3, 1.95, -0.05], [2.2, 0, 1.95, 0.02]]); Props.scatter(g, 'carton', [[2.5, 0, 3.55, 0.4], [2.45, 0.33, 3.5, 0.1, 0.8]]); Props.scatter(g, 'camera', [[-W / 2 + 0.25, H - 0.4, -D / 2 + 1.1, 0.7]]);
    const kit = this.kit = new Kit(g); this.spots = display(kit, g, o.items || [], i => [-1.66 - (i % 2 && (o.items?.length || 0) > 6 ? 0.13 : 0), 1.05, 0.72 + i * Math.min(0.29, 1.6 / Math.max(1, (o.items?.length || 1) - 1))], Math.PI / 2, id => o.buy(id)); this.spots.push({ x: -1.75, z: 0.3, reach: 2, label: () => { const n = o.pfand?.() || 0; return n ? `♻ Return ${n} empties · €${(n * 0.25).toFixed(2)}` : ''; }, fn: () => o.act('pfand') });
    // Who works here.
    this.keeper = new Walker(g, { x: -2.35, y: 0, z: 1.25, yaw: Math.PI / 2, ...(o.name && !/miro/i.test(o.name) ? { kind: ['m_hoodie', 'f_sweater', 'm_old', 'm_shirt', 'f_long', 'm_parka'][[...o.name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) % 6], seed: 400 + [...o.name].reduce((a, c) => (a * 17 + c.charCodeAt(0)) % 8999, 3) } : { kind: 'm_hoodie', seed: 61 }) }); this.guest = new Walker(g, { x: 0.9, y: 0, z: -2.3, yaw: Math.PI, seed: 977 });
    this.blocks = [[-W / 2, -1.36, -0.15, 2.45], [W / 2 - 0.42, W / 2, -2.95, 1.55], [-W / 2, W / 2, -D / 2, -D / 2 + 0.9], [1.45, 2.4, 2.5, 3.0]]; this.t = 0;
  }
  /** Walk inside: returns the allowed position. */
  resolve(x0, z0, x, z) { const r = 0.26; x = Math.max(-W / 2 + r, Math.min(W / 2 - r, x)); z = Math.max(-D / 2 + r, z); for (const [a, b, c, d] of this.blocks) if (x > a - r && x < b + r && z > c - r && z < d + r) { if (!(x0 > a - r && x0 < b + r)) x = x0; else z = z0; } if (z > D / 2 - 0.3 && !(x > 0.75 && x < 1.65)) z = D / 2 - 0.3; return [x, z]; }
  leaving(x, z) { return z > D / 2 - 0.12 && x > 0.6 && x < 1.8; }
  entry() { return [1.2, D / 2 - 0.9, 0.9]; }
  focus(x, z, yaw) { return (this.on = focus(this.spots, x, z, yaw)); }
  update(dt, eye, daylight) {
    this.t += dt; lift(this.spots, this.on, dt); this.day.color.setRGB(0.05 + 0.85 * daylight, 0.07 + 0.86 * daylight, 0.13 + 0.82 * daylight); const near = Math.hypot(eye.x + 2.35, eye.z - 1.25) < 3.4; this.keeper.talk = near && Math.sin(this.t * 0.8) > 0.5; this.keeper.phone = !near; this.keeper.update(dt, eye, 20);
    if (!this.guest.target && Math.sin(this.t * 0.21) > 0.995) this.guest.to(this.guest.pos.x > 0 ? -1.2 : 0.9, -2.3 - look() * 0.4); if (!this.guest.target) this.guest.face = Math.PI; this.guest.update(dt, eye, 20);
  }
  dispose() { this.keeper.drop(); this.guest.drop(); this.kit.dispose(); for (const x of [...this.geos, ...this.mats, ...this.texs]) x.dispose(); this.group.removeFromParent(); }
}
