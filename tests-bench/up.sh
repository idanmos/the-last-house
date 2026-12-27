#!/bin/bash
# up.sh port hash [env...]: starts a server and waits for it
cd /root/lh/h; pkill -f "srv.js $1 "; sleep .3; (env "${@:3}" node --max-old-space-size=8000 srv.js $1 "$2" > srv$1.log 2>&1 &); for i in $(seq 1 100); do grep -q listening srv$1.log && break; sleep 1; done; tail -n 2 srv$1.log
