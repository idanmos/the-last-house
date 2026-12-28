# tour.sh port id... : one place after another, results in res/<id>.txt, pictures res/<id>-a.png (arrival) -b (at sea) -c (landed)
port=$1; shift; mkdir -p res; export P=${P:-8769}
for id in $@; do node srv.js $port sail-$id ${W:-960} ${H:-600} > srv$port.log 2>&1 & s=$!
 for i in $(seq 90); do grep -q READY srv$port.log && break; sleep 2; done; sleep 3
 { timeout 30 node ev.js $port a1.js res/$id-a.png; timeout 90 node ev.js $port voy.js res/$id-b.png $id; timeout 90 node ev.js $port back.js res/$id-c.png $id; timeout 60 node ev.js $port walk.js; grep -v READY srv$port.log | head -5; } > res/$id.txt 2>&1
 kill $s; pkill -f "remote-debugging-port=$port"; sleep 1; done; echo done > res/$port.done
