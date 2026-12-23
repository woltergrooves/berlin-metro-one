# Brief for a district builder (Berlin Life, night run of 23 December 2026)

You build ONE district of Berlin by hand for a 3D browser game (three.js r186, played on iPhone and iPad). You work alone and unattended: ask nothing, choose the safest option when in doubt and mention it in your report. Do not start other agents. Do not stop until your district is finished and committed.

## Where
- Your repo folder (a git worktree on branch d-<id>): `/home/claude/work/wt/<id>`. Write ONLY in `src/districts/<id>/` there. Never touch other folders, never push, never deploy, no `vite build`, no installs, no `git stash`, no `git checkout` of other branches.
- OpenStreetMap: `python3 tools/district/osm.py /home/claude/work/osm_<id>.pkl <x> <z> <radius> [words] [--geo]` (pipe through `head -c 6000`, it can be long).
- Survey blocks: `node tools/district/blocks.mjs <x> <z> <radius>`.
- Pictures: `/home/claude/work/look.sh <your repo folder> /home/claude/work/pics/<id> '<json>'` (Bash timeout 450000, foreground). Three browsers for the whole team, so you may wait a moment for your turn. At most 6 pictures a call, about 15 calls in all. Make one contact sheet (cv2, ±1600 px wide) and Read that once, instead of reading six files.

## First read (in this order, nothing more than needed)
`docs/DISTRICTS.md` (all the rules), `src/districts/kit.js`, `src/districts/Room.js`, then skim ONE finished district as an example: `src/districts/outer` (towers, view from the top, boat), `neukoelln` (field, hall) or `kreuzberg` (small). For the shape of scenes and regulars look at a few entries of `src/data/encountersBerlin.js` and `src/data/regulars.js`. Do not read whole big files when an excerpt will do.

## Check first what is already there
`grep -rn "<name>" src/city/CityLandmarks.js src/districts src/data --include=*.js | cut -c1-200` for each of your places. Never build a place twice and do not lay a second one over somebody else's. Other districts build at the same time: stay inside your own radius, and leave places that belong to another district's list (below) alone.

## Deliver
- **8 to 12 real places** (rounds 7 to 9: 5 to 8), right position, size, height, proportion, facade and colours, recognisable from the pavement and from 300 m. Eight that are right beat twenty half ones. Positions and outlines from OpenStreetMap and the survey, heights from the survey, the look from what you know for certain. You may use WebSearch (never WebFetch) for facts (measurements, colours, opening times, dates), at most 12 calls. Facts, not photos, no texts copied.
- The ground around them (paths, water edges, squares, benches, fences, trees in rows, signs) as far as the city does not have it yet.
- **One big thing to do**, really finished, plus **3 to 5 small ones**, at least one **room** you can walk into and look around in.
- **6 to 9 street scenes, 2 or 3 regulars** with a story in parts, **12 or more passers-by lines**, `kiez` and `sight` lines.
- Everything in real time of day, weekday and season where that matters (a market on its real days, a bath only in summer).

## Text
English, dry and warm, German signs stay German. People talk like people: short, specific, a little sideways. Nobody explains a joke. No "not just X but Y", no threes for the rhythm, no grand closing lines, no em dashes, no semicolons, no "testament", "vibrant", "nestled". No swearing at people, no stereotypes of a district or its people. Every fact about history must be one you are certain of. Leave it out otherwise.

## Limits
- ±170 KB of code for the district. 2 to 6 draw calls and at most 25,000 triangles per building, one big one may have 60,000. No lights. No textures above 1024 px. Merge and instance.
- No `Math.random` for anything other players would also see: position, day and clock decide. `Math.random` never decides on content.
- **Every module must load without side effects**: no DOM, no canvas, no THREE objects made at the top level of a file (only inside functions), so that a tool can import index.js in node and the game can load the district later. Imports only from the list in DISTRICTS.md, always with relative paths and `.js`.
- Clean up in `sleep()`: remove your groups, timers and listeners.
- Free material only: no photos, no copied art, murals, logos, songs, characters. Works of art still in copyright are left out or replaced by something of our own. No real living people. Memorials and places of suffering: only look and read, with respect. No jokes, no games, no money there, no scenes with jokes within 150 m.
- Nothing teaches how to do harm. Climbing, trespassing and railway tracks: you go in through a gate that is open in the game or with somebody who has the key.
- Code: dense style of the repo, English comments, a short header per file, never a comment before code on the same line.

