#!/usr/bin/env python3
"""Berlin Life — HDRI skies and rooms (Poly Haven, CC0): python3 build_sky.py <folder with *.hdr> <out>.
Every picture comes in two parts: <n>.webp, tone mapped (what you see), and <n>_g.webp, small, how much brighter it really was: light = picture * 2^(g * 6).
That gives the browser the full range of the .hdr for about 100 KB instead of 5 MB. Skies: upper half, sun in the middle (u = .5)."""
import sys, os, cv2, numpy as np
S, O = sys.argv[1:3]; CAP = 6.0
def tone(a): return np.clip(a * (1 + a / 16) / (1 + a) * 1.18, 0, 1)
def save(n, a, size, gsize, q=84):
    l = tone(a); p = (l ** (1 / 2.2)); big = a.mean(2) + 1e-4; low = l.mean(2) + 1e-4; g = np.clip(np.log2(np.maximum(big / low, 1)) / CAP, 0, 1)
    p = cv2.resize(p.astype('f4'), size, interpolation=cv2.INTER_AREA); g = cv2.resize(g.astype('f4'), gsize, interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{O}/{n}.webp', (p[:, :, ::-1] * 255).round().astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, q]); cv2.imwrite(f'{O}/{n}_g.webp', (g * 255).round().astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 90]); print(n, [os.path.getsize(f'{O}/{n}{e}.webp') // 1024 for e in ('', '_g')], 'KB, brightest', round(float(a.max()), 1), 'mean', round(float(a.mean()), 2))
def read(f): return cv2.imread(f'{S}/{f}.hdr', cv2.IMREAD_ANYDEPTH | cv2.IMREAD_COLOR)[:, :, ::-1].astype('f4')
#   name, file, brightness of the ordinary sky, colour
for n, f, ex, sat, sun in (('sky_clear', 'kloofendal_43d_clear_puresky', .50, .82, 1), ('sky_day', 'kloofendal_48d_partly_cloudy_puresky', .58, .8, 1), ('sky_grey', 'kloofendal_overcast_puresky', .62, .6, 0), ('sky_dusk', 'belfast_sunset_puresky', .68, .9, 1), ('sky_night', 'qwantani_night_puresky', .05, .75, 0)):
    a = read(f); H = a.shape[0] // 2; a = a[:H]; l = cv2.GaussianBlur(a.mean(2), (0, 0), 6); y, x = np.unravel_index(np.argmax(l), l.shape)
    if sun: a = np.roll(a, a.shape[1] // 2 - x, 1); print(n, 'sun', round(90 - y / H * 90, 1), 'degrees high')
    a = a / np.percentile(a.mean(2), 70) * ex; g = a.mean(2, keepdims=True); a = np.maximum(g + (a - g) * sat, 0); save(n, np.minimum(a, 64), (2048, 512), (512, 128), 93)
for n, f, ex in (('room_metro', 'metro_vijzelgracht', .5), ('room_cafe', 'comfy_cafe', .5)): a = read(f); save(n, np.minimum(a / np.percentile(a.mean(2), 70) * ex, 64), (768, 384), (384, 192), 80)
