// Berlin Life — S-Bahn S1, the branch that leaves the Nord-Süd-Bahn after Anhalter Bahnhof (roadmap 29, 25 Dec 2026):
// Anhalter Bahnhof ⇄ Schöneberg, 4 stations. The rest of the way north is the S2 world (src/data/s2.js), like the U3 on the U1.
//
// Source: OpenStreetMap route relation 1929070 (S1: Oranienburg ⇒ Wannsee), stop coordinates and tags. Recognisable, not 1:1.
// Yorckstraße (Großgörschenstraße) is a station of its own, 400 m west of the other Yorckstraße; Julius-Leber-Brücke only exists since 2008.
// In Schöneberg the S1 stops on the lower level, the Ring crosses above it.
//
// Game layout (src/lines/LineWorld.js): own area at z = −8600 (S2 −8000), along the x-axis, 150 m per station,
// Anhalter Bahnhof = x 0 … Schöneberg = x 450, +x = towards Wannsee.

export const S1_LINE = {
  id: 'S1', name: 'S1', color: '#da6ba2', sbahn: true, trainModel: 'bvg-481', dest: ['Oranienburg', 'Wannsee'],   // [direction −1, direction +1]
  headwayMinutes: 10, spacing: 150, origin: { x: 0, y: 0, z: -8600 }, termini: ['anhalter-bahnhof', 'schoeneberg'],
};
const S_GREEN = '#008d4f';
// [id, name, lat, lon, position, height, transfers, wall, accent, profile]
const RAW = [
  ['anhalter-bahnhof',    'Anhalter Bahnhof',                   52.5034307, 13.3813522, 'tunnel',  0, ['S2', 'S25', 'S26'],  'e6d8c2', '7a4a2a', null],
  ['grossgoerschenstrasse', 'Yorckstraße (Großgörschenstraße)', 52.4917071, 13.3672668, 'viaduct', 5, ['U7', 'S2', 'S25', 'S26'], null, '5a4a3e', null],
  ['julius-leber-bruecke', 'Julius-Leber-Brücke',               52.4864469, 13.3610584, 'cutting', 0, [],                     null,     '4a5a62', { city: 'altbau' }],
  ['schoeneberg',         'Schöneberg',                         52.4789576, 13.3512735, 'cutting', 0, ['S41', 'S42', 'S46'], null,     '5a3f36', { city: 'altbau' }],
];
const S1_TRANSFERS = {
  'anhalter-bahnhof': { line: 'S', to: 'S2', station: 'anhalter-bahnhof', label: 'S2 S25 S26', color: S_GREEN, towards: 'Nord-Süd-Bahn · Gesundbrunnen · Südkreuz' },
  grossgoerschenstrasse: { line: 'U7', color: '#528dba', station: 'yorckstrasse', also: [{ line: 'S', color: S_GREEN }], label: 'U7 · S2', towards: 'Rudow · Rathaus Spandau · Südkreuz', options: [
    { line: 'U7', station: 'yorckstrasse', name: 'U7', sub: 'Rudow · Rathaus Spandau', color: '#528dba' }, { line: 'S', to: 'S2', station: 'yorckstrasse', name: 'Nord-Süd-Bahn', sub: 'S2 S25 S26 · a few minutes on foot', color: S_GREEN }] },
  schoeneberg: { line: 'S', to: 'S41', station: 'schoeneberg', label: 'S41 S42', color: S_GREEN, towards: 'Ringbahn · S41 ↻ · S42 ↺' },
};
/** Sign for the way back to the S1. */
export const S1_SIGN = { line: 'S', label: 'S1', color: S_GREEN, towards: 'Wannsee · Oranienburg', hint: 'Übergang S1' };
// Exits to the street, from OpenStreetMap (light_rail_entrance / train_station_entrance).
const EXITS = { grossgoerschenstrasse: [52.4914702, 13.3671109], 'julius-leber-bruecke': [52.4867000, 13.3609500], schoeneberg: [52.4798094, 13.3525118] };

export const S1_STATIONS = RAW.map(([id, name, lat, lon, kind, elev, transfers, wall, accent, profile], index) => ({
  line: 'S1', id, name, index, lat, lon, kind, layout: 'island', realLayout: 'island', elev: kind === 'viaduct' ? elev : 0, embank: kind === 'viaduct', transfers, wall: wall ? '#' + wall : '#7a4a3a', accent: '#' + accent,
  transfer: S1_TRANSFERS[id] || null, exit: EXITS[id] ? { lat: EXITS[id][0], lon: EXITS[id][1] } : null, profile, bridge: null, surroundings: {}, x: S1_LINE.origin.x + index * S1_LINE.spacing,
}));
