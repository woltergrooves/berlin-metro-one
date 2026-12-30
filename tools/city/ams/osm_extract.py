#!/usr/bin/env python3
"""Berlin Life — OpenStreetMap extract of Berlin (© OpenStreetMap contributors, ODbL) → one pickle in UTM 33N metres.
  python3 osm_extract.py Berlin.osm.pbf osm.pkl      (pip install osmium pyproj numpy)"""
import sys, pickle, numpy as np, osmium
from pyproj import Transformer
T0 = Transformer.from_crs(4326, 28992, always_xy=True)
class T:
    transform = staticmethod(lambda lo, la: (lambda x, y: (x + 210000, y + 5332000))(*T0.transform(lo, la)))
E0, E1, N0, N1 = 319000, 338000, 5810000, 5824000
HW = {'motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'unclassified', 'residential', 'living_street', 'service', 'pedestrian', 'footway', 'path', 'cycleway', 'steps', 'track', 'busway'}
GREEN = {'grass', 'park', 'garden', 'playground', 'scrub', 'meadow', 'village_green', 'pitch', 'wood', 'forest', 'sand', 'cemetery', 'allotments', 'heath', 'orchard', 'beach', 'grassland', 'recreation_ground', 'dog_park', 'golf_course', 'wetland', 'farmland', 'flowerbed', 'greenfield', 'brownfield', 'railway', 'construction'}
KEEP_HW = ('highway', 'name', 'lanes', 'oneway', 'bridge', 'tunnel', 'layer', 'surface', 'width', 'service', 'access', 'junction', 'covered', 'indoor', 'maxspeed', 'busway', 'cycleway', 'area', 'level')
KEEP_RW = ('railway', 'name', 'ref', 'bridge', 'tunnel', 'layer', 'embankment', 'cutting', 'service', 'usage', 'electrified', 'level', 'covered')
POI = ('shop', 'amenity', 'tourism', 'leisure', 'historic', 'office', 'craft')
out = dict(roads=[], rails=[], areas=[], pois=[], entrances=[], barriers=[], builds=[], trees=[], routes=[], stops=[], platforms=[])
def d(t): return {x.k: x.v for x in t}
class H(osmium.SimpleHandler):
    def node(s, n):
        if not len(n.tags): return
        t = d(n.tags); p = (n.location.lon, n.location.lat)
        if t.get('natural') == 'tree': out['trees'].append(p); return
        if t.get('railway') in ('subway_entrance', 'train_station_entrance') or (t.get('railway') in ('station', 'halt')): out['entrances'].append((p, t, n.id)); return
        if t.get('railway') == 'tram_stop' or t.get('highway') == 'bus_stop': out['stops'].append((p, t)); return
        if 'name' in t and any(k in t for k in POI): out['pois'].append((p, t))
        elif t.get('historic') or t.get('tourism') == 'artwork': out['pois'].append((p, t))
    def way(s, w):
        t = d(w.tags)
        if not t: return
        hw, rw, ba = t.get('highway'), t.get('railway'), t.get('barrier')
        if not (hw in HW or rw in ('subway', 'light_rail', 'rail', 'tram') or ba in ('fence', 'wall', 'hedge', 'city_wall', 'retaining_wall', 'guard_rail') or t.get('man_made') == 'bridge'): return
        try: p = [(n.lon, n.lat) for n in w.nodes]; ids = [n.ref for n in w.nodes]
        except osmium.InvalidLocationError: return
        if len(p) < 2: return
        if hw in HW: out['roads'].append((p, {k: t[k] for k in KEEP_HW if k in t}, w.id, ids))
        elif rw in ('subway', 'light_rail', 'rail', 'tram'): out['rails'].append((p, {k: t[k] for k in KEEP_RW if k in t}, w.id, ids))
        elif ba: out['barriers'].append((p, t.get('barrier'), t.get('height')))
    def area(s, a):
        t = d(a.tags); lu = t.get('leisure') or t.get('landuse') or t.get('natural'); b = t.get('building') or t.get('building:part')
        water = t.get('natural') == 'water' or t.get('waterway') in ('riverbank', 'dock') or t.get('landuse') == 'basin'
        poi = 'name' in t and any(k in t for k in POI) or t.get('historic'); br = t.get('man_made') == 'bridge'; plat = t.get('railway') == 'platform' or t.get('public_transport') == 'platform'
        special = b and (t.get('min_height') or t.get('building:min_level') or b in ('roof', 'train_station', 'church', 'cathedral') or t.get('name') or t.get('layer') or t.get('building:colour') or t.get('building:levels'))
        if not (lu in GREEN or water or special or poi or br or plat): return
        rings = []
        try:
            for o in a.outer_rings(): rings.append(([(n.lon, n.lat) for n in o], [[(n.lon, n.lat) for n in i] for i in a.inner_rings(o)]))
        except osmium.InvalidLocationError: return
        if not rings: return
        if water: out['areas'].append((rings, 'water', t.get('name')))
        elif br: out['areas'].append((rings, 'bridge', t.get('layer')))
        elif plat: out['platforms'].append((rings, t))
        elif lu in GREEN and not b: out['areas'].append((rings, lu, t.get('name')))
        if special: out['builds'].append((rings, {k: v for k, v in t.items() if k.startswith(('building', 'roof', 'min_height', 'height', 'layer', 'name', 'addr:', 'start_date', 'amenity', 'tourism'))}))
        if poi and lu not in ('grass', 'wood'): r = rings[0][0]; out['pois'].append(((sum(x for x, _ in r) / len(r), sum(y for _, y in r) / len(r)), t))
    def relation(s, r):
        t = d(r.tags)
        if t.get('type') == 'route' and t.get('route') in ('bus', 'tram', 'subway', 'light_rail', 'train', 'ferry'): out['routes'].append((t.get('route'), t.get('ref'), t.get('name'), t.get('colour'), r.id, [m.ref for m in r.members if m.type == 'w' and m.role in ('', 'forward', 'backward')], t.get('to')))
H().apply_file(sys.argv[1], locations=True, idx='flex_mem')
def utm(ps): a = np.array(ps, float).reshape(-1, 2); x, y = T.transform(a[:, 0], a[:, 1]); return np.c_[x, y]
def ok(a): return ((a[:, 0] > E0) & (a[:, 0] < E1) & (a[:, 1] > N0) & (a[:, 1] < N1)).any()
R = {}
for k in ('roads', 'rails', 'barriers'): R[k] = [(q, *x[1:]) for x in out[k] for q in [utm(x[0])] if ok(q)]
for k in ('pois', 'entrances', 'stops'): R[k] = [(q[0], *x[1:]) for x in out[k] for q in [utm([x[0]])] if ok(q)]
for k in ('areas', 'builds', 'platforms'): R[k] = [([(utm(o), [utm(i) for i in h]) for o, h in x[0]], *x[1:]) for x in out[k] if ok(utm(x[0][0][0]))]
q = utm(out['trees']); R['trees'] = q[(q[:, 0] > E0) & (q[:, 0] < E1) & (q[:, 1] > N0) & (q[:, 1] < N1)]
ids = {x[2] for x in R['roads']} | {x[2] for x in R['rails']}; R['routes'] = [r for r in out['routes'] if sum(i in ids for i in r[5]) > 4]
pickle.dump(R, open(sys.argv[2], 'wb')); print({k: len(v) for k, v in R.items()})
