#!/usr/bin/env python3
"""Berlin Life — real books for the game (claude/PLAN-boeken.md): fetch the text once, clean it, one small file per chapter.

    python3 -I tools/books/build.py <cache folder> [id ...]

Writes public/assets/books/<id>/<chapter>.json = {"t": title of the chapter, "p": [paragraphs]} and prints the numbers for src/data/books.js.
An English text goes next to it later as "en": [the same number of paragraphs].
Source: German Wikisource, pages that were proofread twice (quality 4). Slowly: more than one request in a few seconds is refused.
Only the words of the old printed edition are taken over, nothing of the site. Check the rights BEFORE adding a book, see docs/BOOKS.md.
"""
import html, json, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
UA = 'BerlinLife-books/1.0 (hobby project; github.com/woltergrooves/berlin-metro-one)'
# id: chapters [title, [pages on Wikisource in order]]
BOOKS = {
    'kafka-kleine-frau': [['', [f'Seite:De Kafka Hungerkünstler {i}.png' for i in range(15, 31)]]],
}


def raw(title, cache):
    f = cache / (re.sub(r'\W+', '_', title) + '.txt')
    if f.exists():
        return f.read_text('utf-8')
    url = 'https://de.wikisource.org/w/index.php?' + urllib.parse.urlencode({'title': title, 'action': 'raw'})
    for wait in (12, 60, 120, 240):
        time.sleep(wait)
        try:
            text = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=40).read().decode('utf-8')
            break
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
    else:
        sys.exit(f'{title}: refused, try again later')
    f.write_text(text, 'utf-8')
    return text


def page(title, cache):
    t = raw(title, cache)
    if 'level="4"' not in t:
        sys.exit(f'{title}: not proofread twice')
    t = re.sub(r'<noinclude>.*?</noinclude>', '', t, flags=re.S)
    return re.sub(r'\{\{Center\|[^{}]*\}\}', '', t)   # the title stands in src/data/books.js


def chapter(pages, cache):
    out = ''
    for title in pages:
        t = page(title, cache)
        if out and not re.match(r'\s*\n\s*\n', t):   # goes on in the middle of a paragraph; a word broken over two pages has to be looked at
            if out.rstrip().endswith('-'):
                sys.exit(f'{title}: a word is broken over the page')
            t = ' ' + t.lstrip()
        out = out.rstrip() + t if out else t
    P = [html.unescape(re.sub(r'\s+', ' ', p)).strip() for p in re.split(r'\n\s*\n', out)]
    P = [p for p in P if p]
    for p in P:
        if re.search(r"[{}<>\[\]|]|''|&\w+;", p):
            sys.exit(f'markup left over: {p[:120]}')
    return P


cache = pathlib.Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)
for id in sys.argv[2:] or BOOKS:
    to = ROOT / 'public/assets/books' / id
    to.mkdir(parents=True, exist_ok=True)
    n = []
    for i, (t, pages) in enumerate(BOOKS[id]):
        P = chapter(pages, cache)
        (to / f'{i}.json').write_text(json.dumps({'t': t, 'p': P}, ensure_ascii=False, separators=(',', ':')), 'utf-8')
        n.append([t, sum(map(len, P))])
        print(id, i, len(P), 'paragraphs')
    print('chapters:', json.dumps(n, ensure_ascii=False))
