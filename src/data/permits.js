// Berlin Life — permits: two papers without which certain work is not allowed (roadmap 40, built in B5). What they do: life/Permits.js · what they cost: PERMITS in economy.js · which step asks for one: `paper` in data/careers.js
// Looked up on 24 Dec 2026: the instruction for work with food (§ 43 IfSG): Gesundheitsamt Mitte, Turmstraße 21, €30, about an hour, no medical examination (service.berlin.de 324295).
// Looked up on 1 Jan 2027: the examination under § 34a GewO: IHK Berlin, Fasanenstraße 85, €200, 120 minutes in writing and 15 minutes in talk, €100 for every part that you repeat (ihk.de/berlin).
// The questions: our own words, answers from the law that stands behind them. The real examination is in German and much longer. A real one is never learned from a game.
export const PLACES = {
  food: { door: [-4120, -870.26, -0.02], out: 0.4, name: 'Gesundheitsamt Mitte', sub: 'Belehrung · Lebensmittel', col: '#5a6470', sign: '#2f5f6a', ink: '#ffffff', title: 'Belehrung § 43 IfSG', board: ['Hände waschen', 'Krank = zu Hause', 'Dem Chef Bescheid sagen'], who: { kind: 'f_sweater', seed: 9701, name: 'Frau Lindqvist' }, crowd: 5 },
  door: { door: [-5492.04, 1324.85, 1.46], name: 'IHK Berlin', sub: 'Sachkundeprüfung', col: '#3a4650', sign: '#1f3f6f', ink: '#ffffff', title: 'Sachkunde § 34a', board: ['120 Minuten', 'Handys aus', 'Viel Glück'], who: { kind: 'm_suit', seed: 9702, name: 'Herr Kasischke' }, crowd: 7 },
};
export const PAPER = {
  food: { n: 'Red card', de: 'Rote Karte', icon: '🟥', ask: '“From today you touch the food. For that you need the red card, I did not invent it. Health office, Turmstraße, an hour, thirty euros. Until then, everything as always.”', has: '“And the red card?” You hold it up. “Good. Then that is that.”' },
  door: { n: 'Examination § 34a', de: 'Sachkundenachweis § 34a', icon: '🛡️', ask: '“You see people. That is the hard part, and you can do it. But at the door I need the paper, thirty-four a. Chamber of commerce, Fasanenstraße. They ask you what you may not do. It is a lot.”', has: '“Thirty-four a,” somebody reads, and gives you the paper back with two hands. “Now I may be afraid of you.” A smile, very short.' },
};
// ── The red card. Nobody fails: whoever does not know it hears it once more ──
export const FOOD = {
  hello: '“Good morning. This is not an examination and nobody is going to look down your throat. I tell you something, you nod, you sign, you get a paper.” She has said it four thousand times and still means it.', pay: '“Thirty euros. Card only, we are an office.”',
  film: 'A film from 1998 begins. A man in a white hat sneezes on a potato salad. The whole room breathes in. “Wait for it,” whispers somebody. He does it again.',
  Q: [
    ['“You wake up and your stomach is doing something terrible. You are on at eleven. What do you do?”', ['Ring up and stay at home', 'Wear a mask', 'Only do the salads'], '“With diarrhoea and vomiting you do not go near other people’s food. Not even near the salads. Above all not near the salads.”'],
    ['“You have cut your finger, and it looks angry: red, wet, warm. The kitchen is full.”', ['Tell the boss, no open food', 'A plaster, and on', 'Lick it, it is clean'], '“An infected wound belongs to a doctor and not over an open pot. You tell your boss, and your boss finds something else for you.”'],
    ['“And who has to hear about it when you are ill?”', ['My boss, at once', 'Nobody, it is private', 'The guests'], '“The boss, at once. Not what you do in your free time, only that. And every two years the boss has to tell you all of this again.”'],
  ],
  done: '“Here. It used to be a red card, now it is a white piece of paper, and everybody still calls it red. Do not lose it. Everybody loses it.”', again: '“You have one already. The rest you hear from your boss, every two years.”',
};
// ── § 34a: six of these, four have to be right ──
export const DOOR = {
  hello: '“Name, paper, pencil, and the telephone goes into the box.” Herr Kasischke looks like a man who has heard every excuse, and collects the good ones.', pay: '“Two hundred euros. For that you get a chair for two hours, and afterwards a conversation.”', resit: '“Once more? A hundred this time. The questions are different. The law is not.”', tired: '“Not today. One sits this once a day, and even that is too much for most.”',
  Q: [
    ['Somebody has broken a window in front of you and wants to run. You are not the police. May you hold them?', ['Yes, until the police are here', 'Only with a licence', 'Never'], 'Whoever is caught in the act and wants to run may be held by anybody, until the police come. A guard has no more rights there than a baker.'],
    ['Somebody has hit you. Now they turn round and go. You hit back.', ['That is no longer self-defence', 'That is self-defence', 'Allowed at the door'], 'Self-defence is against an attack that is happening. When it is over, it is over. What comes after that is called bodily harm.'],
    ['You want to look into a bag at the entrance. The guest says no.', ['Then I do not look, but may refuse entry', 'I look all the same', 'I take the bag away'], 'Nobody has to show you a bag. But nobody has to be let in either.'],
    ['“Not him,” says a colleague, “people from there make trouble.”', ['Origin is no reason to refuse anybody', 'The house decides, always', 'Only allowed at weekends'], 'The house decides who comes in. But not by origin or colour of skin: that is discrimination, and courts have made clubs pay for it.'],
    ['A guest leaves an identity card with you, as a deposit for a key.', ['You may not ask for that', 'Good idea', 'Only a copy of it'], 'An identity card may not be taken as a deposit. A shoe, if need be.'],
    ['Somebody is lying on the pavement in front of the club. Not a guest of yours.', ['Help and ring 112', 'It is outside, not my job', 'Wait for the boss'], 'Whoever can help and does not commits an offence. The pavement does not belong to the club, but the person on it is one.'],
    ['A newspaper rings: was the famous actor there last night, and with whom?', ['I say nothing', 'Only yes or no', 'For fifty euros'], 'What you see at work stays there. That holds for the newspaper, the ex and your own mother.'],
    ['You stand at the door of a club. What has to be visible on you?', ['A name or a number', 'A weapon', 'Nothing'], 'At the entrance of a discotheque guards wear a badge with a name or a number. People should be able to say who it was.'],
    ['How much force may you use to put somebody out who will not go?', ['As little as is enough', 'As much as I want', 'None, ever'], 'The house may send somebody away. But always the mildest means that works. The mildest means is nearly always a sentence.'],
    ['The police are there and tell you to step back. You know the case better.', ['I step back and tell them what I saw', 'I finish it first', 'It is my door'], 'When the police are there, the police decide. You are a witness then. A good one, if you have looked.'],
  ],
  talk: ['The second part is a conversation. Three people behind a table, a jug of water. “It is four in the morning,” says the one in the middle. “A man is crying and wants to go in, because his girlfriend is in there. What do you do?”', [['I go two steps aside with him and listen', 1], ['He does not get in, that is the end of it', 0], ['I ask her if she wants to come out', 1]]],
  passed: '“Passed,” says Herr Kasischke. It sounds as if he was returning a coat. “You now know what you may not do. That is more than most people can say of themselves.”', failed: '“Not today.” He pushes the box with the telephones over to you. “The man in the third row is here for the fifth time. He has become very polite.”', again: '“You have it already. It does not expire. You do, a little, every night.”',
};