## Order of work, commit after every piece (`git add src/districts/<id> && git commit -qm "District <id>: …"`)
1. Look at the place as it is, list what you will build (positions checked in OSM).
2. The buildings, each looked at from the pavement by day, some at night, once from the air. Correct.
3. The ground, then the big thing, the small things, the room: test each button with `d: { at, press: true }` in look.
4. Scenes, regulars, lines, kiez, sight.
5. Checks: every file as .mjs copy through `node --check`, `npx eslint -c tools/lint.config.mjs src/districts/<id>`, and `node /home/claude/work/check.mjs <your repo folder> <id>` (fields, sizes, loading without side effects). No `ERROR`, `PAGE` or `[District]` lines in the last pictures.

## Your last message: at most 150 words
Built · to do in the game (where, x z) · not seen in a picture · known faults · choices you made · anything shared that is broken.

## All districts of tonight (id, centre, radius), so that you know your neighbours
- spandau: Spandau, -12300 -2200, r 3300
- tegel: Tegel and Reinickendorf, -7700 -6100, r 3300
- wedding: Wedding, Moabit and Tiergarten, -3400 -1700, r 2800
- schoeneberg: Schöneberg and Tempelhof, -2900 4500, r 3100
- dahlem: Steglitz and Dahlem, -7300 6900, r 2700
- pankow: Pankow and Weißensee, 1700 -5000, r 2900
- lichtenberg: Lichtenberg, 6100 200, r 2700
- marzahn: Marzahn-Hellersdorf, 11700 -1300, r 3200
- treptow: Treptow and Oberschöneweide, 5300 4300, r 2900
- mueggelsee: Friedrichshagen and Müggelsee, 14500 8800, r 3300
- wannsee: Wannsee and Glienicke, -18000 9800, r 3300
- britz: Britz, Gropiusstadt and Rudow, 3200 9500, r 3000
- adlershof: Adlershof and Johannisthal, 8000 9800, r 3200
- maerkisches: Märkisches Viertel and Rosenthal, -3000 -8800, r 2700
- hohenschoenhausen: Hohenschönhausen and Malchow, 6800 -5200, r 2900
- zehlendorf: Zehlendorf and Nikolassee, -11500 9000, r 3000
- mariendorf: Mariendorf and Lichtenrade, -1500 10700, r 3400
- koenigsheide: Karlshorst and Biesdorf, 9500 3900, r 2500
- gatow: Kladow and Gatow, -18000 4500, r 3000
- hakenfelde: Hakenfelde and Tegeler See, -13000 -7500, r 2800
- luebars: Frohnau, Hermsdorf and Lübars, -7000 -12300, r 3300
- buch: Buch, Karow and Blankenburg, 4500 -11000, r 3500
- mahlsdorf: Mahlsdorf and Kaulsdorf, 14700 2500, r 2700
- gruenau: Grünau and Schmöckwitz, 14500 14500, r 3500
- lichterfelde: Lankwitz and Lichterfelde, -5500 10200, r 2700
- staaken: Staaken and Heerstraße, -16500 -300, r 2600
- rahnsdorf: Rahnsdorf and Müggelheim, 19000 10600, r 3500
- wilmersdorf: Wilmersdorf and Halensee, -6900 3500, r 2500
- oberschoeneweide: Oberschöneweide and Köllnische Vorstadt, 7900 6500, r 2000
- westend: Westend and Charlottenburg-Nord, -9300 -600, r 2300
- bohnsdorf: Altglienicke and Bohnsdorf, 9600 12800, r 2800
- gesundbrunnen: Gesundbrunnen and Schönholz, -1700 -4900, r 1900
- blankenfelde: Blankenfelde and Französisch Buchholz, -200 -10600, r 2600
- falkenhagen: Falkenhagener Feld and Spektefeld, -16400 -4200, r 2400
- heiligensee: Heiligensee and Konradshöhe, -11300 -10800, r 2600
- friedenau: Friedenau and the Insulaner, -4300 6300, r 2000

## Learned in round 1
- look.mjs opens only the first room of a call: one call per room picture (combine with other pictures).
- `ctx.say` stays 1.6 s: too short for more than a few words. For reading use a board in the 3D world or `title().show(name, line, ms)`.
- A `skip` can take neighbouring survey blocks along: check with blocks.mjs which blocks fall inside it.
- Near a building the city's own trees can hide the front. That is as in real life, leave it, but choose the place for signs and doors with it in mind.
- Wikipedia is often blocked for WebFetch: do not lose time on it, use another source or leave the fact out.
- Test scenes for shape by comparing their fields with the ones in src/data/encountersBerlin.js. A scene that nobody can see because its `when` or `at` never fits is worth nothing: run each `when` once in node with fake values.
- Put the camera of your pictures where no trunk or wall stands right in front of it, in June light (`sea: { date: '06-20', weather: 'clear' }`).

