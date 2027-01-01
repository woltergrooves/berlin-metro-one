// Berlin Life — life: everything that makes up a life here in one place, so that Walk3D.js needs one line for it (roadmap 9 to 9g).
//   me        Me.js        the character creator, who you are, the first lead, gestures                            (state/Self.js keeps it, roadmap 13b)
//   first     First.js     the first weeks: arrival, key, house, papers, rent, Friday dinner         kutsche   Kutsche.js   the taxi app: ride along, or drive yourself
//   call      Call.js      112, 110 and what comes when you ring                                    jail      Jail.js      arrest, court, cell, release
//   cars      Cars.js      your own cars: standing, buying, filling up, the boot (roadmap 13c)
//   amt       Amt.js       the 43 real Bürgerämter (state/Offices.js)
//   homes     Homes.js     flats and houses all over Berlin: boards, viewings, your own rooms, letting (roadmap 13e)
//   years     Years.js    birthdays, the book, unexpected things, doctor, gym, courses and diplomas (roadmap 13g)
//   pets      Pets.js     the Tierheim, the dog that walks with you, dog and cat at home (roadmap 13g)
//   deal      Deal.js      the quiet trade, and what it costs                                        casino    Casino.js    the Kugelhaus
//   bets      Bets.js      football and horses: app, offices, hatches
//   firms     Firms.js     your own garage, taxi firm, club (roadmap 24d)
//   water     Water.js     boats on the Spree, the Müggelsee, the Havel and the Tegeler See (roadmap 27)
//   then      Then.js      three old photographs and Berlin with the Wall (roadmap 26)
//   bvg       Bvg.js       lost property office and driving the U-Bahn (roadmap 25)
//   bar       Bar.js       behind the bar, and evenings of your own as a promoter (roadmap 25)
//   been      Been.js      where you have walked: neighbourhoods, places, stations (app Discover)
//   heist     Heist.js     a painting that is not yours (roadmap 24e)
//   coup      Coup.js      the big job: a crew of people you know, three ways in, off by train (roadmap 24c; data/coup.js, couproom.js)
//   habits    Habits.js    drunk, high and hooked: the Lotsenstelle, the growers' club, the police with the tube, falling over (state/High.js, docs/HIGH.md)
//   nights    Nights.js    hotels, and sleeping in your own car (roadmap 13h; state/Sleep.js)
//   town      Town.js     where an evening takes you: people who simply are somewhere, sitting down, company, messages for tonight (roadmap 38; state/Town.js, Seat.js)
//   kiez      Kiez.js     being known in a neighbourhood: your usual, the slate, a key, shops that come and go (roadmap 39; state/Kiez.js, data/kiez.js)
//   career    Career.js   seven careers with a roster, colleagues, a boss and promotion, and the old jobs in small (roadmap 40; state/Career.js, data/careers.js, jobroom.js)
//   night     Night.js    records, parties without an address, a collective of your own (roadmap 41; state/Goods.js, state/Crew.js, data/nightlife.js)
//   football  Football.js an amateur club, two supporters' pubs, the way to the ground, away days (roadmap 42; state/Club.js, kick.js, data/football.js)
//   trade     Trade.js     things with a state and a story: boxes, a stall of your own, the auction, your shelf at home (roadmap 43; state/Trade.js, state/Goods.js, data/collect.js, Shelf.js)
//   paper     Paper.js     the Seitenflügel: true stories of a neighbourhood, two voices, a picture, and you read it back in the street (roadmap 45; data/paper.js, paperroom.js, script.js, docs/BERLIN-STORIES.md)
//   tales     Tales.js     nine people who were once R. Sommer, his post, the key that is one too many, Miro, Lea and Deniz (roadmap 24; data/sommers.js, data/core.js)
//   shade     Shade.js     going quietly behind somebody you know (roadmap 24)
//   house     House.js     the house at Rosa-Luxemburg-Platz, the real R. Sommer, what the city says to the way you live (roadmap 24; data/house.js, data/reinhold.js, data/living.js, houserooms.js, board.js, state/House.js)
//   funeral   Funeral.js   Kapelle Vier, one afternoon
//   living    Living.js    how you lived on the last five days, nicknames, messages from home and of Edda, the hour that comes twice
//   lives     Lives.js     the end of a life, who gets the key, and the one before you (roadmap 24f; state/Lives.js, data/lives.js, ui/LifeCard.js)
//   guard     Guard.js     defending yourself, two people at night, bag checks, the small licence (roadmap 24b)
//   permits   Permits.js   the red card and the examination § 34a, two papers that a career asks for (roadmap 40)
//   base      Base.js      your own kiez: a friend round the corner of your door, the staff bus to work (30 Dec 2026; state/Near.js)
//   road      Road.js      on the way: a call, a thumb at the kerb, a challenge at the lights (30 Dec 2026; data/road.js, ui/Caption.js)
//   library   Library.js  bookcases in the street and your own at home, with real books in them (docs/BOOKS.md; data/boxes.js, state/Books.js)
//   acts      Acts.js     twenty-eight things to do inside the Ring that are nobody's mission (data/acts.js, docs/LIFE.md)
// Each part runs behind `safe`: when one of them fails it is switched off and says so in the console, and the city goes on. A part may have:
//   update(dt, x, z)   inside(dt, room, eye)   away()   at(x, z, hold) → { text, fn }   wheel(x, z)   onMap()   sleep()   and every room it opens goes through o.enter / o.leave
import { reload } from './save.js';
import { First } from './First.js';
import { S } from './story.js';
import { Kutsche } from './Kutsche.js';
import { Chats } from './Chats.js';
import { Call } from './Call.js';
import { Jail } from './Jail.js';
import { Deal } from './Deal.js';
import { Casino } from './Casino.js';
import { Bets } from './Bets.js';
import { Me } from './Me.js';
import { Cars } from './Cars.js';
import { Homes } from './Homes.js';
import { Amt } from './Amt.js';
import { Years } from './Years.js';
import { Pets } from './Pets.js';
import { Been } from './Been.js';
import { Bar } from './Bar.js';
import { Bvg } from './Bvg.js';
import { Firms } from './Firms.js';
import { Guard } from './Guard.js';
import { Permits } from './Permits.js';
import { Then } from './Then.js';
import { Water } from './Water.js';
import { Heist } from './Heist.js';
import { Coup } from './Coup.js';
import { Habits } from './Habits.js';
import { Nights } from './Nights.js';
import { Career } from './Career.js';
import { Kiez } from './Kiez.js';
import { Town } from './Town.js';
import { Night } from './Night.js';
import { Football } from './Football.js';
import { Trade } from './Trade.js';
import { Paper } from './Paper.js';
import { Tales } from './Tales.js';
import { Shade } from './Shade.js';
import { House } from './House.js';
import { Funeral } from './Funeral.js';
import { Living } from './Living.js';
import { Lives } from './Lives.js';
import { Base } from './Base.js';
import { Road } from './Road.js';
import { Library } from './Library.js';
import { Acts } from './Acts.js';
import { near } from '../state/Near.js';
import { self } from '../state/Self.js';

