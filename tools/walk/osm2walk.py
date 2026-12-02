# Berlin Life — walkable 3D neighbourhood (trial, Dec 2026): OpenStreetMap extract → one walk pack.
#
# Usage (once; the data then lives in the repo):
#   curl -A "BerlinLife-Walk/1.0" -o osm/kotti.osm "https://api.openstreetmap.org/api/0.6/map?bbox=13.4125,52.4957,13.4233,52.5023"
#   python3 -I tools/walk/osm2walk.py osm/kotti.osm public/assets/walk/kottbusser-tor.json
#
# Unlike the station packs (tools/g4/osm2pack.py) nothing is straightened: the walk pack keeps the real street plan.
# Axes: x = east, z = south (−z = north), y up, 0 = street level; origin = the U1 stop node (src/data/u1.js).
# The `b/r/g/w/rail/via/trees` fields use the same encoding as the station packs, so Surroundings.buildPack can
# build buildings, green, trees and the Fernsehturm. Extra fields for walking: areas (road surfaces), kerbs,
# barriers, viaduct, entrances, props, pois, collide.
# Data: © OpenStreetMap contributors (ODbL). Only geometry, heights, kinds and names are kept.
import sys, json, math, xml.etree.ElementTree as ET

LAT0, LON0 = 52.4990137, 13.4178906       # U1 Kottbusser Tor (src/data/u1.js)
R = 330.0                                  # m around the origin
LEVEL = 3.4
DECK = 6.0                                 # U1 viaduct: rail level above the street (OSM height=6)
U1_ENTRANCES = {'A', 'G', 'H', 'J'}        # stairs up to the Hochbahn; the others lead down to the U8
KX = math.cos(math.radians(LAT0)) * 111320.0
KY = 110574.0

def local(la, lo): return ((lo - LON0) * KX, -(la - LAT0) * KY)
def tags(e): return {t.get('k'): t.get('v') for t in e.iter('tag')}
def num(v):
    try: return float(str(v).replace('m', '').replace(',', '.').split(';')[0].strip())
    except Exception: return None
def area(p): return sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) / 2
def near(pts, r=R): return any(math.hypot(x, z) < r for x, z in pts)
def clip_square(pts, h):
    for ax, sg in ((0, 1), (0, -1), (1, 1), (1, -1)):
        if not pts: break
        out = []
        for i in range(len(pts)):
            a, b = pts[i - 1], pts[i]; ina, inb = sg * a[ax] <= h, sg * b[ax] <= h
            if ina != inb:
                t = (sg * h - a[ax]) / ((b[ax] - a[ax]) or 1e-9); out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
            if inb: out.append(b)
        pts = out
    return pts
rnd = lambda v: int(round(v * 10))
flat = lambda pts: [c for x, z in pts for c in (rnd(x), rnd(z))]

def height_of(tg, a):
    h = num(tg.get('height')); lv = num(tg.get('building:levels')); rl = num(tg.get('roof:levels')) or 0
    mh = num(tg.get('min_height')) or ((num(tg.get('building:min_level')) or 0) * LEVEL)
    b = tg.get('building', 'yes')
    if h is None:
        if lv is None:
            lv = {'apartments': 5, 'residential': 5, 'house': 2, 'commercial': 5, 'office': 6, 'retail': 2, 'garage': 1, 'garages': 1,
                  'hut': 1, 'shed': 1, 'kiosk': 1, 'service': 1, 'school': 4, 'kindergarten': 3, 'parking': 5}.get(b, 5 if a > 300 else 2)
        h = (lv + rl * 0.6) * LEVEL
    return max(2.6, h), max(0.0, mh)

def kind_of(tg):
    b = tg.get('building', 'yes')
    if b in ('office', 'commercial', 'retail', 'industrial', 'warehouse', 'hotel', 'school', 'university', 'public', 'civic', 'parking',
             'transportation', 'train_station', 'kindergarten'): return 1
    if b in ('hut', 'shed', 'container', 'garage', 'garages', 'kiosk', 'service', 'roof', 'carport'): return 2
    return 0

ROADW = {'primary': 14, 'secondary': 12, 'tertiary': 10, 'secondary_link': 7, 'unclassified': 7, 'residential': 7, 'living_street': 6,
         'service': 4, 'pedestrian': 6, 'footway': 2.4, 'path': 2.2, 'cycleway': 2.0, 'steps': 2}
AREA_KIND = {'secondary': 0, 'tertiary': 0, 'primary': 0, 'residential': 0, 'living_street': 0, 'service': 0, 'unclassified': 0,
             'footway': 1, 'pedestrian': 1, 'traffic_island': 2, 'cycleway': 3}
