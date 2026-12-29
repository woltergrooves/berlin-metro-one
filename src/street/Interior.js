// Berlin Life — Interior: the inside of every shop, café, bar and restaurant, and your own flat. No menus: goods stand on the counter with
// a price card, tables are for sitting, and what you look at is what the one button does (RoomKit.focus).
// Local axes: street door at z = +D/2 (x = 1.2), counter across the room at the back. Same interface as SpaetiRoom:
//   group · spots · entry() · resolve() · leaving() · update(dt, eye, daylight, talking) · dispose()
import * as THREE from 'three';
import { Walker } from '../people/Crowd.js';
import { surface } from '../state/Surface.js';
import { Props } from '../state/Props.js';
import { Kit, display, goods, focus, lift } from './RoomKit.js';
import { extras } from '../life/Bare.js';
import { board } from './Finds.js';
import { StreetMusic } from '../systems/StreetMusic.js';
import { Glass } from '../people/Wardrobe.js';
import { LookSheet } from '../ui/LookSheet.js';
import { clock } from '../state/Clock.js';
import { sleep } from '../state/Sleep.js';
import { kitchen } from '../life/kitchen.js';

const H = 3;
/** What the day did while you lay on your bed (Sleep.js, UNTIL). */
const RESTED = { 8: '🛏 08:00. The first tram of the day has woken the pigeons', 12: '🛏 12:00. Somebody in the yard is frying onions', 16: '🛏 16:00. The light has walked once across the floor', 20: '🛏 20:00. Below, the first ones are on their way out', 23: '🛏 23:00. Now the city is awake. You are too' };
const LOOK = {   // wall, floor, counter, accent, sign colour, people behind and in front of the counter
  super:      { wall: '#e6e8e4', floor: 'tile', top: '#c9ced0', front: '#d23b2c', ink: '#d23b2c', keeper: 'f_stripe', shelf: 'pack' },
  bakery:     { wall: '#f0e2c4', floor: 'tile', top: '#e9dcc0', front: '#9a6236', ink: '#7a3f16', keeper: 'f_sweater', tables: 1, back: 'bread' },
  cafe:       { wall: '#cfd6c8', floor: 'wood', top: '#3a2a20', front: '#6d4a32', ink: '#f3e6cc', keeper: 'm_shirt', tables: 3, back: 'cups' },
  imbiss:     { wall: '#f1ebdd', floor: 'tile', top: '#b9bec2', front: '#c9311f', ink: '#c9311f', keeper: 'm_old', tables: 2, back: 'grill' },
  restaurant: { wall: '#c9a98a', floor: 'wood', top: '#4a2f20', front: '#5d3a26', ink: '#f6e3bf', keeper: 'm_suit', tables: 4, back: 'wine' },
  bar:        { wall: '#5a3a3f', floor: 'wood', top: '#2a1a14', front: '#3c241b', ink: '#ff8a5c', keeper: 'm_club', tables: 3, back: 'wine', dim: true },
  mall:       { wall: '#ece7de', floor: 'tile', top: '#f4f1ea', front: '#1d2a3a', ink: '#1d2a3a', keeper: 'f_office', tables: 1, shelf: 'cloth' },
  clothes:    { wall: '#d9d2c6', floor: 'wood', top: '#a8794a', front: '#39424c', ink: '#22262b', keeper: 'f_club', shelf: 'cloth' },
  books:      { wall: '#c7bfa6', floor: 'wood', top: '#7a5232', front: '#5b3a22', ink: '#2c241a', keeper: 'f_old', shelf: 'book' },
  market:     { wall: '#d8d3c2', floor: 'tile', top: '#a57a45', front: '#3f7a3a', ink: '#2c5a2a', keeper: 'm_parka', shelf: 'crate' },
  flat:       { wall: '#ddd3bf', floor: 'wood' },
};
// Every shop its own colours: chosen by its name, so it looks the same each time you come back.
const WALLS = { cafe: ['#cfd6c8', '#d9c3a4', '#a9bcc0', '#e6ded0', '#c98f78', '#8fa08a'], restaurant: ['#c9a98a', '#8c4f43', '#d8cbb0', '#6f8078', '#b98a5a'], bar: ['#5a3a3f', '#2f4a4c', '#3f3a55', '#6a3b2a', '#37422f'], bakery: ['#f0e2c4', '#e8cfa8', '#dfe3d4', '#f2d9c8'], imbiss: ['#f1ebdd', '#dfe8ea', '#f3dfb8', '#e3efdc'], books: ['#c7bfa6', '#8d9c8f', '#b48a6a', '#d6cdb8'], clothes: ['#d9d2c6', '#c5cdd2', '#e2d3cc', '#b9bfae'], mall: ['#ece7de', '#e1e6ea'], super: ['#e6e8e4', '#e9e6da'], market: ['#d8d3c2', '#cdd8c4'] }, WOOD = ['#a9794c', '#8a5c38', '#b98f60', '#6f4a30', '#9c7f63'];
const seedOf = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 99991; return h; };

