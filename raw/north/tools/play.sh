#!/bin/bash
# play.sh port id secs : swaps in the current north.js and plays one mission by itself
cd "$(dirname "$0")/.."; ./go.sh $1 "(async()=>{const L=__storyList;for(let i=L.length;i--;)if(L[i].group==='north')L.splice(i,1);await new Promise((ok,no)=>{const e=document.createElement('script');e.src='north.js?'+Date.now();e.onload=ok;e.onerror=no;document.head.append(e)});return L.length})()"
./go.sh $1 "$(cat auto.js)" >/dev/null; ./go.sh $1 "__auto('$2')"; for i in $(seq $(($3/4))); do sleep 4; ./go.sh $1 "!window.__arun" | grep -q true && break; done; ./go.sh $1 "__alog.join('\n')" | sed 's/\\n/\n/g;s/\\"/"/g'; grep -v "^    at\|ready" log$1 | sort | uniq -c | sort -rn | head -5 | cut -c1-300
