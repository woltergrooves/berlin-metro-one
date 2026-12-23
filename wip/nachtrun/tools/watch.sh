#!/bin/bash
# watch.sh minutes : waits, then what every branch and the shared branch did
for t in $(seq 1 $(($1*2))); do sleep 30; done
cd /home/claude/work/wt; for i in *; do echo "$i: $(git -C $i rev-list --count fase-1..HEAD) · $(git -C $i log -1 --format='%ar · %s') · $(git -C $i status --short | wc -l) open"; done
cd /home/claude/berlin-metro-one; git fetch -q origin fase-1; git log --format='origin: %h %an %s' HEAD..origin/fase-1 | head -5; date +%H:%M; free -m | sed -n 2p
