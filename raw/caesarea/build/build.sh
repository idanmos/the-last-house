#!/bin/bash
# Everything from the generator to the data files, in a folder made by raw/workshop.sh:   bash build.sh        (FAST=1 stops before the light, which is the long part)
set -eo pipefail; cd "$(dirname "$0")"
export PYTHONWARNINGS=ignore; bash all.sh > all.log 2>&1; if grep FAIL all.log; then exit 1; fi; python3 join.py | tail -1 | cut -c1-200; mv mesh2.npz ../v2/mesh0.npz
(cd ../v2; python3 walk.py; python3 see.py) | tail -2; python3 extra2.py | tail -1; python3 tours.py | tail -1; python3 route.py | tail -1; [ -z "$FAST" ] || exit 0
cd ../v2; python3 -u bake.py > bake.log; python3 -u bake.py smooth >> bake.log; python3 raw.py | tail -1
for q in 0 2; do for i in $q $((q+1)); do node --max-old-space-size=6000 pack.mjs $i/4 > pack$i.log & done; wait; done
python3 join.py | tail -3; cd ../build; python3 mkjs.py; ls -la ../v2/out/baked
