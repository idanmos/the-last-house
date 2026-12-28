# vil.sh out lat lon id  -> four views of a village
cd $(dirname $0); O=$1; A="800|480|0|10"; K="__villageKit['$4']"
Y(){ echo "(async()=>{const k=$K,c=k.comps.filter(q=>q.i%4==$1)[0]??k.comps[0],U=$2,W=$3;p.x=c.x+U*Math.cos(c.r)+W*Math.sin(c.r);p.z=c.z-U*Math.sin(c.r)+W*Math.cos(c.r);p.y=height(p.x,p.z);yaw=p.heading=Math.atan2(Math.sin(c.r),-Math.cos(c.r))+($4);pitch=-.1;distance=2.6;await new Promise(r=>setTimeout(r,3000));return 1})()"; }
timeout 200 node shots.js $O "0|$A||(async()=>{travelLand('x',$2,$3);await new Promise(r=>setTimeout(r,30000))})()" "a|$A||$(Y 0 -1.5 -2.5 .3)" "b|$A||$(Y 3 .8 -1.5 -.5)" "c|$A||$(Y 2 1 -8 0)" > $O.log 2>&1
python3 grid.py $O.jpg ${O}_0.jpg ${O}_a.jpg ${O}_b.jpg ${O}_c.jpg
