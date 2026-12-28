for n in hen cock chick; do python3 build.py $n 2>&1 | grep -v Warn | tail -3 & done; wait
