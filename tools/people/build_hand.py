#!/usr/bin/env python3
"""Berlin Life — the hand that holds the telephone (24 Dec 2026).

The left hand and wrist of the open MakeHuman body, with its finger bones. The pose is solved, not drawn by hand: finger pads and thumb look for the
sides of the telephone, the palm lies against its back, nothing goes through the case and nothing covers the glass (the screen is a real page that always
lies on top of the picture, src/phone/Phone3D.js). Then the surface is made finer once and a sleeve is put round the wrist.
Output: public/assets/people/phone_hand.glb, two meshes: Skin (photo of the skin) and Sleeve (vertex colours, tinted in the game).
Frame: metres, origin = middle of the telephone, x right, y up, z out of the glass.

Usage: python3 -I build_hand.py <sources> <out.glb>      (sources as in build_people.py: mpfb/ and sys/; needs numpy scipy pillow)
Credits: docs/CREDITS-3D.md (MakeHuman, CC0).
"""
import sys, json, gzip, io, struct
import numpy as np
from PIL import Image, ImageEnhance
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Rot

SRC, OUT = sys.argv[1], sys.argv[2]
D = f'{SRC}/mpfb/mpfb/data'
W, H, T, R, BEZEL = 0.0712, 0.1492, 0.0082, 0.0115, 0.0024     # the same numbers as in Phone3D.js

