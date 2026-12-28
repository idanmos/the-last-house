set -e; python3 gen.py > gen.log; python3 bake.py mesh.npz 228 36 11.5 $1; python3 raw.py; bash pack.sh; echo PARTDONE
