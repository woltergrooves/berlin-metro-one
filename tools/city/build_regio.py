"""Berlin Life — the regional trains RE1 and RE2 through Berlin (30 Dec 2026): python3 tools/city/build_regio.py <folder with the OSM relations as <id>.json>   (needs numpy, pyproj)
  … <folder> FEX   only that line, the others in regio.json stay as they are
Real tracks from OpenStreetMap (ODbL): https://api.openstreetmap.org/api/0.6/relation/<id>/full.json for the ids in LINES. Heights come from rails_0.bct, which CityRail.js draws.
out: public/assets/city/regio.json, the same shape as lines.json: [{ k 'r', r, c, to, x, z, h (tenths of a metre), s [[metres, name]], gap (seconds between trains, 600 when it is missing) }]. h = -1: in a tunnel (FEX: under Tiergarten, under the airport). The timetable is made in Timetable.js."""
import sys, json, gzip, struct
import numpy as np
from pyproj import Transformer
SRC = sys.argv[1]; OUT = 'public/assets/city'; T = Transformer.from_crs(4326, 25833, always_xy=True); RED = '#d0021b'
STOPS = {'Berlin-Wannsee': 'Wannsee', 'Berlin-Charlottenburg': 'Charlottenburg', 'Berlin Zoologischer Garten': 'Zoologischer Garten', 'Berlin Hauptbahnhof': 'Hauptbahnhof', 'Berlin Friedrichstraße': 'Friedrichstraße', 'Berlin Alexanderplatz': 'Alexanderplatz', 'Berlin Ostbahnhof': 'Ostbahnhof', 'Berlin Ostkreuz': 'Ostkreuz', 'Berlin-Spandau': 'Spandau', 'Berlin Potsdamer Platz': 'Potsdamer Platz', 'Berlin Südkreuz': 'Südkreuz', 'Flughafen BER': 'Flughafen BER', 'Berlin Hauptbahnhof (tief)': 'Hauptbahnhof'}
XY = {'Köpenick': (52.45867, 13.58140), 'Hauptbahnhof': (52.52508, 13.36940), 'Charlottenburg': (52.50470, 13.30330)}   # the regional platform at Köpenick opens in December 2027, here it is open already
LINES = [(187767, 'RE1', 'Köpenick', ['Wannsee', 'Zoologischer Garten', 'Hauptbahnhof', 'Friedrichstraße', 'Alexanderplatz', 'Ostbahnhof', 'Ostkreuz', 'Köpenick']), (188380, 'RE1', 'Wannsee', None), (2607467, 'RE2', 'Ostkreuz', ['Spandau', 'Charlottenburg', 'Zoologischer Garten', 'Hauptbahnhof', 'Friedrichstraße', 'Alexanderplatz', 'Ostbahnhof', 'Ostkreuz']), (156479, 'RE2', 'Spandau', None),
         (19972415, 'FEX', 'Flughafen BER', ['Hauptbahnhof', 'Potsdamer Platz', 'Südkreuz', 'Flughafen BER']), (11799594, 'FEX', 'Hauptbahnhof', None)]
ONLY = sys.argv[2:]; KEEP = [l for l in json.load(open(f'{OUT}/regio.json')) if l['r'] not in ONLY] if ONLY else []; LINES = [l for l in LINES if not ONLY or l[1] in ONLY]
city = lambda lon, lat: (lambda e, n: (e - 392000, 5820000 - n))(*T.transform(lon, lat))
b = open(f'{OUT}/rails_0.bct', 'rb').read(); b = gzip.decompress(b) if b[0] == 0x1f else b; n = struct.unpack('<I', b[:4])[0]; M = json.loads(b[4:4 + n])['s']; B = np.frombuffer(b[4 + n:], np.uint8)
u1 = lambda k: B[M[k][2]:M[k][2] + M[k][3]]
def d2(k):
    _, c, o, l = M[k]; h = l // 2; a = np.zeros((c, 2), int)
    for w in range(2): i = np.arange(c) + w * c; v = B[o + i].astype(int) | B[o + h + i].astype(int) << 8; a[:, w] = ((np.cumsum(v) + 32768) % 65536) - 32768
    return a
K, N, O, V, H = u1('k'), u1('n'), d2('o'), d2('v'), u1('h'); own = np.repeat(np.arange(len(K)), N); P = V / 40 + O[own]; ok = (K[own] & 3) != 3; P, HH = P[ok], H[ok] / 20
def height(p):
    d = np.hypot(*(P - p).T); i = np.where(d < 5)[0]
    if not len(i): i = np.where(d < 28)[0]
    if not len(i): return None
    w = 1 / (d[i] + .3) ** 2; return float((HH[i] * w).sum() / w.sum())
