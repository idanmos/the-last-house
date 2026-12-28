#!/bin/bash
# g.sh name w h gearJSON poseJS cam rot extra
enc(){ python3 -c "import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))" "$1"; }
echo "$1|$2|$3|p=$(enc "[[0,1,0,1,0,'hero',1]]")&w=$(enc "$4")&pose=$(enc "$5")&cam=${6:-0,1.1,-4.4,0,.95,0}&rot=${7:-0.5}&${8}"
