# Open city — all of Berlin, 1:1

Since 22 Dec 2026. Every Ausgang leads into one walkable 3D city; every station stands at its real place and can be entered.
Street View is only a fallback (`localStorage 'berlin-walk3d' = '0'`, or when the city cannot load).

## Coordinates
City metres: `x = east − 392000`, `z = 5820000 − north` (UTM 33N, EPSG:25833), y up, street = 0 (Berlin is kept flat). The group of the
city moves so that the player stays near `AREA` (x −3000, z −14000); it shifts when he is more than 1400 m away.

## Files
| File | Job |
|---|---|
| `src/street/Walk3D.js` | the only controller: out of / into stations, buttons, riding, Späti, compass |
| `src/city/CityStream.js` | which tiles are loaded, detail by distance, collisions and ground queries |
| `src/city/CityWorker.js` | Web Worker: tile → vertex buffers |
| `src/city/CityMaterials.js`, `CityTextures.js` | façade and ground materials |
| `src/city/CityLife.js` | street furniture, trees, parked cars, traffic, people, shop signs, lamps, Pfand |
| `src/city/CityRail.js` | viaducts, U/S-Bahn, trams and buses that you can ride |
| `src/city/CityStations.js` | entrances, stairs, signs, elevated platforms |
| `src/city/CityLandmarks.js` | hand-made landmarks (the official model of those is skipped) |

## Data
- `public/assets/city/` in this branch: façades, ground, sky, `stations.json` (195 places, 741 entrances), `lines.json` (177 lines),
  `rails_0.bct`, `index.json`.
- **Tiles are not in this branch.** 3800 tiles of 500 m (`t2/`), the skyline (`f2/`) and the map (`m/`), ±320 MB, live on the orphan branch
  `city-tiles`. `npm run build` gets them with `scripts/fetch-city.mjs`; the commit is pinned in `scripts/city-tiles.json`.
  A checkout without them: `node scripts/fetch-city.mjs`. Clone the game with `--single-branch --branch fase-1`.
- Tiles are cached for a week. After a change of the format, rename the folders so that nobody mixes old and new.

## New tiles (`tools/city/`)
Get the sources (LoD2 atom feed, WFS layers of gdi.berlin.de, TrueDOP WMS, bbbike OSM extract) → `lod2bin.cpp`, `wfs_pack.py`,
`alkis_pack.py`, `osm_extract.py`, `osm_shard.py` → `build_tiles.py <data> <out> [km ids|all|ring]` (5–10 s per km²; the
aerial photo decides roof colours and what is lawn, garden or paving: check that `dop/<e>_<n>.jpg` exists) → `build_far.py`,
`stations_raw.mjs`, `build_rails.py` → `pack_tiles.py <out> <final>` → `build_map.py` → commit on `city-tiles`, new sha in `scripts/city-tiles.json`.
Pictures: `build_facades.py`, `build_ground_trees.py`, `build_sky.py`.

## Map and way (22 Dec 2026)
- `src/city/CityMap.js`: round map that turns with you, and the whole city when you tap it (or press M). Drag, pinch, wheel, double tap,
  search (stations, districts, parks, 7,600 streets), live trains, trams and buses (`CityRail.fleet`), places, parcel and home.
- `src/city/CityRoute.js`: A* over the walking pictures, up to 6 km; `follow` gives the rest of the way, `Trail` the blue arrows on the
  ground. Further away: only the direction. `BerlinWalk3D.goTo(x, z, name)`, `.way()`, `.map()`.
- Pictures from the tiles themselves (`tools/city/build_map.py`): `m/a` 1 m, `m/b` 4 m, `m/r` walking (branch `city-tiles`), `map0.webp`,
  `map.json`, `map_names.json` in this branch. Run it after every new set of tiles.
- `src/city/CityGrass.js`: blades of grass on the lawns within 15 m.

## Driving, things to do, the way out (22 Dec 2026)
- `src/city/CityDrive.js`: every parked car and every e-scooter that stands in the street can be used. Scooter: first person, 22 km/h.
  Car: camera behind it, 58 km/h, pulls out of the bay by itself (`lane`), stops for people, other traffic sees it (`asCar`).
  Off: `localStorage 'berlin-engine' = '0'` silences the motor. `BerlinWalk3D.drive()`, `.park()`.
- `src/city/CityPlay.js` (button 🎯): courier with real shops and doors, taxi, five time trials between stations, 63 sights
  (stars on the map). Save section `sandbox`. `BerlinWalk3D.play()`.
- `src/street/Crossing.js` instead of the black screen: the last picture dissolves into the new one; you walk up and down the stairs by
  yourself (`step` in Walk3D). `ahead` loads the street above the platform where you stand and compiles its materials.
- `src/state/FrameGovernor.js`: lowers the pixel ratio in steps when frames take longer than 22 ms, and raises it again. `BerlinFrames.status()`.

## Modelled houses: Alexanderplatz (22 Dec 2026)
- `src/city/CityHouses.js` builds 15 houses and the square with real depth (pillars, floor bands, recessed panes, canopies) on the surveyed
  outlines in `src/data/alexHouses.js`. One pane strip per storey plus boxes in front of it: all of it is 39,000 triangles, made in the
  worker in about 60 ms, 15 draw calls. It is one set (`City_Houses`), visible up to 3.6 km, not part of the tiles.
- `GONE` / `SOLID` / `OPEN` / `LOOK` / `PLAZA` / `NOFENCE` tell CityWorker which survey blocks disappear, where you cannot walk, what gets
  another façade class, where the paving goes. The skyline leaves the same blocks out.
- Sheets 17–20 (`tools/city/build_facades_near.py`): panes (one kind per row), stone, smooth panels, brick. In a vertex the kind is layer + 3 (20–23).
- **Next house:** outline into `alexHouses.js` (LoD2, any ring direction), a `house('Name', () => …)` with `walls`, `shops`, `storeys`, `roof`, and the outline in `SOLID`.
- Honest limits: rhythm and colours by eye, not measured. 030BLN and The Berlinian are drawn as they may look at the end of 2026 (no photo of the
  finished façades used); the upper storeys of The Berlinian stand as a bare frame. The band on Haus des Lehrers is our own pattern and the
  fountain a plain one, because the originals are works of art under copyright.
- `BerlinWalk3D.goto(52.52114, 13.41313)` = the World Clock.

## Work, home, stories
Within 220 m of a station `Walk3D` sends `metro-walk-place` (`{ ctx: { name } }`, null when you leave). Kiez Kurier, the flat at
Rosa-Luxemburg-Platz, city missions, episodes and `BerlinCityDiscovery.where()` listen to it, next to Street View. The **Area** button opens
the list and map of `StreetScreen` (`BerlinStreet.area(name, lat, lon)`); "Show the way" sets the arrow (`BerlinWalk3D.guide(lat, lon, name)`).

## Check
`node tools/city/shots.mjs` (pictures of the city alone) · `node tools/city/play.mjs <url> <folder>` (out of a station, stairs, choice of
platform, tram, Späti in the real game) ·
`node tools/city/play-area.mjs <url> <folder>` (delivery job, home, stories, area guide) ·
`node tools/city/play-drive.mjs <url> <folder>` (stairs, scooter, car, courier, taxi, sights). Console: `BerlinWalk3D.status() / enter('U8') / goto(lat, lon) / teleport(x, z) / leave()`.

## Known limits
Flat terrain; cuttings of the S-Bahn lie at street level · façades follow building period and use, they are not photos · a short fade between
street and platform · traffic follows the street network but knows no traffic lights · trams and buses follow the real route with fixed intervals.