# ── Body, joints, weights ──
V, VT, F, G, g = [], [], [], {}, ''
for l in open(f'{D}/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
    elif l.startswith('g '): g = l[2:].strip()
    elif l.startswith('f '):
        f = [tuple(int(q) - 1 for q in a.split('/')[:2]) for a in l.split()[1:]]; G.setdefault(g, []).append(len(F)); F.append(f)
V, VT = np.array(V), np.array(VT)
for t in ('caucasian-male-young', 'universal-male-young-averagemuscle-averageweight'):
    for l in gzip.open(f'{D}/targets/macrodetails/{t}.target.gz', 'rt'):
        if l[0] != '#' and l.strip(): i, x, y, z = l.split(); V[int(i)] += (float(x), float(y), float(z))
V *= 0.1
rig = json.load(open(f'{D}/rigs/standard/rig.game_engine.json')); rig = rig.get('bones', rig)
weights = json.load(open(f'{D}/rigs/standard/weights.game_engine.json'))['weights']
cube = lambda n: V[sorted({v for f in G[n] for v, _ in F[f]})].mean(0)
def end(n, k):
    e = rig[n][k]
    return cube(e['cube_name']) if e['strategy'] == 'CUBE' else V[e['vertex_indices']].mean(0)
FING = ['index', 'middle', 'ring', 'pinky']
BONES = ['lowerarm_l', 'hand_l'] + [f'{f}_0{i}_l' for f in ['thumb'] + FING for i in (1, 2, 3)]
J = {b: end(b, 'head') for b in BONES}; TIP = {b: end(b, 'tail') for b in BONES}

SCALE = 0.182 / sum(np.linalg.norm(a - b) for a, b in [(J['hand_l'], J['middle_01_l']), (J['middle_01_l'], J['middle_02_l']), (J['middle_02_l'], J['middle_03_l']), (J['middle_03_l'], TIP['middle_03_l'])])
print('scale', round(SCALE, 3)); V *= SCALE; J = {k: v * SCALE for k, v in J.items()}; TIP = {k: v * SCALE for k, v in TIP.items()}     # wrist to finger tip 18.2 cm
wrist = J['hand_l']; arm = wrist - J['lowerarm_l']; L = np.linalg.norm(arm); arm /= L
B = np.zeros((len(V), len(BONES)))
for j, b in enumerate(BONES):
    for i, w in weights[b]: B[i, j] = w
body = [F[f] for f in G['body']]
along = (V - wrist) @ arm
keep = [f for f in body if all(B[v].sum() > 0.5 and along[v] > -0.085 for v, _ in f)]
ids = sorted({v for f in keep for v, _ in f}); at = {v: i for i, v in enumerate(ids)}
P0 = V[ids]; B = B[ids]; B /= B.sum(1, keepdims=True)
print('hand', len(ids), 'corners', len(keep), 'faces')

# ── Anatomy ──
unit = lambda a: a / np.linalg.norm(a)
across = unit(J['index_01_l'] - J['pinky_01_l']); fwd = unit(J['middle_01_l'] - wrist); palm = unit(np.cross(fwd, across))
if (TIP['middle_03_l'] - J['middle_01_l']) @ palm < 0: palm = -palm
across = unit(np.cross(palm, fwd)); across *= np.sign(across @ (J['index_01_l'] - J['pinky_01_l']))
AX = {}
for f in FING:
    for i in (1, 2, 3):
        b = f'{f}_0{i}_l'; d = unit(TIP[b] - J[b]); a = unit(across - (across @ d) * d)
        if np.cross(a, d) @ palm < 0: a = -a
        AX[b] = (a, palm, d)
for i in (1, 2, 3):   # the thumb bends towards the fingers
    b = f'thumb_0{i}_l'; d = unit(TIP[b] - J[b]); n = unit(np.cross(d, unit(J['index_01_l'] - J[b]))); a = n if np.cross(n, d) @ (J['index_01_l'] - J[b]) > 0 else -n
    AX[b] = (a, unit(np.cross(d, a)), d)

DOF = [('hand', 6)] + [('wrist', 2)] + [('thumb', 5)] + [(f, 4) for f in FING]
def pose(q):
    """→ positions of all corners in the frame of the telephone."""
    M = {}
    base = Rot.from_rotvec(q[3:6]).as_matrix() @ HAND0; t = q[0:3] + T0
    M['hand_l'] = (base, t - base @ wrist)
    r = Rot.from_rotvec(across * q[6] + palm * q[7]).as_matrix()
    M['lowerarm_l'] = (base @ r, M['hand_l'][0] @ wrist + M['hand_l'][1] - base @ r @ wrist)
    def chain(name, rots):
        A, a = M['hand_l']
        for i, rv in enumerate(rots, 1):
            b = f'{name}_0{i}_l'; r = Rot.from_rotvec(rv).as_matrix(); h = J[b]; p = A @ h + a; A = A @ r; a = p - A @ h; M[b] = (A, a)
    k = 8; x = AX['thumb_01_l']; chain('thumb', [x[0] * q[k] + x[1] * q[k + 1] + x[2] * q[k + 2], AX['thumb_02_l'][0] * q[k + 3], AX['thumb_03_l'][0] * q[k + 4]]); k += 5
    for f in FING:
        x = AX[f'{f}_01_l']; chain(f, [x[0] * q[k] + x[1] * q[k + 1], AX[f'{f}_02_l'][0] * q[k + 2], AX[f'{f}_03_l'][0] * q[k + 3]]); k += 4
    out = np.zeros_like(P0)
    for j, b in enumerate(BONES): out += B[:, j:j + 1] * (P0 @ M[b][0].T + M[b][1])
    return out, M

def near(p, only): i = np.argmin(np.linalg.norm(P0 - p, axis=1) + (B[:, BONES.index(only)] < 0.5)); return i
PAD, NAILTIP = {}, {}
for f in ['thumb'] + FING:
    b = f'{f}_03_l'; a, _, d = AX[b]; n = np.cross(a, d); l = np.linalg.norm(TIP[b] - J[b]); PAD[f] = near(J[b] + d * l * 0.62 + n * 0.02, b); NAILTIP[f] = near(J[b] + d * (l + 0.02), b)
def sdf(p, grow=0.0):
    hx, hy, hz, r = W / 2 + grow, H / 2 + grow, T / 2 + grow, 0.003
    q = np.abs(p) - np.array([hx - R, hy - R, hz - r])       # round corners seen from the front, small round edge
    xy = np.linalg.norm(np.maximum(q[:, :2], 0), axis=1) + np.minimum(np.max(q[:, :2], axis=1), 0) - (R - r)
    s = np.stack([xy, q[:, 2]], 1); return np.linalg.norm(np.maximum(s, 0), axis=1) + np.minimum(np.max(s, axis=1), 0) - r

# starting point: palm to you behind the lower half of the telephone, fingers up to the right
Y = unit(np.array([0.72, 0.69, 0.0])); Z = np.array([0, 0, 1.0]); X = np.cross(Y, Z)
rest = np.stack([np.cross(fwd, palm), fwd, palm], 1); HAND0 = np.stack([X, Y, Z], 1) @ rest.T
T0 = np.array([-0.066, -0.076, -0.034])
HOLD = {'index': 0.024, 'middle': 0.004, 'ring': -0.016, 'pinky': -0.034}
NEUT = np.concatenate([np.zeros(6), [0.1, 0], [0.2, 0, 0, 0.25, 0.25], *[[0.45, 0, 0.8, 0.6]] * 4])
SOFT = np.concatenate([[0] * 3, [0.5] * 3, [1.2, 0.8], [0.8, 0.8, 1, 1, 1], *[[0.4, 1.6, 0.4, 0.8]] * 4])
LO = np.concatenate([[-0.05] * 3, [-0.9] * 3, [-0.5, -0.45], [-0.7, -0.8, -0.6, -0.25, -0.35], *[[-0.35, -0.3, 0, 0.02]] * 4])
HI = np.concatenate([[0.05] * 3, [0.9] * 3, [0.7, 0.45], [0.9, 0.8, 0.6, 1.0, 1.1], *[[1.5, 0.3, 1.75, 1.15]] * 4])
hand = 1 - B[:, 0] > 0.5
palmc = [i for i in range(len(P0)) if B[i, 1] > 0.85 and (P0[i] - wrist) @ palm > 0.004 and 0.03 < (P0[i] - wrist) @ fwd < 0.085]
ELBOW = unit(np.array([-0.52, -0.84, 0.12]))      # where the arm comes from: below, from your side
def cost(q):
    p, M = pose(q); r = []; r.append((-(M['lowerarm_l'][0] @ arm) - ELBOW) * 2.2)
    s = sdf(p[hand]); r.append(np.minimum(s - 0.0001, 0) * 900 * HARD)
    f = p[hand]; over = (f[:, 2] > 0.0) * np.maximum(0, np.minimum(W / 2 - BEZEL + 0.0006 - np.abs(f[:, 0]), H / 2 - np.abs(f[:, 1]))); r.append(over * 700 * HARD)
    for n in FING: a = p[PAD[n]]; r.append((a - [W / 2, HOLD[n], 0.0005]) * [420, 130, 260])
    for n in FING: a = p[NAILTIP[n]]; r.append([max(0, a[2] - 0.0115) * 300, max(0, 0.0075 - a[2]) * 300, max(0, a[0] - W / 2 - 0.0095) * 420])
    a = p[PAD['thumb']]; r.append((a - [-W / 2, 0.012, 0.002]) * [420, 110, 260]); d = unit(p[NAILTIP['thumb']] - p[PAD['thumb']]); r.append([max(0, 0.8 - d[1]) * 1.5])
    c = np.sort(sdf(p[palmc]))[:14]; r.append(c * 120)
    r.append((q - NEUT) * SOFT * 0.32); return np.concatenate([np.ravel(x) for x in r])
best = None     # many starts: first the fingers may go through the case, then less and less
for turn in (0, 0.4):
    for dx, dy in ((0, 0), (0.015, -0.015)):
        q = NEUT.copy(); q[0:2] = dx, dy; q[5] = turn; q = np.clip(q, LO + 1e-3, HI - 1e-3)
        for HARD in (0.02, 0.1, 0.35, 1): s = least_squares(cost, q, bounds=(LO, HI), x_scale=np.where(np.arange(len(q)) < 3, 0.01, 0.2), max_nfev=40); q = s.x
        print(turn, dx, dy, 'cost', round(s.cost, 2)); best = s if best is None or s.cost < best.cost else best
q = best.x; HARD = 1; q = least_squares(cost, q, bounds=(LO, HI), x_scale=np.where(np.arange(len(q)) < 3, 0.01, 0.2), max_nfev=150).x
P, M = pose(q); np.set_printoptions(precision=3, suppress=True)
print('through the case (mm)', round(-1000 * min(0, sdf(P[hand]).min()), 2)); print('q', q)
for n in ['thumb'] + FING: print(n, 'pad', P[PAD[n]] * 1000, 'tip', P[NAILTIP[n]] * 1000)

# ── Finer surface: one step of Catmull-Clark, seams of the photo kept ──
def finer(P, faces, uv):
    """faces: [(vertex, uv) …]. → new corners, new faces, new uv."""
    n = len(P); fp = np.array([P[[v for v, _ in f]].mean(0) for f in faces]); fu = [uv[[t for _, t in f]].mean(0) for f in faces]
    E = {}; nb = [[] for _ in range(n)]; ne = [[] for _ in range(n)]
    for i, f in enumerate(faces):
        for a in range(len(f)):
            u, v = f[a][0], f[(a + 1) % len(f)][0]; E.setdefault((min(u, v), max(u, v)), []).append(i); nb[u].append(i)
    ep, ei = [], {}
    for k, (e, fs) in enumerate(E.items()):
        mid = (P[e[0]] + P[e[1]]) / 2; ei[e] = n + len(faces) + k; ep.append((mid * 2 + fp[fs[0]] + fp[fs[1]]) / 4 if len(fs) == 2 else mid)
        for v in e: ne[v].append((mid, len(fs)))
    np_ = P.copy()
    for v in range(n):
        m = len(nb[v])
        if any(c == 1 for _, c in ne[v]): b = [q for q, c in ne[v] if c == 1]; np_[v] = (P[v] * 2 + b[0] + b[1]) / 4 if len(b) == 2 else P[v]
        elif m: np_[v] = (fp[nb[v]].mean(0) + 2 * np.mean([q for q, _ in ne[v]], 0) + (m - 3) * P[v]) / m
    U = list(uv); nf = []
    for i, f in enumerate(faces):
        c = len(U); U.append(fu[i]); m = len(f); mu = []
        for a in range(m): mu.append(len(U)); U.append((uv[f[a][1]] + uv[f[(a + 1) % m][1]]) / 2)
        for a in range(m):
            v, t = f[a]; e1 = ei[tuple(sorted((v, f[(a + 1) % m][0])))]; e0 = ei[tuple(sorted((v, f[a - 1][0])))]
            nf.append([(v, t), (e1, mu[a]), (n + i, c), (e0, mu[a - 1])])
    return np.concatenate([np_, fp, np.array(ep)]), nf, np.array(U)
P, faces, uv = finer(P, [[(at[v], t) for v, t in f] for f in keep], VT)
# smooth normals over the seams
N = np.zeros_like(P)
for f in faces: a, b, c, d = [P[v] for v, _ in f]; m = np.cross(c - a, d - b); [N.__setitem__(v, N[v] + m) for v, _ in f]
N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
corner, pos, nor, tex, idx = {}, [], [], [], []
used = np.array([uv[t] for f in faces for _, t in f]); u0, u1 = used.min(0) - 0.004, used.max(0) + 0.004; print('photo', u0, u1)
for f in faces:
    k = []
    for v, t in f:
        key = (v, round(uv[t][0], 6), round(uv[t][1], 6))
        if key not in corner: corner[key] = len(pos); pos.append(P[v]); nor.append(N[v]); tex.append([(uv[t][0] - u0[0]) / (u1[0] - u0[0]), 1 - (uv[t][1] - u0[1]) / (u1[1] - u0[1])])
        k.append(corner[key])
    idx += [k[0], k[1], k[2], k[0], k[2], k[3]]
pos, nor, tex = np.array(pos), np.array(nor), np.array(tex)
im = Image.open(f'{SRC}/sys/skins/young_caucasian_male/young_lightskinned_male_diffuse.png').convert('RGB'); s = im.size[0]
im = im.crop((int(u0[0] * s), int((1 - u1[1]) * s), int(u1[0] * s), int((1 - u0[1]) * s))); im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(0.74)).enhance(1.12); print('photo size', im.size)

