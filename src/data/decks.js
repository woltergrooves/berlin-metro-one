// Berlin Life — data/decks: eleven multi-storey car parks (30 Dec 2026, roadmap 44). Each stands on open ground beside a big station or an exit of the motorway where Berlin has a real one close by.
// x, z = the middle, a = direction of the long side, d = metres from the gate to the road. Found with the ground of the tiles: no tree, no fence, 10 m from every track, and a free way to the gate. City metres.
const g = d => d * Math.PI / 180;
export const DECKS = [
  { id: 'ostbahnhof', name: 'Parkhaus Ostbahnhof', x: 1761.8, z: 1191.2, a: g(225), d: 12 },
  { id: 'kotti', name: 'Parkhaus Kottbusser Tor', x: 851.6, z: 2226.8, a: g(270), d: 14 },
  { id: 'hbf', name: 'Parkhaus Hauptbahnhof', x: -2790.3, z: -355.5, a: g(120), d: 9 },
  { id: 'messe', name: 'Parkhaus Messe Süd', x: -8922.6, z: 1761.9, a: g(75), d: 3 },
  { id: 'suedkreuz', name: 'Parkhaus Südkreuz', x: -3140.4, z: 4809.2, a: g(135), d: 9 },
  { id: 'ring', name: 'Parkhaus Frankfurter Allee', x: 4764.6, z: 966, a: g(300), d: 5 },
  { id: 'hafen', name: 'Parkhaus Tempelhofer Hafen', x: -1541.9, z: 7001.2, a: g(60), d: 22 },
  { id: 'halensee', name: 'Parkhaus Halensee', x: -8031.1, z: 2580.3, a: g(315), d: 5 },
  { id: 'spandau', name: 'Parkhaus Spandau', x: -14471.3, z: -2030.8, a: g(195), d: 6 },
  { id: 'gesund', name: 'Parkhaus Gesundbrunnen', x: -1598.7, z: -3363.2, a: g(225), d: 13 },
  { id: 'marzahn', name: 'Parkhaus Marzahner Promenade', x: 9275.9, z: -2259.3, a: g(285), d: 13 },
];
/** Who has a corner of his own on the ground floor and works on cars, 10:00 to 22:00: [name, kind, seed] */
export const HANDS = [['Jale', 'f_sweater', 6101], ['Ronny', 'm_shirt', 6102], ['Mirek', 'm_shirt', 6103], ['Svetlana', 'f_sweater', 6104]];
/** On the roof in the evening: [name, kind, what they say] */
export const ROOF = [['Emre', 'm_shirt', '“From up here you can see who is stuck in traffic. It is better than television.”'], ['Lotte', 'f_sweater', '“The security man comes at one. He is nice. He asks whether we have got chips left.”'], ['Dragan', 'm_shirt', '“I drove all four floors in second gear. For the sound.”'], ['Yasmin', 'f_sweater', '“My flat has no balcony. This is my balcony. It has forty-four parking spaces.”'], ['Paul', 'm_shirt', '“Listen. … No, now it is a tram. Before that there was nothing at all.”'], ['Mina', 'f_sweater', '“When the sun goes down behind the tower everybody stops talking. Then somebody drops a bottle.”']];
