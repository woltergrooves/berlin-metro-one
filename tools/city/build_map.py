#!/usr/bin/env python3
"""Berlin Life — the city map, drawn from the finished tiles, so that it is exactly the city you walk in.
  python3 build_map.py <data folder> <tiles from build_tiles.py> <out>
  out/m/a<i>_<j>.webp   1 m per pixel, one per km²            out/m/b<i>_<j>.webp   4 m per pixel, 4 × 4 km
  out/m/r<i>_<j>.webp   where you can walk, 4 m per pixel, 4 × 4 km (0 no · 80 yard or grass · 160 path · 240 street)
  out/map0.webp   the whole city, 16 m per pixel      out/map.json, map_names.json   districts, parks, water · street names"""
import sys, os, json, gzip, struct, pickle, collections, numpy as np, cv2
from multiprocessing import Pool
D, T, O = sys.argv[1:4]; os.makedirs(f'{O}/m', exist_ok=True); cv2.setNumThreads(1)
KM = sorted({(int(a) // 2, int(b) // 2) for f in os.listdir(T) if f.endswith('.bct') for a, b in [f[:-4].split('_')]})
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (5, 3, 1))   # BGR
LAND, ROAD, WALK, HOUSE, WATER, GREEN, PATH = map(rgb, ('#ece8de', '#ffffff', '#f7f5ef', '#d3ccbe', '#9fcaec', '#c5deb0', '#f3ead3'))
MAIN, FAST, WOOD, RAIL, EDGE = map(rgb, ('#ffe08a', '#f7b977', '#abcf97', '#8d9298', '#b9b0a0'))
PAL = np.array([LAND, ROAD, WALK, HOUSE, WATER, GREEN, PATH], 'u1')
def nav(i, j):
    f = f'{T}/{i}_{j}.bct'
    if not os.path.exists(f): return None
    d = gzip.open(f).read(); n, = struct.unpack_from('<I', d); m = json.loads(d[4:4 + n]); _, _, o, l = m['s']['nav']; return np.frombuffer(d, 'u1', l, 4 + n + o).reshape(500, 500)
def shard(ki, kj): f = f'{D}/osmc/{ki // 2}_{kj // 2}.pkl'; return pickle.load(open(f, 'rb')) if os.path.exists(f) else {}
def lines(img, L, v, w): cv2.polylines(img, [np.round(p * 16).astype(int) for p in L], False, v, w, cv2.LINE_AA, 4)
def job(k):
    ki, kj = k; out = f'{O}/m/a{ki}_{kj}.webp'; N = np.zeros((1000, 1000), 'u1'); void = np.ones((1000, 1000), bool); org = np.array([ki * 1000., kj * 1000.])
    for a in (0, 1):
        for b in (0, 1):
            n = nav(ki * 2 + a, kj * 2 + b)
            if n is not None: N[b * 500:b * 500 + 500, a * 500:a * 500 + 500] = n; void[b * 500:b * 500 + 500, a * 500:a * 500 + 500] = False
    S = shard(ki, kj); im = PAL[N]; near = lambda L: [p - org for p in L if (p.max(0) > org - 60).all() and (p.min(0) < org + 1060).all()]
    wood = np.zeros((1000, 1000), 'u1')
    for g, lu, *_ in S.get('areas', []):
        if lu in ('wood', 'forest'):
            for o, hs in g:
                cv2.fillPoly(wood, [np.round(o - org).astype(int)], 1)
                for h in hs: cv2.fillPoly(wood, [np.round(h - org).astype(int)], 0)
    im[(wood > 0) & ((N == 0) | (N == 5))] = WOOD
    R = collections.defaultdict(list)
    for p, t, *_ in S.get('roads', []):
        if t.get('tunnel') in ('yes', 'building_passage'): continue
        R[t['highway'].replace('_link', '')].append(p)
    for hw, col, w in (('tertiary', None, 0), ('secondary', MAIN, 26), ('primary', MAIN, 34), ('trunk', FAST, 34), ('motorway', FAST, 34)):
        if col is None: continue
        L = near(R.get(hw, []))
        if not L: continue
        m = np.zeros((1000, 1000), 'u1'); lines(m, L, 255, w); im[(m > 100) & (N == 1)] = col
        if hw in ('motorway', 'trunk'): lines(im, L, col, 9)
    h = (N == 3).astype('u1'); e = h - cv2.erode(h, np.ones((3, 3), 'u1')); im[e > 0] = EDGE
    tr = near([p for p, t, *_ in S.get('rails', []) if t.get('railway') in ('rail', 'light_rail', 'subway') and t.get('tunnel') != 'yes' and int((t.get('layer') or '0').split(';')[0].split('.')[0] or 0) >= 0]); lines(im, tr, RAIL, 2)
    tm = near([p for p, t, *_ in S.get('rails', []) if t.get('railway') == 'tram']); lines(im, tm, rgb('#d9a3a0'), 1)
    im[void] = LAND; im = cv2.GaussianBlur(im, (3, 3), .55); cv2.imwrite(out, im, [cv2.IMWRITE_WEBP_QUALITY, 72])
    # walking
    c = np.array([1, 3, 3, 0, 0, 1, 2], 'u1')[N]; c[void] = 0; f = np.zeros((1000, 1000), 'u1'); L = near(R.get('motorway', []))
    if L: lines(f, L, 255, 22); c[(f > 100) & (N == 1)] = 0
    c = c.reshape(250, 4, 250, 4).transpose(0, 2, 1, 3).reshape(250, 250, 16); s = np.sort(c, 2); w = s[..., 12]   # a quarter of the cell is enough
    return k, cv2.resize(im, (250, 250), interpolation=cv2.INTER_AREA), w * 80, os.path.getsize(out)
if __name__ == '__main__':
    B, W, size = {}, {}, 0
    with Pool(2) as p:
        for q, ((i, j), im, w, s) in enumerate(p.imap_unordered(job, KM, 4)):
            k = (i // 4, j // 4); y, x = (j % 4) * 250, (i % 4) * 250; size += s
            B.setdefault(k, np.full((1000, 1000, 3), LAND, 'u1'))[y:y + 250, x:x + 250] = im; W.setdefault(k, np.zeros((1000, 1000), 'u1'))[y:y + 250, x:x + 250] = w
            if q % 100 == 0: print(q, len(KM), size // 1000000, flush=True)
    for k, im in B.items(): cv2.imwrite(f'{O}/m/b{k[0]}_{k[1]}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 80]); cv2.imwrite(f'{O}/m/r{k[0]}_{k[1]}.webp', cv2.cvtColor(W[k], cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_WEBP_QUALITY, 101])
    i0, i1, j0, j1 = min(k[0] for k in B), max(k[0] for k in B) + 1, min(k[1] for k in B), max(k[1] for k in B) + 1; A = np.full(((j1 - j0) * 250, (i1 - i0) * 250, 3), LAND, 'u1')
    for (i, j), im in B.items(): A[(j - j0) * 250:(j - j0 + 1) * 250, (i - i0) * 250:(i - i0 + 1) * 250] = cv2.resize(im, (250, 250), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{O}/map0.webp', A, [cv2.IMWRITE_WEBP_QUALITY, 82])
    # names: one label per street and square of 700 m, on its longest straight piece
    RANK = dict(primary=0, trunk=0, secondary=0, tertiary=1, residential=2, unclassified=2, living_street=2, pedestrian=2); best = {}; ways = set(); parks = {}
    for f in os.listdir(f'{D}/osmc'):
        if not f[0] in '-0123456789': continue
        S = pickle.load(open(f'{D}/osmc/{f}', 'rb'))
        for p, t, wid, *_ in S.get('roads', []):
            if wid in ways or 'name' not in t or t['highway'] not in RANK or len(p) < 2: continue
            ways.add(wid); L = np.hypot(*np.diff(p, axis=0).T); q = int(L.argmax()); m = (p[q] + p[q + 1]) / 2; key = (t['name'], int(m[0] // 700), int(m[1] // 700)); d = p[q + 1] - p[q]
            if key not in best or L[q] > best[key][0]: best[key] = (float(L[q]), m, float(np.arctan2(d[1], d[0])), RANK[t['highway']], float(L.sum()))
        for g, lu, name in ((x[0], x[1], x[2] if len(x) > 2 else None) for x in S.get('areas', [])):
            if not name or lu not in ('park', 'water', 'forest', 'wood', 'cemetery', 'garden'): continue
            o = max((o for o, _ in g), key=cv2.contourArea); a = float(cv2.contourArea(o))
            if a > (15000 if lu != 'garden' else 30000): M = cv2.moments(o); parks[name, lu] = (M['m10'] / M['m00'], M['m01'] / M['m00'], a)
    rows = sorted(((r, round(float(m[0])), round(float(m[1])), round(a, 2), n[0]) for n, (l, m, a, r, tot) in best.items() if tot > 40), key=lambda x: x[0]); names = sorted({r[4] for r in rows}); ix = {n: i for i, n in enumerate(names)}
    import osmium
    P = []
    class H(osmium.SimpleHandler):
        def node(s, n):
            if n.tags.get('place') in ('suburb', 'borough', 'quarter', 'neighbourhood', 'town') and 'name' in n.tags: P.append((n.location.lon, n.location.lat, n.tags['place'], n.tags['name']))
    AMS = os.path.exists(f'{D}/years.npz'); H().apply_file(f'{D}/' + ('Amsterdam.osm.pbf' if AMS else 'berlin.osm.pbf'))   # Amsterdam: build_ams.py
    from pyproj import Transformer
    tr = Transformer.from_crs(4326, 28992 if AMS else 25833, always_xy=True); hood = []
    for lon, lat, k, n in P:
        x, y = tr.transform(lon, lat); x -= 182000 if AMS else 392000; z = (488000 if AMS else 5820000) - y
        if (int(x // 1000), int(z // 1000)) in set(KM): hood.append([round(x), round(z), dict(borough=0, town=0, suburb=0, quarter=1, neighbourhood=2)[k], n])
    json.dump(dict(names=names, s=[[r, x, z, a, ix[n]] for r, x, z, a, n in rows]), open(f'{O}/map_names.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    json.dump(dict(o=[i0 * 4000, j0 * 4000], w=A.shape[1], h=A.shape[0], a=[f'{i}_{j}' for i, j in KM], b=sorted(f'{i}_{j}' for i, j in B), d=sorted(hood, key=lambda q: q[2]),
        p=[[round(x), round(z), 1 if lu == 'water' else 0, round(a / 1e4), n] for (n, lu), (x, z, a) in sorted(parks.items(), key=lambda q: -q[1][2])]), open(f'{O}/map.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    print('done', size / 1e6, len(rows), len(hood), len(parks), A.shape)
