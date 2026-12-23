// Berlin Life — Neukölln/trail: rumours and secrets. Somebody at the raised beds has found a slip of paper in a bathtub, and it leads through the whole district:
//   garden → foot of a windsock → water tower → Körnerpark → smithy on the Richardplatz → locker 27 in the airport → Hermannplatz, six in the evening → back to the garden.
//   The people in it are invented. Every place is real, and every step can also be found without having been told. Saved in save.trail { step, done, day }.
import { clock } from '../../state/Clock.js';
import { BEDS, SOCKS } from './field.js';
import { B } from './wind.js';

const bath = BEDS.filter(b => b[3] === 1).sort((a, b) => Math.hypot(a[0] - 487, a[1] - 5010) - Math.hypot(b[0] - 487, b[1] - 5010))[0] || BEDS[0];
export const TUB = { x: bath[0], z: bath[1] };
export const CLOCK = { x: 1048.4, z: 3573.6 }, BENCH = { x: 487, z: 5006.5, yaw: 0.14 };
/** [x, z, radius, button, title, text, hint for people who are asked, hours] */
export const STEPS = [
  [TUB.x, TUB.z, 2.4, '🛁 Feel under the soil', 'A tin, once for cocoa', '“R. — Go where the wind wears trousers, and look at its feet. E.” The ink is blue and seventy years old.', 'There is a bathtub in the Allmende-Kontor that rattles when you water it'],
  [SOCKS[1][0], SOCKS[1][1], 2.6, 'Scrape the moss off the concrete', 'The foot of the windsock', 'Scratched in when it was wet: “R. — Now to the house where the water lives and never bathes. Third brick left of the door. E.”', 'The windsock in the east has changed its sleeve a hundred times. Its foot is the old one'],
  [1336.4, 4907, 3.4, 'Try the third brick', 'Behind the brick', 'An ice-cream stick. On it, very small: “A king’s garden in a hole in the ground. Where the water goes upstairs. E.”', 'The water tower in the Leykestraße has a loose brick. Everybody knows, nobody looks'],
  [1949, 5384, 4, 'Look under the rim of the basin', 'Oilcloth, folded nine times', 'A photograph: two people on the edge of this basin, one of them laughing out of focus. On the back: “The smith makes me a second key. If I am not there, you will be. E.”', 'In the Körnerpark there is something where the big basin meets the water stairs'],
  [2459.2, 5093.4, 3.2, 'Ask about a key', 'The smithy', '“A second key? That one hangs here since my grandfather. Nobody touches it, it belongs to somebody.” The tag says: THF · 27.', 'In the smithy on the Richardplatz hangs a key that nobody has fetched', [9, 18]],
  null,   // the locker, inside the airport hall
  [CLOCK.x, CLOCK.z, 5, 'Give them the letter', 'Six o’clock, under the clock', '“I came every Sunday,” says the old man. “From 1953. With breaks for football.” Edda has her mother’s laugh. They do not need you for the next hour, and they will not let you go.', 'Under the clock on the Hermannplatz at six. That is where people in Neukölln wait for each other', [17.5, 19.5]],
];
export const T = () => (B.save.trail ||= { step: 0 });
export const hint = () => { const t = T(); return t.done ? null : t.step === 5 ? 'Locker 27, in the big hall of the airport. The key is in your pocket' : STEPS[t.step][6]; };
export const where = () => { const t = T(); return t.done ? null : t.step === 5 ? [-1403.2, 4058.8, 'Zentralflughafen'] : [STEPS[t.step][0], STEPS[t.step][1], ['Allmende-Kontor', 'The eastern windsock', 'Wasserturm Neukölln', 'Körnerpark', 'Rixdorfer Schmiede', '', 'Clock on the Hermannplatz'][t.step]]; };
const inHours = h => { if (!h) return true; const t = clock.minute / 60; return t >= h[0] && t < h[1]; };
function forward(ctx, i) { const t = T(); t.step = i + 1; t.day = clock.dayNumber; ctx.store(); }
/** The yellow button outside. */
export function at(ctx, x, z) {
  const t = T(); if (t.done) return null; const s = STEPS[t.step]; if (!s || Math.hypot(s[0] - x, s[1] - z) > s[2]) return null; if (!inHours(s[7])) return { text: t.step === 6 ? '🕕 Too early or too late. At six, he wrote' : 'Closed. A light burns inside', fn: () => ctx.say(t.step === 6 ? 'Somebody has scratched a small E into the pole, at the height of a waiting hand' : 'A sign: “Back at nine. The fire too.”') };
  return { text: s[3], fn: () => { const i = t.step; forward(ctx, i); ctx.title().show(s[4], s[5], 11000); clock.advance(5); if (i === 6) return finish(ctx); if (i === 0) ctx.rep(1); } };
}
/** Locker 27 (hall.js asks). */
export function locker(ctx) { const t = T(); if (t.step !== 5 || t.done) return null; return { label: '🔑 Open locker 27', fn: () => { forward(ctx, 5); ctx.title().show('Locker 27', 'A scarf that smells of oil, and a letter: “Rosa. If you have found this you were cleverer than your father. Hermannplatz, under the clock, at six. I wait. Erwin.” It was never picked up. Rosa Lindner had the ice-cream cart at the fence. Edda is her daughter.', 14000); clock.advance(5); } }; }
function finish(ctx) { const t = T(); t.done = true; t.end = clock.dayNumber; ctx.store(); clock.advance(55); ctx.rep(12, 'Two people have found each other'); setTimeout(() => ctx.say('🪁 Erwin draws something on a napkin: the swallow, his best kite. Juri can sew it for you'), 9000); setTimeout(() => ctx.say('🛁 The bathtub in the garden is yours now, they say. It comes with tomatoes'), 13000); }
