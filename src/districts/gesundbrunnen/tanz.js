// Berlin Life — gesundbrunnen/tanz: an open rehearsal in studio 3 of the Uferstudios, the second half of the big thing. Three phrases of four counts. The company shows one, you walk it
// on your own nine squares, with a clap where a clap belongs. When all three sit, the light goes down and everybody does all twelve counts, but now they follow you, one count behind.
// All pieces and people are invented. Pieces change with the day. save.tanz = { n finished, best, day, tries }
import { Room } from '../Room.js';
import { Build, M, THREE, sign, put } from '../kit.js';
import { rnd, PI } from './lib.js';
import { Snd } from './snd.js';

const W = 15, D = 18, H = 6.2, G = 1.2, ME = [0, 3.4], LEN = 1.4, STEP = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0], C: [0, 0], '.': [0, 0] }, WORD = { N: 'vor', S: 'zurück', W: 'links', E: 'rechts', C: 'klatsch', '.': 'halt' };
/** Name, three phrases, what it is about according to the choreographer. */
export const PIECES = [['Spätschicht', ['NCSC', 'WNES', 'EC.W'], '“It is about going home at half past one at night. Nobody runs. But everybody would like to.”'], ['Rangieren', ['WCEE', 'NWWC', 'SSEN'], '“Two trams, one track, and politeness. Do not overthink it, the trams did not either.”'], ['Regen auf Blech', ['SCNN', 'ESWC', '.WCE'], '“This hall used to leak. We have written it down.”']];
/** All squares of a phrase from a starting square. */
export const walk = (from, p) => { let [a, b] = from; return [...p].map(c => { a += STEP[c][0]; b += STEP[c][1]; return [a, b, c]; }); };
const SPOTS = [[-4.1, -0.5], [4.1, -0.5], [-4.1, -4.7], [4.1, -4.7], [0, -5]], KINDS = ['f_sweater', 'm_shirt', 'f_club', 'm_hoodie', 'f_stripe'];

