// Berlin Life — data/guard: things to defend yourself with, where they are forbidden, and what people say about it (roadmap 24b). How it works: life/Guard.js. Prices: GUARD in economy.js.
// Rule of the player: only what you can really buy in Berlin, so nothing that shoots anything but noise. Checked on 25 Dec 2026:
//   ban zones     berlin.de/polizei, artikel 1520041 (Görlitzer Park, Kottbusser Tor, Leopoldplatz, since 15 Feb 2025) and 1570919 (all trains, buses, trams and their stations, since July 2025)
//   spray         in the zones only what is sold against animals; that is the one Herr Wuttke has
//   blank gun     to buy from 18, to carry only with the Kleiner Waffenschein: €92, Waffenbehörde, Platz der Luftbrücke 6 (service.berlin.de, 330238)
//   baton         may be bought and stay at home, never be carried in the street (§ 42a WaffG)
// Nobody bleeds, nobody dies, children and animals are never in it.

/** reach: metres · hits: how much it takes out of somebody (a grown-up has 3) · law: what the police call it when you begin */
export const ARMS = {
  fists: { n: 'Fists', reach: 1.6, hits: 1, wait: 0.55, law: 'fight', does: ['👐 Push', '✊ Hit'] },
  tierspray: { n: 'Animal spray', reach: 3.6, hits: 0, wait: 1.1, law: 'fight', does: ['💨 Spray'], uses: 5 },
  schlaeger: { n: 'Baseball bat', reach: 2.2, hits: 3, wait: 1.0, law: 'armed', does: ['⚾ Swing'] },
  stock: { n: 'Telescopic baton', reach: 1.9, hits: 2, wait: 0.7, law: 'armed', does: ['🦯 Swing'] },
  knall: { n: 'Blank gun', reach: 0, hits: 0, wait: 1.3, law: 'shot', does: ['💥 Fire into the air'], uses: 6 },
};
/** What a police officer takes away: always = anywhere in the street, zone = only where weapons are banned. paper = not with the Kleiner Waffenschein. */
export const BANNED = { stock: { always: 1 }, knall: { always: 1, zone: 1, paper: 1 }, schlaeger: { zone: 1 } };
/** [name, x, z, metres] middle and size are close to the maps of the police, not surveyed. */
export const ZONES = [['Kottbusser Tor', 603, 2281, 170], ['Görlitzer Park', 1928, 2579, 390], ['Leopoldplatz', -3266, -3076, 165]];

export const SHOP = {
  hello: ['“Wuttke. Hunting, angling, self-defence and umbrellas. The umbrellas are the best of it.”', '“You again. The deer has asked about you.” There is a deer above the door. It has not asked about anybody since 1974.'],
  goods: [
    ['tierspray', 'Spray against animals', '“Against animals, it says on it. So against dogs, wild boar and, if you are attacked, against whoever attacks you. Nobody else. You may take it anywhere, even on the U-Bahn. Five times, then it is a paperweight.”'],
    ['schlaeger', 'Baseball bat', '“In this city I sell four hundred bats a year. Do you know how many balls? Three.” He looks at you. “You could be number four.”'],
    ['stock', 'Telescopic baton', '“You may buy it. You may own it. You may lay it on the sideboard. In the street you may not have it with you, not even in the bag, not even a little.”'],
    ['knall', 'Blank gun with six rounds', '“It makes a noise. That is all it does. Eighteen or older, you are. At home it may lie in a drawer. In the street only with the small licence: Platz der Luftbrücke, ninety-two euros. And whoever pulls it out in the street gets very big visitors, licence or not.”'],
    ['runden', 'Six blank rounds', '“Six bangs. On New Year’s Eve nobody would even turn round.”'],
  ],
  none: '“And without a weapon at all? I ask everybody that,” says Herr Wuttke. “Legs. The best thing against trouble is legs. I do not sell them.”',
};
export const OFFICE = {
  shut: 'On the door: Monday, Tuesday and Thursday 9 to 14. Under it somebody has written: “and then what?”',
  hello: '“Dressler, licences for weapons.” Her desk is very tidy. On the wall hangs a calendar with ducks. “Please say what you want without moving your hands.”',
  why: '“The small licence. Then you may carry a blank gun, a signal gun or an irritant gun. Not at demonstrations, not in stadiums, not at the Christmas market, not in the three zones, not in trains, not in buses. Do you still want it?”',
  need: '“You are over eighteen, you are registered, and I look into the computer whether you are reliable. Ninety-two euros. If the computer shakes its head, half of it comes back.”',
  wait: '“It takes three days. The computer is asking other computers.”',
  no: ['“Reliable,” Frau Dressler reads out, “is somebody whom the police know only from the telephone book. You they know better.” She counts out forty-six euros. “Come back when four weeks have gone by without a colleague of mine writing your name.”', 'It was worth a try'],
  yes: ['She stamps. She stamps again, on the back. “Here. The best thing that you can do with it,” says Frau Dressler, “is nothing.”', 'That is the plan'],
};

