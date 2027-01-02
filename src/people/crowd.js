// people.js
'use strict';
let persona='pilgrim',sealWon=false;
// What people wear, by sex, standing and people. Most wool and linen was left undyed; colour was mostly on women and in the narrow
// stripes of the tunic. Reds are madder; scarlet and purple cost a fortune. Sources: "period colours" doc (Taylor, Koren, Diocletian's edict).
// The shares are estimates: no source counts them.
const npcCloth=[0xe4d6b8,0xd8c4a0,0xc9b492,0xb6997a,0x9c8266,0xa06c5a,0x66757c,0xb39a6c];
const WOOL=[0xe4d6b8,0xe4cca2,0xd8c4a0,0xcdb894,0xc2ab88,0xb6997a,0x9c8266,0x7f6a54],
 MENDYE=[0xa06c5a,0x66757c,0x787c66,0xb39a6c,0x947060],WOMENDYE=[0xc4a872,0x868d70,0x6c808a,0xb88678,0xa06c5a,0xccb482,0x788a83],
 STRIPE=[0x74382e,0x74382e,0x5a4232,0x5a4232,0x36455a,0x37332f],PURPLE=0x4a2c40;
function npcDress(n){
 const g=n.group||'',app=n.appearance??n.id,key=g+n.kind+(n.color===ivory);
 if(n._wear&&n._wear.key===key)return n._wear;
 const r=k=>{const v=sin(app*12.9898+k*78.233)*43758.5453;return v-floor(v)},of=(a,k)=>a[floor(r(k)*a.length)];
 const priest=n.color===ivory,female=!priest&&!n.kid&&(!g||g==='villager')&&app%3===1;
 let tunic=of(WOOL,1),mantle=of(WOOL,2),stripe=r(3)<.65?of(STRIPE,4):0;
 if(priest){tunic=0xfff8e7;mantle=0xf7eed8;stripe=0}
 else if(n.kind==='soldier'){tunic=r(1)<.2?0x98604e:of([0xe0d2b4,0xd6c6a4,0xc8b594],2);stripe=0}
 else if(g==='pharisee'){tunic=0xe6d9bf;mantle=0xf1e9d4;stripe=0x36455a}
 else if(g==='essene'){tunic=0xf6f2e8;mantle=0xf8f5ee;stripe=0}
 else if(g==='greek'){tunic=of([0x986252,0x54697a,0xd8c8a0,0x767c60],1);mantle=of([0xe8dcc0,0x8c5c4e,0x52626e,0xcbb38a],2);stripe=r(3)<.4?PURPLE:0}
 else if(g==='nabatean'){tunic=of([0x9c6250,0x6c7560,0xc8b48c,0x8a7054],1);mantle=of([0x6c7560,0x8c594a,0x6e5a4a,0x4a3e36],2)}
 else if(g==='bandit'){tunic=0x4a3c30;mantle=0x2e2620;stripe=0}
 else if(g==='changer'){tunic=0xe6d8ba;mantle=0x6a5a48;stripe=PURPLE}
 else if(g==='publican'){tunic=0xf0e6d0;mantle=0x4a5a68;stripe=PURPLE}
 else if(g==='beggar'){tunic=0x6e5e4c;mantle=0x4e4436;stripe=0}
 else if(n.kid){if(r(5)<.2)tunic=of(WOMENDYE,1)}
 else if(r(5)<.04&&!female&&n.kind!=='traveler'&&g!=='villager'){tunic=0xf2ead8;mantle=of([0x4a5a68,0xf4ecda,0x8a5648],2);stripe=PURPLE} // a rich man: bleached white and purple stripes
 else if(female){if(r(6)<.42)tunic=of(WOMENDYE,1);if(r(7)<.16)mantle=of(WOMENDYE,8)}
 else if(r(6)<.13)tunic=of(MENDYE,1);else if(r(6)<.25)mantle=of(MENDYE,8);
 return n._wear={key,tunic,mantle,stripe}
}
const crowd=[];
let conversationalist=null;
const deltaTurn=(a,b)=>{let d=b-a;if(d>PI||d<-PI){d%=TAU;if(d>PI)d-=TAU;else if(d<-PI)d+=TAU}return d}; // the same turn, wrapped by arithmetic, not by three trig calls a person a step
function available(x,z,y){let b=height(x,z,y);return abs(b-y)<.51&&valid(x,z,b,.35)}
function sight(x,z,y,u,v){
 let n=ceil(hypot(u-x,v-z)/.42);
 for(let i=1;i<=n;i++){
  let a=mix(x,u,i/n),b=mix(z,v,i/n);
  if(!available(a,b,y))return false;
  y=height(a,b,y)
 }return true
}
function addWalker(x,z,kind='pilgrim',path=null,face=0,level=0){
 let y=height(x,z,level);
 if(!valid(x,z,y,.44)||crowd.some(n=>hypot(x-n.x,z-n.z)<.91))return;
 let id=crowd.length+1;
 let n={x,z,y,id,kind,home:[x,z],path,index:0,phase:rand()*TAU,angle:face,look:0,wave:0,wait:range(0,2.7),
  vx:0,vz:0,gait:0,grace:0,s:range(.91,1.051),pace:range(.94,1.54),cool:0,stuck:0,
  color:kind==='priest'?ivory:pick(npcCloth),talk:0,chat:0,buddy:null};
 crowd.push(n);return n
}
function populate(){
 const oldSeed=seed;settle();seed=oldSeed;
 for(let [x,z,way]of [[-53.57,-351.4,0],[-56.5,-348,1],[-53.12,-345,1],[-56.6,-340,0],[-55.3,-329,1],[-57.3,-361,1],[-54,-372,0],[-56,-324,0]]){
  let n=addWalker(x,z,'pilgrim',way?[[x,-373],[x,-307]]:[[x,-307],[x,-373]],way?0:PI);if(n)n.western=true
 }
 for(let [x,z] of [[-141,-243],[-144,-247],[-149,-257],[-137,-243],[-150,-241],[-142,-252]])addWalker(x,z,'local');
 for(let i=0;i<12;i++){
  let a=-105+i*8.7,b=-57+(i%3)*1.24;
  addWalker(a,114,'pilgrim',[[100,114],[100,-57],[-170,-57],[-170,114]],PI/2);
  addWalker(b,-295+11*i,'local',[[b,-157],[b,-296]],PI)
 }
 function group(n,x,z,w,d,k){
  for(let j=0;j<n;j++)for(let r=0;r<10;r++){
    let a=range(x-w,x+w),b=range(z-d,z+d);
    if((abs(a-6.6)<2&&abs(b-27)<5)||(abs(a)<2.5&&b<33)||(abs(a)<4&&b>=45&&b<=98)||abs(a)>22&&k==='priest')continue;
    if(addWalker(a,b,k,null,rand()*TAU))break
  }
 }
 let h=addWalker(8.63,25.13,'priest',null,-2.42);if(h)h.wait=16;
 group(12,4,18,17,11,'priest');group(31,0,64,15,17);
 group(69,0,117,143,9);group(46,91,0,36,90);
 group(43,-110,0,39,112);group(38,-239,22,29,91);
 group(28,-310,-32,6,80);group(15,-293,-60,8,22);
 group(25,-55,-345,4.1,125,'local');group(12,-181,-869,135,13,'local');
 group(15,-877,roadZ,1.25,13);group(11,-335,73,5.4,42,'local');
 for(let j=0;j<27;j++){
  let x=-854+j*19.8;
  addWalker(x,pilgrimZ(x)+(j%2?4.75:-4.75),'merchant',null,j%2?0:PI);
  for(let k=0;k<4;k++){
    let lane=(k%2?1:-1)*range(.7,2.94),z=pilgrimZ(x+k*3.94)+lane;
    let n=addWalker(x+k*3.94,z,'pilgrim',k%2?[[-318,z],[-867,z]]:[[-867,z],[-318,z]],k%2?PI*.5:-PI*.5);if(n)n.lane=lane
  }
 }
 for(let [z,side] of [[1003,1],[1006,1],[1141,-1],[1277,1],[1282,1],[1284,-1],[1483,-1],[1499,1],[1506,1],[1514,-1]]){
   addWalker(roadEast(z)+4.25*side,z,z===1506?'merchant':'traveler',null,-side*PI/2)
 }
 for(let i=0;i<15;i++){let z=172+i*39;addWalker(roadEast(z)+range(-1.8,1.8),z,'traveler',null,PI)}
 for(let i=0;i<37;i++)addWalker(-335+range(-3,3),-153+i*6.84,'local',null,PI);
 for(let i=0;i<20;i++)addWalker(-55+range(-3,3),-818+16*i,'local');
 addWalker(-859,-151.36,'merchant',null,0);
 addWalker(-36.65,-470.55,'local',null,-.9);
 addWalker(-37.12,-478.5,'local',null,2.7);
 group(7,-859,-146,7,4,'pilgrim');
 for(let k=0;k<12;k++)addWalker(-47+k*1.13,329+range(-1,3),'traveler');
 for(let k=0;k<46;k++){
  let x=-55+range(-3.22,3.22),z=-369+k*4.43;
  let n=addWalker(x,z,'pilgrim',[[x,-147],[x,-367]],PI);if(n)n.festival=true
 }
 for(let k=0;k<52;k++){
   let x=-832+k*9.19,l=range(-2.9,2.9);
   let n=addWalker(x,pilgrimZ(x)+l,'pilgrim',[[-313,roadZ+l],[-850,roadZ+l]],PI*.5);
   if(n){n.festival=true;n.lane=l}
 }
 gatherAll();
}
// Gatherings (after The Free Game): free people collect at fixed places when the day calls for it. Each place has
// seats round a centre; the people there face it and fall into talk with their neighbours.
// [name, x, z, radius, seats, kind, when]
const gatherings=[
 ['עזרת הנשים',4.3,58,4.2,8,'pilgrim','tamid'],['עזרת ישראל',6.6,22,3.2,6,'local','tamid'],
 ['בית הכנסת של תאודוטוס',-693,-82,3,7,'local','torah'],['בריכת השילוח',-868,roadZ+6,3.6,6,'pilgrim','bath'],
 ['הקסיסטוס',-140,-315,4,8,'local','assembly'],['כיכר השוק',-855,-160,3,5,'local','market'],
 ['שער שושן',-45,116,2.8,5,'local','elders'],['חצר המזרקה',-139,-244,2.6,5,'local','shade']];
