# Open city — all of Berlin, 1:1

Since 22 Dec 2026. Every Ausgang leads into one walkable 3D city; every station stands at its real place and can be entered.
There is no other outside: Street View and every Google service left the game on 22 Dec 2026. If the city cannot load you stay on the platform.

## Coordinates
City metres: `x = east − 392000`, `z = 5820000 − north` (UTM 33N, EPSG:25833), y up, street = 0. All logic is flat; the hills are added when it is drawn (see Hills). The group of the
city moves so that the player stays near `AREA` (x −3000, z −14000); it shifts when he is more than 1400 m away.

## Files
| File | Job |
|---|---|
| `src/street/Walk3D.js` | the door for everybody else (`BerlinWalk3D`) and the start of `src/walk/` |
| `src/walk/` | you in the city, one owner per subject: `Arrive` (in and out), `Stairs`, `Platforms`, `Below`, `Feet`, `Flight`, `Wheels`, `Ride`, `Doors`, `Rooms`, `Frame` (every frame), `Button` (the yellow button), `Way`, `OnMap`, `World` (makes what lives here), `Screen`, `Picture`, `GodButtons`; `Player.js` holds the seven things that more than one part changes (`you.riding`, `you.inside` …) |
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

## The pace of the street, and the map (2 Jan 2027)
- **`src/city/Pace.js` decides what the stick means.** The top of the stick is the speed limit of the street you are on and a little more (30 → 35, 50 → 55, motorway 80 → 88), not the top speed of the car. Half the stick is a bit less than half of that. The limits come from `nav/car.bin` (`es`); `cell` in `RouteWorker.js` gives them along as the fifth value of a street.
- **Full throttle:** round button `#blGas` (`ItemWheel.js`, `BerlinWalk3D.throttle`) or Shift, as long as you hold it. Always on in a street race and a running time trial (`drive.hurry`, set in `walk/World.js`), not when the police are after you: a stolen car would otherwise never drive slowly.
- Steering does not cost speed, letting go slows down by itself (50 to a crawl in 6 s), the brake follows the thumb.
- The sign next to the small map shows the limit (`pace.sign`); nothing where there is none.
- **Check after any change to driving:** `node tools/street/pace.mjs`. `own.mjs` and `ring.mjs` switch `hurry` on, because they want to see the top speed. In the running game: `tools/city/play-pace.mjs <url> <out>` (PHONE=1 = iPhone).
- **Map:** group `car` (all 226 filling stations, all garages, car parks, dealers; the first two only when you own a car). Below 15% in the tank the small map points to the nearest pump. `hoods` = the 97 real borders, golden where you have been (`state/Been.js`). The auction is on the map.

## Driving, things to do, the way out (22 Dec 2026)
- `src/city/CityDrive.js`: every parked car and every e-scooter that stands in the street can be used. Scooter: first person, 22 km/h.
  Car: camera behind it, 108 km/h (`TOP` in data/cars.js; your own 85 to 200), pulls out of the bay by itself (`lane`), stops for people, other traffic sees it (`asCar`).
  Off: `localStorage 'berlin-engine' = '0'` silences the motor. `BerlinWalk3D.drive()`, `.park()`.
- `src/city/CityPlay.js` (button 🎯): courier with real shops and doors, taxi, five time trials between stations, 63 sights
  (stars on the map). Save section `sandbox`. `BerlinWalk3D.play()`.
- `src/street/Crossing.js` instead of the black screen: the last picture dissolves into the new one; you walk up and down the stairs by
  yourself (`step`, walk/Stairs.js). `ahead` (walk/Below.js) loads the street above the platform where you stand and compiles its materials.
- `src/state/FrameGovernor.js`: lowers the pixel ratio in steps when frames take longer than 19 ms (the two blurriest steps: 22.5 ms), and raises it again. `BerlinDev.Frames.status()`.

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

## Things to do: in the world, not in a menu
One button (`#walk3dGo`) names what you stand at (outside) or look at (inside). Sheets exist only for a talk and for the bag.
- **Outside** — `src/city/CityPoints.js`: Miro, Lea and Deniz; Miro's parcel and the person waiting for it; your front door; one poster per job or
  story of the station; a cargo bike (food runs); start flags (time trials); the puzzles at the World Clock, the Wall and so on. While you drive a car
  people wave: stop next to them for a taxi ride. Sights, parks, theatres and clubs: `BerlinStreet.outdoors(place)`.
- **Inside** — every Späti, bakery, café, snack bar, restaurant, supermarket, bar, clothes, book and department shop, market hall, and your flat.
  `Interior.js` builds the room from the kind (`LOOK`) and the goods of `KINDS` in `Places.js`; `SpaetiRoom.js` is the Späti. `RoomKit.js` holds the
  models of the goods and `focus()` (what you look at). Shops without a place card come from the shop signs of the tiles (`BerlinStreet.fromSign`).
- **New goods:** a line in `KINDS.<kind>.items` and a model in `GOODS`. **New kind of shop:** `KINDS`, `LOOK`, and the name in `ROOMS`.
- **Flat:** rules in `src/systems/HomeBase.js` and `HomeUpgradesV1.js`; bed, wardrobe, Pfand crate, rent letter and furniture are things in the room.
- Within 220 m of a station `Walk3D` sends `metro-walk-place` (`{ ctx: { name } }`, null when you leave); missions and stories listen to it.

## Speed (22 Dec 2026)
- **The underground sleeps while you are outside.** Stations, platforms and trains are ±14,000 objects; the city is ±1,000. `Tick.away` (the group of the
  city, set by Walk3D in `arrive`, cleared in `hide`) switches it: frame hooks and tasks marked `{ under: true }` are skipped, `Game.loop` leaves out
  trains, platforms and their objects, scans of the scene start at the city, and Walk3D draws with `game.drawDirect` and only the things in the scene that
  are the city or have `userData.outside` (lights, sky). Anything new that must be seen outside goes under `city.root`.
- Work per picture in our own code went from 15.9 to 6.3 ms at Kottbusser Tor and from 17.3 to 8.9 ms at Alexanderplatz (cloud computer, so only the
  proportion counts; it says nothing about the graphics card).
- Text on the screen changes at most twice a second outside, nothing blurs the picture behind it (`backdrop-filter`), and the graphics card is no longer
  asked for shader messages (`localStorage 'berlin-shader-log' = '1'` brings them back).
- **Drawing without a visible difference (24 Dec 2026):** `src/state/LeanLight.js` (no shadow look-up on faces turned away from the sun, one turn for the five shadow samples), `NO_METAL` and
  `NO_STATION` on the city materials, and in `CityMaterials.js` things are only worked out where they show (wet, snow, lit windows, reflections). Walls and streets that lie further than
  `NEARBY` (110 m) as a whole get a program without rooms behind the windows, tags and cracks (`wallsFar`, `t.matSF`; chosen in `CityStream.update`), which stop at 80 m anyway.
  Rule: sharpness stays, nothing gets simpler in the distance, and a change here only goes in when frozen views (clock held, people and cars hidden) are the same pixel by pixel in Ultra, High and Low.
- **Speed test:** `src/systems/SpeedTest.js`. Link with `?speedtest`, or GOD menu → Speed test. A fixed round (three walks, one drive), then more and more
  people, things, triangles and sharpness until it is no longer smooth. The result is a text to copy; `localStorage 'berlin-speedtest'` keeps the last one.
  Not smooth? Then it takes things away, and compares sharpness, the passes of Ultra and the settings High and Medium on the same spot (test 2, 23 Dec 2026).
  iPad, 22 Dec 2026 (sharpness 1.50): 60 fps everywhere. Room, each measured on its own: sharpness 1.85 or more, +30 people, +500 things,
  +1.6 million triangles. Together: count on about half (estimate). The iPhone was not measured.
  iPad, 23 Dec 2026, a fuller city, Ultra at 1.85: 23 to 45 fps. On the same spot: Ultra 34 at best, without smooth edges 40, without all effects 45, High 40, Medium 42.
  The device itself changes speed (the same view gave 22 and 34), so differences of a few pictures say nothing. Since then: 1.50 in every setting but Low, and Ultra smooths edges in the finish.
  `CityLife.extra` (more people) and `.testMinutes` (crowd of 17:30) exist for this.

## Check
`node tools/city/play-street.mjs <url> <folder> [kinds]` (stairs of U2, U8 and U1, people, parcel, posters, every kind of shop, the flat; fails on any
request to Google) ·
`node tools/city/shots.mjs` (pictures of the city alone) · `node tools/city/play.mjs <url> <folder>` (out of a station, stairs, choice of
platform, tram, Späti in the real game) ·
`node tools/city/play-drive.mjs <url> <folder>` (stairs, scooter, car, courier, taxi, sights). Console: `BerlinWalk3D.status() / enter('U8') / goto(lat, lon) / teleport(x, z) / leave()`.

## Known limits
Fourteen streets and slip roads still cross a motorway at its own height, where water, a railway or the A100 lies right beside it (list: LOG-wijken.md) · you cannot walk on the sunken motorways · façades follow building period and use, they are not photos · a short fade between
street and platform · traffic follows the street network and its traffic lights · trams and buses follow the real route and timetable and stop for red.

## Hills and railway cuttings (22 Dec 2026)
- `src/city/CityHeights.js` (`H`): every vertex moves up by the height of the ground at its own spot, in three.js' shader chunks `project_vertex` and
  `worldpos_vertex` (so all materials and the sun shadow). Nothing else knows about hills: positions, collisions and distances stay flat. The camera
  goes up in `walk/Picture.js` (`H.begin` / `H.end`). A material with its own vertex shader must use `<common>` and call `cityHeight`
  (see `CityFly.js`). It has to be imported before the first material is compiled (`RenderBase.js` does that). No side of a triangle on the ground may
  be longer than 24 m (`Flat.cut` in CityWorker). Off: `localStorage 'berlin-heights' = '0'`.
