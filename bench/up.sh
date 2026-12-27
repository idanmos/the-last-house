#!/bin/bash
# up.sh port hash [env...]: keeps the game up on the bench (srv.js) and waits until it is ready. Then: ./run.sh port 'javascript', where B is the bench. Stop it with: kill $(cat out/srv<port>.pid)
cd "$(dirname "$0")"; mkdir -p out; (env "${@:3}" node --max-old-space-size=8000 srv.js $1 "$2" > out/srv$1.log 2>&1 & echo $! > out/srv$1.pid); for i in $(seq 1 100); do grep -q listening out/srv$1.log && break; sleep 1; done; tail -n 2 out/srv$1.log
