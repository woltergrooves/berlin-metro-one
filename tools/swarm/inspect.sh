#!/bin/bash
# inspect.sh <repo> <folder> <streets...> : the fixed views of every street, three pictures a time (memory)
R=$1; O=$2; shift 2; for s in "$@"; do node $R/tools/district/street/views.mjs $s > /tmp/views.json; for k in 0 3 6; do V=$(python3 -c "import json;print(json.dumps(json.load(open('/tmp/views.json'))[$k:$k+3]))"); [ "$V" = "[]" ] || /home/claude/work/look.sh $R $O "$V" | grep "ERROR"; done; echo "$s done"; done
