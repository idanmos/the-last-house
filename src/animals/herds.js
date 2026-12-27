// Pack animals led by travellers and tied by merchants' stalls.
const beasts=[];
function addBeast(leader,kind,k){const b={leader,beast:kind,x:leader.x,z:leader.z,y:leader.y,heading:leader.angle||0,phase:0,gait:0,pace:0,load:k%3,coat:[0x75655a,0x64564b,0x84715f,0x56493f][k%4],idle:true,grade:0,bank:0,turn:0};beasts.push(b);return b}
function stockBeasts(){
 if(beasts.length)return;let k=0;
 // the camels and their caravans live in caravan.js
 for(const n of crowd){
  if(!n.nabatean&&!n.beggar&&(n.kind==='traveler'&&n.id%2===0||n.kind==='merchant'&&!n.role&&n.id%4===0||n.kind==='pilgrim'&&n.id%11===0)){const b=addBeast(n,n.id%7===3?'mule':'donkey',k++);b.lead=true;n.hasBeast=b}
 }
}
__way.movers('beasts',add=>{for(const b of beasts)if(abs(b.x-p.x)<110&&abs(b.z-p.z)<110)add(b,.33,[-.45,.45],b.heading)});
function beastsStep(dt){
 for(const b of beasts){
  const L=b.leader;let back=b.beast==='camel'?(L.kind==='camel'?3.4:2.8):L.kind==='merchant'?1.6:2.3,side=L.kind==='merchant'?(b.beast==='camel'?2.2:1.1):.35;
  if(b.lead){back=.55*(b.beast==='mule'?1.15:1);side=.82} // led by the halter: the animal's head at the handler's right hand
  let tx=L.x-sin(L.angle)*back+cos(L.angle)*side,tz=L.z+cos(L.angle)*back+sin(L.angle)*side;
  if(b.lead&&!valid(tx,tz,b.y,.3)){tx=L.x-sin(L.angle)*1.5;tz=L.z+cos(L.angle)*1.5} // no room beside him: it falls in behind
  const dx=tx-b.x,dz=tz-b.z,d=hypot(dx,dz);
  b.pal=L;
  if(d>40&&hypot(b.x-p.x,b.z-p.z)>60){const q=__way.room(tx,tz,L.y,.4,8,b);if(q){[b.x,b.z,b.y]=q;b.way=null}}
  const go=!__mind.donkey(b,dt)?0:b.lead?(d>.04?min(d,dt*min(4,1.6+d*5)):0):d>.25?min(d,dt*clamp(d*1.4,0,1.9)):0,ox=b.x,oz=b.z;
  if(go>0){const w=__way.aim(b,tx,tz,.4),u=w[0]-b.x,v=w[1]-b.z,l=hypot(u,v)||1;__way.step(b,b.x+u/l*go,b.z+v/l*go,.38)}
  const moved=hypot(b.x-ox,b.z-oz);b.stuck=d>1.2&&moved<go*.3?(b.stuck||0)+dt:0;if(b.stuck>.5&&__way.lost(b,tx,tz,.4))b.stuck=0;
  const sp=moved/max(dt,1e-3);
  if(moved>1e-3){const want=atan2(b.x-ox,oz-b.z),dh=deltaTurn(b.heading,want);b.turn=dh;b.heading+=dh*min(1,dt*3)}
  b.phase+=moved*TAU/(b.beast==='camel'?2.6:1.55);b.gait=mix(b.gait,min(1,sp/1.1),min(1,dt*4));b.pace=sp;b.idle=sp<.08;
  if(b.turnTo&&b.idle)b.turn=mix(b.turn,clamp(deltaTurn(b.heading,atan2(b.turnTo[0]-b.x,b.z-b.turnTo[1])),-1.5,1.5),min(1,dt*3));else if(b.idle)b.turn*=1-min(1,dt*2);
 
  b.y=height(b.x,b.z,b.y)
 }
}
// Flocks: fat-tailed sheep (the Levantine Awassi type) and black goats, each
// flock following its shepherd and grazing when he stops.
const flock=[];
function addFlock(x,z,n){
 const s=addWalker(x,z,'local',[[x+14,z+9],[x-12,z-8]],0);if(!s)return;
 s.shepherd=true;s.pace=.55;
 for(let i=0;i<n;i++){const a=rand()*TAU,r=1.5+rand()*6;flock.push({leader:s,x:x+cos(a)*r,z:z+sin(a)*r,y:height(x,z),ox:cos(a)*r,oz:sin(a)*r,heading:rand()*TAU,phase:rand()*TAU,gait:0,goat:i%3===0,wait:rand()*4,id:i,s:range(.9,1.08)})}
 flock.push({leader:s,dog:true,x:x+3,z:z+3,y:height(x,z),ox:3,oz:3,heading:0,phase:0,gait:0,wait:0,id:(x*7|0)&7,s:1});
}
// Stray dogs of the city lanes, wandering round a home corner.
function placeStrays(){
 for(const [x,z] of [[-141,-243],[-55,-330],[-335,-120],[-505,-150],[-60,-800],[230,60],[-300,40]]){
  if(!valid(x,z,height(x,z),.4))continue;
  flock.push({leader:{x,z,angle:0,kind:'stray',id:2,home:[x,z]},dog:true,x,z,y:height(x,z),ox:0,oz:0,heading:0,phase:0,gait:0,wait:0,id:(x|0)&7,s:range(.9,1.05),roam:14})
 }
}
// Who is in the crowd: Pharisees with phylacteries, Essenes in white, Greek-speaking
// gentiles from the coast, Nabatean traders, and beggars at the gates.
function assignGroups(){
 for(const n of crowd){
  if(n.role||n.kind==='soldier'||n.kind==='priest'||n.id%3===1)continue;
  if(n.nabatean)n.group='nabatean';
  else if(n.id%13===0)n.group='pharisee';
  else if(n.id%97===0)n.group='essene';
  else if(n.id%29===0)n.group='greek';
 }
 if(townsfolk.caravaner)townsfolk.caravaner.group='nabatean';
 if(townsfolk.rome)townsfolk.rome.group='greek';
}
function placeBeggars(){
 for(const [x,z,f] of [[-58.5,-372,PI/2],[-51.5,-300,-PI/2],[-139,-250,0],[-61,-806,PI/2],[-336.5,-60,PI/2]]){
  for(let k=0;k<8;k++){const a=x+(k%3-1)*.8,b=z+(k>>1)*.7;const n=addWalker(a,b,'merchant',null,f);if(n){n.group='beggar';n.beggar=true;n.id=n.id*3;break}}
 }
}
// A toll collector at the eastern road, and bands of brigands (lestai) in the
// wilderness on the descent to Jericho (War 2.264-265; Luke 10:30).
function placeTolls(){
 for(const z of [182,188,194]){const x=roadEast(z)+3.2,n=addWalker(x,z,'merchant',null,-PI/2);if(n){n.group='publican';n.beggar=true;n.id=n.id*3;break}}
}
const banditCamps=[[31.8085,35.3535],[31.8325,35.4105]];let banditsOut=[];
function banditTick(){
 for(const [la,lo] of banditCamps){
  const [cx,cz]=landGame(la,lo),d=hypot(cx-p.x,cz-p.z),key=la+','+lo,have=banditsOut.filter(n=>n.camp===key);
  if(have.length&&d>1500){for(const n of have){const j=crowd.indexOf(n);if(j>=0)crowd.splice(j,1)}banditsOut=banditsOut.filter(n=>n.camp!==key);continue}
  if(have.length||d>600)continue;
  for(let k=0;k<30&&banditsOut.filter(n=>n.camp===key).length<4;k++){const a=rand()*TAU,r=3+rand()*12,x=cx+cos(a)*r,z=cz+sin(a)*r;
   const n=addWalker(x,z,'local',[[x+6,z+4],[x-5,z-3]],a);if(n){n.group='bandit';n.camp=key;n.id=n.id*3;banditsOut.push(n)}}
 }
}
function placeFlocks(){
 for(const [z0,off] of [[420,34],[700,-38],[980,42],[1240,-46],[1460,36]]){
  for(let k=0;k<12;k++){const z=z0+k*5,x=roadEast(z)+off+(k%3)*6;if(valid(x,z,height(x,z),.6)){addFlock(x,z,8+(z0%7));break}}
 }
}
// A flock grazes outside every Judean, Samaritan and Idumean village the player nears.
const villageFlocks=new Map();
function flockTick(){
 for(const s of landVillages()){
  if(!s.houses||s.people==='greek'||s.people==='roman')continue;
  const [cx,cz]=landGame(s.lat,s.lon),d=hypot(cx-p.x,cz-p.z),have=villageFlocks.get(s.id);
  if(have&&d>1600){for(let i=flock.length-1;i>=0;i--)if(flock[i].leader===have)flock.splice(i,1);const j=crowd.indexOf(have);if(j>=0)crowd.splice(j,1);villageFlocks.delete(s.id);continue}
  if(have||d>650||!(window.__builtSites&&window.__builtSites.has(s.id)))continue;
  const peopleHere=s.people;
  const R=14*Math.sqrt(min(s.houses,320))+30+45;
  for(let k=0;k<24;k++){const a=k*.83+s.lat*100,x=cx+cos(a)*R,z=cz+sin(a)*R;
   if(valid(x,z,height(x,z),.6)){const before=crowd.length;addFlock(x,z,10+(s.houses%9));if(crowd.length>before){const sh=crowd[crowd.length-1];sh.people=peopleHere;villageFlocks.set(s.id,sh)}break}}
 }
}
function animalCall(name,x,z,vol){
 const buf=audio?._sfx?.[name];if(!buf||muted||audio.state!=='running')return;
 const dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),g=vol*clamp(1-d/45,0,1)**2;if(g<.01)return;
 const src=audio.createBufferSource();src.buffer=buf;src.playbackRate.value=range(.88,1.12);
 const gain=audio.createGain();gain.gain.value=g;let out=gain;
 if(audio.createStereoPanner){const pan=audio.createStereoPanner();pan.pan.value=clamp((dx*cos(yaw)+dz*sin(yaw))/max(d,1),-1,1)*.8;gain.connect(pan);out=pan}
 src.connect(gain);out.connect(volume);src.start()
}
