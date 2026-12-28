# Caesarea closed also from the air: writes the middle and the far version of the whole site anew, the finest stays byte for byte.
#   bash air.sh <new work folder> <finished site: mesh.npz light.npz see.npy> <parts: p_*.npz mesh2.npz> <work folder of theatre.sh> <the game's baked folder> <near lines before fruit.py: baked folder>
# Result: <work folder>/tight/ (caesarea.txt and the nine caesarea_m*.txt). About 12 minutes, 12 GB of memory. Needs: pip install zopfli embreex scipy; meshoptimizer beside theatre.sh.
set -e -o pipefail; H=$(cd "$(dirname "$0")/.."; pwd); R=$(cd "$H/../.."; pwd); T=$R/game-source/baked-sites; mkdir -p $1/pave; W=$(cd $1; pwd); V=$2; P=$3; TH=$4; B=$5; OLD=$6
cp $H/*.py $H/*.json $H/*.npy $P/m[123].txt $H/air/pave.py $W/pave/; cd $W/pave; for p in harbour temple palace agora synagogue; do python3 pave.py $p | tail -1; done; rm -f p_*
cd $W; cp $H/kit.py $H/air/air.py $H/tools/site.json $T/{pack.mjs,raw.py,put.py,tight.py} .; echo '{"type":"module"}' > package.json; ln -sfn $TH/node_modules node_modules
python3 air.py $V $P $TH $W/pave $B/caesarea.txt; python3 raw.py; for i in 0 1 2; do KEEP=$B/caesarea.txt node --max-old-space-size=6000 pack.mjs $i/3 & done; wait
python3 put.py $B all; bash $H/air/fruit.sh all $OLD $TH/fr_in/baked $R/city-sources/batch3/town-kit/fruit.py tight; python3 tight.py tight caesarea caesarea_m{0..8}; echo AIR DONE
# Then look for holes: ln -s <baked>/caesarea_n*.txt tight/; python3 holes.py tight caesarea; python3 top.py tight caesarea
