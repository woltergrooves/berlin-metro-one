# Berlin Life — takes the badges off car_van in public/assets/props/cars.glb: star on the grille and the hub caps, maker's name and type at the back.
#   python3 -I tools/props/debrand_van.py public/assets/props/cars.glb      (needs Pillow and numpy; run again after pack_props.mjs)
# The picture goes back into its own place in the file, so nothing else changes.
import io, json, struct, sys
import numpy as np
from PIL import Image

path = sys.argv[1]; raw = bytearray(open(path, 'rb').read())
n = struct.unpack_from('<I', raw, 12)[0]; doc = json.loads(raw[20:20 + n]); base = 20 + n + 8
van = next(k for k in doc['nodes'] if k.get('name') == 'car_van'); mesh = van.get('mesh') if 'mesh' in van else next(doc['nodes'][c]['mesh'] for c in van['children'] if 'mesh' in doc['nodes'][c])
tex = doc['materials'][doc['meshes'][mesh]['primitives'][0]['material']]['pbrMetallicRoughness']['baseColorTexture']['index']; t = doc['textures'][tex]
img = doc['images'][t.get('source', t.get('extensions', {}).get('EXT_texture_webp', {}).get('source'))]; view = doc['bufferViews'][img['bufferView']]; at, size = base + view.get('byteOffset', 0), view['byteLength']
a = np.asarray(Image.open(io.BytesIO(bytes(raw[at:at + size]))).convert('RGB')).astype(np.float32).copy(); assert a.shape[0] == 1024

def patch(x0, y0, x1, y1, dx, dy, soft=3):   # covers a spot with the piece dx, dy further on, with a soft edge
    h, w = y1 - y0, x1 - x0; k = np.minimum.outer(np.minimum(np.arange(h) + 1, h - np.arange(h)), np.full(w, 99)); k = np.minimum(k, np.minimum(np.arange(w) + 1, w - np.arange(w))[None]); k = np.clip(k / soft, 0, 1)[..., None]
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - k) + a[y0 + dy:y1 + dy, x0 + dx:x1 + dx].copy() * k
patch(195, 423, 239, 464, -44, 2)                                   # star on the grille
a[468:480, 612:666] = a[468:480, 610:611]                           # maker's name: the bar goes on
patch(449, 485, 482, 500, 0, 14); patch(655, 485, 702, 500, 0, 14)  # type at the back
y, x = np.mgrid[400:432, 827:859]; r = np.hypot(x - 842.6, y - 416)[..., None]; k = np.clip((11.5 - r) / 2, 0, 1); a[400:432, 827:859] = a[400:432, 827:859] * (1 - k) + (188 - r * 2.2) * k   # hub cap
im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
for q in range(88, 40, -2):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); b = b.getvalue()
    if len(b) <= size: break
raw[at:at + size] = b + bytes(size - len(b)); open(path, 'wb').write(raw); print('quality', q, len(b), 'of', size); im.save('/tmp/van_after.png')
