cd "$(dirname "$0")"; python3 raw.py; rm -rf w; for i in 0 1 2 3; do node pack.mjs $i/4 >/dev/null & done; wait
node join.mjs
