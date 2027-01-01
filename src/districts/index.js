// Berlin Life — districts: every district is one folder of its own (src/districts/<id>/index.js) and brings along what is only true there. How: docs/DISTRICTS.md.
//   manifest.js (made by tools/district/manifest.mjs) holds what the city must know at once: where the buildings stand, which survey blocks they replace, names, things for sale.
//   The code of a district is loaded on approach. onDistrict() hands its scenes, people and lines to Encounters and Passing. The live part (create → update, at, sleep) wakes up when you are inside.
import { light } from './kit.js';
import { readSection, writeSection } from '../state/Store.js';
import { clock } from '../state/Clock.js';
import { season } from '../state/Season.js';
import { META } from './manifest.js';

// Every district is a package of its own: it is fetched when you come near, or when one of its buildings comes into sight.
const LOAD = {
  kreuzberg: () => import('./kreuzberg/index.js'),
  friedrichshain: () => import('./friedrichshain/index.js'),
  mitte: () => import('./mitte/index.js'),
  prenzlauerberg: () => import('./prenzlauerberg/index.js'),
  city_west: () => import('./city_west/index.js'),
  neukoelln: () => import('./neukoelln/index.js'),
  outer: () => import('./outer/index.js'),
  marzahn: () => import('./marzahn/index.js'),
  lichtenberg: () => import('./lichtenberg/index.js'),
  treptow: () => import('./treptow/index.js'),
  spandau: () => import('./spandau/index.js'),
  tegel: () => import('./tegel/index.js'),
  wedding: () => import('./wedding/index.js'),
  schoeneberg: () => import('./schoeneberg/index.js'),
  dahlem: () => import('./dahlem/index.js'),
  pankow: () => import('./pankow/index.js'),
  mueggelsee: () => import('./mueggelsee/index.js'),
  wannsee: () => import('./wannsee/index.js'),
  britz: () => import('./britz/index.js'),
  adlershof: () => import('./adlershof/index.js'),
  maerkisches: () => import('./maerkisches/index.js'),
  hohenschoenhausen: () => import('./hohenschoenhausen/index.js'),
  zehlendorf: () => import('./zehlendorf/index.js'),
  mariendorf: () => import('./mariendorf/index.js'),
  koenigsheide: () => import('./koenigsheide/index.js'),
  gatow: () => import('./gatow/index.js'),
  hakenfelde: () => import('./hakenfelde/index.js'),
  luebars: () => import('./luebars/index.js'),
  buch: () => import('./buch/index.js'),
  mahlsdorf: () => import('./mahlsdorf/index.js'),
  gruenau: () => import('./gruenau/index.js'),
  lichterfelde: () => import('./lichterfelde/index.js'),
  staaken: () => import('./staaken/index.js'),
  rahnsdorf: () => import('./rahnsdorf/index.js'),
  wilmersdorf: () => import('./wilmersdorf/index.js'),
  oberschoeneweide: () => import('./oberschoeneweide/index.js'),
  westend: () => import('./westend/index.js'),
  bohnsdorf: () => import('./bohnsdorf/index.js'),
  gesundbrunnen: () => import('./gesundbrunnen/index.js'),
  blankenfelde: () => import('./blankenfelde/index.js'),
  friedenau: () => import('./friedenau/index.js'),
  falkenhagen: () => import('./falkenhagen/index.js'),
  scheunenviertel: () => import('./scheunenviertel/index.js'),
  nikolaiviertel: () => import('./nikolaiviertel/index.js'),
  kulturforum: () => import('./kulturforum/index.js'),
  potsdamerplatz: () => import('./potsdamerplatz/index.js'),
  bergmannkiez: () => import('./bergmannkiez/index.js'),
  boxhagen: () => import('./boxhagen/index.js'),
  helmholtz: () => import('./helmholtz/index.js'),
  graefekiez: () => import('./graefekiez/index.js'),
  rixdorf: () => import('./rixdorf/index.js'),
  savignyplatz: () => import('./savignyplatz/index.js'),
  zoo: () => import('./zoo/index.js'),
  linden: () => import('./linden/index.js'),
  marienviertel: () => import('./marienviertel/index.js'),
  mauerpark: () => import('./mauerpark/index.js'),
  checkpoint: () => import('./checkpoint/index.js'),
  friedrichstadt: () => import('./friedrichstadt/index.js'),
  invaliden: () => import('./invaliden/index.js'),
  technikmuseum: () => import('./technikmuseum/index.js'),
  kmallee: () => import('./kmallee/index.js'),
  kudamm: () => import('./kudamm/index.js'),
  friedrichstrasse: () => import('./friedrichstrasse/index.js'),
  torstrasse: () => import('./torstrasse/index.js'),
  grunewald: () => import('./grunewald/index.js'),
  frohnau: () => import('./frohnau/index.js'),
  falkenberg: () => import('./falkenberg/index.js'),
  seddin: () => import('./seddin/index.js'),
  eiskeller: () => import('./eiskeller/index.js'),
  kirschallee: () => import('./kirschallee/index.js'),
  hansaviertel: () => import('./hansaviertel/index.js'),
  rummelsburg: () => import('./rummelsburg/index.js'),
  oranienstrasse: () => import('./oranienstrasse/index.js'),
  kottbusserdamm: () => import('./kottbusserdamm/index.js'),
  sonnenallee: () => import('./sonnenallee/index.js'),
  karlmarx: () => import('./karlmarx/index.js'),
  schoenhauser: () => import('./schoenhauser/index.js'),
  kastanienallee: () => import('./kastanienallee/index.js'),
  warschauer: () => import('./warschauer/index.js'),
  frankfurter: () => import('./frankfurter/index.js'),
  baumschulenweg: () => import('./baumschulenweg/index.js'),
  niederschoeneweide: () => import('./niederschoeneweide/index.js'),
  wilhelmstadt: () => import('./wilhelmstadt/index.js'),
  fennpfuhl: () => import('./fennpfuhl/index.js'),
  buckow: () => import('./buckow/index.js'),
  wartenberg: () => import('./wartenberg/index.js'),
  waidmannslust: () => import('./waidmannslust/index.js'),
  borsigwalde: () => import('./borsigwalde/index.js'),
  malchow: () => import('./malchow/index.js'),
  ber: () => import('./ber/index.js'),
  schiphol: () => import('./schiphol/index.js'),
  amsterdam: () => import('./amsterdam/index.js'),
  kantstrasse: () => import('./kantstrasse/index.js'),
  tauentzien: () => import('./tauentzien/index.js'),
  potsdamer: () => import('./potsdamer/index.js'),
  bergmannstrasse: () => import('./bergmannstrasse/index.js'),
  muellerstrasse: () => import('./muellerstrasse/index.js'),
  turmstrasse: () => import('./turmstrasse/index.js'),
  brunnenstrasse: () => import('./brunnenstrasse/index.js'),
  danziger: () => import('./danziger/index.js'),
  schlossstrasse: () => import('./schlossstrasse/index.js'),
  carlschurz: () => import('./carlschurz/index.js'),
  breitespandau: () => import('./breitespandau/index.js'),
  altkoepenick: () => import('./altkoepenick/index.js'),
  gruenstrasse: () => import('./gruenstrasse/index.js'),
  berliner: () => import('./berliner/index.js'),
  stationhalls: () => import('./stationhalls/index.js'),
  heinersdorf: () => import('./heinersdorf/index.js'),
  lichtenrade: () => import('./lichtenrade/index.js'),
  rudow: () => import('./rudow/index.js'),
  bucherforst: () => import('./bucherforst/index.js'),
  weiherkette: () => import('./weiherkette/index.js'),
  staakenwest: () => import('./staakenwest/index.js'),
  uhlenhorst: () => import('./uhlenhorst/index.js'),
  ahrensfelde: () => import('./ahrensfelde/index.js'),
  tegelforst: () => import('./tegelforst/index.js'),
  erpetal: () => import('./erpetal/index.js'),
  steinstuecken: () => import('./steinstuecken/index.js'),
};
const got = new Map(), asked = new Map(), hooks = [];
/** The code of a district, or null while it is on its way (asking starts it). */
export function have(id) { const d = got.get(id); if (!d) need(id).catch(() => {}); return d || null; }
/** The same as a promise. When the line drops it is tried again after 6 seconds. */
export function need(id) { let p = asked.get(id); if (!p) asked.set(id, p = LOAD[id]().then(m => { const d = m.default; got.set(id, d); for (const f of hooks) try { f(d); } catch (e) { console.error('[District]', id, e); } return d; }).catch(e => { console.warn('[District]', id, 'not loaded', e?.message || e); setTimeout(() => asked.delete(id), 6000); throw e; })); return p; }
/** f(district) for every district that is there and every one that comes later: scenes, people, lines. */
export function onDistrict(f) { hooks.push(f); for (const d of got.values()) f(d); }
/** Everything that can be seen or done from here (for the tools that take pictures). */
export const settle = (x, z) => Promise.all(META.filter(d => Math.hypot(d.x - x, d.z - z) < d.r + AHEAD || d.marks.some(m => Math.hypot(m.x - x, m.z - z) < (m.far || 1000))).map(d => need(d.id)));
const AHEAD = 900, all = k => META.flatMap(d => d[k]), join = k => Object.assign({}, ...META.map(d => d[k]));
/** Survey blocks that a hand-made building replaces: [x, z, radius, 1 = you can walk through]. */
export const DISTRICT_SKIP = all('skip');
// Neighbours that stood partly inside such a circle and must stay: the middle of the survey block (find them with tools/district/lost.mjs).
DISTRICT_SKIP.push(...[[-10039, -2382], [-8212, -7285], [-8214, -7327], [-7777, -3846], [-3722, -5679], [-3775, -5687], [-3600, 2148], [-3634, 2111], [-3697, 2202], [-3771, 2588], [-1679, 7331], [-16782, 9712], [7684, 10094], [-1601, 9833], [5403, -855], [-4822, 1555], [-4780, 1607], [683, 2238], [726, 2248]].map(q => [...q, -1]));
/** Hand-made buildings: { n name, x, z, yaw, far, ready() → its code is there, make(group) } */
export const DISTRICT_MARKS = META.flatMap(d => d.marks.map((m, i) => ({ ...m, ready: () => !!have(d.id), make(g) { const q = got.get(d.id).marks[i]; q.shown = this; q.make(g); if (q.lights) this.lights = q.lights; } })));
/** People with a name, as far as the map needs them: { id, name, day }. */
export const DISTRICT_FACES = all('faces');
export const DISTRICT_KIEZ = join('kiez'), DISTRICT_SIGHT = join('sight'), DISTRICT_ITEMS = all('items');

