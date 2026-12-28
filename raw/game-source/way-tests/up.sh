#!/bin/bash
# up.sh port place [mode]: opens one page and waits for it
pkill -9 -f "hold.js $1 "; pkill -9 -f "remote-debugging-port=$1"; sleep 2; cd ~/w; Q="notitle&at=$2" nohup node hold.js $1 ${3:-small} > log$1 2>&1 & 
for i in $(seq 60); do sleep 3; grep -q "ready\|Error" ~/w/log$1 && break; done; cut -c1-300 ~/w/log$1
