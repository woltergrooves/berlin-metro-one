// Berlin Life — rides: people you only meet on a train, tram or bus. How they get on and off: src/street/OnTheWay.js. Same rules as encounters.js, plus:
//   on 'u' U-Bahn, 'l' S-Bahn, 't' tram, 'b' bus · when(save, E, { next: stops still to come, jam: how full the streets are 0 … 1 })
//   stays: does not get off at the next stop · c.data.next: the stops still to come, c.data.line: the line
//   reg: somebody with a name who remembers you (m.k.part = how far the story is), once a day
// One balloon is at most 35 words. Never c.time() in here: on a ride the clock belongs to the timetable.
import { pick, chance, span } from '../state/Chance.js';
import { clock } from '../state/Clock.js';
import { RIDE } from './coup.js';
const euro = c => `€${(c / 100).toFixed(2)}`, game = () => globalThis.__berlinMetroGame, finds = () => globalThis.BerlinFinds;
const once = (c, m, part) => { m.k.part = part; m.bond++; };
/** A rumour is always true: it leads to something you have not found yet. */
const rumour = (id, kind, cast, call, text, found) => ({ id, w: 0.9, again: 3, cast, call, label: 'Listen in', when: () => !!finds()?.hint(kind),
  async talk(c) { const h = finds()?.hint(kind); if (!h) return void await c.ask('They have stopped talking and look out of the window.'); const a = await c.ask(text, ['Sorry, where is that?', 'Look out of the window as well']); if (a) return; await c.ask(found(h.name)); c.go(h.x, h.z, h.name); } });

