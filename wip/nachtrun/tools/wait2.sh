#!/bin/bash
# wait2.sh minutes : waits, prints every running branch
for t in $(seq 1 $(($1*2))); do sleep 30; done
cd /home/claude/work/wt; for i in *; do n=$(git -C $i rev-list --count fase-1..HEAD 2>/dev/null); m=$(git -C $i log -1 --format='%ar · %s'); git -C /home/claude/berlin-metro-one merge-base --is-ancestor d-$i fase-1 2>/dev/null && [ "$n" = 0 ] && ! grep -q "skip: \[\], marks: \[\]" $i/src/districts/$i/index.js && continue; echo "$i: $n · $m · $(du -sk $i/src/districts/$i | cut -f1) KB"; done; date +%H:%M; free -m | sed -n 2p; tail -1 /home/claude/work/places.log
