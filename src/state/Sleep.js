// Berlin Life — Sleep: how rested you are, where you lie down, and the room that waits for you (roadmap 13h). The only file that writes the section `sleep`. Rules: docs/LIFE.md, "Sleep".
//   sleep.val                    0 … 100. An hour awake takes AWAKE, so a day from 8 to midnight takes you from 100 to 28. It runs on the clock, not on your device
//   sleep.night('home', go)      the only way to sleep: go() moves the clock, the hours that went by count. KIND says how good a bed is and how far it can bring you → { h, was, val, kind }
//   sleep.rest()                lying on the sofa until the next of UNTIL, without a new day: a day takes long, so nobody should have to wait for the evening. sleep.sofa = what the button says
//   sleep.coffee()               a little back, three times between two nights
//   sleep.check()                now and then (ui/Vitals.js): slower and sooner out of breath when you are tired (self.tired), and below nought it costs health and mood. Never dead, never put to bed
//   sleep.bed                    where you slept last { k: 'home' | 'hotel' | 'car', id, x, z, yaw, name }: there you begin when you open the game again (SpawnPoint.js)
//   sleep.stay                   the hotel room you have paid for { id, room, till, slept }: until 11:00 on the morning after, one night
import { clock } from './Clock.js';
import { self } from './Self.js';
import { readSection, writeSection } from './Store.js';

export const AWAKE = 4.5, HOUR = 12.5, UNTIL = [8, 12, 16, 20, 23], TIRED = 30, DROP = 12, OUT = 11 * 60;
/** [how well you sleep there, the most it gives you] */
export const KIND = { bed: [1.1, 100], home: [1, 100], floor: [0.7, 80], hostel: [0.85, 94], pension: [1, 100], grand: [1.2, 100], car: [0.6, 72], estate: [0.8, 88], jail: [0.8, 85] };
export const WORD = [[DROP, 'Falling asleep on your feet'], [TIRED, 'Tired'], [55, 'Could do with a bed'], [80, 'Awake'], [101, 'Rested']];
const now = () => clock.dayNumber * 1440 + clock.minute, clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10, on = new Set();
/** A save from before: you got up at eight, and nobody begins exhausted. */
const fresh = () => ({ v: 1, val: r1(clamp(100 - AWAKE * ((clock.minute / 60 + 16) % 24), 45, 100)), at: Math.round(now()), up: Math.round(now() - (clock.minute + 960) % 1440), cups: 0, last: null, bed: null, stay: null });
let s = null, hour = null, was = null; const S = () => (s ||= { ...fresh(), ...readSection('sleep') }), store = () => writeSection('sleep', S()), tell = (what, x) => { for (const f of on) try { f(what, x); } catch (e) { console.error('[Sleep]', e); } };
const since = () => Math.max(0, now() - S().at) / 60;

export const sleep = {
  get data() { return S(); }, on(f) { on.add(f); return () => on.delete(f); },
  get val() { return clamp(S().val - AWAKE * since()); }, get word() { return WORD.find(q => sleep.val < q[0])[1]; }, get step() { return sleep.val < DROP ? 2 : sleep.val < TIRED ? 1 : 0; },
  /** Hours since you got up. */
  get awake() { return Math.max(0, now() - S().up) / 60; },
  get last() { return S().last; },
  /** Asleep until somebody knocks: counts, but the night is not over. */
  doze(kind, go) { const q = S(), [good, most] = KIND[kind], v = sleep.val, t0 = now(); go(); const h = Math.max(0, now() - t0) / 60; q.pre = { h, was: Math.round(v) }; q.val = r1(Math.max(v, Math.min(most, v + h * HOUR * good))); q.at = Math.round(now()); store(); },
  night(kind, go, part = 1) {
    const q = S(), [good, most] = KIND[kind] || KIND.home, pre = q.pre || { h: 0 }, before = sleep.val, t0 = now(); go(); const h = Math.max(0, now() - t0) / 60, val = r1(Math.max(before, Math.min(most, before + h * HOUR * good * part)));
    Object.assign(q, { val, at: Math.round(now()), up: Math.round(now()), cups: 0, pre: null, last: { kind, h: r1(Math.min(h + pre.h, 12)), day: clock.dayNumber, was: pre.was ?? Math.round(before), val: Math.round(val) } }); hour = null; store(); sleep.check(); tell('slept', q.last); return q.last;
  },
  get next() { const m = clock.minute; return clock.shared || m < 300 ? 0 : UNTIL.find(h => h * 60 - m > 20) || 0; }, get sofa() { return sleep.next ? `Rest until ${String(sleep.next).padStart(2, '0')}:00` : 'Sit down (15 min)'; },
  /** You get up as tired as you sat down. */
  rest() { const q = S(), h = sleep.next, v = sleep.val; clock.pass(h ? h * 60 - clock.minute : 15); if (h) { q.val = r1(v); q.at = Math.round(now()); store(); } return h; },
  coffee() { const q = S(); if (q.cups >= 3) return 0; const v = sleep.val; q.cups++; q.val = r1(clamp(v + 8)); q.at = Math.round(now()); store(); return 8; },
  check() {
    const v = sleep.val, k = clamp((TIRED - v) / TIRED, 0, 1), t = self.tired; t.pace = 1 - 0.1 * k; t.breath = 1 - 0.45 * k;
    const st = sleep.step; if (was !== null && st > was) tell('tired', st); was = st; const n = Math.floor(now() / 60); if (hour === null || n < hour) hour = n; if (n > hour) { hour = n; if (v <= 0) { self.feel('health', -1); self.feel('mood', -2); } }
  },
  // ── Where ──
  get bed() { return S().bed; }, lie(bed) { S().bed = bed; store(); },
  get stay() { const q = S().stay; return q && now() < q.till ? q : null; },
  /** Paid: yours until eleven o'clock after the night. In the small hours that is still this morning. */
  book(id, room) { const d = clock.dayNumber + (clock.minute < 360 ? 0 : 1); S().stay = { id, room, till: d * 1440 + OUT, slept: 0 }; store(); return S().stay; },
  /** k: slept · ate (breakfast) */
  used(k = 'slept') { const q = S().stay; if (q) { q[k] = 1; store(); } },
  reload() { s = null; hour = was = null; self.tired.pace = self.tired.breath = 1; }, status: () => ({ ...JSON.parse(JSON.stringify(S())), now: Math.round(sleep.val), word: sleep.word }),
};
(globalThis.BerlinDev ??= {}).Sleep = sleep;
