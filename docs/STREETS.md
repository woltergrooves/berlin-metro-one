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
| `balc` | `[{ every, off, w (axes), d, from, to, kind: 'iron' \| 'solid' \| 'glass' \| 'loggia', rail: colour }]` `loggia`: a hole in the wall 1.25 m deep with a window at the back and a parapet (`front: 'iron'` = bars), `w` its width in axes. Storey 0 = first above the shops |
| `bays` | Erker on the longest street wall, or with `on: [x, z]` on the wall nearest to that city point (what `at()` returns belongs to the wall it was asked for): `[{ u: 0..1 along it, w, d, from, to, col, style, cut, balcony: {} }]` |
| `gables` | in front of the roof, `on` as with `bays`: `[{ u, w, h, shape: 'tri' \| 'round' \| 'step' \| 'box', style: null = blind }]` |
| `awn` | awnings over the shops: colour |
| `yard` | colour of the walls in the yard |
| `at({ front, side, dir, l, h, y0, x, z, s })` | other values for single walls: `front` = looks to the road, `l` length, `h` height of the wall, `y0` where it begins, `dir` N E S W, `x, z` middle in city metres. E.g. a side street that is plainer |
| `close` | up to where the relief is drawn (150 m) |
| `frame` | colour of the window frames: `white cream brown green grey black ox` (without a word old houses choose one by their id, others keep the colour of their style) |
| `stair` | number of the axis (0 = the first) that is the stairwell: one lamp for the whole row at night. By itself over the house door, on two old houses in five and most later ones. `null` = none |
| `eave` | height of the cornice when the survey draws the front higher: what is above it becomes the steep part of the roof (o25) |
| `over`, `overBalc` | 1: walls to the road that stand behind a low row of shops, which the survey calls yard walls, get the front (`body`, no ground floor) and these balconies. 2: every yard wall gets it (a house that stands free, like a chapel) |

u runs along the wall with the house on your left hand side when you look along it from outside, from the right end to the left end or the other way: try one picture.

`extras.js`: `EXTRA.t1 = c => { … }` for what is special: corner towers, columns, domes, porches, names. `c.word('TEXT', width, height, x, z, y, { color, font, night, far })` puts plain letters on the wall nearest to a city point; `c.wall(x, z)` gives that wall (`e` edge, `p` place along it, `y1` eaves, `yaw`); `c.at(x, z)` turns city metres into metres of the group; `c.solid([[x, z], …])` makes the outline of what you built there solid for walkers and cars (city metres, closed; `true` behind it = an open line); add meshes of `Build` (kit.js) to `c.far` (always) or `c.near` (close by); `c.f` and `c.r` take extra walls (`c.f.wall(a, b, y0, y1, col, style, {})`) and relief.
A style may have `post: 0.15` (half the width in metres of the masonry between the panes `w[3]`: windows in pairs or threes, o26) and `fit: 1` (the opening is as large as its axis allows).
Own styles beside the common ones: `street(DATA, { styles: { tiles: { bay: 3, … } } })` in marks.js.

`stories.js`: `PLATES` `[house, x, z, title, text]` to read on the wall, `LINES` for passers-by, `SCENES`. `SIGHTS` in houses.js: `{ t1: ['Soho House', 45, 'One short line'] }`.

## What comes by itself (`src/districts/streetdetail.js`, 29 Dec 2026)
Every old house gets this without a word in houses.js, chosen by its id, so it is the same on every visit and device: a house door or a gate with surround, step, bells, lamp and number, piers between the shops, some awnings, dirt along the foot, streaks under sills and cornice, mended plaster (smooth fronts only), a few open windows and flower boxes, gutter and rain pipe, chimneys, now and then a dish or an aerial, plants, chairs and washing on balconies (`balc`), tags, stickers and posters. Colours shift a little per house. Gables over a neighbour are bare fire walls.

Which house: `age` follows from `body`: `old` (stucco, blocks, brickold, old, round, plain, court), `mid` (twenties, fifties, slab, works: no awnings, chimneys or mended plaster), `new` (all others: nothing). How much is written on the walls follows from the place (`wearAt`: Kreuzberg 1, Neukölln 0.9, the west 0.12). For a whole street: `marks({ …, wear: 0.5 })`.

| field | what (0 = none, unless said otherwise) |
|---|---|
| `age`, `fine` | `'old' \| 'mid' \| 'new'`; `fine: 0` = nothing of this (chimneys: `chim: 0`), `fineTo` metres up to where it is drawn (58 + half the front) |
| `ground` | ground floor from left to right as you face it: `'ssgws'` s shop, w window, d door, g gate. For `base: 'stucco'`; with `shop`, `vault`, `foot`, `plinth` only d and g count |
| `door`, `doorCol`, `pass` | which door (0 to 3), its tint, gate shut (0) or a grille with a look into the yard (1) |
| `tone`, `wear`, `dirt`, `mend` | colour shift (1), writing 0 to 1, streaks and dirt, number of mended places |
| `open`, `flower`, `dish` | share of the windows (0.05, 0.07, 0.02) |
| `pipe`, `chim`, `life`, `awnAuto` | rain pipe (`'l'` = at the left), number of chimneys, things on balconies, awnings by themselves |
| `ivy` | `[[from u, to u, from y, to y]]` in metres along the main front |
| `aus` | signs at right angles `[[0..1 along the front, 'BAR', board, letters]]`. The city hangs the names flat on the wall (CityLife), so say WHAT it is here, not the name again. 64 different ones are ready at a time, a sign out of view gives its place to a new one, so write as many as the street has |
| `turret` | a corner tower, closed all round: `{ x, z }` its middle (city metres), `r` 2.6, `from`, `to` the part with windows (degrees, 0 = south, 90 = east), `n` sides of that part (6, fewer by itself when the window of the style would not fit), `y0`, `y1` bottom and eaves (`h0`, eaves of the house + 2.4), `roof` colour, `hat: 'dome' \| 'cone' \| 'bell' \| 'flat'` or `[[radius, height] …]`, `h` its height, `bay`, `st`, `style`, `col` |
| `stripe` | stripes on all awnings of the house: 1, 0 or a colour (without a word: on about half of the houses) |

