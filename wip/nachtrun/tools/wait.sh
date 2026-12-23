#!/bin/bash
# wait.sh id id id : up to 9.5 minutes, prints what each branch has
for t in $(seq 1 19); do sleep 30; done
for i in "$@"; do echo "$i: $(git -C /home/claude/work/wt/$i log --oneline fase-1..HEAD | wc -l) commits, last: $(git -C /home/claude/work/wt/$i log -1 --format='%ar %s') · $(du -sk /home/claude/work/wt/$i/src/districts/$i | cut -f1) KB"; done; date +%H:%M; free -m | sed -n 2p