function gatherOn(w){
 const m=hour*60,sab=sabbathNow();
 if(w==='tamid')return m>times.rise-30&&m<times.rise+100||m>times.noon+90&&m<times.noon+210; // the two daily offerings
 if(w==='torah')return sab?m>times.rise+60&&m<times.noon:(calWeekday()===1||calWeekday()===4)&&m>times.rise+30&&m<times.rise+150; // Shabbat, Monday and Thursday readings
 if(w==='bath')return m>times.rise&&m<times.rise+240&&!sab;
 if(w==='assembly')return m>times.noon+150&&m<times.set-20&&!sab;
 if(w==='market')return marketOpen()&&m<times.noon;
 if(w==='elders')return m>times.set-150&&m<times.set+40;
 return m>times.noon-90&&m<times.noon+90&&!sab;
}
function gatherAll(){
 const old=seed;seed=6606;
 for(const g of gatherings){
  const [,cx,cz,r,k,kind,when]=g;
  for(let i=0;i<k;i++){
   const a=i/k*TAU+range(-.2,.2),R=r*range(.85,1.12),x=cx+R*cos(a),z=cz+R*sin(a);
   const n=addWalker(x,z,kind,null,atan2(cx-x,z-cz));
   if(n){n.gather=when;n.face=atan2(cx-x,z-cz);n.wait=1e7}
  }
 }
 seed=old
}
function nextStop(n){
 if(__mind.next(n))return; // what this person wants now
 if(n.path){let v=n.path[n.index];n.tx=v[0];n.tz=v[1];return}
 if(n.kind==='merchant'){n.tx=n.home[0];n.tz=n.home[1];return}
 for(let k=0;k<10;k++){
   let a=rand()*TAU,d=range(4,16);
   let x=n.home[0]+cos(a)*d,z=n.home[1]+sin(a)*d;
   if(n.kind==='priest'&&(abs(x)>21||z<7||z>30))continue;
   if(n.kind==='traveler'&&n.home[1]>350)x=roadEast(z)+range(-2,2);
   if(sight(n.x,n.z,n.y,x,z)){n.tx=x;n.tz=z;return}
 }
 n.wait=1.2
}
function activeWalker(n){return duty(n)}
__way.movers('crowd',add=>{for(const n of _walkerList)if(!n.rider)add(n,.22);add(p,p.riding?.45:.24,p.riding?[-.75,0,.75]:null,p.heading)});
const _walkerList=[],_walkerBins=new Map(),_walkerUsedBins=[];
let _walkerTick=0;
let garrisonFrame=0;
// Reuse a short sight check while both people are nearly stationary.
// Moving between floors or crossing a doorway forces a fresh check.
function noticesPlayer(n,p,tick){
 if(abs(n.y-p.y)>=1.56)return false;
 const q=n._sightCheck;
 if(q&&tick-q.tick<6&&abs(q.x-n.x)+abs(q.z-n.z)+abs(q.y-n.y)+
    abs(q.px-p.x)+abs(q.pz-p.z)+abs(q.py-p.y)<.32)return q.clear;
 const a=q||(n._sightCheck={});
 a.x=n.x;a.y=n.y;a.z=n.z;a.px=p.x;a.py=p.y;a.pz=p.z;a.tick=tick;
 return a.clear=sight(n.x,n.z,n.y,p.x,p.z)
}
function walkers(p,dt,t){
 _walkerTick++;__mind.step();
 for(let i=0;i<_walkerUsedBins.length;i++)_walkerUsedBins[i].length=0;
 _walkerUsedBins.length=0;
 if(_walkerBins.size>600)_walkerBins.clear();
 _walkerList.length=0;
 const px=p.x,pz=p.z;
 for(let i=0;i<crowd.length;i++){
   const n=crowd[i];
   if(abs(n.x-px)>105||abs(n.z-pz)>105||!activeWalker(n))continue;
   _walkerList.push(n);
   if((_walkerTick+n.id)%60===0&&!n.role&&!n.rider&&!n.seat&&__way.wall(n.x,n.z,n.y,.05)){const q=__way.room(n.x,n.z,n.y,.24,12,n);if(q){[n.x,n.z,n.y]=q;n.visualY=n.y;if(!n.path)n.home=[n.x,n.z]}} // a wall stands where he had his place: he takes the nearest free one
   const b=floor(n.x*.33333333)*2000+floor(n.z*.33333333);
   let arr=_walkerBins.get(b);
   if(!arr){arr=[];_walkerBins.set(b,arr);}
   if(arr.length===0)_walkerUsedBins.push(arr);
   arr.push(n);
 }
 const bins=_walkerBins, hx=sin(p.heading), hz=-cos(p.heading);
 let selected=null,best=3.24;
 for(let li=0;li<_walkerList.length;li++){
  const n=_walkerList[li];
  if(n.combat)continue; // combat.js moves the fighters at Beth Horon
  let x=n.x,z=n.z,y=n.y,dx=px-x,dz=pz-z,d2=dx*dx+dz*dz;
  // Time-sliced simulation LOD for distant NPCs (zero visual loss up close, huge CPU savings)
  let stepDt=dt;
  if(d2>1444&&!n.talk){
    if(d2>4900){if(((_walkerTick+n.id)&3)!==0)continue;stepDt=dt*4;}
    else{if(((_walkerTick+n.id)&1)!==0)continue;stepDt=dt*2;}
  }
  let d=sqrt(d2),bearing; // worked out only where it is used: most people in a step never need it
  const visible=d<4.7&&noticesPlayer(n,p,_walkerTick);
  if(d<3.23&&visible){let score=d-(n.role?.58:0)+.45*(1-cos(p.heading-atan2(-dx,dz)));if(score<best&&sight(x,z,y,p.x,p.z)){best=score;selected=n}}
  n.wait=max(0,n.wait-stepDt);n.cool-=stepDt;n.talk=max(0,n.talk-stepDt);n.chat=max(0,n.chat-stepDt);
  if(n===speaking)n.talk=max(n.talk,2); // stay and face the player for the whole conversation
  if(n.talk>0&&d>5)n.talk=0;
  if(n.cv){n.cv(bearing??=atan2(dx,-dz),d,stepDt,t);continue} // the people of the caravans walk with their camels (caravan.js)
  if(!n.chat)n.buddy=null;
  if(d<60)__mind.sense(n,d);
  if(n.tx===undefined&&n.wait<=0&&!n.chat&&!n.talk)nextStop(n);
  const goal=n.goal,sits=goal?.here&&n.house?.sit!=null;
  let vx=0,vz=0,turn=n.angle,lame=0;
  if(n.tx!==undefined&&!n.talk&&!n.chat&&n.wait<=0){
    const go=__way.aim(n,n.tx,n.tz);let u=go[0]-x,v=go[1]-z,dist=sqrt(u*u+v*v);if(n.lane!==undefined&&!n.way&&(!goal||goal.step)){u=clamp(u,-4,4);v=pilgrimZ(x+u)+n.lane-z;dist=sqrt(u*u+v*v)}
    if(dist<.38&&!n.way){
      n.tx=undefined;
      if(!__mind.arrive(n)){n.wait=range(1.55,5.5);if(n.path)n.index=(n.index+1)%n.path.length}
    }else{
      lame=__way.vain(n,go,dist,stepDt);turn=atan2(u,-v);let speed=min(dist*(n.run?3:1.7)+(goal?.15:0),n.run||n.pace);
      if(abs(y-height(x+u/dist*.49,z+v/dist*.49,y))>.13)speed*=.74;
      vx=u/dist*speed;vz=v/dist*speed
    }
  }
  const K=floor(x*.33333333)*2000+floor(z*.33333333);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const others=bins.get(K+i*2000+j);if(!others)continue;
    for(let oi=0;oi<others.length;oi++){
     const b=others[oi];
     if(b===n||abs(b.y-y)>1.35)continue;
     const u=x-b.x,v=z-b.z,d2b=u*u+v*v;
     if(d2b>5.5696)continue;
     const L=sqrt(d2b)||.001;
     if(L<1.79&&L>1.1&&n.cool<0&&b.cool<0&&!n.buddy&&!b.buddy&&n.kind===b.kind&&__mind.mates(n,b)&&rand()<dt*.13&&d>4&&sight(x,z,y,b.x,b.z)){
       n.chat=b.chat=range(3.7,8);n.buddy=b;b.buddy=n;n.cool=b.cool=36
     }
     let ahead=(u*vx+v*vz)<-.15,F=max(0,.94-L)*3.6/L;
     vx+=u*F;vz+=v*F;
     if(ahead&&L<1.97&&!n.chat){vx-=v*(1.97-L)*.43/L;vz+=u*(1.97-L)*.43/L}
    }
  }
  if(n.chat&&n.buddy)turn=atan2(n.buddy.x-x,z-n.buddy.z);
  else if(goal?.here&&goal.face!=null)turn=goal.face;
  if(n.talk)turn=bearing??=atan2(dx,-dz);
  let ahead=-hx*dx-hz*dz,offset=-hz*dx+hx*dz;
  let risk=p.pace>.4&&ahead>-.23&&ahead<(p.riding?max(5,p.pace*.85):2.6)&&abs(offset)<(p.riding?1.55:.85);
  if(risk)risk=d<4.7?visible:noticesPlayer(n,p,_walkerTick);
  const safe=visible?(p.riding?2.03:1.02):0;
  if(d<safe||risk){
    n.chat=0;
    if(risk){
      let u=(offset>0?1:-1)*(p.riding?2.38:1.27);
      vx=.36*vx+hz*u;vz=.36*vz-hx*u
    }
    let F=3.25*max(0,safe-d)/max(.01,d);vx-=dx*F;vz-=dz*F;
    if(p.riding)n.grace=1.4
  }
  if(visible&&d<3.3&&!risk&&n.cool<=0&&!n.talk&&p.pace<1.52){
    n.grace=1.35;n.cool=19;n.wait=max(n.wait,1.67)
  }
  if(n.grace>0){n.grace-=dt;if(visible&&!risk&&d>=safe)turn=bearing??=atan2(dx,-dz)}
  const fixed=__mind.fixed(n); // at his stall or in his seat
  if(n.role&&fixed){vx=vz=0;n.chat=0;if(!n.talk&&n.grace<=0)turn=n.face+.28*sin(t*.9+n.id)}
  if(n.gather&&fixed&&!risk&&d>=safe){vx=vz=0;n.wait=1e7;n.tx=undefined;if(!n.talk&&!n.chat&&n.grace<=0)turn=n.face+.2*sin(t*.37+n.id*2.1)}
  if(sits&&!risk){vx=vz=0;if(!n.talk&&goal.face!=null)turn=goal.face} // who sits is not pushed along
  let desired=sqrt(vx*vx+vz*vz);
  if(desired>.18&&!n.talk)turn=atan2(vx,-vz);
  n.angle+=clamp(deltaTurn(n.angle,turn),-dt*3.2,dt*3.2);
  let look=visible||n.talk?clamp(deltaTurn(n.angle,bearing??=atan2(dx,-dz)),-.93,.93):.129*sin(t*.98+n.id);
  n.look=mix(n.look,look,min(1,dt*5));
  let gesture=n.talk>0?.35+.47*smooth(-.44,.84,sin(t*2.53+n.id)+.31*sin(t*4.72)):visible&&n.grace>0&&!risk?.85:n.chat?.67*smooth(.05,.81,sin(t*2.36+n.id)):0;
  n.wave=mix(n.wave,gesture,min(1,dt*6));
  n.nod=(n.talk||n.chat ? .011*sin(6.48*t+n.id):0);
  n.busy=n.role&&fixed&&!n.talk&&!n.grace?smooth(-.67,.13,cos(t*.65+n.id)):0;
  let factor=clamp(1-abs(deltaTurn(n.angle,turn))*.53,0,1);
  if(d<safe||risk)factor=1;
  let mag=max(1,desired/(n.run?3.4:risk?2.46:1.75));
  let react=min(1,dt*(risk?11:6));
  n.vx=mix(n.vx,vx*factor/mag,react);n.vz=mix(n.vz,vz*factor/mag,react);
  if(!fixed&&!sits)__way.aside(n,.24,stepDt*1.6); // makes room for whoever comes
  __way.step(n,n.x+n.vx*stepDt,n.z+n.vz*stepDt,.24);
  let wx=n.x-x,wz=n.z-z,walk=sqrt(wx*wx+wz*wz);
  n.stuck=walk<.14*stepDt&&desired>.41?n.stuck+stepDt:0;
  if(n.stuck>.6&&n.tx!==undefined&&n.lane===undefined&&__way.lost(n,n.tx,n.tz,.26))n.stuck=0; // something stands in the way: he looks for a way round
  n.speed=walk/max(.001,stepDt);
  if(n.stuck>1.6||lame>9){n.lame=0;__mind.fail(n);n.way=null;n.tx=undefined;n.stuck=0;if(n.path)n.index=(n.index+n.path.length-1)%n.path.length;n.wait=.73}
  n.phase+=walk*TAU/((window.__stride?__stride(n.id,n.run&&!n._av?n.speed:0):1.39)*n.s);n.gait=mix(n.gait,min(1,walk/max(.001,stepDt)/.57),min(1,stepDt*10));
  n.y=height(n.x,n.z,y);n.visualY=max(n.y-.04,mix(n.visualY??n.y,n.y,min(1,stepDt*12)))
 }
 conversationalist=selected
}
