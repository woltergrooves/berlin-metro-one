#!/usr/bin/env python3
"""Berlin Life — sky photos (Poly Haven, CC0): python3 build_sky.py <folder with *_puresky.hdr (2k)> <out>.  Upper half, tone mapped, 2048 × 512."""
import sys, os, cv2, numpy as np
S, O = sys.argv[1:3]
for n, f, ex, sat in (('day', 'kloofendal_48d_partly_cloudy_puresky', .86, .78), ('dusk', 'belfast_sunset_puresky', 1.0, .9)):
    a = cv2.imread(f'{S}/{f}.hdr', cv2.IMREAD_ANYDEPTH | cv2.IMREAD_COLOR)[:, :, ::-1][:512]; l = a.mean(2); y, x = np.unravel_index(np.argmax(cv2.GaussianBlur(l, (0, 0), 6)), l.shape); a = a / np.percentile(l, 70) * .42 * ex / .62; g = a.mean(2, keepdims=True); a = g + (a - g) * sat; a = a * (1 + a / 16) / (1 + a) * 1.18; a = np.clip(a, 0, 1) ** (1 / 2.2)
    cv2.imwrite(f'{O}/sky_{n}.webp', (a[:, :, ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84]); print(n, 'sun at u', round(x / 2048, 3), 'height', round(90 - y / 1024 * 180, 1), os.path.getsize(f'{O}/sky_{n}.webp') // 1024, 'KB')
