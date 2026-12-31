#!/bin/bash
# look.sh <worktree> <folder for pictures> '<json>' : pictures, one team at a time (2 cores)
export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
exec flock /home/claude/work/look.lock timeout 540 node "$1/tools/district/look.mjs" "$1" /home/claude/work/three "$2" "$3" 2>&1 | grep -v 'GL Driver Message'
