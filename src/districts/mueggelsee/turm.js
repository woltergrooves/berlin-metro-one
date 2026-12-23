// Berlin Life — mueggelsee/turm: the Müggelturm on the Kleiner Müggelberg (white, 1961, 126 steps, after the wooden one had burned down)
// with the Baude at its foot and the terrace, and Climb: you go up behind the glass flight by flight, the forest sinks past the windows, and on top the whole lake country lies round you.
// Axes of the mark: x to the east along the Baude, z to the south towards the terrace. Outlines: OpenStreetMap and the survey.
import { Skin, own, clamp, mix, smooth, PI, Snd, Wide } from './lib.js';
import { M, sign, put, many, THREE } from '../kit.js';

export const T = { x: 14493.5, z: 11657.8, yaw: -0.168, steps: 126, deck: 25.83, top: 29.6 };
/** Local place → city metres. */
export const tw = (x, z) => [T.x + x * Math.cos(T.yaw) + z * Math.sin(T.yaw), T.z - x * Math.sin(T.yaw) + z * Math.cos(T.yaw)];
export const DOOR = tw(-3.6, 19.5), IMBISS = tw(2.4, 27.5), WHITE = '#ece9df', GREY = '#8f9290', DARK = '#3a4044';
export const TURM_SKIP = [[14512, 11660, 17.5, 0]];
const R = [2.1, 3.1], FL = 14, N9 = 9, RISE = T.deck / T.steps, SIDE = 0.98, HALF = 1.35, held = { g: null };

