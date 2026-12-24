// Berlin Life — Stories: the posters on the pavement of a station, with work or a choice behind them. Each one says what it shows (view) and what your answer does (choose).
// Which poster hangs where: `at` and `on`. CityPoints.js puts them up, BerlinStreet.story() (Places.js) shows the text, Discovery.js keeps the save.
import { clock } from '../state/Clock.js';
import { limit } from '../state/Limit.js';

const MINUTES = 8 * 60, PAY = 1500, TIP = 200;   // on the clock of play: a minute of the game is a second
const page = (title, text, actions = [], extras = []) => ({ title, text, actions, extras }), opt = (id, label, detail = '') => ({ id, label, detail });
const ORDERS = [
  { note: 'Order H-47 · for Meier · hand over at the small kiosk on the south side, not at the stop.', who: ["Somebody at the kiosk who can confirm 'Meier, H-47'", 'Somebody on the platform with a parcel of the same colour', 'Somebody next to a van who says they work for the building'], ok: 0 },
  { note: 'Order D-19 · for Frau Nguyen · she waits at the flower stall and gives the order number.', who: ['A man at the gate who knows the street name', "A customer at the flower stall who confirms 'Nguyen, D-19'", 'A worker in a green jacket who wants to sign without a check'], ok: 1 },
  { note: 'Order F-62 · in the name of Yilmaz · the handover is at the bike racks.', who: ['A customer in front of the döner shop who wants the same bag', 'Somebody under the U8 sign who is in a hurry', "Somebody at the bike racks who can confirm 'Yilmaz, F-62'"], ok: 2 },
];
const left = s => (s.run ? Math.max(0, MINUTES - (clock.played - s.run.from)) : 0), mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`, order = s => ORDERS[s.run.n % ORDERS.length];
const PLANS = { keep: 'full preservation of the GDR buildings', build: 'full redevelopment for extra homes', mixed: 'keeping the street façade with affordable homes behind it' };
const WAYS = { open: 'broad consultation first, even if it takes longer', fast: 'one plan on public display at once', council: "a citizens' council chosen by lot" };

/** id → { at: station, icon, name, detail, on(s) hangs there now, view(s), choose(s, answer, o) → text to say first, or nothing }. s = what is saved (Discovery.js), o = { earn(cents, what), learned() } */
export const STORIES = {
  jobs: {
    at: 'Alexanderplatz', icon: '💼', name: 'Job board', detail: 'A rush order to Hermannplatz', on: () => true,
    view(s) {
      if (s.run && left(s)) return page('Job board · courier', `Your parcel goes to Hermannplatz (U8). ${order(s).note}`, [opt('stop', 'Give the parcel back')], [`Time left: ${mmss(left(s))}`, '€15, and €2 more if you are quick']);
      if (s.run) return page('Too late', 'The eight minutes are over, and nobody waited. No money, no harm done.', [opt('stop', 'Hand the parcel in')]);
      if (!limit.left('jobboard')) return page('Job board', 'You already had a run today. Tomorrow there is a new one.', [], [`Runs so far: ${s.runs}`]);
      return page('Job board', 'A small courier needs somebody for a rush order from Alexanderplatz to Hermannplatz. You travel yourself, and you find the right person yourself.', [opt('take', 'Take the run · €15', 'Eight minutes from now')], ['Hermannplatz · U8', 'Too late costs nothing, but it pays nothing either']);
    },
    choose(s, a) { if (a === 'stop') s.run = null; if (a === 'take' && !s.run && limit.left('jobboard')) s.run = { from: clock.played, n: s.runs }; },
  },
  delivery: {
    at: 'Hermannplatz', icon: '📦', name: 'Drop-off point', detail: 'Who is the parcel for?', on: s => !!s.run,
    view(s) {
      if (!s.run) return page('Drop-off point', 'Nothing to hand over. The job board is at Alexanderplatz.');
      if (!left(s)) return page('Too late', 'The time is over. Hand the parcel in at Alexanderplatz.');
      return page('Drop-off point', `${order(s).note} Who do you give it to?`, order(s).who.map((w, i) => opt(String(i), w)), [`Time left: ${mmss(left(s))}`]);
    },
    choose(s, a, o) {
      if (!s.run || !left(s)) return; if (+a !== order(s).ok) return 'This person cannot confirm the order. You keep the parcel.';
      const tip = left(s) >= 120 ? TIP : 0; if (!o.earn(PAY + tip, `Courier Alexanderplatz → Hermannplatz${tip ? ' + tip' : ''}`)) return 'The payment did not go through. Try again.';
      s.run = null; s.runs++; limit.use('jobboard'); return page('Delivered', `Name and number are right. €${(PAY + tip) / 100} earned${tip ? ', tip included' : ''}.`, [], [`Runs so far: ${s.runs}`]);
    },
  },
  spittelmarkt: {
    at: 'Spittelmarkt', icon: '🏢', name: 'What happens to this block?', detail: 'The city asks for advice', on: () => true,
    view(s) {
      if (s.advice?.way) return page('Spittelmarkt', `Your advice: ${PLANS[s.advice.plan]}, with ${WAYS[s.advice.way]}.`, [], ['It is on file. In Berlin that means something, eventually.']);
      if (s.advice) return page('Spittelmarkt · the residents', 'Your proposal is in. The city has little time. How do you let the people who live here have their say?', [opt('open', 'Talk first, decide later'), opt('fast', 'Put one plan on display at once'), opt('council', "Let a citizens' council chosen by lot advise")], [`Your proposal: ${PLANS[s.advice.plan]}`]);
      return page('Spittelmarkt', 'A housing block from GDR times is worn out. Residents fear higher rents, the heritage office wants the façade, the city needs homes. They ask you.', [opt('keep', 'Keep the whole block, even with fewer homes'), opt('build', 'Rebuild it completely, for more homes'), opt('mixed', 'Keep the façade and build affordable homes in the courtyard')], ['There is a second question after this one']);
    },
    choose(s, a, o) { if (!s.advice && PLANS[a]) s.advice = { plan: a }; else if (s.advice && !s.advice.way && WAYS[a]) { s.advice.way = a; o.learned(); } },
  },
};
