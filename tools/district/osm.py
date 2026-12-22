#!/usr/bin/env python3
"""OpenStreetMap at a spot (ODbL, credited in the game): python3 osm.py <osm_*.pkl> <x> <z> <radius> [words that must occur in the tags] [--geo]
The .pkl holds (kind, tags, points in city metres). Per object: centre, size and angle of the smallest rectangle (yaw = -angle), tags; --geo: all points."""
import sys, pickle, numpy as np, cv2
A = [a for a in sys.argv[1:] if a != '--geo']; L = pickle.load(open(A[0], 'rb')); X, Z, R = map(float, A[1:4]); word = ' '.join(A[4:]).lower(); geo = '--geo' in sys.argv
for kind, t, P in L:
    s = ' '.join(f'{k}={v}' for k, v in t.items())
    if word and word not in s.lower(): continue
    p = np.array(P, 'f4'); (cx, cy), (w, h), r = cv2.minAreaRect(p) if len(p) > 2 else ((p[:, 0].mean(), p[:, 1].mean()), (0, 0), 0)
    if np.hypot(cx - X, cy - Z) < R: print(kind, f'c {cx:.1f} {cy:.1f}  {w:.1f} x {h:.1f}  angle {r:.0f} |', s[:260], '|', [(round(float(a), 1), round(float(b), 1)) for a, b in P] if geo else '')