res = []; prev = None
for rid, ref, to, stops in LINES:
    d = json.load(open(f'{SRC}/{rid}.json'))['elements']; nodes = {e['id']: e for e in d if e['type'] == 'node'}; ways = {e['id']: e for e in d if e['type'] == 'way'}; rel = next(e for e in d if e['type'] == 'relation' and e['id'] == rid); ids = []
    stops = stops or prev[::-1]; prev = stops
    W = [ways[m['ref']]['nodes'] for m in rel['members'] if m['type'] == 'way' and m['role'] == '' and m['ref'] in ways and ways[m['ref']].get('tags', {}).get('railway') == 'rail']
    for i, w in enumerate(W):
        if not ids: w = w if i + 1 < len(W) and w[-1] in W[i + 1] else w[::-1]
        elif w[0] != ids[-1] and w[-1] == ids[-1]: w = w[::-1]
        elif w[0] != ids[-1]: a, e = (np.array(city(nodes[q]['lon'], nodes[q]['lat'])) for q in (w[0], w[-1])); l = np.array(city(nodes[ids[-1]]['lon'], nodes[ids[-1]]['lat'])); w = w if np.hypot(*(a - l)) <= np.hypot(*(e - l)) else w[::-1]
        ids += w[1:] if ids and w[0] == ids[-1] else w
    hid = {q for w in ways.values() if w.get('tags', {}).get('tunnel') in ('yes', 'covered') for q in w['nodes'][1:-1]} | {q for w in ways.values() if w.get('tags', {}).get('tunnel') in ('yes', 'covered') and len(w['nodes']) == 2 for q in w['nodes']}; tun = np.array([q in hid for q in ids], float)
    p = np.array([city(nodes[q]['lon'], nodes[q]['lat']) for q in ids]); at = {}
    for e in rel['members']:
        if e['type'] == 'node' and e['ref'] in nodes and nodes[e['ref']].get('tags', {}).get('name') in STOPS: q = nodes[e['ref']]; at[STOPS[q['tags']['name']]] = np.array(city(q['lon'], q['lat']))
    for k, (la, lo) in XY.items(): at.setdefault(k, np.array(city(lo, la)))
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    def along(q):
        a, v = p[:-1], np.diff(p, axis=0); f = np.clip(((q - a) * v).sum(1) / np.maximum((v ** 2).sum(1), 1e-9), 0, 1); d = np.hypot(*(a + v * f[:, None] - q).T); i = d.argmin(); return s[i] + f[i] * np.hypot(*v[i]), d[i]
    A = [along(at[k]) for k in stops]; print(ref, to, [(k, round(a), round(o)) for k, (a, o) in zip(stops, A)]); assert all(x[0] < y[0] for x, y in zip(A, A[1:])), 'stops in the wrong order'
    s0, s1 = A[0][0] - 130, A[-1][0] + 130; g = np.unique(np.r_[np.arange(s0, s1, 12), s1]); q = np.c_[np.interp(g, s, p[:, 0]), np.interp(g, s, p[:, 1])]; h = [height(v) for v in q]; miss = sum(v is None for v in h)
    i = np.array([k for k, v in enumerate(h) if v is not None]); h = np.interp(np.arange(len(h)), i, [h[k] for k in i]); k = np.ones(9) / 9; h = np.convolve(np.pad(h, 4, 'edge'), k, 'valid'); t = np.interp(g, s, tun) > .5 if ref == 'FEX' else np.zeros(len(g), bool)
    for n, v in ((14, True), (16, False)):   # one tunnel, not twenty: gaps of up to 170 m between points close, covers of less than 200 m do not count
        e = np.r_[0, np.where(np.diff(t.astype(int)))[0] + 1, len(t)]
        for a, b in zip(e[:-1], e[1:]):
            if t[a] != v and b - a < n and (v is False or 0 < a and b < len(t)) or t[a] != v and v and (a == 0 or b == len(t)) and b - a < n: t[a:b] = v
    r = np.round(np.c_[q * 10, h * 10]).astype(int); r[t, 2] = -10; dq = np.diff(r[:, :2], axis=0, prepend=[[0, 0]]); L = np.r_[0, np.cumsum(np.hypot(*np.diff(r[:, :2] / 10, axis=0).T))]; f = L[-1] / (s1 - s0)
    print('  km', round(L[-1] / 1000, 1), 'height', h.min().round(1), h.max().round(1), 'without a track of its own', miss, 'of', len(q), 'largest gap', np.hypot(*np.diff(q, axis=0).T).max().round(1))
    res.append(dict(k='r', r=ref, c=RED, to=to, x=dq[:, 0].tolist(), z=dq[:, 1].tolist(), h=r[:, 2].tolist(), s=[[round((a - s0) * f), k] for k, (a, _) in zip(stops, A)], **({'gap': 900} if ref == 'FEX' else {}))); print('  tunnel', [(int(L[a]), int(L[b])) for a, b in zip(np.where(np.diff(np.r_[0, t.astype(int)]) == 1)[0], np.where(np.diff(np.r_[t.astype(int), 0]) == -1)[0])])
json.dump(KEEP + res, open(f'{OUT}/regio.json', 'w'), separators=(',', ':'), ensure_ascii=False)
