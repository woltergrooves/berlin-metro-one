# Unfinished quarters (23 December 2026, 16:40)

Nothing in this folder is in the game. The game only loads `src/districts/`. Remove `wip/` when all nine quarters are in.

## Start in a new workspace
1. `mkdir -p /home/claude/work && cp -r wip/nachtrun/tools/* /home/claude/work/` (the scripts expect the repo in `/home/claude/berlin-metro-one` and the work folder in `/home/claude/work`; `chmod +x *.sh`).
2. `cd /home/claude/berlin-metro-one && npm i`, plus `npm i --no-save eslint@9 globals`; the browser scripts need playwright in `node_modules` and a copy of three.js r186 in `/home/claude/work/three`.
3. Per quarter: `python3 /home/claude/work/round.py <id>` (empty folder, LOAD line, manifest, worktree), then copy `wip/nachtrun/districts/<id>/*` over `src/districts/<id>/` in that worktree and commit there.
4. `/home/claude/work/all.sh <id> <id>` merges, checks (manifest, lint, build, scenes, buttons, lost houses) and pushes. After that: deploy, wait for READY, move the main link, `live.sh`.
Not saved here: the cuts of the city map (`osm_*.pkl`) and `berlin.osm.pbf` (184 MB). They are only needed for new outlines; `cut.py` and `split.py` make them again.

## State
Scenes and buttons ran without errors for the first seven. Their builders were stopped by the usage limit: no final report, and the code has not had a second look.

| Quarter | Centre, radius | Inside | State |
|---|---|---|---|
| falkenhagen | -16400,-4200 r2400 | none | nearly done; 212 KB, should go under 200 |
| kulturforum | -2350,1150 r850 | mitte | nearly done; look at the tower next to the Kollhoff tower, colours, far skyline |
| bergmannkiez | -1000,3050 r750 | kreuzberg | nearly done; 208 KB |
| boxhagen | 3600,1100 r900 | friedrichshain | nearly done; last three pictures not taken |
| graefekiez | 300,2900 r800 | kreuzberg | nearly done; scene `grk-markise` never fires (its `when()` was never true) |
| rixdorf | 2100,3900 r1100 | neukoelln | built; pictures and corrections still to do |
| helmholtz | 800,-2500 r900 | prenzlauerberg | built; pictures still to do; market.js and tennis.js were being changed |
| savignyplatz | -6200,1400 r900 | city_west | HALF: houses, domes, Kant-Garagen, monuments. Missing: jazz evening in a cellar club, Literaturhaus reading, square and pergolas, rooms, live.js, scenes, people |
| zoo | -4850,1200 r850 | city_west | HALF: animal houses, aquarium, towers, U-Bahn hall, lock. beasts.js, garden.js, rooms.js exist but are not in index.js. Missing: morning as a keeper's helper, feeding times, live.js, scenes, people. Memorial of 2016 on Breitscheidplatz: only look and read, nothing playful within 150 m |

The centres of falkenhagen and zoo were moved by their builders: `index.js` counts.
