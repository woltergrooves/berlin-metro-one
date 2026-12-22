#!/usr/bin/env python3
"""Berlin Life — props and vehicles (22 Dec 2026).
Takes the source models (see docs/CREDITS-3D.md; ids = Sketchfab/Objaverse ids, names = Poly Haven), puts them in metres on y=0 facing +z,
drops what we do not need, merges plain materials into vertex colours, reduces them and writes one small GLB each.
  python3 build_props.py <folder with source .glb> <out folder> [name …]      then: node pack_props.mjs <out> <public/assets/props>
"""
import bpy, sys, os, math, re
from mathutils import Matrix, Vector
SRC, OUT, ONLY = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(OUT, exist_ok=True)
# name: (source, size along 'axis' in m, axis h/w/d/l(ongest horizontal), yaw in degrees, triangles, options)
P = {
 # cars (length along x afterwards = yaw so the nose points to +x)
 'car_hatch':  ('055ff8a2', 4.05, 'l', 0, 5200, dict(drop='INTERIOR', glass='GLASS', paint='body', car=1)),
 'car_sedan':  ('7fd6e157', 4.75, 'l', 0, 5200, dict(drop='void', glass='solar_glass$', paint='solar_body', car=1)),
 'car_wagon':  ('c14f271c', 4.75, 'l', 0, 5600, dict(car=1, glass=r'^\.004|^\.007', paint=r'^\.002')),
 'car_van':    ('98d85b40', 5.15, 'l', 0, 1138, dict(car=1, paint='Default')),
 'car_old':    ('eea27638', 4.55, 'l', 0, 5200, dict(car=1, drop='void', glass='^glass', paint='^body')),
 'car_suv':    ('2866efdf', 4.35, 'l', 0, 5400, dict(car=1, drop='void', glass='glass$', paint='dust_body')),
 'bus':        ('14fe03d7', 12.0, 'l', 0, 15000, dict(car=1, glass='^glass', drop='^seat$|^wood', tex='bvg')),
 # stations
 'bench_slat': ('118e358d', 2.0, 'l', 0, 800, {}),
 'bench_row':  ('e23d79c1', 2.4, 'l', 0, 2164, {}),
 'ticket':     ('94a9a301', 1.95, 'h', 0, 345, dict(drop='bwegt', split=0, pieces=2, tex='machine')),
 'snack':      ('3c6de8d5', 1.95, 'h', 0, 5200, dict(glass='^glass', double=True, tex='snack')),
 'bin':        ('cb486920', 0.9, 'h', 0, 3000, dict(tex='grey', paint='.')),
 'hose':       ('befe1881', 0.8, 'h', 0, 2200, {}),
 'camera':     ('security_camera_02', 0.42, 'l', 0, 1300, {}),
 'signal':     ('45468d00', 2.4, 'h', 0, 1966, {}),
 'bottles':    ('c5c009d8', 0.27, 'h', 0, 456, dict(split=0)),
 'bottles2':   ('c5c009d8', 0.3, 'h', 0, 456, dict(split=1)),
 'extinguisher': ('5676b179', 0.6, 'h', 0, 1400, {}),
 # street
 'bench_city': ('973507d6', 1.7, 'l', 0, 1600, {}),
 'shelter':    ('f0e7ff79', 4.0, 'l', 0, 2100, dict(drop='floor|trash', glass='^glass')),
 'bike':       ('692d4d15', 1.8, 'l', 0, 4200, {}),
 'bike_old':   ('197dd882', 1.8, 'l', 0, 4200, {}),
 'scooter':    ('93a1f690', 1.15, 'l', 0, 1400, {}),
 'stand':      ('c4aae071', 0.85, 'h', 0, 700, {}),
 'wheelie':    ('7cce16ad', 1.08, 'h', 0, 1572, dict(tex='grey', paint='.')),
 'dumpster':   ('c0b27fe9', 1.35, 'h', 0, 2400, {}),
 'post':       ('5ed61d20', 1.4, 'h', 0, 2000, {}),
 'cabinet':    ('02f10719', 1.35, 'h', 0, 960, {}),
 'cabinet2':   ('utility_box_02', 1.15, 'h', 0, 1200, {}),
 'light_car':  ('30f36147', 3.4, 'h', 0, 2400, {}),
 'light_ped':  ('2f720ea6', 3.0, 'h', 0, 1491, {}),
 'lamp_old':   ('6881aa1e', 4.6, 'h', 0, 3600, {}),
 'lamp':       ('street_lamp_01', 6.2, 'h', 0, 2600, {}),
 'hydrant':    ('fire_hydrant', 0.8, 'h', 0, 1800, dict(split=0, pieces=2)),
 'phone':      ('a81d24f5', 2.2, 'h', 0, 6500, dict(ground=(.16, .62))),
 'cafe':       ('outdoor_table_chair_set_01', 1.8, 'l', 0, 3600, {}),
 'parasol':    ('d6c9705a', 2.6, 'h', 0, 1200, {}),
 'planter':    ('planter_box_02', 1.25, 'l', 0, 900, {}),
 'trashbag':   ('trashbag', 0.55, 'h', 0, 1100, {}),
 'carton':     ('cardboard_box_01', 0.5, 'l', 0, 500, {}),
 'manhole':    ('water_manhole_cover', 0.7, 'l', 0, 700, {}),
 'monobloc':   ('plastic_monobloc_chair_01', 0.85, 'h', 0, 1500, {}),
 'aircon':     ('exterior_aircon_unit', 0.9, 'l', 0, 1500, dict(split=0)),
 # the U1 on the viaduct at Kottbusser Tor: the game's own HK train, reduced (gunzip bvg-hk.glb.gz into the source folder)
 'ubahn':      ('bvg-hk', 24.94, 'l', 0, 9000, {}),
 # shop
 'crate':      ('1e1e7710', 0.42, 'l', 0, 3400, {}),
 'fridge':     ('f146f66f', 2.0, 'h', 0, 2600, {}),
 'doner':      ('cb7d6cae', 1.05, 'h', 0, 2122, {}),
 'goods':      ('15db5f6f', 1.88, 'h', 0, 9000, {}),
 'counter':    ('e15d0e48', 1.9, 'l', 0, 2600, {}),
}
for k in [k for k in P if P[k][5].get('car')]: v = P[k]; P[k + '_lo'] = (*v[:4], 5200 if k == 'bus' else 2500, v[5])   # seen from further away
def bbox(o):
    v = [o.matrix_world @ Vector(c) for c in o.bound_box]; return [min(p[i] for p in v) for i in range(3)], [max(p[i] for p in v) for i in range(3)]
