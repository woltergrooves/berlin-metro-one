// Berlin Life — data/garage: words and colours of the workshop (roadmap 13d, life/Workshop.js) and of the evenings with the beautiful cars (life/CarMeet.js). Prices: REPAIR and TUNE in data/economy.js.
export const COLOURS = [['Signal red', '#b3161b'], ['Late snow', '#eceeea'], ['Night on the Ring', '#121417'], ['Spree blue', '#1f5a8a'], ['Platform yellow', '#f0c419'], ['Kreuzberg concrete', '#8b8f90'], ['Forest behind Spandau', '#1d4a36'], ['Currywurst', '#a8451f'], ['Lilac hour', '#6a4a9c'], ['Copper roof', '#5fa58c'], ['Bottle deposit', '#3f9a4a'], ['Pink lemonade', '#d98aa0'], ['Midnight', '#16264a'], ['November', '#a9b4ba']];
export const FINISH = [['gloss', 'glossy'], ['matt', 'matt'], ['metal', 'metallic'], ['pearl', 'pearl, it changes when you walk past']];
export const RIMS = ['', 'Five spokes', 'Dark turbine', 'Gold', 'White'], STICKS = ['', 'Two stripes', 'Checks along the side', 'Two colours'], GLOWS = [['Blue', '#2f6bff'], ['Red', '#ff2a2a'], ['Green', '#2fe07a'], ['Violet', '#a43bff']];
export const SHOP = {
  welcome: ['“Your own car? Good. Get out, let me see it.”', '“You again. What did it hit this time?”', '“Handbrake on. Get out. Do not touch the red lever.”'],
  come: '🔧 Walk round your car: what you stop at is what you can have done. Repairs you talk over with Biggi',
  whole: ['“Nothing broken. I am a little disappointed.”', '“Everything is where it was built in. That is rare around here.”'],
  see: ['She walks round it once. She says nothing for a long time.', 'She kneels down, knocks, listens, nods.', 'She holds her tea over it like a doctor holds a lamp.'],
  verdict: ['“That comes off with patience and swearing.”', '“I have seen worse. That one is a flower bed now.”', '“Did it at least look good when it happened?”'],
  poor: '“With that you get a sticker that says: it was like that already.”', paid: ['“Done. Now drive as if it were mine.”', '“Like new. Like nearly new. It drives.”'], own: '“Parts are on the shelf, second hand, first quality. Tools are there. What you drop, you pick up.”', bye: '“Then not. It will not heal by itself.”',
  ownDone: ['“You did that? Hm.” She looks for a mistake. She finds none that she mentions.', '“Not bad. Crooked, but honest.”'], leave: 'Leave it as it is', off: 'It goes back to how it was. She keeps the old part. She keeps everything.',
  engine: ['“Under here there is still something asleep. Stage one: we wake it up. Stage two: it does not go back to sleep.”', '“Stage one is in. Stage two pulls harder and drinks more. Like my uncle.”', '“More does not go in. The rest is you.”'], volt: ['“No oil, no belts, only a cable and an opinion. I can change the opinion.”', '“Stage two. It will use more power, and so will you.”', '“That is all there is. The rest is physics.”'],
  rear: '“The end that everybody sees who is slower than you.”', front: '“Shoes make people. Same with cars.”', back: '“Speed is easy. Stopping, that is the art.”', side: '“And now the unnecessary things. They are my favourites.”', paint: '“Three coats and one evening. Which one?”',
  fresh: 'New paint. Whoever was looking for the old colour is now looking for the wrong car.',
};
/** Every other workshop in the city (life/CarFix.js). */
export const MECH = {
  whole: ['“That one is healthy. Come back when it is not.”', '“Nothing broken. You drive like somebody with a licence.”'], none: '“And the car? I repair cars. For people there is Dr. Behm.”',
  see: ['The mechanic wipes both hands on one trouser leg and walks round it.', 'A look, a knock, a very long breath in.', 'The mechanic says nothing and writes something down. Then a second line.'],
  poor: '“That is not enough. But I can lend you a broom, for the glass.”', paid: ['“Done. The rattle is gone. If you miss it, I still have it.”', '“There. And next time: the pedal in the middle.”', '“Ready. I have also turned your radio down.”'],
};
/** With your own hands: three steps for every kind of damage. */
export const STEPS = { scratch: ['Sand it down', 'Paint on it', 'Polish'], dent: ['Warm the sheet', 'Pull it out', 'Tap it flat'], lamp: ['Take the old lamp out', 'Put the other one in', 'See if it lights up'], window: ['Sweep out the glass', 'Put the rubber round it', 'Press the pane in'], bumper: ['Undo the bolts', 'Hold the bumper up', 'Bolts in, all of them'], door: ['Lift the door off', 'Hang the other one in', 'Shut it. Again. Harder'], pull: ['Jack it up', 'Turn the tie rod', 'Check it with a piece of string'], smoke: ['Let the water out', 'Swap the radiator', 'Fill it up'], engine: ['Hoist the engine out', 'Swap what is broken', 'Let it down again'] };
/** After you have fitted it: what the last step says. */
export const FITTED = { scratch: 'Gone. If you know where it was, you still see it', dent: 'Nearly flat. Nearly is a big word here', lamp: 'It lights up. So do you', window: 'It holds. It even goes down', bumper: 'Straight, if you hold your head a little to the left', door: 'It shuts with a sound like a good answer', pull: 'It goes straight on again. Now it is your turn', smoke: 'No more steam. The kettle is out of work', engine: 'It starts. You are both surprised' };

/** Friday and Saturday evening: cars that somebody is proud of. x, z: city metres; a = the way the row looks. */
export const MEET = {
  name: 'Car park at the Funkturm', x: -8533, z: 1419, a: 0, days: [4, 5], hours: [19, 24], sign: 'Friday and Saturday from 19:00 · beautiful cars',
  who: [['Dilara', 'f_club', 'My father says I should sell it and study. I study it.'], ['Micha', 'm_hoodie', 'Everything on it is legal. Nearly everything is on it.'], ['Herr Sauer', 'm_old', 'I have had it since 1990. My wife since 1991. One must set priorities.'], ['Jule', 'f_stripe', 'I built the seats out of a cinema. If you fall asleep in it, that is praise.'], ['Emre', 'm_shirt', 'Do not lean on it. Do not breathe on it. You may look.'], ['Toni', 'm_club', 'It has never been in the rain. I have. I walk when it rains.'], ['Frau Lindqvist', 'f_office', 'In the week I do tax returns. This is what I declare on Saturday.'], ['Pawel', 'm_parka', 'Three engines, two gearboxes, one marriage. The marriage was the cheapest.']],
  hello: ['“New here? Park it in the gap. Lights off, bonnet up, chin up.”', '“There you are again. The gap is yours.”'], host: ['Moni', 'f_sweater', 8111],
  bare: '“On foot? Look as long as you like. Looking is free, and leaning costs.”',
  marks: ['“It has four wheels. That is where I would stop.”', '“Honest. A little tired, but honest.”', '“People are standing round it. That says something.”', '“They have stopped talking about their own cars. That never happens.”', '“That one. That one is what they will talk about on Monday at work, when nobody asked.”'],
  bent: '“And that dent?” somebody asks. Everybody waits for the story. You tell it well.', cup: 'A thermos flask with two handles. On it, in felt pen: MOST BEAUTIFUL CAR, THIS ROW.',
};
