// Berlin Life — data/lives: the end of a life and the beginning of the next one (roadmap 24f; story: VERHAAL-4, chapter 5). Words only; how it goes: src/life/Lives.js, what is kept: src/state/Lives.js
// Talks up to 420 characters, answers up to 64, five at most. {name} = the one before you, {thing}, {cents}.
export const ZIELKE = { name: 'Frau Zielke', k: 'f_long', seed: 6114, label: '🎫 A ticket, one way', call: 'There, or there and back?' };
export const DESK = {
  hi: '“There, or there and back?” asks Frau Zielke. She has a roll of tickets on her belt and has never been anywhere herself. “Most people say there and back. Then I sell them something else.”', hiA: ['Only there', 'I am only looking'],
  look: '“Look as long as you like. The trains come by themselves.”', jail: '“You still have a room with a lock on the outside,” says Frau Zielke. “Finish that one first. Then come to me.”',
  where: '“Only there,” she says and turns the roll round. The other side is yellow. “And where is there?”',
  what: '“You know how it is with the yellow ones. You get in, and somebody else gets your key. You do not come back, not as this one. A quarter of your money goes to whoever comes next: {cents}. And one single thing. Everything else has to be paid, and somebody has to sweep.”', whatA: ['I know', 'Then not today'],
  stays: '“You have {list},” she reads from nowhere. “That stays in Berlin and nobody pays you for it. If you want to make money of it, sell it first. I am here every day.”', staysA: ['It may stay here', 'Then I will sell it first'],
  debt: '“And you owe {cents} more than you have,” says Frau Zielke. “It does not get on the train with you. It waits for the next one.”', debtA: ['Poor next one', 'Then I will pay it first'],
  who: '“And who gets the key?”', stranger: 'A stranger with a suitcase', nobody: 'Not yet. I have to think',
  thing: '“One thing for whoever comes. Not two. People always ask.”', nothing: 'Nothing. A light suitcase', more: 'Something else', none: '“You have nothing one could give away,” says Frau Zielke, and it is not meant badly. “That makes it easy.”', noneA: ['Yes'],
  said: '“And what shall I tell them? They always want to know something about the flat. One sentence. More does not fit on the ticket.”',
  bye: '“Good,” says Frau Zielke, and puts the yellow side away. “It was the wrong platform anyway.”', failed: '“The printer,” says Frau Zielke. “It says there is no room left on the paper. Come back when you have tidied up.” Nothing has changed.',
};
/** Where you go: [answer, how it is called afterwards, message on the fourth day, message on the tenth] */
export const WHERE = {
  kassel: ['Kassel', 'Kassel', 'I am in Kassel. There really is a giant in the park. I have met a woman here who says she once gave somebody a blue bicycle.', 'Kassel is quiet. Last night I got up at three because nobody was walking about upstairs. How is Egon?'],
  sea: ['The sea', 'the sea', 'It is exactly as big as they said. I stood in front of it for ten minutes and then looked for the way to the U-Bahn.', 'There is a rubber plant in the window of the bakery here. It leans to the right. I did not say anything. How is Egon?'],
  back: ['Back to where I came from', 'where they came from', 'Everybody here asks how Berlin was. I say: loud. Then I hear how fond that sounds.', 'My old room is smaller than I remembered, and the light switch is on the correct side. I walk into the door every night. How is Egon?'],
  far: ['As far as it goes', 'as far as it goes', 'It goes further than I thought. I have changed four times. In the last train I was the only one, and I stood anyway.', 'It is the end of the line here. They really do say: everybody out. How is Egon?'],
};
/** What you say about the flat; the last one = you say nothing, and Brandt writes something down himself. */
export const SAID = ['It was a good room', 'Never cooker and boiler together', 'The light switch is behind the door', 'It was not me, with the tap', 'Say nothing'];
export const SILENT = 'Said nothing. Swept the stairs';
/** Whoever sends somebody: they know you well (NEED), and the new one begins with a friend. [answer, what Frau Zielke says, the message on the first day] */
export const NEED = 5;
export const FRIENDS = {
  miro: ['Somebody Miro knows', '“The one with the cousins,” says Frau Zielke. “Then it will be a cousin.”', 'You are the cousin of the cousin. Good. I have told everybody you can carry things. M.', 'Miro'],
  lea: ['Somebody from Lea’s theatre', '“From the theatre. Then they are used to a flat without furniture.”', 'You’re the one from the theatre? I said you are quiet. Please be quiet until I have introduced you. Lea', 'Lea'],
  deniz: ['Somebody Deniz owes a favour', '“Then there will be a queue,” says Frau Zielke.', 'Neighbour! I owed you a flat. Now we are even. Do you have a drill? Deniz', 'Deniz'],
  ilse: ['Somebody Ilse has chosen', '“Has she looked at the shoes? Then it is all right.”', 'HELLO HERE IS ILSE I HAVE SEEN YOUR SHOES AT THE STATION YOU MAY COME THERE IS SOUP', 'Ilse'],
  paule: ['Somebody Paule met on a bench', '“From a bench. Those stay,” says Frau Zielke.', 'It is Paule. This is Yusuf’s telephone. The flat is good. The left knob, ten seconds. Goodbye.', 'Paule'],
};
/** On the platform, on your first day: the one before you is still there. */
export const MEET = {
  label: name => `Talk to ${name || 'the one before you'}`, call: 'Sorry. Are you the one with the flat?', map: 'Is still here until this evening',
  hi: ['“You are the one with the flat,” says {name}. “So am I, for another ten minutes. You have the same face I had. Like somebody looking for the lift.”', 'Is there a lift?|“No.”', 'What is wrong with the flat?|“A hundred a week,” says {name}. “In Mitte. You will notice.”', 'Who are you?|“The one before you.”'],
  key: '“Miro has the key, at Alexanderplatz. He will ask you things. You can say anything, only remember what you said.”', keyFlat: '“The key is where you think it is. Second pull, then turn. It sticks.”',
  money: ['{name} gives you an envelope that has been folded many times. “A quarter. The rest was Berlin.” In it are {cents}.', '{name} gives you an envelope. It is empty. “A quarter,” they say. “It is still correct, I worked it out.”'], debt: '“And there is something in the glove box that is not from you,” says {name} and looks at the departure board. “{cents}. I am sorry. It had been there for a while.”',
  car: '“The {thing} is yours. It stands where I left it. Do not try to sell it, nobody buys one with a story.”', pet: '“And {thing} stays. We have talked about it for a long time. That is, I have.”', goods: '“And this is for you.” It is {thing}. “I did not want it to stand on a shelf for nobody.”', none: '“More I do not have,” says {name}. “I wanted to arrive with a light suitcase.”',
  said: '“About the flat I only want to say one thing. {said}.”', silent: '“About the flat I wanted to say something,” says {name}. A train comes in on the other side. When it is quiet again, they have forgotten it.',
  end: ['“And what name do I say, if somebody asks?” you want to know. {name} is already on the step. “Sommer,” they say. “What else.”', 'Good journey', 'But that is you|“Not from today.” The doors beep.', 'What happens on Thursdays?|“One glass,” calls {name} through the closing door. You can only read it from the lips.'],
  post: '✉️ Somebody has left an envelope for you with Miro',
};
/** What people say about the one before you, once each: [liked, not liked, neither] */
export const BEFORE = {
  miro: ['“{name} always took the chips from the back,” says Miro. “I have not moved them since. It is not sentimental. It is stock.”', '“The one before you,” says Miro, “still has a bottle of mine. I am not counting. Four months.”', '“Another suitcase,” says Miro. “The last one was {name}. Also with a person on it.”'],
  lea: ['“{name} walked over the fourth step without looking,” says Lea. “You still look. Do not hurry.”', '“{name} lived three metres away from me,” says Lea, “and I know the door better than the face. Say hello now and then. It is free.”', '“Before you there was {name}. Before that somebody else. I am the only one here who ever pays full price.”'],
  ilse: ['“{name} has written to me,” says Ilse. “A real card. I have put it next to the others.” She does not say how many others.', '“{name},” says Ilse and folds her handkerchief. “Well. Not everybody can be good on stairs.”', '“You are number {no},” says Ilse. “I do not count. Brandt counts.”'],
  brandt: ['Herr Brandt has a fuse in his hand. “{name}. ‘{said}.’ Neat handwriting,” he says. From him that is a eulogy.', '“{name},” says Herr Brandt. “It is written down. I will say no more. It did not fit on the fuse anyway.”', '“{word},” says Herr Brandt and looks at you as if you were a delivery. “Cooker and water heater not together.”'],
  deniz: ['“{name} was the only one who ever gave the drill back,” says Deniz. “It was not even mine.”', '“You live where {name} lived? I would change the lock,” says Deniz. “I say that as a friend. I have a key.”', '“Sommer flat! I knew the last one. Also leaned a little to the left.”'],
  paule: ['“{name} always held the door for my trolley,” says Paule. “You do not forget that. A trolley does not either.”', '“The last one looked past me,” says Paule. “That is all right. One can be looked past by anybody.”', '“Fourth floor right,” says Paule. “Then you are after {name}. The left knob, ten seconds.”'],
};
export const BEFOREA = ['I have heard of them', 'I only have the key'];
/** Room 14: a reference that somebody has left there. */
export const REFERENCE = { liked: '“Rosa-Luxemburg-Platz, fourth floor right. There is something in the file for whoever comes next.” He reads it out without any expression. “The tenant was called {title}. Always said hello. Recommended.” He stamps it. “I do not know who wrote that. The spelling is correct.”', other: '“Rosa-Luxemburg-Platz, fourth floor right. There is a reference in the file. {title}, it says here. And below, in pencil: see reverse.” He turns it over. There is nothing on the reverse. “Hm,” says Herr Wuttke.', a: ['Thank you', 'Can I read it?'] };
export const FRAME = { label: '✏️ Pencil lines on the door frame', text: 'Somebody has measured how tall everybody was who left. Beside the lines stand names, always in another hand.' };
export const TAPES = 'Under your bell there are narrow strips, one over the other, like on an old suitcase. {list}';