def bsdf(m): return next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None) if m and m.use_nodes else None
def textured(m):
    if not m or not m.use_nodes: return False
    b = bsdf(m)
    if b and b.inputs['Base Color'].links: return True
    if b: return False                       # plain colour; other textures are relief or gloss
    im = next((n for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image), None)
    if not im: return False
    if not b: b = m.node_tree.nodes.new('ShaderNodeBsdfPrincipled'); out = next(n for n in m.node_tree.nodes if n.type == 'OUTPUT_MATERIAL'); m.node_tree.links.new(b.outputs[0], out.inputs[0])
    m.node_tree.links.new(im.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .85
    for l in list(b.inputs['Emission Color'].links): m.node_tree.links.remove(l)
    b.inputs['Emission Strength'].default_value = 0; return True
def build(name):
    src, size, axis, yaw, tris, o = P[name]
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{SRC}/{src}.glb')
    ms = [x for x in bpy.data.objects if x.type == 'MESH' and len(x.data.polygons)]
    for x in ms:
        w = x.matrix_world.copy(); x.parent = None; x.matrix_world = w
        if x.data.users > 1: x.data = x.data.copy()
        x.modifiers.clear()
        if x.data.shape_keys: x.shape_key_clear()
        x.data.transform(w); x.matrix_world = Matrix()
        if w.determinant() < 0: x.data.flip_normals()
    for x in [x for x in bpy.data.objects if x.type != 'MESH']: bpy.data.objects.remove(x)
    # one mesh
    for x in bpy.data.objects: x.select_set(x in ms)
    bpy.context.view_layer.objects.active = ms[0]; bpy.ops.object.join() if len(ms) > 1 else None; ob = bpy.context.view_layer.objects.active; me = ob.data
    # drop faces by material name
    import bmesh
    def matname(i): m = me.materials[i] if i < len(me.materials) else None; return m.name if m else ''
    if o.get('drop'):
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if re.search(o['drop'], matname(f.material_index))], context='FACES'); bm.to_mesh(me); bm.free()
    if 'split' in o:   # keep the n-th piece, ordered along the longest horizontal side
        bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); xs = [v.co for v in bm.verts]; ext = [max(c[i] for c in xs) - min(c[i] for c in xs) for i in (0, 1)]; ax = 0 if ext[0] > ext[1] else 1
        cs = sorted(c[ax] for c in xs); gaps = sorted(((cs[i + 1] - cs[i], (cs[i + 1] + cs[i]) / 2) for i in range(len(cs) - 1)), reverse=True); big = gaps[:o['pieces'] - 1] if 'pieces' in o else [g for g in gaps if g[0] > ext[ax] * .04] or gaps[:1]; cut = sorted(g[1] for g in big); lo = ([-1e9] + cut)[o['split']]; hi = (cut + [1e9])[o['split']]
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not lo < v.co[ax] < hi], context='VERTS'); bm.to_mesh(me); bm.free()
    me.transform(Matrix.Rotation(math.radians(yaw + YAW.get(name.replace('_lo', ''), 0)), 4, 'Z'))
    lo, hi = bbox(ob); me.update(); xs = [v.co for v in me.vertices]; lo = [min(c[i] for c in xs) for i in range(3)]; hi = [max(c[i] for c in xs) for i in range(3)]; d = [hi[i] - lo[i] for i in range(3)]
    k = size / {'h': d[2], 'w': d[0], 'd': d[1], 'l': max(d[0], d[1])}[axis]
    me.transform(Matrix.Diagonal((k, k, k, 1)) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2])))
    if o.get('ground'):                       # scanned pavement round the object
        h, r = o['ground']; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().z < h and f.calc_center_median().xy.length > r], context='FACES'); bm.to_mesh(me); bm.free()
    # reduce
    me.update(); n = sum(len(p.vertices) - 2 for p in me.polygons)
    if n > tris * 1.05:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004); bm.to_mesh(me); bm.free()
        q = ob.modifiers.new('d', 'DECIMATE'); q.ratio = tris / n; q.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='d'); me = ob.data
    # materials: Paint (instance colour) · Glass · textured ones · everything plain in one vertex-coloured 'Flat'
    paint = o.get('paint'); glass = o.get('glass'); mats = [m for m in me.materials]
    col = me.color_attributes.get('Color') or me.color_attributes.new('Color', 'BYTE_COLOR', 'CORNER')
    for a in [a for a in me.color_attributes if a.name != col.name]: me.color_attributes.remove(a)
    col = me.color_attributes['Color']
    def new(nm, c=(1, 1, 1, 1), r=.5, mt=0): m = bpy.data.materials.new(nm); m.use_nodes = True; b = bsdf(m); b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = mt; return m
    kinds = []; flat = {}
    for m in mats:
        nm = m.name if m else ''; b = bsdf(m); c = tuple(b.inputs['Base Color'].default_value) if b else (.8, .8, .8, 1); al = b.inputs['Alpha'].default_value if b else 1
        if glass and re.search(glass, nm): kinds.append(('Glass', None))
        elif paint and re.search(paint, nm): kinds.append(('Paint', m if textured(m) else None))
        elif textured(m): kinds.append(('Tex', m))
        else:
            if o.get('tex') == 'bvg' and max(c[:3]) > .5 and nm not in ('chrome', 'light', 'standard11111'): c = (.86, .5, .004, 1)
            r = b.inputs['Roughness'].default_value if b else .6; mt = b.inputs['Metallic'].default_value if b else 0; kinds.append(('Metal' if mt > .75 and r < .4 else 'Flat', c))
    tgt = {}; order = []; WH = {}
    def slot(key, make):
        if key not in tgt: tgt[key] = len(order); order.append(make())
        return tgt[key]
    ps = []; axles = []
    if o.get('car') and not name.startswith('bus'):
        low = sorted(v.co.x for v in me.vertices if v.co.z < .06); mid = (low[0] + low[-1]) / 2; axles = [sum(q) / len(q) for q in ([x for x in low if x < mid], [x for x in low if x >= mid]) if q]
    def in_wheel(p): c = p.center; return any((c.x - a) ** 2 + (c.z - .32) ** 2 < .3 ** 2 for a in axles)
    for p in me.polygons:
        k_, x = kinds[p.material_index] if p.material_index < len(kinds) else ('Flat', (.8, .8, .8, 1)); v = (1, 1, 1, 1)
        if k_ == 'Paint' and in_wheel(p):
            if x is None: k_ = 'Metal'; x = (.42, .43, .45, 1)
            else: k_ = 'Tex'; x = WH.get(x.as_pointer()) or WH.setdefault(x.as_pointer(), x.copy()); bsdf(x).inputs['Metallic'].default_value = .35   # (differs from the paint, so packing keeps them apart)
        if k_ == 'Glass': s = slot('Glass', lambda: new('Glass', (.02, .03, .035, 1), .06, .3))
        elif k_ == 'Paint' and x is None: s = slot('Paint', lambda: new('Paint', (1, 1, 1, 1), .28, .15))
        elif k_ == 'Paint': s = slot('Paint', lambda: (setattr(x, 'name', 'Paint'), x)[1])
        elif k_ == 'Tex': s = slot(x.name, lambda: x)
        elif k_ == 'Metal': s = slot('Metal', lambda: new('Metal', (1, 1, 1, 1), .28, .9)); v = x
        else: s = slot('Flat', lambda: new('Flat', (1, 1, 1, 1), .55, 0)); v = x
        ps.append(s)
        for li in p.loop_indices: col.data[li].color = v
    me.materials.clear()
    for m in order: me.materials.append(m)
    for p, s in zip(me.polygons, ps): p.material_index = s
    for m in order:
        b = bsdf(m)
        if m.name.startswith(('Flat', 'Metal')):
            t = m.node_tree; a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Color'; t.links.new(a.outputs['Color'], b.inputs['Base Color'])
        m.use_backface_culling = not o.get('double', False)
    if o.get('tex'):
        for m in order: retint(m, o['tex'])
    ob.name = me.name = name; me.color_attributes.active_color = col
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb', export_image_format='AUTO', export_vertex_color='MATERIAL', export_animations=False, export_tangents=False)
    print('PROP', name, 'tri', sum(len(p.vertices) - 2 for p in me.polygons), 'mats', [m.name for m in order], 'size %.2f %.2f %.2f' % (ob.dimensions.x, ob.dimensions.z, ob.dimensions.y), flush=True)
