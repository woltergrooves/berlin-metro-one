#!/usr/bin/env python3
"""Berlin Life - the pictures of place_pictures.mjs as small files: python3 tools/city/place_pictures.py <folder with jpg>
384 x 240, a little warmer and with more contrast, webp in public/assets/places/view/."""
import sys, os, glob
from PIL import Image, ImageEnhance
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/places/view'); os.makedirs(OUT, exist_ok=True); n = 0
for f in glob.glob(sys.argv[1] + '/*.jpg'):
    i = Image.open(f).convert('RGB').resize((384, 240), Image.LANCZOS); i = ImageEnhance.Contrast(ImageEnhance.Color(i).enhance(1.18)).enhance(1.1); r, g, b = i.split(); i = Image.merge('RGB', (r.point(lambda v: min(255, int(v * 1.04 + 2))), g, b.point(lambda v: int(v * .95))))
    p = f'{OUT}/{os.path.basename(f)[:-4]}.webp'; i.save(p, quality=72, method=6); n += os.path.getsize(p)
print(len(glob.glob(OUT + '/*.webp')), 'pictures', n // 1024, 'KB')
