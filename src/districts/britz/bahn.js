// Berlin Life — britz/bahn: the park railway of the Britzer Garten. Its real course (RAIL, a closed loop of 4.7 km, 60 centimetres between the rails), five stations, a small diesel engine
// with four open carriages. From April to October it runs all day, in winter only the daily control run goes round, in the engine shed coat and with room for one more. Everybody sees the train
// at the same place: the second decides where it is. When you get on it is simply there.
import { Build, M, THREE } from '../kit.js';
import { Walker } from '../../people/Crowd.js';
import { RAIL } from './data.js';
import { clamp, mix, PI } from './lib.js';
import { Snd } from './sounds.js';

const P = RAIL.map(p => [p[0] / 10, p[1] / 10]), D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
export const LOOP = D[D.length - 1];
/** Place on the loop: s metres from its start → [x, z, direction x, z]. */
export function on(s) { s = ((s % LOOP) + LOOP) % LOOP; let a = 0, b = D.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (D[m] <= s) a = m; else b = m; } const k = (s - D[a]) / (D[a + 1] - D[a] || 1), dx = P[a + 1][0] - P[a][0], dz = P[a + 1][1] - P[a][1], l = Math.hypot(dx, dz) || 1; return [mix(P[a][0], P[a + 1][0], k), mix(P[a][1], P[a + 1][1], k), dx / l, dz / l]; }
const where = (x, z) => { let b = 0, bd = 1e9; for (let s = 0; s < LOOP; s += 2) { const p = on(s), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = s; } } return b; };
export const STOPS = [['Buckower Damm', 1254, 10078.5, 'The main entrance. Here the season tickets live.'], ['Heidehof', 686.5, 10082, 'Heather, birches, and a bench for everybody who needs one.'], ['Kalenderplatz', 713.4, 9250, 'The square with the big sundial. The dial is right, the clocks are not.'], ['Festplatz', 197.2, 9354, 'The big lawn by the lake. On concert days you hear it from here for nothing.'], ['Rosengarten', 53, 9689, 'In June you smell the station before you see it.']].map(([n, x, z, line]) => ({ n, x, z, line, s: where(x, z) })).sort((a, b) => a.s - b.s);
const V = 6.2, WAIT = 22, LEG = STOPS.map((q, i) => ((STOPS[(i + 1) % STOPS.length].s - q.s + LOOP) % LOOP) || LOOP), TIME = LEG.map(l => l / V + 6 + WAIT), ROUND = TIME.reduce((a, b) => a + b, 0), GAPS = [0, 4.1, 8.9, 13.7, 18.5];
/** What the timetable says at second t: { s, at: station or -1, left: seconds until it leaves, next } */
export function plan(t) { t = ((t % ROUND) + ROUND) % ROUND; let i = 0; while (t >= TIME[i]) { t -= TIME[i]; i++; } const T = TIME[i] - WAIT, n = (i + 1) % STOPS.length; if (t < WAIT) return { s: STOPS[i].s + 9, at: i, left: WAIT - t, next: n }; const u = (t - WAIT) / T, a = 6 / (T + 6), L = LEG[i], v = L / (1 - a / 2 - a / 2), k = u < a ? v * u * u / (2 * a) : u > 1 - a ? L - v * (1 - u) ** 2 / (2 * a) : v * (u - a / 2); return { s: STOPS[i].s + 9 + k, at: -1, left: 0, next: n, go: T * (1 - u), v: k / L }; }
const startOf = i => TIME.slice(0, i).reduce((a, b) => a + b, 0);

/** Things you pass, told once a ride when they are near: x, z, radius, name, line. */
const SEE = [[1110, 10130, 70, 'Behind the hedge', 'The people of the allotments wave at the train. It is not in the statutes, but it might as well be.'], [548, 9891, 75, 'Kopfweidenpfuhl', 'A pond with pollarded willows. In April the frogs are louder than the engine.'], [660, 9681, 110, 'The hills', 'All these hills are from 1985, for the garden show. Before that this was fields, flat as a table.'], [386, 9441, 190, 'Hauptsee', 'The big lake. Dug by excavators, taken over by coots.'], [594, 9324, 60, 'A heron', 'He stands beside the track and does not move. The driver greets him. He has never greeted back.'], [230, 9520, 60, 'Festhalle', 'The roof by the water. The stage underneath is for brass bands and for children who think nobody is looking.'], [112, 9541, 60, 'Irissee', 'Yellow irises in May. The rest of the year it is allowed to be just water.'], [418, 9727, 90, 'Südsee', 'That is really what it is called. Ten minutes from Buckow, no aeroplane needed.']];

