#!/usr/bin/env python3
"""Berlin Life — passengers and pedestrians (22 Dec 2026).

Builds the people of the game from the open MakeHuman system: base mesh + macro/detail targets (body and face shape),
CC0/CC-BY clothes and hair fitted with their .mhclo files, game rig without fingers, one 768 px atlas per person and two
levels of detail that share one skeleton. Output: public/assets/people/<id>.glb + people.json (tint data, bone rest).

Usage: python3 -I build_people.py <sources> <outDir> [id,id,...]
  <sources> holds: mpfb/ (mpfb2 plugin zip), sys/ (makehuman_system_assets), packs/<pack>/ (hair01, pants02, shirts02 …),
  all from https://files.makehumancommunity.org. Needs: pip install bpy numpy pillow.
Credits: docs/CREDITS-3D.md.
"""
import sys, os, json, gzip, glob, math
import numpy as np
from PIL import Image, ImageFilter
import bpy

SRC, OUT = sys.argv[1], sys.argv[2]
ONLY = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
DATA = f'{SRC}/mpfb/mpfb/data'
os.makedirs(OUT, exist_ok=True)

A = 768   # atlas
TILES = {'head': (0, 0, 384, 384), 'top': (384, 0, 384, 384), 'bottom': (0, 384, 384, 384), 'hair': (384, 384, 256, 384),
         'shoes': (640, 384, 128, 128), 'eyes': (640, 512, 128, 64), 'brows': (640, 576, 128, 64), 'hands': (640, 640, 128, 128)}
TRIS = {'head': 1500, 'hands': 420, 'top': 1500, 'bottom': 850, 'shoes': 420, 'hair': 1300, 'eyes': 140, 'brows': 90}

