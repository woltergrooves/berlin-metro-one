# Tools of the night run (23 December 2026)

All nine quarters are in the game. This folder keeps only the tools, because the chat that works on Mitte still uses them. Remove `wip/` when Mitte is done.

1. `mkdir -p /home/claude/work && cp -r wip/nachtrun/tools/* /home/claude/work/` (the scripts expect the repo in `/home/claude/berlin-metro-one`; `chmod +x *.sh`).
2. `npm i`, `npm i --no-save eslint@9 globals playwright`, `node scripts/fetch-city.mjs`, and a copy of three.js r186 in `/home/claude/work/three`.
3. Per quarter: `python3 /home/claude/work/round.py <id>` (empty folder, LOAD line, manifest, worktree).
4. `/home/claude/work/all.sh <id> <id>` merges, checks (manifest, lint, build, scenes, buttons, lost houses) and pushes. After that: deploy, wait for READY, look whether the other chat pushed, move the main link, `live.sh`.
Not saved here: the cuts of the city map (`osm_*.pkl`) and `berlin.osm.pbf` (184 MB); `cut.py` and `split.py` make them again.
Log: `docs/LOG-wijken.md`.
