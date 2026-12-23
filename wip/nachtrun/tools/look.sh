#!/bin/bash
# look.sh <repo> <folder> '<json>' : pictures. Three browsers for the team; the second and third only when there is memory to spare.
R="env NODE_PATH=/opt/npm-tools/node_modules PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers"
T="$1/tools/district/look.mjs"
if [ "$1" = /home/claude/berlin-metro-one ]; then exec 9>/tmp/lookmain.lock; flock 9; touch /tmp/main.want; trap 'rm -f /tmp/main.want' EXIT; exec 8>/tmp/look3.lock; flock -w 240 8; for i in $(seq 60); do [ $(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo) -ge 2700 ] && break; sleep 3; done; timeout 420 $R node "$T" "$1" /home/claude/work/three "$2" "$3" 9>&- 8>&-; exit $?; fi   # the main chat has a browser of its own
while :; do [ -n "$(find /tmp/main.want -mmin -9 2>/dev/null)" ] && { sleep 2; continue; }   # the main chat goes first
for s in look look2 look3; do
  if [ $s != look ]; then f=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo); [ "$f" -lt $([ $s = look3 ] && echo 3300 || echo 2500) ] && continue; fi
  exec 9>/tmp/$s.lock; if flock -n 9; then timeout 420 nice -n 8 $R node "$T" "$1" /home/claude/work/three "$2" "$3" 9>&-; c=$?; exit $c; fi; done; sleep 1.$((RANDOM % 9)); done
