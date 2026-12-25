// Berlin Life — drugs: what people in Berlin take, what it does to you here, and how hard it is to stop (25 Dec 2026). Only rules of a game: nothing says how much, how it is taken, made, cut or hidden, and it stays that way.
// Which ten      Berlin's drug checking (most handed in 2026: cathinones such as 3-MMC and mephedrone, then MDMA, cocaine, amphetamine, ketamine), the Charité study of clubs (cannabis, amphetamine, ecstasy, cocaine, ketamine,
//                LSD, GHB), the student survey of the FU 2025 (mushrooms) and, for the open scene, the Berlin crack study of 2026 (heroin; crack counts as coke here). Alcohol stands beside them: it follows a real curve in the blood.
// How addictive  the scores for psychological and physical dependence of Nutt et al., Lancet 2007 (0 … 3; what is only pleasure is left out). Heroin 3.0 · coke 2.05 · alcohol 1.75 · speed 1.5 · ketamine 1.35 · weed 1.25 · G 1.1 ·
//                ecstasy 0.95 · LSD 0.7. Not in that list: 3-MMC (put next to coke, because people cannot leave the rest of the bag alone) and mushrooms (under LSD).
//                Changed by hand: G goes faster than its score, because daily use makes the body dependent within weeks; weed and alcohol go slowly (half of those who get stuck need 5 and 13 years, coke 4: Lopez-Quintero 2011).
//   grip   how much one time on one day adds to the habit (0 … 100)       fade   what a lived day without it takes away       cap    further than this it never goes
//   ache   what stopping does: head (mood, wanting) and body (shaking, no strength), 0 … 3         risk   stopping by yourself is dangerous for the body: go and get help
//   last   hours on the clock         up / down   how heavy it weighs on the heart, and on breathing. Too much of either and you wake up somewhere else
//   pace, breath, talk, sway      what it does to walking, running, lying and standing straight          mood [now, next day]          look   how the city looks: [colour, contrast, light, tint in degrees, blur in px, swimming]
export const DRUGS = {
  weed: { n: 'Weed', icon: '🌿', word: 'stoned', last: 3, grip: 1.7, fade: 1.2, cap: 85, ache: [1.2, 0.3], up: 0, down: 0.3, pace: 0.9, breath: 0.85, talk: -0.05, sway: 0.25, mood: [4, 0], look: [1.18, 0.98, 1.02, 0, 0.3, 0.25],
    on: 'Everything has time. You as well', off: 'The street has its ordinary speed again', own: 'Up to 25 grams in the pocket is allowed since 2024, for adults. Selling it is not.' },
  speed: { n: 'Speed', icon: '⚡', word: 'on speed', last: 5, grip: 3.8, fade: 1.5, cap: 100, ache: [2, 0.9], up: 1, down: 0, pace: 1.14, breath: 1.35, talk: 0.05, sway: 0, mood: [3, -8], look: [1.02, 1.12, 1.03, 0, 0, 0],
    on: 'You could tidy up the whole of Wedding now', off: 'The bill for the last hours comes, and it is in full', own: 'Berlin’s old one. It keeps people awake who should have gone home on Saturday.' },
  xtc: { n: 'Ecstasy', icon: '💊', word: 'on ecstasy', last: 4, grip: 1.4, fade: 1.6, cap: 75, ache: [1.4, 0.3], up: 1, down: 0, pace: 1.06, breath: 1.15, talk: 0.02, sway: 0.1, mood: [10, -14], look: [1.35, 1.05, 1.08, -6, 0.3, 0.2],
    on: 'You love this pavement. You tell it so', off: 'The love is used up. It takes days to grow back', own: 'The day after belongs to it as well, and the day after that.' },
  coke: { n: 'Coke', icon: '❄️', word: 'on coke', last: 1.2, grip: 5.7, fade: 2, cap: 100, ache: [2.8, 0.7], up: 1.3, down: 0, pace: 1.1, breath: 1.2, talk: 0.12, sway: 0, mood: [7, -7], look: [1.04, 1.18, 1.06, 0, 0, 0],
    on: 'You are right. About everything. People should know that', off: 'It is over already. That is the whole trick of it', own: 'Short, dear, and it asks for the next one before this one has finished.' },
  mmc: { n: '3-MMC', icon: '🧂', word: 'on 3-MMC', last: 2, grip: 5.5, fade: 2.1, cap: 100, ache: [2.6, 0.7], up: 1.2, down: 0, pace: 1.09, breath: 1.15, talk: 0.06, sway: 0.1, mood: [9, -11], look: [1.25, 1.1, 1.06, -4, 0.2, 0.1],
    on: 'You want to hug somebody and tell them something. Both now', off: 'You look for the rest of it before you have noticed that you are looking', own: 'Three out of four times something else is in the bag than the name says. People say 3M or Meph.' },
  ket: { n: 'Ketamine', icon: '🐴', word: 'on ketamine', last: 1.2, grip: 3.3, fade: 1.3, cap: 95, ache: [1.9, 0.6], up: 0, down: 0.9, pace: 0.62, breath: 0.7, talk: -0.15, sway: 0.9, mood: [3, -3], look: [0.7, 0.95, 0.98, 12, 1.1, 0.9],
    on: 'Your legs are a rumour', off: 'You are back in your body. It has kept your seat', own: 'It looks harmless until somebody has to climb stairs. Bad for the bladder, and that does not always come back.' },
  lsd: { n: 'LSD', icon: '🌀', word: 'tripping', last: 9, grip: 0.8, fade: 4, cap: 18, ache: [0, 0], up: 0.3, down: 0, pace: 0.96, breath: 1, talk: -0.1, sway: 0.2, mood: [5, -1], look: [1.6, 1.1, 1.04, 26, 0, 0.6],
    on: 'The houses breathe. They have been doing that all along', off: 'The houses hold still again. You are a little sorry', own: 'Hardly anybody gets stuck on it. A bad day in the head becomes a much longer bad day.' },
  mush: { n: 'Mushrooms', icon: '🍄', word: 'tripping', last: 5, grip: 0.7, fade: 4, cap: 15, ache: [0, 0], up: 0.2, down: 0, pace: 0.93, breath: 1, talk: -0.1, sway: 0.3, mood: [6, 0], look: [1.45, 1.02, 1.03, 14, 0.2, 0.5],
    on: 'A tree at the kerb has a point', off: 'The tree has finished speaking', own: 'As with LSD: the danger is the traffic, and the mood you were in before.' },
  ghb: { n: 'G', icon: '💧', word: 'on G', last: 2.2, grip: 5, fade: 1.9, cap: 100, ache: [1.6, 2.6], risk: 1, up: 0, down: 2, pace: 0.88, breath: 0.8, talk: 0, sway: 0.7, mood: [6, -4], look: [1.12, 0.98, 1.05, 0, 0.9, 0.5],
    on: 'Warm, loose, a little too quick', off: 'You are awake. Were you asleep?', own: 'Between fine and unconscious there is almost nothing, and with alcohol there is nothing at all. Many clubs throw people out for it, because the ambulance comes for it.' },
  heroin: { n: 'Heroin', icon: '🩶', word: 'on heroin', last: 5, grip: 10.5, fade: 1.6, cap: 100, ache: [3, 3], up: 0, down: 2, pace: 0.66, breath: 0.6, talk: -0.1, sway: 0.5, mood: [12, -12], look: [0.72, 0.9, 0.94, 6, 0.8, 0.2],
    on: 'Nothing hurts. Nothing is anything', off: 'It is cold. It was not cold before', own: 'Nobody has it under control. Those who say so are at the beginning.' },
};
/** Alcohol: per mille each drink adds, what an hour takes away, and the habit, which grows with how drunk you were and not with one beer. */
export const DRINK = { n: 'Alcohol', icon: '🍺', grip: 2.2, fade: 1.4, cap: 100, ache: [1.6, 2.2], risk: 1, hour: 0.15, down: 1.2, most: 3,
  own: 'It is sold everywhere, and stopping it by yourself after a long time can be more dangerous than stopping heroin.', pm: { sterni: 0.3, bier: 0.3, becherbier: 0.3, hallenbier: 0.3, radler: 0.15, wd_wein: 0.35, gluehwein: 0.35, caipi: 0.45, pfeffi: 0.2, korn: 0.25, longdrink: 0.45, sekt: 0.3 } };
