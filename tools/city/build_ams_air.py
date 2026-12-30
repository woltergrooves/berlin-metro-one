#!/usr/bin/env python3
"""Berlin Life — Amsterdam from the air: build_air.py for the photos that lie in <data>/dop already (PDOK, Beeldmateriaal Nederland, CC BY 4.0).
  python3 build_ams_air.py <data> <map.json of Amsterdam>   →  public/assets/city/air/<i>_<j>.webp (4 km, 3.1 m per pixel) and airA.webp"""
import sys, os, json, numpy as np, cv2
D, MAP = sys.argv[1:3]; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/city'); m = json.load(open(MAP)); N = 1280; Q = N // 4
def look(a): f = a.astype(np.float32) / 255; l = (f @ np.float32([.11, .59, .3]))[..., None]; f = np.clip((l + (f - l) * 1.06 - .045) * 1.05, 0, 1); return (f * 255 + .5).astype(np.uint8)
base = cv2.imread(os.path.join(out, 'mapA.webp')).astype(np.float32); whole = cv2.resize(base, None, fx=1, fy=1); whole = whole * .25 + np.float32([80, 112, 104]) * .75
for k in m['b']:
    i, j = map(int, k.split('_')); im = np.full((N, N, 3), 0, 'u1'); have = np.zeros((N, N), bool)
    for a in range(4):
        for b in range(4):
            f = f'{D}/dop/{i * 4 + a + 392}_{5819 - j * 4 - b}.jpg'
            if os.path.exists(f): im[b * Q:b * Q + Q, a * Q:a * Q + Q] = look(cv2.resize(cv2.imread(f), (Q, Q), interpolation=cv2.INTER_AREA)); have[b * Q:b * Q + Q, a * Q:a * Q + Q] = True
    y, x = j * 250 - m['o'][1] // 16, i * 250 - m['o'][0] // 16; bg = whole[y:y + 250, x:x + 250]; im = np.where(have[..., None], im, cv2.resize(bg, (N, N)).astype('u1')); whole[y:y + 250, x:x + 250] = cv2.resize(im, (250, 250), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{out}/air/{k}.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 58])
cv2.imwrite(f'{out}/airA.webp', whole.clip(0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 74]); print('squares', len(m['b']))
