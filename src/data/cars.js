// Berlin Life — data/cars: the sixteen cars you can own (roadmap 13c): size, how they drive, paints, who sells them and what they say about them. Prices: data/economy.js (CARS). Names: data/carNames.js. Models: tools/props/build_own_cars.py.
// A new car = a line in CARS (economy.js), SIZE, DRIVE, PAINTS, SAYS and carNames.js, and a file in public/assets/cars.

/** Length, width without mirrors, height (metres), weight, height of the middle of the weight, shape of the cabin [part of the length, how far back]. */
export const SIZE = {
  banger: [4.75, 1.72, 1.29, 1450, 0.5, [0.52, -0.08]], city: [3.86, 1.6, 1.44, 900, 0.5, [0.66, -0.16]], taxi: [4.62, 1.72, 1.41, 1350, 0.5, [0.52, -0.08]], stroke: [3.55, 1.48, 1.44, 620, 0.5, [0.6, -0.08]],
  estate: [4.85, 1.74, 1.36, 1500, 0.52, [0.68, -0.16]], hatch: [4.05, 1.7, 1.52, 1150, 0.5, [0.68, -0.14]], van: [4.75, 1.8, 1.94, 1650, 0.66, [0.84, -0.12]], volt: [3.35, 1.36, 1.36, 700, 0.45, [0.66, -0.05]],
  family: [4.75, 1.8, 1.55, 1450, 0.5, [0.56, -0.06]], cabrio: [4.6, 1.84, 1.2, 1350, 0.45, [0.4, -0.05]], hot: [3.95, 1.7, 1.38, 1200, 0.46, [0.66, -0.16]], saloon: [4.9, 1.9, 1.4, 2000, 0.42, [0.58, -0.04]],
  suv: [4.4, 1.78, 1.56, 1500, 0.6, [0.68, -0.14]], coupe: [4.55, 1.82, 1.43, 1500, 0.46, [0.62, -0.12]], sport: [4.45, 1.88, 1.18, 1350, 0.38, [0.46, -0.04]], super: [4.65, 1.95, 1.18, 1400, 0.36, [0.44, -0.02]],
};
/** What can come off and what can break (roadmap 13d): bumpers that are a part of their own [f, r], windows of real glass [f, r, l, k = right]. In the van and the traffic van the windows are only painted. */
export const PARTS = {
  banger: ['fr', 'frlk'], city: ['fr', 'frlk'], taxi: ['fr', 'frlk'], stroke: ['', 'frlk'], estate: ['fr', 'frlk'], hatch: ['fr', 'frlk'], van: ['', ''], volt: ['', 'frlk'], family: ['', 'frlk'], cabrio: ['', 'f'], hot: ['fr', 'frlk'], saloon: ['', 'frlk'], suv: ['', 'frlk'], coupe: ['f', 'frlk'], sport: ['fr', 'frlk'], super: ['', 'frlk'], car_van: ['', ''],
};
/** What a car of the street does at most, m/s (108 km/h). It was 16 until 29 Dec 2026: too slow for a map of forty kilometres. Streets, bends and traffic keep you slower, a long straight road does not. */
export const TOP = 30;
/** Fastest (m/s; a car in the street does TOP), how hard it pulls (1 = a car in the street), pitch of the engine; e = electric. */
export const DRIVE = {
  banger: { top: 28, pull: 0.8, tone: 0.82 }, city: { top: 27, pull: 0.85, tone: 1.12 }, taxi: { top: 29, pull: 0.82, tone: 0.76 }, stroke: { top: 23.5, pull: 0.62, tone: 1.6 }, estate: { top: 29, pull: 0.85, tone: 0.78 }, hatch: { top: 31.5, pull: 1.02, tone: 1.05 }, van: { top: 27, pull: 0.7, tone: 0.7 }, volt: { top: 24, pull: 1.05, e: 1 },
  family: { top: 34, pull: 1.1, tone: 0.98 }, cabrio: { top: 33, pull: 1.1, tone: 0.74 }, hot: { top: 38.5, pull: 1.45, tone: 1.14 }, saloon: { top: 43, pull: 1.75, e: 1 }, suv: { top: 35, pull: 1.15, tone: 0.86 }, coupe: { top: 44.5, pull: 1.6, tone: 0.9 }, sport: { top: 50, pull: 1.9, tone: 1.02 }, super: { top: 55.5, pull: 2.3, tone: 1.08 },
};
export const PAINTS = {
  banger: ['#8d7f62', '#6d7a72', '#7d3b2e'], city: ['#1f5a63', '#a3262a', '#d9c53a', '#e8e6df'], taxi: ['#e3d5a4'], stroke: ['#a9c3b4', '#d9cfa8', '#9db7cc', '#c58f62'], estate: ['#1d4552', '#5a4a36', '#8f979b'], hatch: ['#e5e7e8', '#b02127', '#2a6fa8', '#3b3f44', '#7fae3f'], van: ['#c8472f', '#4d7ea3', '#d8b13a', '#c9c5b8'], volt: ['#2f86c8', '#e9c43d', '#e7e0cc', '#c33b3b'],
  family: ['#c4c8cb', '#26303b', '#5c1f24', '#e9eae8'], cabrio: ['#b3161b', '#0f2f5c', '#e8dfc6', '#1d4a36'], hot: ['#a3141a', '#f2f2ee', '#16181b', '#1f3d9a'], saloon: ['#1a1d21', '#dfe3e6', '#243b63', '#6c7278'], suv: ['#d9dbda', '#2b4a3a', '#8a5a2b', '#17191c'], coupe: ['#14161a', '#6d1220', '#9aa2a8', '#0f3a4a'], sport: ['#c81a1f', '#f0c419', '#dfe2e4', '#12233f'], super: ['#6fae2e', '#f07a1a', '#e9ebec', '#3a1f6b'],
};
/** pitch = how it is praised, truth = what comes out when you ask */
export const SAYS = {
  banger: ['“From an American officer. He flew home in 1994 and left the key in it. And the radio on.”', '“Second gear is more of a wish. And the clock is right. On American time.”'],
  city: ['“One lady owner. Only drove to church. She lived in the church, so really very few kilometres.”', '“The window on the right goes down. Up is a matter for two people.”'],
  taxi: ['“Six hundred thousand kilometres and never a day ill. The seat knows more secrets than a priest.”', '“When it rains it smells of every passenger since 1988. In summer only of some.”'],
  stroke: ['“You used to wait fourteen years for this one. You waited until today. So you have saved time.”', '“She smokes. But outside, and only when she is pulling away.”'],
  estate: ['“You can sleep in it, move house in it and get divorced in it. The last owner did all three.”', '“In the boot is a stain. The police say it is beetroot.”'],
  hatch: ['“Service book complete. Nobody ever wrote anything interesting in it. That is a good sign.”', '“It beeps. Nobody has found out yet what it wants. You will become friends.”'],
  van: ['“Baker, plumber, band. All three left something in there. The band left the most.”', '“Rust? That is not rust, that is experience. Do not lean on the door.”'],
  volt: ['“Built in 1969, plugged in last year. My nephew took the engine out and put a washing machine in. Roughly.”', '“You will not hear it coming. The pigeons will not either. Keep that in mind.”'],
  family: ['“The most sensible car in the city. When you get in you suddenly want to compare insurance.”', '“There are crumbs in the back seat that have rights by now. Leave them in peace.”'],
  cabrio: ['“For people who like the sky. Berlin has a lot of it, just seldom a nice one.”', '“The roof? What roof?”'],
  hot: ['“In 1990 this one overtook everything. Today still, if they are looking at their phones.”', '“It wants to be driven or it sulks. Like my first wife. Like me.”'],
  saloon: ['“Nought to fifty before you have finished your sentence. And no sound. Like an argument with my sister.”', '“It updates itself at night. In the morning the seat is somewhere else.”'],
  suv: ['“You sit so high that you can see the parking space you will not fit into.”', '“It has never seen a forest. Please break it to it gently.”'],
  coupe: ['“Two doors, because the third person always talks too much.”', '“In the back there is room for a jacket. A thin one.”'],
  sport: ['“Bright yellow in the brochure, bright red on your bank statement.”', '“Every speed bump in this city is a personal insult to it.”'],
  super: ['“There are four in Germany. Three of them stand in halls. This one would like to go to the bakery for once.”', '“The boot holds your telephone, if the telephone is optimistic.”'],
};

