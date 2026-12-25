#!/usr/bin/env python3
"""Berlin Life - tools/museum/smb: paintings from the online collection of the Staatliche Museen zu Berlin (search.smb.museum).
  python3 tools/museum/smb.py find "Vermeer Perlenhalsband"     search: id, title, maker, date, museum, licence and size of the best hits
  python3 tools/museum/smb.py show obj-863178                   everything about one work, with what the museum writes about it (German: facts only, never copy sentences)
  python3 tools/museum/smb.py build gg|ang                      tools/museum/<gg|ang>.json -> public/assets/art/<id>.webp and <id>_s.webp, src/museum/<gg|ang>.works.js
A work only gets in when its picture is marked "Public Domain Mark 1.0" and its maker died at least 70 years ago. The answers are kept in ~/.cache/smb, so nothing is asked twice."""
import datetime, html, json, os, re, subprocess, sys, time, urllib.parse
B = 'https://search.smb.museum'; HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE)); C = os.path.expanduser('~/.cache/smb'); os.makedirs(C, exist_ok=True)
FREE = 'Public Domain Mark 1.0'

def get(url, name):
    p = os.path.join(C, name)
    if not os.path.exists(p) or not os.path.getsize(p):
        time.sleep(0.7); r = subprocess.run(['curl', '-sfL', '-m', '90', '--retry', '2', '-o', p + '.part', url])
        if r.returncode: raise SystemExit(f'not found: {url}')
        os.replace(p + '.part', p)
    return p

def data(p):
    m = re.search(r'id="__NUXT_DATA__"[^>]*>(.*?)</script>', open(p, encoding='utf8').read(), re.S)
    if not m: os.remove(p); raise SystemExit('the page has no data, try again')
    d = json.loads(m.group(1)); memo = {}
    def at(i):
        if not isinstance(i, int) or i < 0: return None
        if i in memo: return memo[i]
        v = d[i]
        if isinstance(v, dict): memo[i] = o = {}; o.update({k: at(x) for k, x in v.items()}); return o
        if isinstance(v, list):
            if v and isinstance(v[0], str): return at(v[1]) if len(v) > 1 and isinstance(v[1], int) else None
            memo[i] = o = []; o.extend(at(x) for x in v); return o
        return v
    return at(0)

def walk(o, f, seen=None):
    seen = seen if seen is not None else set()
    if id(o) in seen: return
    if isinstance(o, dict):
        seen.add(id(o)); f(o)
        for x in o.values(): walk(x, f, seen)
    elif isinstance(o, list):
        seen.add(id(o))
        for x in o: walk(x, f, seen)

def work(i):
    out = []; walk(data(get(f'{B}/object/{i}', i + '.html')), lambda o: out.append(o) if o.get('id') == i and 'images' in o else None)
    if not out: raise SystemExit(f'{i}: no such work')
    return out[0]

plain = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t or ''))).strip()
line = lambda L: ' | '.join(x.get('nameLine', '') for x in L or [])
def size(w):
    """Width and height in cm of the picture itself: the museum writes height x width."""
    t = line(w.get('dimensions')); m = re.search(r'(?:Bildma|Gesamtma|H.he x Breite)[^:]*:\s*([\d.,]+)\s*x\s*([\d.,]+)\s*cm', t) or re.search(r'([\d.,]+)\s*x\s*([\d.,]+)\s*(?:x[^c]*)?cm', t)
    return [float(x.replace('.', '').replace(',', '.')) if ',' in x else float(x) for x in (m.group(2), m.group(1))] if m else None
def died(w):
    y = [int(b) for a in w.get('actors') or [] if 'Maler' in str(a.get('role')) or 'Ausf' in a.get('nameLine', '') for b in re.findall(r'(\d{4})\s*\)', a['nameLine'])]; return max(y) if y else None
def about(w, long=False):
    print(w['id'], '|', w['title'], '|', line(w['actors']), '|', line(w['dating']), '|', w['org_unit'], '| no.', w['ident']); print('   ', line(w['dimensions']), '|', w.get('material_desc'), '| pictures:', [(k, m['license'], m.get('xl_path_width'), m.get('xl_path_height')) for k, m in enumerate(w.get('images') or [])])
    if long:
        print('    came:', w.get('acq_note')); me = {k: v for k, v in w.items() if k not in ('additionalItems', 'images')}; print('    keys:', ' '.join(me))
        walk(me, lambda o: [print('   ', k + ':', plain(v)[:3500]) for k, v in o.items() if isinstance(v, str) and len(v) > 120])

