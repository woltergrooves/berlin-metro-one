// Berlin Life — Adlershof/shows: everything about the daily series "Vorderhaus, Hinterhaus" that needs no 3D: the parts an extra can get, the call sheet, the coats, the lines
// of a scene with their seconds, and Take: the referee that watches where you stand, when you go and where you look. The series and all its people are invented.
// Axes of the studio (hall.js): x −14 … 14, z −12 … 12, the sets at the back (−z), the cameras in front of them.
import { clamp } from './lib.js';

export const SERIES = 'Vorderhaus, Hinterhaus';
export const episode = day => 2214 + Math.floor(day / 7) * 5 + Math.min(4, day % 7);
/** Who plays whom. k, seed: the figure in the room. */
export const CAST = { rosi: { n: 'Gitta Lohmann', p: 'Rosi Kampe, baker', k: 'f_old', seed: 7301 }, falk: { n: 'Benno Krahl', p: 'Dr. Falk, landlord', k: 'm_suit', seed: 7302 }, mila: { n: 'Selma Aydın', p: 'Mila, fourth floor', k: 'f_stripe', seed: 7303 } };
export const CREW = { voss: { n: 'Hanne Voss', p: 'director', k: 'f_office', seed: 7311 }, tilo: { n: 'Tilo', p: 'first assistant', k: 'm_hoodie', seed: 7312 }, ramona: { n: 'Ramona', p: 'camera', k: 'f_sweater', seed: 7313 }, jonte: { n: 'Jonte', p: 'sound', k: 'm_shirt', seed: 7314 }, siko: { n: 'Frau Sikorski', p: 'wardrobe', k: 'f_long', seed: 7315 } };

