// Berlin Life — museum/gg.plan: the rooms of the Gemäldegalerie (Hilmer & Sattler, opened 1998). Plain data, nothing runs here.
// Real: 18 numbered halls and 41 cabinets in a ring round one long hall, the north on one side, the south on the other, Rembrandt in the octagon at the far end.
// Game: nine rooms of that ring in the real order. Simplified: one level, fewer cabinets, nothing of De Maria in the long hall.
//
// Metres. x to the right, z towards you as you come in, y up. x and z of a room are its CENTRE, W (along x) and D (along z) are the clear size inside.
// Between neighbours there is 0.3 m of wall: a door [a, b, x, z, dir, w, h] sits in the middle of that wall, dir is the axis you walk along.
// yaw 0 looks to -z (into the house), positive turns left, as a three.js camera does. For a bench yaw 0 means its long side lies along x. Benches are 1.8 x 0.6 m.
// shape 'oct': the corners are cut off, `cut` metres along both walls. cab: true = a small cabinet for small pictures.
export const PLAN = {
  id: 'gg', name: 'Gemäldegalerie', price: 1600, reduced: 800, // this house alone, with its exhibition (smb.museum, Dec 2026); the ticket for the whole Kulturforum is 22 euros
  hours: [null, [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], [10, 18]],
  special: { '12-24': null, '12-31': [10, 16], '01-01': [12, 18] }, // month-day, the winter of 2026/27
  rooms: [
    { id: 'foyer', n: 'Rotunda', x: 0, z: 23.3, W: 14, D: 10, H: 7, wall: '#e9e5da', floor: 'stone', light: 'sky', shape: 'oct', cut: 2.9, bench: [], text: 'Tickets on the left, cloakroom on the right. The north starts on the right, Italy starts on the left. Both roads meet at Rembrandt.' },
    { id: 'hall', n: 'Wandelhalle', x: 0, z: 0, W: 14, D: 36, H: 9, wall: '#e6e2d6', floor: 'stone', light: 'sky', bench: [[0, 9, 1.5708], [0, 0, 1.5708], [0, -9, 1.5708]], text: 'The long hall. Every room of the ring is a few steps from here, so nobody stays lost for long.' },
    { id: 'r1', n: 'German Painting, 15th and 16th Century', no: 'I-III', x: 12.8, z: 12, W: 11, D: 12, H: 6.5, wall: '#5d6b60', floor: 'oak', light: 'sky', bench: [[13.4, 12, 1.5708]], text: 'Germany around 1500: merchants, saints and serious hats. Look at the hands and the fur, the painters did.' },
    { id: 'r2', n: 'Netherlandish Painting, 15th and 16th Century', no: 'IV-VI', x: 12.8, z: -0.3, W: 11, D: 12, H: 6.5, wall: '#54667a', floor: 'oak', light: 'sky', bench: [[13.4, -0.3, 1.5708]], text: 'Bruges, Brussels, Antwerp. Thin layers of oil paint, and light that falls on every single thing.' },
    { id: 'r3', n: 'Flemish Painting, 17th Century', no: 'VII-IX', x: 12.8, z: -13.6, W: 11, D: 14, H: 7.5, wall: '#7a3b38', floor: 'oak', light: 'sky', bench: [[13.4, -13.6, 1.5708]], text: 'Antwerp in the days of Rubens and Van Dyck. Big pictures for big houses.' },
    { id: 'r5', n: 'Dutch Cabinet, 17th Century', no: '8-19', cab: true, x: 11.3, z: -26.6, W: 8, D: 11.4, H: 4.5, wall: '#7c8a86', floor: 'oak', light: 'side', bench: [[11.3, -26.6, 1.5708]], text: 'Small pictures for ordinary living rooms. Go close, then a little less close.' },
    { id: 'r4', n: 'Rembrandt', no: 'X', x: 0, z: -25.3, W: 14, D: 14, H: 8, wall: '#4d4a3c', floor: 'oak', light: 'sky', shape: 'oct', cut: 4.1, bench: [[-1.6, -25.3, 1.5708], [1.6, -25.3, 1.5708]], text: 'The octagon at the end of the hall. Rembrandt and the people round him.' },
    { id: 'r6', n: 'England, France and Germany, 18th Century', no: '20-22', cab: true, x: -11.3, z: -26.6, W: 8, D: 11.4, H: 4.5, wall: '#a9b7b4', floor: 'oak', light: 'side', bench: [[-11.3, -26.6, 1.5708]], text: 'Silk, powder and good manners. The 18th century liked its rooms small and its colours light.' },
    { id: 'r7', n: 'Italy and France, 17th and 18th Century', no: 'XII-XIV', x: -12.8, z: -13.6, W: 11, D: 14, H: 7.5, wall: '#6e3034', floor: 'oak', light: 'sky', bench: [[-13.4, -13.6, 1.5708]], text: 'Two people having lunch in the dark, and Venice with the shutters open. A hundred and thirty years lie between them.' },
    { id: 'r8', n: 'Italian Painting, 16th Century', no: 'XV-XVII', x: -12.8, z: -0.3, W: 11, D: 12, H: 6.5, wall: '#5c6a55', floor: 'oak', light: 'sky', bench: [[-13.4, -0.3, 1.5708]], text: 'Florence, Rome and Venice. Venice is the one with the colours.' },
    { id: 'r9', n: 'Italian Painting, 13th to 15th Century', no: 'XVIII, 35-41', x: -12.8, z: 12, W: 11, D: 12, H: 6.5, wall: '#8a8f94', floor: 'oak', light: 'sky', bench: [[-13.4, 12, 1.5708]], text: 'From gold ground to blue sky in two hundred years.' },
  ],
  doors: [
    ['foyer', 'hall', 0, 18.15, 'z', 3, 3.6],
    ['hall', 'r1', 7.15, 12, 'x', 1.8, 3], ['hall', 'r2', 7.15, -0.3, 'x', 1.8, 3], ['hall', 'r3', 7.15, -12, 'x', 1.8, 3],
    ['hall', 'r9', -7.15, 12, 'x', 1.8, 3], ['hall', 'r8', -7.15, -0.3, 'x', 1.8, 3], ['hall', 'r7', -7.15, -12, 'x', 1.8, 3],
    ['hall', 'r4', 0, -18.15, 'z', 2.4, 3.4],
    // the ring: the openings lie in one line near the long hall, so that the outer part of each wall stays whole
    ['r1', 'r2', 9.3, 5.85, 'z', 1.8, 3], ['r2', 'r3', 9.3, -6.45, 'z', 1.8, 3], ['r3', 'r5', 9.3, -20.75, 'z', 1.6, 2.7], ['r5', 'r4', 7.15, -25.3, 'x', 1.6, 2.7],
    ['r4', 'r6', -7.15, -25.3, 'x', 1.6, 2.7], ['r6', 'r7', -9.3, -20.75, 'z', 1.6, 2.7], ['r7', 'r8', -9.3, -6.45, 'z', 1.8, 3], ['r8', 'r9', -9.3, 5.85, 'z', 1.8, 3],
  ],
  exit: ['foyer', 0, 28.45, 'z', 2.4, 3],            // the front door, in the south wall
  enter: ['foyer', 0, 26.6, 0],                      // where you stand when you come in
  desk: ['foyer', -4.9, 23.3, -1.5708],              // ticket desk, the person behind it looks to +x
  cloak: ['foyer', 4.9, 23.3, 1.5708],               // cloakroom, looks to -x
  board: ['foyer', -3.4, 18.45, 3.1416],             // the board with the house facts, on the north wall beside the opening
  posts: [['hall', 5.8, 5, 1.5708], ['r4', -4.6, -21.2, -0.84], ['r8', -17.4, 4.7, -0.8]], // guards 1 to 3
};
