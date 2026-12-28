#!/bin/bash
# apply.sh <game tree> : puts Yodfat and Magdala into a tree (engine of Gamla's thread, its corrections, the chapter's hooks, data)
set -e; H=$(dirname $(readlink -f $0)); T=$1; W=${W:-/mnt/project-files/gamla/wip}
[ -f $T/src/engine/sites/stone-town-page.js ] || { cp $W/stone-town-*.js $T/src/engine/sites/; cp $W/gamla.js $T/src/engine/sites/; python3 $W/hooks.py $T; }
python3 $H/engine.py $T; python3 $H/hook.py $T; cp $H/files/{yodfat,magdala}.js $T/src/engine/sites/; cp $H/files/{yodfat,magdala}.txt $T/assets/