# ── The cast ─────────────────────────────────────────────────────────────────────────────────────────────
# race: weights of the face/body macro targets; w: weight, m: muscle, h: height (−1..1); det: face detail targets
C, AS, AF = 'caucasian', 'asian', 'african'
CAST = {
  'm_parka':   dict(H=1.80, g='male', age='young', race={C: 1}, skin='young_caucasian_male2', eyes='blue', top='male_casualsuit05', shoes='shoes01', hair='short02', brow='eyebrow001', hairc=(0.42, 0.30, 0.2), det={'nose/nose-hump-incr': .4, 'chin/chin-width-incr': .4}),
  'm_hoodie':  dict(H=1.79, g='male', age='young', race={C: .75, AF: .25}, skin='young_caucasian_male', skinc=(0.86, 0.76, 0.66), eyes='brown', top='elvs_hooded_sweat_jacket1', bottom='punkduck_male_classic_jeans', shoes='shoes05', hair='short04', brow='eyebrow009', hairc=(0.09, 0.075, 0.07), det={'nose/nose-hump-incr': .7, 'chin/chin-prominent-incr': .3}),
  'm_shirt':   dict(H=1.74, g='male', age='young', race={AS: 1}, skin='young_asian_male', eyes='brown', top='male_casualsuit03', shoes='shoes06', hair='short01', brow='eyebrow009', hairc=(0.08, 0.075, 0.08), h=-.3, det={'head/head-oval': .5}),
  'm_suit':    dict(H=1.80, g='male', age='mid', race={C: 1}, skin='middleage_caucasian_male', eyes='grey', top='male_elegantsuit01', shoes='shoes04', hair='short02', brow='eyebrow002', hairc=(0.30, 0.27, 0.25), w=.35, det={'head/head-square': .5, 'chin/chin-width-incr': .5}),
  'm_old':     dict(H=1.75, g='male', age='old', race={C: 1}, skin='old_caucasian_male', eyes='lightblue', top='mindfront_knitted_sweater_01', bottom='elvs_male_trouser', shoes='shoes03', hair='short04', brow='eyebrow010', hairc=(0.72, 0.71, 0.69), w=.5, h=-.2, det={'nose/nose-hump-incr': .6}),
  'm_club':    dict(H=1.85, g='male', age='young', race={AF: 1}, skin='young_african_male', eyes='brown', top='elvs_male_shirt_untucked_bd1', bottom='mindfront_male_trousers_1', shoes='shoes03', hair='afro01', brow='eyebrow007', hairc=(0.07, 0.06, 0.06), m=.6, det={'head/head-diamond': .4}),
  'm_staff':   dict(H=1.81, g='male', age='mid', race={C: .9, AF: .1}, skin='middleage_caucasian_male', skinc=(0.93, 0.86, 0.79), eyes='brownlight', top='elvs_male_shirt_tie_tucked1', bottom='elvs_male_trouser', shoes='shoes04', hair='short01', brow='eyebrow003', hairc=(0.16, 0.13, 0.12), w=.3, tint={'top': (0.40, 0.52, 0.68, 1), 'bottom': (0.10, 0.13, 0.2, 1)}, fixed=True),
  'f_sweater': dict(H=1.70, g='female', age='young', race={C: 1}, skin='young_caucasian_female', eyes='green', top='mindfront_knitted_sweater_02', bottom='punkduck_female_tight_jeans', shoes='toigo_ankle_boots_female', hair='bob01', brow='eyebrow004', hairc=(0.44, 0.22, 0.13), det={'head/head-oval': .6}),
  'f_long':    dict(H=1.67, g='female', age='young', race={C: .7, AF: .15, AS: .15}, skin='young_caucasian_female', skinc=(0.88, 0.78, 0.68), eyes='brown', top='janexx_old_female_sweater', bottom='punkduck_female_tight_jeans', shoes='shoes05', hair='culturalibre_hair_01', brow='eyebrow008', hairc=(0.13, 0.09, 0.075), det={'nose/nose-hump-incr': .35}),
  'f_stripe':  dict(H=1.73, g='female', age='young', race={C: 1}, skin='young_caucasian_female2', eyes='blue', top='toigo_fisherman_sweater', bottom='elvs_jeans_straight_leg', shoes='shoes06', hair='ponytail01', brow='eyebrow005', hairc=(0.62, 0.47, 0.29), h=.2, det={'head/head-round': .4}),
  'f_office':  dict(H=1.66, g='female', age='young', race={AS: 1}, skin='young_asian_female', eyes='brown', top='female_elegantsuit01', shoes='toigo_ballet_flats', legs=(0.10, 0.095, 0.11), hair='toigo_blunt_bob', brow='eyebrow008', hairc=(0.07, 0.065, 0.075), h=-.2, det={}),
  'f_old':     dict(H=1.62, g='female', age='old', race={C: 1}, skin='old_caucasian_female', eyes='grey', top='mindfront_lusekofta', bottom='elvs_male_trouser', shoes='toigo_ankle_boots_female', hair='rehmanpolanski_hair_bun_brown', brow='eyebrow010', hairc=(0.66, 0.65, 0.64), w=.5, h=-.4, det={}),
  'f_club':    dict(H=1.71, g='female', age='young', race={AF: .85, C: .15}, skin='young_african_female', eyes='brown', top='elvs_hooded_sweat_jacket1', bottom='elvs_disco_pants_skinny', shoes='toigo_ankle_boots_female', hair='braid01', brow='eyebrow012', hairc=(0.08, 0.065, 0.06), det={'head/head-oval': .5}),
  # A performer in a dark jacket with little lights and a piano-key scarf (outfit only; the face is invented).
  'hoff':      dict(H=1.92, g='male', age='mid', race={C: 1}, skin='young_caucasian_male', eyes='brownlight', top='male_casualsuit05', shoes='shoes03', hair='culturalibre_hair_05', brow='eyebrow009', hairc=(0.27, 0.16, 0.10), h=.7, m=.5, w=-.1, det={'head/head-rectangular': .3}, tint={'top': (0.07, 0.07, 0.08, 1)}, fixed=True),
}
BONES = ['Root', 'pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head', 'clavicle_l', 'upperarm_l', 'lowerarm_l', 'hand_l', 'clavicle_r', 'upperarm_r', 'lowerarm_r', 'hand_r',
         'thigh_l', 'calf_l', 'foot_l', 'ball_l', 'thigh_r', 'calf_r', 'foot_r', 'ball_r']

