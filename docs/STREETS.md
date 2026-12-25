# Great streets, house by house (25 December 2026)

Four districts are streets: `torstrasse`, `friedrichstrasse` (all of it that `linden`, `friedrichstadt` and `checkpoint` leave), `kudamm`, `kmallee`. Every house along them has a line of its own. All of `docs/DISTRICTS.md` holds too.

## Where it comes from
1. `python3 -W ignore tools/district/street/facts.py <street>` collects what is officially known per house: house numbers, storeys, use (ALKIS), monuments with architect and year (Landesdenkmalamt), age of the block, OpenStreetMap (colour, material, year, name, shops). Output in `$FACTS` (`/home/claude/work/facts`): `<street>.txt` (one line per house), `<street>_monuments.txt`, `<street>_map_<n>.png`.
2. `… build.py <street>` writes `data.js` (outlines, heights, roofs from the survey) and `skips.js` (exactly the survey blocks that go). Wishes in `tools/district/street/<street>.json`: `leave`, `join`, `own`, `eaves` (header of build.py). Run it again after a change there; never edit data.js or skips.js by hand.
3. `houses.js`: how a house looks, by hand. `seed.py` made the first version from the facts; it never overwrites.

## A house in houses.js
`t100: { body: 'stucco', col: '#d9c9a6', base: 'shop', h0: 4.6, st: 3.9, … }`. Only ids that stand in data.js count.

| field | what |
|---|---|
| `body` | front above the ground floor. **Painted sheets, the look of the rest of the city:** `stucco` (1870 to 1914), `blocks` (ashlar, about 1910), `brickold`, `twenties` (plaster, brick stripes), `fifties`, `slab` (concrete panels with balconies), `modern` (after 1990, French windows), `curtain` (office grid), `works` (factory windows in brick), `court`. **Drawn by the shader, real reveals, everything free:** `stone dense punch square grid wide slot tall old round great office ribbon balcony stripes glass night` (sizes in `STYLES` of `src/districts/street.js`) |
| `base`, `h0`, `baseCol` | ground floor: `shop`, `arcade` (2.6 m deep), `vault` (round arches), `foot` (rusticated), `plinth`, `lobby`, or a sheet name (its own shops and doors); height; colour |
| `col`, `line` | colour of the wall, of ledges and frames. Sheets are multiplied with it: a light colour stays light |
| `st`, `bay` | height of a storey, width of a window axis (metres). **Get storeys and number of axes right: that is what makes a house recognisable** |
| `levels` | `[[0.6, 'stone', '#…'], [1, 'glass']]` different fronts one above the other (share of the height, style, colour) |
| `top`, `topCol` | storeys that are set back |
| `roof`, `roofSkin`, `slope`, `slopeSkin` | flat roof and steep roof: colour; skins `bitumen`, `gravel`, `pan` (tiles), `seam` (sheet metal), `lattice` (glass) |
| `dorm`, `dormCol` | a dormer every so many metres of eaves |
| `cornice`, `belt`, `sill` | size of the cornice (0 = none), of the band over the shops; `sill: 1` sills, `2` sills and hoods (good with `stucco`) |
| `pil` | pilasters `[every n axes, width, depth, top]` |
| `balc` | `[{ every, off, w (axes), d, from, to, kind: 'iron' \| 'solid' \| 'glass', rail: colour }]` storey 0 = first above the shops |
| `bays` | Erker on the longest street wall: `[{ u: 0..1 along it, w, d, from, to, col, style, cut, balcony: {} }]` |
| `gables` | in front of the roof: `[{ u, w, h, shape: 'tri' \| 'round' \| 'step' \| 'box', style: null = blind }]` |
| `awn` | awnings over the shops: colour |
| `yard` | colour of the walls in the yard |
| `at({ front, side, dir, l, x, z, s })` | other values for single walls: `front` = looks to the road, `l` length, `dir` N E S W, `x, z` middle in city metres. E.g. a side street that is plainer |
| `close` | up to where the relief is drawn (150 m) |

u runs along the wall with the house on your left hand side when you look along it from outside, from the right end to the left end or the other way: try one picture.

`extras.js`: `EXTRA.t1 = c => { … }` for what is special: corner towers, columns, domes, porches, names. `c.word('TEXT', width, height, x, z, y, { color, font, night, far })` puts plain letters on the wall nearest to a city point; `c.wall(x, z)` gives that wall (`e` edge, `p` place along it, `y1` eaves, `yaw`); `c.at(x, z)` turns city metres into metres of the group; add meshes of `Build` (kit.js) to `c.far` (always) or `c.near` (close by); `c.f` and `c.r` take extra walls (`c.f.wall(a, b, y0, y1, col, style, {})`) and relief.
Own styles beside the common ones: `street(DATA, { styles: { tiles: { bay: 3, … } } })` in marks.js.

`stories.js`: `PLATES` `[house, x, z, title, text]` to read on the wall, `LINES` for passers-by, `SCENES`. `SIGHTS` in houses.js: `{ t1: ['Soho House', 45, 'One short line'] }`.

Known limits of the builder: pieces of a round corner shorter than about a metre have no window (kudamm/extras.js `bend` puts them in), fronts that stand behind a low row of shops count as yard walls in the survey (kmallee/lib.js gives them their front back).
