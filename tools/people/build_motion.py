# Berlin Life: recorded ways of walking and standing for the figures in src/people/People.js.
#   python3 tools/people/build_motion.py <folder with 100STYLE/<Style>/<Style>_FW.bvh and _ID.bvh> public/assets/people/motion.bin
# Source: 100STYLE dataset (Ian Mason, Sebastian Starke, Taku Komura), CC BY 4.0, https://zenodo.org/records/8127870
# Out: motion.bin (int16) + motion.json { P, F, C, styles: [{ n, at, idle, stride, speed }] }
#   walk: P moments of one full step, left heel on the ground at 0, the mean of the most ordinary steps; idle: F moments of ten seconds, end laid over the beginning
#   a moment = C numbers: rotation vectors of pelvis, chest and head (figure looks to +z, y up), then directions of thigh, calf, foot, upper arm, forearm (left, right)
import json, sys
import numpy as np

STYLES = 'Neutral HandsInPockets ArmsBehindBack Old Heavyset Depressed Proud Strutting Rushed Elated Drunk Angry ArmsFolded BigSteps LimpLeft Stiff ArmsBySide GracefulArms OnPhoneRight SwingShoulders'.split()
ROT = ['Hips', 'Chest4', 'Head']
DIR = [(a + x, a + y) for x, y in [('Hip', 'Knee'), ('Knee', 'Ankle'), ('Ankle', 'Toe'), ('Shoulder', 'Elbow'), ('Elbow', 'Wrist')] for a in ('Left', 'Right')]
P, F, C = 24, 50, 9 + 3 * len(DIR)

def load(path):
    names, parent, off, ch, stack, cur = [], [], [], [], [], -1
    lines = open(path).read().split('\n'); i = 0
    while 'MOTION' not in lines[i]:
        t = lines[i].split()
        if t and t[0] in ('ROOT', 'JOINT'): names.append(t[1]); parent.append(stack[-1] if stack else -1); off.append(None); ch.append([]); cur = len(names) - 1
        elif t and t[0] == 'End': cur = -2
        elif t and t[0] == '{': stack.append(cur)
        elif t and t[0] == '}': stack.pop()
        elif t and t[0] == 'OFFSET' and cur >= 0 and off[cur] is None: off[cur] = [float(v) for v in t[1:]]
        elif t and t[0] == 'CHANNELS': ch[cur] = t[2:]
        i += 1
    n = int(lines[i + 1].split()[1]); dt = float(lines[i + 2].split()[2]); M = np.array([[float(v) for v in l.split()] for l in lines[i + 3:i + 3 + n]])
    pos, rot, k = {}, {}, 0
    for j, name in enumerate(names):
        T = np.tile(np.array(off[j]), (len(M), 1)); R = np.tile(np.eye(3), (len(M), 1, 1))
        for c in ch[j]:
            v = M[:, k]; k += 1
            if c.endswith('position'): T[:, 'XYZ'.index(c[0])] = v
            else:
                a = np.radians(v); s, co, r = np.sin(a), np.cos(a), np.zeros((len(M), 3, 3)); x = 'XYZ'.index(c[0]); y, z = (x + 1) % 3, (x + 2) % 3
                r[:, x, x] = 1; r[:, y, y] = co; r[:, z, z] = co; r[:, y, z] = -s; r[:, z, y] = s; R = R @ r
        if parent[j] >= 0: p = names[parent[j]]; pos[name] = pos[p] + np.einsum('nij,nj->ni', rot[p], T); rot[name] = rot[p] @ R
        else: pos[name] = T; rot[name] = R
    return pos, rot, dt

def smooth(a, w):
    k = np.hanning(w * 2 + 1); k /= k.sum(); pad = np.pad(a, [(w, w)] + [(0, 0)] * (a.ndim - 1), mode='edge'); return np.stack([np.convolve(pad[:, i], k, 'valid') for i in range(a.shape[1])], 1)

def vec(R):   # rotation matrices to rotation vectors
    ang = np.arccos(np.clip((np.trace(R, axis1=1, axis2=2) - 1) / 2, -1, 1)); ax = np.stack([R[:, 2, 1] - R[:, 1, 2], R[:, 0, 2] - R[:, 2, 0], R[:, 1, 0] - R[:, 0, 1]], 1); return ax * (ang / (2 * np.sin(ang) + 1e-9))[:, None]