## Learned in round 2
- look.mjs now opens one room per picture, also several in one call, and loads districts by itself: no copy of it needed. `src/districts/manifest.js` is made by the main chat: leave it alone, it is not in your folder.
- A finished district is in `src/districts/spandau` (ground, tower, cellar): good to skim for scale and care.
- Give `at` spots a radius of at least 3 m and stand them on ground that `free` allows, and test each door at the exact point you report.
- **Do not use WebFetch at all** (nobody is awake to answer its permission question and you would hang on it). WebSearch is fine, at most 10 calls. If any tool asks for permission: leave it, do without.

## Learned in rounds 3 and 4
- WebSearch often gives only links here. Do not lose time on it: OpenStreetMap, the survey and what you know for certain are enough. What you are not certain of is left out, not guessed as a fact in a text.
- Look up your own landmark with `ctx.city.marks?.live.get(MARK)`: works again (your own mark object).
- Stay under 200 KB. Test the big thing for real with look (`at` + `press` + `after`) and take at least one picture DURING it (the ride, the climb), not only the button.
- City picnickers can sit on your ground: put `ctx.city.stream.block` or a fence where they must not come, or accept it.
- Graves no longer get a shop sign.

## Learned in round 5
- look.mjs now moves the camera during rides and climbs (`ground().act`), and `d` takes `"do": [2, "D.at(x, z).fn()", 5]` (wait, run a line, wait). No own copy needed.
- Texts about real people who died (Wall, war, camps): only when you know name, dates and place for certain from a source you found with WebSearch, else a board without a name. Do not invent the place of a memorial.
- **Your street scenes and people can now be tested in one go:** `REPO=<your repo folder> node /home/claude/berlin-metro-one/tools/district/scenes.mjs <id>` plays every scene, queued scene and regular with every answer over twelve days, and names errors, figures and things that do not exist, dashes, answers that are too long and scenes that never start. Run it before you finish and repair what it names ("person 1 speaks but is not there" and a scene that waits for rain, snow or a match are allowed).
- **And all your buttons, rides and rooms in one go:** `/home/claude/work/doors.sh <your repo folder> <id>` (half a minute; V=1 lists what the buttons said). Look whether every button and room of yours is in the list, and repair every ✗.

## Learned in round 6
- `node tools/district/manifest.mjs --print > /dev/null` must work, and `node tools/district/lost.mjs` (run by the main chat) finds neighbours that your `skip` took along. Rule: a survey block goes completely as soon as ONE of its walls lies inside 1.7 × your radius. So use several SMALL circles (radius 1 to 4 m on the walls of your own building) in place of one big one, and look from the air (y 80) whether a neighbour is missing.
- Rounds 7 to 9 are quiet districts: 5 to 8 places, one big thing, ±120 KB, done well.

## Extra districts (23 December, 10:17: the player wants idle builders to go on with the gaps on the map)
- They lie between finished districts. Read with `grep -rnE "n: '" src/districts/<neighbour>/*.js | cut -c1-160` what the neighbours already have and build only what is missing.
- Up to eight builders share three browsers: at most 15 calls for pictures, and use the two checks (scenes.mjs, doors.sh).

## Inner-city quarters (23 December, 11:29: the player wants quarters that are already there worked out further)
- Your quarter lies INSIDE a finished district (mitte, prenzlauerberg, kreuzberg, friedrichshain, neukoelln, city_west). That one keeps its buildings, scenes and rooms. You add what is missing in a new folder of your own. First list every mark, room, scene and `at` of the big district inside your circle, and everything in src/city/CityLandmarks.js, CityHouses.js, MitteHouses.js, src/data/fairs.js, finds.js, regulars.js, encounters*.js there. Keep 8 m away from their `at` spots, so that two buttons never fight.
- These streets are what the player walks most. So: true house fronts of the real corner houses and rows that people recognise (stucco, balconies, shop zones, gateways, courtyards you can enter), the squares with their real furniture, the shops and cafés with their kind of front (plain lettering of real names only where the city's map data already shows them), light in the evening. 7 to 10 places, at least two rooms or courtyards, one big thing, 4 small ones.
- Mind the speed: this is where most of the city's triangles already are. At most 90,000 triangles for the whole quarter in view, `far` 500 to 900 for ordinary houses, few draw calls.
- MitteHouses.js and CityHouses.js already give some houses a new front: do not cover those a second time.
- A block taller than about 40 m also stands in the far layer `f2/tall_0.bct`: your `skip` has to hit the first corner of its outline there too, else the grey stand-in stays visible behind your tower. Look from 600 m away.
