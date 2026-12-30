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
# id: chapters [title, ebook, words just before the text, words just after it]                                           one piece taken out of a larger book
# id: { n ebook, a, z the line where the text begins (kept) and the line where it ends, head the line of a new chapter (a group = its title), next the title stands below it, play }   a whole book
BOOKS = {
    'twain-german-chicago': [['', 61522, '_THE GERMAN CHICAGO_\n', '_A PETITION TO THE QUEEN OF ENGLAND_']],
    'twain-awful-german': [['', 119, 'APPENDIX D.\n\nThe Awful German Language', 'APPENDIX E.']],
    'jerome-bummel': {'n': 2183, 'a': r'^CHAPTER I$', 'head': r'^CHAPTER [IVX]+$'},
    'arnim-christine': {'n': 12683, 'a': r'^CHRISTINE$', 'head': r'^ *_?([A-Z][^.]{4,60}, 1914)_?\.?$'},
    'buchan-greenmantle': {'n': 559, 'a': r'^CHAPTER I\.$', 'head': r'^CHAPTER [IVX]+\.$', 'next': 1},
    'topham-kaisers-court': {'n': 51290, 'a': r'^CHAPTER I$', 'head': r'^CHAPTER [IVX]+$', 'next': 1},
    'norton-around-berlin': {'n': 21654, 'a': r'^I\.$', 'head': r'^[IVX]+\.$', 'next': 1},
    'lessing-minna': {'n': 2663, 'a': r'^ACT I\.$', 'head': r'^(ACT [IV]+)\.$', 'play': 1},
    'fouque-undine': {'n': 3714, 'a': r'^CHAPTER I\.$', 'head': r'^CHAPTER [IVX]+\.$', 'next': 1},
    'kleist-kohlhaas': [['', 32046, 'MICHAEL KOHLHAAS,[1]', 'On one point the translator of this tale']],
    'hoffmann-sandman': [['', 32046, '\nTHE SANDMAN.\n', 'J. O.\n']],
    'chamisso-schlemihl': {'n': 21943, 'a': r'^CHAPTER I\.$', 'head': r'^CHAPTER [IVX]+\.$'},
    'grimm-tales': {'n': 5314, 'a': r'^1 The Frog-King, or Iron Henry$', 'z': r'^Children’s Legends$', 'head': r'^\d+ ([A-Z].*)$', 'skip': r'^(The Good Bargain|The Jew Among Thorns)$'},   # two tales that live on hatred of Jews stay out; data/books.js says so
    'muhlbach-merchant': {'n': 12016, 'a': r'^BOOK I\.$', 'head': r'^CHAPTER [IVX]+\.$', 'next': 1},
    'muhlbach-sanssouci': {'n': 4205, 'a': r'^BOOK I\.$', 'head': r'^CHAPTER [IVX]+\.$', 'next': 1},
    'ebers-story': {'n': 5599, 'a': r'^CHAPTER I\. GLANCING', 'head': r'^CHAPTER [IVX]+\. (.*)$'},
    'hauptmann-rats': {'n': 9972, 'a': r'^THE RATS$', 'z': r'^THE END$', 'head': r'^((?:THE )?[A-Z]+ ACT)$', 'play': 2},
    'hauptmann-beaver': {'n': 9971, 'a': r'^THE BEAVER COAT$', 'z': r'^THE CONFLAGRATION$', 'head': r'^((?:THE )?[A-Z]+ ACT)$', 'play': 2},
    'sidgwick-home-life': {'n': 28432, 'a': r'^CHAPTER I$', 'head': r'^CHAPTER [IVXL]+$', 'next': 1},
    'sudermann-song': {'n': 34791, 'a': r'^PART I$', 'head': r'^CHAPTER [IVXL]+$'},
}
SMALL = {'a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with', 'upon', 'which', 'into', 'as', 'von', 'vor', 'der'}


def text(ebook, cache):
    f = cache / f'{ebook}.txt'
    if not f.exists():
        time.sleep(3)
        f.write_bytes(urllib.request.urlopen(urllib.request.Request(f'https://www.gutenberg.org/cache/epub/{ebook}/pg{ebook}.txt', headers={'User-Agent': UA}), timeout=60).read())
    t = f.read_text('utf-8-sig').replace('\r', '')
    return re.split(r'\*\*\* ?END OF TH|End of (?:the )?Project Gutenberg', t)[0]


