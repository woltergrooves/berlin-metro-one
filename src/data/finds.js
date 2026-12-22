// Berlin Life — what you can find around Mitte. Rules: src/street/Finds.js. x, z = city metres; the exact piece of wall or pavement next to it is found by itself.
//   photo     colour prints of 1890–1900 (Photochrom Zürich, Library of Congress, no known restrictions), lying about where they were taken.
//             memory = what Frau Kowalski says about them (src/data/regulars.js)
//   graffiti  our own drawings (GraffitiArt.js): [id, name, x, z, width]      yard  closed courtyards with a gate: street side, yard side
export const PHOTOS = [
  ['dom', 'The Cathedral', -528, -162, 'My grandfather sold these. In his shop on Münzstraße, ten pfennigs each. The cathedral had just been finished, he said, and everybody complained that it was too big.'],
  ['boerse', 'Friedrichsbrücke and the Stock Exchange', -549, -246, 'The exchange! It stood on Burgstraße until the war. Grandfather always said: in there they shout, out here they pay.'],
  ['lustgarten', 'The Lustgarten and the Palace', -614, 47, 'The big granite bowl. We children were not allowed to sit in it. So we sat in it.'],
  ['neptun', 'Neptune\'s fountain at the Palace', -106, -31, 'Look, there it is still in front of the palace! Now it stands by the Town Hall. Even the fountains have to move house in this city.'],
  ['zeughaus', 'The Arsenal', -810, 176, 'My mother met my father on those steps. He was waiting for somebody else. She never told him that she knew.'],
  ['neuewache', 'The New Guardhouse', -876, 225, 'So many carriages. And you say today there is too much traffic.'],
  ['museum', 'The Museum in the Lustgarten', -664, 7, 'On Sundays it was free. That is why I know every vase in there and no opera at all.'],
  ['bauer', 'Café Bauer, Unter den Linden', -1314, 243, 'Six hundred newspapers they had, from all over the world! Grandmother went in once, for one coffee, and stayed for four countries.'],
  ['uni', 'The University', -985, 267, 'I wanted to go there. Then came the gloves. One cannot do everything.'],
  ['linden', 'View down Unter den Linden', -718, 178, 'How empty. And that yellow light. It was not like that, of course. They coloured it in by hand, from memory.'],
  ['oper', 'The Opera', -920, 257, 'Burnt down, built up, bombed, built up. Whoever says Berlin has no patience does not know the opera.'],
  ['bruecke', 'Kaiser-Wilhelm-Brücke', -403, 18, 'That is where Liebknechtbrücke is now. The name changes, the wind there stays the same.'],
  ['galerie', 'The National Gallery', -606, -136, 'It has a temple on its head, my father said. I still see it like that.'],
  ['gendarmen', 'Gendarmenmarkt', -1074, 616, 'When I was young it was a ruin with birch trees in it. We thought that was what it was supposed to look like.'],
  ['tor', 'Brandenburg Gate', -2014, 294, 'For twenty-eight years I could only look at it. One can look at a gate for a very long time.'],
].map(([id, name, x, z, memory]) => ({ id, name, x, z, memory }));
export const GRAFFITI = [
  ['baer', 'Bear without a crown', -262, -402, 3.2], ['tauben', 'Three pigeons, one opinion', -150, -478, 3.4], ['ubahn', 'The yellow snake', 118, -640, 3.8], ['auge', 'It sees you', -455, -1015, 2.6], ['kiez', 'KIEZ', -260, -1050, 4], ['pilze', 'Mushrooms after the rain', -782, -862, 3], ['mond', 'The moon is taking the night tram', -652, -845, 3.4], ['kassette', 'Side B', -60, -745, 2.8], ['turm', 'The tower goes on holiday', 52, -802, 2.6], ['liebe', 'LIEBE (crossed out, then again)', -330, -1190, 3.8], ['roboter', 'Out of order', -960, -835, 2.6], ['kaktus', 'Kaktus, Hinterhaus', -390, -760, 2.4], ['wurst', 'Saint Currywurst', 25, -560, 2.6],
  ['fuchs', 'The fox of Rosenthaler Platz', -395, -1160, 5.4, s => !!s.people?.lotte?.k?.lookout], ['initial', 'A yellow stroke with your initials', -505, -1055, 2, s => !!s.people?.lotte?.k?.yellow],
].map(([id, name, x, z, w, when]) => ({ id, name, x, z, w, when }));
export const YARDS = [
  { id: 'hof1', name: 'Hackesche Höfe, first yard', s: [-382, -517], y: [-395, -529], c: [-409, -538], look: 'art', text: 'Glazed brick in white, blue and brown, designed by August Endell in 1906. Offices, a theatre and flats, all behind one door.' },
  { id: 'hof2', name: 'Hackesche Höfe, second yard', s: [-421, -549], y: [-438, -549], c: [-447, -559], look: 'green', inner: true, text: 'Behind the first yard, the second. The further you go in, the quieter it gets.' },
  { id: 'hof4', name: 'Hackesche Höfe, fourth yard', s: [-444, -572], y: [-444, -587], c: [-453, -601], look: 'work', inner: true, text: 'Eight yards hang together here. This is where the workshops were.' },
  { id: 'schwarzenberg', name: 'Haus Schwarzenberg', s: [-363, -552], y: [-376, -552], c: [-395, -565], look: 'paint', text: 'The one yard that was never smartened up. In the back Otto Weidt had his workshop for the blind, where he hid Jewish workers from the Gestapo.' },
  { id: 'rosen', name: 'Rosenhöfe', s: [-349, -590], y: [-362, -590], c: [-391, -598], look: 'green', text: 'Roses of steel on the railings. The real ones grow in pots.' },
  { id: 'gips', name: 'Sophie-Gips-Höfe', s: [-500, -720], y: [-500, -731], c: [-500, -744], look: 'art', text: 'Once a factory for sewing machines, now with words of light on the walls.' },
  { id: 'paulinen', name: 'Paulinenhof', s: [-569, -765], y: [-572, -781], c: [-532, -810], look: 'work', text: 'Two streets, one yard. If you know it, you never have to walk round the block again.' },
  { id: 'heckmann', name: 'Heckmann-Höfe', s: [-1000, -708], y: [-989, -708], c: [-944, -723], look: 'green', text: 'There used to be stables here, and a timber merchant. Today you hear a fountain and somebody practising the saxophone.' },
];
