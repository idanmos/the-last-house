#!/bin/bash
# start.sh port mode lat lon site : a fresh browser of ours on that port, taken to a place
cd $(dirname $0); pkill -9 -f "hold.js $1"; pkill -f "remote-debugging-port=$1"; sleep 2; rm -f log$1; nohup node hold.js $1 $2 > log$1 2>&1 &
cd $(dirname $0); sleep 5; for i in $(seq 30); do grep -q "ready\|Error" log$1 && break; sleep 2; done
./go.sh $1 "(()=>{chooseTime(600);travelLand('m',$3,$4);return 1})()"; for i in $(seq 12); do ./go.sh $1 "!!window.__builtSites&&__builtSites.has('$5')" | grep -q true && break; sleep 2; done; tail -2 log$1 | cut -c1-200
