#!/usr/bin/env python3
"""Berlin Life — real books for the game (claude/PLAN-boeken.md): fetch the text once, clean it, one small file per chapter.

    python3 -I tools/books/build.py <cache folder> [id ...]

Writes public/assets/books/<id>/<chapter>.json = {"t": title of the chapter, "p": [paragraphs]} and prints the numbers for src/data/books.js.
Source: Project Gutenberg. Only the words of the old printed edition are taken over: every mention of the project and its licence stays out, as its rules ask.
Check the rights BEFORE adding a book, see docs/BOOKS.md.
"""
import json, pathlib, re, sys, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
UA = 'BerlinLife-books/1.0 (hobby project; github.com/woltergrooves/berlin-metro-one)'
# id: chapters [title, ebook, words just before the text, words just after it]
BOOKS = {
    'twain-german-chicago': [['', 61522, '_THE GERMAN CHICAGO_\n', '_A PETITION TO THE QUEEN OF ENGLAND_']],
}


def chapter(ebook, start, end, cache):
    """One piece of an ebook, between two titles. Italics are dropped: the reader needs plain text."""
    f = cache / f'{ebook}.txt'
    if not f.exists():
        time.sleep(3)
        f.write_bytes(urllib.request.urlopen(urllib.request.Request(f'https://www.gutenberg.org/cache/epub/{ebook}/pg{ebook}.txt', headers={'User-Agent': UA}), timeout=60).read())
    t = f.read_text('utf-8-sig').replace('\r', '')
    if t.count(start) != 1:
        sys.exit(f'{start!r} is there {t.count(start)} times')
    t = t[t.index(start) + len(start):]
    t = t[:t.index(end)]
    t = re.sub(r'\[Illustration[^\]]*\]', '', t).replace('_', '')
    P = [re.sub(r'\s+', ' ', p).strip() for p in re.split(r'\n\s*\n', t)]
    P = [p for p in P if p]
    for p in P:
        if re.search(r"[{}<>\[\]|*~]|Gutenberg", p):
            sys.exit(f'markup left over: {p[:120]}')
    return P


cache = pathlib.Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)
for id in sys.argv[2:] or BOOKS:
    to = ROOT / 'public/assets/books' / id
    to.mkdir(parents=True, exist_ok=True)
    n = []
    for i, (t, *where) in enumerate(BOOKS[id]):
        P = chapter(*where, cache)
        (to / f'{i}.json').write_text(json.dumps({'t': t, 'p': P}, ensure_ascii=False, separators=(',', ':')), 'utf-8')
        n.append([t, sum(map(len, P))])
        print(id, i, len(P), 'paragraphs')
    print('chapters:', json.dumps(n, ensure_ascii=False))
