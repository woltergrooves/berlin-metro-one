// Berlin Life — Self: who you are (roadmap 13b). The only file that writes the section `self`. Texts, colours and numbers: src/data/self.js. Rules: docs/LIFE.md
//   self.name, self.age, self.past ('student' … or ''), self.from, self.kid      what you chose in the character creator (ui/Creator.js)
//   self.look()                      your figure: { who, skin, hair, top, legs, shoes }; People.js dresses it, the mirror, the gestures and the hand with the telephone show it
//   self.val('mood')                 health, mood, smarts, looks: 0 … 100. self.feel('mood', 3) changes it: a little a day, and every lived day it goes back a bit towards what is usual for you
//   self.skill('drive')              0 … 5: drive, legs, talk. Only by doing: self.train('legs', 1), at most MOST a lived day
//   self.did('courier')              you did this here. self.known(district) → what they know you for there { role, n } or null. The name itself stays with Memory.js
//   self.lie(place, name, odds)      do they believe you? The same answer when you load again. Every try trains `talk`
// Nought is never dead: the values only change small things (how long your breath lasts, one more answer in a talk, what the door thinks).
// self.older()                     your birthday: only state/Years.js calls it, every four settled weeks. self.hurt = { breath, pace } while you are ill (Years.js), 1 = nothing wrong
import { clock } from './Clock.js';
import { chance } from './Chance.js';
import { memory } from './Memory.js';
import { week } from './Week.js';
import { readSection, writeSection } from './Store.js';
import { PAST, KID, STEPS, SKILLS, KNOWN } from '../data/self.js';

const VALS = ['health', 'mood', 'smarts', 'looks'], UP = 10, DOWN = 16, MOST = 30, BACK = 0.12, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10;
const fresh = () => ({ v: 1, made: 0, name: '', age: 25, who: 'm_hoodie', skin: 0, hair: 0, top: 0, legs: 0, shoes: 0, from: '', past: '', kid: {}, week0: week.n, base: { health: 60, mood: 55, smarts: 50, looks: 50 }, val: { health: 60, mood: 55, smarts: 50, looks: 50 }, xp: { drive: 0, legs: 0, talk: 0 }, day: clock.livedDay, today: {}, did: {}, f: {}, card: 0 });
let s = null, wind = 1; const listen = new Set();
const S = () => { if (s) return s; const q = readSection('self'), f = fresh(); s = { ...f, ...q }; for (const k of ['base', 'val', 'xp']) s[k] = { ...f[k], ...q?.[k] }; if (!q) { const w = readSection('districts')?.city_west?.who; if (w) s.who = w; } return s; }, store = () => writeSection('self', S());
/** What was gained or lost today, per name: so that doing one thing a hundred times brings nothing more. */
function room(k, n) { const q = S(), t = (q.today[k] ||= [0, 0]), up = n > 0, most = k in SKILLS ? MOST : up ? UP : DOWN, left = most - t[up ? 0 : 1], v = Math.min(Math.abs(n), Math.max(0, left)); t[up ? 0 : 1] = r1(t[up ? 0 : 1] + v); return up ? v : -v; }
function turn() { const q = S(); if (q.day >= clock.livedDay) return; while (q.day < clock.livedDay) { q.day++; for (const k of VALS) q.val[k] = r1(q.val[k] + (q.base[k] - q.val[k]) * BACK); } q.today = {}; store(); }