export class Districts {
  /** o: { city, game, enterRoom(make, name, door), through(to, name), go, stop, life2(), ground(), finds(), title(), music } → ctx for every district */
  constructor(o) { this.o = o; this.on = new Map(); this.t = 0; this.data = readSection('districts') || {}; writeSection('districts', this.data, true); }
  ctx(d) {
    const o = this.o, S = () => globalThis.BerlinStreet, self = this; return { ...o, clock, season, id: d.id,
      /** Your own saved numbers; call store() after changing them. */
      get save() { return (self.data[d.id] ||= {}); }, store: () => writeSection('districts', self.data),
      say: t => o.game.ui?.notify?.(t), /** what = the name of the line in the cash book; o = { kind } (Money.js) */
      pay: (cents, what, o) => S()?.charge(cents, what, { where: d.name, src: d.id, ...o }) ?? false, earn: (cents, what, o) => S()?.earn(cents, what, { where: d.name, src: d.id, ...o }), money: () => S()?.balance() || 0, time: min => clock.pass(min), get hour() { return clock.minute / 60; },
      give: (id, n = 1) => { const s = o.game.metroEconomy; if (!s) return; s.surfaceItems ??= {}; s.surfaceItems[id] = (s.surfaceItems[id] || 0) + n; S()?.earn(0); }, has: id => (o.game.metroEconomy?.surfaceItems?.[id] || 0), take: id => { const s = o.game.metroEconomy; if (!(s?.surfaceItems?.[id] > 0)) return false; s.surfaceItems[id]--; S()?.earn(0); return true; },
      rep: (n, why) => { const E = o.life2(); E?.rep(n, why); } };
  }
  update(dt, eye, x, z, night) {
    light(night); this.near = null; if ((this.t -= dt) <= 0) { this.t = 0.8; for (const d of META) { const far = Math.hypot(d.x - x, d.z - z), D = far < d.r + AHEAD ? have(d.id) : null; if (!d.live) continue; const near = far < d.r, l = this.on.get(d); if (near && !l) { if (!D) continue; try { this.on.set(d, D.create(this.ctx(d))); } catch (e) { console.error('[District]', d.id, e); this.on.set(d, {}); } } else if (!near && l && Math.hypot(d.x - x, d.z - z) > d.r + 250) { l.sleep?.(); this.on.delete(d); } } }
    for (const [d, l] of this.on) if (l.update) try { l.update(dt, eye, x, z, night); } catch (e) { console.error('[District]', d.id, e); l.update = null; }
  }
  /** The yellow button: { text, fn } or null. */
  at(x, z) { for (const [d, l] of this.on) if (l.at) try { const a = l.at(x, z); if (a) return a; } catch (e) { console.error('[District]', d.id, e); l.at = null; } return null; }
  sleep() { for (const l of this.on.values()) l.sleep?.(); this.on.clear(); }
  status() { return Object.fromEntries([...this.on].map(([d, l]) => [d.id, l.status?.() || 'on'])); }
}
