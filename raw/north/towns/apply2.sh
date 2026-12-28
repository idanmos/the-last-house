#!/bin/bash
# apply2.sh <game tree of v118> : one closed boat for the whole game, and no tree without ground under it. Running it twice does no harm
set -e; H=$(dirname $(readlink -f $0)); T=$(readlink -f $1); cd $H; mkdir -p $T/src/shared; cp shared/*.js $T/src/shared/; python3 boats.py $T; cp files/magdala.txt $T/assets/
