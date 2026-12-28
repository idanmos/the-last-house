# rdy.sh port... : wait at most 50 s until each page has arrived
for q in $@; do timeout 50 bash -c "until node ev.js $q \"if(!document.getElementById('load').hidden||window.__arriving||!window.__regions)throw 1;return 'ready'\" 2>/dev/null | grep -q ready; do sleep 3; done && echo $q ready" & done; wait
