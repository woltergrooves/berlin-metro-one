#!/usr/bin/env python3
"""Berlin Life — the façade sheets at double size as compressed textures (src/city/CitySharp.js), 22 Dec 2026.
  python3 tools/city/build_sharp.py <work folder> <path to basisu> public/assets/city/ktx
Runs build_facades.py and build_facades_near.py with colour 2048 px, normal and mask 1024 px as PNG, puts the paint mask in the alpha of the colour and
roughness + glass in blue + alpha of the normal, and encodes every sheet by itself (one array file of 21 sheets needs more than 8 GB of memory).
  … public/assets/city/ktx_ams ams         only the sheets of Amsterdam (build_facades_ams.py)
basisu: git clone https://github.com/BinomialLLC/basis_universal, cmake, make. Every colour file needs alpha (-force_alpha), or the formats differ."""
import sys, os, re, subprocess
from PIL import Image
W, BU, OUT = sys.argv[1:4]; here = os.path.dirname(os.path.abspath(__file__)); os.makedirs(f'{W}/sheets', exist_ok=True); os.makedirs(f'{W}/cache', exist_ok=True); os.makedirs(OUT, exist_ok=True)
s = open(f'{here}/build_facades.py').read().replace('n, z=1024:', 'n, z=2048:').replace('.webp', '.png').replace(', quality=q, method=6)', ')'); s = re.sub(r"'n', 512\)", "'n', 1024)", s); s = re.sub(r"'m', 512\)", "'m', 1024)", s); open(f'{W}/a.py', 'w').write(s)
t = open(f'{here}/build_facades_near.py').read().replace('.webp', '.png').replace(', [cv2.IMWRITE_WEBP_QUALITY, q]', '').replace('c, 1024, 84', 'c, 2048, 84').replace(', 512, 84', ', 1024, 84').replace(', 512, 88', ', 1024, 88'); open(f'{W}/b.py', 'w').write(t)
if sys.argv[4:] == ['ams']: u = open(f'{here}/build_facades_ams.py').read().split('# The ground:')[0].replace("{here}/build_facades.py", "{here}/a.py").replace('.webp', '.png').replace(', quality=86, method=6)', ')'); open(f'{W}/ams.py', 'w').write(u); subprocess.check_call([sys.executable, f'{W}/ams.py', f'{W}/cache', f'{W}/sheets']); K = [0, 1, 2, 4, 7, 8, 12, 13]
else: subprocess.check_call([sys.executable, f'{W}/a.py', f'{W}/cache', f'{W}/sheets']); subprocess.check_call([sys.executable, f'{W}/b.py', f'{W}/sheets']); K = range(21)
for k in K:
    c, m, n = (Image.open(f'{W}/sheets/f{k}_{x}.png').convert('RGB') for x in 'cmn'); c.putalpha(m.split()[0].resize(c.size, Image.BICUBIC)); c.save(f'{W}/c.png', compress_level=1); r, g, _ = n.split(); _, ro, gl = m.split(); Image.merge('RGBA', (r, g, ro.resize(n.size), gl.resize(n.size))).save(f'{W}/n.png', compress_level=1)
    q = ['-q', '255', '-comp_level', '3'] if k in (17, 18, 19) else ['-q', '150', '-comp_level', '1']
    subprocess.check_call([BU, '-ktx2', '-mipmap', '-mip_srgb', *q, '-force_alpha', '-file', f'{W}/c.png', '-output_file', f'{OUT}/c{k:02d}.ktx2'], stdout=subprocess.DEVNULL); subprocess.check_call([BU, '-ktx2', '-uastc', '-uastc_level', '1', '-uastc_rdo_l', '2', '-mipmap', '-mip_linear', '-linear', '-file', f'{W}/n.png', '-output_file', f'{OUT}/n{k:02d}.ktx2'], stdout=subprocess.DEVNULL); print(k, os.path.getsize(f'{OUT}/c{k:02d}.ktx2') // 1024, os.path.getsize(f'{OUT}/n{k:02d}.ktx2') // 1024, 'KB')
