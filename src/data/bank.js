// Berlin Life — data/bank: what people write when money arrives, and what they ask for (state/Bank.js, app Havelkrone).
/** Your transfer has arrived: by size, then by day. */
export const THANKS = {
  penny: ['One cent. I have framed it.', 'It has arrived. The bank woke me up for this.', 'With this I buy the letter C.'],
  some: ['Thank you! That was not necessary. It was very nice.', 'It is there. Now I owe you a coffee, or you owe me a visit.', 'Money from you! My phone made a sound I did not know.', 'Thank you. I have told nobody, only everybody.'],
  lot: ['So much? Are you all right? Thank you. Are you all right?', 'I have looked three times. Thank you. I will do something sensible with it, probably.'],
  back: ['That is too much. I have sent it back. Buy yourself something with a warranty.', 'No. I like you, and that is why it is on its way back to you.'],
  debt: ['Received. We are even. That is my favourite word.', 'All of it! I had already written it off as a gift.'], part: ['Thank you. The rest when it is there.', 'Half a debt is half a friendship. Joke. Thank you.'],
};
/** You ask for money. */
export const LEND = { yes: ['It is on its way. Give it back when you can, not when you must.', 'Sent. Eat something with it that is not a biscuit.'], no: ['I would, but I am standing in the same rain.', 'Ask me again when we know each other a little better.'], open: ['First the old one, then the new one. That is what my grandmother said about shoes.'] };
/** They ask you: [who, cents, what for, when you pay, when you say no] */
export const ASKS = [
  ['lea', 650, 'Pizza. You had the bigger half', 'Thank you. I had the better half.', 'Fine. Next time I count the slices.'], ['lea', 1200, 'Your ticket for the play with the chair', 'The chair says thank you.', 'The chair is disappointed. I am not. A little.'],
  ['miro', 380, 'The crisps from Tuesday. From the front', 'Good. The matter is closed. The crisps were open.', 'I am writing it on the wall. The wall has room.'], ['miro', 500, 'Collection for a new fridge. It has a name already', 'It will think of you when it hums.', 'The fridge has heard that.'],
  ['deniz', 800, 'Two flat tyres, one of them was yours', 'Rolling again. Thank you!', 'Okay. Then I am keeping your pump.'], ['deniz', 450, 'Ayran for the whole shift', 'The whole shift says cheers.', 'Then you get the one without salt.'],
  ['torben', 900, 'Half of a drill that we never use', 'Your half is the one with the handle.', 'Then I will make holes on my own.'], ['lotte', 700, 'Cake for the neighbours, second attempt', 'The second one stayed up. Thank you.', 'You may still have a piece. A thin one.'],
  ['minh', 600, 'Flowers for Frau Nguyen, everybody gives something', 'She has put them next to the ticking parcel.', 'All right. I am writing your name on the card anyway.'], ['yusuf', 1000, 'The football pitch on Sunday, your part', 'You are in goal.', 'Then we play with ten. You were in goal anyway.'],
];
export const WHY = ['For everything', 'For the coffee', 'You know why', 'No reason'];
export const GOALS = [['A car', 45000], ['A holiday', 60000], ['A flat of my own', 1500000], ['For a rainy day', 20000]];