/** The two places where cars are sold. a = towards the street; slots = what can stand there; best = how good the cars are; everything repeats every week of the city. */
export const LOTS = [
  { id: 'paradies', name: 'Auto-Paradies', near: 'Südkreuz', x: -2849, z: 4534, a: -2.88, hours: [8, 20], hut: 1, slots: [['banger', 'city'], ['taxi'], ['estate', 'stroke', 'van'], ['hatch', 'volt', 'city'], ['family', 'van', 'hatch']], worn: 9,
    who: { name: 'Herr Paradies', k: 'm_old', seed: 1961 }, sign: ['AUTO-PARADIES', 'An- und Verkauf · Gebrauchte mit Seele'], label: 'Used cars, from €200',
    hello: ['“Paradies. No, that is really my name. Look around, breathe in, that is the smell of opportunity.”', '“You again! The cars asked about you.”', '“Touch everything. If something falls off, it was loose.”'],
    bye: '“Think it over. But think fast, I have somebody coming at five.” Nobody ever comes at five.', no: '“No papers, no plate. No plate, no car. Even I have a border.” He points towards Lichtenberg. “Room 14.”', poor: '“That is not quite enough. I know the look. I had it from 1990 to 2004.”',
    down: ['“You are ruining me. My mother would cry. Fine. ', '“For you, because of your honest shoes: '], stay: '“The price is like the Spree. It stays where it is and looks a bit dirty.”', paid: '“Congratulations! From now on it is your problem. Key, papers, first-aid kit from 1996.”' },
  { id: 'salon', name: 'Salon Avus', near: 'Westend', x: -8240, z: 125, a: -0.262, hours: [10, 20], slots: [['family', 'suv'], ['hot', 'cabrio'], ['saloon'], ['coupe', 'suv'], ['sport', 'super']], worn: 1,
    who: { name: 'Frau von Quast', k: 'f_office', seed: 4471 }, sign: ['SALON AVUS', 'Automobile seit 1921'], label: 'Better cars, €2,500 and up',
    hello: ['“Von Quast. You may look. Fingerprints we count at the end.”', '“Welcome back. The red one has been polished since your last visit. No connection.”', '“Would you like water? Still, sparkling or silent?”'],
    bye: '“The door closes by itself. Everything does here.”', no: '“We register every car on an address. You do not have one yet. The Bürgeramt is said to be … an experience.”', poor: '“One could wait together with you until it is enough. But we close at eight.”',
    down: ['“That has not happened since 1974. ', '“I will write it down as a scratch. '], stay: '“We do not do that. We raise an eyebrow.” She raises it.', paid: '“It is yours. Drive it as if somebody were watching. Somebody always is.”' },
];

