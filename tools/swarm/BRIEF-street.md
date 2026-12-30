# Street builder (read BRIEF-all.md first)
Your files: only src/districts/<your street>/* and tools/district/street/<your street>.json (wishes for build.py). data.js and skips.js only through build.py. Shared code is the façade maker's: put wishes in your report.
The folder exists with a seeded houses.js (rough). Finished example: src/districts/oranienstrasse/houses.js (houses o17 to o30) and "The example" in docs/STREETS.md.
1. Look at the map pictures and the facts, then fly along the street in the oblique photos, both sides. Do it in pieces of ±400 m: look, write, commit, push, next piece. The best-known piece first.
2. houses.js: every house one line with a comment (facts, "seen 2025: …"). Storeys and axes right first, then colour, roof, bays, balconies, ground floor (doors, gates, awnings, `aus`), one own thing per house. Neighbours must differ. Post-war houses are post-war houses: plain, concrete, brick; do not make everything 1900.
3. extras.js: 4 to 8 landmarks and corner houses with shapes of their own (towers, turrets, domes, columns, porches, lettering). Real proportions.
4. stories.js, little: 3 to 6 PLATES with facts you are certain of (own words), 6 to 10 LINES, 1 or 2 SCENES in the way of src/districts/torstrasse/stories.js. No new functions or missions.
5. Pictures: `node tools/district/street/views.mjs <street>` prints the fixed views (7). Judge hard at eye level: would a Berliner recognise it? One round of repair, then stop.
6. End: `node --check`, eslint, `node tools/district/scenes.mjs <street>`, `node tools/district/doors.mjs <copy> /home/claude/work/three <street>`, commit WITHOUT manifest.js (git checkout src/districts/manifest.js) and push.
Aim: done in about an hour. Report under 200 words: houses done / looked at on the photo, landmarks, estimated or invented things, wishes for shared code (at most 5), last commit.
