// Berlin Life — data/chats: what people write to you, and what you can write back (roadmap 9d). [text, [[you say, they say, bond], …]]
export const CHATS = {
  miro: [
    ['Somebody has paid with a tooth. Do you know anybody who has lost one?', [['A real one?', 'Gold. I am asking for the change.', 0], ['Ask at the dentist', 'He says it is not one of his. He was offended.', 1]]],
    ['The fridge is making the noise again. I have named it. It is quieter now.', [['What is its name?', 'I am not telling you, then you call it.', 1], ['You need sleep', 'I need a fridge.', 0]]],
    ['A tourist asked me where the real Berlin is. I have sold him a map of Potsdam.', [['That is mean', 'He was happy. He bought two.', 0], ['Genius', 'Business.', 1]]],
    ['If a man with a parrot comes to you, I do not know you.', [['What did you do?', 'Nothing. The parrot talks.', 0], ['He is here already', 'Say hello. To the parrot.', 1]]],
    ['How is Egon?', [['Leaning', 'Then he is well.', 1], ['A leaf fell off', 'He is only dressing for the season.', 0]]],
  ],
  lea: [
    ['Can you turn over less loudly? It sounds like the second act.', [['Sorry', 'No, keep it. I am writing it down.', 1], ['That was not me', 'Then I would like to know who it was. Really.', 0]]],
    ['Which is sadder: a chair on a stage, or two chairs?', [['One', 'That is what everybody says.', 0], ['Two', 'YES. Thank you. Two.', 2]]],
    ['The lamp has gone out in the middle of a love scene. They kept going. In the dark. For eleven minutes.', [['And the audience?', 'Best review of the year.', 1], ['Did you fix it?', 'I stood next to the switch and did nothing. Proud of me?', 1]]],
    ['Ilse has given me a bag for you. It is heavy and warm. I am scared of it.', [['Potatoes', 'They move.', 1], ['Keep it', 'We have shared it. It was soup. In a bag.', 1]]],
    ['I slept! In my own bed! Four hours! Without a train!', [['Congratulations', 'The bed says thank you too.', 2], ['What was different?', 'Nothing. That is what worries me.', 0]]],
  ],
  deniz: [
    ['We are looking for a name for the band. So far: The Band.', [['It is taken', 'By who?', 0], ['Perfect', 'That makes two votes. We are three.', 1]]],
    ['Do you have a van? Do you know somebody with a van? Do you know somebody who is afraid of somebody with a van?', [['No, no, and yes', 'Great, send me the third one.', 1], ['When?', 'Yesterday.', 0]]],
    ['Tell Lea that I do not have her drill. In case she asks. She has not asked yet?', [['She asks every day', 'Okay. Okay okay okay.', 0], ['What drill?', 'Exactly.', 2]]],
    ['Gig on Friday! In a swimming pool! It is empty! I think!', [['You think?', 'We will find out at the drums.', 1], ['I will bring a towel', 'Bring two.', 1]]],
  ],
  torben: [['Viewing number 74. They asked for my star sign. I said: solvent.', [['And?', 'They wanted the ascendant too.', 0], ['Well done', 'I did not get it. But I have a new joke.', 1]]], ['Is your window still there?', [['Yes', 'Send me a picture. Only when it is not too much trouble.', 1], ['Which window?', 'Ha ha. Please do not do that.', 0]]]],
  lotte: [['The wall behind the Mauerpark is free tomorrow. I mean empty. I mean, not any more.', [['I heard nothing', 'That is the right answer.', 1], ['What will it be?', 'A pigeon in a suit. Do not tell the pigeons.', 1]]]],
  gerda: [['Today a man got on with a ladder and a goldfish. He bought two tickets. Both for the ladder.', [['And the fish?', 'Fare dodger. I looked away.', 1], ['Only on the M1', 'The M10 has worse.', 0]]]],
  minh: [['Tulips are done. Now everybody wants eucalyptus. Nobody knows what for. Me neither. €4.', [['Keep me one', 'Already standing with your name on it. It says: that one.', 1], ['No thanks', 'Honest customer. Rare.', 0]]]],
  yusuf: [['I played at a wedding. They wanted something happy. I played the sad one a bit faster.', [['Did it work?', 'The aunts danced. Aunts always know.', 1], ['Play me one', 'Alex, five o’clock. Bring your ears.', 1]]]],
};
export const NAMES = { miro: ['Miro', '#c98a2b'], lea: ['Lea', '#7a5cc4'], deniz: ['Deniz', '#2f8f6f'], torben: ['Torben', '#4a7fb5'], lotte: ['Lotte', '#c4457a'], gerda: ['Gerda', '#b5402f'], minh: ['Minh', '#5a8f3a'], yusuf: ['Yusuf', '#8a6a3a'], unknown: ['Unknown number', '#5a5a60'], house: ['House 14', '#6a5a4a'], hajo: ['Hajo', '#9a8a5a'], shop: ['Kleinkram', '#2a7a4a'], agent: ['Wohnungszoo', '#a5542a'], jail: ['Inside', '#50565c'], runner: ['Runner', '#50565c'] };
/** The group of the house, in which nobody takes the rubbish out. [who, text] */
export const HOUSE = [
  [['Brandt', 'The bins stand in front since six. Who brings them back?'], ['WG Vogel', 'Isn’t that done by the city?'], ['Brandt', 'No.'], ['Dr. Ahrens', 'I am on holiday.'], ['Lea', 'You live on the second floor, I can see your light.']],
  [['Dr. Ahrens', 'To whoever is cooking: what is it, and is there any left?'], ['Kim', 'It is not food.'], ['Dr. Ahrens', 'Understood.']],
  [['Frau Kowalski', 'HELLO ILSE HERE HOW DO I MAKE THIS SMALL'], ['Lea', 'Like that is fine, Ilse.'], ['Frau Kowalski', 'GOOD THERE IS CAKE']],
  [['Brandt', 'There is a bicycle in the hall.'], ['Said', 'It is only standing there.'], ['Brandt', 'That is how it begins.']],
  [['Nguyen', 'Parcel for third floor is with us. It ticks.'], ['WG Vogel', 'Kitchen clock!!'], ['Nguyen', 'It has stopped.'], ['WG Vogel', 'Oh no.']],
  [['Brandt', 'The light in the stairwell is on a timer because light costs money.'], ['Lea', 'It goes out while I am still on the first step.'], ['Brandt', 'Then walk faster.']],
];
/** Channels in Taube. id, name, about, posts by day */
export const CHANNELS = [
  ['u8', 'Kontrolletti U8', 'Who sees them, writes it', ['Three at Hermannstraße, one of them with a guitar. The guitar is real, he cannot play it.', 'Nobody on the line. Suspicious.', 'Two at Kotti, one is my cousin. He wrote me a ticket.', 'Leinestraße, back carriage, beige jacket. They always think beige is invisible.', 'All clear. I am one of them. All clear.']],
  ['free', 'Umsonst & unten', 'It stands on the street, take it', ['Sofa, Weserstraße 40. Has a history.', 'Eleven coat hangers and a coat. The coat is not free.', 'Piano, fourth floor, no lift. Free for the brave.', 'Box of single socks, Pannierstraße. Bring yours.', 'A door. Without a house.']],
  ['clubs', 'Wohin heute', 'Tonight, tomorrow morning, the day after', ['Dritte Schicht: queue two hours, inside one hour, thinking about it for a week.', 'Keller 44: tonight only with a ticket stub from any theatre.', 'Hinterhof: they have found a second room. Nobody had known about the first.', 'Open air at the canal until somebody complains. So until ten.', 'Closed. All of them. It is Monday, go to bed.']],
  ['tips', 'Hundertpro Tipps', '100 percent sure since 2019', ['Today I am not saying anything. Whoever knows it, knows it.', 'Home win. Which match? All of them.', 'Yesterday was right! (It was a different match, but it was right.)', 'My system never loses. It has only not won yet.', 'Whoever bets on a draw is not a romantic person.', 'I have sold the car. It was not because of the tips.', 'Four in one. Three were right. The fourth one owes me something personally.', 'Break until Friday. My wife has found the channel.']],
  ['theory', 'Bernd weiß mehr', '4 subscribers', ['The pigeons on Alex work in shifts. I have a list.', 'Why has nobody ever seen Bielefeld and Kassel at the same time? Think.', 'They have moved the TV tower. Two metres. I measured it from my balcony.', 'My balcony has been moved.', 'There is a second Ringbahn underneath the first one. It goes the other way, so that it evens out.']],
];