/** A white wing of the Baude: x0…x1, z0…z1, h high; sides with windows as given: s n e w → [n, ww, wh, sill, sh, rows]. */
function wing(k, gl, x0, x1, z0, z1, h, w = {}) {
  const P = { n: [[x1, z0], [x0, z0]], w: [[x0, z0], [x0, z1]], s: [[x0, z1], [x1, z1]], e: [[x1, z1], [x1, z0]] };
  for (const q in P) { const o = w[q]; if (o) k.wall(gl, ...P[q], 0, h, { n: o[0], ww: o[1], wh: o[2], sill: o[3], sh: o[4] || 9, rows: o[5] || 1, deep: 0.18, col: WHITE, frame: '#5b6468', bars: o[6] || [1, 0], pane: '#2c3940' }); else k.plain(...P[q], 0, h, WHITE); }
  k.quad([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], '#a9a8a2').box('#d8d5ca', x1 - x0 + 0.5, 0.26, 0.3, (x0 + x1) / 2, h - 0.02, z1 + 0.1).box('#d8d5ca', x1 - x0 + 0.5, 0.26, 0.3, (x0 + x1) / 2, h - 0.02, z0 - 0.1).box('#d8d5ca', 0.3, 0.26, z1 - z0 + 0.5, x0 - 0.1, h - 0.02, (z0 + z1) / 2).box('#d8d5ca', 0.3, 0.26, z1 - z0 + 0.5, x1 + 0.1, h - 0.02, (z0 + z1) / 2); return k.box('#7d7f7c', x1 - x0 + 0.12, 0.55, z1 - z0 + 0.12, (x0 + x1) / 2, -0.35, (z0 + z1) / 2);
}
function make(g) {
  const k = new Skin(), gl = new Skin(), m = new Skin(), lid = new Skin(), cap = new Skin(), lamp = new Skin(), [a, b] = R;
  // ── The tower: two white slabs, between them glass from the ground to the platform, a flat roof on thin posts ──
  for (const s of [-1, 1]) { k.box(WHITE, a * 2 + 0.36, T.deck + 1.15, 0.34, 0, -1, s * (b - 0.02)); for (const q of [-1, 1]) k.box('#dedacd', 0.3, T.deck + 1.2, 0.5, q * (a + 0.02), -1, s * (b - 0.12)); }
  for (const s of [-1, 1]) { for (let i = 0; i <= FL / 2; i++) k.box(WHITE, 0.22, 0.3, b * 2 - 0.4, s * a, Math.min(T.deck - 0.3, i * T.deck / (FL / 2) - 0.02), 0); for (const z of [-1.35, 0, 1.35]) k.box('#cfccc0', 0.13, T.deck, 0.1, s * a, 0, z); for (let i = 0; i < FL / 2; i++) for (const y of [1.25, 2.48]) m.box('#5b6468', 0.05, 0.05, b * 2 - 0.5, s * a, i * T.deck / 7 + y, 0); lid.box('#3a4c55', 0.05, T.deck - 0.3, b * 2 - 0.5, s * (a - 0.04), 0.2, 0); }
  k.box('#cfccc0', a * 2 + 0.7, 0.32, b * 2 + 0.7, 0, T.deck - 0.3, 0); k.box('#7d7f7c', a * 2 + 0.5, 0.6, b * 2 + 0.5, 0, -0.4, 0);
  for (const s of [-1, 1]) { k.box(WHITE, a * 2 + 0.5, 1.0, 0.14, 0, T.deck + 0.02, s * (b + 0.12)); k.box(WHITE, 0.14, 1.0, b * 2 + 0.36, s * (a + 0.12), T.deck + 0.02, 0); m.box('#777d80', a * 2 + 0.56, 0.07, 0.18, 0, T.deck + 1.03, s * (b + 0.12)).box('#777d80', 0.18, 0.07, b * 2 + 0.4, s * (a + 0.12), T.deck + 1.03, 0); for (const q of [-1, 1]) { m.cyl('#e6e3d8', 0.06, 0.06, T.top - T.deck - 0.3, s * (a + 0.02), T.deck, q * (b + 0.02), 8); } }
  cap.box('#dad7cc', a * 2 + 1.5, 0.28, b * 2 + 1.5, 0, T.top - 0.28, 0).box('#8d908c', a * 2 + 1.3, 0.08, b * 2 + 1.3, 0, T.top, 0); m.cyl('#8d9396', 0.035, 0.05, 3.4, 0.6, T.top, -1, 6); lamp.box('#ff3a2a', 0.16, 0.2, 0.16, 0.6, T.top + 3.4, -1);
  // ── The Baude: white and flat, the big windows look south over the terrace ──
  wing(k, gl, -6.5, 27, 5.1, 15, 8, { s: [11, 2.35, 2.2, 0.85, 3.9, 2, [2, 0]], w: [3, 2.2, 2.1, 0.9, 3.9, 2, [1, 0]] }); wing(k, gl, 1.4, 29.8, -8.2, 5.2, 9.1); wing(k, gl, 3.7, 40.8, -14.3, -7.6, 9.1, { n: [11, 1.7, 1.7, 1, 3, 3], w: [2, 1.6, 1.6, 1, 3, 3], e: [2, 1.6, 1.6, 1, 3, 3] }); wing(k, gl, -1.3, 21, -18.6, -14.3, 3.4, { n: [6, 1.7, 1.2, 1.4] }); wing(k, gl, -6.5, 4.6, -14.5, -1.4, 4.8, { w: [4, 1.7, 1.6, 1.2], n: [2, 1.7, 1.6, 1.2] });
  wing(k, gl, 29.8, 41, -7.6, 15, 12.6, { s: [3, 2.2, 1.8, 1, 3.9, 3, [1, 0]], e: [6, 1.7, 1.7, 1, 3.9, 3], w: [1, 1.7, 1.7, 9.1] }); wing(k, gl, 40.9, 47, -0.6, 11.6, 4.8, { s: [2, 1.6, 1.5, 1.2], e: [3, 1.6, 1.5, 1.2] });
  // porch with the way in, and the door of the tower, on the terrace side
  k.box(WHITE, 16, 0.3, 2.7, 12, 3.7, 16.3).box('#cfccc0', 16.2, 0.18, 2.9, 12, 4, 16.3); for (const x of [4.3, 8.1, 12, 15.9, 19.7]) m.cyl('#5b6468', 0.07, 0.07, 3.7, x, 0, 17.4, 8); for (const x of [10, 12, 14]) gl.box('#33434b', 1.7, 2.5, 0.08, x, 0.15, 15.1); for (const x of [9.05, 10.95, 13.05, 14.95]) m.box('#5b6468', 0.1, 2.65, 0.12, x, 0.1, 15.12);
  m.box('#2f5a4c', 1.15, 2.2, 0.1, -3.6, 0.1, 15.08).box('#e6e3d8', 0.1, 2.35, 0.16, -4.22, 0.1, 15.06).box('#e6e3d8', 0.1, 2.35, 0.16, -2.98, 0.1, 15.06).box('#e6e3d8', 1.35, 0.12, 0.16, -3.6, 2.4, 15.06); lamp.box('#ffd9a0', 0.24, 0.3, 0.2, -3.6, 2.75, 15.16);
  // ── The terrace: slabs, a low wall over the slope, tables ──
  const Q = [[-9, 13], [-11.5, 17], [1.2, 20.2], [1.4, 24.1], [3.4, 24], [3.4, 26], [19.6, 25.6], [19.4, 20.3], [22.6, 20.3], [22.6, 15]]; k.cap(Q, 0.13, '#b9b4a6'); k.band([Q[0], Q[1], Q[2]], 0, 0.62, 0.2, '#d8d5ca', true);
  m.bar('#5b6468', [Q[1][0], 1.05, Q[1][1]], [Q[2][0], 1.05, Q[2][1]], 0.05); for (let i = 0; i <= 8; i++) m.box('#5b6468', 0.05, 0.5, 0.05, mix(Q[1][0], Q[2][0], i / 8), 0.6, mix(Q[1][1], Q[2][1], i / 8));
  const S = []; for (const [x, z, c] of [[7, 21.6, '#c9583e'], [11.5, 22.3, '#e4dccb'], [16, 21.6, '#c9583e'], [9.2, 24.4, '#e4dccb'], [14, 24.6, '#c9583e']]) { S.push([x, 0.06, z, x]); m.cyl('#d9d6cb', 0.03, 0.03, 2.5, x, 0.06, z, 6); k.add(new THREE.ConeGeometry(1.45, 0.5, 8), c, x, 2.62, z); }
  const tab = new Skin().box('#9a7a52', 1.1, 0.05, 0.75, 0, 0.72, 0).box('#5b6468', 0.07, 0.72, 0.07, 0, 0, 0); for (const s of [-1, 1]) { tab.box('#9a7a52', 0.9, 0.05, 0.3, 0, 0.44, s * 0.8); for (const q of [-0.35, 0.35]) tab.box('#5b6468', 0.05, 0.44, 0.24, q, 0, s * 0.8); } const tm = tab.mesh(M.plain()); g.add(many(tm.geometry, tm.material, S));
  // the kiosk is drawn by the survey: only its board, and the price board at the door
  put(g.add(sign('Müggelturm', 7, 0.95, { color: '#2f4a44', font: '700 {s}px "Trebuchet MS", Arial, sans-serif', night: 0.5 })).children.at(-1), 12, 4.75, 17.55); put(g.add(sign('ZUM TURM\n126 Stufen', 1.5, 0.75, { bg: '#2f5a4c', night: 0.6 })).children.at(-1), -5.6, 1.7, 15.12);
  const L = lid.mesh(M.glass(), false); g.add(k.mesh(M.stone()), gl.mesh(M.glass(), false), m.mesh(M.metal()), cap.mesh(M.stone()), lamp.mesh(M.glow(), false), L); held.g = g; held.lid = L;
}
export const TURM = { n: 'Müggelturm', x: T.x, z: T.z, yaw: T.yaw, far: 3500, near: 55, make };

