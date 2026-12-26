// Berlin Life — Ostkreuz, Südkreuz and Gesundbrunnen: the three great junctions look like themselves (26 Dec 2026). Used by LineWorld in place of the standard roofs and walls.
// Known: Ostkreuz has a steel vault of about 130 m over the Ring (2012), round brick water tower of 1912, historic roofs on the platforms below. Südkreuz: hall of 183 × 47 m over the
// north–south tracks, since 2020 pastel yellow, green, pink and orange per platform. Gesundbrunnen: ten tracks side by side in a cutting, a flat grey roof on 85 columns with raised
// skylights (2015), yellow brick arches of the Badstraße bridge, the riveted Swinemünder Brücke on the other side. Heights, rhythms and the order of the pastels are estimates.
// Station space: x along the platform (−36 … 36), y 0 = platform, z across. `sides` = on which sides LineWorld still makes its own grass slope. `cut` = half width of the opening in the ground.
import * as THREE from 'three';

const H = 36, RAIL = -1.05, TOP = 5.2, PASTEL = ['#efdb86', '#b5d6ab', '#eab6c2', '#f0bb84'], TAU = Math.PI * 2;
const glassOf = o => o.std('Line_HallGlass', '#b9d0d6', { roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false });
const steelOf = (o, c, n = 'Kreuz_Steel') => o.std(n + c, c, { roughness: 0.5, metalness: 0.35 }), plain = (o, c, n = 'Kreuz_Plain') => o.std(n + c, c, { roughness: 0.85 }), sheet = (o, c) => o.std('Kreuz_Sheet' + c, c, { roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide });
const OWN = [-32.5, -14, -4.5, 4, 13.2, 24, 33];   // posts on our own platform: clear of stairs, benches, bins and machines (StationKit.furnishLine)

