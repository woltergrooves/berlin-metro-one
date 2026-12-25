// Berlin Life — museum/voices: what guards, visitors and the board at the entrance say. Plain data, nothing runs here.
// GUARDS.gg / GUARDS.ang : three guards, [i] stands at PLAN.posts[i].  { name, who (for us, never shown), line: what you hear when you ask }
// SAY.gg / SAY.ang       : near = [friendly, firmer, outside] with several of each · run · drink (food or a cup in your hand)
//                          desk = { hello, ticket, thanks, free (you may walk through the day on one ticket), poor, cloak, umbrella, bag, spray, back } · last · shut
// VISITORS               : { k: 'two'|'child'|'class'|'student'|'sit'|'one', line: [one after the other, in a 'two' the speakers take turns] }
// HOUSE                  : the board at the entrance. Checked in Dec 2026 on smb.museum, visitberlin.de and Wikipedia.
export const GUARDS = {
  gg: [
    { name: 'Renate Kowalke', who: 'in the long hall. Here since Dahlem, knows everybody, likes order and liquorice', line: [
      'I started in Dahlem, before this house was built. We had one part of the pictures, the Bode-Museum in the East had another. In 1998 they came together here.',
      'If you are lost, walk back to this hall. Every road in the house comes back to it. I tell that to forty people a day.',
      'North on the right, Italy on the left. Rembrandt sits at the far end, where both sides meet. He would have liked that.',
      'Go and see the Bruegel with the proverbs. About a hundred sayings in one village, and everybody in it does something stupid. I know the type.',
      'People ask me where the toilet is, then where the Vermeer is. Always in that order.',
      'Around four hundred big paintings were lost at the end of the war. They burned in a flak tower. When people say we have a lot, I think of those too.',
      'My feet know this floor better than my own kitchen. Good shoes, that is the whole secret of the job.',
      'The king opened the collection to the public in 1830. Before that you needed to know a king.',
    ] },
    { name: 'Cem Aydin', who: 'in the Rembrandt room. Drove a bus for years, came here for the quiet', line: [
      'Before this I drove a bus, twenty-two years. Here nobody asks me why I am late.',
      'The Man with the Golden Helmet. Everybody came for that Rembrandt. In 1986 the experts said it was somebody close to him. The helmet shines just the same.',
      'We still do not know who painted the helmet. I ask him sometimes. He looks down and says nothing.',
      'Eight corners in this room. Children count them, grown-ups never notice.',
      'The daylight comes from above. When a cloud passes, all the faces change. After lunch in December they all look tired, me too.',
      'They worked on the light for two years, one part of the house at a time. Now less sun comes through the roof, and there are good lamps for the dark days.',
      'See the preacher Anslo there with his wife? 1641. He talks, she listens. My wife says it is the other way round at home.',
      'Best hour is Tuesday at ten. The floor is still clean and Rembrandt has slept well.',
    ] },
    { name: 'Herr Lindner', who: 'Italy, 16th century. Was a maths teacher, still marks people for posture', line: [
      'I taught mathematics for thirty years. Paintings are easier. They stay where you put them.',
      'Every room has its own wall colour, chosen for the pictures. You only notice when somebody tells you. Now you have been told.',
      'Eighteen halls and forty-one cabinets. You may check my numbers, I would be pleased.',
      'Cabinets are the small rooms for small pictures. Big halls for loud ones, small rooms for whispering.',
      'Find Georg Gisze, the merchant by Holbein. Look at the glass with the carnations. That is oil paint pretending to be water, since 1532.',
      'The young lady with the pearls by Vermeer came here in 1874, with the collection of a banker from Aachen. She has not looked away from her mirror once.',
      'A school class yesterday asked me which one is the most expensive. I said the roof.',
      'Stand still for two minutes in front of one picture. Most people manage nine seconds. I have counted.',
    ] },
  ],
  ang: [
    { name: 'Ingrid Paschke', who: 'with Menzel. From Prenzlauer Berg, came here as a girl when the island was in the East', line: [
      'I came here with my school class when the island was in the East. Many of the Romantics hung in the West then. We were told about them.',
      'After the war the pictures were in two cities with one name. Now they are back on one staircase.',
      'The iron rolling mill is by Menzel, 1875. Other painters did kings in this size. He painted a steel mill, men washing after the shift, and others eating as fast as they can.',
      'Menzel painted his own foot. He was about sixty, it was a perfectly normal foot. That is why I like him.',
      'The Balcony Room is my favourite. A curtain, two chairs, a bit of wind. The house bought it in 1903, two years before he died.',
      'In the flute concert the king plays, and half of the guests think about supper. Look at the faces at the edge.',
      'Down here light comes through the windows from the side. On the top floor it comes from above. Your eyes notice before you do.',
      'Outside he sits on his horse over the stairs, Friedrich Wilhelm the Fourth. A temple for art was his idea. He did not live to see it.',
    ] },
    { name: 'Tomasz Zielinski', who: 'with the Impressionists. Plays the trumpet, came from Poznan', line: [
      'I play the trumpet. Eight hours of quiet a day is good for the lips and for the neighbours.',
      'The Manet with the couple on the bench came in 1896. The new director bought it, some rich friends of art paid. Later the emperor wanted to approve every gift himself.',
      'In 1904 they complained about that Manet in the Prussian parliament. Two people on a bench, fully dressed. Berlin has calmed down a bit.',
      'Monet painted the church of Saint Germain from the Louvre. He had asked for permission to put up his easel there. Even he had to ask.',
      'Go close and it is only spots. Go back three steps and it is Paris. But go close with your eyes, please, never with your nose.',
      'Lesser Ury painted Nollendorfplatz at night, in the rain. Go there tonight, it still works.',
      'People come in wet from the bridge and stand in front of the sunny ones to dry. I understand it completely.',
      'I always look up on the stairs. The frieze on the wall is all of German history, so I never arrive quickly.',
    ] },
    { name: 'Emeka Okafor', who: 'in the Friedrich room. Studies philosophy in the evening, very patient', line: [
      'In here people start to whisper on their own. I have not asked anybody to be quiet for a week.',
      'Friedrich worked on the Monk by the Sea for two years and kept taking things out. In the end there was a beach, a sea, a sky and one man.',
      'The Monk and the Abbey belong together. He showed them together in Berlin, and the king bought them. They still hang near each other.',
      'You ask what the Monk is thinking. I study philosophy at night, and I have stood behind him for four years. No idea.',
      'The Woman at the Window has her back to you. Almost everybody in Friedrich does. They were here first, so they get the view.',
      'The house was closed for three years and opened again in December 2001. The Romantics got new rooms up here at the top.',
      'In winter the light goes at four. Then this room looks more like Friedrich than Friedrich.',
      'Some people cry in here, some people yawn. Both are allowed. Touching is not.',
    ] },
  ],
};

