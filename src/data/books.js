// Berlin Life — data/books: the real books you can read in the game (docs/BOOKS.md). The text is not here: public/assets/books/<id>/<chapter>.json, made by tools/books/build.py.
//   from       'phone' = on every telephone from the beginning. Otherwise somebody has to give, lend or sell it: books.get(id, from, due) in state/Books.js
//   chapters   [title, number of characters], in order; tools/books/check.mjs compares them with the files
//   rights     looked up for every single book BEFORE it came in: who, dead since when, printed when, taken from where
export const BOOKS = [
  {
    id: 'kafka-kleine-frau', title: 'Eine kleine Frau', author: 'Franz Kafka', life: '1883–1924', year: 1924, lang: 'de', from: 'phone', art: 'frau', cover: ['#c9b27a', '#8f7a48', '#2b2417'],
    where: 'Berlin-Steglitz, winter 1923/24',
    say: 'He hardly knows her and has never done her any harm, and still everything about him annoys her. Kafka wrote it in his last winter, which he spent in Berlin. The little woman was most likely his landlady in Miquelstraße, who kept putting up the rent.',
    chapters: [['', 17238]],
    rights: { free: 'Franz Kafka died in 1924: free in the EU since 1995. First printed in 1924: free in the USA since 2020.', text: 'Ein Hungerkünstler. Vier Geschichten. Verlag Die Schmiede, Berlin 1924, pages 15 to 30', source: 'German Wikisource, proofread twice', url: 'https://de.wikisource.org/wiki/Eine_kleine_Frau' },
  },
];
export const book = id => BOOKS.find(b => b.id === id) || null;
