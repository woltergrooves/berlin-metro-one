# How to build a district (23 Dec 2026)

Berlin Life is a 3D browser game of the real Berlin at true scale. Streets, houses (official LoD2 survey), trees, rails, shops with real names, traffic, people, weather and seasons exist everywhere. A district adds what is **only true there**: its famous buildings by hand, its places filled in, and things to do. One district = one folder `src/districts/<id>/`, collected by `src/districts/index.js`. **Work only inside your own folder** (more files are fine), plus your own pictures of nothing: no downloads. If something shared is broken, write it in your report, do not change it.

## Loading (23 Dec 2026)
The code of a district is fetched when you come within 900 m of its radius, or when one of its buildings is within its `far`. What the city has to know before that (places of the buildings, `skip`, names, things for sale, day plans of the regulars) stands in `src/districts/manifest.js`, made by `node tools/district/manifest.mjs`: run it after every merge and commit the result (`--check` tells whether it is old). `look.mjs` makes a fresh one by itself. So: **a district may do nothing while loading** (no DOM, no canvas, no meshes outside functions), and `skip`, `kiez`, `sight`, `items` and `day` hold plain values, no functions. New district: one line in `LOAD` in `src/districts/index.js`.

## The order of work
1. Look at your place as it is (pictures, below) and look up what is really there: survey blocks, OpenStreetMap, and what you know for certain. As true to the real place as possible: right position, size, height, proportions, colours, rhythm of windows and columns.
2. Buildings people know. Then the ground around them and what makes streets there different. Then what you can do there. Finish one thing before the next: better eight things that are right than twenty half ones.
3. Look at every building from the pavement (day and night) and once from above, correct, look again. Then things to do: test the button and look at every room.

## index.js exports default { … }
| field | what |
|---|---|
| `id, name, x, z, r` | centre and radius (metres) in which the live part is awake |
| `skip` | `[x, z, radius, open]` survey blocks your building replaces. A block goes when its first corner is within 1.7 × radius **and** its furthest corner within 1.8 × radius. Its walls stay solid to walk into; `open: 1` = you can walk through. Radius 0 = exactly one block: the point lies at three tenths of the first piece of one of its walls (`tools/district/street/build.py`) |
| `marks` | `{ n: name, x, z, yaw, far: 900–3500 (seen from), near: 45 (name shown), make(g) }`: add meshes to group `g`, local axes, y = 0 is the ground |
| `create(ctx)` | returns `{ update(dt, eye, x, z, night), at(x, z) → { text, fn } or null, sleep(), status() }`; called when somebody is near. `at` is asked ten times a second: keep it cheap |
| `scenes`, `queued`, `regulars` | street scenes and people with a name, exactly as in `src/data/encounters.js`, `encountersBerlin.js` (fields `zone`, `at`) and `regulars.js`. For a scene that only fits here add `when: (save, E) => Math.hypot(E.px - X, E.pz - Z) < R` |
| `kiez`, `sight` | `{ 'Exact name': 'One short line' }` shown when you arrive. A `sight` with the name `n` of a mark is shown at that mark |
| `lines` | what people say in passing: `['Text', { only: ['Kreuzberg'], when: [6, 11] }]` (district names of `Encounters.js` DISTRICTS) |
| `items` | `['id', 'Name', cents, '🥨']` things that can be bought (`BerlinStreet.buy({ kind: 'fair', name: 'Stall' }, 'id')`) |

`ctx`: `city` (`stream`: `nav(x, z)` 1 road 2 pavement 3 house 4 water 5 green 6 path 0 yard; `free(x, z, r)`, `freeNear(x, z)`, `loaded(x, z, r)`, `block(x0, z0, x1, z1)` a wall you bump into, gone when the tile goes, so set again with `loaded`; `kind(x, z)` letter of the block; `life`, `stations`), `clock` (`minute`, `dayNumber`, `weekday` 0 = Monday, `advance(min)`), `season` (`temp, rain, snow, md, month, hot, mild, down`), `save`/`store()` (your own saved numbers), `say(text)` a short notice, `pay(cents, what)` → false without money, `earn(cents)`, `money()`, `give/has/take(itemId)`, `rep(n, why)` your name in the Kiez, `time(min)`, `hour`, (anything that pays and can be repeated also asks `limit` from `src/state/Limit.js`, see `docs/ECONOMY.md`), `enterRoom(() => new MyRoom(ctx), name, { x, z, yaw })` (door; yaw = looking out of the house), `leaveRoom()`, `through({ x, z, yaw }, name)` go somewhere else at once, `go(x, z, name)` show the way, `game.player` (`yaw`, `pitch`), `title().show(name, line, ms)`, `ground().act = { n, x, z, yaw, t: 0, f: t => ({ x, y, z, turn, pitch, end }) }` moves the eyes of the player (a ride, a climb, a kite; see RIDE and `swim` in `CityFairs.js`), `life2()` the Encounters.

