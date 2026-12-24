#!/usr/bin/env python3
"""Berlin Life — the cars you can own (roadmap 13c, 24 Dec 2026). One file per kind, made of parts, with wheels of their own.
Sources: Objaverse / Sketchfab, CC BY 4.0, see docs/CREDITS-3D.md. No maker's badges: whatever stands on the car comes from src/data/carNames.js.
  pip install bpy ; python3 build_own_cars.py <folder with source .glb> <out folder> [kind …]      then: node pack_own_cars.mjs <out> <public/assets/cars>
What comes out (glTF: nose to +x, y up, on the ground, middle of the car at 0): body · hood · trunk · bumper_f · bumper_r · doors_l · doors_r · wheel (right-hand one, hub at 0)
and empty nodes hub_fl hub_fr hub_rl hub_rr (scale = size against `wheel`), plate_f, plate_r (−z of the node looks into the car).
"""
import bpy, bmesh, sys, os, re, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
SRC, OUT, ONLY = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(OUT, exist_ok=True)
JUNK = r'badge|numberplate|engine(?!_bay)|hood_inner|fender.*inner|gearknob|shadow|clearcoat|suspension'
# kind: source, length in m, turn in degrees so that the nose looks to +x, paint = material that takes the colour, h = height of the plates [front, back] in m
C = {
 'banger': dict(src='e2678da9', L=4.75, turn=180, paint='^Bodycolor', h=(.42, .68)),
 'city':   dict(src='122a22d2', L=3.86, turn=180, paint='^body', h=(.42, .74)),
 'taxi':   dict(src='5c17c582', L=4.62, turn=180, paint='^Bodycolor', h=(.42, .72)),
 'stroke': dict(src='b2506c44', L=3.55, turn=180, paint='initialShadingGroup', h=(.36, .565), wheel=r'^$', islands=.27, junk='Object_9$'),
 'estate': dict(src='aa0becb6', L=4.85, turn=180, paint='^Body', h=(.44, .44)),
 'hatch':  dict(src='055ff8a2', L=4.05, turn=180, paint='_body', h=(.40, .78)),
 'van':    dict(src='1c9a72bc', L=4.75, turn=180, paint='eurovan', h=(.50, .62), wheel=r'^$', islands=.34),
 'volt':   dict(src='1fc5596c', L=3.35, turn=180, paint='Material_1407', h=(.38, .62), wheel='stamp'),
 'family': dict(src='7fd6e157', L=4.75, turn=180, paint='solar_body', h=(.45, .84)),
 'cabrio': dict(src='194ab469', L=4.60, turn=180, paint='^material$|CarBackface|Metallic_White', h=(.40, .62), wheel=r'Object_(9[468]|10[02468]|100)$', junk=r'Object_(10|12|18|16|113|75|77|33|29)$', cut={'Object_5': .035, 'Object_6': .035}),
 'hot':    dict(src='97b15b06', L=3.95, turn=180, paint='^body', h=(.42, .74)),
 'saloon': dict(src='95f32d0d', L=4.90, turn=180, paint=r'Material\.018', h=(.42, .92), wheel=r'Object_(5|7|9|11|13|16|18|20|22|24|27|29|31|33|35|38|40|42|44|46)$', junk=r'Object_(96|98|100|102|50|52|54|56|58|60)$', glass=r'Material\.019|Material\.061', most=22000),
 'suv':    dict(src='2866efdf', L=4.40, turn=180, paint='dust_body', h=(.50, .86)),
 'coupe':  dict(src='22abe528', L=4.55, turn=90, paint='^body', h=(.42, .80)),
 'sport':  dict(src='3ab97705', L=4.45, turn=180, paint='bodycolour', h=(.36, .62)),
 'super':  dict(src='0a20e49a', L=4.65, turn=-90, paint='car_body', h=(.34, .52), wheel='car_wheel', most=24000),
}
PART = [('bumper_f', r'bumper_?front|bumper_?f'), ('bumper_r', r'bumper_?rear'), ('hood', r'^hood'), ('trunk', r'^trunk|door_rear_'), ('doors', r'door')]
GLASS = r'GLASS_CLEAN|^glass$|_glass$|^GLASS$|CarGlass|car_glass|aiStandardSurface1SG'
def bsdf(m): return next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m and m.node_tree else None
def box(P): return P.min(0), P.max(0)
def pts(o): a = np.empty(len(o.data.vertices) * 3, 'f8'); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def centers(o): a = np.empty(len(o.data.polygons) * 3, 'f8'); o.data.polygons.foreach_get('center', a); return a.reshape(-1, 3)
def subset(o, keep, name):
    d = o.data.copy(); n = bpy.data.objects.new(name, d); bpy.context.collection.objects.link(n); b = bmesh.new(); b.from_mesh(d); b.faces.ensure_lookup_table(); bmesh.ops.delete(b, geom=[f for f, k in zip(b.faces[:], keep) if not k], context='FACES'); b.to_mesh(d); b.free(); return n