export class Bahn {
  constructor(ctx, root, ride, title) { Object.assign(this, { ctx, root, ride, title, shift: 0, mine: null, cars: null, seen: 0 }); }
  now() { return Date.now() / 1000 + this.shift; }
  get summer() { const m = this.ctx.season.month; return m >= 4 && m <= 10; }
  get open() { const h = this.ctx.hour; return this.summer ? h >= 10.5 && h < 17.5 : h >= 11 && h < 14.5; }
  build() {
    const g = (this.g = new THREE.Group()); g.name = 'Britz_Bahn'; const car = f => { const q = new THREE.Group(), k = new Build(), m = new Build(); f(k, m); q.add(k.mesh(M.plain()), m.mesh(M.glass(), false)); g.add(q); return q; }, wheels = (k, L) => { for (const z of L) for (const s of [-1, 1]) { k.add(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 12).rotateZ(PI / 2), '#33363a', s * 0.33, 0.3, z); } };
    // the engine looks to +z
    const loco = car((k, m) => { wheels(k, [-0.95, 0, 0.95]); k.box('#2f3336', 1.05, 0.28, 3.3, 0, 0.36, 0).box('#a63d2c', 1.02, 0.72, 1.75, 0, 0.64, 0.72).box('#8f3325', 0.86, 0.12, 1.65, 0, 1.36, 0.72).box('#a63d2c', 1.2, 0.85, 1.3, 0, 0.64, -0.92).box('#a63d2c', 0.09, 0.75, 0.09, -0.55, 1.49, -0.32).box('#a63d2c', 0.09, 0.75, 0.09, 0.55, 1.49, -0.32).box('#a63d2c', 0.09, 0.75, 0.09, -0.55, 1.49, -1.52).box('#a63d2c', 0.09, 0.75, 0.09, 0.55, 1.49, -1.52).box('#efe9d8', 1.36, 0.09, 1.55, 0, 2.22, -0.92).box('#efe9d8', 1.03, 0.09, 1.76, 0, 0.92, 0.72).cyl('#2f3336', 0.07, 0.07, 0.5, 0.28, 1.42, 1.2, 10).box('#d8b13c', 0.9, 0.16, 0.08, 0, 0.42, 1.68); for (let i = 0; i < 6; i++) k.box('#5e241a', 0.5, 0.035, 0.03, 0, 0.72 + i * 0.09, 1.6); for (const s of [-1, 1]) k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 14).rotateX(PI / 2), '#f7eec8', s * 0.34, 1.16, 1.62); m.box('#33424a', 1, 0.6, 0.03, 0, 1.56, -0.3); });
    const cars = GAPS.slice(1).map((_, i) => car((k) => { const c = ['#3f6b52', '#d0a63a', '#3f6b52', '#d0a63a'][i]; wheels(k, [-1.5, 1.5]); k.box('#2f3336', 1.05, 0.16, 4.5, 0, 0.44, 0).box('#8a6a48', 1.3, 0.05, 4.4, 0, 0.6, 0); for (const z of [-2.2, 2.2]) k.box(c, 1.32, 0.75, 0.07, 0, 0.62, z); for (let j = 0; j < 4; j++) { const z = -1.62 + j * 1.08; k.box('#a98054', 1.18, 0.05, 0.42, 0, 1, z).box('#a98054', 1.18, 0.42, 0.05, 0, 1.06, z - 0.24).box('#5d4a34', 0.08, 0.36, 0.34, -0.5, 0.64, z).box('#5d4a34', 0.08, 0.36, 0.34, 0.5, 0.64, z); } for (const s of [-1, 1]) { k.box(c, 0.05, 0.34, 4.4, s * 0.65, 0.62, 0); for (const z of [-2.18, 0, 2.18]) k.box('#efe9d8', 0.05, 1.5, 0.05, s * 0.63, 0.96, z); } k.box('#efe9d8', 1.5, 0.05, 4.7, 0, 2.44, 0).box(c, 1.52, 0.1, 4.72, 0, 2.36, 0); }));
    this.cars = [loco, ...cars]; this.root.add(g); this.man = new Walker(this.root, { x: 0, y: 0, z: 0, yaw: 0, kind: 'm_staff', seed: 10410 }); this.man.sit = true;
  }
  drop() { if (this.mine) { const a = this.mine.act; this.mine = null; if (this.ctx.ground()?.act === a) this.ctx.ground().stop(); } this.man?.drop(); this.man = null; this.g?.traverse(o => o.geometry?.dispose()); this.g?.removeFromParent(); this.g = this.cars = null; this.sl?.removeFromParent(); this.sl?.dispose(); this.sl = null; }
  /** Sleepers only where somebody looks: the same 220 are laid again and again round you. */
  sleepers(x, z) {
    let b = 0, bd = 1e9; for (let i = 0; i < P.length; i++) { const d = Math.hypot(P[i][0] - x, P[i][1] - z); if (d < bd) { bd = d; b = D[i]; } } if (bd > 90) { if (this.sl) this.sl.visible = false; return; } for (let s = b - 40; s < b + 40; s += 4) { const p = on(s), d = Math.hypot(p[0] - x, p[1] - z); if (d < bd) { bd = d; b = s; } }
    if (!this.sl) { this.sl = new THREE.InstancedMesh(new THREE.BoxGeometry(1.15, 0.09, 0.16), this.wood ||= new THREE.MeshStandardMaterial({ name: 'Britz_sleeper', color: '#6d5b49', roughness: 0.95 }), 220); this.wood.userData.outdoor = true; this.sl.receiveShadow = true; this.sl.frustumCulled = false; this.root.add(this.sl); this.b0 = null; } this.sl.visible = true; const q = Math.round(b / 6) * 6; if (q === this.b0) return; this.b0 = q; const m = new THREE.Matrix4(); for (let i = 0; i < 220; i++) { const p = on(q + (i - 110) * 0.62); m.makeRotationY(Math.atan2(p[2], p[3])).setPosition(p[0], 0.055, p[1]); this.sl.setMatrixAt(i, m); } this.sl.instanceMatrix.needsUpdate = true;
  }
  update(dt, eye, x, z) {
    const near = x < 1500 && z > 8900 && z < 10450; if (!near) { if (this.g) this.drop(); return; } if ((this.k = (this.k || 0) - dt) < 0) { this.k = 0.4; this.sleepers(x, z); }
    if (!this.open && !this.mine) { if (this.g) { this.g.visible = false; this.man.pos.y = -30; } return; } if (!this.g) this.build(); this.g.visible = true; const T = plan(this.now()), s = T.s;
    this.cars.forEach((c, i) => { const f = on(s - GAPS[i] + 1.2), b = on(s - GAPS[i] - 1.2); c.position.set((f[0] + b[0]) / 2, 0.1, (f[1] + b[1]) / 2); c.rotation.y = Math.atan2(f[0] - b[0], f[1] - b[1]); if (T.at < 0) c.rotation.z = Math.sin(this.now() * 5 + i * 2) * 0.006; }); const c = this.cars[0].position, y = this.cars[0].rotation.y; this.man.pos.set(c.x - Math.sin(y) * 1.05, 0.62, c.z - Math.cos(y) * 1.05); this.man.yaw = this.man.face = y; this.man.update(dt, eye, 60);
    const d = Math.hypot(c.x - x, c.z - z); if (T.at < 0 && d < 60 && !this.mine) { if ((this.puff = (this.puff || 0) - dt) < 0) { this.puff = 0.5; Snd.engine(clamp(1 - d / 60) * 0.5); } } if (this.mine) this.step(dt, T);
  }
  // ── Getting on, riding, getting off ──
  stop(x, z) { return STOPS.findIndex(s => Math.hypot(s.x - x, s.z - z) < 7); }
  at(x, z) {
    if (this.mine) return null; const i = this.stop(x, z); if (i < 0) return null; const day = this.ctx.clock.dayNumber, paid = this.ctx.save.bahn?.day === day;
    if (!this.open) return { text: '🚂 Park railway: not now', fn: () => this.title(STOPS[i].n, this.summer ? 'Every day from half past ten until half past five, April to October. After that the rails rest.' : 'In winter there is only the control run, from eleven until half past two. The driver takes people along, if they do not talk about the cold.', 8500) };
    return { text: `🚂 Park railway${paid || !this.summer ? '' : ' · €4.00'}`, fn: () => { if (!paid && this.summer && !this.ctx.pay(400, 'the park railway')) return; const S = (this.ctx.save.bahn ||= { n: 0 }); S.day = day; this.ctx.store(); this.board(i); } };
  }
  board(i) {
    const t = this.now(), r = ((t % ROUND) + ROUND) % ROUND, want = startOf(i) + 4; this.shift += want - r; const m = (this.mine = { from: i, told: new Set(), rounds: 0, last: i, bell: 0, out: false }); if (!this.g) this.build(); this.ctx.through({ x: STOPS[i].x, z: STOPS[i].z, yaw: 0 }, 'The little train comes round the bend'); Snd.bell();
    setTimeout(() => { if (this.mine !== m) return; m.act = this.ride({ n: 'britz-bahn', x: 0, z: 0, yaw: 0, f: () => this.eye(m) }, () => this.button()); this.title(STOPS[i].n, this.summer ? '“All aboard who have a ticket. All others too, but then with a guilty conscience.” Second carriage, open on both sides.' : '“Control run. We check whether the track is still there. So far it always was.” You get the bench behind the engine and a blanket that smells of diesel.', 8500); }, 140);
  }
  eye(m) { const s = plan(this.now()).s - GAPS[2] + 0.1, a = on(s + 1.6), b = on(s - 1.6), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2, w = Math.atan2(a[0] - b[0], a[1] - b[1]), T = this.now(), mv = plan(T).at < 0 ? 1 : 0; return { x: x - Math.cos(w) * 0.26, z: z + Math.sin(w) * 0.26, y: 1.72 + Math.sin(T * 9) * 0.006 * mv, turn: w, end: m.out }; }
  step(dt, T) {
    const m = this.mine; if (!m.act) return; const e = on(T.s - GAPS[2]); if (this.ctx.ground().act !== m.act) { this.off(T); return; } globalThis.BerlinWalk3D?.setAt?.(e[0], e[1]);
    if (T.at < 0) { if ((m.puff = (m.puff || 0) - dt) < 0) { m.puff = 0.46; Snd.engine(0.5); } if ((m.clack = (m.clack || 0) - dt) < 0) { m.clack = 1.25; Snd.clack(); } m.sat = (m.sat || 0) + dt; }
    if (T.at >= 0 && T.at !== m.last) { m.last = T.at; const s = STOPS[T.at]; Snd.brake(); this.title(s.n, T.at === m.from ? 'Once round. The driver looks at you in the mirror. “Again?”' : s.line, 7000); if (T.at === m.from) this.round(); }
    for (const q of SEE) if (!m.told.has(q[3]) && T.at < 0 && Math.hypot(q[0] - e[0], q[1] - e[1]) < q[2]) { m.told.add(q[3]); this.title(q[3], q[4], 6500); break; }
  }
  round() { const S = this.ctx.save.bahn; S.n = (S.n || 0) + 1; this.ctx.store(); this.ctx.time(25); if (S.n === 1) this.ctx.rep(2, 'Once round the Britzer Garten'); else if (S.n === 5) { this.ctx.rep(3, 'The driver knows your name now'); this.ctx.say('🚂 Five rounds'); } }
  button() { const m = this.mine; if (!m) return null; const T = plan(this.now()); if (T.at >= 0) return { text: `Get off · ${STOPS[T.at].n}`, fn: () => { m.stop = T.at; m.out = true; } }; return { text: '🔔 Pull the cord', fn: () => { if (this.now() - m.bell < 1.2) return; m.bell = this.now(); Snd.bell(); m.n = (m.n || 0) + 1; if (m.n === 1) this.title('Ding', 'The cord is for the driver, for emergencies and for everybody under ten. You are treated as under ten.', 5500); else if (m.n === 6) this.title('Ding', '“One more and you walk,” says the driver, without turning round. He has said that to everybody since 1989.', 5500); } }; }
  off(T) { const m = this.mine; this.mine = null; const i = m.stop ?? (T.at >= 0 ? T.at : T.next), s = STOPS[i]; const f = this.ctx.city.stream.freeNear?.(s.x + 1.5, s.z) || [s.x + 1.5, s.z]; this.ctx.through({ x: f[0], z: f[1], yaw: 0 }, s.n); this.ctx.time(Math.round((m.sat || 0) / 60) + 3); }
}