# ── Shade where hand and telephone are close together: rays from every corner to the case and to the bones of the hand ──
rng = np.random.default_rng(3); ray = rng.normal(size=(64, 3)); ray /= np.linalg.norm(ray, axis=1, keepdims=True); balls = []
for j, b in enumerate(BONES[2:], 2):
    A, a = M[b]; p0, p1 = A @ J[b] + a, A @ TIP[b] + a; balls += [(p0 + (p1 - p0) * t, .0068) for t in (0, .33, .66, 1)]
A, a = M['hand_l']; balls += [(A @ (wrist + (J[f'{f}_01_l'] - wrist) * t) + a, .0095) for f in FING for t in (.2, .4, .6, .8)]
C, Rb = np.array([c for c, _ in balls]), np.array([r for _, r in balls]); shade = np.zeros(len(pos)); full = np.zeros(len(pos)); half = np.array([W / 2, H / 2, T / 2])
for d in ray:
    c = nor @ d; on = c > 0.05; o = pos + nor * 0.0012
    with np.errstate(divide='ignore', invalid='ignore'): t1, t2 = (-half - o) / d, (half - o) / d
    lo, hi = np.minimum(t1, t2).max(1), np.maximum(t1, t2).min(1); hit = (hi > np.maximum(lo, 0)) * np.clip(1.3 - np.maximum(lo, 0) / 0.07, 0, 1)
    m = C[None] - o[:, None]; tca = m @ d; d2 = (m ** 2).sum(2) - tca ** 2; own = (m ** 2).sum(2) < (Rb * 1.75) ** 2; ball = ((d2 < Rb ** 2) & (tca > 0) & ~own).any(1)
    shade += on * c * np.maximum(hit, ball * 0.85); full += on * c
