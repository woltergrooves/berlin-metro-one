// Berlin Life — who you can be (roadmap 13b): colours, childhood, what you were until yesterday, skills, what a district knows you for. Rules: src/state/Self.js
// Talks up to 420 characters, answers up to 64 (tools/life/check.mjs).

// ── Looks ── index 0 = as the figure was made. Colours are what you should see, People.js finds the way there.
export const BODIES = ['m_hoodie', 'f_long', 'm_shirt', 'f_sweater', 'm_parka', 'f_stripe', 'm_club', 'f_club', 'm_suit', 'f_office', 'm_old', 'f_old'];
export const LOOKS = {
  skin: ['Skin', [null, '#f0c8ac', '#dca47e', '#c08458', '#96603c', '#6b4229', '#472b1c']],
  hair: ['Hair', [null, '#17130f', '#4a2f1c', '#8a5a32', '#cfa45c', '#a8431c', '#b9b7b2', '#2f5fb0', '#c4487f', '#3f8f5a']],
  top: ['Top', [null, '#1d2024', '#e9e5da', '#7d8288', '#2f4a6b', '#8b2f2c', '#3f5f3f', '#c8952a', '#5f4a7d', '#c4697f', '#2f7f7a', '#6b4a30']],
  legs: ['Trousers', [null, '#1a1c20', '#2f3f5c', '#5a7090', '#55585c', '#8a7a5c', '#3f4a34', '#e0dccf']],
  shoes: ['Shoes', [null, '#141416', '#eeeae0', '#6b4428', '#b3302a', '#c8952a', '#2f5f8f']],
};
/** The sleeve and the hand with the telephone, for index 0. */
export const PLAIN = { sleeve: '#4c5661', skin: { m_club: '#4b3021', f_club: '#5c3b29', m_hoodie: '#b97f55', f_long: '#cf9a76', m_shirt: '#d09a72' } };

// ── Youth: six plain questions, all may be skipped (ui/Creator.js) ── a: { key: [what you choose, what it gives you] }. `from` uses the same words as SAY.from in life/story.js: later you can say something else.
export const KID = [
  { id: 'from', q: 'Where did you grow up?', a: { bus: ['In a small town with one bus', { legs: 10 }], sea: ['By the sea', { health: 4 }], here: ['In Berlin, I was only away', { talk: 10 }], far: ['In another country', { smarts: 4 }] } },
  { id: 'home', q: 'What was it like at home?', a: { radio: ['Cosy, the radio was always on', { smarts: 3, mood: 2 }], kids: ['Busy: four children, one bathroom', { talk: 12 }], quiet: ['Very quiet', { smarts: 5, mood: -3 }], dog: ['We had a dog and a garden', { mood: 5, legs: 8 }] } },
  { id: 'school', q: 'What were you good at in school?', a: { sums: ['Maths', { smarts: 8 }], excuses: ['Talking my way out of things', { talk: 20 }], running: ['Sports', { legs: 20, health: 3 }], drawing: ['Drawing', { looks: 3, mood: 3 }] } },
  { id: 'trouble', q: 'What did you get into trouble for?', a: { car: ['Driving the neighbour’s car', { drive: 25 }], twin: ['Telling tall stories', { talk: 25 }], away: ['Running away from home', { legs: 20 }], none: ['Nothing, I was well behaved', { smarts: 5 }] } },
  { id: 'wages', q: 'What was your first job?', a: { ice: ['Selling ice cream', { talk: 10, mood: 3 }], move: ['Helping people move house', { health: 6, legs: 10 }], books: ['Working in the library', { smarts: 6 }], band: ['Lights and sound for a band', { mood: 4, looks: 2 }] } },
  { id: 'left', q: 'What did you leave behind?', a: { some: ['Somebody I love', { mood: -4, smarts: 2 }], debt: ['A small debt at the bakery', { talk: 5 }], cat: ['My cat and my records', { mood: 3 }], none: ['Nothing', { mood: 2, health: 2 }] } },
];
/** A few lived days later somebody writes about what you left behind. [from, name, text, answers: [you, they, bond, what it does]] */
export const LEFT = {
  some: ['home', 'A number you know', 'Your key is still on the hook here. I am not saying anything. I am only saying where it is.', [['Leave it there', 'It is not in the way.'], ['I should have told you', 'Yes. But you write now. I will make tea, for no reason.']]],
  debt: ['thiele', 'Bakery Thiele', 'Good day. It is about the twelve euros. With interest it would be twelve euros. Take your time. Thiele.', [['Send the twelve euros', 'Received. Now we are even, and it is a bit of a pity.', 0, 'me:thiele'], ['Next month', 'I bake every day. I have time.']]],
  cat: ['home', 'The one with your records', 'The cat sits on the record player and goes round with it. We have switched it off now. She looks disappointed.', [['Side B is calmer', 'You are right. She is asleep on the Schubert.'], ['Does she miss me?', 'She misses the thirty-three. The forty-five makes her dizzy.']]],
  none: ['lost', 'Lost property office', 'Good day. A scarf was found on your seat in the train. Is it yours? We keep it for six weeks.', [['Yes, please send it', 'It is on its way. It scratches a little, says my colleague.'], ['It is not mine', 'Then somebody else is cold. We keep looking.']]],
};

