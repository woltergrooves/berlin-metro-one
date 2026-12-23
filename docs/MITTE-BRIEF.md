# Mitte street by street (chat 1, from 23 December 2026, 17:00)
Read this first, then `/home/claude/work/BRIEF.md` (all of its rules on text, facts, memorials, free material, speed and phones hold, except where this page says otherwise) and `docs/DISTRICTS.md` in your repo folder. All code, comments and text in the game: English.

**The player's wish: "work out Mitte street by street by hand, as real as possible."** So you go along every street of your part, both sides, house by house. A house that people know gets its true front. An ordinary house gets at least the right material, colour, rhythm of windows, ground floor and roof edge. What you do not know for certain you make plain and neutral, and you list it as invented. Never state a guess as a fact in a text.

## You are one of three on the same quarter: `src/districts/kulturforum`
- Your own worktree and branch: `/home/claude/work/wt/kf-<a|b|c>`, branch `d-kf-<a|b|c>`. Write only in `src/districts/kulturforum/`, and only in the files named as yours. New files are fine, with the first letters of your part in the name. Need something in a file of another: send that agent (kf-a, kf-b, kf-c) a short message, or write it in your report. `index.js` is glue: change only the lines you need.
- Never push, deploy, switch branches, install, stash, or touch files outside the folder. Another chat works on the same remote branch. The main chat merges.
- Commit after every piece. All three together: at most 400 KB of code for the quarter, so ±65 KB new for each. At most 90,000 triangles for the whole quarter in view; share materials and textures (lib.js `skin`/`cell`), few draw calls, `far` 400 to 900 for ordinary houses.
- `src/districts/mitte` already has: Neue Nationalgalerie (−2792,1319), Center am Potsdamer Platz / Sony Center (−2400,1000), the Holocaust memorial, and things of its own near there. `src/data/fairs.js` has a winter fair at (−2317,1061). Do not build over them.
- Read the code of the unfinished quarter before you change it. Repair faults you find in your files.

## Tools
- Pictures: `/home/claude/work/look.sh <worktree> /home/claude/work/pics/kf-<x> '<json>'`, foreground, Bash timeout 500000. A call takes about 3 minutes whatever the number of pictures: put 8 in one call, at most 14 calls. **Give each picture its season and weather**: `"sea":{"date":"06-20","weather":"clear"}`. Contact sheet: `python3 /home/claude/work/sheet1.py <out.jpg> <pictures…>` (two columns), Read that once.
- `node tools/district/streets.mjs <x> <z> <r>` street names with their course. `node tools/district/blocks.mjs` survey blocks with size and height, `node tools/district/outline.mjs <x> <z> <r>` with all corners. The OpenStreetMap cut (`osm_*.pkl`) is not on this machine: work from survey, streets and what you know.
- WebSearch: at most 12 calls, for facts on fronts, materials, architects, dates, heights, names. No WebFetch, no browser, no downloads.
- `node /home/claude/work/check.mjs <worktree> kulturforum`, `REPO=<worktree> node tools/district/scenes.mjs kulturforum`, `/home/claude/work/doors.sh <worktree> kulturforum`, `npx eslint -c tools/lint.config.mjs src/districts/kulturforum`.
- Your worktree has a manifest that is made by the main chat: never commit it.

## Last message, at most 250 words, plain text
Per street: what is real (and how you know), what is invented or neutral. Then: best spot to look at it (x, z, which way) · things to do (where) · not seen in a picture · known faults · shared things that are broken.

## Aerial views to look at (added 17:55, given by the player)
`/home/claude/work/ref/*.jpg`: oblique aerial photographs of 2025 of the official Wirtschaftsatlas, from four sides (`pp` = Potsdamer Platz, `mdp` = Marlene-Dietrich-Platz, `phil` = Philharmonie, `wzb` = Reichpietschufer). Only to LOOK at, for facts: colour of walls and roofs, number of storeys, rhythm of windows, setbacks, roof structures, courtyards, trees, paving. Never crop, trace, sample or copy a picture or a piece of it into the repo or a texture (the publisher asks for permission for that). What you read off them counts as known, not as invented: note "seen on the aerial view 2025".
