#!/usr/bin/env python3
"""Berlin Life — traffic for a walkable neighbourhood: driving routes and kerbside parking places (22 Dec 2026).
Usage: python3 -I osm2routes.py <osm map.json> <walk pack.json> <out.json>   © OpenStreetMap contributors (ODbL)
Routes follow the real streets, one-way rules and the right-hand side; each route is a smoothed lane polyline (dm)."""
import json, sys, math, random
osm, pack, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3]
R = random.Random(36); lat0, lon0 = pack['origin']; K = math.cos(math.radians(lat0)) * 111320
N = {e['id']: ((e['lon'] - lon0) * K, -(e['lat'] - lat0) * 110574) for e in osm['elements'] if e['type'] == 'node'}
OK = {'primary': 7, 'primary_link': 4, 'secondary': 7, 'secondary_link': 4, 'tertiary': 6.5, 'residential': 5.5, 'living_street': 4.5, 'unclassified': 5.5}
W = [e for e in osm['elements'] if e['type'] == 'way' and e.get('tags', {}).get('highway') in OK and e['tags'].get('area') != 'yes']
G = {}; ways = {}
for w in W:
    t = w['tags']; ns = [n for n in w['nodes'] if n in N]; ow = t.get('oneway') in ('yes', '1', 'true') or t.get('junction') == 'roundabout'; lanes = int(t.get('lanes', 0) or 0) if str(t.get('lanes', '0')).isdigit() else 0
    ways[w['id']] = (ow, lanes, t['highway'])
    for a, b in zip(ns, ns[1:]):
        G.setdefault(a, []).append((b, w['id']))
        if not ow and t.get('oneway') != '-1': G.setdefault(b, []).append((a, w['id']))
deg = {}
for a, l in G.items():
    for b, _ in l: deg.setdefault(a, set()).add(b); deg.setdefault(b, set()).add(a)
RAD = pack['radius'] - 25
def d(p, q): return math.hypot(p[0] - q[0], p[1] - q[1])
def walk(a, b, wid):
    path, ids, seen = [a, b], [wid], {a, b}; L = d(N[a], N[b])
    while L < 900:
        p, q = N[path[-2]], N[path[-1]]
        if math.hypot(*q) > RAD and L > 60: break
        h = math.atan2(q[1] - p[1], q[0] - p[0]); c = []
        for n, w in G.get(path[-1], []):
            if n == path[-2] or n in seen: continue
            x = N[n]; t = abs(math.remainder(math.atan2(x[1] - q[1], x[0] - q[0]) - h, 2 * math.pi)); pr = {'primary': 4, 'secondary': 3, 'tertiary': 2}.get(ways[w][2], .7)
            if t < 2.0: c.append((pr * math.exp(-t * 1.6), n, w))
        if not c: break
        s = R.random() * sum(x[0] for x in c)
        for k, n, w in c:
            s -= k
            if s <= 0: break
        L += d(q, N[n]); path.append(n); ids.append(w); seen.add(n)
    return path, ids, L
def offset(path, ids, lane):
    P = [N[n] for n in path]; out = []
    for i, p in enumerate(P):
        a, b = P[max(0, i - 1)], P[min(len(P) - 1, i + 1)]; l = d(a, b) or 1; nx, nz = -(b[1] - a[1]) / l, (b[0] - a[0]) / l           # right-hand side (x east, z south)
        ow, ln, hw = ways[ids[min(i, len(ids) - 1)]]
        o = ((lane % max(1, ln or (2 if hw in ('primary', 'secondary') else 1))) - (max(1, ln or (2 if hw in ('primary', 'secondary') else 1)) - 1) / 2) * 3.0 if ow else (1.6 if hw in ('residential', 'living_street', 'unclassified') else 1.9)
        out.append((p[0] + nx * o, p[1] + nz * o))
    return out
def smooth(P):
    Q = [P[0]]
    for a, b in zip(P, P[1:]):
        if d(a, b) < .8: continue
        n = max(1, round(d(a, b) / 6)); Q += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
    for _ in range(3): Q = [Q[0]] + [((a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4) for a, b, c in zip(Q, Q[1:], Q[2:])] + [Q[-1]]
    return Q
starts = [(a, b, w) for a, l in G.items() for b, w in l if RAD - 60 < math.hypot(*N[a]) < RAD + 80 and math.hypot(*N[b]) < math.hypot(*N[a]) and ways[w][2] in ('primary', 'secondary', 'tertiary', 'residential')]
routes = []
for k in range(4000):
    a, b, w = R.choice(starts); p, ids, L = walk(a, b, w)
    if L < 260 or min(math.hypot(*N[n]) for n in p) > 110: continue
    routes.append((smooth(offset(p, ids, k)), sum(1 for i in ids if ways[i][2] in ('primary', 'secondary')) / len(ids)))
    if len(routes) >= 26: break
def inpoly(q, x, z):
    c = False
    for (x1, z1), (x2, z2) in zip(q[-1:] + q[:-1], q):
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: c = not c
    return c
U = lambda a, f: [(a[i] / 10, a[i + 1] / 10) for i in range(f, len(a) - 1, 2)]
road = [U(a, 1) for a in pack['areas'] if a[0] == 0]; houses = [U(b, 3) for b in pack['b'] if b[1] < 22]
parked = []
for w in W:
    hw = w['tags']['highway']
    if hw not in ('residential', 'tertiary', 'unclassified'): continue
    ns = [n for n in w['nodes'] if n in N]
    for a, b in zip(ns, ns[1:]):
        A, B = N[a], N[b]; L = d(A, B); ux, uz = (B[0] - A[0]) / (L or 1), (B[1] - A[1]) / (L or 1); s = 9 if len(deg.get(a, ())) > 2 else 3; e = L - (9 if len(deg.get(b, ())) > 2 else 3)
        while s < e:
            for side in (1, -1):
                if R.random() > .72: continue
                best = None
                for o in (4.6, 4.0, 3.4, 2.9):                               # as far to the kerb as the carriageway allows
                    x, z = A[0] + ux * s - uz * o * side, A[1] + uz * s + ux * o * side
                    cs = [(x + ux * i - uz * j, z + uz * i + ux * j) for i in (-2.3, 2.3) for j in (-.95, .95)]
                    if all(any(inpoly(q, *c) for q in road) for c in cs) and not any(inpoly(q, x, z) for q in houses): best = (x, z); break
                if best and math.hypot(*best) < 290 and all(d(best, (p[0], p[1])) > 5.4 for p in parked) and not any(min(d(best, q) for q in r[0]) < 2.1 for r in routes): parked.append((*best, math.atan2(uz * side, ux * side)))
            s += 5.7
R.shuffle(parked)
json.dump({'v': 1, 'attribution': '© OpenStreetMap contributors', 'routes': [{'m': round(m, 2), 'p': [round(c * 10) for q in r for c in q]} for r, m in routes], 'parked': [[round(x * 10), round(z * 10), round(a, 2)] for x, z, a in parked[:90]]}, open(out, 'w'), separators=(',', ':'))
print('routes', len(routes), 'parked', len(parked), 'ways', len(W))
