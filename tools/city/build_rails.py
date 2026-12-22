#!/usr/bin/env python3
"""Berlin Life — stations, tracks and lines for the open city (OpenStreetMap, ODbL; entrances also Geoportal Berlin).
  python3 build_rails.py <data folder> <out folder>
out: stations.json (places with their lines and street entrances) · rails.bct (all tracks above ground with heights) · lines.json (routes of U/S-Bahn, tram and bus with stops)."""
import sys, json, pickle, math, heapq, re, unicodedata, collections, glob, numpy as np, shapely
A = sys.argv[1:3]; sys.argv = ['x', A[0], A[1]]; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_tiles import Tile, rail_y
from pyproj import Transformer
D, OUT = A; T = Transformer.from_crs(4326, 25833, always_xy=True); XY = lambda la, lo: (lambda e, n: np.array([e - 392000, 5820000 - n]))(*T.transform(lo, la))
norm = lambda s: re.sub(r'[^a-z0-9]+', '', ''.join(c for c in unicodedata.normalize('NFD', (s or '').lower().replace('ß', 'ss').replace('straße', 'strasse')) if not unicodedata.combining(c))).replace('strasse', 'str')
bare = lambda s: norm(re.sub(r'^(S\+U|U\+S|S|U)[ -]+(Bahnhof )?', '', s or '').split('(')[0])
ENT = pickle.load(open(f'{D}/osmc/entrances.pkl', 'rb')); RAIL = pickle.load(open(f'{D}/osmc/rails.pkl', 'rb')); ROUTES = pickle.load(open(f'{D}/osmc/routes.pkl', 'rb'))
roads, stops = {}, {}
for f in glob.glob(f'{D}/osmc/*_*.pkl'):
    o = pickle.load(open(f, 'rb'))
    for p, t, w, ids in o.get('roads', []): roads[w] = (p, t, ids)
    for p, t in o.get('stops', []): stops[(round(float(p[0])), round(float(p[1])))] = (p, t)
print('roads', len(roads), 'stops', len(stops))
# ── Places: game stations that belong together ──
S = json.load(open(f'{D}/st_raw.json')); osmst = [(p, t) for p, t, _ in ENT if t.get('railway') in ('station', 'halt') and t.get('name')]
for s in S:
    if s.get('lat'): s['p'] = XY(s['lat'], s['lon'])
    else:
        c = [(0 if t.get('station') == 'subway' or 'subway' in t else 1, p) for p, t in osmst if bare(t['name']) == bare(s['name'])]
        if not c: c = [(2, q['p']) for q in S if q is not s and 'p' in q and bare(q['name']) == bare(s['name'])]
        if not c: print('no place for', s['line'], s['name']); continue
        s['p'] = np.array(min(c, key=lambda x: x[0])[1], float)
P = []
for s in S:
    if 'p' not in s or s.get('shared'): continue
    for q in P:
        if np.hypot(*(q['p'] - s['p'])) < (380 if bare(q['n']) == bare(s['name']) else 130): q['s'].append(s); break
    else: P.append(dict(n=s['name'], p=s['p'], s=[s]))
steps = {}
for w, (p, t, ids) in roads.items():
    if t['highway'] in ('steps', 'footway'):
        for a, b in ((0, -1), (-1, 0)): steps.setdefault(ids[a], []).append((p[a], p[1 if a == 0 else -2], p[b], t))
zb = np.load(f'{D}/flat/bm_zugangsbauwerk.npz'); Z = []
import cv2
for k in range(len(zb['feat']) - 1):
    q = zb['xy'][zb['ring'][zb['feat'][k]]:zb['ring'][zb['feat'][k] + 1]]; (c, (w, h), a) = cv2.minAreaRect(q); u = np.array([math.cos(math.radians(a)), math.sin(math.radians(a))]); 
    if h > w: w, h, u = h, w, np.array([-u[1], u[0]])
    Z.append((np.array(c), u, w, h))
used = 0
for p, t, nid in ENT:
    if t.get('railway') not in ('subway_entrance', 'train_station_entrance') or t.get('entrance') == 'no': continue
    best = min(P, key=lambda q: min(np.hypot(*(p - s['p'])) for s in q['s']) - (60 if bare(q['n']) in bare(t.get('name', '')) and t.get('name') else 0)); d = min(np.hypot(*(p - s['p'])) for s in best['s'])
    if d > 420: continue
    dr = None; down = None
    for a, b, e, st in steps.get(nid, []):
        if st['highway'] == 'steps' or st.get('tunnel') or st.get('layer', '').startswith('-') or st.get('indoor'): v = b - a; dr = v / (np.hypot(*v) + 1e-9); down = True if (st.get('layer', '').startswith('-') or st.get('tunnel') or st.get('level', '').startswith('-') or st.get('indoor') == 'yes') else down
    z = min(Z, key=lambda z: np.hypot(*(z[0] - p))); wid = 2.6
    if np.hypot(*(z[0] - p)) < z[2] / 2 + 3 and z[2] < 26: u = z[1]; dr = u if (z[0] - p) @ u > 0 else -u; down = True if down is None else down; wid = float(min(5.5, max(1.9, z[3])))
    kinds = {s.get('kind') for s in best['s']}; k = 0 if (down or (dr is not None and 'tunnel' in kinds or kinds <= {'tunnel', None})) and t['railway'] == 'subway_entrance' else 1
    if dr is None:
        v = best['s'][0]['p'] - p; dr = v / (np.hypot(*v) + 1e-9)
    if any(np.hypot(e[0] - p[0], e[1] - p[1]) < 3 for e in best.setdefault('e', [])): continue
    best['e'].append([round(float(p[0]), 1), round(float(p[1]), 1), round(math.atan2(dr[1], dr[0]), 2), k, t.get('ref', ''), round(wid, 1)]); used += 1
