// Berlin Life — gruenstrasse/stories: PLATES to read on the wall [house, x, z, title, text], LINES of passers-by, SCENES in the street. Everybody in it is invented. What stands on a plate is certain (monument office of Berlin, the map of the city).
const round = (x, z, r) => (_, E) => Math.hypot((E.px ?? 1e6) - x, (E.pz ?? 1e6) - z) < r, Z = 'ABCDEFGIKLMOPRSVWYZ-';
const MIDDLE = round(11228, 8522, 95);
export const PLATES = [
  ['g10', 11235, 8522.8, 'Grünstraße 10', 'Built in 1875, once the Hotel zum Kaiserhof. The wide gateway leads into a large yard behind the house.'],
  ['g21', 11197.75, 8520.6, 'Old town of Köpenick', 'The whole old town is protected as one monument: the houses of Alt-Köpenick and Grünstraße, the small streets around the market, and the church in the middle.'],
];
const T = (t, when) => [t, { only: ['Köpenick'], ...(when ? { when } : {}) }];
export const LINES = [
  T('Two hundred metres of street and I have needed forty minutes. I know too many people.', [9, 19]), T('Number 22 is so low that you greet the upper floor by shaking hands.'), T('Wine, shoes, books, ice cream. I only came for a stamp.', [10, 19]), T('The yellow windows? Those are the new ones. New means after the Wall.'), T('On market day you can buy the same cheese at three stalls. The gossip is different at each.', [8, 16]), T('He has had the bookshop recommend him a book. Now he has to like it.', [10, 19]),
];
export const SCENES = [
  { id: 'gr-kaiserhof', zone: Z, w: 2.2, hours: [10, 20], again: 5, when: MIDDLE, at: ['walk', 'wall', 'plaza', 'bench'], cast: [{ k: 'm_suit', seed: 55611, at: [0, 0], name: 'Herr Lindequist, with a voucher' }], props: [['wheelie', 0.8, 0.1, 0]], call: ['Excuse me, where is the reception?'], label: 'Which hotel are you looking for?',
    async talk(c) { const a = await c.ask('“The Kaiserhof. Number ten. I have a voucher for one night with breakfast.” The paper is brown and as thin as a leaf. “It was in my great-grandfather’s Bible. Nowhere does it say until when.”', ['The hotel closed long ago', 'Help him find a room (15 min)', 'Is breakfast included?']); if (a === 0) await c.ask('“Closed,” he says and looks up at the ten windows. “So that is why nobody answered my letter.” He folds the voucher along the old folds. “I shall keep it. They may open again.”'); else if (a === 1) { c.time(15); await c.ask('You ask in the wine shop, the bookshop and the café. The café takes the voucher, reads it twice and brings two rolls and an egg. “The night we cannot do,” says the waitress. “The breakfast was owed.”'); c.rep(4, 'A breakfast, some years late'); } else await c.ask('“With egg,” says Herr Lindequist. “It is underlined. My great-grandfather was very exact about eggs.”'); } },
];
