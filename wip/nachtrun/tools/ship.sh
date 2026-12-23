#!/bin/bash
# ship.sh id id : after merging: lint, build, checks, push. Prints the commit.
cd /home/claude/berlin-metro-one; git fetch -q origin fase-1; git log --oneline HEAD..origin/fase-1 | head -5; git merge -q --no-edit origin/fase-1 || { echo CONFLICT; git status --short | grep -E '^(UU|AA)'; exit 1; }
node tools/district/manifest.mjs; git add src/districts/manifest.js; git diff --cached --quiet || git commit -qm "Districts: manifest"
npx eslint -c tools/lint.config.mjs src && echo lint ok || exit 1; nice -n 2 npx vite build > /home/claude/work/build.log 2>&1 && tail -1 /home/claude/work/build.log || { tail -20 /home/claude/work/build.log; exit 1; }
timeout 200 node tools/district/scenes.mjs "$@" | grep -v "speaks but is not there" | cut -c1-170; for i in "$@"; do [ -d src/districts/$i ] || continue; node /home/claude/work/check.mjs $PWD $i | grep -E "✗|KB|ok"; V= /home/claude/work/doors.sh $PWD $i | cut -c1-260; done; node tools/district/lost.mjs "$@" | cut -c1-190
for k in 1 2 3; do git push -q origin fase-1 2>/dev/null && break; git fetch -q origin fase-1; git log --oneline HEAD..origin/fase-1; git merge -q --no-edit origin/fase-1 || { echo CONFLICT; break; }; npx eslint -c tools/lint.config.mjs src; npx vite build 2>&1 | tail -1; done; git rev-parse HEAD origin/fase-1