- Data: `h/<i>_<j>.bin` + `h/index.json` from DGM1: `dgm2.c` → `tools/city/build_heights.py` (railway land is left out and filled in from both sides).
- `h/cuts.bin` (`tools/city/build_cuts.py`): depth of tracks below the street. `CityCuts.js` reads it, `CutMesh.js` (worker) opens the ground, makes slopes,
  walls, undersides of bridges and a fence; `CityRail.js` puts tracks and trains down there, `CityStations.js` the platforms.
- **Trains and track at one height (31 Dec 2026, B4):** `node tools/city/fit_lines.mjs` compares the heights of the lines with the track that is drawn and fails above 900 m that differ by more than half a metre (it was 113 km). `--write` repairs `lines.json` and `regio.json` and adds missing banks to `rails_1.json`; afterwards run `build_platforms.mjs`.

## The motorways below the streets (30 Dec 2026, roadmap 44; all of them since 31 Dec, B4)
- Since B4 the A103, A111, A113, A114 and A115 do the same as the A100, wherever a street, a path or a railway crosses. They stay up over water, over a railway in its cutting and over the A100.
  **Up as well since 1 Jan 2027 (B10):** where the motorway really lies above the street it goes up there, as a bridge with walls and a parapet. Measured for every crossing in the surface model of Berlin (DOM1 and DGM1, `tools/city/dips_side.json`: `up` and `down`);
  where neighbours want something else and there is no room between them, the most votes decide. In `dips.bin` bit 4 = up; `Dips.depth` and `Dips.bed` are below zero there, `low` still means: on the motorway. A higher railway above it (`HIGH`) keeps it down. The A117 is in it too. Spots that need a hand: `tools/city/dips_hand.json` (`level`, `decks`, `gates`, `flat` = do not dig here, `stay` = this slip road stays up).
- `node tools/street/dips.mjs` drives every road near a motorway in every direction and has to say 0 faults (30 s). With `--write` it adds what it found to that file; then run `build_dips.py` and it again.
- The Britz tunnel has both sides since B4: `tools/city/nav_tunnel.py` adds the missing side to `nav/car.bin` (run it again after `build_nav.py`).
- A bus on a motorway goes down with it (`low` in `CityRail.shown`). `Dips.js` keeps only the squares that say something: about 2 MB.
- Where a street, a path or another motorway crosses the A100 without a corner, the A100 lies 5.4 m lower and comes up again over about 65 m; the Britz tunnel is covered from end to end.
  Data: `h/dips.bin` (`tools/city/build_dips.py`, run it after `build_nav.py`). `Dips.js` reads it (page and worker), `DipMesh.js` (worker) makes the hole, road, walls, undersides, lines and lamps.
- The city stays flat. Only who is down there knows: `Dips.level(low, x, z)` says whether you are on the sunken road, and under a bridge the answer depends on where you came from. Your car keeps it in
  `CityDrive.low`, every car of the traffic in `c.low` (height `c.y`), a parked car in `q.low`, your own car in the save as `c.low`.
- A wall can be there for one of the two levels: `s[5]` = 1 only below, 2 only above (`CityStream.lets`). `stream.under` is true only while the step of a car down there is worked out: everybody else is above.
- `CityPhysics.level(low)` changes the ground, walls and things when you go down or come up. On foot, by bike and by scooter you stay above; who gets out down there takes the emergency stairs, the car stays.
- Check: `node tools/street/ring.mjs` (the way from Neukölln to Westend and back takes the ring by itself and is driven with the real physics; about 2 minutes). A road that leaves the sunken part
  sideways belongs in `LEVEL`, one that goes through a wall in `GATES` (both in `build_dips.py`).

## Modelled houses: around Mitte (22 Dec 2026)
`src/city/MitteHouses.js`: the survey house stays, a new front (`SKINS`) stands 0.45 m before its walls. New one: a line in survey order (outside on the
right), `skin(line, distance, wall => …)`, an entry in `SKINS` (you walk into it) and in `LOOK2` (no balconies on the house behind it).

## Sound (22 Dec 2026)
`src/systems/CitySound.js`: loops and single sounds in `public/assets/sound/`, chosen four times a second from what is around you. Sources: CREDITS-3D.md.

## Traffic lights and the hour (22 Dec 2026)
- `src/city/CitySignals.js` draws the lights at the surveyed masts; `src/state/Lights.js` knows every crossing of the city (`lights.json`, made by `tools/city/build_lights.mjs`) and its clock of 56 s, which runs on the service time of the trams (`Timetable.S`). So the colour follows from place and time and is the same for everybody. Cars ask `gap`, people `against`.
- **Trams and buses stop for red (31 Dec 2026, B4).** `plan()` in `Timetable.js` works a whole trip out ahead: how fast, which light is red when it gets there, how long it waits, and that it catches up afterwards (at most 50 km/h, shorter stops). Nothing is simulated from frame to frame, so a tram is still where time says, for everybody. A new thing that needs to know where a tram is: `Timetable.where`, never a sum of its own.
- What stands in front of them (cars at the light, another tram) is seen only close to you: `queue` in `CityRail.js` holds the picture back for a moment, 45 m at most. Standing at a light is not standing at a stop: `stop` is −1.
- Checks: `node tools/street/lights.mjs` (never over a line on red, never a jump, how late they get) and `node tools/street/queue.mjs` (together with the real traffic at four busy places).
- `src/city/CityStreetLife.js`: guests on terraces, the queue at a club, OFFEN / GESCHLOSSEN. How many people walk: `pedestrians` in `CityLife.js`.

## Events, finds, map (22 Dec 2026)
- `src/street/Encounters.js` + `src/data/encounters.js`, `regulars.js`: a new scene is one entry in `SCENES`. `src/street/Finds.js` + `src/data/finds.js`.
- `src/city/MapLines.js`: all lines on the map; filter in `CityMap.js` (`berlin-map-off`). `CitySharp.js`: sharper façades. `PostFX.js`: Ultra. `CityFly.js`: flying.

## Stations below ground (22 Dec 2026)
`src/state/StationLight.js` (light of the lamps, picture of the station as reflection) and `src/data/stationLooks.js` + `src/lines/StationLook.js`
(walls, pillars, ceilings, lamps of 122 stations; `guess: 1` = no description found). U2 and U8: `StationProfiles.js`.

## Animals and car radio (22 Dec 2026)
- `src/city/CityAnimals.js`: flocks, dogs and the fox come from a hash of place and day (same for everybody). `Beast` is any four-legged animal.
- `src/systems/CarRadio.js`: a short line-up on purpose (player, 24 Dec 2026): Berlin (all ten, Antenne Brandenburg first = where a new device starts), Music (6), Talk (3 stations and 3 podcasts about Berlin) and "Mine" (files in IndexedDB on the device), chosen in a wheel. New station = one line in `GROUPS` (https, at most 10 per group) and one in `S` of `api/now.js`.
- **Podcasts** (`pod` in `GROUPS`): `api/pods.js` reads the open feeds of the makers (fixed list) and gives title, address and length; the sound goes straight from them to the device. A show goes on where you stopped (localStorage `berlin-radio-pods`); chosen once more = the next episode. They are free to hear, not free of rights: never copy the files.
- **In the car** (`src/city/DashRadio.js`): a set in the dashboard under the navigation, in every car: off/on, ‹, display (= wheel), ›, dial. Under 210 pixels wide (iPhone) every tap opens the wheel. `seen()` says whether it is in the picture and free to tap; if not, the bar comes back.

## Ideas from "Ride a bike through New York" (22 Dec 2026)

Ideas only: no code, text, voice or model was taken over. Also read: `mrdoob/slop-newyork` (MIT), for how a city of that size is put together.

- **Driver's seat** — `src/city/CarCabin.js`, button "View" above "Easy driving" (key V, `berlin-car-view`). The car models have no inside, so bonnet, frame, dashboard, dials, wheel and hands are our own; measures per model in `CAR`. The wheel follows the front wheels; each hand holds on, lets go when it is too far round and takes a new grip, never both at once; the right hand changes gear (`gear()`, `revs()`, also the engine sound); wipers follow `season.rain`; head leans and nods. Mirrors only show sky and light: a real picture would draw the city twice. Pictures: `shots.mjs` with `cab`.
- **Bike** — `CityDrive.js` kind `bike`: every bike that stands in the street. Always over the handlebar (`bar2`); the view from behind is gone (wish of the player, 23 Dec 2026: two quick taps switched to it by accident); bell = yellow button or B, people in front step aside; space = hop; rolls on without pedalling. Free, like the cars (player, 23 Dec); only the e-scooter costs money.
- **Riders** — `CityRiders.js`: 3 (phone, iPad) or 6 people on bikes in the traffic, near the kerb. `Figure.update({ crank, seat })` in `People.js` puts the feet on the pedals.
- **Ground from the air** — `tools/city/build_air.py`: TrueDOP 2024 → `air0.webp` (24 m a pixel) and `air/<i>_<j>.webp` (3.1 m; in this branch, not in `city-tiles`). Used by `CityFly.js` and by the map filter "Aerial photo" (off by default, `berlin-map-photo`).
- **Flight by itself** — `CityFly.glide`: map → "Fly there"; the very first time you come outside it starts above the roofs (`berlin-first-look`). The stick takes over, the yellow button skips.
- **Rooms and curtains** behind the windows upstairs (`flat_`), tags on the walls, mended asphalt with tar, cracks and iron covers, gum on the slabs (`worn`, `gum`): `CityMaterials.js`, not on the low setting.
- **Place names** — `PlaceTitle.js`, lines in `data/placeLines.js`. **Voices** — `Passing.js`, lines in `data/passing.js`.
- **Check before every push**: `npx eslint` with only `no-undef` and friends. On 22 Dec a comment in the middle of a line switched off the rest of it and the outdoors stood still for an hour and a half. Never put a comment before code on the same line.

