#!/usr/bin/env python3
"""Berlin Life - step 2 of 2: which of the slim, tall blocks are no towers. python3 build_low.py <list.json> <folder>
Kept: everything OpenStreetMap calls a tower, church, chimney, monument, silo, flats or office, and chimneys over 28 m without a neighbour. The rest gets the height of
its storeys, of the house it is part of, or of a hut its size. Writes key `l` = [block, height in dm, ...] into public/assets/city/p/<tile>.json. Run again after build_places.py."""
import json, pickle, glob, math, collections, sys, os
SRC, DIR = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/city/p/')
L = json.load(open(SRC)); KD = {}
def kind(x, z):
    i, j = int(x // 500), int(z // 500)
    if (i, j) not in KD:
        try: KD[i, j] = json.load(open(f'{ROOT}{i}_{j}.json')).get('k', '')
        except OSError: KD[i, j] = ''
    k = KD[i, j]; return k[min(9, int((z - j * 500) // 50)) * 10 + min(9, int((x - i * 500) // 50))] if len(k) == 100 else '-'
slim = lambda q: q[5] < .6 * q[2] and q[2] > 1.6 * math.sqrt(q[3] * q[4]) and q[2] > 10.5
villa = lambda q: q[2] > 14.5 and q[3] * q[4] < 160 and q[5] < .7 * q[2] and kind(q[0], q[1]) in 'GVPWZOY'   # among detached houses, in parks, woods and allotments nothing small is that tall
pair = lambda q: q[6] and q[5] >= .6 * q[2] and q[2] > 11 and q[2] > 1.5 * math.sqrt(q[3] * q[4] + q[6]) and kind(q[0], q[1]) in 'GVPWZOY'   # two or three sheds side by side under the same tree: they do not prove each other right
group = lambda q: len(q) > 13
C = [q for q in L if group(q) and kind(q[0], q[1]) in 'GVPWZOY' or not group(q) and (slim(q) or villa(q) or pair(q))]; cell = collections.defaultdict(list)
for i, q in enumerate(C): cell[(int(q[0] // 50), int(q[1] // 50))].append(i)
SPECIAL = set('church chapel tower cathedral water_tower industrial silo storage_tank castle public mosque temple synagogue government civic fire_station commercial office service transformer_tower apartments university school hospital monastery religious viaduct bridge hotel townhall manufacture works'.split())
keep = [False] * len(C); lev = [0.0] * len(C)
for f in sorted(glob.glob(DIR + '/chunks/*.pkl')):
    for k, t, P in pickle.load(open(f, 'rb')):
        b = t.get('building'); sp = bool(t.get('man_made') in ('tower', 'chimney', 'water_tower', 'silo', 'storage_tank', 'mast', 'windmill', 'lighthouse', 'works', 'communications_tower', 'bridge') or t.get('historic') or t.get('amenity') == 'place_of_worship' or b in SPECIAL or t.get('building:part') or t.get('tourism') or 'turm' in t.get('name', '').lower())
        if not (b or sp): continue
        lo, hi = P.min(0), P.max(0)
        if (hi - lo).max() > 400: continue
        l = t.get('building:levels', ''); l = float(l) if l.replace('.', '', 1).isdigit() else 0
        for cx in range(int((lo[0] - 8) // 50), int((hi[0] + 8) // 50) + 1):
            for cz in range(int((lo[1] - 8) // 50), int((hi[1] + 8) // 50) + 1):
                for i in cell.get((cx, cz), ()):
                    q = C[i]
                    if lo[0] - 2 < q[0] < hi[0] + 2 and lo[1] - 2 < q[1] < hi[1] + 2: keep[i] |= sp; lev[i] = max(lev[i], l)
out = collections.defaultdict(list); n = 0
for q, k, l in zip(C, keep, lev):
    side = math.sqrt(q[3] * q[4])
    if k or l >= 4 and q[2] < l * 3.4 + 6 or q[2] > 28 and q[5] < 3 and not q[7]: continue
    if pair(q): side = math.sqrt(q[3] * q[4] + q[6])
    h = l * 3.1 + 2.4 if l else max(q[5] * 1.05, 2.8) if q[5] > 2.5 and not pair(q) else max(2.6, min(8.5, side * .66 + 1.1))
    if group(q) and not l: h = max(2.6, min(6.2, side * .5 + 1))
    if h < q[2] * .8: out[f'{q[9]}_{q[10]}'] += [q[11], round(h * 10)]; n += 1
m = 0
for f in glob.glob(ROOT + '*.json'):
    o = json.load(open(f)); k = os.path.basename(f)[:-5]; had = o.pop('l', None)
    if k in out: o['l'] = out[k]
    if had or k in out: open(f, 'w').write(json.dumps(o, ensure_ascii=False, separators=(',', ':'))); m += 1
print(len(C), 'candidates,', n, 'lowered in', len(out), 'tiles,', m, 'files written')
