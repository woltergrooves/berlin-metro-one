// Berlin Life — life/Years: you get older, and things happen (roadmap 13g). What counts is in state/Years.js, every word in data/years.js, the rooms in yearrooms.js.
//   counting    what you really do in the street goes into this week's marks: metres, work, nights, rain, districts. On Monday two or three sentences come out of it
//   birthday    every four settled weeks: a message, and somebody in the street with a cake
//   events      three lived days apart or more, one at a time, as a scene in the street (QUEUED_LIFE, Encounters.js)
//   places      Dr. Behm (Torstraße) · Kraftraum Kalle (Raabestraße) · Volkshochschule (Gipsstraße) · Humboldt-Universität (Unter den Linden)
// Phone: Me → Your life so far, Health, Learning. Console: BerlinYears.status(), BerlinYears.fall('cold'), BerlinStory.years.happen('life-nose')
import { BIRTHDAY, CASES, COURSES, DOCTOR, EVENTS, ILLS, JOBS, QUESTIONS } from '../data/years.js';
import { HEALTH, LEARN } from '../data/economy.js';
import { years } from '../state/Years.js';
import { cars } from '../state/Cars.js';
import { homes } from '../state/Homes.js';
import { clock } from '../state/Clock.js';
import { chance } from '../state/Chance.js';
import { held } from '../state/Held.js';
import { HOURS } from '../data/jobs.js';
import { opens } from '../state/Hours.js';
import { limit } from '../state/Limit.js';
import { memory } from '../state/Memory.js';
import { season } from '../state/Season.js';
import { self } from '../state/Self.js';
import { week } from '../state/Week.js';
import { work, paid } from '../state/Work.js';
import { Fronts } from './Fronts.js';
import { euro, note } from './Talk.js';
import { day as storyDay } from './story.js';
import { send } from './mail.js';

const hour = () => clock.minute / 60, till = (ok, t, from) => (ok ? `Open until ${t}` : `Opens at ${from}`), turnOf = (key, n) => Math.floor(chance('years:' + key, 'mix') * n) % n;
const OPEN = Object.fromEntries(['praxis', 'gym', 'vhs', 'uni'].map(k => [k, () => opens(HOURS[k]).open]));
const PLACES = [
  { id: 'praxis', door: [293.48, -949.22, 2.688], name: 'Dr. med. H. Behm', sub: 'Hausarzt · Zähne: Bruder, gleiche Tür', col: '#5f7f8f', sign: '#f4f4ee', ink: '#1f4f6f', map: { icon: 'person', open: () => OPEN.praxis(), label: () => `Doctor and dentist · ${till(OPEN.praxis(), '18:00', '8:00, not on Sundays')}` } },
  { id: 'gym', door: [993.1, -1367.49, -0.555], name: 'KRAFTRAUM KALLE', sub: 'Eisen. Keine Kurse. Seit 1987', col: '#24282c', sign: '#17191b', ink: '#e8b72e', map: { icon: 'ball', open: () => OPEN.gym(), label: () => `Gym · ${till(OPEN.gym(), 'midnight', '6:00')}` } },
  { id: 'vhs', door: [-461.72, -799.93, 1.074], name: 'Volkshochschule Mitte', sub: 'Abends klüger als morgens', col: '#a65a3a', sign: '#c8321f', ink: '#ffffff', map: { icon: 'book', open: () => OPEN.vhs(), label: () => `Evening school, four courses · ${till(OPEN.vhs(), '21:00', '9:00')}` } },
  { id: 'uni', door: [-944.92, 174.27, 0.087], name: 'Humboldt-Universität', sub: 'Institut für Stadtgeschichte', col: '#4a3320', sign: '#d8cbb0', ink: '#2b2118', map: { icon: 'columns', open: () => OPEN.uni(), label: () => `University · ${till(OPEN.uni(), '20:00', '8:00')}` } },
];
let R = null, asked = false, heard = false; const fetchRooms = () => { if (!asked) { asked = true; import('./yearrooms.js').then(m => { R = m; }).catch(e => { console.warn('[Years] rooms not loaded', e?.message || e); setTimeout(() => { asked = false; }, 6000); }); } return R; };

