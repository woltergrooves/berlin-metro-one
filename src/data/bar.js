// Berlin Life — behind the bar and in front of the night (roadmap 25): the bar Nachttarif in Manteuffelstraße. Words, drinks, guests, acts and halls. What happens: life/Bar.js. Rooms: life/barrooms.js.
// The house is real, the bar and everybody in it are invented. A balloon holds at most 420 characters, an answer 64.
export const DOOR = { id: 'bar', door: [1026.13, 2518.53, 1.06], name: 'NACHTTARIF', sub: 'Bar · unten: Keller', col: '#3a1f22', sign: '#1d1416', ink: '#f0b45a', map: { icon: 'glass' } };
/** Every evening from 18 to 2, on Friday and Saturday until 4. */
export const WHEN = [[1, 12, 79, 36, 52], [1, 12, 48, 36, 56]];
/** What stands behind the counter. from = from which step it is asked for · tap = you pour it yourself · cup = how it looks: [shape, colour, foam] */
export const DRINKS = {
  pils: { n: 'Pils', many: 'Pils', tap: 1, from: 0, cup: ['tall', '#e0a22e', 1] }, dark: { n: 'dark beer', many: 'dark beers', tap: 1, from: 0, cup: ['mug', '#4a2412', 1] },
  mate: { n: 'Mate', many: 'Mates', from: 0, cup: ['bottle', '#8a5a1e', 0] }, water: { n: 'tap water', many: 'tap waters', from: 0, cup: ['tall', '#cfe2ea', 0] },
  wine: { n: 'red wine', many: 'red wines', from: 1, cup: ['wine', '#5a1020', 0] }, korn: { n: 'Korn', many: 'Korn', from: 1, cup: ['shot', '#e6ecee', 0] }, tonic: { n: 'gin and tonic', many: 'gin and tonics', from: 2, cup: ['tall', '#dfe9e2', 0] },
};
/** Guests: figure, name, how they say it ({} = what they want). They never order the same evening twice. */
export const GUESTS = [
  ['m_hoodie', 'Momo', '“{}. And a stool that does not listen.”'], ['f_office', 'Frau Lindholm', '“{}, please. I have been polite since eight this morning.”'], ['m_old', 'Herr Bartsch', '“{}. As always. You are new, so I say it out loud.”'],
  ['f_long', 'Ines', '“{}! And whatever that man over there is not having.”'], ['m_suit', 'Dr. Wolter', '“{}. The receipt says office supplies.”'], ['f_stripe', 'Bahar', '“{}. I am paying for my sister. She does not know yet.”'],
  ['m_parka', 'Knut', '“{}. I cycled here. Uphill. In Berlin. Ask me how.”'], ['f_old', 'Frau Zick', '“{}, young person. Full. I can see the line from here.”'], ['m_shirt', 'Eric', '“{}. My train was cancelled, so I live here now.”'],
  ['f_club', 'Yara', '“{}. Quick, before my song is over. It is not even on.”'], ['f_sweater', 'Pauline', '“{}. One of them is for courage.”'], ['m_club', 'Dragan', '“{}. I play later. Do not tell anybody, I have told everybody.”'],
];
export const IRMI = {
  met: ['“I am Irmi. Thirty-one years behind this counter. One of us two is holding a glass, and it is not you.”', ['I am looking for work', 'Only looking']],
  how: ['“Listen once, remember, bring it. Beer you pour yourself: open the tap, close it when the foam sits on the line. Too early is stingy, too late is my floor. If you have to ask twice, ask. But they notice.”', 'I am ready'],
  steps: ['“You begin with beer, Mate and water. Even I began with water.”', '“You no longer drop things. From today there is wine and Korn as well.”', '“You take the evening shift. More people, more wishes, and I sit down for once.”', '“You hold the keys tonight. I am here as a guest. God help us both.”'],
  none: ['“You were here today. Go and be a guest somewhere.”', 'All right'], done: ['“Chairs up,” says Irmi. “Whoever still has a glass has a home as well.”', 'Good night'], good: ['“They were quiet. Do you know when guests are quiet? When everything is right.”', 'Good night'], bad: ['“That was not nice. It was also not the last evening of mankind. Tomorrow.”', 'Tomorrow'],
};
/** One thing a night that is not in the glass: what happens, three answers (the first is the right one, Bar.js mixes them), what comes of it. */
export const TROUBLE = [
  ['Herr Bartsch orders his ninth. He is holding on to the counter as if it were moving.', ['A water, and call him a taxi', 'It is his money', 'Send him out into the cold'], 'He drinks the water in one go. “That one is good,” he says. “What is it?”'],
  ['Two boys with very new beards. “Two Pils.” One of them says it to the ceiling.', ['Ask for their papers', 'Pour them small ones', 'Ask what their mothers think'], '“They are at home,” he says. “With my homework,” says the other. They take two Mates.'],
  ['A man has moved his stool closer to Ines three times now. She has moved hers four times.', ['Stand between them and take his order', 'Turn up the music', 'They will sort it out'], 'He orders the bill. Ines orders nothing for a while and then two, one for you. You pour yours away.'],
  ['The card machine says: no connection. Eleven people want to pay.', ['Write it down, names and all', 'Everybody out', 'Tell them it is free'], 'By Sunday all eleven have paid. One of them twice, by mistake, as he says.'],
  ['Somebody has been crying in the toilet for a quarter of an hour. There is a queue.', ['Knock, and put a glass of water by the door', 'Tell her to hurry', 'Hang up a sign: out of order'], 'She comes out with the empty glass and washes it herself.'],
  ['The neighbour from the first floor, in a dressing gown. He does not shout. That is the worst of it.', ['Close the windows and turn it down', 'Offer him a Korn', 'Tell him it is Kreuzberg'], '“Thank you,” he says, and looks round. “Nice in here, by the way. I have never been.”'],
  ['A purse lies under stool four. Two hundred euros, a library card, a photograph of a goose.', ['Behind the counter with it, and a note on the door', 'Ask loudly whose it is', 'Take a finder’s share'], 'Three people ask for it. Only one of them knows about the goose.'],
];
export const ZORA = {
  met: ['“Zora Vielhaber. I make evenings. This phone is for people who want to play, that one for people who want to be paid, and this one is my mother. Can you put up a poster straight?”', ['Straight enough', 'Another time']],
  how: ['“It goes like this. You choose who plays, where, and what it costs. Then you hang five posters, on the columns, not on trees. And on the evening itself you are there, because something always happens. If nobody comes, that was you. If too many come, that was you as well.”', 'Show me who there is'],
  steps: ['“Small first. The cellar under our feet: sixty people, if they like each other.”', '“You may have the coach house now. A hundred and forty. There the sound is a matter of opinion.”', '“The old laundry. Three hundred. Do not look down while you do it.”', '“You no longer ask me, I ask you. That is called a career. It feels like a cold.”'],
  none: ['“One evening at a time, and not every week. People have to miss it.”', 'Later, then'], wait: 'Your evening is set. Posters first, then be here at nine.', missed: 'It took place without you. Somebody held the door who should not be holding doors. Zora',
};
/** Who plays: name, what, draw = how many come at eight euros when everything is right, words = what Zora says (that is where you hear the number), on = weekdays they work best (0 = Monday), size = how old you have to be in the trade */
export const ACTS = [
  { n: 'Trio Kellerassel', what: 'jazz, very low', draw: 45, on: [0, 1, 2, 3], size: 0, words: 'Forty friends, all of them loyal, none of them under fifty. They come on weekdays. On Saturday they are tired' },
  { n: 'Lena & der Strom', what: 'songs about power cuts', draw: 62, on: [3, 4], size: 0, words: 'Fills the cellar exactly, if it is Thursday or Friday. She counts the people from the stage. Out loud' },
  { n: 'Die Nachzügler', what: 'eleven brass players', draw: 85, on: [4, 5, 6], size: 0, words: 'Eleven on stage, and each one brings a family. The cellar is too small for that, at the weekend in any case' },
  { n: 'DJ Hausordnung', what: 'house, by the rules', draw: 130, on: [4, 5], size: 1, words: 'A hundred and more on a Friday or Saturday. On a Tuesday it is him and the lamp' },
  { n: 'Ostwind Elf', what: 'post-punk with one accordion', draw: 115, on: [2, 3, 4], size: 1, words: 'Sold out a coach house once. Nearly. In the middle of the week, students, thin wallets' },
  { n: 'Lesebühne Lampenfieber', what: 'six people read, one cries', draw: 70, on: [0, 1, 2, 6], size: 1, words: 'Seventy, on a Sunday or early in the week. They sit. Think of chairs' },
  { n: 'Kombinat Kumbia', what: 'cumbia from Lichtenberg', draw: 250, on: [4, 5], size: 2, words: 'Two hundred and fifty at the weekend and nobody goes home alone. Or at all' },
  { n: 'Große Wäsche', what: 'a disco on washing machines', draw: 290, on: [5], size: 2, words: 'Only on Saturday, only big. Three hundred, and they pay for it' },
  { n: 'Fräulein Rauschen', what: 'noise, tenderly', draw: 95, on: [1, 2, 3], size: 2, words: 'Not a hundred. But those hundred would sell a kidney. In the week, please' },
];
export const HALLS = [{ n: 'the cellar here', cap: 60, W: 10, D: 13, H: 3.0, wall: '#6a4a3e' }, { n: 'the coach house', cap: 140, W: 13, D: 18, H: 4.6, wall: '#8a6a52' }, { n: 'the old laundry', cap: 300, W: 17, D: 23, H: 5.6, wall: '#9fb0ae' }];
export const PRICES = [500, 800, 1400];
/** The columns: where a poster belongs. Places on the pavement by the stations. */
export const COLUMNS = [['Kottbusser Tor', 624.7, 2281.2], ['Görlitzer Bahnhof', 1279, 2284.7], ['Schlesisches Tor', 2226.9, 2118.2], ['Hermannplatz', 1006.7, 3679.4], ['Schönleinstraße', 849.8, 2955.7]];
/** Three things go wrong on every evening: what, three answers (the first is the right one), what comes of it. */
export const EVENING = [
  ['{act} should have been on stage for ten minutes. In the dressing room: silence, and a hairdryer.', ['Knock, and say how many people are standing there', 'Turn off the light in the dressing room', 'Go on stage and sing yourself'], '“That many?” The hairdryer stops. Two minutes later they begin.'],
  ['Bang. Dark. Somebody has plugged a waffle iron into the same socket as the amplifier.', ['Waffle iron out, fuse in', 'Ask everybody to hum', 'Call Zora'], 'The light comes back, and for a moment they clap for the fuse.'],
  ['Herr Velten from the house next door, with a decibel meter in a leather case. “Ninety-four,” he says. “At the kitchen window.”', ['Turn down the bass and shut the yard door', 'Say the thing is broken', 'Give him a free ticket for the first row'], '“Eighty-one,” he says after a while. He sounds almost disappointed.'],
  ['Thirty people are outside without a ticket. One of them knows somebody who knows you.', ['Let in as many as go out', 'All in, squeeze up', 'Nobody, out of principle'], 'It takes an hour. It is the friendliest queue of the week.'],
  ['The sound man has gone home. He left a note: “Everything is on three.”', ['Stand in the middle and set it by ear', 'Put everything on ten', 'Leave everything on three'], 'After the second song somebody nods to you without knowing why.'],
  ['Somebody has gone white in the front row and is sliding down the wall.', ['Out to the air with her, water, stay there', 'Make room and carry on', 'Ask for a doctor over the microphone'], '“I forgot to eat,” she says. “Since yesterday.” Ten minutes later she is dancing again, with a pretzel.'],
  ['The till is eighty euros short. The boy at the door looks at his shoes.', ['Count it again with him, in peace', 'Take it out of his wages', 'Say nothing and remember it'], 'It was under the stamp pad. He breathes out for the first time in an hour.'],
];