export const SAY = {
  gg: {
    near: [
      ['Bitte Abstand halten. One step back, please. Thank you.', 'A little further back, please. The picture sees you very well from there.', 'Not so close, please. She is over two hundred years old, she needs her air.', 'An arm and a bit, bitte. Then we all stay friends.'],
      ['Abstand, bitte! I said it once already, and I said it nicely.', 'Back, please. If the alarm goes off, my whole day is paperwork.', 'Second time now. There will be no lovely third time.', 'Hände weg, bitte. Eyes only.'],
      ['So. Das war\'s. You come with me now, the door is this way.', 'Feierabend for you. Please come along. The pictures stay, you go.', 'Three times is enough. I bring you out. Come back when your hands are calmer.'],
    ],
    run: ['Nicht rennen, bitte! They have waited five hundred years, they can wait for you.', 'Slowly, please. This is a museum, the U-Bahn is outside.', 'Langsam! The floor is polished and the pictures are not insured against you.'],
    drink: ['No food and no drinks in the rooms, please. That includes the döner. Especially the döner.', 'The coffee stays outside, bitte. Finish it first, I can wait.', 'It smells wonderful, and it has to go. Garlic sauce and Rubens, no.'],
    desk: {
      hello: ['Guten Tag. One for the paintings?', 'Hello. The pictures are straight on, the ticket is here.'],
      ticket: ['One ticket for the house, 16 euros. It is good for the whole day.', 'That is 16 euros, please. Students with a card pay half, and under eighteen it is free.'],
      thanks: ['Danke. Straight on into the long hall, then right for the north or left for Italy.', 'Viel Spaß. Start with two rooms, everybody starts with twenty.'],
      free: ['You already have a ticket for today. Go on in.'],
      poor: ['That is not enough, I am sorry. The pictures will still be here tomorrow, except on Monday.'],
      cloak: ['Coats and big bags here, please. Anything bigger than a sheet of A4 stays with me.', 'Wet jacket? Give it to me. Over the arm is not allowed either.'],
      umbrella: ['The umbrella stays here. It is the pointed end, nothing personal.', 'Umbrella, please. Number 41, and do not lose the number.'],
      bag: ['The backpack too, bitte. People turn round and forget they are wearing it.'],
      spray: ['And what is that? A spray can. That one stays here with me, very far from everything.', 'Spray paint. In a painting gallery. I put it in a box and we both forget I laughed.'],
      back: ['Number 41, there you are. Everything still in it.', 'Here is your umbrella. It is raining, so good timing.'],
    },
    last: ['Ladies and gentlemen, we close in fifteen minutes. Please come slowly towards the exit.', 'Noch fünfzehn Minuten, bitte. One last picture, choose well.', 'Fifteen minutes. Whoever is in the 13th century should start walking now.'],
    shut: ['We are closed. Tuesday to Sunday, ten to six. On Monday the pictures have the house to themselves.', 'Geschlossen, sorry. Come back at ten, they are not going anywhere.'],
  },
  ang: {
    near: [
      ['Bitte Abstand halten. One step back, please.', 'A bit further away, please. Friedrich wanted you to see the whole sky.', 'Careful, not so close. The brushstrokes also look good from here.', 'Bitte nicht so nah. The frame is older than both of us.'],
      ['Abstand, bitte. That was the second time.', 'Back, please. If you set off the alarm, you pay for it. That really is in the rules.', 'Please. The line in my patience is about where you are standing.', 'Zurücktreten, bitte. I mean it kindly, and I mean it.'],
      ['Gut. That is enough. I walk you to the door now.', 'You come with me, please. The door is this way, and so am I.', 'Schluss jetzt. Fresh air will help. The river is right outside.'],
    ],
    run: ['Bitte nicht rennen! Nobody in these pictures is in a hurry either.', 'Walk, please. The floor has won against faster people than you.', 'Langsam, langsam. The Monk has been standing there since 1810.'],
    drink: ['No food or drink in here, please. Menzel painted people having lunch, that has to be enough.', 'Please take the coffee outside. The columns are a nice place to finish it.', 'Döner outside, bitte. I am hungry too, so please be quick.'],
    desk: {
      hello: ['Guten Tag. You made it up the stairs, the hard part is done.', 'Hello. One ticket?'],
      ticket: ['16 euros for this house, please. It is good for all the exhibitions here today.', 'One ticket, 16 euros. Under eighteen it is free, students pay less.'],
      thanks: ['Danke. Menzel is on the right. Friedrich comes at the end, save some quiet for him.', 'Viel Vergnügen. The bench in the Friedrich room is the best seat in Mitte.'],
      free: ['Your ticket is for the whole day. In you go.'],
      poor: ['That does not quite reach. Sorry. The view from the outside stairs is free, and it is a good one.'],
      cloak: ['Coats and bags with me, please. Only small bags go in.', 'Jacket off, bitte. It is warm upstairs, you will thank me.'],
      umbrella: ['The umbrella waits here. Give it to me, I will be nice to it.', 'Umbrella, please. You will not need it, it only rains in the Lesser Ury.'],
      bag: ['The backpack stays here. A small bag is fine, about as big as a book.'],
      spray: ['A spray can. No. It gets its own shelf and I keep looking at it.', 'You can have that back when you leave. We already have a painter for this wall.'],
      back: ['There you are, all complete.', 'Your things. Careful on the steps outside, they are slippery when it is wet.'],
    },
    last: ['Ladies and gentlemen, fifteen minutes until we close.', 'Wir schließen in fünfzehn Minuten. Please say goodbye to the Monk, one at a time.', 'Fifteen more minutes. The way out is past the columns.'],
    shut: ['We are closed. Tuesday to Sunday, ten to six. Monday is our day off.', 'Leider geschlossen. The colonnade outside is still open, it is good for thinking.'],
  },
};