# ── Files ────────────────────────────────────────────────────────────────────────────────────────────────
def read_obj(path):
    v, vt, faces, groups, g = [], [], [], {}, ''
    for l in open(path, errors='ignore'):
        if l.startswith('v '): v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): vt.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g = l[2:].strip()
        elif l.startswith('f '):
            f = [(int(a[0]) - 1, int(a[1]) - 1 if len(a) > 1 and a[1] else 0) for a in (q.split('/') for q in l.split()[1:])]
            groups.setdefault(g, []).append(len(faces)); faces.append(f)
    return np.array(v), np.array(vt) if vt else np.zeros((1, 2)), faces, groups

BASE_V, BASE_T, BASE_F, BASE_G = read_obj(f'{DATA}/3dobjs/base.obj')

def target(name):
    p = f'{DATA}/targets/{name}.target.gz'
    if not os.path.exists(p): print('  missing target', name); return np.zeros_like(BASE_V)
    d = np.zeros_like(BASE_V)
    for l in gzip.open(p, 'rt'):
        if l.startswith('#') or not l.strip(): continue
        i, x, y, z = l.split(); d[int(i)] = (float(x), float(y), float(z))
    return d

def body_shape(c):
    v = BASE_V.copy(); g = c['g']
    ages = {'young': {'young': 1}, 'old': {'old': 1}, 'mid': {'young': .5, 'old': .5}}[c['age']]
    w, m, h = c.get('w', 0), c.get('m', 0), c.get('h', 0)
    axis = lambda t, lo, mid, hi: {mid: 1 - abs(t), (hi if t > 0 else lo): abs(t)}
    for age, aw in ages.items():
        for r, rw in c['race'].items(): v += target(f'macrodetails/{r}-{g}-{age}') * aw * rw
        for mu, mw in axis(m, 'minmuscle', 'averagemuscle', 'maxmuscle').items():
            for we, ww in axis(w, 'minweight', 'averageweight', 'maxweight').items():
                if aw * mw * ww < 1e-3: continue
                v += target(f'macrodetails/universal-{g}-{age}-{mu}-{we}') * aw * mw * ww
                if abs(h) > 0.01: v += target(f'macrodetails/height/{g}-{age}-{mu}-{we}-{"maxheight" if h > 0 else "minheight"}') * aw * mw * ww * abs(h) * .5
                v += target(f'macrodetails/proportions/{g}-{age}-{mu}-{we}-idealproportions') * aw * mw * ww * .5
    for t, k in {**{'mouth/mouth-angles-up': .35, 'eyebrows/eyebrows-trans-up': .3, 'l-eye': 0}, **c.get('det', {})}.items():
        if k: v += target(t) * k
    return v

def find_asset(name):
    for root in [f'{SRC}/sys/clothes', f'{SRC}/sys/hair', f'{SRC}/sys/eyebrows', f'{SRC}/sys/eyes'] + glob.glob(f'{SRC}/packs/*/clothes') + glob.glob(f'{SRC}/packs/*/hair'):
        if os.path.isdir(f'{root}/{name}'): return f'{root}/{name}'
    raise SystemExit('asset not found: ' + name)

