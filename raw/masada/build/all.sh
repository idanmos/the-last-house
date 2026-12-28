#!/bin/bash
# everything after gen.py; WALK=1 also makes the walking grid again
cd "$(dirname "$0")"; rm -f done.log; python3 bake.py > bake.log 2>&1; [ "$WALK" = 1 ] && python3 walk.py > walk.log 2>&1; python3 extra2.py > extra2.log 2>&1; python3 raw.py > raw.log 2>&1; for i in 0 1 2 3; do node pack.mjs $i/4 > pack$i.log 2>&1 & done; wait; python3 join.py > join.log 2>&1; date > done.log