**Windows and evening light, the whole city (30 Dec 2026, `src/city/CityMaterials.js`: `LAMPS`, `FLAT`, `AWAKE`).**
- Behind every window up to 46 m lies a room, and in the window hangs or stands something: curtains, a blind, a net curtain, slats, a plant (`dress`). Offices (`curtain`, `works`, and styles with `lit` 0.44 to 0.79) have strip lights and slats. The glass lies 5 cm behind the frame. In styles with a cross bar one flat in eight has new windows without it.
- `AWAKE` says per hour which share of homes, shops, offices, bars and stairwells is lit. It follows the clock only, so everybody sees the same. Each window has a bedtime, two windows side by side are one flat. Television flickers blue. The light on the stairs goes on and off by itself every four minutes.
- `lit` of a style is a share of that: 0.36 = an ordinary home, above 0.8 = always lit.
- Shops throw light on the pavement (`glowT` in `CityWares.js`, a map of 32 KB, one look-up a pixel): only where a shop is known.
- Round corners that the survey cut into pieces under 1.15 m are drawn in wider ones with windows (`bends`). Windows in gables are set one by one, only where they fit under the edge. Reds and very dark colours are taken back a little (`calm`), so give the colour of the photo.
- A name in own letters (`c.word`, or `c.said('SO36', x, z)` for a `sign()`) keeps the sign of the city with the same name away (16 m).

**Shop windows (`src/city/CityWares.js`, 29 Dec 2026), the whole city, also outside the streets.** What stands behind the glass follows from the shop that is really there: its kind (CityLife, `places`) and words in its name (Blumen, Handy, Friseur, Bäckerei …). A window without a known shop gets a kind by its seed. Fourteen kinds: clothes, books, bakery, bar, spaeti, phones, fruit, plants, cafe, hair, pharmacy, home, shoes, office (nothing but a plant). Another kind for a word in a name: one line in `NAMES`. Drawn on one sheet of 1024 px (5.6 MB, 1.4 MB on phones), no meshes, up to 55 m away. With `base: 'shop'` and `'vault'` always, with `arcade` and `lobby` only where a shop is known.
City signs move up to 3 m along the wall, or get shorter, so that they never hang across a house door or gate (`DOORS`). Awnings have a case, a front bar and arms. Bays (`bays`) have sills, bands and streaks on all three sides. `plain` has a smooth band round each window and a zinc sill where `sill` is not given.

Also new: `body: 'plain'` (old house that lost its stucco: smooth, painted sashes). With `base: 'stucco'` an awning hangs under the city's signs. Cost: about 330 triangles in at most 2 meshes per house, made when you come within about 65 metres, a few milliseconds a frame at most.

## The example: Oranienstraße 17 to 30
1. Count storeys and axes on the oblique photo first: `st`, `bay`, `h0` (4.0 to 4.4). Nothing else matters as much.
2. Is there still stucco? Then `stucco` with `sill: 2`. Smooth front: `plain` with `sill: 1`. Mixing the two makes the street.
3. Colours paler than you think: `#dcbd88` is a strong ochre in the sun. `line` a little lighter than `col`.
4. `slope` as on the photo: red tiles, brown tiles, or grey with `slopeSkin: 'bitumen'`. Neighbours differ.
5. `ground`: one `d` or `g` a house, the gate where the photo shows the way to the yard.
6. A part that stands forward: `bays` with `d: 0.25, cut: 0.01`. A real Erker: `d: 0.6` or more.
7. Awnings (`awn`, `awnIf`) in the colours of the photo, not on every shop.
8. `aus` for one shop in three, from the facts file.
9. One thing per house that nobody else has: ivy, a gable, a balcony, a door colour.
10. Leave the rest to the builder, then look at eye level by day, at 21h in December and in rain.

Known limits of the builder: kudamm (`bend`) and kmallee (`lib.js`) still have solutions of their own for round corners and for fronts behind a row of shops, use `over` in new streets. Beyond 46 m the curtains are those of the painted sheet, which repeats after eight axes.

**Dirt and rain (31 Dec 2026).** The painted sheets of the whole city have a splash zone at the foot and dark runs under the sills by themselves, as much as `wearAt` says (`ROUGH`, CityMaterials.js, for shader and page). In rain the foot and the west side of every front get darker. Grey is grey in the shade now (`PLASTER`): do not make a grey wall warmer to fight the blue. A dark brown `slope` (like `#5a4030`) stays brown.

**Winter (31 Dec 2026).** From November to March `streetdetail.js` keeps windows shut and flower boxes empty.

**Trees and reds (31 Dec 2026).** Trees along a front are thinned by the city itself (`settle`, TreeKinds.js): do not clear them by hand to show a house. Dark reds and clinker no longer glow (`REDS`): give the real colour, a grey-brown stand-in now looks grey-brown.

Roofs of the houses that no street owns: `src/city/RoofThings.js` (OPEN-WORLD.md, last section). Flat roofs with `roofSkin: 'bitumen'` get the same mended felt, stains and joints from the shader.

**No sky between wall and roof:** `gaps` in `street.js` closes every roof edge and foot of a gable that has no wall under it, for all streets (build.py leaves out strips under 45 cm, 90 cm in the yard). Do not redraw such strips in extras.js: two walls in one plane flicker. Walls above `eave` become part of the roof.