/** The title of a life. [key, title, how strongly, by what was so (state/Lives.js, facts)] The strongest one wins that nobody in the house has had yet. */
export const TITLES = [
  ['short', 'Did Not Unpack', f => (f.days < 7 ? 90 : 0)], ['sold', 'The One With The Shoebox', f => (f.end === 'sold' ? 80 : 0)], ['art', 'Stood Very Close To A Painting', f => (f.art ? 78 : 0)], ['lord', 'Owner Of A Damp Wall', f => (f.end === 'yours' ? 75 : 0)], ['coup', 'Rich In Small Change', f => (f.coup ? 74 : 0)],
  ['fare', 'The One Who Never Paid For A Ticket', f => (f.tickets >= 3 ? 60 + Math.min(9, f.tickets) : 0)], ['cell', 'Good Behaviour, Mostly', f => (f.jail ? 58 : 0)], ['trade', 'Knew Somebody Who Knew Somebody', f => (f.deals >= 10 ? 56 : 0)], ['queue', 'There Was A Queue At The Door', f => (f.end === 'known' ? 55 : 0)], ['foes', 'Crossed The Road For Several Reasons', f => (f.foes >= 3 ? 54 : 0)],
  ['firms', 'Three Firms And No Lunch', f => (f.firms >= 2 ? 52 : 0)], ['sommer', 'More Sommer Than Sommer', f => (f.sign ? 51 : 0)], ['doors', 'Too Many Front Doors', f => (f.homes >= 3 ? 50 : 0)], ['loud', 'Somebody Turned It Up', f => (f.nights >= 2 ? 50 : 0)], ['walk', 'Walked It', f => (f.hoods >= 40 ? 49 : 0)], ['work', 'Employee Of Several Months', f => (f.shifts >= 25 ? 48 : 0)],
  ['print', 'Printed It Anyway', f => (f.stories >= 4 ? 47 : 0)], ['swan', 'Captain Of A Swan', f => (f.swan ? 46 : 0)], ['photo', 'Eleven Seconds', f => (f.photo ? 45 : 0)], ['park', 'Parked For Ever', f => (f.cars >= 3 ? 44 : 0)], ['ball', 'Shouted For The Ball', f => (f.matches >= 5 ? 43 : 0)], ['bank', 'Left It In The Bank', f => (f.all >= 2e6 ? 42 : 0)],
  ['stall', 'Nothing Under Two Euros', f => (f.sold >= 15 ? 41 : 0)], ['book', 'Read Until The Last Stop', f => (f.books ? 40 : 0)], ['friends', 'Somebody Came To The Platform', f => (f.friends >= 4 ? 39 : 0)], ['dog', 'The Person With The Dog', f => (f.dog ? 36 : 0)], ['cat', 'The Person The Cat Allowed', f => (f.cat ? 35 : 0)], ['late', 'Home At Five, Usually', f => (f.evenings >= 12 ? 34 : 0)],
  ['model', 'Model Tenant', f => (!f.police && !f.debt ? 12 : 0)], ['owed', 'Will Pay On Friday', f => (f.debt ? 11 : 0)], ['here', 'Was Here', () => 5], ['again', 'Was Also Here', () => 4],
];
/** The card at the end (ui/LifeCard.js). */
export const CARD = { go: 'Get on the train', stay: 'Stay in Berlin', warn: 'This life ends here. You cannot come back to it.', to: 'To {to}, one way', gone: 'The train is leaving' };
/** The telephone, app Me. */
export const PHONE = { row: ['Leaving Berlin', 'When this life has been long enough'], text: 'You can end this life and go on as somebody else, in the same flat. Frau Zielke sells the tickets, at the Hauptbahnhof, every day from 6:00 to 22:00.', goes: 'What the next one gets', stays: 'What stays behind', early: 'You have only just arrived. Frau Zielke does not sell tickets to people who still have the first one in their pocket.' };
