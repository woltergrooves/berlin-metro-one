// Berlin Life — StationKit (22 Dec 2026): furnishes the 53 U2 / U8 station models.
// The station models are plain boxes; this takes out the simple benches, bins, sleepers and rails and puts in real objects (Props.js),
// closes the trough under the platform, and adds what a Berlin platform has: adverts across the track, help point, clock, cameras, cables.
// Runs once per station template (BlenderStationsV1.load). Axes: x along the platform, z across, y 0 = platform.
import * as THREE from 'three';
import { Props } from './Props.js';
import { buildTrack, trackMaterials } from './Track.js';
import { surface } from './Surface.js';
import { clock } from './Clock.js';

const F = { U2: { half: 34, floor: 4.7, wall: [-9.1, 8.7], roof: 4.06, track: 0 }, U8: { half: 25, floor: 7, wall: [-11.9, 11.9], roof: 4.38, track: 9.1 } };
const mats = {};
const std = (name, o, kind, over) => mats[name] ||= (() => { const m = new THREE.MeshStandardMaterial({ name, roughness: 0.6, metalness: 0, ...o }); if (kind) surface(m, kind, over); m.userData.outdoor = true; return m; })();

/** Keep only the triangles whose box passes the test. */
function cut(mesh, keep) {
  const g = mesh.geometry, p = g.attributes.position, idx = g.index, n = idx ? idx.count : p.count, out = [], at = i => (idx ? idx.getX(i) : i);
  for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); if (keep((p.getX(a) + p.getX(b) + p.getX(c)) / 3, (p.getY(a) + p.getY(b) + p.getY(c)) / 3, (p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3)) out.push(a, b, c); }
  const q = g.clone(); q.setIndex(out); mesh.geometry = q; if (!out.length) mesh.visible = false;
}
const named = (root, n) => { let r = null; root.traverse(o => { if (!r && o.isMesh && o.name.startsWith(n)) r = o; }); return r; };

