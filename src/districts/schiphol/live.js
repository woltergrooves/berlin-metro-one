// Berlin Life — schiphol/live: what you can do at Schiphol (roadmap 32). save: { said, on, held }. The desk for Berlin is there until the flight is built (roadmap 31): then the way home begins at a gate.
import { calm, lore } from '../quarter.js';
import { Hall } from './hall.js';
import { Station, came } from './station.js';
import { PLAZA, SCHIPHOL, stations, trains, board, choose, home } from '../../walk/Ams.js';

export const ITEMS = [['ams-tulpen', 'Ten tulips', 1250, '🌷'], ['ams-wafel', 'Warm stroopwafel', 395, '🧇']];
let open = null;
const base = calm('schiphol', o => {
  const c = o.ctx, said = (key, L) => { const s = (o.save.said ||= {}), n = (s[key] = ((s[key] ?? o.cityDay % L.length) + 1) % L.length); o.store(); return L[n]; }, here = () => stations().find(q => q.n === SCHIPHOL), DOOR = () => ({ x: PLAZA.x, z: PLAZA.z, yaw: PLAZA.yaw });
  const act = {
    from: 'door',
    ask: () => { o.time(3); o.title('Informatie', said('ask', ['“The trains? You are standing on them,” says the woman, and points at the floor. “Down there. Every ten minutes or so to Centraal.”', '“Three metres below the sea,” she says. “This was a lake with ships on it. In 1852 they had it pumped dry. Since then nobody here is easily impressed by water.”', '“The bicycle you see there in the lost property has been here since March. Nobody knows how it got through security.”', '“You can speak English, everybody does. But if you say dankjewel at the end they will like you.”'])); },
    waffle: () => { if (!o.pay(395, 'Stroopwafel at Schiphol')) return; c.give('ams-wafel'); o.time(3); o.title('Warme stroopwafels', said('waffle', ['He takes it out of the iron, cuts it in two, puts the syrup in between and closes it again. All that in the time in which you look for your card.', '“Hold it over your coffee,” he says. “Not in. Over. That is the whole secret of this country.”'])); },
    flowers: () => { if (!o.pay(1250, 'Tulips at Schiphol')) return; c.give('ams-tulpen'); o.time(2); o.title('Bloemen', said('flowers', ['“For somebody who arrives or for somebody who leaves?” For leaving she wraps them more firmly.', '“They go on growing in the vase,” she says. “Two centimetres a night. You buy them, and then they do as they like.”'])); },
    banner: () => { if (!o.daily('banner')) return void o.title('The other end', '“They are through already,” calls the grandfather. “Tomorrow comes the other son!”', 6500); const n = (o.save.held = (o.save.held || 0) + 1); o.store(); o.time(14); o.rep(2, 'Held a banner at the arrivals'); o.title('Welkom thuis!', ['The doors open. Not them. The doors open. Not them. Then a girl with a rucksack bigger than herself, and the whole family shouts so loudly that the customs man comes to look. You shout along. Nobody asks who you are.', 'A tall man comes out, sees the banner, sees you, and embraces you first. “Sorry,” he says afterwards. “Eleven months. I would have taken anybody.”', 'Nobody comes out for a long time. The grandfather tells you about each of his bicycles. Then she stands there, brown and thin, and says only: “Did you bring cheese?” They have brought cheese.'][(n - 1) % 3], 13000); },
    train: () => enter('hall'), hall: () => enter('train'), trains: () => { const q = here(); return q ? trains(q) : []; }, board, choose: () => { const q = here(); if (q) choose(q); }, home: () => void home(),
  };
  /** from: 'door' or 'plane' → the hall; 'hall' or 'train' (you got out of one) → the platforms; from the platforms up again → the hall. */
  function enter(from) {
    if (from === 'hall' || from === 'ride') { came.from = from === 'ride' ? 'train' : 'hall'; const make = () => new Station(c, act); if (from === 'hall') c.nextRoom(make, SCHIPHOL, DOOR()); else c.enterRoom(make, SCHIPHOL, DOOR()); return; }
    act.from = from; const make = () => new Hall(c, act); if (from === 'train') c.nextRoom(make, 'Schiphol', DOOR()); else c.enterRoom(make, 'Schiphol', DOOR());
  }
  open = enter; const spot = (dx, dz) => [PLAZA.x + dx, PLAZA.z + dz];
  return { spots: [{ p: [PLAZA.x, PLAZA.z], r: 5, text: 'Into Schiphol', fn: () => enter('door') }, lore(spot(14, 9), '📖 Read the sign', 'Schiphol', ['Where the aircraft stand was the Haarlemmermeer until 1852: a lake of 180 square kilometres. Three steam engines pumped for three years.', 'The first aircraft landed in 1916 on a wet meadow. The passengers, it is said, were carried over the mud by the ground staff.', 'The name is older than the airport. Nobody knows for certain whether it comes from “ships’ hell” or from a word for a piece of low wood. The people from the airport prefer the ships.'])], parts: [] };
});
/** `enter` is for walk/Ams.js: who gets out of a train or comes from the aircraft goes straight in. */
export const create = ctx => Object.assign(base(ctx), { enter: open });