export class Years {
  constructor(o) {
    this.o = o; this.t = 0; this.fronts = new Fronts(o, PLACES); this.fresh(); if (heard) return; heard = true;
    week.onSettled(r => { const age = years.settled(r); if (age) { send('miro', BIRTHDAY(age), { name: 'Miro', key: `birthday:${age}` }); this.o.life2?.()?.later?.({ s: 'life-cake', in: 0, days: 7, data: { age } }); } });
    years.on((what, k) => { if (what === 'ill') note(`${ILLS[k].icon} ${ILLS[k].said}`); if (what === 'well') note(k === 'cold' ? '🤧 Your nose is open again. Berlin smells of many things at once' : k === 'ankle' ? '🦶 The ankle is an ankle again. It asks you to look at kerbs in future' : '🦷 It is quiet in your tooth. You had almost got used to the song'); if (what === 'diploma') note(`🎓 ${COURSES[k].n}: passed. ${COURSES[k].opens}`); if (what === 'birthday') note(`🎂 You are ${k} today`); });
    document.addEventListener('berlin-did', () => years.mark('work'));
  }
  fresh() { years.reload(); years.data; this.n = null; this.sum = {}; }
  onMap() { return this.fronts.onMap(); }

  // ── Counting ── in the street, nothing here costs anything
  update(dt, x, z) {
    this.fronts.update(dt, x, z); const D = this.o.drive() || {}, a = this.at0, S = this.sum; this.at0 = [x, z]; if (a) { const d = Math.hypot(x - a[0], z - a[1]); if (d < 9 && dt > 0) { const v = d / dt, add = (k, n) => { S[k] = (S[k] || 0) + n; }; if (!D.kind) { add('walkkm', d / 1000); if (v > 3.6) add('run', dt); if (season.rain > 0.3 && !held.dry) add('wet', dt / 60); } else if (D.kind === 'car') add('carkm', d / 1000); else add('bikekm', d / 1000); if (hour() < 5) add('night', dt); } }
    if ((this.t += dt) < 6) return; this.t = 0; for (const k in S) years.mark(k, S[k]); this.sum = {}; const q = years.data, here = memory.place; if (here) { const L = (q.marks.at ||= []); if (!L.includes(here)) { L.push(here); q.marks.places = L.length; } }
    const now = [homes.list.length, cars.list?.length || 0, (this.o.law()?.stats?.caught || 0) + (this.o.life?.jail?.locked ? 100 : 0)], was = this.n; this.n = now; if (was) ['home', 'car', 'arrest'].forEach((k, i) => { if (now[i] > was[i]) years.mark(k, i === 2 ? 1 : now[i] - was[i]); }); if (PLACES.some(p => Math.hypot(p.x - x, p.z - z) < 90)) fetchRooms(); this.perhaps();
  }
  /** Something unexpected, once in a while. */
  perhaps() {
    const q = years.data, E = this.o.life2?.(); if (!E?.later || !E.save?.queue || clock.livedDay - q.evDay < 3 || storyDay() < 8 || this.o.life?.jail?.locked || E.save.queue.some(e => e.s.startsWith('life-'))) return; const L = EVENTS.filter(k => q.ev[k] === undefined).map(k => [chance('years:event', k, 0), k]).sort((a, b) => a[0] - b[0]); if (!L.length) return; const k = L[0][1]; if (chance('years:event', 'today') > 0.7) { q.evDay++; years.store(); return; } q.ev[k] = clock.livedDay; q.evDay = clock.livedDay; years.store(); E.later({ s: k, in: 0, days: 4, data: {} });
  }
  /** For the test menu: this one, now. */
  happen(k) { return this.o.life2()?.force(k); }
  test() { const q = years.data; q.dip.keeper ??= 1; }

  // ── Doors ──
  at(x, z, hold) {
    if (hold || this.o.drive()?.kind) return null; const p = this.fronts.at(x, z); if (!p) return null; const open = OPEN[p.id](); if (!open) return { text: `${p.name.slice(0, 30)} · closed`, fn: () => note(p.id === 'praxis' ? 'On the door: “In an emergency 112. A cold is not an emergency, Herr Krause.”' : p.id === 'gym' ? 'Behind the door somebody is putting a weight down very slowly' : 'The caretaker shakes his head behind the glass. He has done it for thirty years') };
    return { text: { praxis: '🩺 To the doctor', gym: '🏋️ Into the gym', vhs: '📚 Into the evening school', uni: '🎓 Into the university' }[p.id], fn: () => this.enter(p.id) };
  }
  enter(id) { const M = fetchRooms(); if (!M) return void note('The door sticks. Try again in a moment'); const T = this, p = PLACES.find(q => q.id === id), l = years.learn, C = l && COURSES[l.k].where === id ? COURSES[l.k] : null; this.o.enter(() => (id === 'praxis' ? new M.Practice({ spots: r => T.praxis(r) }) : id === 'gym' ? new M.Gym({ spots: r => T.gym(r) }) : new M.Class({ uni: id === 'uni', title: C ? C.n : id === 'uni' ? 'Berlin: warum?' : 'Willkommen', lines: C ? [`Lesson ${Math.min(l.n + 1, LEARN[l.k].n)} of ${LEARN[l.k].n}`, 'No food. Klaus has just been cleaned.'].slice(0, l.k === 'aid' ? 2 : 1) : ['Anmeldung vorne', 'Fragen auch'], crowd: id === 'uni' ? 7 : 5, spots: r => T.school(r, id) })), p.name, this.fronts.door(id)); }