/** Private ads on Kleinkram: [seller, figure, seed, what he writes, what he says when you are there] */
export const SELLERS = [
  ['Kevin_K', 'm_parka', 3301, 'must go today. girlfriend says her or the car. car drives. girlfriend also', '“You came! She is watching from up there. Please buy it so that it looks quick.”'],
  ['Oma Hilde', 'f_old', 3302, 'My late husband polished it every Saturday. I may not drive any more. It misses Saturdays.', '“He always said: she starts at the second go. I say: like you, Werner.”'],
  ['drummer_ffm', 'm_shirt', 3303, 'selling because the band is getting serious. serious = train', '“There is still a drumstick under the seat. Only one. That is why I am selling.”'],
  ['Dr. Lenz', 'm_suit', 3304, 'Non-smoker, garage, first owner. I am only parting with it for reasons of principle.', '“The principle is a cargo bike. I do not wish to talk about it.”'],
  ['zwei_kinder', 'f_stripe', 3305, 'We need something with more doors. And more silence.', '“The stickers on the window do not come off. We have tried everything, also love.”'],
  ['S. Aydın', 'm_staff', 3306, 'Drives, brakes, stops. In this order. Price is a price.', '“Listen.” He starts it. “Hear that? Nothing. That is what you are paying for.”'],
];
export const PRIVATE = { kinds: ['banger', 'city', 'taxi', 'stroke', 'estate', 'hatch', 'van', 'volt', 'hot', 'family'], at: ['Senefelderplatz', 'Rathaus Neukölln', 'Südstern', 'Samariterstraße', 'Leopoldplatz', 'Bayerischer Platz', 'Mierendorffplatz', 'Boddinstraße'],
  flaw: ['The tyres are older than the seller says he is. You could get something off for that.', 'Under the mat it is wet. It has not rained for days.', 'The exhaust hangs on a wire. The wire is new, that is something.', 'You find nothing. That makes you suspicious, but you find nothing.'] };