// ── Inside: the stairs behind the glass, only there while somebody climbs ──
/** u = 0 … 152: nine steps and a landing of two, fourteen times. → place, height, which way you walk. */
const LEN = N9 + 2, END = FL * LEN - 2, PACE = u => { const i = Math.min(FL - 1, Math.floor(u / LEN)), r = u - i * LEN, d = i % 2 ? -1 : 1, x = -d * SIDE; if (r <= N9) return { x, z: d * (-HALF + r * 0.3), y: (i * N9 + r) * RISE, a: i * PI, step: Math.floor(i * N9 + r) }; const k = (r - N9) / 2, e = smooth(k); return { x: mix(x, -x, e), z: d * (HALF + 0.62 * Math.sin(PI * k)), y: (i + 1) * N9 * RISE, a: i * PI + e * PI, step: (i + 1) * N9 }; };
const STOP = [[4, 'Thirty-six', 'Bark, from very close. So far you are among the trunks: pines and oaks, planted and re-planted, and a woodpecker who thinks the tower is a bad tree.'], [8, 'Seventy-two', 'Now the crowns are level with your eyes. The first tower stood here from 1890, made of wood. In May 1958 it burned down, while it was being repaired.'], [11, 'Ninety-nine', 'You are above the forest. Thousands of people gave money for a new one, and that is the one you are standing in. It opened at the end of 1961.']].map(q => [q[0] * LEN - 1, q[1], q[2]]);
/** What you see from up there: name, x, z, one true line. */
const SEEN = [
  ['Großer Müggelsee', 15300, 9300, 'The biggest lake in Berlin, more than four kilometres long, and hardly anywhere deeper than eight metres. You could stand a house in it and look out of the attic.'], ['Friedrichshagen', 14530, 8250, 'Founded in 1753 for spinners from Bohemia. The chimney belongs to the brewery, and next to it the Spree leaves the lake.'], ['Teufelssee', 14822, 11401, 'A small black eye in the forest, right below you. A princess is said to live in it. She has not been seen lately.'],
  ['Kleiner Müggelsee', 18069, 10529, 'The little one next door. Some people have spent every summer of their life there and call the other one “the sea”.'], ['Großer Müggelberg', 15687, 11739, 'The higher brother, 115 metres. Without a tower nobody goes there, so it has its peace.'], ['The tower that was never finished', 15285, 11755, 'East Berlin began to build its television tower here, in the fifties. Then somebody remembered the airport at Schönefeld. It stopped after a few storeys.'],
  ['Fernsehturm', 80, -157, 'So this is where it stands now. Eighteen kilometres away, a pin with a bead on it.'], ['Rathaus Köpenick', 10890, 8260, 'Red brick and a tower of 54 metres. In 1906 a shoemaker in a captain’s coat arrested the mayor in there.'], ['Langer See', 13400, 12850, 'The Dahme, wide enough for races. In 1936 the Olympic rowers were here.'], ['Seddinsee', 18730, 14940, 'Water again. Behind it Brandenburg begins, but nobody has put up a sign in the lake.'],
  ['Airport', 6080, 17200, 'That is BER. It opened in the autumn of 2020, nine years later than planned. From here it looks punctual.'], ['Teufelsberg', -11438, 2115, 'The white dot at the other end of the town. A hill of rubble that looks at a hill of sand.'],
];
function shaft() {
  const k = new Skin(), w = new Skin(), S = '#c9c4b6', shade = (y, c) => { const q = new THREE.Color(c), v = 0.72 + 0.28 * clamp(y / T.deck); q.multiplyScalar(v); return '#' + q.getHexString(); };
  for (let i = 0; i < FL; i++) { const d = i % 2 ? -1 : 1, x = -d * SIDE, y0 = i * N9 * RISE; for (let j = 0; j < N9; j++) { const y = y0 + (j + 1) * RISE, z = d * (-HALF + (j + 0.5) * 0.3); k.box(shade(y, j % 2 ? '#bdb8aa' : S), 1.72, 0.07, 0.34, x, y - 0.07, z).box(shade(y, '#8f8b80'), 1.72, RISE - 0.05, 0.03, x, y - RISE, z - d * 0.15); }
    const z = d * (HALF + 0.72), y = y0 + N9 * RISE; if (i < FL - 1) k.box(shade(y, '#b5b0a2'), 3.8, 0.16, 1.44, 0, y - 0.16, z); k.bar(shade(y, '#a39e92'), [x + 0.82, y0 + 0.02, -d * (HALF + 0.1)], [x + 0.82, y - 0.06, d * HALF], 0.08, 0.28).bar(shade(y, '#a39e92'), [x - 0.82, y0 + 0.02, -d * (HALF + 0.1)], [x - 0.82, y - 0.06, d * HALF], 0.08, 0.28);
    const X = -d * 0.1; w.bar('#a9713f', [X, y0 + 1.02, -d * HALF], [X, y + 1.0, d * HALF], 0.055); for (let j = 0; j <= 4; j++) w.bar('#4d5659', [X, y0 + j / 4 * N9 * RISE, d * (-HALF + j / 4 * 2.7)], [X, y0 + j / 4 * N9 * RISE + 1, d * (-HALF + j / 4 * 2.7)], 0.025); w.bar('#a9713f', [-X, y + 1.0, d * HALF], [X, y + 1.0, d * HALF], 0.055); }
  for (const s of [-1, 1]) { k.quad([s * 1.95, 0, s * 2.82], [-s * 1.95, 0, s * 2.82], [-s * 1.95, T.deck - 0.35, s * 2.82], [s * 1.95, T.deck - 0.35, s * 2.82], '#dcd7ca'); }
  // the numbers of the landings, painted on the white wall as if by somebody who had time
  const g = new THREE.Group(); g.name = 'Mueggel_Stairs'; g.add(k.mesh(own('stairs', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })), false), w.mesh(M.metal(), false)); for (let i = 1; i < FL; i++) { const d = (i - 1) % 2 ? -1 : 1, s = sign(String(i * N9), 0.6, 0.42, { color: '#2f5a4c', night: 0.3 }); put(s, 0, i * N9 * RISE + 1.75, d * 2.8, d > 0 ? PI : 0); g.add(s); }
  g.position.set(T.x, 0, T.z); g.rotation.y = T.yaw; return g;
}
export class Climb {
  /** o: { ctx, root, ride, pay() → true, back [x, z, yaw] } */
  constructor(o) { Object.assign(this, o); this.go = null; this.wide = new Wide(o.ctx); }
  get on() { return !!this.go; }
  title(t, l, ms = 7500) { this.ctx.title().show(t, l, ms); }
  start(late = false) {
    if (this.go) return; const { ctx } = this; this.in = shaft(); this.root.add(this.in); if (held.lid) held.lid.visible = false; const go = (this.go = { u: 0, stop: 0, run: true, last: 0, top: null, spin: 0, gust: 3, late }); ctx.through({ x: DOOR[0], z: DOOR[1], yaw: T.yaw }, 'Müggelturm');
    setTimeout(() => { if (this.go !== go) return; this.wide.set(true, T.x, T.z); go.act = this.ride({ n: 'mueggelturm', x: T.x, z: T.z, yaw: T.yaw, f: t => this.at(go, t, go.act) }, () => this.button()); this.title('Müggelturm', '126 steps, and glass on both sides. You do not climb out of the forest, the forest goes down.', 6500); }, 140);
  }
  /** Where your eyes are (local axes of the tower). */
  at(go, t, act) {
    const dt = clamp(t - (go.t0 ?? t), 0, 0.05); go.t0 = t; if (go.top === null) {
      if (go.run) { const goal = STOP[go.stop]?.[0] ?? END; go.v = mix(go.v || 0, go.u > 100 ? 2.5 : 3.1, 1 - Math.exp(-dt * 3)); go.u = Math.min(goal, go.u + go.v * dt); const q = PACE(go.u); if (q.step !== go.last) { go.last = q.step; Snd.step(q.step); } if (go.u >= goal) { go.run = false; go.v = 0; if (goal === END) { go.top = t; go.spin = PI * (FL - 1); if (this.in) this.in.visible = false; this.ctx.time(8); } else { const [, a, b] = STOP[go.stop]; this.title(a, b, 10000); go.stop++; } } }
      const p = PACE(go.u), bob = go.run ? Math.abs(Math.sin(p.step * 1.1 + go.u * PI)) * 0.035 : 0; go.spin = p.a; return { x: p.x, z: p.z, y: p.y + 1.56 + bob, turn: p.a, pitch: go.run && p.step < 122 ? 0.1 : 0 };
    }
    const f = act?.free || 0; if (Math.abs(f) > 0.8) { go.spin += f * 0.5; act.free = f * 0.5; } const h = go.spin + (act?.free || 0), sx = Math.sin(h), sz = Math.cos(h), e = Math.min((R[0] - 0.45) / Math.max(1e-3, Math.abs(sx)), (R[1] - 0.45) / Math.max(1e-3, Math.abs(sz))), k = 1 - Math.exp(-dt * 3.5); go.px = mix(go.px ?? 0.9, sx * e, k); go.pz = mix(go.pz ?? -1.6, sz * e, k); if ((go.gust -= dt) < 0) { go.gust = 4 + (t % 3); Snd.gust(0.5 + (this.ctx.season.wind || 10) / 40); }
    return { x: go.px, z: go.pz, y: T.deck + 1.64, turn: go.spin, end: go.over };
  }
  button() {
    const go = this.go, me = this.ctx.game.player; if (!go) return null; if (go.top === null) return go.run ? { text: `Step ${Math.max(1, PACE(go.u).step)} of ${T.steps}`, fn: () => {} } : { text: go.stop === 3 ? 'The last 27' : 'Climb on', fn: () => { go.run = true; } };
    if (me.pitch < -0.6) return { text: 'Go down again', fn: () => { go.over = true; } }; const s = this.facing(); return s ? { text: '🔭 What is that?', fn: () => { const d = s[4]; this.title(s[0], `${d > 950 ? (d / 1000).toFixed(1).replace('.0', '') + ' km' : Math.round(d / 10) * 10 + ' m'}. ${s[3]}`, 9000); this.note(s[0]); } } : { text: 'Look round · look down to leave', fn: () => {} };
  }
  facing() { const me = this.ctx.game.player; let b = null, bd = 0.12; for (const s of SEEN) { const dx = s[1] - T.x, dz = s[2] - T.z, a = Math.atan2(-dx, -dz) - me.yaw, e = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (e < bd) { bd = e; b = [...s, Math.hypot(dx, dz)]; } } return b; }
  note(n) { const { ctx } = this, S = (ctx.save.seen ||= {}); if (S[n]) return; S[n] = 1; ctx.store(); const c = Object.keys(S).length; if (c === 6 || c === SEEN.length) { ctx.say(`🔭 ${c} of ${SEEN.length} found from the tower`); ctx.rep(c === 6 ? 1 : 3, c === 6 ? '' : 'You know the lakes by name'); } }
  update() {
    const go = this.go; if (!go?.act) return; const { ctx } = this; if (ctx.ground().act !== go.act) { const up = go.top !== null; this.end(); ctx.through({ x: DOOR[0], z: DOOR[1], yaw: T.yaw }, up ? '126 down' : 'Down again'); if (up) { ctx.time(5); const s = ctx.save; s.climbs = (s.climbs || 0) + 1; if (s.topDay !== ctx.clock.dayNumber) { s.topDay = ctx.clock.dayNumber; ctx.rep(s.climbs === 1 ? 3 : 1, s.climbs === 1 ? 'A hundred and twenty-six steps' : ''); } ctx.store(); } return; }
    this.wide.update(T.x, T.z); if (go.top !== null && !go.told && go.act.t - go.top > 1.6) { go.told = true; const h = ctx.hour, S = ctx.season; if (Math.abs(h - S.down) < 0.9) { this.title('The sun goes down behind the town', 'The lakes light up one after the other, and for some minutes every one of them has its own sun. Down at the Baude they put the chairs together very quietly.', 9500); if (ctx.save.sun !== ctx.clock.dayNumber) { ctx.save.sun = ctx.clock.dayNumber; ctx.store(); ctx.rep(2, 'You were up there at the right moment'); } } else if (h > S.down || h < S.rise) this.title('Dark forest, bright town', 'All of Berlin glows on one side. On the other there is nothing at all, and that nothing is the lake.', 8500); else this.title('Water, wood, water', S.fog > 0.4 ? 'Fog. The forest ends after three rows of trees and then the world is made of milk.' : S.snow > 0.4 ? 'Snow on every branch. The lakes are grey plates, and somewhere far down a dog is having the best day of its life.' : 'The Müggelsee in the north, the Dahme in the south, and forest wherever there is no lake. It is hard to believe that this is a city.', 9000); }
  }
  end() { this.wide.set(false); if (held.lid) held.lid.visible = true; this.in?.removeFromParent(); this.in?.traverse(o => { o.geometry?.dispose(); if (o.material && !o.material.userData?.shared) o.material.dispose(); }); this.in = null; this.go = null; }
  sleep() { if (this.go) { const a = this.go.act; this.end(); if (a && this.ctx.ground()?.act === a) this.ctx.ground().stop(); } }
}