// ── Adverts: invented brands, drawn here ────────────────────────────────────────────────────────────────
let adTex = null;
const ADS = [
  (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f6a13a'); g.addColorStop(1, '#e2482d'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe08a'; x.beginPath(); x.arc(w * 0.74, h * 0.42, 118, 0, 7); x.fill(); x.fillStyle = '#1f5f6b'; x.beginPath(); x.moveTo(0, h * 0.74); for (let i = 0; i <= 16; i++) x.lineTo(i * w / 16, h * 0.72 + Math.sin(i * 0.9) * 10); x.lineTo(w, h); x.lineTo(0, h); x.fill(); x.fillStyle = '#fff'; x.font = '900 78px Arial'; x.fillText('Ab an die', 40, 118); x.fillText('Ostsee.', 40, 200); x.font = '700 30px Arial'; x.fillText('Samstag hin, Sonntag zurück · ab 29 €', 40, h - 40); },
  (x, w, h) => { x.fillStyle = '#123a2c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8d9a8'; x.lineWidth = 6; x.strokeRect(24, 24, w - 48, h - 48); x.fillStyle = '#e8d9a8'; x.font = 'italic 700 84px Georgia, serif'; x.fillText('Kiezkaffee', 60, 150); x.font = '600 32px Georgia, serif'; x.fillText('geröstet in Neukölln', 64, 204); x.fillStyle = '#7a4a2a'; x.beginPath(); x.ellipse(w - 170, h - 130, 96, 62, -0.4, 0, 7); x.fill(); x.strokeStyle = '#3d2314'; x.lineWidth = 9; x.beginPath(); x.moveTo(w - 250, h - 100); x.quadraticCurveTo(w - 170, h - 170, w - 92, h - 164); x.stroke(); },
  (x, w, h) => { x.fillStyle = '#ece6da'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { x.fillStyle = ['#d8261c', '#1c4fa0', '#f0c419', '#17191c'][i % 4]; x.save(); x.translate(w * 0.64 + (i % 3) * 86, 70 + ((i / 3) | 0) * 118); x.rotate(i * 0.7); x.fillRect(-34, -34, 68, 68); x.restore(); } x.fillStyle = '#17191c'; x.font = '900 70px Arial'; x.fillText('LINIE', 44, 112); x.fillText('FLÄCHE', 44, 184); x.fillText('RAUM', 44, 256); x.font = '600 28px Arial'; x.fillText('Neue Galerie am Kanal', 46, h - 74); x.fillText('täglich außer montags', 46, h - 38); },
  (x, w, h) => { const g = x.createRadialGradient(w * 0.7, h * 0.5, 20, w * 0.7, h * 0.5, 420); g.addColorStop(0, '#7b2ff0'); g.addColorStop(1, '#12071f'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ff4fa0'; x.font = '900 92px Arial'; x.fillText('NACHT', 44, 130); x.fillStyle = '#59f0e0'; x.fillText('FREQUENZ', 44, 222); x.fillStyle = '#fff'; x.font = '600 30px Arial'; x.fillText('Drei Nächte · zwölf Floors · eine Stadt', 46, h - 44); for (let i = 0; i < 22; i++) { x.fillStyle = `rgba(255,255,255,${0.1 + (i % 5) * 0.07})`; x.fillRect(w * 0.62 + i * 14, h * 0.62 - ((i * 37) % 90), 7, ((i * 37) % 90) + 20); } },
];
function adverts() {
  if (adTex) return adTex; const c = document.createElement('canvas'); c.width = 1536; c.height = 768; const x = c.getContext('2d');
  ADS.forEach((f, i) => { x.save(); x.translate((i % 2) * 768, ((i / 2) | 0) * 384); x.beginPath(); x.rect(0, 0, 768, 384); x.clip(); f(x, 768, 384); x.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 1; k < 4; k++) x.fillRect(k * 192, 0, 2, 384); x.restore(); });
  adTex = new THREE.CanvasTexture(c); adTex.colorSpace = THREE.SRGBColorSpace; adTex.anisotropy = 4; return adTex;
}
function adGeometry(i, w, h) { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let k = 0; k < 4; k++) u.setXY(k, ((i % 2) + u.getX(k)) / 2, 1 - (((i / 2) | 0) + 1 - u.getY(k)) / 2); return g; }

// ── Clock with the time of the game (one texture for all) ───────────────────────────────────────────────
let dial = null;
function clockTexture() {
  if (dial) return dial.t; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; dial = { t, at: -1 };
  const draw = () => { const m = Math.floor(clock.minute ?? 0); if (m === dial.at) return; dial.at = m; x.fillStyle = '#f7f5ee'; x.fillRect(0, 0, 256, 256); x.save(); x.translate(128, 128); for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillStyle = '#15171a'; x.fillRect(i % 5 ? -2 : -5, -114, i % 5 ? 4 : 10, i % 5 ? 10 : 26); x.restore(); }
    for (const [a, l, w] of [[(m / 720) * Math.PI * 2, 66, 13], [(m / 60) * Math.PI * 2, 98, 9]]) { x.save(); x.rotate(a); x.fillStyle = '#15171a'; x.fillRect(-w / 2, -l, w, l + 18); x.restore(); } x.restore(); t.needsUpdate = true; };
  draw(); setInterval(draw, 4000); return t;
}
export function clocks(group, list) {
  const rim = std('Prop_ClockRim', { color: '#24282c', roughness: 0.4, metalness: 0.5 }), face = mats.face ||= new THREE.MeshBasicMaterial({ name: 'Prop_ClockFace', map: clockTexture(), toneMapped: false, color: '#e6e4dc' });
  const M = new THREE.Matrix4(), R = new THREE.Matrix4(), body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 28).rotateX(Math.PI / 2), rim, list.length), rod = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 6).translate(0, 0.5, 0), rim, list.length), dials = new THREE.InstancedMesh(new THREE.CircleGeometry(0.345, 32), face, list.length * 2);
  list.forEach(([x, y, z, top, ry], i) => { R.makeRotationY(ry); body.setMatrixAt(i, M.copy(R).setPosition(x, y, z)); rod.setMatrixAt(i, M.makeScale(1, top - y - 0.36, 1).setPosition(x, y + 0.36, z)); for (const s of [0, 1]) dials.setMatrixAt(i * 2 + s, M.makeRotationY(ry + s * Math.PI).setPosition(x + Math.sin(ry + s * Math.PI) * 0.083, y, z + Math.cos(ry + s * Math.PI) * 0.083)); });
  for (const [m, n] of [[body, 'Prop_Clocks'], [rod, 'Prop_ClockRods'], [dials, 'Prop_ClockFaces']]) { m.name = n; m.computeBoundingSphere(); group.add(m); }
}
// ── Help point: yellow pillar (Notruf- und Infosäule) with a call button ───────────────────────────────────────────────────
let sosTex = null;
export function helpPoint(group, x, z, ry) {
  if (!sosTex) { const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#f0d722'; g.fillRect(0, 0, 256, 1024); g.fillStyle = '#17191b'; g.fillRect(0, 0, 256, 34); g.textAlign = 'center'; g.font = '900 150px Arial'; g.fillText('i', 70, 196); g.font = '900 66px Arial'; g.fillText('SOS', 170, 166); g.fillRect(24, 226, 208, 5); g.fillStyle = '#23272b'; g.fillRect(34, 290, 188, 250); g.fillStyle = '#565d63'; for (let i = 0; i < 7; i++) for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(56 + k * 18, 312 + i * 13, 4, 0, 7); g.fill(); } g.fillStyle = '#cf2318'; g.beginPath(); g.arc(80, 470, 34, 0, 7); g.fill(); g.fillStyle = '#224f86'; g.beginPath(); g.arc(176, 470, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 22px Arial'; g.fillText('Notruf', 80, 477); g.fillText('Info', 176, 477); g.fillStyle = '#17191b'; g.font = '700 26px Arial'; g.fillText('Notruf- und', 128, 600); g.fillText('Infosäule', 128, 632); g.fillStyle = '#4b4f52'; g.fillRect(0, 960, 256, 64); sosTex = new THREE.CanvasTexture(c); sosTex.colorSpace = THREE.SRGBColorSpace; }
  const side = std('Prop_HelpSide', { color: '#e3c81c', roughness: 0.4, metalness: 0 }), front = std('Prop_HelpFront', { map: sosTex, roughness: 0.45 }), g = new THREE.Group(); g.name = 'Prop_HelpPoint';
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.75, 0.24), side); b.position.y = 0.875; g.add(b); for (const s of [0, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 1.73), front); f.position.set(0, 0.875, s ? -0.122 : 0.122); f.rotation.y = s * Math.PI; g.add(f); } g.position.set(x, 0, z); g.rotation.y = ry; group.add(g);
}

