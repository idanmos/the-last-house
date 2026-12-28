#!/bin/bash
# install.sh <game tree> : puts all city corrections on top of a tree, whatever else changed in it. Stops with an error where a place it edits has changed.
set -e
T=$(cd "$1" && pwd); D=$(cd "$(dirname "$0")" && pwd); W=$(mktemp -d); E=$T/src/engine/sites
grep -q mt8_k2 $E/city-plan.js && { echo "already installed"; exit 0; }
mkdir -p $W/w/orig; ln -s $T $W/g; cp $E/{city-plan.js,city-plans.json,city-grades.json} $T/assets/land/sites.json $W/w/orig/
cp $T/tools/city-grades.mjs $W/grades.bak 2>/dev/null || true
for f in apply.py mon_patch.py land.py; do sed "s#/root/w#$W/w#g; s#/root/g#$W/g#g" $D/tools/$f > $W/w/$f; done
cp $D/game/tools/city-{grades,heights}.mjs $T/tools/
(cd $T && patch -p1 --dry-run -s < $D/tools/site.patch && patch -p1 -s < $D/tools/site.patch)
python3 - $E <<'P'
import sys
E=sys.argv[1]
def sub(f,a,b):
    s=open(E+'/'+f).read(); assert s.count(a)==1,(f,a); open(E+'/'+f,'w').write(s.replace(a,b))
sub('town-kit.js',"set === 'm' &&","/^m(t|$)/.test(set) &&")
sub('baked.js',"vec3(0.88)); avSky = vTint.a","""vec3(0.88));
#ifdef USE_COLOR
  if (vColor.r < 0.25 && (LY < 3.5 || LY == 6.0 || LY == 10.0)) diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))); // limestone parts tinted dark stand for basalt: no yellow stones among them
#endif
  avSky = vTint.a""")
P
(cd $W/w && HOME=$W python3 apply.py >/dev/null && HOME=$W python3 mon_patch.py >/dev/null)
cp $D/game/town/mt*.txt $T/assets/town/
(cd $T && node tools/city-grades.mjs $D/tools/heights >/dev/null)
rm -rf $W; echo installed
