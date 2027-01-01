// Berlin Life — districts/edge: what the eleven quiet edges of 1 January 2027 share (roadmap B9, docs/DISTRICTS.md, Quiet edges). Everything of quarter.js, and a short way to write scenes and people.
//   spot(…)   a street scene: one question, two or three answers, each with a reply        soul(…)   somebody with a name and a story in three parts
import { chance, span } from '../state/Chance.js';
import { PI } from './quarter.js';
export * from './quarter.js';
export { chance, span, PI };

const Z = 'ABCDEFGIKLMOPRSVWYZ-', ready = (c, m) => (m.k.step || -9) < c.day, done = (c, m, p) => { m.k.part = p; m.k.step = c.day; }, pick = (c, a) => a[Math.abs(c.cityDay * 7 + a.length) % a.length];
/** o: { id, here: [x, z, r], hours, at: ['walk', 'green'], k, seed, who, call, label, q, a: [[answer, reply, name in the Kiez (0…3), why] …] } */
export const spot = o => ({ id: o.id, zone: Z, w: o.w || 1.9, hours: o.hours, again: o.again || 6, when: (s, E) => Math.hypot((E.px ?? 1e6) - o.here[0], (E.pz ?? 1e6) - o.here[1]) < o.here[2] && (!o.when || o.when(s, E)), at: o.at || ['walk', 'green'], cast: [{ k: o.k, seed: o.seed, at: [0, 0], name: o.who }], call: [o.call], label: o.label,
  async talk(c) { const n = await c.ask(o.q, o.a.map(a => a[0])), [, say, rep, why] = o.a[n] || o.a[0]; await c.ask(say); if (rep) c.rep(rep, why); } });
/** o: { id, name, k, seed, stranger, call, day: [[from, to, x, z]], hello: [first days, later], meet: [text, answer, text], ask, small: [[answer, reply] × 2], go: [answer, reply], wait, parts: [[text …] × 3], rep: [n, why], rest: [lines] } */
export const soul = o => ({ id: o.id, name: o.name, k: o.k, seed: o.seed, stranger: o.stranger, call: o.call, day: o.day.map(d => (d.length > 4 ? d : [...d, {}])), hello: (m, d) => o.hello[d > 3 ? 1 : 0],
  async talk(c, m) {
    if (c.first) { c.told(); await c.ask(o.meet[0], [o.meet[1]]); await c.ask(o.meet[2]); }
    const a = await c.ask(o.ask, [o.small[0][0], o.small[1][0], o.go[0]]); if (a === 2) return void await c.ask(o.go[1]); if (a === 1) return void await c.ask(o.small[1][1]);
    const p = m.k.part || 0; if (p < o.parts.length && !ready(c, m)) return void await c.ask(o.wait); if (p >= o.parts.length) return void await c.ask(pick(c, o.rest)); for (const t of o.parts[p]) await c.ask(t); if (p === o.parts.length - 1) c.rep(...o.rep); done(c, m, p + 1);
  } });