export const RIDES = [
  // ── Music ──
  { id: 'ride-blues', w: 1.2, on: 'ul', hours: [9, 24], again: 1, music: 'blues', cast: [{ k: 'm_club', seed: 2201, pose: 'play', hold: 'guitar', name: 'The man with the guitar' }], call: ['Schönen guten Tag, die Herrschaften!', 'One song, two stops, no refunds!'], label: '🎵 Listen',
    async talk(c) {
      const a = await c.ask('“This is the ‘Doors Are Closing Blues’. It ends where the train stops.”', ['€1 for the hat', '€2 if you play a waltz', 'Just listen']);
      if (a === 2) { await c.wait(6); await c.ask('“Listening is also a job. Badly paid, like mine.”'); return c.rep(1); }
      if (!c.pay(a ? 200 : 100, 'the musician')) return void await c.ask('“Empty pockets? Then we are colleagues.”');
      if (a) { c.sound().play('waltz'); await c.wait(8); await c.ask('“A waltz, on this line, at this hour. My teacher in Lviv would cry. I do not know from what.”'); } else await c.ask('“Danke! That was the chorus, by the way.”'); c.rep(a ? 2 : 1);
    } },
  { id: 'ride-geige', w: 1, on: 'ult', hours: [8, 22], again: 2, music: 'violin', when: s => !s.flags.geige, cast: [{ k: 'f_long', seed: 2202, pose: 'violin', hold: 'violin', name: 'Mira' }], call: 'Sorry. I have to practise somewhere.', label: '🎻 Listen',
    async talk(c) {
      const a = await c.ask('“Audition on Thursday. My flatmate says one more prelude and she moves out. Honestly: was that good?”', ['The beginning, yes', 'Very good', 'You are rushing it']); c.flag('geige', c.day); c.flag('geigeSaid', a);
      await c.ask(a === 1 ? '“That is kind. It is also what my mother says.”' : a === 0 ? '“The beginning. Everybody likes the beginning.” She writes something on the sheet.' : '“… Yes. I am. Because I am afraid of bar twenty.” She plays bar twenty.'); c.rep(1);
    } },
  { id: 'ride-geige-2', w: 3, on: 'ult', hours: [8, 23], when: s => s.flags.geige > 0 && !s.flags.geigeEnd && clock.dayNumber > s.flags.geige + 2, cast: [{ k: 'f_long', seed: 2202, hold: 'violin', name: 'Mira' }], call: 'You! From the train!', label: 'Mira!',
    async talk(c) {
      c.flag('geigeEnd', true); const honest = c.is('geigeSaid') === 2; await c.ask(honest ? '“Bar twenty. I counted, like you said. Third desk, second violins, from February. I will be able to pay rent!”' : '“They stopped me in bar twenty. Everybody had told me it was good.” She is not angry. “Next audition is in May.”', [honest ? 'Third desk is wonderful' : 'I should have told you']);
      if (honest) { await c.ask('“My flatmate cried. From relief, I think.”'); c.rep(4, 'An honest ear'); } else { await c.ask('“Next time, tell me the truth. On a train nobody can walk out.”'); c.rep(1); }
    } },
  // ── Faces that come back ──
  { id: 'ride-nesrin', reg: true, on: 'ul', hours: [5.5, 9.5], again: 1, w: 1.6, k: 'f_sweater', seed: 2210, name: 'Nesrin', stranger: 'The woman who does not get off', call: 'This is not my stop. None of them is.', hello: m => (m.k.part > 3 ? 'Have you had breakfast?' : 'Ah. The early one.'),
    async talk(c, m) {
      const p = m.k.part || 0;
      if (p === 0) { c.told(); await c.ask('“Nesrin. Night shift, children\'s ward. I ride to the last stop and back again. At home there is a neighbour with a drill.”', ['Which neighbour?', 'Sleep well, then']); await c.ask('“Second floor, left. Two years now. Nobody needs that many holes.”'); once(c, m, 1); }
      else if (p === 1) { const a = await c.ask('“I have started to think he is looking for something. In the wall.”', ['Ring his bell', 'Buy earplugs']); m.k.bell = a === 0; await c.ask(a ? '“I have earplugs. I can hear him through them, only sadder.”' : '“With what words? ‘Good morning, what have you lost?’” She thinks about it for a whole station.'); once(c, m, 2); }
      else if (p === 2) { await c.ask(m.k.bell ? '“I rang. I really asked him what he had lost. He said: my wife, in March. It is so quiet in there that he drills.”' : '“He rang MY bell. To ask if the noise bothers me. In March his wife left. It is too quiet, so he drills.”', ['What did you say?', 'And now?']); await c.ask('“That I am home at eight. And that I drink tea.”'); once(c, m, 3); }
      else if (p === 3) { await c.ask('“He has stopped drilling. Now he bakes. Very early and very badly.” She takes a parcel out of her bag. “Please. I cannot tell him. You have a kind face.”', ['Give it here']); c.give('kuchen'); c.note('🍰 In your bag'); c.rep(2); once(c, m, 4); }
      else await c.ask(pick(['“I could get off now, you know. It is quiet at home. But I have got used to all of you.”', '“He asked whether I like shelves. He has a lot of holes left over.”', '“A small boy went home last night. He gave me his second-best dinosaur.”']));
    } },
  { id: 'ride-kasimir', reg: true, on: 'ul', hours: [11, 21], again: 1, w: 1.6, k: 'm_old', seed: 2211, name: 'Kasimir', stranger: 'The man with the pocket chess set', call: 'Sssh. He is thinking.', hello: m => (m.k.part > 4 ? 'We are three now.' : 'Good, a witness.'),
    async talk(c, m) {
      const p = m.k.part || 0;
      if (p === 0) { c.told(); await c.ask('“The gentleman at the other end of the carriage. We have been playing since March. One move a day. We have never said a word.”', ['How does that work?', 'Who is winning?']); await c.ask('“I hold up fingers, he holds up fingers. His name? No idea. That would be rather personal.”'); once(c, m, 1); }
      else if (p === 1) { m.k.move = await c.ask('“Today I cannot decide. You are neutral. The knight jumps in, or the queen goes home?”', ['The knight jumps in', 'The queen goes home']); await c.ask('He holds up three fingers, then five. At the other end somebody takes off his glasses and cleans them for a long time.'); once(c, m, 2); }
      else if (p === 2) { await c.ask(m.k.move ? '“The queen at home. Solid. Boring. He yawned at me, with his hand in front of it. We are friends, I think.”' : '“Your knight! He looked at it for four stations and missed his own. I have never been so proud of a horse.”', ['Say something to him', 'Next move?']); await c.ask('“Say something? After all this time? One does not simply begin.”'); once(c, m, 3); }
      else if (p === 3) { await c.ask('“He has not been here for eleven days.” The board is on his knees, set up. “I hold up the fingers anyway. People think I am counting.”', ['He will come back', 'Ask the driver']); once(c, m, 4); }
      else if (p === 4) { await c.ask('“A postcard! ‘To the gentleman with the chessboard, on the train.’ The BVG delivered it. He has a new hip, and he moves his bishop.”'); await c.ask('“His name is Horst. Horst! I have been losing to a Horst.”'); c.rep(3, 'You were there from the start'); once(c, m, 5); }
      else await c.ask(pick(['“Horst is back, with a stick. He uses it to point at my mistakes.”', '“We tried talking. It was nice. We have gone back to fingers.”', '“A girl from the back row told me I was mate in four. She was right. Now she sits with us.”']));
    } },
  { id: 'ride-tilda', reg: true, on: 'ul', hours: [6, 20], again: 1, w: 1.5, k: 'f_stripe', seed: 2212, name: 'Tilda', stranger: 'The woman with the flash cards', call: 'Don\'t tell me the next stop!', hello: m => ((m.k.right || 0) >= 5 ? 'Zurückbleiben, bitte!' : 'Quiz time!'), when: (s, E, o) => o.next.length > 3,
    async talk(c, m) {
      const N = c.data.next; if (c.first) { c.told(); await c.ask('“Tilda. I want to drive one of these. First I have to know every line by heart, both ways, in my sleep. You check me, all right?”', ['Go ahead']); }
      if ((m.k.right || 0) >= 5) return void await c.ask(pick(['“I passed! I start on the U55. Yes, I know it no longer exists. That is my trainer\'s joke.”', '“First week in the cab. You see the tunnel from the front and think: this is all mine until ten past two.”', '“Somebody waved at me from the platform today. I waved back. That is against the rules. Probably.”']));
      const ok = chance('stations', N[0], span(60)) < 0.5, says = ok ? N[2] : N[3], a = await c.ask(`“After ${N[0]} comes ${N[1]}, and after ${N[1]} comes … ${says}!”`, ['Correct!', `No, ${ok ? `that is ${N[3]}` : 'you skipped one'}`]);
      if ((a === 0) === ok) { m.k.right = (m.k.right || 0) + 1; await c.ask(ok ? '“Ha! In my sleep.”' : `“${N[2]}! Of course. I always forget it, and it has never done anything to me.”`); if (m.k.right === 5) { await c.ask('“That was the last card. Exam tomorrow. Here, for the lessons.”'); c.earn(1500, '🎓 Private tuition'); c.rep(3, 'Somebody passed because of you'); } else c.rep(1); }
      else { await c.ask(`She looks at the plan above the door. “It is ${N[2]}. You are guessing too! Good. Then I am not the only one.”`); }
    } },
  { id: 'ride-gerda', on: 't', hours: [5.5, 10], again: 2, w: 2.5, when: s => (s.people.gerda?.k?.part || 0) > 3, cast: [{ k: 'f_office', seed: 1963, name: 'Gerda' }], call: 'He brakes too late. Did you feel that?', label: 'Talk to Gerda',
    async talk(c) { const a = await c.ask('“As a passenger! With a yearly ticket. I still press the pedal at every light. My right leg does not know yet.”', ['Do you miss it?', 'Tell the driver']); await c.ask(a ? '“I did. He said, ‘Are you Gerda? THE Gerda?’ Since then he brakes even later.”' : '“The bell. Nobody lets you ring a bell when you are retired.”'); } },
  // ── Rumours ──
  rumour('ride-rumour-yard', 'yard', [{ k: 'f_office', seed: 2221, name: 'Woman with a laptop', face: 0.6 }, { k: 'm_shirt', seed: 2222, name: 'Her colleague' }], 'Behind a gate? In that street?', '“You go through the gate as if you lived there, and then it is suddenly quiet. I have worked opposite for six years and I never knew.”', n => `“You heard that? … ${n}. But walk in as if it were nothing. If you look surprised, somebody asks who you are.”`),
  rumour('ride-rumour-wall', 'graffiti', [{ k: 'm_hoodie', seed: 2223, name: 'Paint on his sleeves' }, { k: 'f_club', seed: 2224, name: 'Paint on hers' }], 'It\'s still there. Nobody has painted over it.', '“Three metres high, in one night, and not one photo of it online. That is the good thing about it.”', n => `They look at each other. “${n}. You did not get that from us. We were never on this train.”`),
  rumour('ride-rumour-photo', 'photo', [{ k: 'f_old', seed: 2225, name: 'Lady with a hat' }, { k: 'm_old', seed: 2226, name: 'Her husband' }], 'You dropped it, Manfred. Not me.', '“An old photo, from my grandmother\'s album. It must have slipped out of his coat when we were walking. He says the wind. There was no wind.”', n => `“${n}, that is what it shows. If you find it, keep it. In our house it would only go back into a drawer.”`),
  { id: 'ride-clink', w: 6, on: 'ultb', again: 9, when: () => !!globalThis.BerlinStory?.coup?.clinks, cast: [{ k: 'f_old', seed: 9805, name: 'Lady with a dog' }], call: RIDE.call, label: 'Me?',
    async talk(c) { await c.ask(RIDE.r[await c.ask(...RIDE.t)]); c.rep(1); } },
  { id: 'ride-stau', w: 1.6, on: 'ultb', again: 3, when: (s, E, o) => o.jam > 0.55, cast: [{ k: 'm_suit', seed: 2227, name: 'Man with a car key' }], call: 'Fifty minutes! For six kilometres!', label: 'By car?',
    async talk(c) { const a = await c.ask('“Yesterday I was overtaken by a man with a pram. Twice. The big streets inside the Ring are a car park until ten, and again from four.”', ['So now you take the train', 'Where is the car?']); await c.ask(a ? '“Where I left it. On the bridge. I am joking. Half.”' : '“Since this morning. I have already read half a book. I did not know I still could.”'); } },
  { id: 'ride-inspectors', w: 0.7, on: 'ulb', hours: [7, 22], again: 4, cast: [{ k: 'f_club', seed: 2228, phone: true, name: 'Woman with headphones' }], call: 'Two of them. Last carriage. Bum bag.', label: 'Inspectors?',
    async talk(c) { const abo = !!game()?.metroEconomy?.abo, a = await c.ask('“They get on at the front and work their way back. You have a ticket, don\'t you?”', [abo ? 'I have the Abo' : 'Of course', 'Thanks for the tip']); c.flag('warned', c.day); await c.ask(a ? '“Pass it on.”' : abo ? '“An Abo. Look at you. A person with a life.”' : '“Everybody says ‘of course’. In that exact voice.”'); } },
  // ── Small jobs ──
  { id: 'ride-courier', w: 1.4, on: 'ultb', hours: [8, 21], again: 1, when: () => !!game()?.kurier && !game().kurier.active() && !!game().kurier.offer(), cast: [{ k: 'm_parka', seed: 2230, name: 'Courier' }], call: 'You are going the right way. I am not.', label: '📦 A parcel?',
    async talk(c) { const o = game().kurier.offer(), a = await c.ask(`“One parcel too many. ${o.to}, ${o.note}. ${euro(o.basePay)} and whatever they tip. It fits under your arm.”`, ['Give it to me', 'Not today']); if (a) return void await c.ask('“Then I will ride past it for the third time.”'); if (game().kurier.takeOver(c.data.next[0])) await c.ask('“You are saving my evening. And do not shake it. I did, and now I am worried.”'); } },
  { id: 'ride-flowers', w: 1.1, on: 'ultb', hours: [9, 18], again: 4, cast: [{ k: 'f_old', seed: 2231, name: 'Frau Albrecht' }], call: 'Young person! Do you have good knees?', label: 'Good knees?',
    async talk(c) {
      const L = c.nearest('far').slice(2, 9), q = L.length ? L[chance('conductor', 'where', span(60)) * L.length | 0][1] : null; if (!q) return void await c.ask('“I only wanted to know. Mine are from 1941.”');
      const a = await c.ask(`“These flowers are for my sister. She is waiting at ${q.n}, upstairs, and the lift is broken again. I can do down. I cannot do up.”`, ['I will bring them to her', 'I have to go on']); if (a) return void await c.ask('“Then I will call her. She will say it is typical. She does not even mean the lift.”');
      c.give('blumen'); c.note(`💐 For the sister at ${q.n}`); c.go(q.x, q.z, q.n); c.later({ s: 'ride-sister', in: 0, days: 1, x: q.x, z: q.z }); await c.ask('“She has a green coat and an opinion. You cannot miss her.”');
    } },
  { id: 'ride-sleeper', w: 1.2, on: 'ul', hours: [6, 25], again: 3, stays: true, when: (s, E, o) => o.next.length > 4, cast: [{ k: 'm_suit', seed: 2232, name: 'Tired man' }], call: 'Excuse me. Are you awake?', label: (d, E) => (!d.stop ? 'More or less' : d.next[0] === d.stop ? '⏰ Wake him up' : 'Let him sleep'),
    async talk(c) {
      const d = c.data; if (!d.stop) { const s = d.next[2], a = await c.ask(`“Fourteen hours of stocktaking. If I close my eyes I wake up at the terminus. Will you wake me just before ${s}? Five euros.”`, ['Sleep. I will watch', 'I get off before that']); if (a) return void await c.ask('“Then I will stand. Standing people sleep more quietly.”'); d.stop = s; c.stay(); return void await c.ask('He is asleep before you can ask his name.'); }
      if (d.next[0] !== d.stop) { c.stay(); return void await c.ask('He snores in time with the rails.'); }
      await c.ask(`“What? The yoghurts are … oh. ${d.stop}? Already?” He looks at you as if you had saved a ship.`); c.earn(500, '⏰ Woken on time'); c.rep(2, 'Somebody you can rely on');
    }, missed: d => d.stop && !d.next.includes(d.stop) },
  { id: 'ride-plant', w: 0.9, on: 'ultb', hours: [10, 21], again: 5, cast: [{ k: 'm_shirt', seed: 2233, name: 'Man with too much luggage' }], call: 'Could you hold my hand? No. My plant.', label: '🪴 Hold the plant',
    async talk(c) { await c.ask('“Moving house, by train. Day three. This is Margot. She does not like draughts, and she does not like me.”', ['Hello, Margot']); await c.wait(7); const a = await c.ask('“Look at that. She has opened a leaf. For you! Four years I have been living with her.”', ['She needs more light', 'Talk to her more']); await c.ask(a ? '“I do. I think that is the problem.”' : '“That is exactly what my last girlfriend said about me.”'); c.earn(300, '🪴 Plant sitter'); c.rep(1); } },
  // ── Just people ──
  { id: 'ride-tourists', w: 1.3, on: 'ult', hours: [9, 23], again: 1, when: (s, E, o) => o.next.length > 3, cast: [{ k: 'f_long', seed: 2240, name: 'Tourist' }, { k: 'm_shirt', seed: 2241, name: 'Her brother' }], call: 'Sorry, does this go to the centre?', label: 'Where do you want to go?',
    async talk(c) {
      const N = c.data.next, here = chance('right-train', String(N[0]), span(60)) < 0.5, all = c.nearest().map(q => q[1].n).filter(n => !N.some(k => k.includes(n) || n.includes(k))), want = here || !all.length ? N[2] : all[Math.min(all.length - 1, 12)], yes = N.includes(want), a = await c.ask(`“We want to go to ${want}. Are we on the right train?”`, ['Yes, stay on', 'No, get off and change']);
      if ((a === 0) === yes) { await c.ask(yes ? '“See? I told you.” Her brother folds up a map that is bigger than he is.' : '“See? I TOLD you.” They have clearly been having this conversation since the airport.'); c.rep(2, 'You know your way around'); } else { await c.ask('They look at the plan above the door, then at you, then at the plan. “We will ask somebody else. Thank you.”'); c.rep(-1); }
    } },
  { id: 'ride-poet', w: 0.9, on: 'ult', hours: [12, 24], again: 3, cast: [{ k: 'f_club', seed: 2242, name: 'Poems, one euro' }], call: 'A poem? One euro, any subject.', label: 'A poem',
    async talk(c) {
      const a = await c.ask('“You name the subject, I have until the next stop. Bad ones are free, but nobody has ever admitted it.”', ['The weather', 'My flat', 'You']); if (!c.pay(100, 'a poem')) return void await c.ask('“No euro? Then here is a short one. ‘Oh.’”');
      await c.wait(4); await c.ask(['“The sky was grey. / I asked it why. / It said: I live here. / So do I.”', '“Four walls, one chair, / a tap that sings. / I pay for the walls. / It keeps the other things.”', '“She sells you words / between two doors. / The first is hers. / The last is yours.”'][a], ['That was worth it', 'That one is free']); c.rep(1);
    } },
  { id: 'ride-cousin', w: 1, on: 'ultb', hours: [18, 26], again: 4, when: () => !!game()?.metroEconomy?.abo, cast: [{ k: 'm_hoodie', seed: 2243, name: 'Your cousin' }], call: 'You look like a person with an Abo.', label: 'And?',
    async talk(c) { const a = await c.ask('“If they come: I am your cousin. From Bielefeld. We are close, but we do not talk about it.”', ['Cousin! How is Aunt Hilde?', 'Buy a ticket']); if (a) { await c.ask('“Family,” he says to the window. “You cannot choose them.”'); return; } await c.ask('“Hilde is well. The dog is not.” He is much too good at this.'); c.rep(2, 'Family is family'); } },
];

/** What a ride leads to, up in the street (Encounters.js, QUEUED). */
export const QUEUED_RIDES = {
  'ride-sister': { cast: [{ k: 'f_old', seed: 2234, at: [0, 0], name: 'The sister' }], label: '💐 Hand over the flowers', call: 'Are those for me? Of course they are.',
    async talk(c) { c.arrived(); if (!c.take('blumen')) { await c.ask('“And the flowers? Eaten?” She sighs. “Typical. She always finds one like you.”'); return c.rep(-2); } const a = await c.ask('“Carnations. She knows I cannot stand carnations. Sixty years, every birthday.” She holds them very tightly.', ['Happy birthday', 'Shall I take them back?']); await c.ask(a ? '“Do not you dare.”' : '“Thank you, child. Here, for your knees.”'); c.earn(1200, '💐 Delivered with good knees'); c.rep(3, 'Two sisters, one lift'); c.leave(); } },
};