## Building: `../kit.js`, `../Room.js`
`Build` makes boxes, columns, porticos, domes, gables, arches, stairs, slabs and house fronts with real windows (`front`); `M` has the materials, `sign()` lettering, `picture()` your own canvas drawings, `many()` instanced copies. Read both files first, they are short. In static imports use only `../kit.js`, `../Room.js`, `three`, `src/people/Crowd.js` (Walker), `src/people/StillCrowd.js`, `src/state/*`, `src/systems/Ambience.js`, `src/systems/StreetMusic.js` and your own files (anything else can make a circle of imports).

- One `Build` per material, one mesh per `Build`: a landmark is 2 to 6 draw calls, at most ±25,000 triangles (big ones 60,000), a room ±60 draw calls. No new textures above 1024 px. No lights (`PointLight` and so on); lamps are `M.glow()` or a lit sign.
- Heights: 0 is the street, hills are added in the shader. Keep anything that must touch the ground within ±25 m of flat parts or give it a plinth of 1 m below 0.
- Yaw: a rectangle with angle a (degrees) from the tools has yaw = −a·π/180; local x then lies along its first size, local z along the second.
- The real facade must look good close up: base, cornices, window frames, doors with steps, railings, lamps, names in plain letters.

## Rules
- No menus and no panels: everything happens in the 3D world, one yellow button. Text in the game is **English**, German signs and shop names stay German. Dry, warm Berlin humour as in the existing scenes; people are kind underneath. No em dashes or semicolons in spoken text.
- **Only free material.** No photos, no copied artworks, murals or posters of others, no company logos (plain lettering of a name is fine), no song texts, no quotes from books. Do not rebuild from Street View or Google 3D Tiles. Works of art still in copyright: leave them out or put something of our own there.
- No real living people. Memorials (Holocaust memorial, Stolpersteine, Wall victims) are shown with respect: you can look and read, no games, no jokes, no money there. Only facts you are certain of.
- Everything follows from clock and place, not from chance on one device. Old savegames keep working: everything in `save` may be missing.
- Phones first: at most ±15 people of `Crowd.js` in all and ±250 extra things per street. `StillCrowd` for more people.
- Code: the dense style of the repo, comments in English, short header in every file. **Never put a comment before code on the same line.**

## Tools (city metres: x to the east, z to the south)
```
node tools/district/exact.mjs <x> <z> <radius>                           the same blocks as points for `skip` with radius 0
node tools/district/blocks.mjs <x> <z> <radius>                          survey blocks: centre, size, angle, eaves height
python3 tools/district/osm.py $OSM <x> <z> <radius> [words] [--geo]      OpenStreetMap: tags, sizes, outlines
$LOOK <your repo folder> <folder for pictures> '<json>'                  pictures (.jpg), prints errors
```
The json is a list: `{ "n": "name", "x": …, "z": …, "yaw": 0.6, "pitch": 0.1, "h": 13, "y": 1.78, "s": 2, "sea": { "date": "06-20", "weather": "clear" }, "d": { … } }`. yaw 0 looks to −z (north), +π/2 to −x (west). `h` hour of the day, `y` > 20 = from the air. You are put on the nearest free pavement. A ride or climb (`ground().act`) moves the camera of the picture too, so `after` seconds into it you see what the player sees; `"do": [2, "D.at(1, 2).fn()", 5]` in `d` waits, runs a line and waits again. `d` wakes the districts: `{}` or `{ "at": [x, z], "press": true, "wait": 3, "after": 2, "wd": 6, "look": [x, y, z, yaw, pitch] }` prints what the button says at `at`, presses it, and when a room opens takes the picture inside it (`look` = where from, in the room). Weather: clear, grey, rain, snow, winter, fog. Pictures are made one team at a time, so put several in one call (a call of six takes about a minute, at most eight). Look at them with Read; several in one sheet saves time (cv2). Lines with `PAGE`, `ERROR`, `[District]` or `[City]` are mistakes in your code.