def retint(m, how):
    import numpy as np
    for n in m.node_tree.nodes:
        if n.type != 'TEX_IMAGE' or not n.image: continue
        if not any(l.to_socket.name in ('Base Color', 'Color', 'A', 'B', 'Emission Color') or l.to_node.type in ('MIX', 'SEPARATE_COLOR') and l.to_node.type == 'MIX' for l in n.outputs['Color'].links): continue
        im = n.image; w, h = im.size; a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); a = a.reshape(-1, 4); c = a[:, :3]; mx, mn = c.max(1), c.min(1); L = c @ np.array([.3, .5, .2], 'f4')
        if how == 'grey': g = np.clip((mx - np.percentile(mx, 3)) / max(.05, np.percentile(mx, 97) - np.percentile(mx, 3)), 0, 1) * .8 + .12; c[:] = g[:, None]
        if how == 'bvg':
            blue = (c[:, 2] > c[:, 0] + .06); light = ~blue & (mx > .34); y = np.array([.94, .74, .06], 'f4'); c[light] = y * np.clip(mx[light, None] * 1.05, .5, 1); c[blue] = L[blue, None] * .9 + .1
        if how == 'machine':                  # BVG house style: yellow casing, dark details
            sat = (mx - mn) / np.maximum(mx, .02); y = np.array([.93, .74, .05], 'f4'); light = (mx > .62) & (sat < .2); c[light] = y * np.clip(mx[light, None] * 1.05, .4, 1)
        if how == 'snack' and m.name.startswith('Material.001'):
            red = (c[:, 0] > c[:, 1] * 1.35) & (c[:, 0] >= c[:, 2] * .95); pur = (c[:, 2] > c[:, 1] * 1.15) & ~red; y = np.array([.9, .7, .05], 'f4'); c[red] = y * np.clip(mx[red, None] * 1.25, .3, 1); c[pur] = L[pur, None] * .45 + .03
        if how == 'machine':                  # take out the logos of another region, put the operator's letters there
            from PIL import Image, ImageDraw, ImageFont
            q = Image.fromarray((np.clip(a.reshape(h, w, 4)[::-1, :, :3], 0, 1) * 255).astype('uint8')); d = ImageDraw.Draw(q); f = w / 700; yel = q.getpixel((int(300 * f), int(250 * f))); gry = q.getpixel((int(410 * f), int(320 * f)))
            d.rectangle([v * f for v in (246, 335, 362, 396)], fill=yel); d.rectangle([v * f for v in (246, 93, 363, 154)], fill=yel); d.rectangle([v * f for v in (364, 93, 448, 156)], fill=gry)
            t = Image.new('RGB', (int(96 * f), int(40 * f)), yel); ImageDraw.Draw(t).text((t.width / 2, t.height / 2), 'BVG', fill=(20, 22, 24), anchor='mm', font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int(34 * f))); q.paste(t.transpose(Image.FLIP_LEFT_RIGHT).rotate(180), (int(256 * f), int(346 * f)))
            c[:] = (np.asarray(q, 'f4') / 255)[::-1].reshape(-1, 3)
        im.pixels.foreach_set(a.ravel()); im.update(); im.pack()
# extra turn per model so that the front looks to +z (cars: nose to +x)
YAW = {}
yf = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'yaw.json')
if os.path.exists(yf): import json; YAW = json.load(open(yf))
for n in ONLY or P:
    try: build(n)
    except Exception as e: import traceback; traceback.print_exc(); print('FAIL', n, e, flush=True)
