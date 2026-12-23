# Whole streets from the survey (made for `linden`, 23 December 2026)
1. `node extract.mjs <x0> <z0> <x1> <z1> /tmp/blocks.json` takes every survey block with its real footprint, walls and roofs out of the tiles.
2. `houses.py`: which block belongs to which house: boxes in street metres u, v (the grid of Friedrichstadt is turned by -4.6 degrees, see gen.py; another quarter has another angle).
3. `python3 gen.py` draws check maps (/tmp/c1.png and on), `python3 build.py` writes `data.js`, `python3 skips.py` writes `skips.js`. Needs shapely, numpy, cv2. Run them in this folder; the folder of the district stands in OUT.
4. How a house looks is one line in `src/districts/linden/houses.js`; the shader and the builder in `lib.js` there can be used by other districts.