/** Big letters, one drawing per word. */
function word(o, text, w, h, x, y, z, ry, color = '#2b3338') {
  const m = o.std('Kreuz_Word_' + text + color, '#ffffff', { map: o.tex('kreuz' + text + color, () => o.canvasTex(1024, 128, (g, W, HH) => { g.clearRect(0, 0, W, HH); g.fillStyle = color; g.font = '700 104px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, HH / 2 + 6, W - 20); })), transparent: true, alphaTest: 0.4, roughness: 0.6 });
  o.kit.sheet(m, w, h, x, y, z, ry);
}
/** A vault over the whole station: P(q) = height at −1 … 1 across, ribs every `step`, glass where sky(i) says so. */
function vault(o, { w, y, n = 14, step = 6, roof, steel, sky, x0 = -H, x1 = H, rib = 0.34 }) {
  const { kit, slab } = o, glass = glassOf(o); for (let i = 0; i < n; i++) {
    const a = i / n * 2 - 1, b = (i + 1) / n * 2 - 1, za = a * w, zb = b * w, g = sky(i, n); slab(kit, g ? glass : roof, x0, x1, za, y(a), zb, y(b), g ? 0.04 : 0.12);
    for (let x = x0; x <= x1 + 0.01; x += step) slab(kit, steel, x - 0.13, x + 0.13, za, y(a) - 0.35, zb, y(b) - 0.35, rib);
    if (i % 2 === 0) kit.box(steel, x1 - x0, 0.14, 0.14, (x0 + x1) / 2, y(a) - 0.2, za);
  }
}
/** Lamps and the beam that carries the hanging signs. */
const lampBeam = (o, steel, z = 0, y = 3.5) => { o.kit.box(steel, 2 * H - 4, 0.18, 0.24, 0, y, z); for (let x = -31; x < 33; x += 6) for (const s of [-1.9, 1.9]) o.kit.box(o.m.lamp, 1.5, 0.06, 0.12, x, y - 0.08, z + s); for (let x = -30; x < 33; x += 12) o.kit.box(steel, 0.12, 0.08, 3.9, x, y, z); };
/** An island platform next door: slab, white lines, signs. Not to walk on. */
function island(o, z0, z1, x0 = -H, x1 = H) {
  const { kit, m, st } = o, L = x1 - x0, c = (x0 + x1) / 2, zc = (z0 + z1) / 2; kit.box(m.platform, L, 1.05, z1 - z0, c, -0.525, zc, 2); kit.flat(m.platform, x0, x1, z0, z1, 0.004, true, 4);
  for (const z of [z0 + 0.42, z1 - 0.42]) kit.box(m.edge, L, 0.014, 0.1, c, 0.008, z);
  const sign = o.std('Line_Sign_' + st.id, '#ffffff', { map: o.signTex(st.name, st.line, '#0b6a3a', true), roughness: 0.6 }); for (const x of [-22, 6]) { kit.sheet(sign, 3.2, 0.55, x, 2.7, zc + 0.03); kit.sheet(sign, 3.2, 0.55, x, 2.7, zc - 0.03, Math.PI); for (const d of [-1.3, 1.3]) kit.box(m.steel, 0.04, 0.6, 0.04, x + d, 3.25, zc); }
  for (const x of [-12, 14]) kit.box(m.bench, 2.2, 0.08, 0.5, x, 0.46, zc), kit.box(m.steel, 1.8, 0.42, 0.1, x, 0.21, zc);
}
/** A flat platform roof on a row of posts: the plain modern kind. */
function flatRoof(o, x0, x1, z, w, roof, steel, y = 3.5, step = 9, two = 0) {
  const { kit, m } = o, L = x1 - x0, c = (x0 + x1) / 2; kit.box(roof, L, 0.16, w, c, y + 0.1, z); kit.box(steel, L, 0.3, 0.1, c, y + 0.08, z - w / 2); kit.box(steel, L, 0.3, 0.1, c, y + 0.08, z + w / 2); kit.box(steel, L, 0.26, 0.22, c, y - 0.1, z);
  for (const x of Math.abs(z) < 1 ? OWN.filter(x => x > x0 && x < x1) : Array.from({ length: Math.ceil((L - 4) / step) }, (_, i) => x0 + 3 + i * step)) { for (const d of two ? [-two, two] : [0]) kit.post(steel, 0.13, y, x, y / 2, z + d, 12); kit.box(steel, 0.12, 0.2, w - 0.4, x, y - 0.06, z); }
  for (let x = x0 + 4; x < x1 - 2; x += 5) for (const d of [-w * 0.26, w * 0.26]) kit.box(m.lamp, 1.5, 0.05, 0.12, x, y - 0.02, z + d);
}
/** The water tower: violet-brown clinker, slate helmet with a lantern; about 50 m. */
function tower(o, x, g, z) {
  const { kit } = o, B = plain(o, '#66443a'), L = plain(o, '#80594a'), S = o.std('Kreuz_Slate', '#30343a', { roughness: 0.5, metalness: 0.2 }), cyl = (mat, r1, r0, h, y, n = 28) => { const c = new THREE.CylinderGeometry(r1, r0, h, n); c.translate(x, g + y + h / 2, z); kit.add(mat, c); };
  cyl(L, 6.8, 6.9, 1.1, 0); cyl(B, 6.35, 6.45, 10.2, 1); cyl(L, 6.6, 6.6, 0.5, 10.9); cyl(B, 5.45, 5.65, 27, 11.4); for (const y of [19.5, 28.5]) cyl(L, 5.75, 5.75, 0.35, y); cyl(B, 6.75, 5.6, 2.4, 37.6); cyl(L, 6.85, 6.85, 0.4, 39.9); cyl(B, 6.75, 6.75, 2.2, 40.2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; kit.box(L, 0.7, 25.4, 0.4, x + Math.sin(a) * 5.6, g + 25, z + Math.cos(a) * 5.6, 0, a); } for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; kit.box(o.m.dark, 0.62, 1.1, 0.1, x + Math.sin(a) * 6.74, g + 41.3, z + Math.cos(a) * 6.74, 0, a); }
  const P = [[7.4, 42.2], [7.5, 42.5], [7.3, 43.6], [6.95, 45.6], [6.2, 47.8], [5.1, 49.7], [4.1, 50.9], [3.8, 51.3], [3.8, 53.3], [4.25, 53.3], [2.9, 55.4], [1.2, 57.2], [0.05, 58.6]].map(p => new THREE.Vector2(...p)), h = new THREE.LatheGeometry(P, 28); h.translate(x, g, z); kit.add(S, h);
}

// ── Ostkreuz, upstairs: the vault over the Ring ──
function ostRing(o) {
  const { kit, m, st } = o, steel = steelOf(o, '#9aa3a6'), roof = sheet(o, '#c6cbca'), glass = glassOf(o), W = 8.3, E = 7.0, C = 12.4, y = q => E + (C - E) * Math.pow(Math.max(0, 1 - q * q), 0.8);
  vault(o, { w: W, y, roof, steel, sky: i => i === 6 || i === 7 });
  for (const s of [-1, 1]) { const z = s * W; for (let x = -H; x <= H; x += 6) kit.box(steel, 0.32, E + 1.9, 0.44, x, (E - 1.9) / 2, z); for (const h of [2.9, 4.9, 6.9]) kit.box(steel, 2 * H, 0.16, 0.2, 0, h, z); kit.box(glass, 2 * H, 3.9, 0.04, 0, 4.9, z); kit.box(steel, 2 * H, 1.1, 0.08, 0, -0.35, z); kit.box(m.rail, 2 * H, 0.06, 0.06, 0, 0.3, z); }
  for (const s of [-1, 1]) {   // glass at both ends, above the trains
    const x = s * (H + 0.1); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 - 1, b = (i + 1) / 14 * 2 - 1, g = new THREE.BufferGeometry(), lo = 4.6, A = [x, lo, a * W], B = [x, lo, b * W], D = [x, y(b) - 0.1, b * W], F = [x, y(a) - 0.1, a * W]; g.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...D, ...A, ...D, ...F], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals(); kit.add(glass, g); if (i) kit.box(steel, 0.12, y(a) - lo, 0.12, x, (y(a) + lo) / 2, a * W); }
    kit.box(steel, 0.3, 0.4, 2 * W, x, 4.6, 0); word(o, 'OSTKREUZ', 8.8, 1.1, x + s * 0.25, 5.5, 0, s * Math.PI / 2);
  }
  lampBeam(o, steel); for (let x = -30; x < 33; x += 12) for (const s of [-1, 1]) kit.bar(steel, [x, 3.5, s * 1.6], [x, y(0.35) - 0.4, s * W * 0.35], 0.05);
  tower(o, -101, -st.elev, -267);
}
// ── Ostkreuz, downstairs: the platform partly under the Ring, roofs after the old model ──
function ostStadt(o) {
  const { kit, m, st } = o, iron = steelOf(o, '#3d5a4c'), cream = sheet(o, '#d9d2bd'), felt = plain(o, '#4a4a48'), conc = plain(o, '#b9b8b2'), steel = steelOf(o, '#9aa3a6'), glass = glassOf(o), slab = o.slab;
  for (const s of [-1, 1]) { slab(kit, cream, -9, 33, s * 4.0, 3.98, 0, 3.56, 0.1); slab(kit, felt, -9.2, 33.2, s * 4.15, 4.09, 0, 3.67, 0.06); kit.box(iron, 42, 0.28, 0.08, 12, 3.95, s * 4.05); }
  for (const x of OWN.slice(2)) { kit.post(iron, 0.13, 3.5, x, 1.75, 0, 12); kit.box(iron, 0.42, 0.5, 0.42, x, 0.25, 0); for (const s of [-1, 1]) { kit.bar(iron, [x, 2.55, 0], [x, 3.62, s * 1.7], 0.09); slab(kit, iron, x - 0.06, x + 0.06, s * 3.9, 3.86, 0, 3.44, 0.16); } for (const d of [-1, 1]) kit.bar(iron, [x, 2.7, 0], [x + d * 1.2, 3.45, 0], 0.08); }
  kit.box(iron, 42, 0.24, 0.18, 12, 3.42, 0); for (let x = -4.5; x < 33; x += 6) for (const s of [-2.2, 2.2]) { kit.post(o.m.lamp, 0.17, 0.16, x, 3.42, s, 10); kit.post(iron, 0.26, 0.05, x, 3.53, s, 12); }
  // The Ring overhead: beams, round pillars, the hall on top of it
  const X0 = -31, X1 = -12, Y = 6.1, Z0 = -46, Z1 = 58, L = Z1 - Z0, zc = (Z0 + Z1) / 2; kit.box(conc, X1 - X0, 0.5, L, (X0 + X1) / 2, Y + 1.15, zc); for (const x of [X0 + 0.6, -26, -21.5, -17, X1 - 0.6]) kit.box(conc, 0.7, 0.95, L, x, Y + 0.45, zc);
  for (const z of [-9.6, 7.7, 21.6, 36, -26, 50, -42]) { const lo = z > -8 && z < 20 ? -1.3 : -st.elev; for (const x of [-26, -17]) kit.post(conc, 0.5, Y - lo, x, (Y + lo) / 2, z, 16); kit.box(conc, X1 - X0 - 1, 0.7, 1.1, (X0 + X1) / 2, Y - 0.3, z); }
  for (const z of [-2.1, 2.1, 13.9]) for (const x of [-28, -23.5, -19, -14.5]) kit.box(m.lamp, 1.5, 0.05, 0.14, x, Y - 0.06, z); kit.box(steel, 20, 0.14, 0.2, -21.5, 3.5, 0); for (const x of [-30, -13]) kit.box(steel, 0.08, Y - 3.5, 0.08, x, (Y + 3.5) / 2, 0);
  const E = Y + 8.4, C = Y + 13.4, w = (X1 - X0) / 2 - 0.4, xc = (X0 + X1) / 2, y = q => E + (C - E) * Math.pow(Math.max(0, 1 - q * q), 0.8), roof = sheet(o, '#c6cbca'), n = 10;
  for (let i = 0; i < n; i++) { const a = i / n * 2 - 1, b = (i + 1) / n * 2 - 1, dx = (b - a) * w, dy = y(b) - y(a), g = new THREE.BoxGeometry(Math.hypot(dx, dy), 0.12, L); g.rotateZ(Math.atan2(dy, dx)); g.translate(xc + (a + b) / 2 * w, (y(a) + y(b)) / 2, zc); kit.add(roof, g); }
  for (const s of [-1, 1]) { kit.box(glass, 0.05, 4.4, L, xc + s * w, E - 2.2, zc); kit.box(steel, 0.12, 1.2, L, xc + s * (w + 0.2), Y + 1.9, zc); for (const h of [E, E - 2.2, E - 4.4]) kit.box(steel, 0.18, 0.16, L, xc + s * w, h, zc); for (let z = Z0; z <= Z1; z += 6.5) kit.box(steel, 0.34, E - Y - 1.2, 0.3, xc + s * w, (E + Y + 1.2) / 2, z); }
  // regional platform beside it, and the footbridge from the old days
  flatRoof(o, -8, 33, 13.9, 4.6, sheet(o, '#c9cdcc'), steel);
  const bx = 41; kit.box(m.concrete, 3.2, 0.3, 46, bx, 5.4, 6, 2); for (const s of [-1, 1]) { for (const h of [5.6, 7.0]) kit.box(iron, 0.12, 0.14, 46, bx + s * 1.6, h, 6); for (let i = 0; i < 20; i++) { const z = -17 + i * 2.3; kit.box(iron, 0.09, 1.4, 0.09, bx + s * 1.6, 6.3, z); kit.bar(iron, [bx + s * 1.6, i % 2 ? 5.6 : 7, z], [bx + s * 1.6, i % 2 ? 7 : 5.6, z + 2.3], 0.07); } } for (const z of [-8.6, 7.7, 20.6]) for (const s of [-1, 1]) kit.box(iron, 0.3, 6.6, 0.3, bx + s * 1.4, 2, z);
  tower(o, 167, -st.elev, -92);
}

// ── Südkreuz, upstairs: a hall 47 m wide, open in the middle to the trains below ──
function suedRing(o) {
  const { kit, m, st, slab } = o, white = steelOf(o, '#dfe3e3'), grey = steelOf(o, '#8d979b'), roof = sheet(o, '#e4e6e3'), glass = glassOf(o), W = 23.5, E = 8.6, C = 11.6, G = -st.elev, y = q => E + (C - E) * (1 - q * q), floor = plain(o, '#bdbbb4'), conc = plain(o, '#c4c2bb');
  vault(o, { w: W, y, n: 12, step: 9, roof, steel: white, sky: () => false, rib: 0.2 });
  for (let x = -H; x <= H; x += 9) for (let i = 0; i < 12; i++) { const a = i / 12 * 2 - 1, b = (i + 1) / 12 * 2 - 1; slab(kit, white, x - 0.1, x + 0.1, a * W, E - 0.7, b * W, E - 0.7, 0.2); const up = i % 2; kit.bar(white, [x, up ? y(a) - 0.4 : E - 0.7, a * W], [x, up ? E - 0.7 : y(b) - 0.4, b * W], 0.12); }   // flat trusses
  for (let x = -31.5; x < H; x += 9) for (const s of [-1, 1]) kit.box(m.lamp, 1.1, 0.05, 13, x, y(0.55) - 0.42, s * 12);                                                                                       // bands of light across the roof
  for (const s of [-1, 1]) {
    const z = s * W; kit.box(glass, 2 * H, E - G - 3.4, 0.05, 0, (E + G + 3.4) / 2, z); for (let x = -H; x <= H; x += 3) kit.box(grey, 0.09, E - G, 0.2, x, (E + G) / 2, z); for (let h = G + 3.4; h < E; h += 2.6) kit.box(grey, 2 * H, 0.09, 0.14, 0, h, z); kit.box(white, 2 * H, 0.6, 0.6, 0, E, z);
    for (let x = -31.5, i = 0; x < H; x += 9, i++) { const c = plain(o, PASTEL[(i + (s > 0 ? 2 : 0)) % 4], 'Kreuz_Pastel'); kit.post(c, 0.42, E - G, x, (E + G) / 2, s * 21.2, 16); }
    kit.box(m.steel, 2 * H, 0.06, 0.06, 0, 0.1, s * 7.4); kit.box(m.glass, 2 * H, 1.0, 0.03, 0, -0.45, s * 7.4); kit.box(conc, 2 * H, 1.3, 0.4, 0, -1.6, s * 7.1);
    for (const x of [-30, 32]) { const c = plain(o, PASTEL[x < 0 ? (s < 0 ? 0 : 1) : (s < 0 ? 2 : 3)], 'Kreuz_Pastel'); kit.box(c, 2.6, -G + 3.2, 2.6, x, (3.2 + G) / 2, s * 11.5); kit.box(glass, 2.7, 2.4, 1.8, x, 1.4, s * 11.5); kit.box(conc, 2.6, 0.3, 3.4, x, -0.2, s * 8.9); }   // the lifts in the colour of their platform
  }
  // what runs below, across: platforms and tracks from north to south
  for (const s of [-1, 1]) { const a = s > 0 ? 7.8 : -23.2, b = s > 0 ? 23.2 : -7.8; kit.flat(floor, -H, H, a, b, G + 0.18, true, 4); for (const [x, i] of [[-22, 0], [-2, 1], [18, 2]]) { kit.box(m.platform, 8.6, 0.95, b - a, x, G + 0.65, (a + b) / 2, 2); for (const e of [-4, 4]) kit.box(m.edge, 0.12, 0.02, b - a, x + e, G + 1.14, (a + b) / 2); kit.box(plain(o, PASTEL[i], 'Kreuz_Pastel'), 0.5, 3.4, 0.5, x, G + 2.8, s * 13); for (const t of [-6.1, 6.1]) { kit.box(m.ballast, 3.2, 0.12, b - a, x + t, G + 0.25, (a + b) / 2); for (const r of [-0.72, 0.72]) kit.box(m.rail, 0.07, 0.14, b - a, x + t + r, G + 0.38, (a + b) / 2); } } }
  lampBeam(o, white); for (let x = -30; x < 33; x += 12) kit.box(white, 0.06, y(0) - 4, 0.06, x, (y(0) + 3) / 2, 0); for (const x of [-32.5, -14, 13.2, 33]) kit.box(plain(o, PASTEL[0], 'Kreuz_Pastel'), 0.5, 3.4, 0.5, x, 1.7, 0);
  for (const s of [-1, 1]) word(o, 'SÜDKREUZ', 13, 1.6, 0, 6.4, s * (W + 0.18), s > 0 ? 0 : Math.PI);
}
// ── Südkreuz, downstairs: S-Bahn at the edge of the long-distance tracks, the Ring hall overhead ──
function suedLow(o) {
  const { kit, m, tracks } = o, conc = plain(o, '#c4c2bb'), light = plain(o, '#d6d5cf'), grey = steelOf(o, '#8d979b'), glass = glassOf(o), pastel = i => plain(o, PASTEL[i], 'Kreuz_Pastel');
  kit.flat(m.ballast, -H, H, -36, 8, RAIL - 0.29, true, 3); tracks([-9.6, -21.2, -24.8]); island(o, -19.6, -11.2); island(o, -34.8, -26.4);
  // walls: street level on the west side, car park beyond the last platform
  kit.wallX(conc, -H, H, RAIL - 0.3, TOP, 7.9, -1, 6, 3); kit.box(conc, 2 * H, 0.3, 1, 0, TOP + 0.15, 8.3); kit.box(glass, 2 * H, 1.1, 0.04, 0, TOP + 0.85, 8.1); kit.box(m.rail, 2 * H, 0.06, 0.08, 0, TOP + 1.42, 8.1); for (let x = -H; x <= H; x += 6) kit.box(light, 0.5, TOP + 1, 0.25, x, TOP / 2 - 0.5, 7.8);
  kit.wallX(conc, -H, H, RAIL - 0.3, TOP, -36, 1, 6, 3); for (let k = 0; k < 4; k++) { kit.box(light, 2 * H, 0.9, 16, 0, TOP + 0.6 + k * 3, -45); if (k < 3) for (let x = -H + 2; x < H; x += 8) kit.box(conc, 0.4, 2.2, 0.4, x, TOP + 2.1 + k * 3, -37.4); }
  // the Ring across, on round pillars in the colour of the platform below
  const X0 = -30, X1 = 4, Y = 5.7, xc = (X0 + X1) / 2, L = 78, zc = -14; kit.box(light, X1 - X0, 0.7, L, xc, Y + 0.75, zc); for (let x = X0 + 2; x < X1; x += 5) kit.box(conc, 0.6, 0.5, L, x, Y + 0.2, zc);
  for (const x of [-26, -13, 0]) for (const [z, i] of [[-15.4, 1], [-30.6, 2]]) kit.post(pastel(i), 0.42, Y + 0.3, x, Y / 2, z, 18); for (const x of [-14, -4.5]) kit.post(pastel(0), 0.42, Y + 0.3, x, Y / 2, 0, 18);
  for (const z of [-2.2, 2.2, -13.2, -17.6, -28.5, -32.7]) for (let x = X0 + 4.5; x < X1; x += 5) kit.box(m.lamp, 2.6, 0.05, 0.16, x, Y + 0.38, z);
  for (const x of [X0, X1]) { for (let z = -52; z <= 24; z += 3) kit.box(grey, 0.14, 8, 0.09, x, Y + 5.1, z); kit.box(glass, 0.05, 7.8, L, x, Y + 5, zc); for (const h of [3.7, 6.3, 9]) kit.box(grey, 0.16, 0.12, L, x, Y + h - 0.4, zc); } kit.box(sheet(o, '#d5d8d6'), X1 - X0 + 1.6, 0.5, L, xc, Y + 9.3, zc); word(o, 'SÜDKREUZ', 9, 1.1, X1 + 0.2, Y + 7.6, 0, Math.PI / 2);
  // the rest of the platforms: flat roofs; the entrance hall stands on the street bridge
  const roof = sheet(o, '#d5d8d6'); flatRoof(o, X1 + 0.4, 13, 0, 7.4, roof, pastel(0), 3.5, 5); for (const [z, i] of [[-15.4, 1], [-30.6, 2]]) flatRoof(o, X1 + 0.4, 23.6, z, 7.6, roof, pastel(i), 3.5, 7); flatRoof(o, -H, X0 - 0.4, 0, 7.4, roof, pastel(0), 3.5, 9);
  kit.box(light, 12, 0.9, 32, 30, TOP - 0.45, -21); kit.flat(m.pavement, 24, 36, -36, 9, TOP + 0.08, true, 3); for (const x of [24.4, 36]) for (let z = -35; z < -4; z += 3.1) kit.box(grey, 0.1, 5, 0.1, x, TOP + 2.5, z); for (const x of [24.4, 36]) { kit.box(glass, 0.04, 4.9, 31, x, TOP + 2.5, -19.8); kit.box(m.glass, 0.04, 1.1, 5, x, TOP + 0.55, 4.6); } kit.box(sheet(o, '#d5d8d6'), 15, 0.5, 46, 30, TOP + 5.2, -13); for (let z = -32; z < 8; z += 6) kit.box(m.lamp, 9, 0.06, 0.2, 30, TOP + 4.9, z);
}

// ── Gesundbrunnen: `w` = side of the wide part of the cutting, `bad` = end with the Badstraße bridge and the entrance hall ──
function gesund(o, w, bad, exitBad) {
  const { kit, m, st, tracks, city } = o, brick = o.std('Kreuz_YellowBrick', '#ffffff', { map: o.tex('kreuzYellow', () => o.canvasTex(256, 256, (g, W) => { g.fillStyle = '#a4977a'; g.fillRect(0, 0, W, W); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const n = (i * 37 + j * 61 + 99) % 17; g.fillStyle = `rgb(${196 + n},${168 + n},${112 + (n * 5) % 19})`; g.fillRect(i * 32 + (j % 2) * 16 + 1, j * 16 + 1, 30, 14); } })), roughness: 0.92 }), grey = steelOf(o, '#6f787c'), pale = sheet(o, '#b9bfc0'), roof = sheet(o, '#a5adaf'), glass = glassOf(o), wall = o.std('LineCutWall', '#c9bea8', { map: o.concreteTex(), roughness: 0.9 }), stone = plain(o, '#cfc3a4'), green = steelOf(o, '#5b6f63'), E = 27.6, Q = z => w * z;
  const flat = (mat, x0, x1, z0, z1, y, t) => kit.flat(mat, x0, x1, Math.min(z0, z1), Math.max(z0, z1), y, true, t), isl = (z0, z1) => island(o, Math.min(Q(z0), Q(z1)), Math.max(Q(z0), Q(z1)));
  // two more islands beside ours: the other direction of the S-Bahn, then the long-distance trains
  flat(m.ballast, -H, H, Q(7.6), Q(E), RAIL - 0.29, 3); tracks([Q(9.5), Q(18.5), Q(22.3)]); isl(11.1, 16.9); isl(23.9, E); kit.wallX(wall, -H, H, RAIL - 0.3, TOP, Q(E), -w, 4, 4, 0); kit.box(m.concrete, 2 * H, 0.35, 0.9, 0, TOP + 0.17, Q(E + 0.4)); kit.box(m.steel, 2 * H, 0.06, 0.06, 0, TOP + 1.3, Q(E + 0.3)); for (let x = -H; x <= H; x += 3) kit.box(m.steel, 0.05, 1.1, 0.05, x, TOP + 0.8, Q(E + 0.3));
  for (const [a, b] of [[-41.2, -H], [H, 39.2]]) for (const s of [-1, 1]) kit.flat(m.pavement, a, b, s > 0 ? 13 : -28.4, s > 0 ? 28.4 : -13, TOP, true, 4); flat(m.grass, -H, H, -Q(13), -Q(28.4), TOP - 0.01, 6); if (st.line === 'S2') city.flat(m.pavement, -H, H, Math.min(Q(E), Q(75)), Math.max(Q(E), Q(75)), TOP, true, 4);
  for (const x of [-H, H]) for (let i = 0; i < 2; i++) { const s = x < 0 ? 1 : -1, z0 = i ? 20.4 : 14, z1 = i ? E : 7.7, a = Math.min(z0, z1), b = Math.max(z0, z1); kit.box(m.dark, 0.2, TOP - RAIL, b - a, x - s * 0.6, (TOP + RAIL) / 2, Q((a + b) / 2)); }
  // yellow brick arches at the end under Badstraße
  const bx = bad * (H - 0.9); const arch = (z0, z1) => { const r = (z1 - z0) / 2 - 0.7, zc = (z0 + z1) / 2, sp = 2.6, N = 14, s = new THREE.Shape(); s.moveTo(z0, RAIL - 0.3); s.lineTo(z0, TOP); s.lineTo(z1, TOP); s.lineTo(z1, RAIL - 0.3); s.lineTo(zc + r, RAIL - 0.3); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI; s.lineTo(zc + Math.cos(a) * r, sp + Math.sin(a) * 1.9); } s.lineTo(zc - r, RAIL - 0.3); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: false }); g.rotateY(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3, uv.getY(i) / 3); g.translate(bx + 0.8, 0, 0); kit.add(brick, g); };
  if (bad !== exitBad) { arch(-8.2, 8.2); } for (const [a, b] of [[8.2, 20.2], [20.2, 28]]) arch(Math.min(Q(a), Q(b)), Math.max(Q(a), Q(b)));
  kit.box(stone, 1.9, 0.4, 44, bx, TOP + 0.2, Q(6)); kit.box(brick, 0.6, 1, 44, bx, TOP + 0.9, Q(6), 3); kit.box(stone, 0.8, 0.16, 44, bx, TOP + 1.45, Q(6));
  // flat roofs on our platform and next door
  const ends = bad < 0 ? [-13, 13.2] : [-33, 13.2]; flatRoof(o, ends[0], ends[1], 0, 7.6, pale, grey, 3.5, 8); for (const [z, b] of [[14, 6.4], [25.7, 4]]) flatRoof(o, bad < 0 ? -13 : -33, bad < 0 ? 33 : 13, Q(z), b, pale, grey, 3.5, 8);
  // the entrance hall: a thin grey roof high over the platforms, round columns, skylights like boxes of light
  const hx = bad < 0 ? -25 : 25, hw = 22, R = TOP + 5.4, dx0 = bad < 0 ? -H : 24, dx1 = bad < 0 ? -14.5 : H; for (const [a, b] of [[4.6, 10.6], [17.4, 23.4]]) { kit.box(m.concrete, dx1 - dx0, 0.7, b - a, (dx0 + dx1) / 2, TOP - 0.35, Q((a + b) / 2), 2); flat(m.pavement, dx0, dx1, Q(a), Q(b), TOP + 0.01, 3); for (const z of [a, b]) { kit.box(m.glass, dx1 - dx0, 1, 0.03, (dx0 + dx1) / 2, TOP + 0.55, Q(z)); kit.box(m.rail, dx1 - dx0, 0.06, 0.07, (dx0 + dx1) / 2, TOP + 1.08, Q(z)); } }
  kit.box(roof, hw, 0.55, 50, hx, R + 0.3, Q(8)); for (const [x, z] of [[-6, 0], [5, 0], [-6, 14], [5, 14], [0, 25]]) { kit.box(glass, 4.6, 2.6, 5.2, hx + x, R + 1.9, Q(z)); kit.box(grey, 4.9, 0.25, 5.5, hx + x, R + 3.3, Q(z)); kit.box(m.lamp, 3.6, 0.06, 4.2, hx + x, R - 0.02, Q(z)); }
  for (let i = 0; i < 4; i++) for (const z of [7.6, 20.4, 27, -14.4]) { const x = hx - 9 + i * 6; kit.post(grey, 0.2, R - TOP, x, (R + TOP) / 2, Q(z), 12); if (z === 7.6 || z === 20.4) kit.box(m.concrete, 0.6, TOP - RAIL, 0.5, x, (TOP + RAIL) / 2 - 0.3, Q(z)); }
  kit.box(grey, 9, 3.6, 8, hx + bad * 5, TOP + 1.8, Q(32)); kit.box(glass, 9.1, 2.6, 8.1, hx + bad * 5, TOP + 1.6, Q(32)); word(o, 'GESUNDBRUNNEN', 11, 0.9, hx - bad * (hw / 2 + 0.06), R + 0.32, Q(6), bad < 0 ? Math.PI / 2 : -Math.PI / 2, '#f4f4ef');
  // the riveted bridge at the other end, "the bridge that cost a million"
  const sx = bad < 0 ? 30 : -47, half = 6, P = Q(-14), P1 = Q(40), len = Math.abs(P1 - P), zm = (P + P1) / 2; if (bad > 0) kit.box(m.steel, 12, 0.7, len, sx, TOP - 0.2, zm); for (const s of [-1, 1]) {
    const x = sx + s * half, n = 12, hy = t => TOP + 3.2 + 4.4 * Math.pow(Math.abs(2 * t - 1), 1.6); kit.box(green, 0.45, 0.5, len, x, TOP + 1.1, zm); for (let i = 0; i <= n; i++) { const t = i / n, z = P + (P1 - P) * t; kit.box(green, 0.3, hy(t) - TOP, 0.3, x, (hy(t) + TOP) / 2, z); if (i < n) { const t1 = (i + 1) / n, z1 = P + (P1 - P) * t1; kit.bar(green, [x, hy(t), z], [x, hy(t1), z1], 0.4); kit.bar(green, i < n / 2 ? [x, hy(t), z] : [x, TOP + 1.2, z], i < n / 2 ? [x, TOP + 1.2, z1] : [x, hy(t1), z1], 0.2); } }
    for (const z of [P, P1]) { kit.box(green, 0.9, 10, 0.9, x, TOP + 5, z); kit.box(green, 1.3, 0.5, 1.3, x, TOP + 10.1, z); kit.bar(green, [x, TOP + 10.3, z], [x, TOP + 12, z], 0.3); }
  } for (const z of [P, P1]) kit.box(green, 12, 0.8, 0.5, sx, TOP + 8.8, z);
  if (st.line === 'S2') {   // no real surroundings on this line: the shopping centre, long and round like a ship
    const z = -Q(45), c = plain(o, '#c9b79a'), b = new THREE.CylinderGeometry(15, 15, 15, 28, 1); b.scale(3, 1, 1); b.translate(-4, TOP + 7.5, z); city.add(c, b); for (const y of [3.4, 7.4, 11.4]) { const g = new THREE.CylinderGeometry(15.1, 15.1, 1.7, 28, 1, true); g.scale(3, 1, 1); g.translate(-4, TOP + y, z); city.add(m.dark, g); }
  }
}

export const KREUZ = {
  'S41:ostkreuz': { build: ostRing }, 'S5:ostkreuz': { build: ostStadt, wall: '#b3afa6' }, 'S41:suedkreuz': { build: suedRing }, 'S2:suedkreuz': { build: suedLow, sides: [] },
  'S41:gesundbrunnen': { build: o => gesund(o, 1, -1, 1), sides: [-1], cut: 28.2 }, 'S2:gesundbrunnen': { build: o => gesund(o, -1, 1, 1), sides: [1] },
};
export const kreuzOf = st => KREUZ[st.line + ':' + st.id] || null;
/** Half width of the opening in the ground at x metres from the station (Ring only). */
export const cutOf = (st, x, normal) => { const k = kreuzOf(st); return k?.cut && Math.abs(x) < 38 ? k.cut : normal; };