  // ── A shift behind a diploma ── three people, three questions; the first answer in CASES is right
  async shift(r, c, job, who) {
    const L = CASES[job], from = turnOf(`${job}:${work.times(job)}`, L.length); let right = 0; for (let i = 0; i < 3; i++) { const q = L[(from + i * 2 + (i > 1 ? 1 : 0)) % L.length], ok = await this.pick(c, q[0], q.slice(1, 4), `${job}:${i}:${work.times(job)}`, i ? null : who); right += ok ? 1 : 0; await c.think(q[ok ? 4 : 5], ['…']); }
    const [what, where, end] = JOBS[job], o = { q: 0.35 + right * 0.2, where, label: what }; c.time(job === 'teach' ? 120 : 180); const done = { praxis: () => work.done('praxis', o), coach: () => work.done('coach', o), keeper: () => work.done('keeper', o), teach: () => work.done('teach', o) }[job](); self.feel('mood', right > 1 ? 3 : -1); if (right === 3) self.feel('smarts', 1); await c.think(`${end} ${right === 3 ? 'All three were glad that it was you.' : right ? 'Mostly it went well.' : 'Tomorrow is another day.'}`, ['Home']); note(paid(done)); return true;
  }
  /** One question, the answers mixed. → was it right */
  async pick(c, text, A, key, who) { const n = turnOf(key, A.length), M = A.map((_, i) => (i + n) % A.length), k = await (who === null ? c.think(text, M.map(i => A[i])) : c.ask(text, M.map(i => A[i]), who)); return M[k] === 0; }

  // ── The practice ──
  praxis(r) {
    const T = this, desk = r.person({ x: 3.0, z: -0.3, yaw: 0, kind: 'f_sweater', seed: 7421, name: 'Frau Yildiz' }), doc = r.person({ x: 2.0, z: -4.95, yaw: 0, kind: 'm_shirt', seed: 7422, name: 'Dr. Behm' }); r.person({ x: -4.02, z: 2.1, yaw: Math.PI / 2, kind: 'm_old', seed: 7423, sit: true, watch: false }); let step = 0;
    r.spot(2.9, 1.2, 0.95, () => (years.has('medic') && work.left('praxis') ? `Sit behind the desk · ${euro(work.offer('praxis').pay)} on Friday` : 'Talk to Frau Yildiz'), () => r.play(async c => {
      if (years.has('medic') && work.left('praxis') && !await c.ask('“You have come to help? Good. The telephone is ringing, the printer is thinking, and in the waiting room there are eleven people and four chairs.”', ['I will take over', 'I am here as a patient'])) return T.shift(r, c, 'praxis', desk);
      if (step) return void await c.ask('“You are on the list. The list is in my head, there it is safe.”', ['Thank you']); const ill = years.ill, k = await c.ask(ill ? `She looks at you. “${{ cold: 'The nose', ankle: 'The foot', tooth: 'The tooth' }[ill.k]}. I can see that from here. Card, please. Then a seat.”` : '“Good day. What is it about?”', [ill ? 'Here is the card' : 'A check-up', 'What does it cost?', 'I was only passing']); if (k === 1) await c.ask(`“You are insured. Nothing. Only what he writes down for the chemist, that is ${euro(HEALTH.pills)}. We are not in a film.”`, ['Right']); if (k < 2) { step = 1; await c.ask('“Please take a seat. It will not be long.” Everybody in the waiting room looks up and smiles tiredly.', ['I will wait']); }
    }, desk), 2.2);
    r.spot(-3.9, 0.8, 0.8, () => (step === 1 ? 'Sit down and wait' : ''), () => r.play(async c => { await c.think(DOCTOR.wait[turnOf('wait', DOCTOR.wait.length)], ['Wait']); c.time(25); step = 2; await c.ask('“Next, please!” The voice comes from behind the door. It could mean you.', ['That is me'], null, 'Dr. Behm'); }), 2.4);
    r.say(doc, () => (step === 2 ? 'Sit down with the doctor' : 'Dr. Behm'), async c => {
      if (step < 2) return void await c.ask('He does not look up. “Frau Yildiz has a list,” he says. “I am afraid of it myself.”', ['Excuse me']); step = 0; const ill = years.ill; c.time(15);
      if (ill && !ill.seen) { await c.ask(ILLS[ill.k].doc, ['Thank you, doctor']); const pay = await c.ask(ill.k === 'tooth' ? `“And this for later, when it wakes up.” A small box, ${euro(HEALTH.pills)} from the chemist downstairs.` : `He writes something down that nobody can read. The chemist downstairs can. ${euro(HEALTH.pills)}.`, [`Take it · ${euro(HEALTH.pills)}`, 'It goes away by itself']); if (pay === 0 && c.pay(HEALTH.pills, 'From the chemist')) { years.treated(); note(`${ILLS[ill.k].icon} Better already. By tomorrow it is over`); } else note('It goes away by itself. That was always the plan'); return; }
      if (ill) return void await c.ask('“That has been looked after. Now it needs a night. I cannot prescribe you one, you have to do that yourself.”', ['Good night, then']); if (years.checkup()) { await c.ask(DOCTOR.well[turnOf('doctor', DOCTOR.well.length)], ['Thank you']); note('❤️ A check-up. It does you good that somebody has looked'); } else await c.ask(DOCTOR.early, ['Goodbye']);
    });
  }

