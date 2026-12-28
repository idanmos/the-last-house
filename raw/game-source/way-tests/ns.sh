cd ~/w # ns.sh new|old port "place:id,id place:id"
for q in $3; do pl=${q%%:*}; ([ $1 = new ] && ./up.sh $2 $pl || ./upold.sh $2 $pl) >/dev/null; sleep 15; ./go.sh $2 "$(cat /mnt/project-files/north/tools/auto.js)" >/dev/null
for id in $(echo ${q##*:} | tr , ' '); do ./go.sh $2 "__auto('$id')" >/dev/null; for i in $(seq 90); do sleep 4; ./go.sh $2 "!window.__arun" | grep -q true && break; done; echo "== $id $(./go.sh $2 "__alog.filter(q=>/DONE|LEFT|INVALID|ERR/.test(q)).concat(__alog.length,__alog.slice(-1)).join(' ; ')")"; ./go.sh $2 "window.__arun=null;1" >/dev/null; done; done; echo ALL