out = []
for q in P:
    e = q.get('e', [])
    for s in q['s']:
        if s.get('ex') and not any(np.hypot(*(XY(s['ex']['lat'], s['ex']['lon']) - x[:2])) < 40 for x in e): x = XY(s['ex']['lat'], s['ex']['lon']); v = s['p'] - x; e.append([round(float(x[0]), 1), round(float(x[1]), 1), round(math.atan2(v[1], v[0]), 2), 1, '', 2.6])
    if not e: x = q['p']; e.append([round(float(x[0]), 1), round(float(x[1]), 1), 0, 0 if q['s'][0].get('kind') in ('tunnel', None) else 1, '', 2.6])
    out.append(dict(n=q['n'], x=round(float(q['p'][0]), 1), z=round(float(q['p'][1]), 1), l=[[s['line'], s['i'], round(float(s['p'][0]), 1), round(float(s['p'][1]), 1)] for s in q['s']], e=e))
json.dump(out, open(f'{OUT}/stations.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('places', len(out), 'entrances', used, 'without', sum(1 for q in P if not q.get('e')))
# ── Heights: 5.6 m on bridges and viaducts, 5 m on embankments, ramps of 3 % in between ──
H = collections.defaultdict(float); nb = collections.defaultdict(list); pos = {}; W = []
for p, t, w, ids in RAIL:
    if t['railway'] == 'tram' and not (t.get('bridge')) : pass
    y = rail_y(t)
    if y is None or len(ids) != len(p): continue
    tram = t['railway'] == 'tram'; W.append((p, t, w, ids, y, tram)); h = 0 if tram else (5.6 if y == 1 else 5.0 if y == 2 else 0)
    if t.get('layer') in ('2', '3', '4') and not tram and y == 1: h = 5.6 + (int(t['layer']) - 1) * (5.4 if t['railway'] == 'subway' and t.get('layer') != '2' else 0)
    for i, n in enumerate(ids):
        pos[n] = p[i]; H[n] = max(H[n], h)
        if i: d = float(np.hypot(*(p[i] - p[i - 1]))); nb[n].append((ids[i - 1], d)); nb[ids[i - 1]].append((n, d))
Q = [(-h, n) for n, h in H.items() if h > 0]; heapq.heapify(Q)
while Q:
    h, n = heapq.heappop(Q); h = -h
    if h < H[n] - 1e-6: continue
    for m, d in nb[n]:
        g = h - d * .032
        if g > H[m] + .05: H[m] = g; heapq.heappush(Q, (-g, m))
t = Tile(0, 0); t.i, t.j = 'rails', 0; t.cx = t.cz = 0; K, N, O, V, HH = [], [], [], [], []; km = 0
for p, tg, w, ids, y, tram in W:
    if tram and y != 1: continue                                       # tram rails lie in the street (tiles)
    h = np.array([H[n] for n in ids]); s = shapely.simplify(shapely.LineString(np.c_[p, h * 1.0]), .06); c = np.asarray(shapely.simplify(shapely.LineString(p), .06).coords)
    idx = [int(np.argmin(np.hypot(*(p - q).T))) for q in c]; hh = h[idx]
    # keep the height profile of long straight ways
    keep = sorted(set(idx) | {i for i in range(len(p)) if abs(np.interp(i, idx, hh) - h[i]) > .15}); q, hh = p[keep], h[keep]
    for a in range(0, len(q) - 1, 200):
        z, zh = q[a:a + 201], hh[a:a + 201]; m = np.round(z.mean(0)); 
        if len(z) < 2 or np.abs(z - m).max() > 800:
            if len(z) < 2: continue
            n_ = int(np.ceil(np.ptp(z, 0).max() / 1200)) + 1; 
        K.append({'subway': 0, 'light_rail': 1, 'rail': 2, 'tram': 3}[tg['railway']] | y << 2 | (16 if tg.get('service') in ('yard', 'siding', 'spur') else 0)); N.append(len(z)); O.append(m); V.append(np.clip(np.round((z - m) * 40), -32760, 32760).astype(int)); HH += list(np.round(zh * 20).astype(int))
t.u8('k', K); t.u8('n', N); t.d2('o', np.array(O).astype(int), 2); t.d2('v', np.concatenate(V), 2); t.u8('h', np.clip(HH, 0, 255)); print('rails', t.write() // 1024, 'KB', len(K))
# ── Lines ──
RW = {w: (p, t, ids) for p, t, w, ids in RAIL}; best = {}
WANT = {'subway', 'light_rail', 'tram', 'bus'}
def chain(ways, src):
    pts, hs, last = [], [], None; miss = 0
    for w in ways:
        x = src.get(w) or RW.get(w) or roads.get(w)
        if x is None: miss += 1; continue
        p, tg, ids = x; hid = 1 if (rail_y(tg) is None if 'railway' in tg else tg.get('tunnel') == 'yes') else 0
        if last is not None and ids[-1] == last: p, ids = p[::-1], ids[::-1]
        elif last is None or ids[0] != last:
            if last is not None and pts and np.hypot(*(p[-1] - pts[-1])) < np.hypot(*(p[0] - pts[-1])): p, ids = p[::-1], ids[::-1]
        for i in range(len(p)):
            if pts and np.hypot(*(p[i] - pts[-1])) < .4: continue
            pts.append(np.asarray(p[i], float)); hs.append(-1 if hid else H.get(ids[i], 0.0) if 'railway' in tg and tg['railway'] != 'tram' else 0.0)
        last = ids[-1]
    return np.array(pts), np.array(hs), miss
STOP = [(p, t) for p, t in stops.values()]; SP = np.array([p for p, _ in STOP]); ST = [t for _, t in STOP]; PP = np.array([[s['p'][0], s['p'][1]] for s in S if 'p' in s]); PN = [s['name'] for s in S if 'p' in s]
L = []
for kind, ref, name, col, rid, ways, to in ROUTES:
    if kind not in WANT or not ref: continue
    if kind == 'bus' and not re.fullmatch(r'M\d+|X\d+|100|200|300|TXL|245|240|140|147|165|194|248|166|171|181|184|187|142|120|123|125|104|106|110|109|249|248|265|277|246', ref): continue
    if kind in ('subway', 'light_rail') and not re.fullmatch(r'U[1-9]|S\d+', ref): continue
    pts, hs, miss = chain(ways, RW if kind != 'bus' else roads)
    if len(pts) < 10 or miss > len(ways) * (.3 if kind in ('tram', 'bus') else .75): continue
    gap = np.hypot(*np.diff(pts, axis=0).T); 
    if kind in ('tram', 'bus') and gap.max() > 400: continue
    for i in np.where(gap > 150)[0]: hs[i] = hs[i + 1] = -1
    ln = gap.sum(); L.append((kind, ref, name, col, pts, hs, ln, to))
by = collections.defaultdict(list); [by[(l[0], l[1])].append(l) for l in L]; res = []
for (kind, ref), v in by.items():
    v.sort(key=lambda l: -l[6]); a = v[0]; pick = [a]; ea = np.r_[a[4][0], a[4][-1]]
    if kind in ('tram', 'bus'):                                       # the other direction
        for b in v[1:]:
            if np.hypot(*(b[4][0] - a[4][-1])) < 400: pick.append(b); break
    for l in pick:
        p, h = l[4], l[5]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; g = shapely.LineString(p); src, nm = (PP, PN) if kind in ('subway', 'light_rail') else (SP, [t.get('name', '') for t in ST]); lim = 90 if kind in ('subway', 'light_rail') else 14
        near = np.where(shapely.distance(g, shapely.points(src)) < lim)[0]; sl = sorted((float(shapely.line_locate_point(g, shapely.Point(src[i]))), nm[i]) for i in near); so = []
        for x, n in sl:
            if so and (x - so[-1][0] < (260 if lim > 50 else 90)): continue
            if kind not in ('subway', 'light_rail'):                    # stop on the right-hand side of the road only
                pass
            so.append((x, n))
        c = np.asarray(shapely.simplify(g, .35).coords); idx = np.searchsorted(s, [shapely.line_locate_point(g, shapely.Point(q)) for q in c]).clip(0, len(s) - 1); keep = sorted(set(idx) | {i for i in range(1, len(h) - 1) if (h[i] < 0) != (h[i - 1] < 0) or abs(h[i] - np.interp(s[i], s[idx], h[idx])) > .3}); q = np.round(p[keep] * 10).astype(int); hh = np.round(h[keep] * 10).astype(int); hh[h[keep] < 0] = -1
        dq = np.diff(q, axis=0, prepend=[[0, 0]]); res.append(dict(k=kind[0] if kind != 'subway' else 'u', r=ref, c=l[3] or '', to=l[7] or '', x=dq[:, 0].tolist(), z=dq[:, 1].tolist(), h=(hh.tolist() if (hh != 0).any() else 0), s=[[round(x), n] for x, n in so]))
res.sort(key=lambda r: (r['k'], r['r'])); json.dump(res, open(f'{OUT}/lines.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('lines', len(res), collections.Counter(r['k'] for r in res), os.path.getsize(f'{OUT}/lines.json') // 1024, 'KB'); print([r['r'] for r in res if r['k'] in 'ul'], [r['r'] for r in res if r['k'] == 't'][:12])
