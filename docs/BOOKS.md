# Books and the e-reader

Real books, whole, to read in the game. Plan: `claude/PLAN-boeken.md` in the project. Done: steps 1 to 4 (30 Dec 2026): the reader, twenty books, the library, street bookcases and a case at home. Step 5 (1 Jan 2027): your own EPUBs, see the end.

| What | Where |
|---|---|
| List of books, rights, words on the back | `src/data/books.js` |
| What you have, bookmark, letters and light (section `books`) | `src/state/Books.js`, the only one that writes it |
| The open book | `src/ui/Reader.js`, `Reader.open(id)`, `Reader.close()` |
| App Books on the telephone | `src/phone/BooksPage.js`, the same covers as in the library: `src/ui/covers.js` |
| The library: shelf ENGLISCH, card, lending, return flap at night | `src/districts/gesundbrunnen/english.js`, amounts `LIBRARY` in `economy.js` |
| 28 public bookcases that really stand there (© OpenStreetMap contributors) | `src/data/boxes.js`, `src/life/Library.js` |
| Your case at home, in every kind of home | `Bookcase` in `src/life/Library.js` |
| Text, one file per chapter | `public/assets/books/<id>/<n>.json`, made by `tools/books/build.py` |

- **An ordinary page over the picture**, never letters in 3D. The world goes on at full speed; only the picture is drawn less often (`game.calm`: 15 a second on a tablet, where you still see it at the edges, one a second on a telephone, where the page covers it).
- **A bookmark is a place in the text:** chapter, paragraph, character. Never a page number. The character is needed because one paragraph can fill several pages of a telephone. Only turning a page moves it; larger letters or turning the device look the place up again.
- **The line on top and the one below have a fixed height.** When they grow, all pages change.
- **The train.** The line on top says the next stop. Tap = choose where you get off; without a choice it follows the way in the app BVG. It turns yellow one stop before and says “Get off now” when you are there (`watchStop`). The ride itself knows nothing about it.
- **Quiet.** While you read nobody starts a scene (`regie.watch('quiet')`), notices of the telephone wait. Police, an inspector, a talk or a sheet closes the book; the bookmark is safe.
- **A new way to get a book:** `books.get(id, 'library', due)`, `books.give(id)`. A book with `from: 'phone'` is on every telephone. `due` is a day of your own (`clock.dayNumber`).
- **All books are in English** (wish of the player, 29 Dec 2026). A German writer only with an English translation that is free itself.

## Before a book comes in
1. The writer **and everybody who wrote along** dead for 70 years; free from 1 January after that. A translator is looked up apart.
2. The site runs on Vercel, an American firm: printed before 1931, or look up the American term.
3. Text from an old edition that somebody proofread. Take the words only: no notes, pictures, licence or name of the project; the source stands in `rights`.
4. Write it down in `rights`; it is shown in the app.

## The twenty (30 Dec 2026)
- `from` says where a book turns up: `phone` from the start, `small` in the street cases and the library, `lib` in the library, now and then in a case.
- Fontane's *Trials and Tribulations* was left out: when its translator died could not be proved. Fouqué's *Undine* took its place.
- Of Grimm two tales are left out because they are antisemitic (*The Good Bargain*, *The Jew Among Thorns*); `rights` says so.
- A borrowed book has to be back after 28 days of your own, four at a time. Late costs a little a day with a ceiling. You can keep it longer.
- What lies in a street case follows from place and week, so a friend finds the same.
- Texts are made again with `python3 -I tools/books/build.py <folder with the source files>`.

**After a change:** `node tools/books/check.mjs` (files, rights, saves, stops), before every push. After a change to the reader also `node tools/books/look.mjs <out>`: it reads the books of one chapter to the end, opens the others, and compares the bookmark: all on the iPhone, five on the other screens.

## Your own EPUBs (1 Jan 2027, roadmap B5)
`src/state/OwnBooks.js`: Books → "Add an EPUB from this device". The file is unpacked in the browser (own ZIP reader, `DecompressionStream`) and stays on this device, in IndexedDB `berlin-own-books`; it is never sent anywhere and is not part of a save. So on another device the book is missing and the bookmark waits. Refused: files with copy protection, more than 60 MB, no readable text. Only text: no pictures, no layout of the publisher. Check: `node tools/books/epub.mjs <folder>`.
