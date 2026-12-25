# Berlin Life — data/wall.js: the Berlin Wall as it stood in the eighties, round three places (roadmap 26). Source: Geoportal Berlin, "Verlauf der Berliner Mauer, 1989", dl-de/zero-2-0.
#   first: layers berlinermauer:a_grenzmauer, b_hinterlandmauer, d_grenzstreifen of gdi.berlin.de/services/wfs/berlinermauer (json, EPSG:25833) as { front, hinter, strip } in one file      python3 tools/city/build_wall.py /tmp/wall.json
import json, math, sys
d = json.load(open(sys.argv[1])); R = 270; C = {'bernauer': (-1085, -1836), 'zimmer': (-1180, 1283), 'boese': (-560, -3935)}
def parts(g): t, c = g['type'], g['coordinates']; return [c] if t == 'LineString' else c if t == 'MultiLineString' else [c[0]] if t == 'Polygon' else [q[0] for q in c]
def cut(Q, c):   # pieces inside the circle, points every 2 m at most
    out, cur = [], []
    for a, b in zip(Q, Q[1:]):
        n = max(1, int(math.dist(a, b) / 2))
        for i in range(n):
            p = (a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)
            if math.dist(p, c) < R: cur.append(p)
            elif cur: out.append(cur); cur = []
    if math.dist(Q[-1], c) < R: cur.append(Q[-1])
    if cur: out.append(cur)
    return [q for q in out if len(q) > 2]
def thin(P, e):
    if len(P) < 3: return P
    (ax, az), (bx, bz) = P[0], P[-1]; l = math.hypot(bx - ax, bz - az) or 1e-9; k, m = 0, 0
    for i in range(1, len(P) - 1):
        q = abs((P[i][0] - ax) * (bz - az) - (P[i][1] - az) * (bx - ax)) / l if l > 1e-6 else math.dist(P[i], P[0])
        if q > m: k, m = i, q
    return thin(P[:k + 1], e)[:-1] + thin(P[k:], e) if m > e else [P[0], P[-1]]
def clip(poly, c):   # polygon cut by a square, Sutherland-Hodgman
    for ax, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
        lim = c[ax] + s * R * 0.92; ins = lambda p: (lim - p[ax]) * s >= 0; out = []
        for a, b in zip(poly, poly[1:] + poly[:1]):
            if ins(a): out.append(a)
            if ins(a) != ins(b): t = (lim - a[ax]) / (b[ax] - a[ax]); out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
        poly = out
        if not poly: break
    return poly
f = lambda P: '[' + ', '.join(f'[{x:.1f}, {z:.1f}]' for x, z in P) + ']'; js = []
for k, c in C.items():
    G = {}
    for n in ('front', 'hinter', 'strip'):
        L = []
        for q in d[n]:
            for l in parts(q['geometry']):
                P = [(p[0] - 392000, 5820000 - p[1]) for p in l]
                if n == 'strip':
                    S = clip(P[:-1], c)
                    if len(S) > 2: S = thin(S + S[:1], 0.6)[:-1]
                    if len(S) > 2: L.append(S)
                else: L += [thin(q2, 0.35) for q2 in cut(P, c)]
        G[n] = L
    js.append(f"  {k}: {{\n" + ''.join(f"    {n}: [{', '.join(map(f, G[n]))}],\n" for n in G) + "  },")
    F = [(math.dist(p, c), p) for l in G['front'] for p in cut(l, c)[0:1] and [q for s in cut(l, c) for q in s]]; print(k, min(F), {n: sum(map(len, G[n])) for n in G})
open('src/data/wall.js', 'w').write("// Berlin Life — data/wall: the real line of the Berlin Wall round three places, in city metres (made by tools/city/build_wall.py, do not edit).\n// front = the Wall you knew from the West, hinter = the one behind it, towards the East, strip = the ground between. Source: Geoportal Berlin, Verlauf der Berliner Mauer 1989, licence dl-de/zero-2-0.\nexport const WALL = {\n" + '\n'.join(js) + "\n};\n")