/** From so many per mille · word · line when you get there */
export const STAGES = [[0, 'Sober', 'You are sober again'], [0.3, 'Tipsy', 'Everybody has become a little nicer'], [0.8, 'Drunk', 'You explain something to a lamp post. It listens well'], [1.6, 'Very drunk', 'The pavement has more sides than usual'], [2.4, 'Far too drunk', 'This is no longer funny. Water, a wall to lean on, nothing more tonight']];
/** The law: per mille in a car and on a bike. For everything else in this list the limit in a car is nothing at all. */
export const LIMIT = { car: 0.5, bike: 1.6 };
/** The habit, in words: from 0 · 20 · 40 · 70 */
export const HABIT = [[0, 'You can take it or leave it'], [20, 'You think of it more often than you say'], [40, 'You want it. A day without it is a long day'], [70, 'You need it. That is something else than wanting']];
export const WORDS = {
  want: ['Your hand is looking for something in your pocket that is not there', 'You have walked past the same corner three times now', 'You count what is left, although you know it', 'Only today, says somebody. It is you'],
  sick: ['You are sweating, and it is not warm', 'Your hands are writing something that you cannot read', 'Every sound in this street is meant for you'],
  risk: 'Your body is no longer used to doing without it. Do not stop this by yourself: the Lotsenstelle in Skalitzer Straße, Dr. Behm, or 112',
  over: { up: '💓 Your heart is running, and you are standing still. Nothing more today', down: '🫁 You forget to breathe in. Nothing more today, and do not stay alone' },
  hang: 'The day after. Somebody has put the sun directly behind your eyes', bad: 'That is not what it was supposed to be', strong: 'That is much more than it was supposed to be',
};
/** You fall over: [what you see at the end, who was there, what comes afterwards] */
export const FELL = {
  up: ['Your heart is a drum that somebody has thrown down the stairs. Then the ground is very near.', 'A woman holds your hand and says the street into her telephone, quite calmly, twice.', 'A ceiling with little holes. Something beeps, and it is you. “You were lucky,” says a man in blue. “That is not a compliment.”'],
  down: ['The voices go away, one after the other, like lights in an office.', 'Somebody turns you on your side and stays. Somebody dials 112. You will never know their names.', 'A ceiling with little holes. A nurse says your name until you say it back. “Next time do not mix,” she says. “Next time: do not have a next time.”'],
  dry: ['Your arms do something that you have not told them to do.', 'A man pushes his jacket under your head and shouts for a telephone.', '“That was a seizure,” says the doctor. “Your body wants to stop. But not alone, and not from one day to the next. We help with that. It costs nothing.”'],
};
export const AFTER = 'You were gone for three hours. You feel as if somebody had borrowed your body and not cleaned it.';
/** People who care write once. k: stage or fall */
export const FRIENDS = { stuck: ['lea', 'I am not going to say anything. I only want to ask one thing, and you do not have to answer at once. Are you all right?'], fell: ['miro', 'Somebody told me about last night. I have put soup in front of your door. It is hot, so do not kick it. And ring me.'], clean: ['lea', 'You sounded different on the phone today. Like you, I mean. That is all, good night.'] };
/** What passers-by say when you are visibly somewhere else. */
export const LINES = { drunk: ['Na, that was one too many.', 'The street is straight. You are not.', 'Drink some water, mate.', 'That way is home. Any way, really.', 'My uncle walked like that. At his wedding.'], high: ['Look at the eyes on that one.', 'Good weekend? Still?', 'Greetings to the other planet.', 'Hey. Are you all right? Really?', 'Mind the kerb. It is real.'] };
/** What the drug checking finds: ok · strong · else (nearly half of all samples in Berlin got a warning in 2026) */
export const LOTS = { ok: 0.52, strong: 0.24 };
export const CHECK = { ok: '“What it says it is.” She sounds surprised. “That is not a recommendation. It only means that nobody has lied to you.”', strong: '“Much stronger than usual. We have put out a warning. If you want my advice: into the bin with it.”', else: '“There is something else in it. Of what you wanted there is nothing at all.” She turns the sheet round so that you can read the long word yourself.' };
/** Ringo and Kutte: from which step of the trade (life/Deal.js) · how often somebody asks for it · times what a round costs and brings · one level more of the police */
export const TRADE = { weed: [0, 5, 0.9, 0], speed: [0, 4, 0.95, 0], xtc: [0, 4, 1, 0], mush: [0, 1, 0.9, 0], mmc: [1, 5, 1.05, 0], coke: [1, 5, 1.15, 1], ket: [1, 3, 1, 0], lsd: [1, 1, 0.95, 0], ghb: [2, 1, 1, 1], heroin: [1, 2, 1.25, 1] };
/** In the middle of a sentence: “coke”, but “LSD”. */
export const say = k => { const n = k === 'alcohol' ? DRINK.n : DRUGS[k].n; return n === n.toUpperCase() ? n : n.toLowerCase(); };
/** Id of a thing in the bag. */
export const bagId = k => 'd_' + k; export const kindOf = id => (id?.startsWith?.('d_') && DRUGS[id.slice(2)] ? id.slice(2) : null);
export const BAG = Object.fromEntries(Object.entries(DRUGS).map(([k, d]) => [bagId(k), [d.n, d.icon]]));
/** The two doors: [x, z, yaw] on real houses (tools/life/addresses.mjs). */
export const DOORS = {
  lotse: { id: 'lotse', door: [1426.39, 2283.05, 2.51], street: 'Skalitzer Straße', name: 'Lotsenstelle', sub: 'Suchthilfe · Drugchecking · ohne Termin', col: '#2f6f73', sign: '#f2efe4', ink: '#1f4f53', icon: 'person' },
  daumen: { id: 'daumen', door: [2313.39, 3938.03, 0.868], street: 'Wildenbruchstraße', name: 'Grüner Daumen e. V.', sub: 'Anbauvereinigung · nur für Mitglieder', col: '#3a5a34', sign: '#274a2a', ink: '#f2efd8', icon: 'tree' },
};
