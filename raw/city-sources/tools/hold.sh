#!/bin/bash
# hold.sh port id
cd ~/w; Q="notitle&at=$2" nohup node hold.js $1 desk > hold_$1.log 2>&1 &
