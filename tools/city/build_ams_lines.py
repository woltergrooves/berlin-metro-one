#!/usr/bin/env python3
"""Berlin Life — trams and metro of Amsterdam (GVB) and the trains of the NS between Schiphol and Centraal and around (roadmap 32).
  python3 build_ams_lines.py <data> <out>
in: gt.pkl (four ordinary days of January 2027 out of the Dutch GTFS file of OVapi) and osmc/routes.pkl, rails.pkl (OpenStreetMap, ODbL; osm_extract.py).
out: ams_lines.json, ams_timetable.json (the same form as lines.json and timetable.json: build_timetable.py) and ams_rails.json (railways that lie higher than the street, form of rails_1.json)."""
import sys, json, pickle, re, math, collections, heapq, numpy as np, shapely
D, OUT = sys.argv[1:3]; from pyproj import Transformer
T = Transformer.from_crs(4326, 28992, always_xy=True)
def XY(lon, lat): e, n = T.transform(lon, lat); return np.array([e - 182000, 488000 - n])
trips, stops, SV = pickle.load(open(f'{D}/gt.pkl', 'rb')); SV = {k: set(v) for k, v in SV.items()}; SXY = {i: XY(float(s[2]), float(s[1])) for i, s in stops.items()}
RAIL = pickle.load(open(f'{D}/osmc/rails.pkl', 'rb')); ROUTES = pickle.load(open(f'{D}/osmc/routes.pkl', 'rb')); B = [-72400, -2300, -55700, 9300]   # what the tiles cover
# ── Heights: 5 m for every railway that is not in a tunnel (in Amsterdam they all lie on banks and bridges), trams 0, ramps of 3 % towards the tunnels ──
def tun(t): return t.get('tunnel') in ('yes', 'covered', 'building_passage') and t.get('covered') != 'yes' or t.get('layer', '0').startswith('-') and t.get('tunnel') is not None
RW = {}; H = {}; nb = collections.defaultdict(list); low = set()
for p, t, w, ids in RAIL:
    if t['railway'] not in ('rail', 'subway', 'tram', 'light_rail') or len(ids) != len(p): continue
    RW[w] = (np.asarray(p, float), t, list(ids))
    if t['railway'] == 'tram': continue
    for i, n in enumerate(ids):
        if tun(t): low.add(n)
        H.setdefault(n, 5.0)
        if i: d = float(np.hypot(*(p[i] - p[i - 1]))); nb[n].append((ids[i - 1], d)); nb[ids[i - 1]].append((n, d))
Q = [(0., n) for n in low]; [H.__setitem__(n, 0.) for n in low]; heapq.heapify(Q)
while Q:
    h, n = heapq.heappop(Q)
    if h > H[n] + 1e-6: continue
    for m, d in nb[n]:
        g = h + d * .03
        if g < H.get(m, 5) - .05: H[m] = g; heapq.heappush(Q, (g, m))
def chain(ways):
    pts, hs, last, miss = [], [], None, 0
    for w in ways:
        x = RW.get(w)
        if x is None: miss += 1; continue
        p, t, ids = x; hid = t['railway'] != 'tram' and tun(t)
        if last is not None and ids[-1] == last or pts and ids[0] != last and np.hypot(*(p[-1] - pts[-1])) < np.hypot(*(p[0] - pts[-1])): p, ids = p[::-1], ids[::-1]
        elif last is None:
            k = ways.index(w); nx = next((RW[v][2] for v in ways[k + 1:] if v in RW), None)
            if nx and ids[0] in (nx[0], nx[-1]): p, ids = p[::-1], ids[::-1]
        for c, n in zip(p, ids):
            if pts and np.hypot(*(c - pts[-1])) < .4: continue
            pts.append(c); hs.append(-1. if hid else 0. if t['railway'] == 'tram' else H.get(n, 5.))
        last = ids[-1]
    return np.array(pts), np.array(hs), miss
