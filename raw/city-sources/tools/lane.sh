# lane.sh port city... : opens each city, takes its views, closes it
cd ~/w; P=$1; shift; for c in "$@"; do
  Q="notitle&at=$c" setsid node hold.js $P ${MODE:-desk} > hold_$c.log 2>&1 & H=$!
  for i in $(seq 90); do grep -q ready hold_$c.log && break; sleep 4; done; sleep 4
  bash views.sh $P $c < views/$c > tri_$c.log 2>&1; kill -9 -- -$H; sleep 1; echo "$c done $(date +%T)"
done
