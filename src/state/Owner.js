// Berlin Life — Owner: whose is what we save? (roadmap 8g, docs/FOUNDATION.md; tools/owner/check.mjs watches it)
// The rule in ten seconds: do I take it with me when I walk away? me. Does it stay where it is, and does somebody else see it too? city.
// Does it only exist while we do something together? group. In doubt: me, then nobody loses anything.
//   both = still mixed up, has to be split before we play together (step 13f)
// A new section starts with a line here. Store.js does not read or write a name that is not in this list.
export const SECTIONS = {
  wallet: 'me', money: 'me', bank: 'me', market: 'me', limits: 'me', work: 'me', week: 'me', memory: 'me', regie: 'me', clock: 'me', location: 'me', waypoint: 'me', wheel: 'me',
  street: 'me', lost: 'me', today: 'me', sandbox: 'me', discovery: 'me', roofs: 'me', encounters: 'me', garage: 'me', races: 'me', stunts: 'me',
  self: 'me',          // who you are: name, figure, values, skills, what you are known for (state/Self.js, roadmap 13b)
  story: 'me', kutsche: 'me', phone: 'me', web: 'me', jail: 'me', dealer: 'me', casino: 'me', bets: 'me',   // roadmap 9 to 9g (src/life, src/phone)
  cars: 'me',          // the cars you own, where they stand, what is in the boot (state/Cars.js, roadmap 13c)
  homes: 'me',         // the flats you rent, own and let, what lies in them (state/Homes.js, roadmap 13e)
  years: 'me',         // birthdays, the book of your life, health, courses and diplomas (state/Years.js, roadmap 13g)
  sleep: 'me',         // how rested you are, where you slept last, the hotel room you paid for (state/Sleep.js, roadmap 13h)
  pets: 'me',          // the dog and the cat that live with you (state/Pets.js, roadmap 13g)
  guard: 'me', firms: 'me', heist: 'me', been: 'me', bvg: 'me', bar: 'me', then: 'me', water: 'me', high: 'me',         // what you defend yourself with, the small licence (life/Guard.js, roadmap 24b)
  road: 'me',          // what has happened to you on the way: who rang, who got in (life/Road.js)
  near: 'me',          // where appointments near you have been put: races, sellers, evenings (state/Near.js)
  base: 'me',          // friends and the staff bus at your own door (life/Base.js)
  town: 'me',          // what you heard about tonight, how you got from one thing to the next (state/Town.js, roadmap 38)
  kiez: 'me',          // the shops that know you, minutes on foot in a neighbourhood, ten shops that come and go (state/Kiez.js, roadmap 39)
  permits: 'me',       // the red card, the examination for the door (life/Permits.js, roadmap 40)
  careers: 'me',       // roster, step, colleagues and boss of your careers (state/Career.js, roadmap 40)
  goods: 'me',         // things of which no two are the same: records, and later what you collect and sell (state/Goods.js, roadmap 41)
  crew: 'me',          // your collective: name, poster, who is in it, how much people talk about it (state/Crew.js, roadmap 41)
  club: 'me',          // your amateur club, the pub where you belong, the banner, trips of the others (state/Club.js, roadmap 42)
  trade: 'me',         // your stall, the auction, what is online, what stands on your shelf at home (state/Trade.js, roadmap 43)
  acts: 'me',          // what you did in the thirty small things inside the Ring, and your posters (life/Acts.js)
  paper: 'me',         // your stories for the Seitenflügel: who you spoke to, the picture, what you printed (life/Paper.js, roadmap 45)
  tales: 'me',         // how far you are with nine Sommers, Miro, Lea and Deniz, the post for R. Sommer, whom you followed (life/Tales.js, roadmap 24)
  house: 'me',         // the house at Rosa-Luxemburg-Platz: which scenes there have been, your signature, the box, how it ended, who has the key (life/House.js, roadmap 24)
  living: 'me',        // how you lived on the last five days, what they call you, the messages from home and of Edda (life/Living.js, roadmap 24)
  coup: 'me',          // the big job: what you have seen, who is in, what lies in the sacks (life/Coup.js, roadmap 24c). With friends later the job itself becomes 'group', your part stays 'me'
  lives: 'me',         // who you were before, and what the last one left for you (state/Lives.js, roadmap 24f)
  books: 'me',         // the books you have, the bookmarks, letters and light (state/Books.js, docs/BOOKS.md)
  city: 'city',
  finds: 'both',       // the crates are the city's
  sprays: 'both',      // the tags on the walls are the city's, what is left in the can is yours
  districts: 'both',   // kreuzberg.gone and lichterfelde.round.lit are the city's
};
/** Other names in the storage of the browser: of the game … (a name that ends in @ is followed by the save) */
export const KEYS = {
  'metro-economy-v2': 'both',   // collectedU8, the bottles that are gone, is the city's
  berlinLifeCoreV1: 'me', 'metro-highlight-visits-v2': 'me', 'berlin-economy-v4@': 'me', 'berlin-discovery-v4@': 'me',
  'berlin-state-v2': 'safe', 'berlin-save-slots-v1': 'safe', 'berlin-save-before-money@': 'safe', 'berlin-save-before-life@': 'safe',
};
export const owner = name => (Object.hasOwn(SECTIONS, name) ? SECTIONS[name] : null);
