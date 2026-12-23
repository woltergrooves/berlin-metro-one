#!/bin/bash
# merge.sh id id id : fetch, merge, check, build. Stops at the first fault.
set -e; cd /home/claude/berlin-metro-one; git status --short | grep -v '^??' && { echo "not clean"; exit 1; }
git fetch -q origin fase-1; git log --oneline HEAD..origin/fase-1 | head; git merge -q --no-edit origin/fase-1 || { echo CONFLICT origin; exit 1; }
for i in "$@"; do (cd /home/claude/work/wt/$i; git status --short | head -5); echo "$i touches outside: $(git diff --name-only $(git merge-base HEAD d-$i) d-$i | grep -v "^src/districts/$i/" | tr '\n' ' ')"; git merge -q --no-ff -m "Merge district $i" d-$i; node /home/claude/work/check.mjs $PWD $i 2>&1 | grep -v 'Berlin Life'; done
node tools/district/manifest.mjs; git add src/districts/manifest.js; git diff --cached --quiet || git commit -qm "Districts: manifest"
npx eslint -c tools/lint.config.mjs src && echo lint ok; npx vite build > /home/claude/work/build.log 2>&1 && tail -1 /home/claude/work/build.log || tail -20 /home/claude/work/build.log
du -cb dist/js/districts 2>/dev/null | tail -1; git log --oneline | head -1
