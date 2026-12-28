#!/bin/bash
# Lays out a working folder for one generator, from this repository alone:   bash raw/workshop.sh masada|caesarea|gamla|north|surroundings <new folder>
# The scripts expect their files and tools side by side; this copies them there, so that the repository itself stays clean.
# Needs: node, curl, and   pip install numpy scipy shapely trimesh embreex contourpy rasterio matplotlib pillow
set -e; [ -n "$2" ] || { sed -n 2,4p "$0"; exit 1; }
R=$(cd "$(dirname "$0")"; pwd); G=$R/../game; mkdir -p "$2"; W=$(cd "$2"; pwd); T=$R/game-source/baked-sites
dem() { mkdir -p $W/dem; n=Copernicus_DSM_COG_10_N32_00_E035_00_DEM; curl -sSf -o $W/dem/n32e035.tif https://copernicus-dem-30m.s3.amazonaws.com/$n/$n.tif; }
npmi() { mkdir -p $W/nm; (cd $W/nm; npm i --silent --no-audit --no-fund meshoptimizer); }
case $1 in
masada) cp -r $T/. $R/masada/build/. $W; (cd $W; npm i --silent --no-audit --no-fund meshoptimizer)
  echo "cd $W; python3 gen.py && WALK=1 bash all.sh        -> out/baked/masada*.txt" ;;
caesarea) mkdir -p $W/v2 $W/build; cp -r $T/. $R/caesarea/build/tools/. $W/v2; cp -r $R/caesarea/build/. $W/build; cp $G/street/m[123].txt $W/build; (cd $W/v2; npm i --silent --no-audit --no-fund meshoptimizer)
  echo "cd $W/build; bash build.sh        -> ../v2/out/baked/caesarea*.txt" ;;
gamla) mkdir -p $W/g; cp -r $R/gamla/build/. $W/g; unxz -kf $W/g/light.pkl.xz; mkdir -p $W/g/raw; dem; npmi
  echo "cd $W/g; python3 gen.py; python3 models.py; python3 bake.py; python3 pack.py        -> gamla.txt" ;;
north) mkdir -p $W/build $W/yod $W/mag $W/st; cp $R/north/tools/*.py $W/build; mkdir -p $W/st/yodfat/raw $W/st/magdala/raw; ln -sfn $(cd $G/land; pwd) $W/build/out; cp $R/north/tools/yodfat/* $W/yod; cp $R/north/tools/magdala/* $W/mag; cp -r $R/north/towns/. $W/st; npmi
  echo "cd $W/st; python3 models.py; t=yodfat; python3 \$t.py; python3 bake.py \$t full; python3 pack.py \$t        -> \$t/\$t.txt   (t=magdala for Magdala)" ;;
surroundings) for d in game-source/town-kit city-sources/town-kit city-sources/batch3/town-kit jerusalem-surroundings; do cp -r $R/$d/. $W; done; (cd $W; npm i --silent --no-audit --no-fund meshoptimizer)
  echo "cd $W; bash run.sh mtj        -> out/mtj.txt   (look at it: python3 town.py look mtj, then view.py)" ;;
*) echo "no such place: $1"; exit 1 ;;
esac