ao = np.clip(1 - 0.82 * shade / np.maximum(full, 1e-6), 0.12, 1); print('shade', ao.min().round(2), ao.mean().round(2))

# ── Sleeve: rings along the arm, a hem that turns inwards, folds ──
A, a = M['lowerarm_l']; w0 = A @ wrist + a; ax = -(A @ arm); side = A @ across; side = unit(side - (side @ ax) * ax); up = np.cross(ax, side); SEG = 40
RING = [(d - 0.016, a_, b_, k_) for d, a_, b_, k_ in [(0.050, .0335, .0262, .30), (0.036, .0345, .0270, .45), (0.0325, .0358, .0283, .7), (0.0335, .0372, .0297, .95), (0.040, .0380, .0305, 1), (0.052, .0382, .0307, 1), (0.0545, .0374, .0299, .82), (0.057, .0380, .0306, .96)] + [(d, .0382 + (d - .06) * .1, .0310 + (d - .06) * .125, 1) for d in np.arange(.066, .40, .009)]]
fold = lambda d, u: (0 if d < .058 else min(1, (d - .058) / .02)) * (.0026 * np.sin(d * 128 + np.sin(u + .6) * 1.9 + u) + .0020 * np.sin(d * 74 - u * 2 + 1.7) + .0008 * np.sin(d * 260 + 3 * u))
sp = np.array([w0 + ax * d + side * np.cos(u) * (wd + fold(d, u)) + up * np.sin(u) * (ht + fold(d, u)) for d, wd, ht, _ in RING for u in np.arange(SEG) / SEG * 2 * np.pi])
sc = np.repeat([k for *_, k in RING], SEG); si = []
for j in range(1, len(RING)):
    for i in range(SEG): p, r = (j - 1) * SEG + i, (j - 1) * SEG + (i + 1) % SEG; si += [p, p + SEG, r, r, p + SEG, r + SEG]