def mhclo(name, v):
    d = find_asset(name); f = glob.glob(f'{d}/*.mhclo')[0]
    obj = mat = None; scale = np.ones(3); rows = []; dele = set(); mode = None
    for l in open(f, errors='ignore'):
        t = l.split()
        if not t or t[0].startswith('#'): continue
        if t[0] == 'obj_file': obj = l.split(None, 1)[1].strip()
        elif t[0] == 'material': mat = l.split(None, 1)[1].strip()
        elif t[0] in ('x_scale', 'y_scale', 'z_scale'):
            k = 'xyz'.index(t[0][0]); scale[k] = abs(v[int(t[1])][k] - v[int(t[2])][k]) / float(t[3])
        elif t[0] == 'verts': mode = 'v'
        elif t[0] == 'delete_verts': mode = 'd'; t = t[1:]
        elif mode == 'v' and t[0].lstrip('-').isdigit():
            rows.append((int(t[0]),) if len(t) == 1 else tuple(int(x) for x in t[:3]) + tuple(float(x) for x in t[3:9]))
            continue
        elif not (t[0].lstrip('-').isdigit()): mode = None if mode == 'd' else mode
        if mode == 'd':
            i = 0
            while i < len(t):
                if not t[i].isdigit(): i += 1; continue
                a = int(t[i])
                if i + 2 < len(t) and t[i + 1] == '-': dele.update(range(a, int(t[i + 2]) + 1)); i += 3
                else: dele.add(a); i += 1
    P = np.zeros((len(rows), 3)); ref = []
    for i, r in enumerate(rows):
        if len(r) == 1: P[i] = v[r[0]]; ref.append(((r[0], 1.),))
        else:
            off = np.array(r[6:9]) if len(r) >= 9 else np.zeros(3)
            P[i] = v[r[0]] * r[3] + v[r[1]] * r[4] + v[r[2]] * r[5] + off * scale
            ref.append(((r[0], r[3]), (r[1], r[4]), (r[2], r[5])))
    ov, ot, of, _ = read_obj(f'{d}/{obj}')
    tex = {}
    mp = f'{d}/{mat}' if mat else (glob.glob(f'{d}/*.mhmat') + [None])[0]
    if mp and not os.path.exists(mp): mp = (glob.glob(f'{d}/*.mhmat') + [None])[0]
    if mp:
        for l in open(mp, errors='ignore'):
            t = l.split(None, 1)
            if len(t) == 2 and t[0] in ('diffuseTexture', 'normalmapTexture', 'aomapTexture', 'diffuseColor'):
                tex[t[0]] = t[1].strip() if t[0] == 'diffuseColor' else os.path.join(d, os.path.basename(t[1].strip()))
    return dict(v=P, t=ot, f=of, ref=ref, dele=dele, tex=tex, name=name)

# ── Weights ──────────────────────────────────────────────────────────────────────────────────────────────
W = np.zeros((len(BASE_V), len(BONES)))
_w = json.load(open(f'{DATA}/rigs/standard/weights.game_engine.json'))['weights']
for b, rows in _w.items():
    k = BONES.index(b) if b in BONES else BONES.index('hand_' + b[-1])
    for i, x in rows: W[i, k] += x
s = W.sum(1); W[s > 0] /= s[s > 0][:, None]; W[s == 0, BONES.index('pelvis')] = 1
RIG = json.load(open(f'{DATA}/rigs/standard/rig.game_engine.json')); RIG = RIG.get('bones', RIG)
def joint(e, v):
    st = e.get('strategy')
    if st == 'CUBE': idx = sorted({i for f in BASE_G[e['cube_name']] for i, _ in BASE_F[f]}); return v[idx].mean(0)
    if st == 'VERTEX': return v[e['vertex_index']]
    if st == 'MEAN': return v[e['vertex_indices']].mean(0)
    raise SystemExit('strategy ' + str(st))

# Relaxed hands: curl the fingers before the mesh is built (the rig has no finger bones).
FW = {b: np.array([[i, x] for i, x in rows]) for b, rows in _w.items() if b.split('_')[0] in ('index', 'middle', 'ring', 'pinky', 'thumb')}
def rot(axis, a):
    x, y, z = axis; c, s_ = math.cos(a), math.sin(a); K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); return np.eye(3) + s_ * K + (1 - c) * K @ K
def curl(v):
    out = v.copy()
    for s_ in 'lr':
        J = {f: [joint(RIG[f'{f}_0{k}_{s_}']['head'], v) for k in (1, 2, 3)] for f in ('index', 'middle', 'ring', 'pinky', 'thumb')}
        fwd = J['middle'][2] - J['middle'][0]; fwd /= np.linalg.norm(fwd); side = J['index'][0] - J['pinky'][0]; side -= fwd * side.dot(fwd); side /= np.linalg.norm(side)
        n = np.cross(fwd, side); 
        if (J['thumb'][2] - J['middle'][0]).dot(n) < 0: n = -n                      # n points to the palm side
        axis = np.cross(fwd, n)                                                    # turning fwd towards n
        for f, angs in (('index', (18, 28, 20)), ('middle', (24, 34, 24)), ('ring', (28, 38, 26)), ('pinky', (30, 40, 26)), ('thumb', (6, 14, 14))):
            M, T = np.eye(3), np.zeros(3)
            for k, a in enumerate(angs):
                R = rot(axis, math.radians(a)); p = J[f][k]; p2 = M @ p + T; M2 = R @ M; T2 = p2 - M2 @ p; M, T = M2, T2
                w = FW[f'{f}_0{k + 1}_{s_}']; idx = w[:, 0].astype(int); out[idx] += w[:, 1:2] * ((v[idx] @ M.T + T) - v[idx])
    return out