export class Tanz extends Room {
  constructor(ctx) {
    super({ name: 'Uferstudios', W, D, H, door: 5, wall: '#d9d4c8', floor: '#3a3633', ceiling: '#5b5852', light: '#fff4e4', dim: 1 }); this.ctx = ctx; this.S = ctx.save.tanz ||= { n: 0 }; this.piece = PIECES[ctx.clock.dayNumber % 3]; this.d = null; this.dimmed = 1;
    this.build((k, g) => { this.walls(k, g); this.floorOf(k, g); }); this.team = SPOTS.map(([x, z], i) => this.person({ x, z, yaw: i === 4 ? 0 : PI, kind: KINDS[i], seed: 9320 + i })); this.team[4].talk = true; this.crowd([[-7, 0, 6.6, PI / 2 + 0.3, 'sit', 4], [-7, 0, 5.4, PI / 2, 'sit', 19], [-7, 0, 4.2, PI / 2, 'sit', 30]]);
    this.block(-W / 2, -6.6, 3.4, 7.4); this.block(5.6, 7.5, -8.8, -7.2);
    this.spot(0, 1.5, -5, () => (this.d ? '' : this.S.day === ctx.clock.dayNumber ? '🩰 “Once more, from the top?”' : '🩰 “Do you want to stand in? One of us has a cold.”'), () => this.start(), 9.6); this.spot(-7, 1, 5.4, () => (this.d ? '' : '💬 People on the bench'), () => this.bench(), 2.2); this.spot(6.6, 1, -7.9, () => (this.d ? '' : '🥁 The drum'), () => { Snd.count((this.dr = (this.dr || 0) + 1)); if (this.dr % 6 === 0) this.tell('The drum', 'Everybody in the room has started to walk in time without noticing. You could be in charge of a small country with this.', 6500); }, 1.8);
  }
  tell(t, l, ms = 7000) { this.ctx.title().show(t, l, ms); }
  walls(k, g) {
    const s = new Build(), m = new Build(), keep = (...L) => { for (const o of L) { o.userData.keep = true; g.add(o); } return L[0]; }; this.sky = k.mat({ color: '#dfeaee' }, true);
    for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { if (q > 0 && i === 2) continue; const z = -5.4 + i * 5.4, p = k.mesh(new THREE.PlaneGeometry(4.6, 3.6), this.sky, q * (W / 2 - 0.02), 3.1, z, g); p.rotation.y = -q * PI / 2; for (let j = 0; j <= 8; j++) m.box('#33403f', 0.05, 3.6, 0.05, q * (W / 2 - 0.05), 1.3, z - 2.3 + j * 0.575); for (let j = 0; j <= 5; j++) m.box('#33403f', 0.05, 0.05, 4.6, q * (W / 2 - 0.05), 1.3 + j * 0.72, z); } for (const q of [-1, 1]) for (let i = 0; i < 4; i++) s.box('#9a5b48', 0.3, H, 0.7, q * (W / 2 - 0.15), 0, -8.1 + i * 5.4);
    // mirror wall with a barre: bright glass, its own dim copy of the lamps in it
    const mir = k.mat({ color: '#aebcc0', roughness: 0.05, metalness: 0.85 }); for (let i = 0; i < 6; i++) { const p = k.mesh(new THREE.PlaneGeometry(1.95, 2.7), mir, -5 + i * 2, 1.75, -D / 2 + 0.03, g); p.userData.mirror = 1; m.box('#6a6e6d', 0.04, 2.7, 0.05, -6 + i * 2, 0.4, -D / 2 + 0.05); } m.box('#6a6e6d', 12.1, 0.05, 0.06, 0, 0.38, -D / 2 + 0.05).box('#6a6e6d', 12.1, 0.05, 0.06, 0, 3.1, -D / 2 + 0.05); s.box('#b98f5c', 12, 0.06, 0.06, 0, 1.05, -D / 2 + 0.3); for (let i = 0; i < 7; i++) m.bar('#6a6e6d', [-6 + i * 2, 1.05, -D / 2 + 0.3], [-6 + i * 2, 1.05, -D / 2 + 0.02], 0.035);
    // truss with lamps, bench with coats, the drum, water bottles, mats
    for (const z of [-3, 3]) { m.box('#2b2e30', W, 0.06, 0.06, 0, H - 0.5, z).box('#2b2e30', W, 0.06, 0.06, 0, H - 0.8, z); for (let i = -12; i < 12; i++) m.bar('#2b2e30', [i * 0.62, i % 2 ? H - 0.5 : H - 0.8, z], [(i + 1) * 0.62, i % 2 ? H - 0.8 : H - 0.5, z], 0.025); for (let i = 0; i < 5; i++) m.cyl('#1d1f21', 0.12, 0.16, 0.3, -5 + i * 2.5, H - 1.2, z, 14); } this.lamps = k.mat({ color: '#fff0cc' }, true); for (const z of [-3, 3]) for (let i = 0; i < 5; i++) { const p = k.mesh(new THREE.CircleGeometry(0.12, 14), this.lamps, -5 + i * 2.5, H - 1.205, z, g); p.rotation.x = PI / 2; }
    s.box('#a9834f', 0.5, 0.06, 4, -7.05, 0.42, 5.4); for (const z of [3.6, 7.2]) s.box('#4a4440', 0.4, 0.42, 0.06, -7.05, 0, z); for (let i = 0; i < 7; i++) s.box(['#7a3f3a', '#38526a', '#c79a35', '#4e6b4a', '#2d2d33'][i % 5], 0.12, 0.8, 0.35, -7.38, 1.05, 3.8 + i * 0.52); s.cyl('#8d4e30', 0.34, 0.28, 0.75, 6.6, 0.12, -7.9, 22).cyl('#e8dcc0', 0.35, 0.35, 0.03, 6.6, 0.87, -7.9, 22); for (let i = 0; i < 5; i++) s.cyl(['#5b93ae', '#c2583f', '#dfe5e5'][i % 3], 0.035, 0.035, 0.24, -6.9 + rnd(i) * 0.15, 0, 3 - i * 0.22, 10); for (let i = 0; i < 4; i++) s.cyl(['#6d7fa0', '#8b5a78'][i % 2], 0.09, 0.09, 0.62, 7.1, 0, 2 + i * 0.22, 12);
    keep(s.mesh(M.stone(), false), m.mesh(M.metal(), false), put(sign(`„${this.piece[0].toUpperCase()}“ · PROBE`, 5.4, 0.42, { color: '#4a2a22', day: 0.1, night: 0.2 }), 0, 5.35, -D / 2 + 0.03, 0));
    this.cv = document.createElement('canvas'); this.cv.width = 1024; this.cv.height = 256; this.tx = new THREE.CanvasTexture(this.cv); this.tx.colorSpace = THREE.SRGBColorSpace; const b = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshBasicMaterial({ map: this.tx, toneMapped: false })); b.material.userData.outdoor = true; keep(put(b, 0, 4.15, -D / 2 + 0.06, 0)); this.bd = b; this.card();
  }
  floorOf(k, g) {
    const s = new Build(), T = '#e7e2d4', cross = (x, z, c) => { for (let i = -1; i <= 2; i++) { s.box(c, 0.035, 0.006, G * 3, x + (i - 0.5) * G, 0.001, z).box(c, G * 3, 0.006, 0.035, x, 0.001, z + (i - 0.5) * G); } }; cross(ME[0], ME[1], T); for (const [x, z] of SPOTS) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) s.box('#8f8a7e', 0.16, 0.006, 0.03, x + a * G, 0.001, z + b * G).box('#8f8a7e', 0.03, 0.006, 0.16, x + a * G, 0.001, z + b * G); const o = s.mesh(M.plain(), false); o.userData.keep = true; g.add(o);
    this.tile = new Map(); for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) { const m = k.mat({ color: '#ffd45e', transparent: true, opacity: 0, depthWrite: false }, true), p = k.mesh(new THREE.PlaneGeometry(G - 0.07, G - 0.07), m, ME[0] + a * G, 0.012, ME[1] + b * G, g); p.rotation.x = -PI / 2; p.userData.keep = true; this.tile.set(a + ',' + b, m); }
  }
  /** The board over the mirror: four cards of a phrase, or only the counts. */
  card(p = '', at = -1, hide = false, all = 4, off = 0) {
    const key = p + at + hide + all; if (key === this.ck) return; this.ck = key; const x = this.cv.getContext('2d'); x.fillStyle = '#1b1d1e'; x.fillRect(0, 0, 1024, 256); x.textAlign = 'center'; if (!p) { x.fillStyle = '#e9e2cf'; x.font = '700 58px "Helvetica Neue", Arial'; x.fillText(this.piece[0], 512, 118); x.font = '500 34px "Helvetica Neue", Arial'; x.fillStyle = '#a39d8e'; x.fillText('drei Phrasen zu vier Schlägen', 512, 176); this.tx.needsUpdate = true; return; }
    const w = 1000 / all; [...p].forEach((c, i) => { const X = 12 + i * w, on = i === at; x.fillStyle = on ? '#d9a93a' : '#34383a'; x.fillRect(X + 5, 14, w - 10, 228); x.fillStyle = on ? '#1b1d1e' : '#d9d2bf'; x.font = `700 ${all > 4 ? 26 : 40}px "Helvetica Neue", Arial`; x.fillText(String(i + 1 + off), X + w / 2, all > 4 ? 226 : 224); if (hide) return; const cx = X + w / 2, cy = 96, r = 42; x.strokeStyle = x.fillStyle; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); if (c === 'C') { x.moveTo(cx - 34, cy - 26); x.lineTo(cx - 6, cy + 30); x.moveTo(cx + 34, cy - 26); x.lineTo(cx + 6, cy + 30); x.moveTo(cx, cy - 46); x.lineTo(cx, cy - 28); } else if (c === '.') { x.moveTo(cx - 18, cy - 28); x.lineTo(cx - 18, cy + 28); x.moveTo(cx + 18, cy - 28); x.lineTo(cx + 18, cy + 28); } else { const [a, b] = STEP[c]; x.moveTo(cx - a * r, cy - b * r); x.lineTo(cx + a * r, cy + b * r); x.moveTo(cx + a * r - (a * 24 + b * 24), cy + b * r - (b * 24 + a * 24)); x.lineTo(cx + a * r, cy + b * r); x.lineTo(cx + a * r - (a * 24 - b * 24), cy + b * r - (b * 24 - a * 24)); } x.stroke(); x.font = '600 30px "Helvetica Neue", Arial'; x.fillText(WORD[c], cx, 182); }); this.tx.needsUpdate = true;
  }
  bench() { this.tell('On the bench', ['“That is my daughter, second from the left. She used to fall over the dachshund.”', '“I came in because of the rain in March. I have not missed a rehearsal since.”', '“They are not counting to four, they are counting to four together. I have understood that now.”', '“Buses used to stand here. They were also always a bit late and very graceful in the bend.”'][(this.bn = (this.bn || 0) + 1) % 4], 8500); }
  // ── The rehearsal ──
  start() { const first = !this.S.tries; this.S.tries = (this.S.tries || 0) + 1; this.ctx.store(); this.d = { ph: 0, mode: 'in', next: 'watch', c: 0, t: 0, at: [0, 0], ok: 0, best: 0, log: [], total: 0, tries: 0 }; this.tell(first ? 'Noor, choreographer' : `“${this.piece[0]}”`, first ? `${this.piece[2]} Stand on the nine squares, in the middle. We show four counts, then you walk them. Clap with the button.` : this.piece[2], 9500); this.begin(); }
  /** Where the company stands at the start of this part. */
  begin() { const d = this.d; d.path = d.all ? this.all() : walk(d.at, this.piece[1][d.ph]); d.c = 0; d.t = 0; d.clap = false; for (const m of this.tile.values()) m.opacity = 0; }
  all() { let a = [0, 0]; return this.piece[1].flatMap(p => { const L = walk(a, p); a = L.at(-1); return L; }); }
  place(q, i) { const w = this.team[i]; w.goal = [SPOTS[i][0] + q[0] * G, SPOTS[i][1] + q[1] * G]; }
  glow(q, c, o) { const m = this.tile.get(q[0] + ',' + q[1]); if (m) { m.color.set(c); m.opacity = o; } }
  phrase() { return this.d.all ? this.piece[1].join('') : this.piece[1][this.d.ph]; }
  /** One count begins. */
  count() {
    const d = this.d, n = d.path.length; Snd.count(d.beat = (d.beat ?? -1) + 1, d.mode === 'in' ? 0.7 : 1); d.clap = false; const all = d.all ? 12 : 4;
    if (d.mode === 'in') { this.glow(d.at, '#ffd45e', 0.45); this.card('5678'.replace(/./g, '.'), d.c, true, 4, 4); if (d.c === 0) for (let i = 0; i < 5; i++) this.place(d.at, i); return; }
    const q = d.path[d.c]; if (d.mode === 'watch') { this.glow(q, '#ffd45e', 0.75); for (let i = 0; i < 5; i++) this.place(q, i); if (q[2] === 'C') { Snd.clap(); this.team.forEach(w => { w.clap = 0.5; }); } this.card(this.phrase(), d.c, false, all); } else { this.card(this.phrase(), d.c, true, all); if (d.all && d.c > 0) { const b = d.path[d.c - 1]; for (let i = 0; i < 5; i++) this.place(b, i); if (b[2] === 'C') { Snd.clap(); this.team.forEach(w => { w.clap = 0.5; }); } } } void n;
  }
  /** One count is over: where do you stand? */
  judge(eye) {
    const d = this.d, q = d.path[d.c], a = Math.abs(eye.x - ME[0] - q[0] * G) < G * 0.62 && Math.abs(eye.z - ME[1] - q[1] * G) < G * 0.62, good = a && (q[2] === 'C' ? d.clap : true); d.log.push(good); if (good) d.ok++; this.glow(q, good ? '#7fd08a' : '#e0604a', good ? 0.6 : 0.5); if (!good) Snd.no();
  }
  step(eye) {
    const d = this.d; for (const m of this.tile.values()) m.opacity = 0; if (d.mode === 'you') this.judge(eye); if (++d.c < (d.mode === 'in' ? 4 : d.path.length)) return this.count(); const was = d.mode, name = ['first', 'second', 'third'][d.ph];
    if (was === 'in') { d.mode = d.next; d.c = 0; d.ok = 0; d.log = []; return this.count(); }
    if (was === 'watch') { d.mode = 'in'; d.next = 'you'; this.begin(); this.ctx.say('Now you'); return this.count(); }
    if (!d.all) { const at = d.path.at(-1).slice(0, 2); if (d.ok >= 3 || d.tries >= 4) { Snd.yes(); d.total += d.ok; d.tries = 0; d.at = at; d.ph++; if (d.ph > 2) { d.all = true; d.ph = 0; d.at = [0, 0]; d.next = 'you'; this.tell('“And now everything”', '“Twelve counts. The board stays dark. We do not show you anything, we follow you. One count behind.” Somebody turns the big light down.', 7500); } else { d.next = 'watch'; this.ctx.say(d.ok < 3 ? '“We take it with us. Next.”' : ['“Good. Next one.”', '“Yes. That was it.”'][d.ph % 2]); } } else { d.tries++; d.next = 'watch'; this.tell('Noor', d.tries > 2 ? '“Do not think. You can walk, I have seen you come in.”' : `“${d.ok} of 4. The ${name} one again. ${d.log[0] ? 'You start well and then you begin to think.' : 'The first step is the hardest. In every sense.'}”`, 5500); } d.mode = 'in'; this.begin(); return this.count(); }
    this.finish();
  }
  finish() {
    const d = this.d, S = this.S, first = S.day !== this.ctx.clock.dayNumber, n = d.ok; this.d = null; this.card(); S.best = Math.max(S.best || 0, n); this.ctx.time(30); if (n >= 8) { S.n = (S.n || 0) + 1; S.day = this.ctx.clock.dayNumber; if (first) this.ctx.rep(n > 10 ? 5 : 3, `“${this.piece[0]}”, twelve counts`); Snd.applause(); } this.ctx.store(); for (let i = 0; i < 5; i++) this.place([0, 0], i);
    this.tell(n === 12 ? 'Twelve of twelve' : n >= 8 ? `${n} of twelve` : 'Noor sits down on the floor', n === 12 ? 'Nobody says anything. Then the three on the bench clap, and one of them is crying a little, but that one always does.' : n >= 8 ? '“The mistakes were at the right places,” says Noor. The company claps with their hands above their heads, that is how they do it here.' : `“${n}. That was a different piece. I liked it, but it was a different piece.” She pats the floor beside her. “Water, and then once more.”`, 10500);
  }
  focus(x, z, yaw) { if (this.d) { const d = this.d; return (this.on = { label: () => (d.mode === 'in' ? `👣 To the yellow square · ${4 - d.c}` : '👏 Clap'), fn: () => { if (d.mode === 'in') return; d.clap = true; Snd.clap(); } }); } return super.focus(x, z, yaw); }
  leaving(x, z) { const q = super.leaving(x, z); if (q && this.d) { this.d = null; this.card(); } return q; }
  tick(dt, eye) {
    const l = this.daylight === undefined ? 1 : this.daylight, d = this.d, go = d?.all ? 0.35 : 1; this.dimmed += (go - this.dimmed) * Math.min(1, dt * 1.5); const q = this.dimmed; this.sky.color.setRGB((0.08 + 0.8 * l) * q, (0.1 + 0.82 * l) * q, (0.17 + 0.77 * l) * q); this.lamps.color.setRGB(1.2 * (1.5 - q * 0.6), 1.05 * (1.5 - q * 0.6), 0.75 * (1.5 - q * 0.6)); this.bd.material.color.setScalar(0.9);
    this.team.forEach((w, i) => { if (w.goal) { const a = w.goal[0] - w.pos.x, b = w.goal[1] - w.pos.z, L = Math.hypot(a, b); if (L < 0.02) w.goal = null; else { const s = Math.min(L, dt * 1.75); w.pos.x += a / L * s; w.pos.z += b / L * s; w.v = 1.5; } } w.clap = Math.max(0, (w.clap || 0) - dt); w.talk = w.clap > 0 || (i === 4 && !d); w.face = i === 4 ? 0 : PI; });
    if (!d) return; if (d.beat === undefined) { d.wait = (d.wait ?? 2.5) - dt; if (d.wait > 0) return; this.count(); return; } d.t += dt; if (d.t >= LEN) { d.t -= LEN; this.step(eye); }
  }
  entry() { return [this.door, D / 2 - 1.6, 0.35]; }
  closed() { this.tx?.dispose(); this.bd?.material.dispose(); this.bd?.geometry.dispose(); }
}
