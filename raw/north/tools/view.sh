#!/bin/bash
# view.sh port name kitpoint yaw pitch [distance]   or  name @n,e : one picture of Yodfat
J=$(cat <<X
(()=>{const k=(window.__villageKit||{}).${SITE:-yodfat}||{},q='$3'[0]=='@'?'$3'.slice(1).split(',').map(Number).map((v,i)=>v+${ORG:-[117018.86,4007.47]}[i]):k['$3'];if(!q)return Object.keys(k);p.x=q[0];p.z=q[1];p.y=q[2]??height(q[0],q[1],1e4);yaw=$4;pitch=$5;${6:+distance=$6;}return [p.y,height(p.x,p.z,p.y)]})()
X
)
D=$(dirname $0); $D/go.sh $1 "$J"; sleep ${W:-4}; $D/go.sh $1 @/tmp/$2.png
