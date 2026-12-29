// Berlin Life — data/books: the real books you can read in the game (docs/BOOKS.md). The text is not here: public/assets/books/<id>/<chapter>.json, made by tools/books/build.py.
//   Everything is in English (wish of the player, 29 Dec 2026: a German book is of no use to him).
//   from       'phone' = on every telephone from the beginning. Otherwise somebody has to give, lend or sell it: books.get(id, from, due) in state/Books.js
//   chapters   [title, number of characters], in order; tools/books/check.mjs compares them with the files
//   rights     looked up for every single book BEFORE it came in: who, dead since when, printed when, taken from where
export const BOOKS = [
  {
    id: 'twain-german-chicago', title: 'The German Chicago', author: 'Mark Twain', life: '1835–1910', year: 1892, lang: 'en', from: 'phone', art: 'street', cover: ['#8fb0a6', '#3f6560', '#12211f'],
    where: 'Berlin, winter 1891/92',
    say: 'Mark Twain spent a winter in Berlin and hardly recognised the place: a city newer than Chicago, streets as straight as a ray of light, house numbers made by a madman, and a police force that wins by politeness.',
    chapters: [['', 28941]],
    rights: { free: 'Mark Twain died in 1910: free in the EU since 1981. First printed in 1892: free in the USA.', text: 'From The £1,000,000 Bank-Note and Other New Stories, The Musson Book Company, Toronto. Italics left out', source: 'Project Gutenberg, ebook 61522', url: 'https://www.gutenberg.org/ebooks/61522' },
  },
];
export const book = id => BOOKS.find(b => b.id === id) || null;
