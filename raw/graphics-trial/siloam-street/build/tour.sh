# name:s:yaw:pitch
P=()
for q in "$@"; do IFS=: read n s y p u <<< "$q"; P+=("$n|760|560|at=market|const s=$s;G.hero.z=-s;const b=G.bend(s);G.hero.x=b+(${u:-0});G.hero.hy=G.hero.y=G.floorAt(s);G.hero.yaw=G.look.yaw=$y;G.look.pitch=$p;G.walk.forEach(w=>w.out=true)|14"); done
timeout 280 node app.js "${P[@]}"
