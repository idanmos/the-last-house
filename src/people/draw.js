const visibleCrowd=[];
// put() queues poses even before the first frame. Building the fallback
// horse behind the opaque loading screen grows the live stream by megabytes.
function drawMount(q,t,gait,riddenHere=false,hide=false){
 if(gait&&gait.put(q,t)){if(riddenHere)ridden(q,t,hide,gait);return}
 if(gait&&gait.on&&window.__threeEng){
  const splash=$('load');
  if(!splash.hidden&&!splash.classList.contains('done'))return
 }
 horse(q,t,hide)
}
function idleMount(a,t,gait){const q=window.__mounts?__mounts.shape(a):a;if(q)drawMount(q,t,gait)} // a camel is drawn by life/camels.js
function actors(p,t,cam,show){
 const limited=economy(),gait=gpu&&window.__gait;dynamic=streamMesh;dynamic.used=0;if(gait)gait.start();
 const me=window.__flight?.body||p; // where the player stood when the bird took off, and where it lets them down
 if(me.riding&&!(window.__mounts&&__mounts.draw(me,t,!show,gait)))drawMount(me,t,gait,true,!show);
 else if(show&&!window.__THREE_ACTIVE__)person(p.x,p.y,p.z,p.heading,p.phase,p.gait,1,white,true,t,0,p);
 if(restingHorse){const rx=restingHorse.x-p.x,rz=restingHorse.z-p.z;if(rx*rx+rz*rz<(window.__flight?.on?14400:2209))idleMount(restingHorse,t,gait)}
 for(const a of window.__mounts?.loose||[])idleMount(a,t,gait);
 {let drawn=0;const cap=economy()?1:portable?2:4,near=[];
  for(const b of beasts){const dx=b.x-cam.x,dz=b.z-cam.z,r2=dx*dx+dz*dz;if(r2<1600&&(r2>1.7||cam.y>b.y+2.6)&&dx*cam.si-dz*cam.co>-3&&(b.leader.kind==='camel'||activeWalker(b.leader))&&(b.beast==='camel'||!sabbathNow())&&!(b.x>-310&&b.x<134&&b.z>-58&&b.z<124))near.push([r2,b])}
  near.sort((a,b)=>a[0]-b[0]);for(const [,b] of near){if(gait&&gait.on){if(gait.put(b,t))halter(b,t);continue}if(b.beast==='camel'){camel(b,t);continue}if(drawn++>=cap)continue;horse(b,t)}}
 if(gait)gait.end();
 {const fk=feastKind();if(fk){let drawn=0;const cap=economy()?12:portable?24:50;
  for(const q of feastSpots){if(q.tent!==(fk==='pesach')&&!(q.tent&&fk==='sukkot'))continue;const dx=q.x-cam.x,dz=q.z-cam.z;if(dx*dx+dz*dz>9000||dx*cam.si-dz*cam.co<-4)continue;if(drawn++>=cap)break;q.tent?tent(q):booth(q)}}}
 for(const q of changers){const dx=q.x-cam.x,dz=q.z-cam.z;if(dx*dx+dz*dz<3000&&dx*cam.si-dz*cam.co>-2&&changersOut(q))changerTable(q)}
 for(const r of fieldWork.values())if(r.straw){const [x,z]=r.straw,dx=x-cam.x,dz=z-cam.z;if(dx*dx+dz*dz<8100){ // straw spread on the floor, following the ground, and two heaps
  const P=(i,j)=>{const a=TAU*j/24,rr=5.2*i/5,u=x+cos(a)*rr,w=z+sin(a)*rr;return [u,height(u,w)+.13+.03*sin(j*3+i),w]};
  for(let i=0;i<5;i++)for(let j=0;j<24;j++)face(P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j),tone(0xc9a85e,.9+.15*sin(i*2+j*1.7)),21);
  for(const [u,w,r,h] of [[-6.5,2,1.5,.85],[6.2,-1.5,1.2,.65]]){const hx=x+u,hz=z+w,hy=height(hx,hz);blobber((a,b,c)=>[hx+a,hy+b,hz+c],5)(0,0,0,r,h,r*.85,0xcfae62,8,18,.08)}}}
 {let drawn=0;const cap=economy()?10:portable?18:40;
  for(const b of flock){const dx=b.x-cam.x,dz=b.z-cam.z;if(dx*dx+dz*dz<4900&&dx*cam.si-dz*cam.co>-2&&activeWalker(b.leader)){if(drawn++>=cap)break;sheep(b,t)}}}
 tracks(cam);
 const busy=limited||(portable&&frameCost>24)||frameCost>34;
 const maxR2=busy?2600:7200,closeR2=busy?9:23,distR2=busy?52:130,farR2=busy?380:1150;
 const cdx=p.x-cam.x,cdz=p.z-cam.z,camPlayerDist=max(0,sqrt(cdx*cdx+cdz*cdz)-.4),camPlayerDist2=camPlayerDist*camPlayerDist;
 const maxNpc=safeView?18:portable?28:55;
 visibleCrowd.length=0;
 const below=window.__flight?.on?(p.y-height(p.x,p.z))**2:0; // from the air a person is as far as the bird is high
 for(let i=0;i<crowd.length;i++){
  const n=crowd[i],dx=n.x-cam.x,dz=n.z-cam.z,r2=dx*dx+dz*dz+below;
  if(r2>maxR2||r2<.1521)continue;
  const dep=dx*cam.si-dz*cam.co,side=abs(dx*cam.co+dz*cam.si);
  if(dep<-.4||side>cam.fw*(dep+4)+2||!activeWalker(n))continue;
  if(side<.59&&r2<camPlayerDist2)continue;
  n._r2=r2;n._p2=(n.x-p.x)**2+(n.z-p.z)**2+below;visibleCrowd.push(n)
 }
 visibleCrowd.sort((a,b)=>(b.talk?1:0)-(a.talk?1:0)||(b.combat||b.hasBeast?1:0)-(a.combat||a.hasBeast?1:0)||a._p2-b._p2);
 if(!window.__THREE_ACTIVE__){
  const nCount=min(visibleCrowd.length,maxNpc);
  for(let i=0;i<nCount;i++){
   const n=visibleCrowd[i],r2=n._r2,y=n.visualY??n.y,app=n.appearance??n.id;
   if(r2>farR2&&!n.talk){veryDistant(n.x,y,n.z,n.s,n.color,app);continue}
   if(r2>distR2&&!n.talk){distant(n.x,y,n.z,n.angle,n.s,n.color,n.phase,app,n.gait);continue}
   n.close=!!n.talk||r2<closeR2;
   n.nearFace=r2<2.56;
   person(n.x,y,n.z,n.angle,n.phase,n.gait,n.s,n.color,false,t,app,n)
  }
 }
 if(solar.alt>0&&!safeView)for(let i=0;i<26;i++){
  let a=t*.076+i*4.81,r=33+i*2.42,x=sin(a)*r,y=23+11*sin(i*1.676)+sin(a)*3,z=cos(a)*r+45;
  if((x-cam.x)*cam.si-(z-cam.z)*cam.co<0)continue;
  for(let s of [-1,1]){
   let tip=sin(t*6+i)*.33;
   face([x,y,z],[x+.17,y-.05,z+.33],[x+s*.65,y+tip,z+.22],null,0x453533,0)
  }
 }
 meadow(cam,t);valleyWildlife(t,cam);splashCourt(t,cam);tradeMotion(t,cam);if(typeof drawThread==='function')drawThread(t);if(typeof signalPosts==='function')signalPosts(t,cam);
 let end=burning(t,cam),v=dynamic.v.subarray(0,dynamic.used);v.opaque=end;dynamic=null;return v
}

;
