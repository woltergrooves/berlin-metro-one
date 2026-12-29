// Berlin Life — life/kitchen: cooking at home (roadmap 38). What you bought in the supermarket or on the market becomes a dinner (data/evenings.js, COOK), and when there is enough for two you can ring somebody.
//   kitchen.label() · kitchen.cook(room, other)      every flat with a stove uses these two; `other` = what it did before, for an empty bag
import { bond, note } from './Talk.js';
import { chance } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { self } from '../state/Self.js';
import { town } from '../state/Town.js';
import { years } from '../state/Years.js';
import { COOK, GUEST } from '../data/evenings.js';

const S = () => globalThis.BerlinStreet, of = (L, ...k) => L[Math.floor(chance(...k) * L.length) % L.length];
export const kitchen = {
  find: () => COOK.find(q => q[0].every(id => S()?.has(id) > 0)) || null,
  label() { const q = kitchen.find(); return q ? 'Cook what is in the bag (30 min)' : 'Cook something (30 min) · €3'; },
  /** → true when you cooked what you had bought; other = what happens without anything in the bag */
  cook(room, other) {
    const q = kitchen.find(); if (!q) return other(); for (const id of q[0]) S().take(id); clock.pass(30); self.feel('health', q[2]); self.feel('mood', q[3]); note(q[1]); years.mark('cooked'); const T = globalThis.BerlinStory?.town, h = clock.minute / 60; if (!T || q[0].length < 2 && !q[0].includes('pasta') || h < 16 || h > 23 || !room.play || room.talker?.on || town.data.guest === clock.livedDay) return true;
    room.play(async c => {
      if (await c.think('It has become rather a lot. It always becomes rather a lot.', [GUEST.ring, 'Tomorrow is also a day'])) return; town.data.guest = clock.livedDay; town.store(); const f = T.friend('guest'); if (!f) return void await c.think(GUEST.none, ['Not yet']); clock.pass(20); const w = room.person?.({ x: 0, z: room.D / 2 - 1.1, yaw: Math.PI, kind: f.k, seed: f.seed, name: f.name }) || null;
      await c.ask(of(GUEST.come, f.id, clock.livedDay), GUEST.a, w, f.name); clock.pass(60); bond(f.id, 2); self.feel('mood', 5); town.step(`dinner at yours with ${f.name}`); await c.think(of(GUEST.eat, f.id, clock.livedDay), ['Go on']); await c.ask(of(GUEST.bye, f.id, clock.livedDay), ['Good night'], w, f.name); if (w) { w.gone = true; w.to(0, room.D / 2 - 0.4); setTimeout(() => { const i = room.people.indexOf(w); if (i >= 0) room.people.splice(i, 1); w.drop(); }, 1500); }
    }); return true;
  },
};
