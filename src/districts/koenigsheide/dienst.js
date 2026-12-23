// Berlin Life — koenigsheide/dienst: on duty with the park railway. One round, four kilometres: as a passenger, as conductor on the last platform (points, whistle, latecomers, the green disc,
// tickets) or, after two good rounds, in the cab with your hand on the regulator (speed, horn at the crossings, stopping at the board). Between the jobs you may let the forest pass.
// Everybody who works here is staff doing a job. The adults are the ones who drink the coffee.
import { M, THREE, Build, put } from '../kit.js';
import { Walker } from '../../people/Crowd.js';
import { season } from '../../state/Season.js';
import { ROUND, STOPS, CROSSINGS, Train } from './bahn.js';
import { board, clamp, PI } from './lib.js';
import { Snd } from './sounds.js';

const two = n => String(n).padStart(2, '0'), day = (d = 0) => { const t = new Date(+season.today + d * 864e5); return `${two(t.getUTCDate())}.${two(t.getUTCMonth() + 1)}.`; };
/** [who, what they say, what stands on the ticket (function of today), is it good, answer when you were right, answer when you were wrong] */
const TICKETS = [
  ['A father with three children', '“Four times round, please.” He has the tickets between his teeth.', () => ['Rundfahrt', day(), '1 Erw. 3 Ki.'], 1, 'Four holes. The smallest one looks at you through hers.', '“But they are from today!” They are. You owe him an apology and he gets it.'],
  ['A lady with a hat', '“I have kept it very carefully.”', () => ['Rundfahrt', day(-364), '1 Erw.'], 0, '“Last year? Oh. It has been in my coat.” She buys a new one and keeps the old one as well.', 'You have punched a ticket from last year. She puts it back into her coat, for next time.'],
  ['A man in cycling shorts', '“That is valid everywhere.”', () => ['Einzelfahrschein', day(), 'Zone AB'], 0, '“Everywhere but here,” you say. He pays, and asks whether he may take the bicycle. No.', 'A hole in a ticket for the U-Bahn. Somewhere under the city an inspector sneezes.'],
  ['Somebody very small', 'The ticket is drawn in crayon. The passenger holds a bear up to you.', () => ['BÄR', 'HIN UNT ZURÜK', '♥'], 1, 'You punch the bear’s ticket. The grown-up has a proper one. The bear nods, or somebody makes it nod.', 'You look at it for a long time. The grown-up whispers that they have paid for a small child. The bear has had enough of you.'],
  ['A couple holding hands', '“Is that the right side?” He holds it upside down.', () => ['Rundfahrt', day(), '2 Erw.'], 1, 'Right side up it is perfect. They have not noticed the forest yet.', 'It was today’s. Upside down, but today’s.'],
  ['A man with a camera', '“I am a friend of the railway. A great friend.”', () => ['Kino Karlshorst', 'Reihe 7', 'Platz 12'], 0, '“That was a good film,” he says, and pays. He knows the wheel arrangement of the engine and tells you.', 'You have punched a cinema ticket. He photographs the hole.'],
  ['A grandmother', '“I rode here in 1956. In the first week.”', () => ['Rundfahrt', day(), '1 Sen.'], 1, '“They clipped them in the corner then,” she says. You clip it in the corner.', 'Her ticket was good. “In 1956 they looked twice,” she says kindly.'],
  ['Two teenagers', '“We only got on for one stop.” They sit very low.', () => ['Kassenbon', 'Eis 2x', day()], 0, 'A receipt for two ice creams. They pay with what is left over from the third one.', 'A hole in a receipt for ice cream. They will tell this for years.'],
  ['A woman with a dog', '“He is half price, isn’t he?”', () => ['Rundfahrt', day(), '1 Erw. 1 Hund'], 1, 'One hole for her, one for him. He would like to eat his.', 'Both were valid. The dog looks past you.'],
];
const ACTED = 'Out of season the staff play the passengers. ';
const RANK = [[0, 'on trial'], [1, 'platform helper'], [3, 'conductor'], [6, 'senior conductor'], [10, 'somebody they call when it snows']];
export const rank = n => RANK.reduce((b, r) => (n >= r[0] ? r[1] : b), '');
const NEAR = 75;