# ── Atlas ────────────────────────────────────────────────────────────────────────────────────────────────
def load_rgba(p): return Image.open(p).convert('RGBA')
def shaded(tex, size, solid=None):
    """Diffuse with the folds of the normal/AO map painted in (we ship one texture per person)."""
    im = load_rgba(tex['diffuseTexture']) if tex.get('diffuseTexture') and os.path.exists(tex['diffuseTexture']) else Image.new('RGBA', (512, 512), solid or (150, 150, 150, 255))
    a = np.asarray(im.resize((size, size), Image.LANCZOS), np.float32) / 255
    k = np.ones((size, size), np.float32)
    ao, nm = tex.get('aomapTexture'), tex.get('normalmapTexture')
    if ao and os.path.exists(ao): k *= .35 + .65 * np.asarray(Image.open(ao).convert('L').resize((size, size), Image.LANCZOS), np.float32) / 255
    if nm and os.path.exists(nm):
        n = np.asarray(Image.open(nm).convert('RGB').resize((size, size), Image.LANCZOS), np.float32) / 255 * 2 - 1
        k *= np.clip(1 + .28 * n[..., 1] + .12 * n[..., 0], .6, 1.35) * np.clip(.55 + .45 * n[..., 2], .5, 1)
    out = a.copy(); out[..., :3] = np.clip(a[..., :3] * k[..., None], 0, 1); return out

def lum(a): return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
def recolor(a, col, amount=1.0):
    l = lum(a); m = a[..., 3] > .4; avg = float(l[m].mean()) if m.any() else .5
    rel = np.clip(l / max(avg, .03), 0, 2.2)[..., None]; c = np.array(col)[None, None] * (.25 + .75 * rel)
    out = a.copy(); out[..., :3] = np.clip(a[..., :3] * (1 - amount) + c * amount, 0, 1); return out
def bleed(a):
    """Fill transparent pixels with nearby colour so mips and cut-outs have no dark fringe."""
    rgb, al = a[..., :3].copy(), a[..., 3:4]
    acc = Image.fromarray((np.concatenate([rgb * al, al], 2) * 255).astype(np.uint8), 'RGBA')
    out, have = rgb * 1, (al > .5)
    for r in (2, 5, 12, 30):
        b = np.asarray(acc.filter(ImageFilter.BoxBlur(r)), np.float32) / 255; w = b[..., 3:4]
        fill = np.where(w > .004, b[..., :3] / np.maximum(w, .004), out); new = (~have) & (w > .004)
        out = np.where(new, fill, out); have = have | new
    return np.concatenate([np.clip(out, 0, 1), al], 2)

# ── Parts ────────────────────────────────────────────────────────────────────────────────────────────────
def split_uv_islands(faces): return faces
def puff(v, faces, amount):
    """Move a layer outwards along its normals (amount(y) in dm) so it covers what is underneath."""
    n = np.zeros_like(v)
    for f in faces:
        i = [q[0] for q in f]; k = np.cross(v[i[1]] - v[i[0]], v[i[2]] - v[i[0]]); n[i] += k
    l = np.linalg.norm(n, axis=1, keepdims=True); n = n / np.maximum(l, 1e-9)
    return v + n * np.array([amount(y) for y in v[:, 1]])[:, None]
def make_part(kind, v, t, f, weights, uvbox=None):
    """uvbox: crop (u0, v0, u1, v1) of the source texture that lands in the tile."""
    x, y, w, h = TILES[kind]; u0, v0, u1, v1 = uvbox or (0, 0, 1, 1); pad = 1.5
    def uv(i):
        a = (t[i][0] - u0) / (u1 - u0); b = (t[i][1] - v0) / (v1 - v0)
        if not uvbox: a, b = a % 1.0 if a > 1.0001 or a < -.0001 else a, b % 1.0 if b > 1.0001 or b < -.0001 else b
        px = x + pad + min(1, max(0, a)) * (w - 2 * pad); py = y + pad + (1 - min(1, max(0, b))) * (h - 2 * pad)
        return px / A, 1 - py / A
    return dict(kind=kind, v=v, f=f, uv=uv, w=weights)

