'use strict';
let persona='pilgrim',sealWon=false;
const npcCloth=[0x395d72,0xa25535,0xc69a52,0x526c64,0xb6947b,0x703848,0x685e7a,0x8f5a47];
const crowd=[];
let conversationalist=null;
const deltaTurn=(a,b)=>atan2(sin(b-a),cos(b-a));
function available(x,z,y){let b=height(x,z,y);return abs(b-y)<.51&&valid(x,z,b,.35)}
function sight(x,z,y,u,v){
 let n=ceil(hypot(u-x,v-z)/.42);
 for(let i=1;i<=n;i++){
  let a=mix(x,u,i/n),b=mix(z,v,i/n);
  if(!available(a,b,y))return false;
  y=height(a,b,y)
 }return true
}
function addWalker(x,z,kind='pilgrim',path=null,face=0){
 let y=height(x,z);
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
}
function nextStop(n){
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
function walkers(p,dt,t){
 let list=[],bins=new Map(),key=(x,z)=>floor(x/3)*2000+floor(z/3);
 for(let n of crowd){
   if(abs(n.x-p.x)>105||abs(n.z-p.z)>105||!activeWalker(n))continue;
   list.push(n);let b=key(n.x,n.z);if(!bins.has(b))bins.set(b,[]);bins.get(b).push(n)
 }
 let selected=null,best=3.24;
 for(let n of list){
  let x=n.x,z=n.z,y=n.y,dx=p.x-x,dz=p.z-z,d=hypot(dx,dz),bearing=atan2(dx,-dz);
  let score=d-(n.role?.58:0)+.45*(1-cos(p.heading-atan2(-dx,dz)));
  if(d<3.23&&score<best&&abs(y-p.y)<1.56&&sight(x,z,y,p.x,p.z)){best=score;selected=n}
  n.wait=max(0,n.wait-dt);n.cool-=dt;n.talk=max(0,n.talk-dt);n.chat=max(0,n.chat-dt);
  if(n.talk>0&&d>5)n.talk=0;
  if(!n.chat)n.buddy=null;
  if(n.tx===undefined&&n.wait<=0)nextStop(n);
  let vx=0,vz=0,turn=n.angle;
  if(n.tx!==undefined&&!n.talk&&!n.chat&&n.wait<=0){
    let u=n.tx-x,v=n.tz-z,dist=hypot(u,v);if(n.lane!==undefined){u=clamp(u,-4,4);v=pilgrimZ(x+u)+n.lane-z;dist=hypot(u,v)}
    if(dist<.38){
      n.tx=undefined;n.wait=range(1.55,5.5);
      if(n.path)n.index=(n.index+1)%n.path.length
    }else{
      turn=atan2(u,-v);let speed=min(dist*1.7,n.pace);
      if(abs(y-height(x+u/dist*.49,z+v/dist*.49,y))>.13)speed*=.74;
      vx=u/dist*speed;vz=v/dist*speed
    }
  }
  let K=key(x,z);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    let others=bins.get(K+i*2000+j);if(!others)continue;
    for(let b of others){
     if(b===n||abs(b.y-y)>1.35)continue;
     let u=x-b.x,v=z-b.z,L=hypot(u,v)||.001;
     if(L>2.36)continue;
     if(L<1.79&&L>1.1&&n.cool<0&&b.cool<0&&!n.buddy&&!b.buddy&&n.kind===b.kind&&rand()<dt*.13&&d>4){
       n.chat=b.chat=range(3.7,8);n.buddy=b;b.buddy=n;n.cool=b.cool=36
     }
     let ahead=(u*vx+v*vz)<-.15,F=max(0,.94-L)*3.6/L;
     vx+=u*F;vz+=v*F;
     if(ahead&&L<1.97&&!n.chat){vx-=v*(1.97-L)*.43/L;vz+=u*(1.97-L)*.43/L}
    }
  }
  if(n.chat&&n.buddy)turn=atan2(n.buddy.x-x,z-n.buddy.z);
  if(n.talk)turn=bearing;
  let hx=sin(p.heading),hz=-cos(p.heading),ahead=-hx*dx-hz*dz,offset=-hz*dx+hx*dz;
  let risk=p.pace>.4&&ahead>-.23&&ahead<(p.riding?max(5,p.pace*.85):2.6)&&abs(offset)<(p.riding?1.55:.85);
  let safe=p.riding?2.03:1.02;
  if(d<safe||risk){
    n.chat=0;
    if(risk){
      let u=(offset>0?1:-1)*(p.riding?2.38:1.27);
      vx=.36*vx+hz*u;vz=.36*vz-hx*u
    }
    let F=3.25*max(0,safe-d)/max(.01,d);vx-=dx*F;vz-=dz*F;
    if(p.riding)n.grace=1.4
  }
  if(d<3.3&&!risk&&n.cool<=0&&!n.talk&&p.pace<1.52){
    n.grace=1.35;n.cool=19;n.wait=max(n.wait,1.67)
  }
  if(n.grace>0){n.grace-=dt;if(!risk&&d>=safe)turn=bearing}
  if(n.role){vx=vz=0;n.chat=0;if(!n.talk&&n.grace<=0)turn=n.face+.28*sin(t*.9+n.id)}
  let desired=hypot(vx,vz);
  if(desired>.18&&!n.talk)turn=atan2(vx,-vz);
  n.angle+=clamp(deltaTurn(n.angle,turn),-dt*3.2,dt*3.2);
  let look=d<4.7||n.talk?clamp(deltaTurn(n.angle,bearing),-.93,.93):.129*sin(t*.98+n.id);
  n.look=mix(n.look,look,min(1,dt*5));
  let gesture=n.talk>0?.35+.47*smooth(-.44,.84,sin(t*2.53+n.id)+.31*sin(t*4.72)):n.grace>0&&!risk?.85:n.chat?.67*smooth(.05,.81,sin(t*2.36+n.id)):0;
  n.wave=mix(n.wave,gesture,min(1,dt*6));
  n.nod=(n.talk||n.chat ? .011*sin(6.48*t+n.id):0);
  n.busy=n.role&&!n.talk&&!n.grace?smooth(-.67,.13,cos(t*.65+n.id)):0;
  let factor=clamp(1-abs(deltaTurn(n.angle,turn))*.53,0,1);
  if(d<safe||risk)factor=1;
  let mag=max(1,desired/(risk?2.46:1.75));
  let react=min(1,dt*(risk?11:6));
  n.vx=mix(n.vx,vx*factor/mag,react);n.vz=mix(n.vz,vz*factor/mag,react);
  let a=x+n.vx*dt,b=z+n.vz*dt;
  if(available(a,b,y)){n.x=a;n.z=b}
  else if(available(a,z,y)){n.x=a;n.vz=0}
  else if(available(x,b,y)){n.z=b;n.vx=0}
  let walk=hypot(n.x-x,n.z-z);
  n.stuck=walk<.14*dt&&desired>.41?n.stuck+dt:0;
  if(n.stuck>1.6){n.tx=undefined;n.stuck=0;if(n.path)n.index=1-n.index;n.wait=.73}
  n.phase+=walk*TAU/(1.39*n.s);n.gait=mix(n.gait,min(1,walk/max(.001,dt)/.57),min(1,dt*10));
  n.y=height(n.x,n.z,y);n.visualY=mix(n.visualY??n.y,n.y,min(1,dt*12))
 }
 conversationalist=selected
}
function person(x,y,z,ang,stridePhase,power,scale,c,hero,t,id=0,pose={}){
 let i0=dynamic.used,rider=!!pose.rider,gesture=pose.wave||0;
 const voice=clamp(max(pose.talk||0,(pose.chat||0)*.67)*3.6,0,1);
 const guard=hero&&persona==="fighter";
 const priest=!hero&&c===ivory,veil=!hero&&!priest&&id%3===1;
 const barefoot=onMount(x,z);
 const skin=[0xbd8056,0xbf8a62,0xa26c49,0xd2996d,0xa0603b,0xb5744d][id%6];
 const hair=id%8===5?0x8a7661:id%3===1?0x211914:0x37251e,beard=!veil&&id%5!==2&&id%7!==4;
 const mantle=pose.courier?0xc78037:hero?guard?0x963c29:rider?0x2e6270:0xf3e6bf:priest?0xfff6e5:tone(npcCloth[(id+2)%8],.89);
 const cloth=pose.courier?0xe09c38:priest?0xfff8e7:hero?guard?0x415565:rider?0xecd4a7:0xb69061:veil?c:id%3===0?tone(c,1.05):0xe9d1a8;
 const edge=priest?0xe6d6b6:hero?guard?0xe4b573:rider?0xd5ac68:0x385875:0xd4ba8e,belt=priest?0xbd9a83:0x754735;
 const g=hero||pose.close?20:9,body=veil?.90:1+sin(id*716)*.113;
 const step=sin(stridePhase)*power,breath=sin(t*2.43+id)*.004;
 const custom=hero||pose.close,still=(1-power)*(rider?0:1);
 const transfer=sin(t*1.37+id*4.2)*still;
 const roll=.023*power*cos(stridePhase-.13)-(pose.bank||0)*.22+.016*transfer;
 const up=breath+power*(.016*cos(2*stridePhase-.53)-.013);
 const run=hero&&!rider?smooth(2,4.6,pose.pace||0):0;
 const lean=rider?-.061-.247*smooth(3,10,pose.pace)-.007*clamp(pose.accel,-5,5)-.119*pose.grade+.052*pose.power*cos(pose.cycle-.38):-.039*power-.113*run;
 const hem=rider?.622:priest?.115:veil?.14:hero?guard?.491:.353:.28+(id%6)*.06;
 // Each ring specifies height, lateral and front-to-back radii, then horizontal offsets.
 function form(rows,color,n=g,folds=0,texture=0){
   let prev;
   for(let k=0;k<rows.length;k++){
    let [h,rx,rz,X=0,Z=0]=rows[k],ring=[];
    for(let i=0;i<n;i++){
      let a=TAU*i/n,fold=1+folds*(sin(a*6+h*4)+.34*cos(a*9-h));
      ring.push([X+cos(a)*rx*fold,h,Z+sin(a)*rz*fold,1+(fold-1)*.88,i/n*3,h*3.7])
    }
    if(prev)for(let i=0;i<n;i++){
      let j=(i+1)%n;
      face(prev[j],prev[i],ring[i],ring[j],Array.isArray(color)?color[k-1]:color,texture||(color===skin?23:color===hair?32:0))
    }
    prev=ring
   }
 }
 function limb(a,b,w,k,end=w){beam(a,b,w,k,k===skin?23:k===hair?32:k===cloth?21:30,custom?9:5,end)}
 function oval(X,Y,Z,rx,ry,rz,col,n=6){
  form([[Y-ry,.001,.001,X,Z],[Y-ry*.32,.94*rx,.94*rz,X,Z],[Y+ry*.42,rx,rz,X,Z],[Y+ry,.001,.001,X,Z]],col,n)
 }
 // Position each planted foot in travelled metres, solve knee in the
 // sagittal plane and roll the sole from the heel onto the toes.
 const feet=[],span=hero?mix(1.48,2.47,smooth(1.4,4.5,pose.pace||0)):1.39;
 for(let s of [-1,1]){
   let u=((stridePhase/TAU+(s===1?.25:.75))%1+1)%1,stance=mix(.565,.333,run);
   let sweep=clamp((u-stance)/(1-stance),0,1),flight=sin(PI*sweep);
   let side=s*(.099+.026*(1-power))+.011*transfer;
   let zf=(u<stance?u-stance*.5:stance*.5*cos(PI*sweep))*span*power+.063*s*still;
   let lift=flight**1.32*power*(.131+run*.246);
   let footRoll=power*(.17*smooth(.82,1,sweep)-.57*flight+.17*(1-smooth(0,.116,u))-.34*smooth(stance-.125,stance,u)*(1-smooth(0,.22,sweep)));
   if(!rider){
     const probe=at=>height(x+scale*(cos(ang)*side-sin(ang)*at),z+scale*(sin(ang)*side+cos(ang)*at),y);
     let heel=probe(zf+.042),toe=probe(zf-.151);
     lift+=clamp((max(heel,toe)-y)/scale,-.28,.296)+max(0,-footRoll)*.146;
     if(abs(toe-heel)<.071)footRoll+=(toe-heel)*3.7
   }
   let ankle=[side,.083+lift,zf],hip=[s*.102,.859+up,.022*s*step],knee;
   let dh=hip[1]-ankle[1],dz=ankle[2]-hip[2],L=max(.06,hypot(dh,dz));
   let bend=sqrt(max(.0005,(.396+.01*run)**2-.25*L*L));
   knee=[side+.008*s,(hip[1]+ankle[1])*.5-bend*dz/L,(hip[2]+zf)*.5-bend*dh/L];
   if(rider){
    side=s*(.412+.008*sin(t*2+s));lift=.153+.022*pose.power*sin(pose.cycle+.75)+.012*sin(t*2.2+s);
    zf=-.063+.032*sin(2*t)+.036*pose.power*cos(pose.cycle-1.22);
    ankle=[side,.084+lift,zf];knee=[s*.407,.572,-.309];footRoll=.095;
    form([[.502,.075,.083,s*.409,-.283],[.542,.087,.091,s*.412,-.293],[.572,.09,.096,s*.403,-.299],[.633,.098,.113,s*.388,-.272],[.722,.127,.145,s*.326,-.167],[.861,.113,.137,s*.188,0]],[mantle,edge,cloth,cloth,cloth],16,.034,21)
   }
   feet.push({side,zf,knee,hip,ankle,lift});
   if(!rider&&knee[1]<hem+.082){
     let a=clamp((hem+.091-knee[1])/(hip[1]-knee[1]),.05,1);
     limb(knee.map((k,i)=>mix(k,hip[i],a)),knee,.073,skin,.06)
   }
   let calf=[side,mix(knee[1],ankle[1],.33),mix(knee[2],zf,.33)+.018];
   if(rider||calf[1]<hem+.076)limb(knee,calf,.057,skin,.061);
   limb(calf,ankle,.061,skin,.032);
   if(custom&&(rider||knee[1]<hem+.088))oval(...knee,.061,.073,.065,skin,9);
   const startFoot=dynamic.used;
   form([[.01+lift,.052,.116,side,zf-.052],[.04+lift,.056,.119,side,zf-.052],[.077+lift,.046,.08,side,zf-.014],[.116+lift,.032,.038,side,zf]],skin,custom?12:7);
   if(custom||barefoot)for(let j=0;j<5;j++)oval(side+s*(j-2)*.018,lift+.031,zf-.167+j*.006,.012,.016,.027-j*.0017,skin,5);
   if(!barefoot){
    form([[.002+lift,.059,.141,side,zf-.057],[.013+lift,.062,.145,side,zf-.057],[.025+lift,.061,.144,side,zf-.057]],[0x41281d,0x86522f],custom?14:7,0,30);
    for(let d of [-1,1]){
      let b=[side+.055*d,lift+.026,zf-.136],q=[side-.023*d,lift+.081,zf-.052],tip=[side-.05*d,lift+.035,zf+.009];
      limb(b,q,.012,0x5c321e);limb(q,tip,.012,0x593422);
      if(custom)limb(tip,[side+.032*d,lift+.109,zf+.026],.008,0x69391d)
    }
    if(custom)form([[lift+.102,.041,.047,side,zf],[lift+.115,.042,.047,side,zf]],0x5c321f,12,0,30)
   }
   for(let i=startFoot;i<dynamic.used;i+=10){
     let a=dynamic.v,dy=a[i+1]-ankle[1],dz=a[i+2]-zf;
     a[i+1]=ankle[1]+dy*cos(footRoll)-dz*sin(footRoll);
     a[i+2]=zf+dy*sin(footRoll)+dz*cos(footRoll)
   }
 }
 // Fit a woven tunic around the moving thighs, calves and waist.
 let prev;
 const width=custom?42:18,twist=roll*.93+.066*step+.012*transfer;
 const under=hero?guard?0xba7952:0x66472c:priest?0xcdb383:tone(mantle,.86);
 const rings=[[hem,.226,.179,cloth],[hem+.012,.226,.179,under],[hem+.023,.226,.179,cloth],[hem+.036,.225,.179,edge],[hem+.052,.223,.172,cloth],
  [mix(hem,.802,.49),.212,.166,cloth],[.784,.203,.152,cloth],[.889,.19,.139,cloth],[.962,.166,.12,cloth],
  [1.007,.151,.116,cloth],[1.049,.181,.142,cloth],[1.072,.18,.127,cloth],[1.119,.172,.129,cloth],[1.225,.192,.134,cloth],[1.32,.211,.142,cloth],[1.379,.225,.119,cloth],
  [1.425,.181,.099,cloth],[1.45,.107,.082,cloth],[1.46,.081,.071,under],[1.461,.067,.063,edge]];
 for(let [h,rx,rz,col] of rings){
  let ring=[],k=clamp((.931-h)/(.931-hem),0,1),a=clamp((h-1)/.44,0,1);
  for(let j=0;j<=width;j++){
    let th=TAU*j/width,u=cos(th),v=sin(th);
    let phase=th+.13*sin(th*2+h)+h*.18+.028*k*sin(t*3+th*4);
    let pleat=sin(phase*11+.32*sin(5*th)+h*2)*.034+.014*cos(phase*17-h*4)+.032*sin(th*6+4.2*h);
    let creases=(1-k)*.014*sin(h*64+3*u+6*v)*smooth(1.25,1.04,h);
    if(rider&&h<1.046){let w=clamp((1.012-h)/.39,0,1);rx=.16+.303*w;rz=.12+.202*w}
    let sweep=mix(feet[0].knee[2],feet[1].knee[2],u*.5+.5),spread=abs(feet[0].knee[2]-feet[1].knee[2])*.31;
    let swing=rider?-.093*k:k*(.66*sweep+v*spread+.07*power+.031*run);
    let flared=k*k*(.014*sin(t*2.3+th*4+step)+.018*breeze(t)+.029*run);
    let radius=1+pleat*(1.16-.39*a)+creases;
    let drape=.021*k*sin(3*th+step)+.011*k*sin(5*th+.8*stridePhase)*power-.012*u*step*a;
    let ox=rx*u*radius*(h<.93?max(1,body):body)+roll*a+.009*k*transfer;
    let oz=rz*v*radius+swing+lean*a-twist*u*a+flared;
    if(!rider&&h<.882)for(let {hip,knee,ankle} of feet){
      let dy=h+up*(1-.54*k)+drape;
      let low=dy<knee[1]?ankle:knee,high=dy<knee[1]?knee:hip;
      let at=clamp((dy-low[1])/max(.01,high[1]-low[1]),0,1);
      let dx=ox-mix(low[0],high[0],at),mid=mix(low[2],high[2],at),rad=.086+.014*smooth(.51,.85,h);
      if(abs(dx)<rad+.075){
        let reach=sqrt(max(0,rad*rad-dx*dx))+.017,weight=1-smooth(rad,rad+.075,abs(dx));
        oz=mix(oz,v<0?min(oz,mid-reach):max(oz,mid+reach),weight)
      }
    }
    ring.push([ox,h+up*(1-.54*k)+drape,oz,.973+pleat*1.45+creases*2-.112*smooth(.05,0,abs(.975-h)),j/width*4.5,h*3.82])
  }
  if(prev)for(let i=0;i<width;i++){
    let dyed=!priest&&id%4!==1&&h>1.045&&h<1.438&&i%(width/2)===round(width*.157);
    face(prev[i+1],prev[i],ring[i],ring[i+1],dyed?under:col,dyed||col===under?31:21)
  }
  prev=ring
 }
 form([[.941+up,.182*body,.14],[.952+up,.183*body,.141],[.975+up,.182*body,.139],[1.006+up,.176*body,.137],[1.019+up,.179*body,.139]],[tone(belt,.74),belt,tone(belt,1.09),tone(belt,.79)],g,.019,priest?21:30);
 if(custom&&!priest){
   let point=i=>[.057*body+.037*cos(TAU*i/14),.979+up+.032*sin(TAU*i/14),-.137+.008*cos(TAU*i/14)];
   for(let j=0;j<14;j++)beam(point(j),point(j+1),.005,0xb7844a,29,5)
 }
 for(let s of [-1,1]){
   let u=-s*power*sin(stridePhase-.164),X=(veil?.156:.168)*s*body+roll;
   let shoulder=[X,1.353+up,.059*u+lean],arm=[s*.226*body+roll,1.194+up,.112*u+lean],elbow=[s*.236*body+roll,1.054+up+.02*abs(u),.174*u+.023+lean];
   let wrist=[s*.253*body+roll,.816+up+.103*abs(u),.301*u-.115+lean+.018*s*sin(t*.87+id)+.016*transfer];
   if(run){elbow[2]+=run*(.112*u+.061);wrist[1]+=run*(.214-.191*u);wrist[2]-=run*(.093+.077*u)}
   if(rider){
     arm=[s*.21+roll,1.198,-.081+lean];elbow=[s*.231+roll,1.082,-.139+lean];wrist=[s*.11,1.177+.013*sin(t*3+s)-.025*pose.power*cos(pose.cycle),-.39+lean*.38]
   }
   else if(s===1&&gesture>0){
    elbow[0]+=.132*gesture;elbow[1]+=.16*gesture;elbow[2]-=.105*gesture;
    wrist[0]+=gesture*(.149+.052*sin(t*5.2+id)-.137*voice);wrist[1]+=(.652-voice*(.212+.071*sin(5.7*t+id)))*gesture;wrist[2]-=(.131+.118*voice)*gesture
   }
   if(pose.busy){
    const f=pose.busy,w=t*(pose.role==='weaver'?2.5:3.1)+s;
    elbow[2]-=f*.145;wrist[1]+=f*(.286+.062*sin(w));
    wrist[0]+=f*(.13*cos(w)-s*.094);wrist[2]-=f*(.211+.043*sin(w))
   }
   if(guard&&s===1&&!rider&&!barefoot){
    elbow[0]+=.063;wrist[0]+=.092
   }
   // Blend the leading shoulder cap into the mantle as the arm swings.
   if(custom){
     oval(...shoulder,.083,.073,.085,cloth,10);
     limb(shoulder,elbow,.062,cloth,.058)
   }
   let sleeve=[];
   for(let [h,r,d,contrast]of [[-.182,.023,.044,.94],[-.125,.06,.079,.98],[0,.085,.098,1],[.25,.079,.095,.97],[.32,.084,.091,.92],[.46,.078,.09,.96],[.732,.074,.089,.985],[.839,.079,.087,1.02],[.89,.078,.089,.84],[.938,.077,.09,.99],[1,.08,.09,.97]]){
     let k=clamp(h,0,1),j=.5-abs(k-.5);
     let dx=mix(shoulder[0],elbow[0],k)+j*.018*s,dy=mix(shoulder[1],elbow[1],h),dz=mix(shoulder[2],elbow[2],k)+j*.012;
     sleeve.push([dy,r,d,dx,dz])
   }
   form(sleeve.reverse(),[tone(cloth,.96),hero?mantle:edge,tone(cloth,.81),cloth,cloth,cloth,tone(cloth,.96),cloth,cloth,cloth],custom?18:9,.059,21);
   let mid=[.5*(elbow[0]+wrist[0]),mix(elbow[1],wrist[1],.34),mix(elbow[2],wrist[2],.34)];
   if(priest||veil){
     limb(elbow,wrist,.076,cloth,.05);
     if(custom){
       oval(...elbow,.074,.069,.072,cloth,8);
       limb(wrist,wrist.map((v,i)=>mix(v,elbow[i],.085)),.052,edge,.052)
     }
   }
   else{
    limb(elbow,mid,.051,skin,.05);limb(mid,wrist,.05,skin,.031);
    if(custom)oval(...elbow,.048,.052,.051,skin,8);

   }
   // Rotate the palm into the prevailing gesture. The fingers bend from
   // knuckle through the two interphalangeal joints toward the reins.
   let wave=s===1?gesture:0,curlHand=rider?1:.23+.37*run+.09*sin(t*3+s);
   let spreadHand=wave*.82;
   let wristAxis=atan2(elbow[2]-wrist[2],elbow[1]-wrist[1]);
   let pitch=rider?1.26:mix(clamp(wristAxis,-.37,2.19),2.74-.49*voice,wave);
   let center=[wrist[0],wrist[1],wrist[2]];
   let palm=(l,w,z)=>{
     let a=z*cos(spreadHand)+w*sin(spreadHand),b=w*cos(spreadHand)-z*sin(spreadHand);
     return [center[0]+s*b,center[1]-l*cos(pitch)-a*sin(pitch),center[2]-l*sin(pitch)+a*cos(pitch)]
   };
   let p=palm(.039,0,0);
   if(pose.courier&&s===-1){
    const [x,y,z]=p;
    oval(x-.062,y-.112,z,.146,.138,.137,0x17579b,16);
    for(let j=0;j<6;j++){
     let pt=a=>[x-.06+.146*cos(a),y-.11+.133*sin(a)*cos(j*.57),z+.139*sin(a)*sin(.57*j)];
     for(let i=0;i<17;i++)beam(pt(i*TAU/17),pt((i+1)*TAU/17),.009,j%2?0x498fc3:0x2968a6,21,4)
    }
   }
   oval(...p,.031+.012*wave,.046,.041,skin,custom?9:6);
   if(custom){
     for(let j=0;j<4;j++){
       let base=(j-1.5)*.019,p0=palm(.058,.004,base),len=[.075,.084,.079,.064][j];
       let bend=curlHand*(1-.8*wave)+.045*j,ang=-.1+.32*bend,h=.058,l=.004;
       for(let i=0;i<3;i++){
         ang+=[.27,1.72,.81][i]*bend;
         h+=len*[.51,.31,.18][i]*cos(ang);
         l-=len*[.51,.31,.18][i]*sin(ang);
         let p1=palm(h,l,base*(1+wave*(i+1)*.123));
         beam(p0,p1,.0104-i*.0011,skin,23,6,i===2?.003:.0096-i*.001);p0=p1
       }
     }
     let thumb=palm(.049,-.017,-.045);
     beam(palm(.014,0,-.016),thumb,.019,skin,23,7,.013);
     beam(thumb,palm(.081,-.034,-.05-.022*wave),.014,skin,23,7,.007)
   }else limb(p,palm(.117,-.009,.002),.03,skin,.018)
 }
 // The chin opens in time with conversational syllables. The entire neck
 // below the jaw stays anchored to the collar as the eyes follow a visitor.
 const portrait=custom;
 const sculpt=portrait&&(typeof smallHead!=='undefined'&&economy()&&!hero&&!voice&&!pose.nearFace?smallHead:faceSculpt);
 const anatomical=sculpt&&sculpt.headRig===2;

 const syllable=voice*max(0,.34+.39*sin(22*t+id)+.26*sin(34*t+id*3)+.11*cos(8*t));
 const jaw=.009*syllable,smile=.001+.0028*voice+.0013*sin(.92*t+id);
 let X=roll,Y=up+.014+(pose.nod||0)*.43,Z=lean-.018;
 let neck=veil?.053:.061;
 form([[1.435+up,.082,.071,X,Z+.013],[1.478+up,neck,.06,X,Z+.017],[1.562+Y,neck,.067,X,Z+.009]],skin,custom?19:9);
 let headStart=dynamic.used;
 // Parametric strips carry smooth per-vertex lighting, even where the fold
 // density is reduced. The tangent order determines the surface orientation.
 function sheet(cols,rows,pt,color,texture,dir=1){
   let grid=[];
   for(let j=0;j<=rows;j++){
    let row=[];for(let i=0;i<=cols;i++)row.push(pt(i/cols,j/rows,i,j));
    grid.push(row)
   }
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     let a=grid[j][max(0,i-1)],b=grid[j][min(cols,i+1)],c=grid[max(0,j-1)][i],d=grid[min(rows,j+1)][i];
     let u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],l=d[0]-c[0],m=d[1]-c[1],n=d[2]-c[2];
     let x=v*n-w*m,y=w*l-u*n,z=u*m-v*l,f=dir/(sqrt(x*x+y*y+z*z)||1);
     grid[j][i][6]=normalKey(x*f,y*f,z*f)
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     let a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i],col=typeof color==='function'?color(i,j):color;
     face(a,dir>0?b:d,c,dir>0?d:b,col,typeof texture==='function'?texture(i,j):texture)
   }
 }
 const widthFace=veil?.94:1+.07*cos(id*1.491),browLift=.0018*sin(t*.89+id)+voice*.003*sin(7*t+id);
 const mouth=1.522+.002*cos(id*1.58);
 if(portrait){
  const {b,temp}=sculpt;
  const blink=1-smooth(.976,.998,sin(t*1.66+id*4.77));
  let red=(skin>>16)/201,green=(skin>>8&255)/201,blue=(skin&255)/201;
  for(let i=0,j=0;i<b.length;i+=9,j+=10){
    let w=b[i],h=b[i+1],d=b[i+2],r=abs(w);
    let chin=smooth(1.567,1.478,h),brow=smooth(1.605,1.626,h);
    let lip=smooth(1.536,1.514,h)*smooth(-.056,-.096,d);
    let nose=smooth(.027,.011,r)*smooth(1.535,1.55,h)*smooth(1.597,1.569,h);
    let cheek=smooth(1.53,1.553,h)*smooth(1.58,1.563,h)*smooth(.039,.076,r);
    let shade=1-.16*smooth(1.631,1.67,h)-.16*chin*clamp((d+.083)*14,0,1)-.08*cheek;
    temp[j]=X+w*(widthFace+chin*(veil?-.081:.111*sin(id*5.91))+.03*brow-.076*cheek);
    temp[j+1]=Y+h+.009*chin*cos(id*2.149)-jaw*lip;
    temp[j+2]=Z+d+.003*chin*sin(id*4.85)+.002*cheek+.006*nose*cos(id*3.77);
    if(anatomical&&d<-.061){
      // Move the actual lid loops and lower lip. Keep the cheek, nasal bridge
      // and upper lip anchored as the mandible opens.
      if(blink<1&&r<.062&&h>1.563&&h<1.606){
        const influence=(1-blink)*smooth(.019,.007,abs(h-1.584))*smooth(.024,.014,abs(r-.034))*smooth(-.07,-.097,d);
        temp[j+1]+=(1.583-h)*influence;
        temp[j+2]-=.0011*influence
      }
      if(h<1.54&&r<.055){
        const v=smooth(.05,.023,r)*smooth(-.075,-.106,d),part=smooth(1.523,1.521,h);
        temp[j+1]+=v*(jaw*(lip-part)+smile*min(1,r*r/.000652)*smooth(.022,.006,abs(h-1.522)));
      }
    }
    temp[j+3]=w*10;temp[j+4]=h*9;
    temp[j+5]=red*b[i+6]*shade;temp[j+6]=green*b[i+7]*shade;temp[j+7]=blue*b[i+8]*shade;
    temp[j+8]=23;temp[j+9]=normalKey(b[i+3],b[i+4],b[i+5])
  }
  emitSculpt(sculpt);
  let gaze=.0015*sin(t*.77+id)+.0013*sin(t*2+id);
  for(let s of [-1,1]){
   if(anatomical){
     // A curved eye behind the open rim of the eyelids. The skin occludes
     // the iris when the head turns or the lids close.
     const eye=X+s*.034*widthFace,iy=Y+1.5844,iz=Z-.08285;
     function cornea(x,y){
       return iz-sqrt(max(.000001,.000306-x*x-y*y))
     }
     sheet(16,8,(u,v)=>{
       const x=(u-.5)*.034,y=(v-.5)*.017;
       return [eye+x,iy+y,cornea(x,y)]
     },0xcfb899,23,-1);
     if(blink>.1){
       sheet(16,4,(u,v,i,j)=>{
         const a=TAU*u,r=[0,.0028,.0038,.0052,.0059][j],l=gaze+r*cos(a),h=r*sin(a);
         return [eye+l,iy+h,cornea(l,h)-.00028]
       },(i,j)=>j===0?0x1b110a:j===3?0x271910:tone(id%7===1?0x765531:0x553825,.92+.12*cos(i*3.78)),23,-1);
       if(blink>.55)oval(eye+gaze+.0018,iy+.0018,cornea(gaze+.0018,.0018)-.00046,.00083,.00079,.00044,white,5)
     }
     sheet(16,3,(u,v)=>{
       const h=1.6005+.005*sin(PI*u)-.0016*u+browLift*(1-u)+.0005*sin(43*u+v+id);
       const depth=.115-.011*u-.014*u*u-.005*u**6;
       return [X+s*(.013+.05*u)*widthFace,Y+h+(v-.5)*(.0015+.0046*smooth(0,.105,u)+.0018*sin(PI*u)-.0055*u**2),Z-depth-.001*sin(v*PI),1.12+.31*cos(80*u+v*2),u*.9,v*.19]
     },hair,32,-s);
     continue
   }
   const lid=(u,v)=>{
    let a=sin(PI*u),k=v<.5?-.0032:.0046;
    return [X+s*(.018+.034*u)*widthFace,Y+1.583+.0019*u+a*k*blink,Z-.104+.012*u*u-.003*a]
   };
   sheet(10,3,(u,v)=>{
     let p=lid(u,0),q=lid(u,1);p[1]=mix(p[1],q[1],v);p[2]-=.0014*sin(PI*v);
     return p
   },0xdbc5a7,0,-s);
   let iris=X+s*.035*widthFace+gaze;
   if(blink>.12){
     oval(iris,Y+1.584,Z-.1045,.006,.0051*blink,.0033,id%7===1?0x684525:0x4a3021,9);
     oval(iris,Y+1.5845,Z-.1073,.0033,.0039*blink,.0015,0x160e0a,7);
     if(blink>.65)oval(iris+.0017,Y+1.586,Z-.109,.00115,.0012,.0007,white,5)
   }
   for(let side of [-1,1])sheet(10,2,(u,v)=>{
     let p=lid(u,side);p[1]+=v*side*(.001+.004*sin(PI*u));p[2]+=.003*v*v-.0016;
     return p
   },(i,j)=>j?skin:side===1?hair:tone(skin,.63),23,-s*side);
   sheet(8,2,(u,v)=>{
     let h=1.6+.005*sin(PI*u)-.002*u+browLift*(1-u);
     return [X+s*(.014+.047*u)*widthFace,Y+h+(v-.5)*(.007+.002*sin(PI*u)-.006*u**3),Z-.107+.024*u*u-.001*sin(v*PI)]
   },hair,32,-s);
   oval(X+.011*s,Y+1.543,Z-.117+.004*cos(id*3.77),.003,.0018,.003,0x582e1f,6)
  }
  // Cupid's bow, moist lower lip, recessed oral cavity and a line of teeth.
  if(anatomical){
    if(jaw>.001)sheet(16,3,(u,v,i,j)=>{
      const k=2*u-1,w=1-k*k,h=1.522+smile*k*k+.009*smooth(1.567,1.478,1.522)*cos(id*2.149);
      return [X+.024*k*widthFace,Y+h+w*[.0025,-.001,-min(.003,jaw*.43),-jaw-.002][j],Z-.108+.007*k*k+.003*smooth(1.567,1.478,1.522)*sin(id*4.85)]
    },(i,j)=>j===1&&jaw>.003&&i>2&&i<13?0xceae91:0x3c1914,23)
  }else sheet(16,6,(u,v,i,j)=>{
    let k=2*u-1,w=1-k*k,h=mouth+smile*k*k;
    let dy=[.004+.002*sin(abs(k)*6),.002,.0007,-jaw*.22,-jaw-.0007,-jaw-.0038,-jaw-.006][j];
    let deep=[.108,.114,.113,.112,.112,.114,.106][j];
    return [X+.027*k*widthFace,Y+h+w*dy,Z-deep+.009*k*k]
  },(i,j)=>[0x904735,0x853c33,jaw>.003&&i>3&&i<12?0xe6c7a8:0x512820,0x3c1c18,0xa85543,0xb36550][j],23)
 }else{
  form([[1.477+Y,.034,.045,X,Z-.052],[1.505+Y,.064,.079,X,Z-.031],[1.554+Y,.079,.099,X,Z-.012],[1.603+Y,.089,.106,X,Z],[1.65+Y,.087,.107,X,Z],[1.703+Y,.063,.08,X,Z]],skin);
  for(let s of [-1,1]){
   oval(X+s*.085,Y+1.561,Z+.004,.015,.032,.018,skin,5);
   oval(X+s*.036,Y+1.584,Z-.103,.016,.005,.006,0xdbbe9c,5);
   oval(X+s*.036,Y+1.584,Z-.108,.006,.005,.003,0x342219,5);
   limb([X+s*.015,Y+1.601,Z-.108],[X+s*.055,Y+1.606,Z-.092],.005,hair,.003)
  }
  limb([X,Y+1.598,Z-.102],[X,Y+1.549,Z-.127],.008,skin,.015);
  oval(X,Y+1.522-jaw*.5,Z-.111,.026,.003+jaw*.5,.004,0x783930,7)
 }
 if(beard){
   let len=hero?guard?.016:.031:.006+id%4*.014;
   sheet(portrait?41:15,portrait?7:4,(u,v)=>{
     let a=2*u-1,b=abs(a),f=cos(a*1.57),ripple=sin(u*114+v*2)+.45*cos(227*u-v*3);
     let h=mix(anatomical?1.51+.068*b**2.24+.021*smooth(.78,.9,b)-.006*smooth(.9,1,b)+.004*sin(14*a)*b+.0016*ripple:1.51+.077*b**3+.006*sin(14*a)*b,1.469-len*f+.034*b*b,v);
     let d=.113-.052*b*b-.060*b**6-.049*v**4+.006*sin(PI*v);
     if(anatomical){
       const taper=1-.32*v*v,side=(.072+.007*b**6+.013*smooth(.78,1,b)*(1-v)**2)*sin(a*1.51)*taper;
       const dome=.115-.033*b*b-.033*b**4-.006*b**9-.055*v**3*(1-.55*b*b)+.004*sin(PI*v)-.009*smooth(.86,1,b)*(1-v)**2;
       const thickness=1.04+.24*ripple-.14*v+.16*sin(141*u+3*v);
       return [X+side*widthFace,Y+h-.58*jaw+.002*ripple*v,Z-dome-.002*ripple,thickness,u*2.3,v*.86]
     }
     return [X+.084*sin(a*1.52)*widthFace*(1-.26*v*v),Y+h-.44*jaw+.002*ripple*v,Z-d-.002*ripple,1+.12*ripple-.15*v,u*2.3,v*.82]
   },hair,32);
   if(anatomical)for(let s of [-1,1])sheet(9,6,(u,v)=>{
     let z=-.065+.013*u+.03*v+.01*u*v+.009*sin(v*PI)+.0008*sin(22*v+u),rad=.074+.006*u+.015*sin(v*PI*.64)+.001*sin(42*u+v*3);
     return [X+s*rad*widthFace,Y+1.566+.061*v+.002*sin(36*u)*v,Z+z,.89+.19*sin(34*u+v),u*.23,v*.36]
   },hair,32,-s);
   if(anatomical)sheet(38,4,(u,v)=>{
     let a=2*u-1,b=abs(a),f=cos(a*1.57),ripple=sin(u*114+2)+.45*cos(227*u-3);
     let d=.115-.033*b*b-.033*b**4-.006*b**9-.055*(1-.55*b*b);
     let h=1.469-len*f+.034*b*b-.58*jaw+.002*ripple;
     return [X+(.072+.007*b**6)*sin(a*1.51)*.68*widthFace*(1-.38*v),Y+h+.07*v**1.7,Z-(d+.002*ripple)*(1-v),.84-.29*v,u*2.3,.86+v*.18]
   },tone(hair,.92),32,-1);
   else if(portrait)sheet(18,3,(u,v)=>{
     let k=2*u-1,f=abs(k);
     return [X+k*.071*widthFace*(1-.25*v),Y+1.471-len*(1-f)+.03*f*f+.039*v-.41*jaw,Z-.075*(1-.8*v)+.062*f*f,1-.32*v,u,v]
   },tone(hair,.89),32,-1);
   for(let s of [-1,1])sheet(portrait?14:6,portrait?4:2,(u,v)=>{
     let a=u+.15*v*u;
     if(anatomical){
       const h=1.537-.019*a**1.42-.008*v-.004*sin(u*PI)*v-.005*v*u;
       return [X+s*(.041*a)*widthFace,Y+h-.0009*sin(32*u+v),Z-.117+.011*a*a-.003*sin(v*PI)+.002*a-.001*cos(34*u+v),.92+.2*sin(44*u),u*.64,v*.28]
     }
     return [X+s*(.0007+.043*a)*widthFace,Y+1.539-.016*a**1.25-.009*v-.006*sin(u*PI)*v-.005*v*u,Z-.115+.01*a*a-.004*sin(v*PI),.9+.17*sin(38*u),u*.6,v*.27]
   },hair,32,s)
 }
 // A swept crown with asymmetric parting. Each narrow raised lock curves
 // down to the hairline, tapers against its neighbours and follows the nape.
 let curl=hero?guard?.56:.91:veil||priest?.15:.33+.3*(id%3),long=hero?guard?.026:.058:.023*(id%4);
 const part=hero?-.16:.32*sin(7*id),recede=!priest&&!veil&&id%4===1?.024:0;
 let locks=portrait?54:16;
 function cap(u,v){
   let a=u*TAU+(.19+part)*sin(v*PI)+.077*sin(3*v+id)*v;
   let front=max(0,-sin(a)),back=max(0,sin(a));
   let level=1.576+(.076+recede)*front**.52+.012*front*cos(id*1.87+a*4)-(.04+long)*back+.006*sin(a*7+id);
   let reach=.136+.012*curl,drop=1.61-level;
   let theta=v*(1.57+Math.asin(clamp(drop/reach,-.88,.86)));
   let wave=sin(28*u*PI+(3+6*part)*v+sin(7*v+3*u*PI)*curl)+.47*cos(52*PI*u-6*v);
   let dr=(.002+.0047*curl)*wave*sin(PI*v*.87);
   let w=sin(theta)*(1+.032*curl)+dr*8+.14*back*v**4;
   return [X+.099*widthFace*cos(a)*w,Y+1.61+reach*cos(theta)+dr,Z+.009+(anatomical?.124:.118)*sin(a)*w,.92+.123*wave,u*2,v*1.5]
 }
 sheet(veil||priest?16:locks,portrait&&!veil&&!priest?10:5,cap,hair,32,1);
 if(priest){
  form([[1.624+Y,.109,.127,X,Z],[1.635+Y,.114,.132,X,Z],[1.643+Y,.116,.133,X,Z],[1.661+Y,.115,.135,X,Z],[1.673+Y,.117,.136,X,Z],[1.689+Y,.114,.133,X,Z],[1.724+Y,.096,.112,X,Z],[1.749+Y,.059,.077,X,Z],[1.756+Y,.001,.001,X,Z]],[ivory,white,0xefe0c5,white,0xe8dbbd,white,ivory,white],custom?26:11,.011,21)
 }else if(veil){
   let n=portrait?28:11;
   sheet(n,portrait?14:6,(u,v)=>{
     let a=PI*(1.614*u-.307),forward=max(0,-sin(a)),s=smooth(.02,.26,v),q=smooth(.31,.73,v);
     let f=sin(a*8+1.7*v)+.55*cos(a*14-1.84*v)+.36*sin(a*22+3*v);
     let radius=.0001+.124*s+.132*q+.012*f*(.055+v);
     let h=1.762-.113*v-.456*v*v-.038*q*sin(PI*u)+.012*v*v*f;
     let px=X+radius*cos(a),pz=Z+(.024*s+radius)*sin(a)+.044*q;
     return [px,Y+h-forward*.015*(1-s)*s,pz-.071*(1-s)+.018*v*v*sin(2*t+u*PI),.99+f*.087,u*3.2,v*2.7]
   },i=>i===0||i===n-1?edge:i===1||i===n-2?tone(mantle,.76):mantle,i=>i===0||i===n-1?31:21);
 }else if(portrait){
   for(let i=0;i<26;i++){
     let k=i/26,start=.32+.18*cos(i*3.76);
     sheet(3,5,(u,v)=>{
       let at=k+(u-.5)*.055*(1-v**4)+.01*sin(v*5+i*3);
       let p=cap(at,mix(start,1.024+.021*sin(i*4),v)),a=TAU*at;
       let rise=.009*sin(u*PI)*sin(v*2.8)+.001;
       p[0]+=rise*cos(a);p[1]+=rise*(1-v);p[2]+=rise*sin(a);
       p[4]=u*.13+i*.3;p[5]=v*.65;return p
     },tone(hair,1.19+.16*sin(i*3.17)),32)
   }
 }
 // Tied wool fillet. Keep both loose ends in head space as he turns.
 if(guard){
  form([[1.607,.098,.114],[1.618,.108,.125],[1.637,.111,.13],[1.648,.108,.125],[1.654,.104,.118]].map(([h,a,b])=>[h+Y,a,b,X,Z+.004]),[0x854735,0xad6045,0x8f4c36,0xbf7951],26,.012,21);
  oval(X-.034,Y+1.626,Z+.131,.03,.025,.026,0x893e28,9);
  for(let k of [-1,1])sheet(4,8,(u,v)=>[X-.038+.041*v*k+.029*(u-.5),Y+1.627-(.157+.032*k)*v+.011*u*v,Z+.138+.049*v+.005*sin(6*u+v*8)+.022*v*sin(4*t+k)+.07*power*v],0xa85333,21)
 }
 let headEnd=dynamic.used;
 if(guard){
  // Wide belt, a doubled woven shoulder panel and a strong bound edge.
  form([[.916+up,.199,.16],[.93+up,.198,.157],[.98+up,.195,.15],[1.035+up,.194,.155],[1.044+up,.195,.159]],[0x3a211c,0x723a22,0x593226,0xac723f],30,.016,30);
  for(let s of [-1,1]){
   sheet(14,16,(u,v)=>{
    const a=(v-.5)*PI*1.12,r=.155-.031*u;
    return [roll+s*(.081+.176*u),1.313+.155*cos(a)-.041*u+up+.005*cos(34*u),lean+sin(a)*r-s*twist*u,1+.079*cos(42*u),u,v*2]
   },(i,j)=>i===0||i===13||j===0||j===15?0xaa7747:i===2?0x703725:0x593423,30,s)
  }
 }
 if(!priest&&!veil&&(hero||id%4!==0)){
  // Folded mantle. Tuck the front at the waist and let the loose back
  // and individual threads follow the hips with a phase delay.
  const n=custom?30:10;
  for(let sign of [-1,1]){
    let back=sign===1;
    function shawl(a,v){
      // The two panels share the exact same curved seam over the clavicle.
      let spread=smooth(.09,.83,v),drop=smooth(.13,1,v);
      let first=(hero?-.286:-.258)+.043*smooth(0,.46,v)-(back?.026:-.064)*drop;
      let last=-.078+(hero?(guard?.323:.288):.263)*spread;
      let xx=mix(first,last,a)*body;
      let arc=a+.037*sin(a*PI)*sin(2.3*v+.61)+.019*v*sin(4*a+t*1.7);
      let fold=sin(arc*TAU*7+v)*.008+cos(arc*21+v*2.2)*.009+.004*sin(arc*TAU*12+v*2);
      let top=1.414+.055*a+.015*sin(PI*a)-.037*(1-a)**4;
      let base=back&&guard&&!rider?.69+.061*a-.08*sin(PI*a):back?(rider?.735+.09*a:.456+.444*a-.067*sin(PI*a)):.928+.049*a-.036*sin(PI*a);
      let h=top-.07*smooth(.014,.227,v)-(.407-.023*a)*smooth(.08,.93,v);
      h+=smooth(.54,1,v)*(base-(top-.477+.023*a));
      let across=clamp((h-.97)/.41,0,1),loose=back?smooth(.49,1,v):0;
      let drift=loose*(.021*breeze(t)*sin(t*2.28+a*4)+.03*step+.058*run+.065*power+.143*(pose.power||0)+.043*(pose.power||0)*sin(v*6+a*4-t*5));
      let depth=.157+fold+.019*sin(PI*a)-.022*smooth(.115,.248,abs(xx));
      depth+=.113*loose+.043*loose*power;
      let dz=sign*depth*sin(1.57*clamp(v/.254,0,1));
      if(!back)dz+=(hero?-.016:.079)*smooth(.76,1,v);
      let z0=lean*across-twist*xx*across*4.5+dz+drift;
      return [xx+roll*across-(rider?.05:0)*loose,h+up+.009*v*sin(a*18+t*2)+fold*.28-.014*xx*step*across,z0,.946+fold*6.4-.059*cos(arc*58+v)+.033*cos(v*24),a*2.32,v*3.46]
    }
    let levels=custom?[0,.05,.105,.148,.2,.256,.342,.416,.502,.595,.69,.777,.855,.89,.909,.946,.96,.985,1]:[0,.1,.21,.36,.52,.7,.9,.95,1];
    const last=levels.length-1;
    sheet(n,last,(a,v,i,j)=>shawl(a,levels[j]),
     (i,j)=>i===n-1||j===last-2||j===last-4||i===0?edge:j===last-1?tone(mantle,.77):mantle,
     (i,j)=>i===n-1||j===last-3?31:21,-sign);
    if(hero){
      // Four loose corners, attached to the moving cloth at the seam.
      for(let edgeIndex of [0,1]){
       const start=shawl(edgeIndex,1),side=edgeIndex?1:-1;
       let point=(u,k)=>[start[0]+(side*.023+.013*sin(2.56*t+sign)+k*.0039)*u+.002*sin(k+u*32),
        start[1]-u*(.163+.008*k)+u*u*(.027*power+.017*run),
        start[2]+sign*(.016*u+.003*cos(k+u*27))+.009*u*sin(4*t+k)+power*(.078+.046*run)*u*u];
       for(let j=0;j<4;j++)beam(point(j*.12,0),point((j+1)*.12,0),.0073,j===1?0x315a78:0xe3d5ab,21,6,.0051);
       for(let k=-2;k<=2;k++)for(let j=0;j<3;j++)
         beam(point(.48+j*.17,k),point(.65+j*.17,k),.0032,k===1?0x346694:0xf5e5ba,21,4,.0022)
      }
      if(back&&sealWon){
       let [u,h,d]=shawl(.74,.515);
       oval(u,h,d+.024,.049,.046,.013,0xb77a36,14);
       for(let s of [-1,1])oval(u+.012*s,h+.008,d+.04,.012,.02,.006,glint,8);
       oval(u,h-.017,d+.04,.009,.011,.005,0x683520,7)
      }
    }
    if(custom&&back)for(let j=0;j<=n;j++){
      let p=shawl(j/n,1),b=[p[0]+.004*sin(1.55*j),p[1]-.013,p[2]+.004];
      let tip=[b[0]+.007*sin(t*3+j*.34),b[1]-.025-.01*cos(3*j),b[2]+.011*sin(t*3+j*.8)+.022*power];
      beam(p,b,.0043,hero?mantle:edge,21,4,.005);beam(b,tip,.0047,hero||j%3===0?mantle:edge,21,4,.0011)
    }
    if(custom&&!back){
      let [u,h,d]=shawl(.62,.259);
      oval(u,h,d-.023,.025,.026,.009,glint,12);
      oval(u,h,d-.031,.017,.018,.006,0x964c2c,10);
      oval(u,h,d-.037,.008,.008,.004,glint,8)
    }
  }
 }
 if(!barefoot&&(hero||pose.kind==='merchant'||id%5===0)){
   let prev;
   const sway=.022*step+.009*sin(t*2.55+id),lift=(rider?.135:0)+up;
   for(let j=0;j<=19;j++){
    let a=j/19,G=.14-.33*a+roll*(1-a),depth=-.015+.156*sin(1.57*clamp(a/.24,0,1))+.055*sin(PI*a)+.006*cos(a*38)+lean*(1-a)+a*a*(.092+.093*power+.056*run)-.044*rider*a;
    let H=1.425-.432*a-.019*(1-smooth(0,.13,a))+up+(lift-up)*a,pt=d=>[G+d*.023,H-d*.018,depth,.96,d*.062,a*2.5];
    let left=pt(-1),right=pt(1);
    if(prev){
     face(prev[0],left,right,prev[1],0x63321e,30,1,[.06,.07,.995]);
     for(let i=0;i<2;i++)beam(prev[i],i?right:left,.0033,0x976039,30,4)
    }
    prev=[left,right]
   }
   let d=prev[0][2]-.017,k=-.198+sway;
   form([[.819+lift,.047,.022,k,d],[.837+lift,.096,.046,k,d],[.882+lift,.12,.06,k,d],[.968+lift,.123,.053,k,d],[1.041+lift,.081,.044,k,d],[1.053+lift,.048,.012,k,d]],0x71391d,g,.025,30);
   form([[.924+lift,.047,.024,k,d+.062],[.95+lift,.112,.034,k,d+.044],[1.019+lift,.125,.052,k,d+.017],[1.053+lift,.092,.028,k,d]],0x98532d,g,.012,30);
   for(let i=0;i<15;i++)oval(k+.106*cos(PI*i/14),lift+.964-.032*sin(PI*i/14),d+.076,.003,.002,.003,0xd9a86c,4);
   oval(k,.946+lift,d+.088,.015,.015,.006,glint,9);
   if(hero&&typeof parcelState!=='undefined'&&parcelState>=3){
     for(let i=0;i<6;i++){
       let a=i*TAU/6;
       oval(k-.066+.014*cos(a),.961+lift+.014*sin(a),d+.083,.009,.013,.006,i%2?0xf5cf74:0xb7683d,6)
     }
     oval(k-.066,.961+lift,d+.09,.009,.009,.007,glint,9)
   }
   if(hero&&typeof threadWon!=='undefined'&&threadWon){
    for(let i=0;i<6;i++)beam([k,.946+lift,d+.09],[k+.014*sin(t*3+i)+.007*(i-3),.824+lift+.01*cos(i),d+.101+.046*power],.006,i%2?0x316996:0x579fd1,21,5)
   }
 }
 // One closed costume prop in character space. Its silhouette follows the hip,
 // with a smaller, flatter swing while the rider is seated.
 if(guard&&!barefoot){
   const bounce=rider?.03*(pose.power||0)*cos(pose.cycle):.071*step+.013*transfer;
   const angle=(rider?1.079:.57+.18*run)+bounce,ca=cos(angle),sa=sin(angle);
   const outer=rider?.382:.244,sideways=rider?.202:.143+.024*sin(t*2.31)*power;
   const point=(v,u=0,w=0)=>[outer+sideways*v+w+roll*.19,.985+up-v*ca+u*sa,(rider?.018:-.049)+v*sa+u*ca+.02*step];
   const trim=0xbc894b, leather=0x5c3022;
   function band(start,stop,r,d,color,material,ratio=1){
    const ring=(a,v,k)=>point(v,r*cos(a)*k,d*sin(a)*k);
    for(let j=0;j<12;j++){
     const a=TAU*j/12,b=TAU*(j+1)/12;
     face(ring(a,start,1),ring(a,stop,ratio),ring(b,stop,ratio),ring(b,start,1),color,material)
    }
   }
   for(let j of [0,1]){
    let a=[.152+roll*.17,.982+up,.089*(j?1:-1)],b=point(.043+.111*j,.003,-.013);
    beam(a,b,.021,leather,30,8);
    band(.031+.111*j,.059+.111*j,.051,.024,0x8c5936,30);
    oval(...point(.044+.111*j,0,.025),.007,.009,.009,trim,7)
   }
   band(-.019,.576,.049,.021,leather,30,.72);
   band(.576,.647,.0353,.015,0x74402b,30,.13);
   for(let j of [-1,1]){
    beam(point(.001,.045*j),point(.571,.033*j),.0049,0x9a5a34,30,5,.003);
    beam(point(.005,.027*j,.017),point(.576,.019*j,.013),.002,0xb97a45,30,4)
   }
   band(-.023,.008,.054,.025,trim,29,.97);
   band(.525,.537,.039,.019,trim,29);
   band(.575,.644,.037,.017,trim,29,.28);
   oval(...point(.646),.011,.012,.012,trim,8);
   band(-.06,-.026,.065,.035,0x513124,30,.86);
   band(-.066,-.057,.062,.034,trim,29);
   band(-.066,-.084,.06,.032,0x7b462a,30,.42);
   for(let j=0;j<5;j++){
    let v=-.084-.024*j;
    band(v,v-.02,.026,.022,0x603524,30,.89);
    band(v-.02,v-.024,.024,.021,j%2?0xa27a4d:0x352118,30)
   }
   oval(...point(-.226),.039,.044,.043,0x77482a,13);
   band(-.234,-.222,.044,.039,trim,29);
   oval(...point(-.267),.013,.012,.013,trim,9)
 }
 const facing=(pose.look||0)+(hero?.062*sin(t*.85)+.095*transfer-.13*(pose.bank||0):0);
 let si=sin(ang),co=cos(ang),ar=dynamic.v,end=dynamic.used;
 const hcos=cos(facing),hsin=sin(facing),jointCos=cos(ang+facing),jointSin=sin(ang+facing);
 const originX=X*scale,originZ=Z*scale;
 for(let i=i0;i<end;i+=10){
   let l=ar[i]*scale,h=ar[i+1]*scale,f=ar[i+2]*scale;
   let rot=i>=headStart&&i<headEnd?facing:0;
   if(veil&&rot)rot*=smooth(1.402,1.582,ar[i+1]);
   let rc=co,rs=si;
   if(rot){
      let u=l-originX,w=f-originZ,a=hcos,b=hsin;
      rc=jointCos;rs=jointSin;
      if(veil&&rot!==facing){a=cos(rot);b=sin(rot);rc=co*a-si*b;rs=co*b+si*a}
      l=originX+u*a-w*b;f=originZ+w*a+u*b
   }
   let n=ar[i+9],nx=(n>>16)-127,nz=(n&255)-127;

   ar[i+9]=((round(rc*nx-rs*nz)+127)<<16)|(n&65280)|(round(rs*nx+rc*nz)+127);
   ar[i]=x+co*l-si*f;ar[i+1]=y+h;ar[i+2]=z+si*l+co*f;
   if(hero){ar[i+5]*=1.032;ar[i+6]*=1.019}
   if(ar[i+8]===0&&h<1.47&&h>.37&&((abs(l)<.226&&abs(f)<.29)||rider)){
     ar[i+8]=21;ar[i+3]=l*3.4+f*1.9;ar[i+4]=h*3.6+f*.45
   }
 }
 if(liveShadows||rider&&light.direct[0]<.01)return;
 // Cast the figure onto the local plane
 let footY=rider?height(x,z,y):y;
 let lit=field[round((z-footY*SZ+SHZ)*SCALE)*SM+round((x-footY*SX+SHX)*SCALE)]<(footY+.38+128)*256;
 if(!lit&&!rider){
   for(let s of [-1,1]){
     let foot=feet[s>0?1:0],u=x+foot.side*co-foot.zf*si,v=z+foot.side*si+foot.zf*co;
     pillar(u,height(u,v,y)+.014,v,.091,.002,.096,0x8e7866,12,10,.81)
   }
 }
 if(lit){
  for(let i=i0;i<end;i+=10){
   let dh=ar[i+1]-y+(rider?.684:0);
   if(z>125)dh/=clamp(1-(si*SX-co*SZ)*(pose.grade||0),.45,2.8);
   streamVertex(ar[i]-dh*SX,height(ar[i]-dh*SX,ar[i+2]-dh*SZ,y)+(rider?.043:.013),ar[i+2]-dh*SZ,0,0,157,133,116,12,0)
  }
 }
}