export const self = {
  get made() { return S().made; }, get name() { return S().name; }, get age() { return S().age; }, get past() { return S().past; }, get from() { return S().from; }, get kid() { return S().kid; }, get f() { return S().f; }, get card() { return S().card; },
  /** What everybody else calls you when it has to be a name. */
  get called() { return S().name || 'you there'; },
  /** Writes what you said about yourself. Only the names that stand in the section. */
  set(o) { const q = S(); for (const k in o) if (k in q) q[k] = o[k]; store(); for (const f of listen) f(); },
  flag(k, v = 1) { S().f[k] = v; store(); return v; },
  look() { const q = S(); return { who: q.who, skin: q.skin, hair: q.hair, top: q.top, legs: q.legs, shoes: q.shoes }; },
  onLook(f) { listen.add(f); return () => listen.delete(f); },
  // ── Where you come from ── (once: childhood and past give you a start, never more later)
  begin({ kid = {}, past = '', from = '', age, name }) {
    const q = S(); Object.assign(q, { made: 1, kid, past, from }); if (age) q.age = clamp(Math.round(age), 18, 90); if (name !== undefined) q.name = name; q.week0 = week.n;
    if (!q.f.begun) { q.f.begun = 1; const add = o => { for (const k in o || {}) if (k in q.base) { q.base[k] = clamp(q.base[k] + o[k], 20, 80); q.val[k] = clamp(q.val[k] + o[k], 5, 95); } else if (k in q.xp) q.xp[k] += o[k]; }; for (const k of KID) add(k.a[kid[k.id]]?.[1]); add(PAST[past]?.gives); if (q.age >= 60) add({ health: -8, smarts: 6 }); } store(); for (const f of listen) f();
  },
  /** A year older. Slowly the body gets a little less and the head a little more; it stops long before it hurts. */
  older() { const q = S(); q.age++; if (q.age > 45) q.base.health = Math.max(35, r1(q.base.health - 0.6)); if (q.age <= 70) q.base.smarts = Math.min(80, r1(q.base.smarts + 0.5)); store(); for (const f of listen) f(); return q.age; },
  hurt: { breath: 1, pace: 1 },
  /** Too little sleep (state/Sleep.js), 1 = rested. */
  tired: { breath: 1, pace: 1 },
  /** What you have drunk and taken does this to you; only state/High.js and street/HighView.js write it. lean and wheel = radians off the straight line now, tongue = how much you slur, shake = how much your hands tremble. */
  body: { pace: 1, breath: 1, talk: 0, sway: 0, tongue: 0, shake: 0, lean: 0, wheel: 0 },
  /** Something that stays: a diploma makes you a little cleverer for good. */
  gain(k, n) { const q = S(); if (!(k in q.base)) return; q.base[k] = clamp(q.base[k] + n, 20, 90); q.val[k] = r1(clamp(q.val[k] + n)); store(); },
  // ── Values ──
  val: k => { turn(); return Math.round(S().val[k]); },
  feel(k, n) { turn(); const q = S(), v = room(k, n); if (!v) return 0; q.val[k] = r1(clamp(q.val[k] + v)); store(); return v; },
  // ── Skills ──
  xp: k => S().xp[k] || 0,
  skill(k) { const n = self.xp(k); let l = 0; while (l + 1 < STEPS.length && n >= STEPS[l + 1]) l++; return l; },
  /** 0 … 1 on the way to the next step. */
  part(k) { const l = self.skill(k); return l + 1 >= STEPS.length ? 1 : (self.xp(k) - STEPS[l]) / (STEPS[l + 1] - STEPS[l]); },
  train(k, n = 1) { turn(); const was = self.skill(k), v = room(k, n); if (v <= 0) return 0; S().xp[k] = r1(self.xp(k) + v); store(); const now = self.skill(k); if (now > was) globalThis.__berlinMetroGame?.ui?.notify?.(`${SKILLS[k].icon} ${SKILLS[k].up[now - 1]}`); return v; },
  /** odds: how believable it is, 0 … 1, from somebody who never lies. */
  lie(place, name, odds) { const l = self.skill('talk'), ok = chance(`lie:${place}`, name) < Math.min(0.92, odds + self.body.talk + l * 0.07 + (self.val('smarts') - 50) / 500); self.train('talk', ok ? 6 : 4); return ok; },
  // ── Breath: how long you can really run (Walk3D.js, every frame) → how much faster than a brisk pace ──
  /** What is left of your breath, 0 … 1. */
  get wind() { return wind; },
  breath(dt, run) {
    const l = self.skill('legs'), T = (7 + l * 8) * (0.55 + S().val.health / 110) * self.hurt.breath * self.tired.breath * self.body.breath; if (!(run > 3.1)) { wind = Math.min(1, wind + dt / 14); return 0; } wind = Math.max(0, wind - dt / T); const on = Math.min(1, (run - 3.1) / 0.8) * Math.min(1, wind * 6); return on * (0.22 + l * 0.07);
  },
  // ── What you are known for ──
  did(role, n = 1, d = memory.place) {
    if (!KNOWN[role]) return null; turn(); const q = S(), D = (q.did[d] ||= {}), was = self.known(d)?.role; D[role] = Math.min(99, (D[role] || 0) + n); store(); const now = self.known(d);
    if (now && now.role !== was) { memory.small(2, d); setTimeout(() => globalThis.__berlinMetroGame?.ui?.notify?.(`🗣️ In ${d} you are now ${KNOWN[now.role].n}`), 3200); } return now;
  },
  /** Five times makes it stick, and somebody new has to do it more often than you did the other thing. */
  known(d = memory.place) { const D = S().did[d]; if (!D) return null; let b = null; for (const k in D) if (D[k] >= 5 && (!b || D[k] > b.n)) b = { role: k, n: D[k] }; return b; },
  all: () => Object.keys(S().did).map(d => ({ d, ...self.known(d) })).filter(q => q.role).sort((a, b) => b.n - a.n),
  /** What stands on your card. */
  title() { const b = self.all()[0]; return b ? KNOWN[b.role].card : PAST[S().past]?.card || 'Berlin'; },
  reload() { s = null; wind = 1; for (const f of listen) f(); },
  status: () => { turn(); return JSON.parse(JSON.stringify(S())); },
};
clock.subscribe(() => { if (s) turn(); });
/** Work.js, HandHeld.js and others only say what happened: { role } (a job has its role in data/self.js). */
document.addEventListener('berlin-did', e => { const r = e.detail?.role; if (r) self.did(r, e.detail.n || 1); });
globalThis.BerlinSelf = self;
