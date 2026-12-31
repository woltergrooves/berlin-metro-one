// Berlin Life — breitespandau/stories: PLATES to read on the wall [house, x, z, title, text], LINES of passers-by. What stands on a plate is certain (monument office of Berlin).
// No SCENES on purpose: every part of this street lies within 150 m of a Stolperstein or a memorial (list in spandau/stories.js). The scene for both streets stands in carlschurz/stories.js.
export const PLATES = [
  ['b9', -13817.2, -2149.4, 'Breite Straße 9', 'A craftsman’s house from the second half of the 17th century, one of the oldest homes in the old town. Workshop, shop and family under one roof. It was altered around 1850 and restored in 1984.'],
  ['b21', -13725.3, -2249.8, 'Kaufhaus Sternberg', 'Built in 1927 and 1928 for the merchant Julius Sternberg. The department store runs right through to Fischerstraße, behind a front with one great bow for a gable.'],
  ['b33', -13629.6, -2379.9, 'Breite Straße 33 and 34', 'Flats and shops from 1930 and 1931. The merchant Louis Salomon had them built. The design is thought to be by Adolf Steil, who built a good part of modern Spandau.'],
  ['b35', -13614.1, -2403.1, 'Breite Straße 35', 'The house dates from around 1800. The well that belongs to it is much older: it was dug in the 14th century, when the church round the corner was new.'],
  ['bx_3', -13725.5, -2302.9, 'Woolworth', 'Built in 1953 and 1954 to plans by the company’s own building office. Two storeys of windows between thin bars, and a canopy so that nobody got wet while looking. It is a listed building.'],
];
const T = (t, when) => [t, { only: ['Spandau'], ...(when ? { when } : {}) }];
export const LINES = [
  T('It is called Breite Straße. In the Middle Ages that was wide.'), T('I only came for bread. That was at ten.', [11, 18]), T('A canopy like that you do not get any more. Seventy years, and never a wet pram.'), T('The house next door is from 1700. Ours is from 1985 and has the damp.'),
  T('Two bakeries, three opticians. You see what you eat.', [8, 19]), T('At seven they roll in the awnings, and then you can hear the Havel.', [18, 22]), T('My grandfather bought his wedding suit on this market. He wore it until the divorce.', [9, 20]),
];
export const SCENES = [];