si = np.array(si).reshape(-1, 3); fn = np.cross(sp[si[:, 1]] - sp[si[:, 0]], sp[si[:, 2]] - sp[si[:, 0]]); mid = sp[si].mean(1) - w0; mid -= np.outer(mid @ ax, ax)
if (np.einsum('ij,ij->i', fn, mid)[SEG * 10:] > 0).mean() < .5: si = si[:, ::-1]; fn = -fn
sn = np.zeros_like(sp); [np.add.at(sn, si[:, k], fn) for k in range(3)]; sn /= np.linalg.norm(sn, axis=1, keepdims=True) + 1e-12

# ── GLB ──
blob, views, acc = b'', [], []
def view(b, target=None):
    global blob
    while len(blob) % 4: blob += b'\0'
    views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(b), **({'target': target} if target else {})}); blob += b; return len(views) - 1
def accessor(a, ct, kind, norm=False, mm=False):
    e = {'bufferView': view(a.tobytes(), 34963 if kind == 'SCALAR' else 34962), 'componentType': ct, 'count': len(a), 'type': kind}
    if norm: e['normalized'] = True
    if mm: e['min'] = a.min(0).tolist(); e['max'] = a.max(0).tolist()
    acc.append(e); return len(acc) - 1
f4 = lambda x: np.asarray(x, '<f4'); n8 = lambda x: np.concatenate([np.round(np.asarray(x) * 127), np.zeros((len(x), 1))], 1).astype('i1')
def mesh(p, n, i, extra, mat):
    at = {'POSITION': accessor(f4(p), 5126, 'VEC3', mm=True)}; e = accessor(n8(n), 5120, 'VEC4', True); acc[e]['type'] = 'VEC3'; views[acc[e]['bufferView']]['byteStride'] = 4; at['NORMAL'] = e; at.update(extra())
    return {'primitives': [{'attributes': at, 'indices': accessor(np.asarray(i, '<u2').ravel(), 5123, 'SCALAR'), 'material': mat}]}
