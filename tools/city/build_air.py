"""Berlin from the air: the ground you see when you fly, and the layer "Aerial photo" on the map.
Source: Digitale farbige TrueOrthophotos 2024 (Geoportal Berlin, dl-de/zero-2-0), WMS truedop_2024. Polite: one request at a time, cached.
  build_air.py <cache folder>   →  public/assets/city/air/<i>_<j>.webp (4 km, 3.1 m per pixel) and air0.webp (all of Berlin, 24 m per pixel)
Outside Berlin the photo is empty: there air0 keeps the colours of the drawn map."""
import io, json, os, sys, time, urllib.request
import numpy as np
from PIL import Image
import cv2
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '../../public/assets/city'); tmp = sys.argv[1]; os.makedirs(tmp, exist_ok=True)
W = 'https://gdi.berlin.de/services/wms/truedop_2024?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=truedop_2024&STYLES=&SRS=EPSG:25833&FORMAT=image/jpeg'
m = json.load(open(f'{out}/map.json')); N, T = 1280, 4000
def tile(k):
    f = f'{tmp}/{k}.jpg'
    if not os.path.exists(f):
        i, j = map(int, k.split('_')); x, n = 392000 + i * T, 5820000 - j * T
        for a in range(4):
            try: d = urllib.request.urlopen(f'{W}&BBOX={x},{n - T},{x + T},{n}&WIDTH={N * 2}&HEIGHT={N * 2}', timeout=120).read(); Image.open(io.BytesIO(d)).load(); break
            except Exception as e: print(k, e, flush=True); time.sleep(4 * (a + 1))
        else: raise SystemExit('no answer for ' + k)
        open(f, 'wb').write(d); time.sleep(.3)
    return cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2RGB)
def look(a):   # summer photo → a calm evening-proof ground: a little less haze, a little less neon in the lawns
    f = a.astype(np.float32) / 255; l = (f @ np.float32([.3, .59, .11]))[..., None]; f = l + (f - l) * 1.06; f = np.clip((f - .045) * 1.05, 0, 1); return (f * 255 + .5).astype(np.uint8)
old = np.asarray(Image.open(f'{out}/map0.webp').convert('RGB')).astype(np.float32) / 255; W0, H0 = 2000, round(2000 * m['h'] / m['w']); old = cv2.resize(old, (W0, H0), interpolation=cv2.INTER_AREA)
g = np.clip((old[..., 1] - np.maximum(old[..., 0], old[..., 2])) * 7, 0, 1)[..., None]; w = np.clip((old[..., 2] - old[..., 0]) * 6, 0, 1)[..., None]; big = np.float32([.60, .60, .56]) * (1 - g) + np.float32([.38, .43, .28]) * g; big = big * (1 - w) + np.float32([.24, .32, .35]) * w; out_ = (np.abs(old - old[2, 2]).max(2) < .02)[..., None]   # outside the map: fields and woods in soft patches
rng = np.random.default_rng(7); patch = sum(cv2.resize(rng.random((max(2, H0 // k), max(2, W0 // k))).astype(np.float32), (W0, H0), interpolation=cv2.INTER_CUBIC) * a for k, a in ((90, .5), (34, .3), (12, .2)))[..., None]; land = np.float32([.42, .43, .31]) * (1 - np.clip((patch - .4) * 4, 0, 1)) + np.float32([.27, .29, .19]) * np.clip((patch - .4) * 4, 0, 1)
big = np.where(out_, land, big) * 255
s = W0 / (m['w'] * 16)
for q, k in enumerate(m['b']):
    a = tile(k); a = cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA); empty = (a.min(2) > 250) ; empty = cv2.morphologyEx(empty.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9))) > 0; b = look(a)
    i, j = map(int, k.split('_')); px, py = round((i * T - m['o'][0]) * s), round((j * T - m['o'][1]) * s); n = round(T * s); small = cv2.resize(b, (n, n), interpolation=cv2.INTER_AREA).astype(np.float32); hole = cv2.resize(empty.astype(np.float32), (n, n), interpolation=cv2.INTER_AREA)[..., None]
    y0, y1, x0, x1 = max(0, py), min(H0, py + n), max(0, px), min(W0, px + n); c = (slice(y0 - py, y1 - py), slice(x0 - px, x1 - px)); big[y0:y1, x0:x1] = small[c] * (1 - hole[c]) + big[y0:y1, x0:x1] * hole[c]
    if empty.any(): f = cv2.resize(big[max(0, py):py + n, max(0, px):px + n], (N, N), interpolation=cv2.INTER_CUBIC); b = np.where(empty[..., None], np.clip(f, 0, 255).astype(np.uint8), b)
    Image.fromarray(b).save(f'{out}/air/{k}.webp', quality=58, method=6); print(q, k, os.path.getsize(f'{out}/air/{k}.webp') >> 10, flush=True)
Image.fromarray(np.clip(big, 0, 255).astype(np.uint8)).save(f'{out}/air0.webp', quality=74, method=6)
