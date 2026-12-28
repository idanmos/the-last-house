// light.js
'use strict';
// Jerusalem civil time
let hour=liveTime(),flow=true,skyStamp=-1,skyVersion=0,fieldVersion=0;
const light={ambient:[.71,.76,.88],direct:[.79,.66,.42],haze:[245,218,190],flame:0,sun:[-.57,.68,.46]};
const stops=[
 // time, skylight, direct light, mist, horizon, lower sky, zenith, clouds, lamp strength
 [0,[.232,.284,.43],[.112,.156,.234],[39,56,93],[55,77,120],[18,35,72],[4,10,33],[72,83,128],1],
 [4.7,[.17,.235,.405],[.07,.12,.16],[50,63,99],[92,92,140],[26,44,90],[6,15,41],[74,86,132],1],
 [5.6,[.46,.42,.52],[.25,.155,.09],[190,120,120],[250,141,85],[128,88,135],[34,49,90],[213,123,131],.98],
 [6.5,[.71,.59,.62],[.75,.45,.17],[244,179,139],[255,202,140],[237,149,127],[83,112,158],[255,191,148],.45],
 [8,[.71,.75,.84],[.78,.63,.38],[245,215,186],[255,232,189],[146,197,222],[57,135,188],[254,244,225],0],
 [12,[.71,.76,.88],[.79,.66,.42],[245,218,190],[255,234,196],[146,201,224],[46,131,184],[255,248,235],0],
 [15.6,[.73,.73,.81],[.79,.62,.37],[245,205,164],[255,223,168],[147,191,209],[47,118,171],[255,238,207],0],
 [16.7,[.76,.645,.66],[.84,.54,.25],[251,171,124],[255,185,98],[247,151,118],[64,85,150],[255,182,116],.08],
 [17.35,[.74,.565,.565],[.87,.47,.19],[237,139,103],[255,151,68],[243,113,96],[57,57,127],[255,165,107],.78],
 [18,[.555,.428,.51],[.45,.21,.13],[189,99,98],[255,116,51],[179,74,114],[38,37,89],[236,98,95],1],
 [18.7,[.32,.319,.46],[.09,.08,.12],[94,75,119],[184,82,100],[78,55,117],[12,24,61],[134,77,127],1],
 [19.6,[.253,.301,.465],[.124,.155,.228],[53,65,112],[78,78,130],[30,45,95],[5,13,42],[77,77,120],1],
 [24,[.232,.284,.43],[.112,.156,.234],[39,56,93],[55,77,120],[18,35,72],[4,10,33],[72,83,128],1]
];
function smooth(a,b,x){let k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)}
const clouds=new Uint8Array(262144),stars=new Uint8Array(262144),sines=new Float32Array(1024),cosines=new Float32Array(1024);
function atmosphere(){
 const n=textures[T.cloud][0],oldSeed=seed;
 function sample(u,v){let x=floor(u),y=floor(v),l=x&255,r=(x+1)&255,a=(y&255)*256,b=((y+1)&255)*256;return mix(mix(n[l+a],n[r+a],u-x),mix(n[l+b],n[r+b],u-x),v-y)/255}
 for(let i=0;i<1024;i++){let a=(i/1024-.5)*TAU;sines[i]=sin(a);cosines[i]=cos(a)}
 for(let j=0;j<256;j++)for(let i=0;i<1024;i++){
   let h=j/255,l=45/(.045+h),u=sines[i]*l,v=cosines[i]*l;
   clouds[j*1024+i]=clamp((sample(u+71,v+106)*.77+sample(u*2.9,v*2.9)*.23-.46)*4.2,0,.92)*min(1,h*7)*255;
 }
 for(let i=0;i<1380;i++){
  let k=floor(range(1024*28,1024*250)),v=range(87,255);stars[k]=v;
  if(v>207)for(let d of [-1,1,1024,-1024])stars[k+d]=v*.2
 }
 seed=oldSeed;return new Uint32Array(262144)
}
function paintSky(low,mid,high,cloud,h){
 let night=1-smooth(-12,-1,solar.alt),sunY=solar.y+(solar.alt>-1?.009*(1-smooth(-1,5,solar.alt)):0);
 let [moonX,moonY,moonZ]=solar.moon,scale=1;
 let norm=sqrt(max(0,1-sunY*sunY))/(hypot(solar.x,solar.z)||1);
 let sunPower=smooth(-.12,.012,sunY),sx=solar.x*norm,sz=solar.z*norm,gold=1-smooth(.09,.5,sunY);
 for(let j=0;j<256;j++){
  let y=j/255,k=sqrt(1-y*y),t=pow(clamp(y/.31,0,1),.78),v=smooth(.17,.91,y);
  let r0=mix(mix(low[0],mid[0],t),high[0],v),g0=mix(mix(low[1],mid[1],t),high[1],v),b0=mix(mix(low[2],mid[2],t),high[2],v);
  let cx=cloud[0]-r0,cy=cloud[1]-g0,cz=cloud[2]-b0;
  for(let i=0;i<1024;i++){
    let index=j*1024+i,x=sines[i]*k,z=cosines[i]*k;
    let c=clouds[index]*(1-.64*night)/255;
    let r=r0+cx*c,g=g0+cy*c,b=b0+cz*c;
    if(sunPower>0){
     let d=max(0,1-(x*sx+y*sunY+z*sz));
     let glow=sunPower*(1-c*.52)*(.55/(1+13*d)+.48/(1+135*d)+.64/(1+590*d));
     r+=glow*(78+gold*53);g+=glow*77;b+=glow*(46-gold*28);
     if(d<.00014&&solar.alt>-.84){let hot=1-smooth(.00004,.00014,d);r=mix(r,255,hot);g=mix(g,255,hot);b=mix(b,215,hot)}
    }
    if(night>0){
     let d=max(0,1-((x*moonX+z*moonZ)*scale+y*moonY)),a=night*(1-c);
     let star=stars[index]*a*.61,m=a*(.75/(1+80*d)+.54/(1+615*d));
     r+=star+m*55;g+=star+m*67;b+=star+m*96;
     if(d<.00016){let f=night*(1-smooth(.00005,.00016,d))*(1-clouds[index]*.00046);r=mix(r,248,f);g=mix(g,245,f);b=mix(b,221,f)}
    }
    sky[index]=0xff000000|(min(255,b)|0)<<16|(min(255,g)|0)<<8|min(255,r)|0
  }
 }
 skyVersion++
}
let shadowKey='',nextField=null;
function illuminate(h,sync=false){
 hour=(h+24)%24;
 const index=times.day+floor(hour*60); // once a game minute (2 real seconds)
 if(index!==skyStamp||sync){
   skyStamp=index;
   solar=sunlight(hour,flow);let h=solar.phase,n=1;while(stops[n][0]<h)n++;
   let a=stops[n-1],b=stops[n],t=(h-a[0])/(b[0]-a[0]);
   let blend=k=>a[k].map((v,i)=>mix(v,b[k][i],t));
   light.ambient=blend(1);light.direct=blend(2);light.haze=blend(3);light.flame=mix(a[8],b[8],t);
   paintSky(blend(4),blend(5),blend(6),blend(7),hour);
   let day=solar.alt>-.833;
   let [nx,ny,nz]=day?[solar.x,solar.y,solar.z]:solar.moon[1]>.05?solar.moon:[-.55,.78,.4];
   let dx=nx/max(.24,ny),dz=nz/max(.24,ny);
   light.sun=[nx,max(0,ny),nz];
   if(day)light.direct=light.direct.map(v=>v*smooth(-.84,4.5,solar.alt));
   let key=weather+":"+variant+":"+round(dz*6)+':'+round(dx*8);
   if(key!==shadowKey){
    if(gpuGlobalShadow){SX=dx;SZ=dz;fieldVersion++;shadowKey=key;nextField=null}
    else{nextField={dx,dz,it:makeShadowField(dx,dz)};shadowKey=key}
   }
 }
 if(nextField){
   let end=sync?0:performance.now()+2;
   do{
    let it=nextField.it.next();
    if(it.done){
     SX=nextField.dx;SZ=nextField.dz;field=it.value;fieldVersion++;
     nextField=null;break
    }
   }while(sync||performance.now()<end)
 }
}
const lamps=[];let lampMap=new Uint8Array(1024*1024*4);
function lamp(x,z,size=1,kind=0,Y=null){
 let y=Y??height(x,z),h=y+size*2.16;
 const phase=(lamps.length*2.399)%TAU;
 if(!kind){
  if(!valid(x,z,y,.12))return;
  detail=3;
  pillar(x,y-.1,z,.31*size,.33*size,.25*size,0x8e704e,4,13);
  pillar(x,y+.23*size,z,.105*size,1.58*size,.097*size,0x553122,5,10);
  for(let q of [.32,1.54,1.78])pillar(x,y+q*size,z,.132*size,.085*size,.126*size,0xb57b38,29,12);
  pillar(x,h-.31*size,z,.15*size,.26*size,.326*size,0x693b20,29,14);
  pillar(x,h-.08*size,z,.342*size,.092*size,.35*size,0xd39741,29,14);
  pillar(x,h+.01*size,z,.28*size,.04*size,.268*size,0x321e16,0,14);
  if(abs(x+335)<48||abs(z+164)<28||abs(x)<47){
    pillar(x,h-.32*size,z,.175*size,.045*size,.173*size,0xaa703e,29,16);
    pillar(x,h-.157*size,z,.275*size,.027*size,.293*size,0xb88758,29,16);
    for(let j=0;j<8;j++){
      let a=TAU*j/8,pt=(r,b)=>[x+r*size*cos(a),h+b*size,z+r*size*sin(a)];
      beam(pt(.14,-.311),pt(.336,-.063),.014*size,0xc08d51,29,5,.018*size)
    }
  }
  detail=0;
  solid(x,z,.34*size,.34*size,y,h)
 }else h=y;
 lamps.push({x,z,y:h,size,phase,kind});
 bakeLamp(x,z,h,size,phase,kind)
}
function bakeLamp(x,z,h,size,phase,kind){
 if(!lampMap)return;
 // Baked horizontal falloff and height let the CPU and GPU shade the same lantern pools.
 let R=(kind?7.5:10.4*size)*.255,U=(x+975)*.51,V=(z+996)*.51;
 for(let j=floor(V-2*R);j<V+2*R;j++)for(let i=floor(U-2*R);i<U+2*R;i++){
  if(i<0||i>=1024||j<0||j>=1024)continue;
  let d=((j+.5-V)**2+(i+.5-U)**2)/(4*R*R),k=(j*1024+i)*4;
  if(d>=1)continue;
  let v=(1-d)**2/(1+3*d)*255;
  if(lampMap[k]>=v)continue;
  lampMap[k]=v;lampMap[k+1]=round((h+112)*1.25);lampMap[k+2]=round(127+125*sin(phase));lampMap[k+3]=round(127+125*cos(phase))
 }
}
function clayLight(x,z,h){
 let y=height(x,z);
 if(!valid(x,z,y,.19))return;
 detail=3;
 pillar(x,y-.06,z,.138,h,.086,0x6a4430,5,7);
 pillar(x,y+h-.089,z,.143,.093,.21,0x835735,5,10);
 pillar(x,y+h,z,.105,.087,.179,0xa85838,0,14);
 pillar(x,y+h+.087,z,.179,.068,.101,0xd68754,0,14);
 pillar(x,y+h+.155,z,.11,.012,.093,0x673520,0,13);
 beam([x,y+h+.078,z],[x+.175,y+h+.165,z],.069,0xbf6d40,0,9,.042);
 solid(x,z,.24,.24,y,y+h+.18);detail=0;
 lamp(x+.175,z,.265,2,y+h+.17)
}
function placeLamps(){
 for(let s of [-1,1]){
  for(let z of [40,103])lamp(8.5*s,z,.98);
  for(let z of [-41,32,100])lamp(s*45,z);
  for(let x=-90;x<99;x+=21)lamp(x,s===1?119:-84);
  for(let x=-863;x< -270;x+=21+4*sin(.61*x)){
   let u=x+1.65*s;
   if(abs(u+691)>3&&abs(u+675)>3&&abs(u+507)>4)clayLight(u,pilgrimZ(u)+s*(3.87+.21*sin(.62*u)),.96+.24*cos(u))
  }
  for(let x=-300;x< -270;x+=10)for(let z of gateZ)lamp(x,z+s*7.44);
  for(let z=-153;z<125;z+=17)lamp(-312+s*4,z);
  for(let z=-875;z<=-156;z+=22+5*sin(z*.42)){
   if(abs(z+375)>4&&abs(z+303)>5&&abs(z+349)>4)clayLight(-55+s*(5.13+.4*cos(z)),z+2*s,1+.27*sin(z+.7*s))
  }
  for(let x=-320;x< -9;x+=20)lamp(x,s>0?-827:-877);
  for(let z=-204;z<=-128;z+=18)lamp(-904+s*28,z);
  for(let z=-144;z<115;z+=18)lamp(-335+s*5.33,z);
 }
 for(let x=-218;x<160;x+=34)for(let z of [-83,-42,0,36,74,104])if(abs(x)>49)lamp(x,z);
 for(let x=-526;x<285;x+=32)for(let z of [-236,-464,-531,-724,-802])lamp(x,z);
 for(let z=161;z<762;z+=65)lamp(roadEast(z)-4.6,z,.93);
 for(let [x,z] of [[-41,-474.4],[-32,-467],[-32.4,-479],[-28,-473],[-863,-155],[-854,-151]])lamp(x,z,.82);
 for(let i=-3;i<=3;i++)lamp(-3+i*.298,-20.3,.18,1,base+1.96);
}
const _burnHalos=[];
function burning(t,cam){
 const halos=_burnHalos;halos.length=0;
 const daySkip=light.flame<=.05;
 for(let li=0;li<lamps.length;li++){
   const a=lamps[li],{x,y,z,size,phase,kind}=a;
   if(daySkip&&kind!==1)continue;
   let u=x-cam.x,w=z-cam.z,f=u*cam.si-w*cam.co,c=u*cam.co+w*cam.si;
   let depth=cam.cp*f+cam.sp*(y-cam.y);
   if(depth<.25||depth>152||abs(c)>depth*cam.fw+2||abs((y-cam.y)*cam.cp-f*cam.sp)>depth*cam.fh+2)continue;
   let strength=kind===1?1:smooth(.12+.24*abs(sin(phase)),.74,light.flame);
   if(strength<=.005)continue;
   let wave=t*7+phase,sw=sin(wave*1.63),scale=size*strength*(1+.11*sw+.073*sin(wave*2.12));
   let yy=y+.034*size,r=.187*scale,h=.61*scale;
   // 3 layered asymmetric tongues: hot core + 2 licking outer flames
   const tongues=depth<45?3:2;
   if(window.__flames)window.__flames.push(x,yy,z,scale,phase);
   else for(let j=0;j<tongues;j++){
    let ph=wave+j*2.15,swJ=sin(ph*1.47);
    let ox=j===0?0:(j===1?1:-1)*r*.38*cos(phase+j);
    let oz=j===0?0:(j===1?-1:1)*r*.34*sin(phase+j);
    let R=r*(j===0?.62:j===1?.95:.78),H=h*(j===0?.76:j===1?1.08:.88);
    let p=[x+ox,yy,z+oz];
    let q=[x+ox+.34*R*swJ,yy+.40*H,z+oz+.22*R*cos(ph*1.2)];
    let tip=[x+ox+R*(.28+1.05*sin(ph)),yy+H*(1+.08*sin(ph*2.3)),z+oz+R*.85*cos(ph*.78)];
    let cBase=j===0?0xfffde0:j===1?0xffb21a:0xff8e14;
    let cTip=j===0?0xffe86b:j===1?0xff580c:0xe83b08;
    beam(p,q,R,cBase,14,6,R*1.04);
    beam(q,tip,R*1.02,cTip,14,6,.001)
   }
   // Spiraling rising embers for both large braziers/altars and close street torches
   const sparks=depth<38?(size>.45?7:depth<18?3:0):0;
   for(let j=0;j<sparks;j++){
    let t0=(t*(.78+.17*j)+phase*.37+j*.19)%1;
    let angS=t*3.2+phase+j*2.4+t0*4.2;
    let radS=scale*(.14+.26*t0);
    let px=x+cos(angS)*radS+t0*t0*.24*scale,py=yy+h*(.35+t0*1.75),pz=z+sin(angS)*radS;
    let spSize=(.006+.005*(size>.45?1:0))*(1-t0*.75);
    pillar(px,py,pz,spSize,spSize*2.4,.004,t0<.45?0xfff2a6:0xff7b1c,14,3)
   }
   let glow=scale*(kind?1.42:1.54),b=.91*strength*(daySkip?.22:1);
   let center=[x-.12*cam.si,yy+.22*size,z+.12*cam.co];
   function point(i,j){
     return [center[0]+glow*(i*cam.co-j*cam.sp*cam.si),center[1]+glow*j*cam.cp,center[2]+glow*(i*cam.si+j*cam.sp*cam.co),1,i*.5+.5,j*.5+.5]
   }
   halos.push([point(-1,-1),point(1,-1),point(1,1),point(-1,1),tone(0xff8020,b),15,1,[0,1,0]]);
   // Rising sunlit smoke plumes above altar & large braziers/ovens
   if((kind===1||size>.52)&&depth<115){
     const puffs=kind===1?6:3;
     for(let k=0;k<puffs;k++){
       let u=(t*.22+phase*.19+k/puffs)%1;
       let puffR=scale*(.55+u*1.65)*(kind===1?1.35:.85);
       let sx=x+u*u*(kind===1?2.8:1.1)+sin(t*.9+k*2.1+phase)*.35*u;
       let sy=yy+h*.85+u*(kind===1?9.5:3.8)*scale;
       let sz=z+cos(t*.7+k*1.7)*.28*u;
       let sc=[sx-.1*cam.si,sy,sz+.1*cam.co];
       let fade=sin(u*PI)*(.72-.35*u)*strength;
       if(fade>.04){
         const sp=(i,j)=>[sc[0]+puffR*(i*cam.co-j*cam.sp*cam.si),sc[1]+puffR*j*cam.cp,sc[2]+puffR*(i*cam.si+j*cam.sp*cam.co),1,i*.5+.5,j*.5+.5];
         halos.push([sp(-1,-1),sp(1,-1),sp(1,1),sp(-1,1),tone(0x889cb4,fade),15,1,[0,1,0]])
       }
     }
   }
 }
 // Living Air: soaring doves above Temple Mount, City of David & Kidron
 if(light.flame<.65&&frameCost<36){
   const nBirds=portable?6:12;
   for(let b=0;b<nBirds;b++){
     const ang=t*(.22+(b%3)*.045)+b*1.17;
     const rad=58+(b%4)*26;
     const bx=cos(ang)*rad-15,bz=sin(ang)*rad+35;
     const by=36+(b%5)*4.5+sin(t*1.1+b)*2.2+(abs(bx)<34&&bz>-52&&bz<18?16:0);
     if(hypot(bx-cam.x,bz-cam.z)>200)continue;
     const flap=sin(t*9.5+b*2.3)*.22;
     const dxB=-sin(ang),dzB=cos(ang),rx=-dzB*.42,rz=dxB*.42;
     const cB=b%3===0?0xf6efe0:0xdcd5c7;
     // A dove: slim body, two swept-back wings that flap, a fanned tail (no longer a flat rhombus).
     const P=(f,sd,up)=>[bx+dxB*f+rx*sd/.42,by+up,bz+dzB*f+rz*sd/.42];
     face(P(.2,0,0),P(-.16,-.035,0),P(-.16,.035,0),null,cB,0,1,[0,1,0]);
     face(P(.07,0,0),P(-.03,0,0),P(-.12,.62,flap*1.6),null,cB,0,1,[0,1,0]);
     face(P(.07,0,0),P(-.12,-.62,flap*1.6),P(-.03,0,0),null,cB,0,1,[0,1,0]);
     face(P(-.13,0,0),P(-.3,-.08,0),P(-.3,.08,0),null,cB,0,1,[0,1,0]);
   }
 }
 // Golden sunlit dust motes & subtle Temple incense drift
 if(weather!=='rain'&&light.flame<.58&&frameCost<32){
   const nearTemple=hypot(cam.x,cam.z-25)<95;
   const nDust=portable?(nearTemple?8:6):(nearTemple?14:10);
   for(let m=0;m<nDust;m++){
     const a=m*2.39996+t*.16,d=2.4+(m%4)*1.75;
     const mx=cam.x+cos(a)*d+sin(t*.65+m)*.34,my=cam.y-.5+((m*.69+t*(nearTemple?.24:.17))%3.1),mz=cam.z+sin(a)*d+cos(t*.58+m)*.34;
     const sz=nearTemple&&m%3===0?.028:.021;
     const colD=nearTemple&&m%3===0?0xfff1cc:0xffe6a8;
     const dp=(i,j)=>[mx+sz*(i*cam.co-j*cam.sp*cam.si),my+sz*j*cam.cp,mz+sz*(i*cam.si+j*cam.sp*cam.co),1,i*.5+.5,j*.5+.5];
     halos.push([dp(-1,-1),dp(1,-1),dp(1,1),dp(-1,1),tone(colD,.42),15,1,[0,1,0]]);
   }
 }
 // 3D falling rain streaks when weather === 'rain'
 if(weather==='rain'){
   const nDrops=portable?16:32;
   for(let d=0;d<nDrops;d++){
     const phaseR=(t*2.9+d*.173)%1,angR=d*2.39996,radR=2.0+(d%8)*1.7;
     const rx=cam.x+cos(angR)*radR+phaseR*.45,rz=cam.z+sin(angR)*radR,ry=cam.y+6.2-phaseR*11.;
     beam([rx,ry,rz],[rx-.07,ry-.6,rz],.008,0xcad8e8,14,3,.005);
   }
 }
 let offset=dynamic.used;
 for(let args of halos)face(...args);
 return offset
}

;