def find(q):
    L = []; walk(data(get(f'{B}/?q=' + urllib.parse.quote_plus(q), 'q_' + re.sub(r'\W+', '_', q) + '.html')), lambda o: L.append(o) if str(o.get('id', '')).startswith('obj-') and 'kuenstler' in o else None)
    for o in L[:8]: print(o['id'], '|', o.get('titel'), '|', o.get('kuenstler'), '|', o.get('datierungLabel'), '|', o.get('sammlung'), '|', o.get('objekttyp'))
    if not L: print('nothing')

def photo(p):
    """The photo with its colours as a browser shows them (many carry a profile of their own)."""
    import cv2, io, numpy as np
    from PIL import Image, ImageCms
    Image.MAX_IMAGE_PIXELS = None; m = Image.open(p); icc = m.info.get('icc_profile'); m.draft('RGB', (3200, 3200)); m = m.convert('RGB') if m.mode != 'CMYK' else m
    if icc: m = ImageCms.profileToProfile(m, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
    return cv2.cvtColor(np.asarray(m.convert('RGB')), cv2.COLOR_RGB2BGR)

def build(which):
    import cv2
    src = json.load(open(os.path.join(HERE, which + '.json'), encoding='utf8')); out = []; art = os.path.join(REPO, 'public/assets/art'); os.makedirs(art, exist_ok=True); bad = 0; year = datetime.date.today().year
    for q in src['works']:
        w = work(q['id']); im = (w.get('images') or [None])[q.get('picture', 0)] if w.get('images') else None; d = q.get('died') or died(w); s = q.get('cm') or size(w)
        why = 'no picture' if not im else f"licence {im['license']}" if im['license'] != FREE else 'no year of death: add "died"' if not d and not q.get('old') else f'maker died {d}' if d and d > year - 71 else 'no size: add "cm": [width, height]' if not s else None
        if why: print('NOT IN', q['id'], w['title'], '-', why); bad += 1; continue
        a = photo(get(B + '/media' + im['master_path'], q['id'] + '_' + im['filename'].split('.')[-2][-20:] + '.' + im['file_format'])); h, b = a.shape[:2]
        x0, y0, x1, y1 = q.get('crop') or [0, 0, 1, 1]; a = a[int(y0 * h):int(y1 * h), int(x0 * b):int(x1 * b)]; h, b = a.shape[:2]; r = (b / h) / (s[0] / s[1])
        if not 0.93 < r < 1.07: print(f"LOOK  {q['id']} {w['title']}: picture {b}x{h} is {r:.2f} times as wide as {s[0]} x {s[1]} cm (frame in the photo, or size turned round?)")
        if q.get('mask'):   # a panel with an arch or a gable: what lies outside the painted wood becomes the gilt of its frame
            import numpy as np
            z = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(z, [np.int32([[x * b, y * h] for x, y in q['mask']])], 255, cv2.LINE_AA); z = cv2.merge([z] * 3) / np.float32(255); a = np.uint8(a * z + np.float32([62, 112, 158]) * (1 - z))
        for name, m, k in (('', 1600, 82), ('_s', 320, 76)):
            f = min(1, m / max(h, b)); p = os.path.join(art, q['id'][4:] + name + '.webp'); cv2.imwrite(p, cv2.resize(a, (round(b * f), round(h * f)), interpolation=cv2.INTER_AREA) if f < 1 else a, [cv2.IMWRITE_WEBP_QUALITY, k])
        out.append({'id': q['id'][4:], **{k: q[k] for k in ('n', 'by', 'year', 'room', 'wall', 'line', 'more', 'look', 'frame', 'bare') if k in q}, 'cm': [round(s[1] * b / h, 1), s[1]], 'no': w['ident']})
    js = ''.join('  ' + json.dumps(o, ensure_ascii=False) + ',\n' for o in out)
    open(os.path.join(REPO, 'src/museum', which + '.works.js'), 'w', encoding='utf8').write(f'// Berlin Life — museum/{which}.works: made by tools/museum/smb.py from tools/museum/{which}.json, change it there. cm = width, height. Pictures: Staatliche Museen zu Berlin, {src["museum"]}, Public Domain Mark 1.0.\nexport const WORKS = [\n{js}];\n')
    print(len(out), 'works,', bad, 'left out,', sum(os.path.getsize(os.path.join(art, f)) for f in os.listdir(art)) // 1024, 'KB in public/assets/art')

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2: raise SystemExit(__doc__)
    {'find': find, 'show': lambda i: about(work(i), True), 'build': build}[a[0]](' '.join(a[1:]))
