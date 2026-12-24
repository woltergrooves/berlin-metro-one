// What the police knows and what it does not, in the streets themselves: node tools/street/coat.mjs
//   hold     a talk that was going on: they wait, nothing runs on, after 90 seconds they pull you out of it          lost   got away: a description, no letter
//   known    a patrol that sees the same coat stops you, another coat not          change   another coat while nobody looks shortens the search          caught   on the record, the report is closed
import { town, log } from './town.mjs'; import { memory } from '../../src/state/Memory.js'; import { readSection, writeSection } from '../../src/state/Store.js'; import { clock } from '../../src/state/Clock.js';
const bad = [], no = t => bad.push(t), W = town(420, -350), { D, law, E, says } = W, wear = on => writeSection('districts', { ...readSection('districts'), city_west: { on, hat: 'none' } }); for (let i = 0; i < 40; i++) await W.step(0.05);
const fresh = () => { law.close(); law.calm = 0; law.peek = 0; says.length = 0; };
// hold
E.talk = { o: { key: 'q:story' } }; law.report('steal', D.x, D.z); const t0 = law.case.t; for (let i = 0; i < 20 * 60; i++) await W.step(0.05); if (law.case?.t !== t0) no(`their clock runs on while they wait: ${law.case?.t}`); if (says.includes('INTERRUPTED')) no('they do not even wait a minute'); for (let i = 0; i < 20 * 35; i++) await W.step(0.05); if (!says.includes('INTERRUPTED')) no('after 90 seconds they still wait'); if (!(law.case?.t > t0)) no('afterwards nothing goes on');
// lost: a description and no letter
E.save.queue.length = 0; law.case.level = 3; law.case.seen = true; law.escape('Lost'); if (E.save.queue.length) no('a letter comes although nobody knows your name'); if (!memory.wanted()) no('nobody has a description'); if (!says.some(s => /description: an ordinary jacket/.test(s))) no('it is not said');
// known
const patrol = () => { W.life.cars.length = 0; W.life.cars.push({ cop: true, n: 'car_van', x: D.x + 9, z: D.z, a: Math.PI, v: 0, vmax: 0, path: [[D.x + 9, D.z]], k: 1, seed: 1, stuck: 0, h: { len: 5 } }); }; clock.tick(5); for (let i = 0; i < 40; i++) clock.tick(5); law.clear = () => true;
fresh(); wear('leather'); patrol(); for (let i = 0; i < 5; i++) { law.peek = 0; law.known(D.x, D.z); } if (law.case) no('another coat does not help'); wear('own'); law.known(D.x, D.z); law.peek = 0; law.known(D.x, D.z); if (!law.case?.bill[0]?.fact) no('the patrol does not know the coat'); const n = memory.facts('steal').length;
// change
law.case.c = W.life.cars[0]; law.case.phase = 'chase'; law.case.sees = true; const l0 = law.case.lost; wear('rain'); law.changed(law.case); if (law.case.lost !== l0) no('changing helps while they watch'); law.case.sees = false; wear('loden'); law.changed(law.case); if (!(law.case.lost > l0 + 5)) no('changing out of sight does not help');
// caught
law.case.look = 'own|none'; law.case.o = { cast: [] }; const c = { ask: async () => 0, is: () => 0, flag() {}, rep() {}, pay: () => true, money: () => 90000, note() {} }; await law.talk(c); if (memory.priors('steal') !== 1) no(`on the record: ${memory.priors('steal')}`); if (memory.wanted('own|none')) no('the report is still open'); if (memory.facts('steal').length !== n) no('the district has forgotten it because the police wrote it down');
for (const t of bad) log('✗ ' + t); if (!bad.length) log('✓ hold, lost, known, change, caught'); process.exit(bad.length ? 1 : 0);