def channels(pos, rot, dt, win):
    l = pos['LeftHip'] - pos['RightHip']; f = np.stack([-l[:, 2], np.zeros(len(l)), l[:, 0]], 1); f = smooth(f, max(2, int(win / dt))); yaw = np.unwrap(np.arctan2(f[:, 0], f[:, 2])); c, s = np.cos(-yaw), np.sin(-yaw); Y = np.zeros((len(l), 3, 3)); Y[:, 0, 0] = c; Y[:, 0, 2] = s; Y[:, 1, 1] = 1; Y[:, 2, 0] = -s; Y[:, 2, 2] = c
    out = [vec(Y @ rot[n]) for n in ROT]
    for a, b in DIR: d = pos[b] - pos[a]; d /= np.linalg.norm(d, axis=1)[:, None]; out.append(np.einsum('nij,nj->ni', Y, d))
    return np.concatenate(out, 1), yaw, Y

def norm(A):
    A = A.copy()
    for i in range(9, C, 3): A[:, i:i + 3] /= np.linalg.norm(A[:, i:i + 3], axis=1)[:, None]
    return A

root, dest = sys.argv[1], sys.argv[2]; data, styles = [], []
for n in STYLES:
    pos, rot, dt = load(f'{root}/{n}/{n}_FW.bvh'); A, yaw, Y = channels(pos, rot, dt, 0.7); leg = np.linalg.norm(pos['LeftKnee'][0] - pos['LeftHip'][0]) + np.linalg.norm(pos['LeftAnkle'][0] - pos['LeftKnee'][0])
    ank = np.einsum('nij,nj->ni', Y, pos['LeftAnkle'] - pos['Hips'])[:, 2]; ank = smooth(ank[:, None], 5)[:, 0]; v = smooth(np.gradient(pos['Hips'], dt, axis=0), 20)[:, [0, 2]]; sp = np.linalg.norm(v, axis=1)
    slow = n in ('Old', 'LimpLeft'); least = 0.12 if slow else 0.35
    top = [i for i in range(20, len(ank) - 20) if ank[i] == ank[i - 20:i + 21].max() and ank[i] > leg * (0.02 if slow else 0.12) and sp[i] > leg * least]
    seg = [(a, b) for a, b in zip(top, top[1:]) if 0.6 < (b - a) * dt < (4 if slow else 2.6) and abs(yaw[b] - yaw[a]) < 0.25 and sp[a:b].min() > leg * least * 0.85]
    if len(seg) < 3: print('no steps in', n, len(top), len(seg)); continue
    med = np.median([b - a for a, b in seg]); seg = [q for q in seg if abs(q[1] - q[0] - med) < med * 0.12] or seg
    W = np.stack([np.stack([np.interp(np.linspace(a, b, P, endpoint=False), np.arange(len(A)), A[:, i]) for i in range(C)], 1) for a, b in seg]); m = np.median(W, 0); d = ((W - m) ** 2).sum((1, 2)); best = np.argsort(d)[:10]; w = norm(W[best].mean(0))
    stride = float(np.median([np.linalg.norm((pos['Hips'][b] - pos['Hips'][a])[[0, 2]]) for a, b in [seg[i] for i in best]]) / leg); T = float(np.median([(seg[i][1] - seg[i][0]) * dt for i in best]))
    pos, rot, dt = load(f'{root}/{n}/{n}_ID.bvh'); B, _, _ = channels(pos, rot, dt, 2.5); B = smooth(B, 4); step = 0.2 / dt; over = 10; span = int((F + over) * step); mid = np.median(B, 0); far = np.abs(B - mid)[:, 27:].max(1); a0 = min(range(int(1 / dt), max(int(1 / dt) + 1, len(B) - span - 1), 10), key=lambda i: far[i:i + span].max());   # they begin and end with the arms out
    idx = a0 + np.arange(F + over) * step; idx = np.minimum(idx, len(B) - 1); I = np.stack([np.interp(idx, np.arange(len(B)), B[:, i]) for i in range(C)], 1)
    for j in range(over): k = (j + 0.5) / over; I[j] = I[j] * k + I[F + j] * (1 - k)
    if n == 'Neutral': calm = I.copy()
    if n in ('Proud', 'Elated', 'GracefulArms', 'SwingShoulders'): I = calm.copy()   # they show off with their arms while they stand
    if n == 'Old': w[:, 3:9] *= 0.55; I[:, 3:9] *= 0.55
    at = len(data) * 0 + sum(len(q) for q in data); data += [w, norm(I[:F])]; styles.append({'n': n, 'stride': round(stride, 3), 'time': round(T, 3)}); print(n, 'steps', len(seg), 'stride/leg', round(stride, 2), 'time', round(T, 2), 'arms still', round(float(far[a0:a0 + span].max()), 2))
D = np.concatenate(data); q = D.copy(); q[:, :9] /= np.pi; np.clip(q * 32767, -32767, 32767).round().astype('<i2').tofile(dest); json.dump({'P': P, 'F': F, 'C': C, 'styles': styles}, open(dest.replace('.bin', '.json'), 'w'), separators=(',', ':')); print(D.shape, 'bytes', D.size * 2)