/** Steel pillar as it is in Berlin: web, flanges, gussets and rivets; or a stone / tiled pillar with bevelled edges. Height h, centred, origin mid-height. */
const PIL = new Map();
export function pillarGeometry(kind, w, h, rivets = true) {
  const key = kind + w + '_' + h + rivets; if (PIL.has(key)) return PIL.get(key); const P = [], N = [], U = [], put = g0 => { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); U.push(...g.attributes.uv.array); }, box = (sx, sy, sz, x, y, z) => put(new THREE.BoxGeometry(sx, sy, sz).translate(x, y, z));
  if (kind === 'steel') {
    const t = 0.035, d = w * 0.5; box(w * 0.92, h, t, 0, 0, d - t); box(w * 0.92, h, t, 0, 0, -d + t); box(t, h, w - 2 * t, -w * 0.18, 0, 0); box(t, h, w - 2 * t, w * 0.18, 0, 0);
    for (const s of [-1, 1]) for (const e of [-1, 1]) { box(0.07, h, t, s * (w * 0.18 + 0.045), 0, e * (d - 2 * t)); }
    for (let y = -h / 2 + 0.55; y < h / 2 - 0.5; y += 0.62) for (const e of [-1, 1]) box(w * 0.98, 0.07, 0.014, 0, y, e * (d + 0.006));   // batten plates
    const rv = new THREE.SphereGeometry(0.016, 5, 3, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).toNonIndexed(), rb = rv.clone().rotateY(Math.PI); if (rivets) for (let y = -h / 2 + 0.3; y < h / 2 - 0.25; y += 0.155) for (const x of [-w * 0.37, w * 0.37]) { put(rv.clone().translate(x, y, d)); put(rb.clone().translate(x, y, -d)); }
    // Gussets that carry the beam.
    for (const s of [-1, 1]) for (const e of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.03, 0.42, 0.52, 0.56); sh.lineTo(0, 0.56); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.025, bevelEnabled: false, curveSegments: 6 }); if (s < 0) { g.rotateY(Math.PI); g.translate(0, 0, 0.0125); } else g.translate(0, 0, -0.0125); g.translate(s * w * 0.44, h / 2 - 0.56, e * (d - 0.04)); put(g); }
    box(w + 0.16, 0.05, w + 0.16, 0, -h / 2 + 0.025, 0); box(w + 0.06, 0.16, w + 0.06, 0, -h / 2 + 0.13, 0);
  } else {
    const b = 0.045, r = w / 2, c = [[-r + b, -r], [r - b, -r], [r, -r + b], [r, r - b], [r - b, r], [-r + b, r], [-r, r - b], [-r, -r + b]];   // bevelled square, long sides carry the texture 0..1
    for (let i = 0; i < 8; i++) { const A = c[i], B = c[(i + 1) % 8], nx = B[1] - A[1], nz = -(B[0] - A[0]), L = Math.hypot(nx, nz), long = i % 2 === 0, u0 = long ? 0.03 : 0, u1 = long ? 0.97 : 0.03; const v = [[...A, -h / 2, u0, 0], [...B, -h / 2, u1, 0], [...B, h / 2, u1, 1], [...A, h / 2, u0, 1]]; for (const k of [0, 2, 1, 0, 3, 2]) { P.push(v[k][0], v[k][2], v[k][1]); N.push(nx / L, 0, nz / L); U.push(v[k][3], v[k][4]); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); PIL.set(key, g); return g;
}

export const StationKit = {
  ready: () => Props.load('station'),
  /** root = gltf.scene of the station, meta = manifest entry { line, index, openAir }. */
  furnish(root, meta) {
    const D = F[meta.line]; if (!D || root.userData.kit) return; root.userData.kit = true;
    const g = new THREE.Group(); g.name = 'Prop_StationKit'; root.add(g); const n = meta.index || 0, open = !!meta.openAir, tr = trackMaterials();
    // 1 · take out the simple pieces, remember where the benches and bins stood
    const wood = named(root, 'Station_Wood'), metal = named(root, 'Station_Metal'), dark = named(root, 'Station_Dark'), accent = named(root, 'Station_Accent'), benches = [], bins = [];
    if (wood) { const p = wood.geometry.attributes.position, by = new Map(); for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.4) { const k = Math.round(p.getX(i) / 3) + '|' + Math.sign(p.getZ(i)); const b = by.get(k) || by.set(k, { x0: 99, x1: -99, back: 0, z0: 99, z1: -99 }).get(k); b.x0 = Math.min(b.x0, p.getX(i)); b.x1 = Math.max(b.x1, p.getX(i)); b.z0 = Math.min(b.z0, p.getZ(i)); b.z1 = Math.max(b.z1, p.getZ(i)); if (p.getY(i) > 0.95) b.back = p.getZ(i); }
      const L = [...by.values()]; for (const b of L) { const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; if (!benches.some(q => Math.abs(q[0] - x) < 1.6 && Math.abs(q[2] - z) < 0.6)) benches.push([x, 0, z, b.back > z ? Math.PI : 0]); }
      cut(wood, () => false); }
    if (metal) { const p = metal.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getY(i) - 0.92) < 0.012 && !bins.some(q => Math.hypot(q[0] - p.getX(i), q[2] - p.getZ(i)) < 0.8)) bins.push([p.getX(i), 0, p.getZ(i), 0, 1, '#a4a9ac']); cut(metal, (x, y) => y > 1.4); }
    if (dark) cut(dark, (x, y) => y > 1.2); const pillars = !!root.getObjectByName('G3b_Columns'); if (accent) cut(accent, (x, y, z) => !(Math.abs(z) < D.floor && (pillars ? y < 3.3 : y > 0.9 && y < 1.02)));
    // 2 · trough: sides under the platform and the walls, and the bottom, so no daylight comes through
    const side = (z, y0, y1) => { const q = new THREE.Mesh(new THREE.BoxGeometry(D.half * 2, y1 - y0, 0.22).translate(0, (y0 + y1) / 2, z), tr.wall); q.name = 'Prop_Trough'; g.add(q); };
    side(D.floor - 0.12, -1.25, -0.02); side(-D.floor + 0.12, -1.25, -0.02);
    if (!open) { side(D.wall[0] - 0.05, -1.25, 0.05); side(D.wall[1] + 0.05, -1.25, 0.05); const q = new THREE.Mesh(new THREE.BoxGeometry(D.half * 2, 0.1, D.wall[1] - D.wall[0] + 0.3).translate(0, -1.27, (D.wall[0] + D.wall[1]) / 2), tr.wall); q.name = 'Prop_Trough'; g.add(q); }
    if (D.track) for (const s of [-1, 1]) { const t = buildTrack(D.half * 2, { width: 4.7, third: s }); t.position.set(0, -0.6, s * D.track); g.add(t); }
    // 3 · furniture
    const row = meta.line === 'U8' || n % 4 === 1, put = (name, list, o) => { if (list.length) Props.scatter(g, name, list, o); };
    if (meta.line === 'U2') benches.push([-15, 0, 0.2, -Math.PI / 2], [15, 0, -2.1, Math.PI / 2]);   // where waiting passengers sit (NpcSystem.seats)
    const pair = []; for (const [x, y, z, r] of benches) if (Math.abs(r % Math.PI) > 0.1) pair.push([x, y, z, r]); else pair.push([x - 1.08, y, z, r], [x + 1.08, y, z, r]); put(row ? 'bench_row' : 'bench_slat', row ? benches.map(b => [b[0], 0, b[2], b[3], 1.05]) : pair);
    put('bin', bins);
    const bz = D.floor - 2.9, sx = meta.line === 'U2' ? 20.8 : 12.2; helpPoint(g, -sx + 1.6, meta.line === 'U2' ? 0.95 : 0, Math.PI / 2);
    if (meta.line === 'U8') { put('ticket', [[-19.5, 0, 0.55, 0], [-19.5, 0, -0.55, Math.PI]]); } { const x = meta.line === 'U2' ? 22.6 : 19.2; put('snack', [[x, 0, 0.37, 0], [x, 0, -0.37, Math.PI]]); }
    put('extinguisher', [[meta.line === 'U2' ? 9 : 8, 0.75, meta.line === 'U2' ? 0.36 : 2.98, 0]]);
    const camY = open ? 3.1 : D.roof - 0.42; put('camera', [[-12, camY, bz, 0.5], [13.5, camY, -bz, Math.PI + 0.5]]);
    if (!open) clocks(g, (meta.line === 'U2' ? [[-13.5, 2.72, 0, D.roof, Math.PI / 2], [13.5, 2.72, 0, D.roof, Math.PI / 2]] : [[-5, 2.95, 0, D.roof, Math.PI / 2], [11, 2.95, 0, D.roof, Math.PI / 2]]));
    // 4 · walls across the track: adverts, cable tray, conduit
    if (!open) {
      wallDressing(g, D.wall, D.half, meta.line === 'U2' ? [-27.5, -9, 9, 27.5] : [-7.5, 7.5, 22], n);
    }
  },
  /** The same furniture on the newer lines (LineWorld). g = station group, cs = cross-section, plus the height of the ceiling. */
  furnishLine(g, st, cs, top) {
    const n = st.index || 0, tunnel = st.kind === 'tunnel', island = cs.plat.length === 1, put = (name, list, o) => Props.scatter(g, name, list, o), B = [], bins = [], row = n % 3 === 2, wall = cs.wall;
    for (const [z0, z1] of cs.plat) {
      const s = Math.sign(z0 + z1) || 1, zc = island ? 0 : (z0 + z1) / 2 + Math.sign(z0) * 0.9, ry = s > 0 ? Math.PI : 0;
      for (const x of [-27, -9, 9, 27]) if (island) B.push([x, 0, 0.5, 0], [x, 0, -0.5, Math.PI]); else B.push([x, 0, zc, ry]);
      for (const x of [-23.8, 5.8, 30.5]) bins.push([x, 0, island ? (x > 0 ? 0.75 : -0.75) : zc, x, 1, '#a4a9ac']);
      if (island) { put('ticket', [[1.3, 0, 0.29, 0], [1.3, 0, -0.29, Math.PI]]); put('snack', [[-1.2, 0, 0.37, 0], [-1.2, 0, -0.37, Math.PI]]); if (!/^S/.test(st.line || '')) helpPoint(g, -6.2, 0, Math.PI / 2); }
      else { const zb = s * (Math.max(Math.abs(z0), Math.abs(z1)) - 0.42); put('ticket', [[1.3, 0, zb, ry]]); put('snack', [[-0.6, 0, zb, ry]]); if (!/^S/.test(st.line || '')) helpPoint(g, -5.2, zb, ry); }
      put('camera', [[-13, top - 0.45, zc + (island ? 1.6 : 0), 0.6], [15, top - 0.45, zc - (island ? 1.6 : 0), Math.PI + 0.6]]);
    }
    put(row ? 'bench_row' : 'bench_slat', B); put('bin', bins);
    if (top < 5) for (const [z0, z1] of cs.plat) clocks(g, [[-11.3, 2.62, (z0 + z1) / 2, top, Math.PI / 2], [11.3, 2.62, (z0 + z1) / 2, top, Math.PI / 2]]);
    if (tunnel && !st.profile) wallDressing(g, [-wall, wall], 36, [-31.5, -12, 12, 31.5], n); 
  },
};
function wallDressing(g, wall, half, xs, n) {
  const ad = std('Prop_Adverts', { map: adverts(), roughness: 0.55, emissive: '#ffffff', emissiveMap: adverts(), emissiveIntensity: 0.12 }), frame = std('Prop_AdFrame', { color: '#8b9094', roughness: 0.35, metalness: 0.75 }), cable = std('Prop_Cables', { color: '#24262a', roughness: 0.5 });
  for (const s of [0, 1]) {
    const z = wall[s] + (s ? -0.045 : 0.045), ry = s ? Math.PI : 0;
    xs.forEach((x, i) => { const m = new THREE.Mesh(adGeometry((i + n + s * 2) % 4, 3.7, 1.85), ad); m.position.set(x, 1.72, z); m.rotation.y = ry; m.name = 'Prop_Advert'; g.add(m); });
    const fr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), frame, xs.length * 4), M = new THREE.Matrix4(); xs.forEach((x, i) => { [[3.82, 0.07, 0, 0.955], [3.82, 0.07, 0, -0.955], [0.07, 1.98, 1.88, 0], [0.07, 1.98, -1.88, 0]].forEach(([a, b, dx, dy], k) => fr.setMatrixAt(i * 4 + k, M.makeScale(a, b, 0.07).setPosition(x + dx, 1.72 + dy, z))); }); fr.name = 'Prop_AdFrames'; fr.computeBoundingSphere(); g.add(fr);
    for (const [y, r] of [[3.32, 0.028], [3.4, 0.02], [3.46, 0.024]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, half * 2, 6).rotateZ(Math.PI / 2).translate(0, y, wall[s] + (s ? -0.08 : 0.08)), cable); c.name = 'Prop_Cable'; g.add(c); }
  }
}