def join(L, name):
    L = [o for o in L if len(o.data.polygons)]
    if not L: return None
    bpy.ops.object.select_all(action='DESELECT')
    for o in L: o.select_set(True)
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    L[0].name = L[0].data.name = name; return L[0]
def islands(o):
    """Number of the loose piece each face belongs to (points at the same spot count as one)."""
    P = pts(o); _, v = np.unique(np.round(P * 500).astype('i8'), axis=0, return_inverse=True); v = v.ravel(); up = np.arange(v.max() + 1)
    def find(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    F = [[v[k] for k in p.vertices] for p in o.data.polygons]
    for f in F:
        a = find(f[0])
        for k in f[1:]: up[find(k)] = a
    return np.array([find(f[0]) for f in F])
def paintmap(kind, f):
    """super: the source keeps its green paint in a second picture (gloss colour). Both in one: pure green = paint (OwnCar.js gives it the colour)."""
    import json, struct, io; from PIL import Image
    r = open(f, 'rb').read(); n = struct.unpack_from('<I', r, 12)[0]; d = json.loads(r[20:20 + n]); g = next(m for m in d['materials'] if m['name'] == 'car_body')['extensions']['KHR_materials_pbrSpecularGlossiness']
    def im(t): i = d['textures'][t['index']]['source']; v = d['bufferViews'][d['images'][i]['bufferView']]; o = 20 + n + 8 + v.get('byteOffset', 0); return np.asarray(Image.open(io.BytesIO(r[o:o + v['byteLength']])).convert('RGB').resize((1024, 512)), 'f4') / 255
    a, b = im(g['diffuseTexture']), im(g['specularGlossinessTexture']); paint = np.clip((b[..., 1] - np.maximum(b[..., 0], b[..., 2])) * 5, 0, 1)[..., None]; c = np.maximum(a, b * .45) * (1 - paint) + np.array([0, .8, 0], 'f4') * paint; p = f'{OUT}/{kind}_map.png'; Image.fromarray((np.clip(c, 0, 1) * 255).astype('uint8')).save(p); return p
def build(kind):
    q = C[kind]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f"{SRC}/{q['src']}.glb")
    ms = [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.polygons)]
    for o in ms:
        w = o.matrix_world.copy(); o.parent = None
        if o.data.users > 1: o.data = o.data.copy()
        o.data.transform(w); o.matrix_world = Matrix(); o.modifiers.clear()
        if w.determinant() < 0: o.data.flip_normals()
    junk = re.compile(JUNK, re.I); more = re.compile(q.get('junk', '^$')); gone = [o for o in ms if junk.search(o.name) or more.search(o.name)]; ms = [o for o in ms if o not in gone]
    for o in gone: bpy.data.objects.remove(o)
    T = Matrix.Rotation(math.radians(q['turn']), 4, 'Z')
    for o in ms: o.data.transform(T)
    lo, hi = box(np.concatenate([pts(o) for o in ms])); s = q['L'] / (hi[0] - lo[0]); T = Matrix.Scale(s, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))
    for o in ms: o.data.transform(T)
    for o in ms:   # a convertible: of the roof and the glass only what stands in front of the driver
        if o.name in q.get('cut', {}): K = centers(o); n = subset(o, K[:, 0] > q['cut'][o.name] * q['L'], o.name + '_f'); ms[ms.index(o)] = n; bpy.data.objects.remove(o)
    # materials: what they are for
    paint, glass = re.compile(q['paint']), re.compile(q.get('glass', GLASS))
    for m in bpy.data.materials:
        b = bsdf(m)
        if not b: continue
        tex = bool(b.inputs['Base Color'].links); b.inputs['Coat Weight'].default_value = 0; base = m.name
        if glass.search(base):
            for l in list(b.inputs['Base Color'].links) + list(b.inputs['Alpha'].links): m.node_tree.links.remove(l)
            b.inputs['Base Color'].default_value = (.02, .03, .035, 1); b.inputs['Alpha'].default_value = .42; b.inputs['Roughness'].default_value = .05; b.inputs['Metallic'].default_value = .2; m.name = 'Glass'
        elif paint.search(base):
            if kind == 'super':
                for t in m.node_tree.nodes:
                    if t.type == 'TEX_IMAGE' and any(l.to_socket.name in ('Base Color', 'A', 'B', 'Color') for l in t.outputs['Color'].links): t.image = bpy.data.images.load(paintmap(kind, f"{SRC}/{q['src']}.glb"))
            m.name = 'PaintTex' if tex else 'Paint'; tex or setattr(b.inputs['Base Color'], 'default_value', (1, 1, 1, 1))
        elif re.search(r'light', base, re.I) and tex: m.name = 'Lamp_' + base[:12]
        for k in ('Normal', 'Metallic', 'Roughness'):   # relief and gloss maps: too much for what you see of them
            for l in list(b.inputs[k].links):
                m.node_tree.links.remove(l)
                if k == 'Metallic': b.inputs[k].default_value = .3 if re.search(r'rim|chrome', base, re.I) else .05
                if k == 'Roughness': b.inputs[k].default_value = .42
    # the wheels
    rx = re.compile(q.get('wheel', r'^wheel'), re.I); W, body = [], []
    for o in ms: (W if rx.search(o.name) else body).append(o)
    if q.get('islands'):
        r = q['islands'] * 1.12; new = []
        for o in body:
            I = islands(o); K = centers(o); P = pts(o); F = [list(p.vertices) for p in o.data.polygons]; mask = np.zeros(len(F), bool)
            for i in np.unique(I):
                f = np.nonzero(I == i)[0]; a, b = box(P[np.unique(np.concatenate([F[k] for k in f]))]); c = (a + b) / 2; d = b - a
                if c[2] < r * 1.25 and a[2] < r * 1.0 and d[0] < 2.3 * r and d[2] < 2.3 * r and d[1] < .4 and abs(c[1]) > .42 and abs(c[0]) > .7 and abs(d[0] - d[2]) < .3 * max(d[0], .12): mask[f] = True
            if mask.any(): W.append(subset(o, mask, 'w')); new.append(subset(o, ~mask, o.name + '_b')); bpy.data.objects.remove(o)
            else: new.append(o)
        body = new
    Q = {k: [] for k in ('fl', 'fr', 'rl', 'rr')}
    for o in W:
        K = centers(o)
        for k in Q:
            m = ((K[:, 0] > 0) == (k[0] == 'f')) & ((K[:, 1] > 0) == (k[1] == 'l'))
            if m.any(): Q[k].append(subset(o, m, k))
        bpy.data.objects.remove(o)
    hubs = {}
    for k in Q: o = join(Q[k], k); a, b = box(pts(o)); hubs[k] = ((a + b) / 2, (b - a)[2] / 2, o)
    c, R0, wheel = hubs['rr']; wheel.data.transform(Matrix.Translation(Vector(-c))); wheel.name = wheel.data.name = 'wheel'
    out = [wheel]
    for k, (p, r, o) in hubs.items():
        e = bpy.data.objects.new('hub_' + k, None); bpy.context.collection.objects.link(e); e.location = p; e.scale = [r / R0] * 3; out.append(e)
        if o is not wheel: bpy.data.objects.remove(o)
    # the other parts
    G = {}
    for o in body:
        n = next((p for p, x in PART if re.search(x, o.name, re.I)), 'body')
        if n == 'doors':
            K = centers(o)
            for side, m in (('doors_l', K[:, 1] > 0), ('doors_r', K[:, 1] <= 0)):
                if m.any(): G.setdefault(side, []).append(subset(o, m, side))
            bpy.data.objects.remove(o)
        else: G.setdefault(n, []).append(o)
    parts = [join(L, n) for n, L in G.items()]; parts = [p for p in parts if p]; n0 = sum(len(p.vertices) - 2 for o in parts for p in o.data.polygons)
    if n0 > q.get('most', 1e9):
        for o in parts: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = q['most'] / n0
    nw = sum(len(p.vertices) - 2 for p in wheel.data.polygons)
    if nw > 1800: m = wheel.modifiers.new('d', 'DECIMATE'); m.ratio = 1800 / nw
    for o in list(bpy.data.objects):
        if o not in out and o not in parts: bpy.data.objects.remove(o)
    for o in parts: n = o.name.split('.')[0]; o.name = o.data.name = n
    out += parts
    # plates: where the skin is, straight ahead
    dg = bpy.context.evaluated_depsgraph_get(); V, F = [], []
    for o in parts:
        n = len(V); V += [v.co for v in o.data.vertices]; F += [[n + k for k in p.vertices] for p in o.data.polygons]
    tree = BVHTree.FromPolygons(V, F); hl = q['L'] / 2
    for name, sx, h in (('plate_f', 1, q['h'][0]), ('plate_r', -1, q['h'][1])):
        hit = max((sx * p.x for y in (-.2, -.1, 0, .1, .2) for dz in (-.045, 0, .045) for p in [tree.ray_cast(Vector((sx * (hl + 1), y, h + dz)), Vector((-sx, 0, 0)))[0]] if p), default=hl); up, dn = (tree.ray_cast(Vector((sx * (hl + 1), 0, h + dz)), Vector((-sx, 0, 0)))[0] for dz in (.05, -.05))
        tilt = math.atan2(sx * (dn.x - up.x), .1) if up and dn else 0; tilt = max(-.35, min(.5, tilt)) if abs(tilt) < .8 else 0
        e = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(e); e.location = (sx * (hit + .012), 0, h); e.rotation_euler = (0, -tilt * sx, 0 if sx > 0 else math.pi); out.append(e)
    for o in out:
        if o.type == 'MESH':
            o.data.materials.update()
            for a in list(o.data.color_attributes): o.data.color_attributes.remove(a)
            while len(o.data.uv_layers) > 1: o.data.uv_layers.remove(o.data.uv_layers[-1])
    bpy.ops.object.select_all(action='DESELECT')
    for o in out: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{kind}.glb', use_selection=True, export_apply=True, export_animations=False, export_tangents=False, export_vertex_color='NONE')
    print('CAR', kind, 'tri', n0, 'wheel', nw, 'r %.3f' % R0, 'hubs', {k: [round(float(x), 2) for x in v[0]] for k, v in hubs.items()}, [(o.name, len(o.data.polygons)) for o in parts], 'H %.2f W %.2f' % ((hi[2] - lo[2]) * s, (hi[1] - lo[1]) * s), flush=True)
for k in ONLY or C:
    try: build(k)
    except Exception as e: import traceback; traceback.print_exc(); print('FAIL', k, e, flush=True)