export const VISITORS = {
  gg: [
    { k: 'two', line: ['He looks like your uncle Dieter.', 'Dieter has more chin.', 'Dieter has more everything.'] },
    { k: 'two', line: ['Is it the original?', 'It is the original.', 'And they just hang it here? On a wall?'] },
    { k: 'child', line: ['Why does nobody smile?', 'Because they had to stand still for a very long time.', 'I would smile at the end.'] },
    { k: 'child', line: ['Mama, that dog is five hundred years old.', 'Yes.', 'He still looks good.'] },
    { k: 'class', line: ['Everybody finds one picture with food in it. You have five minutes. No running, Jonas.', 'Does a dead fish count?', 'A dead fish counts.'] },
    { k: 'class', line: ['Frau Berger, there are eight corners in here.', 'Very good. And who painted the pictures?', 'Somebody with a lot of brown.'] },
    { k: 'student', line: ['I am copying the hand, only the hand. Third week.', 'In the rooms you may only use pencils and coloured pencils. So no ink and no paint. It makes you look harder.'] },
    { k: 'student', line: ['The guard comes by and looks at my drawing. He never says anything. Yesterday he nodded. I nearly cried.'] },
    { k: 'sit', line: ['I am only sitting here. It is warm, it is quiet and nobody sells me anything.'] },
    { k: 'sit', line: ['My husband looks at every single label. I look at my husband. We both have a nice day.'] },
    { k: 'two', line: ['How did he paint the glass?', 'With white. Three little spots of white.', 'I hate him.'] },
    { k: 'two', line: ['They said it was a Rembrandt, then they said it was not.', 'Did the picture change?', 'No. Only the postcard got cheaper.'] },
    { k: 'one', line: ['I come once a month and see one picture. At this speed I need about a hundred years. I find that comforting.'] },
    { k: 'one', line: ['I have lived round the corner for thirty years. First time inside. Do not tell anybody.'] },
  ],
  ang: [
    { k: 'two', line: ['There is almost nothing in it.', 'Look a bit longer.', 'Now there is a lot of nothing in it. It is good.'] },
    { k: 'two', line: ['I would like to live in that room with the curtain.', 'It has two chairs.', 'I would come alone.'] },
    { k: 'child', line: ['Why is the man on the beach alone?', 'What do you think?', 'He forgot his bucket.'] },
    { k: 'child', line: ['Papa, somebody painted a foot!', 'Whose foot is it?', 'A tired one.'] },
    { k: 'class', line: ['Who can tell me what they are making in this factory?', 'Heat?', 'Rails, for the railway. But heat is also correct.'] },
    { k: 'class', line: ['Frau Demir, can we go to the island next?', 'We are on the island, Mila.', 'This is an island?'] },
    { k: 'student', line: ['Pencil only in here, those are the rules. So I draw the light and write the colours next to it. Grey, grey, other grey.'] },
    { k: 'student', line: ['I have drawn this tree nine times. He only needed it once. I try not to think about it.'] },
    { k: 'sit', line: ['I sit here in my lunch break. Ten minutes of sky. Then back to the tax office.'] },
    { k: 'sit', line: ['No, no, you can stand in front of me. I know this one by heart. I am only here for the bench.'] },
    { k: 'two', line: ['Are they married, the two in the greenhouse?', 'They look in different directions.', 'So yes.'] },
    { k: 'two', line: ['Schinkel built the museum over there, and he painted this too?', 'And stage sets.', 'I managed to answer two emails today.'] },
    { k: 'one', line: ['That is Unter den Linden, and I was there an hour ago. They had fewer scooters.'] },
    { k: 'one', line: ['I wanted to see one Monet and go home. That was at eleven. I have not even had lunch.'] },
  ],
};

