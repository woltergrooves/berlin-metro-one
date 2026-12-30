// Berlin Life — data/jobs: every kind of work, for the app Work on the phone (phone/WorkPage.js). What it pays, how often and the steps are WORK in economy.js; here only words, places and hours (state/Hours.js).
//   n name · icon · what you do · how you begin · at [x, z] or the name of a station · open windows (0 = always, left out = nothing to say) · app = the app that does it · story = only in a life that began on the train
import { CAREERS } from './careers.js';
export const HOURS = { praxis: [[1, 12, 63, 16, 36]], gym: [[1, 12, 127, 12, 48]], vhs: [[1, 12, 127, 18, 42]], uni: [[1, 12, 127, 16, 40]], shelter: [[1, 12, 127, 20, 36]], lotse: [[1, 12, 31, 20, 40], [1, 12, 32, 24, 36]], daumen: [[1, 12, 22, 30, 42], [1, 12, 32, 24, 36]] };
const NIGHT = [[1, 12, 120, 44, 62]];
export const JOBS = {
  parcel: { n: 'Parcels for Miro', icon: '📦', what: 'You carry, the train does the rest. Against the clock.', how: 'The boxes next to the Späti at Alexanderplatz', at: 'Alexanderplatz', open: 0 },
  food: { n: 'Food courier', icon: '🥡', what: 'Fetch it hot, bring it warm. Later more than one door on a round.', how: 'The cargo bike outside every station', open: 0 },
  taxi: { n: 'Somebody who waves', icon: '👋', what: 'Somebody stands at the kerb with an arm in the air.', how: 'Drive any car and stop next to them', open: 0 },
  kutsche: { n: 'Driver for Kutsche', icon: '🚖', what: 'Rides by app, and stars for it. A good car gets better ones.', how: 'Switch yourself on in the app Kutsche', app: 'kutsche', open: 0 },
  yildiz: { n: 'Späti Yıldız', icon: '🏪', what: 'Change, deposits, and looking whether somebody is really sixteen.', how: 'Talk to Necla', at: [617, 2184], open: [[1, 12, 127, 14, 46]], late: [[1, 12, 127, 14, 60]] },
  market: { n: 'Ulla’s market stall', icon: '🥕', what: 'Weigh it, wrap it, give the right change.', how: 'Talk to Ulla at Kollwitzplatz', at: [701, -1882], open: [[1, 12, 8, 24, 32], [1, 12, 32, 20, 28]] },
  door: { n: 'At the red door', icon: '🚪', what: 'You say no to an evening, never to a person.', how: 'Be somebody Wanda has seen before: two nights inside will do', at: [2356, 948], open: NIGHT },
  dj: { n: 'Dj', icon: '🎚️', what: 'Three crates of records and a room that wants to be held.', how: 'Ask Fee inside, and carry the crates first', at: [2356, 948], open: NIGHT },
  extra: { n: 'Extra on television', icon: '🎬', what: 'Costume, waiting, eleven seconds of you.', how: 'Report at Studio K in Adlershof', at: [8988, 10114], open: [[1, 12, 31, 24, 30]] },
  fundbuero: { n: 'Lost property office', icon: '☂️', what: 'People tell you what it meant to them. The label says what it is.', how: 'Talk to Frau Petersen', at: [2990, 1749], open: [[1, 12, 27, 18, 34]] },
  bvg: { n: 'U-Bahn driver', icon: '🚇', what: 'First the platform, then Jolanda beside you, then alone.', how: 'Talk to Jolanda Ruppert in the Fundbüro', at: [2990, 1749], open: [[1, 12, 27, 18, 34]] },
  bar: { n: 'Behind the bar', icon: '🍺', what: 'They say it once. You remember it, pour it and bring it.', how: 'Talk to Irmi in the Nachttarif, Manteuffelstraße', at: [1027, 2519], open: [[1, 12, 79, 36, 52], [1, 12, 48, 36, 56]] },
  promoter: { n: 'Promoter', icon: '🎟️', what: 'Who plays, where, for how much. Then the posters, then the evening.', how: 'Talk to Zora Vielhaber in the Nachttarif', at: [1027, 2519], open: [[1, 12, 79, 36, 52], [1, 12, 48, 36, 56]] },
  paper: { n: 'A story for the Seitenflügel', icon: '🗞️', what: 'Two people who were there, a picture, and a page that is true.', how: 'Listen to people you know. Then go to the yard near Ackerstraße', at: [-707.5, -1176.1], open: [[1, 12, 31, 20, 38], [1, 12, 32, 22, 30]] },
  tarek: { n: 'Painting for Tarek', icon: '🎨', what: 'Rebellion by the square metre, for the lobby.', how: 'He sprays in Heidestraße before noon. Get to know him first', at: [-2703.3, -1569.2], open: [[1, 12, 14, 14, 26]] },
  nightbox: { n: 'Night box for Deniz', icon: '🌙', what: 'One box, one address, no questions.', how: 'Talk to Deniz at Kottbusser Tor', at: 'Kottbusser Tor', open: [[1, 12, 127, 40, 60]] },
  desk: { n: 'Addresses at home', icon: '✉️', what: 'You type them, they get post.', how: 'A desk in a home of yours', open: 0 },
  gig: { n: 'A hand for an evening', icon: '🤲', what: 'Döner at four in the morning, sausages on Alex, a night behind a hotel desk. Whoever comes past is needed.', how: 'Nobody advertises it. Look for people who have too few hands', open: 0 },
  praxis: { n: 'At the desk of the practice', icon: '🩺', what: 'Everybody who came in ill goes out again.', how: 'Talk to them in Dr. Behm’s practice, Torstraße', at: [293, -949], open: HOURS.praxis },
  coach: { n: 'Trainer in the gym', icon: '🏋️', what: 'You lift nothing and ache all over.', how: 'Talk to Kalle, Raabestraße', at: [993, -1367], open: HOURS.gym },
  keeper: { n: 'Looking after the animals', icon: '🐾', what: 'Dog, cat, one goose.', how: 'Talk to Frau Wendt in the Tierheim', at: [9509, -5381], open: HOURS.shelter },
  teach: { n: 'Teaching in the evening', icon: '🎓', what: 'The history class has no teacher.', how: 'Ask in the Volkshochschule, Gipsstraße', at: [-462, -800], open: HOURS.vhs },
  ...Object.fromEntries(Object.entries(CAREERS).map(([id, C]) => [id, { n: C.n.split(',')[0], icon: { club: '🧥', kitchen: '🍳', service: '🍽️', hotel: '🛎️', backstage: '🎭', trade: '🔨', crafts: '🖌️', music: '🎧' }[id], what: C.steps[0].what, how: `Go in and talk to ${C.boss.n}`, at: [Math.round(C.door[0] + Math.sin(C.door[2])), Math.round(C.door[1] + Math.cos(C.door[2]))], open: [[1, 12, C.days.reduce((a, d) => a | 1 << d, 0), C.hours[0] * 2 - 1, C.hours[1] * 2 - 3]], career: 1 }])),
  queue: { n: 'Standing in line', icon: '🧍', what: 'Torben wants a flat. You have legs.', how: 'Ask Miro at Alexanderplatz', at: 'Alexanderplatz', story: 1 },
  flyers: { n: 'Flyers for Deniz', icon: '📄', what: 'Nobody reads them. That is how you know it is a good party.', how: 'Ask Deniz at Kottbusser Tor', at: 'Kottbusser Tor', story: 1 },
};
