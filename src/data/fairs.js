// Berlin Life — what is on in the city, and when (23 Dec 2026, roadmap 13). Places and dates are the real ones; drawn and filled by CityFairs.js.
//   on(s, wd)  s = Season.js (s.md = month * 100 + day, the real date), wd = day of the week in the game (0 = Monday) · hours [from, to] on the game clock
//   x, z city metres · r how far the stalls go · a direction of the rows · rows / cols how many · or line [x1, z1, x2, z2] along a street, both sides
//   mix  kinds of stall (STALLS) · centre  what stands in the middle: tree, wheel, pyramid, stage · crowd  how busy
import { special } from '../state/SpecialDay.js';
import { easter } from '../state/Season.js';
const advent = s => { const y = s.year, c = new Date(Date.UTC(y, 11, 25)), d = new Date(c); d.setUTCDate(25 - ((c.getUTCDay() || 7) + 21)); return d; };   // first Sunday of Advent
const xmas = (until = 1226) => s => s.month === 11 ? s.today >= new Date(+advent(s) - 6 * 864e5) : s.month === 12 && s.md <= until, whit = s => Math.abs(s.today - easter(49)) < 1.5 * 864e5, sunday = (s, wd) => wd === 6, weekend = (s, wd) => wd > 4;
export const FAIRS = [
  { id: 'breitscheid', name: 'Weihnachtsmarkt an der Gedächtniskirche', on: s => xmas(1231)(s) || s.md < 104, hours: [11, 22], x: -4961, z: 1501, r: 52, a: 0.35, kind: 'xmas', centre: 'tree', crowd: 1.1 },
  { id: 'rathaus', name: 'Berliner Weihnachtszeit am Roten Rathaus', on: s => xmas(1231)(s) || s.md < 107, hours: [12, 22], x: -60, z: -40, r: 58, a: 0.62, kind: 'xmas', centre: 'wheel', crowd: 1.2 },
  { id: 'alex', name: 'Weihnachtsmarkt am Alexanderplatz', on: s => xmas()(s), hours: [10, 22], x: 318, z: -262, r: 40, a: 0.62, kind: 'xmas', centre: 'pyramid', crowd: 1.2 },
  { id: 'gendarmenmarkt', name: 'WeihnachtsZauber Gendarmenmarkt', on: s => xmas(1231)(s), hours: [11, 22], x: -1071, z: 610, r: 46, a: 0.1, kind: 'xmas', centre: 'tree', crowd: 1.2 },
  { id: 'potsdamer', name: 'Winterwelt am Potsdamer Platz', on: s => xmas(1231)(s) || s.month === 11, hours: [10, 22], x: -2317, z: 1061, r: 42, a: 0.5, kind: 'xmas', centre: 'tree', crowd: 0.9 },
  { id: 'kulturbrauerei', name: 'Lucia Weihnachtsmarkt', on: s => xmas(1222)(s), hours: [15, 22], x: 388, z: -2151, r: 34, a: 0.3, kind: 'xmas', centre: 'tree', crowd: 1 },
  { id: 'charlottenburg', name: 'Weihnachtsmarkt vor dem Schloss Charlottenburg', on: s => xmas()(s), hours: [13, 22], x: -7638, z: -110, r: 56, a: 0.05, kind: 'xmas', centre: 'pyramid', crowd: 1 },
  { id: 'spandau', name: 'Spandauer Weihnachtsmarkt', on: s => xmas(1223)(s), hours: [11, 20], x: -13847, z: -2195, r: 46, a: 0.2, kind: 'xmas', centre: 'tree', crowd: 0.9 },
  { id: 'rixdorf', name: 'Alt-Rixdorfer Weihnachtsmarkt', on: (s, wd) => s.month === 12 && s.day < 20 && wd > 3, hours: [14, 21], x: 2492, z: 5094, r: 52, a: 1.1, kind: 'xmas', centre: 'tree', crowd: 1.1 },
  { id: 'mauerpark', name: 'Flohmarkt im Mauerpark', on: sunday, hours: [10, 18], x: -370, z: -2445, r: 58, a: 0.3, kind: 'flea', crowd: 1.2 },
  { id: 'boxi', name: 'Trödelmarkt Boxhagener Platz', on: sunday, hours: [10, 18], x: 3469, z: 1021, r: 58, a: 0.42, kind: 'flea', crowd: 0.9 },
  { id: 'arkona', name: 'Trödelmarkt Arkonaplatz', on: sunday, hours: [10, 16], x: -347, z: -2022, r: 42, a: 0.5, kind: 'flea', crowd: 0.7 },
  { id: 'juni17', name: 'Trödelmarkt Straße des 17. Juni', on: weekend, hours: [10, 17], line: [-5545, 580, -5290, 574], w: 14, kind: 'flea', crowd: 0.8 },
  { id: 'raw', name: 'RAW Flohmarkt', on: sunday, hours: [9, 17], x: 3114, z: 1414, r: 40, a: 0.35, kind: 'flea', crowd: 0.8 },
  { id: 'maybachufer', name: 'Türkischer Markt am Maybachufer', on: (s, wd) => wd === 1 || wd === 4, hours: [11, 18.5], line: [900, 2696, 1285, 2917], w: 3.4, kind: 'turk', crowd: 1.3 },
  { id: 'nowkoelln', name: 'Nowkoelln Flowmarkt', on: (s, wd) => wd === 6 && s.month > 3 && s.month < 11, hours: [10, 18], line: [900, 2696, 1285, 2917], w: 3.4, kind: 'flea', crowd: 1 },
  { id: 'mai', name: 'Erster Mai in Kreuzberg', on: s => s.md === 501, hours: [12, 26], x: 552, z: 1837, r: 95, a: 0.8, kind: 'fest', centre: 'stage', crowd: 2 },
  { id: 'mai2', name: 'Erster Mai · Mariannenplatz', on: s => s.md === 501, hours: [12, 24], x: 1049, z: 1792, r: 80, a: 0.5, kind: 'fest', centre: 'stage', crowd: 1.6 },
  { id: 'kdk', name: 'Karneval der Kulturen', on: whit, hours: [11, 24], x: -1128, z: 2545, r: 90, a: 0.2, kind: 'fest', centre: 'stage', crowd: 2 },
  { id: 'marathon', name: 'Berlin-Marathon · the finish', on: () => special.id === 'marathon', hours: [9, 17], line: [-2160, 309, -2620, 346], w: 10, kind: 'fest', crowd: 2 },
  { id: 'silvester', name: 'Silvester am Brandenburger Tor', on: s => s.md === 1231, hours: [18, 27], line: [-2160, 309, -2620, 346], w: 10, kind: 'fest', crowd: 2 },
  { id: 'karaoke', name: 'Bearpit Karaoke', on: (s, wd) => wd === 6 && s.month > 3 && s.month < 11 && s.rain < 0.1, hours: [15, 20], x: -380, z: -2668, kind: 'karaoke', crowd: 2 },
];
// kind of stall → sign, colours of the sign, what you can buy (id of the kind 'fair' in Places.js), colours of what lies on it
export const STALLS = {
  gluehwein: ['GLÜHWEIN', '#7a1420', '#ffe9b8', 'gluehwein', ['#7a1420', '#c9a24b', '#f2e6cf']], wurst: ['BRATWURST', '#23402c', '#ffe9b8', 'bratwurst', ['#8a4a24', '#d9b07a', '#c8391f']], mandeln: ['GEBRANNTE MANDELN', '#5a2f18', '#ffd98a', 'mandeln', ['#6a3a1c', '#c8391f', '#f2e6cf']], lebkuchen: ['LEBKUCHEN', '#8c1f2b', '#fff3da', 'lebkuchen', ['#8a5528', '#c8391f', '#f4f0ea']], kerzen: ['KERZEN & HOLZKUNST', '#2f3a52', '#ffe0a0', 'kerze', ['#e8c98a', '#c8391f', '#b9885a']], sterne: ['HERRNHUTER STERNE', '#1f3558', '#fff0c0', 'stern', ['#ffd34a', '#ff7a4a', '#fff4d8']],
  bier: ['BIER VOM FASS', '#1f4a2f', '#ffe9b8', 'bier', ['#c9902a', '#f2e6cf', '#2f5c33']], caipi: ['CAIPIRINHA', '#2f8a4a', '#fff6c8', 'caipi', ['#7ac04a', '#f2f2ea', '#d8b24a']], goezleme: ['GÖZLEME', '#b8322a', '#ffffff', 'goezleme', ['#e2c79a', '#5a8a3a', '#f4efe4']], mais: ['MAISKOLBEN', '#e2a52a', '#3a2410', 'mais', ['#f0c23a', '#7a9a3a', '#e2a52a']], koefte: ['KÖFTE', '#7a2f1c', '#ffe9c9', 'koefte', ['#6a3a22', '#e2c79a', '#c8391f']], limo: ['LIMONADE', '#e8628a', '#ffffff', 'limo', ['#f0d23a', '#e8628a', '#8ac0d8']],
  stoffe: ['STOFFE', '#5a3a7a', '#ffe9f4', 'stoff', ['#c8327a', '#2f7fb5', '#e2a52a']], oliven: ['OLIVEN & KÄSE', '#3f5a2a', '#fff6d8', 'oliven', ['#4a5a22', '#f2eedc', '#8a3a4a']],
};
export const MIX = { xmas: ['gluehwein', 'wurst', 'kerzen', 'mandeln', 'sterne', 'lebkuchen', 'gluehwein', 'kerzen'], fest: ['bier', 'caipi', 'goezleme', 'mais', 'koefte', 'limo', 'bier'], turk: ['stoffe', 'oliven', 'goezleme', 'obst', 'gemuese', 'stoffe', 'obst', 'oliven', 'gemuese'], flea: ['flea', 'flea2', 'flea', 'flea2', 'rack', 'flea'] };