const PARTS = [['me', Me], ['first', First], ['cars', Cars], ['homes', Homes], ['amt', Amt], ['years', Years], ['pets', Pets], ['kutsche', Kutsche], ['chats', Chats], ['call', Call], ['jail', Jail], ['deal', Deal], ['casino', Casino], ['bets', Bets], ['guard', Guard], ['permits', Permits], ['firms', Firms], ['heist', Heist], ['coup', Coup], ['been', Been], ['bvg', Bvg], ['bar', Bar], ['then', Then], ['water', Water], ['habits', Habits], ['nights', Nights], ['town', Town], ['kiez', Kiez], ['trade', Trade], ['career', Career], ['night', Night], ['football', Football], ['shade', Shade], ['tales', Tales], ['house', House], ['funeral', Funeral], ['living', Living], ['paper', Paper], ['lives', Lives], ['base', Base], ['road', Road], ['library', Library], ['acts', Acts]];
export class Life {
  /** o: { city, game, life2, points, drive, law, play, goInside, goOutside, inside, room, goTo, teleport, mount, busy, say } */
  constructor(o) {
    reload(); self.reload(); this.o = o; this.dead = new Set(); let n = 0; o.enter = (make, name, door) => { const d = door || this.here(); o.goInside({ kind: `life${n++}`, name, make }, d); }; o.leave = () => o.inside() && o.goOutside(); o.life = this;
    o.leaveBike = (x, z) => { const t = o.city.stream.tileAt(x, z), L = t && o.city.life.lists.get(t); if (L) { (L.bike ||= []).push([x + 1.2, 0.1, z, 0.4, 1, null]); o.city.life.at = null; } };
    this.parts = []; for (const [k, C] of PARTS) { this[k] = this.safe(k, () => new C(o)); if (this[k]) this.parts.push(k); } globalThis.BerlinStory = this;
  }
  /** A new save: first the character creator, then the Hauptbahnhof (SpawnPoint.js). */
  begin() { S.ask = 1; S.store(); this.me?.begin(); }
  /** Another save has been chosen. */
  reload() { reload(); near.reload(); self.reload(); this.base?.fresh(); this.road?.fresh(); this.library?.fresh(); this.acts?.fresh(); this.cars?.fresh(); this.homes?.fresh(); this.years?.fresh(); this.pets?.fresh(); this.habits?.fresh(); this.nights?.fresh(); this.town?.fresh(); this.kiez?.fresh(); this.career?.fresh(); this.night?.fresh(); this.football?.fresh(); this.trade?.fresh(); this.shade?.fresh(); this.tales?.fresh(); this.house?.fresh(); this.funeral?.fresh(); this.living?.fresh(); this.paper?.fresh(); this.coup?.fresh(); this.lives?.fresh(); }
  safe(n, f) { if (this.dead.has(n)) return null; try { return f(); } catch (e) { this.dead.add(n); console.error('[Life] ' + n, e); return null; } }
  each(f) { for (const k of this.parts) { const v = this.safe(k, () => f(this[k])); if (v) return v; } return null; }
  /** Where you stand, as a door you can come back out of. */
  here() { const [x, z] = this.o.at(), y = this.o.game.player.yaw; return { x, z, yaw: y + Math.PI }; }
  update(dt, x, z) { if (this.me?.pending && !this.dead.has('me')) return void this.safe('me', () => this.me.update(dt, x, z)); this.each(p => void p.update?.(dt, x, z)); }
  /** You are in a room, or you ride along, fly or stand on a roof. */
  inside(dt, room, eye) { this.each(p => void p.inside?.(dt, room, eye)); }
  away() { this.each(p => void p.away?.()); }
  /** hold: only what may not be interrupted. */
  at(x, z, hold = false) { return this.each(p => { const a = p.at?.(x, z, hold); return a && (!hold || a.hold) ? a : null; }); }
  wheel(x, z) { return this.each(p => p.wheel?.(x, z)); }
  onMap() { return this.parts.flatMap(k => this.safe(k, () => this[k].onMap?.()) || []); }
  sleep() { this.each(p => void p.sleep?.()); }
  goHome(door) { return !!this.first && !!this.safe('first', () => this.first.goHome(door)); }
  office(door, o) { return this.first ? this.safe('first', () => this.first.office(door, o)) : null; }
  /** You have chosen an answer in a chat app that does something. */
  answered(act, i, m) { this.each(p => void p.answered?.(act, i, m)); }
  /** All messages in Taube are gone. */
  wiped() { this.each(p => void p.wiped?.()); }
  async extra(id, c) { for (const k of this.parts) if (this[k].extra && !this.dead.has(k)) try { if (await this[k].extra(id, c)) return true; } catch (e) { if (typeof e === 'symbol') throw e; console.error('[Life] extra', e); } return false; }
}
