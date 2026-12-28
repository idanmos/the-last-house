# run.sh [sets]: everything, or only the named sets, such as  bash run.sh m
set -e
python3 all.py "$@"; for k in 0 1 2 3; do python3 bake4.py $k | tail -1; done; python3 raw4.py; node pack4.mjs