export const CARHAGGLE = [['“Last price?”', 0.93, 0.6, '“Last price is my second name. Fine.”', '“That was the last price. You have just read it.”'], ['“I have cash and no questions”', 0.9, 0.35, '“Cash. That is a word I like. Come over.”', '“Questions I do not have either. But a price.”'], ['“I will pay what it says”', 1, 1, '“Are you from here? … Come quickly before you find out.”', '']];

/** Something under a sheet, in a village at the edge of the city: once in a while, half price, does not start. */
export const SHEDS = [
  { x: -3407, z: -10976, a: 0, near: 'Alt-Lübars', k: 'f_old', seed: 5101, name: 'Frau Wernicke', kind: 'stroke', col: '#9db7cc' }, { x: 11848, z: 1443, a: 2.356, near: 'Alt-Kaulsdorf', k: 'm_old', seed: 5102, name: 'Herr Bludau', kind: 'cabrio', col: '#0f2f5c' },
  { x: 17141, z: 12186, a: 0.785, near: 'Alt-Müggelheim', k: 'm_staff', seed: 5103, name: 'Jochen', kind: 'volt', col: '#e7e0cc' }, { x: -15477, z: 3182, a: 0, near: 'Alt-Gatow', k: 'f_sweater', seed: 5104, name: 'Marlies', kind: 'taxi', col: '#e3d5a4' },
];
export const SHED = {
  part: 0.55, start: 9000, word: ['A shed has to be cleared in', 'Something stands under a sheet in there. It has wheels and nobody has the heart. Cash, and please before the sheet gives in.'],
  open: { stroke: ['“My father ordered it in 1964 and got it in 1978. He drove it twice. Then he was so afraid for it that he built the shed.”', '“He used to come in here on Sundays and sit in it. With the window down. He called it going away.”'],
    cabrio: ['“I bought it for a woman in 1971. She said: too much sky. I put a sheet over it and never took it off again.”', '“She married a man with a caravan,” says Herr Bludau. He folds the sheet as if somebody were sleeping under it.'],
    volt: ['“My wife learned to drive in this one. The dent on the left is me. I was standing in the wrong place, she says.”', '“Fifty-one years,” says Jochen. “The nephew put a battery in so that it would go on. He meant the car. I think he meant me.”'],
    taxi: ['“He drove nights. In the mornings he brought rolls and stories. The meter is still in there. I have never looked how much is on it.”', '“Now I have looked,” says Marlies. “Eleven marks forty. He was nearly home.”'] },
  ask: '“I do not want much for it. I want somebody to drive it. Not collect it. Drive it. Every week, promised?”', promise: '“Then it is good.” The hand stays on the roof a little longer than needed.', later: '“It has waited so long. A few days more do not hurt it. Me neither.”',
  battery: 'It does not start. It clears its throat, politely, and stays silent. A battery and four tyres, somebody would have to bring them.',
};

/** Plates: B, one or two letters, up to four figures. These the office does not give out. */
export const NOPLATE = ['HJ', 'KZ', 'NS', 'SA', 'SS', 'SD'];
export const CLERK = { bad: '“That combination we do not give out. Since 1945, to be exact.”', form: 'One or two letters and one to four figures, please. The form is older than both of us.' };
export const NOTES = ['You have been parking here on air. Air costs.', 'I was here. You were not. Kind regards, the Ordnungsamt.', 'Lovely car. Wrong place.'];