/** The coats on the rail: every one is wrong for a reason of its own, except the one the call sheet asks for. */
export const COATS = {
  mantel: { n: 'Beige coat', c: '#c7ad82', no: '“Beige is for the shop. In the yard you would look like a door.”' }, jacke: { n: 'Blue work jacket', c: '#3f5878', no: '“That is for somebody who carries something. What are you carrying? Exactly.”' },
  strick: { n: 'Grey cardigan', c: '#8b8c8a', no: '“A cardigan means: lives here. You are only coming past.”' }, parka: { n: 'Rain coat, dark red', c: '#7c2f2f', no: '“That has been in the picture since Tuesday, on somebody else. People write letters about such things.”' },
  streif: { n: 'Striped blazer', c: '#e8e4da', c2: '#2a2c30', no: '“Stripes! On camera stripes crawl. In 2009 we had a striped shirt here for one whole episode, and an optician sent flowers.”' }, gruen: { n: 'Bright green pullover', c: '#3fae4c', no: '“Behind the window there is green cloth. In this pullover one would see the street through your stomach.”' },
};
/** Where the sets are: marks on the floor with a cross of tape. */
const M = { ladentuer: [-12.2, -5], tresen: [-8, -5.9], links: [-12.7, -10.4], rechts: [-2.5, -10.4], treppe: [2.6, -9.4], tonnen: [10.3, -8.3], tor: [12.7, -4.4], briefe: [7.2, -9.5] };
export const MARKS = M;
/** One day of work. at: seconds; do: stay on a mark until · go to a mark after the cue, by · look at a point between · say between. walls = where nobody may walk (somebody else's way). */
export const PARTS = [
  { id: 'kunde', n: 'Customer 2, bakery', de: 'KUNDE 2 (BÄCKEREI)', set: 'BÄCKEREI', plays: 'November, eight in the morning', coat: 'mantel', prop: 'a shopping bag', people: ['rosi', 'falk'], lens: [-6.9, 1.55, 0.2], start: { rosi: [-7.4, -8, 0], falk: [-2.6, -4.6, -1.6] },
    brief: ['You stand at the shop door, on the red cross. When Rosi says “Next, please”, you go to the counter and stop on the cross there.', 'Then the landlord comes in. When she says “Not in front of the customers”, you go back to the door. Normal pace. You are only buying rolls.'],
    lines: [[1, 'rosi', 'Fourteen years I have been baking for this house.'], [4, 'rosi', 'And now he wants the whole ground floor. — Next, please!'], [10.5, 'rosi', 'The usual? With caraway?'], [13, 'falk', 'Frau Kampe. We have to talk.', [-4.4, -5.6]], [16.5, 'rosi', 'Not in front of the customers.'], [20.5, 'falk', 'It is about the cellar.'], [23.5, 'rosi', 'There is no cellar.']],
    steps: [{ do: 'stay', on: 'ladentuer', to: 5.6 }, { do: 'go', on: 'tresen', from: 5.6, by: 12.4 }, { do: 'stay', on: 'tresen', to: 17.6 }, { do: 'go', on: 'ladentuer', from: 17.6, by: 24 }], end: 26, lane: [-5.6, -2.2, -6.6, -4], laneWho: 'Herr Krahl',
    air: 'You are in the picture for nine seconds. One sees your left shoulder, your coat, and very clearly the bag with the rolls.' },
  { id: 'fenster', n: 'Passer-by behind the window', de: 'PASSANT (HINTER FENSTER)', set: 'BÄCKEREI', plays: 'November, afternoon', coat: 'parka', prop: 'an umbrella, closed', people: ['rosi', 'mila'], lens: [-6.9, 1.55, 0.2], start: { rosi: [-7.4, -8, 0], mila: [-8, -5.7, 3.14] },
    brief: ['You are the street. Behind the shop window there is a strip of pavement, two metres wide. You start on the left cross and end on the right one.', 'Go when Rosi says “He pays his rent on time”. Eight seconds or so for the whole way. If you run, it is a chase, and then somebody has to write in why.'],
    lines: [[1, 'mila', 'Does anybody in this house still talk to him?'], [4.4, 'rosi', 'That one out there. He pays his rent on time.'], [10, 'mila', 'I mean somebody who is not afraid.'], [14, 'rosi', 'Then you will have to look a long time, child.'], [18, 'mila', 'I have time.']],
    steps: [{ do: 'stay', on: 'links', to: 6 }, { do: 'go', on: 'rechts', from: 6, by: 17.5, least: 4.3 }, { do: 'stay', on: 'rechts', to: 20 }], end: 21,
    air: 'Eleven seconds! Behind glass, out of focus, with an umbrella. Frau Lohmann points at you. Nobody has ever paid his rent so convincingly.' },
  { id: 'hof', n: 'Neighbour with rubbish', de: 'NACHBAR MIT MÜLL (HOF)', set: 'HINTERHOF', plays: 'March, just before seven', coat: 'strick', prop: 'a bag of rubbish', people: ['rosi', 'falk', 'mila'], lens: [5.8, 1.55, 1.3], start: { rosi: [5.3, -5.6, 1.57], falk: [7.3, -5.6, -1.57], mila: [4.1, -10.9, 0, 3.3] },
    brief: ['You come out of the back staircase with the rubbish. Wait on the cross in the doorway. When the landlord says “Nobody goes into that cellar”, you walk behind the two of them to the bins.', 'Then Mila shouts from the window above the door you came from. Everybody in the yard looks up. You too. Find her, and keep looking until she is finished.'],
    lines: [[1, 'rosi', 'And what is it that hums down there at night?'], [4, 'falk', 'Pipes. Nobody goes into that cellar.'], [10.5, 'rosi', 'My husband went into that cellar.'], [14, 'mila', 'Up here! I have found his letter!'], [18.5, 'falk', 'What letter?']],
    steps: [{ do: 'stay', on: 'treppe', to: 5.4 }, { do: 'go', on: 'tonnen', from: 5.4, by: 13.2 }, { do: 'look', what: 'Mila at the window', at: [4.1, 4.6, -10.8], tol: 0.36, from: 14.4, to: 18.4, need: 1.6 }, { do: 'stay', on: 'tonnen', to: 20.5 }], end: 21.5, lane: [4.4, 8.2, -7, -3.6], laneWho: 'Frau Lohmann and Herr Krahl',
    air: 'You take the rubbish down, hear something terrible, and look up. The whole country looks up with you. The bag stays closed, which wardrobe is proud of.' },
  { id: 'post', n: 'Neighbour at the letterboxes', de: 'NACHBAR (BRIEFKÄSTEN)', set: 'HINTERHOF', plays: 'March, evening', coat: 'jacke', prop: 'a bunch of keys', people: ['mila', 'falk'], lens: [9.4, 1.55, 1.1], start: { mila: [4.6, -6.4, 0.6], falk: [11.8, -2.2, 2.6] },
    brief: ['You come home. Start at the gate on the right. When Mila says “He must not see this”, you go to the letterboxes, stop on the cross and look at your letterbox. Only at the letterbox.', 'The landlord walks past behind your back. You notice nothing. When he says “Good evening”, you go on to the staircase.'],
    lines: [[1, 'mila', 'It is his handwriting. He must not see this.'], [9.5, 'falk', 'Is somebody there?', [9.6, -6.2]], [14, 'mila', 'Only me. And the post.'], [17.6, 'falk', 'Good evening.', [3.6, -4]], [22, 'mila', 'He knows it.']],
    steps: [{ do: 'stay', on: 'tor', to: 3.4 }, { do: 'go', on: 'briefe', from: 3.4, by: 10.4 }, { do: 'look', what: 'your letterbox', at: [7.2, 1.45, -11], tol: 0.62, from: 10.8, to: 17.4, need: 4.4 }, { do: 'stay', on: 'briefe', to: 18.2 }, { do: 'go', on: 'treppe', from: 18.2, by: 25 }], end: 26,
    air: 'One sees you from behind, for a long time. A viewer from Bautzen writes that this is how her brother stands. She has not seen him for a while, and she is going to ring him.' },
  { id: 'satz', n: 'Customer with a line', de: 'KUNDE MIT SATZ (BÄCKEREI)', set: 'BÄCKEREI', plays: 'December, the last day before the holidays', coat: 'mantel', prop: 'a shopping bag', people: ['rosi', 'falk'], lens: [-6.9, 1.55, 0.2], start: { rosi: [-7.4, -8, 0], falk: [-2.6, -4.6, -1.6] }, speak: 'Two rolls. And your cellar is open.',
    brief: ['“You have a line,” says Tilo, and looks at you as if he was handing you a baby. “It is: Two rolls. And your cellar is open.”', 'Walk to the counter when Rosi says “Next, please”. When she asks “And for you?”, you say it. Then you stay where you are and watch what you have done.'],
    lines: [[1, 'rosi', 'No, the stollen is finished. — Next, please!'], [9.6, 'rosi', 'And for you?'], [15.5, 'falk', 'What did you say?', [-4.4, -5.6]], [19, 'rosi', 'He said two rolls, Herr Doktor.'], [22.5, 'falk', 'After that.']],
    steps: [{ do: 'stay', on: 'ladentuer', to: 3.4 }, { do: 'go', on: 'tresen', from: 3.4, by: 9.4 }, { do: 'say', from: 10.8, by: 14.6 }, { do: 'stay', on: 'tresen', to: 24 }], end: 25, lane: [-5.6, -2.2, -6.6, -4], laneWho: 'Herr Krahl',
    air: 'Eight words. Then the music comes in, on your face, and the episode ends. In the shop the next morning somebody says: “Two rolls?” and winks.' },
];
/** Today's part: the same for everybody. Whoever has been in all four gets a line, once a week. */
export const partOf = (day, S = {}) => (Object.keys(S.air || {}).length >= 4 && day % 5 === 2 ? PARTS[4] : PARTS[(day * 3 + Math.floor(day / 5)) % 4]);
export const PAY = p => (p.id === 'satz' ? 14500 : 6200);