  // ── The gym ──
  gym(r) {
    const T = this, kalle = r.person({ x: 0.7, z: 5.95, yaw: Math.PI, kind: 'm_old', seed: 7431, name: 'Kalle' }), ready = () => years.member() || T.day === clock.dayNumber; kalle.home = Math.PI;
    r.spot(0.7, 1.2, 4.7, () => (years.has('coach') && work.left('coach') ? `Work as a trainer · about ${euro(work.offer('coach').pay)}` : 'Talk to Kalle'), () => r.play(async c => {
      if (years.has('coach') && work.left('coach') && !await c.ask('“The paper from the evening school. Good.” He hangs it on a nail, on top of the others. “Three hours. Do not shout. The iron shouts by itself.”', ['I will start', 'Today I am here for myself'])) return T.shift(r, c, 'coach', kalle);
      if (years.member()) return void await c.ask('“You have paid. The iron is over there. It weighs the same as yesterday. That is the good thing about it.”', ['Right']); const k = await c.ask(`“Day ${euro(HEALTH.day)}, four weeks ${euro(HEALTH.month)}. A towel is included. Music is not.”`, [`Today · ${euro(HEALTH.day)}`, `Four weeks · ${euro(HEALTH.month)}`, 'Why no music?', 'Later']);
      if (k === 0 && !ready()) { if (c.pay(HEALTH.day, 'A day in the gym')) { T.day = clock.dayNumber; await c.ask('He gives you a towel that is older than you.', ['Thank you']); } else await c.ask('“Then do press-ups. They are for free, everywhere.”', ['True']); } if (k === 1) { if (c.pay(HEALTH.month, 'Four weeks in the gym')) { years.join(); await c.ask('“Four weeks. In the first you hurt. In the second you come back. After that I know your name.”', ['Deal']); } else await c.ask('“Come when you have it. The iron does not rust. I have checked.”', ['See you']); } if (k === 2) await c.ask('“In 1993 somebody brought a radio. Two people argued about the station. One of them was me.” He points at a dent in the wall.', ['I understand']);
    }, kalle), 2.4);
    const lift = (n, x, z, label, down, up, good, what) => r.spot(x, 1.1, z, () => (!ready() ? `${label} · first pay Kalle` : limit.left('gym:' + n) ? label : `${label} · done for today`), () => { if (!ready()) return note('Kalle clears his throat. It sounds like a till'); if (!limit.left('gym:' + n)) return note('Enough for today. A muscle grows while it rests. You are doing excellent work at that'); r.play(async c => {
      let ok = 0; for (const [i, [t, A]] of [down, up].entries()) { const y = await T.pick(c, t, A, `gym:${n}:${i}:${clock.dayNumber}`, null); ok += y ? 1 : 0; if (n < 2) { r.lift?.(n, i ? 0 : 0.42); await c.wait(0.7); } } r.lift?.(n, 0); limit.use('gym:' + n); c.time(20); years.mark('gym', 0.34); if (years.ill?.k === 'ankle' && n === 2) return void await c.think('The ankle says no. It says it very clearly.', ['All right']); self.feel('health', 1 + ok); if (n === 2) self.train('legs', 6 + ok * 4); else self.feel('looks', ok ? 1.5 : 0.5); if (ok === 2) self.feel('mood', 1); await c.think(ok === 2 ? good : 'It went up, and it came down. What happened in between you do not want to talk about.', [what]);
    }); }, 1.9);
    lift(0, 2.4, -1.3, 'The bench', ['You lie down. Forty kilos above you, and Kalle’s ceiling. The bar comes down. You breathe …', ['In', 'Out', 'Not at all']], ['And up again. You breathe …', ['Out', 'In', 'A prayer']], 'Ten times. The last one took as long as the nine before it. From the counter somebody says: “Hm.” That was a compliment.', 'Get up slowly');
    lift(1, -0.4, -4.1, 'The squat rack', ['The bar lies on your shoulders. Down you go. Your back stays …', ['Straight', 'Round, like a cat', 'At home']], ['And up. You push with …', ['Your heels', 'Your toes', 'Your eyebrows']], 'Eight times. Your legs shake like a U2 in the curve at Gleisdreieck, but you are standing.', 'Hold on to something');
    lift(2, -3.75, -2.2, 'The treadmill', ['Twenty minutes, and you do not get anywhere. You begin …', ['Slowly', 'Like a tram', 'Backwards']], ['After twelve minutes the man next to you gets faster. You …', ['Keep your own speed', 'Get faster, too', 'Look at his display']], 'Three point two kilometres, and you are still in Raabestraße. The legs have understood something.', 'Step off carefully');
    r.spot(-4.2, 1.4, 1.2, 'The punch bag', () => { self.feel('mood', T.bag === clock.dayNumber ? 0 : 2); T.bag = clock.dayNumber; note(['🥊 You hit it. It swings back and hits you. One all', '🥊 The bag says nothing. It has heard worse', '🥊 Somebody has written “Monday” on it. Now it is easier'][(T.hits = (T.hits || 0) + 1) % 3]); }, 1.6);
  }

