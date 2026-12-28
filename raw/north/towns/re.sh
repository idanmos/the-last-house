#!/bin/bash
# re.sh town port : build with flat light and swap into the running page
cd "$(dirname "$0")"; python3 $1.py > /tmp/$1.log 2>&1 && python3 bake.py $1 ${3:-flat} > /tmp/$1.b 2>&1 && python3 pack.py $1 $([ "${3:-flat}" = flat ] && echo light_flat.pkl) > /tmp/$1.p 2>&1; tail -1 /tmp/$1.p; cp $1/$1.txt files/; cp $1/$1.txt /tmp/dist10/
../go.sh $2 "new Promise(r=>{window.__$1.stop();const e=document.createElement('script');e.src='$1.js?h='+Date.now();e.onload=()=>r('swapped');document.head.append(e)})"