export const HOUSE = {
  gg: [
    'The collection first opened to the public in 1830, in the Altes Museum on the Museum Island.',
    'This building at the Kulturforum opened in 1998. The competition for it was held in 1986.',
    'After the war the collection was divided. One part hung in Dahlem in West Berlin, the other in the Bode-Museum in East Berlin. They came together here in 1998.',
    'The house has 18 halls and 41 cabinets around one long central hall. You can return to that hall at any point.',
    'You see European painting from the 13th to the 18th century. The north is on one side of the house, Italy and the south on the other.',
    'About 400 large paintings were destroyed by fire in a Berlin flak tower at the end of the Second World War. Others were taken and never came back.',
    'After two years of work the renewed rooms were ready in 2023. Less daylight comes through the glass roofs now, and LED lamps help on dark days.',
    'Vermeer\'s Young Lady with a Pearl Necklace came to Berlin in 1874, with the collection of the banker Barthold Suermondt from Aachen.',
  ],
  ang: [
    'The house opened on 22 March 1876, the birthday of Emperor Wilhelm I. It was the third museum on the island.',
    'It began with a banker. Joachim Heinrich Wilhelm Wagener left his 262 paintings to the Prussian state in 1861.',
    'King Friedrich Wilhelm IV had the idea of a temple for art. Friedrich August Stüler designed it, and Johann Heinrich Strack finished it after Stüler\'s death.',
    'The king himself sits on a bronze horse at the top of the outside stairs.',
    'A long frieze by Otto Geyer runs along the staircase. It shows German history from the earliest times to the 19th century.',
    'In the Second World War bombs hit the house several times. The collection was moved to flak towers and later to the mines of Merkers and Grasleben.',
    'Parts of the house opened again in 1949. In the divided city many of its paintings hung in the West, from 1968 in the Neue Nationalgalerie.',
    'The house was closed for repairs from 1998. It opened again on 2 December 2001, 125 years after the first opening.',
  ],
};