export class Interior {
  /** o: { kind, name, items: [[id, name, price]], info: KINDS entry, buy(id), act(id) → bool, pfand() → n, home, upgrades } */
  constructor(o) {
    Object.assign(this, o); this.group = new THREE.Group(); this.group.name = 'Interior'; this.kit = new Kit(this.group); this.W = 6.6; this.D = o.kind === 'flat' ? 7.4 : 8; this.spots = []; this.blocks = []; this.people = []; this.t = 0; this.seed = seedOf(o.name || 'x'); this.look = { ...(LOOK[o.kind] || LOOK.cafe) }; { const w = WALLS[o.kind]; if (w) this.look.wall = w[this.seed % w.length]; }
    const g = this.fixed = new THREE.Group(); this.group.add(g); this.shell(g); if (o.kind === 'flat') this.flat(g); else this.shop(g); this.kit.bake(g);
  }
  shell(g) {
    const { kit: k, W, D, look: L } = this, wood = c => surface(k.mat({ color: c }), 'planks', { tile: 1 });
    const floor = L.floor === 'wood' ? wood(this.kind === 'flat' ? '#a9794c' : WOOD[(this.seed >> 3) % WOOD.length]) : k.mat({ roughness: 0.4, map: (() => { const t = k.tex(256, 256, (x, w) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 188 + ((i * 7 + j * 13) % 5) * 6; x.fillStyle = `rgb(${v},${v - 5},${v - 14})`; x.fillRect(i * 64, j * 64, 64, 64); } x.fillStyle = 'rgba(70,64,56,.55)'; for (let i = 0; i <= 4; i++) { x.fillRect(i * 64 - 1, 0, 2, w); x.fillRect(0, i * 64 - 1, w, 2); } }); t.repeat.set(W / 1.6, D / 1.6); return t; })() });
    const wall = k.mat({ color: L.wall, roughness: 0.92 }), trim = k.c('#f1ece0', 0.6); this.trim = trim; this.wall = wall; this.wood = wood;
    k.box(floor, W, 0.1, D, 0, -0.05, 0, g); k.box(k.c('#ece7da'), W, 0.1, D, 0, H + 0.05, 0, g); k.box(wall, 0.1, H, D, -W / 2 - 0.05, H / 2, 0, g); k.box(wall, 0.1, H, D, W / 2 + 0.05, H / 2, 0, g); k.box(wall, W, H, 0.1, 0, H / 2, -D / 2 - 0.05, g);
    // Street side: a big window left, the door right.
    const day = this.day = k.mat({ color: '#dfe9ef' }, true), z = D / 2; for (const [w, h, x, y] of [[2.6, 1.7, -1.6, 1.55], [1.05, 2.2, 1.2, 1.1]]) k.box(day, w, h, 0.04, x, y, z + 0.06, g);
    for (const [sx, sy, x, y] of [[W, H - 2.4, 0, 2.4 + (H - 2.4) / 2], [2.8, 0.7, -1.6, 0.35], [W / 2 - 2.9, H, -(W / 2 + 2.9) / 2, H / 2], [0.98, H, 0.18, H / 2], [W / 2 - 1.74, H, (W / 2 + 1.74) / 2, H / 2]]) k.box(wall, sx, sy, 0.12, x, y, z + 0.02, g); k.box(wall, 1.1, 0.2, 0.12, 1.2, 2.3, z + 0.02, g);
    for (const x of [0.7, 1.72]) k.box(trim, 0.07, 2.2, 0.12, x, 1.1, z, g); k.box(trim, 1.1, 0.07, 0.12, 1.2, 2.22, z, g); for (const x of [-2.9, -1.6, -0.3]) k.box(trim, 0.06, 1.72, 0.1, x, 1.55, z, g); for (const y of [0.7, 2.4]) k.box(trim, 2.66, 0.07, 0.14, -1.6, y, z, g);
    const dado = k.c(new THREE.Color(L.wall).lerp(new THREE.Color(L.front || '#7d6a4c'), this.kind === 'flat' ? 0.18 : 0.5).getStyle(), 0.7); for (const s of [-1, 1]) { k.box(dado, 0.02, 1.05, D, s * (W / 2 - 0.01), 0.525, 0, g); k.box(trim, 0.035, 0.05, D, s * (W / 2 - 0.017), 1.07, 0, g); } if (this.kind === 'flat') { k.box(dado, W, 1.05, 0.02, 0, 0.525, -D / 2 + 0.01, g); k.box(trim, W, 0.05, 0.035, 0, 1.07, -D / 2 + 0.017, g); }
    for (const s of [-1, 1]) k.box(trim, 0.03, 0.11, D, s * (W / 2 - 0.015), 0.055, 0, g); k.box(trim, W, 0.11, 0.03, 0, 0.055, -D / 2 + 0.015, g);
    const lamp = k.mat({ color: L.dim ? '#ffbf7a' : '#fff4dc' }, true); for (const [x, zz] of this.kind === 'flat' ? [[0, 0]] : [[-1.7, 1.2], [1.4, 1.2], [-1.7, -0.9], [1.4, -0.9]]) { const st = this.kind === 'flat' ? 0 : (this.seed >> 2) % 3; k.box(k.c('#22252a'), 0.02, 0.5, 0.02, x, H - 0.25, zz, g); if (st === 1) k.mesh(new THREE.SphereGeometry(0.16, 20, 14), lamp, x, H - 0.62, zz, g); else if (st === 2) { k.box(k.c('#22252a'), 1.3, 0.05, 0.09, x, H - 0.5, zz, g); k.box(lamp, 1.22, 0.02, 0.06, x, H - 0.535, zz, g); } else { k.mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.17, 20, 1, true), k.mat({ color: L.front || '#c9b48c', side: THREE.DoubleSide }), x, H - 0.56, zz, g); k.mesh(new THREE.SphereGeometry(0.07, 14, 10), lamp, x, H - 0.62, zz, g); } }
  }
  // ── Shops ──
  shop(g) {
    const { kit: k, W, D, look: L } = this, z = -1.5, items = this.items || [], front = L.floor === 'wood' || /market|bakery/.test(this.kind) ? this.wood(L.front) : k.c(L.front, 0.5);
    k.box(front, W, 0.98, 0.62, 0, 0.49, z, g); k.box(k.c(L.top, 0.3), W, 0.05, 0.74, 0, 1.005, z, g); k.box(k.c('#1d1f22'), W, 0.08, 0.5, 0, 0.04, z + 0.08, g); this.blocks.push([-W / 2, W / 2, -D / 2, z + 0.37]);
    k.box(k.c('#24272c'), 0.34, 0.24, 0.3, 2.45, 1.15, z, g); k.box(k.mat({ color: '#8fd0ff' }, true), 0.22, 0.13, 0.02, 2.45, 1.2, z - 0.16, g);   // the till
    const n = items.length, gap = Math.min(0.72, 4.3 / Math.max(1, n)); this.spots.push(...display(k, this.group, items, i => [-0.35 + (i - (n - 1) / 2) * gap, 1.03, z + 0.05], 0, id => this.buy(id)));
    // The name of the shop and the prices behind the counter.
    const name = k.tex(1024, 160, (x, w, h) => { x.fillStyle = L.ink; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 104; do { x.font = `800 ${s}px ${this.seed % 2 ? 'Georgia, serif' : 'Helvetica Neue, Arial'}`; s -= 6; } while (x.measureText(this.name).width > w - 50 && s > 30); x.fillText(this.name, w / 2, h / 2); }); k.panel(4.2, 0.656, name, -0.4, 2.62, -D / 2 + 0.03, 0, this.group, true);
    if (n) { const b = k.tex(420, 300, (x, w, h) => { x.fillStyle = '#20262a'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ecd8'; items.forEach(([, a, c], i) => { x.font = '700 34px Arial'; x.textAlign = 'left'; x.fillText(a, 24, 54 + i * 46, 260); x.textAlign = 'right'; x.fillText((c / 100).toFixed(2).replace('.', ','), w - 24, 54 + i * 46); }); }); k.panel(1.35, 0.96, b, 2.35, 1.85, -D / 2 + 0.03, 0, g); }
    this.behind(g, L.back); this.side(g, L.shelf); this.tables(L.tables || 0);
    this.keeper = new Walker(this.group, { x: 0.9 - (this.seed % 5) * 0.3, y: 0, z: z - 0.85, yaw: 0, kind: L.keeper, seed: 40 + this.seed }); this.people.push(this.keeper);
    if (this.info?.pfand) this.automat(g);
    for (const s of [-1, 1]) Props.scatter(this.group, 'planter', [[s * (W / 2 - 0.4), 0, D / 2 - 0.45, 0, 0.7]]);
    try { this.decor(g); } catch (e) { console.error('[Berlin Life] room', e); }
  }
  /** What makes one shop differ from the next: pictures, a clock that runs, a board with today's special, a coat rack, music in the bar. */
  decor(g) {
    const { kit: k, W, D, look: L, seed: S } = this, r = i => { const v = Math.sin((S + 1) * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }, INK = ['#c8391f', '#1d4e89', '#e8b72e', '#23614a', '#22252a', '#7a2e6b', '#d98a4a', '#5d8a9a'];
    if (!L.shelf) for (const s of [-1, 1]) for (let i = 0, z = -0.55; z < 3; i++) {   // a row of frames on both long walls
      const w = 0.42 + r(i * 3 + s) * 0.5, h = 0.42 + r(i * 5 + s + 9) * 0.36, a = INK[(r(i + s * 7) * 8) | 0], b = INK[(r(i * 2 + s * 11 + 4) * 8) | 0], kind = (r(i + s * 13 + 2) * 4) | 0; z += w / 2; if (z + w / 2 > 3.2) break;
      const t = k.tex(256, Math.round(256 * h / w), (x, X, Y) => { x.fillStyle = '#efe9da'; x.fillRect(0, 0, X, Y); x.fillStyle = a; if (kind === 0) { for (let q = 0; q < 6; q++) { x.globalAlpha = 0.35 + 0.12 * q; x.fillRect(18 + q * 38, Y * (0.2 + 0.5 * r(q + i)), 32, Y); } } else if (kind === 1) { x.fillRect(14, 14, X - 28, Y - 28); x.fillStyle = b; x.beginPath(); x.arc(X * (0.35 + 0.3 * r(i)), Y * 0.45, Y * 0.24, 0, 7); x.fill(); } else if (kind === 2) { x.globalAlpha = 0.25; x.fillRect(12, 12, X - 24, Y * 0.62); x.globalAlpha = 1; x.fillStyle = '#2a2d31'; for (let q = 0; q < 14; q++) { const n = Y * (0.12 + 0.2 * r(q + i * 9)); x.fillRect(12 + q * (X - 24) / 14, Y * 0.86 - n, (X - 24) / 14 + 1, n); } x.fillRect(X * 0.62, Y * 0.2, 4, Y * 0.66); x.beginPath(); x.arc(X * 0.62 + 2, Y * 0.36, 9, 0, 7); x.fill(); } else { x.lineWidth = 9; x.strokeStyle = a; for (let q = 0; q < 5; q++) { x.beginPath(); x.arc(X / 2, Y * 0.55, 14 + q * 20, Math.PI * r(q), Math.PI * (1 + r(q + 3))); x.stroke(); } } x.globalAlpha = 1; });
      const X = s * (W / 2 - 0.03), y = 1.72 + (r(i + 20) - 0.5) * 0.16; k.box(k.c(S % 2 ? '#2a2622' : '#b08a52', 0.5), 0.025, h + 0.06, w + 0.06, X, y, z, g); k.panel(w, h, t, X - s * 0.016, y, z, -s * Math.PI / 2, g); z += w / 2 + 0.14 + r(i + 30) * 0.3;
    }
    if (/cafe|bar|restaurant|imbiss|bakery/.test(this.kind)) {   // today on the board, standing by the door
      const M = { cafe: ['Apfelkuchen', 'Käsekuchen', 'Flat White', 'Zimtschnecke', 'Birnentarte'], bar: ['Berliner Weisse', 'Moscow Mule', 'Pils vom Fass', 'Whisky Sour', 'Radler'], restaurant: ['Königsberger Klopse', 'Kürbissuppe', 'Linseneintopf', 'Käsespätzle', 'Schnitzel'], imbiss: ['Currywurst', 'Halloumi', 'Falafelteller', 'Dürüm', 'Pommes'], bakery: ['Franzbrötchen', 'Roggenbrot', 'Schrippen', 'Streuselkuchen', 'Dinkelbrot'] }[this.kind], t = k.tex(256, 384, (x, X, Y) => { x.fillStyle = '#1d2422'; x.fillRect(0, 0, X, Y); x.fillStyle = '#f2ecd8'; x.textAlign = 'center'; x.font = 'italic 700 46px Georgia, serif'; x.fillText('Heute', X / 2, 70); x.fillRect(60, 92, X - 120, 3); x.font = '600 29px Georgia, serif'; for (let i = 0; i < 3; i++) x.fillText(M[(S + i * 2) % 5], X / 2, 160 + i * 66, X - 24); });
      const p = k.panel(0.5, 0.75, t, 2.55, 0.52, D / 2 - 1.15, Math.PI - 0.5, this.group); p.rotation.x = -0.12; k.box(this.wood('#7a5232'), 0.56, 0.84, 0.03, 2.55, 0.5, D / 2 - 1.12, this.group).rotation.y = -0.5;
    }
    { const x = -W / 2 + 0.62, y = 2.32, z = -D / 2 + 0.05, o = new THREE.Group(); o.position.set(x, y, z); this.group.add(o); const c = k.mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 32), k.c('#f6f3ea', 0.5), 0, 0, 0, o); c.rotation.x = Math.PI / 2; k.mesh(new THREE.TorusGeometry(0.172, 0.014, 8, 36), k.c(S % 3 ? '#22252a' : '#b5893f', 0.35, 0.4), 0, 0, 0.012, o); for (let i = 0; i < 12; i++) { const m = k.box(k.c('#22252a'), 0.008, i % 3 ? 0.018 : 0.032, 0.004, Math.sin(i * Math.PI / 6) * 0.142, Math.cos(i * Math.PI / 6) * 0.142, 0.017, o); m.rotation.z = -i * Math.PI / 6; }
      this.hands = [[0.085, 0.014], [0.128, 0.009]].map(([l, w]) => { const h = new THREE.Group(); h.position.z = 0.022; o.add(h); k.box(k.c('#22252a'), w, l, 0.005, 0, l / 2 - 0.015, 0, h); return h; }); }
    if (L.floor === 'wood' && !L.shelf) { const x = -W / 2 + 0.16, z = -0.86, m = k.c('#3a2a1e', 0.6), C = ['#2f4a63', '#7b3a32', '#3f4a3a', '#22262b', '#b08a5a']; k.box(m, 0.03, 0.08, 0.9, x - 0.12, 1.62, z + 0.05, g); for (let i = 0; i < 4; i++) { k.box(k.c('#b5893f', 0.35, 0.7), 0.07, 0.02, 0.02, x - 0.08, 1.6, z - 0.28 + i * 0.22, g); if (r(i + 50) > 0.35) { const o = k.box(k.c(C[(i + S) % 5], 0.95), 0.14, 0.78 + 0.1 * r(i), 0.17, x, 1.16, z - 0.28 + i * 0.22, g); o.rotation.z = 0.04; } } }
    if (this.kind === 'bar' || this.kind === 'cafe' && S % 2) { this.music = new StreetMusic(); this.song = this.kind === 'bar' ? 'blues' : 'waltz'; }
  }
  /** The wall behind the counter. */
  behind(g, what) {
    const { kit: k, D } = this, z = -D / 2 + 0.2, wood = this.wood('#8a6440'); k.box(wood, 4.6, 0.9, 0.42, -0.9, 0.45, z, g); for (const y of [1.35, 1.85]) k.box(wood, 4.6, 0.035, 0.3, -0.9, y, z - 0.03, g);
    const cyl = (r, h, c, x, y, m) => k.mesh(new THREE.CylinderGeometry(r, r, h, 14), m || k.c(c, 0.25), x, y + h / 2, z, g);
    if (what === 'bread') { const s = new THREE.SphereGeometry(1, 14, 10); for (let i = 0; i < 27; i++) { const o = k.mesh(s, k.c(['#b57334', '#c98a45', '#9a5a26'][i % 3], 0.85), -3 + (i % 9) * 0.5, [0.98, 1.43, 1.93][(i / 9) | 0], z, g); o.scale.set(0.17, 0.075, 0.1); o.rotation.y = (i % 4) * 0.2; } }
    else if (what === 'grill') { k.box(k.c('#c4c9cc', 0.3, 0.7), 1.7, 0.5, 0.5, -2.2, 1.1, z + 0.02, g); Props.scatter(this.group, 'doner', [[-0.6, 0.9, z + 0.12, 0]]); for (let i = 0; i < 14; i++) cyl(0.07, 0.03, '#efe9da', -2.8 + (i % 7) * 0.24, 1.87 + ((i / 7) | 0) * 0.035); }
    else if (what === 'wine') { const B = lathePts(), M = ['#2f3f2c', '#3b1a1f', '#c9a24b', '#25364a', '#7a4a1c'].map(c => k.c(c, 0.12)); for (let i = 0; i < 48; i++) k.mesh(B, M[(i * 7) % 5], -3.05 + (i % 24) * 0.186, i < 24 ? 1.37 : 1.87, z - 0.02, g); }
    else { k.box(k.c('#b9bec2', 0.25, 0.75), 0.72, 0.46, 0.42, -2.2, 1.13, z + 0.04, g); k.box(k.c('#22252a'), 0.6, 0.12, 0.1, -2.2, 1.0, z + 0.3, g); for (let i = 0; i < 22; i++) cyl(0.042, 0.075, ['#f7f4ee', '#d9e2e0', '#e7cfae'][i % 3], -1.1 + (i % 11) * 0.23, i < 11 ? 1.37 : 1.87); }
  }
  /** Along the walls. */
  side(g, what) {
    if (!what) return; const { kit: k, W } = this, x = W / 2 - 0.2, wood = this.wood('#94693f');
    if (what === 'cloth') { for (const s of [-1, 1]) { k.mesh(new THREE.CylinderGeometry(0.016, 0.016, 3.4, 8), k.c('#2a2d31', 0.3, 0.8), s * (x - 0.15), 1.72, 0.95, g).rotation.x = Math.PI / 2; for (const z of [-0.7, 2.6]) k.mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.72, 8), k.c('#2a2d31', 0.3, 0.8), s * (x - 0.15), 0.86, z, g); const C = ['#8a2f2a', '#2f4a63', '#d8c9a4', '#3f5a3c', '#1f2226', '#b5793a', '#7b6a8c', '#cfd3d6']; for (let i = 0; i < 24; i++) { const o = k.box(k.c(C[(i * 5 + this.seed) % 8], 0.95), 0.4, 0.62 + (i % 3) * 0.1, 0.05, s * (x - 0.15), 1.34 - (i % 3) * 0.05, -0.55 + i * 0.13, g); o.rotation.y = 0.12 * ((i % 3) - 1); } this.blocks.push(s > 0 ? [x - 0.45, W / 2, -0.8, 2.7] : [-W / 2, -x + 0.45, -0.8, 2.7]); } return; }
    if (what === 'crate') { const s = new THREE.SphereGeometry(0.055, 12, 8), C = ['#c8282a', '#e0762a', '#7fa53a', '#e8c52a', '#7a3f6a', '#5d8a3a']; for (let i = 0; i < 6; i++) { const z = -0.55 + i * 0.55; for (const q of [-1, 1]) { const o = k.box(wood, 0.62, 0.2, 0.5, q * (x - 0.15), 0.72, z, g); o.rotation.z = q * 0.18; k.box(wood, 0.5, 0.6, 0.46, q * (x - 0.12), 0.3, z, g); for (let j = 0; j < 20; j++) k.mesh(s, k.c(C[(i * 2 + (q > 0 ? 3 : 0)) % 6], 0.45), q * (x - 0.15) + ((j % 5) - 2) * 0.108, 0.83 + q * ((j % 5) - 2) * 0.108 * 0.18, z + (((j / 5) | 0) - 1.5) * 0.112, g); } } for (const q of [-1, 1]) this.blocks.push(q > 0 ? [x - 0.5, W / 2, -0.85, 2.5] : [-W / 2, -x + 0.5, -0.85, 2.5]); return; }
    const C = what === 'book' ? ['#7a2f2a', '#2f4a63', '#c9b27a', '#3f5a3c', '#26262a', '#a8623a', '#e4ddca'] : ['#c8281c', '#1f4f9b', '#3f8f3a', '#e3b01c', '#7a3f98', '#e9e2d2'];
    for (const s of [-1, 1]) { if (s < 0 && what === 'pack' && this.info?.pfand) continue; k.box(wood, 0.04, 2.3, 3.4, s * (W / 2 - 0.02), 1.15, 0.95, g); for (let r = 0; r < 5; r++) { const y = 0.12 + r * 0.45; k.box(wood, 0.34, 0.03, 3.4, s * x, y, 0.95, g); for (let i = 0, z = -0.7; z < 2.55; i++) { const w = what === 'book' ? 0.03 + ((i * 7 + r * 3 + this.seed) % 4) * 0.012 : 0.17, h = what === 'book' ? 0.24 + ((i * 5 + r) % 4) * 0.03 : 0.2 + ((i >> 2) % 3) * 0.05; k.box(k.c(C[(what === 'book' ? i * 3 + r : (i >> 2) + r) % C.length], 0.7), 0.2, h, w, s * (x + 0.02), y + 0.015 + h / 2, z + w / 2, g); z += w + (what === 'book' ? 0.002 : 0.012); } } this.blocks.push(s > 0 ? [W / 2 - 0.42, W / 2, -0.8, 2.7] : [-W / 2, -W / 2 + 0.42, -0.8, 2.7]); }
  }
  /** Return machine for empties. */
  automat(g) {
    const { kit: k, W } = this, x = -W / 2 + 0.36, z = 0.9; k.box(k.c('#e9ecee', 0.35), 0.7, 1.95, 1.0, x, 0.975, z, g); k.box(k.c('#1f6b3a', 0.4), 0.02, 0.4, 0.9, x + 0.36, 1.68, z, g); const h = k.mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.03, 28), k.c('#101214', 0.4), x + 0.36, 1.2, z, g); h.rotation.z = Math.PI / 2; k.mesh(new THREE.TorusGeometry(0.18, 0.02, 8, 28), k.mat({ color: '#46d07a' }, true), x + 0.37, 1.2, z, g).rotation.y = Math.PI / 2;
    const t = k.tex(300, 120, (c, w, q) => { c.fillStyle = '#1f6b3a'; c.fillRect(0, 0, w, q); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 58px Arial'; c.fillText('PFAND', w / 2, 78); }); k.panel(0.8, 0.32, t, x + 0.375, 1.68, z, Math.PI / 2, g); this.blocks.push([-W / 2, x + 0.36, z - 0.52, z + 0.52]);
    this.spots.push({ x: x + 0.3, z, reach: 2, label: () => { const n = this.pfand?.() || 0; return n ? `♻ Return ${n} · €${(n * 0.25).toFixed(2)}` : ''; }, fn: () => this.act('pfand') });
  }
  /** Tables with guests; one chair is free. */
  tables(n) {
    const { kit: k } = this, P = [[-2.3, 0.35], [-2.3, 2.45], [2.35, 0.2], [-0.35, 2.75]].slice(0, n), top = this.wood('#7a5232'), leg = k.c('#24272b', 0.4, 0.5), hi = this.kind === 'imbiss', free = this.seed % Math.max(1, n), hr = clock.minute / 60, quiet = this.kind === 'bar' ? hr > 5 && hr < 20 : this.kind === 'restaurant' ? hr < 12 || hr > 14.5 && hr < 18 : hr < 8.5 || hr > 18, kinds = ['f_long', 'm_parka', 'f_office', 'm_shirt', 'f_club', 'm_old'];
    P.forEach(([x, z], i) => {
      const g = this.fixed, y = hi ? 1.05 : 0.74; k.mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.035, 26), top, x, y, z, g); k.mesh(new THREE.CylinderGeometry(0.03, 0.03, y, 10), leg, x, y / 2, z, g); k.mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 20), leg, x, 0.015, z, g); this.blocks.push([x - 0.34, x + 0.34, z - 0.34, z + 0.34]);
      if (hi) { const w = new Walker(this.group, { x: x + 0.62, y: 0, z: z + 0.1, yaw: -Math.PI / 2, kind: kinds[(i + this.seed) % 6], seed: 300 + i + this.seed }); w.face = w.yaw; this.people.push(w); return; }
      for (const s of [-1, 1]) { const cz = z + s * 0.62; k.box(top, 0.4, 0.035, 0.4, x, 0.45, cz, g); k.box(top, 0.4, 0.4, 0.03, x, 0.76, cz + s * 0.19, g); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(leg, 0.025, 0.45, 0.025, x + a * 0.17, 0.225, cz + b * 0.17, g); if (i === free && s > 0) continue; if ((this.seed + i * 3 + s) % 5 === 0 || quiet && (this.seed + i + s) % 3) continue; const w = new Walker(this.group, { x, y: 0, z: cz, yaw: s > 0 ? Math.PI : 0, kind: kinds[(i * 2 + s + this.seed + 7) % 6], seed: 300 + i * 2 + s + this.seed }); w.sit = true; w.seat = 0.47; w.still = true; w.talk = (i + s) % 2 === 0; this.people.push(w); const q = goods(k, this.kind === 'bar' ? 'bier' : 'cappuccino'); q.position.set(x + 0.08, y + 0.02, z + s * 0.17); this.group.add(q); }
      if (i === free) this.spots.push({ x, z: z + 0.5, reach: 1.7, label: () => 'Sit down', fn: () => { const guest = this.people.find(w => w.sit && Math.hypot(w.pos.x - x, w.pos.z - z + 0.62) < 0.1); if (!globalThis.BerlinStory?.town?.sitInside(this, { x, z: z + 0.62, cx: x, cz: z, top: y + 0.02, guest })) this.act(this.info?.meal ? 'meal' : 'sit'); } });
    });
  }
  // ── Your flat ──
  flat(g) {
    extras(this.kit, g, this.W, this.D); const { kit: k, W, D, home, upgrades: U } = this, wood = this.wood('#8f6236'), white = k.c('#eeeae0'), S = (x, z, label, fn, reach = 2) => this.spots.push({ x, z, reach, label, fn }), info = () => home.info() || {}, eur = c => `€${(c / 100).toFixed(2)}`;
    k.box(k.c('#7d2f2c', 1), 2.3, 0.02, 1.6, 0.3, 0.012, 0.5, g); k.box(k.c('#c9a24b', 1), 2.1, 0.022, 1.4, 0.3, 0.013, 0.5, g); k.box(k.c('#7d2f2c', 1), 1.9, 0.024, 1.2, 0.3, 0.014, 0.5, g);
    // Bed
    const bx = -W / 2 + 0.75, bz = -D / 2 + 1.15; k.box(wood, 1.4, 0.28, 2.1, bx, 0.14, bz, g); k.box(white, 1.3, 0.18, 2.0, bx, 0.37, bz, g); k.box(k.c('#3f5a78', 1), 1.36, 0.1, 1.35, bx, 0.46, bz + 0.33, g); k.box(k.c('#fbf9f2', 1), 1.0, 0.13, 0.42, bx, 0.52, bz - 0.72, g); this.blocks.push([-W / 2, bx + 0.7, -D / 2, bz + 1.05]); S(bx, bz + 0.2, () => 'Sleep until 08:00', () => home.sleep(), 2.2); S(bx + 0.2, bz - 0.75, () => (sleep.next ? sleep.sofa : ''), () => this.say(RESTED[sleep.rest()] || ''), 2);
    // Wardrobe: left door puts away, right door takes back
    const cx = 1.9, cz = -D / 2 + 0.32; k.box(wood, 1.7, 2.1, 0.6, cx, 1.05, cz, g); for (const s of [-1, 1]) { k.box(this.wood('#a5764a'), 0.8, 1.95, 0.03, cx + s * 0.42, 1.05, cz + 0.31, g); k.box(k.c('#c9a24b', 0.3, 0.8), 0.02, 0.16, 0.03, cx + s * 0.07, 1.05, cz + 0.34, g); } this.blocks.push([cx - 0.86, cx + 0.86, -D / 2, cz + 0.32]); S(cx - 0.5, cz + 0.2, () => { const n = info().items; return n ? `Put ${n} things away` : ''; }, () => home.storeItems()); S(cx + 0.5, cz + 0.2, () => { const n = info().stored; return n ? `Take your ${n} things` : ''; }, () => home.takeItems());
    // Pfand crate
    Props.scatter(this.group, 'crate', [[W / 2 - 0.35, 0, -1.7, 0.1], [W / 2 - 0.35, 0.3, -1.7, 0]]); this.blocks.push([W / 2 - 0.62, W / 2, -1.95, -1.45]); S(W / 2 - 0.4, -1.7, () => { const q = info(); return q.pfand ? `♻ Put ${q.pfand} empties in the crate` : q.storedPfand ? `♻ Take ${q.storedPfand} empties along` : ''; }, () => (info().pfand ? home.storePfand() : home.takePfand()));
    // Table with the post, sink and stove
    k.box(wood, 0.9, 0.04, 0.6, 0.1, 0.74, -D / 2 + 0.36, g); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(wood, 0.05, 0.73, 0.05, 0.1 + a * 0.4, 0.365, -D / 2 + 0.36 + b * 0.25, g); this.blocks.push([-0.36, 0.56, -D / 2, -D / 2 + 0.68]); const t = k.tex(200, 280, (x, w, h) => { x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1d20'; x.font = '900 34px Arial'; x.fillText('MIETE', 20, 52); x.fillStyle = '#9aa0a6'; for (let i = 0; i < 8; i++) x.fillRect(20, 84 + i * 21, 90 + ((i * 37) % 70), 6); }); const p = k.panel(0.2, 0.28, t, 0.2, 0.77, -D / 2 + 0.4, 0, this.group); p.rotation.set(-Math.PI / 2, 0, 0.3); S(0.1, -D / 2 + 0.45, () => { const q = info(); return q.debt ? `Pay the rent you owe · ${eur(q.debt)}` : `Rent €100 is due on day ${q.nextRentDay}`; }, () => { if (info().debt) home.payRent(); });
    k.box(white, 0.6, 0.88, 1.7, W / 2 - 0.3, 0.44, 0.1, g); k.box(k.c('#8f959a', 0.3, 0.6), 0.62, 0.04, 1.74, W / 2 - 0.3, 0.9, 0.1, g); for (const [a, b] of [[-0.12, -0.4], [0.13, -0.4], [-0.12, -0.12], [0.13, -0.12]]) k.mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 20), k.c('#15171a', 0.5), W / 2 - 0.3 + a, 0.925, 0.1 + b, g); k.box(k.c('#5b6166', 0.3, 0.7), 0.38, 0.03, 0.42, W / 2 - 0.3, 0.915, 0.6, g); this.blocks.push([W / 2 - 0.62, W / 2, -0.8, 1.0]);
    S(W / 2 - 0.5, -0.2, () => kitchen.label(), () => kitchen.cook(this, () => { if (!globalThis.BerlinStreet?.charge(300, 'noodles, garlic, a lemon', { where: 'Home', src: 'home' })) return; clock.pass(30); this.say('🍝 Noodles with garlic. It is always noodles with garlic'); }), 1.7);
    // Improvements: a pale outline with a price until you buy them.
    const ghost = k.mat({ color: '#bfe0ff', transparent: true, opacity: 0.3, depthWrite: false }), up = (id, x, z, build, label, fn, block) => { const a = new THREE.Group(), u = U.defs.find(q => q.id === id); build(a); k.bake(a); a.position.set(x, 0, z); const b = a.clone(); b.traverse(o => { if (o.isMesh) o.material = ghost; }); this.group.add(a, b); const tag = k.panel(0.5, 0.14, k.tex(400, 112, (c, w, h) => { c.fillStyle = '#f0c419'; c.fillRect(0, 0, w, h); c.fillStyle = '#17191c'; c.textAlign = 'center'; c.font = '800 44px Arial'; c.fillText(`${u.name} · ${(u.price / 100) | 0} €`, w / 2, 72, w - 24); }), 0, 1.62, 0, 0, b); tag.userData.bill = true; const s = () => { const h = U.has(id); a.visible = h; b.visible = !h; }; (this.sync ||= []).push(s); (this.tags ||= []).push(tag); s(); if (block) this.blocks.push([x - block, x + block, z - block, z + block]); S(x, z, () => (U.has(id) ? label?.() || '' : `Buy ${u.name.toLowerCase()} · ${eur(u.price)}`), () => { if (U.has(id)) fn?.(); else U.buy(id); s(); }, 1.7); };
    up('plant', -W / 2 + 0.45, D / 2 - 0.5, a => { k.mesh(new THREE.CylinderGeometry(0.19, 0.14, 0.34, 18), k.c('#b5653a'), 0, 0.17, 0, a); for (let i = 0; i < 17; i++) { const o = k.mesh(new THREE.SphereGeometry(1, 8, 6), k.c(['#3f7a3a', '#548f45', '#2f6432'][i % 3]), Math.cos(i * 2.4) * (0.08 + i * 0.012), 0.5 + (i % 6) * 0.13, Math.sin(i * 2.4) * (0.08 + i * 0.012), a); o.scale.set(0.05, 0.02, 0.17); o.rotation.set(0.5 - (i % 3) * 0.4, -i * 2.4 + Math.PI / 2, 0); } }, null, null, 0.2);
    up('lamp', -W / 2 + 1.85, -D / 2 + 0.4, a => { k.mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.03, 20), k.c('#2a2622'), 0, 0.015, 0, a); k.mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 8), k.c('#2a2622'), 0, 0.7, 0, a); k.mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.28, 22, 1, true), k.mat({ color: '#ffdf9e', side: THREE.DoubleSide }, true), 0, 1.45, 0, a); }, null, null, 0.18);
    up('shelf', -W / 2 + 0.2, 0.55, a => { k.box(wood, 0.34, 1.5, 0.04, 0, 0.75, -0.6, a); k.box(wood, 0.34, 1.5, 0.04, 0, 0.75, 0.6, a); for (let i = 0; i < 4; i++) { k.box(wood, 0.34, 0.03, 1.2, 0, 0.1 + i * 0.45, 0, a); if (i < 3) for (let j = 0; j < 9; j++) k.box(k.c(['#7a2f2a', '#2f4a63', '#c9b27a', '#3f5a3c'][(i + j) % 4]), 0.2, 0.26, 0.05, 0, 0.245 + i * 0.45, -0.5 + j * 0.06, a); } }, null, null, 0.24);
    up('turntable', W / 2 - 0.3, 1.75, a => { k.box(wood, 0.5, 0.6, 0.9, 0, 0.3, 0, a); k.box(k.c('#24272b', 0.4), 0.38, 0.08, 0.46, 0, 0.64, 0, a); k.mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 30), k.c('#0c0d0f', 0.2), 0, 0.69, -0.03, a); k.mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.014, 20), k.c('#e4572e'), 0, 0.692, -0.03, a); }, () => 'Play a record', () => this.say('🎵 A record plays softly through the Altbau.'), 0.45);
    up('desk', -1.55, D / 2 - 0.42, a => { k.box(wood, 1.3, 0.04, 0.6, 0, 0.74, 0, a); for (const s of [-1, 1]) k.box(wood, 0.05, 0.73, 0.55, s * 0.6, 0.365, 0, a); k.box(k.c('#aeb4ba', 0.3, 0.6), 0.36, 0.015, 0.25, 0, 0.77, 0.02, a); const q = k.box(k.mat({ color: '#9fd0ff' }, true), 0.34, 0.22, 0.01, 0, 0.89, 0.15, a); q.rotation.x = 0.2; }, () => 'Look up the next job', () => this.say(`💻 ${U.nextJob()}`), 0.5);
    this.glass = new Glass(this, { x: 2.45, z: D / 2 - 0.01, yaw: Math.PI, w: 0.72, near: 2.6, wall: '#ddd3bf', floor: '#a9794c' }); S(2.45, D / 2 - 0.1, () => (LookSheet.on ? '' : 'Look into the mirror'), () => { this.glass.aim(globalThis.__berlinMetroGame.player); LookSheet.open(); }, 2.1);
    // What you found in the city (src/street/Finds.js)
    const cork = new THREE.Group(); cork.position.set(-W / 2 + 0.03, 1.62, 2.12); cork.rotation.y = Math.PI / 2; this.group.add(cork); try { board(k, cork, 1.75, 1.15); } catch (e) { console.error('[Berlin Life] board', e); } S(-W / 2 + 0.3, 2.12, () => { const F = globalThis.BerlinFinds; return F ? `📌 ${F.count('photo')} photos · ${F.count('graffiti')} pieces · ${F.count('yard')} yards` : ''; }, () => { const F = globalThis.BerlinFinds, h = F?.hint(['photo', 'graffiti', 'yard'][(this.hint = ((this.hint ?? -1) + 1) % 3)]); this.say(h ? `Still missing: ${h.name}` : 'This wall is complete.'); }, 2.2);
    S(bx + 0.55, bz + 1.0, () => (U.has('bed') ? '' : `Buy a good bed · ${eur(U.defs.find(q => q.id === 'bed').price)}`), () => U.buy('bed'), 1.5);
  }
  entry() { return [1.2, this.D / 2 - 0.9, 0.3]; }
  leaving(x, z) { return z > this.D / 2 - 0.12 && x > 0.6 && x < 1.8; }
  resolve(x0, z0, x, z) { const r = 0.26, { W, D } = this; x = Math.max(-W / 2 + r, Math.min(W / 2 - r, x)); z = Math.max(-D / 2 + r, z); for (const [a, b, c, d] of this.blocks) if (x > a - r && x < b + r && z > c - r && z < d + r) { if (!(x0 > a - r && x0 < b + r)) x = x0; else z = z0; } if (z > D / 2 - 0.3 && !(x > 0.75 && x < 1.65)) z = D / 2 - 0.3; return [x, z]; }
  focus(x, z, yaw) { return (this.on = focus(this.spots, x, z, yaw)); }
  update(dt, eye, daylight) {
    if (this.hands) { const m = clock.minute; this.hands[0].rotation.z = -(m / 720) * Math.PI * 2; this.hands[1].rotation.z = -(m / 60) * Math.PI * 2; } if (this.music && this.t > 0.8) { this.music.play(this.song); this.music.place(7, 0.6); }
    this.t += dt; this.day.color.setRGB(0.05 + 0.85 * daylight, 0.07 + 0.86 * daylight, 0.13 + 0.82 * daylight); lift(this.spots, this.on, dt); for (const s of this.sync || []) s(); for (const q of this.tags || []) { const p = q.parent.position; q.rotation.y = Math.atan2(eye.x - p.x, eye.z - p.z); }
    const k = this.keeper; if (k) { const near = Math.hypot(eye.x - k.pos.x, eye.z - k.pos.z) < 3; k.phone = !near; k.talk = near && Math.sin(this.t * 0.8) > 0.4; } for (const w of this.people) w.update(dt, eye, 20);
    if (this.glass) { this.glass.update(dt, eye, globalThis.__berlinMetroGame?.player?.yaw || 0); if (LookSheet.on && !this.glass.open) LookSheet.close(); }
  }
  dispose() { this.glass?.drop(); if (this.glass) LookSheet.close(); this.music?.stop?.(); for (const w of this.people) w.drop(); this.kit.dispose(); this.group.removeFromParent(); }
}
function lathePts() { return new THREE.LatheGeometry([[0, 0], [0.036, 0], [0.038, 0.17], [0.014, 0.23], [0.013, 0.3], [0, 0.3]].map(q => new THREE.Vector2(...q)), 10); }
