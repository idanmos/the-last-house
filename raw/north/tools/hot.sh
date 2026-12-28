#!/bin/bash
# hot.sh port id file : swaps in a new copy of a site's script without loading the game again
cp $3 /tmp/dist2/$2.js; cd $(dirname $0); ./go.sh $1 "(async()=>{const P=window.__landPatches,i=P.findIndex(q=>q.id==='$2');if(i>=0)P.splice(i,1);await new Promise((ok,no)=>{const e=document.createElement('script');e.src='$2.js?'+Date.now();e.onload=ok;e.onerror=no;document.head.append(e)});__siteRebuild('$2');for(let i=0;i<60&&!__builtSites.has('$2');i++)await new Promise(r=>setTimeout(r,500));return __builtSites.has('$2')})()"
