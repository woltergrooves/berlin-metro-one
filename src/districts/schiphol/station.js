// Berlin Life — schiphol/station: the platforms under the airport. Two of the three islands of the real station, a low concrete ceiling, blue signs with white letters. The trains are the ones of the timetable (walk/Ams.js):
// one stands there four minutes before it leaves; getting on early skips the time until it goes.
import * as THREE from 'three';
import { Room } from '../Room.js';
import { rnd } from '../bohnsdorf/lib.js';

const PI = Math.PI, W = 34, D = 120, H = 4.6, END = 50, IN = 240, X = [-13, 13];
/** Where you come from: 'hall' or 'train'. */
export const came = { from: 'hall' };
export class Station extends Room {
  constructor(ctx, act) {
    super({ name: 'Schiphol Airport', W, D, H, wall: null, floor: null, ceiling: '#8b8d8c', light: '#f3f3ea' }); Object.assign(this, { ctx, act, L: [], at: 0, G: [[], []] }); this.build((k, g) => {
      const slab = k.c('#a4a5a2', 0.8), wall = k.c('#c9ccca', 0.7), dark = k.c('#2f302f', 0.95), rail = k.c('#8f8b86', 0.35, 0.7), white = k.c('#f2f2ee', 0.6), steel = k.c('#b0b4b5', 0.4, 0.5), glow = k.mat({ color: '#fffbe6' }, true), a = -D / 2, mid = (a + END) / 2, l = END - a;
      k.box(slab, 20, 1.2, l, 0, -0.6, mid, g); k.box(slab, W, 0.2, D / 2 - END, 0, -0.1, (END + D / 2) / 2, g); for (const s of [-1, 1]) { k.box(white, 0.3, 0.02, l, s * 9.5, 0.012, mid, g); k.box(k.c('#d9d6c8', 0.9), 0.3, 0.025, l, s * 8.6, 0.012, mid, g); k.box(dark, 7, 0.1, l, s * 13.5, -1.25, mid, g); for (const q of [-0.72, 0.72]) k.box(rail, 0.08, 0.16, l, s * 13 + q, -1.1, mid, g); for (let z = a + 1; z < END; z += 1.3) k.box(k.c('#5b5751', 0.95), 2.6, 0.1, 0.26, s * 13, -1.17, z, g); k.box(wall, 0.3, H + 1.3, D, s * (W / 2), H / 2 - 0.65, 0, g); k.box(k.c('#f8c61e', 0.6), 0.06, 0.34, D, s * (W / 2 - 0.18), 1.1, 0, g); k.box(steel, W / 2 - 9.8, 0.07, 0.07, s * (9.8 + (W / 2 - 9.8) / 2), 1.08, END + 0.2, g); this.block(s * 9.8, s * W / 2, -D / 2, END + 0.3); }
      k.box(wall, W, H + 1.3, 0.3, 0, H / 2 - 0.65, -D / 2, g); { const q = W / 2 - 0.75; for (const s of [-1, 1]) k.box(wall, q, H, 0.2, s * (0.75 + q / 2), H / 2, D / 2 + 0.1, g); k.box(wall, 1.5, H - 2.5, 0.2, 0, 2.5 + (H - 2.5) / 2, D / 2 + 0.1, g); k.box(k.mat({ color: '#dfe9ef' }, true), 1.5, 2.5, 0.05, 0, 1.25, D / 2 + 0.15, g); }
      for (let z = -52; z < 48; z += 8.5) { k.box(white, 0.8, H, 0.8, 0, H / 2, z, g); this.block(-0.5, 0.5, z - 0.5, z + 0.5); if (Math.round(z) % 2) continue; } for (let z = -47; z < 44; z += 17) for (const s of [-1, 1]) { k.box(k.c('#3a3f44'), 0.5, 0.07, 2.6, s * 1.4, 0.46, z, g); k.box(steel, 0.4, 0.42, 0.08, s * 1.4, 0.21, z - 1, g); k.box(steel, 0.4, 0.42, 0.08, s * 1.4, 0.21, z + 1, g); this.block(s * 1.1, s * 1.7, z - 1.4, z + 1.4); } for (const x of [-6.4, 6.4]) k.box(glow, 0.3, 0.05, l + 8, x, H - 0.04, mid + 4, g);
      const name = k.tex(1024, 160, (c, w, h) => { c.fillStyle = '#0b2f7a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 96px "Helvetica Neue", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Schiphol Airport', w / 2, h / 2 + 5); }); for (const s of [-1, 1]) for (let z = -46; z < 48; z += 16) k.panel(4.6, 0.72, name, s * (W / 2 - 0.2), 2.6, z, -s * PI / 2, g); const up = k.tex(1024, 140, (c, w, h) => { c.fillStyle = '#ffd21f'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '700 74px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('↑  Aankomst  Arrivals  Plaza', w / 2, h / 2 + 4); }); k.box(k.c('#22272b'), 6.6, 1, 0.12, 0, 3.7, 52, g); for (const y of [0, PI]) k.panel(6.5, 0.9, up, 0, 3.7, 52 + (y ? -0.07 : 0.07), y, g, true);
      k.box(k.c('#4e5254', 0.5), 2.6, 0.35, 9, 5.5, 2.1, 54.6, g).rotation.x = -0.5; this.block(4, 7, 51.5, 58);
    });
    this.B = [0, 1].map(i => { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.kit.texs.push(t); for (const z of [34, 0]) { this.kit.box(this.kit.c('#15181c'), 4.7, 1.24, 0.24, X[i] / 13 * 5.4, 3.5, z, this.group); for (const e of [1, -1]) this.kit.panel(4.56, 1.14, t, X[i] / 13 * 5.4, 3.5, z + e * 0.14, e > 0 ? 0 : PI, this.group, true); } return { c, t, key: '' }; });
    this.T = [0, 1].map(i => { const m = ctx.city.rail.model('ar'), g = new THREE.Group(); for (let q = 0; q < 4; q++) { const o = new THREE.Mesh(m.im.geometry, m.mat); o.position.set(0, -0.9, 42 - (q + 0.5) * 26.6); o.rotation.y = PI / 2; g.add(o); } g.position.x = X[i]; g.visible = false; this.group.add(g); return g; });
    const h = ctx.clock.minute / 60, P = []; for (let i = 0; i < (h > 5.5 ? 40 : 8); i++) { const s = i % 2 ? 1 : -1; P.push([s * (3 + rnd(i, 3) * 5), 0, -44 + rnd(i, 6) * 88, s * PI / 2, ['stand', 'phone', 'talk'][i % 3], 8100 + i * 19]); } this.crowd(P);
    for (const i of [0, 1]) for (const z of [36, 22, 8, -6, -20]) this.spot(X[i] / 13 * 10.6, 1.4, z, () => this.word(i), () => this.go(i), 3.4); this.spot(5.5, 1.5, 51.2, '↑ Up to the arrivals hall', () => act.hall(), 3.6); this.spot(0, 1.5, 53, '🚆 All trains from here', () => act.choose(), 3);
  }
  entry() { return came.from === 'train' ? [6.4, 16, PI] : [0, 55, 0]; }
  word(i) { const d = this.G[i][0]; return d ? `🚆 ${d.text}${d.d.in > 45 ? ` · in ${Math.ceil(d.d.in / 60)} min` : ' · leaves now'}` : '🚆 No train at this hour'; }
  go(i) { const d = this.G[i][0]; if (d) this.act.board(d); }
  tick(dt) {
    if ((this.at -= dt) < 0) {
      this.at = 1; const T = this.act.trains(), city = T.filter(v => /Centraal|Sloterdijk|Lelylaan/.test(v.text)).sort((a, b) => (/Centraal/.test(b.text) ? 1 : 0) - (/Centraal/.test(a.text) ? 1 : 0) || a.d.in - b.d.in); this.G = [city, T.filter(v => !city.includes(v))];   // left: Centraal and the west; right: Zuid and the south-east
      this.G.forEach((L, i) => { const b = this.B[i], key = L.slice(0, 2).map(v => v.text + Math.ceil(v.d.in / 60)).join('|'); if (key === b.key) return; b.key = key; const x = b.c.getContext('2d'); x.fillStyle = '#0b2f7a'; x.fillRect(0, 0, 1024, 256); x.fillStyle = '#fff'; x.textBaseline = 'middle'; L.slice(0, 2).forEach((v, j) => { const y = 72 + j * 114; x.textAlign = 'left'; x.font = `${j ? 600 : 800} ${j ? 56 : 80}px Arial`; x.fillText(v.text.replace('Train to ', ''), 28, y, 700); x.textAlign = 'right'; x.fillText(v.d.in < 60 ? 'nu' : `${Math.ceil(v.d.in / 60)} min`, 996, y); }); b.t.needsUpdate = true; });
    }
    this.T.forEach((g, i) => { const d = this.G[i][0]; if (d) d.d.in -= dt; const a = d ? IN - d.d.in : -1; g.visible = a > 0; if (a > 0) g.position.z = a < 9 ? -((9 - a) ** 2) * 1.6 : 0; });
  }
}
