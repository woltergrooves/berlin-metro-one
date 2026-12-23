#!/bin/bash
# live.sh <word that is only in the new version> : what does the main link serve
U=https://berlin-metro-one.vercel.app; cd /home/claude/berlin-metro-one
L=$(grep -oE 'js/main-[^"]+\.js' dist/index.html | head -1); R=$(curl -s "$U/?$(date +%s)" | grep -oE 'js/main-[^"]+\.js' | head -1); echo "local $L live $R"
f=$(grep -rlE "$1" dist/js | head -1); echo "$f"; curl -s "$U/${f#dist/}" | grep -cE "$1"
