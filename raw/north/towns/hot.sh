#!/bin/bash
# hot.sh port town : swap the town's script in a running page for the newest one
python3 /home/user/w/st/mkjs.py $2; /home/user/w/go.sh $1 "new Promise(r=>{window.__$2.stop();const e=document.createElement('script');e.src='$2.js?h='+Date.now();e.onload=()=>r('swapped');document.head.append(e)})"
