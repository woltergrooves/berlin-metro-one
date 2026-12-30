#!/usr/bin/env python3
"""Berlin Life — writes the tiles and skylines that are there into index.json (Berlin's stay in, Amsterdam's are renewed):  python3 ams_index.py <tiles> <skyline>"""
import json, os, sys
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/assets/city/index.json'); j = json.load(open(p)); west = lambda k: int(k.lstrip('k').split('_')[0]) < (-50 if k[0] == 'k' else -80)
for k, d in (('t', sys.argv[1]), ('f', sys.argv[2])): j[k] = sorted([q for q in j[k] if not west(q)] + [f[:-4] for f in os.listdir(d) if f.endswith('.bct') and not f.startswith('tall')]); print(k, len(j[k]))
json.dump(j, open(p, 'w'), separators=(',', ':'))
