// Berlin Life — data/nights: what is said in the hotels and through a car window (roadmap 13h). Who sits where and what it does: life/Nights.js. Names are invented.
/** Who sits at the desk: [figure, seed, name]; hello, the key, when you are staying already, and when the blue light is outside. */
export const DESK = {
  hostel: {
    who: [['f_stripe', 5201, 'Pilar'], ['m_hoodie', 5202, 'Joost'], ['f_sweater', 5203, 'Rana'], ['m_parka', 5204, 'Fiete']],
    hello: ['“Hi. We have one bed left. We always have one bed left, it is the one under the snorer.”', '“Eight beds, six plugs, one window. You are quick, so you may still choose the plug.”', '“Welcome. The kitchen shuts at midnight. The people in the kitchen do not.”'],
    key: ['“Bed four, at the bottom. The card opens the door, the locker and, for reasons nobody knows, the cupboard with the vacuum cleaner.”', '“Bed four. If somebody lies in it, say the number out loud and look sad. It works every time.”'],
  },
  pension: {
    who: [['f_old', 5211, 'Frau Nolle'], ['m_old', 5212, 'Herr Piepenbrink'], ['f_office', 5213, 'Frau Aydın'], ['m_shirt', 5214, 'Herr Kwiatkowski']],
    hello: ['“A room for one? Good. Couples want to talk about the mattress.”', '“You have luggage? No? I do not ask. I only write it down.”', '“We have been here since 1961. The curtains too.”'],
    key: ['A key on a piece of wood as heavy as a leg of a table. “So that nobody takes it along by mistake.”', '“Second door. It sticks a little, like all of us in the morning.”'],
  },
  grand: {
    who: [['m_suit', 5221, 'Herr von Alten'], ['f_office', 5222, 'Frau Lindqvist'], ['m_suit', 5223, 'Herr Okonkwo']],
    hello: ['“Good evening, and welcome back.” You have never been here. It feels very good all the same.', '“How was your journey?” You came by U-Bahn. He asks as if it had been the Orient Express.', '“We have a room with a view. Of Berlin, I am afraid, but from above.”'],
    key: ['“Your room is ready. Breakfast is until eleven, and nobody has ever been asked how many times they went.”', '“The pillow menu is on the pillow.” She says it without moving a single muscle.'],
  },
};
export const SAY = {
  back: { hostel: '“You still have bed four. It misses you.”', pension: '“Your key hangs where you left it.”', grand: '“Your room is waiting. So is the towel, it has been a swan since noon.”' },
  poor: { hostel: '“That is not quite enough. There is a sofa in Kreuzberg, but it has a waiting list.”', pension: '“Then not tonight. I will keep the light on for a while, that costs you nothing.”', grand: '“Perhaps a coffee in the lobby instead.” It is the most expensive no you have ever heard, and it was free.' },
  law: 'Blue light runs along the wall, once round the room and once more. “I think that is for you,” says the desk. “First that. Then the bed.”',
  other: 'You have paid for a bed somewhere else tonight. That money is gone then.',
};
/** Somebody in the dormitory who is still awake: [figure, seed, name, first line, answers, what comes then for each answer] */
export const MATES = [
  ['m_old', 5231, 'Eberhard', '“I am seventy-one and I am cycling to the Baltic. Tomorrow. For four years now it has been tomorrow.”', ['What are you waiting for?', 'I like it here too'], ['He thinks about it for so long that you believe he is asleep. “The tyres,” he says then.', '“You see,” he says. “You see.” He offers you half a pretzel, the better half.']],
  ['f_long', 5232, 'Maren', '“I came for one weekend. That was in March.” She has a pot plant on her locker.', ['Which March?', 'What does the plant do?'], ['“That is exactly the question I do not ask myself.”', '“It pays for half of the bed.” She waters it from a toothbrush mug.']],
  ['m_parka', 5233, 'Tomasz', '“Do you snore? You can be honest. I am making a map.” He really is making a map. Your bed has a question mark.', ['No, never', 'Like a barge'], ['He writes something down. It is longer than “no”.', 'He shakes your hand. “The first honest man since Hanover.”']],
  ['f_club', 5234, 'Ondine', '“Is it today already, or is it still yesterday?” She has glitter in places where glitter does not go by itself.', ['Still yesterday', 'Today, sorry'], ['“Good. Then I have not missed the train yet.” She lies down with her boots on.', '“Then I am at work in Leipzig in two hours.” She turns over. “Poor Leipzig.”']],
  ['m_shirt', 5235, 'Hannes', '“I have a flat viewing at eight. I sleep here so that I am the first.” There are eleven others in the house with the same idea.', ['Good luck', 'I know a good answer'], ['“Thank you. Do you know how one looks solvent?”', 'You tell him the one about the quiet hobbies. He writes it on his arm.']],
];
/** The morning after. */
export const MORNING = {
  snore: ['Somebody snored in three languages. You slept in between', 'From bed six came a sound like a ferry being moored. All night'], hostel: ['Eight people, one bathroom, and nobody says a word. It is almost friendship', 'Somebody has put a slice of toast on your locker. It has a face'],
  pension: ['The room smells of coffee and floor polish. You slept like a stone with a room of its own', 'Behind the wall somebody winds up a clock. It is eight, exactly'], grand: ['The curtains open at the press of a button. You press it four times', 'The bed was so large that you met yourself on the way to the edge'],
  car: ['Your neck has the shape of the headrest now', 'The gear lever has left a message on your knee'], cold: ['Ice on the inside of the windows. You draw a sun in it. It does not help', 'You can see your breath, and it looks as tired as you do'], roomy: ['With the seats down it is almost a bed. Almost', 'You have slept worse, and in places with a door number'],
};
export const EAT = ['Three kinds of egg, eleven kinds of cheese, and a man who only cuts salmon. You go three times', 'You take the small plate, out of politeness. You take it four times'];
/** A knock on the window at night: [figure, seed, name, what is said, answers, [text, health, mood, how much of the night is left]] */
export const KNOCK = [
  ['m_suit', 5241, 'A man with a dog', 'A torch, then a dog, then a man. “Are you well? The dog was worried.” The dog looks at a tree.', ['I am only sleeping', 'Thank you, dog'], [['“Then sleep on.” He goes, and shines on every other car as well, so that nobody feels singled out.', 0, 1, 0.9], ['“He says you are welcome.” They go on. One of them wags.', 0, 3, 0.9]]],
  ['f_office', 5242, 'The woman from the public order office', '“Ordnungsamt, good morning. You are not camping here, are you?” She already has the little machine in her hand.', ['I was too tired to drive', 'I am waiting for somebody'], [['She puts the machine away. “That is the first sensible sentence tonight. Seat up, blanket off, then I have seen nothing.”', 0, 1, 0.75], ['“At ten to four.” She lets the sentence lie there until it is cold. “When I come back you are awake.”', 0, -2, 0.6]]],
  ['m_club', 5243, 'Somebody with glitter', '“Is this the taxi to Lichtenberg?” There are three of them, and one is already trying the door at the back.', ['No. Good night', 'It is a bed'], [['“Good night, taxi!” They pat the roof, one after the other. It takes a while.', 0, -1, 0.7], ['They look in, all three. “It is a bed,” they say, very quietly now, and go away on tiptoe.', 0, 3, 0.85]]],
  ['f_sweater', 5244, 'A nurse on her way home', '“I do this every night, you know. Look into cars.” She has a flask with her. “Tea. Not negotiable.”', ['Thank you', 'I am all right, really'], [['It is much too sweet and exactly right. She waits until the cup is empty.', 2, 4, 0.95], ['“They all say that,” she says, and leaves the cup on your bonnet. In the morning it is still there.', 0, 2, 0.9]]],
];