  // ── Evening school and university ──
  school(r, where) {
    const T = this, uni = where === 'uni', F = -r.D / 2, w = r.person({ x: uni ? 0.6 : 0.9, z: F + 1.3, yaw: 0, kind: uni ? 'f_old' : 'm_suit', seed: uni ? 7441 : 7442, name: uni ? 'Professor Rahn' : 'Herr Dombrowski' }), K = Object.keys(COURSES).filter(k => COURSES[k].where === where), mine = () => (years.learn && K.includes(years.learn.k) ? years.learn : null);
    r.say(w, () => (!uni && years.has('degree') && work.left('teach') ? `Teach tonight · ${euro(work.offer('teach').pay)} on Friday` : mine() ? 'Ask something' : uni ? 'Enrol, or ask' : 'Which courses are there?'), async c => {
      if (!uni && years.has('degree') && work.left('teach') && !await c.ask('“You have studied? The history class has no teacher. He is in love, in Bremen, like the tenor. Two hours, and they are nice people.”', ['I will teach', 'I am here to learn'])) return T.shift(r, c, 'teach', w);
      const l = mine(); if (l) { const q = LEARN[l.k], k = await c.ask(`“${COURSES[l.k].n}. You have ${l.n} of ${q.n} lessons behind you${l.n >= q.n ? ', and now comes the examination' : ''}. One a day. The head is not a bag.”`, ['I will find my seat', 'I want to stop this course']); if (k === 1 && await c.ask('“Then what you have paid is gone, and what you have learned is not.” He waits. He is good at waiting.', ['I will stay', 'I will stop'])) { years.quit(); note('📚 You have given up the course. It has given up nothing'); } return; }
      if (years.learn) return void await c.ask(`“You are already learning something: ${COURSES[years.learn.k].n}. One thing after the other. Two halves do not make a diploma.”`, ['That is true']); for (;;) { const L = K.filter(k => !years.has(k)); if (!L.length) return void await c.ask(uni ? '“You have your degree. Now you may forget everything, in your own order.”' : '“We have nothing left that you do not know. Except pottery.”', ['Thank you']); const k = await c.ask(uni ? '“Enrolment is with me. The office has an office, but it is being repaired.”' : '“Four courses. The posters say more, but the posters are old.”', [...L.map(q => `${COURSES[q].n} · ${LEARN[q].n} ${LEARN[q].n === 1 ? 'evening' : 'lessons'}`), 'I will think about it'].slice(0, 5)); if (k >= L.length) return; const id = L[k], q = LEARN[id], C = COURSES[id];
        const go = await c.ask(`${C.about} ${q.cost > 0 ? `${euro(q.cost)} ${q.n > 1 ? 'a lesson' : 'for the evening'}` : `They pay you ${euro(-q.cost)} a lesson`}. Good for: ${C.opens.toLowerCase()}.`, ['Put me on the list', 'What else is there?']); if (go) continue; if (years.can(id) === 'wants') { await c.ask(`“For that you need ${COURSES[C.wants].n.toLowerCase()} first. It is one evening, and you know Klaus from it.”`, ['All right']); continue; } if (!years.begin(id)) return; await c.ask(C.teacher, ['Where do I sit?']); r.write?.(C.n, [`Lesson 1 of ${q.n}`]); note(`${C.icon} ${C.n}. There is a free seat in the middle`); return; }
    });
    const s = r.mine, x = uni ? 3.1 : s[0], z = uni ? s[2] : s[2] + 0.35; r.spot(uni ? 2.2 : x, 0.9, z, () => { const l = mine(); if (!l) return ''; const q = LEARN[l.k]; return !years.lesson ? 'Next lesson tomorrow' : years.exam ? 'Sit down · the examination' : `Sit down · lesson ${l.n + 1} of ${q.n}${q.cost > 0 ? ` · ${euro(q.cost)}` : ''}`; }, () => { if (!years.lesson) return note('📚 One lesson a day. The rest you learn while you do something else'); r.play(c => (years.exam ? T.exam(c, r) : T.lesson(c, r, w))); }, 2.4);
  }
  async lesson(c, r, w) {
    const l = years.learn, q = LEARN[l.k], C = COURSES[l.k], Q = QUESTIONS[l.k], e = Q[l.n % Q.length]; if (q.cost > 0 && !c.pay(q.cost, `${C.n}, lesson ${l.n + 1}`)) return void await c.ask('“The fee, please. I am sorry. The chalk costs something, too.”', ['I will come back'], w); r.write(C.n, [`Lesson ${l.n + 1} of ${q.n}`, e[0]]); c.time(q.min); const ok = await this.pick(c, `${l.n ? 'It takes longer than you thought and is shorter than you feared.' : C.teacher} Then ${C.where === 'uni' ? 'she' : 'he'} looks at you: “${e[0]}”`, e.slice(1, 4), `lesson:${l.k}:${l.n}`, w); await c.ask(`“${ok ? 'Exactly' : 'Not quite'}. ${e[4]}”`, ['Written down'], w); if (q.cost < 0) c.earn(-q.cost, `${C.n}, training pay`); years.learned(ok); note(`${C.icon} Lesson ${l.n} of ${q.n}${l.n >= q.n ? ' · tomorrow is the examination' : ''}`);
  }
  async exam(c, r) {
    const l = years.learn, C = COURSES[l.k], Q = QUESTIONS[l.k].map((e, i) => [chance('years:exam', `${l.k}:${i}`), e]).sort((a, b) => a[0] - b[0]).slice(0, 5); r.write(C.n, ['Examination', 'Five questions', `${LEARN[l.k].pass} have to be right`]); let right = 0; for (const [i, [, e]] of Q.entries()) if (await this.pick(c, `Question ${i + 1} of 5. ${e[0]}`, e.slice(1, 4), `exam:${l.k}:${i}`, null)) right++; c.time(60);
    if (years.examined(right)) { self.feel('mood', 8); await c.think(`${right} of 5. You get a sheet of paper with a stamp on it, and a hand to shake. The others knock on their desks. Here that is applause.`, ['Thank you']); } else { self.feel('mood', -3); await c.think(`${right} of 5. “It does not matter,” says a voice behind you. “I am here for the fourth time. The heating is good.” You may try again tomorrow.`, ['Until tomorrow']); }
  }
}
