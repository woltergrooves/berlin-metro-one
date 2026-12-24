// Berlin Life — data/kutsche: who drives you and who you drive (roadmap 9c). Texts only; the rides are in src/life/Kutsche.js.
// A driver tells his story in parts, one a ride. talk(c, part, to): c.ask / c.think / c.bond …
export const DRIVERS = [
  { id: 'hajo', name: 'Hajo', k: 'm_old', seed: 1954, car: 'car_sedan', col: '#d9c79a', stars: '4.6', hello: '“Hajo. Forty-one years of taxi, eleven weeks of app. Belt.”',
    parts: [
      async c => { const a = await c.ask('“The app says left. The app has never lived here. I say straight on, and then we see who gets there first.”', ['I trust you', 'I trust the app']); await c.ask(a ? '“Good. Then we are both nervous now.”' : '“Correct. The app has never had to pee in Wedding.”', ['…']); },
      async c => { await c.ask('“In 1989, the ninth of November, I had a fare to Bornholmer. He said: wait here, I am only having a look. The meter is still running, if you ask me.”', ['Did he come back?']); await c.ask('“In 2004. He paid. In marks.”', ['Of course']); },
      async c => { const a = await c.ask('“They want me to smile for the profile picture. I have sent them the one from my driving licence. 1973. I had a neck.”', ['You still have a neck', 'Send the dog']); await c.ask(a ? '“The dog has 4.9. He never talks.”' : '“That is a scarf.”', ['Five stars']); },
      async c => { await c.ask('“My last week. The knee. The cream-coloured one stays in the family: my granddaughter wants to drive it. She takes the app, I take the seat next to her.”', ['As a navigator?']); await c.ask('“As the past,” says Hajo. “Somebody has to sit there.”', ['Good luck, Hajo']); c.rep(1, 'Hajo tells people about you'); },
    ] },
  { id: 'meryem', name: 'Meryem', k: 'f_stripe', seed: 377, car: 'car_hatch', col: '#4a5560', stars: '4.9', hello: '“Hi. Water is in the door, chargers are in the middle, small talk is optional.”',
    parts: [
      async c => { const a = await c.ask('“I study law. At red lights I read, at green ones I drive. Berlin has very good red lights for administrative law.”', ['Quiz me', 'Then I am quiet']); if (a === 0) { const b = await c.ask('“May a landlord keep a spare key without telling you?”', ['No', 'Yes', 'It depends']); await c.ask(b === 0 ? '“Correct. He may not. Every second one does.”' : b === 1 ? '“No. But thank you for the honest look into your life.”' : '“That is the answer to everything, and it is always worth half a point.”', ['Next light']); } else await c.ask('She nods and reads. The lights are red for three pages.', ['…']); },
      async c => { await c.ask('“Yesterday somebody ordered a ride for his ex, to the airport, one way. She did not know about it. I drove round the block and brought her back up.”', ['And him?']); await c.ask('“Four stars. For the detour.”', ['Fair']); },
      async c => { await c.ask('“Exam in two hours. You are my last ride before it. Say something calm.”', ['You have read every red light in this city', 'It depends', 'Breathe']); await c.ask('“Okay,” she says. “Okay.” She drives the last stretch very, very correctly.', ['Good luck']); },
      async c => { await c.ask('“Passed! Eleven points. You do not know what that means, so I will tell you: it means I am ordering a ride today, and somebody else drives.”', ['Congratulations']); c.rep(2, 'You talked somebody through an exam'); },
    ] },
  { id: 'uwe', name: 'Uwe', k: 'm_staff', seed: 660, car: 'car_van', col: '#e9e9e4', stars: '3.8', hello: '“Don’t mind the ladder. And don’t mind the bucket. The bucket is empty. Now.”',
    parts: [
      async c => { const a = await c.ask('“I am actually a plumber. I drive between the pipes. If my phone rings we may have to make a small stop.”', ['How small?', 'No stops']); await c.ask(a ? '“The last one who said that now has a swimming pool in Pankow. On the third floor.”' : '“Somewhere between a tap and a Tuesday.”', ['I see']); },
      async c => { await c.ask('“You know what comes out of a drain in Mitte? Rings. People take them off to wash up, and to think.”', ['Do they get them back?']); await c.ask('“I ask first. Some say: leave it down there.”', ['Hm']); },
      async c => { await c.ask('“My daughter says I need a hobby. I say: water is my hobby. She says: water is your enemy. I say: that is what makes it a hobby.”', ['She has a point']); },
    ] },
  { id: 'sheila', name: 'Sheila', k: 'f_club', seed: 912, car: 'car_suv', col: '#2f2636', stars: '4.7', night: 1, hello: '“Night shift. I only drive people who have made a decision, or are about to.”',
    parts: [
      async c => { const a = await c.ask('“So. Are you going somewhere, or away from something?”', ['Somewhere', 'Away', 'I ordered by mistake']); await c.ask(['“Good. That is rarer than you think after ten.”', '“Then I will take the long bridge. It helps.”', '“Nobody orders by mistake. The thumb knows.”'][a], ['…']); },
      async c => { await c.ask('“Half past four I bring the bakers in and the dancers home. For one red light they stand next to each other and both think: poor thing.”', ['And who is right?']); await c.ask('“The one with the rolls.”', ['Always']); },
      async c => { await c.ask('“I had a man in the back who practised a proposal. Six kilometres. I said: leave out the part with the tax bracket.”', ['Did she say yes?']); await c.ask('“She ordered the next ride. Alone. Two stops. Then she turned round and they both sat in the back and nobody said a word. Best fare of the year.”', ['Five stars']); },
    ] },
  { id: 'piet', name: 'Piet', k: 'm_shirt', seed: 204, car: 'car_wagon', col: '#7f9bb0', stars: '4.2', hello: '“Goedendag! I am new. In the city, in the car, a little bit in the language.”',
    parts: [
      async c => { const a = await c.ask('“In the Netherlands this street would have eleven signs to say that you may cycle here. Here there is one, and a car stands in front of it.”', ['Welcome to Berlin', 'You get used to it']); await c.ask(a ? '“That is what my wife says about my driving.”' : '“Thank you! That is what the man in the car also said, but shorter.”', ['Ha']); },
      async c => { await c.ask('“I bring my own sandwich to a restaurant here once. Once. They still talk about it, I think. I also still talk about it.”', ['What was on it?']); await c.ask('“Cheese. What else is there.”', ['Good point']); },
    ] },
  { id: 'lindner', name: 'Frau Lindner', k: 'f_old', seed: 481, car: 'car_old', col: '#b8653a', stars: '5.0', hello: '“Close the door as if it were yours, not as if it were mine.”',
    parts: [
      async c => { await c.ask('“I am seventy-four. I drive because the pension covers the rent and not the theatre. Thursdays you cannot order me, Thursdays is Chekhov.”', ['Is he good?']); await c.ask('“He is dead. But reliable.”', ['Like the car']); },
      async c => { const a = await c.ask('“Tell me something nice from your week. I collect them for the drive back, it is always empty.”', ['Somebody lent me a ladder', 'I slept eight hours', 'Nothing comes to mind']); await c.ask(a === 2 ? '“Then you may have one of mine. This morning a boy held the lift for a pigeon.”' : '“That will last until Schöneberg,” she says, and puts it away.', ['Drive carefully']); },
    ] },
];
export const LATER = ['“…”, says the radio. The two of you listen to the traffic for a while.', 'The driver hums. It is the same four notes for the whole of the Torstraße.', 'You look out of the window. In every second one somebody is on the phone, looking out at you.'];
/** Passengers when you drive: what they say when they sit down, and what they give when it was good or bad. */
export const RIDERS = [
  ['“Straight on. For ever. No, joke, second left.”', '“Lovely. You drive like my aunt. She was a racing driver.”', '“I have aged. Look at my hands.”'],
  ['“I am not here,” says a woman with sunglasses. “You are driving an empty car.”', '“For an empty car, very pleasant.”', '“Even as a ghost I was scared.”'],
  ['A man gets in with a cello. The cello gets in first. The cello has the belt.', '“She slept the whole way. That is a compliment.”', '“She is out of tune now. She was not before.”'],
  ['“To the clinic. No hurry. It is only a visit. … A little bit of hurry.”', '“Thank you. Really.” She is already running.', '“I would have been faster on foot,” she says, and is gone.'],
  ['“My meeting began ten minutes ago. I am in it right now, camera off. Sh.”', '“Yes, I agree with the previous speaker,” he says to the phone, and holds up five fingers to you.', '“That was the parking garage, dear colleagues,” he says after the third kerb.'],
  ['Two people get in from two sides and say two different addresses.', '“We have decided,” they say. “It is over. Or not. Keep the change.”', '“This was the last thing we needed,” they say, for the first time together.'],
];