// ── What you did before Berlin ── about = the line on its card (ui/Creator.js) · do = the true answer when somebody asks (SAY.do in life/story.js; `real` = tell, what, heard)
// cents and had = what you had with you · bag = things · gives = once, values and skills. The first lead of everybody: src/data/leads.js. The first one is chosen until you choose.
export const PAST = {
  student: { n: 'Student', about: 'You study in Berlin, mostly at night.', do: 'real', tell: 'I study', what: 'study', heard: '“A student! I have told them all to be quiet after ten.”', card: 'Student, in principle', cents: 4500, had: 'forty-five euros and lecture notes with coffee on them', bag: ['skript'], gives: { smarts: 8, talk: 5 } },
  cook: { n: 'Cook', about: 'You worked in kitchens and can feed forty people.', do: 'cook', card: 'Cooks. Also celery', cents: 6000, had: 'sixty euros and an apron that has seen things', bag: ['schuerze'], gives: { health: 4, mood: 2 } },
  fired: { n: 'Office worker, just fired', about: 'You had a desk and a salary until last Friday.', do: 'computers', card: 'Available', cents: 14000, had: 'a hundred and forty euros and a cardboard box with a mug in it', bag: ['karton'], gives: { smarts: 4, looks: 4, mood: -8, drive: 20 } },
  dj: { n: 'DJ', about: 'You play records. Berlin is where that counts.', do: 'music', card: 'Plays until somebody nods', cents: 5500, had: 'fifty-five euros and two hundred tracks on a stick', bag: ['stick'], gives: { looks: 5, mood: 3 } },
  artist: { n: 'Artist', about: 'You draw and paint, and hope that somebody buys it.', do: 'real', tell: 'I draw', what: 'draw', heard: '“An artist, they said. I have taken my picture off the wall, to be safe.”', card: 'Draws chairs', cents: 3500, had: 'thirty-five euros and a sketchbook that is nearly full', bag: ['skizzen', 'spray'], gives: { smarts: 3, looks: 3 } },
  actor: { n: 'Actor without a role', about: 'You had a few small roles and want bigger ones.', do: 'real', tell: 'I act', what: 'act', heard: '“An actor, I heard. So which of all this was you?”', card: 'Also lies on floors', cents: 4000, had: 'forty euros and a script with one line marked in yellow', bag: ['rolle'], gives: { talk: 25, looks: 6 } },
  nurse: { n: 'Nurse', about: 'You looked after people, often through the night.', do: 'real', tell: 'I am a nurse', what: 'look after people', heard: '“A nurse! I have been keeping my knee for you since Tuesday.”', card: 'Can count and hold a hand', cents: 6500, had: 'sixty-five euros and a pair of hospital clogs', bag: ['clogs'], gives: { health: 6, mood: -2, legs: 15 } },
  lorry: { n: 'Lorry driver', about: 'You drove lorries all over Europe.', do: 'drive', card: 'Goes round low bridges', cents: 7000, had: 'seventy euros and a thermos that has been to Portugal', bag: ['thermos'], gives: { drive: 45, health: -4 } },
  keeper: { n: 'Goalkeeper, the reserve', about: 'You were the second goalkeeper of a small club.', do: 'real', tell: 'I keep goal', what: 'keep goal', heard: '“In goal! I threw you an apple. You did not even move.”', card: 'Clean sheet since 2015', cents: 5000, had: 'fifty euros and a pair of gloves, as good as new', bag: ['handschuhe'], gives: { legs: 25, health: 6 } },
  walz: { n: 'Travelling carpenter', about: 'You travel from job to job with your tools and a black hat.', do: 'real', tell: 'I am a carpenter', what: 'saw things in half', heard: '“A carpenter. My table has been waiting for one. On three legs.”', card: 'Leaves no nail', cents: 3000, had: 'thirty euros, a black hat and a twisted stick', bag: ['stenz', 'cw_hat'], gives: { health: 6, legs: 15 } },
  heir: { n: 'Heir without money', about: 'Your family had money. Then there was a letter from a lawyer.', do: 'nothing', card: 'Formerly somebody', cents: 9000, had: 'ninety euros and a signet ring with a stone made of glass', bag: ['ring'], gives: { looks: 8, talk: 10, mood: -6 } },
  monk: { n: 'Former monk', about: 'You lived in a monastery for years and have just left it.', do: 'real', tell: 'I was in a monastery', what: 'keep quiet', heard: '“From a monastery! And I have been swearing on the stairs since Monday.”', card: 'Good at silence', cents: 2500, had: 'twenty-five euros and six jars of honey', bag: ['honig'], gives: { mood: 8, smarts: 6, health: 4 } },
};
export const THINGS = { skript: ['Lecture notes with coffee', '📓'], schuerze: ['Your apron', '👨‍🍳'], stick: ['A stick with two hundred tracks', '🎚️'], skizzen: ['Sketchbook', '📒'], karton: ['Box from the office', '📦'], rolle: ['Script, one line marked', '📜'], clogs: ['Hospital clogs', '👟'], thermos: ['Thermos, well travelled', '🫖'], handschuhe: ['Goalkeeper’s gloves', '🧤'], stenz: ['Twisted walking stick', '🪵'], ring: ['Signet ring, glass', '💍'], honig: ['Six jars of honey', '🍯'] };