- **Arms and hands** — `src/city/DriverArms.js`. Shoulder, elbow and wrist are joints with real lengths (two bones, elbow down and out). The hand turns round the rim until the wrist points at the elbow, so the wrist never bends more than about 35°. Skin and sleeve are two closed surfaces that are laid along the arm every frame; opening the hand and bending the thumb are morph targets.

## Open-air stations in the city itself (23 Dec 2026, round 1: U1 and U2 on the viaduct)
Design: `docs/superpowers/specs/2026-12-23-open-air-stations-design.md`. Round 2 = Stadtbahn, 3 = Ring, 4 = U3, U5 and the rest; stations that are not done yet keep the old separate world.
- `tools/city/build_platforms.mjs` makes `public/assets/city/platforms.json` from tracks, stops and streets (add a station to its list, run with `--report`, 0 faults).
- `src/city/OpenStations.js` which stations are open-air, and the space they need (`halls`) for `CityWorker.js`: walls of the survey get an opening there, halls of the survey go, trees go and crowns are cut back.
- `src/city/CityPlatforms.js` draws a platform (look per station in `LOOK`), its signs, board, furniture and people, and is what you stand on. `src/city/CityTrains.js` the trains near you; `CityRail.js` runs them on the timetable and lets you ride.
- `src/city/CityLift.js` lines that cross at the same height in the data although one runs above the other (Gleisdreieck: U1 and U3 over the U2).
- In `walk/Platforms.js` a platform is a perch like a roof (`onto`, `getOn`, `getOff`, `goDown`); `BerlinWalk3D.platform(line, i, name)` puts you on one, `.open(line, i)` is the way in from the metro, `.standing()` says where you are.

## What stands on the ground (23 Dec 2026, roadmap 10 and 11)

