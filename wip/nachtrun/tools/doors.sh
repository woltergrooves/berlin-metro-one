#!/bin/bash
# doors.sh <repo> <id> : presses all buttons, any free browser
D=/home/claude/berlin-metro-one/tools/district/doors.mjs; export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers V=${V:-1}
if [ "$1" = /home/claude/berlin-metro-one ]; then exec 9>/tmp/lookmain.lock; flock 9; touch /tmp/main.want; trap 'rm -f /tmp/main.want' EXIT; exec 8>/tmp/look3.lock; flock -w 240 8; for i in $(seq 60); do [ $(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo) -ge 2700 ] && break; sleep 3; done; timeout 400 node $D "$1" /home/claude/work/three "$2" 9>&-; exit $?; fi
while :; do [ -n "$(find /tmp/main.want -mmin -9 2>/dev/null)" ] && { sleep 2; continue; }   # the main chat goes first
for s in look3 look2 look; do
  if [ $s != look ]; then f=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo); [ "$f" -lt $([ $s = look3 ] && echo 3300 || echo 2500) ] && continue; fi
  exec 9>/tmp/$s.lock; if flock -n 9; then PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers V=${V:-1} timeout 400 nice -n 8 node /home/claude/berlin-metro-one/tools/district/doors.mjs "$1" /home/claude/work/three "$2" 9>&-; exit $?; fi; done; sleep 1.$((RANDOM % 9)); done
