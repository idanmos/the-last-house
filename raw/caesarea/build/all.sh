P=${*:-land harbour temple palace circus theatre synagogue agora store city0 city1 city2 city3 walls aqueduct greens}
echo $P | tr ' ' '\n' | xargs -P4 -I{} sh -c 'timeout 900 python3 gen.py {} > log_{}.txt 2>&1 || echo FAIL {}'
for p in $P; do echo "== $p"; tail -3 log_$p.txt | cut -c1-300; done
