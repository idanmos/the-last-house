# The theatre alone, from its shape (theatre.mjs, gen.py) to the game's files:  sh theatre.sh <new work folder> <folder of the finished mesh: mesh.npz, see.npy> <folder of the parts: p_*.npz> <the game's baked folder> <fruit.py>
# Result: <work folder>/out/ (4 files of 40). Every piece of the site away from the theatre stays as it is, byte for byte. About 4 minutes. Needs meshoptimizer: npm i in the work folder, or a link to a node_modules.
set -e; H=$(cd "$(dirname "$0")/.."; pwd); W=$1; [ -d $W/node_modules ] || { echo "first: mkdir $W; cd $W; npm i meshoptimizer"; exit 1; }
cp $H/*.py $H/*.json $H/*.npy $H/theatre.mjs $H/theatre/* $W/; cp $H/tools/bake.py $H/tools/raw.py $H/tools/pack.mjs $H/tools/site.json $W/; echo '{"type":"module"}' > $W/package.json; cd $W
python3 gen.py theatre | tail -1; python3 local.py $2 $3
for v in 7 5 6; do (cd bake/$v; PYTHONPATH=../.. python3 ../../bake.py >bake.log; PYTHONPATH=../.. python3 ../../bake.py smooth >>bake.log); done; python3 prep.py; python3 split.py # the light of each version in its own scene; then the cuts on the borders of the pieces
cd local; cp ../site.json ../package.json ../pack.mjs .; ln -sfn ../node_modules node_modules; python3 ../raw.py; python3 -c "
import numpy as np,json; json.dump([f'{a}_{b}' for a,b in np.load('cells.npy')],open('only.json','w'))"
ONLY=only.json node --max-old-space-size=6000 pack.mjs 0/1; cd ..; python3 splice.py $4 out; sh fruit_new.sh out $5; python3 same.py $4 out; echo THEATRE DONE