def blend(part, ref):
    out = np.zeros((len(ref), len(BONES)))
    for i, r in enumerate(ref):
        for a, k in r: out[i] += W[a] * max(k, 0)
        s = out[i].sum(); out[i] = out[i] / s if s > 1e-6 else W[ref[i][0][0]]
    return out

SC = [.1]
def bl(p): k = SC[0]; return (p[0] * k, -p[2] * k, p[1] * k)      # MakeHuman (dm, Y up) → Blender (m, Z up)

def hip_y(v): return v[sorted({i for f in BASE_G['joint-pelvis'] for i, _ in BASE_F[f]})].mean(0)[1]
def bpy_part(part, floor):
    me = bpy.data.meshes.new(part['kind'])
    used = sorted({i for f in part['f'] for i, _ in f}); m = {a: b for b, a in enumerate(used)}
    pts = [bl((part['v'][i][0], part['v'][i][1] - floor, part['v'][i][2])) for i in used]
    me.from_pydata(pts, [], [[m[i] for i, _ in f] for f in part['f']]); 
    ul = me.uv_layers.new(name='UVMap'); k = 0
    for f in part['f']:
        for _, ti in f: ul.data[k].uv = part['uv'](ti); k += 1
    ob = bpy.data.objects.new(part['kind'], me); bpy.context.collection.objects.link(ob)
    vg = [ob.vertex_groups.new(name=b) for b in BONES]
    for j, i in enumerate(used):
        w = part['w'][i]; top = np.argsort(w)[::-1][:4]; s = w[top].sum()
        for b in top:
            if w[b] / s > .02: vg[b].add([j], float(w[b] / s), 'REPLACE')
    me.validate(); return ob

def tri_count(ob): return sum(len(p.vertices) - 2 for p in ob.data.polygons)
def decimate(ob, n):
    t = tri_count(ob)
    if t <= n: return
    bpy.context.view_layer.objects.active = ob
    md = ob.modifiers.new('d', 'DECIMATE'); md.ratio = n / t; md.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier='d')