const FAULT = {
  early: ['“Stop! You were quicker than the cue. We were still in the sentence before.”', '“Aus! I like that you want to go. Not yet.”'], late: ['“Aus! Where were you? The whole scene stood there and looked at an empty cross.”', '“Too late on the mark. The focus puller was there, and you were not.”'], fast: ['“Aus. That was a train to catch. Think of nothing. Think of potatoes.”'],
  lens: ['“You looked at us!” says the director. “Two million people in their kitchens have just felt caught.”', '“Not into the camera. The camera is a wall. An expensive one.”'], lane: ['“You walked through WHO.” Somebody laughs very quietly. It is WHO.', '“That was somebody else’s way. Take the wide one, please.”'], off: ['“You drifted off your cross. It happens. The body wants to go home.”'],
  look: ['“Everybody saw it except you. You have to look: WHAT.”', '“Your eyes, please. WHAT. That is the whole part.”'], mute: ['Silence. Frau Lohmann waits, kindly, and then she cannot help it and laughs. “The line, dear.”'], word: ['“You said it before she asked. In life that is rude. Here it costs eleven seconds.”'],
};
/** The referee. start(), then step(dt, x, z, yaw, pitch) every frame → null | { ok } | { fault, text }; say() when the button is pressed. */
export class Take {
  constructor(part, n = 1) { this.p = part; this.n = n; this.t = 0; this.i = 0; this.seen = 0; this.stare = 0; this.off = 0; this.said = false; this.gone = null; this.over = null; }
  get step0() { return this.p.steps[this.i]; }
  fail(k, w = {}) { const L = FAULT[k], s = L[(this.n - 1) % L.length].replaceAll('WHO', w.who || 'the scene').replaceAll('WHAT', w.what || ''); return (this.over = { fault: k, text: s }); }
  at(m, x, z, r) { return Math.hypot(M[m][0] - x, M[m][1] - z) < r; }
  /** The little text low in the picture: what you have to do now. */
  get hint() { const s = this.step0; if (!s) return ''; return s.do === 'stay' ? 'Wait on your cross' : s.do === 'go' ? (this.t < s.from ? 'Wait for the cue' : 'Now. Walk') : s.do === 'look' ? (this.t < s.from ? 'Stay' : `Look: ${s.what}`) : this.t < s.from ? 'Wait until she asks' : 'Your line'; }
  get canSay() { return this.step0?.do === 'say' && !this.said; }
  say() { const s = this.step0; if (!this.canSay) return null; if (this.t < s.from) return this.fail('word'); this.said = true; this.i++; return null; }
  step(dt, x, z, yaw, pitch = 0, h = 1.62) {
    if (this.over) return this.over; this.t += dt; const { p, t } = this, away = (q, tol) => { const dx = q[0] - x, dy = q[1] - h, dz = q[2] - z, L = Math.hypot(dx, dy, dz) || 1, c = Math.cos(pitch), f = [-Math.sin(yaw) * c, Math.sin(pitch), -Math.cos(yaw) * c]; return Math.acos(clamp((f[0] * dx + f[1] * dy + f[2] * dz) / L, -1, 1)) < tol; };
    if (t > 0.8) { this.stare = away(p.lens, 0.13) ? this.stare + dt : Math.max(0, this.stare - dt * 0.5); if (this.stare > 0.75) return this.fail('lens'); }
    if (p.lane && x > p.lane[0] && x < p.lane[1] && z > p.lane[2] && z < p.lane[3]) return this.fail('lane', { who: p.laneWho });
    const s = this.step0; if (s) {
      if (s.do === 'stay') { if (!this.at(s.on, x, z, 1.05)) { this.off += dt; if (this.off > 0.35) return this.fail(p.steps[this.i + 1]?.do === 'go' ? 'early' : 'off'); } else this.off = 0; if (t >= s.to) { this.i++; this.off = 0; } }
      else if (s.do === 'go') { if (this.gone === null && !this.at(p.steps[this.i - 1].on, x, z, 1.05)) this.gone = t; if (this.at(s.on, x, z, 0.62)) { if (s.least && t - Math.max(s.from, this.gone ?? s.from) < s.least) return this.fail('fast'); this.gone = null; this.i++; } else if (t > s.by) return this.fail('late'); }
      else if (s.do === 'look') { const m = [...p.steps.slice(0, this.i)].reverse().find(q => q.on); if (!this.at(m.on, x, z, 1.3)) return this.fail('off'); if (t > s.from && away(s.at, s.tol)) this.seen += dt; if (t >= s.to) { if (this.seen < s.need) return this.fail('look', { what: s.what }); this.i++; this.seen = 0; } }
      else if (s.do === 'say' && t > s.by) return this.fail('mute');
    }
    if (t >= p.end) return (this.over = { ok: true }); return null;
  }
}
/** What Hanne Voss says when it is in the can. */
export const GOOD = ['“Gestorben!” she calls. In this trade that is the best word of the day: this take is alive and nobody has to do it again.', '“Danke, gestorben! And you there with the bag: that was very normal. You have no idea how rare that is.”', '“Aus. Danke. That is it.” Somebody switches off a lamp and the November turns back into a hall.'];
/** While you wait: [headline, text]. */
export const WAITING = [
  ['Herr Döring', '“I have been an extra since 1984,” he says. “I have been a dead man eleven times. For that you get a supplement, because the floor is cold.”'], ['Herr Döring', '“Never sit in your costume with your legs crossed. Creases. Frau Sikorski can hear creases.”'],
  ['A woman with a crossword', '“Actor, five letters.” The whole room thinks about it. Nobody suggests anything, out of politeness.'], ['A student', 'Learns for an examination in theoretical chemistry. He plays Policeman 3. He has been reading the same page since the cap was put on him.'],
  ['The loudspeaker', '“Studio K, we are turning the light.” Everybody gets up. Everybody sits down again. It means forty minutes.'], ['Murat, props', 'Comes in with a tray of rolls. “These are for eating. The ones over there are varnished. Last week somebody noticed too late.”'],
  ['Herr Döring', '“From December 1952 they sent television out of Adlershof. In the beginning there were so few sets that you could have invited everybody over.”'], ['Two ladies in aprons', 'Have been neighbours in the series for nine years. In real life they live in Marzahn and Spandau and have never been to each other’s homes. “It would be strange,” they say.'],
  ['The window', 'Outside, two people carry a staircase past. It has a third floor and no second.'], ['Herr Döring', 'Shows you a photograph: a street with a tram, everybody in hats. “That was the car park here. The hats were real.”'],
  ['Benno Krahl', 'The most hated landlord on television holds the door for a girl with a trolley, carries her cables, and asks whether her mother is better.'], ['The kettle', 'Has a label: Property of the production. Below it, in another hand: So are we.'],
];
/** The papers of a shooting day, for the wall. */
export const sheet = (day, p) => [['11.30', 'Einrichten Licht'], ['12.00', `Komparsen: ${p.de}`], ['12.30', 'Kostüm, Maske'], ['13.30', `Bild ${1 + day % 6}/${10 + day % 9} · ${p.set}`], ['15.45', 'Umbau'], ['18.00', 'Drehschluss (glauben wir)']];
