# mesh + light -> data files -> test copy of the game in a new folder:  sh finish.sh g7   (SKIP=1: raw/ is up to date)
S=/tmp/claude-0/-home-user/5900d9f8-3c7e-513e-beab-6ac3600a81bb/scratchpad; cd $S/v2; [ -n "$SKIP" ] || python3 raw.py || exit 1
for q in 0 2; do for i in $q $((q+1)); do (node --max-old-space-size=6000 pack.mjs $i/4 || echo a part is missing) & done; wait; done
python3 join.py > join.log; awk '/KB/{s+=$2} END{print s/1024,"MB"}' join.log; cd ../build; python3 mkjs.py
G=/mnt/project-files/game; mkdir -p $S/$1; cd $S/$1; cp -r $G/src $G/files.json $G/store.json $G/build.mjs .; cp -r $S/assets_base assets; cp $S/v2/out/baked/caesarea* $S/build/caesarea.js assets/baked/; cp $S/baked.js src/engine/sites/baked.js; node build.mjs dist --all-files | tail -2
sed -i 's/LIMIT = 90000, LEAP = 120/LIMIT = 9000, LEAP = 1e9/' dist/street.js   # test copy: no curtain at each jump
echo FINISHED