- **Data** `tools/city/build_places.py` → `public/assets/city/p/<i>_<j>.json`, one per tile: kind of block per 50 m (Berlin's official map of building structure, letters see `BLOCK`), real façade colours of 19,000 houses, pitches with sport and surface, playgrounds and equipment, garden houses, pools, piers, building sites, markets with their hours, works of art, memorials, Stolpersteine. Needs the OSM extract and the WFS layers in one folder (names at the top of the script).
- **Drawing** `src/city/PlaceMesh.js` in CityWorker: surfaces join the street mesh (kinds 36–51 in `CityMaterials` `K`), things become `City_Things` (visible to 210 m) and `tall` (cranes). `decorate()` adds what fits the block: washing racks and bins in yards, garden furniture, containers, graves, wood piles. Bushes and fruit trees join the trees of the tile. New thing = one function in `MAKE`.
- **Doing** `src/city/CityPlaces.js`: gates into closed courtyards (found by itself from the front doors), market stalls, swings and slides (`RIDE` = path of your eyes), a ball at hoops and goals, names of works of art (`sign`), reading Stolpersteine.
- Playgrounds without mapped equipment get a set that fits their size; the garden decoration is invented. Everything else stands where the sources say.


## Who uses the city, and what day it is (roadmap 12 and 13, 23 Dec 2026)

- `src/state/Season.js` is the one place that knows the date, the sun and the weather. The date is the real one, the weather is the real one of this moment (Bright Sky, DWD open data); the game clock only gives the hour and the day of the week. Every material knows `bsW` (snow lying, wet, leaves, autumn). Test: GOD menu → Weather / Date, or `BerlinDev.Season.set({ date: '05-01', weather: 'snow' })`.
- Light is an HDRI: the sky dome holds a picture and a map of how much brighter it really was; the same dome is photographed (PMREM) as the light of the whole scene. Rooms and tunnels use two HDRIs of real rooms (`RenderBase.js`, `roomLight`).
- `src/city/CityUsers.js`: children, footballers, table tennis, benches, gardeners, anglers, picnics, umbrellas. Who walks where: `WHO` and `BUSY` by kind of block.
- `src/data/encountersBerlin.js`: scenes for the whole city, with `zone` = kind of block.
- `src/data/fairs.js` + `src/city/CityFairs.js`: Christmas markets, flea markets, Türkischer Markt, 1 May, Karneval der Kulturen, New Year's Eve, karaoke, bathing. `src/people/StillCrowd.js` draws hundreds of people for them.
- `src/state/SpecialDay.js` + `src/city/CityDays.js`: BVG strike (3:00–14:00, S-Bahn runs), blackout in one old district, snow chaos, marathon. From the date; to try: `BerlinDev.Special.test('strike')` or the button Day in the GOD menu.
- `src/city/CityRoofs.js`: doors in about one courtyard in three; the deck lies on the real roof (height from a small picture taken from above, because the triangles only live on the graphics card). `perch` in Walk3D keeps you up there. Save section `roofs`.
- `src/city/CityToday.js`: one task a day, the same for everybody; elsewhere in the game `BerlinToday?.count('roof')` and so on. Save section `today`. `src/city/CityLost.js`: the Zufallstaxi; your own money is kept in the save section `lost`.
- `tools/city/build_shopkinds.py`: key `s` in the place files = what kind of shop it is (Overture Maps).

## Real timetable, one city above and below, the way (roadmap 28, 23 Dec 2026)
- `src/state/Timetable.js` (`BerlinDev.Timetable`): the real VBB timetable of a normal week, four kinds of day (weekday, Friday, Saturday, Sunday). `each(line, fn)` gives every trip under way, `where()` the place on the line, `next(line, stop)` the board. In the nights before a working day the U-Bahn and S-Bahn stop for about three hours, as in Berlin: whoever misses the last train is stranded (wish of the player, 23 Dec 2026). The boards go empty, `RealService.closed()` gives the first train of the morning, the clock keeps its usual pace; M trams and M buses run all night. Built with `tools/city/timetable_days.py` and `build_timetable.py`; new year = new reference days there.
- `src/city/CityRail.js` draws the trains, trams and buses of that timetable in the open city; `src/systems/RealService.js` gives the same trips to the trains in the metro worlds, so the train on the map is the train at your platform. The clock runs faster while you wait and at one second per second when a train is near (`clock.pace`).
- Riding out of a tunnel: `RealService.daylight` → `BerlinWalk3D.surface(id, x, z)`: you go on in the open city in the same train, get off at an elevated station onto its platform, or dive back into the tunnel.
- Your line on the map while you ride (23 Dec 2026): `MapTrip` in `MapLines.js`, made by `CityMap.trip(me)` from `me().trip = { l, id, s }` (U-Bahn, S-Bahn, tram and bus, above and below ground). The trip of this very train from its first to its last stop: what is behind you pale, what is to come bright, all other lines dimmed. Opening the big map while you ride shows the whole trip.
- Map in the metro: `Walk3D.below(p)` says where you are in the city; `CityMap` shows it in the small map and in the big one. Labels of lines stand at fixed places (`MapLines.spots`), whatever the zoom.
- Route: see "Navigation" below. In Walk3D there are two goals: `mine` (your own, stays until you remove it or arrive, is saved) and `job` (work, people). Nothing else may take away `mine`.

## Radio: phone, off, song and programme (23 Dec 2026)
- App Radio on the phone (`BerlinRadio.page`), button ⏻ in the bar. On the phone it plays everywhere, also in the metro.
- `api/now.js` is a Vercel function: song and programme of all live stations in one answer, kept 25 seconds at the edge. New station = one line in `S`, with the same name as in `CarRadio.js`. Unknown = the station simply shows its own line.

## Districts (roadmap 17 to 23, 23 Dec 2026)
- `src/districts/<id>/`, collected in `src/districts/index.js`: kreuzberg, friedrichshain, mitte, prenzlauerberg, city_west, neukoelln, outer. How it works and the rules: `docs/DISTRICTS.md`. Pictures: `tools/district/look.mjs`.

## Roads and pavements (23 Dec 2026)
- `src/city/RoadLook.js`, once per tile in the worker: `lanes` paints lane lines where the survey of 2014 has none, `kerbs` puts a stone kerb and a gutter of small setts wherever a raised surface borders on the carriageway, `field` writes per square metre the distance to the kerb, the street (every street has its own shade of asphalt) and the distance to its middle into the picture that also holds the shade of the houses.
- `road()` and `pave()` in `CityMaterials.js` make wheel tracks, seams, dirt, leaves and puddles along the kerb of it. Bike paths are red.
- Streets that run on into the next tile: key `x` in `p/<i>_<j>.json`, made by `tools/city/build_roads_more.mjs`. Run it after `build_places.py`.
- Bike, scooter and car are as fast on grass or pavement as on asphalt (wish of the player).

## The road made whole (23 Dec 2026, late evening)
- `src/city/RoadMend.js`, once per tile in the worker, before anything is painted. The survey of 2014 leaves pedestrian crossings, building sites of that year and tram tracks out of the carriageway: pale strips and raised slabs lay across wide streets. Rule: the middle of a street where cars drive is carriageway. `mend` finds what interrupts it, follows it to both kerbs and puts `nav` right as well. Islands where people wait stay. Small holes in a pavement become the pit of a tree (earth), wide strips between the lanes become grass.
- `RoadLook.crossings` paints the two dashed lines and the stop line of such a crossing, `lanes` fills in lane lines per piece of street. Paint is brighter and 14 to 15 cm wide. Hatched areas (`hatch`) used to be solid white.
- Nothing stands on the carriageway: `CityLife.kerbside` moves lamps, signs and bollards at most 2.3 m, bus stops at most 16 m (the map puts them in the middle of the lane), and leaves out the rest. Things of `PlaceMesh` and fences on a road are left out.
- Puddles showed made-up lit windows: rows of pale blocks on a wet road in the dark. Gone (`groundMat`, `lights_fragment_end`); a puddle only mirrors the sky now. **Look at wet streets in the dark too**: pictures in dry weather did not show it.
- Shelters of a stop that the survey counts as houses were drawn as garages: left out. `CityGrass.js` (tufts) is gone, wish of the player.
- The high houses of the skyline (`City_Tall`) stood in the same plane as the real ones: `CityStream.towers` hides them where the tile is there.

## Ordinary houses by rule (step B, 23 Dec 2026)
Compared with the oblique photographs of 2025 (only looked at): Bötzowstraße (1900), Grellstraße (twenties and fifties), Mehrower Allee (slabs), Strausberger Platz. In `CityWorker.build`:
- Old houses: two out of three have a strip of tiles with dormers along the street (`roofBand`), red or slate, the flat roof behind it. The wall below is 2.7 m lower. Four out of ten have closed balconies.
- Twenties to sixties: balconies also on the garden side, balustrades often brick red, end walls painted and one in three in a pastel colour (`gable`) instead of old brick.
- Slabs: six out of ten have the bays of their loggias in one colour from top to bottom (`STAIR`).
- The number of a house comes from its place, no longer from the last letter of its id (that gave only sixteen kinds per street).
- Which house has what is chance, except where OpenStreetMap knows the colour.

**Paint (1 Jan 2027, roadmap B7).** Twelve ordinary streets looked at side by side were all cream: the colours were pale, and the wall shader takes most of a weak colour away on top of that (`vT`, `ts` in `wallsMat`).
- `Palette.js` has 24 colours for old houses (ochre, grey render, salmon, brick red, sage, blue) and 10 to 12 for the others. They are stronger there than on the wall. Above a saturation of about 0.45 (yellow: 0.40) the shader lets a colour through at once and it turns lemon or orange.
- `painted` in `CityWorker.js`: a street wall of more than 30 m becomes houses of 21 to 24 m, each old one with a colour of its own, rows of the twenties to the sixties in two shades. Most ground floors are darker, some lighter or grey. Houses with a colour in OpenStreetMap keep it, Amsterdam is left alone.
- Far houses take the same colours (six of each list), but not the division of a long wall or the ground floor. All of it is a guess by place, not surveyed.

## Pictures of places (23 Dec 2026)
- `src/street/PlaceTitle.js` shows the logo of the neighbourhood next to the little map, every time you cross into it (player, 23 Dec 2026: own drawings and letters as in GTA VI, in the colours of the game; no aerial picture, no funny line). `public/assets/places/logo/<slug>.webp` come from `tools/city/logos/build.mjs`: `motifs.mjs` = 103 drawings, `spec.mjs` = one line per place (drawing, colours, letters). **New neighbourhood: add a line to `spec.mjs` and run `build.mjs`** (makes only what is missing; without a line it guesses). No file = the name in letters.

## False towers (23 Dec 2026)
The official survey (LoD2) gave thousands of sheds, summer houses and house corners the height of the tree above them: they stood in the villa streets as towers of 12 to 27 m. `tools/city/build_low.mjs` lists slim, tall blocks, `build_low.py` compares them with OpenStreetMap (towers, churches, chimneys, flats and offices stay) and writes key `l` = [block, height in dm, …] into `public/assets/city/p/<tile>.json`. `CityWorker.build` scales walls and roof. 20,706 blocks, among them pairs and groups of huts that "proved" each other right; groups with one part over 90 m² are left alone, since those are real villas with turrets. **Run both again after `build_places.py`.**

## Jumping and the item wheel (roadmap 8b, 23 Dec 2026)
- `src/core/Jump.js` (`player.jump`, `player.air`): a jump is only a height on top of walking. Platforms and trains keep moving you on the flat floor, so the edge of a platform stays the edge; every place where you board or get off tests `!player.air`. A new way to board has to test it too. Button on the screen, space on a Mac (action = E or Enter, also for the yellow button outside).
- Outside: `Walk3D.hop()` says how high (0 = not now), `support(y)` what you can stand on (benches `bench_city`). `CityStream.resolve(…, R, over)` lets you pass walls with a height `s[4] <= over`. Only fences know their height: `hop` in the answer of `CityWorker` = [number of the wall, height], for fences up to 1.3 m that are more than 9 m from a railway. Everything else (houses, garden walls, cuttings, `stream.block`) has none and always stops you.
- `src/systems/ItemWheel.js`: both round buttons and the wheel (hold and push, tap, Q + mouse, Q + 1–8). Saves only the ids of eight places (section `wheel`); the bag in `Places.js` stays the full list and has a switch behind everything that can be used.
- `src/phone/Phone3D.js`: the telephone in your left hand. Models in the light of the place where you stand; the screen stays a real page, laid on the glass with the same matrix and lens (`place()`), so nothing in the hand may reach over the glass. New apps change nothing here: `PhoneSkin.js`. On a phone on its side (`.short`) you hold it closer and the page ends where the picture ends. Other grip: `HOLD` and `ELBOW` in `tools/people/build_hand.py`. Try an angle: `BerlinDev.Phone3D.look({ pitch, yaw, roll })`.
- `src/street/HandHeld.js`: what a thing does (`USE`: id → eat, drink, umbrella, torch, ticket, camera, spray). New food = one id in `USE`; new thing for your hand = a model in `GOODS` (`RoomKit.js`) and a branch in `view()`. Own tags: `tag0`–`tag4` in `GraffitiArt.js`, places in save section `sprays` (at most 60).
- `src/state/Torch.js`: the beam lives in three.js' `lights_fragment_end` chunk, no extra lamp. `src/state/Held.js`: what others need to know (umbrella for the rain, a quicker step for walking).
- Time does not slow down while the wheel is open, on purpose: that would not work with friends (step 14).

## Weight, grip and collisions of cars (roadmap 8c, first half, 23 Dec 2026)
- `src/city/CityPhysics.js` owns it. Rapier (Apache 2.0, ±1.6 MB packed) is fetched when you first stand next to a car; without it, or with "Easy driving" on, the driving of before goes on (`CityDrive.car`). `CityDrive.real` drives, `after` lets things come to rest when you have got out; then the world is closed. On foot it costs nothing.
- **Tyres and springs are ours** (`tyres`): four wheels, each on its own ground. Grip per ground in `grip()`: asphalt 1, pavement 0.94, setts 0.84, gravel 0.7, grass 0.6, less when wet (setts most of all), snow 0.4. Top speed is the same everywhere (wish of the player). Setts are a bit picture per tile, made in `CityWorker` (`cob`, `CityStream.setts`).
- **What is solid:** the walls of `CityStream` (new `S.block` walls join in by themselves), water, hand-made houses, tree trunks. `THING` = what moves: weight, speed at which it breaks off (0 = loose), half sizes, sound. New street furniture = one line there. `FIRM` = what never gives way. Café tables, benches and shelters are firm because people sit there.
- A wall that belongs to a thing carries `s.own = true` and is kept in `q.seg`, so that it can go away with the thing. A thing that has moved has `q.rot` (used by `Props` and the shapes of `CityLife`), `q.tip` (on its side: you cannot get in), `q.down` (lamp or traffic light is out).
- **Traffic** follows its route until it is hit (`c.crash`); after 5 s still and on its wheels it drives on (`CityLife.onward`). Buses and trams are immovable. Parked cars pushed onto the road are seen by the traffic (`life.strays`).
- **Low fences** (the ones you can jump over) break above 11 km/h: at most 12 holes in the city at a time (`U.gaps`, cut out in the fence material), the oldest is mended.
- Only with "Easy driving" the car still brakes for people by itself (`stop` in `CityDrive.car`); otherwise see the next chapter.
- Nothing of this is saved: a tile that comes back is whole again. Damage to the car is step 13d; `blow(d)` already knows how hard and is the place to begin.
- Buttons: hand brake = the round jump button while you drive, or space; `Easy driving` above the radio, or H. The speed test prints what the physics cost in your last drive.
- `car_wagon` is drawn from both sides (bumper, lamps and grille were built inside out).

## People, cyclists and the police (roadmap 8c, second half, 23 Dec 2026)
- `src/city/CityBodies.js`: you and the people are solid for each other, on foot, by bike, scooter and car. `mover` = something fast: who sees it coming jumps aside (`Walker.leap`), who does not falls and gets up again (`Walker.knock`, both in `src/people/Crowd.js`, pose in `People.js`: `down`, `rise`). No blood. Children, animals (`CityAnimals.flee`) and officers are always in time. `unseat` = off the bike; the bike stays lying there. `among` = the others with each other: room between passers-by, traffic and cyclists stop for people on the road (`life.onRoad`, `life.fallen`).
- It works on every `Walker` in sight (`Walker.live`), whoever made it. A child is a walker with `size` below 0.85.
- `src/city/CityPolice.js`: one case at a time (`report`, fines and texts in `LAW`). Witness → call → patrol van with its own way (`CityRoute`, car) → two officers walk up to you → a scene of `Encounters` (`talk`) → fine, or a letter later (`police-letter`). A stolen car stays behind (`q.locked`). A car you parked yourself is yours to take again (`q.mine`). Out of sight long enough, or down into the U-Bahn = lost; after hurting somebody a letter follows anyway.
- The van is a car of the traffic with `c.cop`; on a call also `c.siren` (drives through red, traffic makes room: `life.siren`). An ordinary patrol passes now and then (`CityLife.spawnCar`).
- Looks: `src/city/PoliceVan.js` (foil laid over `car_van` by position on the body, light bar, sign) and `src/people/PoliceOutfit.js` (`UNIFORM`: which body wears it; the vest is cut out of the figure's own pullover). After photographs; no maker's badge and no city arms.
- Buses and trams follow their plan (timetable and red lights) and do not stop for people.
- Console: `BerlinWalk3D.law().status()`, `.report('steal', x, z)`, `BerlinWalk3D.bodies().stats`.

## Start, saves and loading (23 Dec 2026)
- `src/systems/SpawnPoint.js` is the only owner of where you start. New save = at your front door, Rosa-Luxemburg-Platz. Continue = where this save stopped (section `location`: street or platform). Nothing else may place the player at the start.
- `src/ui/LoadingScreen.js`: the game starts behind the title picture and the Start button comes only when people, trains and your surroundings are there. `clock.hold` keeps time still until then.
- `Store.js` and `Clock.js` are read by some modules before the save is chosen, so `SaveSlots.js` calls `reloadStore()` and `clock.reload()` after the choice. Without that the game played last is written into the chosen save. A module that keeps something from the store must read it after the choice.

## The title screen (24 Dec 2026)
- One screen, `#boot` in `index.html`, in three stages (`data-stage`): title, menu, load. Words, picture and looks are in `index.html` and `styles.css`, so they are there before any script. `src/ui/TitleScreen.js` = title, menu, saves, settings, credits; `src/ui/LoadingScreen.js` = the ride; `src/systems/SaveSlots.js` only asks `Title.choose()`.
- The menu is a BVG line with stops. After your choice the same line is the loading bar: a train rides to the place where you start.
- Picture: `public/assets/tex/title.webp` (2048) and `title-s.webp` (1280), made by the player in the game (Straße des 17. Juni). The words stand left and right of the column, tied to the picture by `--H` and `--T`; upright they stand above it. Another picture = other numbers there.
- Settings write the keys that the game reads itself (`berlinLife.quality`, `berlin-ambience`, `berlin-announce`, `berlin-voices`, `berlin-easy-drive`). Credits: `src/data/credits.js`, must stay reachable.
- From the game back to the menu: phone, Me, last button (`Title.back()`).

## The screen (23 Dec 2026)
- Top left `CleanHudV1.js`: a sign (street sign outside, line badge + station below ground) and one thin dark strip: day, time, money, and ticket / empty bottles only when you have them, bag. A job is a yellow strip under it. Top right the little map with the logo beside it, below ground the departure board above it.
- One look, in `HudSkin.js`: cream signs with ink letters, dark strips `#14171b`, BVG yellow only for what you can do or earn. Corners 5 px, no blur, no pills. New elements follow this.

### What the game knows, you can see (25 Dec 2026)
- **Second strip** (`src/ui/HudState.js`, `chips()`): only there when something matters now, at most four things. In your own car: tank (bar and km) or battery, condition, and when you stand still what parking costs here. On foot: breath, the dog's walk, what is left in the can. Always: jail, ill, a coat the police know, coffee. New state = one `put()` there, with an icon in `ICON`. Never a second strip of your own.
- **In the car:** eight lights between the dials (`fuel()` in `CarCabin.js`), above the hub of the wheel, because everything lower is hidden by it.
- **App Today** (`src/phone/TodayPage.js`): `needs()` is the only list of what waits for you. A new system that wants something from the player = one line there. The number on the icon is the length of that list.
- **App Work** (`src/phone/WorkPage.js`): every kind of work with hours, pay, steps and what is still missing. Words in `src/data/jobs.js`, pay in `economy.js`. New work = one line in both.
- Today and Work replaced Home, Jobs, City and Places. `Phone.js` only draws the BVG plan.
- **Check:** `node tools/life/ui.mjs`. Pictures: `node tools/life/room.mjs <dir> apps apps2 apps3 apps4 strip strip2`.

## Navigation (23 Dec 2026)
- **Nets:** `tools/city/build_nav.py` (scan, car, foot) from OpenStreetMap: `nav/car.bin` (all streets for cars: directions, speed limits, lights, forbidden turns, names, lane offset, water and parks) and `w2/` (feet and bikes, squares of 2 km). Every piece is laid over the ground of the game (picture `nav` in `t2`; version 2 keeps the difference with the row above), so a tunnel or passage that the game has not got is never part of a way. Run it again after new tiles.
- **Search:** `RouteWorker.js`. By car from piece to piece over the whole city (needed for forbidden turns), cost = seconds: limit (at most 90 km/h, `TOP` in RouteWorker.js), lights 6 s, turns 2 to 7 s, turning round 45 s. Compared with a full search on 60 trips: always the same time. On foot and by bike the shortest way is the fastest.
- **Line:** `CityRoute.js` `line()` puts the way on the right-hand side (`P.q`); before a turn to the left on a one-way street with more lanes it goes to the left lane. `follow()` tells place, rest, seconds and next turn. Off the way by 24 m, or 1.6 s against its direction: a new way from there.
- **Minutes:** `PACE` in `Walk3D.js` learns how fast you really are (section `waypoint`). The card on the map shows every way there is (`waysTo`); on foot the U-Bahn or S-Bahn is chosen when that is faster (`byRail`, `via`), not at night when nothing runs.
- **Screens:** `NavScreen.js` = on the dashboard (canvas, 25 times a second), `NavSign.js` = over the picture when you look from outside or hold the phone upright. In the driver's seat the car buttons move up (`html.bl-seat`).
- **Smooth maps:** `CityMap.js` draws what stands still once and only turns or shifts it; what moves is drawn every frame. Trains between two looks at the timetable run on along their own line (`moving`).
- **Taking a car from the traffic:** `CityDrive.find` also sees moving cars, `seize` makes it brake (`c.halt`), `grabbed` puts you in when it stands, `CityLife.driverOut` lets the driver get out.
- Test: `tools/city/play-nav.mjs <url> <folder>`; a picture of the dashboard with a way: `cab.way` in `tools/city/shots.mjs`.

## Car or public transport (roadmap 8d, 23 Dec 2026)
- **Rush hour:** `src/state/Rush.js` is the only source: `jam(minute, weekday)` 0 … 1 (Monday to Friday, worst at 8:15 and 17:00, half of that in between, nothing at night and at weekends), `inRing(x, z)` (outline = the 27 stations of the S41), `crawl(class, jam)` what is left of the speed. Used by the traffic, the way by car and people who complain about it. It follows from the clock, so it is the same for everybody.
- **Traffic** (`CityLife.drive`): inside the Ring at most 12 more cars, but closer by, in every lane of your own street, in stop-and-go waves. In front of a bus the queue moves on, because buses follow the timetable. New cars appear at 60 m ahead or 40 m behind you instead of 95.
- **How a car drives** (`CarMotion.js`, 24 Dec 2026; used by `CityLife.cruise`): the wish to brake follows from the distance *and* the speed of whoever is in front, the foot goes onto the pedal gradually, the point it steers for slides along the way, it slows down before a bend, and a car that stands does not turn. `join` cuts the lanes of two streets where they meet. Per car per minute the traffic went from about 60 jerks to 5. A van on a call and a car in a race do not use this: they keep the harder driving in `CityLife.drive` that chases and races were tuned with. Check: `node tools/city/car-motion.mjs` (bends, stopping, at 5 to 60 frames a second) and `node tools/street/traffic.mjs` (five real districts with their lights, fails above 10 jerks a minute).
- **The way by car** (`RouteWorker.js`): the extra time is counted for the moment at which you get to a street. Behind the wheel a second is ten seconds on the clock (`MINUTES_PER_SECOND`), so a drive that starts at night can end in the morning rush. It is kept apart (`W` → `P.w` → `way.late`) and is not touched by your own pace (`PACE`), which is only learned where the road is free.
- **The way by train** (`byRail` in `Walk3D.js`): real seconds. Between two stations in the tunnel a train takes about 16 s, above ground as long as the timetable says (`open2`). Before, every stop counted for two minutes and the U-Bahn looked four times slower than it is.
- **Hands on the wheel:** in a car no phone and no eating (`BerlinWalk3D.wheel()`). The map and the radio still work.
- **People on the way:** `src/street/OnTheWay.js` (who gets on, where they stand) and `src/data/rides.js` (20 people and scenes, `QUEUED_RIDES` for what follows in the street). Who gets on follows from trip, stop and day. Below ground they stand in the group `Prop_Company` and move after the player has moved (`company()` in `Walk3D.js`). Rules for texts: at most 35 words in a balloon, never `c.time()`. Inspectors also come in the trains of `createLine` (U1, U3 to U7, U9, S-Bahn); the U2 and U8 keep their old check. One to try: `BerlinWalk3D.meet('ride-tilda')`, gets on at the next stop. Check of all texts and answers: `node tools/district/scenes.mjs rides`.
- **Jobs on the way:** `game.kurier.takeOver(next stop)`; button in the phone (Jobs) while `BerlinWalk3D.aboard()` is not null, and the courier in `rides.js`.
- **BVG-Abo:** €63, once, for good; BVG app or ticket machine. `s.abo` = the day you bought it. It is an AB ticket that never runs out, so everything that looks at tickets knows it.
- **Bare trees**: see Trees, green and pavements (31 Dec 2026). `build_winter.py` is gone.

## Icons of the map (24 Dec 2026)

- **No emoji on the map** (player, 24 Dec 2026). `src/city/MapIcons.js` draws every icon: white on a disc, one colour per group (`TONE`: food orange, bars and clubs pink, shops teal, sights gold, people green, work black, finds purple, yours yellow, closed grey). New icon = one line in `GLYPH`; new kind of shop = one line in `SHOP`.
- **Nothing on top of anything else.** `CityMap.paint` hands out room in order: yours and where you go, stations and their names, people, work, sights, line numbers, ways in, stops, shops, other names. What does not fit appears when you come closer. You can only tap what is drawn (`drawn`).
- **Stations:** one sign, on the big map in the middle of all its lines (`hub`), on the small map at the way in nearest to you. The other ways in are small blue stairs (green at an S-Bahn station), on the big map from 0.7 pixels per metre.
- **Small map** (`CityMap.near`): on foot the nearest open place of each kind, five at most, and two stops. In a car or a train no shops. At the edge: your goal, a parcel, your car within 700 m, the nearest station.
- **New:** stops of tram and bus with their lines (`halts`), your parked car, Miro, Lea and Deniz, starts of the time trials. **Gone:** parks as an icon. What you have already found is off by default (filter "Already found").
- **Things to do** (24 Dec 2026, blue, filter "Things to do"): `src/city/MapThings.js` puts together the districts' own things (`src/data/things.js`) and the markets of today (`data/fairs.js`); the Kugelhaus, the betting offices, both stadiums and the race track come from `life/Casino.js` and `life/Bets.js`. Grey (`shut`) = not now, with the time it opens. `big` = also seen from far away. The small map shows the nearest three that are open. The search finds them too.
- **The hours are never typed.** `node tools/district/things.mjs <repo> <three>` asks the districts themselves in every month, on every day, every half hour, and writes `things.js` (±15 min). New thing on the map = one line in `LIST` there. Before every push: `node tools/city/things.mjs`. Pictures of the map: `tools/city/shots.mjs` with `map: 0.1` or `map: 'mini'`.
- **Homes and cars** (brown): homes on offer (13e), your viewing, both car dealers and private sellers.
- A mark for the map: `{ k, name, x, z, icon, label }`, `k` = group of `FILTER`. The filter is kept in `berlin-map-off2`.

## Tension in the street (roadmap 8e, 24 Dec 2026)
- **Levels** (`LEVEL` in `CityPolice.js`, 1 to 4): one van · two · three and a road block · four and two road blocks. Up only through what you do (`report`): driving on when they tell you to stop is level 2, ramming, hurting more people, weapons and art are 3 and 4. Never because time goes by (until 29 Dec 2026 it did, after 40 s and 60 s). Never down; a case ends. Nobody shoots. `raise(K, 4)` is the highest one (for 24b and 24e).
- **Getting away:** out of sight for `lose` seconds, soonest outside the circle (`reach`, `radar()`, drawn by `CityMap.hunt`), or down into the U-Bahn. They look out of the windscreen, 80 m, less at night; once they have lost you only 40 to 55 m. Close behind you they are a little slower than you (`pace`), far away faster. So corners help and a straight road does not.
- **The others** (`others`): each with a way of its own; from level 3 some go where you will be (`soon`). The nearest one does the talking. All vans are cars of the traffic; `life.sirens` = who the traffic makes room for, `c.dodge` = round whatever is in the way.
- **Road blocks** (`ahead`, `block`, `roads`): on the street you are on, 170 to 290 m ahead, out of sight if possible, one or two vans across, a gap at the kerb.
- **A stolen car is noticed** after 100 s, seen or not (`heat`): for eight minutes every patrol that sees it knows it, and there are more patrols (`life.alert`). **Once you have lost them it is over for that car** (`drive.cold`, set by `escape`): the same theft never begins twice. Before 25 Dec the vans that had just lost you knew the car again at the next corner. `drive.since`, `.cold`, `.seen` and `.dent` stay with the car when you park it.
- **Fines** follow PLAN-economie, chapter 9: at least €160, €280, €450 at level 2, 3, 4 plus a part of what you own above €500; never more than half of what you have at once, the rest by letter.
- **Since 8g** (docs/FOUNDATION.md): amounts in `FINES` (`src/data/economy.js`). Getting away means a description of your coat and hat, never a letter; a letter only comes when they stopped you and you did not pay. They wait 90 s for a talk to end. The coat of a case is `K.coat`; `K.look` is the timer of their eyes.
- **After any change to the police** run `tools/street/chase.mjs` (it fails when they never see you), `tools/street/away.mjs` (ten minutes in a stolen car: fails when the theft begins again), `tools/street/peace.mjs` (an hour in the same coat and in your own car: fails when an old thing begins more than one new chase) and `tools/street/coat.mjs`.
- **`CityNight.js`** holds the three parts below, each behind `safe`: one that fails is switched off and the city goes on. Texts and places: `src/data/underworld.js`. Console: `BerlinWalk3D.night()`.
- **Garage** (`CityGarage.js`): Kfz Nowack, Vulkanstraße (5290, −890). Three cars a list; the list follows from the real week and how many game weeks you have played in it. Near the station that Biggi names, the nearest parked car becomes that car (`plant`). Any car of that kind and colour will do. The door is a wall while the police are after you. The hall is meant to be used again for repairs and paint (13d).
- **Races** (`CityNightRace.js`): Wednesday and Saturday from 22:00 to 3:30, one of five streets, from the date. The others are cars of the traffic with `c.racer`. A job of `CityPlay` (`job.tick`, `.text`, `.end`: any part may bring its own job like this).
- **Jumps** (`CityStunts.js`): twelve heaps of earth. `at(x, z)` is the ground under a wheel (`CityPhysics.tyres`), `walls()` the sides. A new one = a line in `RAMPS`; then `node tools/street/jump.mjs <id>`: 60 m of run-up and 45 m to land.
- **Check without a page:** `tools/street/` (chase, race, garage, jump, talk): the real tiles, traffic, physics and texts in node.

## Light and air (24 Dec 2026)
- The light is the one from before the round of 24 Dec (66309fd): the player asked for it back that evening. Gone: the haze (`Air.js`), the sun colour by height, lamplight on the houses, glowing leaves, head lamps on the road, rays and extra contrast on Ultra. Do not bring them back without asking.
- **What stayed: the pink of sunrise and sunset** (`SkyDome` in `Outdoor.js`, uniforms `low` and `gone`, set in `sunAndSky`): gold near the sun, pink clouds, a pink band over the blue shadow of the earth on the other side, then violet and blue. A little of it comes down on the street (`_low` in `RenderBase.js`). Everything of it is multiplied by `low`, so by day and at night the sky is the plain one. The player loves the pink: keep it.
- The sky is also the light (`skyLight`, PMREM). **One pixel that is not a number makes the whole city black**: no `pow` of something that can be a hair under zero, no `normalize` of a zero vector.
- In the sky shader a comment is `/* */`: several lines of code share one line, and `//` swallowed the rest.

## Your own car (roadmap 13c, 24 Dec 2026)
See docs/LIFE.md. `city/OwnCar.js` draws it (parts, turning wheels, plate, lamps, boot), CityDrive gives it its own top speed, pull and sound (`DRIVE` in data/cars.js), CarCabin a seat of its own size.

## Where a trip with the BVG begins (25 Dec 2026)
`PhoneNetz.origin(game)` is the only answer to "from where": in the street your own spot with the stations around it (each with its walk), in a station that station, in a train the next stop. `planHere(dest)` takes the start with the shortest total time, so not always the nearest station. The player never fills in a start. `RouteHud` first walks you to the station, then gives the train; after a detour it plans again from where you are.

## The lists on the map (26 Dec 2026)

`src/city/MapList.js`: a row of signs under the search field of the big map. *List* opens the overview by kind, every other sign its own list, ordered by distance, by district or A to Z, with only what is open if you like. Everything comes from what the map shows anyway (`extra()`, places, sights, stations, marks): a new thing on the map is in the list by itself. A new kind is one line in `KINDS`. Pictures: `tools/city/shots.mjs` with `map: 0.2, list: '' | 'fun' | …, sort, line`.

## Phones, memory and speed (29 Dec 2026)
- **`state/Device.js`** is the only place that decides how much a device can carry. `device.lean`: 0 iPad and computer · 1 a phone (façade sheets of 512 and then sharp ones of 1024, station pictures halved, one worker, tiles go at 560 m) · 2 after a crash (no sharp façades, 1.5 points, view 330 m / 1700 m) · 3 after another one (as Low). A page that is gone without `pagehide` while it was visible counts as a crash (`berlin-running`). Choosing a picture in the settings starts again at the beginning.
- **`CitySharp.js`** fills its array sheet by sheet; never keep all unpacked sheets at once, that was 140 MB extra on every device.
- **`ui/PhoneHud.js`** holds every size and place for a phone, under `html.bl-small`. A new thing on the screen = a line there too. The iPad does not use it.
- **Nothing in memory twice (1 Jan 2027, B6), `state/Weight.js`:** `slim(group)` lets go of the shapes of a building once the graphics card has them (CityLandmarks does it for everything `make` returns; afterwards `attributes.position.array` is null,
  so a building that moves its own corners does that with `DynamicDrawUsage` or under 600 corners). `drawn(make)` is a texture whose drawing is only made when it is seen and then thrown away (`sign()` in the kit, tiles of the stations in `MaterialBase.js`).
  `handed(textures)` closes the pictures of people, cars and street things when the card has them; they are shared, so `dispose()` on them does nothing. Nothing is drawn with less.
  Phone size, Kottbusser Tor: 1161 → 933 MB. iPad size, whole round city, five stations, city: 1702 → 1315 MB; the city alone 125 to 190 MB less per place. No leak: a second round through six places ended 14 MB heavier.
  Check after a change to buildings: `node tools/district/weight.mjs` (makes every building twice). Weigh the built game: `node tools/city/weigh.mjs <url> [ipad|iphone] [rounds]` (±10 min a round).
  Still heavy: façade sheets 140 MB, people ±40, shadow 32, fine detail of houses you have not come near 40.
- **Speed:** tops in `DRIVE`, a street car does `TOP`. `CityStream.update` loads up to 170 m further in the direction you drive; `CityDrive.known` holds you at 54 km/h when the street ahead is not there yet. Police (`LEVEL`), night races and time trials were raised with it: change them together. Blows above 9 m/s count for a third.

## What stays free (30 Dec 2026)
`src/city/KeepClear.js` (in the worker): of every fence, wall, hedge and building site only the pieces beside the carriageway and beside the stairs of a station are built; specks of
pavement of up to 8 m² in the middle of a road are road. `CityLife.crossing`: nothing is put on a crossing. The entrances reach the worker through `CityStream.stairs` (set by CityStations).
Check after a change to fences, tiles or entrances: `node tools/street/entry.mjs`.

## Regional trains (30 Dec 2026)

RE1 (Wannsee to Koepenick) and RE2 (Spandau to Ostkreuz) run on the real long-distance tracks from OpenStreetMap: `tools/city/build_regio.py` makes `public/assets/city/regio.json`, `Timetable.js` adds them as kind `r`. Every ten minutes from 4:30 to 1:00, more often and faster than the real ones. A red board stands at each stop (`src/walk/Regio.js`): choose a train there and you sit upstairs in it. The long wait is skipped. The map draws the lines red and names the train when it is the quickest way. The planner of the BVG app does not know them. In reality the RE1 only calls at Koepenick from December 2027.

The FEX (30 Dec 2026, roadmap 30) runs every 15 minutes from Hauptbahnhof over Potsdamer Platz and Südkreuz to the airport. Its tunnels carry height −1 in `regio.json`: `Ride.js` calls `dive()` in `src/walk/Airport.js` there, and you choose where you get off.

## The airport (roadmap 30, 30 Dec 2026)

60 km² south of the city, 240 tiles: BER, Schönefeld, Waßmannsdorf, Selchow, Großziethen, Waltersdorf. Berlin's street survey ends at the border, so the carriageways, pavements, lamps and parked cars come from OpenStreetMap: `tools/city/build_ber.py` writes them to `ground.pkl`, and `build_tiles.py` uses that file when it is there. Without it the tiles of the city come out as before.
- **Order:** `osm_extract.py` and `osm_shard.py` · `build_ber.py prepare` · `build_tiles.py`, `build_far.py`, `pack_tiles.py` for the squares · `build_ber.py heights`, `index`, `places`, `pictures` · `build_ber.py air` alone for the ground from the air · `nav_more.py` ties the new streets to the network of ways · `tools/district/ber_field.py` makes runway lamps and yellow lines. Buildings, terrain and aerial photos (LoD2, DGM1, DOP20c) come from data.geobasis-bb.de.
- **Never** let `places` or `build_roads_more.mjs` loose on the old squares: they write them again in a slightly different way. `ber_old.json` holds the list of what was there before.
- **By hand:** `src/districts/ber`: the terminal on its axes (`to(X, Z)`), six garages, tower, both runways. The survey block of the terminal is left out of the tiles (`drop`), the ground stays closed (`solid`). Around the terminal the land is level at 43.2 m, and both drives lie on one level.
- **The station is a room** (`districts/ber/station.js`): six tracks under the terminal. `goOn()` in `Rooms.js` leads from one room straight into the next and can name another door to the street.
- A room of 150 m needs more view than a shop: `player.__wideRoom = [metres, now]`, every frame (`RenderBase.js`).
- Offices there never get the stone front of 1900 (`CityWorker.js`, by tile number).

## Amsterdam (30 Dec 2026, roadmap 32)
139 km² at true scale: the city from Noord to the Zuidas and Schiphol with the railway in between. Made by the same tools and drawn by the same engine as Berlin.
- **Where:** in the same city metres, 60 km to the west: `x = X_rd − 182000`, `z = 488000 − Y_rd` (EPSG:28992). Centraal ≈ −60100, 50 · Schiphol ≈ −69650, 7670. For the tools it is written as if it were UTM:
  km square (X, Y) of the Dutch grid = (X + 210, Y + 5332). Flat: no `h/` files, the last known height goes on.
- **What asks where you are:** `src/city/Amsterdam.js`: `inAms(x)` (metres), `AMS(i)` (number of a tile). Never compare with −40000 yourself in new code.
- **Other there:** façade sheets and paving (`tex_ams/`, `ktx_ams/`; `CityStream.city()` swaps the whole set, the two cities never show at once), house colours `PALA`, gables and hoisting beams (`gableFront`), openings
  (`OPENA` in CityMaterials.js), deeper canals, shops only where one is, `NAMED` for the look of known buildings, bicycles along the water, no police cars (CityLife.js).
- **Off there** (`abroad()` in walk/Ams.js, `out` in walk/Frame.js): police, jobs, encounters, finds, special days, your own cars, fairs, roofs. They sleep and wake up in Berlin.
- **Trains, metro, tram:** real timetable of GVB and NS (`ams_lines.json`, `ams_timetable.json`, lines with `ams`; `Timetable.of(x)` = the lines of this city). Trains leave on the minute but run as fast as the RE of Berlin.
  Trams you get on in the street. Metro and trains: signs at the ways in, `src/walk/Ams.js`. In a tunnel the question where to get off. Railways lie at 5 m on bridges and banks everywhere, tunnels go down with 3 %.
- **Schiphol:** `src/districts/schiphol/` (arrivals hall, platforms). **The centre:** `src/districts/amsterdam/` (boat, ferry, magnet, herring, fourteen places to look at).
- **There and back** until the flight exists (roadmap 31): GOD menu, or the desk “Flights to Berlin” in the hall. The flight should end with `below('plane')` of walk/Ams.js.
- **Tools:** `tools/city/ams/`: `fetch.py` (3D BAG, BGT, photo, trees), `osm_extract.py`, `bag2bin.py`, `prep.py` → `build_tiles.py <data> <out> <km ids>` (15 to 40 s per km²) → `pack_tiles.py`, `build_far.py`, `build_map.py` →
  `mapA.webp`, `map_ams.json`, `map_ams_names.json` → `build_ams_air.py`, `ams_index.py`, `CITY=ams build_nav.py foot` (join `w2/index.json` afterwards) → `ams/timetable_days.py`, `build_ams_lines.py` → commit on `city-tiles`.
  Paths in `tools/city/ams/` are those of the work folder: change them first. `build_facades_ams.py` draws the sheets, `build_sharp.py … ktx_ams ams` the sharp ones. `ams/departures.mjs` prints what the stations would show.
- **More of the city:** add km squares to `squares.py` and run the same line. **Honest limits:** windows, doors and gables follow rules by year of building, they are not measured; bridges are flat; no inside of Centraal; no cars to drive; bus lines are left out.

## Wet street (31 Dec 2026, `CityMaterials.js`: `WORN`, the wet block of `groundMat`, `WETLIGHT`, `lights`)
- `gWet` = film of water, `gPud` = standing water, both 0 to 1. Water stands where the ground is low: at the kerb (blue of the tile picture), in wheel tracks (`gTr`), in mended squares (`gDip`), in the joints between stones (`gJ`). It dries from the edges inwards with `bsW.y`.
- Reflection without a second picture: the sky by Fresnel from the light that is there already, darker where the mirrored ray ends in a house. The red of the tile picture (shade) says where houses are, read 9 and 19 m up the ray.
- Evening: `lights()` picks the ten lamps, traffic lights and car lights that count most, out of the instanced meshes `City_LampGlow`, `City_SignalLens` and `City_CarLights` (found by the name of their material: do not rename them). Shop windows come from `glowT`, read where the mirrored ray is at 0.8, 1.7 and 2.7 m.
- Look-ups in our own code per pixel of carriageway: dry 5 (7 within 22 m), the same as before. Wet by day 2 more (3 on stones), wet in the evening 5 more. The far program (`matSF`) and Low have neither the reflection of houses nor lights nor rings.
- `tools/district/look.mjs` does not draw `CityPlatforms`: a station on a viaduct looks bare there. Use `tools/city/shots.mjs` for stations.

## Trees, green and pavements (31 Dec 2026)
- **Sorts** (`src/city/TreeKinds.js`): lime, maple, oak, plane, chestnut, birch, pine, poplar, cherry, robinia, young tree with stakes, bush. One line each: outline of the crown, trunk, limbs, leaves, green, two autumn colours. The survey gives the sort. It puts robinias with the maples, so a quarter of the maple pieces of 130 m become robinia (a guess, the same for everybody). Street trees under 6.6 m are young ones with stakes.
- **`settle`** (same file, in the worker) says what may stand where: no crown reaches into a house, along a house front (within 10 m) a tree closer than 7.4 m to the one before it is left out and crowns take at most 64 % of the distance to the next one and 7.5 m, in parks they grow into each other. Because it changes the lists of the tile, picture, trunk, collision and shadow always agree.
- **Close by** (`src/city/CityTrees.js`, `CityLife.syncTrees`): one mesh and one call per sort (plus one for the shadow), wood and leaves in one program, 460 to 790 triangles a tree, of which the thin branches (last in the index) are left out while the trees are in full leaf. Sprays lie flat on the crown like shingles, each a loose set of small leaves with sky between them. The real trees end at 42 m at most. A point is a place in the crown (stretched with the tree) plus an offset in METRES (`aO`, never stretched): so leaves keep their size. A spray of leaves seen on its edge is left out. In winter four fifths of the sprays carry twigs. The shadow has its own material (`treeDepth`), so winter shadows are bare too.
- **The change to the picture** (last 8 m): first the picture comes in leaf by leaf, then the real sprays go one by one. No screen dots.
- **Parked cars** are left out where a trunk stands (`CityLife`).
- **Far away**: `trees.webp` and `trees_bare.webp` are photographed from the same shapes. After a change in TreeKinds.js, CityTrees.js or the leaves: `python3 tools/city/build_leaves.py public/assets/city/tex`, then `node tools/city/build_trees.mjs <repo> <three checkout> [folder]`.
- **Pits of the survey** (round holes too): a tree within 2.2 m moves into the middle, a pit without a tree is paved like the ground around it.
- **Winter twigs** (last cell of `sprays.webp`): few, long and slender. Many short ones melt into brown crumbs a few metres away.
- **At the foot:** every tree in a pavement stands in a pit of earth with an edge of granite (`CityWorker`, `TR.pit` = the way it lies). Over half have weeds, one in six a bed with a low fence, up to 32 m away. The wooden boxes (`planter`) have earth and plants. `gardens` puts shrubs where there is green between a house and the pavement.
- **Pavements** (`berlin`, `trod` in `CityMaterials.js`; `laid` in `CityWorker.js` tells the shader which way the slabs lie and how old the block is, as kinds 64 to 255). Strips of slabs from the survey stay slabs: granite of about a metre in blocks from before 1918, 35 cm on the diagonal in later ones. A pavement that the survey drew as slabs from wall to kerb gets mosaic along the kerb (85 cm) and the houses (55 cm). Asphalt patches, covers, moss and dirt at the foot of houses. Off the road the alpha of the tile picture is now the distance to the nearest house (`RoadLook.field`): within about 60 cm of it a pavement stays dry in rain, the rest gets as wet as the road.
- **Reds** (`REDS`): the tone mapping takes 0.04 off every channel, so dark red became pure red. Dark red walls get most of it back, bright red tiles stay as they were. Give the colour of the photo.

## Skyline, haze, night from the air and roofs (31 Dec 2026, façade wave 5)
- **Same look far away as near.** `farMat(air)` in `CityMaterials.js` draws the blocks of `f2/` with the façade sheets, colours (`Palette.js`, for Amsterdam `PALA`) and lamps of the near houses. A block is cut into houses of 18 m in the shader; the strip of tiles with dormers and steep roofs from the eaves up are drawn on the upper part of the wall, so they cost no triangle. New kind of house or colour: change it in `Palette.js` and both change.
- **What a far block looks like**: `farlook.bin` (462 KB: kind, steep, red, eaves, colour of the roof for 152,000 blocks) and **trees** `fartrees.bin` (1.1 MB: one picture for all trees in 25 × 25 m), both made from the tiles by `tools/city/build_farlook.mjs` (10 seconds). **Run it after every new set of tiles or `build_far.py`**: the order of the blocks must be the same (when the number of a km² differs, the old plain colours are used).
- `CityStream.woods`: at most 9,000 pictures of trees in the air and 4,050 on foot, one call; from 1,300 m on fewer and wider ones. `Beyond` (`CityFly.js`): ground beyond the tiles when you do not fly (`ground.webp`, 512 points for the whole city).
- **While you fly** the roofs take their colour from the aerial photograph that lies under the city anyway (`CityFly.photos` → `CityStream.setAir`, one material per picture of 4 km).
- **Haze**: only the fog of `RenderBase.js`. On foot by day 420 to 3,300 m, less far in grey weather, further after rain. Its colour is what `SkyDome` shows at the horizon. Above 30 to 120 m it gets thinner (`CLEAR` in `CityHeights.js`, chunk `fog_vertex`; not in fog, rain and snow) and what lies beyond the far plane is drawn at the back: so the Fernsehturm stands over Tempelhofer Feld. A shader of your own that paints haze has to do it after `colorspace_fragment` with the colour in the colours of the screen, else a band lies along the horizon.
- **Night**: `CityLamps.js`: a soft point every 34 m along the streets of `nav/car.bin` (estimate, not the surveyed lamps), from 130 m on, and a red one on every tower over 95 m. One call. Not on Low, not in Amsterdam. In the air the light of the sky is halved at night.
- **Roofs**: `RoofThings.js` puts chimneys on the party walls (`wf` = 2), hatches, vents, aerials, lift houses, skylights, cooling units and solar panels on every roof of the survey, by place; `skin` chooses felt, gravel, plants or sheet metal (drawn by `deck` in the wall shader; aK.w of a flat roof = 8 + 32 × kind). None of it is surveyed. Its corners carry the mark aK.w = 201 and their distance to the middle of the thing in aU: `U.perch` (x, z, radius, on) makes all things near a deck disappear (`CityRoofs.clear`), and the picture that measures the height of a deck leaves them out.
- Not done: a tile still replaces its blocks in one picture (no soft blend); a merged block has one height, so a silhouette can still move by a storey.
- **Repair round:** needles beside villas (at most 5 × 5 m, far above the house they touch) and bungalows that the survey calls garages are put right by rule in `CityWorker.build`. Small parts of roofs (pots, vents, aerials, metal edges) stand last in the index (`Buf.fine`) and are drawn within 45 m. Lines of tram rails are cut per quarter of a tile (`quarters`): what was painted into the wrong one vanished under its neighbour. A hatched area of 1.4 m along a tram is a pair of rails. `City_Rails` is see-through now: far railings are a veil, no dots.

## Loose ends in the city (1 Jan 2027, roadmap B5)
- **Foot of the Park Inn and the folded halls under the Fernsehturm:** `ParkInnFoot` and `Fold` in `CityHouses.js`, outlines and heights from the survey in `src/data/alexHouses.js`. Under a fold that comes down you can walk until it is too low (`SOLID`).
- **Roofs of stations above the street:** the survey measures a platform roof as a house, and the city put windows in it. `tools/city/build_roofs.mjs` finds them and writes `src/data/stationRoofs.js`: `PLATFORM` (height of the rails beside each platform) and `ROOFED` (outlines that go, read by `CityWorker.js`). `CityStations.platforms` draws floor, posts and roof at that height, also on embankments (Ring, Charlottenburg, Jungfernheide …). Jannowitzbrücke has a hall: `HALL` and `vault()`. Run the script again after new tiles or new line heights (2.5 minutes).
- **The same from far away:** the U1/U2 stations of `CityPlatforms.js` are built within 330 m; `outline(p)` shows their walls and roof in simple form up to 1600 m.
- **Wild boar:** `CityBoar.js`, `src/data/wild.js`. One sounder at a time in real forest, most often in the Grunewald and at dusk and night; piglets from March to September. Which wood has one follows from day and place. Stand still and they go on rooting; come close and they warn, then charge or run. Check: `tools/city/boar.mjs`.

## Station halls (1 Jan 2027, roadmap B8)
`src/data/stationHalls.js` (place, angle, size) and `src/districts/stationhalls/index.js` (Spandau, Ostbahnhof, Südkreuz by hand, heights from the surface model). The survey blocks are skipped. `CityStations` gives a platform inside a hall no roof of its own (`outsideHalls`).
`CityLift.bank()`: the long-distance tracks at Spandau stay on their bank; the data let them sink to the street. `KeepClear` takes circles where nothing of the map may stand (`FREE` in `CityWorker`: the climbing rock); `PlaceMesh` has `NOPITCH` and `OURS` for the same reason.

## Real rendering cues (1 Jan 2027)
The player's list "3D Prompt Vocabulary" laid beside the game. Most of it was there already (PBR, normal maps, HDRI sky, tags, roof things, fog). Added:
- **Contact shadows** (`state/Contact.js`): a dark place under cars, trees, posts and street things up to 34 m, on every setting. `CityLife.touch`. The old one under cars was so soft that nobody saw it. A new kind of post: one line in `POST`.
- **Micro-bevels and edge wear** (`state/Wear.js`): every box of the kit up to 2.6 m has edges of 15 mm that catch the light, without a triangle more. `edgesOf` leaves out an edge that runs on into another box. Fades out at 16 m.
- **Weathering** (same file): dirt at the foot, streaks, dust on flat parts, clay roof tiles in courses. `wearAll` in `CityLandmarks.js` gives it to all rough materials of a landmark, also those a district made itself. Everything indoors (below y −2) stays clean. Patterns must fit a whole number of times into 100 m.
- **Car paint** (`state/Coat.js`): clear coat over the colour, road dirt from the sills up. One look-up in the sky more per pixel of paint.
- **People** (`FLESH` in `People.js`): skin goes warm where light turns to shade; a thin bright line from a sun behind them, with its shadow.
- **Bounce light**: in clear weather the light from below is warm (`hemi.groundColor` in `RenderBase.js`). Costs nothing.
- **Lens** (`PostFX.photo`): depth of field, glow and corner shade only in pictures you take with the camera, on every setting. Never in the game itself: the player wants that sharp.
- **Left out on purpose:** ACES (Neutral keeps the BVG yellow and the line colours), rays of light and more haze (the player had them taken out on 24 Dec).
- `slim` packs colours from 12 to 8 bytes a corner once a building is finished: all shapes together 1047 → 988 MB, edges included.