export class Duty {
  constructor(ctx, root) { this.ctx = ctx; this.root = root; this.on = null; this.me = ctx.game.player; }
  title(t, l, ms = 6500) { this.ctx.title().show(t, l, ms); }
  start(kind, svc, no) {
    const c = this.ctx, steam = svc.k === 'santa' || c.clock.weekday === 6, t = new Train(this.root, { steam, santa: svc.k === 'santa', seed: c.clock.dayNumber % 97, full: svc.k === 'school' ? 0.3 : 0.62, driver: kind !== 'lok' }), r = this.root.parent.position; this.W0 = [this.me.position.x, this.me.position.z]; void r;
    const o = this.on = { kind, svc, t, back: no % 2 === 1, s: STOPS[0][1], v: 0, i: 0, state: 'stand', wait: 0, got: 0, max: 0, step: 0, shown: null, last: 0, joint: 0, seen: new Set(), blown: new Set(), jobs: [], notes: [] };
    // three or four tickets, never two of the same, the same for everybody on that day
    const n0 = c.clock.dayNumber * 4 + (c.save.rounds || 0); o.tickets = [[0, 0.45], [1, 0.4], [2, 0.12], [2, 0.42], [2, 0.8], [3, 0.4]].map(([leg, f], i) => ({ leg, s: STOPS[leg][1] + (STOPS[leg + 1][1] - STOPS[leg][1]) * f, T: TICKETS[(n0 + i * 2) % TICKETS.length] })); if (kind !== 'cond') o.tickets = [];
    t.place(o.s, { back: o.back }); this.arrive(); const G = c.ground(); if (!G.kzAt) { const own = G.at.bind(G); G.kzAt = true; G.at = (x, z) => { const b = G.act?.kz?.(); return b ? { ...b, hold: true } : own(x, z); }; } this.me.pitch = 0; this.me.__speed = 0; const act = o.act = { n: 'parkbahn', x: 0, z: 0, yaw: 0, t: 0, f: q => this.frame(o, q), kz: () => this.button(o) }; G.act = act; if (kind === 'lok') this.gauge(o);
    this.title(...(kind === 'cond' ? [svc.k === 'santa' ? 'Nikolauszug' : svc.k === 'school' ? 'Training run' : 'On duty', `Mila gives you a whistle, a punch and the green disc. “Whistle first. Then look. Then the disc. ${svc.k === 'school' ? 'And today we are the passengers, so expect the worst.' : 'In that order, otherwise I get a phone call.'}”`] : kind === 'lok' ? ['In the cab', '“Stick up is steam, stick down is brake,” says Frau Petzold. “Twenty, not more. Horn at every board with a P. And stop where the platform is, they like that.”'] : ['All aboard', 'Four kilometres of forest at the speed of a good bicycle. You can get off wherever it stops.']), 9000);
  }
  /** The train stands at stop o.i: what has to be done before it may leave. */
  arrive() {
    const o = this.on, i = o.i; o.state = 'stand'; o.wait = 0; o.jobs = []; if (i === 4) { o.jobs = []; return; } if (o.kind === 'cond') { if (i === 1) o.jobs.push('points'); o.jobs.push('whistle', 'disc'); o.max += i === 2 ? 2 : 1; }
    if (i) { this.sum(STOPS[i][0], o.kind === 'cond' ? i === 1 ? '“Two ways lead out of here,” Mila calls from the look-out. “Set the points for the stage, please.”' : i === 2 ? o.svc.k === 'santa' ? 'A man in a red coat gets on with a sack. He has a ticket. He is the first one today who shows it without being asked.' : 'Nobody plays at this hour. A few people get on who have been listening to that.' : '“Is it still the same train?” asks somebody. It is. It has been round the forest.' : i === 2 ? 'Behind the trees lies the open-air stage.' : 'The lake is on the other side of the trees. You hear it before you see it.'); }
  }
  sum(t, l, ms = 5600) { this.title(t, l, ms); }
  score(ok, why) { const o = this.on; if (ok) o.got++; else if (why) o.notes.push(why); }
  go() { const o = this.on; o.state = 'go'; Snd.horn(o.t.steam); o.from = o.s; o.goal = STOPS[o.i + 1][1]; }
  job(k) {
    const o = this.on; o.jobs.shift(); if (k === 'points') { this.lantern && (this.lantern.on = 1); Snd.points(); this.ctx.say('The lantern turns'); }
    if (k === 'whistle') { Snd.whistle(); o.wait = 0; if (o.i === 2) { const p = ROUND.at(o.s - 26), nx = -p.dz, nz = p.dx, w = this.late = new Walker(this.root, { x: p.x - nx * 11 - p.dx * 9, y: 0.1, z: p.z - nz * 11 - p.dz * 9, speed: 2.9, kind: 'f_sweater', seed: 9907 }); w.to(p.x - nx * 1.2, p.z - nz * 1.2); this.sum('“Wait! Please!”', 'Somebody comes running out of the trees with a bag in each hand.', 4200); } }
    if (k === 'disc') { this.disc(); o.wait = 0; o.state = 'signal'; if (this.late) { const left = this.late; if (left.target) { this.score(false, 'one passenger left behind'); this.sum('Gone', 'She stands there with both bags and gets smaller. Then she waves. That is the worst part.'); setTimeout(() => left.drop(), 9000); this.late = null; } else { this.score(true); this.sum('Aboard', '“You are an angel,” she says to the train.', 4200); left.drop(); this.late = null; } } this.score(true); }
  }
  disc() { const o = this.on; if (!o.disc) { const k = new Build(), h = new THREE.Group(); k.cyl('#e9e6da', 0.012, 0.012, 0.34, 0, -0.34, 0, 6).add(new THREE.CylinderGeometry(0.1, 0.1, 0.014, 22).rotateX(PI / 2), '#f4f1e8', 0, 0.09, 0).add(new THREE.CylinderGeometry(0.078, 0.078, 0.018, 22).rotateX(PI / 2), '#2f9d4f', 0, 0.09, 0); h.add(k.mesh(M.plain(), false)); o.disc = h; o.t.cars[3].add(h); } o.disc.visible = true; o.discT = 0; }
  /** The ticket that is held up to you: a card in front of your eyes. */
  show(q) { const o = this.on, L = q.T[2](); o.shown = { q, t: 0, m: board(0.36, 0.22, (x, W, H) => { x.fillStyle = L[0] === 'BÄR' ? '#fdfaf0' : L[0].startsWith('Rund') ? '#f3dc9a' : '#e6eaf0'; x.fillRect(0, 0, W, H); x.fillStyle = L[0] === 'BÄR' ? '#c2453a' : '#23272a'; x.textAlign = 'center'; L.forEach((t, i) => { x.font = `${i ? 600 : 800} ${H * (i ? 0.2 : 0.23)}px ${L[0] === 'BÄR' ? '"Comic Sans MS", cursive' : '"Helvetica Neue", Arial, sans-serif'}`; x.fillText(t, W / 2, H * (0.32 + i * 0.26), W * 0.9); }); }, { px: 900, day: 0.35, night: 0.7 }) }; put(o.shown.m, 0.05, 1.86, -1.75, PI); o.t.cars[3].add(o.shown.m); o.max++; this.title(q.T[0], (o.svc.k === 'school' ? ACTED : '') + q.T[1], 7600); }
  judge(punched) { const o = this.on, { q, m } = o.shown, ok = !!q.T[3] === punched; if (punched) Snd.punch(); m.removeFromParent(); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); o.shown = null; this.score(ok, punched ? 'a hole in the wrong paper' : 'a good ticket turned down'); this.title(ok ? 'Right' : 'Hm', q.T[ok ? 4 : 5], 6200); }
  gauge(o) { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; o.g = { c, x: c.getContext('2d'), t, m: new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), new THREE.MeshBasicMaterial({ map: t })), at: 0 }; const cab = o.t.engine; o.t.flip = o.back; put(o.g.m, o.t.steam ? -0.1 : 0.22, 1.66, o.t.steam ? -0.46 : 0.56, PI); if (o.back) { o.g.m.position.set(-0.22, 1.66, o.t.steam ? -1.6 : -0.56); o.g.m.rotation.y = 0; } cab.add(o.g.m); }
  dial(o) { const { x, t } = o.g, k = o.v * 3.6, left = o.state === 'go' ? Math.max(0, o.goal - o.s) : 0; x.fillStyle = '#14171a'; x.fillRect(0, 0, 256, 128); x.fillStyle = k > 21 ? '#ff6a4a' : '#f4f1e8'; x.font = '800 66px "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'left'; x.fillText(k.toFixed(0), 18, 68); x.font = '600 24px "Helvetica Neue", Arial, sans-serif'; x.fillText('km/h', 106, 66); x.fillStyle = '#f0c419'; x.fillText(o.state === 'go' ? `${STOPS[o.i + 1][0]}  ${left.toFixed(0)} m` : o.wait > 3 ? 'Disc is green' : 'Wait for the disc', 18, 108); t.needsUpdate = true; }
  // ── What the button says ──
  button(o) {
    if (o.state === 'over') return { text: '…', fn() {} };
    if (o.state === 'stand') {
      const k = o.jobs[0]; if (o.kind === 'cond' && k) { if (k === 'points') return { text: '🔧 Set the points for Parkbühne', fn: () => this.job(k) }; if (k === 'whistle') return o.wait < 2.5 ? { text: 'People are getting on …', fn() {} } : { text: '📯 Whistle', fn: () => this.job(k) }; return { text: this.late ? this.late.target ? '🟢 Raise the disc (she is still running)' : '🟢 Raise the disc' : '🟢 Raise the disc', fn: () => this.job(k) }; }
      if (o.i && o.kind === 'pass') return { text: `Get off at ${STOPS[o.i][0]}`, fn: () => this.finish(true) }; return { text: '…', fn() {} };
    }
    if (o.shown) return { text: '🎫 Punch it (or wait and refuse)', fn: () => o.shown?.t > 0.6 && this.judge(true) };
    if (o.state === 'go') { if (o.kind === 'lok') { const c = CROSSINGS.find(q => q[1] > o.s + 4 && q[1] - o.s < NEAR && !o.blown.has(q)); if (c) return { text: `📯 Horn · ${c[0]}`, fn: () => { o.blown.add(c); Snd.horn(o.t.steam); this.score(true); } }; } const n = this.next(o); if (n - o.s > 130) return { text: '🌲 Let the forest pass', fn: () => this.skip(o) }; return { text: o.kind === 'lok' ? (o.goal - o.s < 90 ? `Brake for ${STOPS[o.i + 1][0]}` : 'Stick up: faster · down: brake') : `Next stop: ${STOPS[o.i + 1][0]}`, fn() {} }; }
    return { text: '…', fn() {} };
  }
  next(o) { let n = o.goal; for (const q of o.tickets) if (q.s > o.s && !o.seen.has(q)) n = Math.min(n, q.s); if (o.kind === 'lok') for (const q of CROSSINGS) if (q[1] - NEAR > o.s) n = Math.min(n, q[1] - 20); return n; }
  skip(o) { const to = this.next(o) - (o.kind === 'lok' ? 110 : 55); if (to - o.s < 40) return; o.s = to; this.ctx.time(1); this.ctx.say('Pine, pine, oak, pine'); }
  // ── Every frame of the ride ──
  frame(o, t) {
    const c = this.ctx, dt = clamp(t - o.last, 0, 0.05); o.last = t; if (this.on !== o) return { x: 0, y: 2, z: 0, end: true }; c.clock.pace = 6; o.wait += dt;
    if (o.state === 'stand') { o.v = 0; if (o.i === 4) { if (o.wait > 1.5) { this.finish(); return this.look(o, true); } } else if (o.kind === 'pass' && o.wait > (o.i ? 11 : 5)) { Snd.whistle(); this.go(); } else if (o.kind === 'lok') { if (o.wait > 3 && !o.told) { o.told = true; Snd.whistle(); } if (o.wait > 3.4 && (this.me.input?.moveY || 0) > 0.2) { o.told = false; this.go(); } } }
    else if (o.state === 'signal') { if (o.wait > 1.4) this.go(); }
    else if (o.state === 'go') {
      const left = o.goal - o.s; if (o.kind === 'lok') { const f = this.me.input?.moveY || 0; o.v = clamp(o.v + (f > 0.1 ? 0.62 * f : f < -0.1 ? 1.3 * f : -0.06) * dt, 0, 6.6); if (o.v * 3.6 > 21.5) { o.fast = (o.fast || 0) + dt; if (o.fast > 3) { o.fast = -8; o.notes.push('a little fast'); this.sum('Frau Petzold', '“That was twenty-two. The trees do not mind. I do.” Her hand is on the brake.', 4200); o.v = 5; } } else o.fast = Math.min(0, (o.fast || 0) + dt);
        for (const q of CROSSINGS) if (q[1] < o.s && q[1] > o.s - 6 && !o.blown.has(q)) { o.blown.add(q); o.notes.push(`no horn at ${q[0]}`); } if (o.fix) { o.v = 0; o.s += clamp(o.goal - o.s, -1.1 * dt, 1.1 * dt); if (Math.abs(o.goal - o.s) < 0.1) { o.fix = false; this.stopped(o, false); } } else if (left < 7 && o.v < 0.12 && o.s > o.from + 20) this.stopped(o, true); else if (left < -7) { o.fix = true; this.sum('Too far', '“Never mind,” says Frau Petzold. “We go back a little, and we all look as if we had wanted that.”', 4600); } else if (o.v < 0.12 && left > 7 && left < 45 && (this.me.input?.moveY || 0) < 0.05) { o.stuck = (o.stuck || 0) + dt; if (o.stuck > 4) { o.stuck = 0; this.sum('A bit further', 'The first coach stands at the platform. The others stand in the forest.', 3600); } }
      } else { const top = 7, goal = Math.min(top, Math.sqrt(Math.max(0, left) * 1.0) + 0.12); o.v += clamp(goal - o.v, -1.1 * dt, 0.55 * dt); if (left < 0.25) { o.s = o.goal; o.i++; this.arrive(); Snd.brake(); } }
      if (!o.fix) o.s += o.v * dt; if (o.kind === 'cond' && !o.shown && o.state === 'go') { const q = o.tickets.find(k => k.leg === o.i && !o.seen.has(k) && o.s >= k.s && o.s < k.s + 60); if (q) { o.seen.add(q); this.show(q); } }
      if ((o.joint += o.v * dt) > (o.t.steam && o.kind === 'lok' ? 1.6 : 7.5)) { o.joint = 0; if (o.t.steam && o.kind === 'lok') Snd.chuff(clamp(o.v / 5, 0.3, 1)); else Snd.joint(clamp(o.v / 6, 0.3, 1)); }
    }
    if (o.shown) { o.shown.t += dt; if (o.shown.t > 8.5) this.judge(false); } if (o.disc?.visible) { o.discT += dt; const u = clamp(o.discT * 2.4), d = clamp((o.discT - 1.7) * 2); o.disc.position.set(0.34, 1.5 + u * 0.55 - d * 0.7, -1.95); if (d >= 1) o.disc.visible = false; } if (o.g && (o.g.at -= dt) < 0) { o.g.at = 0.2; this.dial(o); }
    o.t.place(o.s, { back: o.back }); return this.look(o);
  }
  stopped(o, clean) { const off = Math.abs(o.goal - o.s); o.max++; if (clean && off < 3) o.got++; Snd.brake(); o.v = 0; o.i++; this.arrive(); this.sum(STOPS[o.i][0], clean ? off < 1 ? 'To the hand’s breadth. Frau Petzold writes something down and hides that she is smiling.' : off < 3 ? `${off.toFixed(1)} metres off. Good enough for the last door.` : `${off.toFixed(0)} metres off. They climb.` : 'Now it stands where it should.', 4600); }
  look(o, end = false) { const e = o.t.eye(o.kind === 'lok' ? 'cab' : 'tail'), a = e.yaw + (o.kind === 'lok' && o.back ? PI : 0); let turn = a; if (o.turn !== undefined) { turn = o.turn + Math.atan2(Math.sin(a - o.turn), Math.cos(a - o.turn)); } o.turn = turn; this.follow(e.x, e.z); return { x: e.x, y: e.y - 0.1 + Math.sin(o.s * 0.8) * 0.008 * Math.min(1, o.v), z: e.z, turn, pitch: o.kind === 'lok' ? -0.1 : 0, end }; }
  /** Player and zero point of the city move along, in steps of a hundred metres. */
  follow(x, z) { const me = this.me.position, r = this.ctx.city.root.position, W = this.W0; for (const [k, w, v] of [['x', W[0], x], ['z', W[1], z]]) if (Math.abs(r[k] + v - w) > 200) r[k] -= Math.round((r[k] + v - w) / 100) * 100; me.x = r.x + x; me.z = r.z + z; }
  finish(early = false) {
    const o = this.on, c = this.ctx, sv = c.save; if (!o || o.state === 'over') return; o.state = 'over'; const p = ROUND.at(o.s - 16), side = o.i === 0 || o.i === 4 ? -1 : 1, a = Math.atan2(p.dx, p.dz); this.end(); const at = o.i === 4 || o.i === 0 ? { x: 9776.8, z: 5880.6, yaw: a } : { x: p.x + p.dz * 2.6 * side, z: p.z - p.dx * 2.6 * side, yaw: a }; c.through(at, STOPS[o.i][0]); if (early || o.kind === 'pass') { if (!early) c.say('Once round the forest'); return; }
    const all = o.got >= o.max, first = !sv.rounds; sv.rounds = (sv.rounds || 0) + 1; sv.best = Math.max(sv.best || 0, o.max ? o.got / o.max : 0); if (o.kind === 'lok') sv.lok = (sv.lok || 0) + 1; const fresh = sv.duty !== c.clock.dayNumber; sv.duty = c.clock.dayNumber; c.store(); if (fresh) c.rep(all ? 4 : 2, first ? 'You are in the service book' : ''); if (first) c.give('kh-loch');
    this.T = setTimeout(() => this.title(`${o.got} of ${o.max} · ${rank(sv.rounds)}`, all ? 'Mila reads your report twice and then says “Fine”. From her that is a brass band.' : o.notes.length ? `In the service book it says: ${[...new Set(o.notes)].slice(0, 2).join(', ')}. “It says worse things about me,” says Frau Petzold.` : '“Come again,” says Mila. “We are always one too few.”', 9500), 1500);
  }
  end() { const o = this.on; if (!o) return; const G = this.ctx.ground(); if (G.act === o.act) G.stop?.(); this.on = null; this.late?.drop(); this.late = null; this.ctx.clock.pace = null; if (o.shown) o.shown.m.removeFromParent(); if (o.g) { o.g.t.dispose(); o.g.m.material.dispose(); } o.t.drop(); if (this.lantern) this.lantern.on = 0; }
  update(dt, eye) { const o = this.on; if (!o) return; if (this.ctx.ground().act !== o.act) return this.end(); o.t.update(dt, o.v, eye); this.late?.update(dt, eye, 80); }
  drop() { clearTimeout(this.T); this.end(); }
}