def build(pid, c):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    v = curl(body_shape(c)); atlas = np.zeros((A, A, 4), np.float32); atlas[..., :3] = .3; atlas[..., 3] = 1
    def put(kind, a):
        x, y, w, h = TILES[kind]; im = Image.fromarray((np.clip(bleed(a), 0, 1) * 255).astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS)
        atlas[y:y + h, x:x + w] = np.asarray(im, np.float32) / 255
    parts, dele, avg = [], set(), {}
    def cloth(kind, name, hair=None):
        a = mhclo(name, v); dele.update(a['dele']); im = shaded(a['tex'], 1024)
        if kind not in ('hair', 'brows'): im[..., 3] = 1
        if hair: im = recolor(im, hair, .85)
        if kind == 'brows': im[..., 3] = np.clip(im[..., 3] * 2.6, 0, 1) ** .6
        if kind == 'hair': im[..., 3] = np.clip(im[..., 3] * 1.35, 0, 1)
        if kind in c.get('tint', {}): im = recolor(im, c['tint'][kind][:3], c['tint'][kind][3])
        put(kind, im); m = im[..., 3] > .4; avg[kind] = round(float(lum(im)[m].mean()), 4) if m.any() else .5
        P = a['v']; hipy = v[sorted({i for f in BASE_G['joint-pelvis'] for i, _ in BASE_F[f]})].mean(0)[1]
        if kind == 'top' and c.get('bottom') and 'tucked1' not in name: P = puff(P, a['f'], lambda y: .16 if y < hipy + 1.2 else .02)
        if kind == 'bottom': P = puff(P, a['f'], lambda y: .07 if y < hipy - 5 else (-.05 if y > hipy - .3 else 0))
        parts.append(make_part(kind, P, a['t'], a['f'], blend(None, a['ref']))); return a
    top = cloth('top', c['top'])
    if c.get('bottom'): cloth('bottom', c['bottom'])
    cloth('shoes', c['shoes']); cloth('hair', c['hair'], c['hairc']); cloth('brows', c['brow'], tuple(x * .8 for x in c['hairc']))
    if not c.get('bottom'):   # one-piece outfit: the bottom tile takes the same texture; faces below the waist go there
        a = parts[0]; hip = v[sorted({i for f in BASE_G['joint-pelvis'] for i, _ in BASE_F[f]})].mean(0)[1]
        ov = a['v']; adj = {}
        # split on connected components: jacket/shirt vs trousers
        par = list(range(len(ov)))
        def fd(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        for f in a['f']:
            for (i, _), (j, _) in zip(f, f[1:]): par[fd(i)] = fd(j)
        comp = {}
        for i in range(len(ov)): comp.setdefault(fd(i), []).append(i)
        low = {r for r, m in comp.items() if ov[m][:, 1].min() < hip - 4 and ov[m][:, 1].max() < hip + 2.6}
        fb = [f for f in a['f'] if fd(f[0][0]) in low]; ft = [f for f in a['f'] if fd(f[0][0]) not in low]
        print('  one-piece: top faces', len(ft), 'bottom faces', len(fb), 'components', len(comp))
        src = mhclo(c['top'], v); T = src['t']
        im = shaded(src['tex'], 2048); im[..., 3] = 1
        def box(fs):
            q = np.array([T[ti] for f in fs for _, ti in f]); lo, hi = q.min(0), q.max(0); return (max(0, lo[0]), max(0, lo[1]), min(1, hi[0]), min(1, hi[1]))
        parts.pop(0)
        for kind, fs in (('top', ft), ('bottom', fb)):
            if not fs: continue
            b = box(fs); n = im.shape[0]; crop = im[int((1 - b[3]) * n):max(int((1 - b[3]) * n) + 4, int((1 - b[1]) * n)), int(b[0] * n):max(int(b[0] * n) + 4, int(b[2] * n))]
            if kind in c.get('tint', {}): crop = recolor(crop, c['tint'][kind][:3], c['tint'][kind][3])
            put(kind, crop); avg[kind] = round(float(lum(crop).mean()), 4)
            parts.append(make_part(kind, a['v'], T, fs, a['w'], b))
    # Eyes
    e = mhclo('low-poly', v); ep = f"{SRC}/sys/eyes/materials/{c['eyes']}_eye.png"; im = shaded({'diffuseTexture': ep}, 512); im[..., 3] = 1
    put('eyes', im); parts.append(make_part('eyes', e['v'], e['t'], e['f'], blend(None, e['ref'])))
    # Skin: visible faces only; head and hands get their own crop of the skin texture
    body = [BASE_F[i] for i in BASE_G['body']]
    vis = [f for f in body if not all(i in dele for i, _ in f)]
    hk, nk = BONES.index('head'), BONES.index('neck_01'); hands = [BONES.index('hand_l'), BONES.index('hand_r'), BONES.index('lowerarm_l'), BONES.index('lowerarm_r'), BONES.index('upperarm_l'), BONES.index('upperarm_r')]
    neck_y = v[[i for i in range(13380) if W[i, nk] > .5]][:, 1].min()
    head = [f for f in vis if np.mean([v[i][1] for i, _ in f]) > neck_y - 1.6 and np.mean([W[i][hands].sum() for i, _ in f]) < .3]
    hd = [BONES.index('hand_l'), BONES.index('hand_r')]
    arm = [f for f in body if np.mean([W[i][hd].sum() for i, _ in f]) >= .12]                    # long sleeves: hand and wrist
    sk = glob.glob(f"{SRC}/sys/skins/{c['skin']}/*.png"); sk = [s for s in sk if 'diffuse' in s.lower()] or sk
    simg = shaded({'diffuseTexture': sk[0]}, 2048); simg[..., 3] = 1
    if c.get('skinc'): simg[..., :3] *= np.array(c['skinc'])
    for kind, fs in (('head', head), ('hands', arm)):
        q = np.array([BASE_T[ti] for f in fs for _, ti in f]); lo, hi = q.min(0), q.max(0); b = (lo[0], lo[1], hi[0], hi[1]); n = 2048
        put(kind, simg[int((1 - b[3]) * n):int((1 - b[1]) * n) + 1, int(b[0] * n):int(b[2] * n) + 1]); parts.append(make_part(kind, v, BASE_T, fs, W, b))
    if c.get('legs'):                                                                # skirt: legs in tights
        im = np.ones((64, 64, 4), np.float32); im[..., :3] = c['legs']; put('bottom', im); avg['bottom'] = .1
        lg = [BONES.index(b) for b in ('thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r')]
        fs = [f for f in body if np.mean([W[i][lg].sum() for i, _ in f]) > .6 and np.mean([v[i][1] for i, _ in f]) < v[body[0][0][0]][1] * 0 + hip_y(v) - 1.5]
        parts.append(make_part('bottom', v, BASE_T, fs, W, (0, 0, 1, 1)))
    print(' ', pid, 'skin faces head/hands', len(head), len(arm))
    # Floor: soles at y = 0
    sh = next(p for p in parts if p['kind'] == 'shoes'); floor = min(sh['v'][i][1] for f in sh['f'] for i, _ in f)
    height = (max(v[i][1] for f in head for i, _ in f) - floor) * .1
    SC[0] = c['H'] / (height * 10); height = c['H']
    obs = []
    for p in parts:
        if not p['f']: continue
        o = bpy_part(p, floor); n0 = tri_count(o); decimate(o, TRIS[p['kind']]); obs.append(o); print('   ', p['kind'], n0, '→', tri_count(o))
    # Material + atlas
    png = f'/tmp/{pid}.png'; Image.fromarray((np.clip(atlas, 0, 1) * 255).astype(np.uint8), 'RGBA').save(png)
    mat = bpy.data.materials.new('Person'); mat.use_nodes = True; nt = mat.node_tree; bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    ti = nt.nodes.new('ShaderNodeTexImage'); ti.image = bpy.data.images.load(png); nt.links.new(ti.outputs['Color'], bs.inputs['Base Color']); nt.links.new(ti.outputs['Alpha'], bs.inputs['Alpha'])
    bs.inputs['Roughness'].default_value = .85; mat.use_backface_culling = False
    # Skeleton
    arm_d = bpy.data.armatures.new('Rig'); rig = bpy.data.objects.new(pid, arm_d); bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
    fl = np.array([0, floor, 0])
    for b in BONES:
        e = arm_d.edit_bones.new(b); r = RIG[b]; e.head = bl(joint(r['head'], v) - fl); e.tail = bl(joint(r['tail'], v) - fl)
        if (e.tail - e.head).length < .01: e.tail = e.head + type(e.head)((0, 0, .05))
    for b in BONES:
        p = RIG[b].get('parent')
        if p: arm_d.edit_bones[b].parent = arm_d.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    def joined(name):
        cp = []
        for o in obs: q = o.copy(); q.data = o.data.copy(); bpy.context.collection.objects.link(q); cp.append(q)
        bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in cp]; bpy.context.view_layer.objects.active = cp[0]; bpy.ops.object.join()
        o = cp[0]; o.name = o.data.name = name; o.data.materials.clear(); o.data.materials.append(mat)
        for p in o.data.polygons: p.use_smooth = True
        return o
    hi, lo = joined('LOD0'), joined('LOD1'); decimate(lo, 1150)
    for o in obs: bpy.data.objects.remove(o)
    for o in (hi, lo): o.parent = rig; md = o.modifiers.new('Armature', 'ARMATURE'); md.object = rig
    f = f'{OUT}/{pid}.glb'
    bpy.ops.export_scene.gltf(filepath=f, export_format='GLB', export_image_format='WEBP', export_image_quality=82, export_animations=False, export_skins=True, export_yup=True, export_def_bones=False, export_apply=False, export_morph=False)
    print(' ', pid, 'tris', tri_count(hi), tri_count(lo), 'height', round(height, 2), 'size', os.path.getsize(f))
    return dict(id=pid, g=c['g'], age=c['age'], h=round(height, 3), tris=[tri_count(hi), tri_count(lo)], avg={k: avg[k] for k in ('top', 'bottom') if k in avg}, fixed=bool(c.get('fixed')))

man = {}
mf = f'{OUT}/people.json'
if os.path.exists(mf): man = json.load(open(mf))['people']
for pid, c in CAST.items():
    if ONLY and pid not in ONLY: continue
    print(pid); man[pid] = build(pid, c)
json.dump({'v': 1, 'atlas': A, 'tiles': {k: [x / A, y / A, w / A, h / A] for k, (x, y, w, h) in TILES.items()}, 'people': man}, open(mf, 'w'), indent=1)
