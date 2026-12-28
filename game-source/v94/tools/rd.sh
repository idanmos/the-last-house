# rd.sh out phone roadid frac [hour]
cd $(dirname $0); S="800|480|0"; [ "$2" = 1 ] && S="390|700|1"
Y(){ echo "(async()=>{for(let i=0;i<60&&!window.__regions;i++)await new Promise(r=>setTimeout(r,500));const G=__regions.sites.roads.find(r=>r.id==='$1').game,i=Math.round(G.length*$2);if($3){travelLand('x',31.7781+(G[i][0]-6)/111000,35.2354+(G[i][2]-25)/94370);await new Promise(r=>setTimeout(r,24000))}p.x=G[i][0];p.z=G[i][2];p.y=height(p.x,p.z);yaw=p.heading=Math.atan2(G[i+3][0]-p.x,-(G[i+3][2]-p.z));pitch=$4;distance=$5;await new Promise(r=>setTimeout(r,9000));return [__builtSites.size,crowd.length,__throng.agents.length].join()})()"; }
timeout 118 node shots.js $1 "a|$S|${5:-10}||$(Y $3 $4 1 -.12 4)" "b|$S|${5:-10}||$(Y $3 $4 0 -.35 14)"
python3 grid.py $1.jpg $1_a.jpg $1_b.jpg
