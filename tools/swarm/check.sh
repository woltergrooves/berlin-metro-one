#!/bin/bash
# check.sh <repo> <streets...> : everything before a push
mkdir -p /tmp/chk; cd $1; shift; F=0; run(){ local t=$SECONDS; if timeout 900 "$@" >/tmp/chk.log 2>&1; then echo "ok   $((SECONDS-t))s $*"; else echo "FAIL $*"; tail -${T:-12} /tmp/chk.log; F=1; fi; }
node tools/district/manifest.mjs | tail -1
run npx eslint -c tools/lint.config.mjs src
for c in economy/check owner/check owner/friends owner/names memory/check regie/check life/check life/me life/homes life/cars life/high life/ui life/when life/nights life/bank life/guard life/firms life/heist life/been life/bvg life/bar life/town38 life/kiez life/career life/music life/football life/trade life/stories life/house life/lives life/acts street/ring street/decks street/entry books/check city/things street/own street/peace; do [ -f tools/$c.mjs ] && run node tools/$c.mjs; done
for s in "$@"; do run node tools/district/scenes.mjs $s; grep -iv '^$' /tmp/chk.log | tail -3; run node tools/district/doors.mjs $PWD /home/claude/work/three $s; tail -2 /tmp/chk.log; done
run node tools/life/coup.mjs 6; run node tools/district/lost.mjs; tail -5 /tmp/chk.log
run npx vite build; tail -2 /tmp/chk.log; exit $F
