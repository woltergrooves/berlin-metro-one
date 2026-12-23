#!/bin/bash
# all.sh id id : merge finished branches, then ship.sh for the same ones.
cd /home/claude/berlin-metro-one; git status --short | grep -v '^??' && { echo "not clean"; exit 1; }
for i in "$@"; do echo "$i outside: $(git diff --name-only $(git merge-base HEAD d-$i) d-$i | grep -v "^src/districts/$i/" | tr '\n' ' ')"; git merge -q --no-ff -m "Merge district $i" d-$i || { echo CONFLICT $i; exit 1; }; done
/home/claude/work/ship.sh "$@"