// ── Skills ──
export const STEPS = [0, 30, 90, 200, 380, 650];
export const SKILLS = {
  drive: { n: 'Driving', icon: '🚗', how: 'Kilometres without a dent', up: ['You take corners a little later now', 'The car does what you mean, not what you do', 'You park in one go. Somebody saw it', 'You and wet cobbles have come to an understanding', 'Taxi drivers nod at you'] },
  legs: { n: 'Legs', icon: '👟', how: 'Running, straight on, until it hurts', up: ['The first hundred metres are for free now', 'You catch trams that had already given up on you', 'Stairs. You did not even notice them', 'You run past people who are running', 'You could run to Potsdam. You will not, but you could'] },
  talk: { n: 'Smooth talking', icon: '💬', how: 'Telling people things that are not quite so', up: ['People have stopped asking twice', 'You begin to believe it yourself. Careful', 'You could sell a Berliner a weather forecast', 'Officials say “understandable” when you talk', 'You have never been here, and three people can prove it'] },
};
export const VALUES = { health: ['Health', '❤️', ['Held together by coffee', 'A bit pale', 'All right', 'In good shape', 'Disgustingly fit']], mood: ['Mood', '🌤️', ['Do not ask', 'Overcast', 'Fine, thank you', 'Whistling', 'Suspiciously happy']], smarts: ['Smarts', '📚', ['Reads the signs', 'Asks good questions', 'Knows a thing or two', 'Corrects people', 'Corrects plaques']], looks: ['Looks', '🪞', ['Slept in it', 'Presentable', 'Not bad', 'People look twice', 'People walk into things']] };
export const word = (k, v) => VALUES[k][2][Math.min(4, Math.floor(v / 20.01))];