/** Somebody wants something from you, at night. */
export const MUG = {
  call: ['Hey. Hey! Stand still a moment.', 'Have you got a minute? Or a telephone?', 'Nice jacket. Is there anything in it?'],
  open: ['There are two of them. One talks, the other stands where you wanted to go. “We are collecting,” says the one who talks. “Tonight we are collecting everything.”', '“It is quite simple. Your money, and everybody goes home.” He says it as if he had practised in front of a mirror.', '“You have twenty euros too many,” says one. “We help with that.” The other one nods. He is the calculator.'],
  paid: '“A pleasure,” he says, and he seems to mean it. They walk off slowly. At the corner one gives the other high five and misses.',
  empty: ['“Nothing? Nothing at all?” They look at each other. Then he holds out a two-euro coin. “This is embarrassing for all of us,” he says.', 'Thank you?'],
  bluff: '“My brother is just parking the car,” you say. They look at the street for a long time. A very big man gets out of a very small car. He is not your brother. They do not know that.',
  shout: 'You shout. Three windows light up, and in one of them stands Berlin in a dressing gown. “RUHE DA UNTEN ODER ICK KOMM RUNTER!” They would rather not meet him.',
  silent: 'You shout. A window opens, somebody looks, and the window closes again. “Finished?” asks the one who talks.',
  show: { tierspray: '“That is for dogs,” says the one. “Read what it says,” says the other. They read what it says. They go.', schlaeger: '“Baseball,” says the one who talks. “Do you play?” “On Thursdays,” you say. It is Thursday somewhere. They wish you a good season.', stock: 'It opens with a very unpleasant sound. The calculator does a sum, and goes.', knall: 'They see what you have in your hand, and they are gone so fast that a cap is left lying there.' },
  steady: 'The other one laughs. “He has seen that in a film,” he says. They do not go.',
  ran: '“Was only a question!” somebody calls after you.', won: 'They run. One of them calls that they are going to tell somebody. You stand there and hear your own heart.',
  help: ['Behind the bus shelter two men have got hold of a boy’s guitar. “Play something,” says one of them, and lifts it so high that he cannot reach it.', ['Leave him alone', 'Ring 110', 'Say: that is my cousin', 'Walk on']],
};
/** You are on the ground. */
export const DOWN = ['You sit on the kerb. Somebody has put your cap next to you, although you were not wearing one.', 'A woman with a bag of rolls stands in front of you. “Shall I call somebody?” She gives you a roll.', 'The street lamp above you hums. You had never noticed how clean it is down here. It is not clean down here.'];
export const YELL = { fight: ['“You want trouble? Good. I had nothing planned.”', '“Come on then! COME ON THEN!”', '“That was a mistake, my friend.”'], run: ['“HELP! Somebody is hitting people here!”', '“Are you completely mad?!”', '“Police! POLIZEI!”'], cough: ['“My eyes! What IS that?!”', '“Ghhh … that is for DOGS!”'], bang: ['“Somebody is shooting!”', '“DOWN! Everybody down!”'], wind: ['“Now watch!”', '“Here it comes!”', '“HAAA!”'], enough: ['“All right! All right, enough!”', '“You are not normal!”'] };
/** The two at the stairs. */
export const CHECK = {
  call: 'Good evening. General check. Have you got a moment?', ask: ['“Weapons ban zone. We may look into every bag here, without a reason. I say that so that you do not think you look suspicious. You do, a little.”', '“Since last year you may not have weapons with you on trains, not on buses, and not here. May we have a look?”'],
  clean: ['“Chewing gum, a key, a leaf.” He looks at the leaf. “Is it something special?” It is not. “Schönen Abend noch.”', '“Thank you. You would not believe what people carry about. Yesterday somebody had a swordfish. Only the front part.”'],
  spray: '“Against animals, it says. Then it may stay with you.” He writes down: animals.', bat: '“And where is the ball?” There is no ball. “And the glove? And the other seventeen?” The bat stays with them.',
  take: { stock: '“That may not even come to the corner with you.”', knall: '“That is noise with a handle. Here it is forbidden, for everybody.”' }, licence: '“You have a licence, I see. It says on the back: not here. Nobody reads the back.”',
};
