// Berlin Life — museum/ang.plan: the rooms of the Alte Nationalgalerie (Stüler, finished by Strack, opened 1876). Plain data, nothing runs here.
// Real: three exhibition floors above each other. First floor: sculpture, Menzel, realism. Second: the painters who went to Italy and the Impressionists. Top: the Romantics.
// Game: the same order on ONE level. Where the real house has a floor between, the stair hall joins them: r2 -> stair -> r3 is one floor up, r4 -> stair -> r5 is another.
// Units, centres, doors, yaw, benches, `cut`, `cab`: as described at the top of gg.plan.js.
export const PLAN = {
  id: 'ang', name: 'Alte Nationalgalerie', price: 1600, reduced: 800, // this house alone (visitberlin.de), the Museumsinsel ticket is 24 euros
  hours: [null, [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], [10, 18]],
  special: { '12-24': null, '12-31': [10, 16], '01-01': [12, 18] }, // month-day, the winter of 2026/27
  rooms: [
    { id: 'foyer', n: 'Entrance', x: 0, z: 18.6, W: 16, D: 8, H: 5.5, wall: '#e4ddcc', floor: 'stone', light: 'side', bench: [], text: 'Tickets on the left, cloakroom on the right. The king on the horse stays outside.' },
    { id: 'hall', n: 'Hall of Columns', lv: 1, x: 0, z: 6.15, W: 8, D: 16.3, H: 6.5, wall: '#c9b79c', floor: 'terrazzo', light: 'side', bench: [], text: 'First floor. Menzel is on the right. Schinkel, on the left, is really two floors up.' },
    { id: 'r1', n: 'Adolph Menzel', lv: 1, x: 9.8, z: 6.8, W: 11, D: 15, H: 6, wall: '#7a3a34', floor: 'oak', light: 'side', bench: [[10.4, 9.4, 1.5708], [10.4, 4.2, 1.5708]], text: 'First floor. A small man who drew everything: kings, curtains, steel workers, his own foot.' },
    { id: 'r2', n: 'Realism', lv: 1, x: 9.8, z: -7.65, W: 11, D: 13.3, H: 6, wall: '#66705f', floor: 'oak', light: 'side', bench: [[10.4, -7.65, 1.5708]], text: 'First floor. Farmers, neighbours and plain weather. In the real house you now climb one floor.' },
    { id: 'stair', n: 'Staircase', x: 0, z: -8.3, W: 8, D: 12, H: 9, wall: '#d8cbb2', floor: 'stone', light: 'sky', bench: [], text: 'The real house has three floors, one above the other. Here the stairs are short and your knees say thank you.' },
    { id: 'r3', n: 'Painters in Italy', lv: 2, x: 7.725, z: -20.6, W: 15.15, D: 12, H: 6, wall: '#59636b', floor: 'oak', light: 'side', bench: [[8.2, -20.6, 0]], text: 'Second floor. Painters who went to Italy, and some who never quite came back.' },
    { id: 'r4', n: 'Impressionists', lv: 2, x: -7.725, z: -20.6, W: 15.15, D: 12, H: 6, wall: '#b9b7ab', floor: 'oak', light: 'side', bench: [[-8.2, -20.6, 0]], text: 'Second floor. Paris in daylight. In the real house you now climb to the top.' },
    { id: 'r5', n: 'Landscape and Biedermeier', lv: 3, x: -9.8, z: -9.8, W: 11, D: 9, H: 5, wall: '#8c9a84', floor: 'oak', light: 'sky', bench: [[-10.4, -9.8, 1.5708]], text: 'Top floor. Quiet rooms, good windows and trees that somebody really went to look at.' },
    { id: 'r6', n: 'Caspar David Friedrich', lv: 3, x: -9.8, z: 0, W: 11, D: 10, H: 5, wall: '#5e6d78', floor: 'oak', light: 'sky', bench: [[-10.4, 0, 1.5708]], text: 'Top floor. Much sky, few people, and they stand with their backs to you.' },
    { id: 'r7', n: 'Schinkel and Berlin', lv: 3, x: -9.8, z: 9.8, W: 11, D: 9, H: 5, wall: '#a4584a', floor: 'oak', light: 'sky', bench: [[-10.4, 9.8, 1.5708]], text: 'Top floor. Schinkel was an architect. When there was no money for building, he painted the buildings.' },
  ],
  doors: [
    ['foyer', 'hall', 0, 14.45, 'z', 3, 3.4], ['hall', 'r1', 4.15, 9.8, 'x', 1.8, 3], ['hall', 'r7', -4.15, 9.8, 'x', 1.8, 3], ['hall', 'stair', 0, -2.15, 'z', 3, 3.6],
    ['r1', 'r2', 6.3, -0.85, 'z', 1.8, 3], ['r2', 'stair', 4.15, -9.8, 'x', 1.8, 3],
    ['stair', 'r3', 2.2, -14.45, 'z', 1.8, 3], ['r3', 'r4', 0, -17, 'x', 1.8, 3], ['r4', 'stair', -2.2, -14.45, 'z', 1.8, 3],
    ['stair', 'r5', -4.15, -9.8, 'x', 1.8, 3], ['r5', 'r6', -6.3, -5.15, 'z', 1.8, 3], ['r6', 'r7', -6.3, 5.15, 'z', 1.8, 3],
  ],
  columns: [['hall', -2.7, 12.6, 0.3], ['hall', 2.7, 12.6, 0.3], ['hall', -2.7, 6.6, 0.3], ['hall', 2.7, 6.6, 0.3], ['hall', -2.7, 2.6, 0.3], ['hall', 2.7, 2.6, 0.3], ['hall', -2.7, -0.7, 0.3], ['hall', 2.7, -0.7, 0.3]], // room, x, z, radius
  flight: ['stair', 0, -8.4, 2.4, 4.4],              // optional: a roped-off flight of steps to look at, room, x, z, W, D. Leaves 2.8 m on both sides
  exit: ['foyer', 0, 22.75, 'z', 2.4, 3],
  enter: ['foyer', 0, 21, 0],
  desk: ['foyer', -5.6, 18.6, -1.5708],
  cloak: ['foyer', 5.6, 18.6, 1.5708],
  board: ['foyer', -3.4, 14.75, 3.1416],
  posts: [['r1', 14.6, -0.1, 2.3], ['r4', -14.6, -25.9, -2.3], ['r6', -14.6, 4.3, -0.8]], // guards 1 to 3, in voices.js in this order
};
