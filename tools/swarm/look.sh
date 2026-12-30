#!/bin/bash
# look.sh <worktree> <folder for pictures> '<json>' : pictures, one team at a time (2 cores)
exec flock /home/claude/work/look.lock timeout 540 node "$1/tools/district/look.mjs" "$1" /home/claude/work/three "$2" "$3" 2>&1 | grep -v 'GL Driver Message'