/** The track itself, as part of a mark: ballast, two rails, five platforms with a name board. */
export function track(g, o) {
  const pos = [], col = [], c = h => { const q = new THREE.Color(h); return [q.r, q.g, q.b]; }, quad = (a, b, d, e, h) => { for (const p of [a, b, d, a, d, e]) { pos.push(p[0] - o[0], p[1], p[2] - o[1]); col.push(...h); } }, GR = c('#8f887a'), RL = c('#8a7a6c'), TP = c('#b4aca2');
  for (let i = 0; i + 1 < P.length; i++) { const nrm = j => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }, A = P[i], B = P[i + 1], n = nrm(i), m = nrm(i + 1), at = (p, q, d, y) => [p[0] + q[0] * d, y, p[1] + q[1] * d]; quad(at(A, n, 0.95, 0.045), at(B, m, 0.95, 0.045), at(B, m, -0.95, 0.045), at(A, n, -0.95, 0.045), GR); for (const s of [-1, 1]) { const u = s * 0.3 + 0.03, v = s * 0.3 - 0.03; quad(at(A, n, u, 0.17), at(B, m, u, 0.17), at(B, m, v, 0.17), at(A, n, v, 0.17), TP); quad(at(A, n, u, 0.05), at(B, m, u, 0.05), at(B, m, u, 0.17), at(A, n, u, 0.17), RL); quad(at(B, m, v, 0.05), at(A, n, v, 0.05), at(A, n, v, 0.17), at(B, m, v, 0.17), RL); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.computeVertexNormals(); const me = new THREE.Mesh(q, M.stone()); me.receiveShadow = true; g.add(me); return P;
}