def clean(t, play=0):
    """Paragraphs without markup: the reader needs plain text. Stage directions keep round brackets, footnotes and pictures go."""
    t = re.sub(r'\[(?:Illustration|Footnote|Transcriber|Note)[^\]]*\]', '', t).replace('_', '')
    t = re.sub(r'\[(?:\d+|[A-Z*])\]', '', t).replace("''", '"').replace('[oe]', 'oe').replace('[OE]', 'Oe').replace('&c.', 'etc.')
    t = re.sub(r'(?m)^[ \t]*(?:[*·.\-–—] *){3,}$', '', t).replace('*', '').replace('~', '').replace('=', '')
    t = t.replace('[', '(').replace(']', ')').replace('{', '(').replace('}', ')').replace('|', ' ').replace('<', '').replace('>', '')
    if play == 1:   # every speaker on a line of his own
        t = re.sub(r'(?m)^( *(?:[A-Z][A-Z\'’. ]{2,}|SCENE [IVXL]+\.).*)$', r'\n\1', t)
    P = [re.sub(r'\s+', ' ', p).strip() for p in re.split(r'\n\s*\n', t)]
    P = [p for p in P if p and re.search(r'\w', p)]
    if play == 2:   # the name stands above what he says
        Q, who = [], ''
        for p in P:
            if re.fullmatch(r"[A-Z][A-Z .'’,]{1,40}", p) and not p.startswith('THE '):
                who = p.rstrip('.')
                continue
            Q.append(f'{who}: {p}' if who else p)
            who = ''
        P = Q
    for p in P:
        if re.search(r"[{}<>\[\]|*~]|Project Gutenberg|&\w+;", p):
            sys.exit('markup left over: ' + str(re.findall(r'.{0,40}(?:[{}<>\[\]|*~]|Project Gutenberg|&\w+;).{0,40}', p)))
    return P


def chapter(ebook, start, end, cache):
    """One piece of an ebook, between two titles."""
    t = text(ebook, cache)
    if t.count(start) != 1:
        sys.exit(f'{start!r} is there {t.count(start)} times')
    t = t[t.index(start) + len(start):]
    P = clean(t[:t.index(end)])
    if re.match(r'BY [A-Z. ]+$', P[0]):   # Oxenford's tales: the name of the writer stands above
        P = P[1:]
    return P


def parts(t, P, most=60000):
    """A tale without chapters is cut into pieces that open quickly, always between two paragraphs."""
    size = sum(map(len, P)); n = max(1, round(size / most)) if not t and size > most * 1.2 else 1
    out, k = [[]], 0
    for p in P:
        if k >= size / n * len(out) and len(out) < n:
            out.append([])
        out[-1].append(p)
        k += len(p)
    return [(t, q) for q in out]


def nice(t):
    """A title in capitals becomes one in small letters."""
    t = re.sub(r'\s+', ' ', re.sub(r'\[\w+\]', '', t).replace('_', '')).strip().rstrip('.')
    if t.upper() != t:
        return t
    w = t.lower().replace('.--', ', ').replace('--', ', ').split(' ')
    return ' '.join(q.upper() if i and re.fullmatch('[ivx]+', q) else q if i and q in SMALL else re.sub(r'(^|[-“"(]|--)(\w)', lambda m: m[1] + m[2].upper(), q) for i, q in enumerate(w))


def whole(o, cache):
    """A whole book → [[title, paragraphs]]."""
    L = text(o['n'], cache).split('\n')
    a = [i for i, l in enumerate(L) if re.search(o['a'], l)]
    if not a:
        sys.exit(f'no beginning: {o["a"]}')
    L = L[a[-1] if o.get('last') else a[0]:]
    if 'z' in o:
        L = L[:next(i for i, l in enumerate(L) if i and re.search(o['z'], l))]
    H = [i for i, l in enumerate(L) if re.search(o['head'], l)]
    out = []
    for k, i in enumerate(H):
        body, m = L[i + 1:H[k + 1] if k + 1 < len(H) else len(L)], re.search(o['head'], L[i])
        t = m[1] if m.groups() else ''
        if m.groups() and body and body[0].strip():   # a title of two lines
            while body and body[0].strip():
                t += ' ' + body.pop(0).strip()
        if o.get('next'):
            while body and not body[0].strip():
                body.pop(0)
            while body and body[0].strip():
                t += ' ' + body.pop(0).strip()
        P = clean('\n'.join(body), o.get('play', 0))
        while P and re.fullmatch(r'[A-Z][^.]{3,50},|(?:BOOK|PART) [IVX]+\.?|THE END\.?|FINIS\.?', P[-1]):
            P.pop()
        if not re.search(o.get('skip', '^$x'), t.strip()):
            out.append([nice(t), P])
    return out


cache = pathlib.Path(sys.argv[1])
cache.mkdir(parents=True, exist_ok=True)
all_ = {}
for id in sys.argv[2:] or BOOKS:
    to = ROOT / 'public/assets/books' / id
    to.mkdir(parents=True, exist_ok=True)
    n = []
    B = BOOKS[id]
    for old in to.glob('*.json'):
        old.unlink()
    for i, (t, P) in enumerate(whole(B, cache) if isinstance(B, dict) else [q for t, *where in B for q in parts(t, chapter(*where, cache))]):
        (to / f'{i}.json').write_text(json.dumps({'t': t, 'p': P}, ensure_ascii=False, separators=(',', ':')), 'utf-8')
        n.append([t, sum(len(p.encode('utf-16-le')) // 2 for p in P)])
        if not P or len(t) > 110:
            print('  look at', id, i, len(P), t[:140])
    print(id, len(n), 'chapters', sum(q[1] for q in n))
    all_[id] = n
(cache / 'chapters.json').write_text(json.dumps(all_, ensure_ascii=False), 'utf-8')
