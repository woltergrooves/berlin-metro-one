// Berlin Life — city_west/wear: clothes. What there is, what it costs today, what you wear, how you look in the mirror and what people think of it.
// Saved in `save` of this district: own [ids], on (id), hat (id). The figure and its own colours are in state/Self.js, what clothes look like in people/Wardrobe.js. In the bag every coat is a 'jacket' and every shirt a 'shirt', because other
// parts of the game look for exactly those two (club doors). The flag `cwLook` tells the street scenes what you have on.
import { WEAR, HATS } from '../../people/Wardrobe.js';
import { self } from '../../state/Self.js';
import { BODIES } from '../../data/self.js';
import { season } from '../../state/Season.js';
import { clock } from '../../state/Clock.js';
export { WEAR, HATS, Mirror } from '../../people/Wardrobe.js';   // what they look like is the same everywhere

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

// ── What it costs today ── January and July: real sales. Warm things are cheap in summer, a few per cent up or down every day.
export const sale = () => season.month === 1 || season.month === 7;
export const drift = id => 1 + ((hash(id + clock.dayNumber) % 13) - 6) / 100;
export function price(base, id = '', warm = 0) { const m = season.month, day = drift(id), s = sale() ? 0.62 : 1, w = warm > 1 ? (m >= 5 && m <= 8 ? 0.8 : m >= 11 ? 1.08 : 1) : 1; return Math.max(100, Math.round(base * day * s * w / 100) * 100 - (base > 2000 ? 10 : 0)); }
export const euro = c => `€${(c / 100).toFixed(2)}`;

// ── What you own and wear ──
export class Closet {
  constructor(ctx) { this.ctx = ctx; const s = ctx.save; s.own ||= []; s.on ||= 'own'; s.hat ||= 'none'; }
  get s() { return this.ctx.save; }
  /** Everything you can put on: bought here, and the jackets and shirts from other shops. */
  all() { const L = ['own', ...this.s.own]; for (const b of ['jacket', 'shirt']) if (this.ctx.has(b) > this.s.own.filter(i => WEAR[i]?.bag === b).length) L.push(b); return L; }
  hats() { return ['none', ...['cap', 'cw_hat', 'schal'].filter(i => this.ctx.has(i))]; }
  get on() { return WEAR[this.s.on] && this.all().includes(this.s.on) ? this.s.on : 'own'; }
  get hat() { return this.hats().includes(this.s.hat) ? this.s.hat : 'none'; }
  get look() { return WEAR[this.on]; }
  get warm() { return this.look.warm + (this.hat === 'none' ? 0 : 0.6); }
  put(id) { this.s.on = id; this.done(); }
  /** Next thing from the wardrobe. */
  next() { const L = this.all(), i = L.indexOf(this.on); this.put(L[(i + 1) % L.length]); return this.look.n; }
  nextHat() { const L = this.hats(), i = L.indexOf(this.hat); this.s.hat = L[(i + 1) % L.length]; this.done(); return HATS[this.s.hat].n; }
  /** Another body in the mirror: the same as everywhere (state/Self.js). */
  nextWho() { const i = BODIES.indexOf(self.look().who); self.set({ who: BODIES[(i + 1) % BODIES.length] }); this.done(); }
  done() { this.ctx.store(); const E = this.ctx.life2?.(); if (E?.save?.flags) { E.save.flags.cwLook = this.on; E.store(); } }
  has(id) { return this.s.own.includes(id); }
  buy(id, cents) { const w = WEAR[id]; if (this.has(id) || !this.ctx.pay(cents, w.n)) return false; this.s.own.push(id); this.ctx.give(w.bag); this.put(id); return true; }
  gift(id) { if (this.has(id)) return; this.s.own.push(id); this.ctx.give(WEAR[id].bag); this.done(); }
  drop(id) { const i = this.s.own.indexOf(id); if (i >= 0) this.s.own.splice(i, 1); this.ctx.take(WEAR[id].bag); this.done(); }
}

// ── What they say to it ──
export const REACT = {
  suit: ['Good evening. Oh. It is still afternoon.', 'Somebody is getting married. Or sued.', 'Chic. Who died?', 'That sits like it was made for you.', 'Are you from the hotel? No? Pity.'],
  coat: ['Now that is a coat.', 'You could sleep outside in that. Please do not.', 'My mother would like you.', 'Is that this year or a good year?'],
  leather: ['Kreuzberg is the other way.', 'My father had that one. Exactly that one.', 'You can hear that jacket.', 'Eighty-one, Oranienstrasse. I would know it anywhere.'],
  parrot: ['Are those parrots?', 'One of them just looked at me.', 'It is Tuesday somewhere in the Caribbean.', 'Brave. In this district. Brave.'],
  track: ['Second place, high jump, 1987?', 'Off to training?', 'Where did you leave the other four?', 'I had that in blue. I was slow in it.'],
  loden: ['Going hunting? The zoo is over there. Do not.', 'My uncle from Bavaria is looking for that coat.', 'Halali.'],
  rain: ['Now it will not rain. Thank you for that.', 'Ahoy.', 'I can see you from Potsdam.'],
  white: ['Do you work here? Where are the shoes?', 'White. With the curry stands here. Courage.'], navy: ['Looks like the North Sea.'],
  cold: ['Child, you will catch your death like that!', 'Is that all you have on?', 'I am freezing just from looking at you.', 'There is a sale in January. You are too early, and so is the frost.'],
  hot: ['A winter coat. In this weather. Are you smuggling something?', 'Take that off before you melt on my pavement.'],
  hat: ['A hat! That one still exists!'],
};
