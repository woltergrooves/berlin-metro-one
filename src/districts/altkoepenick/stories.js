// Berlin Life — altkoepenick/stories: PLATES to read on the wall [house, x, z, title, text], LINES of passers-by, SCENES in the street. Everybody in it is invented. What stands on a plate is certain (monument office of Berlin; the houses as they stand).
// The captain of 1906 has his own places in ../outer (scene, cash office): here he is only mentioned.
const round = (x, z, r) => (_, E) => Math.hypot((E.px ?? 1e6) - x, (E.pz ?? 1e6) - z) < r, Z = 'ABCDEFGIKLMOPRSVWYZ-';
const CHURCH = round(11165, 8335, 105);
export const PLATES = [
  ['ax_4', 11181.15, 8324.5, 'Stadtkirche St. Laurentius', 'Built from 1838 to 1841 for the Protestant parish by the master builders Butzke and Gottfried Thiele. Brick, round arches and one tower to the west, over the door.'],
  ['a10', 11163.4, 8307.2, 'Alt-Köpenick 10', 'House of the merchant Puchow, 1711. In 1896 the master mason Friedrich Lahne built a cigar factory in the yard behind it.'],
  ['a15', 11154.6, 8368.6, 'Andersonsches Palais', 'Finished about 1770 for the privy councillor Michael Daniel Ludwig Schneider. A palace the size of a large house, as was usual in a small town.'],
  ['a38', 11067.6, 8544, 'Alt-Köpenick 38', 'Built in 1718 for Peter Rösicke, changed in 1875 and in 1922. The house next door, number 36, followed in 1736.'],
  ['ax_3', 11212.4, 8277.4, 'Freiheit 1', 'House of the savings and loan association of Köpenick, 1905 to 1906, by the master mason Carl Mathan. The street name Freiheit means freedom.'],
];
const T = (t, when) => [t, { only: ['Köpenick'], ...(when ? { when } : {}) }];
export const LINES = [
  T('The church clock and the town hall clock never agree. We take the average.'), T('When the tram comes, the whole street breathes in.'), T('Red brick with a tower: town hall. Red brick with a cross: church. Do not mix them up when you want to get married.', [9, 18]), T('My house is from 1711. The bathroom feels like it too.'), T('Two rivers, one island, and still no parking space.'), T('He says he is from Berlin. He is from Köpenick. His grandmother must not hear that.'), T('Upstairs they hold weddings and downstairs is the Ratskeller. Very practical.', [10, 22]),
];
export const SCENES = [
  { id: 'ak-uhren', zone: Z, w: 2.2, hours: [9, 20], again: 5, when: CHURCH, at: ['walk', 'plaza', 'wall', 'bench'], cast: [{ k: 'f_old', seed: 55601, at: [-0.5, 0], name: 'Frau Wendtland, church side' }, { k: 'm_old', seed: 55602, at: [0.6, 0.1], face: -0.4, name: 'Herr Pasewark, town hall side' }], call: ['It has struck. I heard it.', 'Yours has. Mine has not.'], label: 'What time is it?',
    async talk(c) { const a = await c.ask('“Ask him and you get the town hall,” she says. “Ask her and you get the church,” he says. They have been meeting here every day at the same time, and in thirty years neither of them has ever been late.', ['Whose clock is right?', 'Listen to both with them (10 min)', 'I have a phone']); if (a === 0) await c.ask('“The one that strikes second,” he says. “It had longer to think.” She looks at him with something close to respect.'); else if (a === 1) { c.time(10); await c.ask('First one strikes, then for a moment nothing, then the other. In between, all three of you stand very still. “That gap,” says Frau Wendtland, “belongs to nobody. We come for the gap.”'); c.rep(3, 'A moment that belongs to nobody'); } else await c.ask('“And who told the phone?” asks Herr Pasewark. You have no answer. Neither has the phone.'); } },
];
