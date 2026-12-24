// Berlin Life — life/story: what the story of the first weeks knows about you (roadmap 9, VERHAAL-1). No scenes here; those are in First.js.
//   S            the save section `story`. on = you began at the Hauptbahnhof (older saves and "skip" never have it)
//   day()        lived days since you arrived, 1 = the day of arrival
//   ask3()       one of the three questions (from, why, do): you see three of the five answers, what you said before and what is true are always among them
//   gossip()     who told whom: what somebody has heard about you that does not fit what you told them
import { clock } from '../state/Clock.js';
import { section } from './save.js';
import { bond, note } from './Talk.js';
import { self } from '../state/Self.js';
import { PAST } from '../data/self.js';

export const S = section('story', () => ({ on: false, d0: 0, key: 0, claims: {}, heard: {}, rent: {}, post: [], f: {} }));
export const day = () => (S.on ? clock.livedDay - S.d0 + 1 : 99);
export const flag = (k, v = 1) => { S.f[k] = v; S.store(); return v; };
export const is = k => S.f[k] || 0;
export const registered = () => !S.on || !!S.f.paper;
export function start() { Object.assign(S, { on: true, d0: clock.livedDay, key: 0, claims: {}, heard: {}, post: [], f: {} }); S.store(); }

export const SAY = {
  from: { bus: 'A town with one bus', here: 'Here. I was just away', sea: 'The coast', far: 'Further than you think', guess: 'Guess' },
  why: { work: 'For work', love: 'For somebody', run: 'Somebody is looking for me', mistake: 'Wrong train, honestly', quiet: 'To be left alone' },
  do: { cook: 'I cook', computers: 'Something with computers', music: 'I play music', drive: 'I drive', nothing: 'Nothing yet' },
};
const GUESS = { miro: '“Kassel. Do not be offended, somebody has to be.”', ilse: '“Thuringia. I can see it from the shoes.”', lea: '“An island. You look at trains as if they were optional.”', brandt: '“Saxony. I will not hold it against you in writing.”', deniz: '“Bielefeld. Which does not exist, so I will not ask.”' };
/** What is really so (state/Self.js), as one of these answers; `real` is a trade that is not in the list. You always see it, and you need not say it. */
const truth = q => (q === 'from' ? self.from : q === 'do' ? PAST[self.past]?.do || '' : ''), P = () => PAST[self.past] || {}, said = (q, k) => (k === 'real' ? P().tell || 'Something else' : SAY[q][k]);
export async function ask3(c, who, q, text, w) {
  const mine = Object.values(S.claims).map(k => k[q]).filter(Boolean), K = Object.keys(SAY[q]), n = clock.livedDay + who.length, L = [...new Set([...mine.slice(-1), truth(q), ...K.map((_, i) => K[(i * 2 + n) % 5])])].filter(Boolean).slice(0, 3); const a = L[await c.ask(text, L.map(k => said(q, k)), w)]; if (truth(q) && a !== truth(q) && a !== 'guess') self.train('talk', 4);
  (S.claims[who] ??= {})[q] = a; S.claims[who].day = clock.livedDay; if (q === 'from' && a === 'guess') { await c.ask(GUESS[who] || '“Somewhere with a church.”', ['Exactly'], w); } S.store(); return a;
}
const LINKS = { miro: ['lea', 'deniz', 'paule'], lea: ['miro', 'ilse'], ilse: ['lea', 'brandt'], brandt: ['ilse'], deniz: ['miro'], paule: ['miro'] };
/** Once per person and question, two days after you said it. → { q, a (what you told me), b (what I heard), from } or null */
export function gossip(who) {
  const me = S.claims[who]; if (!S.on) return null; for (const o of LINKS[who] || []) { const them = S.claims[o]; if (!them || clock.livedDay - them.day < 2) continue; for (const q of ['do', 'why', 'from']) { if (!them[q] || !me?.[q] || me[q] === them[q] || them[q] === 'guess' || S.heard[`${who}:${q}`]) continue; S.heard[`${who}:${q}`] = o; S.store(); return { q, a: me[q], b: them[q], from: o }; } } return null;
}
const what = k => (k === 'real' ? P().what || 'do something' : WHAT[k]), short = k => (k === 'real' ? (P().n || 'something').toLowerCase() : k);
const WHAT = { cook: 'cook', computers: 'do something with computers', music: 'play music', drive: 'drive', nothing: 'do nothing yet' }, NAMES = { miro: 'Miro', lea: 'Lea', ilse: 'Ilse', brandt: 'Brandt', deniz: 'Deniz', paule: 'Paule' };
/** What they say about it: cover you (4 and up), tease you, or remember it. */
export async function tell(c, who, w) {
  const g = gossip(who); if (!g) return false; const b = bond(who), src = NAMES[g.from]; let t, A = ['Both', 'It is complicated'];
  if (g.q === 'do') { const b2 = what(g.b); if (b >= 4) t = `“${src} says you ${b2}. I said yes, since years. … Do you?”`; else if (b >= 1) t = g.b === 'cook' && who === 'lea' ? '“You cook, says Ilse. On what? I have seen your kitchen. It is a tap.”' : `“You ${b2}, says ${src}. To me you ${what(g.a)}. You must be very tired in the evening.”`; else t = `“First ${short(g.a)}, now ${short(g.b)}. I will write it down in pencil.”`; }
  else if (g.q === 'why') t = b >= 4 ? `“${src} thinks it is because of something else. I let ${src} think.”` : `“${src} has another reason why you are here. A better one, if I may say so.”`; else t = b >= 1 ? `“Did you know that you come from two places? ${src} has a different one.”` : `“${src} says you come from somewhere else. One of you is wrong.”`;
  const a = await c.ask(t, [...A, 'None of that was true'], w); if (a === 2) await c.ask(who === 'brandt' ? '“Then I will rub it out. That is what the pencil is for.”' : '“Good to know,” and nobody asks what is.', ['…'], w); else await c.ask(b >= 1 ? '“That is Berlin. Everybody is at least two people here.”' : '“Hm.”', ['See you'], w); return true;
}
/** A letter or a note in the box of the house. */
export function post(id, text, head = '') { if (S.post.some(p => p[0] === id)) return; S.post.push([id, head, text, 0]); S.store(); }
export const mail = () => S.post.filter(p => !p[3]);
export { bond, note };
