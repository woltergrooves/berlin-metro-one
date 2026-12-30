// Berlin Life — data/records: the records that you can find, swap, play and keep (roadmap 41). All of them, and everybody on them, are invented. What one copy is like and where it comes from: state/Goods.js.
//   RECORDS  [id, title, who, year, style, worth in cents when it is in good order, colour of the sleeve, colour of the print, what it sounds like]
//   STYLE    how somebody asks for it · SCRAWL what stands on a copy or lies in it · DIG what is said over a crate · SHOP the man at Rille · SWAP two people and two records
// A balloon holds at most 420 characters, an answer 64. New record = one line.
export const STYLE = { soul: 'soul', kraut: 'long German journeys', beat: 'beat from the East', techno: 'techno', jazz: 'jazz', schlager: 'songs for the kitchen', punk: 'punk', odd: 'things that are not music' };
export const RECORDS = [
  ['nachtbus', 'Nachtbus nach Buch', 'Rita Falter', 1974, 'soul', 2600, '#2b2f55', '#f0c96a', 'A voice like a warm radiator, and behind it somebody hits a bus seat'],
  ['warmbad', 'Warmbad', 'The Moabit Three', 1971, 'soul', 4200, '#b5452f', '#f6e7c9', 'Four of them. They could not agree on who was too many'],
  ['treppe', 'Meet Me on the Stairs', 'Lonnie Kasulke', 1968, 'soul', 6800, '#1f4a44', '#f2e3b3', 'An American who came for two weeks and stayed for a woman and a lawsuit'],
  ['kellerlicht', 'Kellerlicht', 'Dorit & die Sicherungen', 1977, 'soul', 1500, '#7a2338', '#ffd98a', 'You can hear the light flicker. It was the light'],
  ['sonntags', 'Sundays I Am Closed', 'Marlies Quandt', 1973, 'soul', 3100, '#d98a2e', '#2b1a12', 'She only recorded it once. She said once was enough for everybody'],
  ['umspannwerk', 'Umspannwerk', 'Fernfeld', 1973, 'kraut', 9200, '#12343b', '#7fe0c8', 'Twenty-two minutes, one chord. At minute seventeen something wonderful happens to it'],
  ['autobahn', 'Raststätte, zweimal', 'Gebrüder Ampel', 1975, 'kraut', 3800, '#e6e0cf', '#c23a24', 'Two brothers, two keyboards, and a waitress who asks what it is going to be'],
  ['erdkabel', 'Erdkabel', 'Kollektiv Lötzinn', 1972, 'kraut', 12500, '#3a2a55', '#ff9d5c', 'Three hundred were pressed. Two hundred of them warped in one car, on one Sunday'],
  ['mond', 'Der Mond hat keine Klingel', 'Pechstein und Sohn', 1970, 'kraut', 5400, '#0f1730', '#e9e6da', 'The son was four. He plays the bell'],
  ['wartezimmer', 'Wartezimmer', 'Institut für Wetter', 1978, 'kraut', 2900, '#9fb8b0', '#1c2a2a', 'It was made to be played at the dentist’s. The dentist returned it'],
  ['lunik', 'Tanz mit Lunik', 'Die Kosmos-Combo', 1965, 'beat', 1900, '#c8321f', '#fdf3d6', 'Four men in one kind of jumper. The guitar is faster than was allowed'],
  ['havel', 'Havel, bitte kommen', 'Quartett 66', 1966, 'beat', 2300, '#2f6f8f', '#fff2c4', 'A love song to a river. The river was told to change the second verse'],
  ['ferien', 'Ferien im Betonwerk', 'Uschi Wegner', 1969, 'beat', 1200, '#e0b33a', '#23303a', 'Everybody’s aunt had it. Everybody’s aunt says she never did'],
  ['transit', 'Transit', 'Die Zaungäste', 1981, 'beat', 4700, '#50565c', '#f0c419', 'One side was forbidden. Nobody ever found out which one'],
  ['plattenbau', 'Fenster zum Hof 14', 'Gruppe Fahrstuhl', 1984, 'beat', 2700, '#b8b0a0', '#7a2f2a', 'Recorded in a stairwell in Marzahn. On track three a neighbour joins in'],
  ['turbine', 'Turbine 4', 'Haltestelle', 1992, 'techno', 5200, '#17181a', '#ff7a3c', 'White label, stamp on it by hand. It smells of a cellar that does not exist any more'],
  ['ostkreuz', 'Morgens am Ostkreuz', 'M. Lindner', 1995, 'techno', 3600, '#ffc24a', '#17181a', 'Whoever has heard it at six in the morning asks for it by humming'],
  ['nebel', 'Nebelmaschine defekt', 'Raum 3', 1993, 'techno', 7400, '#dfe3e2', '#22262a', 'Hard, fast, and in the middle somebody opens a window'],
  ['stempel', 'Stempel verwischt', 'Unknown', 1994, 'techno', 14800, '#26282c', '#d9d2bf', 'Nobody knows who made it. Four people say it was them'],
  ['funkloch', 'Funkloch', 'Kante & Kante', 2001, 'techno', 1700, '#5b7f95', '#f3f0e4', 'Made on a night train, with headphones, for people with headphones'],
  ['bassgeige', 'Die Bassgeige zieht um', 'Trio Umlauf', 1959, 'jazz', 8300, '#d8c7a0', '#7a1f1c', 'You hear the stairs, the landlord, and then the best eight minutes of that year'],
  ['regenmantel', 'Regenmantel', 'Ellen Straub', 1963, 'jazz', 6100, '#3b4a5a', '#e8dcc0', 'She sings as if she had to be quiet because of the children'],
  ['quasimodo', 'Late, Later, Kantstraße', 'Bernie Holz Quintet', 1967, 'jazz', 4400, '#1d3a2a', '#e6c24a', 'In the second solo a glass breaks. They all wait for it'],
  ['tauben', 'Tauben über Tegel', 'Orchester Hansaplatz', 1961, 'jazz', 2100, '#a8c0cc', '#3a2a22', 'Twenty men play as softly as they can. It is louder than you think'],
  ['nachtigall', 'Nachtigall mit Husten', 'Fritzi Blau', 1957, 'jazz', 10900, '#6a2a45', '#f7dfe0', 'She really had a cough. They left it in, and that is why people cry'],
  ['sahne', 'Mit Sahne, bitte', 'Horst Kessel', 1966, 'schlager', 600, '#f3c9cf', '#a3243b', 'Eleven songs, nine of them about cake'],
  ['capri', 'Capri liegt bei Köpenick', 'Die Seerosen', 1962, 'schlager', 900, '#4aa3b5', '#fff6df', 'Your fingers know it before you do'],
  ['telefon', 'Am Apparat ist Gisela', 'Gisela Mertens', 1970, 'schlager', 700, '#e8803a', '#fff3d0', 'She rings him up for thirty-four minutes. He never says a word'],
  ['wackel', 'Wackeldackel', 'Onkel Pit', 1973, 'schlager', 400, '#7a9a3a', '#fffbe6', 'For children. It has been played by adults, one can tell from the scratches'],
  ['heimweh', 'Heimweh hat Hausverbot', 'Conny Voss', 1968, 'schlager', 1400, '#8a2a2a', '#f4e2b0', 'It is terrible, and then comes the chorus'],
  ['rechnung', 'Zahlen, bitte', 'Mahnbescheid', 1980, 'punk', 5900, '#f2efe4', '#c21f1f', 'Fourteen songs in nineteen minutes. The last one is the longest: they were looking for the end'],
  ['besetzt', 'Besetzt', 'Kein Anschluss', 1981, 'punk', 7700, '#101214', '#e8e4d6', 'The sleeve was folded by hand, by eleven people, in a house that was not theirs'],
  ['hausmeister', 'Der Hausmeister tanzt', 'Kehrwoche', 1983, 'punk', 3300, '#e0d63a', '#1a1a1a', 'The caretaker is really on it. He did it for a crate of beer and then for its own sake'],
  ['ampel', 'Rot heißt Rot', 'Die Mitläufer', 1982, 'punk', 2400, '#c8321f', '#17181a', 'About traffic lights. It is meant entirely seriously'],
  ['ringbahn', 'Ringbahn, eine Runde', 'Field recording', 1979, 'odd', 3500, '#6f7a70', '#efe9da', 'Sixty minutes of train on two sides. At Westkreuz you turn it over'],
  ['voegel', 'Vogelstimmen der Müllkippe', 'Dr. H. Sperling', 1964, 'odd', 1600, '#7f8a4a', '#fff4d6', 'He names every bird, and he is disappointed by most of them'],
  ['schreib', 'Learn to Type in Ten Lessons', 'Institut Rehfeld', 1960, 'odd', 800, '#c9b48a', '#2a3a4a', 'A bell, a voice, a bell. In lesson seven she asks if anybody is still there'],
  ['tresor', 'Safety at the Rolling Mill', 'VEB Lärmschutz', 1976, 'odd', 2200, '#3f6f7f', '#ffd76a', 'Dangerous sounds, one after another, in stereo. It is danced to by now'],
];
/** What somebody has left on a copy: `state/Goods.js` gives every copy one of them, and it keeps it. */
export const SCRAWL = ['On the back in ballpoint: “For Ulla. Do not lend.”', 'In the sleeve lies a tram ticket from 1988, punched twice.', 'It has a stamp: “Jugendklub Pankow, bitte zurückgeben”.', 'Somebody has written marks next to the songs. Track four got a 1.', 'It smells of cigars and of a very good cellar.', 'A phone number on the label, six digits. It is too short by now.', 'The corner has been chewed. By a dog, or by somebody in love.', 'Inside there is a pressed flower, exactly in the size of the hole.', 'A price from a department store that has not existed since the Wall.', 'Two names in a heart. One of them has been crossed out, very neatly.', 'It says “Side B!!!” on side A.', 'Somebody has drawn a moustache on the singer. It suits her.', 'In the run-out groove somebody has scratched “gute Nacht”.', 'The sleeve has been mended with plasters. Real ones, with little bears.', 'A letter is stuck inside: “You were right about the third song.”', 'It was in a flood once. You see how high the water stood: up to the drummer.'];
export const DIG = {
  hi: ['You begin at the front, like everybody. The good ones stand at the back, everybody knows that too.', 'Your thumb already knows how it goes. Flip, flip, flip, stop.', 'Next to you somebody is going through the other crate, half a second faster.', 'It smells of cardboard and of other people’s living rooms.'],
  none: 'That was the crate. You have been through all of it, and your thumb is grey.', got: ['You hold it a little too tightly on the way out.', 'Under the arm with it. The day now has a soundtrack.', 'You already know who you will play it to.'], poor: 'You look at the price, then at the ceiling, then you put it back where nobody looks.',
};
export const SHOP = {
  hi: ['“Everything on the left is sorted. Everything on the right is honest.” He does not look up from the record that he is cleaning. “Hartmut. Rille and son. I am the son.”', ['I am only looking']], again: ['“You again. Good. I have washed three of them since then.”', '“Careful, the crate on the right bites. There is a nail.”', '“Do you hear that? No? Exactly. That is what a clean one sounds like.”', '“My father sold needles in here. For sewing. I kept the sign.”'],
  talk: ['“People ask what it is worth. I ask how often they have listened to it. Mostly that is the end of the talk.”', '“A cracked one still plays. It only counts along.”', '“There is one without a name on it, from ninety-four. The stamp is smudged. If you see it: do not shout. Just breathe.”', '“On Saturdays they come to swap. They say they are only looking as well.”', '“Whoever plays in the evening should buy in the morning. In the evening you buy what is loud.”'],
  sat: '“Saturday,” says Hartmut. “Today the money stays in the pocket. Today it is one for one.”',
};
export const SWAP = {
  ask: ['“Show me yours, I will show you mine.” It is {b}. {how}', '“I would give this away. Not to everybody.” {b}. {how}', '“Two copies at home, one heart.” {b}. {how}'], none: '“Nothing with you? Then come back with something under your arm.”',
  yes: ['“Done.” Neither of you lets go for a second. Then both do, at the same time.', '“You will regret it,” they say, beaming, and mean themselves.', '“Fair,” they say. It is the highest thing one can say here.'], no: ['“That is not a swap, that is a donation.” It is said kindly.', '“Hm. No. Mine would be offended.”', '“I have that one four times. I use it for the plants.”'], done: '“One a day,” they say. “Otherwise it is trade.”',
};