`node tools/district/scenes.mjs <id>` plays all your street scenes and people without a page: every answer, twelve days in a row. Errors, wrong figures, missing things and scenes that never start show up here (after `node tools/district/manifest.mjs` for a new district; a scene that needs rain or a match may be named, that is fine).

`node tools/district/doors.mjs <repo> <three> <id>` presses every yellow button in June and in December, rides every ride to the end, goes into every room and uses everything in it three times. A few seconds per district. What it names is broken.

Before you finish: `node --check` on every file (copy to .mjs), `npx eslint` as told, `npx vite build`, and commit in your own branch. Do not push, do not deploy.

## Quiet districts (`src/districts/calm.js`, 25 Dec 2026)
Six districts at the edge of the map (`grunewald`, `frohnau`, `falkenberg`, `seddin`, `eiskeller`, `kirschallee`) share one small helper. Few people, few things, one or two of them worth the journey.
- `calm(id, o => ({ spots, parts, walls }))` makes `create(ctx)`. `spots`: `{ p: [x, z], r, when(o), text, fn(o) }`, a button at a place. `parts`: objects with `update(dt, eye, x, z)`, `slow(x, z)` about once a second, `at(x, z)`, `sleep()`. `walls`: `[[x, z], () => lines]`, set again whenever the tile comes back.
- `o` has `say`, `title`, `pay`, `rep`, `time`, `open(from, to)`, `daily(key)`, `first(key)`, `save` + `store()`, `season`, `month`, `hour`, `cityDay`, `later`.
- `post()` a wooden board, `read()` the pages that belong to it, `glide()` a ride along a line, `Folk` people who stand somewhere, `clearTrees()` takes away the city's own trees where ours stand.
- **The radius must reach past the furthest place** (`marks`): a district sleeps at r + 250. `doors.mjs` does not notice, it calls the district directly; `things.mjs` does (hours with holes in them).
- `season.wind` is in km/h: 6 to 28 on a normal day.
- Low fences of the city (1.25 m) can be jumped. Where a job lies behind one there is a stile (`falkenberg/places.js`).
- `src/city/PlaceMesh.js`: `BUILT` = monuments that a district made itself (no standard sculpture beside it), `BARE` = graves where no made-up garden may grow.
- One district in the map list only: `node tools/district/things.mjs <repo> <three> --add <id>`.

## Nine quarters (`src/districts/quarter.js`, 30 Dec 2026)
`baumschulenweg`, `niederschoeneweide`, `wilhelmstadt`, `fennpfuhl`, `buckow`, `wartenberg`, `waidmannslust`, `borsigwalde` and `malchow` (Stadtrandsiedlung) are small districts on top of `calm.js`. `quarter.js` hands on everything of `calm.js` and adds:
- `Herd` animals that graze (goat, sheep, pony, buffalo, deer, goose, stork). They follow the city clock, so a friend sees the same.
- `Catch` one thing at the right moment: press once and it begins, the button then says what you see, press again when it is right. Walking away stops it.
- `chore` a small job with a few presses, paid once a lived day. `lore` a few lines that differ every time. `thing`, `jetty`, `stall`, `hide`, `beds`, `hut` small things made by hand.
Before you put something down, ask `S.nav(x, z)`: 3 is a house and 4 is water, also under a carried route.

## Quiet edges (`src/districts/edge.js`, 1 Jan 2027, roadmap B9)
Eleven districts at the rim of the city on `calm.js`: heinersdorf, lichtenrade, rudow, bucherforst, weiherkette, staakenwest, uhlenhorst, ahrensfelde, tegelforst, erpetal, steinstuecken. `edge.js` has two short forms:
`spot()` for a scene near a place, `soul()` for somebody with a name and a story in three parts.
- `node tools/district/reach.mjs <id …>`: can you walk to every button? (Beds of ours stood in a fenced garden.) For every district on calm.js.
- `node tools/district/stage.mjs <repo> <three> <out> <id …>`: every scene and every regular on its place in the real city, one sheet of pictures per district. `TALK=1` with the first thing they say. `Q=laag` is fast enough for all of them (about two hours for the whole city).
- Who is called "Ida, seven", "Yunus, 11" or "A boy with …" is as tall as a child (`childSize` in `People.js`). `age: 24` in the cast says it outright.