// Distant pilgrims use a short silhouette mesh. Keep the near walk cycle fully articulated.
function distant(x,y,z,a,s,c,f,id,gait){
 let priest=c===ivory,veil=!priest&&id%3===1,l=sin(f)*.26*gait,d=sin(a)*.09,u=cos(a)*.09;
 let cloth=priest?0xfff7df:veil||id%3===0?c:0xe9d1a8;
 let h=priest?.115:veil?.14:.28+(id%6)*.06;
 for(let sign of [-1,1]){
  let X=x+u*sign,Z=z+d*sign;
  let hop=gait*max(0,-sign*cos(f)),foot=[X-sign*l*sin(a),y+.052+.12*hop,Z+sign*l*cos(a)];
  let knee=[X-sin(a)*(l*sign*.47-.072*hop),y+.429*s+.084*hop,Z+cos(a)*(l*sign*.47-.072*hop)];
  beam(foot,knee,.036,0xad7652,0,5,.064);
  beam(knee,[X,y+.78*s,Z],.062,0xac714a,0,5,.073);
  beam(foot,[foot[0]+.132*sin(a),foot[1]-.011,foot[2]-.132*cos(a)],.049,onMount(x,z)?0xb98257:0x603720,0,5,.038);
  let elbow=[x+2.54*u*sign+sign*l*.52*sin(a),y+1.06*s,z+2.54*d*sign-sign*l*.52*cos(a)];
  beam([x+2.1*u*sign,y+1.39*s,z+2.1*d*sign],elbow,.088,cloth,0,5,.078);
  beam(elbow,[x+2.68*u*sign+(sign*l+.095)*sin(a),y+.791*s+.047*abs(l),z+2.68*d*sign-(sign*l+.095)*cos(a)],.056,priest||veil?cloth:0xad7652,0,5,.047)
 }
 pillar(x,y+h*s,z,.22*s,(1-h)*s,.16*s,cloth,0,7,.82,0,false);
 pillar(x,y+.953*s,z,.17*s,.06*s,.166*s,priest?0xb59172:0x713f26,0,7,1,0,false);
 pillar(x,y+1.01*s,z,.166*s,.39*s,.215*s,priest||id%4===0?cloth:tone(npcCloth[(id+2)%8],.92),0,7,.79);
 pillar(x,y+1.39*s,z,.064*s,.123*s,.065*s,0xbc865e,0,7,1,0,false);
 pillar(x,y+1.492*s,z,.063*s,.103*s,.103*s,0xad7652,23,8,1.13,0,false);
 pillar(x,y+1.595*s,z,.103*s,.055*s,.1*s,0xb37951,23,8,1.14,0,false);
 if(!veil&&!priest&&id%5!==2)beam([x+.058*sin(a),y+1.485*s,z-.058*cos(a)],[x+.083*sin(a),y+1.565*s,z-.083*cos(a)],.046,0x4a3122,0,6,.062);
 if(!veil)beam([x+.093*sin(a),y+1.61*s,z-.093*cos(a)],[x+.136*sin(a),y+1.569*s,z-.136*cos(a)],.02,0xb88159,0,5,.017);
 pillar(x,y+(veil?1.43:1.634)*s,z,(veil?.182:.11)*s,(veil?.309:.121)*s,.088*s,priest?white:veil?cloth:id%8===5?0x78675e:0x37251e,0,7);
 if(!liveShadows&&field[round((z-y*SZ+SHZ)*SCALE)*SM+round((x-y*SX+SHX)*SCALE)]<(y+.38+128)*256)
 face([x-.2,y+.015,z-.12],[x+.13,y+.015,z+.21],[x+.13-1.74*SX,y+.015,z+.21-1.74*SZ],[x-.2-1.74*SX,y+.015,z-.12-1.74*SZ],0x9b8575,12)
}
function actors(p,t,cam,show){
 const limited=economy();dynamic=streamMesh;dynamic.used=0;
 if(p.riding)horse(p,t,!show);
 else if(show)person(p.x,p.y,p.z,p.heading,p.phase,p.gait,1,white,true,t,0,p);
 if(restingHorse&&hypot(restingHorse.x-p.x,restingHorse.z-p.z)<47)horse(restingHorse,t);
 tracks(cam);
 for(let n of crowd){
  let {x,z,angle,id}=n,dx=x-cam.x,dz=z-cam.z;
  const r2=dx*dx+dz*dz;
  if(r2>(limited?3300:8200)||r2<.39*.39)continue;
  const dep=dx*cam.si-dz*cam.co,side=abs(dx*cam.co+dz*cam.si);
  if(dep<-.4||side>cam.fw*(dep+4)+2||!activeWalker(n))continue;
  if(side<.59&&sqrt(r2)<hypot(p.x-cam.x,p.z-cam.z)-.4)continue;
  let y=n.visualY??n.y;
  n.close=!!n.talk||dx*dx+dz*dz<(limited?8:23);
  n.nearFace=dx*dx+dz*dz<2.56;
  if(dx*dx+dz*dz>(limited?54:153)){distant(x,y,z,angle,n.s,n.color,n.phase,n.appearance??id,n.gait);continue}
  person(x,y,z,angle,n.phase,n.gait,n.s,n.color,false,t,n.appearance??id,n)
 }
 if(solar.alt>0)for(let i=0;i<26;i++){
  let a=t*.076+i*4.81,r=33+i*2.42,x=sin(a)*r,y=23+11*sin(i*1.676)+sin(a)*3,z=cos(a)*r+45;
  for(let s of [-1,1]){
   let tip=sin(t*6+i)*.33;
   face([x,y,z],[x+.17,y-.05,z+.33],[x+s*.65,y+tip,z+.22],null,0x453533,0)
  }
 }
 meadow(cam,t);valleyWildlife(t,cam);splashCourt(t,cam);tradeMotion(t,cam);if(typeof drawThread==='function')drawThread(t);if(typeof signalPosts==='function')signalPosts(t,cam);
 let end=burning(t,cam),v=dynamic.v.subarray(0,dynamic.used);v.opaque=end;dynamic=null;return v
}