// ── What they know you for ── n: “In Kreuzberg you are now …” · card: your visiting card · lines: what strangers say as you pass · greet: how people with a name call you
/** Which work makes you known for what (WORK in data/economy.js). */
export const ROLE = { food: 'courier', parcel: 'courier', nightbox: 'courier', courier: 'courier', yildiz: 'spaeti', market: 'market', taxi: 'driver', kutsche: 'driver', door: 'door', dj: 'dj', queue: 'queue', flyers: 'flyers', extra: 'extra', paper: 'writer', bvg: 'driver', fundbuero: 'finder', bar: 'bar', promoter: 'promoter', club: 'door', service: 'bar', music: 'dj' };
export const KNOWN = {
  mechanic: { n: 'the one with oil on the hands', card: 'Repairs, done by myself', lines: ['Look at the hands. Real oil. Those are honest hands.', 'That is the one who repairs it alone. And it drives, too.', 'If mine makes that noise again I will ask that one.'], greet: ['Is it running again?', 'Oil on the jacket again! Suits you.'] },
  courier: { n: 'the one with the parcels', card: 'Parcels, also upstairs', lines: ['That is the one with the parcels. Empty hands. Suspicious.', 'Is that for me? No? Pity.', 'My parcel came on time. I was not even home. I am still cross.'], greet: ['The parcels are out for a walk!', 'Anything for me today?'] },
  spaeti: { n: 'the one from the Späti', card: 'Open until it is light', lines: ['You are from the Späti! I still owe you a Mate.', 'The one from the Späti, by daylight. So they do go out.'], greet: ['Who is minding the shop?', 'Out in the sun, are we?'] },
  finder: { n: 'the one from lost property', card: 'Finds what others forget', lines: ['I left my umbrella on the U7. In 2019. Do ask.', 'That one gave my neighbour her teeth back.'], greet: ['Found anything nice?', 'I have lost my patience. Is it with you?'] },
  bar: { n: 'the one from the Nachttarif', card: 'Remembers what you drink', lines: ['That one knows what I drink. It is a bit frightening.', 'Pours a Pils on the line. On the line!'], greet: ['The same as always?', 'Off duty? So that is what you look like in daylight.'] },
  writer: { n: 'the one from the Seitenflügel', card: 'Asks first, writes afterwards', lines: ['Careful what you say. That one writes it down, and then it is true.', 'My neighbour was on page one. She is unbearable now.', 'That one listens. It is quite unpleasant, one keeps talking.'], greet: ['Is this for the paper?', 'I have not said anything!'] },
  promoter: { n: 'the one with the posters', card: 'Makes evenings', lines: ['That one put on the evening with the accordion. My ears are still there.', 'If you see tape on the hands, you know who it is.'], greet: ['Am I on the list?', 'What is on this week?'] },
  market: { n: 'the one from the market stall', card: 'Fruit and opinions', lines: ['Those apples were good. The advice was better.', 'It is not even market day. What do they do all week?'], greet: ['No apples today?', 'Without the stall you look taller.'] },
  driver: { n: 'the one who drives', card: 'Drives. Talks if asked', lines: ['That one drove me home. In one piece.', 'On foot! Has the car thrown you out?'], greet: ['On foot? Is something wrong?', 'Are you free? No, joke. Stay.'] },
  door: { n: 'the one at the door', card: 'Decides on Fridays', lines: ['Do not look now. That is the one from the door.', 'You let my brother in. We are still looking for him.', 'Stand up straight, that is the door.'], greet: ['Am I on the list?', 'Off duty? You still look at my shoes.'] },
  dj: { n: 'the one who plays', card: 'Plays until somebody nods', lines: ['You played that one with the train in it! I missed my train.', 'My neighbour hums your set. Through the wall.'], greet: ['Still humming that one from Friday.', 'You are up before noon!'] },
  queue: { n: 'the professional in the queue', card: 'Stands in line for you', lines: ['That one stands in line for a living. Look how relaxed.', 'If that one is waiting here, there must be something good.'], greet: ['Is there a queue? No? Then what are you doing here?', 'Standing around in private today?'] },
  flyers: { n: 'the one with the flyers', card: 'Paper, everywhere', lines: ['No thank you. I still have the last ones.', 'I went to that party. It was a laundry.'], greet: ['No paper today? I had cleared a drawer.', 'I read one of yours. All of it.'] },
  extra: { n: 'the face from television', card: 'Walks past in the background', lines: ['I know you! You walked past in that series.', 'That is the one who drinks coffee behind the inspector.'], greet: ['I saw the back of your head on Sunday!', 'Will you walk past for me? Like on TV.'] },
  tag: { n: 'the one who writes on walls', card: 'Walls, by night', lines: ['I know that handwriting. From my front door.', 'Hands out of your pockets. I have just had it painted.'], greet: ['Leave my shutter alone, yes?', 'I can read your name now. It took a year.'] },
  dance: { n: 'the one who dances', card: 'Dances for no reason', lines: ['That is the one who dances. Without music!', 'Go on. Do the thing with the arms.'], greet: ['No dancing today? Are you ill?', 'I tried it at home. The lamp is broken.'] },
  cook: { n: 'the one who can cook', card: 'Cooks. Also celery', lines: ['Forty people ate celery because of that one. And asked for more.', 'That is the cook! What is for dinner?'], greet: ['What is for dinner?', 'I still dream about that celery.'] },
};
