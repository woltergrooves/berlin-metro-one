// Berlin Life — data/homes: flats and houses all over Berlin (roadmap 13e). Every address is a real house from the survey, found with tools/life/addresses.mjs; who lets it and what they say is invented.
//   ADDR[id] = { k kind (LIVE in economy.js), area (AREAS), near (what everybody knows there), street, door [x, z, yaw], win [x, z, yaw], y height of the floor above the street, fl storey, name }
//       door: flat on the front of the house, or the gate in the fence (gate: 1)      win: the piece of front you look out of, and which way it looks
//   Who is asked what at a viewing: ASK (answers with points), QUEUE (people who wait with you), AGENTS. What tenants write: TENANT.
const A = (k, area, near, street, door, win, y, fl, name, more) => ({ k, area, near, street, door, win, y, fl, name, ...more });
export const ADDR = {
  wg1: A('wg', 'Wedding', 'Leopoldplatz', 'Limburger Straße', [-3593.31, -3042.6, -0.896], [-3593.31, -3042.6, -0.896], 8.8, 2, 'Room, four flatmates, one bathroom'),
  wg2: A('wg', 'Neukölln', 'Hermannplatz', 'Lucy-Lameck-Straße', [931.4, 3959.36, -1.605], [931.4, 3959.36, -1.605], 8.8, 2, 'Room with a door that nearly closes'),
  wg3: A('wg', 'Moabit', 'Turmstraße', 'Bundesratufer', [-4611.54, -508.69, 0.494], [-4611.54, -508.69, 0.494], 8.8, 2, 'Room by the river, bring a coat'),
  wg4: A('wg', 'Friedrichshain', 'Samariterstraße', 'Schreinerstraße', [4108.98, 399.63, 2.831], [4108.98, 399.63, 2.831], 8.8, 2, 'Room in a flat share with a cleaning plan from 2009'),
  wg5: A('wg', 'Kreuzberg', 'Schlesisches Tor', 'Bevernstraße', [2273.46, 1965.39, 2.45], [2273.46, 1965.39, 2.45], 8.8, 2, 'Room, the U1 is included'),
  wg6: A('wg', 'Lichtenberg', 'Frankfurter Allee', 'Möllendorffstraße', [4741.26, 543.11, 1.105], [4741.26, 543.11, 1.105], 8.8, 2, 'Room, tram stop in front of the bed'),
  wg7: A('wg', 'Pankow', 'Pankow', 'Berliner Straße', [322.58, -5530.44, 1.85], [322.58, -5530.44, 1.85], 8.8, 2, 'Room for a quiet person, or one who pretends well'),
  pl1: A('platte', 'Marzahn', 'Raoul-Wallenberg-Straße', 'Lea-Grundig-Straße', [10384.86, -3064.31, 2.64], [10402.51, -3070.9, 1.07], 26.1, 9, 'Three rooms on the ninth floor'),
  pl2: A('platte', 'Gropiusstadt', 'Lipschitzallee', 'Löwensteinring', [3464.05, 10352.83, -2.374], [3464.05, 10352.83, -2.374], 20.5, 7, 'Seventh floor, Gropius below you'),
  pl3: A('platte', 'Lichtenberg', 'Magdalenenstraße', 'Albert-Hößler-Straße', [5357.48, 1061.74, 2.757], [5357.48, 1061.74, 2.757], 26.1, 9, 'Ninth floor, lift with opinions'),
  pl4: A('platte', 'Mitte', 'Jannowitzbrücke', 'Holzmarktstraße', [985.79, 575.75, -2.087], [985.79, 575.75, -2.087], 23.3, 8, 'Slab with a view of the trains'),
  pl5: A('platte', 'Reinickendorf', 'Märkisches Viertel', 'Senftenberger Ring', [-3323.08, -9026.76, -3.078], [-3326.21, -9004.15, -1.508], 31.7, 11, 'Eleven floors above the shopping'),
  pl6: A('platte', 'Hohenschönhausen', 'Hohenschönhausen', 'Wustrower Straße', [6688.78, -4948.03, -2.555], [6703.01, -4950.21, 2.156], 26.1, 9, 'Three rooms, one horizon'),
  pl7: A('platte', 'Lichtenberg', 'Landsberger Allee', 'Landsberger Allee', [3772.94, -1170.88, -1.251], [3812.64, -1190.32, -2.817], 23.3, 8, 'Eighth floor, eight lanes'),
  al1: A('altbau', 'Prenzlauer Berg', 'Eberswalder Straße', 'Lychener Straße', [459.41, -2389.8, 0.952], [459.41, -2389.8, 0.952], 13.1, 3, 'High ceilings, low expectations'),
  al2: A('altbau', 'Neukölln', 'Boddinstraße', 'Hermannstraße', [1018.2, 4090.25, 1.574], [1018.2, 4090.25, 1.574], 13.1, 3, 'Two rooms above everything'),
  al3: A('altbau', 'Schöneberg', 'Viktoria-Luise-Platz', 'Fuggerstraße', [-4375.32, 2189.88, 2.963], [-4381.09, 2195.61, -1.75], 13.1, 3, 'Stucco, all of it still up there'),
  al4: A('altbau', 'Charlottenburg', 'Sophie-Charlotte-Platz', 'Witzlebenstraße', [-7771.98, 1004.11, -1.321], [-7765.26, 988.84, -2.135], 13.1, 3, 'Quiet house, please do not laugh on the stairs'),
  al5: A('altbau', 'Kreuzberg', 'Gneisenaustraße', 'Baruther Straße', [-935.91, 2760.24, -1.76], [-935.91, 2760.24, -1.76], 13.1, 3, 'Opposite the quietest neighbours in Berlin'),
  al6: A('altbau', 'Charlottenburg', 'Savignyplatz', 'Kantstraße', [-5916.61, 1338.08, 1.456], [-5916.61, 1338.08, 1.456], 13.1, 3, 'Third floor, smells of duck until ten'),
  al7: A('altbau', 'Neukölln', 'Schönleinstraße', 'Maybachufer', [925.16, 2721.47, 2.629], [925.16, 2721.47, 2.629], 13.1, 3, 'On the canal, swans at no extra charge'),
  al8: A('altbau', 'Wilmersdorf', 'Bundesplatz', 'Sieglindestraße', [-5504.45, 4649.44, -1.604], [-5503.95, 4634.26, -1.604], 13.1, 3, 'For people who fold their bags'),
  al9: A('altbau', 'Mitte', 'Rosenthaler Platz', 'Brunnenstraße', [-602.43, -1445.44, 2.031], [-602.43, -1445.44, 2.031], 13.1, 3, 'In the middle of it, windows to the front'),
  al10: A('altbau', 'Gesundbrunnen', 'Pankstraße', 'Thurneysserstraße', [-1982.74, -3548.44, -0.796], [-1982.74, -3548.44, -0.796], 13.1, 3, 'The next big thing, since 1998'),
  al11: A('altbau', 'Köpenick', 'Köpenick', 'Bahnhofstraße', [11214.6, 7527.94, -2.178], [11211.99, 7531.67, -2.18], 13.1, 3, 'Old house, young tram'),
  al12: A('altbau', 'Friedrichshain', 'Warschauer Straße', 'Rudolfstraße', [3020.3, 1764.65, 2.575], [3020.3, 1764.65, 2.575], 13.1, 3, 'Behind the big hall, in front of nothing'),
  lo1: A('loft', 'Kreuzberg', 'Moritzplatz', 'Ritterstraße', [-51.05, 1913.46, -0.472], [-58.51, 1901.69, -2.045], 13.9, 3, 'Factory loft, the lamps were made here'),
  lo2: A('loft', 'Kreuzberg', 'Schlesisches Tor', 'May-Ayim-Ufer', [2434.1, 2122.63, -2.17], [2454.11, 2112.75, 2.53], 13.9, 3, 'Loft at the Spree, with a freight lift'),
  lo3: A('loft', 'Treptow', 'Schöneweide', 'Rummelsburger Landstraße', [6286.09, 4258.57, -1.207], [6301.35, 4268.8, 0.373], 9.6, 2, 'Hall with a bed in it'),
  lo4: A('loft', 'Wedding', 'Reinickendorfer Straße', 'Fennstraße', [-2997.84, -2237.56, 0.636], [-2997.84, -2237.56, 0.636], 13.9, 3, 'Former something, now a loft'),
  lo5: A('loft', 'Siemensstadt', 'Siemensdamm', 'Ohmstraße', [-9159.9, -1930.84, 1.244], [-9179.49, -1929.77, -0.328], 13.9, 3, 'Works canteen, ninety-five square metres, no canteen'),
  da1: A('dak', 'Mitte', 'Hackescher Markt', 'Karl-Liebknecht-Straße', [-291.59, -58.49, 0.68], [-291.59, -58.49, 0.68], 23.25, 7, 'Rooftop flat, the tower says good morning'),
  da2: A('dak', 'Mitte', 'Potsdamer Platz', 'Gabriele-Tergit-Promenade', [-2298.76, 1559.9, -1.934], [-2261.79, 1634.15, 1.207], 31.4, 9, 'On top of a very serious building'),
  da3: A('dak', 'Kreuzberg', 'Prinzenstraße', 'Carl-Herz-Ufer', [-523.92, 2553.97, 3.074], [-523.92, 2553.97, 3.074], 24.2, 7, 'Terrace over the canal'),
  da4: A('dak', 'Friedrichshain', 'Frankfurter Tor', 'Karl-Marx-Allee', [2717.96, 421.8, 2.954], [2712.69, 449.57, -0.185], 31.85, 9, 'Above the workers’ palace'),
  da5: A('dak', 'Charlottenburg', 'Uhlandstraße', 'Knesebeckstraße', [-5908.44, 1944.74, -1.684], [-5908.44, 1944.74, -1.684], 29.55, 8, 'West side, champagne side'),
  da6: A('dak', 'Prenzlauer Berg', 'Senefelderplatz', 'Belforter Straße', [648.63, -1453.64, -2.994], [658.17, -1450.82, 2.524], 24.9, 7, 'Among the chimneys'),
  wa1: A('water', 'Köpenick', 'Grünau', 'Müggelbergallee', [11952.93, 11466.25, 0.159], [11936, 11454.34, -1.402], 0.45, 0, 'Little house, big river', { gate: 1 }),
  wa2: A('water', 'Köpenick', 'Grünau', 'Wendenschloßstraße', [11948.54, 11295.24, -2.96], [11940.13, 11308.98, -1.397], 0.45, 0, 'House across from the regatta course', { gate: 1 }),
  wa3: A('water', 'Kladow', 'Alt-Kladow', 'Alt-Gatow', [-15471.58, 3145.35, -1.159], [-15433.1, 3120.76, 2.011], 0.45, 0, 'House on the Havel, the bus knows the way', { gate: 1 }),
  wa4: A('water', 'Wannsee', 'Wannsee', 'Am Großen Wannsee', [-16941.12, 10284.27, 5.149], [-16928.8, 10277.26, 2.297], 0.45, 0, 'Small house among large ones', { gate: 1 }),
  wa5: A('water', 'Köpenick', 'Rahnsdorf', 'Finkenweg', [20006.85, 10137.42, 2.871], [19985.85, 10170.42, 1.25], 0.45, 0, 'Last house before the reeds', { gate: 1 }),
  vi1: A('villa', 'Grunewald', 'Grunewald', 'Höhmannstraße', [-9861.49, 3984.69, 0.889], [-9864.41, 3972.01, 0.86], 0.9, 0, 'Villa with fourteen heirs', { gate: 1 }),
  vi2: A('villa', 'Dahlem', 'Podbielskiallee', 'Koserstraße', [-7565.11, 6029.99, 3.665], [-7559.84, 6038.74, -2.537], 0.9, 0, 'Professor’s villa, the professor has gone', { gate: 1 }),
  vi3: A('villa', 'Wannsee', 'Wannsee', 'Bismarckstraße', [-16424.25, 10974.76, 3.665], [-16421.33, 10979.11, -2.667], 0.9, 0, 'Villa, roof with character', { gate: 1 }),
  vi4: A('villa', 'Lichterfelde', 'Lichterfelde West', 'Potsdamer Straße', [-7456.01, 9100.55, -0.999], [-7450.34, 9098.3, -0.999], 0.9, 0, 'Villa with a tower for one', { gate: 1 }),
};
/** n name of the kind · one line for the list · the ad · icon · size on the plan: [rooms: name, x, z, w, d] on a field of 100 × 64, windows along the top */
export const KIND = {
  wg: { n: 'Room in a flat share', icon: '🛏️', line: '1 room, shared kitchen', ad: ['Fourteen square metres of your own. The rest belongs to everybody, and that is how it looks.', 'We cook together. That means one cooks and the others say what is missing.'], plan: [['Yours', 0, 0, 52, 40], ['Kitchen', 52, 0, 48, 40], ['Hall', 0, 40, 100, 24]] },
  platte: { n: 'Flat in a slab block', icon: '🏢', line: '3 rooms, 62 m², lift', ad: ['Warm, dry, honest. From up here Berlin looks as if somebody had tidied it.', 'The walls are thin, the neighbours are not. Lift usually, view always.'], plan: [['Living', 0, 0, 58, 38], ['Bed', 58, 0, 42, 38], ['Kitchen', 0, 38, 38, 26], ['Hall', 38, 38, 62, 26]] },
  altbau: { n: 'Flat in an old house', icon: '🏛️', line: '3 rooms, 72 m², stucco', ad: ['Three metres seventy to the ceiling. You will never change that bulb.', 'Floorboards from 1902, windows from 1902, heating from hope.'], plan: [['Berlin room', 0, 0, 60, 40], ['Bed', 60, 0, 40, 40], ['Kitchen', 0, 40, 42, 24], ['Hall', 42, 40, 58, 24]] },
  loft: { n: 'Loft', icon: '🏭', line: '1 hall, 95 m², freight lift', ad: ['No walls. If you quarrel, you do it in public.', 'Brick, steel, light from the north. The car can come up in the lift, it has done so before.'], plan: [['Everything', 0, 0, 100, 48], ['Bath', 0, 48, 28, 16], ['Lift', 72, 48, 28, 16]] },
  dak: { n: 'Rooftop flat', icon: '🌇', line: '2 rooms, 105 m², terrace', ad: ['The terrace is larger than your last flat. So is the view, and so is the wind.', 'You will know the weather before the others do.'], plan: [['Terrace', 0, 0, 100, 20], ['Living', 0, 20, 62, 44], ['Bed', 62, 20, 38, 44]] },
  water: { n: 'House by the water', icon: '🛶', line: '3 rooms, 70 m², garden', ad: ['In the morning a heron stands there and disapproves.', 'The house is small. What stands in front of it is not.'], plan: [['Living', 0, 0, 62, 40], ['Bed', 62, 0, 38, 40], ['Kitchen', 0, 40, 100, 24]] },
  villa: { n: 'Villa', icon: '🏰', line: '9 rooms, 190 m², garage for 4', ad: ['Fourteen heirs, one roof, eleven buckets under it. The buckets are included.', 'The hall wants a party. The heating wants a plumber.'], plan: [['Hall', 0, 0, 70, 44], ['Library', 70, 0, 30, 44], ['Stairs', 0, 44, 100, 20]] },
};
/** Who shows it: [figure, seed, name, first words, first words when you come back] */
export const AGENTS = {
  rent: [['f_office', 1301, 'Frau Kessel', '“Shoe covers are by the door. There were forty of them this morning.”', '“You again. Good. Most people only want it once.”'], ['m_suit', 1302, 'Herr Pohl', '“Please do not ask for the price. It says so, and it hurts me too.”', '“Ah. I had put you in a folder. It was not the bad one.”'], ['m_old', 1303, 'Herr Dudek', '“I live downstairs. I am only here so that somebody nice moves in above me.”', '“I heard you on the stairs. You walk better today.”']],
  sale: [['m_suit', 1311, 'Herr von Trott', '“You are the only one today. The others have been told what it costs.”', '“You have slept on it. In your present bed, I assume.”'], ['f_office', 1312, 'Frau Adler', '“I will be honest with you, because it is quicker. It is a good house and it has faults.”', '“I kept it for you. I tell that to everybody, but with you it is true.”']],
  wg: [['f_sweater', 1321, 'Nele', '“Sit down. Not there, that one is only for looking at.”', '“You came back! Nobody comes back. Bene, somebody came back!”'], ['m_hoodie', 1322, 'Bene', '“We have three questions and no answers. Tea?”', '“I remember you. You were the one who washed the cup.”']],
};
/** People who wait with you: what they say, and what it teaches you (HINT raises the points for one answer). */
export const QUEUE = [
  ['Woman with three folders', '“My eighty-first. I dream of door handles.” She leans closer. “They always ask how long you want to stay. Say long. Nobody wants to climb these stairs again.”', 'long'], ['Man who measures the wall', '“If I take the door off, my sofa fits.” He whispers. “She likes it when you ask about the house. Nobody asks about the house.”', 'house'], ['Student with a rucksack', '“I brought a cake last time. They kept it and took a lawyer.” He sighs. “If they ask about noise, tell the truth. They can hear it anyway.”', 'noise'], ['Couple, whispering', '“We say that we are cousins. It has worked twice.” The other one nods. “Never say that you have a drum.”', 'noise'],
];
/** Three of these are asked. [question, [[answer, points, what they say]…], hint that is worth a point more on the first answer] */
export const ASK = {
  rent: [
    ['“How long do you want to stay?”', [['Until they carry me out', 3, 'It is written down and underlined.'], ['Let us see how it goes', 0, '“We have seen,” and the pen goes back into the pocket.'], ['Longer than the last one', 2, '“That was four weeks. But all right.”']], 'long'],
    ['“And what do you like about it?”', [['How old is the house?', 3, 'For the first time today somebody smiles. It takes ten minutes, and you learn something about coal.'], ['The light', 2, '“It is on, that is all. But thank you.”'], ['It is empty', 1, '“That,” with a look round, “was not easy.”']], 'house'],
    ['“Are you loud?”', [['Only when I fall over things', 3, '“Who does not.” A line in the folder, a friendly one.'], ['Never', 1, '“Everybody says never. Then comes the saxophone.”'], ['Is it a loud house?', 2, 'A pause. Above you somebody drops something round. It rolls for a long time.']], 'noise'],
    ['“The washing machine in the cellar. Whose turn is it on a Sunday?”', [['Nobody’s. It is Sunday', 3, '“Finally.” It sounds like the end of a long search.'], ['Mine?', 0, 'You see a door close, somewhere behind the eyes.'], ['Whoever has socks', 2, 'It is not the right answer, but it is remembered.']], ''],
    ['“Somebody rings at eleven at night and has lost the key. What do you do?”', [['Open. And make tea', 3, '“Tea,” is repeated quietly, like a foreign word.'], ['Ask who it is', 2, '“Correct. It is always Herr Mahler.”'], ['I am asleep by then', 1, '“At eleven. In Berlin.” The head is shaken, but kindly.']], ''],
  ],
  wg: [
    ['“There is a pan in the sink. It is not yours. And?”', [['I wash it', 3, 'They look at each other. Something has been decided.'], ['I write a note', 0, '“We had one who wrote notes. In the end there was more paper than pan.”'], ['I put it on the owner’s bed', 2, 'One of them laughs, the other one does not. It was his pan.']], ''],
    ['“What can you cook?”', [['One dish, but really', 3, '“One is a lot. We rotate.”'], ['Everything', 1, '“Everything. That is what the smoke detector said as well.”'], ['I can do the shopping', 2, '“A person with a bag! Write that down.”']], ''],
    ['“Three in the morning. Music in the kitchen. What do you say?”', [['Turn it up, I will come over', 2, '“Good. But we also have neighbours.”'], ['Can I have headphones?', 1, '“You can have my mother’s.”'], ['Is there anything left to eat?', 3, '“That,” and a finger points at you, “is the right question.”']], 'noise'],
    ['“And why did you leave your last place?”', [['It had a saxophone', 3, 'A long and compassionate silence.'], ['I have not left it yet', 2, '“Two flats! Hide it well.”'], ['Differences', 0, '“Differences,” says somebody, and thinks of a pan.']], ''],
  ],
  sale: [
    ['“Is it a home, or is it a number?”', [['A home', 3, '“Then I will show you where it creaks. Numbers do not want to know that.”'], ['Both', 2, '“At least one of us is honest today.”'], ['What would you do?', 1, '“I rent,” quietly. “In Marzahn. With a view.”']], ''],
    ['“You have seen the damp patch?”', [['It looks like Denmark', 3, '“Everybody says Italy. You have an eye.”'], ['Which one?', 1, '“Then forget that I said it.”'], ['That comes off the price', 2, '“A little,” and the pen moves as if it hurt.']], ''],
  ],
};
export const SAID = {
  no: ['“We will be in touch.” In Berlin that is a whole sentence. Tomorrow there is another viewing.', '“It was close,” and you do not learn how close. Come again tomorrow, people get better.', '“The gentleman with the piano was a little quicker.” The gentleman with the piano looks surprised himself.'],
  yes: ['“You.” That is all. Behind you somebody closes three folders, one after the other.', '“All right. You. Tell the others on the way down, but gently.”', 'The list is folded up and put away. Your name was on it, and it is the only one that is not crossed out.'],
  wg: ['They do not even whisper. “You,” says one. “When?” says the other.', '“You are in. The fridge has five shelves. Yours is the one that smells of nothing yet.”'],
  poor: ['“And you live on what, exactly?” You talk for a while. The pen does not move. “Come back when somebody pays you every week.”'],
  paper: ['“Where are you registered now? … Nowhere. Then I have nothing to write in this box.” First Room 14, then a contract.'],
  black: ['“In cash. All of it.” The notes are not touched. “I would need to know where that comes from. Then I would not want to know it any more.”'],
};
/** What the bank says: Herr Lindner, on the telephone. */
export const BANK = { yes: '“Lindner, Havelkrone. I have your numbers here. They are not beautiful, but they are regular. That is all we ask of anybody.”', no: '“Lindner, Havelkrone. I have your numbers here. All three of them.” A pause. “Come back when it is a few more weeks of wages, or bring more of your own.”', lost: 'The bank has sold %s. There was a letter, and before that there were three. What was left over is on your account, and your key at Rosa-Luxemburg-Platz still fits.', out: 'Four weeks without rent. The lock at %s is new. Your things wait at Rosa-Luxemburg-Platz, and so does your bed.' };
/** What somebody writes who lives in your flat: [text, [answer, cents, change of the condition, what comes back] × 2] */
export const TENANT = [
  ['The washing machine has begun to walk. This morning it stood in the hall and looked at me.', ['I will send somebody', 6000, 0.05, 'He has talked to it. It stays where it is now. Thank you!'], ['Can you hold it?', 0, -0.08, 'I am holding it. I am writing this with one hand.']],
  ['There is a stain on the ceiling. Yesterday it was Denmark, today it is Scandinavia.', ['A plumber comes today', 9000, 0.05, 'It was a duck in the gutter. A real one. It is fine.'], ['Put a bucket under it', 0, -0.12, 'I have put a bucket under it. The bucket now also has a stain.']],
  ['The neighbour says that the balcony is his. He has a drawing from 1974.', ['I will ring him', 0, 0, 'He says you were very polite. He has also drawn you.'], ['Let him have it on Sundays', 0, 0.03, 'We have breakfast there together now. He brings the eggs.']],
  ['May I paint the kitchen? I am thinking of a colour that does not exist yet.', ['Yes, I will pay the paint', 4000, 0.08, 'It is done. You have to stand in it to believe it.'], ['White', 0, 0, 'White. I will tell the kitchen gently.']],
  ['The heating makes a noise like a very small orchestra. It is not good, the orchestra.', ['Somebody will come and bleed it', 3500, 0.04, 'It is quiet now. I miss the oboe.'], ['Sing along', 0, -0.06, 'I did. The house has given me a warning.']],
  ['I have found eleven keys and none of them fits anything. Are you missing a house?', ['Keep them safe', 0, 0, 'They hang on a nail now. It looks as if I owned Spandau.'], ['One is for the cellar', 0, 0.02, 'It was! There is a canoe down there. Is it yours?']],
];
/** What there is to do in your own four walls: kind → [label, minutes, texts by day] */
export const DOING = {
  view: { wg: ['A window on the other side has a cat in it. It has been looking at you for a week.', 'Down there somebody rings a bell and nobody opens. Then somebody opens and nobody is there.'], platte: ['You can see the weather come from Poland and the S-Bahn leave for it.', 'One light after the other goes on. From up here it looks as if they had agreed on it.', 'Far away the television tower blinks. You blink back.'], altbau: ['Opposite somebody waters geraniums and hits exactly the postman.', 'Two people carry a sofa, then the sofa carries one of them.', 'A tree, a bicycle, a shouted name. Nobody turns round, or everybody.'], loft: ['Between two chimneys lies a piece of sky that is only yours.', 'A van reverses for eight minutes. Everybody helps. That is the problem.'], dak: ['Berlin has no edge from up here. It just gets tired at some point.', 'The wind tries on your jacket. You hold on to it.', 'Roofs, cranes, roofs. Somewhere down there somebody is looking up.'], water: ['The heron stands there and says nothing, very clearly.', 'A boat goes past, slowly, with a dog in front who is the captain.', 'The water has the colour of tea today. So does the tea.'], villa: ['The garden has not been asked for years, and it has come up with ideas of its own.', 'A squirrel crosses the lawn as if it had an appointment.', 'You count the trees. One of them is new, or it has moved.'] },
  rest: { wg: 'You sit in the kitchen. Four people come in one after the other, open the fridge, look, and close it again.', platte: 'Somebody above you is vacuuming. It goes from left to right, and then for a long time nowhere.', altbau: 'The ceiling is so far up that a thought gets there late.', loft: 'You say something out loud. The hall says it as well, a little better.', dak: 'It is very quiet. Then you notice that it is not, you are only high up.', water: 'The house creaks like a boat that has thought better of it.', villa: 'You sit in one of nine rooms. In the other eight somebody might be sitting too.' },
};