KIND = {'tram': 't', 'subway': 'l', 'train': 'r'}; lines = []
for kind, ref, name, col, rid, ways, to in ROUTES:
    if kind not in KIND: continue
    p, h, miss = chain(ways)
    if len(p) < 8: continue
    inb = np.where((p[:, 0] > B[0]) & (p[:, 0] < B[2]) & (p[:, 1] > B[1]) & (p[:, 1] < B[3]))[0]
    if len(inb) < 8: continue
    p, h = p[inb[0]:inb[-1] + 1], h[inb[0]:inb[-1] + 1]; g = np.hypot(*np.diff(p, axis=0).T)
    if g.max() > 900: 
        cut = np.where(g > 900)[0]; e = np.r_[-1, cut, len(p) - 1]; k = int(np.argmax(np.diff(e))); p, h = p[e[k] + 1:e[k + 1] + 1], h[e[k] + 1:e[k + 1] + 1]
        if len(p) < 8: continue
    for i in np.where(np.hypot(*np.diff(p, axis=0).T) > 150)[0]:
        if KIND[kind] != 't' and (h[i] < 0 or h[i + 1] < 0): h[i] = h[i + 1] = -1
    q, w = [p[0]], [h[0]]
    for i in range(1, len(p)):
        n = max(1, int(np.hypot(*(p[i] - p[i - 1])) // 60))
        for j in range(1, n + 1): q.append(p[i - 1] + (p[i] - p[i - 1]) * j / n); w.append(h[i] if h[i] < 0 or h[i - 1] < 0 else h[i - 1] + (h[i] - h[i - 1]) * j / n)
    lines.append([KIND[kind], ref or '', col or '', to or '', np.array(q), np.array(w)])
print('routes', collections.Counter(l[0] for l in lines))
geo = []
for l in lines: p = l[4]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; m = np.arange(0, s[-1], 10.); geo.append((s, np.c_[np.interp(m, s, p[:, 0]), np.interp(m, s, p[:, 1])], m))
def places(gi, ids, lim):
    s, q, m = geo[gi]; out, last = [], -15.
    for i in ids:
        d = np.hypot(*(q - SXY[i]).T); ok = np.where((d < lim) & (m > last + 15))[0]
        if not len(ok): out.append(None); continue
        e = f = ok[0]
        while f + 1 < len(m) and d[f + 1] < lim: f += 1
        j = e + int(np.argmin(d[e:f + 1])); out.append(float(m[j])); last = m[j]
    return out
BAN = ('Amsterdam, ', ); clean = lambda s: re.sub(r'^(Amsterdam|Diemen|Amstelveen|Duivendrecht|Badhoevedorp|Schiphol), ', '', s).strip()
res = [dict(st={}, pat=[], d={k: [] for k in 'wfao'}) for _ in lines]; stat = collections.Counter(); lost = collections.Counter(); TR = collections.defaultdict(lambda: collections.defaultdict(list))
for t in trips:
    k = {'0': 't', '1': 'l', '2': 'r'}[t['route_type']]; ids = t['stop_id']
    if t['agency_id'] == 'NS' and k != 'r': continue
    if k == 'r':                                                                    # only the stops here
        I = [i for i, s in enumerate(ids) if B[0] < SXY[s][0] < B[2] and B[1] < SXY[s][1] < B[3]]
        if len(I) < 2: continue
        a, b = I[0], I[-1] + 1
    else: a, b = 0, len(ids)
    ar, de = t['arrival_time'][a:b], t['departure_time'][a:b]; t0 = de[0]; ar = [t0] + ar[1:]; TR[k, t['route_short_name'], t['trip_headsign']][(tuple(ids[a:b]), tuple(v - t0 for v in ar), tuple(v - t0 for v in de))].append((t0, t['service_id']))
memo = {}
for (k, ref, head), P in TR.items():
    for (ids, ar, de), st in P.items():
        lim = {'t': 45, 'l': 130, 'r': 160}[k]
        if (k, ref, ids) not in memo:
            best = None
            for gi, l in enumerate(lines):
                if l[0] != k or k != 'r' and l[1] != ref: continue
                pl = places(gi, ids, lim); n = sum(v is not None for v in pl)
                if best is None or n > best[0]: best = (n, gi, pl)
            memo[k, ref, ids] = best
        best = memo[k, ref, ids]; inb = sum(B[0] < SXY[i][0] < B[2] and B[1] < SXY[i][1] < B[3] for i in ids)
        if best is None or best[0] < 2 or best[0] < inb * .7: lost[k + ref] += len(st); continue
        _, gi, pl = best; I = [i for i, v in enumerate(pl) if v is not None]; R_ = res[gi]; idx = []
        for i in I:
            key = next((x for x in R_['st'] if abs(x - pl[i]) < (45 if k == 't' else 150)), None)
            if key is None: key = pl[i]; R_['st'][key] = clean(stops[ids[i]][0])
            idx.append(key)
        J = [j for j in range(len(idx)) if j == 0 or idx[j] > idx[j - 1]]; idx = [idx[j] for j in J]; I = [I[j] for j in J]
        if len(idx) < 2: continue
        off = ar[I[0]]; pi = len(R_['pat']); R_['pat'].append([idx, [ar[i] - off for i in I], [de[i] - off for i in I]])
        for t0, sv in st:
            for dk, S in SV.items():
                if sv in S: R_['d'][dk].append((t0 + off, pi)); stat[k, dk] += 1
print(dict(stat), 'lost', lost.most_common(12)); out, tt = [], []
def simple(p, h, tol=.35):
    g = shapely.LineString(p); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; co = np.asarray(shapely.simplify(g, tol).coords); i = np.searchsorted(s, [shapely.line_locate_point(g, shapely.Point(v)) for v in co]).clip(0, len(s) - 1); keep = set(i.tolist()) | {0, len(s) - 1}
    for j in range(1, len(h)):
        if (h[j] < 0) != (h[j - 1] < 0): keep |= {j, j - 1}
    ks = sorted(keep); hi = np.interp(np.arange(len(h)), ks, h[ks]); return sorted(keep | {j for j in range(1, len(h) - 1) if h[j] >= 0 and abs(hi[j] - h[j]) > .3})
for (k, ref, c, to, p, h), R_ in zip(lines, res):
    if not R_['pat']: continue
    ks = simple(p, h); q = np.round(p[ks] * 10).astype(int); dq = np.diff(q, axis=0, prepend=[[0, 0]]); hs = np.round(h[ks] * 10).astype(int); hs[h[ks] < 0] = -1; order = sorted(R_['st']); no = {v: n for n, v in enumerate(order)}
    out.append(dict(k=k, r='NS' if k == 'r' else ref, c='#003082' if k == 'r' else c or '#1a6fb5', to=re.sub(r'^(Amsterdam|Diemen|Amstelveen)[, ]+', '', to), x=dq[:, 0].tolist(), z=dq[:, 1].tolist(), h=(hs.tolist() if (hs != 0).any() else 0), s=[[round(v), R_['st'][v]] for v in order]))
    U = 30; key, pats, mp = {}, [], {}
    for n, (idx, a, b) in enumerate(R_['pat']):
        w = ([no[v] for v in idx], [round(v / U) for v in a], [round((y - x) / U) for x, y in zip(a, b)]); kk = json.dumps(w)
        if kk not in key: key[kk] = len(pats); f = w[0]; pats.append([f[0] if f == list(range(f[0], f[0] + len(f))) else f, [w[1][0]] + [y - x for x, y in zip(w[1], w[1][1:])], w[2] if any(w[2]) else 0])
        mp[n] = key[kk]
    DD = {}
    for dk, v in R_['d'].items():
        g_ = collections.defaultdict(set); [g_[mp[n]].add(round(t / U)) for t, n in v]; DD[dk] = [[n] + (lambda z: [z[0]] + [y - x for x, y in zip(z, z[1:])])(sorted(z)) for n, z in sorted(g_.items())]
    if DD['f'] == DD['w']: DD['f'] = 0
    tt.append(dict(p=pats, **DD))
json.dump(out, open(f'{OUT}/ams_lines.json', 'w'), separators=(',', ':'), ensure_ascii=False); json.dump(dict(unit=30, days='wfao', from_='GVB and NS, 12-17 January 2027', L=tt), open(f'{OUT}/ams_timetable.json', 'w'), separators=(',', ':'), ensure_ascii=False)
# ── Railways above the street ──
more = []
for w, (p, t, ids) in RW.items():
    if t['railway'] == 'tram' or tun(t): continue
    if not ((p[:, 0] > B[0]) & (p[:, 0] < B[2]) & (p[:, 1] > B[1]) & (p[:, 1] < B[3])).any(): continue
    h = np.array([H.get(n, 5.) for n in ids]); q, w_ = [p[0]], [h[0]]
    if h.max() < .4: continue
    ks = simple(p, h, .15); p, h = p[ks], h[ks]; cls = 1 if t.get('bridge') not in (None, 'no') else 2; kind = {'subway': 0, 'light_rail': 0, 'rail': 2}[t['railway']]
    # short pieces, because they are looked up by the cell where they begin
    cur = [p[0]]; ch = [h[0]]; L = 0
    for a, b, x, y in zip(p, p[1:], h, h[1:]):
        d = np.hypot(*(b - a)); n = max(1, int(d // 180) + 1 if d > 220 else 1)
        for j in range(1, n + 1):
            cur.append(a + (b - a) * j / n); ch.append(x + (y - x) * j / n); L += d / n
            if L > 240: more.append([kind, cls, [int(round(v * 10)) for c, z in zip(cur, ch) for v in (*c, z)]]); cur, ch, L = [cur[-1]], [ch[-1]], 0
    if len(cur) > 1: more.append([kind, cls, [int(round(v * 10)) for c, z in zip(cur, ch) for v in (*c, z)]])
json.dump(more, open(f'{OUT}/ams_rails.json', 'w'), separators=(',', ':'))
import os, gzip
for f in ('ams_lines.json', 'ams_timetable.json', 'ams_rails.json'): b = open(f'{OUT}/{f}', 'rb').read(); print(f, len(b) // 1024, 'KB', len(gzip.compress(b)) // 1024, 'KB gz')
print(collections.Counter((l['k'], l['r']) for l in out)); print([(l['r'], l['to'], [s[1] for s in l['s']]) for l in out if l['k'] in 'lr'][:8])
# ── Stations: one per name, the ways in from OpenStreetMap. l = metro lines, ns = trains stop here, on = [[number in ams_lines.json, stop]] ──
plain = lambda n: re.sub(r'^(Amsterdam|Station) ', '', n).replace(' Station', '').replace('ArenA', 'ArenA').strip(); M = {}
for i, l in enumerate(out):
    if l['k'] == 't': continue
    p = np.c_[np.cumsum(l['x']), np.cumsum(l['z'])] / 10.; s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    for j, (d, n) in enumerate(l['s']):
        c = np.array([np.interp(d, s, p[:, 0]), np.interp(d, s, p[:, 1])]); q = next((v for v in M.values() if v['n'] == plain(n) or np.hypot(*(v['c'] - c)) < 130), None)
        if q is None: q = M[plain(n)] = dict(n=plain(n), c=c, l=set(), ns=0, on=[])
        q['on'].append([i, j]); q['ns'] |= l['k'] == 'r'
        if l['k'] == 'l': q['l'].add(l['r'])
ENT = pickle.load(open(f'{D}/osmc/entrances.pkl', 'rb')); st = []
for q in M.values():
    e = []
    for p, t, _ in ENT:
        if t.get('railway') not in ('subway_entrance', 'train_station_entrance') or min(np.hypot(*(p - v['c'])) for v in M.values()) < np.hypot(*(p - q['c'])) - 1 or np.hypot(*(p - q['c'])) > 330: continue
        if any(np.hypot(p[0] - a[0], p[1] - a[1]) < 22 for a in e): continue
        e.append([round(float(p[0]), 1), round(float(p[1]), 1), 0 if t['railway'] == 'subway_entrance' else 1])
    st.append(dict(n=q['n'], x=round(float(q['c'][0]), 1), z=round(float(q['c'][1]), 1), l=sorted(q['l']), ns=int(q['ns']), e=e, on=q['on']))
json.dump(st, open(f'{OUT}/ams_stations.json', 'w'), separators=(',', ':'), ensure_ascii=False); print('stations', len(st), 'without a way in', [q['n'] for q in st if not q['e']])
