set -e; python3 gen.py $1; python3 bake.py | grep -E "against|done"; python3 raw.py; bash pack.sh; shift; node shot.js "$@"
