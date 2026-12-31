"""Berlin Life - pieces of motorway that build_nav.py leaves out because the game had no tunnel there (31 Dec 2026, B4: the Britz tunnel towards the east).
  python3 tools/city/nav_tunnel.py <x0> <z0> <x1> <z1> <osm.json> [<osm.json> ...]      osm.json = https://api.openstreetmap.org/api/0.6/map.json?bbox=... (ODbL) of that box, in pieces when it is large
Adds to public/assets/city/nav/car.bin every motorway and slip road inside the box (city metres) that is not in it yet and that you can both reach and leave again. Old edges, corners and names keep their numbers.
Afterwards: python3 tools/city/build_dips.py (it digs the tunnel), node tools/street/dips.mjs, node tools/street/ring.mjs. build_nav.py makes car.bin without them: run this again after it."""
import sys, json, gzip, struct, os, collections, numpy as np, shapely
from pyproj import Transformer
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/city/nav/car.bin'); BOX = list(map(float, sys.argv[1:5])); T = Transformer.from_crs(4326, 25833, always_xy=True)
b = gzip.decompress(open(F, 'rb').read()); n, = struct.unpack_from('<I', b); J = json.loads(b[4:4 + n]); names = J['names']; ty = {k: v[0] for k, v in J['s'].items()}
A = {k: np.frombuffer(b, 'u1', c * np.dtype(t).itemsize, 4 + n + o).reshape(np.dtype(t).itemsize, c).T.copy().view('<' + t).ravel().tolist() for k, (t, c, o) in J['s'].items()}
nodes, ways = {}, {}
for f in sys.argv[5:]:
    for e in json.load(open(f))['elements']:
        if e['type'] == 'node': nodes[e['id']] = e
        elif e['type'] == 'way' and e.get('tags', {}).get('highway') in ('motorway', 'motorway_link'): ways[e['id']] = e
def at(i): x, y = T.transform(nodes[i]['lon'], nodes[i]['lat']); return (x - 392000) * 4, (5820000 - y) * 4
xy = {i: at(i) for w in ways.values() for i in w['nodes'] if i in nodes}; NX, NZ = np.array(A['nx']), np.array(A['nz']); near = np.where((NX > BOX[0] * 4 - 400) & (NX < BOX[2] * 4 + 400) & (NZ > BOX[1] * 4 - 400) & (NZ < BOX[3] * 4 + 400))[0]
deg = collections.Counter(i for e in range(len(A['ea'])) if A['ek'][e] & 7 == 0 for i in (A['ea'][e], A['eb'][e])); near = np.array([i for i in near if i in deg])      # corners of motorways and slip roads
old = {}
for i, (x, z) in xy.items():
    d = np.hypot(NX[near] - x, NZ[near] - z); k = int(d.argmin())
    if d[k] < 5: old[i] = int(near[k])                                                                    # the same corner, 1.2 m at most
use = collections.Counter(i for w in ways.values() for i in w['nodes']); use.update(i for w in ways.values() for i in (w['nodes'][0], w['nodes'][-1])); have = set(zip(A['ea'], A['eb'])); new = []
for w in ways.values():
    t = w['tags']; v = w['nodes']; v = v[::-1] if t.get('oneway') == '-1' else v; a = 0
    for i in range(1, len(v)):
        if i < len(v) - 1 and use[v[i]] < 2 and v[i] not in old: continue
        s = v[a:i + 1]; a = i
        if any(q not in xy or not (BOX[0] * 4 < xy[q][0] < BOX[2] * 4 and BOX[1] * 4 < xy[q][1] < BOX[3] * 4) for q in s) or s[0] in old and s[-1] in old and (old[s[0]], old[s[-1]]) in have: continue
        new.append((s, t))
# only what hangs together with the rest, both ways
out, inn = collections.defaultdict(list), collections.defaultdict(list); key = lambda i: ('o', old[i]) if i in old else ('n', i)
for s, t in new: out[key(s[0])].append(key(s[-1])); inn[key(s[-1])].append(key(s[0]))
def reach(G):
    q = [k for k in set(out) | set(inn) if k[0] == 'o']; got = set(q)
    while q:
        for m in G.get(q.pop(), ()):
            if m not in got: got.add(m); q.append(m)
    return got
ok = reach(out) & reach(inn); new = [(s, t) for s, t in new if key(s[0]) in ok and key(s[-1]) in ok]; made = {}
def corner(i):
    if i in old: return old[i]
    if i not in made: made[i] = len(A['nx']); A['nx'].append(round(xy[i][0])); A['nz'].append(round(xy[i][1]))
    return made[i]
m = 0.0
for s, t in new:
    link = t['highway'] == 'motorway_link'; a, e = corner(s[0]), corner(s[-1]); p = np.array([(A['nx'][a], A['nz'][a])] + [xy[i] for i in s[1:-1]] + [(A['nx'][e], A['nz'][e])], float)
    if len(p) > 2: p = np.asarray(shapely.simplify(shapely.LineString(p), 2.4).coords)
    p = p.round().astype(int); d = np.diff(p, axis=0)[:-1]; m += np.hypot(*np.diff(p, axis=0).T).sum() / 4; lanes = max(1, min(8, int(t.get('lanes') or (1 if link else 2)))); nm = (t.get('ref') if not link else (t.get('destination') or '').split(';')[0] or t.get('destination:ref') or t.get('name')) or ''
    if nm not in names: names.append(nm)
    for k, v in dict(ea=a, eb=e, en=len(d), ek=8 if link else 0, ef=1, es=int(t['maxspeed']) if t.get('maxspeed', '').isdigit() else 40 if link else 80, eo=round((lanes - 1) / 2 * 31), el=lanes, eg=0, em=names.index(nm)).items(): A[k].append(v)
    A['px'] += d[:, 0].tolist(); A['pz'] += d[:, 1].tolist(); print('  ', 'slip road' if link else 'motorway', nm, t.get('tunnel', ''), (p[0] / 4).tolist(), (p[-1] / 4).tolist())
body = b''; info = {}
for k, t in ty.items(): a = np.array(A[k], '<' + t); c = a.view('u1').reshape(-1, a.itemsize).T.tobytes(); info[k] = [t, len(a), len(body)]; body += c
j = json.dumps({'names': names, 's': info}, ensure_ascii=False, separators=(',', ':')).encode(); open(F, 'wb').write(gzip.compress(struct.pack('<I', len(j)) + j + body, 9)); print(len(new), 'edges,', round(m), 'm,', len(made), 'new corners')