POI_KEYS = ('shop', 'amenity', 'leisure', 'tourism')
POI_KIND = {'restaurant': 'food', 'fast_food': 'food', 'cafe': 'cafe', 'bar': 'bar', 'pub': 'bar', 'nightclub': 'bar', 'biergarten': 'bar',
            'convenience': 'spaeti', 'kiosk': 'spaeti', 'supermarket': 'shop', 'bakery': 'food', 'clothes': 'shop', 'books': 'shop',
            'pharmacy': 'shop', 'library': 'culture', 'place_of_worship': 'culture', 'theatre': 'culture', 'cinema': 'culture',
            'community_centre': 'culture', 'arts_centre': 'culture', 'events_venue': 'culture'}

def run(src, dst):
    root = ET.parse(src).getroot()
    nodes, ntags = {}, {}
    for n in root.iter('node'):
        nodes[n.get('id')] = local(float(n.get('lat')), float(n.get('lon')))
        t = tags(n)
        if t: ntags[n.get('id')] = t
    ways = [([x.get('ref') for x in w.iter('nd')], tags(w), w.get('id')) for w in root.iter('way')]
    out = dict(v=1, slug='kottbusser-tor', name='Kottbusser Tor', attribution='© OpenStreetMap contributors (ODbL)',
               origin=[LAT0, LON0], bearing=90.0, elev=DECK, radius=R, scale=10, line='U1', ownLayer=2,
               b=[], r=[], g=[], w=[], rail=[], via=[], trees=[], areas=[], kerbs=[], barriers=[], viaduct=[], entrances=[], props=[], pois=[])
    pts_of = lambda nd: [nodes[r] for r in nd if r in nodes]
    # Multipolygon outer rings (buildings, parks) as simple polygons.
    rel_outer = []
    wayd = {wid: (nd, tg) for nd, tg, wid in ways}
    for rel in root.iter('relation'):
        tg = tags(rel)
        if tg.get('type') != 'multipolygon': continue
        for m in rel.iter('member'):
            if m.get('type') == 'way' and m.get('role') == 'outer' and m.get('ref') in wayd:
                nd = wayd[m.get('ref')][0]
                if 'building' in wayd[m.get('ref')][1] and 'building' in tg: continue   # already a building way
                if nd and nd[0] == nd[-1]: rel_outer.append((nd, {**tg, **{k: v for k, v in wayd[m.get('ref')][1].items() if k.startswith('building')}}, m.get('ref')))
    stats = dict(buildings=0, bridges=0, roads=0, areas=0, green=0, trees=0, kerbs=0, barriers=0, props=0, pois=0, viaduct=0)
    for nd, tg, wid in ways + rel_outer:
        pts = pts_of(nd)
        if len(pts) < 2 or not near(pts, R + 40): continue
        closed = nd[0] == nd[-1] and len(pts) >= 4
        layer = num(tg.get('layer')) or 0
        if 'building' in tg and closed:
            p = clip_square(pts[:-1], R + 40)
            if len(p) < 3 or abs(area(p)) < 4: continue
            h, mh = height_of(tg, abs(area(p)))
            b = tg.get('building')
            # U1 station hall: a building on the viaduct (layer ≥ 2) → starts at the deck.
            if b in ('train_station', 'roof') and layer >= 2 and not tg.get('building:min_level'):
                mh, h = DECK - 0.4, DECK + 5.2
            elif b == 'roof':
                mh = max(mh, 3.4); h = mh + 0.6
            if b == 'train_station' and layer == 1: mh, h = 0.0, 3.6
            if mh > 0.5: stats['bridges'] += 1
            out['b'].append([rnd(h), rnd(mh), kind_of(tg)] + flat(p)); stats['buildings'] += 1
            continue
        if tg.get('area:highway') and closed:
            k = AREA_KIND.get(tg['area:highway'])
            if k is None: continue
            p = clip_square(pts[:-1], R + 40)
            if len(p) >= 3: out['areas'].append([k] + flat(p)); stats['areas'] += 1
            continue
        lu = tg.get('landuse') or tg.get('leisure') or tg.get('natural')
        if closed and lu in ('grass', 'park', 'garden', 'playground', 'scrub', 'meadow', 'village_green', 'pitch', 'wood', 'sand'):
            p = clip_square(pts[:-1], R + 60)
            if len(p) >= 3: out['g'].append([{'park': 0, 'garden': 0, 'grass': 1, 'meadow': 1, 'village_green': 1, 'scrub': 0, 'wood': 0}.get(lu, 2)] + flat(p)); stats['green'] += 1
            continue
        if tg.get('railway') == 'subway' and tg.get('bridge') == 'viaduct' and tg.get('service') != 'yard':
            out['viaduct'].append(flat(pts)); stats['viaduct'] += 1
            continue
        if tg.get('barrier') == 'kerb':
            out['kerbs'].append(flat(pts)); stats['kerbs'] += 1; continue
        if tg.get('barrier') in ('fence', 'wall', 'hedge', 'retaining_wall'):
            out['barriers'].append([{'fence': 0, 'wall': 1, 'retaining_wall': 1, 'hedge': 2}[tg['barrier']]] + flat(pts)); stats['barriers'] += 1; continue
        hw = tg.get('highway')
        if hw in ROADW and tg.get('area') != 'yes' and layer == 0 and tg.get('tunnel') != 'yes' and tg.get('indoor') != 'yes':
            w = num(tg.get('width')) or ROADW[hw]
            out['r'].append([rnd(w)] + flat(pts)); stats['roads'] += 1
    for nid, t in ntags.items():
        x, z = nodes[nid]
        if math.hypot(x, z) > R: continue
        if t.get('natural') == 'tree': out['trees'].append([rnd(x), rnd(z)]); stats['trees'] += 1; continue
        prop = {'street_lamp': 0}.get(t.get('highway'))
        if prop is None: prop = {'bench': 1, 'waste_basket': 2, 'bicycle_parking': 3}.get(t.get('amenity'))
        if prop is None and t.get('highway') == 'traffic_signals': prop = 4
        if prop is None and t.get('emergency') == 'fire_hydrant': prop = 5
        if prop is None and t.get('highway') == 'bus_stop': prop = 6
        if prop is not None: out['props'].append([prop, rnd(x), rnd(z)]); stats['props'] += 1; continue
        if t.get('railway') == 'subway_entrance':
            ref = t.get('ref', '')
            out['entrances'].append(dict(ref=ref, name=t.get('name', ''), line='U1' if ref in U1_ENTRANCES else 'U8', x=round(x, 1), z=round(z, 1)))
            continue
        name = t.get('name')
        kind = next((t[k] for k in POI_KEYS if k in t), None)
        if name and kind and kind not in ('bench', 'waste_basket', 'bicycle_parking', 'vending_machine', 'parking_entrance', 'atm', 'charging_station', 'post_box', 'clock'):
            out['pois'].append(dict(name=name, kind=POI_KIND.get(kind, 'other'), osm=kind, x=round(x, 1), z=round(z, 1))); stats['pois'] += 1
    # Road ribbons that lie on a mapped carriageway (area:highway) are dropped: the area already draws the street.
    polys = [[(a[i] / 10, a[i + 1] / 10) for i in range(1, len(a) - 1, 2)] for a in out['areas'] if a[0] == 0]
    def inside(x, z):
        for q in polys:
            c = False
            for i in range(len(q)):
                (x1, z1), (x2, z2) = q[i - 1], q[i]
                if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: c = not c
            if c: return True
        return False
    kept = []
    for rd in out['r']:
        if rd[0] >= 40:
            pts = [(rd[i] / 10, rd[i + 1] / 10) for i in range(1, len(rd) - 1, 2)]
            mids = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(pts, pts[1:])] or pts
            if sum(inside(*m) for m in mids) >= len(mids) * 0.6: continue
        kept.append(rd)
    # Entrances: direction of the nearest car road (stairs run along the street); before dropping ribbons.
    for e in out['entrances']:
        best, bd = 0.0, 1e9
        for rd in out['r']:
            if rd[0] < 40: continue
            pts = [(rd[i] / 10, rd[i + 1] / 10) for i in range(1, len(rd) - 1, 2)]
            for (x1, z1), (x2, z2) in zip(pts, pts[1:]):
                dx, dz = x2 - x1, z2 - z1; L2 = dx * dx + dz * dz or 1; t = max(0, min(1, ((e['x'] - x1) * dx + (e['z'] - z1) * dz) / L2))
                d = math.hypot(e['x'] - x1 - dx * t, e['z'] - z1 - dz * t)
                if d < bd: bd, best = d, math.atan2(dz, dx)
        e['dir'] = round(best, 3)
    print('roads on areas dropped', len(out['r']) - len(kept)); out['r'] = kept
    out['entrances'].sort(key=lambda e: e['ref'])
    with open(dst, 'w') as f: json.dump(out, f, separators=(',', ':'))
    print(stats, 'entrances', [(e['ref'], e['line']) for e in out['entrances']], 'bytes', len(json.dumps(out, separators=(',', ':'))))

if __name__ == '__main__':
    run(sys.argv[1], sys.argv[2])
