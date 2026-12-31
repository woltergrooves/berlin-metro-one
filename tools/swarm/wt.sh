#!/bin/bash
# wt.sh <name> : a working copy of the collecting branch (default zwerm5) on branch zwerm-<name>, with packages and city tiles linked
R=/home/claude/berlin-metro-one; D=/home/claude/work/wt/$1
[ -d $D ] || git -C $R worktree add -q -b zwerm-$1 $D ${2:-zwerm5}
ln -sfn $R/node_modules $D/node_modules; for t in t2 f2 m; do [ -e $D/public/assets/city/$t ] || ln -s $R/public/assets/city/$t $D/public/assets/city/$t; done; echo $D
