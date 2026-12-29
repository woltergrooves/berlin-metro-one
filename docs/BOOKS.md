# Books and the e-reader

Real books, whole, to read in the game. Plan: `claude/PLAN-boeken.md` in the project. Done: step 1 (29 Dec 2026), the reader, one book, the app Books. Still to come: library and street boxes, your own shelf, the other books with English per paragraph, your own EPUBs.

| What | Where |
|---|---|
| List of books, rights, words on the back | `src/data/books.js` |
| What you have, bookmark, letters and light (section `books`) | `src/state/Books.js`, the only one that writes it |
| The open book | `src/ui/Reader.js`, `Reader.open(id)`, `Reader.close()` |
| App Books on the telephone | `src/phone/BooksPage.js`, covers in `ART` |
| Text, one file per chapter | `public/assets/books/<id>/<n>.json`, made by `tools/books/build.py` |

- **An ordinary page over the picture**, never letters in 3D. The world goes on at full speed; only the picture is drawn less often (`game.calm`: 15 a second on a tablet, where you still see it at the edges, one a second on a telephone, where the page covers it).
- **A bookmark is a place in the text:** chapter, paragraph, character. Never a page number. The character is needed because one paragraph of Kafka fills five pages of a telephone. Only turning a page moves it; larger letters or turning the device look the place up again.
- **The line on top and the one below have a fixed height.** When they grow, all pages change.
- **The train.** The line on top says the next stop. Tap = choose where you get off; without a choice it follows the way in the app BVG. It turns yellow one stop before and says “Get off now” when you are there (`watchStop`). The ride itself knows nothing about it.
- **Quiet.** While you read nobody starts a scene (`regie.watch('quiet')`), notices of the telephone wait. Police, an inspector, a talk or a sheet closes the book; the bookmark is safe.
- **A new way to get a book:** `books.get(id, 'library', due)`, `books.give(id)`. A book with `from: 'phone'` is on every telephone. `due` is a day of your own (`clock.dayNumber`).
- **English per paragraph (step 4)** goes into the same file as `en`, one for every paragraph. The middle of the page is free for that tap: now it turns over like the right side.

## Before a book comes in
1. The writer **and everybody who wrote along** dead for 70 years; free from 1 January after that. A translator is looked up apart.
2. The site runs on Vercel, an American firm: printed before 1931, or look up the American term.
3. Text from an old edition that somebody proofread. Take the words only: no notes, pictures or names of the site. Wikisource refuses more than a request every few seconds: the tool waits, leave it like that.
4. Write it down in `rights`; it is shown in the app.

**After a change:** `node tools/books/check.mjs` (files, rights, saves, stops), before every push. After a change to the reader also `node tools/books/look.mjs <out>`: it reads every book to the end on five screens and compares the bookmark.