ac = np.stack([ao ** 0.88, ao, ao ** 1.04, np.ones_like(ao)], 1); c8 = np.round(sc * 255).astype('u1'); m0 = mesh(pos, nor, idx, lambda: {'TEXCOORD_0': accessor(np.round(np.clip(tex, 0, 1) * 65535).astype('<u2'), 5123, 'VEC2', True), 'COLOR_0': accessor(np.round(ac * 255).astype('u1'), 5121, 'VEC4', True)}, 0)
m1 = mesh(sp, sn, si, lambda: {'COLOR_0': accessor(np.stack([c8, c8, c8, np.full_like(c8, 255)], 1), 5121, 'VEC4', True)}, 1)
buf = io.BytesIO(); im.save(buf, 'JPEG', quality=90); iv = view(buf.getvalue())
while len(blob) % 4: blob += b'\0'
js = {'asset': {'version': '2.0', 'generator': 'build_hand.py'}, 'scene': 0, 'scenes': [{'nodes': [0, 1]}], 'nodes': [{'name': 'Skin', 'mesh': 0}, {'name': 'Sleeve', 'mesh': 1}], 'meshes': [m0, m1], 'materials': [{'name': 'Skin', 'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0, 'roughnessFactor': .6}}, {'name': 'Sleeve', 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .95}}],
      'textures': [{'source': 0}], 'images': [{'mimeType': 'image/jpeg', 'bufferView': iv}], 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
j = json.dumps(js, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(OUT, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(blob)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(blob), b'BIN\0') + blob)
print('skin', len(pos), 'corners', len(idx) // 3, 'triangles · sleeve', len(si), '·', 28 + len(j) + len(blob), 'bytes')
