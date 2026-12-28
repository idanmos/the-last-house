# rebase.sh: a fresh ~/g from the shared tree with every correction put on top
set -e
S=/mnt/project-files/game; G=~/g; K=~/keep
for f in city-plan.js city-plans.json; do cmp $S/src/engine/sites/$f ~/w/orig/$f; done; cmp $S/assets/land/sites.json ~/w/orig/sites.json
rm -rf $G/src $G/tools $G/tests; cp -a $S/src $S/tools $S/tests $G/; cp -au $S/assets $G/; cp $S/{build.mjs,files.json,store.json,README.md} $G/
cp $K/site.js $G/src/engine/sites/; cp $K/city-grades.mjs $K/city-heights.mjs $G/tools/; cp $K/town/* $G/assets/town/
python3 - <<'P'
f='/root/g/src/engine/sites/town-kit.js'; s=open(f).read(); a="set === 'm' &&"; assert s.count(a)==1; open(f,'w').write(s.replace(a,"/^m(t|$)/.test(set) &&"))
f='/root/g/src/engine/sites/baked.js'; s=open(f).read(); a="vec3(0.88)); avSky = vTint.a"; assert s.count(a)==1
open(f,'w').write(s.replace(a,"vec3(0.88));\n#ifdef USE_COLOR\n  if (vColor.r < 0.25 && (LY < 3.5 || LY == 6.0 || LY == 10.0)) diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))); // limestone parts tinted dark stand for basalt: no yellow stones among them\n#endif\n  avSky = vTint.a"))
P
cd ~/w; python3 apply.py | tail -1; python3 mon_patch.py | tail -1; cd $G; node tools/city-grades.mjs ~/w/h | tail -1
