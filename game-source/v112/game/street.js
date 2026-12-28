// === SUPER-AAA v26 AC CINEMATIC ===
// === SUPER-AAA v25 PURE PHOTOREAL ===
// === SUPER-AAA v24 NATURE ===
// Generated with node offline/bundle.cjs
// engine.js
'use strict';
// World axes: X points north, Y up and Z east. Distances are in game metres.
const PI=Math.PI, TAU=2*PI, {abs,cos,sin,sqrt,pow,atan2,hypot,floor,min,max,ceil,round}=Math;
const clamp=(v,a,b)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
let seed=1981;
function rand(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
const range=(l,h)=>mix(l,h,rand()),pick=a=>a[floor(rand()*a.length)];
const T={plain:0,pave:1,stone:2,ashlar:3,marble:4,wood:5,fabric:6,water:7,dirt:8,gilt:9,roof:10,pattern:11,shade:12,cloud:13};
const textures=[];
function surfaces(){
 const n=256;
 const ran=Float32Array.from({length:65536},rand);
 function noise(x,y,k){
   x*=k;y*=k;let i=floor(x),j=floor(y),a=x-i,b=y-j; a*=a*(3-2*a);b*=b*(3-2*b);
   let w=i&(k-1),e=(i+1)&(k-1),t=(j&(k-1))*256,s=((j+1)&(k-1))*256;
   return mix(mix(ran[t+w],ran[t+e],a),mix(ran[s+w],ran[s+e],a),b);
 }
 function tile(id,fn){
   let d=new Uint8Array(65536);
   for(let i=0;i<65536;i++){const x=i%256,y=i>>8;d[i]=clamp(round(fn(x,y,x/n,y/n)),0,255)}
   let chain=[d];if(safeView){for(let w=128;w>=1;w>>=1){let t=new Uint8Array(w*w);
    for(let y=0;y<w;y++)for(let x=0;x<w;x++){let a=4*y*w+2*x;t[y*w+x]=(d[a]+d[a+1]+d[a+2*w]+d[a+2*w+1])>>2}
    chain.push(t);d=t;
   }}textures[id]=chain
 }
 tile(0,()=>216);
 const grit=(u,v)=>31*(noise(u,v,8)-.5)+17*(noise(u,v,32)-.5)+15*(noise(u,v,64)-.5)+18*(rand()-.5);
 for(let k=1;k<=3;k++)tile(k,(x,y,u,v)=>{
   let rows=k===1?4:k===2?7:4, h=256/rows, r=floor(y/h),dy=y-r*h, count=k===1?3:k===2?4:2,w=256/count;
   let q=x+(r%2?w*.5:0)+ran[r+500]*w*.36;
   let c=floor(q/w),dx=q-c*w,o=ran[3000+r*16+(c%count)]-.5;
   let d=min(dx,w-dx,dy,h-dy)+(noise(u,v,32)-.5)*2.3+rand()*.8-.35;
   let seam=k===1?1.35:k===2?1.25:1;
   let f=d<seam?-.32:d<seam+1.5?(dx<2.8||dy<2.8?.095:-.125):d<4?-.035:0;
   if(k===3&&d>1.7&&d<6)f-=.058;
   if(k===3&&d>5.4&&d<7)f+=.06;
   return 212+o*(k===3?21:34)+grit(u,v)+f*216
 });
 tile(4,(x,y,u,v)=>216+grit(u,v)*.49+5*sin((x+y*2)*.075+noise(u,v,4)*14));
 tile(5,(x,y,u,v)=>x%32<2?108:201+grit(u,v)+26*noise(u,v/8,64)+13*sin(x*1.2+noise(u,v/8,16)*8));
 tile(6,(x,y,u,v)=>200+20*sin(TAU*u*6)+12*sin(TAU*u*3)+7*cos(TAU*u*12)+rand()*10);
 tile(7,(x,y,u,v)=>184+36*noise(u,v,8)+36*sin(12*noise(u,v,8)+TAU*v*8)+13*rand());
 tile(8,(x,y,u,v)=>196+grit(u,v)*1.5+25*noise(u,v,16));
 tile(9,(x,y,u,v)=>{
   const i=floor(x/128),j=floor(y/64),a=x%128,b=y%64;
   let seam=a===0||b===0?-52:a===1||b===1?28:0;
   return 212+seam+grit(u,v)*.45+17*(noise(u,v,4)-.5)+11*(ran[644+i*4+j]-.5)+7*cos(TAU*(u*2-v*1.0))
 });
 tile(10,(x,y,u,v)=>y%32<2?124:198+33*cos(x*TAU/16)+grit(u,v));
 tile(11,(x,y,u,v)=>{let a=abs(x%64-32),b=abs(y%64-32);return abs(a+b-22)<2||a+b<5||abs(b-30)<1?248:165+grit(u,v)*.6});
 tile(12,()=>216);
 tile(13,(x,y,u,v)=>255*(.49*noise(u,v,4)+.25*noise(u,v,8)+.14*noise(u,v,16)+.08*noise(u,v,32)+.04*noise(u,v,64)))
 tile(14,()=>216);
 tile(15,(x,y,u,v)=>{let r=(u-.5)**2+(v-.5)**2;return max(0,1-4*r)**3*(36+165/(1+550*r))});
 tile(16,()=>216);
 let inscription=tablet();tile(17,(x,y)=>inscription[y*256+x]);
 const preserve=seed;
 tile(18,(x,y,u,v)=>203+21*noise(u,v,32)+11*cos(u*TAU*8));
 tile(19,(x,y,u,v)=>{
  let trail=Math.abs(u-.5)+.016*(noise(u,v,8)-.5),rut=Math.exp(-((trail-.191)**2)*940);
  return 197+grit(u,v)*1.24+15*noise(u,v,16)-16*rut-23*smooth(.32,.5,trail)+range(-7,7)
 });
 tile(20,(x,y,u,v)=>x%9<1||y%9<1?129:196+38*noise(u,v,64)+rand()*15);
 tile(21,(x,y,u,v)=>205+rand()*9+7*cos(x*TAU/5)+5*sin(y*TAU/4)+9*noise(u,v,8));
 tile(22,(x,y,u,v)=>191+rand()*23+noise(u,v,8)*16+12*cos((y+noise(u,v,4)*6)*TAU/3)+5*cos((x+4*y)*TAU/16));
 tile(23,(x,y,u,v)=>207+rand()*11+noise(u,v,16)*8);
 // Alpha masks at the two ends of the canopy scale. Generated once at load.
 for(let kind=24;kind<=25;kind++){
   let pixels=new Uint8Array(65536);
   function blade(x,y,u,v,w,c){
     let dx=u-x,dy=v-y,L=hypot(dx,dy),n=ceil(L*1.4);
     for(let i=0;i<=n;i++){
       let t=i/n,r=.39+w*sin(PI*t)**.67,R=ceil(r),s=round(x+t*dx),k=round(y+t*dy);
       for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){
        if(k+b<1||k+b>=255||s+a<1||s+a>=255||a*a+b*b>r*r)continue;
        pixels[(k+b)*256+s+a]=clamp(c+(a*dy<b*dx?12:-16),91,255)
       }
     }
   }
   if(kind===24){
    for(let i=0;i<39;i++){
      let a=i*2.39,l=range(39,109),x=128+cos(a)*l,y=151+sin(a)*l*.878;
      blade(129,170,x,y,1.47,123);
      for(let j=0;j<6;j++){
        let f=a+j*2.4,u=x+cos(f)*range(10,33),v=y+sin(f)*24-7;
        blade(x,y,u,v,1,122);
        for(let k=0;k<13;k++){
          let q=f+2.41*k,d=range(9,27);
          blade(u+cos(q)*4,v+sin(q)*4,u+cos(q)*d,v+sin(q)*d,range(1.34,3.34),range(136,255))
        }
      }
    }
   }else{
    for(let k=0;k<126;k++){
      let x=range(36,220),f=range(-.252,.252),h=range(49,227)*(.97-.41*abs(x-128)/128),v=range(131,247);
      let u=x+f*h+(x-128)*.21;
      blade(x,254,u,254-h,range(.64,2.1),v);
      if(k%4===0)blade(u,254-h,u+f*27,233-h,2.79,240)
    }
   }
   tile(kind,(x,y)=>pixels[256*y+x])
 }
 // Earthenware ridges, over-under rushes, rippled bark, bronze, hide, woven edging and hair.
 tile(26,(x,y,u,v)=>209+grit(u,v)*.66+8*sin(TAU*(v*51+.12*noise(u,v,8)))+4*sin(274*v)-(rand()<.014?31:0));
 tile(27,(x,y,u,v)=>{
   let across=(floor(x/16)+floor(y/16))%2===0,h=across?x%16:y%16,w=across?y%16:x%16;
   return 119+65*sin(PI*h/16)**.34+45*sin(PI*w/16)+9*sin(h*3.14)+rand()*15
 });
 tile(28,(x,y,u,v)=>{
   let r=u+.048*noise(u,v,4)+.011*noise(u,v,16),t=noise(r,v/4,64),furrow=abs(sin(TAU*r*14+2*t));
   return 142+58*t+52*furrow**.48-64*(1-furrow)**5+grit(u,v)
 });
 tile(29,(x,y,u,v)=>202+grit(u,v)*.6+17*noise(u,v,16)-62*smooth(.65,.95,noise(u,v,8)));
 tile(30,(x,y,u,v)=>194+grit(u,v)*.77+30*noise(u,v,64)-56*smooth(.73,.93,noise(u,v,128)));
 tile(31,(x,y,u,v)=>{
   let i=abs(x%64-32),j=abs(y%64-32),band=abs(i+j-28)<5||i+j<9||j>28;
   return (band?250:124)+rand()*9-11*(cos(TAU*u*58)+sin(TAU*v*43))
 });
 tile(32,(x,y,u,v)=>165+37*noise(u,v,16)+42*sin(x*1.423+7*noise(u,v,8))+rand()*26);
 for(let id of [1,2,3,4,8,19]){
   let base=textures[id][0];
   tile(id,(x,y,u,v)=>{
     let k=noise(u,v,8),q=noise(u,v,32),p=noise(u,v,128),
      vein=abs(sin((v*2-u)*TAU+2.4*k+.55*q+.25*p)),dust=id===8||id===19,chips=76*smooth(.74,.96,p)*smooth(.21,.74,q);
     return base[x+y*256]+(k-.5)*14+(q-.5)*16+(p-.5)*14-chips*(dust?1.3:.71)-(dust?0:(1-vein)**24*16)
   })
 }
 tile(5,(x,y,u,v)=>{
   let i=floor(x/32),dx=x%32-14,dy=(y+round(ran[642+i]*256))%256-128,
    knot=sqrt(dx*dx+dy*dy*.22),whorl=Math.exp(-knot*.12);
   let p=TAU*(u*40+noise(u,v,4)*2+.14*noise(u,v,32))+whorl*dx*4;
   return x%32<1?98:194+grit(u,v)*.73+32*ran[128+i]+9*sin(p)+7*sin(p*3)-whorl*(44+27*cos(knot*3))
 });
 if(typeof fillStudies==='function')fillStudies(tile);
 seed=preserve
}
// Mobile retains a single compact world for both WebGL and in-place recovery.
const launchOptions=new URLSearchParams(typeof location==='undefined'?'':location.search);
const bootKey='house.v19.drawing';
const interrupted=(()=>{try{return Date.now()-Number(sessionStorage.getItem(bootKey))<8000}catch{return false}})();
// Avoid acquiring a WebGL context at all on iOS Chrome after the v17 crash.
// A deliberate ?gpu=1 visit opts into the full renderer. Never automatically
// retry a failed context, even when Chrome restores the previous page.
const basicOnly=launchOptions.get('lite')==='1';
const isIOS=typeof navigator!=='undefined'&&/iPhone|iPad|iPod/i.test(navigator.userAgent);
const safeView=basicOnly||launchOptions.get('safe')==='1'||interrupted;
const portable=safeView||typeof navigator!=='undefined'&&(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1);
const canStream=typeof window!=='undefined'&&!!window.houseLaunch?.stream;
const iosLiteWorld=isIOS&&!canStream;
const packedWorld=portable||canStream;
const cellStep=packedWorld?7:10;
let terrainSizes;
let SX=-.84,SZ=.68;const SM=iosLiteWorld?512:safeView||isIOS?1024:portable?1536:3072, SCALE=1.135*SM/3072, SHX=1120, SHZ=1110;
const stride=10, cells=new Map();
let variant=2,buildStyle=0;
let dynamic=null, mapped=[], solids=[], collisionGrid=new Map(), detail=0;
// Reuse the visitor and flame stream. Only grow on the first encounter with a larger crowd.
const streamMesh={v:new Float32Array(isIOS?262144:655360),used:0};
function streamVertex(x,y,z,u,v,r,g,b,tex,n){
 let k=streamMesh.used,out=streamMesh.v;
 if(k+10>out.length){out=new Float32Array(out.length*2);out.set(streamMesh.v);streamMesh.v=out}
 out[k]=x;out[k+1]=y;out[k+2]=z;out[k+3]=u;out[k+4]=v;
 out[k+5]=r;out[k+6]=g;out[k+7]=b;out[k+8]=tex;out[k+9]=n;
 streamMesh.used+=10
}
function solid(x,z,w,d,b=-100,t=100){
 let s=[x-w/2,z-d/2,x+w/2,z+d/2,b,t,buildStyle];solids.push(s);
 for(let i=floor((s[0]-1)/8);i<=floor((s[2]+1)/8);i++)for(let j=floor((s[1]-1)/8);j<=floor((s[3]+1)/8);j++){
   let k=i*200+j;if(!collisionGrid.has(k))collisionGrid.set(k,[]);collisionGrid.get(k).push(s)
 }
}
function cell(x,y,z){
 const key=(floor(x/26)*128+floor(z/26))*10+detail+buildStyle*1000000;
 let c=cells.get(key);
 if(!c){
   const hint=terrainSizes?.[key]||typeof cityLayout!=='undefined'&&cityLayout[key];
   const v=new Float32Array((hint||120)*cellStep);
   c={v,bytes:packedWorld?new Uint8Array(v.buffer):null,used:0,x:Infinity,y:Infinity,z:Infinity,X:-Infinity,Y:-Infinity,Z:-Infinity,detail,style:buildStyle};cells.set(key,c)}
 return c;
}
function tone(c,k){return min(255,round((c>>16)*k))<<16|min(255,round((c>>8&255)*k))<<8|min(255,round((c&255)*k))}
const Tsize=[1,4.5,5,8,3.4,1.7,2.8,5,4,2.8,4,2,1,1,1,1,1,1,1,6,.93,.31,.23,.124,2.4,.82,.38,.17,1.4,.43,.26,.124,.22];
function normalKey(x,y,z){return (round(x*126)+127)*65536+(round(y*126)+127)*256+round(z*126)+127}
// Split broad planes close to the sanctuary for baked indirect shadow gradients.
// Only split axis-aligned planes. Preserve supplied UVs and detail groups.
function face(a,b,c,d,col,tex=0,ao=1,normal=null,sub=false){
 // In recovery, preserve solid silhouettes, collision, people, the main
 // street, Temple ornament and nearby grass. Omit distant decorative layers
 // before allocating their cells. The random stream is unchanged.
 if(!dynamic&&detail>0&&detail!==9){
   const x=(a[0]+c[0])*.5,z=(a[2]+c[2])*.5;
   if(safeView){
     if(!(abs(x+58)<24&&abs(z+352)<57||abs(x)<55&&abs(z)<90||z>822&&z<890&&detail<=2&&abs(x-roadEast(z))<23))return
   }else if(isIOS&&!canStream&&detail>=2){
     if(abs(x)>240||z<-440||z>310)return
   }
 }
 if(!sub&&!dynamic&&d&&tex!==17&&abs(a[0])<61&&abs(a[2])<124&&abs(c[0])<61&&abs(c[2])<124){
   let da=abs(a[0]-b[0])+abs(a[1]-b[1])+abs(a[2]-b[2]),db=abs(a[0]-d[0])+abs(a[1]-d[1])+abs(a[2]-d[2]);
   if((da>2.25||db>2.25)&&da>.21&&db>.21&&a[0]+c[0]===b[0]+d[0]&&a[1]+c[1]===b[1]+d[1]&&a[2]+c[2]===b[2]+d[2]){
    let scale=iosLiteWorld?(tex===1?4.5:6.0):(tex===1?1.0:2.25),m=ceil(da/scale),n=ceil(db/scale);
    function sample(i,j){
      let u=i/m,v=j/n;
      return [0,1,2,3].map(k=>mix(mix(a[k]??1,b[k]??1,u),mix(d[k]??1,c[k]??1,u),v))
    }
    for(let i=0;i<m;i++)for(let j=0;j<n;j++)face(sample(i,j),sample(i+1,j),sample(i+1,j+1),sample(i,j+1),col,tex,ao,normal,true);
    return
   }
 }
 let nx,ny,nz;
 if(normal){[nx,ny,nz]=normal}
 else{
 let i=b[0]-a[0],j=b[1]-a[1],k=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];
 nx=j*w-k*v;ny=k*u-i*w;nz=i*v-j*u;
 let l=sqrt(nx*nx+ny*ny+nz*nz)||1;nx/=l;ny/=l;nz/=l;
 }
 let sun=normalKey(nx,ny,nz),amb=.83+.17*ny;
 let r=(col>>16)*amb,g=(col>>8&255)*amb,bl=(col&255)*amb;
 let f=1/Tsize[tex],up=abs(ny)>.68,side=abs(nx)>abs(nz);
 let dest=dynamic||cell((a[0]+c[0])*.5,(a[1]+c[1])*.5,(a[2]+c[2])*.5);
 function put(p){
   let [x,y,z]=p;
   if(!dynamic){dest.x=min(dest.x,x);dest.y=min(dest.y,y);dest.z=min(dest.z,z);dest.X=max(dest.X,x);dest.Y=max(dest.Y,y);dest.Z=max(dest.Z,z)}
   let occ=(p[3]??1)*ao;
   let u=p[4]??((!up&&side?z:x)*f),v=p[5]??((up?z:y)*f);
   if(dynamic)streamVertex(x,y,z,u,v,r*occ,g*occ,bl*occ,tex,p[6]??sun);
   else {
     let k=dest.used,out=dest.v;
     if(k+cellStep>out.length){
       const nextLen=max(k+cellStep,ceil(out.length*1.5/cellStep)*cellStep);
       out=new Float32Array(nextLen);out.set(dest.v);dest.v=out;
       if(packedWorld)dest.bytes=new Uint8Array(out.buffer)
     }
     out[k]=x;out[k+1]=y;out[k+2]=z;out[k+3]=u;out[k+4]=v;
     if(packedWorld){
       const b=dest.bytes,m=4*k+20,n=p[6]??sun;
       let oc=occ/1.3125;
       b[m]=clamp(round(r*oc),0,255);b[m+1]=clamp(round(g*oc),0,255);b[m+2]=clamp(round(bl*oc),0,255);
       b[m+3]=255;b[m+4]=tex;b[m+5]=n>>16;b[m+6]=n>>8;b[m+7]=n;
       dest.used+=7;return
     }
     out[k+5]=r*occ;out[k+6]=g*occ;out[k+7]=bl*occ;out[k+8]=tex;out[k+9]=p[6]??sun;dest.used+=10
   }
 }
 put(a);put(b);put(c);if(d){put(a);put(c);put(d)}
}
function slab(x,y,z,w,d,col,tex=1,ao=1){
 let l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2;
 face([l,y,a],[l,y,b],[r,y,b],[r,y,a],col,tex,ao)
}
function box(x,y,z,w,h,d,col,tex=0,block=false,ao=.86){
 let l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h;
 let A=[l,y,a,ao],B=[r,y,a,ao],C=[r,y,b,ao],D=[l,y,b,ao],E=[l,t,a],F=[r,t,a],G=[r,t,b],H=[l,t,b];
 face(D,C,G,H,col,tex);face(B,A,E,F,col,tex);face(A,D,H,E,col,tex);face(C,B,F,G,col,tex);
 face(E,H,G,F,col,tex);if(!block||y>0)face(A,B,C,D,col,tex);
 if(block)solid(x,z,w,d,y,t)
}
function pillar(x,y,z,r,h,rt,col,tex=0,n=10,rz=1,phase=0,cap=true){
 let b=[],t=[];for(let i=0;i<n;i++){let a=phase+TAU*i/n;
 b.push([x+r*cos(a),y,z+rz*r*sin(a),.91]);t.push([x+rt*cos(a),y+h,z+rz*rt*sin(a)])}
 for(let i=0;i<n;i++){let j=(i+1)%n;
 face(b[j],b[i],t[i],t[j],col,tex);
 if(cap&&rt>0)face([x,y+h,z],t[j],t[i],null,col,tex)
 }
}
function beam(A,B,w,c,tex=0,n=6,end=w){
 let [x,y,z]=A,u=B[0]-x,v=B[1]-y,l=B[2]-z,L=hypot(u,v,l)||1;u/=L;v/=L;l/=L;
 let m=hypot(u,l),ex=m?l/m:1,ez=m?-u/m:0;
 let fx=v*ez,fy=l*ex-u*ez,fz=-v*ex;
 function pt(i,P,r){let a=TAU*i/n,s=sin(a)*r,k=cos(a)*r;return [P[0]+ex*k+fx*s,P[1]+fy*s,P[2]+ez*k+fz*s]}
 for(let i=0;i<n;i++)face(pt(i,A,w),pt(i+1,A,w),pt(i+1,B,end),pt(i,B,end),c,tex)
}
// Broad cells are efficient for batching, but a single visible corner of
// a shop used to submit everything on its shelves. Preserve triangle order
// within each cell and cache conservative sub-bounds once, before uploading.
let objectClipping=true,splitBatches=true;
function spatialRuns(o){
 o.rx=(o.X-o.x)/2+.42;o.ry=(o.Y-o.y)/2+.08;o.rz=(o.Z-o.z)/2+.24;
 const v=o.v,step=3*cellStep*192;
 if(v.length<step*2)return;
 const parts=o.parts=[];
 for(let i=0;i<v.length;i+=step){
   const end=min(v.length,i+step);
   let l=Infinity,h=-Infinity,r=Infinity,b=-Infinity,q=Infinity,e=-Infinity;
   for(let j=i;j<end;j+=cellStep){
     l=min(l,v[j]);h=max(h,v[j]);r=min(r,v[j+1]);b=max(b,v[j+1]);q=min(q,v[j+2]);e=max(e,v[j+2])
   }
   parts.push({cx:(l+h)/2,cy:(r+b)/2,cz:(q+e)/2,rx:(h-l)/2+.42,ry:(b-r)/2+.08,rz:(e-q)/2+.24,
     offset:i/cellStep,count:(end-i)/cellStep,v:v.subarray(i,end),bytes:packedWorld?o.bytes.subarray(i*4,end*4):null,style:o.style,detail:o.detail})
 }
}
const _vpBuf=new Float32Array(30);
const _visCells=[],_visRuns=[];
function viewPlanes(c){
 const {si,co,cp,sp,fw,fh}=c;
 let a,b,d,fc;
 // [0,0,1]
 fc=cp;a=si*fc;b=sp;d=-co*fc;
 _vpBuf[0]=a;_vpBuf[1]=b;_vpBuf[2]=d;_vpBuf[3]=abs(a);_vpBuf[4]=abs(b);_vpBuf[5]=abs(d);
 // [1,0,fw]
 fc=fw*cp;a=co+si*fc;b=fw*sp;d=si-co*fc;
 _vpBuf[6]=a;_vpBuf[7]=b;_vpBuf[8]=d;_vpBuf[9]=abs(a);_vpBuf[10]=abs(b);_vpBuf[11]=abs(d);
 // [-1,0,fw]
 a=-co+si*fc;b=fw*sp;d=-si-co*fc;
 _vpBuf[12]=a;_vpBuf[13]=b;_vpBuf[14]=d;_vpBuf[15]=abs(a);_vpBuf[16]=abs(b);_vpBuf[17]=abs(d);
 // [0,1,fh]
 fc=fh*cp-sp;a=si*fc;b=fh*sp+cp;d=-co*fc;
 _vpBuf[18]=a;_vpBuf[19]=b;_vpBuf[20]=d;_vpBuf[21]=abs(a);_vpBuf[22]=abs(b);_vpBuf[23]=abs(d);
 // [0,-1,fh]
 fc=fh*cp+sp;a=si*fc;b=fh*sp-cp;d=-co*fc;
 _vpBuf[24]=a;_vpBuf[25]=b;_vpBuf[26]=d;_vpBuf[27]=abs(a);_vpBuf[28]=abs(b);_vpBuf[29]=abs(d);
 return _vpBuf
}
function intersectsRun(o,c,p){
 const x=o.cx-c.x,y=o.cy-c.y,z=o.cz-c.z,rx=o.rx,ry=o.ry,rz=o.rz;
 if(p[0]*x+p[1]*y+p[2]*z+p[3]*rx+p[4]*ry+p[5]*rz<0)return false;
 if(p[6]*x+p[7]*y+p[8]*z+p[9]*rx+p[10]*ry+p[11]*rz<0)return false;
 if(p[12]*x+p[13]*y+p[14]*z+p[15]*rx+p[16]*ry+p[17]*rz<0)return false;
 if(p[18]*x+p[19]*y+p[20]*z+p[21]*rx+p[22]*ry+p[23]*rz<0)return false;
 if(p[24]*x+p[25]*y+p[26]*z+p[27]*rx+p[28]*ry+p[29]*rz<0)return false;
 return true
}
function finalize(){
 for(let [key,c] of cells){
   if(c.v.length!==c.used){
     c.v=c.v.slice(0,c.used);
     if(packedWorld)c.bytes=new Uint8Array(c.v.buffer)
   }
   c.count=c.used/cellStep;
   const bake=typeof indirectLight!=='undefined'&&indirectLight[key];
   if(bake&&bake.length===c.count)for(let j=0,i=5;i<c.used;i+=cellStep,j++){
     // A tall wall face is one triangle pair from its buried foot to its top, whose top corners sit inside
     // the coping and bake as fully shut in: spread over the face that turns the whole wall dark. Skip those.
     if(j%3===0){const t=i-5,y0=c.v[t+1],y1=c.v[t+cellStep+1],y2=c.v[t+2*cellStep+1];
      const pool=max(y0,y1,y2)< -95&&c.v[t]> -931&&c.v[t]< -885&&abs(c.v[t+2]-roadZ)<35; // the Siloam pool's sides, which stand in the open air
      if(pool||max(y0,y1,y2)-min(y0,y1,y2)>12){i+=2*cellStep;j+=2;continue}}
     if(packedWorld){
       const m=i*4,b=c.bytes,ao=(bake.charCodeAt(j)-65)/25;
       b[m]=round(b[m]*(1-.63*ao));b[m+1]=round(b[m+1]*(1-.68*ao));b[m+2]=round(b[m+2]*(1-.69*ao));continue
     }
     const ao=(bake.charCodeAt(j)-65)/25;
     c.v[i]*=1-.63*ao;c.v[i+1]*=1-.68*ao;c.v[i+2]*=1-.69*ao
   }
   spatialRuns(c);
   c.cx=(c.x+c.X)/2;c.cy=(c.y+c.Y)/2;c.cz=(c.z+c.Z)/2;c.rad=hypot(c.x-c.cx,c.y-c.cy,c.z-c.cz);
 }
}
function castsSun(m){return !(m===12||m===7||m===14||m===18||m===19||(m>=24&&m<26))}
// After the static mesh reaches WebGL the CPU only needs XYZ for sun shadows.
// Strip non-casters before the secondary copy and keep the original order.
function shadowPositions(v){
 let n=0;for(let j=8;j<v.length;j+=30)if(castsSun(v[j]))n+=9;
 let a=new Float32Array(n),k=0;
 for(let j=0;j<v.length;j+=30)if(castsSun(v[j+8]))for(let i=j;i<j+30;i+=10){
   a[k++]=v[i];a[k++]=v[i+1];a[k++]=v[i+2]
 }
 return a
}
function* makeShadowField(SX,SZ,list=cells.values(),size=SM,density=SCALE,xOffset=SHX,zOffset=SHZ,depth=new Uint16Array(size*size)){
 let batch=0;
 for(let cell of list){
  if(!layerActive(cell.style))continue;
  const v=cell.casters||cell.v,k=cell.casters?3:cell.bytes?7:10;
  for(let i=0;i<v.length;i+=3*k){
   if(++batch%1450===0)yield;
   if(k===7?!castsSun(cell.bytes[i*4+24]):k===10&&!castsSun(v[i+8]))continue;
   let j=i+k,l=j+k,a=v[i+1],b=v[j+1],c=v[l+1];
   let x=(v[i]-SX*a+xOffset)*density,y=(v[i+2]-SZ*a+zOffset)*density;
   let u=(v[j]-SX*b+xOffset)*density,w=(v[j+2]-SZ*b+zOffset)*density;
   let s=(v[l]-SX*c+xOffset)*density,t=(v[l+2]-SZ*c+zOffset)*density;
   let dx=u-x,dy=w-y,du=s-x,dv=t-y,det=dx*dv-dy*du;
   if(abs(det)<.01)continue;
   let hx=256*((b-a)*dv-(c-a)*dy)/det,hy=256*((c-a)*dx-(b-a)*du)/det;
   let from=max(0,ceil(min(y,w,t))),to=min(size-1,floor(max(y,w,t)));
   for(let j=from;j<=to;j++){
    let A=(j>=y)!=(j>=w),B=(j>=y)!=(j>=t),C=(j>=w)!=(j>=t);
    if(!A&&!B)continue;
    let m=A?x+(j-y)*dx/dy:u+(j-w)*(s-u)/(t-w);
    let n=B?x+(j-y)*du/dv:u+(j-w)*(s-u)/(t-w);
    let left=max(0,ceil(min(m,n))),right=min(size-1,floor(max(m,n)));
    let h=(a+128)*256+hy*(j-y)+hx*(left-x),k=j*size+left;
    for(let l=left;l<=right;l++,k++,h+=hx)if(h>depth[k])depth[k]=h
   }
  }
 }
 return depth;
}
function economy(){return safeView||typeof quality!=='undefined'&&(quality==='low'||quality==='auto'&&level<.4)}
const _sortDist=(a,b)=>a.dist-b.dist;
function visible(cam){
 const low=economy(),far=low?(cam.z>160?361:305):700;
 const a=_visCells;a.length=0;
 const {x,y,z,si,co,sp,cp,fw,fh}=cam,fw1=1+fw,fh1=1+fh;
 for(let c of cells.values()){
   if(!layerActive(c.style))continue;
   const u=c.cx-x,v=c.cy-y,w=c.cz-z,r=c.rad;
   const f=u*si-w*co,m=f*cp+v*sp;
   // The 3D engine keeps every cell around the player, not only those in view, so turning never pops buildings in.
   if(!window.__threeEng){if(m<-r||m>1380+r)continue;
   if(abs(u*co+w*si)>m*fw+r*fw1||abs(v*cp-f*sp)>m*fh+r*fh1)continue}
   const d=sqrt(u*u+v*v+w*w)-r;
   if(c.detail===9){if(!low||d<far||abs(c.cz-333)>99){c.dist=d;a.push(c)}continue}
   if(low&&(d>far&&c.Y<38&&r<72||d>240&&r<7||d>104&&r<3.6||c.detail&&d>c.detail*27))continue;
   if(c.detail&&d>c.detail*35)continue;
   if(d>450&&c.Y<40&&r<75&&abs(c.cz)>152&&z<300)continue;
   if(d>620&&c.Y<40&&r<75&&c.cz>179)continue;
   if(d>740&&c.Y<40&&r<75&&c.cz< -190)continue;
   c.dist=d;a.push(c)
 }
 a.sort(_sortDist);
 if(!objectClipping||window.__threeEng)return a;
 const visibleRuns=_visRuns;visibleRuns.length=0;
 const planes=viewPlanes(cam);
 for(let i=0;i<a.length;i++){
  const c=a[i];
  if(!intersectsRun(c,cam,planes))continue;
  if(!splitBatches||!c.parts){visibleRuns.push(c);continue}
  const parts=c.parts;
  for(let j=0;j<parts.length;j++){const run=parts[j];if(intersectsRun(run,cam,planes))visibleRuns.push(run)}
 }
 return visibleRuns
}
function camAt(x,y,z,yaw,pitch,fh,aspect){
 return {x,y,z,si:sin(yaw),co:cos(yaw),sp:sin(pitch),cp:cos(pitch),fh,fw:fh*aspect}
}

;
// marketday.js
'use strict';
// One indexed mesh & 8-bit palette per source. Decoded once, even when
// re-uploading the surfaces after a context loss. Linear mips on both paths.
const handwares=[],waresRGB=[],studyNormals=[];
function fillStudies(tile){
 const unpack=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a};
 for(let [id,name,mixIn] of [[2,'old_sandstone_02',1],[4,'clay_plaster',.74],[5,'weathered_brown_planks',.89],[30,'brown_leather',.38]]){
   const src=studyNormals[id]??=unpack(studyMaterials[name]),a=textures[id][0];
   tile(id,(x,y)=>{let k=x+(y<<8);return mix(a[k],src[3*k],mixIn)})
 }
 const names=['food_pomegranate_01','food_apple_01','wicker_basket_01','planter_pot_clay','tree_stump_01','rock_07'];
 for(let i=0;i<names.length;i++){
   const id=33+i;
   Tsize[id]=[.22,.19,.69,.56,1.5,.77][i];
   if(!handwares[i]){
     const [vs,fs,pal]=recoveredModels[names[i]];
     handwares[i]={v:new Int16Array(unpack(vs).buffer),f:new Uint16Array(unpack(fs).buffer),id};
     const layer=unpack(pal),data=new Uint8Array(196608);
     for(let j=0;j<65536;j++){
       let rgb=3*layer[j+768];for(let k=0;k<3;k++)data[j*3+k]=layer[rgb+k]
     }
     let levels=waresRGB[id]=[data];
     if(safeView){for(let w=128;w>=1;w>>=1){
       let lo=new Uint8Array(w*w*3),hi=levels.at(-1);
       for(let y=0;y<w;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++){
         let a=(4*y*w+2*x)*3+c;
         lo[(x+y*w)*3+c]=(hi[a]+hi[a+3]+hi[a+w*6]+hi[a+w*6+3]+2)>>2
       }
       levels.push(lo)
     }}
   }
   tile(id,()=>216)
 }
}
function relic(i,x,y,z,size,angle,tint=0xe8e8e8,lean=0){
 let {v,f,id}=handwares[i],c=cos(angle),s=sin(angle),w=cos(lean),t=sin(lean),pts=[];
 for(let j=0;j<v.length;j+=8){
   let u=v[j]/30000,h=v[j+1]/30000,b=v[j+2]/30000;
   let n=v[j+3]/32767,l=v[j+4]/32767,m=v[j+5]/32767;
   let V=b*w+h*t,Y=h*w-b*t,N=m*w+l*t;
   pts.push([x+size*(u*c+V*s),y+size*Y,z+size*(V*c-u*s),.78+.22*smooth(0,[.047,.04,.08,.09,.25,.089][i],h),
      v[j+6]/32767,v[j+7]/32767,normalKey(n*c+N*s,l*w-m*t,N*c-n*s)])
 }
 for(let j=0;j<f.length;j+=3)face(pts[f[j]],pts[f[j+1]],pts[f[j+2]],null,tint,id)
}
function harvest(x,y,z,apple=false){
 let save=detail;detail=1;
 // Long axis along the counter. A fitted lower layer, then staggered upper fruit.
 tableLinen(x,y,z);y+=.008;
 relic(2,x,y,z,1.82,PI/2+.06,0xfff3de);
 const g=apple?.104:.117;
 let j=0;
 for(let [h,rows] of [[.028,[3,4,3]],[.109,[4,5,4]],[.188,[3,4,3]],[.264,[2,2]]]){
  for(let r=0;r<rows.length;r++)for(let q=0;q<rows[r];q++){
   let X=(r-(rows.length-1)*.5)*g,Z=(q-(rows[r]-1)*.5)*g;
   let t=j++*13.328+(apple?2.65:0),scale=(apple?1.13:1.03)+.062*sin(t*2.3);
   let tint=(apple?[0xffeecc,0xe7f4b4,0xffc789]:[0xffeddd,0xf4ccb5,0xffdfaa,0xd7c2bd])[j%(apple?3:4)];
   relic(apple?1:0,x+X+.008*cos(t),y+h*(apple?.942:1)+.008*cos(5*t),z+Z,scale,t,tint,.41*sin(t))
  }
 }
 sprig(x+.346,y,z-.255,1);sprig(x+.19,y+.176,z+.175,1);
 detail=save
}
function rockGarden(){
 let save=detail;detail=1;
 for(let [z,s,w] of [[317,-1,2.7],[329,-1,2.2],[337,1,2.6],[352,1,2.8],[524,-1,3],[531,1,2.45],[745,1,3.4],[735,-1,2.9]]){
   let x=roadEast(z)+s*(roadWidth(z)+.94);
   for(let j=0;j<3;j++){
     let U=x+s*.29*j,V=z+.41*j,S=w*(1-.24*j);
     relic(5,U,height(U,V)-.041*S,V,S,z+j*1.9,0xffe8c6)
   }
 }
 for(let [z,s] of [[366,-1],[521,1],[644,-1]]){
   let u=roadEast(z)+s*(roadWidth(z)+2.3);
   relic(4,u,height(u,z)-.051,z,.83,z*.32,0xefd7c3);solid(u,z,.54,.53)
 }
 detail=save
}
// Lay a striped, undyed linen cloth over the display. Both edges fall
// over the trestle. Each short fringe follows the local fold.
function tableLinen(x,y,z){
 let save=detail;detail=1;
 const rows=[[-.517,-.156],[-.539,-.042],[-.53,.003],[-.5,.009],[-.18,.007],[.16,.006],[.51,.008],[.55,.003],[.57,-.036],[.584,-.16],[.592,-.264]];
 function point(i,k){
   let u=i/48,[d,h]=rows[k],a=u*TAU;
   let f=.011*sin(9*a)+.007*sin(21*a+.71)+.008*cos(5*a);
   let fall=smooth(-.01,-.18,h);
   return [x+d+fall*f*1.4,y+h+(.39*sin(a*3)+.53*cos(a*2)+.39*sin(a*16))*(.0014+fall*.039),z+(u-.5)*.855+.006*cos(a*4),.94+.051*cos(a*13),u*1.87,(d-h)*2]
 }
 for(let i=0;i<48;i++){
   const k=min(i,47-i),c=[1,3,4,8].includes(k)?0x284255:k===6?0xb18147:0xf2ddb2;
   for(let j=0;j<rows.length-1;j++)face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c,21);
   const a=point(i,10);beam(a,[a[0]+.007*sin(i),a[1]-.034-.011*cos(i*2),a[2]+.008*cos(3*i)],.0033,c,21,3,.0017)
 }
 detail=save
}
function sprig(x,y,z,dir){
 const old=detail;detail=1;
 let tip=[x+.065,y+.027,z+.224*dir];
 beam([x,y,z],tip,.0036,0x674025,5,5,.0016);
 for(let j=0;j<7;j++){
  let t=j/7,a=[x+.065*t,y+.027*t,z+.224*dir*t],s=j%2?1:-1,u=.041+.027*sin(j*1.31);
  let b=[a[0]+s*u,a[1]+.014+.022*cos(j*2),a[2]+.068*dir];
  let m=b.map((v,k)=>mix(a[k],v,.46));m[1]+=.018;
  let q=[m[0]-.016,m[1]-.009,m[2]+s*dir*.017],r=[m[0]+.016,m[1]-.007,m[2]-s*dir*.017];
  for(let p of [q,r])face(a,p,b,m,p===q?0x7b8b3e:0x536330,0,1,[.06,.9,s*.42])
 }
 detail=old
}

;
// nature.js
'use strict';
const rad=PI/180,lat=31.778*rad,lon=35.235;
const clockIL=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jerusalem',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
function localIL(ms){
 let p={};for(let i of clockIL.formatToParts(ms))if(i.type!=='literal')p[i.type]=+i.value;
 let day=Date.UTC(p.year,p.month-1,p.day),sec=p.hour*3600+p.minute*60+p.second;
 return {day,sec,zone:round((day+sec*1000-ms)/60000)}
}
function coordinates(ms){
 let t=(ms/86400000-10957.5)/36525,l=(280.46646+36000.76983*t+.0003032*t*t)*rad,m=(357.52911+35999.05029*t-.0001537*t*t)*rad;
 let e=.016708634-t*(.000042037+.0000001267*t);
 let c=sin(m)*(1.914602-t*(.004817+.000014*t))+sin(2*m)*(.019993-.000101*t)+.000289*sin(3*m);
 let w=(125.04-1934.136*t)*rad,L=l+rad*(c-.00569-.00478*sin(w));
 let obl=(23+26/60+(21.448-t*(46.815+t*(.00059-.001813*t)))/3600+.00256*cos(w))*rad;
 let y=Math.tan(obl/2)**2;
 let eq=(y*sin(2*l)-2*e*sin(m)+4*e*y*sin(m)*cos(2*l)-.5*y*y*sin(4*l)-1.25*e*e*sin(2*m))*4/rad;
 return {dec:Math.asin(sin(obl)*sin(L)),eq}
}
function almanac(day){
 function cross(s){
  let min=720-4*lon;
  for(let i=0;i<3;i++){
   let {dec,eq}=coordinates(day+min*60000);
   min=720-4*lon-eq+s*4/rad*Math.acos((cos(90.833*rad)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))
  }
  return min+localIL(day+min*60000).zone
 }
 return {day,rise:cross(-1),noon:cross(0),set:cross(1)}
}
let local=localIL(Date.now()),times=almanac(local.day),tick=-1,solar;
// Game time: a whole day and night lasts 48 real minutes (30× real time), starting from the real Jerusalem hour.
const DAY_MIN=48;let gameClock=null;
function liveTime(){
 let ms=Date.now();
 if(tick!==floor(ms/1000)){tick=floor(ms/1000);local=localIL(ms)}
 if(!gameClock)gameClock={ms,h:local.sec/3600,day:0};
 const t=gameClock.h+(ms-gameClock.ms)/(DAY_MIN*60000)*24,day=floor(t/24);
 if(day!==gameClock.day){gameClock.day=day;if(typeof calNext==='function')calNext()} // midnight: the calendar moves to the next day
 return t-day*24
}
function sunlight(h,real){
 let m=h*60,zone=real?local.zone:localIL(times.day+(m-150)*60000).zone,ms=times.day+(m-zone)*60000;
 let {dec,eq}=coordinates(ms),A=((m-zone+eq+4*lon)/4-180)*rad;
 function dir(d,a){return [cos(lat)*sin(d)-sin(lat)*cos(d)*cos(a),sin(lat)*sin(d)+cos(lat)*cos(d)*cos(a),-cos(d)*sin(a)]}
 let [x,y,z]=dir(dec,A),alt=Math.asin(y)/rad;
 let n=ms/86400000-10957.5,L=(218.316+13.176396*n+6.289*sin((134.963+13.064993*n)*rad))*rad,B=5.128*rad*sin((93.272+13.22935*n)*rad),e=23.439*rad;
 let moon=dir(Math.asin(sin(B)*cos(e)+cos(B)*sin(e)*sin(L)),(280.460618+360.985647366*n+lon)*rad-atan2(sin(L)*cos(e)-Math.tan(B)*sin(e),cos(L)));
 let am=m<times.noon,f=(alt+.833)/12,phase=am?6+f:18-f;
 if(f>=1)phase=7+10*clamp((m-times.rise-54)/(times.set-times.rise-108),0,1);
 if(f<=-1)phase=am?clamp(h-times.rise/60+6,0,5):clamp(h-times.set/60+18,19,24);
 return {x,y,z,alt,moon,phase}
}
function hhmm(m){return String(floor(round(m)/60)).padStart(2,'0')+':'+String(round(m)%60).padStart(2,'0')}
function breeze(t){return .52+.26*sin(t*.48)+.16*sin(t*1.21+.61)+.06*cos(t*3.1)}
function wave(x,z,t){return .021*sin(2.2*x+1.3*z-2.84*t)+.012*sin(3.7*z-1.37*x-3.71*t)+.007*sin(5.21*x-4.23*t+sin(z))}

;
// render.js
'use strict';
let field=null,sky,gpuGlobalShadow=!safeView;

let liveShadows=false,uploadMaterials=null;
function software(canvas,occlusion=true){
 // A compact sun-space height map for actors keeps the paving and
 // individual steps visible underneath their moving shadows.
 liveShadows=true;
 const atlasSize=640,atlasDensity=25,shadowPixels=new Uint16Array(atlasSize*atlasSize);
 let shadowX=0,shadowZ=0;
 const ctx=canvas.getContext('2d',{alpha:false}),near=.075;
 let W,H,F,frame,pixels,depth,time,cam,cloudOffset=0;
 // Conservative occlusion for the CPU path. Depth only increases within
 // a frame. A cached tile minimum stays a lower bound after later draws.
 let tiles,tilesWide,wind,sw,cw,lum,depthTest;
 function covered(o){
   const {x,y,z,si,co,sp,cp}=cam;
   const a=o.cx-x,b=o.cy-y,c=o.cz-z;
   const f=a*si-c*co,d=f*cp+b*sp,r=o.rx*abs(si)+o.rz*abs(co);
   const rd=r*abs(cp)+o.ry*abs(sp),front=d-rd;
   if(front<=near)return false;
   const u=a*co+c*si,v=f*sp-b*cp;
   const ru=o.rx*abs(co)+o.rz*abs(si),rv=r*abs(sp)+o.ry*abs(cp);
   const nearScale=F/front,farScale=F/(d+rd);
   const x0=max(0,floor(W*.5+(u-ru)*(u<ru?nearScale:farScale)));
   const x1=min(W-1,ceil(W*.5+(u+ru)*(u> -ru?nearScale:farScale)));
   const y0=max(0,floor(H*.5+(v-rv)*(v<rv?nearScale:farScale)));
   const y1=min(H-1,ceil(H*.5+(v+rv)*(v> -rv?nearScale:farScale)));
   if(x0>x1||y0>y1)return true;
   const limit=1.00002/front;
   if(depth[((y0+y1)>>1)*W+((x0+x1)>>1)]<limit)return false;
   for(let ty=y0>>3;ty<=y1>>3;ty++){
     for(let tx=x0>>3;tx<=x1>>3;tx++){
       const id=ty*tilesWide+tx;
       if(tiles[id]>=limit)continue;
       let least=Infinity;
       const xEnd=min(W,tx*8+8),yEnd=min(H,ty*8+8);
       for(let yy=ty*8;yy<yEnd;yy++){
         for(let xx=tx*8,j=yy*W+xx;xx<xEnd;xx++,j++){
           const q=depth[j];if(q<limit)return false;
           if(q<least)least=q
         }
       }
       tiles[id]=least
     }
   }
   return true
 }
 function background(){
  const {si,co,sp,cp}=cam;
  for(let y=0;y<H;y++){
   let p=(H*.5-y)/F,v=cp*p+sp,f=cp-sp*p;
   if(v<-.1){pixels.fill(sky[0],y*W,y*W+W);continue}
   let a,b;
   for(let x=0;x<=W+8;x+=8){
    let u=(x-W*.5)/F,len=sqrt(1+p*p+u*u);
    let na=512+atan2(u*co+f*si,u*si-f*co)*162.975+cloudOffset;
    let nb=max(0,v/len*255);
    if(x>0){
      let dx=na-a;if(dx>512)dx-=1024;else if(dx< -512)dx+=1024;
      let k=y*W+x-8,j2=min(8,W-x+8);for(let j=0;j<j2;j++)pixels[k+j]=sky[((b+(nb-b)*j*.125)|0)*1024+(floor(a+dx*j*.125)&1023)]
    }a=na;b=nb;
   }
  }
 }
 // Interpolate attributes divided by view depth, including the light-space coordinates.
 let P=Array.from({length:6},()=>new Float64Array(9));
 function clip(a,b,o){let t=(near-a[2])/(b[2]-a[2]);for(let i=0;i<9;i++)o[i]=mix(a[i],b[i],t);o[2]=near;return o}
 function tri(A,B,C,v,idx){
   let ia=1/A[2],ib=1/B[2],ic=1/C[2];
   let ax=W*.5+F*A[0]*ia,ay=H*.5-F*A[1]*ia,bx=W*.5+F*B[0]*ib,by=H*.5-F*B[1]*ib,cx=W*.5+F*C[0]*ic,cy=H*.5-F*C[1]*ic;
   let x1=bx-ax,x2=cx-ax,y1=by-ay,y2=cy-ay,D=x1*y2-x2*y1;
   if(abs(D)<.18||min(ax,bx,cx)>=W||max(ax,bx,cx)<0)return;
   let top=max(0,ceil(min(ay,by,cy))),bot=min(H-1,floor(max(ay,by,cy)));
   if(top>bot)return;
   // Only reject when every sample in the small screen rectangle is nearer.
   if(depthTest&&bot-top<13){
     const left=max(0,ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx)));
     if(right-left<13){
       if(left>right)return;
       const limit=1.00002*max(ia,ib,ic);
       if(depth[top*W+left]>limit){
         let hidden=true;
         outer: for(let y=top;y<=bot;y++)for(let j=y*W+left,e=y*W+right;j<=e;j++){
           if(depth[j]<limit){hidden=false;break outer}
         }
         if(hidden)return
       }
     }
   }
   let l=y2/D,m=-y1/D,o=-x2/D,q=x1/D;
   let z1=(ib-ia)*l+(ic-ia)*m,z2=(ib-ia)*o+(ic-ia)*q;
   let u0=A[3]*ia,uB=B[3]*ib-u0,uC=C[3]*ic-u0,ux=uB*l+uC*m,uy=uB*o+uC*q;
   let v0=A[4]*ia,vB=B[4]*ib-v0,vC=C[4]*ic-v0,vx=vB*l+vC*m,vy=vB*o+vC*q;
   let s0=A[5]*ia,sB=B[5]*ib-s0,sC=C[5]*ic-s0,sx=sB*l+sC*m,sy=sB*o+sC*q;
   let t0=A[6]*ia,tB=B[6]*ib-t0,tC=C[6]*ic-t0,tx=tB*l+tC*m,ty=tB*o+tC*q;
   let h0=A[7]*ia,hB=B[7]*ib-h0,hC=C[7]*ic-h0,hx=hB*l+hC*m,hy=hB*o+hC*q;
   let ao0=A[8]*ia,aoB=B[8]*ib-ao0,aoC=C[8]*ic-ao0,aoX=aoB*l+aoC*m,aoY=aoB*o+aoC*q;
   let tex=v[idx+8]|0,packed=v[idx+9]|0,shadow=tex===12,glow=tex===15;
   const [nx,ny,nz]=light.sun, [sr,sg,sb]=light.direct,[fr,fg,fb]=light.haze,[ar,ag,ab0]=light.ambient;
   let sun=shadow?0:max(0,(((packed>>16)-127)*nx+((packed>>8&255)-127)*ny+((packed&255)-127)*nz)/126);
   if(tex===22||tex===23||tex===26||tex>=33){
     let u=0;
     for(let j=idx;j<=idx+20;j+=10){let q=v[j+9]|0;u+=((q>>16)-127)*nx+((q>>8&255)-127)*ny+((q&255)-127)*nz}
     sun=max(0,u/378)
   }
   let windowLight=tex===16?light.flame:0;

   let r=(v[idx+5]+v[idx+15]+v[idx+25])/648,g=(v[idx+6]+v[idx+16]+v[idx+26])/648,b=(v[idx+7]+v[idx+17]+v[idx+27])/648;
   let shade=tex===9?1.095:1,flash=0,grazing=0;
   let avgLight=1/max(.1,(A[8]+B[8]+C[8])/3);
   let goldBounce=0;
   if(tex===9){
     let u=cam.x-v[idx],v1=cam.y-v[idx+1],w=cam.z-v[idx+2],len=hypot(u,v1,w)||1;
     u/=len;v1/=len;w/=len;
     let dot=(((packed>>16)-127)*u+((packed>>8&255)-127)*v1+((packed&255)-127)*w)/126;
     flash=pow(clamp((dot+sun)/(hypot(u+nx,v1+ny,w+nz)||1),0,1),18);
     grazing=pow(max(0,1-abs(dot)),3)*.19;
     let ry=2*dot*((packed>>8&255)-127)/126-v1;
     goldBounce=(.082+.178*smooth(-.086,.125,ry)+.16*Math.exp(-abs(ry)*9))*ar
   }
   let wavy=tex===7?time*.045:0;
   let mip=clamp(floor(Math.log2((glow?1:220)*min(A[2],B[2],C[2])/(F*Tsize[tex]))),0,7),N=256>>mip,mask=N-1,mat=textures[tex][mip],rgbTex=tex>=33?waresRGB[tex][mip]:null;
   for(let y=top;y<=bot;y++){
    let ab=(y>=ay)!=(y>=by),ac=(y>=ay)!=(y>=cy);
    if(!ab&&!ac)continue;
    let t=ab?ax+(y-ay)*x1/y1:bx+(y-by)*(cx-bx)/(cy-by),s=ac?ax+(y-ay)*x2/y2:bx+(y-by)*(cx-bx)/(cy-by);
    let x=max(0,ceil(min(t,s))),end=min(W-1,floor(max(t,s)));if(x>end)continue;
    let dx=x-ax,dy=y-ay,j=y*W+x;
    let z=ia+dx*z1+dy*z2,u=u0+dx*ux+dy*uy,vv=v0+dx*vx+dy*vy;
    let p=s0+dx*sx+dy*sy,k=t0+dx*tx+dy*ty,h=h0+dx*hx+dy*hy;
    let ao=ao0+dx*aoX+dy*aoY;
    for(;x<=end;x++,j++,ao+=aoX,z+=z1,u+=ux,vv+=vx,p+=sx,k+=tx,h+=hx){
     if(depth[j]>=z)continue;
     let d=1/z,sample=(floor((u*d+wavy)*N)&mask)+(floor((vv*d+wavy*.5)*N)&mask)*N,c=mat[sample];
     if(tex>=24&&tex<=25){if(c<(tex===24?78:47))continue;c=148+c*.41}
     if(!glow)depth[j]=z;
     if(glow){
       let v=pixels[j];pixels[j]=0xff000000|(min(255,(v>>16&255)+b*c)|0)<<16|(min(255,(v>>8&255)+g*c)|0)<<8|(min(255,(v&255)+r*c)|0);
       continue
     }
     if(tex===14){pixels[j]=0xff000000|(min(255,b*c)|0)<<16|(min(255,g*c)|0)<<8|(min(255,r*c)|0);continue}
     let illum=sun;
     c*=clamp(ao*d*avgLight,.44,1.75);
     if(tex===7)c=201+(c-201)*.29;
     if(sun>0&&tex!==12){
       let a=(p*d+.5)|0,b=(k*d+.5)|0;
       if(a>=1&&b>=1&&a<SM-1&&b<SM-1){
         let i=b*SM+a,H=h*d+(tex===8||tex===19?134:77);
         if(d>75){if(field[i]>H)illum=0}
         else{
           let du=p*d-a,dv=k*d-b;
           let m=du<0?-1:1,n=dv<0?-SM:SM;
           let f=abs(du),g=abs(dv);
           illum*=mix(mix(+(field[i]<=H),+(field[i+m]<=H),f),mix(+(field[i+n]<=H),+(field[i+m+n]<=H),f),g)
         }
       }
     }
     if(illum>0&&d<26){
       let sx=p*d*(atlasDensity/SCALE)+shadowX,sz=k*d*(atlasDensity/SCALE)+shadowZ;
       if(sx>=1&&sz>=1&&sx<atlasSize-2&&sz<atlasSize-2){
         let ix=floor(sx),iz=floor(sz),at=iz*atlasSize+ix,y0=h*d+8+14*(1-sun);
         let blend=mix(mix(+(shadowPixels[at]>y0),+(shadowPixels[at+1]>y0),sx-ix),
           mix(+(shadowPixels[at+atlasSize]>y0),+(shadowPixels[at+atlasSize+1]>y0),sx-ix),sz-iz);
         illum*=1-.96*blend
       }
     }
     let fog=min(.99,max(0,(d-10)*.00152)/(1+d*.00079));
     let l=0;
     if(d<158){
       let yy=h*d/256-128,xx=p*d/SCALE-SHX+yy*SX,zz=k*d/SCALE-SHZ+yy*SZ;
       let U=floor((xx+975)*.51),V=floor((zz+996)*.51);
       if(U>=0&&U<1024&&V>=0&&V<1024){
        let key=(V*1024+U)*4,heat=lampMap[key];
        if(heat){
         let diff=yy-(lampMap[key+1]*.8-112);
         let local=zz<0&&zz> -27.4&&abs(xx)<4.4?1:lum;
         l=local*heat/255*(1+(lampMap[key+2]-127)*sw+(lampMap[key+3]-127)*cw)/(1+.056*diff*diff);
        }
       }
     }
     let shadowMix=shadow?1.12:1;
     let cr=r*c*(ar*shadowMix+sr*illum+1.25*l)*shade+205*windowLight,cg=g*c*(ag*shadowMix+sg*illum+.55*l)+117*windowLight,cb=b*c*(ab0*shadowMix+sb*illum+.115*l)+34*windowLight;
     if(rgbTex){cr*=rgbTex[sample*3]/216;cg*=rgbTex[sample*3+1]/216;cb*=rgbTex[sample*3+2]/216}
     if(tex===7){
      let U=u*d*5,V=vv*d*5;
      let noise=sin(2.2*U+1.3*V-2.84*time)+.65*cos(3.7*V-1.37*U-3.71*time)+.27*sin(8*V+time);
      let slope=clamp(abs(cam.y-(h*d/256-128))/d,.01,1);
      let reflect=clamp(.14+.71*(1-slope)**3+noise*.048,.08,.85);
      let gleam=pow(.5+.5*cos(4.2*V+1.1*U+1.04*noise+time*1.59),9)*slope*13*sr;
      cr+=gleam;cg+=gleam*1.27;cb+=gleam*.8;
      let shine=pow(max(0,noise*.51),12)*76*sr;
      cr=mix(cr,fr,reflect)+shine;cg=mix(cg,fg,reflect)+shine;cb=mix(cb,fb,reflect)+shine*.85
     }
     if(tex===9){
      let specular=255*(illum*flash*.83+grazing);
      let shine=goldBounce*(c/216)*255;
      cr+=specular*sr+shine;cg+=specular*sg*.86+shine*.79;cb+=specular*sb*.54+shine*.38
     }
     if(tex===31){
       let band=smooth(141,208,c);
       cr*=.61+band*.83;cg*=.61+band*1.48;cb*=.61+band*.93
     }
     if(cr>220)cr=220+45*(cr-220)/(45+cr-220);
     if(cg>220)cg=220+45*(cg-220)/(45+cg-220);
     if(cb>220)cb=220+45*(cb-220)/(45+cb-220);
     let R=min(255,cr+(fr-cr)*fog)|0,G=min(255,cg+(fg-cg)*fog)|0,Bb=min(255,cb+(fb-cb)*fog)|0;
     pixels[j]=0xff000000|Bb<<16|G<<8|R
    }
   }
 }
 // Expand at most one visible run if the graphics context is unavailable.
 let scratch;
 function drawCell(o){
   if(!o.bytes){geometry(o.v);return}
   const v=o.v,b=o.bytes,n=o.count*10;
   if(!scratch||scratch.length<n)scratch=new Float32Array(n);
   for(let k=0,i=0;k<n;k+=10,i+=7){
     for(let j=0;j<5;j++)scratch[k+j]=v[i+j];
     const m=4*i+20;
     scratch[k+5]=b[m]*1.3125;scratch[k+6]=b[m+1]*1.3125;scratch[k+7]=b[m+2]*1.3125;
     scratch[k+8]=b[m+4];scratch[k+9]=b[m+5]*65536+b[m+6]*256+b[m+7]
   }
   geometry(scratch.subarray(0,n))
 }
 function geometry(v){
  const {x,y,z,si,co,cp,sp,fw,fh}=cam;
  for(let i=0;i<v.length;i+=30){
   let mask=31,behind=0;
   for(let j=0,k=i;j<3;j++,k+=10){
    let a=v[k]-x,b=v[k+1]-y,c=v[k+2]-z,p=P[j],f=a*si-c*co;
    let dep=p[2]=f*cp+b*sp,u=p[0]=a*co+c*si,w=p[1]=b*cp-f*sp;
    if(v[k+8]===7)b+=wave(v[k],v[k+2],time);
    if(v[k+8]===18||(v[k+8]>=24&&v[k+8]<=25)){
      let flex=v[k+8]===18?.053:.115*clamp(1-v[k+4],0,1);
      let front=sin(time*1.4-v[k]*.18-v[k+2]*.12);
      let gain=flex*wind*(.93+.47*front);
      a+=gain*(sin(time*2.1+v[k]*.8+v[k+2]+v[k+1]*.45)+.64);
      c+=gain*.37*sin(3.7*time+.42*v[k]+v[k+2])
    }
    if(v[k+8]===7||v[k+8]===18||(v[k+8]>=24&&v[k+8]<=25)){f=a*si-c*co;dep=p[2]=f*cp+b*sp;u=p[0]=a*co+c*si;w=p[1]=b*cp-f*sp}
    mask&=(u< -dep*fw?1:0)|(u>dep*fw?2:0)|(w< -dep*fh?4:0)|(w>dep*fh?8:0)|(dep<near?16:0);
    if(dep<near)behind++;
   }
   if(mask)continue;
   for(let j=0,k=i;j<3;j++,k+=10){
    let p=P[j],h=v[k+1];p[3]=v[k+3];p[4]=v[k+4];
    p[5]=(v[k]-h*SX+SHX)*SCALE;p[6]=(v[k+2]-h*SZ+SHZ)*SCALE;p[7]=(h+128)*256;p[8]=v[k+5]+v[k+6]+v[k+7];
   }
   if(!behind)tri(P[0],P[1],P[2],v,i);
   else{
     let a=0;while((P[a][2]<near)!==(behind===1))a++;
     let A=P[a],B=P[(a+1)%3],C=P[(a+2)%3],D=clip(A,B,P[3]),E=clip(A,C,P[4]);
     if(behind===2)tri(A,D,E,v,i);else{tri(D,B,C,v,i);tri(D,C,E,v,i)}
   }
  }
 }
 return function(c,objects,actors,t){
  if(canvas.width!==W||canvas.height!==H){
   W=canvas.width;H=canvas.height;frame=ctx.createImageData(W,H);pixels=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H);
   tilesWide=ceil(W/8);tiles=new Float32Array(tilesWide*ceil(H/8));
  }
  cam=c;F=H*.5/c.fh;time=t;cloudOffset=0;depth.fill(0);tiles.fill(0);background();
  // The open eastern hillside has little architectural occlusion.
  depthTest=occlusion&&objectClipping&&cam.z<145;
  wind=breeze(t);sw=sin(t*8)*.00051;cw=cos(t*8)*.00051;lum=light.flame;
  let x0=round((c.x-SX*c.y)*atlasDensity),z0=round((c.z-SZ*c.y)*atlasDensity);
  shadowX=atlasSize/2-x0-SHX*atlasDensity;shadowZ=atlasSize/2-z0-SHZ*atlasDensity;
  let v=actors.subarray(0,actors.opaque);
  shadowPixels.fill(0);
  const pass=makeShadowField(SX,SZ,[{v}],atlasSize,atlasDensity,(atlasSize/2-x0)/atlasDensity,(atlasSize/2-z0)/atlasDensity,shadowPixels);
  while(!pass.next().done){}
  geometry(v);for(let o of objects)if(!depthTest||!o.rx||!covered(o))drawCell(o);geometry(actors.subarray(actors.opaque));
  ctx.putImageData(frame,0,0)
 }
}
// Static surfaces keep exact positions, UVs and all 24 packed normal
// bits. Colour is quantized with 31% highlight headroom. The upload staging
// array is reused one cell at a time, leaving CPU fallback geometry intact
// until the entire buffer has been accepted.
const siteStride=28;
let staticMeshBytes=0;
// Store exact within-cell matches once. A hash collision only loses a
// reuse opportunity. Never weld across a UV seam, tint or normal split.
function indexSite(collection){
 let size=0;
 for(const c of collection.values()){c.start=size;c.count=c.v.length/10;size+=c.count}
 const indices=new Uint32Array(size),cache=new Int32Array(8192);
 let unique=0;
 for(const c of collection.values()){
   const data=new Uint32Array(c.v.buffer,c.v.byteOffset,c.v.length);
   c.vertexStart=unique;
   for(let i=0,k=c.start;i<data.length;i+=10,k++){
     const h=(Math.imul(data[i],73856093)^Math.imul(data[i+1],19349663)^Math.imul(data[i+2],83492791)^data[i+9])>>>19;
     const previous=cache[h]-1,off=(previous-c.start)*10;
     if(off>=0&&data[i]===data[off]&&data[i+1]===data[off+1]&&data[i+2]===data[off+2]&&
        data[i+3]===data[off+3]&&data[i+4]===data[off+4]&&data[i+5]===data[off+5]&&data[i+6]===data[off+6]&&
        data[i+7]===data[off+7]&&data[i+8]===data[off+8]&&data[i+9]===data[off+9]){
       indices[k]=indices[previous]
     }else{
       cache[h]=k+1;indices[k]=unique++
     }
   }
   c.vertexCount=unique-c.vertexStart
 }
 return {indices,unique}
}
function packSite(c,stage,indices){
 const v=c.v,bytes=c.vertexCount*siteStride;
 if(!stage||stage.byteLength<bytes)stage=new Uint8Array(bytes);
 const f=new Float32Array(stage.buffer);
 let next=c.vertexStart;
 for(let i=0,q=c.start;i<v.length;i+=10,q++){
   if(indices[q]!==next)continue;
   const n=next++-c.vertexStart,j=n*7,k=n*siteStride;
   f[j]=v[i];f[j+1]=v[i+1];f[j+2]=v[i+2];f[j+3]=v[i+3];f[j+4]=v[i+4];
   stage[k+20]=clamp(round(v[i+5]/1.3125),0,255);stage[k+21]=clamp(round(v[i+6]/1.3125),0,255);
   stage[k+22]=clamp(round(v[i+7]/1.3125),0,255);stage[k+23]=255;
   let normal=v[i+9]|0;
   stage[k+24]=v[i+8];stage[k+25]=normal>>16;stage[k+26]=normal>>8;stage[k+27]=normal
 }
 return stage
}
function hardware(gl){
 const vs='#version 300 es\nprecision highp float;\n';
 function shader(tp,code){
  let s=gl.createShader(tp);gl.shaderSource(s,vs+code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s
 }
 function prog(v,f){
  let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
 const main=prog(`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec2 uv;
 layout(location=2) in vec3 color;
 layout(location=3) in vec4 mat;
 uniform vec3 eye;
 uniform float tm,windGust;
 uniform vec4 ang;
 uniform vec2 fov;
 out vec3 world,albedo,shading;
 out vec2 coords;
 flat out vec2 material;
 void main(){
   vec3 a=pos-eye;
   if(mat.x==7.)a.y+=.021*sin(2.2*pos.x+1.3*pos.z-2.84*tm)+.012*sin(3.7*pos.z-1.37*pos.x-3.71*tm)+.007*sin(5.21*pos.x-4.23*tm+sin(pos.z));
   if(mat.x==18.||(mat.x>=24.&&mat.x<=25.)){
     float flex=mat.x==18.?.053:.115*clamp(1.-uv.y,0.,1.);
     float gust=windGust;
     float gain=flex*gust*(.93+.47*sin(tm*1.4-pos.x*.18-pos.z*.12));
     a.x+=gain*(sin(tm*2.1+pos.x*.8+pos.z+pos.y*.45)+.64);
     a.z+=gain*.37*sin(3.7*tm+.42*pos.x+pos.z);
   }
   if((mat.x==26.||mat.x==27.)&&pos.y>2.2&&mat.z>0.){
     float wave=.022*sin(tm*2.4+pos.x*1.15+pos.z*.92)*(.65+.35*sin(tm*.75+pos.z*.25));
     a.y+=wave;a.x+=wave*.45;
   }
   float f=a.x*ang.x-a.z*ang.y;
   float z=f*ang.w+a.y*ang.z;
   gl_Position=vec4((a.x*ang.y+a.z*ang.x)/fov.x,(a.y*ang.w-f*ang.z)/fov.y,1.000102*z-.15,z);
   // The two-component actor attribute has z=0. Static normal Y is
   // biased into [1,253] so we can share both draw programs.
   bool surfaceMesh=mat.z>0.;
   int n=surfaceMesh?((int(mat.y)<<16)|(int(mat.z)<<8)|int(mat.w)):int(mat.y);
   shading=(vec3(float(n>>16),float((n>>8)&255),float(n&255))-127.)/126.;
   albedo=surfaceMesh?color*1.3125:color;world=pos;coords=uv;material=vec2(mat.x,float(n));
 }`,`
 precision highp int;
 precision highp sampler2DArray;
 uniform sampler2DArray tex;
 uniform highp sampler2DShadow globalDepth;
 uniform sampler2D lamps;
 uniform sampler2D sk;
 uniform highp sampler2DShadow closeDepth,actorDepth;
 uniform vec3 focusPoint;
 uniform vec3 nearField;
 uniform vec3 env,beamSun,fogCol,solar,eye;
 uniform vec4 shadowMeta;
 uniform vec2 tilt,lampOsc;
 uniform float fire;
 uniform float tm;
 uniform float wetness;
 in vec3 world,albedo,shading;
 in vec2 coords;
 flat in vec2 material;
 out vec4 pixel;
 float pcfSoft(highp sampler2DShadow sm,vec2 uv,float ref,vec2 texel){
   float ang=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853;
   float ca=cos(ang),sa=sin(ang);
   mat2 rot=mat2(ca,-sa,sa,ca);
   float sum=texture(sm,vec3(uv+rot*vec2(-.58,.32)*texel,ref));
   sum+=texture(sm,vec3(uv+rot*vec2(.64,.44)*texel,ref));
   sum+=texture(sm,vec3(uv+rot*vec2(.28,-.72)*texel,ref));
   sum+=texture(sm,vec3(uv+rot*vec2(-.74,-.48)*texel,ref));
   return sum*.25;
 }
 vec3 filmicGrade(vec3 x){
   vec3 c=max(x,vec3(0.));
   vec3 aces=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
   vec3 graded=mix(c/(1.+max(c-.84,vec3(0.))*.69),pow(clamp(aces,0.,1.),vec3(.86)),.66);
   float luma=dot(graded,vec3(.299,.587,.114));
   // Subtle Mediterranean split-tone: cool slate shadows, warm golden sunlit highlights
   vec3 shadowCool=vec3(.95,.98,1.05);
   vec3 highWarm=vec3(1.04,1.00,.94);
   graded*=mix(shadowCool,highWarm,smoothstep(.15,.78,luma));
   return clamp(mix(vec3(luma),graded,1.09),0.,1.);
 }
 void main(){
   float id=material.x;
   vec2 uv=coords;
   if(id==7.)uv+=vec2(.045,.0225)*tm;
   vec3 surface=texture(tex,vec3(uv,id)).rgb;
   float stone=surface.r;
   if(id>=24.&&id<=25.){if(stone<(id==24.?.286:.174))discard;stone=.574+stone*.445;}
   vec3 rgb=albedo*(id>=33.?surface:vec3(stone))*(1./216.);
   vec3 toEyeVec=eye-world;
   float radius=length(toEyeVec);
   vec3 vpos=toEyeVec/max(radius,1e-5);
   bool mineral=(id>=1.&&id<=5.)||id==8.||id==9.||id==19.;
   if(id==14.){
     // Procedural animated blackbody flame with organic licking tongues
     vec3 fp=world*6.5;
     float flow=tm*8.8;
     float n1=sin(fp.x*1.7+fp.y*2.1-flow)*cos(fp.z*1.9-fp.y*1.4+flow*.73);
     float n2=sin(fp.x*3.9-fp.z*3.3+fp.y*4.6-flow*1.65)*.5;
     float turb=(n1+n2)*.33+.5;
     float core=clamp(dot(albedo/255.,vec3(.25,.55,.20)),0.,1.);
     float heat=clamp(core*1.15+(turb-.45)*.72+(stone-.5)*.35,0.,1.35);
     if(heat<.18)discard;
     vec3 cDeep=vec3(.78,.11,.015);
     vec3 cMid=vec3(1.28,.48,.05);
     vec3 cHot=vec3(1.58,1.38,.86);
     vec3 fcol=mix(cDeep,cMid,smoothstep(.18,.68,heat));
     fcol=mix(fcol,cHot,smoothstep(.64,1.18,heat));
     pixel=vec4(fcol,1.);return;
   }
   if(id==15.){
     vec2 p2=uv*2.-1.;
     float r=length(p2);
     if(r>=1.)discard;
     if(albedo.b>albedo.r*.92){
       // Sunlit rising altar & oven smoke plume
       float sw=sin(p2.x*4.2+tm*1.4+world.y*.9)*cos(p2.y*3.8-tm*1.9+world.x*.7);
       float wisp=pow(max(0.,1.-r),1.85)*(.68+.32*sw);
       vec3 scol=mix(env*.55,beamSun*.52+env*.45,.55);
       pixel=vec4(scol*wisp*(albedo.b/255.)*.42,1.);return;
     }
     // Additive dancing volumetric fire halo
     float ang=atan(p2.y,p2.x);
     float flick=.86+.14*sin(tm*11.3+world.x*3.1+world.z*2.7)+.08*sin(ang*4.-tm*6.4+p2.y*5.);
     float fall=pow(max(0.,1.-r),2.35)*flick;
     vec3 hcol=mix(vec3(.95,.32,.04),vec3(1.35,.88,.36),pow(max(0.,1.-r),2.2));
     pixel=vec4(hcol*fall*(dot(albedo/255.,vec3(.4,.4,.2))*1.15+.18),1.);return;
   }
   int n=int(material.y);
   vec3 normal=(vec3(float(n>>16),float((n>>8)&255),float(n&255))-127.)/126.;
   if((id>=21.&&id<=23.)||id>=26.)normal=normalize(shading+vec3(.00001));
   vec3 geo=normal;
   // Reconstruct the bump direction in the actual UV frame.
   bool crafted=id>=26.||id==21.||id==22.||id==6.;
   vec3 dWdx=vec3(0.),dWdy=vec3(0.);
   bool hasDeriv=false;
   if((mineral||crafted)&&id<33.&&radius<26.){
     dWdx=dFdx(world);dWdy=dFdy(world);hasDeriv=true;
     vec2 U=dFdx(uv),V=dFdy(uv);
     vec3 S=cross(dWdy,normal),T=cross(normal,dWdx);
     vec3 du=S*U.x+T*V.x,dv=S*U.y+T*V.y;
     float lengthUV=max(dot(du,du),dot(dv,dv));
     float relief=(id==28.?.88:mineral?.56:id==27.?.76:.29)*(1.-smoothstep(6.,26.,radius));
     if(lengthUV>1e-19)normal=normalize(normal-(du*(surface.g-.502)+dv*(surface.b-.502))*relief*sign(dot(dWdx,S))*inversesqrt(lengthUV));
   }
   if(mineral){
     float mottle=texture(tex,vec3(uv*.181,13.)).r;
     float micro=texture(tex,vec3(uv*6.132,8.)).r;
     if(radius<59.){
       float grain=stone+.286*micro;
       if(!hasDeriv){dWdx=dFdx(world);dWdy=dFdy(world);}
       vec3 r1=cross(dWdy,normal),r2=cross(normal,dWdx);
       float det=dot(dWdx,r1);
       float bump=(id==9.?.006:id==3.?.026:id==4.?.009:.013)*(1.-smoothstep(11.,59.,radius));
       vec3 grad=(dFdx(grain)*r1+dFdy(grain)*r2)*sign(det);
       normal=normalize(normal-bump*grad/max(abs(det),.0000003));
     }
     float mottling=(mottle-.5)*(id==8.?.4:.125);
     rgb*=1.+mottling+.19*(micro-.82);
     rgb+=vec3(.035,.007,-.031)*mottling;
     float soil=texture(tex,vec3((world.xz+vec2(.1,1.07)*world.y)*.075,13.)).r;
     rgb*=1.+(soil-.48)*(id==8.||id==19.?.49:.25)*vec3(.69,.87,1.13);
     if(id==8.||id==19.){
       float steep=1.-clamp(normal.y,0.,1.);
       float patchN=texture(tex,vec3(world.xz*.021,13.)).r;
       float close22=radius<22.?(1.-smoothstep(3.5,22.,radius)):0.;
       float peb=close22>0.?(sin(world.x*39.+world.z*43.)*cos(world.z*35.-world.x*31.))*close22:0.;
       if(id==19.){
         float rut=pow(.5+.5*sin((world.x*.72+world.z*.41)*1.9+soil*2.4),1.6);
         vec3 dustTint=mix(vec3(.88,.80,.66),vec3(.64,.53,.39),rut*.62);
         rgb=mix(rgb,rgb*dustTint*1.26,.40);
         if(close22>0.){
           float grit=smoothstep(.65,.95,peb+.5)*close22;
           rgb=mix(rgb,vec3(.92,.88,.78)*dot(rgb,vec3(.34,.34,.32))*1.28,grit*.28);
           rgb*=1.+.068*peb;
         }
       }else{
         float strata=.5+.5*sin(world.y*2.8+sin(world.x*.09+world.z*.08)*2.4+soil*2.1);
         float fissure=steep>.05?smoothstep(.82,.98,abs(sin(world.x*1.7-world.z*1.3+soil*3.)))*steep:0.;
         vec3 chalkRock=vec3(.90,.85,.74)*(.84+.24*strata)*(1.-.26*fissure);
         vec3 terraRossa=vec3(.55,.39,.27);
         float scrub=smoothstep(.42,.74,patchN)*smoothstep(.38,.05,steep);
         vec3 maquis=mix(vec3(.60,.56,.34),vec3(.28,.38,.20),smoothstep(.48,.82,soil));
         rgb=mix(rgb,rgb*mix(vec3(1.),terraRossa*1.68,.35),smoothstep(.35,.75,1.-patchN)*.48);
         rgb=mix(rgb,mix(rgb,maquis*.94,.48),scrub*.70);
         rgb=mix(rgb,chalkRock*dot(rgb,vec3(.33,.34,.33))*1.36,smoothstep(.22,.62,steep)*.64);
         if(close22>0.){
           if(steep<.22&&close22>.15){
             float fleck=fract(sin(dot(floor(world.xz*4.5),vec2(127.1,311.7)))*43758.5453);
             if(fleck>.965)rgb=mix(rgb,vec3(.88,.76,.40),close22*.32);
           }
           rgb*=1.+.056*peb;
         }
       }
     }else if((id==1.||id==4.)&&normal.y>.75&&radius<24.){
       float slab=fract(sin(dot(floor(world.xz*1.15),vec2(41.3,289.1)))*43758.5453);
       rgb*=mix(.95,1.05,slab);
       rgb=mix(rgb,rgb*vec3(1.06,.98,.85),.18*(1.-smoothstep(.32,.64,stone)));
     }
     if(id==1.||id==2.||id==3.)rgb*=1.-.078*(1.-smoothstep(.48,.78,stone));
     float wallVert=1.-abs(normal.y);
     if(radius<26.){
       float closeMask=1.-smoothstep(4.,26.,radius);
       float fineChisel=sin(world.x*29.+world.z*23.)*cos(world.y*31.-world.x*17.);
       rgb*=1.+.028*fineChisel*closeMask;
       rgb*=1.-.095*(1.-smoothstep(.26,.68,stone))*wallVert*closeMask;
     }
     if(radius<72.&&wallVert>.02){
       float baseWeather=smoothstep(1.9,0.,fract(world.y*.12)*8.33)*wallVert*(1.-smoothstep(18.,72.,radius));
       rgb=mix(rgb,rgb*vec3(.88,.84,.78),baseWeather*.16);
     }
   }else if(id==29.)rgb=mix(rgb*.91,vec3(.154,.27,.216),.53*(1.-smoothstep(.57,.72,stone)));
   else if(id==31.)rgb=mix(rgb*.59,vec3(1.,.739,.389)*clamp(albedo.g/117.,.58,1.),smoothstep(.69,.92,stone));
   else if(id==6.&&radius<28.){
     float closeB=1.-smoothstep(4.,26.,radius);
     float barkGrain=sin(world.y*36.+sin(world.x*11.+world.z*11.)*3.4)*cos(world.x*22.-world.z*24.);
     float lichen=smoothstep(.65,.95,barkGrain)*closeB;
     rgb*=1.+.078*barkGrain*closeB;
     rgb=mix(rgb,rgb*vec3(1.08,1.10,1.04)+vec3(.04,.045,.038),lichen*.22);
   }
   if(id==18.||id==24.||id==25.){
     float edge=pow(max(0.,dot(-vpos,solar)),4.2);
     float leafFres=pow(1.-clamp(abs(dot(normal,vpos)),0.,1.),2.5);
     float dapple=.5+.5*sin(world.x*4.7+world.y*3.9)*cos(world.z*4.3-world.y*3.1);
     float crownAO=mix(.70,1.16,clamp(normal.y*.55+.55,0.,1.));
     if(id==18.){
       vec3 oliveSilver=vec3(.80,.86,.75);
       rgb*=crownAO*(vec3(.88,.96,.84)+vec3(.25,.21,.08)*edge+(.11*(dapple-.5)));
       rgb=mix(rgb,rgb*1.14+oliveSilver*.09,leafFres*.46);
     }else{
       float tipVar=fract(sin(dot(floor(world.xz*1.8),vec2(12.9898,78.233)))*43758.5453);
       float rootToTip=clamp(1.-uv.y,0.,1.);
       vec3 plantHue=mix(vec3(.72,.80,.64),mix(vec3(.92,1.02,.76),vec3(1.12,.98,.64),tipVar*.62),smoothstep(.08,.92,rootToTip));
       rgb*=crownAO*plantHue*(1.+.12*(dapple-.5))+vec3(.22,.19,.07)*edge;
       rgb=mix(rgb,rgb*1.08+vec3(.78,.82,.68)*.06,leafFres*.38);
     }
   }
   float sun=id==12.?0.:max(0.,dot(solar,normal));
   float visibility=1.;
   if(sun>0.){
    vec2 projBase=world.xz-world.y*tilt;
    vec2 gUv=(projBase+vec2(1120.,1110.))*(1.135/3072.);
    float gBias=(id==8.||id==19.)?.52:.30;
    float gRef=.5-(world.y+gBias)*(1./288.);
    visibility=texture(globalDepth,vec3(gUv,gRef));
    if(nearField.z>0.){
      vec2 toLight=projBase-nearField.xy;
      float center=max(abs(toLight.x),abs(toLight.y));
      if(center<36.){
        vec2 uvDepth=.5+toLight*(1./76.);
        float ref=.5-(world.y+.019+.085*(1.-max(0.,dot(geo,solar))))*(1./288.);
        float occ=pcfSoft(closeDepth,uvDepth,ref,vec2(shadowMeta.z));
        visibility=mix(occ,visibility,smoothstep(30.,36.,center));
      }
    }
    if(focusPoint.z>.5&&visibility>.001){
      vec2 proj=projBase-focusPoint.xy;
      float bound=max(abs(proj.x),abs(proj.y));
      if(bound<15.9){
        vec2 coord=.5+proj*(1./32.);
        float ref=.5-(world.y+.008+.029*(1.-max(0.,dot(geo,solar))))*(1./288.);
        float vis=pcfSoft(actorDepth,coord,ref,vec2(shadowMeta.w));
        visibility*=mix(vis,1.,smoothstep(13.,15.9,bound));
      }
    }
    if(visibility>.001){
      float cloudSh=1.-.18*(.5+.5*sin(world.x*.011+tm*.045)*cos(world.z*.009-tm*.032))*(1.-wetness*.4);
      sun*=visibility*cloudSh;
    }else sun=0.;
   }
   float local=world.z<0.&&world.z> -27.4&&abs(world.x)<4.4?1.:fire;
   float power=0.;
   if(local>.001){
     vec4 L=texture(lamps,(world.xz+vec2(975.,996.))*(.51/1024.));
     float distanceY=world.y-(204.*L.g-112.);
     power=local*L.r*(1.+dot(L.ba-.498,lampOsc)*.13)/(1.+.056*distanceY*distanceY);
   }
   float hemiT=clamp(normal.y*.5+.5,0.,1.);
    vec3 skyAmb=env*vec3(.85,.97,1.17);
    float bounceSun=max(0.,dot(normal,-solar))*.38+.62;
    vec3 groundAmb=env*vec3(1.18,.92,.66)*(.73+.16*bounceSun*max(solar.y,0.));
    vec3 hemiEnv=mix(groundAmb,skyAmb,hemiT);
    float crevice=mineral?mix(.82,1.04,smoothstep(.18,.82,stone)):1.;
    rgb*=(hemiEnv*(id==12.?1.12:crevice)+sun*beamSun+power*vec3(1.32,.58,.13));
   if(id==7.){
     vec3 v=vpos;
     rgb=albedo*.0042*(env+sun*beamSun)*(.94+.18*(stone-.76));
     float a=cos(2.4*world.x+1.5*world.z-2.9*tm),b=cos(3.9*world.z-1.6*world.x-3.6*tm);
     float c2=sin(6.4*world.x-5.1*world.z+tm*3.1);
     float chop=sin(9.4*world.z-6.2*world.x+tm*2.4+.55*a);
     float cap=sin(19.5*world.x+16.2*world.z-tm*4.6)*cos(15.8*world.z-18.1*world.x+tm*3.9);
     vec3 N=normalize(vec3(-.052*a+.022*b+.018*c2+.034*chop+.018*cap,1.,-.032*a-.048*b-.016*c2+.046*chop-.016*cap)+vec3(.13,0.,.095)*(stone-.68));
     vec3 skyRay=reflect(-v,N);
     float NdotVw=max(0.,dot(v,N));
     float fr=.18+.78*pow(1.-NdotVw,3.6);
     rgb=mix(rgb,rgb*vec3(.78,.94,1.06),.24*(1.-fr));
     vec3 refl=texture(sk,vec2(.5+atan(skyRay.x,skyRay.z)*(1./6.2831853),clamp(skyRay.y,.004,.998))).rgb;
     float glint=0.;
     if(visibility>.001){
       float sr=max(dot(skyRay,solar),0.);
       if(sr>.3)glint=pow(sr,160.)*1.48+pow(sr,28.)*.16;
       float ca1=.5+.5*cos(4.5*world.z+1.8*world.x+a+b+tm*1.7);
       float ca2=.5+.5*sin(5.2*world.x-3.4*world.z+c2-tm*1.9);
       rgb+=vec3(.11,.15,.12)*pow(ca1*ca2,3.5)*NdotVw*beamSun*visibility;
     }
     float foam=smoothstep(.82,.98,stone)*(.18+.12*c2);
     rgb=mix(rgb,refl,fr)+glint*beamSun*visibility+vec3(.85,.92,.96)*foam*(env.r+beamSun.r*.4);
   }
   else if(id==16.){float wf=.84+.16*sin(tm*7.3+world.x*1.9+world.z*2.3)+.08*sin(tm*13.7+world.y*4.1);rgb+=fire*wf*vec3(.92,.50,.14);}
   else if(id==9.){
     vec3 halfDir=normalize(vpos+solar);
     float NdotH=max(0.,dot(normal,halfDir));
     float NdotV=max(.001,abs(dot(normal,vpos)));
     float rough=clamp(.24+.18*(1.-stone),.16,.44);
     float r2=rough*rough,a2=r2*r2;
     float denom=NdotH*NdotH*(a2-1.)+1.;
     float ggx=a2/(3.14159*denom*denom+.0001);
     float omv=1.-NdotV,omv2=omv*omv,omv3=omv2*omv;
     vec3 F0=vec3(1.,.78,.34);
     vec3 fresnel=F0+(1.-F0)*(omv3*omv2);
     vec3 ray=reflect(-vpos,normal);
     vec3 lightSky=textureLod(sk,vec2(.5+atan(ray.x,ray.z)*(1./6.2831853),max(.003,ray.y)),0.).rgb;
     float facing=smoothstep(-.145,.115,ray.y+(stone-.79)*.26);
     vec3 glimmer=mix(vec3(.42,.30,.18)*env,lightSky,facing);
     rgb=rgb*.82+.38*glimmer*fresnel+env*vec3(.14,.09,.022);
     rgb.r*=1.06;
     rgb+=fresnel*(sun*min(ggx*.18,1.45)+omv3*.22)*beamSun;
   }else if(id==4.||id==1.){
     float pf1=1.-max(0.,dot(normal,vpos)),pf2=pf1*pf1;
     float pFres=(pf2*pf2)*smoothstep(.55,.95,normal.y);
     rgb+=pFres*.075*env*vec3(.96,.98,1.04);
     if(visibility>.001&&sun>0.){
       float pSpec=pow(max(dot(normal,normalize(vpos+solar)),0.),id==4.?48.:30.);
       rgb+=pSpec*(id==4.?.155:.115)*beamSun*visibility;
     }
   }
   float fog=clamp((1.-12.*gl_FragCoord.w)*.00112/(gl_FragCoord.w+.00063),0.,.99);
   if(wetness>.02&&(mineral||id==6.)){
     float upMask=smoothstep(.55,.92,normal.y);
     float puddle=smoothstep(.42,.78,sin(world.x*.37+sin(world.z*.29))*.5+.5)*upMask*wetness;
     rgb*=1.-.22*wetness*upMask;
     vec3 wRef=reflect(-vpos,normalize(normal+vec3(sin(world.x*9.+tm*6.)*.015,0.,cos(world.z*9.-tm*5.)*.015)*puddle));
     float wSpec=pow(max(dot(wRef,solar),0.),72.)*visibility;
     vec3 wSky=texture(sk,vec2(.5+atan(wRef.x,wRef.z)/6.2831853,clamp(wRef.y,.01,.99))).rgb;
     rgb=mix(rgb,wSky*.92,puddle*.38)+wSpec*beamSun*(.28+.45*puddle);
   }
   if(id==22.||id==23.){
     float fuzz=pow(1.-clamp(abs(dot(normal,vpos)),0.,1.),2.8);
     if(id==23.&&radius<14.){
       float weave=(.5+.5*sin(uv.x*180.)*sin(uv.y*180.))*(1.-smoothstep(2.5,14.,radius));
       rgb*=1.+(weave-.5)*.065;
     }else if(id==23.)rgb*=.9675;
     rgb+=env*fuzz*vec3(.15,.105,.072);
     if(visibility>.001){
       float silk=pow(max(0.,dot(normal,normalize(vpos+solar))),id==22.?26.:18.);
       float nds=dot(normal,solar);
       float wrap=max(0.,(nds+.45)*(1./1.45));
       rgb+=beamSun*visibility*silk*(id==22.?.24:.085)+vec3(.062,.024,.014)*wrap*(1.-max(0.,nds))*visibility;
     }
   }
   if(crafted){
     float e1=1.-clamp(abs(dot(vpos,normal)),0.,1.),edge=e1*e1*e1;
     vec3 hue=id==29.?vec3(1.,.79,.49):vec3(1.,.963,.88);
     vec3 cAdd=env*edge*((id==21.||id==31.)?.116:.049);
     if(visibility>.001){
       float shine=max(0.,dot(normal,normalize(vpos+solar)));
       float spec=(id==33.||id==34.)?.194:id==29.?.59:id==30.?.146:id==26.?.078:id==32.?.119:.019;
       cAdd+=beamSun*visibility*pow(shine,id==29.?39.:19.)*spec;
     }
     rgb+=hue*cAdd;
   }else if(id==25.||id==24.||id==18.){
     float backSun=max(0.,dot(-vpos,solar));
     rgb+=albedo*(1./255.)*vec3(.95,.92,.48)*beamSun*(.34*max(0.,-dot(solar,normal))+.24*(backSun*backSun*backSun))*visibility;
   }
   float valleyMist=smoothstep(24.,-38.,world.y)*smoothstep(45.,280.,radius)*.18;
   fog=clamp(fog*1.12+.040*smoothstep(18.,107.,radius)*(1.-smoothstep(-9.,44.,world.y-eye.y))+valleyMist,0.,.985);
   float airDot=max(0.,dot(-vpos,solar));
   if(airDot>.05){
     float air=pow(airDot,6.5);
     float goldenHour=smoothstep(.42,.04,solar.y)*step(-.05,solar.y);
     rgb+=beamSun*(.085+.095*goldenHour)*air*(.45+fog*1.15);
   }
   rgb=filmicGrade(rgb);
   pixel=vec4(mix(rgb,fogCol,fog),1.);
 }`);
 const depthProg=prog(`
 layout(location=0) in vec3 pos;
 layout(location=3) in vec2 mat;
 uniform vec2 center,tilt;
 uniform float span;
 void main(){
   gl_Position=vec4((pos.xz-pos.y*tilt-center)/span,-pos.y/144.,1.);
   if((mat.x>=24.&&mat.x<=25.)||mat.x==12.||mat.x==7.||mat.x==14.||mat.x==16.||mat.x==19.)gl_Position=vec4(3.,3.,3.,1.);
 }`,`void main(){}`);
 const heavens=prog(`
 out vec2 a;
 void main(){a=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(a,1.,1.);}`,`
 in vec2 a;
 uniform vec4 ang;
 uniform vec2 fov;
 uniform sampler2D sk;
 uniform float tm;
 uniform float night;
 uniform float overcast;
 out vec4 pixel;
 float starHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float vNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(starHash(i),starHash(i+vec2(1.,0.)),f.x),mix(starHash(i+vec2(0.,1.)),starHash(i+vec2(1.,1.)),f.x),f.y);
 }
 float fbmCloud(vec2 p){
   float v=.54*vNoise(p);
   p=mat2(.8,-.6,.6,.8)*p*2.04+vec2(1.7,3.1);
   v+=.29*vNoise(p);
   p=mat2(.8,-.6,.6,.8)*p*2.06+vec2(2.3,1.9);
   return v+.17*vNoise(p);
 }
 void main(){
 vec2 v=a*fov;float f=ang.w-ang.z*v.y;
 vec3 ray=normalize(vec3(v.x*ang.y+f*ang.x,v.y*ang.w+ang.z,v.x*ang.x-f*ang.y));
 float az=atan(ray.x,ray.z);
 vec3 skyCol=texture(sk,vec2(.5+az*(1./6.2831853),max(.002,ray.y))).rgb;
 if(ray.y>.015){
   vec2 cp=ray.xz/(ray.y+.18)*1.35+vec2(tm*.0065,tm*.0032);
   float nMain=fbmCloud(cp);
   float cLo=.52-overcast*.20;
   if(nMain>cLo){
     float dens=smoothstep(cLo,.82-overcast*.12,nMain)*smoothstep(.015,.20,ray.y);
     vec2 cpLit=cp+vec2(.16,.11);
     float nLit=vNoise(cpLit)*.62+vNoise(cpLit*2.05)*.38;
     float selfShadow=clamp(.55+(nMain-nLit)*2.4,0.,1.);
     vec3 cloudTop=mix(vec3(1.0,.97,.91),vec3(.74,.78,.84),overcast*.72);
     vec3 cloudBase=mix(vec3(.70,.74,.80),vec3(.44,.49,.56),overcast*.78);
     vec3 dayCloud=mix(cloudBase,cloudTop,selfShadow);
     vec3 cloudTint=mix(dayCloud,vec3(.18,.22,.30),smoothstep(.12,.72,night));
     skyCol=mix(skyCol,cloudTint,dens*(.56+overcast*.32));
   }
 }
 if(night>.05&&ray.y>.03){
   vec2 sph=vec2(az,asin(clamp(ray.y,0.,1.)));
   vec2 sp1=sph*92.;
   vec2 id1=floor(sp1),gv1=fract(sp1)-.5;
   float h1=starHash(id1);
   if(h1>.945){
     float d1=length(gv1-(vec2(fract(h1*17.3),fract(h1*31.7))-.5)*.55);
     float tw1=.72+.28*sin(tm*(1.8+fract(h1*9.1)*3.6)+h1*40.);
     float st1=smoothstep(.085,.012,d1)*tw1*smoothstep(.03,.20,ray.y)*smoothstep(.05,.55,night);
     skyCol+=mix(vec3(.78,.88,1.),vec3(1.,.92,.78),fract(h1*7.3))*st1*1.15;
   }
   vec2 sp2=sph*185.;
   vec2 id2=floor(sp2),gv2=fract(sp2)-.5;
   float h2=starHash(id2+41.7);
   if(h2>.935){
     float d2=length(gv2-(vec2(fract(h2*19.1),fract(h2*27.9))-.5)*.5);
     float st2=smoothstep(.075,.01,d2)*smoothstep(.06,.28,ray.y)*smoothstep(.15,.72,night);
     skyCol+=vec3(.86,.91,1.)*st2*.45;
   }
   float md=max(dot(ray,vec3(-.3813,.5218,.7626)),0.);
   if(md>.75){
     float m2=md*md,m4=m2*m2,m8=m4*m4,m16=m8*m8,m48=m16*m16*m16;
     float mVis=smoothstep(.12,.68,night);
     skyCol+=vec3(.78,.86,1.)*(smoothstep(.9988,.9995,md)*.85+m48*.18)*mVis;
   }
 }
 pixel=vec4(skyCol,1.);
 }`);
 const heavensNightLoc=gl.getUniformLocation(heavens,'night');
 const heavensOvercastLoc=gl.getUniformLocation(heavens,'overcast');
 const postProg=prog(`
 out vec2 uv;
 void main(){
   vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
   uv=p*.5+.5;
   gl_Position=vec4(p,0.,1.);
 }`,`
 in vec2 uv;
 uniform sampler2D sceneTex;
 uniform vec2 invRes;
 uniform float bloomStr;
 uniform vec3 sunScreen;
 out vec4 pixel;
 const vec3 LUMA=vec3(.299,.587,.114);
 vec3 brightSample(vec2 p){
   vec3 c=texture(sceneTex,p).rgb;
   return c*smoothstep(.76,1.02,dot(c,LUMA));
 }
 void main(){
   vec3 base=texture(sceneTex,uv).rgb;
   // CAS-lite contrast-adaptive micro-sharpening for crisp Retina limestone & gold detail
   vec3 sN=texture(sceneTex,uv+vec2(0.,invRes.y)).rgb;
   vec3 sS=texture(sceneTex,uv-vec2(0.,invRes.y)).rgb;
   vec3 sE=texture(sceneTex,uv+vec2(invRes.x,0.)).rgb;
   vec3 sW=texture(sceneTex,uv-vec2(invRes.x,0.)).rgb;
   vec3 sharpAvg=(sN+sS+sE+sW)*.25;
   vec3 sharpDelta=clamp(base-sharpAvg,vec3(-.065),vec3(.065));
   base=clamp(base+sharpDelta*.38,0.,1.5);
   vec3 bloom=vec3(0.);
   if(bloomStr>.001){
     vec2 r1=invRes*4.4;
     vec3 b1=brightSample(uv+vec2(r1.x,r1.y))+brightSample(uv-vec2(r1.x,r1.y))+brightSample(uv+vec2(r1.x,-r1.y))+brightSample(uv+vec2(-r1.x,r1.y));
     bloom=b1*(bloomStr*.27)*vec3(1.03,.98,.90);
   }
   vec3 rays=vec3(0.);
   if(sunScreen.z>.08&&bloomStr>.001){
     vec2 delta=(uv-sunScreen.xy)*.135;
     vec2 tc=uv;
     float decay=1.;
     for(int i=0;i<4;i++){
       tc-=delta;
       vec3 s=texture(sceneTex,tc).rgb;
       rays+=s*smoothstep(.74,1.05,dot(s,LUMA))*decay;
       decay*=.74;
     }
     rays*=sunScreen.z*.062*vec3(1.06,.94,.76);
   }
   vec3 col=base+bloom+rays;
   // Subtle warm cinematic vignette
   vec2 d=uv-.5;
   float vig=1.-dot(d,d)*.24;
   col*=clamp(vig,.82,1.);
   pixel=vec4(col/(1.+max(col-.94,vec3(0.))*.55),1.);
 }`);
 const postSceneLoc=gl.getUniformLocation(postProg,'sceneTex');
 const postInvResLoc=gl.getUniformLocation(postProg,'invRes');
 const postBloomLoc=gl.getUniformLocation(postProg,'bloomStr');
 const postSunLoc=gl.getUniformLocation(postProg,'sunScreen');
 gl.useProgram(postProg);gl.uniform1i(postSceneLoc,6);
 const mainWetLoc=gl.getUniformLocation(main,'wetness');
 const mainShadowMetaLoc=gl.getUniformLocation(main,'shadowMeta');
 const mainLampOscLoc=gl.getUniformLocation(main,'lampOsc');
 const mainWindGustLoc=gl.getUniformLocation(main,'windGust');
 let postFbo=null,postTex=null,postDepth=null,postW=0,postH=0,postOk=true,postIdle=0;
 function releasePost(){
   if(!postFbo)return;
   gl.deleteFramebuffer(postFbo);gl.deleteTexture(postTex);gl.deleteRenderbuffer(postDepth);
   postFbo=postTex=postDepth=null;postW=postH=0;postIdle=0;
 }
 function ensurePost(w,h){
   if(!postOk)return false;
   if(postFbo&&postW===w&&postH===h)return true;
   if(postFbo){gl.deleteFramebuffer(postFbo);gl.deleteTexture(postTex);gl.deleteRenderbuffer(postDepth);}
   postFbo=gl.createFramebuffer();postTex=gl.createTexture();postDepth=gl.createRenderbuffer();
   gl.activeTexture(gl.TEXTURE6);gl.bindTexture(tt,postTex);
   gl.texParameteri(tt,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(tt,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(tt,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.bindRenderbuffer(gl.RENDERBUFFER,postDepth);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
   gl.bindFramebuffer(gl.FRAMEBUFFER,postFbo);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tt,postTex,0);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,postDepth);
   const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.activeTexture(gl.TEXTURE0);
   if(!ok){postOk=false;return false;}
   postW=w;postH=h;return true;
 }
 function tex(unit,target,filter){
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,gl.createTexture());
  gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,filter);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter)
 }
 const tt=gl.TEXTURE_2D,ta=gl.TEXTURE_2D_ARRAY;
 tex(0,ta,gl.LINEAR);
 gl.texStorage3D(ta,9,gl.RGBA8,256,256,textures.length);
 const rgba=new Uint8Array(256*256*4);
 const mipScratch=[new Uint8Array(128*128*4),new Uint8Array(64*64*4)];
 function putLayer([layer],i,withMips=false){
   for(let j=0;j<65536;j++){
     let x=j&255,y=j&65280;
     rgba[4*j]=layer[j];
     rgba[4*j+1]=clamp(128+2*(layer[y|((x+1)&255)]-layer[y|((x-1)&255)]),0,255);
     rgba[4*j+2]=clamp(128+2*(layer[(j+256)&65535]-layer[(j-256)&65535]),0,255);
     rgba[4*j+3]=255
   }
   const rgb=typeof waresRGB==='undefined'?null:waresRGB[i]?.[0];
   const bump=typeof studyNormals==='undefined'?null:studyNormals[i];
   if(rgb)for(let j=0;j<65536;j++){
     rgba[4*j]=rgb[3*j];rgba[4*j+1]=rgb[3*j+1];rgba[4*j+2]=rgb[3*j+2]
   }
   if(bump)for(let j=0;j<65536;j++){
     rgba[4*j+1]=bump[3*j+1];rgba[4*j+2]=bump[3*j+2]
   }
   gl.texSubImage3D(ta,0,0,0,i,256,256,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
   if(withMips){
     let src=rgba,w=128,lvl=1;
     while(w>=1){
       const dst=mipScratch[lvl-1]||new Uint8Array(w*w*4);
       if(lvl<=2)mipScratch[lvl-1]=dst;
       const row=w*8;
       for(let y=0;y<w;y++){
         const sy=y*2*row,dy=y*w*4;
         for(let x=0;x<w;x++){
           const s=sy+x*8,d=dy+x*4;
           dst[d]=(src[s]+src[s+4]+src[s+row]+src[s+row+4]+2)>>2;
           dst[d+1]=(src[s+1]+src[s+5]+src[s+row+1]+src[s+row+5]+2)>>2;
           dst[d+2]=(src[s+2]+src[s+6]+src[s+row+2]+src[s+row+6]+2)>>2;
           dst[d+3]=255
         }
       }
       gl.texSubImage3D(ta,lvl,0,0,i,w,w,1,gl.RGBA,gl.UNSIGNED_BYTE,dst);
       src=dst;w>>=1;lvl++
     }
   }
 }
 textures.forEach((t,i)=>putLayer(t,i,false));
 uploadMaterials=ids=>{
   if(gl.isContextLost())return;
   gl.activeTexture(gl.TEXTURE0);
   for(const i of ids)putLayer(textures[i],i,true);
 };
 const af=gl.getExtension('EXT_texture_filter_anisotropic');
 if(af)gl.texParameterf(ta,af.TEXTURE_MAX_ANISOTROPY_EXT,min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 gl.generateMipmap(ta);gl.texParameteri(ta,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 tex(2,tt,gl.LINEAR);gl.texImage2D(tt,0,gl.RGBA,1024,256,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(sky.buffer));gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 tex(3,tt,gl.LINEAR);gl.texImage2D(tt,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,lampMap);
 gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 if(!safeView)lampMap=null;
 let oldSky=skyVersion,oldField=-1,lastGlobalStyle=-1;
 const depthSize=iosLiteWorld?512:isIOS?768:portable?896:gl.drawingBufferWidth>900?2048:1536;
 function depthLayer(unit,depthSize,compact=false){
 const closeBuffer=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,closeBuffer);
 tex(unit,tt,gl.LINEAR);
 gl.texImage2D(tt,0,compact?gl.DEPTH_COMPONENT16:gl.DEPTH_COMPONENT24,depthSize,depthSize,0,gl.DEPTH_COMPONENT,compact?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,null);
 gl.texParameteri(tt,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(tt,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tt,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 const shadows=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {frame:closeBuffer,ok:shadows}
 }
 const globalLayer=depthLayer(1,SM,true);
 const closeLayer=depthLayer(4,depthSize),closeBuffer=closeLayer.frame,shadows=closeLayer.ok;
 const actorSize=iosLiteWorld?256:isIOS?384:portable?512:1024,actorLayer=depthLayer(5,actorSize);
 const centerLoc=gl.getUniformLocation(depthProg,'center'),tiltLoc=gl.getUniformLocation(depthProg,'tilt'),spanLoc=gl.getUniformLocation(depthProg,'span');
 let centerX=Infinity,centerZ=Infinity,lastTilt=-1,lastStyle=0,enabled=false;
 function uniforms(p){
  gl.useProgram(p);
  let u=name=>gl.getUniformLocation(p,name);
  for(let [k,n] of [['tex',0],['globalDepth',1],['sk',2],['lamps',3],['closeDepth',4],['actorDepth',5]]){let loc=u(k);if(loc!==null)gl.uniform1i(loc,n)}
  return {p,eye:u('eye'),ang:u('ang'),fov:u('fov'),tm:u('tm'),env:u('env'),sun:u('beamSun'),fogCol:u('fogCol'),solar:u('solar'),tilt:u('tilt'),fire:u('fire'),nearField:u('nearField'),focusPoint:u('focusPoint')}
 }
 const mu=uniforms(main),su=uniforms(heavens);
 function set(u,c,t){gl.useProgram(u.p);gl.uniform4f(u.ang,c.si,c.co,c.sp,c.cp);gl.uniform2f(u.fov,c.fw,c.fh);gl.uniform1f(u.tm,t)}
 const buf=gl.ARRAY_BUFFER,stream=gl.createBuffer();let streamCap=0;
 const multi=!packedWorld&&gl.getExtension('WEBGL_multi_draw');
 let capacity=0;
 for(let c of cells.values())capacity+=c.parts?.length||1;
 const starts=new Int32Array(capacity),counts=new Int32Array(capacity);
 // Mobile: one 28 MiB vertex arena, populated on demand. Rewinding
 // invalidates addresses, never the CPU world or the current game state.
 const arenaVertices=iosLiteWorld?262144:isIOS?524288:portable?1048575:2796201;
 let epoch=1,write=0,staging;
 function drawNearby(objects){
   let at=write,used=0;
   function submit(){
     if(!used)return;
     gl.bufferSubData(buf,at*siteStride,staging.subarray(0,used));used=0;at=write
   }
   for(const o of objects){
     if(o.resident===epoch)continue;
     if(write+o.count>arenaVertices){submit();break}
     if(used+o.bytes.length>staging.length)submit();
     if(o.bytes.length>staging.length){
       gl.bufferSubData(buf,write*siteStride,o.bytes);at=write+o.count
     }else{staging.set(o.bytes,used);used+=o.bytes.length}
     o.resident=epoch;o.start=write;write+=o.count
   }
   submit();
   let first=0,n=0;
   function draw(){if(n)gl.drawArrays(gl.TRIANGLES,first,n);n=0}
   for(const o of objects){
     if(o.resident!==epoch){
       draw();
       if(o.count>arenaVertices)throw Error('Oversized city cell');
       if(write+o.count>arenaVertices){epoch++;write=0}
       gl.bufferSubData(buf,write*siteStride,o.bytes);
       o.resident=epoch;o.start=write;write+=o.count
     }
     if(first+n!==o.start){draw();first=o.start}
     n+=o.count
   }
   draw()
 }
 function drawBatches(objects){
   if(packedWorld){drawNearby(objects);return}
   if(!multi){for(let o of objects)gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,4*o.start);return}
   let j=0;
   for(let o of objects){
     if(j&&starts[j-1]+4*counts[j-1]===4*o.start)counts[j-1]+=o.count;
     else{starts[j]=4*o.start;counts[j]=o.count;j++}
   }
   if(j)multi.multiDrawElementsWEBGL(gl.TRIANGLES,counts,0,gl.UNSIGNED_INT,starts,0,j)
 }

 const base=gl.createBuffer(),element=gl.ELEMENT_ARRAY_BUFFER;
 let elemBuf=null;
 if(packedWorld){
   staging=new Uint8Array(isIOS?524288:1048576);
   splitBatches=true;
   staticMeshBytes=arenaVertices*siteStride;
   gl.bindBuffer(buf,base);gl.bufferData(buf,staticMeshBytes,gl.DYNAMIC_DRAW);
   if(gl.getBufferParameter(buf,gl.BUFFER_SIZE)!==staticMeshBytes||gl.getError()!==gl.NO_ERROR)throw Error('City buffer unavailable')
 }else{
 let {indices,unique}=indexSite(cells);
 elemBuf=gl.createBuffer();gl.bindBuffer(element,elemBuf);gl.bufferData(element,indices,gl.STATIC_DRAW);
 if(gl.getBufferParameter(element,gl.BUFFER_SIZE)!==indices.byteLength)throw Error('Insufficient index memory');
 gl.bindBuffer(buf,base);gl.bufferData(buf,unique*siteStride,gl.STATIC_DRAW);
 if(gl.getBufferParameter(buf,gl.BUFFER_SIZE)!==unique*siteStride)throw Error('Insufficient GPU memory');
 let stage;
 for(let c of cells.values()){
   stage=packSite(c,stage,indices);
   gl.bufferSubData(buf,c.vertexStart*siteStride,stage,0,c.vertexCount*siteStride)
 }
 staticMeshBytes=indices.byteLength+unique*siteStride;
 stage=indices=null;
 if(gl.getError()!==gl.NO_ERROR)throw Error('Invalid GPU upload');
 splitBatches=!!multi;
 for(let c of cells.values()){
   if(!gpuGlobalShadow)c.casters=shadowPositions(c.v);
   c.v=null;
   if(c.parts)for(let run of c.parts){run.start=c.start+run.offset;run.v=null}
 }
 }
 // WebGL 2 VAOs: zero per-frame vertexAttribPointer overhead & zero array allocations
 const vaoBase=gl.createVertexArray();
 gl.bindVertexArray(vaoBase);
 gl.bindBuffer(buf,base);
 if(elemBuf)gl.bindBuffer(element,elemBuf);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,siteStride,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,siteStride,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,siteStride,20);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,siteStride,24);
 const vaoStream=gl.createVertexArray();
 gl.bindVertexArray(vaoStream);
 gl.bindBuffer(buf,stream);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,40,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,40,20);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,40,32);
 const vaoEmpty=gl.createVertexArray();
 gl.bindVertexArray(null);
 let curVao=null;
 function bindVao(v){if(curVao!==v){gl.bindVertexArray(v);curVao=v}}
 gl.useProgram(main);
 gl.uniform4f(mainShadowMetaLoc,1.135*SM/3072,SM-1,1.15/depthSize,1.12/actorSize);
 const skyBytes=new Uint8Array(sky.buffer);
 const casters=[];
 const fogGraded=new Float32Array(3);
 function gradeFogCPU(h){
   let r=max(0,h[0]/255),g=max(0,h[1]/255),b=max(0,h[2]/255);
   const ac=v=>clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0,1);
   const gr=v=>mix(v/(1+max(v-.84,0)*.69),pow(ac(v),.86),.66);
   r=gr(r);g=gr(g);b=gr(b);
   const luma=r*.299+g*.587+b*.114;
   const st=smooth(.15,.78,luma);
   r*=mix(.95,1.04,st);g*=mix(.98,1.00,st);b*=mix(1.05,.94,st);
   fogGraded[0]=clamp(mix(luma,r,1.09),0,1);
   fogGraded[1]=clamp(mix(luma,g,1.09),0,1);
   fogGraded[2]=clamp(mix(luma,b,1.09),0,1);
 }
 liveShadows=actorLayer.ok;
 return function(c,objects,actors,t){
   if(oldSky!==skyVersion){
    gl.activeTexture(gl.TEXTURE2);gl.texSubImage2D(tt,0,0,0,1024,256,gl.RGBA,gl.UNSIGNED_BYTE,skyBytes);oldSky=skyVersion
   }
   if(globalLayer.ok&&(oldField!==fieldVersion||lastGlobalStyle!==variant)){
    oldField=fieldVersion;lastGlobalStyle=variant;
    gl.bindFramebuffer(gl.FRAMEBUFFER,globalLayer.frame);gl.viewport(0,0,SM,SM);
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    gl.useProgram(depthProg);gl.uniform1f(spanLoc,1353.303965);gl.uniform2f(centerLoc,233.303965,243.303965);gl.uniform2f(tiltLoc,SX,SZ);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2.);
    bindVao(vaoBase);if(packedWorld)gl.bindBuffer(buf,base);
    casters.length=0;
    for(let o of cells.values()){
      if(!layerActive(o.style))continue;
      if(packedWorld&&o.parts){for(let k=0;k<o.parts.length;k++)casters.push(o.parts[k])}else casters.push(o)
    }
    drawBatches(casters);
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   enabled=shadows&&quality!=='low'&&level>.5;
   let cx=c.x-c.y*SX,cz=c.z-c.y*SZ;
   const shadowShift=portable?10:6;
   if(enabled&&(abs(cx-centerX)>shadowShift||abs(cz-centerZ)>shadowShift||lastTilt!==fieldVersion||lastStyle!==variant)){
     centerX=cx;centerZ=cz;lastTilt=fieldVersion;lastStyle=variant;
     gl.bindFramebuffer(gl.FRAMEBUFFER,closeBuffer);gl.viewport(0,0,depthSize,depthSize);
     gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
     gl.useProgram(depthProg);gl.uniform1f(spanLoc,38);gl.uniform2f(centerLoc,cx,cz);gl.uniform2f(tiltLoc,SX,SZ);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.54,2.);
     bindVao(vaoBase);if(packedWorld)gl.bindBuffer(buf,base);
     casters.length=0;
     const cRad=portable?34:39,sxP=1+abs(SX),szP=1+abs(SZ);
     for(let o of cells.values()){
       if(!layerActive(o.style))continue;
       if(abs(o.cx-o.cy*SX-cx)>cRad+o.rad*sxP||abs(o.cz-o.cy*SZ-cz)>cRad+o.rad*szP)continue;
       if(packedWorld&&o.parts){for(let k=0;k<o.parts.length;k++)casters.push(o.parts[k])}else casters.push(o)
     }
     drawBatches(casters);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   bindVao(vaoStream);gl.bindBuffer(buf,stream);
   if(actors.byteLength>streamCap){
     streamCap=max(262144,1<<ceil(Math.log2(actors.byteLength)));
     gl.bufferData(buf,streamCap,gl.DYNAMIC_DRAW)
   }
   if(actors.byteLength)gl.bufferSubData(buf,0,actors);
   const ax=round(cx*32)/32,az=round(cz*32)/32;
   const actorShadows=liveShadows&&quality!=='low'&&level>.35;
   if(actorShadows){
     gl.bindFramebuffer(gl.FRAMEBUFFER,actorLayer.frame);
     gl.viewport(0,0,actorSize,actorSize);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
     gl.useProgram(depthProg);gl.uniform1f(spanLoc,16);gl.uniform2f(centerLoc,ax,az);gl.uniform2f(tiltLoc,SX,SZ);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.22,2.);
     gl.drawArrays(gl.TRIANGLES,0,actors.opaque/10);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   const rw=gl.drawingBufferWidth,rh=gl.drawingBufferHeight;
   const allowPost=!safeView&&quality!=='low'&&(!portable||quality==='high')&&level>.65&&frameCost<30;
   const usePost=allowPost&&ensurePost(rw,rh);
   if(usePost)postIdle=0;else if(postFbo&&++postIdle>180)releasePost();
   gl.bindFramebuffer(gl.FRAMEBUFFER,usePost?postFbo:null);
   gl.viewport(0,0,rw,rh);gl.clear(gl.DEPTH_BUFFER_BIT);
   // 1) Draw opaque geometry FIRST so hardware Early-Z skips 65-85% of sky/cloud pixels!
   gl.enable(gl.DEPTH_TEST);set(mu,c,t);gl.uniform3f(mu.eye,c.x,c.y,c.z);
   gl.uniform3f(mu.focusPoint,ax,az,actorShadows?1:0);
   gl.uniform3f(mu.nearField,enabled?centerX:0,enabled?centerZ:0,enabled?1:0);
   gl.uniform3fv(mu.env,light.ambient);gl.uniform3fv(mu.sun,light.direct);gl.uniform3fv(mu.solar,light.sun);
   gradeFogCPU(light.haze);gl.uniform3fv(mu.fogCol,fogGraded);
   gl.uniform2f(mu.tilt,SX,SZ);gl.uniform1f(mu.fire,light.flame);gl.uniform1f(mainWetLoc,weather==='rain'?.88:0.);
   gl.uniform2f(mainLampOscLoc,sin(t*8),cos(t*8));
   gl.uniform1f(mainWindGustLoc,.52+.26*sin(t*.48)+.16*sin(t*1.21+.61)+.06*cos(t*3.1));
   bindVao(vaoStream);gl.drawArrays(gl.TRIANGLES,0,actors.opaque/10);
   bindVao(vaoBase);if(packedWorld)gl.bindBuffer(buf,base);drawBatches(objects);
   // 2) Draw sky & volumetric clouds ONLY on uncovered depth==1.0 pixels (Early-Z LEQUAL)
   gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
   bindVao(vaoEmpty);
   set(su,c,t);gl.uniform1f(heavensNightLoc,light.flame);gl.uniform1f(heavensOvercastLoc,weather==='rain'?.85:weather==='summer'?.28:.12);
   gl.drawArrays(gl.TRIANGLES,0,3);
   gl.depthFunc(gl.LESS);
   // 3) Draw additive transparent actors (flames, smoke, halos) over opaque + sky
   const addVerts=(actors.length-actors.opaque)/10;
   if(addVerts>0){
     gl.useProgram(mu.p);bindVao(vaoStream);
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
     gl.drawArrays(gl.TRIANGLES,actors.opaque/10,addVerts);
     gl.disable(gl.BLEND);
   }
   gl.depthMask(true);
   if(usePost){
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);
     gl.viewport(0,0,rw,rh);gl.disable(gl.DEPTH_TEST);
     bindVao(vaoEmpty);
     gl.useProgram(postProg);
     gl.uniform2f(postInvResLoc,1/rw,1/rh);
     gl.uniform1f(postBloomLoc,light.flame>.2?.52:.34);
     const sdir=light.sun||[0,1,0];
     const sf=sdir[0]*c.si-sdir[2]*c.co;
     const sz=sdir[1]*c.sp+sf*c.cp;
     let sunVis=0,sunU=.5,sunV=.5;
     if(sz>.15&&sdir[1]>.02&&weather!=='rain'){
       const sx=(sdir[0]*c.co+sdir[2]*c.si)/(c.fw*sz);
       const sy=(sdir[1]*c.cp-sf*c.sp)/(c.fh*sz);
       sunU=sx*.5+.5;sunV=sy*.5+.5;
       const off=max(abs(sx),abs(sy));
       sunVis=clamp(1.-off*.65,0,1)*clamp((1.-light.flame)*1.2,0,1)*clamp(sdir[1]*3.2,0,1);
     }
     gl.uniform3f(postSunLoc,sunU,sunV,sunVis);
     gl.drawArrays(gl.TRIANGLES,0,3);
   }
 }
}

;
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
// carving.js
'use strict';
// Relief is actual geometry. The bands, mouldings and non-figurative ornament
// are an interpretation, independent of the two possible portal dimensions.
function relief(x,y,z,w,h,d,c,mat=4,bevel=.07){
 const b=min(w*.22,h*.22,bevel);
 function rect(t,u){return [[x-w/2+t,y+t,z+u,.79],[x+w/2-t,y+t,z+u,.79],[x+w/2-t,y+h-t,z+u],[x-w/2+t,y+h-t,z+u]]}
 const a=rect(0,0),k=rect(.2*b,d*.52),r=rect(b,d);
 for(let i=0;i<4;i++){
  let j=(i+1)%4;
  face(a[i],a[j],k[j],k[i],tone(c,.83),mat);
  face(k[i],k[j],r[j],r[i],tone(c,1.035),mat)
 }
 face(...r,c,mat)
}
function rosette(x,y,z,R,c=glint,petals=8){
 function pt(i,r,h){let a=TAU*i/petals;return [x+R*r*cos(a),y+R*r*sin(a),z+R*h]}
 for(let i=0;i<petals;i++){
   let a=pt(i,.12,.1),b=pt(i-.38,.57,.06),d=pt(i+.38,.57,.06),e=pt(i,.96,.06),m=pt(i,.6,.275);
   for(let [u,v] of [[a,b],[b,e],[e,d],[d,a]])face(u,v,m,null,c,9);
   face(pt(i-.5,1,.026),pt(i+.5,1,.026),pt(i,1,.13),null,bronze,9)
 }
 beam(pt(0,0,0),pt(0,0,.26),R*.24,gold,9,8,R*.11)
}
function carving(y,gate,high,josephus){
 const marble=0xfff4dc;
 detail=4;
 for(let s of [-1,1]){
   // Coursed limestone with a recessed margin and an individually dressed centre.
   if(!josephus){
    let l=10.3,r=18.61;
    for(let j=0;j<20;j++){
     let x=l,k=0;
     while(x<r-.001){
      let w=(k===0&&j%2?1.51:2.87)+.39*cos(j*5+k*2);
      if(x+w>r-1.22)w=r-x;
      relief(s*(x+w*.5),y+1.39+1.44*j,.146,w-.019,1.419,.078+.016*sin(j+k),tone(marble,.966+.026*cos(17*j-5*k)),4,.064);
      x+=w;k++
     }
    }
   }
   for(let x of [s*8.92,s*20.02]){
    for(let k=0;k<5;k++){
     let ht=[0,.17,.24,.72,.88][k];
     relief(x,y+ht,.85,[3.38,3.31,3.1,3.18,3.22][k],[.17,.07,.48,.16,.10][k],.235,k===1?gold:marble,k===1?9:4,.043)
    }
    for(let k=-4;k<=4;k++){
     let u=x+k*.263;
     relief(u,y+1.29,.704,.159,28.77,.122,marble,4,.064)
    }
    // Layered leaves, curled tips and abacus.
    for(let j=0;j<2;j++)for(let i=0;i<7-j;i++){
      let u=x+(i-3+j*.5)*.369,v=y+28.36+j*.65;
      for(let a of [-1,1]){
       let A=[u,v,.831],B=[u+a*.19,v+.66,1.025],C=[u+a*.085,v+1.13,1.22],D=[u,v+.75,1.28];
       face(A,B,D,null,j?marble:ivory,4,1,[a*.57,.25,.77]);face(B,C,D,null,marble,4,1,[a*.51,.49,.7])
      }
      beam([u,v+.25,.968],[u,v+1.02,1.266],.039,gold,9,5,.021)
    }
    for(let a of [-1,1]){
      let v=i=>[x+a*(1.18+(.44-.015*i)*cos(i*.48)),y+30.34+(.44-.015*i)*sin(i*.48),1.202+.006*i];
      for(let j=0;j<21;j++)beam(v(j),v(j+1),.104,ivory,4,7,.096)
    }
    rosette(x,y+30.57,1.28,.41)
   }
   let x=s*(gate/2+1.52);
   for(let k=0;k<2;k++)relief(s*(gate/2+.875+1.29*k),y,.204,.12,high,.172,glint,9,.03);
   let n=floor(high/1.73);
   for(let i=0;i<n;i++){
     let h=high/n,b=y+i*h;
     relief(x,b+.025,.176,1.14,h-.05,.121,0xbc7424,9);
     relief(x,b+.108,.298,.976,h-.216,.085,gold,9);
     rosette(x,b+h*.5,.386,.434,i%2?glint:0xffe38f)
   }
   for(let i=0;i<10;i++)relief(s*(i+1)*2.12,y+35.86,.04,1.99,2.43,.18,marble,4,.09);
   if(!josephus){
     for(let i=0;i<5;i++)for(let j=-2;j<3;j++)rosette(s*(2.23+.33*i)+j*.896,y+17.935+i*1.14,.765,.112,glint,6)
   }
 }
 // Undercut frieze and cornice.
 relief(0,y+32.5,.536,43.89,1.86,.12,0xc8882f,9);
 for(let i=-16;i<=16;i++){
  let x=i*1.31;
  rosette(x,y+33.43,.671,.55);
  for(let s of [-1,1])beam([x-.654,y+33.43,.699],[x,y+33.43+s*.781,.699],.048,glint,9,5)
  for(let s of [-1,1])beam([x+.654,y+33.43,.699],[x,y+33.43+s*.781,.699],.048,glint,9,5)
 }
 for(let i=-21;i<=21;i++)relief(i*1.02,y+38.09,.12,.39,.38,.6,marble,4,.03);
 for(let s of [-1,1]){
  let x=s*3.31;
  for(let i=0;i<6;i++){
   let v=y+.79+i*1.265;
   for(let j=0;j<3;j++)rosette(x+(j-1)*.45,v+.146*sin(j*PI*.5),-6.325,.144,glint,6)
  }
 }
 detail=0
}
function gateDetail(z,y,d,metal){
 detail=3;
 for(let s of [-1,1]){
  for(let i=0;i<6;i++){
   relief(s*2.58,y+i*1.437,z+d*.5+.342,.59,1.38,.091,metal,9);
   rosette(s*2.58,y+i*1.437+.69,z+d*.5+.437,.223)
  }
  for(let j=0;j<11;j++)relief(s*4.9,y+.074+j*.81,z+d*.5+.014,2.12,.768,.1,ivory,4,.055)
 }
 for(let i=-5;i<=5;i++)rosette(i*.512,y+9.089,z+d*.5+.431,.204);
 detail=0
}

;
// nicanor.js
'use strict';
// Nicanor. Middot 2:3, 2:5-6, Shekalim 6:3 and Middot 1:4.
// The recesses, metalwork and joinery are artistic. Placement of the two lower
// entries follows the Temple Institute's reconstruction of the western wall.
// No new passage or collider. The original door leaves stay folded back.
function nicanorCraft(){
 const old=detail,cu=0xb46a39,worn=0xd99955,shadow=0x47281b,edge=0xf2b675;
 function loop(x,y,z,r,side,axis=0){
   const P=(a,t)=>axis?[x+side*t,y+r*sin(a),z+r*cos(a)]:[x+r*cos(a),y+r*sin(a),z+side*t];
   beam(P(PI/2,0),P(PI/2,r*.64),.52*r,cu,9,8,.28*r);
   const n=axis?18:12;
   function point(i,j){
     let a=i*TAU/n,b=j*TAU/5*side*(axis?-1:1),u=r*(1+.136*cos(b)),v=r*(.46+.136*sin(b));
     return axis?[x+side*v,y+u*sin(a),z+u*cos(a)]:[x+u*cos(a),y+u*sin(a),z+side*v]
   }
   for(let i=0;i<n;i++)for(let j=0;j<5;j++)
     face(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),worn,9)
 }
 // Multiplank doors. Frame posts stand proud of their shadowed reveal.
 function door(x,y,z,s,w,h,wicket=false){
   const mat=wicket?9:5,leaves=wicket?1:2;
   function plate(a,b,k,width,ht,d,c,m){
     box(x+a,y+b,z+s*(k+d*.5),width,ht,d,c,m)
   }
   detail=3;
   plate(0,0,-.013,w+.09,h+.045,.03,0x2b1b16,0);
   plate(0,-.011,-.12,w+.43,.067,.31,ivory,4);
   for(let side of [-1,1]){
     plate(side*(w/2+.116),.023,-.162,.222,h,.282,stone,4);
     plate(side*(w/2+.131),.074,.118,.144,h-.118,.05,white,4);
     plate(side*(w/2+.19),.074,.165,.027,h-.118,.022,ivory,4)
   }
   plate(0,h,-.17,w+.544,.22,.342,ivory,4);
   plate(0,h+.219,-.181,w+.692,.066,.394,white,4);
   plate(0,h+.282,-.117,w+.526,.093,.235,stone,4);
   for(let i=0;i<leaves;i++){
     let span=w/leaves,a=(i-(leaves-1)*.5)*span;
     for(let j=-2;j<=2;j++)plate(a+j*span*.196,.061,.014,span*.19,h-.087,.033,
        tone(wicket?cu:0x885532,1+.083*sin(j*4.2+i+x)),mat);
     detail=2;
     for(let side of [-1,1])plate(a+side*(span*.5-.058),.064,.043,.083,h-.089,.037,wicket?worn:wood,mat);
     for(let b of [.14,h*.51,h-.206]){
       plate(a,b,.076,span-.022,.102,.032,wicket?worn:0x623922,mat);
       detail=1;
       for(let side of [-1,1]){
         let u=x+a+side*(span/2-.059);
         beam([u,y+b+.052,z+s*.107],[u,y+b+.052,z+s*.132],.024,edge,9,6,.011)
       }
     }
     let knob=a+(leaves===1?(x>0?.19:-.19):(i?-.19:.19))*span;
     plate(knob,.934,.044,.13,.218,.04,shadow,9);
     loop(x+knob,y+1.007,z+s*.083,.083,s);
     detail=3
   }
 }
 try{
   for(let s of [-1,1]){
     // A wicket on each side. Their feet meet the edge of the upper landing.
     detail=3;
     box(s*5.345,court-.89,35.424,1.602,.88,.373,ivory,4);
     door(s*5.345,court,35.493,1,1.214,2.218,true);
     door(s*5.345,court,31.591,-1,1.214,2.218,true);
     // Closed entries to the space below the upper court, then the rooms
     // for the attendants facing into the Court of Israel.
     door(s*12.528,women,34.652,1,1.928,2.281);
     door(s*12.528,court,32.33,-1,1.694,2.36);
     detail=2;
     // Deep reveals above the little gates, with pierced, diagonal grilles.
     const X=s*5.49;
     for(let h of [court+4.22,court+7.12]){
       relief(X,h,35.39,1.596,1.968,.079,ivory,4);
       relief(X,h+.137,35.47,1.346,1.661,.028,0x36241a,5);
       relief(X,h+.029,35.41,1.738,.129,.221,white,4);
       for(let q of [-1,1]){
         box(X+q*.677,h+.155,35.533,.061,1.631,.085,worn,9);
         for(let i=-4;i<=4;i++){
           let k=.294*i,l=max(-.647,-.8-k),r=min(.647,.8-k),z=35.531+.018*q;
           beam([X+l,h+.961+q*(l+k),z],[X+r,h+.961+q*(r+k),z],.021,cu,9,4)
         }
       }
     }
     // Open inner faces. Each bronze coffer has its own raised field and rim.
     for(let k=0;k<4;k++){
       let b=court+.61+2.06*k,z=34.05;
       detail=2;
       box(s*2.017,b+.078,z,.027,1.457,1.696,cu,9);
       for(let q of [-1,1]){
         box(s*1.998,b+.094,z+q*.778,.027,1.423,.072,worn,9);
         box(s*1.997,b+.772+q*.611,z,.032,.074,1.493,worn,9)
       }
       detail=1;
       for(let q of [-1,1])for(let p of [-1,1]){
         let y=b+.773+q*.609,v=z+p*.777;
         beam([s*1.989,y,v],[s*1.949,y,v],.054,edge,9,7,.031)
       }
     }
     loop(s*1.996,court+1.379,33.528,.173,-s,1)
   }
 }finally{detail=old}
}

;
// temple.js
'use strict';
const white=0xfff1d3,stone=0xe4c99f,ivory=0xf6dfb7, ochre=0xd6a770,bronze=0x9d5727,gold=0xf0ad36,glint=0xffdb69,wood=0x765037,umber=0x492d24,blue=0x17566b, wine=0x98383a;
const court=5.7,women=2.4,base=court+2.64;
const stairEdges=[21,20,19,16,15,14,11,10,9,6,5,4].map(x=>x*.44);
function col(x,y,z,h,r,fancy=0){
 let rich=fancy>1,c=fancy?white:ivory,co=fancy?gold:stone;
 box(x,y,z,r*2.96,r*.48,r*2.96,c,4,true);
 solid(x,z,r*2.1,r*2.1,y,y+h);
 pillar(x,y+r*.48,z,r*1.41,r*.25,r*1.35,co,4,10);
 pillar(x,y+r*.73,z,r*1.28,r*.39,r,c,4,10);
 pillar(x,y+r*1.12,z,r,h-r*2.84,r*.85,c,4,rich?18:9,1,0,false);
 pillar(x,y+h-1.72*r,z,r*.99,r*.23,r*1.03,co,4,10);
 pillar(x,y+h-1.49*r,z,r*.91,r*1.05,r*1.46,fancy?gold:c,4,10);
 box(x,y+h-.44*r,z,r*3,.44*r,r*3,c,4);
 if(fancy){
  for(let j=0;j<10;j++){let a=j*TAU/10;
   pillar(x+cos(a)*r*1.07,y+h-1.36*r,z+sin(a)*r*1.07,r*.12,r*.87,r*.285,glint,0,5)}
  pillar(x,y+r*1.06,z,1.09*r,r*.13,1.08*r,glint,0,12)
 }
 if(rich){
  for(let j=0;j<18;j++){
   let a=TAU*(j+.5)/18;
   beam([x+r*cos(a),y+r*1.33,z+r*sin(a)],[x+.84*r*cos(a),y+h-r*1.88,z+.84*r*sin(a)],r*.055,0xd8bd91,0,4)
  }
 }
}
function row(x,y,z,len,alongX,h=7,gap=5,r=.46,rich=0){
 let n=round(len/gap);
 for(let i=0;i<=n;i++){
  let a=len*(i/n-.5);
  col(x+(alongX?a:0),y,z+(alongX?0:a),h,r,rich)
 }
 for(let [dy,ht,extra,mat] of [[0,.55,.57,stone],[.55,.15,.75,rich?gold:white],[.7,.62,.53,ivory],[1.32,.25,.86,white]]){
  box(x,y+h+dy,z,(alongX?len:0)+r*2+extra,ht,(alongX?0:len)+r*2+extra,mat,4)
 }
}
function hanging(x,y,z,w,h){
 const n=36;
 function p(i,v,f=0){return [x+(i/n-.5)*w,y-h*v-.055*w*sin(i*PI/n)*v,z+.019*w*cos(i*PI*.5)+f]}
 for(let i=0;i<n;i++){
  let band=min(i,n-1-i),c=band<2?0x353c6b:band===2?0xc9af8e:band<5?0x902c31:band<7?0x344876:0x592441;
  face(p(i,1),p(i+1,1),p(i+1,0),p(i,0),c,6);
  for(let [a,b,k] of [[.03,.042,ivory],[.887,.915,0x37486d],[.927,.941,0xa14230],[.957,.963,ivory]])face(p(i,b,.016),p(i+1,b,.016),p(i+1,a,.016),p(i,a,.016),k,6);
 }
 beam([x-w*.51,y,z],[x+w*.51,y,z],.065,gold)
}
function rim(x,y,z,w,d,c=ivory){
 box(x,y,z,w+.38,.28,d+.38,c,4);
 box(x,y+.28,z,w+.21,.32,d+.21,stone,4);
 box(x,y+.6,z,w+.65,.2,d+.65,c,4)
}
function frontGate(z,y,w,h,d,span,nicanor){
 const opening=4.4,side=(w-opening)/2,metal=nicanor?0xc08346:gold;
 gateDetail(z,y,d,metal);
 for(let s of [-1,1]){
   let x=s*(opening+side)/2;
   box(x,y,z,side,h,d,white,3,true);
   box(x,y,z+d*.5,side+.15,.88,.42,ivory,4);
   box(s*(w+span)/4,y,z,(span-w)/2,h*.62,2.2,ivory,3,true);
   rim(s*(w+span)/4,y+h*.62,z,(span-w)/2,2.3);
   for(let k of [-1,1]){
    box(s*(opening/2+.32),y,z+k*(d*.5+.1),.64,8.8,.44,metal,9);
    box(s*(opening/2+.73),y,z+k*(d*.5+.13),.14,9.1,.48,ivory,4);
    for(let u of [w/2-.58,3.91]){
      box(s*u,y,z+k*(d/2+.16),.7,h-1.5,.45,white,4);
      box(s*u,y+h-1.97,z+k*(d/2+.16),1.03,.48,.67,ivory,4)
    }
   }
   box(s*2.14,y,z+.61,.13,8.8,2.2,metal,9,true);
   for(let j=0;j<4;j++)box(s*2.053,y+.61+j*2.06,z+.61,.063,1.61,1.84,tone(metal,.83),9)
 }
 box(0,y+8.8,z,opening,h-8.8,d,white,3,true);
 for(let s of [-1,1]){
  box(0,y+8.8,z+s*(d*.5+.12),6.14,.55,.6,metal,9);
  box(0,y+9.35,z+s*(d*.5+.18),6.63,.22,.74,white,4);
 }
 box(0,y+h-1.48,z,w+.32,.35,d+.73,ivory,4);
 box(0,y+h-.83,z,w+.44,.16,d+.88,metal,9);
 rim(0,y+h-.44,z,w+.5,d+.48,white);
 for(let s of [-1,1])for(let i=0;i<5;i++){
  let x=s*(w/2+2.4+i*4.55);
  box(x,y,z+1.06,.96,h*.61,.48,white,4);
  box(x,y+h*.61-.39,z+1.12,1.25,.39,.61,ivory,4)
 }
}
function goldenVine(y){
 // A raised, branching vine with repoussé leaves and modeled fruit above the inner doorway.
 function p(i){return [i*.17,y+11.41+.37*sin(i*.32)+.099*cos(i*.53),-6.32+.078*cos(i*.7)]}
 function leaf(x,h,z,a,r){
   let pa=cos(a),pb=sin(a),heart=[x,h,z+.106];
   function point(i){
     let t=TAU*i/20,s=r*(.9+.14*cos(5*t)+.09*cos(10*t)),u=sin(t)*s,w=cos(t)*s;
     return [x+u*pa+w*pb,h+w*pa-u*pb,z+.025*sin(t*4)]
   }
   for(let j=0;j<20;j++){
     face(heart,point(j+1),point(j),null,j%2?0xffdc70:0xecab34,9,1.19);
     if(j%4===0)beam(heart,point(j),.012,0xffed9f,9,4,.004)
   }
 }
 function grape(x,h,z,r,c){
   const n=7;
   function pt(i,a){let k=i*TAU/n;return [x+cos(k)*r*cos(a),h+r*1.12*sin(a),z+sin(k)*r*cos(a)]}
   for(let j=0;j<4;j++){
     let a=(j-2)*PI/4,b=a+PI/4;
     for(let k=0;k<n;k++)face(pt(k+1,a),pt(k,a),pt(k,b),pt(k+1,b),c,9,1.2)
   }
 }
 for(let i=-23;i<23;i++){
   let a=p(i);beam(a,p(i+1),.063,gold,9,7);
   let [x,h,z]=a;
   if(i%3===0){
     let s=i%2?-1:1,dx=.263*cos(i*4.46);
     beam(a,[x+dx,h+.36*s,z+.11],.027,gold,9);
     leaf(x+dx,h+.39*s,z+.11,i*.6,.218+.042*sin(i*5))
   }
   if(i%7===0){
    beam(a,[x,h-.424,z+.11],.042,glint,9);
    for(let j=0;j<8;j++){
      let n=[3,4,4,3,3,2,2,1][j];
      for(let k=0;k<n;k++){
        let xx=x+.179*(k-(n-1)*.5)+.033*cos(3*i+j*.81);
        grape(xx,h-.443-j*.171+.02*cos(k*4),z+.183+.073*sin(k+j*5),.097+.008*sin(i+j+k),k%2?0xffcd51:0xffe083)
      }
    }
   }
 }
}
// Helena's gold lamp is mentioned in Yoma 3:10. The bowl and suspension are interpretive.
function hangingLamp(y,h){
 const z=-4.82,cy=y+13.09;
 beam([0,y+h,z],[0,cy+1.74,z],.031,gold,9,8);
 pillar(0,cy+1.63,z,.126,.23,.066,glint,9,10);
 for(let i=0;i<3;i++){
  let a=TAU*i/3;
  beam([0,cy+1.68,z],[.741*cos(a),cy+.15,z+.741*sin(a)],.024,glint,9,6)
 }
 pillar(0,cy-.26,z,.012,.18,.15,gold,9,12);
 pillar(0,cy-.08,z,.166,.117,.47,glint,9,16);
 pillar(0,cy+.035,z,.47,.144,.776,gold,9,20);
 pillar(0,cy+.176,z,.8,.086,.799,glint,9,20);
 pillar(0,cy+.26,z,.74,.027,.68,0xc1872f,9,20);
 for(let i=0;i<10;i++){
   let a=TAU*i/10;
   pillar(.74*cos(a),cy+.216,z+.74*sin(a),.064,.111,.133,0xffe287,9,7)
 }
}
function sanctuary(){
 // Cubit = .44 scene units. The main silhouette follows Middot 3:6-8 and 4:6-7.
 const y=base,H=40.92,whiteStone=0xfff7e1;
 box(0,court,-3.52,44,2.64,7.04,ivory,3,true);
 for(let i=0;i<12;i++){
   let z=stairEdges[i],d=z-(stairEdges[i+1]||0);
   box(0,court,z-d/2,44,.22*(i+1),d,whiteStone,4);
   for(let j=0;j<22;j++){
     let x=-21+j*2;
     relief(x,court+.22*i,z+.001,1.995,.208,.017,whiteStone,4,.025)
   }
   box(0,court+.22*(i+1)-.05,z+.012,44,.05,.048,whiteStone,4)
 }
 for(let style of [2]){
 buildStyle=style;
 const josephus=style===2, body=josephus?26.4:30.8, gate=josephus?11:8.8,high=josephus?30.8:17.6;
 const faceMat=josephus?0xf7c253:whiteStone,tex=josephus?9:3;
 box(0,court,-25.52,body,2.64,36.96,ivory,3,true);
 interior(y,body);carving(y,gate,high,josephus);
 for(let s of [-1,1]){
  // Shoulders of the porch and open first portal
  let wing=22-gate/2;
  box(s*(11+gate/4),y,-3.52,wing,H,7.04,whiteStone,3,true);
  if(josephus){
    box(s*(11+gate/4),y,.018,wing,H-1.32,.17,faceMat,9);
    box(s*4.95,y,-7.1,1.1,31,.38,0xe5a333,9,true);
    box(s*5.48,y,-4.5,.08,high,4.8,gold,9)
  }
  box(s*(gate/2+1.79),y,.07,3.58,josephus?high:25.45,.18,gold,9);
  box(s*(gate/2+.28),y,.15,.56,high,.53,glint,9);
  box(s*(gate/2+.43),y,-1.04,.97,high,2.2,gold,9);
  box(s*(gate/2+.7),y,.179,.13,high,.163,0xd18b2c,9);
  // Engaged piers and cornices are conjectural. No figurative motifs.
  for(let x of [8.92,20.02]){
    box(s*x,y,.23,2.5,31.4,.9,whiteStone,4,true);
    box(s*x,y,.29,3.17,.98,1.22,whiteStone,4);
    box(s*x,y+.98,.33,2.93,.31,1.11,ivory,4);
    for(let k=-4;k<=4;k++)pillar(s*x+k*.254,y+1.28,.655,.089,28.84,.09,whiteStone,4,7,1,0,false);
    for(let k=0;k<5;k++)box(s*x,y+30.12+k*.24,.34,2.54+.19*k,.24,.97+.13*k,k===1||k===4?glint:whiteStone,4)
  }
  box(s*14.45,y+1.38,.05,8.35,28.8,.19,faceMat,tex);
  for(let j=0;j<4;j++){
    let z=-12.2-9.25*j;
    box(s*(body/2+.015),y,z,.2,16.55,1.15,whiteStone,4);
    box(s*(body/2+.035),y+15.92,z,.34,.45,1.57,ivory,4);
    for(let k=0;k<3;k++){
      let h=y+4.15+k*5.19;
      box(s*(body/2+.015),h,z+1.85,.078,1.26,.46,0x684b35,5);
      box(s*(body/2+.1),h-.12,z+1.85,.26,.18,.74,whiteStone,4);
      box(s*(body/2+.075),h+1.26,z+1.85,.19,.145,.71,whiteStone,4)
    }
    box(s*11.059,y+24,z+j*1.16,.14,4.55,.71,0x5b3822,5);
    box(s*11.08,y+23.8,z+j*1.16,.31,.27,1.01,white,4)
  }
 }
 box(0,y+high,-1.1,gate,H-high,2.2,whiteStone,3,true);
 let vault=josephus?high:22.1;
 box(0,y+vault,-4.62,gate,H-vault,4.84,whiteStone,3,true);
 box(0,y+17.5,-6.91,gate,vault-17.5,.22,0xd69433,9);
 box(0,y+9.26,-6.905,8.55,8.24,.225,0x86511c,9);
 for(let s of [-1,1]){
   box(s*4.05,y+9.26,-6.766,.156,8.24,.243,glint,9);
   box(0,y+13.38+s*4.12,-6.766,8.24,.16,.243,glint,9)
 }
 box(0,y+high,.052,gate,josephus?H-1.32-high:7.85,.18,gold,9);
 if(josephus){
   box(0,y+high,.29,12.54,.43,.77,glint,9);
   box(0,y+high,-1.09,11,.09,2.2,gold,9)
 }else for(let j=0;j<5;j++){
  let w=(22+2*j)*.44,h=y+17.6+j*1.14;
  box(0,h,.29,w,.63,.88,0xb18243,5);
  box(0,h+.09,.74,w+.09,.107,.12,glint,9);
  box(0,h+.47,.74,w+.09,.105,.12,glint,9);
  if(j<4)box(0,h+.63,.3,w+.31,.51,.67,whiteStone,3)
 }
 if(!josephus)for(let s of [-1,1]){
   for(let h of [14.1,20.55])box(s*4.04,y+h,-4.62,.44,.44,4.88,wood,5);
   for(let i=0;i<80;i++){
    let x=s*3.68,h=y+vault-.24-i*.23,z=-3.14;
    let a=i%2?.025:.084,b=i%2?.084:.025;
    let link=j=>[x+a*cos(j*PI/3),h+.145*sin(j*PI/3),z+b*cos(j*PI/3)];
    for(let j=0;j<6;j++)beam(link(j),link(j+1),.018,glint,9,4)
   }
 }
 goldenVine(y);hangingLamp(y,vault);
 for(let [h,w,ht,d,c] of [[31.29,44.34,.43,1.94,ivory],[31.72,44.65,.27,2.22,glint],[31.99,44.4,.37,1.52,whiteStone],[32.36,44.16,2.16,1.07,gold],[34.52,44.5,.34,1.86,glint],[34.86,44.88,.64,2.19,whiteStone],[38.42,44.13,.38,1.23,ivory],[38.8,44.7,.33,1.67,gold],[39.13,44.9,.47,2.03,whiteStone],[39.6,44.1,1.32,.67,whiteStone]]){
   box(0,y+h,0,w,ht,d,c,c===gold||c===glint?9:4)
 }
 for(let i=-32;i<=32;i++){
  box(i*.67,y+34.64,.92,.365,.52,.48,whiteStone,4);
  pillar(i*.675,y+H,-.31,.082,.44,.001,glint,9,6)
 }
 for(let s of [-1,1]){
  for(let i=0;i<10;i++)pillar(s*21.75,y+H,-.93-i*.64,.082,.44,.001,glint,9,6);

 }
 for(let [h,d,w] of [[.12,.96,.51],[1.08,.23,.71],[5.27,.22,.33],[10.46,.22,.33],[16.02,.41,.48]]){
   for(let s of [-1,1])box(s*body/2,y+h,-25.52,w,d,36.96+w,whiteStone,4);
   box(0,y+h,-44,body,d,w,whiteStone,4)
 }
 rim(0,y+16.44,-25.52,body,36.96,whiteStone);
 rim(0,y+H-1,-23.1,22,32.1,whiteStone);
 finishSanctuary(y,body,josephus);
 }
 buildStyle=0;
 // Altar, corner horns and south approach
 const az=16.72;
 box(-5.5,court,az,14.08,.44,14.08,ivory,4,true);
 box(-5.5,court+.44,az,13.2,2.2,13.2,0xf3e6cb,4,true);
 box(-5.5,court+2.17,az,13.226,.063,13.226,0xa1412a,4);
 box(-5.5,court+2.64,az,12.32,1.32,12.32,white,4,true);
 for(let i of [-1,1])for(let j of [-1,1])box(-5.5+i*5.94,court+3.96,az+j*5.94,.44,.44,.44,white,4);
 let a=-25.71,b=-11.63,u=court,t=court+3.96,f=az-3.52,g=az+3.52;
 face([a,u,f],[a,u,g],[b,t,g],[b,t,f],ivory,4);
 face([a,u,g],[b,u,g],[b,t,g],null,ivory,4);face([b,u,f],[a,u,f],[b,t,f],null,ivory,4);
 solid((a+b)/2,az,b-a,7.04);
 // A bronze basin to the south of the axis. Twelve taps, as in Yoma 3:10.
 let bx=-14.37,bz=9.34,by=court;
 pillar(bx,by,bz,.72,1,.43,bronze,9);
 pillar(bx,by+1,bz,.44,.94,1.34,0xcb8746,9,24);
 pillar(bx,by+1.94,bz,1.39,.12,1.42,bronze,9,24);
 pillar(bx,by+2.05,bz,1.26,.018,1.28,0x3f6159,7,24);solid(bx,bz,2.57,2.57);
 for(let j=0;j<12;j++){
   let a=j*TAU/12;
   let p=(r,h)=>[bx+cos(a)*r,by+h,bz+sin(a)*r];
   beam(p(.62,1.25),p(1.45,1.25),.05,bronze,9,7);
   beam(p(1.45,1.3),p(1.45,1.1),.058,bronze,9,7)
 }
 // Middot 3:5 and 5:2. Ring arrangement follows the six-by-four reading.
 for(let row=0;row<6;row++)for(let col=0;col<4;col++){
   let x=5.8+row*1.76,z=az+3.25*(col-1.5);
   let p=a=>[x+cos(a)*.134,court+.043+.018*cos(a),z+.134*sin(a)];
   for(let i=0;i<10;i++)beam(p(i*TAU/10),p((i+1)*TAU/10),.022,0x78604c,0,4)
 }
 for(let j=0;j<8;j++){
  let z=az+(j-3.5)*1.74;
  pillar(20.6,court,z,.22,1.84,.197,white,4,10);
  box(20.6,court+1.84,z,.63,.49,.57,wood,5);
  solid(20.6,z,.49,.48);
  for(let s of [-1,1])box(18.22,court,z+s*.43,.76,.8,.15,white,4);
  box(18.22,court+.8,z,1.08,.16,1.42,0xfff8e5,4);solid(18.22,z,1.08,1.42)
 }

}
function temple(){
 // Courts in cubits at .44 metres per cubit.
 box(0,0,22,59.4,women,141.68,ivory,3);
 slab(0,women+.005,63.14,59.4,59.4,0xe6cba5,1);
 box(0,women,-7.7,59.4,court-women,82.28,ivory,3);
 slab(0,court+.005,-7.7,59.4,82.28,0xf5dab6,1);
 for(let s of [-1,1]){
  box(s*29.1,women,63.14,1.2,7.5,59.4,ivory,3,true);
  box(s*29.1,0,-7.7,1.2,court+8,82.28,ivory,3,true);
  row(s*25.2,court,-7.7,77,false,7.6,5.55,.56,1);
  box(s*27.3,court+7.6,-7.7,4.7,.68,78,ochre,10);
  row(s*25,women,63.14,55,false,6.32,4.55,.5,0);
  box(s*27.3,women+6.35,63.14,4.9,.61,57,ochre,10);
  for(let z of [46,81]){
   box(s*22.5,women,z,12,4.9,1,stone,3,true);
   box(s*16.5,women,z+(z===46?-5:5),.9,4.9,10,stone,3,true);
   rim(s*22.5,women+4.9,z,12,.88)
  }
  for(let i=0;i<8;i++){
    let z=38+i*7.17;
    box(s*28.2,women,z,.69,6.29,1.1,white,4)
  }
  for(let i=0;i<6;i++)box(s*27.7,0,-40+i*12.8,3.6,13.92,7.3,stone,3,true)
 }
 box(0,0,-48.09,59.4,court+8.35,1.5,ivory,3,true);
 rim(0,court+8.35,-48.09,59.4,1.5);
 frontGate(33.44,court,15.4,11.5,3.66,59.4,true);
 nicanorCraft();
 frontGate(92.84,women,15.9,10.9,3.14,59.4,false);
 for(let s of [-1,1]){
  box(s*18.7,women,33.44,22,court-women,2.4,ivory,3,true);
  box(s*18.75,0,92,21.9,2.4,2,stone,3,true);
 }
 // Fifteen semicircular stairs
 for(let i=0;i<15;i++){
  let r=10.55-i*.37,y=women+.22*i;
  for(let j=0;j<34;j++){
   function p(k,h,R){let a=PI*k/34;return [R*cos(a),h,35.24+R*sin(a)]}
   face(p(j+1,y,r),p(j,y,r),p(j,y+.22,r),p(j+1,y+.22,r),i%2?0xe2c59e:0xf3dfbe,4);
   let s=i===14?0:r-.37;face(p(j,y+.22,r),p(j,y+.22,s),p(j+1,y+.22,s),p(j+1,y+.22,r),white,4)
  }
 }
 box(0,women,33.44,15.4,court-women,3.61,white,3);
 for(let i=0;i<12;i++)box(0,i*.2,98.59-i*.5,22,.21,.51,ivory,4);
 sanctuary();soreg()
}

// The nave is accessible for the virtual tour. The innermost chamber stays screened.
function interior(y,body){
 const deep=0x80451b,honey=0xe9a344,fire=0xffdd71,N=8.8,len=17.6,z0=-9.68,z1=z0-len;
 for(let s of [-1,1]){
   box(s*(body/4+2.2),y,-25.52,body/2-4.4,16.47,36.96,white,3,true);
   box(s*7.7,y+16.45,-23.1,6.6,2.9,32.1,white,3,true);
   box(s*3.3,y,-8.36,2.2,17.6,2.64,honey,9,true);
   box(s*2.39,y,-7,.38,8.8,.44,glint,9,true);
   // The outer pair of open doors covers the wall depth. The inner pair rests inside the nave.
   for(let k of [0,1]){
     let X=s*(k?3.28:2.12),Z=k?-9.78:-8.34;
     box(X,y,Z,k?2.14:.112,8.79,k?.11:2.22,gold,9,true);
     for(let j=0;j<4;j++){
       box(X-s*(k?0:.065),y+.24+j*2.13,Z-(k?.065:0),k?1.85:.042,1.86,k?.042:1.85,glint,9);
       box(X-s*(k?0:.095),y+.32+j*2.13,Z-(k?.095:0),k?1.69:.04,1.7,k?.04:1.69,0xdd9d3b,9)
     }
   }
   hanging(s*3.28,y+8.86,-6.54,2.04,8.67);
   for(let i=0;i<7;i++){
     let z=-10.94-i*2.51;
     box(s*4.393,y,z,.11,17.62,2.493,honey,9);
     box(s*4.319,y+.46,z,.06,16.3,2.37,0xe4a244,9);
     for(let h of [.48,4.55,8.64,12.73,16.78])box(s*4.3,y+h,z,.14,.1,2.5,glint,9)
   }
 }
 box(0,y+8.8,-8.36,4.4,8.8,2.64,honey,9,true);
 box(0,y+8.8,-7,5.37,.37,.85,glint,9);
 box(0,y,-35.64,N,17.6,16.72,white,3,true);
 box(0,y+17.6,-23.1,22,22.32,32.12,white,3,true);
 box(0,y+17.49,-18.48,N,.13,len,deep,5);
 for(let i=0;i<12;i++)box(0,y+17.33,-10.43-i*1.44,N,.17,.31,glint,9);
 slab(0,y+.009,-13.62,N,27.24,0xefe0bb,4);
 hanging(0,y+17.33,z1+.28,8.78,16.83);
 solid(0,z1+.46,N,.55);
 // Incense altar
 let z=-16.8;
 box(0,y,z,.87,1.29,.87,honey,9,true);
 for(let h of [.06,.22,1.09,1.28])box(0,y+h,z,1,.086,1,glint,9);
 for(let s of [-1,1])for(let k of [-1,1])pillar(s*.37,y+1.34,z+k*.37,.099,.19,.067,fire,9,8);
 // Table on the north side
 let x=3.13;z=-20.3;
 for(let s of [-1,1])for(let k of [-1,1])pillar(x+.35*s,y,z+k*.74,.076,.97,.093,glint,9,8);
 box(x,y+.94,z,.98,.16,1.81,glint,9,true);solid(x,z,.98,1.8);
 for(let k of [-1,1])for(let j=0;j<6;j++)box(x,y+1.12+j*.083,z+k*.46,.62,.071,.41,0xffce86,4);
 // Seven-branched lampstand to the south
 x=-3;z=-20.3;
 solid(x,z,2.1,.73);pillar(x,y,z,.46,.18,.42,gold,9,8);
 pillar(x,y+.18,z,.34,.26,.124,glint,9,8);
 pillar(x,y+.44,z,.063,1.4,.056,fire,9,10);
 for(let i=1;i<=3;i++){
  let r=i*.298;
  for(let s of [-1,1]){
   function q(j){let a=PI*.5*j/10;return [x+s*r*sin(a),y+1.79-r*cos(a),z]}
   for(let j=0;j<10;j++)beam(q(j),q(j+1),.045,fire,9,7)
  }
  pillar(x,y+1.72-r,z,.103,.14,.104,glint,9,8)
 }
 for(let i=-3;i<=3;i++){
  let a=x+i*.298;pillar(a,y+1.76,z,.047,.14,.118,gold,9,10);
  pillar(a,y+1.9,z,.123,.052,.11,fire,9,10);
  pillar(a,y+1.96,z,.051,.159,.001,0xfff2a4,14,7)
 }
}

// Low barrier around the inner precinct. Tablet locations are illustrative.
function soreg(){
 function rail(a,b,k,along){
  let w=b-a,mid=(a+b)/2,x=along?mid:k,z=along?k:mid;
  box(x,0,z,along?w:.36,.24,along?.36:w,ivory,4,true);
  box(x,1.18,z,along?w:.31,.14,along?.31:w,white,4);
  solid(x,z,along?w:.26,along?.26:w,0,1.32);
  let n=ceil(w/2.2);
  for(let j=0;j<=n;j++){
    let u=a+j*w/n;
    box(along?u:k,.22,along?k:u,.2,.98,.2,ivory,4);
    if(j<n){
     let v=u+w/n;
     for(let [a,b] of [[.25,1.18],[1.18,.25]])beam([along?u:k,a,along?k:u],[along?v:k,b,along?k:v],.072,white,4,4)
    }
  }
 }
 for(let s of [-1,1]){
  for(let [a,b]of [[-65,-42],[-37,-10],[-5,24],[29,55],[60,85],[90,113]])rail(a,b,s*42,false);
  for(let z of [-65,113])rail(s===1?5.5:-42,s===1?42:-5.5,z,true);
  for(let u of [6.35,28.4]){
   let x=s*u,z=113.24;
   box(x,.66,z,1.18,.90,.19,white,4);
   face([x-.545,.73,z+.105,1,0,1],[x+.545,.73,z+.105,1,1,1],[x+.545,1.49,z+.105,1,1,0],[x-.545,1.49,z+.105,1,0,0],0xf8e1bf,17)
  }
 }
}

function tablet(){
 let data=new Uint8Array(65536);
 for(let i=0;i<data.length;i++)data[i]=206+((i*12931+i*i)%17);
 if(typeof document==='undefined')return data;
 const lines=['ΜΗΘΕΝΑΑΛΛΟΓΕΝΗΕΙΣΠΟ','ΡΕΥΕΣΘΑΙΕΝΤΟΣΤΟΥΠΕ','ΡΙΤΟΙΕΡΟΝΤΡΥΦΑΚΤΟΥΚΑΙ','ΠΕΡΙΒΟΛΟΥΟΣΔΑΝΛΗ','ΦΘΗΕΑΥΤΩΙΑΙΤΙΟΣΕΣ','ΤΑΙΔΙΑΤΟΕΞΑΚΟΛΟΥ','ΘΕΙΝΘΑΝΑΤΟΝ'];
 let c=document.createElement('canvas');c.width=c.height=256;
 let g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#333';g.font='bold 26px serif';g.direction='ltr';
 lines.forEach((line,i)=>g.fillText(line,8,33+i*34,min(239,line.length*13.8)));
 let pixels=g.getImageData(0,0,256,256).data;
 for(let i=0;i<data.length;i++)data[i]*=pixels[4*i]/255;
 return data
}

;
// quarter.js
'use strict';
// A composite of features attested in the Upper City, not a surveyed floor plan.
const poolEdges=[0,.46,.9,1.34,1.78,2.3,2.76,4.26,4.72,5.18,5.64,6.10,6.56,7.02];
function poolFloor(x,z){
 if(abs(z-roadZ)>33.18||x< -927.55)return -96.2;
 const d=-878.5-x;
 return -96.2-.151*poolEdges.filter(a=>d>=a).length
}
function siloam(){
 const Z=roadZ;
 for(let i=0;i<poolEdges.length;i++){
  const a=poolEdges[i],b=poolEdges[i+1]??8.52,y=-96.2-.151*(i+1);
  for(let j=0;j<32;j++){
    let t=k=>Z-33.18+k*66.36/32+(k===0||k===32?0:.32*sin(1.881*i+k*3.115));
    box(-878.5-(a+b)/2,y-.24,(t(j)+t(j+1))/2,b-a,.24,t(j+1)-t(j)-.012,tone(ivory,.92+.065*sin(j*16+i*3)),4)
  }
 }
 for(let s of [-1,1]){
  box(-904,-101,Z+s*34.09,51,4.8,1.82,stone,3);
  box(-904,-101,Z+s*33.19,51,5.13,.35,0xe7d9bc,4,true);
  box(-904,-96.03,Z+s*33.19,51,.37,.49,ivory,4,true)
 }
 box(-928.52,-101,Z,1.98,4.8,66.4,ivory,3);
 box(-927.59,-100,Z,.35,4.2,66.4,0xdfd6bb,4,true);
 box(-886.91,-100,Z,.28,1.683,66.38,0xb3a183,4);
 water(-907.27,-98.98,Z,40.76,66.36);solid(-907.27,Z,40.76,66.36,-105,-95);
 mapped.push([-904,Z,51,70,'pool']);
 row(-904,-96.2,Z+37,48,true,4.65,5,.375);
 box(-904,-90.01,Z+37,50,.46,4.1,0xb87350,10)
}
function amphora(x,y,z,r,c){craftedAmphora(x,y,z,r,c)}
function mosaic(x,y,z,r){
 let tile=0xffedc9,dark=0x41342c,rust=0xaa5137;
 for(let [i,c] of [dark,tile,rust,tile,dark,tile].entries())slab(x,y+.006+i*.003,z,r*(2-.068*i),r*(2-.068*i),c,20);
 let Y=y+.031;
 function polar(a,d,h=0){return [x+cos(a)*d*r,Y+h,z+sin(a)*d*r]}
 for(let i=0;i<96;i++){
   let a=TAU*i/96,b=TAU*(i+1)/96;
   for(let [u,v,c] of [[.741,.762,dark],[.681,.734,i%2?rust:dark],[.652,.675,dark],[.106,.141,dark],[0,.105,rust]])
    face(polar(a,u),polar(b,u),polar(b,v),polar(a,v),c,20,1,[0,1,0])
 }
 for(let i=0;i<12;i++){
   let a=TAU*i/12;
   for(let s of [-1,1]){
     let h=i%2?rust:0x335557;
     for(let j=0;j<7;j++){
       let u=j/7,v=(j+1)/7;
       let pt=(f,q)=>polar(a+s*q*.219*sin(PI*f),.143+.49*f);
       face(pt(u,0),pt(u,1),pt(v,1),pt(v,0),s<0?h:tone(h,1.32),20,1,[0,1,0])
     }
   }
 }
 for(let s of [-1,1])for(let t of [-1,1]){
   let X=x+s*.636*r,Z=z+t*.636*r;
   pillar(X,Y,Z,.108*r,.003,r*.109,rust,20,16);
   for(let j=-1;j<2;j++)slab(X+.058*j,Y+.003,Z-.12*r,.04,.075*r,rust,20)
 }
}
function mansion(){
 const X=-35,Z=-472,H=20,crimson=0x983d29,plaster=0xf4d5a8;
 mapped.push([X,Z,20,20,'court']);
 // Entry from the south, covered rooms around a square court and a west vestibule.
 function wallAt(x,z,w,d,ht=4.36,y=0){
   box(x,H+y,z,w,ht,d,0xe6c79b,2,true);
   box(x,H+4.36,z,w+.19,.19,d+.19,ivory,4)
 }
 wallAt(-25,Z,.67,20);
 for(let s of [-1,1]){
   wallAt(X,Z+s*9.84,20.5,.64);
   wallAt(-45,Z+s*5.67,.67,8.62);
   wallAt(-40,Z+s*3.1,9.2,.44);
   box(X,H+4.53,Z+s*7.17,20.3,.27,5.74,stone,4,true);
   box(X,H+4.84,Z+s*9.89,20.38,.5,.455,stone,4,true);
   box(X,H+4.26,Z+s*4.4,20.3,.27,.35,wood,5);
   box(-45,H,Z+s*1.45,.93,3.15,.34,white,4,true);
   box(-45,H,Z+s*1.72,1.26,.4,.65,ivory,4,true);
   box(-43.95,H,Z+s*1.22,1.99,2.89,.128,wood,5,true);
   for(let j=0;j<4;j++)box(-43.95,H+.22+j*.78,Z+s*1.22,2.04,.115,.173,0x533225,5);
   for(let x of [-39.28,-36.94,-33.06,-30.72])col(x,H,Z+s*4.46,4.27,.216,1);
   for(let i=-2;i<=2;i++){
     let x=X+i*3.6,z=Z+s*9.49;
     box(x,H,z,3.58,4.3,.08,plaster,4);
     box(x,H+.1,z-.1*s,3.58,.73,.18,0x43332e,4);
     box(x,H+1,z-.091*s,3.13,2.47,.14,crimson,4);
     box(x,H+1.12,z-.184*s,2.92,2.23,.061,0xe3ae69,4);
     box(x,H+1.16,z-.222*s,2.83,2.15,.055,crimson,4);
     for(let k of [0,1,3.51,3.68,4.14])box(x,H+k,z-.109*s,3.6,.065,.2,k?ochre:wood,4)
   }
   for(let i=0;i<11;i++)box(-44+i*1.8,H+4.23,Z+s*7,.16,.28,5.34,wood,5);
   for(let k=0;k<3;k++)box(-25.39,H+1.1*k+.76,Z+s*6,.67,.12,4.39,wood,5)
 }
 wallAt(-45,Z,.64,2.8,1.36,3);
 for(let x of [-42.85,-27.15])box(x,H+4.51,Z,4.76,.29,8.91,stone,4,true);
 for(let x of [-30.6,-39.4]){
   for(let z of [Z-1.91,Z+1.91])col(x,H,z,4.29,.183);
   box(x,H+4.24,Z,.33,.26,8.8,wood,5)
 }
 for(let k=-4;k<=4;k++)for(let j=-4;j<=4;j++)
  slab(X+k*.91,H+.013,Z+j*.91,.908,.908,(k+2*j)%3?ivory:0xe5cb9c,4);
 mosaic(-34.9,H+.005,Z-6.87,2.34);
 // Plastered cistern with a stone curb, lifting frame and suspended rope.
 let u=-32.9,v=Z+2.27;
 pillar(u,H,v,.89,.61,.88,stone,3,20);solid(u,v,1.64,1.64);
 for(let i=0;i<22;i++){
   let q=(a,r,h)=>[u+r*cos(a*TAU/22),H+h,v+r*sin(a*TAU/22)];
   for(let [r,t,h,g] of [[.9,.9,.62,.77],[.9,.63,.77,.77],[.63,.63,.77,.61]])
    face(q(i,r,h),q(i+1,r,h),q(i+1,t,g),q(i,t,g),i%4?ivory:stone,4,1,[0,1,0])
 }
 pillar(u,H+.617,v,.63,.007,.63,0x24232a,0,20);
 for(let s of [-1,1])beam([u+s*.79,H+.65,v],[u+s*.79,H+2.26,v],.053,wood,5);
 beam([u-.91,H+2.27,v],[u+.91,H+2.27,v],.065,wood,5);
 beam([u,H+.621,v],[u,H+2.32,v],.018,ochre,5);
 for(let j=0;j<8;j++)beam([u-.26+j*.056,H+2.27,v],[u-.21+j*.056,H+2.27,v],.093,ochre,5,9);
 for(let i=0;i<5;i++)amphora(-28.5,H,Z+3.52+.93*i,.29+.065*cos(i),i%2?0xb5512e:0xd38d52);
 solid(-28.5,Z+5.39,.76,4.31);
 for(let s of [-1,1])box(-27.54+s*.81,H,Z-5.43,.32,.79,.84,stone,4,true);
 box(-27.54,H+.79,Z-5.43,2.62,.118,1.12,ivory,4,true);
 for(let i=0;i<4;i++)amphora(-28.42+i*.56,H+.91,Z-5.52,.164,0xe2d4ae);
 for(let i=0;i<3;i++){
   let x=-39.44+i*2.6;
   box(x,H,Z+7.64,2.34,.32,1.05,wood,5,true);
   box(x,H+.32,Z+7.64,2.39,.18,1.07,i%2?blue:wine,11);
   for(let j=0;j<3;j++)box(x-.86+j*.34,H+.5,Z+7.98,.41,.26,.38,ivory,6)
 }
}
function trading(){
 const x=-859,z=-152.6,y=height(x,z),hemp=0xc9914e;
 for(let i=0;i<2;i++){
  let X=x+(i-.5)*1.01;
  box(X,y-.61,z,.32,1.39,.7,stone,4,true);
  // Stone table with two conical cavities, open right through the underside.
  for(let k=0;k<24;k++){
    function q(j,r,h,square=false){
     let a=j*TAU/24,f=square?.505/max(abs(cos(a)),abs(sin(a))):r;
     return [X+f*cos(a),y+h,z+f*sin(a),.65+.35*h]
    }
    let r=i?.227:.356;
    face(q(k,r,1),q(k+1,r,1),q(k+1,1,1,true),q(k,1,1,true),white,4,1,[0,1,0]);
    face(q(k+1,r,1),q(k,r,1),q(k,.028,.792),q(k+1,.028,.792),stone,4,.74,[0,1,0]);
    face(q(k+1,1,.77,true),q(k,1,.77,true),q(k,1,1,true),q(k+1,1,1,true),ivory,4)
  }
  pillar(X,y+.788,z,.029,.007,.029,umber,0,8)
 }
 solid(x,z,2.02,1.01);
 for(let s of [-1,1]){
  for(let t of [-1,1])pillar(x+s*3.16,y-1,z+t*1.91,.087,4.33,.072,wood,5,9);
  for(let i=0;i<3;i++)amphora(x+s*2.39,height(x+s*2.39,z),z-.77+i*.85,.33,i%2?0x974426:0xcc7442);
  solid(x+s*2.39,z,.74,2.49)
 }
 for(let i=0;i<24;i++){
  function pt(k,s){let t=k/24;return [x-3.47+t*6.94,y+3.45-.42*sin(PI*t)+.08*s,z+s*2.29]}
  face(pt(i,-1),pt(i,1),pt(i+1,1),pt(i+1,-1),i%4?0x994e33:hemp,6,1,[0,-1,0])
 }
 pouringJug(x+.811,y+1,z-.247,2.806,1.12);
 for(let i=0;i<6;i++)pillar(x-.76+.253*i,y+1.003,z+.4,.075,.095,.057,i%2?0x927254:0x765c44,4,7);
 for(let i=0;i<3;i++)stall(-865+i*8,-141,-1,[ochre,blue,wine][i])
}
function district(){
 let old=seed;seed=1931;mansion();trading();seed=old;
}

;
// wares.js
'use strict';
// Turned profiles in units of the vessel radius. The last two rings return
// down the inside of the mouth. Wrap UVs once per revolution, seam at handle.
function wareWheel(x,y,z,r,rows,n,phase,tex,turns,base=null){
 let previous;
 for(let k=0;k<rows.length;k++){
  const [h,w,c,shade=1]=rows[k],ring=[];
  for(let i=0;i<=n;i++){
   const a=phase+TAU*i/n,u=x+r*w*cos(a),v=z+r*w*sin(a);
   const Y=!k&&base?base(u,v):y+r*h;
   ring.push([u,Y,v,shade,i*turns/n,h*.75])
  }
  if(k)for(let i=0;i<n;i++)face(previous[i+1],previous[i],ring[i],ring[i+1],c,tex);
  previous=ring
 }
 const [h,,c]=rows[rows.length-1];
 for(let i=0;i<n;i++)face(previous[i+1],previous[i],[x,y+r*h,z,.28,.5,.5],null,tone(c,.46),0)
}
// Sweep a continuous clay loop from the shoulder to the neck. End sections
// are buried in the wall so there are no exposed joints at the attachments.
function wareLoop(x,y,z,r,a,c,course,n){
 const ca=cos(a),sa=sin(a);
 let last;
 for(let k=0;k<course.length;k++){
  const [w,h,size]=course[k],p=course[max(0,k-1)],q=course[min(k+1,course.length-1)];
  const dx=q[0]-p[0],dy=q[1]-p[1],L=hypot(dx,dy),ring=[];
  for(let i=0;i<=n;i++){
   const f=TAU*i/n,t=size*cos(f)/L,b=size*sin(f)*1.09,d=w+dy*t;
   ring.push([x+r*(ca*d-sa*b),y+r*(h-dx*t),z+r*(sa*d+ca*b),k===0?.65:1,i/n,k*.19])
  }
  if(last)for(let i=0;i<n;i++)face(last[i],ring[i],ring[i+1],last[i+1],c,26);
  last=ring
 }
}
function richLoop(x,z){return abs(x+60)<2&&z< -331&&z> -364?10:4}
function craftedPot(x,y,z,r,c=0xc06740){
 const old=detail;
 // Awnings sit on sloping streets. Follow the paving at the foot only.
 if(r===.43&&c===0xc06740)y=height(x,z);
 const ground=abs(height(x,z)-y)<.002;
 const a=sin(23.73*x+67.23*z+49*r),b=cos(x*9.79-z*52.17);
 const neck=.496+.082*a,shoulder=.895+.067*b,phase=b*.82;
 const trim=a<-.37?0x813d29:a>.44?0xe8b778:tone(c,.78);
 detail=old===1?1:2;
 wareWheel(x,y,z,r,[
  [0,.565,c,.51],[.12,.63,tone(c,.75),.89],[.54,.9,c,.93],
  [.93+.08*b,1,c],[1.255,shoulder,c,1.03],[1.49,.66+.065*a,c],
  [1.64,neck,c,.95],[1.79,neck-.018,trim,.84],
  [1.84,neck+.091,tone(c,.77)],[1.944,neck+.082,c,1.04],
  [1.96,neck-.094,tone(c,1.14),.94],[1.54,neck-.112,tone(c,.75),.32]
 ],abs(x+60)<2&&z< -331&&z> -364?32:11,phase,26,3,ground?(u,v)=>clamp(height(u,v)-.024,y-.19,y+.08*r):null);
 if(a<.35){
  detail=1;
  const loop=[[.82,1.23,.109],[1.011,1.43,.088],[.983,1.665,.082],[.79,1.764,.079],[neck-.028,1.716,.087]];
  wareLoop(x,y,z,r,phase,c,loop,richLoop(x,z));
  if(b<.15)wareLoop(x,y,z,r,phase+PI,c,loop,richLoop(x,z))
 }
 detail=old
}
function craftedAmphora(x,y,z,r,c=0xc06740){
 const old=detail,phase=.66*sin(12.7*x-14.52*z),v=cos(37.4*z+11.2*x);
 const line=v<-.3?tone(c,.64):v>.41?tone(c,1.24):tone(c,.82);
 const ground=abs(height(x,z)-y)<.002;
 detail=2;
 wareWheel(x,y,z,r,[
  [0,.395,c,.5],[.07,.512,tone(c,.78),.84],[.167,.523,c],
  [.213,.488,tone(c,.7)],[.74,.858+.035*v,c,.96],
  [1.085,.986,c],[1.255,1,c],[1.401,.973,line],
  [1.465,.954,c],[1.659,.832,c],[1.835,.542,c],[1.936,.414,c,.96],
  [2.293,.369,c,.83],[2.366,.396,line],[2.41,.488,tone(c,.8)],
  [2.508,.49,c,1.01],[2.55,.438,tone(c,1.11)],
  [2.54,.298,tone(c,1.19),.98],[2.15,.278,tone(c,.78),.27]
 ],16,phase,26,4,ground?(u,w)=>clamp(height(u,w)-.022,y-.083,y+.05*r):null);
 const handle=[[.89,1.48,.127],[1.026,1.661,.102],[1.061,1.891,.092],[.997,2.112,.09],
               [.86,2.229,.09],[.722,2.278,.087],[.529,2.27,.09],[.35,2.232,.105]];
 for(let angle of [phase,phase+PI])wareLoop(x,y,z,r,angle,c,handle,6);
 detail=old
}
function wareMarketClose(x){return x< -825||abs(x+693)<17||x> -270}
function marketBasket(x,y,z){
 const old=detail,rich=wareMarketClose(x),phase=cos(13.21*x+z)*PI;
 const fiber=phase<0?0xd29a5e:0xc68b43;
 const fruit=[0xc14423,0xc98d29,0x81944b,0x803643,0x988342][floor((1+sin(9.61*x+13*z))*2.49)];
 detail=2;
 const n=rich?14:8;
 let rim;
 for(let [h,w,col,ao] of [[0,.343,fiber,.54],[.157,.47,fiber],[.206,.478,0xf1c886],[.204,.428,0xad7138]]){
  const row=[];
  for(let i=0;i<=n;i++){
   const a=phase+TAU*i/n;
   row.push([x+w*cos(a),y+h,z+w*sin(a),ao??1,i*4/n,h*2.2])
  }
  if(rim)for(let i=0;i<n;i++)face(rim[i+1],rim[i],row[i],row[i+1],col,27);
  rim=row
 }
 for(let i=0;i<n;i++)face(rim[i+1],rim[i],[x,y+.231,z],null,tone(fruit,.63),0,.85);
 // Fruit half embedded in the filled tray. Offset each crown and vary the sizes.
 for(let k=0;k<7;k++){
  const a=phase+k*PI/3,d=k?.267:0,u=x+d*cos(a),v=z+d*sin(a);
  const h=y+(k?.242:.286),r=.132+.013*sin(a*3+x),c=tone(fruit,1+.139*cos(a*4+x));
  const m=rich?7:5;
  function point(i,t){
   const f=a+i*TAU/m;
   return [u+r*cos(f)*(t?.68:1),h+(t?.693:0)*r,v+r*sin(f)*(t?.68:1),t?1:.95]
  }
  for(let i=0;i<m;i++){
   face(point(i,0),point(i+1,0),[u,h-r*.83,v,.52],null,c);
   if(rich)face(point(i+1,0),point(i,0),point(i,1),point(i+1,1),c);
   face(point(i+1,rich),point(i,rich),[u+.014,h+r*.91,v,1.1],null,c)
  }
  if(rich){
   const p=[u+.014,h+r*.89,v],q=[u+.014+.125*cos(a),h+r*1.17,v+.125*sin(a)];
   face(p,[u+.06*cos(a)-.03*sin(a),h+r*1.23,v+.06*sin(a)+.03*cos(a)],q,
          [u+.06*cos(a)+.036*sin(a),h+r*1.04,v+.06*sin(a)-.036*cos(a)],0x587032,0,1,[0,.98,.2])
  }
 }
 detail=old
}
function marketWares(x,y,z,s,c){
 const old=detail,rich=wareMarketClose(x);
 detail=2;
 for(let t of [-1,1]){
  const h=y+(t===s?2.651:3.242),w=z+1.6*t;
  beam([x-3.2,h,w],[x+3.2,h,w],.067,0x784a2e,5,6);
  for(let side of [-1,1])beam([x+side*2.94,h-.57,w],[x+side*2.36,h,w],.063,0x986340,5,4)
 }
 // Runner with a contrasting woven selvedge, short folds and irregular hems.
 const parts=rich?32:10,cloth=sin(x*73+z)<0?0xe4c491:tone(c,1.24);
 const stripe=cloth===0xe4c491?c:0xe9c68f;
 let prev;
 for(let i=0;i<=parts;i++){
  const f=i/parts,u=x-2.935+5.87*f,fold=sin(41.73*f+x),end=.338+.055*cos(9*f+z)+.036*fold;
  const point=(d,h,ao)=>[u,y+h,z+s*d,ao,f*9,h*2];
  const pos=[point(-.75,.849,.82),point(.805,.85,1),point(.819+.012*fold,end+.147,.93),
             point(.821+.015*fold,end+.093,.96),point(.823+.016*fold,end+.032,.96),point(.824+.019*fold,end,.86)];
  if(i)for(let j=0;j<5;j++){
   face(prev[j],prev[j+1],pos[j+1],pos[j],j===2||j===4?stripe:cloth,21,
       j?1+.096*fold:1,j?[0,.04,s]:[0,1,0])
  }
  if(rich&&i&&i%2===1){
   const p=pos[5];
   beam(p,[u+.022*fold,p[1]-.105,p[2]],.011,stripe,21,4,.019)
  }
  prev=pos
 }
 detail=old
}

;
// garden.js
'use strict';
// Grove geometry is deterministic in world coordinates. A detail layer adds
// close-up geometry without removing the crown or trunk at longer distances.
function gardenBerry(x,y,z,w,h,c){
 const q=[x,y+h,z,1.24],b=[x,y-h,z,.64];
 let p=[x+w,y,z];
 for(let i=1;i<=4;i++){
   let r=[x+cos(i*PI/2)*w,y,z+sin(i*PI/2)*w];
   face(p,q,r,null,c);face(r,b,p,null,c);p=r
 }
}
function cityTree(x,z,H=8,type=0){
 const saved=seed,lod=detail;
 seed=Math.imul(round(x*101),11939)^Math.imul(round(z*101),17627);
 const y=height(x,z)-.19,gate=abs(x+335)<15&&z>=85&&z<=115;
 const near=gate||abs(z-pilgrimZ(x))<14||abs(x+904)<32&&abs(z-roadZ)<41||z< -819&&x<25&&x> -380;
 const a0=range(0,TAU),lean=H*range(.011,.047),dx=lean*cos(a0),dz=lean*sin(a0);
 const radius=clamp(H*(type===0?.039:.036),.23,.36),bark=type===0?0x977557:0x785d45;
 solid(x,z,.69,.69,y,y+H);
 try{
  detail=0;
  // Gradually curve the bole above head height. Cylindrical UVs keep
  // the grain continuous across both the lit and shaded sides.
  const top=type===0?.731:type===1?.56:.502,N=near?12:9;
  const profile=type===0?[[0,1.43],[.056,1.13],[.17,1],[.41,.91],[.57,.88],[.666,1.01],[.715,1.38],[top,1.12]]:
    [[0,1.57],[.079,1.02],[.214,.89],[.31,.8],[top,.55]];
  function point(t,a,r){
   let k=(t/top)**2;
   return [x+dx*k+r*cos(a),y+H*t,z+dz*k+r*sin(a)]
  }
  let prev;
  for(let [t,w] of profile){
   let ring=[];
   for(let i=0;i<=N;i++){
    let a=a0+i*TAU/N,r=radius*w*(1+.045*cos(5*a+t*6)+.035*sin(3*a-t*4));
    ring.push([...point(t,a,r),t<.05?.48:t>top-.08?.78:1.04,i/N,(top-t)*H/1.28]);
    if(i&&prev)face(prev[i],prev[i-1],ring[i-1],ring[i],bark,28)
   }
   prev=ring
  }
  const X=x+dx,Z=z+dz,Y=y+top*H;
  if(type===0){
   // Old petiole bases form offset rows of projecting rhomboids.
   detail=2;
   for(let i=0;i<(near?17:8);i++){
    let t=.7-i*(near?.036:.064),r=radius*(t>.66?1.15:t>.57?.982:t<.2?1.01:.935);
    for(let j=0;j<7;j++){
     let a=a0+TAU*j/7+i*.43,base=point(t-.033,a,r*.9),p=point(t,a-.48,r*.96),q=point(t,a+.48,r*.96);
     let tip=point(t+.021,a,r*range(1.09,1.24)),c=pick([0xad8458,0x876043,0xbb9466,0x92704e]);
     base[3]=.49;tip[3]=1.17;
     face(base,p,tip,q,c,8,1,[cos(a)*.974,.21,sin(a)*.974]);
     if(i<4)face(tip,p,q,null,0x775134,8)
    }
   }
   const L=min(4.72,H*range(.422,.49)),count=gate?26:near?21:17;
   for(let k=0;k<count;k++){
    // Lower fronds sag well below the crown. At the heart, young
    // fronds rise nearly vertically and the pinnae cup upwards.
    let f=k/(count-1),a=a0+2.39996*k+range(-.076,.076),u=cos(a),v=sin(a);
    let length=L*range(.86,1.07),reach=length*(.69+.355*sin(PI*f)-.46*f*f);
    let rise=length*(-.437+1.25*f+range(-.052,.052)),arch=length*(.27-.157*f);
    let twist=range(-.14,.14)*length,off=(f-.54)*.5;
    let color=k<2?pick([0x96864b,0x9c894e,0x858147]):f>.78?pick([0x8eaa58,0xa8b562,0x769d4f]):
      pick([0x698844,0x567740,0x557748,0x7c9346,0x658550,0x497045]);
    function spine(t,s=0,down=0){
     let r=reach*t,b=twist*t*t+s;
     return [X+u*r-v*b,Y+off+rise*t+arch*4*t*(1-t)-down,Z+v*r+u*b,.71+.45*t]
    }
    detail=0;
    for(let i=0;i<5;i++){
     let t=i/5,b=t+.2,w=.049*(1-t)+.006,p=.049*(1-b)+.006;
     let c=i<1?0xb39955:tone(color,1.17);
     face(spine(t,-w),spine(t,w),spine(b,p),spine(b,-p),c,18,1,[u*.32,.94,v*.32]);
     face(spine(t,0,w),spine(t,0,-w),spine(b,0,-p),spine(b,0,p),c,18,1,[-v*.71,.69,u*.71])
    }
    let pairs=gate?21:near?17:13;
    for(let s of [-1,1]){
     let n=[.43*u-.3*s*v,.849,.43*v+.3*s*u];
     for(let j=0;j<pairs;j++){
      let t=.089+.846*(j+rand()*.4)/pairs,span=1-t;
      let size=length*range(.104,.166)*sin(PI*t)**.61;
      let advance=min(span,.15+.053*f+.027*rand()),b=advance*.5;
      let sag=size*(.81-.94*f+range(-.13,.17)),width=.217/pairs;
      let A=spine(t),B=spine(t+width*1.36),C=spine(t+b+width,s*size*.64,sag*.223-size*.125);
      let D=spine(t+b-width,s*size*.64,sag*.223-size*.125),E=spine(t+advance,s*size,sag);
      E[3]=1.18;A[3]=B[3]=.77+.21*f;
      let col=tone(color,range(.84,1.19)*(s>0?1:.907));
      detail=j%2?3:0;
      face(A,B,C,D,col,18,1,n);
      face(D,C,E,null,col,18,1,n)
     }
    }
   }
   // Curved stalks carry individual amber and russet dates in hanging strands.
   detail=2;
   for(let j=0;j<(gate?4:near?3:2);j++){
    let a=a0+j*2.4,u=cos(a),v=sin(a),len=range(.71,1.06),U=X+u*len,V=Z+v*len;
    let B=[X+.69*len*u,Y-.08,Z+.69*len*v],C=[U,Y-.51,V];
    beam([X,Y-.24,Z],B,.041,0xbd8d3d,8,4,.032);
    beam(B,C,.033,0xb88432,8,4,.019);
    let tint=pick([0xcc6c28,0xd69128,0x9e4920,0xbc6321]);
    for(let s=0;s<(near?5:3);s++){
     let f=s*2.4,dy=range(.29,.59),r=range(.088,.18),E=[U+cos(f)*r,C[1]-dy,V+sin(f)*r];
     beam(C,E,.018,0xa16c2a,8,3,.008);
     for(let i=0;i<(gate?6:near?4:3);i++){
      let t=(i+1)/(gate?6:near?4:3);
      gardenBerry(mix(U,E[0],t)+range(-.033,.033),C[1]-dy*t,mix(V,E[2],t)+range(-.032,.032),range(.036,.053),.071,tone(tint,range(.72,1.32)))
     }
    }
   }
  }else if(type===1){
   // Italian cypress. The outline is barrel-shaped with a short tip.
   // Offset whorls of upright sprays break up the silhouette.
   const R=H*range(.084,.116),low=range(.171,.226),c=pick([0x435c38,0x38573c,0x435c36,0x375539]);
   function center(t){return [x+dx*(.46+t),y+H*mix(low,1.015,t),z+dz*(.46+t)]}
   function wide(t){return R*(.13+.87*(1-t**2.84)**.72)*(.59+.41*min(1,sqrt(t*7)))}
   let last;
   for(let i=0;i<=10;i++){
    let t=i/10,[U,V,W]=center(t),ring=[];
    for(let j=0;j<9;j++){
     let a=a0+j*TAU/9+i*.274,r=wide(t)*range(.68,.89);
     ring.push([U+r*cos(a),V+range(-.027,.027)*H,W+r*sin(a),.71+.28*t])
    }
    if(last)for(let j=0;j<9;j++){
     let k=(j+1)%9;
     face(last[k],last[j],ring[j],ring[k],tone(c,range(.77,1.14)),8)
    }
    last=ring
   }
   let count=gate?178:near?125:84;
   for(let j=0;j<count;j++){
    let t=.97*(j+.5)/count,a=a0+j*2.4,r=wide(t),[U,V,W]=center(t);
    let h=min(range(.134,.239),1.13-t)*H,w=range(.39,.75)*r,lean=range(-.18,.18);
    let tint=tone(c,range(1.09,1.63)+.217*t),u=cos(a),v=sin(a);
    detail=j%3===0?0:3;
    for(let s of [-1,1]){
     function p(k,l){
      let d=r*(.72+.31*l)+k*s*.27*w,b=w*(k*.82+lean*l);
      return [U+u*d-v*b,V+h*(l-.42)+k*.09*w,W+v*d+u*b,l?1.2:.49,.5+.5*k,1-l]
     }
     face(p(-1,0),p(1,0),p(1,1),p(-1,1),tint,24,1,[u*.8,.6,v*.8])
    }
   }
  }else{
   // Broad shade trees fork below the leaf canopy.
   for(let j=0;j<9;j++){
    let f=a0+2.4*j,r=H*(j===8?.045:range(.135,.288)),u=cos(f),v=sin(f);
    let b=[x+dx*.68+u*r*.58,y+H*range(.393,.538),z+dz*.68+v*r*.58];
    let U=X+r*u,W=Z+r*v,V=y+H*(j===8?.85:range(.585,.773)),d=H*range(.139,.21);
    let c=pick([0x62833f,0x768b44,0x648241,0x4f763e,0x728948]);
    detail=0;
    beam([x+dx*.39,y+H*.31,z+dz*.39],b,.153,bark,28,5,.097);
    beam(b,[U,V,W],.098,bark,28,5,.036);
    let ring=Array.from({length:7},(_,i)=>{
      let a=f+i*TAU/7;
      return [U+d*cos(a)*range(.61,.91),V+d*range(-.19,.21),W+d*sin(a)*range(.61,.91)]
    });
    for(let k=0;k<7;k++){
     let A=ring[k],B=ring[(k+1)%7];
     face(A,[U,V+d*.76,W],B,null,c,8);
     face(B,[U,V-d*.63,W,.47],A,null,tone(c,.79),8)
    }
    for(let k=0;k<(near?21:14);k++){
     let a=k*2.4+f,p=range(-.68,.97),r=d*sqrt(1-p*p)*.79,l=range(.76,1.25)*d;
     let b=a+range(-1.02,1.02),u=cos(b),v=sin(b);
     function pt(i,j){
      let m=(j-.38)*l;
      return [U+cos(a)*r+i*v*l+.59*m*u,V+d*p+m*1.2+i*.21*l,W+sin(a)*r-i*u*l+.59*m*v,j?1.22:.59,.5+.5*i,1-j]
     }
     detail=k<7?0:3;
     face(pt(-1,0),pt(1,0),pt(1,1),pt(-1,1),tone(c,range(.87,1.37)+p*.18),24,1,[.63*cos(a),.77,.63*sin(a)])
    }
   }
  }
 }finally{seed=saved;detail=lod}
}

// Small groups of winter anemones and pale rock roses on the banks.
// All features are decorative. The foot and hoof surfaces are unchanged.
function wildGarden(){
 const old=seed,layer=detail;
 try{
  detail=1;
  // Recover a few of the established roadside olives from their original
  // trunk footprints. Their deterministic first fork supplies the graft point.
  let trees=0;
  for(let [l,b,r,t,low,high] of solids){
   if(low!==-100||high!==100||r-l<.39||r-l>1.26||b<170||t>780||abs(t-b-r+l)>.001)continue;
   let x=(l+r)*.5,z=(b+t)*.5;
   if(abs(x-roadEast(z))>roadWidth(z)+10.6)continue;
   seed=round(x*173+z*11217)|0;
   let R=(r-l)/1.88,h=R/range(.064,.102),a=range(0,6.28),y=height(x,z);
   if(h<3.28||h>6.56)continue;
   let rad=h*range(.176,.36),end=[x+cos(a)*rad,y+h*range(.57,.846),z+sin(a)*rad];
   let bend=[x+cos(a)*rad*.59,y+h*range(.33,.508),z+sin(a)*rad*.59];
   // Fluted bark along the old trunk. Follow its existing twist.
   for(let j=0;j<5;j++){
    let f=j*TAU/5+a,p;
    for(let i=0;i<=4;i++){
     let m=i*.2+.13,u=f+m*1.22,d=R*(1.68-.89*sqrt(m))*(.96+.11*sin(13*u));
     let q=[x+.61*R*sin(a)*sin(m*PI)+cos(u)*d,y-.42+(h*.373+.42)*m,z+.46*R*cos(a)*sin(m*PI)+sin(u)*d];
     if(p)beam(p,q,R*(.235-.032*i),j%2?0x73583a:0x846847,28,3,R*(.21-.033*i));
     p=q
    }
   }
   for(let k=0;k<2;k++){
    let f=a+(k?-.75:.74),u=cos(f),v=sin(f),w=h*range(.208,.338);
    let A=k?bend:end,B=[A[0]+u*.46*w,A[1]+.117*h,A[2]+v*.46*w],C=[A[0]+u*w,A[1]+range(-.071,.066)*h,A[2]+v*w];
    beam(A,B,.076,0x785838,28,4,.038);beam(B,C,.041,0x836041,28,4,.012);
    for(let i=0;i<4;i++){
     let s=i%2?1:-1,d=.24+i*.245,U=mix(B[0],C[0],d),V=mix(B[1],C[1],d),W=mix(B[2],C[2],d);
     let q=[U-.29*s*v+.15*u,V-range(.139,.39),W+.29*s*u+.15*v];
     beam([U,V,W],q,.016,0x796344,8,3,.006);
     for(let m=0;m<2;m++){
      let a=f+m*1.58,D=.42*w;
      function p(i,j){
       return [q[0]+D*(cos(a)*i-u*.64*j),q[1]+D*(j-.49+i*.16),q[2]+D*(sin(a)*i-v*.64*j),j?1.32:.79,.5+.5*i,j]
      }
      face(p(-1,0),p(1,0),p(1,1),p(-1,1),pick([0x70884f,0x8f9c65,0x9ba777,0x697a43]),24,1,[.538*u,.84,.538*v])
     }
     if(i%2)for(let j=0;j<3;j++)gardenBerry(q[0]+(j-1)*.048,q[1]-.029*abs(j-1),q[2]+.021*sin(j*4),.024,.041,pick([0x464129,0x737530,0x4d4034]))
    }
   }
   if(++trees===27)break
  }
  seed=48629;
  buildStyle=4;
  // Each colony follows the terrain rather than a shared horizontal plane.
  for(let n=0;n<76;n++){
   let z=range(146,788),s=n%2?1:-1,x=roadEast(z)+s*(roadWidth(z)+range(.48,2.4));
   if(abs(z-333)<4.6)continue;
   let col=pick([0xe45137,0xe04a32,0xc53427,0xf8dab7,0xf6e3ca,0xe6b13b,0x9472ad]);
   for(let j=0;j<7;j++){
    let a=j*2.4+z,r=range(.12,1.31),X=x+cos(a)*r,Z=z+sin(a)*r;
    if(abs(X-roadEast(Z))<roadWidth(Z)+.07||inChannel(X,Z))continue;
    let Y=height(X,Z)-.038,h=range(.259,.54),u=cos(a),v=sin(a);
    let P=[X,Y,Z,.48],Q=[X+.14*u*h,Y+h,Z+.14*v*h],w=h*range(.116,.177);
    let green=pick([0x678039,0x80913e,0x526632,0x768647]);
    beam(P,Q,.008,green,0,3,.005);
    for(let i=0;i<6;i++){
     let f=a+i*2.4,c=cos(f),d=sin(f),l=range(.22,.66)*h,k=l*.19;
     let tip=[X+c*l,Y+range(.18,.89)*l,Z+d*l,1.15];
     let leaf=s=>[X+c*l*.51+s*d*k,Y+.65*l,Z+d*l*.51-s*c*k,.92];
     face(P,leaf(-1),tip,leaf(1),green,18,1,[.31*c,.89,.31*d])
    }
    // Shallow tilted cups with a dark or saffron centre.
    let tint=tone(col,range(.9,1.14)),eye=col===0xf6e3ca||col===0xf8dab7?0xecac29:0x482a25;
    for(let m=0;m<6;m++){
     let f=a+m*TAU/6;
     function petal(d,rise,offset){
      let c=cos(f+offset),s=sin(f+offset);
      return [Q[0]+d*c*w,Q[1]+w*(rise+.54*d*(u*c+v*s)),Q[2]+d*s*w,1+.27*d]
     }
     face(Q,petal(.88,.39,-.59),petal(1.09,.69,0),petal(.88,.39,.59),tint,0,1,[-u*.37,.923,-v*.37]);
     face(petal(.36,.245,-PI/6),petal(.36,.245,PI/6),petal(0,.39,0),null,eye,0,1,[0,1,0])
    }
   }
  }
 }finally{seed=old;detail=layer;buildStyle=0}
}
// Cultivated plots beside the eastern path. Shared perennial wood with separate
// spring leaves, ripe clusters and bare wet-season branches.
function vineRows(){
 const random=seed,lod=detail,style=buildStyle;
 seed=1949;detail=2;
 for(let i=0;i<32;i++){
  let z=507+(i%16)*2.63,x=roadEast(z)+roadWidth(z)+1.51+floor(i/16)*2.83,y=height(x,z);
  let p=[x,y-.12,z],q=[x+.056,y+.48,z-.15],r=[x-.084,y+.79,z+.2];
  beam(p,q,.076,0x59402b,5,7,.054);beam(q,r,.062,0x866146,5,7,.041);
  for(let s of [-1,1]){
   let top=[x+.193*s,y+.94,z+.81*s];beam(r,top,.034,0x67432d,5,6,.013);
   for(let season of [4,5]){
    buildStyle=season;
    for(let j=0;j<8;j++){
     let a=j*.122,u=x+.193*s*a,v=z+mix(.2,.81*s,a),h=y+.79+.15*a,dir=j%2?1:-1;
     let tip=[u+.22*dir,h+.18+.08*sin(i+j),v+range(-.12,.12)];
     beam([u,h,v],tip,.008,0x72733a,18,3,.005);
     let green=season===4?0x829842:0x657530;
     const point=n=>{
      let angle=n*TAU/10,offset=n%2?.071:.134;
      return [tip[0]+offset*cos(angle),tip[1]-.072*abs(sin(angle))+.035*cos(angle),tip[2]+offset*sin(angle),.78+.24*sin(angle)]
     };
     for(let n=0;n<10;n++)face(tip,point(n+1),point(n),null,green,18,1,[.19,.95,.19]);
     if(season===5&&j%4===0){
      for(let k=0;k<17;k++){
       let rad=.062*(1-k/22);
       gardenBerry(u+cos(k*2.4)*rad,h-.056-.011*k,v+sin(k*2.4)*rad,.028,.035,(i+j)%3?0x624259:0xa7a149)
      }
     }
    }
    buildStyle=style
   }
  }
 }
 seed=random;detail=lod;buildStyle=style
}

// Small, deterministic patches move through a bounded cache. Only the
// visible foreground needs individual curled blades and flower heads.
const pastureCache=new Map();
function meadow(cam,t){
 if(window.__wild)return; // wild.js grows the grass now, without sending it again every frame
 if(cam.z<340&&pastureCache.size)pastureCache.clear();
 if(cam.z<379||cam.z>1565||abs(cam.x-roadEast(cam.z))>125)return;
 const spare=portable||economy(),radius=spare?3:4,side=3;
 const col=floor(cam.x/side),row=floor(cam.z/side);
 const old=seed;
 function patch(i,j){
   const key=i*3072+j,hit=pastureCache.get(key);
   if(hit&&hit.season===weather&&hit.spare===spare){hit.seen=t;return hit.data}
   const k=dynamic.used,summer=weather==='summer';
   seed=Math.imul(i+325,73856093)^Math.imul(j+77,19349663);
   const palette=summer?[0xb39554,0xc8ac6b,0xc4b462,0x9c914e]:[0x7d933e,0x9aab48,0x6b8131,0x869d41,0x6e8737,0x637834];
   for(let m=0;m<(spare?29:46);m++){
     let x=(i+rand())*side,z=(j+rand())*side,d=abs(x-roadEast(z))-roadWidth(z);
     if(d<-.17||d>93||z>1480&&d>3||d<.15&&rand()<.82)continue;
     let lush=.67+.21*cos(x*2.8+z*.9)+.21*sin(z*1.72-x*.85);
     if(lush<.44&&rand()<.76)continue;
     let y=height(x,z)-.028,h=range(.18,.49)*lush*(summer?.78:1)*smooth(-.45,.63,d);
     let c=pick(palette),f=rand()*TAU;
     for(let k=0;k<(spare?4:6);k++){
       let a=f+2.395*k,u=cos(a),v=sin(a),w=range(.014,.035),r=h*range(.55,1.24),l=r*range(.21,.94);
       let b=x+.04*u,e=z+.04*v;
       const n=[.49*u,.862,.49*v];
       let L=[b-v*w,y,e+u*w,.36,0,1],R=[b+v*w,y,e-u*w,.37,1,1];
       let P=[b+u*l,y+r,e+v*l,1.51,.4,0];
       if(k<2){
         let A=[b+u*l*.3-v*w*.74,y+r*.61,e+v*l*.3+u*w*.74,1,.1,.38];
         let B=[b+u*l*.3+v*w*.74,y+r*.61,e+v*l*.3-u*w*.74,1,.9,.38];
         face(L,R,B,A,c,18,1,n);face(A,B,P,null,c,18,1,n)
       }else face(L,R,P,null,c,18,1,n)
     }
     if(!summer&&rand()<.081){
       let H=y+h+.089,T=[x+.026,H,z],c=pick([0xf9e8b8,0xd44531,0xffbe2f,0x8373bc]);
       face([x-.008,y,z],[x+.008,y,z],T,null,0x586625,18);
       for(let k=0;k<5;k++){
         let a=k*TAU/5+f;
         const tip=(b,l)=>[T[0]+cos(b)*l,H+.024+sin(b)*.013,z+sin(b)*l];
         face(T,tip(a-.6,.038),tip(a,.051),tip(a+.6,.038),c,18,1,[0,1,0])
       }
     }
   }
   const data=dynamic.v.slice(k,dynamic.used);dynamic.used=k;
   pastureCache.set(key,{data,season:weather,spare,seen:t});return data
 }
 for(let i=col-radius;i<=col+radius;i++)for(let j=row-radius;j<=row+radius;j++){
   let x=(i+.5)*side-cam.x,z=(j+.5)*side-cam.z,a=x*cam.si-z*cam.co;
   if(a< -2.3||abs(x*cam.co+z*cam.si)>max(0,a+2.4)*cam.fw+2.47||x*x+z*z>(radius*side)**2)continue;
   const data=patch(i,j),n=dynamic.used+data.length;
   if(n>dynamic.v.length){let temp=new Float32Array(max(n,dynamic.v.length*2));temp.set(dynamic.v);dynamic.v=temp}
   dynamic.v.set(data,dynamic.used);dynamic.used=n
 }
 if(pastureCache.size>(spare?34:60))for(let [key,entry]of pastureCache)if(entry.seen!==t)pastureCache.delete(key);
 seed=old
}

;
// valley.js
'use strict';
// Old olive wood winds around a hollow centre. Keep the original tree's
// footprint, first fork and world-seed advance so the garden can graft to it.
function heritageOlive(x,z,h){
 const saved=seed,lod=detail;
 seed=round(x*173+z*11217)|0;
 const y=height(x,z),r=h*range(.064,.102),a=range(0,6.28),near=abs(x-roadEast(z))<36;
 const first=[h*range(.176,.36),h*range(.57,.846),h*range(.33,.508)];
 solid(x,z,r*1.88,r*1.88);
 try{
  const bark=pick([0x796244,0x806b53,0x72614b,0x80654b]),n=near?15:9;
  const leaf=pick([0x74845d,0x708360,0x758855,0x637851,0x6e8054,0x798856]);
  const start=[x,y+.298*h,z],lines=near?7:4;
  // Folds in the trunk split at the base into broad, shallow buttress roots.
  // The troughs in the grain have darker occlusion than the ridges.
  function wood(i,t){
   let f=TAU*i/n,g=f+.98*t;
   let groove=cos(6*f+t*1.57+a)*.176+cos(3*f+a)*.134;
   let R=r*(1.73-.876*sqrt(t))*(.98+groove);
   let l=.62*r*sin(a)*sin(PI*t),m=.47*r*cos(a)*sin(PI*t);
   return [x+l+R*cos(g),y-.39+(h*.366+.39)*t+.31*r*sin(a+3*f)*t**3,z+m+R*sin(g),
      (.98+.72*groove)*(.52+.48*min(1,t*3)),i/n*1.8,t*h*.323]
  }
  detail=0;
  let prev;
  for(let j=0;j<=lines;j++){
   let ring=[];
   for(let i=0;i<=n;i++){
    ring.push(wood(i,j/lines));
    if(i&&prev)face(prev[i],prev[i-1],ring[i-1],ring[i],bark,28)
   }
   prev=ring
  }
  if(near){
   detail=2;
   for(let j=0;j<n;j++){
    let edge=P=>[mix(x,P[0],.54),P[1]-.031,mix(z,P[2],.54),.78];
    let A=prev[j],B=prev[j+1],C=edge(A),D=edge(B);
    face(A,C,D,B,0x957a59,28,1,[0,1,0]);
    face(C,D,[x,y+.22*h,z,.16],null,0x36281f,28)
   }
   for(let j=0;j<7;j++){
    let f=a+2.4*j,u=cos(f),v=sin(f),R=r*range(2.21,3.67),w=.37*r;
    let P=wood(round((f-.46)*n/TAU),.45);
    let M=[x+1.47*r*u,y+.23*r,z+1.47*r*v];
    let U=x+u*R-.37*v*r,W=z+v*R+.37*u*r;
    M[1]=max(M[1],height(M[0],M[2])+.055);
    beam(P,M,w,bark,28,4,w*.82);
    beam(M,[U,height(U,W)-.046,W],w*.83,bark,28,4,.033)
   }
  }
  // Low forks, old cut limbs, and younger ascending shoots.
  for(let j=0;j<(near?7:5);j++){
   let f=a+2.4*j,u=cos(f),v=sin(f);
   let [R,H,K]=j?[h*range(.213,.414),h*range(.558,.84),h*range(.297,.503)]:first;
   if(j===4){R*=.43;H=.896*h}
   let E=[x+u*R*.59,y+K,z+v*R*.59],Q=[x+u*R,y+H,z+v*R];
   let k=r*range(.45,.665),c=tone(bark,range(.79,1.17));
   detail=0;
   beam(start,E,k,c,28,near?6:4,k*.71);
   if(near){
    let bow=range(-.49,.49)*R;
    let bend=[mix(E[0],Q[0],.45)-v*bow,y+mix(K,H,.58),mix(E[2],Q[2],.45)+u*bow];
    beam(E,bend,k*.76,bark,28,6,k*.53);
    beam(bend,Q,k*.55,c,28,5,k*.2);
    detail=2;
    let spur=[bend[0]+u*.095*h,bend[1]+h*.132,bend[2]+v*.095*h];
    beam(bend,spur,k*.36,c,28,4,k*.104);
    if(j%3===0){
     let stump=[E[0]+v*r*.97,E[1]+k*1.19,E[2]-u*r*.97];
     beam(E,stump,k*.59,c,28,6,k*.424);
     beam(stump,[stump[0]+.017*v,stump[1]+.021,stump[2]-.017*u],k*.425,0xc19a67,8,6,.004)
    }
   }else beam(E,Q,k*.71,c,28,4,k*.21);
   // A small irregular shadow core. Most of the silhouette is overlapping
   // leafy sprays rather than a continuous faceted surface.
   let d=h*range(.165,.204),col=tone(leaf,range(.83,1.19)),[X,Y,Z]=Q;
   detail=0;
   let ring=[];
   for(let m=0;m<6;m++){
    let g=f+m*TAU/6,l=range(.47,.74)*d;
    ring.push([X+cos(g)*l,Y+range(-.17,.16)*d,Z+sin(g)*l,.79])
   }
   for(let i=0;i<6;i++){
    let p=ring[i],q=ring[(i+1)%6];
    face(p,[X,Y+d*.55,Z],q,null,col,8);
    face(q,[X,Y-d*.54,Z,.49],p,null,tone(col,.75),8)
   }
   for(let i=0;i<(near?19:10);i++){
    let g=f+i*2.4,U=cos(g),V=sin(g),alt=range(-.42,.72);
    let w=d*range(.61,1.015)*sqrt(1-alt*alt),mx=X+U*w,my=Y+d*alt,mz=Z+V*w;
    let tilt=range(-.81,.81),dir=g+tilt,dx=cos(dir),dz=sin(dir);
    let span=range(.68,1.11)*d,depth=range(.879,1.32)*d,fold=range(.045,.3);
    if(near&&i<8){
     detail=2;
     beam([X,Y-.16*d,Z],[mx,my,mz],.035,c,28,3,.012)
    }
    detail=i<9?0:3;
    function tuft(s,t){
     let l=(t-.427)*depth;
     return [mx-s*dz*span+dx*l*.58,my+l+s*d*.27-abs(s)*fold*d,mz+s*dx*span+dz*l*.58,
             .77+.45*t+.09*alt,.5+.5*s,1-t]
    }
    let shade=tone(col,range(.91,1.25)+.18*alt);
    if(near&&i<10){
     for(let s of [-1,1]){
      face(tuft(0,0),tuft(s,0),tuft(s,1),tuft(0,1),shade,24,1,[.56*U-.33*s*V,.76,.56*V+.33*s*U])
     }
    }else face(tuft(-1,0),tuft(1,0),tuft(1,1),tuft(-1,1),shade,24,1,[.55*U,.83,.55*V])
    if(near&&i<2){
     detail=1;
     let tip=[mx+.41*d*U,my-.46*d,mz+.41*d*V];
     beam([mx,my,mz],tip,.016,bark,28,3,.004);
     for(let l=0;l<11;l++){
      let t=.1+l*.089,G=g+l*2.4,du=cos(G),dv=sin(G),w=range(.094,.164);
      let p=[mix(mx,tip[0],t),mix(my,tip[1],t),mix(mz,tip[2],t)];
      function blade(q,b){return [p[0]+du*w*q+b*dv,p[1]+w*q*(.87-t),p[2]+dv*w*q-b*du]}
      face(p,blade(.46,.021),blade(1,0),blade(.46,-.021),l%3?0x80925e:0xb2b99a,18,1,[du*.5,.86,dv*.5])
     }
    }
   }
  }
 }finally{
  detail=lod;seed=saved;
  for(let k=0;k<190;k++)rand()
 }
}

// Broken shoulders, perennial scrub and reed beds. All heights are taken
// from the same triangulated surface the walkers and horses use.
function valleyLife(){
 const old=seed,lod=detail;
 seed=551642;
 const onPath=(x,z)=>abs(x-roadEast(z))<roadWidth(z);
 function stonelet(x,z,w,rounder=false){
  let wetBank=abs(z-333)<3.45,under=abs(z-333)<2.83;
  let y=height(x,z)+(onPath(x,z)?.028:0),rise=range(.31,.82)*w;
  let col=wetBank?pick([0x8a795f,0x80745e,0x79664d,0x6d6754,0x9b9076]):
    pick([0xd3bd97,0xb59872,0xdbc6a3,0x937e62,0xbaa077,0xdec698]);
  let f=range(0,TAU),dx=cos(f),dz=sin(f),L=range(.44,.91),n=rounder?7:5;
  let peak=[x+.12*dx*w,y+rise,z+.12*dz*w,1.13],ring=[],rim=[];
  for(let i=0;i<n;i++){
   let q=i*TAU/n,s=cos(q)*range(.84,1.13),t=sin(q)*L;
   let u=w*(s*dx-t*dz),v=w*(s*dz+t*dx);
   ring.push([x+u,min(y,height(x+u,z+v))-.14*w,z+v,.49]);
   if(rounder)rim.push([x+.68*u,y+rise*range(.56,.92),z+.68*v,under?.79:.98])
  }
  for(let i=0;i<n;i++){
   let j=(i+1)%n;
   if(rounder){
    face(ring[j],ring[i],rim[i],rim[j],col,8);
    face(rim[j],rim[i],peak,null,col,8)
   }else face(ring[j],ring[i],peak,null,col,8)
  }
 }
 function tuft(x,z,h,w,color,count,mat=25){
  let phase=x*3.1+z;
  for(let j=0;j<count;j++){
   let a=phase+j*2.39996,u=cos(a),v=sin(a),d=range(.74,1.16)*w;
   function p(i,k){
    let X=x+u*i*d-v*k*h*.25,Z=z+v*i*d+u*k*h*.25;
    return [X,height(X,Z)-.046+h*k,Z,k?1.21:.44,.5+.5*i,1-k]
   }
   face(p(-1,0),p(1,0),p(1,1),p(-1,1),tone(color,range(.84,1.17)),mat,1,[v*.45,.89,-u*.45])
  }
 }
 function rush(x,z,h,tall){
  let y=height(x,z)-.04,a=range(0,TAU),u=cos(a),v=sin(a),lean=range(.049,.23)*h;
  let col=tall?pick([0x748243,0x93a256,0x637434]):pick([0xb19753,0xb6a05e,0xbfa86a]);
  let width=tall?.011:.005;
  function stem(t,s=0){return [x+u*lean*t*t+v*s,y+h*t,z+v*lean*t*t-u*s,.53+.67*t]}
  let n=[u*.56,.83,v*.56];
  for(let j=0;j<2;j++){
   let t=j*.5;
   face(stem(t,-width),stem(t,width),stem(t+.5,width),stem(t+.5,-width),col,18,1,n)
  }
  if(tall){
   for(let j=0;j<4;j++){
    let t=.23+.14*j,f=a+j*2.54,d=cos(f),m=sin(f),R=range(.16,.32)*h;
    let A=stem(t),B=[A[0]+d*R*.48,A[1]+.41*R,A[2]+m*R*.48];
    let C=[A[0]+d*R,A[1]+.097*R,A[2]+m*R,1.19];
    let w=.061*R;
    face(A,[B[0]-m*w,B[1],B[2]+d*w],C,[B[0]+m*w,B[1],B[2]-d*w],col,18,1,n)
   }
  }
  // Nodding, branched seed heads on the rushes and wild cereal grasses.
  let spike=tall?.054:.029,c=tall?0xa88355:0xd7be77;
  for(let j=0;j<(tall?3:2);j++){
   let t=.865+j*.054,s=j%2?1:-1;
   let A=stem(t),B=stem(t+.072,s*spike),C=stem(t+.121,s*spike*1.29);
   face(A,[B[0]+spike*.34,B[1],B[2]-spike*.26],C,[B[0]-spike*.34,B[1],B[2]+spike*.26],c,18,1,n)
  }
 }
 try{
  // Bleached scree cuts across the clean road edge in short fans.
  detail=2;
  for(let i=0;i<535;i++){
   let z=range(143,813),s=i%2?1:-1,x=roadEast(z)+s*(roadWidth(z)+range(-.39,.55));
   if(abs(z-333)<4.43)continue;
   let tangent=atan2(2,roadEast(z+1)-roadEast(z-1)),u=cos(tangent),v=sin(tangent);
   let R=range(.26,1.17),c=pick([0xc6a476,0xd0ae82,0xb69970,0xcdac7b]);
   function patch(r,k){
    let X=x+u*r+v*k,Z=z+v*r-u*k;
    return [X,height(X,Z)+.037,Z,.94]
   }
   for(let j=0;j<3;j++){
    let t=range(-1,1)*R,w=range(.071,.227),d=range(.19,.58);
    face(patch(t-d,0),patch(t,-w),patch(t+d,w*.38),patch(t*.94,w),c,8,1,[0,1,0])
   }
   for(let j=0;j<5;j++){
    let t=range(-1,1)*R,q=range(-.42,.57);
    stonelet(x+u*t+v*q,z+v*t-u*q,range(.039,.158))
   }
   if(i%2===0)tuft(x,z,range(.106,.323),range(.23,.53),pick([0xc5ae73,0x9c9a5c,0x89874c]),3)
  }
  // Irregular patches of evergreen scrub and windblown, dry grass seed.
  for(let i=0;i<418;i++){
   let z=range(142,807),s=i%2?1:-1,x=roadEast(z)+s*(roadWidth(z)+.49+rand()**1.6*12);
   if(abs(z-333)<5||z>348&&z<389&&x< -80)continue;
   let h=range(.37,1.09),color=pick([0x7e874c,0x7c854e,0x70834c,0x667441,0x9b9c66]);
   detail=3;
   for(let j=0;j<6;j++){
    let f=i+j*2.4,r=range(.12,.74)*h,U=x+r*cos(f),W=z+r*sin(f);
    if(onPath(U,W))continue;
    tuft(U,W,range(.57,1.07)*h,h*.56,color,3,24)
   }
   detail=2;
   if(i%3===0)stonelet(x,z,range(.21,.61),true);
   if(i%2===0){
    for(let j=0;j<8;j++){
     let f=i+j*2.4,U=x+.82*h*cos(f),W=z+.82*h*sin(f);
     if(!onPath(U,W))rush(U,W,h*range(.72,1.21),false)
    }
   }
  }
  // Distinct masses of reeds leave the ford open. Pebble bars extend
  // into the stream and collect in the lee of larger rounded cobbles.
  for(let i=0;i<98;i++){
   let x=range(-178,88),s=i%2?1:-1,z=333+s*range(2.18,3.88);
   if(abs(x-roadEast(z))<roadWidth(z)+1.13)continue;
   detail=2;
   for(let j=0;j<6;j++)stonelet(x+range(-1.61,1.61),z+range(-.69,.69),range(.18,.62),true);
   for(let j=0;j<5;j++)stonelet(x+range(-1.49,1.49),z+s*range(.18,1.04),range(.071,.23));
   detail=3;
   let h=range(1.13,2.32);
   for(let j=0;j<7;j++){
    let U=x+range(-1.2,1.2),W=z+range(-.36,.36);
    rush(U,W,h*range(.62,1.13),true);
    if(j%2)tuft(U,W,h*.61,h*.37,0x728345,3)
   }
  }
  // Low gravel bars interrupt the waterline, including both approaches
  // to the ford. Their partially submerged tops catch the evening light.
  detail=3;
  for(let i=0;i<42;i++){
   let x=i<4?[-37,-31,-54,-61][i]:range(-198,173),s=i%2?1:-1;
   if(abs(x-roadEast(333))<5.7)continue;
   for(let j=0;j<7;j++){
    let z=333+s*(1.77+abs(j-3)*.29+range(-.19,.19));
    let U=x+(j-3)*.54+range(-.17,.17);
    if(abs(U-roadEast(z))>roadWidth(z)+1.01)stonelet(U,z,range(.592,1.09),true)
   }
  }
  // Willow scrub close to the water with bowing stems and trailing sprays.
  for(let i=0;i<47;i++){
   let x=range(-162,74),z=333+(i%2?1:-1)*range(3.39,5.18);
   if(abs(x-roadEast(z))<roadWidth(z)+3.47)continue;
   let H=range(1.35,3.22),Y=height(x,z)-.11;
   detail=3;
   for(let j=0;j<6;j++){
    let f=i+j*2.4,u=cos(f),v=sin(f),h=H*range(.64,1.13),r=H*range(.19,.63);
    let A=[x+.23*r*u,Y+h*.64,z+.23*r*v],B=[x+r*u,Y+h,z+r*v];
    beam([x,Y,z],A,.066,0x765f47,28,4,.034);beam(A,B,.035,0x846945,28,3,.012);
    for(let k=0;k<6;k++){
     let l=range(.22,.52)*h,off=range(-.34,.34)*h;
     function p(i,t){
      let a=(1-t)*l*.54+off*.5,b=off+i*h*.246;
      return [B[0]+u*a-v*b,B[1]+(t-.69)*l*1.64,B[2]+v*a+u*b,.81+.34*t,.5+.5*i,1-t]
     }
     face(p(-1,0),p(1,0),p(1,1),p(-1,1),pick([0x637f42,0x728f4b,0x8c9b56,0x779046]),24,1,[u*.62,.78,v*.62])
    }
   }
  }
 }finally{seed=old;detail=lod}
}

// Call inside the opaque actor pass. Position and tangent use the same
// flight curve. Swept wing tips lag the wrists when a swift starts a beat.
function valleyWildlife(t,cam){
 if(!dynamic||cam.z<80||cam.z>895||!solar||solar.alt<-.7)return;
 const low=economy();
 for(let j=0;j<10;j++){
  let ford=j===3,Z=ford?333:160+j*67.2;
  if(abs(cam.z-Z)>104)continue;
  let X=roadEast(Z),Y=height(X,Z);
  if(abs(cam.x-X)>129)continue;
  for(let i=0;i<(low?3:5);i++){
   let p=TAU*.618*i+2.31*j,w=.37+.047*sin(p),a=t*w+p;
   let L=ford?23:18+4*cos(p),D=ford?1.92:10+2.27*sin(p);
   let x=X+L*cos(a)+4.1*cos(a*2+p),z=Z+D*sin(a)+.22*D*sin(2*a-p);
   let amp=ford?.74:2.27,y=Y+(ford?2.61+.22*i:11+.78*i)+amp*sin(2*a+.6*p);
   if(hypot(cam.x-x,cam.z-z)>(low?59:92))continue;
   let vx=-L*sin(a)-8.2*sin(2*a+p),vz=D*cos(a)+.44*D*cos(2*a-p);
   let speed=hypot(vx,vz)||1,u=vx/speed,v=vz/speed;
   let bank=.22+.39*cos(a)**2,pitch=clamp(2*amp*cos(2*a+.6*p)/speed,-.48,.48);
   let scale=1.08+.12*sin(p),beat=sin(2.86*a+p),phase=t*42.67+9*p;
   let strength=smooth(-.42,.48,beat),wing=.095*strength*sin(phase)+.022;
   let tip=.147*strength*sin(phase-.72)+.031;
   function pt(f,r,b){
    let h=r*sin(bank)+b*cos(bank)+pitch*f,d=r*cos(bank)-b*sin(bank);
    return [x+scale*(f*u-d*v),y+scale*h,z+scale*(f*v+d*u)]
   }
   let body=0x373238,N=pt(.105,0,0),T=pt(-.068,0,0),chest=pt(.03,0,-.027),back=pt(.031,0,.025);
   for(let s of [-1,1]){
    let P=pt(.029,s*.027,0),A=pt(.076,s*.112,wing*.53),B=pt(-.014,s*.13,wing*.54);
    let C=pt(.012,.186*s,tip*.8),E=pt(-.063,.238*s,tip);
    face(N,back,T,P,body);
    face(N,P,T,chest,0x74635b);
    face(P,A,B,T,0x38353b);
    face(A,C,E,B,0x292931);
    face(T,pt(-.112,.052*s,-.007),pt(-.036,.021*s,0),null,body)
   }
  }
 }
 // Small pairs of pale butterflies settle and rise over the verge.
 if(low||solar.alt<5)return;
 let sector=floor((cam.z-143)/8.4);
 for(let j=max(0,sector-2);j<=min(78,sector+2);j++){
  let z=143+j*8.4,s=j%2?1:-1,x=roadEast(z)+s*(roadWidth(z)+1.38);
  if(abs(z-333)<5||hypot(x-cam.x,z-cam.z)>13)continue;
  for(let i=0;i<2;i++){
   let a=t*1.61+j*7.2+i*2.49,U=x+.83*sin(a)+.37*sin(a*2.6),W=z+.64*cos(a);
   let V=height(U,W)+.82+.27*sin(2.47*a)+.25*sin(.5*a),q=t*55+3.5*j+i;
   let w=.035*(.61+.38*cos(q)),b=.033*sin(q),color=j%3===0?0xf0b845:0xffedc4;
   for(let d of [-1,1]){
    face([U,V,W-.011],[U+d*w,V+b,W-.018],[U+d*w*.8,V+b,W+.019],[U,V,W+.01],color,0,1,[0,1,0])
   }
  }
 }
}

;
// quarterNorth.js
'use strict';
// Bethesda, a reconstruction informed by S. Gibson, The Excavations at the
// Bethesda Pool in Jerusalem (2011), pp. 23-28. The two basins and 6.5 m
// divider retain the reported dimensions. Street grades, water levels,
// portico elevations and the neighbouring house are interpretive.
const bethesdaTreads=Array.from({length:27},(_,i)=>42+.404*i+.96*floor(i/5));
function northHeight(x,z){
 if(z< -47)return x>282?0:(x-214)*.25;
 if(z<15)return x>282?0:(15-z)*(x-214)/248;
 if(z>125)return min(17,(x-214)*.25)*(z-125)/35;
 if(x>222&&x<269&&z>=42&&z<94){
   let n=0;while(n<26&&z>=bethesdaTreads[n])n++;
   return -.165*n
 }
 return 0
}
// Preserve the draws of the original procedural houses so a change to the
// north quarter has no effect on distant streets, shops or crowds.
function northSkipLot(){
 function consume(n){for(let i=0;i<n;i++)rand()}
 if(rand()<.046){consume(rand()<.5?45:21);return}
 let n=rand()<.7?2:1;
 for(let j=0;j<n;j++){
   consume(n===2?4:3);
   if(rand()<.14){consume(2);if(rand()<.55)rand();if(rand()<.4)rand()}
   else consume(5)
 }
}
function northDistrict(){
 const old=seed,prev=detail;
 seed=621935;detail=0;
 const pale=0xf1d9b0,warm=0xd2b28a,dark=0x65452e,red=0x934231;
 function floorPatch(x,X,z,Z,c=0xe2c79f){
   slab((x+X)/2,-.012,(z+Z)/2,X-x,Z-z,c,1)
 }
 // Replace the ramp behind the north gate. Its two edges meet the existing
 // Antonia terrace to the west and the Kidron hillside to the east.
 function slope(a,b,z,Z,n,m){
   let p=(i,j)=>{
     const x=mix(a,b,i/n),w=mix(z,Z,j/m);
     return [x,northHeight(x,w)-.012,w]
   };
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)
     face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),stone,1)
 }
 slope(214,282,-155,-47,1,1);slope(214,282,-47,15,17,16);
 floorPatch(282,340,-129.5,15);
 slope(214,282,125,160,17,10);slope(282,340,125,160,2,10);
 for(let i=0;i<16;i++){
   let a=-47+i*3.875,b=a+3.875;
   const top=z=>[282,northHeight(282,z),z];
   face([282,-.04,b],[282,-.04,a],top(a),top(b),stone,3);
   let h=top(a)[1];
   if(i<15)box(281.78,h-1.16,(a+b)/2,.43,1.74,b-a,stone,3,true)
 }
 floorPatch(214,340,15,42);floorPatch(214,340,95,125);
 floorPatch(214,222,42,95);floorPatch(222,269,94,95);
 floorPatch(269,275.5,42,95);floorPatch(315.5,340,42,95);
 function walk(x,X,z,Z){
   let n=ceil((X-x)/2.26),m=ceil((Z-z)/1.19);
   for(let j=0;j<m;j++){
     let a=x;
     for(let i=0;i<n+(j%2);i++){
       let b=min(X,x+(i+1-.5*(j%2))*(X-x)/n);
       slab((a+b)/2,.008,z+(j+.5)*(Z-z)/m,b-a-.011,(Z-z)/m-.011,tone(pale,range(.882,1.027)),4);
       a=b
     }
   }
 }
 walk(206.5,216.5,36,42);walk(207,214,42,101);
 walk(216.5,321,36,42);walk(216.5,321,95,101);
 walk(216.5,222,42,95);walk(269,275.5,42,95);walk(315.5,321,42,95);walk(222,269,94,95);
 // Plastered stone sides with a mineral tide line and a darker wet course.
 function revet(x,z,X,Z,level){
   let n=ceil(hypot(X-x,Z-z)/2.64);
   for(let i=0;i<n;i++){
     function P(j,b){return [mix(x,X,j/n),b,mix(z,Z,j/n)]}
     for(let [a,b,c,t] of [[level-.59,level+.21,0x7a8068,4],[level+.21,level+.46,0xafaa87,4],[level+.46,-.87,0xcebf9f,4],[-.87,-.15,stone,3],[-.15,0,ivory,4]])
       face(P(i,a),P(i+1,a),P(i+1,b),P(i,b),tone(c,range(.947,1.018)),t);
     for(let k=0;k<2;k++){
       let a=range(i,i+.87),b=a+range(.009,.12),t=range(.046,.24);
       const q=(j,h)=>{let p=P(j,h);p[0]-=.009*Math.sign(Z-z);p[2]+=.009*Math.sign(X-x);return p};
       face(q(a,level+.17),q(b,level+.17),q(a,level+.23+t),null,0x99987d,4)
     }
   }
 }
 const end=bethesdaTreads[26],low=-4.382,high=-2.531;
 revet(222,94,222,42,low);revet(269,42,269,94,low);revet(269,94,222,94,low);
 revet(275.5,95,275.5,42,high);revet(315.5,42,315.5,95,high);
 revet(275.5,42,315.5,42,high);revet(315.5,95,275.5,95,high);
 // The western flight uses broad intermittent landings. Shared tread edges
 // keep feet on the same stones as the rendered mesh at every step.
 for(let i=0;i<26;i++){
   let a=bethesdaTreads[i],b=bethesdaTreads[i+1],y=-.165*(i+1),n=22;
   for(let j=0;j<n;j++){
     let left=k=>222+47*k/n+(k===0||k===n?0:.263*sin(k*5.21+i*31.6));
     let l=left(j),r=left(j+1),c=tone(i>=24?0xc4b48e:pale,range(.875,1.041));
     slab((l+r)/2,y,(a+b)/2,r-l,b-a,c,4);
     face([l,y-.165,b,.66],[r,y-.165,b,.66],[r,y-.021,b],[l,y-.021,b],tone(c,.92),4);
     face([l,y-.021,b],[r,y-.021,b],[r,y,b-.015],[l,y,b-.015],tone(c,1.06),4)
   }
 }
 face([222,-.165,42],[269,-.165,42],[269,0,42],[222,0,42],ivory,4);
 water(245.5,low,(end+94)/2,47,94-end);solid(245.5,(end+94)/2,47,94-end);
 water(295.5,high,68.5,40,53);solid(295.5,68.5,40,53);
 mapped.push([245.5,68,47,52,'pool'],[295.5,68.5,40,53,'pool']);
 function parapet(x,z,X,Z){
   let n=ceil(hypot(X-x,Z-z)/2.11),dx=abs(X-x),dz=abs(Z-z);
   box((x+X)/2,-.014,(z+Z)/2,dx||.332,.491,dz||.332,warm,2,true);
   for(let j=0;j<n;j++){
     let f=(j+.5)/n;
     box(mix(x,X,f),.476,mix(z,Z,f),dx?dx/n-.011:.413,.128,dz?dz/n-.011:.413,tone(ivory,range(.924,1)),4)
   }
 }
 for(let [a,b,u] of [[221.84,269.16,94.16],[275.34,315.66,95.16]]){
   parapet(a,42,a,u);parapet(b,42,b,u);parapet(a,u,b,u)
 }
 parapet(275.34,41.84,315.66,41.84);
 // Four timber-roofed galleries and an open fifth one over the dividing dam.
 // Simple tapered shafts, projecting abaci, coloured bands and exposed joists.
 function gallery(x,z,len,along,n,open=false){
   function pos(u,v,y){return [x+(along?u:v),y,z+(along?v:u)]}
   function bar(u,v,y,w,h,d,c,t=4,wall=false){
     box(...pos(u,v,y),along?w:d,h,along?d:w,c,t,wall)
   }
   let H=open?5.27:4.75;
   for(let sign of [-1,1]){
     const a=sign*2.103;
     for(let j=0;j<=n;j++){
       let u=(j/n-.5)*(len-1.74);
       if(along&&(j===12||j===13))u=272.25-x+(j===12?-2.103:2.103);
       const [X,,Z]=pos(u,a,0);
       const shade=tone(ivory,range(.94,1.006));
       bar(u,a,0,.974,.172,.974,shade,4,true);
       solid(X,Z,.704,.704,0,H);
       pillar(X,.172,Z,.466,.119,.439,stone,4,10);
       pillar(X,.291,Z,.421,.095,.328,shade,4,10);
       pillar(X,.386,Z,.328,H-.831,.271,shade,4,12,1,0,false);
       pillar(X,H-.445,Z,.312,.096,.318,stone,4,10);
       pillar(X,H-.349,Z,.303,.185,.455,shade,4,12);
       bar(u,a,H-.164,.974,.164,.974,shade);
       detail=2;
       for(let [b,r,t] of [[.341,.385,.054],[H-.405,.334,.039],[H-.331,.326,.024]])
         pillar(X,b,Z,r,t,r,red,4,10,1,0,false);
       bar(u,a,H+.278,1.151,.079,1.091,stone);
       detail=0
     }
     bar(0,a,H,len,.288,.673,dark,5);
     bar(0,a,H+.3,len,.183,.799,stone);
     bar(0,sign*2.923,H+.718,len,.247,.231,ivory);
     bar(0,sign*3.029,H+.781,len,.081,.039,red)
   }
   bar(0,0,H+.485,len,.233,6.068,0xbfa481,4,true);
   detail=3;
   for(let i=0;i<n*5;i++)bar(len*((i+.5)/(5*n)-.5),0,H+.281,.155,.221,6.177,tone(wood,range(.83,1.245)),5);
   detail=0
 }
 gallery(268.75,39,104.5,true,24);gallery(268.75,98,104.5,true,24);
 gallery(219.1,68.5,52.94,false,12);gallery(318.33,68.5,52.94,false,12);
 gallery(272.25,68.5,52.94,false,12,true);
 // Perimeter walls permit approaches from the west. Passage to the dwelling
 // is around the south end, independent of the reservoirs.
 for(let [x,z,w,d] of [[216.49,68.5,.488,53],[321,68.5,.49,65],[268.75,100.94,104.5,.53]]){
   box(x,-.17,z,w,4.94,d,0xe5c69b,2,true);
   box(x,.19,z,w+.096,.74,d+.096,0xb58664,4);
   box(x,.99,z,w+.129,.089,d+.129,red,4)
 }
 for(let x of [226,239,256,283,298,312]){
   box(x,.012,99.33,3.1,.356,.698,warm,2,true);
   box(x,.368,99.33,3.218,.143,.766,ivory,4)
 }
 // A stone-lined shaft and an interpretive lifting frame above the sluice.
 const U=273.57,V=70.54;
 solid(U,V,1.49,1.87);
 for(let s of [-1,1]){
   box(U+s*.613,0,V,.245,.71,1.726,stone,3);box(U,0,V+s*.745,.99,.712,.241,stone,3);
   box(U+s*.61,.71,V,.333,.13,1.831,ivory,4);box(U,.71,V+s*.75,.89,.13,.332,ivory,4);
   box(U,.839,V+s*.746,.165,1.466,.18,wood,5);
   beam([U-.437,.834,V+s*.746],[U,1.82,V+s*.746],.054,dark,5,5)
 }
 slab(U,.021,V,1.015,1.277,0x302317,0);
 beam([U,2.149,V-1.03],[U,2.149,V+1.03],.109,wood,5,11);
 for(let i=-5;i<=5;i++)beam([U,2.149,V+i*.038],[U,2.149,V+(i+1)*.038],.141,ochre,27,10);
 beam([U-.123,.02,V],[U-.123,2.15,V],.024,ochre,27,6);
 beam([U-.4,1.847,V-.94],[U+.4,2.451,V-.94],.041,wood,5,7);
 // Resting places in the shade of the columns.
 detail=2;
 for(let [x,z] of [[225,39],[256,39],[286,39],[310,39],[219,76],[318,59],[272,83]]){
   let l=x===219||x===318?.95:1.91,d=l>.99?.964:1.91;
   slab(x,.027,z,l,d,0xc79f63,27);
   for(let j of [-1,1])slab(x,.034,z+j*d*.426,l,.084,red,31);
   pot(x+.54*l,.013,z+.097,.231,0xc5794f)
 }
 detail=0;
 // A separate courtyard building east of the southern pool. Its plan is
 // illustrative. Plastered basins, troughs and a cistern are reported here.
 function wallAt(x,z,w,d,H=4.11){
   box(x,-.04,z,w,H+.04,d,stone,2,true);
   box(x,H,z,w+.18,.184,d+.18,pale,4);
   box(x,.05,z,w+.08,.671,d+.08,0xa48263,4);
   box(x,.791,z,w+.108,.08,d+.108,red,4)
 }
 walk(232,264,105,124);
 mapped.push([248,114.5,31,18,'court']);
 for(let s of [-1,1]){
   const X=248+15.2*s;
   wallAt(X,114.63,.575,18.29);wallAt(248+s*8.411,105.71,13.96,.542);
   wallAt(248+s*8.5,111.2,12.78,.44);
   for(let j of [-1,1])wallAt(248+s*8.36,117.43+j*4.161,.531,4.251);
   box(248+s*11.76,4.19,114.56,7.38,.34,18.66,ivory,4,true);
   for(let j=0;j<4;j++){
     let v=113.297+j*2.94;
     box(X-s*.32,1.875,v,.152,1.27,.899,umber,5);
     for(let h of [1.739,3.14])box(X-s*.35,h,v,.527,.156,1.181,ivory,4);
     for(let a of [-.226,0,.226])box(X-s*.403,1.9,v+a,.085,1.24,.047,wood,5)
   }
   const jamb=248+s*1.46;
   box(jamb,0,105.69,.431,3.123,.921,ivory,4,true);
   box(jamb,0,105.694,.602,.444,1.066,pale,4,true);
   box(248+1.208*s,.027,106.896,.129,2.903,2.172,wood,5,true);
   for(let k=0;k<3;k++)box(248+1.208*s,.393+k*1.093,106.896,.188,.141,2.21,dark,5);
   for(let j=0;j<5;j++){
     const x=248+s*(1.92+j*1.53);
     box(x,3.93,108.51,.177,.287,6.03,dark,5)
   }
 }
 box(248,3.054,105.71,3.386,1.056,.783,pale,4,true);
 box(248,2.936,105.72,3.666,.297,1.061,ivory,4,true);
 box(248,4.18,108.49,16.35,.316,6.22,warm,4,true);
 wallAt(248,123.58,30.46,.596);
 for(let j=-2;j<=2;j++)col(248+j*3.41,0,120.35,3.97,.219);
 box(248,3.921,120.35,16.59,.267,.352,dark,5);
 box(248,4.18,121.92,16.376,.286,4.109,stone,4,true);
 // Rounded plastered mouth of the courtyard cistern.
 const u=251.12,v=115.56;
 solid(u,v,1.91,1.91);
 for(let i=0;i<18;i++){
   let a=i*TAU/18,b=(i+1)*TAU/18;
   const p=(t,r,h)=>[u+cos(t)*r,h,v+sin(t)*r];
   for(let [r,h,R,H] of [[.94,0,.91,.571],[.91,.571,.991,.636],[.991,.636,.991,.773],[.991,.773,.701,.773],[.701,.773,.689,0]])
     face(p(b,r,h),p(a,r,h),p(a,R,H),p(b,R,H),i%3?ivory:stone,4);
   face(p(a,.694,.066),p(b,.694,.066),[u,.066,v],null,0x242726,0)
 }
 // Long gray plaster troughs and a basin beneath a timber drying rack.
 function basin(x,z,w,d,h){
   const plaster=0xb5ac97;
   solid(x,z,w,d);
   for(let j of [-1,1]){
     box(x+j*(w/2-.076),0,z,.152,h,d,plaster,4);
     box(x,0,z+j*(d/2-.077),w-.301,h,.154,plaster,4)
   }
   box(x,.01,z,w-.26,.159,d-.261,0x807669,4);
   water(x,h-.162,z,w-.29,d-.298)
 }
 for(let i=0;i<4;i++)basin(234.142,113.066+i*2.756,1.181,2.273,.676);
 basin(260.968,115.45,2.61,4.91,.913);
 basin(260.968,120.49,2.61,2.416,.71);
 for(let i=0;i<6;i++){
   let x=241.353+i*2.497;
   box(x,1.161,123.236,2.37,2.17,.107,red,4);
   box(x,1.288,123.163,2.196,1.931,.077,ochre,4);
   box(x,1.364,123.103,2.057,1.783,.054,red,4)
 }
 box(244.02,0,122.16,5.81,.733,.846,wood,5,true);
 for(let i=0;i<7;i++)pot(241.632+i*.765,.734,122.11,range(.195,.344),pick([0xa65936,0xebad78,0xcd7c4c]));
 for(let s of [-1,1])for(let i=0;i<4;i++){
   let x=248+s*(6+i*.71);
   pot(x,0,106.917,.316,i%2?0xb2693c:0xe3ad77)
 }
 // Trees frame the public approach and the open lane behind the baths.
 for(let [x,z,h,t] of [[220,27,8,0],[231,29,8,2],[265,29,11,0],[287,24,9,2],[311,28,8,0],[226,112,8,0],[271,110,7,2],[284,118,8,0],[311,112,10,2]])tree(x,z,h,t);
 detail=prev;seed=old
}

;
// artisan.js
'use strict';
// A conjectural group of trades in the open plot opposite the 35th gap.
// No industrial kiln here. Jerusalem's excavated workshops include Binyene
// Ha-Umma. Loom weights and baking installations occur at contemporary Masada.
function artisanLane(){
 const prior=seed,layer=detail,X=-506.85;
 const pine=0x986645,cedar=0x693f2c,hemp=0xd6b172,lime=0xead3b0;
 const indigo=0x265572,madder=0x9d3d32,flax=0xf2daaa,earth=0xb3633a;
 const ground=x=>height(x,-159);
 function post(x,z,top,r=.075){
  const h=ground(x);
  pillar(x,h-.125,z,r,top-h+.125,r*.81,pine,5,8);
  solid(x,z,r*2,r*2,h-.14,top);
  for(let j=0;j<3;j++)pillar(x,top-.221+j*.029,z,r*.98,.026,r*.98,hemp,27,8,1,0,false)
 }
 function awning(left,right,front,back,col,cross){
  const n=cross?16:10;
  function point(i,j){
   const t=i/n,b=j/6,u=mix(left,right,cross?t:b),z=mix(front,back,cross?b:t);
   return [u,ground(u)+3.15-.24*b-.178*sin(PI*b)-.046*sin(PI*t)+.012*cos(i*PI),z,.94+.06*cos(i*PI)]
  }
  for(let j of [0,6]){
   let a=point(0,j),b=point(n,j);
   for(let p of [a,b])post(p[0],p[2],p[1]-.01);
   a[1]-=.069;b[1]-=.069;beam(a,b,.072,cedar,5,7);
   for(let i=0;i<n;i++){
    const p=point(i,j),q=point(i+1,j);
    let hem=([x,y,z],k)=>[x+(cross?0:(j?.084:-.084)),y-.205-.033*sin(k*2.12),z+(cross?(j?.084:-.084):0)];
    face(p,q,hem(q,i+1),hem(p,i),i%3?col:flax,21,.92,cross?[0,0,j?1:-1]:[j?1:-1,0,0])
   }
  }
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){
   const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
   let color=i%3===0?flax:i%3===1?col:tone(col,.91);
   face(a,b,c,d,color,6,1,[-.14,.988,.035]);
   if(i%3===0)beam(a,d,.018,hemp,27,4)
  }
 }
 function trestle(x,z,w,d,h){
  const y=ground(x)+h;
  for(let s of [-1,1])for(let t of [-1,1]){
   let u=x+s*(w*.5-.088),v=z+t*(d*.5-.099);
   box(u,ground(u)-.08,v,.098,y-ground(u)+.063,.098,pine,5)
  }
  box(x,y-.168,z,w-.105,.08,d-.105,cedar,5);
  for(let j=0;j<4;j++)box(x+w*((j+.5)/4-.5),y-.09,z,w/4-.004,.09,d,tone(pine,.95+.039*j),5);
  solid(x,z,w,d,ground(x)-.27,y+.52);
  return y
 }
 function bowl(x,y,z,r,c){
  wareWheel(x,y,z,r,[[0,.47,c,.63],[.21,.68,c],[.57,.948,c],[.69,1,tone(c,.74)],
   [.744,.91,tone(c,1.21)],[.57,.832,c],[.199,.415,c,.51]],12,.13,26,3)
 }
 function potter(){
  // Stock on a drying bench, unfired clay on the wheel, and a water bowl.
  let x=X-3.14,y=trestle(x,-161.99,1.28,1.77,.891);
  for(let i=0;i<3;i++){
   let z=-162.57+.57*i;
   craftedPot(x-.29,y,z,.239,[0xb96b45,0xcc7a4f,0xb76135][i]);
   for(let j=0;j<i+1;j++)bowl(x+.313,y+.083*j,z,.218,j%2?0xb56941:0xdb955e)
  }
  x=X-2.976;
  const z=-160.13,H=ground(x);
  pillar(x,H-.171,z,.458,.365,.419,lime,2,14);
  pillar(x,H+.194,z,.277,.262,.212,stone,4,12);
  pillar(x,H+.456,z,.097,.23,.097,cedar,5,9);
  pillar(x,H+.596,z,.186,.082,.356,pine,5,14);
  pillar(x,H+.667,z,.545,.103,.542,cedar,5,22);
  pillar(x,H+.77,z,.544,.036,.54,pine,5,22);
  for(let i=0;i<3;i++)pillar(x,H+.806+.003*i,z,.392-i*.079,.003,.392-i*.079,i%2?0x946140:0xa67757,26,20);
  wareWheel(x,H+.815,z,.252,[[0,.8,earth],[.13,.89,earth],[.44,1,earth],
    [.79,.955,earth],[1.07,.83,earth],[1.18,.81,earth],[1.29,.85,earth],[1.31,.741,0xdb946b],
    [1.08,.703,earth],[.43,.82,earth,.54]],20,.35,26,3);
  solid(x,z,1.04,1.04,H-.22,H+1.19);
  y=trestle(X-3.09,-158.37,1.37,1.61,.655);
  bowl(X-2.85,y,-158.751,.292,0xb77450);
  pillar(X-2.85,y+.156,-158.751,.227,.006,.227,0x506865,4,14);
  for(let i=0;i<3;i++)beam([X-3.64,y+.027,-158.866+i*.094],[X-3.26,y+.027,-158.797+i*.096],.029,hemp,5,6,.012);
  craftedPot(X-3.38,y,-158.024,.284,0xdd955f);
  craftedPot(X-2.761,y,-158.014,.239,0xbc6947)
 }
 function bread(x,y,z,r){
  // The raised pockets and small blisters are individual baked surfaces.
  let crust=tone(0xd58a3f,range(.86,1.16)),ring=[],top=[];
  for(let i=0;i<12;i++){
   let a=i*TAU/12,R=r*range(.91,1.06);
   ring.push([x+R*cos(a),y+.012,z+R*.93*sin(a),.8]);
   top.push([x+.65*R*cos(a),y+range(.038,.051),z+.6*R*sin(a)])
  }
  for(let i=0;i<12;i++){
   let j=(i+1)%12;
   face(ring[j],ring[i],top[i],top[j],crust,8);
   face(top[j],top[i],[x,y+.057,z],null,tone(crust,1.21),8);
   face(ring[i],ring[j],[x,y,z],null,crust,8)
  }
  for(let i=0;i<6;i++){
   const a=i*2.4,R=r*range(.09,.54);
   pillar(x+cos(a)*R,y+.033,z+sin(a)*R,.021,.022,.012,0x975126,8,5)
  }
 }
 function baker(){
  const x=X+3.022,z=-160.09,H=ground(x);
  // Freestanding clay oven with its mouth open to the sky.
  pillar(x,H-.18,z,.678,.383,.677,stone,2,14);
  wareWheel(x,H+.203,z,.651,[[0,.953,earth,.73],[.23,.997,earth],[.61,.968,earth],
   [.994,.879,earth],[1.28,.724,earth],[1.42,.639,0x964828],[1.53,.655,0x743b29],
   [1.56,.527,0x623628],[1.31,.554,0x412521],[.42,.738,0x42231c,.75]],20,0,26,5);
  for(let i=0;i<26;i++){
   const a=i*2.4,R=range(.047,.362);
   pillar(x+R*cos(a),H+.468,z+R*sin(a),.085,range(.043,.103),.046,pick([0x6a3120,0xf57832,0xcb4116,0x391e16]),8,5)
  }
  solid(x,z,1.32,1.32,H-.24,H+1.31);
  let y=trestle(x,-161.954,1.25,1.83,.89);
  for(let i=0;i<4;i++)for(let k=0;k<2;k++)for(let j=0;j<1+(i+k)%3;j++)
    bread(x+(k-.5)*.536+range(-.012,.012),y+.049*j,-162.587+i*.425,.204);
  const u=X+3.13,v=-158.142;
  y=trestle(u,v,1.36,1.688,.68);
  // A rotary hand mill with eye, tapered running stone, and wooden handle.
  pillar(u,y,v-.24,.459,.142,.464,0x796854,8,18);
  wareWheel(u,y+.143,v-.24,.442,[[0,.998,stone],[.276,.996,0x847567],
    [.465,.92,0x927e69],[.43,.673,0x998875],[.176,.221,0x8b7963],[.01,.207,0x4a4135]],18,0,8,4);
  pillar(u-.278,y+.271,v-.129,.043,.304,.039,pine,5,8);
  pillar(u-.278,y+.551,v-.129,.049,.055,.047,cedar,5,8);
  bowl(u-.302,y,v+.518,.245,earth);
  pillar(u-.302,y+.122,v+.518,.206,.032,.172,0xedce96,8,13)
 }
 function weaver(){
  const z=-154.31,Y=ground(X);
  // Uprights lean away from the working face. Cloth winds onto the high beam.
  for(let s of [-1,1]){
   const u=X+1.14*s;
   beam([u,ground(u)-.13,z-.21],[u,Y+2.48,z+.176],.079,pine,5,8);
   beam([u,ground(u)-.077,z+.78],[u,Y+2.037,z+.116],.063,cedar,5,7);
   beam([u,Y+1.031,z-.235],[u,Y+1.031,z+.067],.039,pine,5,6)
  }
  solid(X,z+.241,2.43,1.07,Y-.25,Y+2.5);
  for(let [h,v,r] of [[2.316,.151,.11],[1.031,-.197,.042],[.69,-.104,.032]])
   beam([X-1.303,Y+h,z+v],[X+1.303,Y+h,z+v],r,cedar,5,9);
  beam([X-.949,Y+2.316,z+.151],[X+.949,Y+2.316,z+.151],.129,flax,21,14);
  const point=(u,h,off=0)=>[X+u,Y+h,z+.112*(h-2.31)+.017+off,1,u*2,h*1.5];
  const stripe=[[1.18,indigo],[1.28,flax],[1.31,madder],[1.36,flax],[1.49,indigo],
    [1.718,hemp],[1.741,flax],[2.07,madder],[2.121,flax],[2.199,indigo],[2.33,flax]];
  for(let k=1;k<stripe.length;k++){
   let low=stripe[k-1][0],high=stripe[k][0];
   for(let s of [-1,0,1]){
    const a=s<0?-.949:s===0?-.837:.837,b=s<0?-.837:s===0?.837:.949;
    face(point(a,low),point(a,high),point(b,high),point(b,low),s?indigo:stripe[k][1],21)
   }
  }
  for(let i=-5;i<=5;i++){
   const u=.146*i;
   let diamond=(r,c,b)=>face(point(u-r,1.603,b),point(u,1.603+r*1.41,b),point(u+r,1.603,b),point(u,1.603-r*1.41,b),c,21);
   diamond(.064,flax,-.004);diamond(.035,madder,-.007)
  }
  // Alternating groups of warp threads hang from separate clay weights.
  for(let k=0;k<16;k++){
   let u=(k-7.5)*.1172,h=.389+.144*u+.036*cos(9*k),v=k%2?-.174:.009;
   for(let j=-2;j<=2;j++){
    let A=point(u+j*.021,1.185),B=[X+u+j*.019,Y+.694,z+v],C=[X+u,Y+h,z+v];
    beam(A,B,.0053,j===0?hemp:flax,0,3);beam(B,C,.0053,flax,0,3)
   }
   pillar(X+u,Y+h-.132,z+v,.055,.089,.047,earth,26,7);
   pillar(X+u,Y+h-.043,z+v,.047,.057,.021,0xc3784d,26,7)
  }
  // Folded cloth, standing spindles, and striped pieces draped over a rail.
  const palette=[flax,madder,indigo,hemp,0x718060];
  for(let s of [-1,1]){
   let x=X+2.704*s,y=trestle(x,z-.249,1.795,1.005,.812);
   for(let k=0;k<2;k++)for(let i=0;i<4-k;i++){
    const u=x+(k-.5)*.798+.027*sin(i*7.1),c=palette[(i+k+(s<0?2:0))%5];
    box(u,y+i*.102,z-.183,.718,.099,.591,c,21);
    beam([u-.358,y+i*.102+.051,z-.479],[u+.358,y+i*.102+.051,z-.479],.051,c,21,8)
   }
   for(let j=-1;j<=1;j++){
    let u=x+.394+j*.191;
    pillar(u,y+.306,z-.23,.013,.397,.009,pine,5,6);
    pillar(u,y+.309,z-.23,.061,.046,.058,earth,26,9);
    pillar(u,y+.357,z-.23,.047,.163,.019,palette[j+2],21,8)
   }
   for(let d of [-.912,.912])post(x+d,z+.65,Y+2.427);
   beam([x-.98,Y+2.311,z+.65],[x+.98,Y+2.311,z+.65],.049,pine,5,7);
   for(let j=-1;j<=1;j++){
    let u=x+j*.569,c=palette[(j+(s<0?2:3))%5],h=1.457+.159*sin(u);
    let p=(i,t)=>[u+i*.237,Y+t,z+.577+.039*cos(2*t+i)];
    for(let [a,b,color] of [[2.342,h+.171,c],[h+.171,h+.106,hemp],[h+.106,h,c]])
      face(p(-1,a),p(1,a),p(1,b),p(-1,b),color,21,1,[0,0,-1]);
    beam([u-.237,Y+2.311,z+.65],[u+.237,Y+2.311,z+.65],.076,c,21,9)
   }
  }
 }
 try{
  seed=66351;detail=2;
  awning(X-4.325,X-2.222,-163.545,-156.987,madder,false);
  awning(X+2.305,X+4.319,-163.532,-161.041,0xcc9141,false);
  awning(X+2.305,X+4.319,-159.081,-156.938,0xcc9141,false);
  awning(X-4.28,X+4.28,-156.466,-152.851,indigo,true);
  detail=1;potter();baker();weaver()
 }finally{seed=prior;detail=layer}
}

;
// joinery.js
'use strict';
// Each plane has its own right, up and outward axes. The same joinery can
// face either side of a street, and the grain runs the length of each board.
function joineryPlane(x,y,z,s,sideways=false){
 const pt=(u,v,r)=>sideways?[x+s*r,y+v,z-s*u]:[x+s*u,y+v,z+s*r];
 function block(u,v,r,w,h,d,c,t=4){
   box(...pt(u,v,r),sideways?d:w,h,sideways?w:d,c,t)
 }
 function panel(u,v,r,w,h,c,t=4){
   face(pt(u-w/2,v,r),pt(u+w/2,v,r),pt(u+w/2,v+h,r),pt(u-w/2,v+h,r),c,t)
 }
 // A chamfered face with four returns. The rear disappears into its backing.
 function dress(u,v,r,w,h,d,c,t=4,b=.024){
   const rect=(q,a)=>{
     let out=[];
     for(let [i,j] of [[0,0],[1,0],[1,1],[0,1]]){
       let P=pt(u+(i-.5)*(w-2*a),v+a+j*(h-2*a),q);
       P[3]=j?1:.81;
       if(t===5){
         const off=(floor(abs(u*91+v*13))%8)*.125+.008;
         P[4]=off+.109*(w>h?j:i);P[5]=(w>h?u+i*w:v+j*h)*.48;
       }
       out.push(P)
     }
     return out
   };
   const A=rect(r,0),B=rect(r+d,b);
   for(let i=0;i<4;i++){
     let j=(i+1)%4;
     face(A[i],A[j],B[j],B[i],tone(c,.82),t)
   }
   face(...B,c,t)
 }
 function pin(u,v,r,R,c=0xc09457,n=5){
   let peak=pt(u,v,r+R*.55);
   const edge=k=>pt(u+R*cos(TAU*k/n),v+R*sin(TAU*k/n),r);
   for(let i=0;i<n;i++)face(edge(i),edge(i+1),peak,null,c,29)
 }
 function pull(u,v,r,R){
   const metal=0xb38a54;
   dress(u,v-.69*R,r,1.2*R,1.57*R,.021,0x65513a,29,.013);
   pin(u,v,r+.02,.47*R,metal,8);
   const ring=i=>pt(u+R*sin(i*TAU/10),v+R*(cos(i*TAU/10)-1),r+.031+R*.22*(1-cos(i*TAU/10)));
   for(let i=0;i<10;i++)beam(ring(i),ring(i+1),.17*R,metal,29,4)
 }
 function door(raised){
   const c=pick([0x865336,0x774932,0x916040,0x765242,0x66503c]),n=pick([6,7,8]);
   const r=raised?.135:.018,head=2.41;
   // About one door in three stands open onto its room. The leaves stay (the vertex order and the baked light keep
   // their match); the 3D view lays a room seen in depth over them. Chosen by place, so the random stream is untouched.
   if(!raised&&!dynamic){const o=pt(0,0,r+.05),q=pt(1,0,r+.05),k=pt(0,0,r+1.05);
    {const hh=sin(o[0]*12.9898+o[2]*78.233)*43758.5453;if(hh-Math.floor(hh)<.36)(window.__doorways||(window.__doorways=[])).push([o[0],o[1],o[2],q[0]-o[0],q[2]-o[2],k[0]-o[0],k[2]-o[2],1.46,head])}}
   panel(0,-.19,r,1.51,head+.2,0x37241b,5);
   for(let i=0;i<n;i++){
     let w=1.46/n;
     dress((i+.5-n*.5)*w,.095,r,w-.006,head-.101,range(.022,.032),tone(c,range(.87,1.15)),5,.009)
   }
   for(let j of [-1,1]){
     dress(j*.82,-.24,.006,.206,2.66,.176,stone,4,.024);
     dress(j*.83,-.23,.016,.309,.59,.197,ivory);
     dress(j*.815,2.237,.032,.288,.168,.18,ivory)
   }
   block(0,-.23,.132,1.74,.349,.289,stone);
   dress(0,2.413,raised?.212:.007,2.11,.348,raised?.063:.262,ivory,4,.041);
   let bars=rand()<.39?[.34,1.1,2.04]:[.32,2.008];
   for(let h of bars){
     dress(0,h,r+.023,1.425,.151,.068,tone(c,.78),5,.012);
     for(let u of [-.578,0,.578])pin(u,h+.081,r+.09,.028)
   }
   if(rand()<.5)pull(pick([-.46,.46]),1.41,r+.034,.08);
   else{
     dress(.458,1.229,r+.027,.457,.088,.065,0x4f3e2f,29,.008);
     for(let u of [.35,.551])dress(u,1.175,r+.084,.051,.184,.032,0xa67743,29,.008)
   }
 }
 function windowAt(u,v,w,h,dim){
   const r=dim?.074:.116,open=rand()>.38;
   const c=pick([0x866045,0x845638,0x617064,0x725240,0x805835,0x585548]);
   dress(u,v+h-.006,.008,w+.39,.178,.187,stone);
   if(dim)block(u,v-.126,.069,w+.421,.143,.359,ivory);
   for(let sign of [-1,1]){
     dress(u+sign*(w/2+.044),v,r-.041,.118,h,.122,ivory,4,.015);
     let a=u+sign*w*(open?.773:.256);
     if(open){
       // Each shutter opens a different amount on its vertical pivot.
       let L=u+sign*w*.51,D=range(.086,.283),W=w*.49;
       const edge=(t,b,q=0)=>pt(L+sign*W*t,v+b,r+.045+D*t+q);
       let A=edge(0,.028),B=edge(1,.028),C=edge(1,h-.021),E=edge(0,h-.021);
       face(...(sign>0?[A,B,C,E]:[B,A,E,C]),c,5);
       face(C,B,edge(1,.028,-.046),edge(1,h-.021,-.046),tone(c,.74),5);
       for(let b of [.157,h-.232]){
         const p=(t,a)=>edge(t,b+a,.017);
         face(...(sign>0?[p(0,0),p(.97,0),p(.97,.072),p(0,.072)]:[p(.97,0),p(0,0),p(0,.072),p(.97,.072)]),tone(c,.7),5)
       }
     }else{
       dress(a,v+.026,r+.01,w*.486,h-.043,.055,c,5,.011);
       for(let b of [.141,h-.227])panel(a,v+b,r+.073,w*.467,.074,tone(c,.63),5)
     }
   }
   if(open&&rand()<.45)for(let i of [-1,0,1])block(u+i*w*.25,v+.018,r+.022,.039,h-.013,.038,wood,5)
 }
 function roof(W,H){
   let u=pick([-1,1])*(W/2-.76);
   // Projecting limestone rain channel discharging clear of the masonry.
   block(u,H+.047,.491,.34,.092,.767,stone);
   for(let j of [-1,1])block(u+j*.141,H+.137,.496,.062,.118,.758,ivory);
   panel(u,H+.138,.201,.213,.127,0x534438);
   if(rand()<.56){
     const span=W-.61,n=ceil(span/1.62);
     for(let i=0;i<=n;i++)block(span*(i/n-.5),H+.34,-.133,.113,.805,.112,wood,5);
     for(let b of [.61,1.016])block(0,H+b,-.081,span+.3,.092,.097,0x8c6646,5)
   }else{
     block(0,H+.34,-.123,W,.51,.408,stone,2);
     block(0,H+.848,-.123,W+.098,.113,.454,ivory)
   }
 }
 function shade(){
   let dye=pick([0xb06140,0x74775a,0x576975,0xc88c4d,0xbd7552]);
   // A shallow woven shade with a catenary hem, suspended on wall brackets.
   function cloth(i,t,b=0){
     let f=i/12;
     return pt((f-.5)*3.34,3.29-.51*t-.123*sin(PI*f)-.109*sin(PI*t)-b,.018+1.64*t)
   }
   for(let i=0;i<12;i++){
     let c=(i===1||i===10)?ivory:dye;
     for(let j=0;j<3;j++)face(cloth(i,j/3),cloth(i,(j+1)/3),cloth(i+1,(j+1)/3),cloth(i+1,j/3),c,6);
     face(cloth(i,1,.158),cloth(i+1,1,.158),cloth(i+1,1),cloth(i,1),c,6)
   }
   for(let j of [-1,1]){
     let a=j*1.59;
     beam(pt(a,3.23,0),pt(a,2.734,1.694),.053,wood,5,5);
     beam(pt(a,2.349,0),pt(a,2.858,1.212),.047,wood,5,5)
   }
 }
 return {pt,block,panel,dress,pin,pull,door,windowAt,roof,shade}
}
function finishHouse(x,z,w,d,h){
 const pilgrim=x< -320&&d===9&&abs(abs(z-pilgrimZ(x))-12.76)<.01;
 const upper=abs(abs(x+55)-13.4)<.01&&w===13.4;
 if(!pilgrim&&!upper)return;
 const saved=seed,previous=detail;
 seed=Math.imul(round(137*x),17389)^Math.imul(round(91*z),6971);
 detail=2;
 const s=pilgrim?(z<pilgrimZ(x)?1:-1):(x< -55?1:-1);
 const F=joineryPlane(x+(upper?s*w/2:0),height(x,z),z+(pilgrim?s*d/2:0),s,upper);
 F.door(pilgrim);
 for(let j of [-1,1]){
   if(upper)F.windowAt(j*d*.23,h*.63,.55,.92,true);
   else F.windowAt(j*w*.31,2.27,.86,1.42,false)
 }
 F.roof(upper?d:w,h);
 if(upper&&rand()<.55)F.shade();
 detail=previous;seed=saved
}

// Dress both elevations, including the recessed passage and the inner faces
// of the two open leaves. The existing tower and leaf volumes own collision.
function gateFittings(){
 const saved=seed,previous=detail,X=-335,Y=height(X,122);
 const oak=0x835739,metal=0x75583b,stud=0xc1975e;
 seed=725043;detail=3;
 for(let s of [-1,1]){
   const F=joineryPlane(X,Y,s>0?125:120.38,s),P=F.pt;
   // The wall over the arch is recessed behind the individual voussoirs.
   const arch=(a,r,t)=>P(r*cos(a),3.18+.893*r*sin(a),t);
   for(let i=0;i<19;i++){
     let a=PI*i/19,b=PI*(i+1)/19,k=i===9;
     const A=arch(a,3.01,.037),B=arch(b,3.01,.037);
     face(A,P(3.01*cos(a),7.39,.037),P(3.01*cos(b),7.39,.037),B,stone,3);
     const c=tone(k?ivory:stone,range(.955,1.072)),outer=k?3.894:3.746;
     const f=k?.476:range(.29,.353);
     const band=(r,t,j)=>[arch(a+j,r,t),arch(b-j,r,t)];
     let [C,D]=band(2.995,.026,0),[E,G]=band(outer,.026,0);
     let [L,M]=band(2.995,f-.047,.002),[N,Q]=band(outer,f-.047,.002);
     let [U,V]=band(3.043,f,.012),[W,Z]=band(outer-.048,f,.012);
     for(let points of [[C,E,N,L],[D,M,Q,G],[E,G,Q,N],[D,C,L,M],[L,N,W,U],[N,Q,Z,W],[Q,M,V,Z],[M,L,U,V],[U,W,Z,V]])
       face(...points,c,4)
   }
   // Courses in the piers return under the arch on either side.
   for(let j of [-1,1]){
     F.block(j*3.53,-1.29,-.411,1.05,8.65,.871,stone,3);
     F.block(j*3.578,-1.26,.107,1.19,1.537,.55,stone);
     for(let i=0;i<5;i++)F.dress(j*3.552,.277+i*.527,.025,1.098,.514,.273,tone(ivory,range(.92,1.015)),4,.034);
     for(let [v,h,w,t] of [[2.916,.086,1.17,.327],[3.002,.151,1.271,.443],[3.153,.053,1.19,.377]])
       F.block(j*3.575,v,t*.5,w,h,t,ivory);
     for(let i=0;i<6;i++){
       const v=3.23+i*.671;
       let w=i%2?.68:.85;
       if(i>2)F.dress(j*(3.81-w*.5),v,.036,w,.663,.11,stone,4,.033)
     }
   }
   for(let [v,h,t,c] of [[7.28,.111,.232,stone],[7.393,.202,.377,ivory],[7.595,.514,.155,stone],[8.105,.122,.274,ivory],[8.229,.281,.368,stone]])
     F.block(0,v,t*.5-.009,7.866,h,t+.024,c);
   for(let i=-5;i<=5;i++)F.dress(i*.68,7.671,.136,.473,.39,.108,ivory,4,.045);
   // A staggered return of cut blocks at the tower corners.
   for(let j of [-1,1]){
     let x=X+8.25*j;
     const H=joineryPlane(x,cityHeight(x,123),123+s*4.5,s);
     for(let m of [-1,1]){
       for(let i=0;i<13;i++){
         let span=(i%2===0?1.27:.883)+range(-.085,.094);
         H.dress(m*(4.527-.5*span),-1.17+i*.668,-.012,span,.651,range(.082,.129),tone(stone,range(.91,1.055)),4,.044)
       }
       for(let h of [-1.61,-.76,.09]){
         H.dress(m*3.13,h,-.008,2.822,.83,.217,stone,4,.051)
       }
     }
     for(let i=-1;i<=1;i++){
       H.dress(i*2.115,8.73,.007,.892,.189,.243,ivory);
       H.dress(i*2.115,10.31,.007,.873,.266,.169,stone)
     }
   }
 }
 // Close the reveals between the ashlar faces and the extrados of the old vault.
 for(let i=0;i<19;i++){
   const A=(j,z)=>[X+2.987*cos(j*PI/19),Y+3.18+2.667*sin(j*PI/19),z];
   for(let k=0;k<5;k++){
     let a=120.343+k*.939,b=a+.939;
     face(A(i,a),A(i,b),A(i+1,b),A(i+1,a),tone(stone,range(.83,.966)),4,.87)
   }
 }
 detail=2;
 for(let s of [-1,1]){
   const F=joineryPlane(X+s*3.121,Y,122.5,-s,true);
   const base=min(-.07,height(X+s*3.18,122)-Y-.055);
   // Vertical planks, tenoned rails, bronze straps and peened studs.
   for(let i=0;i<13;i++){
     let u=(i-6)*.276;
     F.dress(u,base,-.004,.273,5.65-base,range(.043,.066),tone(oak,range(.82,1.17)),5,.012)
   }
   for(let a of [-1,1]){
     F.dress(a*1.686,base-.008,.048,.231,5.687-base,.062,0x62402e,5,.018);
     F.block(a*1.802,base,-.106,.074,5.671-base,.391,0x583724,5);
     for(let v of [.485,1.299,4.379,5.129])
       F.block(a*1.826,v,-.087,.061,.211,.432,metal,29)
   }
   for(let [v,h] of [[.404,.365],[1.228,.351],[2.764,.207],[4.299,.364],[5.051,.364]]){
     F.dress(0,v,.054,3.611,h,.094,0x61402d,5,.022);
     let b=v+h/2;
     F.dress(0,b-.082,.145,3.586,.164,.038,metal,29,.011);
     for(let i=-6;i<=6;i++)F.pin(i*.276,b,.18,i%3?.033:.051,stud,7)
   }
   for(let t of [-1,1]){
     const u=1.341*t;
     F.dress(u,1.88,.047,.389,.397,.051,metal,29,.059);
     F.pull(u,2.074,.099,.173);
     for(let j of [-1,1])for(let k of [-1,1])F.pin(u+j*.129,2.073+k*.124,.098,.029)
   }
   // Pivot stock visible at the eastern end of either leaf.
   const x=X+s*3.264;
   pillar(x,Y+base,124.329,.211,5.84-base,.204,oak,5,11);
   for(let t of [.11,.481,1.28,4.36,5.11,5.57])pillar(x,Y+t,124.329,.225,.203,.225,metal,29,12)
 }
 detail=previous;seed=saved
}

;
// relief.js
// produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
// Also uses NASA SRTM via AWS Terrain Tiles. See offline/relief.py.
const eastRelief=[[-521,-536,-560,-596,-639,-678,-715,-766,-833,-900,-957,-1012,-1078,-1153,-1227,-1301,-1378,-1446,-1496,-1528,-1536,-1519,-1490,-1468,-1465,-1479,-1494,-1508,-1526,-1536,-1533,-1521,-1511,-1511,-1515,-1520,-1534,-1549,-1557,-1549,-1536,-1536,-1544,-1544,-1538,-1532,-1523,-1504,-1478,-1453,-1435,-1429,-1433,-1448,-1473,-1508,-1549,-1586,-1615,-1636,-1643,-1635,-1609,-1564,-1506,-1445,-1386,-1325,-1259,-1192,-1127,-1064,-1004,-941,-878,-821,-761,-698,-641,-591,-547,-509,-480,-459,-446,-444,-452,-464,-479,-493,-503,-507,-511,-515,-519,-519,-513,-502,-494,-497,-508,-522,-539],[-543,-553,-571,-601,-640,-676,-711,-758,-824,-893,-954,-1011,-1076,-1153,-1231,-1307,-1384,-1449,-1495,-1522,-1526,-1503,-1467,-1438,-1428,-1439,-1458,-1476,-1499,-1512,-1508,-1495,-1485,-1485,-1487,-1493,-1510,-1530,-1539,-1527,-1508,-1504,-1507,-1503,-1495,-1488,-1480,-1463,-1439,-1417,-1405,-1405,-1415,-1433,-1460,-1497,-1539,-1578,-1608,-1630,-1637,-1628,-1603,-1560,-1507,-1452,-1399,-1345,-1284,-1219,-1155,-1091,-1029,-964,-901,-843,-782,-719,-658,-605,-561,-524,-497,-476,-462,-457,-462,-474,-489,-503,-513,-518,-520,-523,-527,-528,-522,-509,-497,-499,-512,-529,-547],[-591,-594,-603,-620,-649,-680,-709,-748,-806,-876,-944,-1008,-1073,-1150,-1234,-1318,-1395,-1456,-1496,-1515,-1510,-1478,-1430,-1389,-1365,-1366,-1388,-1414,-1445,-1465,-1461,-1447,-1439,-1437,-1437,-1443,-1467,-1496,-1506,-1486,-1457,-1442,-1434,-1423,-1412,-1404,-1396,-1383,-1366,-1353,-1352,-1363,-1382,-1405,-1434,-1472,-1518,-1560,-1594,-1618,-1627,-1617,-1592,-1552,-1505,-1460,-1418,-1374,-1322,-1264,-1203,-1139,-1075,-1009,-944,-884,-822,-756,-690,-633,-587,-552,-527,-508,-491,-482,-482,-490,-505,-520,-530,-535,-537,-539,-543,-545,-540,-526,-512,-511,-526,-544,-562],[-657,-653,-655,-662,-677,-699,-720,-748,-791,-851,-922,-993,-1061,-1137,-1225,-1317,-1400,-1461,-1496,-1508,-1496,-1457,-1401,-1348,-1308,-1290,-1307,-1341,-1378,-1406,-1407,-1393,-1388,-1386,-1383,-1389,-1418,-1456,-1467,-1440,-1399,-1369,-1349,-1330,-1315,-1304,-1298,-1291,-1284,-1282,-1294,-1316,-1342,-1371,-1402,-1440,-1487,-1536,-1577,-1607,-1617,-1607,-1581,-1542,-1499,-1461,-1427,-1390,-1347,-1298,-1244,-1184,-1121,-1054,-987,-923,-861,-795,-727,-667,-619,-584,-560,-541,-523,-511,-507,-512,-525,-539,-549,-556,-559,-561,-563,-566,-562,-551,-538,-537,-550,-565,-578],[-728,-724,-723,-725,-732,-743,-757,-776,-806,-849,-907,-976,-1047,-1123,-1213,-1311,-1400,-1464,-1496,-1500,-1479,-1434,-1373,-1314,-1266,-1232,-1235,-1272,-1315,-1346,-1348,-1338,-1336,-1335,-1328,-1336,-1370,-1415,-1427,-1393,-1342,-1299,-1267,-1242,-1223,-1212,-1209,-1209,-1210,-1218,-1239,-1268,-1299,-1332,-1366,-1404,-1454,-1510,-1561,-1596,-1607,-1597,-1570,-1529,-1485,-1448,-1415,-1380,-1342,-1301,-1254,-1202,-1144,-1079,-1011,-946,-886,-823,-758,-698,-649,-613,-588,-569,-552,-540,-535,-539,-550,-562,-573,-583,-588,-590,-590,-589,-585,-576,-567,-567,-576,-586,-592],[-781,-787,-789,-788,-793,-804,-814,-827,-846,-874,-912,-965,-1028,-1101,-1188,-1288,-1383,-1453,-1490,-1494,-1468,-1418,-1351,-1285,-1233,-1191,-1178,-1210,-1256,-1287,-1286,-1274,-1279,-1282,-1273,-1282,-1323,-1372,-1384,-1347,-1287,-1234,-1194,-1165,-1146,-1137,-1138,-1144,-1151,-1163,-1189,-1220,-1253,-1287,-1324,-1368,-1423,-1488,-1547,-1586,-1598,-1587,-1557,-1512,-1463,-1420,-1381,-1341,-1303,-1265,-1225,-1181,-1131,-1071,-1004,-942,-887,-830,-770,-716,-670,-633,-608,-590,-575,-565,-564,-569,-578,-588,-600,-614,-622,-624,-622,-616,-608,-599,-590,-589,-596,-603,-605],[-805,-822,-834,-836,-838,-851,-870,-886,-903,-923,-948,-982,-1031,-1094,-1174,-1269,-1366,-1441,-1482,-1490,-1465,-1410,-1338,-1261,-1199,-1155,-1133,-1154,-1200,-1228,-1217,-1199,-1208,-1220,-1213,-1226,-1274,-1325,-1338,-1300,-1235,-1174,-1130,-1099,-1081,-1076,-1082,-1093,-1101,-1116,-1143,-1174,-1204,-1237,-1278,-1331,-1398,-1472,-1537,-1578,-1588,-1574,-1540,-1488,-1431,-1379,-1329,-1281,-1238,-1199,-1162,-1125,-1082,-1029,-968,-912,-861,-809,-756,-712,-675,-644,-620,-605,-593,-586,-587,-594,-603,-612,-627,-643,-652,-655,-651,-643,-631,-620,-610,-606,-612,-619,-621],[-801,-828,-851,-863,-865,-873,-896,-923,-947,-972,-997,-1024,-1062,-1115,-1183,-1265,-1353,-1429,-1473,-1484,-1464,-1410,-1333,-1248,-1171,-1119,-1092,-1101,-1143,-1167,-1147,-1118,-1123,-1146,-1149,-1167,-1219,-1273,-1288,-1250,-1182,-1119,-1072,-1041,-1025,-1023,-1033,-1046,-1058,-1075,-1103,-1129,-1154,-1185,-1229,-1294,-1374,-1457,-1528,-1567,-1575,-1559,-1520,-1460,-1395,-1332,-1271,-1214,-1164,-1119,-1081,-1046,-1009,-963,-911,-861,-812,-763,-719,-687,-663,-641,-624,-614,-606,-602,-605,-614,-624,-634,-652,-669,-676,-677,-675,-666,-655,-643,-631,-626,-630,-638,-643],[-773,-807,-838,-862,-873,-880,-898,-927,-958,-990,-1027,-1064,-1105,-1156,-1219,-1287,-1357,-1422,-1465,-1474,-1454,-1403,-1326,-1236,-1148,-1084,-1050,-1051,-1087,-1109,-1080,-1043,-1038,-1066,-1083,-1107,-1162,-1217,-1234,-1195,-1127,-1063,-1017,-988,-972,-972,-985,-1002,-1018,-1039,-1064,-1085,-1106,-1137,-1185,-1261,-1352,-1443,-1516,-1555,-1562,-1545,-1501,-1434,-1361,-1289,-1219,-1155,-1098,-1045,-1001,-964,-928,-887,-843,-796,-750,-705,-669,-648,-636,-626,-618,-616,-614,-613,-619,-630,-641,-655,-674,-690,-695,-694,-692,-686,-676,-666,-658,-654,-656,-662,-670],[-739,-768,-803,-834,-855,-867,-882,-909,-941,-975,-1016,-1066,-1122,-1185,-1252,-1318,-1374,-1422,-1457,-1464,-1439,-1386,-1310,-1219,-1126,-1050,-1007,-1000,-1032,-1055,-1022,-976,-963,-988,-1018,-1050,-1104,-1158,-1175,-1135,-1067,-1006,-962,-935,-921,-922,-938,-960,-981,-1004,-1026,-1044,-1066,-1099,-1152,-1233,-1332,-1429,-1504,-1543,-1551,-1533,-1485,-1412,-1333,-1256,-1181,-1112,-1047,-988,-937,-895,-855,-815,-772,-727,-684,-645,-618,-607,-604,-604,-606,-612,-616,-620,-629,-642,-655,-673,-695,-710,-714,-712,-708,-702,-696,-689,-687,-689,-690,-694,-702],[-7400,-729,-757,-789,-818,-836,-850,-872,-907,-945,-983,-1032,-1096,-1172,-1255,-1331,-1388,-1426,-1450,-1455,-1427,-1366,-1287,-1196,-1102,-1018,-963,-944,-974,-1004,-970,-915,-898,-921,-955,-991,-1043,-1094,-1110,-1072,-1007,-949,-907,-883,-872,-874,-892,-918,-944,-968,-989,-1010,-1037,-1074,-1131,-1214,-1315,-1415,-1493,-1534,-1543,-1524,-1473,-1396,-1314,-1233,-1156,-1084,-1015,-950,-893,-844,-798,-752,-706,-663,-625,-594,-576,-572,-575,-582,-592,-603,-611,-619,-633,-651,-669,-689,-711,-727,-734,-733,-726,-719,-715,-713,-717,-725,-729,-732,-737],[-7400,-7400,-718,-746,-776,-800,-815,-833,-864,-908,-948,-991,-1052,-1132,-1227,-1319,-1387,-1427,-1445,-1445,-1415,-1348,-1260,-1165,-1069,-982,-919,-889,-911,-945,-915,-855,-840,-865,-899,-931,-979,-1025,-1040,-1008,-951,-897,-856,-835,-826,-832,-854,-882,-910,-936,-959,-985,-1018,-1061,-1120,-1202,-1302,-1403,-1481,-1525,-1535,-1515,-1463,-1387,-1303,-1220,-1142,-1069,-999,-930,-867,-810,-756,-703,-654,-612,-580,-557,-547,-547,-553,-565,-580,-592,-601,-612,-632,-658,-682,-704,-724,-741,-753,-753,-744,-737,-736,-739,-748,-761,-768,-772,-774],[-7400,-7400,-691,-710,-738,-765,-785,-802,-828,-870,-915,-956,-1009,-1086,-1182,-1285,-1369,-1418,-1437,-1434,-1402,-1332,-1233,-1132,-1032,-941,-875,-836,-846,-878,-855,-798,-786,-819,-852,-873,-910,-949,-965,-942,-897,-847,-807,-789,-787,-799,-824,-853,-883,-911,-934,-966,-1009,-1058,-1119,-1197,-1294,-1392,-1470,-1514,-1526,-1507,-1456,-1383,-1301,-1218,-1139,-1066,-996,-925,-855,-790,-729,-672,-623,-585,-558,-541,-535,-536,-543,-556,-572,-585,-593,-603,-629,-665,-696,-717,-734,-750,-764,-767,-760,-754,-756,-764,-779,-796,-807,-811,-811],[-7400,-7400,-7400,-685,-709,-735,-759,-781,-807,-845,-892,-937,-986,-1059,-1153,-1258,-1350,-1407,-1429,-1421,-1384,-1307,-1199,-1089,-987,-892,-823,-782,-783,-809,-791,-745,-739,-777,-812,-822,-841,-869,-881,-867,-835,-793,-758,-744,-751,-770,-797,-828,-863,-892,-916,-954,-1008,-1066,-1127,-1200,-1290,-1384,-1458,-1503,-1516,-1500,-1453,-1385,-1307,-1226,-1146,-1072,-1002,-928,-853,-783,-718,-662,-618,-586,-562,-548,-543,-542,-546,-557,-571,-583,-591,-603,-633,-676,-709,-727,-740,-754,-767,-774,-770,-766,-769,-782,-806,-831,-845,-850,-850],[-7400,-7400,-7400,-668,-685,-709,-733,-760,-790,-825,-871,-923,-977,-1045,-1135,-1237,-1331,-1394,-1418,-1409,-1365,-1281,-1165,-1046,-940,-842,-768,-723,-718,-740,-732,-699,-695,-732,-770,-775,-778,-789,-793,-786,-765,-735,-709,-703,-716,-739,-768,-803,-844,-878,-906,-951,-1014,-1079,-1140,-1208,-1291,-1376,-1447,-1492,-1509,-1495,-1454,-1391,-1318,-1241,-1161,-1085,-1013,-938,-861,-789,-726,-673,-635,-607,-586,-573,-565,-562,-563,-570,-578,-588,-599,-615,-648,-691,-721,-734,-740,-749,-762,-771,-773,-771,-774,-792,-825,-859,-879,-886,-891],[-7400,-7400,-7400,-7400,-668,-688,-711,-740,-773,-809,-852,-908,-971,-1041,-1127,-1227,-1319,-1381,-1406,-1395,-1346,-1253,-1130,-1005,-893,-790,-711,-659,-649,-666,-675,-659,-654,-682,-719,-727,-720,-715,-712,-708,-696,-679,-667,-667,-681,-706,-738,-778,-827,-871,-907,-956,-1023,-1090,-1150,-1214,-1291,-1370,-1437,-1482,-1501,-1491,-1454,-1396,-1328,-1257,-1183,-1106,-1030,-953,-877,-808,-749,-700,-664,-638,-618,-604,-594,-588,-588,-591,-592,-599,-616,-637,-668,-706,-731,-737,-736,-739,-750,-762,-769,-769,-773,-796,-836,-875,-900,-914,-925],[-7400,-7400,-7400,-7400,-657,-675,-696,-725,-761,-798,-841,-897,-965,-1039,-1122,-1220,-1312,-1372,-1393,-1379,-1324,-1222,-1091,-963,-846,-738,-652,-592,-577,-592,-616,-621,-614,-632,-664,-675,-663,-648,-642,-640,-636,-630,-628,-634,-649,-673,-709,-757,-814,-868,-913,-964,-1030,-1098,-1157,-1218,-1290,-1366,-1429,-1473,-1492,-1483,-1450,-1398,-1337,-1274,-1206,-1131,-1052,-974,-901,-837,-783,-738,-701,-671,-649,-633,-620,-613,-614,-617,-617,-623,-642,-664,-690,-720,-738,-740,-733,-732,-742,-752,-759,-762,-767,-793,-835,-874,-903,-923,-944],[-7400,-7400,-7400,-7400,-652,-668,-688,-717,-756,-796,-841,-897,-965,-1040,-1120,-1214,-1306,-1364,-1379,-1358,-1297,-1186,-1047,-914,-795,-685,-594,-528,-509,-523,-557,-579,-575,-586,-609,-619,-602,-585,-580,-581,-583,-586,-592,-605,-622,-647,-687,-744,-809,-868,-917,-970,-1037,-1105,-1163,-1221,-1292,-1364,-1424,-1465,-1483,-1473,-1443,-1398,-1345,-1289,-1228,-1157,-1078,-1001,-933,-875,-826,-783,-743,-708,-682,-661,-646,-639,-641,-646,-647,-652,-670,-690,-710,-730,-743,-743,-735,-733,-741,-746,-750,-753,-760,-785,-823,-860,-890,-916,-945],[-7400,-7400,-7400,-7400,-651,-667,-689,-718,-761,-808,-857,-915,-981,-1051,-1127,-1216,-1303,-1356,-1363,-1333,-1263,-1143,-999,-862,-739,-629,-536,-470,-448,-462,-498,-529,-533,-541,-556,-558,-538,-527,-525,-528,-534,-545,-560,-582,-605,-633,-676,-740,-810,-870,-921,-976,-1044,-1114,-1173,-1231,-1298,-1367,-1423,-1460,-1473,-1463,-1437,-1400,-1354,-1303,-1247,-1182,-1108,-1034,-970,-918,-874,-832,-790,-750,-719,-695,-678,-669,-669,-673,-675,-679,-692,-708,-724,-740,-750,-748,-741,-739,-743,-744,-745,-750,-759,-780,-810,-841,-872,-900,-934],[-7400,-7400,-7400,-7400,-7400,-668,-694,-728,-775,-830,-885,-943,-1007,-1070,-1139,-1221,-1298,-1342,-1343,-1306,-1227,-1102,-956,-817,-688,-578,-486,-418,-392,-403,-437,-470,-483,-491,-499,-495,-478,-475,-479,-485,-494,-511,-537,-568,-597,-628,-675,-744,-815,-874,-927,-985,-1056,-1130,-1193,-1250,-1313,-1375,-1426,-1456,-1465,-1454,-1432,-1403,-1365,-1317,-1265,-1207,-1141,-1072,-1012,-964,-922,-881,-839,-796,-762,-735,-716,-705,-700,-700,-699,-700,-708,-720,-734,-748,-757,-756,-749,-747,-748,-747,-747,-754,-766,-784,-805,-830,-858,-887,-925],[-7400,-7400,-7400,-7400,-7400,-671,-705,-746,-801,-864,-925,-986,-1046,-1101,-1163,-1236,-1298,-1328,-1319,-1274,-1186,-1058,-915,-776,-643,-531,-442,-372,-339,-346,-373,-404,-423,-436,-441,-438,-427,-432,-445,-459,-473,-495,-527,-564,-599,-633,-681,-751,-822,-881,-937,-1001,-1078,-1157,-1224,-1280,-1333,-1386,-1429,-1452,-1455,-1445,-1427,-1405,-1375,-1333,-1284,-1232,-1175,-1113,-1057,-1009,-967,-925,-883,-841,-805,-777,-755,-741,-730,-725,-721,-720,-722,-731,-741,-752,-760,-762,-759,-757,-756,-753,-754,-762,-777,-796,-812,-830,-856,-886,-924],[-7400,-7400,-7400,-7400,-7400,-679,-722,-775,-840,-909,-975,-1038,-1095,-1143,-1197,-1257,-1302,-1316,-1294,-1238,-1142,-1013,-877,-739,-604,-491,-404,-332,-291,-290,-307,-335,-356,-378,-389,-390,-388,-400,-425,-453,-476,-502,-536,-576,-613,-650,-698,-765,-833,-894,-956,-1027,-1110,-1193,-1260,-1312,-1354,-1392,-1423,-1439,-1441,-1432,-1418,-1405,-1385,-1351,-1306,-1259,-1207,-1152,-1101,-1054,-1009,-966,-924,-882,-843,-812,-788,-771,-756,-745,-737,-734,-734,-739,-744,-748,-757,-765,-769,-768,-765,-762,-762,-773,-794,-815,-829,-844,-868,-899,-934],[-7400,-7400,-7400,-7400,-7400,-694,-745,-812,-890,-963,-1029,-1091,-1143,-1185,-1231,-1277,-1305,-1302,-1266,-1200,-1100,-973,-843,-707,-571,-455,-368,-294,-248,-237,-242,-268,-291,-322,-344,-353,-359,-381,-420,-465,-500,-531,-567,-608,-648,-687,-734,-793,-855,-917,-986,-1064,-1149,-1229,-1290,-1335,-1364,-1383,-1398,-1410,-1417,-1414,-1407,-1402,-1391,-1367,-1329,-1284,-1234,-1183,-1137,-1094,-1049,-1004,-961,-916,-873,-838,-811,-791,-772,-755,-743,-738,-737,-738,-738,-739,-748,-763,-774,-777,-776,-773,-773,-787,-816,-840,-853,-868,-892,-921,-953],[-7400,-7400,-7400,-7400,-7400,-720,-778,-856,-944,-1017,-1078,-1134,-1181,-1220,-1259,-1292,-1304,-1284,-1235,-1162,-1059,-935,-810,-677,-540,-419,-328,-256,-206,-187,-187,-209,-234,-270,-304,-325,-341,-377,-431,-489,-537,-575,-616,-660,-704,-746,-790,-841,-895,-955,-1028,-1108,-1189,-1259,-1311,-1342,-1354,-1354,-1354,-1362,-1376,-1386,-1391,-1395,-1392,-1376,-1347,-1305,-1253,-1201,-1157,-1118,-1077,-1033,-989,-940,-893,-854,-823,-798,-776,-755,-740,-734,-731,-729,-726,-727,-737,-756,-773,-782,-786,-785,-785,-805,-841,-867,-880,-897,-923,-949,-976],[-7400,-7400,-7400,-7400,-7400,-761,-821,-900,-986,-1058,-1114,-1163,-1205,-1241,-1275,-1298,-1297,-1262,-1202,-1124,-1021,-901,-778,-648,-509,-379,-286,-217,-165,-144,-144,-162,-186,-224,-272,-307,-338,-390,-456,-523,-583,-632,-679,-728,-776,-821,-863,-909,-956,-1010,-1079,-1154,-1226,-1283,-1320,-1333,-1327,-1310,-1296,-1299,-1317,-1340,-1363,-1380,-1385,-1376,-1354,-1314,-1259,-1203,-1156,-1116,-1077,-1036,-992,-944,-897,-857,-823,-794,-769,-746,-731,-725,-721,-716,-712,-714,-725,-746,-767,-781,-792,-794,-796,-820,-861,-890,-907,-928,-954,-977,-998],[-7400,-7400,-7400,-7400,-7400,-815,-872,-941,-1017,-1083,-1135,-1178,-1215,-1248,-1278,-1294,-1284,-1239,-1170,-1087,-984,-869,-748,-620,-475,-339,-248,-181,-129,-108,-112,-126,-147,-191,-251,-301,-350,-416,-492,-567,-638,-697,-750,-801,-851,-897,-940,-984,-1027,-1075,-1134,-1198,-1257,-1300,-1317,-1309,-1285,-1256,-1232,-1228,-1246,-1277,-1316,-1352,-1370,-1369,-1349,-1308,-1250,-1189,-1135,-1088,-1045,-1006,-965,-920,-878,-840,-806,-777,-752,-732,-720,-717,-715,-709,-704,-705,-717,-737,-757,-773,-790,-799,-805,-830,-871,-904,-927,-951,-976,-995,-1008],[-7400,-7400,-7400,-7400,-7400,-877,-927,-983,-1043,-1098,-1144,-1182,-1215,-1246,-1271,-1283,-1268,-1217,-1142,-1055,-951,-840,-721,-594,-442,-306,-218,-148,-98,-79,-85,-100,-123,-177,-243,-306,-374,-451,-535,-620,-698,-762,-817,-868,-915,-961,-1006,-1050,-1092,-1135,-1184,-1235,-1278,-1303,-1300,-1272,-1234,-1197,-1167,-1158,-1173,-1207,-1257,-1313,-1349,-1356,-1336,-1289,-1226,-1161,-1101,-1045,-995,-954,-916,-877,-839,-805,-775,-749,-727,-712,-708,-711,-711,-706,-701,-700,-710,-729,-745,-761,-783,-800,-812,-835,-870,-903,-931,-958,-980,-994,-999],[-7400,-7400,-7400,-7400,-7400,-938,-979,-1022,-1067,-1109,-1146,-1179,-1210,-1238,-1260,-1267,-1249,-1196,-1119,-1029,-926,-817,-698,-571,-418,-285,-196,-120,-73,-56,-64,-86,-119,-183,-250,-322,-407,-488,-576,-669,-750,-816,-870,-915,-955,-998,-1046,-1094,-1139,-1181,-1222,-1258,-1283,-1290,-1270,-1229,-1181,-1138,-1105,-1094,-1107,-1142,-1199,-1269,-1323,-1340,-1319,-1266,-1197,-1128,-1063,-1001,-944,-899,-864,-829,-794,-764,-737,-714,-696,-688,-692,-700,-702,-699,-693,-692,-701,-716,-730,-747,-771,-793,-811,-831,-859,-889,-919,-945,-964,-974,-973],[-7400,-7400,-7400,-7400,-7400,-979,-1010,-1043,-1077,-1108,-1138,-1168,-1198,-1225,-1243,-1247,-1228,-1178,-1102,-1012,-912,-804,-686,-558,-408,-277,-179,-97,-55,-40,-50,-84,-133,-204,-269,-347,-439,-519,-605,-700,-781,-846,-896,-932,-962,-1000,-1053,-1111,-1163,-1207,-1241,-1263,-1271,-1262,-1231,-1182,-1130,-1083,-1048,-1036,-1049,-1085,-1146,-1226,-1294,-1323,-1304,-1247,-1173,-1099,-1030,-962,-901,-853,-818,-786,-754,-723,-698,-678,-665,-663,-671,-680,-683,-682,-679,-679,-688,-700,-712,-730,-754,-777,-796,-815,-840,-868,-896,-920,-935,-941,-936],[-7400,-7400,-7400,-7400,-7400,-983,-1007,-1033,-1061,-1088,-1115,-1145,-1177,-1204,-1222,-1225,-1208,-1162,-1090,-1003,-905,-800,-686,-559,-413,-279,-169,-84,-45,-32,-44,-89,-153,-227,-292,-373,-460,-536,-618,-708,-783,-844,-889,-917,-940,-975,-1032,-1099,-1161,-1210,-1240,-1253,-1248,-1226,-1185,-1133,-1079,-1031,-997,-985,-999,-1036,-1099,-1182,-1262,-1304,-1292,-1235,-1157,-1077,-1002,-932,-868,-818,-782,-750,-717,-685,-660,-644,-639,-641,-647,-653,-656,-659,-661,-666,-674,-683,-692,-708,-732,-756,-773,-791,-817,-845,-870,-887,-898,-901,-896],[-7400,-7400,-7400,-7400,-7400,-949,-970,-993,-1019,-1047,-1076,-1107,-1142,-1175,-1196,-1202,-1188,-1148,-1081,-997,-903,-802,-695,-572,-428,-291,-169,-78,-39,-29,-43,-94,-168,-242,-308,-389,-466,-538,-612,-691,-756,-810,-851,-879,-902,-937,-994,-1066,-1138,-1194,-1225,-1230,-1214,-1181,-1134,-1080,-1027,-981,-950,-941,-957,-995,-1057,-1139,-1225,-1280,-1281,-1228,-1147,-1061,-981,-908,-843,-794,-756,-721,-685,-652,-628,-617,-618,-621,-623,-626,-628,-633,-641,-648,-656,-663,-673,-689,-712,-736,-753,-769,-795,-822,-841,-852,-859,-861,-858],[-7400,-7400,-7400,-7400,-7400,-886,-910,-933,-960,-989,-1021,-1056,-1096,-1138,-1167,-1177,-1166,-1132,-1073,-996,-905,-809,-707,-589,-448,-309,-179,-80,-35,-26,-44,-97,-171,-244,-313,-389,-460,-527,-590,-656,-712,-760,-800,-832,-863,-903,-957,-1026,-1104,-1169,-1199,-1196,-1168,-1126,-1077,-1023,-972,-931,-907,-903,-923,-964,-1025,-1103,-1186,-1251,-1267,-1222,-1139,-1048,-964,-889,-826,-779,-740,-703,-664,-628,-604,-596,-599,-601,-601,-602,-604,-610,-617,-625,-633,-644,-657,-676,-700,-722,-735,-750,-775,-797,-811,-819,-823,-826,-828],[-7400,-7400,-7400,-7400,-7400,-804,-833,-862,-893,-926,-962,-1002,-1048,-1098,-1136,-1151,-1143,-1114,-1064,-996,-912,-820,-720,-605,-469,-329,-196,-87,-35,-24,-44,-95,-162,-233,-307,-377,-443,-506,-556,-613,-668,-714,-752,-788,-828,-876,-929,-993,-1074,-1143,-1169,-1155,-1115,-1065,-1016,-964,-916,-881,-865,-869,-895,-944,-1007,-1076,-1153,-1223,-1249,-1211,-1130,-1036,-949,-874,-815,-770,-733,-694,-651,-612,-585,-578,-579,-580,-581,-582,-584,-588,-593,-601,-611,-627,-645,-666,-690,-709,-718,-733,-757,-773,-783,-791,-796,-801,-806],[-7400,-7400,-7400,-7400,-7400,-718,-752,-789,-829,-869,-912,-958,-1009,-1062,-1106,-1125,-1120,-1096,-1056,-998,-922,-833,-732,-621,-490,-349,-213,-98,-36,-23,-42,-91,-147,-215,-292,-356,-416,-474,-516,-572,-632,-679,-717,-753,-800,-854,-909,-973,-1053,-1121,-1138,-1112,-1062,-1006,-954,-904,-859,-829,-821,-836,-872,-929,-996,-1060,-1131,-1200,-1229,-1195,-1117,-1025,-937,-862,-806,-765,-729,-690,-642,-597,-568,-557,-556,-559,-561,-561,-562,-565,-570,-578,-592,-613,-634,-657,-680,-694,-700,-715,-737,-751,-760,-769,-776,-783,-789],[-7400,-7400,-7400,-7400,-7400,-645,-683,-727,-775,-823,-876,-931,-984,-1036,-1079,-1102,-1101,-1081,-1048,-1001,-933,-845,-743,-633,-508,-366,-227,-107,-34,-19,-37,-84,-130,-193,-269,-326,-379,-434,-476,-534,-599,-651,-691,-730,-779,-837,-896,-962,-1040,-1098,-1103,-1066,-1009,-948,-894,-844,-802,-778,-777,-803,-849,-914,-984,-1049,-1117,-1183,-1210,-1176,-1102,-1016,-930,-855,-801,-761,-726,-685,-631,-580,-549,-535,-531,-534,-536,-533,-534,-539,-547,-558,-575,-598,-623,-647,-669,-679,-683,-694,-713,-729,-740,-750,-759,-766,-772],[-7400,-7400,-7400,-7400,-7400,-594,-636,-684,-736,-792,-855,-920,-977,-1021,-1055,-1078,-1082,-1068,-1041,-1002,-943,-855,-750,-638,-520,-377,-235,-109,-24,-9,-29,-73,-115,-171,-239,-291,-337,-391,-437,-497,-565,-622,-666,-710,-764,-823,-885,-955,-1025,-1065,-1055,-1009,-949,-889,-835,-789,-753,-735,-743,-776,-829,-897,-969,-1037,-1106,-1169,-1191,-1156,-1087,-1009,-927,-854,-800,-758,-719,-674,-614,-559,-526,-511,-505,-507,-507,-502,-503,-510,-522,-538,-558,-582,-607,-634,-656,-664,-665,-670,-682,-702,-718,-731,-741,-747,-755],[-7400,-7400,-7400,-7400,-7400,-567,-614,-665,-721,-784,-855,-927,-983,-1015,-1036,-1054,-1062,-1055,-1035,-1002,-947,-861,-753,-639,-525,-383,-237,-106,-11,7,-16,-57,-99,-149,-211,-259,-300,-355,-405,-464,-532,-591,-639,-689,-746,-805,-868,-937,-995,-1015,-990,-941,-884,-830,-782,-743,-715,-706,-723,-762,-815,-881,-953,-1023,-1093,-1154,-1174,-1139,-1074,-1002,-927,-857,-800,-753,-709,-658,-593,-535,-501,-485,-479,-480,-479,-474,-475,-483,-499,-522,-543,-566,-591,-617,-638,-644,-641,-640,-649,-672,-694,-708,-720,-729,-741],[-7400,-7400,-7400,-7400,-7400,-554,-607,-663,-726,-797,-872,-942,-988,-1005,-1012,-1024,-1037,-1040,-1028,-1002,-949,-864,-757,-643,-529,-390,-241,-107,-2,26,2,-37,-79,-130,-187,-238,-280,-335,-386,-443,-508,-566,-616,-669,-727,-785,-844,-904,-946,-950,-918,-870,-821,-776,-736,-705,-688,-690,-716,-759,-810,-872,-943,-1012,-1079,-1137,-1155,-1122,-1061,-995,-928,-861,-801,-748,-698,-639,-571,-513,-478,-461,-456,-456,-455,-452,-453,-462,-482,-508,-532,-553,-575,-596,-612,-616,-613,-610,-620,-645,-670,-686,-701,-713,-730],[-7400,-7400,-7400,-7400,-509,-549,-607,-671,-745,-823,-896,-951,-977,-980,-980,-990,-1009,-1023,-1021,-1002,-953,-870,-765,-649,-534,-399,-249,-115,2,43,24,-15,-57,-113,-171,-229,-277,-331,-381,-437,-497,-552,-602,-656,-712,-766,-818,-863,-888,-883,-850,-807,-766,-730,-700,-679,-671,-683,-718,-765,-816,-875,-942,-1006,-1066,-1118,-1134,-1102,-1047,-989,-928,-865,-802,-744,-686,-620,-551,-495,-460,-441,-435,-434,-434,-434,-436,-447,-468,-495,-519,-538,-554,-569,-579,-583,-583,-586,-600,-626,-651,-670,-687,-704,-724],[-7400,-7400,-7400,-7400,-504,-551,-614,-687,-771,-852,-913,-943,-946,-939,-938,-953,-980,-1005,-1014,-1002,-959,-877,-771,-651,-532,-402,-256,-126,0,56,42,4,-41,-103,-165,-232,-286,-340,-389,-444,-499,-546,-594,-649,-703,-749,-791,-819,-830,-819,-790,-753,-719,-693,-675,-664,-665,-686,-728,-780,-833,-890,-950,-1004,-1054,-1098,-1112,-1082,-1032,-980,-927,-867,-800,-735,-672,-603,-536,-483,-446,-425,-414,-410,-409,-412,-419,-433,-455,-480,-502,-516,-525,-534,-542,-549,-556,-566,-587,-613,-639,-662,-682,-703,-726],[-7400,-7400,-7400,-7400,-507,-561,-629,-709,-796,-867,-907,-914,-899,-888,-893,-916,-953,-990,-1008,-1003,-965,-884,-775,-650,-524,-397,-259,-135,-7,58,50,14,-34,-102,-171,-244,-303,-356,-406,-458,-504,-544,-589,-643,-691,-728,-756,-771,-772,-760,-736,-708,-682,-665,-658,-658,-667,-695,-744,-800,-855,-907,-958,-1003,-1041,-1077,-1093,-1068,-1020,-970,-920,-863,-793,-723,-658,-590,-525,-470,-433,-409,-393,-382,-379,-385,-399,-417,-438,-461,-479,-489,-493,-498,-505,-515,-528,-545,-572,-602,-630,-656,-682,-707,-734],[-7400,-7400,-7400,-7400,-521,-579,-649,-730,-807,-859,-877,-867,-847,-840,-854,-886,-933,-977,-1002,-1003,-970,-892,-781,-650,-518,-390,-259,-142,-18,50,46,12,-38,-112,-189,-263,-323,-375,-425,-473,-511,-544,-586,-633,-672,-697,-712,-718,-715,-705,-689,-670,-653,-644,-646,-655,-671,-703,-754,-812,-867,-916,-959,-995,-1024,-1055,-1075,-1057,-1011,-960,-910,-853,-782,-710,-646,-581,-513,-455,-416,-392,-370,-355,-350,-357,-375,-396,-417,-438,-452,-459,-463,-467,-474,-487,-501,-522,-556,-590,-621,-651,-682,-712,-744],[-7400,-7400,-7400,-7400,-542,-602,-672,-743,-801,-831,-831,-814,-798,-800,-824,-864,-917,-968,-996,-1002,-974,-900,-788,-653,-515,-384,-257,-147,-32,34,31,-3,-56,-135,-215,-285,-341,-392,-443,-487,-518,-547,-581,-617,-643,-657,-662,-663,-660,-657,-650,-639,-628,-625,-632,-645,-665,-698,-747,-805,-861,-910,-950,-978,-1001,-1030,-1054,-1044,-1002,-950,-898,-840,-770,-700,-637,-574,-504,-442,-401,-373,-347,-328,-321,-328,-347,-369,-390,-408,-421,-429,-435,-443,-453,-466,-481,-507,-546,-584,-617,-649,-682,-716,-752],[-7400,-7400,-7400,-7400,-564,-627,-690,-744,-780,-790,-778,-759,-750,-762,-795,-844,-905,-960,-992,-999,-971,-898,-785,-649,-507,-375,-253,-150,-47,9,3,-30,-87,-168,-244,-304,-352,-400,-453,-495,-523,-547,-570,-591,-606,-612,-612,-612,-613,-616,-618,-612,-604,-603,-611,-624,-645,-676,-720,-775,-834,-889,-930,-954,-972,-1001,-1028,-1024,-988,-940,-887,-827,-759,-693,-632,-569,-501,-439,-393,-359,-328,-305,-295,-299,-317,-337,-356,-372,-385,-397,-409,-423,-438,-454,-473,-506,-549,-588,-622,-654,-686,-721,-758],[-7400,-7400,-7400,-7400,-580,-641,-692,-728,-747,-744,-726,-708,-703,-719,-757,-814,-886,-949,-987,-996,-967,-891,-779,-644,-498,-366,-250,-156,-68,-23,-36,-68,-126,-202,-265,-318,-358,-402,-454,-494,-520,-537,-550,-559,-567,-569,-567,-568,-573,-580,-584,-581,-573,-573,-581,-594,-613,-642,-680,-731,-791,-852,-900,-925,-943,-973,-1003,-1003,-970,-926,-875,-814,-750,-689,-629,-568,-507,-448,-397,-353,-316,-288,-272,-271,-284,-303,-318,-332,-348,-366,-387,-408,-428,-449,-477,-517,-562,-603,-637,-666,-694,-728,-763],[-7400,-7400,-7400,-545,-593,-647,-684,-705,-712,-700,-677,-661,-659,-676,-717,-784,-868,-940,-983,-992,-957,-877,-762,-627,-481,-349,-243,-159,-87,-60,-80,-109,-166,-230,-280,-326,-362,-400,-445,-481,-504,-516,-523,-527,-531,-532,-528,-530,-538,-544,-545,-539,-533,-534,-542,-556,-577,-605,-640,-684,-738,-802,-860,-894,-916,-950,-983,-983,-950,-905,-855,-797,-739,-684,-629,-573,-518,-462,-406,-353,-307,-273,-250,-242,-251,-268,-284,-297,-315,-342,-372,-399,-422,-449,-486,-530,-577,-619,-654,-681,-706,-734,-764],[-7400,-7400,-7400,-547,-596,-642,-668,-681,-680,-662,-638,-623,-622,-638,-681,-757,-850,-929,-978,-989,-951,-865,-745,-606,-464,-334,-236,-162,-105,-96,-118,-141,-196,-249,-290,-328,-364,-396,-430,-458,-477,-486,-490,-493,-496,-496,-493,-495,-500,-501,-496,-488,-483,-485,-494,-509,-534,-566,-601,-640,-686,-748,-814,-860,-891,-930,-965,-964,-927,-878,-827,-774,-723,-674,-625,-576,-525,-470,-411,-350,-295,-253,-225,-213,-219,-236,-255,-271,-293,-326,-366,-397,-423,-453,-494,-541,-587,-629,-665,-693,-714,-737,-760],[-7400,-7400,-7400,-541,-589,-630,-651,-658,-652,-631,-606,-593,-592,-607,-652,-734,-834,-918,-971,-985,-946,-853,-723,-582,-448,-324,-230,-163,-120,-126,-141,-156,-211,-257,-292,-323,-360,-388,-409,-427,-442,-449,-451,-454,-459,-461,-458,-456,-455,-450,-439,-429,-424,-426,-433,-449,-480,-518,-557,-597,-640,-698,-765,-820,-864,-909,-943,-940,-900,-845,-792,-744,-697,-652,-609,-566,-516,-462,-401,-336,-273,-225,-196,-184,-188,-206,-229,-252,-280,-318,-362,-399,-429,-463,-504,-549,-592,-631,-666,-694,-714,-732,-748],[-7400,-7400,-7400,-529,-575,-614,-634,-639,-629,-603,-577,-565,-565,-581,-631,-722,-826,-912,-965,-976,-931,-828,-688,-549,-424,-309,-221,-162,-131,-142,-146,-157,-214,-258,-286,-312,-349,-372,-383,-394,-404,-409,-410,-415,-423,-426,-421,-413,-403,-391,-377,-365,-359,-360,-364,-380,-415,-460,-505,-550,-598,-655,-719,-778,-833,-883,-915,-910,-866,-808,-756,-710,-662,-615,-574,-534,-486,-432,-371,-303,-240,-192,-165,-157,-160,-177,-205,-237,-272,-314,-359,-400,-438,-476,-514,-552,-588,-622,-654,-680,-699,-714,-726],[-7400,-7400,-7400,-507,-554,-593,-614,-618,-605,-577,-551,-540,-540,-558,-614,-711,-820,-907,-957,-963,-911,-799,-653,-515,-398,-292,-212,-163,-140,-143,-138,-152,-211,-253,-277,-299,-329,-347,-355,-362,-369,-371,-374,-381,-388,-390,-381,-366,-348,-331,-315,-301,-295,-295,-299,-315,-353,-404,-452,-500,-554,-617,-681,-740,-800,-854,-885,-877,-830,-769,-718,-672,-617,-563,-520,-480,-434,-380,-319,-254,-196,-153,-132,-129,-137,-156,-188,-228,-268,-310,-355,-400,-444,-484,-516,-543,-571,-598,-624,-647,-665,-680,-690],[-7400,-7400,-7400,-479,-525,-565,-586,-589,-576,-552,-528,-517,-518,-539,-600,-701,-811,-899,-947,-948,-893,-776,-624,-486,-373,-276,-206,-166,-146,-141,-132,-152,-208,-245,-266,-284,-306,-320,-328,-335,-341,-343,-345,-351,-354,-350,-337,-316,-293,-273,-256,-242,-237,-242,-250,-269,-307,-358,-407,-455,-512,-582,-651,-711,-770,-824,-854,-845,-796,-735,-682,-630,-566,-503,-454,-411,-366,-313,-254,-196,-147,-113,-98,-103,-121,-145,-182,-226,-268,-311,-355,-400,-446,-482,-505,-521,-538,-557,-576,-596,-614,-631,-641],[-7400,-7400,-7400,-442,-489,-529,-551,-555,-545,-526,-507,-498,-499,-522,-586,-687,-798,-886,-932,-934,-878,-755,-601,-462,-352,-262,-204,-171,-150,-139,-134,-159,-205,-235,-253,-266,-282,-296,-305,-312,-318,-321,-321,-320,-317,-306,-288,-265,-241,-220,-203,-191,-192,-204,-220,-243,-281,-327,-374,-422,-482,-554,-627,-688,-744,-794,-823,-812,-765,-705,-648,-586,-514,-444,-386,-338,-291,-240,-187,-139,-101,-75,-69,-84,-112,-142,-181,-227,-271,-314,-358,-401,-440,-468,-482,-488,-494,-504,-518,-536,-555,-573,-584],[-7400,-7400,-367,-400,-448,-489,-514,-521,-515,-502,-488,-478,-479,-504,-568,-670,-782,-870,-917,-921,-862,-733,-578,-440,-332,-250,-204,-178,-155,-140,-138,-164,-198,-221,-236,-246,-259,-272,-281,-288,-293,-295,-291,-284,-273,-256,-236,-212,-190,-170,-156,-151,-158,-176,-201,-231,-267,-308,-351,-403,-465,-536,-606,-667,-721,-767,-791,-778,-733,-676,-615,-544,-465,-390,-327,-273,-222,-173,-127,-89,-59,-43,-47,-71,-105,-139,-180,-227,-272,-315,-356,-391,-422,-442,-449,-448,-445,-448,-459,-476,-496,-514,-524],[-7400,-7400,-322,-360,-408,-453,-481,-490,-487,-478,-466,-456,-459,-487,-554,-658,-771,-856,-903,-907,-839,-704,-549,-417,-314,-244,-210,-188,-162,-140,-139,-162,-187,-205,-216,-225,-235,-245,-253,-257,-260,-259,-252,-240,-223,-203,-182,-159,-138,-123,-115,-117,-130,-154,-185,-221,-259,-296,-338,-392,-454,-522,-586,-645,-698,-741,-759,-743,-700,-646,-582,-507,-425,-348,-281,-222,-168,-119,-79,-46,-22,-15,-30,-59,-94,-132,-175,-221,-264,-304,-337,-365,-389,-405,-409,-404,-396,-394,-403,-420,-441,-459,-467],[-7400,-7400,-286,-327,-375,-420,-449,-458,-457,-452,-442,-435,-442,-474,-546,-654,-765,-845,-892,-890,-814,-674,-524,-397,-302,-247,-224,-203,-171,-142,-138,-157,-176,-188,-195,-202,-207,-212,-217,-220,-220,-215,-205,-190,-171,-150,-127,-104,-85,-75,-75,-84,-103,-132,-168,-209,-249,-287,-329,-380,-441,-504,-565,-622,-677,-717,-729,-710,-667,-614,-550,-475,-396,-319,-249,-187,-130,-80,-41,-12,10,11,-10,-42,-78,-117,-162,-206,-246,-279,-304,-326,-347,-361,-365,-360,-352,-347,-353,-369,-390,-409,-417],[-7400,-7400,-258,-301,-348,-390,-416,-424,-425,-424,-419,-417,-428,-469,-550,-660,-763,-838,-882,-872,-786,-647,-505,-385,-303,-264,-247,-220,-181,-148,-142,-155,-166,-171,-172,-173,-174,-175,-177,-179,-176,-168,-155,-138,-117,-94,-69,-48,-33,-29,-35,-50,-75,-109,-150,-194,-236,-274,-315,-364,-422,-483,-543,-602,-659,-698,-705,-682,-637,-582,-520,-449,-374,-300,-229,-163,-104,-53,-14,16,35,34,11,-20,-57,-97,-142,-185,-220,-247,-268,-288,-305,-317,-322,-321,-315,-311,-315,-328,-347,-365,-372],[-7400,-194,-229,-273,-319,-358,-381,-390,-395,-399,-400,-400,-416,-464,-550,-655,-751,-826,-869,-855,-771,-642,-508,-395,-327,-296,-274,-237,-193,-159,-150,-155,-154,-151,-144,-140,-137,-134,-133,-132,-127,-117,-103,-84,-60,-34,-10,8,17,16,5,-15,-44,-83,-128,-174,-216,-255,-295,-343,-400,-462,-525,-588,-648,-684,-687,-659,-611,-555,-494,-425,-354,-284,-213,-147,-86,-35,4,34,54,53,32,3,-34,-76,-119,-159,-192,-217,-238,-258,-273,-281,-286,-289,-288,-287,-290,-299,-313,-326,-331],[-7400,-163,-204,-252,-297,-329,-350,-363,-373,-382,-385,-388,-410,-467,-554,-653,-745,-818,-856,-837,-757,-642,-521,-424,-371,-338,-303,-254,-208,-175,-160,-150,-138,-124,-112,-105,-98,-90,-84,-79,-73,-62,-46,-26,0,28,51,63,66,59,43,19,-14,-55,-101,-149,-193,-233,-274,-323,-384,-448,-513,-580,-639,-671,-669,-638,-589,-534,-472,-404,-337,-269,-199,-134,-74,-24,15,45,66,68,52,23,-16,-58,-97,-133,-165,-193,-218,-238,-250,-253,-258,-265,-270,-270,-273,-278,-285,-290,-293],[-105,-142,-190,-237,-275,-304,-327,-347,-364,-374,-374,-379,-407,-465,-550,-645,-734,-804,-838,-821,-754,-656,-553,-474,-427,-384,-334,-276,-225,-187,-162,-138,-114,-91,-76,-68,-56,-41,-29,-20,-12,0,16,37,63,91,111,118,114,101,79,51,15,-27,-75,-123,-169,-214,-258,-309,-373,-440,-506,-574,-629,-654,-646,-614,-568,-515,-454,-388,-323,-255,-186,-122,-64,-16,22,52,74,81,68,37,-6,-46,-79,-110,-143,-175,-204,-226,-235,-235,-238,-250,-257,-259,-261,-262,-261,-260,-259],[-87,-141,-189,-226,-258,-289,-320,-350,-365,-366,-363,-371,-401,-460,-545,-636,-720,-786,-819,-808,-757,-678,-595,-532,-482,-428,-366,-298,-237,-192,-155,-118,-84,-57,-40,-27,-8,13,30,44,55,66,82,102,126,151,168,172,162,141,114,83,44,-2,-52,-101,-151,-202,-251,-305,-370,-439,-505,-568,-615,-632,-618,-585,-543,-492,-435,-373,-309,-240,-170,-107,-52,-5,33,63,87,96,82,44,-3,-42,-69,-96,-131,-166,-197,-219,-228,-226,-230,-244,-253,-255,-254,-250,-243,-237,-232],[-94,-151,-189,-218,-251,-292,-333,-357,-358,-351,-349,-360,-392,-453,-533,-617,-695,-761,-797,-798,-763,-702,-638,-582,-527,-465,-390,-310,-241,-188,-140,-94,-55,-25,-4,18,45,72,93,111,124,135,148,165,186,208,222,222,205,177,146,113,71,18,-38,-90,-144,-200,-255,-312,-375,-441,-506,-562,-599,-608,-589,-553,-510,-461,-408,-351,-290,-221,-151,-89,-36,10,51,84,106,111,90,45,-4,-42,-69,-97,-131,-168,-198,-220,-230,-232,-237,-250,-260,-261,-256,-245,-232,-221,-213],[-115,-161,-188,-218,-259,-306,-338,-344,-338,-333,-336,-351,-385,-443,-514,-588,-666,-734,-777,-787,-764,-718,-666,-614,-555,-481,-394,-309,-236,-177,-122,-69,-26,7,35,66,100,131,155,177,193,203,213,227,243,259,270,266,241,205,172,137,90,29,-34,-91,-146,-204,-265,-324,-382,-445,-507,-555,-581,-582,-558,-516,-469,-419,-367,-314,-257,-192,-126,-68,-18,30,75,110,129,124,95,48,-1,-41,-74,-106,-141,-177,-207,-231,-245,-253,-261,-272,-280,-279,-269,-252,-233,-217,-206],[-134,-165,-190,-225,-268,-301,-314,-314,-315,-320,-330,-346,-379,-428,-486,-558,-639,-711,-760,-775,-760,-723,-678,-626,-559,-474,-382,-296,-223,-161,-103,-46,3,40,74,113,154,188,217,242,259,267,275,285,296,306,309,298,269,228,190,150,97,31,-37,-96,-149,-206,-269,-329,-386,-445,-502,-544,-562,-556,-526,-478,-424,-369,-313,-261,-209,-152,-95,-44,4,53,102,138,151,137,102,56,8,-34,-73,-112,-150,-187,-221,-248,-270,-286,-297,-307,-314,-311,-296,-272,-248,-228,-212],[-143,-167,-196,-230,-258,-272,-277,-287,-302,-316,-327,-344,-372,-408,-462,-538,-623,-697,-745,-762,-750,-718,-676,-619,-541,-450,-357,-274,-204,-143,-83,-23,29,72,112,157,202,242,275,303,320,328,334,339,346,348,341,322,290,248,203,154,96,29,-39,-96,-145,-200,-261,-323,-384,-442,-493,-529,-542,-529,-492,-438,-379,-316,-255,-200,-151,-102,-55,-11,33,83,130,164,172,151,113,70,24,-21,-64,-109,-152,-194,-233,-267,-295,-318,-335,-348,-357,-353,-333,-304,-275,-251,-228],[-145,-172,-201,-224,-234,-237,-247,-270,-294,-309,-320,-335,-355,-387,-443,-521,-604,-677,-729,-750,-741,-711,-665,-598,-512,-418,-328,-251,-185,-125,-64,-3,52,99,147,197,245,288,326,357,376,385,388,391,392,386,368,342,308,264,213,157,97,32,-32,-84,-132,-184,-243,-306,-373,-434,-480,-511,-519,-498,-455,-399,-335,-267,-201,-142,-92,-47,-6,34,75,120,162,190,192,168,129,88,42,-5,-51,-99,-147,-194,-238,-277,-308,-335,-357,-376,-392,-394,-376,-345,-311,-280,-250],[-153,-183,-204,-212,-209,-207,-222,-251,-274,-287,-299,-314,-334,-366,-420,-492,-573,-652,-712,-738,-730,-696,-641,-566,-476,-383,-300,-230,-169,-108,-47,14,70,122,176,231,281,328,369,401,423,434,437,437,435,422,393,360,323,277,223,165,108,47,-12,-63,-111,-163,-219,-280,-350,-416,-462,-488,-490,-463,-417,-360,-295,-225,-157,-96,-41,7,50,90,127,164,197,216,212,186,148,107,60,10,-39,-88,-138,-185,-228,-268,-301,-331,-357,-383,-410,-423,-413,-385,-349,-311,-276],[-170,-194,-199,-189,-174,-169,-185,-213,-234,-250,-266,-286,-309,-341,-387,-453,-538,-629,-696,-724,-714,-672,-606,-525,-434,-349,-275,-212,-154,-93,-33,27,83,139,198,255,308,358,400,433,457,471,475,474,468,450,415,376,335,288,236,182,129,73,17,-35,-86,-138,-192,-249,-319,-389,-437,-461,-460,-431,-383,-326,-262,-193,-127,-63,-1,55,106,147,180,208,233,243,232,203,167,126,77,24,-26,-74,-121,-163,-202,-239,-275,-308,-339,-373,-408,-434,-437,-418,-386,-345,-306],[-186,-191,-173,-145,-120,-113,-131,-160,-185,-205,-227,-252,-279,-310,-352,-421,-516,-613,-682,-708,-690,-636,-562,-477,-392,-317,-252,-196,-140,-81,-22,36,93,151,212,269,322,375,418,451,475,491,498,496,489,470,435,393,349,303,254,206,158,106,50,-7,-61,-114,-167,-221,-288,-356,-405,-430,-431,-403,-356,-301,-239,-175,-110,-44,25,91,147,189,217,241,260,264,247,217,181,140,91,38,-11,-55,-96,-132,-163,-197,-235,-272,-310,-351,-394,-429,-447,-444,-421,-383,-341],[-181,-164,-127,-90,-62,-55,-71,-102,-131,-155,-180,-208,-239,-271,-317,-392,-492,-591,-664,-692,-667,-603,-522,-438,-361,-295,-238,-187,-134,-77,-20,38,96,156,217,271,323,377,422,456,480,497,508,509,501,483,453,414,371,325,278,232,187,138,79,17,-41,-94,-147,-200,-262,-325,-370,-395,-399,-378,-337,-287,-230,-168,-105,-37,35,105,164,206,233,255,271,272,252,220,185,146,99,49,6,-29,-62,-92,-119,-150,-188,-228,-272,-323,-373,-418,-452,-467,-457,-425,-383],[-149,-119,-79,-46,-22,-12,-25,-54,-82,-107,-131,-158,-190,-227,-281,-363,-465,-570,-648,-674,-639,-568,-485,-405,-336,-280,-231,-185,-135,-80,-24,34,93,154,213,263,313,365,412,449,475,496,512,517,509,493,470,438,398,351,301,254,212,162,100,33,-27,-81,-133,-186,-244,-299,-336,-356,-362,-350,-321,-279,-228,-170,-109,-43,28,98,158,202,232,252,264,261,240,210,178,142,100,57,22,-2,-25,-49,-74,-104,-140,-180,-230,-292,-354,-408,-455,-486,-490,-468,-429],[-106,-78,-46,-24,-5,8,0,-25,-49,-70,-89,-109,-135,-175,-239,-329,-437,-550,-633,-655,-613,-538,-456,-383,-323,-274,-231,-188,-141,-90,-34,23,82,143,200,248,295,344,391,431,463,490,512,520,513,500,483,457,419,372,320,272,229,178,112,43,-18,-72,-123,-175,-228,-273,-300,-314,-320,-316,-299,-269,-225,-174,-119,-57,10,77,138,185,216,235,241,234,215,189,161,129,93,59,33,18,3,-16,-38,-66,-102,-141,-195,-266,-339,-402,-459,-501,-516,-507,-477],[-69,-47,-28,-16,-1,10,2,-19,-37,-49,-61,-73,-91,-133,-208,-308,-424,-541,-623,-635,-586,-511,-434,-368,-316,-273,-234,-194,-149,-100,-46,10,68,126,180,228,274,320,367,409,446,478,504,517,515,505,491,467,432,387,335,289,245,189,119,47,-14,-65,-112,-161,-207,-242,-261,-269,-273,-273,-265,-246,-213,-173,-127,-73,-12,51,111,158,189,204,206,198,180,160,136,107,78,52,32,18,8,-5,-23,-48,-81,-119,-176,-253,-331,-399,-461,-508,-534,-539,-521],[-45,-29,-19,-14,-5,1,-6,-22,-32,-38,-43,-52,-69,-112,-193,-300,-420,-536,-612,-618,-567,-493,-423,-364,-318,-279,-242,-203,-159,-111,-59,-5,50,105,157,205,251,298,344,386,425,461,491,510,514,507,495,473,440,398,350,306,262,201,125,50,-10,-56,-98,-141,-177,-200,-211,-216,-218,-220,-218,-207,-187,-161,-127,-84,-32,26,82,127,154,164,163,154,139,122,100,76,53,31,10,-6,-15,-24,-36,-54,-83,-120,-176,-251,-329,-399,-460,-509,-542,-561,-556],[-27,-16,-14,-14,-11,-9,-13,-21,-27,-29,-33,-43,-64,-111,-192,-301,-421,-532,-602,-605,-554,-484,-420,-367,-324,-287,-252,-213,-168,-120,-70,-18,34,86,136,184,231,279,325,367,406,444,477,501,510,507,497,476,447,407,361,321,277,214,134,58,1,-38,-72,-105,-130,-142,-146,-149,-154,-158,-158,-154,-146,-135,-116,-85,-44,6,57,97,120,125,119,106,89,73,53,31,10,-13,-37,-54,-64,-69,-75,-86,-108,-142,-192,-259,-332,-399,-458,-505,-540,-570,-579],[-9,-5,-8,-12,-12,-11,-13,-16,-20,-21,-26,-39,-66,-118,-199,-305,-424,-531,-594,-595,-547,-481,-423,-374,-333,-296,-261,-221,-176,-128,-78,-27,23,73,122,170,217,266,311,353,393,431,465,491,504,504,497,480,452,414,368,328,287,226,149,77,28,-1,-24,-46,-61,-63,-63,-69,-79,-88,-91,-89,-89,-92,-90,-75,-45,-3,42,76,93,93,81,60,38,17,-5,-28,-51,-77,-102,-119,-127,-129,-131,-136,-152,-181,-221,-273,-336,-400,-458,-502,-537,-574,-593],[4,6,2,-3,-5,-5,-5,-7,-11,-16,-22,-35,-64,-120,-201,-307,-425,-528,-586,-588,-546,-486,-432,-386,-343,-306,-269,-227,-181,-133,-82,-32,19,69,117,165,214,262,306,347,389,427,459,484,499,503,499,484,458,420,374,332,294,242,174,113,76,61,50,38,31,33,32,20,2,-13,-19,-18,-21,-35,-49,-48,-29,4,40,68,78,72,54,26,-5,-33,-62,-93,-121,-149,-175,-191,-196,-195,-194,-197,-207,-230,-261,-298,-347,-404,-462,-508,-545,-581,-605],[13,16,14,11,8,7,6,3,-4,-11,-19,-31,-59,-115,-200,-308,-426,-527,-580,-584,-549,-496,-446,-399,-355,-314,-274,-230,-183,-133,-81,-28,24,75,124,171,220,268,312,354,396,434,463,485,500,506,504,492,467,431,386,343,307,265,211,165,143,141,142,138,134,135,128,108,85,65,55,54,49,30,8,-3,6,28,54,72,75,64,40,5,-33,-69,-109,-150,-186,-217,-244,-262,-267,-265,-263,-264,-272,-291,-316,-341,-375,-422,-476,-525,-563,-597,-621],[18,24,27,27,25,21,18,13,3,-8,-16,-29,-58,-116,-207,-316,-432,-528,-577,-580,-550,-505,-458,-411,-364,-320,-274,-226,-177,-124,-70,-14,41,94,142,189,238,287,331,374,416,450,476,496,509,515,515,504,482,450,408,367,335,301,260,228,219,227,235,237,235,230,215,190,165,143,128,124,116,96,72,56,56,67,80,87,83,67,39,-1,-44,-87,-135,-188,-233,-270,-301,-325,-336,-338,-337,-338,-346,-363,-384,-402,-425,-459,-503,-548,-586,-618,-637],[21,31,39,44,42,34,28,23,9,-6,-16,-31,-63,-124,-213,-318,-430,-524,-572,-578,-554,-515,-471,-422,-373,-324,-272,-219,-166,-111,-53,6,65,120,168,215,265,314,361,406,445,475,497,515,525,531,531,523,505,478,441,403,375,349,319,298,297,308,320,325,325,315,293,265,240,216,198,189,178,159,137,121,114,114,113,108,98,80,48,4,-43,-89,-140,-198,-253,-299,-337,-370,-394,-406,-411,-415,-424,-440,-456,-469,-483,-506,-539,-576,-611,-639,-653],[25,39,52,63,58,43,35,27,8,-9,-20,-39,-78,-142,-225,-322,-429,-519,-568,-576,-557,-523,-479,-427,-375,-322,-265,-207,-150,-92,-31,31,93,149,199,248,298,349,397,443,481,504,521,535,544,550,554,550,536,512,479,447,423,403,382,369,371,381,391,398,400,391,368,340,315,290,269,256,241,222,203,187,174,162,149,133,118,96,60,13,-38,-86,-134,-190,-251,-306,-352,-395,-431,-457,-472,-482,-493,-507,-519,-528,-537,-552,-575,-606,-636,-658,-667],[30,46,63,75,67,49,37,25,4,-14,-25,-45,-90,-153,-227,-316,-419,-510,-563,-575,-562,-532,-486,-432,-377,-320,-259,-196,-136,-76,-13,53,117,175,230,282,335,384,432,479,514,533,544,555,563,570,578,579,568,546,518,492,474,458,443,437,439,447,455,461,465,461,444,419,395,370,347,330,311,288,267,250,230,206,181,158,136,109,69,17,-38,-86,-130,-182,-244,-303,-356,-405,-448,-485,-511,-528,-541,-555,-566,-574,-582,-592,-609,-633,-660,-678,-682],[34,49,65,74,66,49,36,20,-2,-20,-30,-52,-98,-160,-231,-317,-417,-506,-559,-573,-563,-534,-487,-432,-376,-316,-252,-187,-125,-64,1,69,136,198,257,315,369,418,463,507,541,557,565,572,581,591,602,606,595,574,553,538,524,510,498,495,498,507,516,521,525,526,516,498,475,449,424,404,381,352,325,302,273,239,205,175,147,114,68,11,-47,-95,-138,-187,-245,-303,-357,-408,-453,-493,-524,-546,-563,-580,-594,-605,-615,-625,-639,-659,-680,-695,-696],[38,48,57,62,56,44,33,16,-7,-25,-35,-56,-104,-168,-241,-328,-425,-509,-557,-569,-559,-529,-482,-426,-370,-311,-247,-181,-118,-57,8,77,146,213,277,339,396,445,486,526,558,575,581,587,599,613,626,631,620,601,587,580,571,556,545,542,548,561,573,577,582,585,580,566,545,517,488,464,440,406,369,337,300,257,215,179,144,106,55,-7,-67,-116,-160,-207,-257,-308,-359,-407,-448,-484,-515,-538,-559,-581,-602,-619,-634,-648,-663,-679,-696,-708,-708],[39,45,46,47,43,37,30,15,-10,-29,-38,-58,-106,-174,-250,-338,-432,-511,-554,-564,-552,-521,-474,-419,-365,-309,-247,-180,-117,-57,5,74,145,215,282,347,407,457,499,537,570,587,592,599,614,632,649,655,646,629,621,618,611,596,584,583,593,610,623,628,633,636,631,618,597,566,532,505,481,444,398,355,311,260,211,166,127,86,34,-30,-92,-143,-187,-231,-272,-314,-357,-399,-433,-462,-488,-513,-538,-564,-591,-615,-637,-658,-676,-692,-706,-716,-719],[38,41,39,37,34,30,25,12,-13,-33,-42,-63,-112,-183,-263,-351,-442,-514,-551,-557,-541,-508,-461,-408,-358,-306,-245,-179,-117,-60,-2,64,133,202,269,335,398,454,501,542,574,591,598,607,625,647,668,677,672,661,657,654,645,630,620,623,638,657,669,672,675,675,667,654,633,600,562,531,504,465,412,359,307,251,194,142,101,62,12,-49,-110,-161,-204,-243,-278,-311,-345,-377,-404,-428,-454,-481,-510,-541,-571,-601,-631,-658,-680,-697,-711,-722,-728],[34,36,34,31,27,22,17,5,-18,-36,-46,-70,-120,-192,-277,-367,-453,-517,-547,-547,-526,-488,-442,-395,-349,-300,-240,-174,-115,-63,-11,48,112,176,241,307,374,438,492,535,567,586,596,609,629,655,679,693,693,689,688,684,672,658,652,658,676,697,707,706,704,701,692,679,659,626,585,550,519,476,417,356,298,237,175,122,81,44,1,-53,-109,-158,-199,-234,-266,-296,-323,-344,-363,-387,-420,-455,-489,-522,-555,-589,-623,-655,-681,-700,-715,-728,-736],[28,29,28,25,19,12,8,-1,-20,-35,-44,-69,-119,-194,-284,-378,-459,-514,-539,-535,-509,-469,-424,-383,-343,-294,-234,-171,-117,-70,-24,28,84,142,204,270,341,410,469,514,546,568,585,604,628,655,682,700,705,705,705,701,690,678,675,683,700,719,727,724,720,716,708,696,677,644,603,565,531,484,421,355,293,232,172,119,79,46,9,-35,-84,-130,-170,-205,-239,-270,-293,-306,-321,-350,-392,-437,-476,-511,-547,-583,-621,-655,-682,-702,-720,-734,-743],[20,20,20,17,9,3,0,-6,-19,-29,-37,-61,-114,-193,-289,-384,-459,-507,-527,-521,-492,-451,-410,-373,-337,-289,-230,-172,-124,-82,-39,7,57,110,167,229,298,368,428,475,510,539,565,593,621,649,677,697,704,705,705,704,698,690,689,695,708,722,729,727,724,719,712,703,685,653,611,572,537,490,427,361,302,246,190,139,99,68,37,1,-40,-85,-128,-168,-206,-239,-262,-277,-295,-327,-375,-426,-469,-508,-545,-584,-623,-658,-683,-703,-721,-737,-748],[13,12,12,9,2,-3,-4,-8,-17,-23,-32,-60,-120,-207,-304,-392,-459,-501,-515,-504,-474,-437,-399,-365,-329,-283,-228,-179,-137,-96,-55,-12,35,83,134,188,249,313,373,423,465,501,538,575,607,635,662,681,690,693,694,695,694,691,692,697,706,716,720,720,717,712,704,696,680,649,608,567,532,489,433,373,322,273,222,174,134,102,74,43,6,-37,-84,-130,-174,-209,-235,-259,-285,-321,-368,-419,-465,-507,-546,-586,-625,-659,-681,-699,-717,-734,-748],[11,8,7,6,2,-1,-2,-6,-14,-20,-36,-74,-142,-233,-322,-398,-456,-490,-500,-489,-462,-429,-394,-361,-324,-279,-233,-192,-152,-111,-71,-29,14,58,103,150,201,257,314,368,416,460,503,545,581,611,637,657,669,676,679,681,681,684,687,692,700,708,711,710,707,699,689,680,664,633,591,551,516,479,432,382,339,297,252,208,169,137,107,76,43,3,-44,-96,-146,-184,-214,-246,-283,-321,-364,-412,-459,-504,-545,-585,-622,-652,-672,-689,-707,-726,-745],[16,9,8,9,6,3,1,-5,-13,-26,-55,-103,-178,-263,-336,-397,-443,-471,-483,-476,-455,-428,-396,-362,-323,-281,-242,-204,-165,-125,-86,-47,-7,33,74,117,162,209,261,315,367,414,460,503,542,576,605,628,645,658,665,666,668,673,679,686,694,700,702,700,695,685,672,659,638,604,563,525,492,458,420,380,344,307,268,229,193,159,127,95,63,28,-15,-68,-123,-165,-200,-239,-281,-321,-359,-403,-450,-498,-542,-580,-614,-641,-660,-677,-697,-718,-742],[27,17,14,10,3,0,-3,-10,-21,-44,-82,-139,-216,-287,-340,-384,-421,-450,-467,-466,-452,-429,-400,-364,-325,-286,-249,-212,-173,-135,-98,-61,-25,12,51,92,133,173,217,267,319,367,411,454,495,533,568,597,620,640,653,657,658,664,673,683,690,693,692,687,679,668,653,634,606,568,527,492,458,424,392,361,332,300,266,233,200,166,133,101,69,36,-4,-56,-111,-157,-195,-237,-281,-319,-355,-395,-441,-491,-537,-575,-607,-633,-652,-671,-693,-717,-741],[38,25,12,-2,-10,-12,-14,-21,-38,-67,-108,-171,-241,-293,-331,-367,-403,-436,-455,-458,-449,-430,-400,-363,-325,-286,-248,-210,-172,-137,-103,-69,-35,0,36,75,113,149,186,229,276,322,365,407,449,490,531,567,596,623,643,651,652,658,669,682,688,687,680,667,655,645,630,607,571,528,489,454,418,382,352,326,302,276,249,222,192,160,129,99,65,28,-13,-62,-115,-159,-198,-241,-283,-319,-354,-394,-441,-490,-536,-575,-608,-634,-655,-675,-699,-723,-745],[40,18,-5,-19,-23,-24,-26,-35,-53,-78,-120,-182,-240,-282,-318,-357,-397,-429,-447,-452,-445,-425,-394,-357,-317,-277,-238,-199,-164,-130,-98,-65,-32,1,35,70,104,136,169,206,247,289,330,372,415,459,503,543,576,609,635,646,650,656,666,678,684,679,664,644,629,619,606,579,535,486,446,411,374,336,304,278,258,240,219,196,169,140,113,86,52,10,-36,-84,-131,-172,-209,-248,-286,-322,-359,-402,-450,-497,-544,-587,-621,-648,-670,-691,-714,-736,-755],[27,0,-18,-25,-28,-30,-33,-41,-55,-76,-120,-178,-229,-271,-312,-355,-397,-428,-443,-446,-439,-417,-384,-344,-302,-260,-220,-183,-148,-115,-82,-48,-14,18,49,80,109,137,168,202,239,278,317,358,401,446,491,531,566,600,629,645,652,657,662,670,674,666,647,622,605,596,581,549,496,441,399,366,329,291,257,228,209,195,177,154,129,105,81,57,26,-18,-67,-115,-158,-194,-228,-262,-295,-330,-371,-419,-469,-516,-564,-610,-645,-670,-691,-711,-732,-751,-768],[9,-10,-16,-20,-23,-25,-29,-37,-48,-72,-116,-169,-216,-261,-306,-352,-395,-424,-439,-443,-433,-409,-373,-331,-286,-243,-202,-165,-130,-94,-56,-20,15,47,76,104,130,156,185,218,253,291,329,369,412,454,494,531,564,596,626,647,657,657,656,658,658,650,630,605,588,576,553,509,451,394,352,321,286,249,214,183,161,144,123,100,78,56,33,9,-19,-59,-108,-155,-194,-227,-259,-289,-316,-349,-394,-446,-497,-546,-596,-640,-672,-694,-712,-728,-745,-764,-780],[-4,-11,-12,-13,-11,-11,-18,-28,-43,-74,-117,-163,-207,-251,-296,-343,-386,-416,-434,-439,-428,-402,-364,-319,-271,-225,-183,-145,-106,-66,-25,13,48,80,110,138,164,192,221,253,287,323,360,401,442,479,511,541,570,598,624,646,658,657,650,646,642,635,618,592,572,553,517,462,402,348,309,279,243,206,173,141,114,91,65,38,16,-5,-29,-52,-77,-110,-155,-201,-240,-273,-305,-331,-352,-383,-428,-482,-536,-586,-632,-670,-696,-714,-727,-739,-753,-771,-786],[-13,-13,-10,-2,6,6,-4,-18,-40,-73,-113,-154,-195,-236,-278,-324,-368,-404,-429,-437,-427,-401,-360,-310,-258,-210,-165,-124,-81,-37,5,44,80,114,146,177,208,239,270,301,333,367,403,441,479,510,535,559,582,602,621,639,652,652,644,637,631,626,611,583,556,527,479,418,360,313,275,240,200,161,127,94,65,37,6,-27,-53,-76,-96,-116,-137,-165,-206,-252,-294,-331,-364,-386,-403,-430,-473,-526,-581,-628,-665,-693,-712,-726,-735,-744,-756,-772,-786],[-22,-16,-4,12,23,21,9,-9,-34,-67,-104,-141,-178,-216,-256,-300,-346,-390,-423,-436,-427,-400,-355,-301,-245,-193,-146,-101,-56,-10,33,73,111,148,183,219,255,291,325,356,386,416,448,483,517,542,561,579,595,608,619,631,642,645,638,631,627,621,605,571,537,500,449,389,335,289,245,202,156,113,76,44,16,-14,-52,-93,-126,-148,-164,-179,-196,-222,-261,-307,-353,-395,-427,-447,-462,-487,-525,-572,-621,-661,-688,-706,-719,-728,-734,-741,-751,-765,-776],[-22,-11,7,26,39,34,19,1,-23,-53,-88,-124,-157,-192,-230,-273,-322,-374,-416,-436,-429,-400,-352,-294,-235,-181,-131,-84,-37,10,56,99,140,180,219,259,301,341,376,406,435,464,493,524,553,574,589,601,609,614,620,628,636,638,634,630,627,619,596,554,512,473,426,372,321,271,218,168,118,70,28,-3,-29,-61,-105,-154,-192,-216,-231,-244,-259,-283,-320,-365,-412,-453,-483,-502,-519,-540,-570,-608,-647,-678,-697,-708,-714,-718,-721,-726,-733,-743,-752],[-6,7,25,44,53,44,27,10,-11,-40,-75,-109,-140,-173,-210,-253,-305,-362,-411,-434,-426,-394,-344,-284,-224,-169,-119,-71,-22,28,76,122,166,208,250,294,338,381,417,448,477,505,532,562,589,608,618,623,624,623,624,628,633,636,634,631,629,618,586,535,486,446,405,359,307,251,193,140,88,35,-8,-38,-66,-102,-150,-201,-242,-273,-296,-310,-323,-346,-381,-422,-464,-497,-521,-540,-559,-578,-599,-624,-653,-678,-694,-700,-701,-700,-698,-699,-702,-708,-716],[23,35,51,65,69,55,36,21,2,-26,-62,-95,-127,-160,-197,-242,-296,-356,-407,-431,-422,-389,-338,-279,-219,-165,-114,-64,-13,39,90,139,185,229,274,320,367,410,448,481,511,540,566,595,621,639,646,645,640,634,632,633,636,638,637,634,631,616,578,522,468,425,387,344,290,229,171,118,64,10,-32,-63,-96,-139,-186,-231,-271,-312,-347,-367,-381,-403,-433,-467,-499,-523,-541,-559,-580,-597,-609,-624,-645,-667,-682,-686,-683,-678,-673,-668,-666,-668,-675],[56,68,79,87,86,70,49,33,17,-11,-47,-82,-115,-152,-195,-243,-296,-354,-404,-427,-418,-386,-336,-278,-219,-164,-113,-62,-9,45,97,148,196,242,289,338,386,431,471,506,538,567,594,621,646,662,669,666,656,646,641,640,641,641,639,635,630,613,575,519,463,415,375,330,273,211,154,101,46,-6,-46,-81,-123,-169,-211,-247,-283,-328,-373,-401,-420,-441,-466,-492,-515,-534,-548,-564,-584,-600,-608,-617,-633,-653,-667,-669,-663,-655,-647,-638,-631,-630,-634],[84,96,105,109,103,85,63,47,31,4,-34,-72,-109,-150,-201,-255,-308,-360,-403,-422,-412,-379,-330,-273,-215,-161,-110,-58,-5,50,104,155,204,252,300,349,398,445,487,525,559,588,614,640,661,676,684,683,671,657,650,648,647,644,639,633,626,610,576,524,466,415,370,321,262,201,145,93,39,-12,-54,-95,-142,-187,-224,-255,-287,-329,-376,-410,-433,-455,-477,-497,-516,-531,-544,-560,-576,-589,-599,-608,-621,-638,-651,-651,-640,-629,-620,-610,-600,-595,-597],[103,116,125,129,122,103,80,63,47,22,-16,-59,-103,-150,-205,-264,-320,-368,-403,-417,-406,-374,-326,-270,-213,-160,-110,-59,-5,51,106,159,208,256,304,354,403,452,497,538,572,600,625,648,666,679,689,690,678,664,657,654,650,645,636,627,619,607,580,531,472,419,370,317,259,200,145,96,44,-7,-54,-102,-150,-191,-225,-257,-287,-324,-365,-400,-425,-448,-469,-486,-502,-514,-526,-540,-553,-565,-579,-594,-607,-622,-633,-630,-614,-598,-588,-579,-569,-564,-567],[119,132,141,146,139,120,97,79,62,37,-3,-49,-100,-154,-211,-270,-328,-376,-404,-410,-395,-361,-312,-256,-202,-152,-104,-55,-2,54,110,163,212,259,307,355,405,455,502,544,578,603,626,645,659,670,680,682,674,664,660,656,651,644,633,621,611,602,582,536,477,423,373,319,263,204,149,103,56,5,-47,-99,-146,-184,-218,-252,-283,-315,-350,-380,-404,-426,-445,-459,-469,-478,-488,-501,-514,-527,-546,-569,-588,-602,-609,-603,-586,-567,-555,-545,-537,-537,-546],[131,146,155,158,153,136,114,95,75,50,10,-38,-93,-154,-212,-267,-323,-375,-403,-404,-384,-346,-295,-240,-188,-142,-97,-51,-1,54,110,164,214,260,305,353,404,454,503,545,577,598,615,629,640,650,660,663,660,657,657,656,652,643,629,614,602,595,577,535,477,425,379,327,272,213,155,109,66,19,-32,-85,-130,-168,-204,-239,-271,-300,-330,-357,-377,-393,-405,-412,-418,-424,-434,-448,-463,-481,-505,-535,-562,-575,-577,-570,-555,-537,-523,-513,-509,-516,-535],[145,158,166,168,163,148,127,108,86,57,15,-34,-88,-152,-214,-265,-316,-369,-401,-398,-371,-327,-273,-217,-168,-126,-85,-42,6,58,113,166,215,260,304,351,400,451,499,540,569,585,595,603,611,621,632,639,642,646,651,653,651,642,626,608,594,584,567,529,476,427,384,336,284,225,164,115,72,31,-12,-61,-104,-142,-179,-217,-249,-277,-305,-330,-343,-349,-350,-350,-352,-359,-372,-391,-413,-437,-464,-498,-530,-543,-540,-533,-521,-505,-493,-488,-490,-506,-533],[155,168,176,177,172,158,137,119,98,65,21,-30,-84,-146,-211,-261,-306,-358,-395,-395,-363,-314,-256,-198,-149,-110,-73,-33,11,60,112,164,213,257,301,347,396,445,491,529,554,564,568,571,576,586,601,615,625,635,644,650,649,640,623,604,588,575,558,523,476,429,386,341,293,238,179,127,82,44,10,-30,-70,-106,-145,-185,-220,-248,-275,-295,-302,-296,-287,-281,-283,-293,-311,-336,-367,-399,-430,-464,-497,-509,-503,-493,-483,-472,-467,-471,-483,-505,-537],[161,174,182,183,180,166,144,124,104,71,26,-25,-80,-143,-208,-259,-301,-350,-390,-393,-359,-305,-242,-182,-131,-92,-57,-20,19,62,110,160,209,254,298,344,391,437,479,511,531,538,537,536,539,550,571,592,610,624,636,644,645,636,619,602,586,572,553,524,481,434,389,344,300,251,199,149,102,66,37,5,-30,-65,-103,-144,-182,-212,-235,-249,-250,-239,-224,-213,-215,-231,-255,-285,-323,-363,-399,-433,-464,-476,-467,-455,-447,-443,-445,-459,-481,-510,-544],[165,174,183,186,183,173,151,126,103,72,31,-16,-72,-137,-201,-253,-296,-344,-385,-391,-359,-302,-236,-173,-119,-78,-42,-8,26,62,105,152,200,247,293,339,384,425,460,487,502,506,502,500,504,519,545,571,593,610,625,634,635,627,615,603,589,573,554,530,491,443,395,350,307,265,223,179,135,100,74,45,13,-21,-58,-97,-133,-164,-183,-190,-189,-179,-164,-153,-155,-173,-201,-236,-281,-328,-368,-403,-431,-441,-432,-420,-413,-415,-427,-450,-481,-516,-552],[174,179,186,187,183,174,155,127,100,70,34,-8,-62,-127,-192,-246,-292,-341,-380,-388,-357,-302,-235,-169,-113,-67,-29,3,32,62,98,142,189,236,283,328,371,407,436,457,469,470,466,464,472,492,520,548,571,590,607,617,619,615,611,606,594,576,557,539,505,456,406,360,319,282,248,210,174,144,117,88,57,24,-12,-45,-76,-104,-119,-123,-124,-118,-107,-100,-104,-121,-151,-192,-243,-295,-340,-376,-398,-402,-394,-384,-381,-389,-411,-445,-484,-522,-559],[192,196,200,197,187,175,157,131,100,70,37,-3,-54,-116,-180,-238,-289,-337,-376,-383,-356,-304,-240,-173,-113,-63,-23,10,35,59,90,130,174,219,264,308,351,385,410,428,437,436,431,431,441,463,493,521,544,565,582,594,599,602,607,608,598,577,559,546,520,475,425,380,339,303,272,241,212,189,165,136,105,72,38,10,-16,-39,-52,-57,-61,-59,-53,-53,-60,-77,-109,-155,-210,-266,-315,-349,-365,-362,-353,-347,-348,-363,-398,-445,-489,-527,-562],[213,219,224,218,200,183,166,140,107,73,37,-4,-53,-109,-171,-233,-289,-337,-372,-378,-355,-310,-249,-182,-119,-65,-22,10,34,54,81,117,157,196,237,280,324,359,383,399,407,405,401,402,412,434,463,491,514,535,553,568,578,587,598,604,597,578,562,552,533,496,452,409,367,330,299,272,250,232,214,189,161,128,94,66,42,20,7,1,-5,-4,-3,-9,-18,-39,-75,-124,-182,-238,-287,-320,-331,-325,-315,-313,-319,-341,-388,-445,-491,-528,-562],[230,239,246,241,218,196,178,154,119,78,33,-14,-59,-107,-168,-234,-294,-340,-369,-373,-352,-314,-257,-191,-127,-70,-25,7,31,50,73,105,141,174,208,248,291,327,352,369,377,375,372,373,382,403,432,459,483,503,522,539,554,567,581,592,591,578,565,557,545,518,481,442,401,362,331,308,289,275,263,245,222,189,153,124,97,73,58,51,48,48,45,37,25,-2,-46,-99,-155,-209,-256,-286,-296,-291,-285,-288,-300,-328,-381,-440,-485,-521,-558],[241,249,256,255,235,210,190,166,131,85,30,-23,-66,-106,-162,-232,-298,-344,-367,-367,-349,-316,-265,-201,-137,-78,-32,1,25,45,66,94,125,154,182,217,256,291,316,333,342,343,342,340,346,367,397,426,450,469,489,510,526,540,556,571,577,574,567,561,555,537,505,471,435,398,369,349,330,317,307,295,276,246,210,179,152,127,110,103,102,99,91,79,65,31,-20,-76,-130,-182,-225,-252,-261,-260,-262,-271,-289,-323,-377,-432,-472,-510,-551],[246,252,256,255,242,219,194,168,134,86,25,-34,-75,-109,-159,-230,-299,-347,-366,-362,-343,-312,-265,-203,-141,-86,-41,-7,18,38,59,83,110,135,160,190,223,254,278,294,302,307,309,304,306,327,359,390,414,433,454,478,495,509,525,543,555,561,562,562,561,548,523,494,463,431,408,390,370,353,342,331,316,290,257,228,203,182,166,159,155,146,131,114,93,56,3,-53,-108,-157,-198,-222,-229,-231,-240,-256,-279,-317,-370,-423,-463,-501,-544],[249,252,251,249,240,221,195,166,131,80,16,-45,-83,-112,-160,-228,-297,-344,-363,-357,-336,-306,-260,-201,-144,-94,-52,-20,6,28,47,67,91,117,142,167,193,219,240,253,260,268,274,270,270,289,321,353,379,399,419,443,464,478,495,514,530,543,551,557,560,554,536,512,486,461,442,426,406,385,370,359,345,323,295,268,249,235,224,215,205,189,167,142,113,74,25,-30,-85,-134,-172,-194,-200,-204,-217,-237,-262,-301,-357,-413,-457,-497,-538],[253,253,249,243,235,218,193,163,125,70,2,-56,-90,-117,-164,-231,-295,-340,-360,-354,-332,-298,-252,-199,-147,-102,-65,-35,-9,13,29,46,70,99,126,146,164,181,198,209,217,226,236,237,240,258,287,318,347,369,385,409,434,452,470,490,510,527,539,549,556,557,548,531,508,488,474,459,440,420,404,390,377,357,332,310,295,289,281,269,254,232,202,168,129,87,41,-10,-64,-112,-146,-166,-172,-177,-190,-210,-236,-279,-338,-400,-451,-492,-532],[260,258,253,244,233,215,189,158,117,57,-12,-66,-96,-123,-170,-235,-293,-334,-355,-352,-329,-293,-248,-199,-152,-112,-79,-51,-26,-5,8,23,47,79,106,123,133,143,155,164,173,185,198,206,215,233,259,288,319,343,357,380,408,432,453,476,498,517,531,542,552,561,562,552,534,518,506,493,476,460,445,431,415,397,376,358,346,341,334,319,301,276,240,196,147,98,51,1,-48,-89,-117,-135,-143,-148,-160,-181,-211,-259,-321,-385,-442,-488,-528],[271,268,261,250,234,212,184,151,107,45,-22,-71,-100,-127,-174,-237,-292,-329,-350,-349,-326,-289,-246,-202,-160,-124,-94,-69,-45,-26,-12,2,25,54,79,95,102,108,115,123,135,151,165,179,195,214,237,264,295,322,340,361,388,416,443,469,493,512,526,536,549,565,577,574,562,550,541,531,517,503,489,475,458,441,424,409,399,392,380,363,345,318,279,229,171,113,60,10,-33,-64,-86,-102,-114,-121,-133,-156,-192,-245,-308,-373,-435,-486,-527],[284,281,270,254,235,211,183,147,100,40,-20,-65,-96,-125,-173,-235,-287,-322,-344,-345,-325,-290,-250,-209,-172,-138,-110,-86,-65,-45,-30,-16,2,24,46,60,69,75,81,90,106,125,142,159,179,199,222,248,278,308,331,352,377,406,437,467,492,511,524,533,548,570,589,595,591,584,579,571,560,547,534,519,503,486,471,459,450,440,421,401,383,356,315,264,202,136,76,25,-13,-37,-55,-73,-90,-99,-113,-142,-183,-237,-299,-365,-432,-487,-528],[300,291,274,254,233,211,183,144,95,41,-9,-50,-84,-118,-170,-231,-280,-315,-337,-340,-323,-292,-256,-219,-185,-153,-124,-100,-81,-64,-50,-38,-23,-5,11,24,36,46,55,68,86,106,125,146,169,192,217,244,275,305,331,353,376,405,438,470,496,514,526,537,553,575,599,616,621,620,617,611,602,591,579,565,549,534,519,506,497,482,457,432,412,383,342,293,232,165,103,49,11,-13,-31,-54,-76,-90,-107,-138,-181,-235,-295,-362,-433,-491,-533],[312,297,274,251,231,211,182,141,94,47,5,-33,-69,-111,-168,-227,-273,-307,-329,-334,-320,-295,-263,-229,-198,-167,-136,-111,-97,-85,-74,-63,-48,-32,-19,-7,8,23,38,54,74,95,116,139,168,198,228,257,285,312,338,362,386,415,449,481,507,524,535,547,564,586,612,635,648,654,656,652,644,634,624,612,598,583,569,555,540,518,486,456,431,400,359,311,254,192,131,75,33,5,-18,-46,-73,-92,-113,-146,-188,-240,-297,-364,-437,-497,-538],[319,299,275,250,229,206,174,134,90,49,14,-21,-62,-113,-172,-226,-268,-300,-321,-326,-315,-293,-264,-234,-206,-177,-148,-127,-116,-107,-97,-84,-69,-53,-41,-29,-13,8,27,47,68,91,116,146,182,220,256,286,309,330,355,381,407,436,469,502,527,542,551,564,581,602,626,651,670,681,689,692,686,677,669,658,643,629,616,601,579,549,512,476,445,412,371,322,268,214,156,97,49,16,-14,-46,-76,-100,-125,-158,-202,-254,-309,-372,-443,-501,-541],[324,303,279,252,226,200,167,127,87,51,20,-15,-61,-116,-173,-222,-262,-293,-313,-317,-307,-288,-262,-236,-211,-186,-163,-146,-135,-124,-111,-98,-84,-69,-56,-43,-25,-2,20,42,67,96,129,168,212,258,299,327,345,361,383,410,436,465,497,528,551,565,574,587,603,621,641,664,684,700,715,729,730,723,712,697,680,664,653,638,611,575,535,496,460,424,383,332,278,231,179,117,62,24,-10,-46,-79,-107,-133,-168,-215,-270,-323,-380,-445,-499,-538],[325,305,279,251,222,193,159,121,84,53,23,-13,-62,-118,-169,-217,-257,-288,-305,-308,-298,-279,-256,-233,-212,-192,-174,-159,-145,-131,-116,-104,-94,-81,-67,-53,-32,-8,15,41,72,109,153,203,255,305,348,375,389,402,421,445,470,497,526,554,575,589,600,613,627,640,657,677,696,714,735,759,769,764,749,727,705,690,678,663,634,596,555,515,477,438,394,340,286,244,202,143,81,35,-2,-40,-76,-106,-135,-172,-223,-279,-328,-381,-441,-492,-531],[316,297,272,246,216,184,150,114,81,52,23,-15,-66,-116,-164,-212,-254,-283,-298,-299,-289,-271,-249,-229,-212,-195,-178,-164,-149,-133,-117,-106,-100,-91,-77,-59,-35,-10,15,46,83,129,185,245,302,354,396,423,436,447,463,483,504,528,555,579,599,615,628,640,650,659,673,689,708,727,749,777,792,790,772,745,723,709,696,678,650,613,572,532,492,450,402,347,293,255,223,172,106,52,12,-27,-65,-98,-130,-170,-222,-277,-324,-375,-433,-485,-523],[299,281,261,237,207,174,140,106,77,50,20,-20,-68,-113,-157,-206,-248,-277,-291,-292,-283,-266,-246,-228,-213,-196,-179,-165,-151,-135,-120,-109,-103,-96,-83,-61,-33,-6,20,55,100,155,222,289,348,399,441,468,481,490,502,518,538,560,583,606,626,643,656,666,671,678,689,703,720,736,755,780,797,798,782,757,738,726,711,693,666,629,588,546,505,460,411,356,304,267,238,194,132,75,32,-8,-47,-84,-121,-165,-217,-270,-318,-370,-430,-482,-518],[276,257,240,219,190,158,126,96,68,41,11,-29,-74,-114,-155,-201,-242,-270,-284,-286,-277,-262,-245,-231,-215,-196,-179,-166,-154,-139,-125,-112,-103,-97,-84,-59,-27,1,28,66,119,184,257,328,388,438,479,506,519,526,535,550,570,592,614,636,655,670,682,689,693,698,706,716,729,741,755,775,790,794,783,764,750,741,729,711,685,646,602,559,518,473,423,371,322,282,248,208,155,102,56,15,-24,-66,-110,-160,-213,-263,-313,-370,-432,-485,-518],[246,223,208,190,161,133,106,80,54,26,-3,-42,-83,-119,-156,-199,-238,-264,-279,-281,-273,-260,-246,-232,-216,-196,-179,-167,-156,-144,-129,-115,-105,-97,-82,-53,-19,11,39,79,135,206,284,356,417,468,508,534,546,552,563,581,603,625,646,666,681,694,704,711,716,722,726,729,737,745,754,768,779,782,776,764,754,749,742,729,703,664,618,573,532,490,442,392,345,304,263,222,176,128,81,39,-3,-48,-99,-154,-207,-256,-310,-372,-436,-489,-522],[205,182,169,151,126,103,82,60,33,7,-21,-55,-91,-123,-159,-199,-235,-260,-274,-277,-270,-258,-246,-233,-216,-197,-181,-169,-157,-145,-132,-120,-109,-98,-78,-48,-12,20,50,89,145,217,296,370,433,486,525,548,560,570,587,611,636,658,676,691,703,713,724,734,743,749,750,746,746,751,757,764,768,768,763,754,746,742,740,733,713,678,634,590,550,510,464,417,373,331,289,244,199,152,105,59,14,-35,-89,-147,-200,-249,-308,-376,-438,-489,-525],[158,139,126,108,86,67,50,29,6,-17,-40,-69,-99,-128,-163,-200,-232,-256,-270,-273,-267,-257,-245,-230,-213,-196,-181,-168,-156,-143,-131,-120,-110,-97,-76,-45,-9,25,58,97,150,219,296,369,435,489,528,550,563,580,605,635,662,683,699,712,721,730,744,759,771,778,774,762,756,759,764,765,762,757,748,737,726,720,718,716,705,681,646,606,569,531,487,442,401,362,319,273,225,176,125,75,25,-27,-85,-145,-197,-246,-308,-376,-435,-484,-523],[115,98,81,61,41,25,9,-7,-24,-40,-58,-81,-105,-132,-165,-199,-229,-253,-267,-270,-265,-255,-241,-225,-208,-192,-177,-163,-151,-139,-128,-118,-108,-96,-76,-47,-11,26,61,99,149,214,286,356,422,479,520,544,560,582,614,647,675,696,712,725,735,748,765,784,797,801,792,773,763,765,766,761,754,742,725,708,692,682,679,678,676,666,644,614,584,551,510,467,428,390,347,300,252,199,142,87,32,-24,-84,-145,-198,-247,-306,-370,-427,-475,-515],[74,55,32,11,-6,-19,-30,-41,-52,-64,-77,-93,-111,-135,-164,-195,-225,-249,-264,-267,-262,-250,-234,-217,-200,-184,-169,-155,-144,-133,-122,-113,-104,-93,-75,-49,-15,23,58,94,141,202,267,333,397,455,500,531,552,577,610,644,671,692,711,729,745,764,786,806,818,817,800,777,762,757,749,736,725,708,683,661,643,631,625,624,629,632,623,606,587,561,527,488,450,411,366,320,271,216,155,96,38,-20,-82,-143,-198,-247,-300,-359,-415,-464,-505],[30,9,-14,-33,-47,-54,-59,-66,-75,-87,-97,-106,-118,-136,-161,-190,-219,-244,-260,-264,-258,-245,-228,-209,-191,-174,-159,-147,-135,-125,-114,-105,-96,-87,-72,-49,-18,18,51,84,126,181,240,300,361,420,471,510,539,566,598,629,654,676,698,723,750,776,803,824,833,825,801,774,752,731,705,681,668,651,623,599,581,568,562,562,570,580,584,580,572,556,529,497,462,421,375,328,280,223,161,102,45,-16,-77,-136,-190,-239,-289,-345,-403,-455,-498],[-13,-36,-54,-68,-76,-78,-79,-85,-97,-109,-117,-123,-130,-144,-164,-189,-216,-240,-256,-261,-254,-238,-220,-200,-181,-163,-149,-137,-126,-115,-104,-94,-85,-76,-62,-43,-17,14,44,72,109,156,208,263,320,378,433,480,518,552,585,614,637,657,682,714,748,782,813,836,842,826,797,765,730,688,643,608,593,577,553,531,512,498,493,495,504,518,531,539,540,533,516,491,458,417,372,327,279,221,160,104,48,-13,-73,-129,-180,-228,-277,-334,-394,-450,-497],[-48,-67,-81,-91,-97,-96,-95,-101,-114,-125,-133,-139,-146,-156,-171,-191,-216,-239,-254,-258,-249,-231,-211,-189,-168,-151,-138,-126,-115,-104,-93,-82,-72,-61,-48,-31,-10,14,39,64,93,132,178,227,279,334,389,442,488,531,570,602,625,646,671,705,744,781,814,838,841,820,786,746,695,636,580,538,515,500,481,461,441,426,422,428,439,455,473,487,496,497,489,471,441,402,359,317,269,212,154,100,44,-15,-73,-127,-177,-225,-275,-330,-391,-449,-502],[-71,-85,-96,-104,-110,-110,-109,-115,-125,-133,-140,-149,-160,-169,-180,-197,-218,-239,-252,-253,-242,-222,-198,-175,-154,-137,-125,-115,-105,-94,-82,-70,-58,-46,-32,-16,1,19,39,60,83,115,154,198,244,293,345,398,450,501,549,588,618,642,668,701,738,775,807,828,828,803,764,714,652,586,527,480,448,428,412,394,374,359,355,362,376,394,414,431,444,452,452,440,414,377,337,297,251,198,141,85,30,-26,-81,-133,-183,-233,-285,-338,-396,-457,-511],[-88,-94,-102,-110,-116,-118,-118,-123,-129,-133,-140,-154,-168,-179,-188,-203,-221,-239,-251,-249,-233,-210,-184,-160,-139,-124,-113,-106,-97,-86,-73,-59,-46,-32,-17,-2,12,27,42,59,79,106,140,177,218,261,308,359,413,468,524,573,611,640,668,699,734,767,795,811,807,780,736,678,611,546,488,436,396,370,354,338,319,303,299,307,321,341,362,381,396,409,414,406,384,351,313,272,228,179,124,66,11,-42,-94,-144,-195,-247,-300,-354,-409,-468,-522],[-95,-98,-104,-112,-118,-121,-122,-125,-129,-131,-139,-154,-171,-183,-192,-206,-222,-238,-248,-245,-228,-203,-176,-151,-131,-116,-107,-101,-93,-82,-69,-54,-40,-25,-10,5,19,31,44,60,78,103,134,168,205,245,289,338,392,449,508,562,606,639,668,699,731,761,786,799,792,765,718,656,589,526,469,415,370,341,324,309,290,274,269,277,292,312,334,353,370,384,391,386,366,335,297,256,214,167,112,54,-1,-53,-103,-153,-203,-256,-310,-364,-419,-476,-528]];
const kidronBed=[-1514, -1511, -1508, -1505, -1501, -1496, -1490, -1482, -1474, -1465, -1456, -1447, -1438, -1428, -1417, -1405, -1390, -1373, -1353, -1329, -1301, -1270, -1237, -1201, -1165, -1131, -1100, -1076, -1059, -1047, -1040, -1036, -1032, -1029, -1026, -1023, -1020, -1017, -1014, -1011, -1008, -1005, -1002, -999, -996, -993, -989, -984, -976, -966, -953, -939, -925, -912, -899, -886, -871, -854, -836, -819, -802, -786, -772, -758, -744, -730, -716, -701, -685, -669, -653, -638, -624, -612, -602, -594, -588, -583, -580, -576, -573, -570, -567, -563, -557, -550, -540, -527, -513, -497, -482, -469, -458, -451, -446, -442, -439, -436, -432, -429, -426, -423, -420, -416, -413, -410, -407, -404, -400, -397, -393, -389, -384, -379, -374, -370, -366, -363, -360, -356, -352, -347, -341, -334, -326, -317, -308, -300, -293, -287, -281, -277, -273, -270, -267, -264, -261, -258, -255, -252, -249];

;
// ridge.js
'use strict';
// Runtime interpolation in the same metre frame used by hoof contacts.
// The offline pass already aligned the trough to the ford.
function reliefY(x,z){
 let a=clamp((x+1600)/20,0,139.9999),b=clamp((z+40)/20,0,101.9999);
 let i=floor(a),j=floor(b),A=eastRelief[i],B=eastRelief[i+1];
 return .1*mix(mix(A[j],A[j+1],b-j),mix(B[j],B[j+1],b-j),a-i)
}
function streamBed(x){
 let a=clamp((x+1600)/20,0,139.9999),i=floor(a);
 return .1*mix(kidronBed[i],kidronBed[i+1],a-i)
}
function hillFormula(x,z){
 let north=clamp((x+310)/100,0,1),edge=125+35*north;
 let base=mix(cityHeight(x,125),clamp((x-214)*.25,0,17)-16.6*(1-smooth(200,226,x)),north); // the ground lies at the foot of the Temple Mount's eastern wall, not at its top
 let floorY=streamBed(x),r=smooth(edge,edge+128,z);
 let approach=mix(base,floorY,clamp((z-edge)/(333-edge),0,1));
 let mapped=reliefY(x,z),far=smooth(12,57,abs(z-333));
 // Retain the excavated western approach, the reconstructed wall and a
 // continuous seasonal drainage bed. Weathered microrelief is illustrative.
 let irregular=.41*sin(x*.045+z*.063)+.24*cos(x*.106-z*.092)+.15*sin(x*.018+z*.165);
 let banks=floorY+.242*abs(z-333);
 let y=mix(approach,mix(banks,mapped+irregular,far),r);
 // The satellite shows the terrace of debris and later graves that has piled up under the Temple Mount since 70 CE.
 // In 66 the slope fell almost straight from the foot of the wall to the stream, so the wall towered over the valley.
 let k=smooth(-400,-310,x)*(1-smooth(214,330,x)),t=(z-edge)/(333-edge);
 if(k>0&&t>0&&t<1)y=mix(y,min(y,mix(base,floorY,t)+1.8*sin(PI*t)+.5*irregular*sin(PI*t)),k);
 return y
}
// Compute the 10 m contour intervals from the playable surface. Crossing
// each triangle individually keeps the diagonals identical to the terrain.
function drawElevations(ctx){
 const strokes=[[],[]];
 function segment(a,b,c){
   if(a[1]>b[1])[a,b]=[b,a];
   if(b[1]>c[1])[b,c]=[c,b];
   if(a[1]>b[1])[a,b]=[b,a];
   for(let k=(floor(a[1]/10)+1)*10;k<=c[1];k+=10){
    const point=(p,q)=>{let t=(k-p[1])/(q[1]-p[1]);return [mix(p[2],q[2],t),-mix(p[0],q[0],t)]};
    strokes[k%50?0:1].push([point(a,c),k<=b[1]?point(a,b):point(b,c)])
   }
 }
 for(let i=-95;i<34;i++)for(let j=0;j<valleyRows.length-1;j++){
   if(i>=-27&&valleyRows[j]<160)continue;
   let p=(a,b)=>[a*10,hillPoint(a,b),valleyRows[b]];
   let A=p(i,j),B=p(i,j+1),C=p(i+1,j+1),D=p(i+1,j);
   segment(A,B,C);segment(A,C,D);
   let slope=(B[1]+C[1]-A[1]-D[1])/(2*(B[2]-A[2]));
   ctx.fillStyle=slope>0?'rgba(94,117,61,'+min(.35,slope*.76)+')':'rgba(255,238,180,'+min(.55,-slope)+')';
   ctx.fillRect(A[2],-D[0],B[2]-A[2]+.2,10.2)
 }
 strokes.forEach((paths,i)=>{
   ctx.strokeStyle=i?'#73502f97':'#80532559';ctx.lineWidth=i?2.6:1.44;
   ctx.beginPath();for(let [a,b] of paths){ctx.moveTo(...a);ctx.lineTo(...b)}ctx.stroke()
 })
}
// Sparse baked ring beyond the rideable terrain. Reuse every boundary vertex.
function ridgeHorizon(){
 if(window.createRegions)return; // real terrain replaces the painted ring
 const keep=detail;detail=9;
 const colour=0xb79e70;
 function point(x,z){return [x,hillFormula(x,z),z]}
 for(let i=-95;i<34;i++){
   let x=i*10,A=point(x,1572),D=point(x+10,1572);
   for(let z=1597;z<=1898;z+=25){
     let B=point(x,z),C=point(x+10,z);
     face(A,B,C,D,colour,8);A=B;D=C
   }
 }
 let rows=valleyRows.concat(Array.from({length:13},(_,i)=>1597+25*i));
 for(let side of [-1,1])for(let i=0;i<18;i++){
   let edge=side===1?340:-950,x=edge+side*i*30;
   for(let j=0;j<rows.length-1;j++){
     let z=rows[j],Z=rows[j+1];if(side===1&&z<160)continue;
     let a=point(x,z),b=point(x,Z),c=point(x+30*side,Z),d=point(x+30*side,z);
     if(side===1)face(a,b,c,d,colour,8);else face(d,c,b,a,colour,8)
   }
 }
 detail=keep
}
// Arc length in the model, including each turn and the elevation change.
// Interactive labels sample the same route as the horse steering assist.
let eastSection;
function pathSection(){
 const pts=[];let distance=0,a;
 for(let z=96;z<=744;z++){
   let x=roadEast(z),y=height(x,z);
   if(a)distance+=hypot(x-a.x,y-a.y,1);
   pts.push(a={x,y,z,distance})
 }
 const low=min(...pts.map(p=>p.y)),high=max(...pts.map(p=>p.y));
 return {pts,distance,low,high}
}
function paintSection(){
 let {pts,distance,low,high}=eastSection??=pathSection();
 let g=$('sectionLine').getContext('2d'),X=n=>28+824*n.distance/distance,Y=n=>158-122*(n.y-low)/(high-low);
 let nearest=pts[0],closest=Infinity;
 g.clearRect(0,0,880,190);g.lineWidth=1.5;g.strokeStyle='#efd09942';
 for(let j=0;j<=3;j++){g.beginPath();g.moveTo(28,36+j*41);g.lineTo(852,36+j*41);g.stroke()}
 g.beginPath();
 for(let t of pts){
   g.lineTo(X(t),Y(t));
   let d=hypot(t.x-p.x,t.z-p.z);
   if(d<closest){closest=d;nearest=t}
 }
 g.lineWidth=4;g.strokeStyle='#e9c988';g.stroke();g.lineTo(852,186);g.lineTo(28,186);g.closePath();
 let ink=g.createLinearGradient(0,30,0,190);ink.addColorStop(0,'#d7ac5f89');ink.addColorStop(1,'#98743d15');g.fillStyle=ink;g.fill();
 function dot(t,s,c){
   g.beginPath();g.arc(X(t),Y(t),s,0,TAU);g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle='#251e16';g.stroke()
 }
 for(let z of [96,333,526,744])dot(pts[z-96],8,'#ffdfa5');
 if(closest<18){dot(nearest,15,'#f8efce');dot(nearest,10,'#1e817c')}
 $('rideInfo').textContent='אורך הדרך בדגם כ־'+(distance/1000).toFixed(2)+' ק״מ. מהמעבר בקדרון לתצפית מטפסים כ־'+round(pts.at(-1).y-pts[237].y)+' מ׳.'
}
function ridgeView(){
 visit(14);changeView(true);yaw=p.heading=0;pitch=-.078
}

;
// city.js
'use strict';
// Units throughout are metres in a local frame with X north and Z east.
const roadZ=-164.5,gateZ=[-59,11],northEdge=z=>214-(z+155)*16/315,eastEdge=x=>125+(x+270)*35/468;
function onMount(x,z,r=0){return x>=-270-r&&x<=northEdge(z)+r&&z>=-155-r&&z<=eastEdge(x)+r}
function footOnly(x,z){return roofLevel(x,z)!=null|| banquetArea(x,z)||banquetApron(x,z)||abs(x+691)<2.1&&z<-168&&z> -194|| (x>215&&x<323&&z>34&&z<125)||(abs(x+506.85)<4.9&&z>-165.3&&z< -151.9)||onMount(x,z,2.4)||(x>=-306&&x< -270&&(abs(z+59)<35||abs(z-11)<11.4))||
 (x>=-279&&x< -270&&z>=-157.4&&z<=127.4)||(abs(x+55)<9.4&&z>=-302.4&&z< -155)||
 (x>=-310&&x< -249&&z>=-185&&z< -155&&(z< -170||x> -268))||(x<217&&x>190&&abs(z-97)<10)||(x> -46.7&&x< -24&&abs(z+472)<10.4)||(abs(x+904)<26&&abs(z-roadZ)<35.6)}
function cityHeight(x,z){return terrace(x,z)-17+clamp((-z-190)*17/110,0,37)+clamp((x-214)*.25,0,17)-clamp((-x-320)*.144,0,79.2)}
function steps(x){let k=clamp(x+303.6,0,27);return -17+.2*min(30,2*floor(k/1.8)+(k%1.8<.48?1:2))}
function tunnel(x){return -11+clamp(ceil((x+246)/1.12),0,55)*.2}
// Shape-preserving cubic centre lines. Distances along the contours are
// illustrative. The measured stepped paving is kept separate from the path.
function gradeCurve(nodes){
 const slopes=nodes.slice(1).map(([x,y],i)=>(y-nodes[i][1])/(x-nodes[i][0]));
 const m=nodes.map((n,i)=>i===0||i===nodes.length-1||slopes[i-1]*slopes[i]<=0?0:2*slopes[i-1]*slopes[i]/(slopes[i-1]+slopes[i]));
 return u=>{
   if(u<=nodes[0][0])return nodes[0][1];
   if(u>=nodes.at(-1)[0])return nodes.at(-1)[1];
   let i=0,j=nodes.length-1;
   while(j>i+1){let a=(i+j)>>1;if(nodes[a][0]>u)j=a;else i=a}
   let span=nodes[j][0]-nodes[i][0],t=(u-nodes[i][0])/span;
   return mix(nodes[i][1],nodes[j][1],t*t*(3-2*t))+span*t*(1-t)*(m[i]*(1-t)-m[j]*t)
 }
}
const roadEast=gradeCurve([[125,-335],[137,-334.4],[159,-307],[177,-275],[196,-265],[229,-204],[248,-189],[267,-151],[288,-101],[313,-82],[330,-45],[338,-43],[355,-54],[379,-49],[408,-78],[431,-119],[455,-128],[480,-114],[501,-78],[526,-44],[543,-46],[559,-34],[589,31],[619,46],[641,41],[684,-5],[706,-12],[744,0],[798,17],[941,-64],[997,-74],[1038,-59],[1095,-6],[1141,9],[1183,-5],[1234,-65],[1293,-78],[1346,-42],[1408,11],[1476,26],[1534,13],[1572,8]]);
const pilgrimShift=gradeCurve([[-870,0],[-837,0],[-782,-5.96],[-728,-3.1],[-693,0],[-652,2.73],[-586,-1.52],[-547,-5.73],[-498,-5.24],[-432,1.92],[-390,3.67],[-350,0],[-320,0]]);
const pilgrimZ=x=>roadZ+pilgrimShift(x);
const eastFoot=x=>countryside(x,eastEdge(x))-.3;
function height(x,z,level=0){
 if(window.__avenue&&__avenue.on){const q=__avenue.height(x,z,arguments.length<3?undefined:level);if(q!==undefined)return q}
 if((x>325||x< -937||z>1550||z< -980)&&window.__regions){let h=window.__regions.heightAt(x,z);if(h!=null){const f=window.__siteFloor&&window.__siteFloor(x,z);return f!=null&&f>h?f:h}}
 if(x< -58&&x>=-86&&z<=-344&&z>=-377){let Y=roofLevel(x,z);if(Y!=null)return Y}
 if(banquetArea(x,z))return banquetLevel;
 if(banquetApron(x,z))return mix(cityHeight(-143,-276),banquetLevel,(z+276)/6);
 if(x>=214&&x<=340&&z>=-155&&z<160)return northHeight(x,z);
 if(z>=(x>=-270?160:125))return countryside(x,z);
 if(onMount(x,z)){
  if(x< -184.4&&(abs(z+59)<6.42||abs(z-11)<8.52)&&(level< -2||x>=-211))return tunnel(x);
  if(abs(x)<=29.7&&z>=-48.84&&z<=92.84){
   if(z<=35.24){
    if(z<=0&&z>=-44&&abs(x)<=(z>=-7.04?22:variant===2?13.2:15.4))return base;
    if(abs(x)<22&&z>0&&z<stairEdges[0])return court+stairEdges.filter(a=>z<a).length*.22;
    return court
   }
   let r=hypot(x,z-35.24);
   return r<10.55?women+min(15,ceil((10.55-r)/.37))*.22:women
  }
  if(z>92.84&&z<=98.84&&abs(x)<11)return ceil((98.84-z)*2)*.2;
  return 0
 }
 if(x>=-270&&x<214&&z<160&&z>=eastEdge(x))return countryside(x,z);
 if(x< -875&&abs(z-roadZ)<36&&abs(x+904)<27)return poolFloor(x,z);
 if(x>=-870&&x< -320&&abs(z-pilgrimZ(x))<4.051)return pathLevel(x);
 if(x< -270&&x>=-276.6&&z>=-155&&z<125)return -11;
 if(x< -276.6&&x>=-303.6&&(abs(z+59)<32.5||abs(z-11)<9))return steps(x);
 if(x>=195&&x<=282&&z>=-155)return clamp((x-214)*.25,0,17);
 if(abs(x+55)<7.4&&z< -155&&z>=-300)return 0;
 if(x>=-267&&x<=-252&&z< -155&&z>=-182)return 0;
 if(x>=-307&&x< -267&&abs(z+178)<4)return -17+ceil((x+307)*2)*.2125;
 return cityHeight(x,z)
}
function terrain(){
 let X=[-960,-929.5,-878.5,-870,-540,-320,-270,195,214,282,340],Z=[-1000,-429.412,-300,-199.5,-190,-155,-129.5,160];
 for(let i=-510;i<320;i+=18)X.push(i);
 for(let j=-976;j<-429.412;j+=19)Z.push(j);
 X.sort((a,b)=>a-b);Z.sort((a,b)=>a-b);
 function p(x,z){return [x,cityHeight(x,z)-.018,z]}
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
   let x=X[i],a=X[i+1],z=Z[j],b=Z[j+1];
   if(x>=-270&&z>=-155&&a<=282)continue;
   if(x< -270&&z===-129.5)b=125;
   if(x===-929.5&&z>=-199.5&&z< -129.5)continue;
   if(x===282&&z===-129.5)continue;
   face(p(x,z),p(x,b),p(a,b),p(a,z),0xd7b98e,1)
 }
 let e=x=>eastEdge(x),top=(x,z)=>[x,0,z];
 for(let [x,b]of [[-270,-211],[-211,-184.4],[-184.4,198]]){
  if(x===-211){
   for(let [z,t] of [[-155,-65.42],[-52.58,2.48],[19.52,e(x)]])slab((x+b)/2,0,(z+t)/2,b-x,t-z,0xe9ca9e,1);
   face(top(x,e(x)),top(b,e(b)),top(b,e(x)),null,0xe9ca9e,1)
  }else face(top(x,-155),top(x,e(x)),top(b,e(b)),top(b,-155),0xe9ca9e,1)
 }
 slab(206,0,2.5,16,315,ivory,1);


 for(const [a,b,y,slope] of sectionStreet){
   const roadPoint=(x,t,z)=>[x,y+t+slope*(x-a),pilgrimZ(x)+z];   for(let side of [-1,1]){
    const d=side*4.05;
    face(roadPoint(a,0,d),roadPoint(b,0,d),roadPoint(b,-.39,d),roadPoint(a,-.39,d),ivory,2);
    let A=roadPoint(a,.095,d),B=roadPoint(b,.095,d),C=roadPoint(b,.095,d+side*.24),D=roadPoint(a,.095,d+side*.24);
    face(A,B,C,D,stone,4,1,[0,1,0]);face(A,B,roadPoint(b,0,d),roadPoint(a,0,d),ivory,4,1,[0,0,-side])
   }
   face(roadPoint(a,0,-4.05),roadPoint(a,-.37,-4.05),roadPoint(a,-.37,4.05),roadPoint(a,0,4.05),0xc6a886,4,.89,[-1,0,0]);
   // Individual slabs and weathered joints in the alternating deep and short treads.
   face(roadPoint(a,-.014,-4.05),roadPoint(a,-.014,4.05),roadPoint(b,-.014,4.05),roadPoint(b,-.014,-4.05),0x997f64,4);
   let count=4+floor(1.5+1.46*sin(5.1*a));
   for(let j=0;j<count;j++){
    let f=t=>-4.05+t*8.1/count+(t===0||t===count?0:.24*sin(14.31*t+31.9*a));
    let c=tone(0xe6cda8,.967+.064*cos(5.8*a+1.2*j)),r=f(j)+.008,d=f(j+1)-.008;
    face(roadPoint(a+.009,0,r),roadPoint(a+.009,0,d),roadPoint(b-.009,0,d),roadPoint(b-.009,0,r),c,4)
   }
 }
 slab(-295,-16.99,roadZ,50,8.1,ivory,1);slab(-873,-96.19,roadZ,6,30,ivory,1);
 box(-273.3,-17,-15,6.6,6,280,ivory,3);
 for(let z of gateZ)for(let k=0;k<15;k++){
   let x=-303.6+1.8*k;
   for(let [a,b] of [[x,x+.48],[x+.48,x+1.8]])box((a+b)/2,-17,z,b-a,steps((a+b)/2)+17,z<0?65:18,white,4)
 }
 let pts=[];
 for(let j=0;j<6;j++){
   let ring=[];for(let i=0;i<100;i++){
     let a=i*TAU/100,r=1+.13*j+range(0,.081);
     ring.push([-300+1210*r*cos(a),-110+j*32+30*sin(7*a+j*.26)+15*sin(13*a)+range(-6,6),-60+1460*r*sin(a)])
   }pts.push(ring)
 }
 for(let j=0;j<5;j++)for(let i=0;i<100;i++){
   let a=pts[j],b=pts[j+1],k=(i+1)%100;
   face(a[i],a[k],b[k],b[i],pick([0xb79468,0xcaac7b,0xb8986d,0xc5a067,0xa7a16c]),8)
 }
 slab(-300,-136,0,3250,3500,0xc69a62,8)
}
function tower(x,z,s,h,y,c=stone){
 box(x,y-16,z,s,h+16,s,c,3,true);
 box(x,y+h*.63,z,s+.5,.7,s+.5,ivory,3);
 box(x,y+h-1,z,s+.9,1.1,s+.9,c,4);
 for(let i=-2;i<=2;i++)for(let d of [-1,1]){
  box(x+i*s*.202,y+h,z+d*s*.46,s*.116,s*.16,s*.115,ivory,3);
  if(abs(i)<2)box(x+d*s*.46,y+h,z+i*s*.202,s*.115,s*.16,s*.116,ivory,3);
  if(abs(i)<2){
   box(x+i*s*.235,y+h*.74,z+d*(s*.5+.02),s*.056,s*.16,.1,umber);
   box(x+d*(s*.5+.02),y+h*.74,z+i*s*.235,.1,s*.16,s*.056,umber)
  }
 }
 mapped.push([x,z,s,s,'tower'])
}
function wall(x,z,w,d,h,y){
 box(x,y-36,z,w,h+36,d,stone,3,true);
 box(x,y+h-.45,z,w+.35,.54,d+.35,ivory,4);
 mapped.push([x,z,w,d,'wall'])
}
function mount(){
 function sections(a,b,breaks,fn){let t=a;for(let [k,w]of breaks){fn(t,k-w);t=k+w}fn(t,b)}
 sections(-155,125,[[-59,6.42],[11,8.52]],(a,b)=>wall(-269,(a+b)*.5,2,b-a,5,0));
 for(let [z,n,r] of [[-59,2,6.42],[11,3,8.52]]){
  // Above the Huldah gates the wall runs on in the same ashlar up to its coping, over a plain proud lintel.
  box(-269,-3.8,z,2,8.8,2*r+.5,stone,3,true);
  box(-269,5-.45,z,2.35,.54,2*r+.85,ivory,4);
  box(-269,-3.8,z,2.3,.95,2*r+.9,ivory,3,true);
  for(let i=1;i<n;i++)box(-269,-11,z-r+2*r*i/n,3,7.4,.84,stone,3,true);
  box(-240.5,-2.61,z,59,2.58,2*r,ivory,3,true);
  for(let s of [-1,1]){
   box(-227.2,-11.3,z+s*r,85.6,11.29,.5,stone,3,true);
   box(-197.7,0,z+s*r,26.6,1.1,.47,ivory,3,true)
  }
  box(-258,-11.35,z,24,.35,2*r,stone,1);
  for(let k=0;k<55;k++)box(-245.44+k*1.12,-11.6,z,1.12,.8+k*.2,2*r,ivory,4);
  for(let i=0;i<7;i++){
    let x=-265+8*i,y=tunnel(x);
    col(x,y,z,-2.58-y,.52);
    box(x,-3,z,.66,.43,r*2,ivory,3)
  }
 }
 sections(-270,214,[[-259.5,7.5],[-55,7]],(a,b)=>wall((a+b)*.5,-154,b-a,2,5,0));
 for(let x of [-259.5,-55])box(x,6,-154,16,3,3,ivory,3,true);
 for(let i=0;i<117;i++)wall(-268+i*4,eastEdge(-268+i*4)-.87,4.04,1.85,1.76,0);
 for(let j=0;j<105;j++){
   let z=-153.5+3*j;
   if(abs(z-97)<7)continue;
   wall(northEdge(z)-.95,z,2,3.01,4.53,0)
 }
 box(northEdge(97)-1,6,97,3.8,3.4,16,ivory,3,true);
 for(let i=0;i<4;i++)row(-266+i*8.25,0,-15,268,false,i===1||i===2?15:10.8,6.7,.73);
 box(-253.63,11.6,-15,27.8,.85,272,0xbd784e,10);
 box(-253.63,12.38,-15,9.54,3.69,271,ivory,3);
 box(-253.63,16,-15,11,.85,273,0xb26848,10);
 for(let z of [-144,-138])row(-24,0,z,418,true,8,6.45,.54);
 box(-24,8.71,-145.4,422,1,15.9,0xbf8256,10);
 for(let i=0;i<7;i++){
  let x=-210+62*i,z=eastEdge(x)-12;
  row(x,0,z,62,true,8.8,6.2,.57);
  box(x,9.87,z+7,62,1,15.2,0xbf8256,10)
 }
 row(182,0,27,236,false,8,6.6,.55);
 box(190,9.1,27,17.8,1,238,0xbf8256,10);
 box(197,-15,-120,55,34,55,stone,3,true);mapped.push([197,-120,55,55,'keep']);
 for(let x of [171,222])for(let z of [-145,-95])tower(x,z,12,x===171&&z===-95?32:24,0);
 for(let [x,z,w,d] of [[0,-7.7,59.4,82.28],[0,63.14,59.4,59.4],[0,-22,30.8,44],[-5.5,16.72,14,14],[-254,-15,27,272]])mapped.push([x,z,w,d,d===44?'keep':d===14?'altar':'court']);
 box(-55,-1.14,-227.5,14.8,1.14,145,ivory,3);
 for(let s of [-1,1])box(-55+s*7.06,0,-227.5,.68,1.21,145,ivory,3,true);
 for(let k=0;k<9;k++){
  let z=-163-16*k;
  arch(-55,z,13.48,7,-1.12);
  box(-55,-17,z-8,13.6,15.9,2,stone,3,true)
 }
 box(-259.5,-1,-168.5,15,1,27,ivory,3);
 arch(-259.5,-164.5,14.8,7.5,-.95);box(-259.5,-17,-178,15,16,8,stone,3,true);
 for(let i=0;i<80;i++){
  let x=-306.75+.5*i,y=-17+(i+1)*.2125;
  box(x,-17,-178,.5,y+17,8,ivory,3);
  for(let s of [-1,1])box(x,y,-178+3.8*s,.5,1,.44,stone,4,true)
 }
 box(-252.28,0,-168.5,.56,1,27,stone,4,true);box(-266.72,0,-164.5,.56,1,19,stone,4,true);box(-259.5,0,-181.73,15,1,.54,stone,4,true);
 mapped.push([-55,-227.5,14.8,145,'court'],[-287,-178,40,8,'court'],[-259.5,-168.5,15,27,'court'])
}
function tree(x,z,H=8,type=0){
 cityTree(x,z,H,type);
 // New trees have private seeds. Preserve the established city layout.
 for(let i=0,count=type===0?45:type===1?0:21;i<count;i++)rand()
}
function pot(x,y,z,r,c){craftedPot(x,y,z,r,c)}
function house(x,z,w,d,h){
 let y=height(x,z),a=pick([0xd2ac81,0xe9cca4,0xf1ddb8,0xedd5b0,0xe2c69b]),s=pick([-1,1]);
 let k=y+h;
 box(x,y-4,z,w,h+4,d,a,2,true);mapped.push([x,z,w,d,'house']);
 box(x,k,z,w+.44,.34,d+.39,ivory,4);
 if(rand()<.55)box(x+w*.1,k+.34,z,d*.53,range(1.25,3.45),d*.63,a,2);
 detail=2;
 for(let i of [-1,1]){
  let v=z+i*(d*.5+.04);
  box(x,y-.7,v,1.48,3.18,.17,wood,5);
  {const hh=sin(x*12.9898+v*78.233)*43758.5453;if(hh-Math.floor(hh)<.36)(window.__doorways||(window.__doorways=[])).push([x,y,v+i*.11,1,0,0,i,1.46,2.4])} // an open door: the 3D view shows its room
  box(x,y+2.41,v,2,.39,.34,stone,4);
  for(let j of [-1,1]){
   box(x+j*w*.31,y+2.21,v,.86,1.48,.14,0x433128,(floor(abs(x+z+j*4))%3===0?16:5));
   box(x+j*w*.31,y+2.13,v,1.18,.14,.4,ivory);
   box(x+i*w*.5,y+h*.63,z+j*d*.23,.13,.92,.55,umber,(floor(abs(x+z+j))%4===1?16:0))
  }
 }
 if(rand()<.4){
  let c=pick([wine,blue,ochre,0x606f52]);
  face([x-2.3,y+2.75,z+s*d*.5],[x-2.3,y+2.23,z+s*(d*.5+2.2)],[x+2.3,y+2.23,z+s*(d*.5+2.2)],[x+2.3,y+2.75,z+s*d*.5],c,6,1,[0,1,0]);
  pot(x-1.55,y,z+s*(d*.5+.42),.43)
 }
 detail=0;finishHouse(x,z,w,d,h)
}
function stall(x,z,s,c){
 let y=height(x,z);
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*2.94,y-1,z+j*1.6,.12,j===s?3.714:4.306,.12,wood,5);
 for(let i=0;i<9;i++){
  let l=x-3.33+i*.74,k=(i%3===0?ivory:c);
  function p(x,a){return [x,y+3.38-a*.74,z+s*(a*4-2)]}
  face(p(l,0),p(l,1),p(l+.74,1),p(l+.74,0),k,6,1,[0,1,0]);
  box(l+.37,y+2.32,z+s*2,.74,.34,.05,k,6)
 }
 box(x,y-.61,z,5.91,1.45,1.6,wood,5,true);
 detail=2;
 for(let j=-2;j<=2;j++){
  let a=x+j*1.12;
  if(rand()>.39)pot(a,y+.85,z,range(.26,.54),pick([0xd08655,0xb25734,0xe6a360]));
  else{
   box(a,y+.84,z,1.08,.19,1.16,ochre,5);
   for(let i=0;i<24;i++)rand();
   marketBasket(a,y+1.03,z)
  }
 }
 detail=0;marketWares(x,y,z,s,c)
}
function city(){for(const _ of citySteps()){}}
function* citySteps(){
 terrain();mount();yield [51,'עמק הקדרון'];
 if(iosLiteWorld){landscape();ridgeHorizon();}else valley();yield [55,'בוני החומות'];
 for(let x of [-939,327]){
  let a=x<0?-322:-985,b=x<0?125:160;
  for(let z=a;z<b;z+=14)wall(x,(z+min(z+14,b))*.5,3,min(z+14,b)-z,6,height(x,z))
 }
 for(let x=-939;x<327;x+=17){
   let a=min(x+17,327),u=(x+a)/2;
   if(u>=214)wall(u,158.45,a-x,2.8,6,height(u,158));
   let z=u< -540?-320:-983;
   wall(u,z,a-x,3,6,height(u,z));
 }
 for(let x=-939;x< -270;x+=8)if(abs(x+339)>8)wall(x+4,123.6,8,2.8,6,cityHeight(x+4,123));
 for(let z=-984;z< -320;z+=8){
  let a=wallLine(z),b=wallLine(z+8),u=(a+b)/2;
  wall(u,z+4,3+abs(a-b),8.1,6,height(u,z+4));
  if(z%104===0)tower(u,z+4,9,9.5,height(u,z+4),stone)
 }
 for(let s of [-1,1])tower(-335+s*8.25,123,9,12,cityHeight(-335+s*8.25,123));
 box(-335,cityHeight(-335,123)+5.9,123,10,2.6,4,stone,3,true);
 function block(x,z,w,d,h){
   if(rand()<.14){house(x,z,w,d,h);return}
   let y=height(x,z),k=pick([ivory,0xe7cea6,0xd8b993,0xcbb08a]);
   box(x,y-4,z,w,h+4,d,k,2,true);
   if(sin(z*15+x*3)>.01){
    box(x+.14*w,y+h,z+.2*d,.55*w,2.35,.39*d,k,2);
    box(x+.14*w,y+h+2.35,z+.2*d,.55*w+.21,.29,.39*d+.23,ivory,4)
   }mapped.push([x,z,w,d,'house']);
   detail=2;
   box(x,y+h,z,w+.28,.36,d+.28,white,4);
   for(let s of [-1,1]){
    box(x,y-1.4,z+s*(d*.5+.04),1.28,3.81,.12,wood,5);
    for(let j of [-1,1])box(x+s*(w*.5+.02),y+2.26,z+j*.254*d,.09,1.18,.82,umber,rand()>.6?16:5)
   }
   detail=0
 }
 for(let x=-919;x<310;x+=32)for(let z=x< -520?-296:-959;z<147;z+=32){
   if(iosLiteWorld&&(x<-280||x>220||z<-440))continue;
   if(x< -538&&z< -298||z< -320&&x<wallLine(z)+15||z> -196&&x>=-303&&x<=246||z> -199&&x>=-361&&x<=-297)continue;
   if(x< -830&&z>=-225&&z< -100||x< -270&&abs(z-roadZ)<25)continue;
   if(abs(x+55)<22||abs(z+472)<18||x< -280&&abs(x+335)<21||x> -386&&x<40&&z< -817||abs(x+259)<24&&z> -196)continue;
   if(x< -270&&x> -310&&z> -222||z>=106&&x< -270||z>=135&&x>=-270)continue;
   if(abs(z+303)<17&&x>=-162&&x<=-56||x>246&&z>=-31||abs(x+143)<38&&abs(z+249)<44||abs(x+691)<27&&abs(z+184)<22||x>249&&abs(z+298)<36||abs(x+80)<17&&z< -304&&z> -405||abs(x+30)<12&&z< -304&&z> -405){northSkipLot();continue}
   let U=x+2.57*sin(.046*z+.02*x),V=z+2.61*cos(.051*x-.01*z);
   if(z< -214&&x> -464&&x< -72&&abs(z+280)<12)continue;
   if(rand()<.046){tree(x,z,9,rand()<.5?0:2);continue}
   if(rand()<.7){
    for(let s of [-1,1])block(U+s*7.31,V+range(-1.5,1.5),range(10.9,13.85),range(19.2,26.4),range(4.3,10.6))
   }else block(U,V,range(19,27.6),range(17,27.7),range(5.6,12))
 }
 yield [61,'בתי העיר והשוק'];
 if(!iosLiteWorld)for(let i=0;i<54;i++){
   let x=-853+i*9.89+.42*sin(i*1.31);
   if(abs(x+335)<6.8)continue;
   for(let s of [-1,1]){
     if(s<0&&abs(x+691)<8.2||s>0&&abs(x+675)<5.9)continue;
     if(i%7!==0&&i%13!==3)house(x,pilgrimZ(x)+s*12.76,range(8.4,9.43),9,range(4.21,8.84));
     if(i%5!==0&&rand()<.7)stall(x,pilgrimZ(x)+s*6.58,-s,pick([wine,blue,ochre,0x82704a,0x65735a,0x944526]));
     else if(i%5)tree(x,pilgrimZ(x)+s*6.4,7,i%3?0:1)
   }
 }
 for(let i=0;i<27;i++){
   let z=-782+i*17;if(abs(z+472)<23)continue;
   for(let s of [-1,1])if(z< -393||z> -308)house(-55+s*13.4,z,13.4,range(12,16.1),range(6,12))
 }
 if(!iosLiteWorld){siloam();district();}
 for(let x of [-931,-875])for(let z of [roadZ-38,roadZ+38])tree(x,z,10);
 row(-932,-96.2,roadZ,70,false,5.4,5,.42);
 if(!iosLiteWorld)for(let x of [-284,-94]){
  box(x,19,-926,109,18,64,ivory,3,true);rim(x,37,-926,109,64);
  row(x,20,-890,106,true,11,5.6,.65,1);
  mapped.push([x,-926,109,64,'keep']);
  for(let u=-46;u<=46;u+=11)box(x+u,26,-893.9,2,4.2,.42,wood,5)
 }
 for(let x of [-348,-188,-26])for(let z of [-901,-868,-844])tree(x,z,11,1);
 for(let i=0;i<3;i++)tower(-11,-949+i*42,18,24+3*i,20);
 for(let x of [-270,-98])for(let z of [-861,-841]){
  box(x,20,z,72,.57,9,white,4,true);water(x,20.61,z,71,8);
  for(let s of [-1,1])tree(x+s*39,z,8,2)
 }
 yield [65,'הגנים והבוסתנים'];
 if(!iosLiteWorld){wayside();gateFittings();wildGarden();vineRows();valleyLife();rockGarden();}
 yield [69,'סמטאות בעלי המלאכה'];
 northDistrict();artisanLane();precinct();
 yield [73,'דרך הכרמים'];if(!iosLiteWorld)eastFarms();
 for(let j=0;j<11;j++)stall(-234+j*14,-159,1,[wine,ochre,blue,ochre,wine][j%5])
}
function water(x,y,z,w,d){
 for(let i=0;i<ceil(w);i++)for(let j=0;j<ceil(d);j++){
   function pt(u,v){return [x-w*.5+w*u/ceil(w),y,z-d*.5+d*v/ceil(d)]}
   face(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),0x438087,7)
 }
}
function valid(x,z,y,margin=.31,tall=1.78){
 if(window.__avenue&&__avenue.on){const q=__avenue.valid(x,z,y,margin);if(q!==undefined)return q}
 if(x< -937||x>325||z>1550||z< -980){const h=window.__regions?window.__regions.heightAt(x,z):null;if(h==null||h<window.__seaLevel-.8)return false}
  if(x< -937||x>325||z>1550||z< -980)return !(window.__siteHit&&window.__siteHit(x,z,margin));
 if(x< -538&&z< -318)return false;
 if(x< -270&&z>=125&&z<129&&abs(x+335)>6.3)return false;
 if(x>=-270&&x<194&&z>eastEdge(x)-1.3&&z<161)return false;
 if(window.__siteHit&&window.__siteHit(x,z,margin))return false;
 let a=collisionGrid.get(floor(x/8)*200+floor(z/8));
 if(a)for(let s of a)if(layerActive(s[6])&&x>s[0]-margin&&x<s[2]+margin&&z>s[1]-margin&&z<s[3]+margin&&y+.08<s[5]&&y+tall>s[4])return false;
 return true
}
// Vaulted spans across the Tyropoeon valley and the south-west corner stair
function arch(x,z,width,r,top){
 let base=top-r-.25;
 for(let i=0;i<16;i++){
  function pt(s,k,t){let a=PI*k/16;return [x+s*width/2,t?top:base+r*sin(a),z+r*cos(a)]}
  for(let s of [-1,1]){
   face(pt(s,i,false),pt(s,i+1,false),pt(s,i+1,true),pt(s,i,true),i%2?ivory:stone,3,1,[s,0,0])
  }
  face(pt(1,i,false),pt(-1,i,false),pt(-1,i+1,false),pt(1,i+1,false),stone,2,.75)
 }
}
function valley(){
 landscape();ridgeHorizon();
 for(let k=0;k<750;k++){
   let x=range(-905,320),z=range(180,918);
   if(abs(x-roadEast(z))<13||abs(z-333)<12||abs(x)<20&&z>600||x> -182&&x< -70&&z>352&&z<406)continue;
   if(k%4===0||z>=420&&z<752&&k%3===0)olive(x,z,range(3.4,6.4));
   else {
    detail=4;let r=range(.51,2.6);
    pillar(x,height(x,z)-r*.68,z,r,1.22*r,r*.59,pick([0xb6a17e,stone,0xcab292]),2,6,.77);
    if(r>1.15)solid(x,z,r*1.38,r*1.14);detail=0
   }
 }
 for(let i=0;i<6;i++)for(let j=0;j<15;j++){
   let z=516+i*11,x=83+j*6,y=countryside(x,z);
   box(x,y-.92,z,6,1.67,.66,stone,2,true);if(i%2===0&&j%2)olive(x,z+4,4.3)
 }
 for(let [x,z]of [[188,478],[-295,536],[-512,683],[123,857],[-225,799]]){
   house(x,z,12,9,5);house(x+14,z+7,10,9,4);
   for(let s of [-1,1])tree(x+s*13,z-8,9,1);
   for(let j=0;j<7;j++)olive(x-22+j*6,z-15+rand()*3,4)
 }
 for(let [x,z,kind]of [[-95,374,1],[-126,381,0],[-160,365,2]]){
   let y=height(x,z);
   box(x,y-3,z,9,7,8,stone,3,true);
   for(let j=0;j<4;j++)col(x-3+j*2,y+3.95,z-3.83,3.5,.31);
   box(x,y+4,z,8,3.5,6.6,ivory,2,true);rim(x,y+7.5,z,9,8);
   if(kind===2)pillar(x,y+8.3,z,5.58,5.9,.07,stone,3,4,1,PI/4);
   if(kind===1){
    pillar(x,y+8.3,z,3.75,3.2,3.58,ivory,3,14);
    pillar(x,y+11.5,z,3.92,.67,3.89,stone,3,14);
    pillar(x,y+12.17,z,3.67,3.3,1.25,ivory,3,14);
    pillar(x,y+15.47,z,1.25,2.63,.34,ivory,3,14)
   }
   mapped.push([x,z,9,8,'keep'])
 }
}
// Local wind stirs sprays of narrow, silver-backed leaves. The junctions and
// shape of the old wood vary per tree. Preserve the surrounding layout seed.
function olive(x,z,h){heritageOlive(x,z,h)}

;
// districts.js
'use strict';
// +X north, +Z east. The choice of section placement below is illustrative.
// Area L12117 has c. 5m stepped in 27m but does not give surveyed world coordinates.
let weather='spring',feast=false,observer=false;

// Calendar of 66 CE. One game date drives the season in the landscape, the
// pilgrim festivals, the Sabbath and who holds each fortress (Josephus, War 2).
// 1 Nisan 66 = 17 March 66 (Julian), the first crescent after the mean
// conjunction of 15 March. Months alternate 30 and 29 days.
const calMonths=['ניסן','אייר','סיון','תמוז','אב','אלול','תשרי','מרחשוון','כסלו','טבת','שבט','אדר'];
const calDays=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const calSave='house.date.66',calNisan1=1745239.5;
let cal={m:1,d:16};
try{const v=JSON.parse(localStorage.getItem(calSave)||'null');if(v&&v.m>=0&&v.m<12&&v.d>=1&&v.d<=30)cal=v}catch{}
const calLen=m=>m%2?29:30,calIndex=(m,d)=>m*30+d;
function calJD(c=cal){let j=calNisan1;for(let i=0;i<c.m;i++)j+=calLen(i);return j+min(c.d,calLen(c.m))-1}
function calWeekday(c=cal){return floor(calJD(c)+1.5)%7}
function calSunDay(){const g=new Date((calJD()-2440587.5)*864e5);return Date.UTC(new Date().getUTCFullYear(),g.getUTCMonth(),g.getUTCDate())}
function calSeason(m){return m>=7&&m<=10?'rain':m===11||m<=1?'spring':'summer'}
function calFeastName(c=cal){const {m,d}=c;
 if(m===0&&d>=8&&d<=21)return d<14?'עולי רגל לפסח':d===14?'ערב פסח':'חג הפסח';
 if(m===2&&d>=1&&d<=7)return d<6?'עולי רגל לשבועות':'חג השבועות';
 if(m===6&&d>=10&&d<=22)return d<15?'עולי רגל לסוכות':'חג הסוכות';
 return ''}
function gem(n){if(n===15)return 'ט״ו';if(n===16)return 'ט״ז';const s=['','י','כ','ל'][floor(n/10)]+['','א','ב','ג','ד','ה','ו','ז','ח','ט'][n%10];return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
function sabbathNow(){const w=calWeekday(),m=hour*60;return w===6&&m<times.set||w===5&&m>=times.set}
function calShort(){return gem(min(cal.d,calLen(cal.m)))+' ב'+calMonths[cal.m]}
function calLabel(){const w=calWeekday(),f=calFeastName();return (w===6?'שבת':'יום '+calDays[w])+', '+calShort()+' 66'+(sabbathNow()&&w===5?' · ערב שבת':'')+(f?' · '+f:'')}

// Who holds what, by date. Masada fell to the sicarii before the sacrifice for
// the emperor stopped (2.408); the Antonia fell on 15 Av (2.430); the palace
// towers surrendered on 6 Elul (2.440); Cypros and Machaerus followed (2.484-486).
// Cestius camped at Gibeon in Sukkot and on Mount Scopus until 8 Marheshvan (2.515-555).
const siteControl={
 masada:[[0,'roman','חיל מצב רומי'],[calIndex(3,20),'judean','המורדים (הסיקריים)']],
 cypros:[[0,'roman','חיל מצב רומי'],[calIndex(5,10),'judean','המורדים']],
 machaerus:[[0,'roman','חיל מצב רומי'],[calIndex(5,12),'judean','המורדים']],
 antonia:[[0,'roman','חיל מצב רומי'],[calIndex(4,15),'judean','המורדים']],
 towers:[[0,'roman','חיל מצב רומי ואנשי אגריפס'],[calIndex(5,6),'judean','המורדים']]
};
const campDates={gabao_camp:[calIndex(6,18),calIndex(7,8)],scopus:[calIndex(6,26),calIndex(7,8)]};
function siteHolder(id){const t=siteControl[id];if(!t)return null;const i=calIndex(cal.m,cal.d);let r=t[0];for(const e of t)if(i>=e[0])r=e;return {people:r[1],people_he:r[2]}}
window.__siteHolder=siteHolder;
window.__siteActive=s=>{const c=campDates[s.id];if(!c)return true;const i=calIndex(cal.m,cal.d);return i>=c[0]&&i<=c[1]};
function setDate(m,d){
 cal={m:clamp(m|0,0,11),d:clamp(d|0,1,30)};try{localStorage.setItem(calSave,JSON.stringify(cal))}catch{}
 chooseSeason(calSeason(cal.m));feast=!!calFeastName();const fe=$('festival');if(fe)fe.checked=feast;
 times=almanac(calSunDay());skyStamp=-1;prev='';
 const cm=$('calMonth'),cd=$('calDay');if(cm)cm.value=cal.m;if(cd){cd.max=calLen(cal.m);cd.value=min(cal.d,calLen(cal.m))}
 const cl=$('calLabel');if(cl)cl.textContent=calLabel();
 garrison()
}
// Garrisons: auxiliaries at the posts that Rome holds on the current date.
const garrisonPosts=[{id:'antonia',x:136,z:-78,n:6,r:18},{id:'towers',x:-120,z:-830,n:6,r:18},{id:'masada',n:6},{id:'cypros',n:4},{id:'machaerus',n:5},{id:'gabao_camp',n:10,r:60},{id:'scopus',n:10,r:60}];
let soldierId=5000;
const landSite=id=>(window.__landSites||[]).find(s=>s.id===id);
let _landV=null;const landVillages=()=>_landV||(window.__hamlets&&window.__landSites?_landV=window.__landSites.concat(window.__hamlets):window.__landSites||[]);
function postActive(q){if(campDates[q.id]){const s=landSite(q.id);return !!s&&window.__siteActive(s)}const h=siteHolder(q.id);return !!h&&h.people==='roman'}
function postXZ(q){if(q.x!=null)return [q.x,q.z];const s=landSite(q.id);return s?landGame(s.lat,s.lon):null}
function dropPost(q){for(let i=crowd.length-1;i>=0;i--)if(crowd[i].post===q)crowd.splice(i,1);q.done=false}
function garrison(){for(const q of garrisonPosts)if(q.done&&!postActive(q))dropPost(q)}
function garrisonTick(){
 for(const q of garrisonPosts){
  const c=postXZ(q);if(!c)continue;const d=hypot(c[0]-p.x,c[1]-p.z);
  if(q.done){if(d>1800)dropPost(q);continue}
  if(d>600||!postActive(q))continue;
  if(q.x==null&&!(window.__builtSites&&window.__builtSites.has(q.id)))continue;
  let k=0;
  for(let t=0;t<90&&k<q.n;t++){
   const a=rand()*TAU,r=4+rand()*(q.r||28),x=c[0]+cos(a)*r,z=c[1]+sin(a)*r,b=a+PI/2;
   const n=addWalker(x,z,'soldier',[[x+cos(b)*5,z+sin(b)*5],[x-cos(b)*5,z-sin(b)*5]],rand()*TAU);
   if(n){n.post=q;n.id=soldierId++;n.color=0x9c5038;n.s=range(.97,1.04);n.pace=range(.85,1.05);k++}
  }
  q.done=k>0
 }
}
function calNext(){let {m,d}=cal;d++;if(d>calLen(m)){d=1;m=(m+1)%12}setDate(m,d)}
const isWetSeason=()=>weather==='rain';
function layerActive(style){
 if(!style)return true;
 return style<3?style===variant:style===3?isWetSeason():style===4?weather==='spring':style===5?weather==='summer':style===6?feast:false
}
const sectionStreet=[];
function buildGrades(){
 // Grade and material come from one list, preserving the two endpoint levels
 // of the previous game. Each landing or flight catches up to its endpoint.
 let s=0,order=0;
 const slope=.144;
 function add(len,delta,step){
   let x=-870+s,y=-96.2+s*slope;
   sectionStreet.push([x,x+len,y+(step?delta:0),step?0:delta/len]);s+=len
 }
 function flight(n,length){
   const start=s;
   for(let j=0;j<n;j++){
     const run=length/n, u=run*(.23+.025*sin(5.4*j+.71*s));
     let y=-96.2+(start+(j+.5)*run)*slope;
     sectionStreet.push([s-870,s+u-870,y,0],[s+u-870,s+run-870,y+run*slope/2,0]);s+=run
   }
 }
 function ramp(len){
   let count=ceil(len/1.825);
   for(let j=0;j<count;j++)add(len/count,len/count*slope,false)
 }
 // The model assigns these open runs to junctions and to shop thresholds.
 for(const [start,len] of [[0,7],[52,6],[104,12],[163,22],[223,8],[275,14],[353,13],[391,6],[447,17],[497,11],[540,10]]){
   let gap=start-s;
   if(gap>.01){
    let n=round(gap/(1.81+.21*sin(++order)));
    if(start===223){flight(3,5);gap-=5;n=round(gap/1.95)}
    flight(n,gap)
   }
   ramp(len)
 }
}
buildGrades();
function pathLevel(x){
 let a=0,b=sectionStreet.length;
 while(a+1<b){let m=(a+b)>>1;if(sectionStreet[m][0]<=x)a=m;else b=m}
 let [u,v,y,r]=sectionStreet[a];return y+clamp(x-u,0,v-u)*r
}
const banquetLevel=-17+80*17/110;
function banquetArea(x,z){return x>=-163&&x<=-123&&z>=-270&&z<=-226}
function banquetApron(x,z){return x>=-147&&x<=-139&&z>=-276&&z<-270}
function terrace(x,z){
 // Natural variation on the upper ridge, soft transition to the main spine.
 const upland=smooth(428,540,-z)*smooth(36,110,abs(x+55))*smooth(850,780,-z);
 return upland*(2.6*sin(x*.023+z*.008)+1.7*cos(z*.037+x*.012))
}
const wallLine=z=>-540-15*sin((z+320)*.00948)+12*sin((z+320)*.01896);
function precinct(){
 let old=seed;seed=913738;
 upperLane();lookout();sidePassage();royalDetails();quarry();
 westShops();buildTriclinium();
 for(let a=-276;a< -270;a+=.6){
  let b=min(-270,a+.6);
  let c=t=>mix(cityHeight(-143,-276),banquetLevel,(t+276)/6)+.014;
  face([-147,c(a),a],[-147,c(b),b],[-139,c(b),b],[-139,c(a),a],ivory,4)
 }
 detail=0;seed=old
}
function upperLane(){
 // Joints follow the gradient. The sides have narrow drainage channels.
 let h=z=>cityHeight(-55,z);
 for(let k=-463;k< -300;){
   let l=min(-300,k+range(1.05,2.43));
   for(let i=-5;i<5;i++){
    let a=-55+i*1.18,b=a+1.18;
    function vert(x,z,t=0){return [x,h(z)+.007+t,z]}
    let t=(i===-5||i===4)?.048:0;
    face(vert(a+.008,k+.008,t),vert(a+.008,l-.008,t),vert(b-.008,l-.008,t),vert(b-.008,k+.008,t),tone(0xe0c8a8,range(.93,1.055)),4);
    if(t){
      let d=i<0?b:a;
      face(vert(d,k,t),vert(d,l,t),vert(d,l,-.046),vert(d,k,-.046),0xb69672,4,.82);
      face(vert(d-.102,k+.02),vert(d-.102,l-.02),vert(d+.102,l-.02),vert(d+.102,k+.02),0x92806c,4,.7)
    }
   } k=l
 }
 // Northern side of the lane, recessed stone portals around the threshold.
 for(let [a,b,H,c]of [[-372,-361,7.44,0xe5c9a2],[-361,-351,5.7,0xece1c7],[-351,-343,8.25,0xd7b486],[-343,-333,6.16,0xe8cda4],[-333,-325,5.4,0xe5c59f]]){
   const z=(a+b)/2,y=h(z),d=b-a,x=-50.02+range(-.39,.83),Y=y+H;
   box(x+5.6,y-3,z,11.2,H+3,d,c,2,true);
   mapped.push([x+5.6,z,11.2,d,'house']);
   box(x+5.6,Y,z,11.58,.28,d+.14,ivory,4);
   if(H<7)box(x+7,Y+.28,z+1.2,5,2.2,d*.52,stone,3,true);
   detail=3;
   for(let s of [-1,1]){
    box(x-.14,y-.48,z+s*.92,.31,3.13,.35,stone,3);
    for(let j=0;j<3;j++)box(x-.152,y+j*.82,z+s*.92,.347,.078,.37,ivory,4);
    box(x-.16,y+3.7,z+s*2.44,.18,1.31,.93,umber,5);
    box(x-.22,y+3.55,z+s*2.44,.34,.15,1.19,white,4);
    for(let u=-2;u<=2;u++)box(x-.27,y+3.7,z+s*2.44+.18*u,.06,1.32,.043,0x855832,5)
   }
   box(x-.13,y+2.61,z,.37,.34,2.43,ivory,3);
   box(x-.13,y+2.95,z,.46,.106,2.55,white,4);
   for(let j=-3;j<=3;j++)box(x-.048,y-.19,z+j*.218,.1,2.80,.207,j%2?0x74472e:0x64351f,28);
   for(let j of [.38,1.25,2.21])box(x-.115,y+j,z,.062,.138,1.49,0x573722,5);
   for(let j of [-1,1])pillar(x-.81,y-.43,z+2.37*j,.25,.82,.31,0xc5976f,4,9);
   box(x-.33,y+.02,z,.65,.153,2.08,ivory,4);
   // A pergola, suspended shade and a line of supporting timbers.
   if(H<7){
     for(let t of [-3,3]){
      let u=x-2.02;
      pillar(u,h(z+t)-.23,z+t,.069,3.65+y-h(z+t),.054,wood,5,7);
      beam([u,y+3.35,z+t],[x,y+3.58,z+t],.066,wood,5,6);
      solid(u,z+t,.14,.14,h(z+t),y+3.35)
     }
     beam([x-2.02,y+3.34,z-3],[x-2.02,y+3.34,z+3],.061,wood,5,6);
     for(let i=0;i<24;i++){
      let pt=(j,t)=>[x-.05-t*2.03,y+3.61-t*.25-.113*sin(PI*j/24)-.13*sin(t*PI),z-3+j/4];
      for(let j=0;j<4;j++)face(pt(i,j/4),pt(i+1,j/4),pt(i+1,(j+1)/4),pt(i,(j+1)/4),i%9<2?0x864332:0xe4c8a0,6,1,[0,1,0])
     }
   }
   detail=0
 }
 // A pair of narrow walled gardens near the bridge entrance.
 for(let [x,z] of [[-44,-317],[-65,-324]]){
   let y=h(z);
   box(x,y-2.15,z,5.6,2.71,6.7,stone,2,true);
   slab(x,y+.592,z,5.24,6.4,0x815b40,8);
   tree(x,y>0?z-.6:z-1.2,7.9,1);
   for(let s of [-1,1])box(x+s*2.7,y+.5,z,.2,.25,6.76,ivory,4);
   for(let j=0;j<9;j++)pillar(x+range(-2.5,2.5),y+.55,z+range(-2.8,2.8),.22,.58,.048,0x778048,25,5)
 }
}
function sidePassage(){
 // A conjectural western branch, inspired by the 3 m wide, 24 m long excavated street.
 const X=-691,Z=pilgrimZ(X)-4.05;
 for(let i=0;i<15;i++){
   let z=Z-i*1.6,y=cityHeight(X,z);
   for(let s of [-1,1]){
     let u=X+s*1.75;
     box(u,y-1.39,z-.8,.41,2.53+.32*sin(i*.91+s),1.6,tone(stone,range(.89,1)),2,true);
     box(u,y+1.14+.32*sin(i*.91+s),z-.8,.46,.11,1.62,ivory,4);
     for(let j=0;j<2;j++){
      let x=X+.75*s,z0=z-.8*j;
      let point=(a,b)=>[a,cityHeight(a,b)+.012,b];
      face(point(x-.74,z0-.79),point(x-.74,z0-.01),point(x+.74,z0-.01),point(x+.74,z0-.79),j?ivory:stone,4,1,[0,1,0])
     }
   }
 }
 for(let s of [-1,1]){
   let x=X+5.51*s,z=Z-14;
   house(x,z,7.4,16,s===1?5.42:7.8);
   tree(X+4*s,Z-28.9,6,0)
 }
 const ap=pilgrimZ(-675)+3.31;
 for(let i=0;i<5;i++)box(-675,cityHeight(-675,ap)+.235*i-.33,ap,3.61-i*.46,.56,2.28-i*.32,ivory,3,true);
}
function royalDetails(){
 for(let z of [-861,-841])for(let x of [-270,-98])for(let side of [-1,1]){
  let u=x+side*37;
  for(let i=-3;i<=3;i++){
    let a=u+side*.7*sin(i),b=z+i*1.22,h=height(a,b);
    pillar(a,h-.35,b,.44,.8,.51,0xca9065,4,8);
    pillar(a,h+.45,b,.55,1+cos(i)*.25,.28,0x658040,25,7)
  }
 }
 // Arched shadowed stair supports beneath the southern landings.
 for(let x of [-299,-294,-289,-284,-279]){
  let h=steps(x),z=-92.11;
  box(x,-17.3,z,4.96,h+17.28,.93,stone,3,true);
  if(h< -14)continue;
  for(let i=0;i<15;i++){
    let a=PI*i/15,b=a+PI/15;
    let pt=(t,r,d)=>[x+r*cos(t),h-1.86+r*sin(t),z-d];
    face(pt(a,1.32,.48),pt(b,1.32,.48),pt(b,1.58,.48),pt(a,1.58,.48),ivory,3);
    face(pt(a,1.32,.475),pt(b,1.32,.475),[x,h-1.86,z-.475],null,0x48372b,4)
  }
  box(x,-17.15,z-.475,2.64,h+15.3,.018,0x48372b,4)
 }
}
function quarry(){
 // North-west rock faces, partly cut bedrock and unused masonry.
 for(let j=0;j<6;j++){
   let x=274+j*6;
   for(let i=0;i<5;i++){
     let z=-311+i*6,y=height(x,z);
     let h=max(.3,2.45-j*.49+.36*cos(i));
     if(i===2&&j>1)continue;
     box(x,y-.48,z,5.94,h+.48,5.92,tone(0xddbd94,range(.84,1.04)),3,true);
     for(let k=-1;k<=1;k++)box(x+1.87*k,y+h,z+.05,1.84,.3+rand()*.45,4.84,0xe4caa2,4)
   }
 }
}
// The roof is open to walkers. Heights include each individual stair.
const roofY=15.02;
function roofLevel(x,z){
 if(x>=-86&&x<=-73&&z>=-377&&z<=-344)return roofY;
 if(z>=-377&&z<=-373&&x< -59&&x> -73)return cityHeight(x,-375)+(roofY-cityHeight(x,-375))*ceil((-59-x)*2)/28;
 return null
}
function lookout(){
 const y=cityHeight(-59,-375);
 for(let j=0;j<28;j++){
  let h=mix(y,roofY,(j+1)/28),x=-59.25-j*.5;
  box(x,y-1,-375,.5,h-y+1,4,ivory,3);
  for(let z of [-376.94,-373.06]){box(x,y-1,z,.51,h-y+1.71,.31,stone,2,true);box(x,h+.71,z,.51,.12,.36,ivory,4)}
 }
 box(-79.5,-1,-360.5,13,roofY+1,33,stone,2);
 slab(-79.5,roofY+.007,-360.5,13,33,0xe3c396,4);
 mapped.push([-79.5,-360.5,13,33,'house']);
 for(let [x,z,w,d]of [[-79.5,-344,13,.32],[-79.5,-377,13,.32],[-86,-360.5,.32,33],[-73,-358.5,.32,29]]){
  box(x,roofY,z,w,.82,d,0xe5cba1,2,true);
  box(x,roofY+.82,z,w+.06,.09,d+.06,white,4);
  solid(x,z,w,d,-100,roofY+.9)
 }
 for(let x of [-82,-76])for(let z of [-365,-361,-357]){
   slab(x,roofY+.017,z,4.6,3.4,(x+z)%3?0x994732:0x966536,6);
   for(let s of [-1,1])for(let u of [1.41,1.59])slab(x,roofY+.021,z+s*u,4.6,.065,0xf4d39e,4)
 }
 for(let x of [-76,-83]){
  pillar(x,roofY,-349,.25,2.58,.2,ivory,4,12);solid(x,-349,.5,.5,roofY,roofY+2.6)
 }
 for(let i=0;i<20;i++){
   let p=(j,k)=>[-83+j*.35,roofY+2.59-.4*sin(PI*j/20)-.2*k,-349-3*k];
   face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%4===0?blue:ivory,6)
 }
 beam([-83,roofY+2.41,-352],[-83,roofY+1.19,-349],.052,wood,5);
 beam([-76,roofY+2.41,-352],[-76,roofY+1.19,-349],.052,wood,5)
}
function splashCourt(t,cam){
 if(hypot(cam.x+134,cam.z+248)>23)return;
 const h=banquetLevel+.549;
 for(let j=0;j<6;j++){
  let x=-133.81,z=-248+(j-2.5)*1.84;
  for(let i=0;i<12;i++){
    let f=(t*2.55+i*.393+j*.777)%1,a=i*3.481+j*.55,u=x+f*.185*sin(a),v=z+f*.185*cos(a),b=h+.5*f*(1-f);
    beam([u,b,v],[u-.004,b+.02,v+.005],.0083,0xb4e1d8,7,3)
  }
 }
}

;
// fountain.js
'use strict';
// Weksler-Bdolah 2025, 'Atiqot 119, Stratum 15, pp. 271, 298–305.
// Two 7 m halls flank a 10.5 m fountain in a 24.5 x c.10 m room.
// The basin is one reading of the excavated parapet. The fittings, court,
// adjacent mosaic, roof, jets, exact position and date of operation are conjectural.
function buildTriclinium(){
 const oldSeed=seed,oldDetail=detail,Y=-4.63636,Z=-248;
 seed=251534;detail=0;
 const lime=0xf0d9ae,chalk=0xf9ecce,sand=0xcda975,red=0x973925,teal=0x24595a,
       black=0x403739,clay=0xc47746,cedar=0x624126,brass=0xc79251;
 function b(x,h,z,w,th,d,c=lime,t=4,barrier=false){box(x,Y+h,z,w,th,d,c,t,barrier)}
 function p(x,h,z,w,d,c=chalk,t=4){slab(x,Y+h,z,w,d,c,t)}
 function wall(x,z,w,d,h=4.8){
   b(x,-.04,z,w,h+.04,d,0xdbc294,2,true);
   b(x,h,z,w+.125,.14,d+.125,lime);
 }
 // Lower courses turn a steep hillside into a terrace.
 mapped.push([-143,Z,40,44,'court']);
 b(-143,-7.3,Z,39.99,7.27,43.99,0xb39570,3);
 p(-143,-.014,Z,39.99,43.99,0xe3ca9f,1);
 wall(-123.43,Z,.74,43.8,3.18);wall(-162.57,Z,.74,43.8,4.1);
 wall(-143,-226.46,39.75,.78,2.5);
 for(let s of [-1,1]){
   wall(-143+s*11.16,-269.55,17.42,.74,3.87);
   b(-143+s*2.41,0,-269.52,.59,3.5,.93,chalk,4,true);
   b(-143+s*2.41,0,-269.54,.88,.4,.9,sand);
   b(-143+s*2.41,3.12,-269.52,.91,.26,.94,chalk);
   b(-143+s*2.13,0,-268.15,.2,3.25,2.25,cedar,5,true);
   for(let k=0;k<4;k++)b(-143+s*2.13,.24+k*.89,-268.15,.24,.117,2.29,0x976244,5);
 }
 b(-143,3.38,-269.53,6.17,.49,.92,lime);
 b(-143,3.87,-269.52,6.3,.28,.94,chalk);
 // Open-fronted hall. Reservoir and service end adjoin the north wall.
 wall(-129.62,Z,.76,25.9,5.52);
 for(let s of [-1,1]){
   wall(-135,Z+s*12.61,10.09,.72,5.52);
   b(-135,5.12,Z+s*9,10.83,.46,7.95,lime,4,true);
   b(-140.28,4.73,Z+s*9,.35,.39,8.2,cedar,5);
   for(let j=0;j<8;j++)b(-135,4.88,Z+s*(5.5+j),10.83,.27,.18,0x865337,5);
   for(let k of [5.33,9.36,12.45])col(-139.88,Y,Z+s*k,4.74,.217);
   for(let k of [5.33,12.45])b(-135.1,4.44,Z+s*k,10.52,.23,.44,lime);
 }
 b(-131.25,0,Z,2.5,5.14,10.5,0xdec79e,3,true);
 b(-131.35,5.14,Z,3.2,.33,10.55,chalk);
 p(-135,0,Z,10,24.5,0x91765c);
 // Large, fine-jointed limestone flagstones, 1.0–1.7 by 0.7–1.0 m.
 detail=2;
 for(let i=0;i<12;i++){
   let z=Z-12.25;
   for(let j=0;j<18;j++){
     const end=j===17?Z+12.25:Z-12.25+(j+1)*24.5/18+range(-.14,.14);
     p(-140+(i+.5)*10/12,.009,(z+end)/2,10/12-.007,end-z-.007,tone(lime,range(.925,1.027)));z=end
   }
 }
 // A shallow drain, a paler deposit at its margins, and a raised southern lip.
 p(-136,.016,Z,.18,10.5,chalk);p(-136,.018,Z,.13,10.46,0x867c71);
 b(-136.113,.011,Z,.068,.052,10.45,lime);
 for(let k=0;k<3;k++)p(-135,.015,Z+2.73+k*.8,2,.094,0xb3a589);
 // Six piers with overlapping smooth leaves. The stone mouths carry a
 // parabolic jet. The stream narrows as the water accelerates.
 detail=0;
 b(-132.655,0,Z,.31,1.02,10.6,0xceb07c,4,true);
 for(let [h,th,w,c] of [[.06,.16,.32,lime],[.93,.13,.33,chalk],[1.06,.11,.28,sand],[1.17,.06,.38,chalk],[3.89,.12,.3,lime],[4.01,.17,.5,chalk],[4.18,.28,.26,sand],[4.46,.07,.46,lime],[4.53,.2,.67,chalk]])
   b(-132.57,h,Z,w,th,10.72,c);
 for(let i=0;i<6;i++){
   const z=Z+1.84*(i-2.5);
   b(-132.658,1.22,z,.338,1.96,.442,chalk);
   b(-132.68,1.23,z,.46,.145,.6,lime);
   b(-132.668,3.1,z,.43,.105,.57,sand);
   b(-132.722,3.18,z,.47,.62,.51,lime);
   b(-132.72,3.77,z,.682,.123,.797,chalk);
   detail=2;
   for(let row=0;row<2;row++)for(let k=-2;k<=2;k++){
     const a=k*.57+row*.12,h=3.18+.158*row,R=.252+.032*row;
     function pt(t,q){
       const f=a+.29*q*sin(t*2.74),r=R+.163*t*t-.038*q*q;
       return [-132.72-r*cos(f),Y+h+.401*t-.049*t**6,z+r*sin(f),.67+.44*t]
     }
     for(let j=0;j<3;j++)for(let s of [-1,1]){
       let t=j/3,v=(j+1)/3;
       face(pt(t,0),pt(t,s),pt(v,s),pt(v,0),s>0?chalk:lime,4,1,[-cos(a)*.916,.4,sin(a)*.916])
     }
   }
   beam([-132.86,Y+3.5,z],[-133.071,Y+3.5,z],.092,0x937143,29,10,.074);
   beam([-133.046,Y+3.5,z],[-133.087,Y+3.5,z],.089,brass,29,10);
   function jet(t){return [-133.08-.73*t,Y+3.5-2.97*t*t,z]}
   for(let k=0;k<9;k++){
     let t=k/9,v=(k+1)/9;
     const radius=t=>.049/(1+59*t*t)**.221;
     beam(jet(t),jet(v),radius(t),0xaae0df,7,5,radius(v))
   }
   detail=0
 }
 for(let i=0;i<5;i++){
   let z=Z+(i-2)*1.84;
   b(-132.53,1.36,z,.084,2.36,1.22,sand);
   b(-132.546,1.44,z,.098,2.2,1.06,lime);
   b(-132.566,1.5,z,.102,2.08,.94,0xcfc2a5)
 }
 b(-133.62,.01,Z,1.58,.453,10.5,0x698584,4,true);
 water(-133.56,Y+.53,Z,1.27,10.2);
 b(-134.31,.01,Z,.23,.601,10.64,lime,4,true);
 b(-134.325,.606,Z,.28,.088,10.71,chalk);
 for(let s of [-1,1])b(-133.52,.01,Z+s*5.198,1.61,.662,.21,lime,4,true);
 // The small projections below the cornice catch light across the facade.
 detail=2;
 for(let i=-20;i<=20;i++)b(-132.795,4.355,Z+i*.256,.208,.143,.11,chalk);
 // Painted plaster, framed panels and low socles on the dining-room walls.
 function painted(x,z,alongZ,dir,len,count,pigment){
   function rect(u,h,w,H,d,c,t=4){
     let v=d*dir;
     const point=(u,h)=>[x+(alongZ?v:u),Y+h,z+(alongZ?u:v),.83+.15*sin(h*.64)+.03*cos(u*.43)];
     face(point(u-w/2,h),point(u+w/2,h),point(u+w/2,h+H),point(u-w/2,h+H),c,t,1,alongZ?[dir,0,0]:[0,0,dir])
   }
   rect(0,.02,len,4.58,.009,chalk);
   rect(0,.025,len,.948,.014,black);
   for(let [h,th,c] of [[.11,.052,sand],[.86,.045,sand],[1.02,.087,red],[3.89,.09,red],[4.07,.18,pigment],[4.31,.071,black]])rect(0,h,len,th,.021,c);
   for(let j=0;j<count;j++){
     let w=len/count,u=w*(j-(count-1)*.5);
     rect(u,1.19,w-.11,2.61,.03,pigment);
     rect(u,1.28,w-.28,2.43,.036,0xeac083);
     rect(u,1.31,w-.34,2.37,.043,tone(pigment,.965));
     rect(u,.2,w-.22,.55,.03,tone(sand,.72));
     rect(u,.254,w-.35,.44,.04,tone(black,1.34))
   }
 }
 function couch(x,z,alongZ,width,c){
   const A=alongZ?1.16:width,B=alongZ?width:1.16;
   b(x,.012,z,A-.1,.296,B-.1,0xb89a73,4,true);
   b(x,.28,z,A,.102,B,cedar,5);
   // Soft, bulging mattress section with two differently woven bands.
   function point(t,q,h,w){
     let d=w*q,u=(width-.072*t**4)*t*.5;
     return [x+(alongZ?d:u),Y+h+.013*sin(u*6.7)-.054*t**8,z+(alongZ?u:d),1-.09*t*t]
   }
   for(let j=0;j<8;j++){
     let t=-1+j/4,v=t+.25;
     for(let s of [-1,1]){
       let lo=f=>point(f,s,.37,.52),mid=f=>point(f,s,.487,.58),hi=f=>point(f,s,.585,.494),top=f=>point(f,0,.626,0);
       face(lo(t),lo(v),mid(v),mid(t),c,21,1,alongZ?[s,0,0]:[0,0,s]);
       face(mid(t),mid(v),hi(v),hi(t),j===1||j===6?0xf3cc84:c,31,1,alongZ?[s*.707,.707,0]:[0,.707,s*.707]);
       face(hi(t),hi(v),top(v),top(t),j===1||j===6?tone(c,1.34):c,11,1,[0,1,0]);
       if(j===0||j===7){
         let f=j?v:t,normal=alongZ?[0,0,f]:[f,0,0];
         face(lo(f),mid(f),hi(f),top(f),c,21,1,normal);
         face(lo(f),top(f),point(f,0,.37,0),null,c,21,1,normal)
       }
     }
   }
   let offset=.32*width;
   let P=q=>[x+(alongZ?q:offset),Y+.774,z+(alongZ?offset:q)];
   beam(P(-.47),P(.47),.218,lime,21,10);
   for(let s of [-1,1]){
     beam(P(s*.31),P(s*.368),.221,c,31,10);
     beam(P(s*.47),P(s*.49),.218,sand,21,10,.001)
   }
 }
 function dish(x,z,h,r,c,deep){
   const u=deep?1.32:.54;
   wareWheel(x,Y+h,z,r,[[0,.44,c,.6],[.12,.48,c],[.2*u,.7,c],[.96*u,.96,c],[u,1,c],[u,.85,chalk],[.31*u,.56,tone(c,.77),.6]],11,.2,4,1)
 }
 for(let s of [-1,1]){
   let z=Z+8.75*s,pigment=s===1?teal:red;
   painted(-130,z,true,-1,7,4,pigment);
   painted(-135,Z+12.25*s,false,-s,10,5,pigment);
   for(let d of [-1,1])couch(-133.48,z+2.6*d,false,3.96,pigment);
   couch(-130.933,z,true,3.95,pigment);
   for(let d of [-1,1])for(let k of [-1,1])b(-133.56+d*.83,.012,z+k*.488,.15,.53,.15,cedar,5);
   b(-133.56,.535,z,2.14,.116,1.35,chalk,4,true);
   dish(-133.82,z,.652,.306,0xe9d8bb,false);
   dish(-132.925,z-.119,.652,.187,s===1?0xae5733:chalk,true);
   dish(-134.22,z+.353,.652,.122,chalk,true);
   dish(-133.33,z+.396,.652,.147,lime,true);
   for(let k=0;k<12;k++){
     let a=2.4*k,r=.198*sqrt(k/12);
     gardenBerry(-133.82+r*cos(a),Y+.805+.088*(1-r/.2),z+r*sin(a),.059,.047,k%2?0x996047:0x776449)
   }
   for(let k=0;k<2;k++)craftedPot(-137.9+k*.69,Y+.01,Z+s*11.61,.284+k*.064,k?0xab5137:0xd5975a);
   solid(-137.52,Z+s*11.61,1.43,.73,Y,Y+.8)
 }
 // Covered southern portico. The repaired geometric floor draws on the
 // Herodian Quarter as a comparison only (HA-ESI 119, Geva 2007).
 detail=0;
 b(-156.36,4.03,Z,12.33,.31,28.82,0xdac49b,4,true);
 b(-150.49,3.74,Z,.51,.332,28.86,cedar,5);
 for(let s of [-1,1]){
   for(let k of [2.62,6.51,10.29,14.1])col(-150.49,Y,Z+s*k,3.74,.211);
   wall(-156.68,Z+s*14.12,11.14,.57,4.02);
   wall(-158.19,Z+s*4.02,8.12,.43,4.02);
   for(let k of [3,7.46,12.13])col(-140,Y,Z+s*(k+13.65)/1.37,4.7,.189);
 }
 for(let k=-7;k<=7;k++)b(-156.42,3.89,Z+1.92*k,12.25,.178,.143,0x926745,5);
 detail=2;
 painted(-162.2,Z,true,1,7.58,4,red);
 const cx=-155.3,cy=.059,N=72;
 const point=(i,r,h=cy)=>[cx+r*cos(TAU*i/N),Y+h,Z+r*sin(TAU*i/N)];
 for(let [i,c] of [black,chalk,red,chalk,red,chalk].entries())p(cx,.021+i*.005,Z,5.7-i*.183,5.7-i*.183,c,20);
 for(let i=0;i<N;i++){
   for(let [a,r,c] of [[.43,.51,black],[1.117,1.195,black],[1.751,1.83,black],[1.912,2.123,i%2?red:black]]){
     face(point(i,a),point(i+1,a),point(i+1,r),point(i,r),c,20,1,[0,1,0]);
   }
   if(i%3===0){
     for(let [a,r] of [[.51,1.117],[1.195,1.751]])face(point(i,a),point(i+.324,a),point(i+.324,r),point(i,r),black,20,1,[0,1,0])
   }
   if(i%6===0){
     let pt=(f,r)=>[cx+cos((i+f)*TAU/N)*r,Y+cy,Z+sin((i+f)*TAU/N)*r];
     face(pt(.42,1.722),pt(1.65,1.355),pt(2.8,1.722),null,red,20,1,[0,1,0])
   }
 }
 for(let j=0;j<11;j++){
   const l=.28+.099*sin(j*1.97),x=cx-1.92+sin(j*2)*.08;
   p(x,cy+.006,Z-.56+j*.076,l*2.1,.078,j<3?0xb3aa9b:0xf6e8cd,j<3?4:20);
 }
 // Shade behind the forecourt wall and two planted beds outside the hall.
 detail=0;
 for(let s of [-1,1]){
   let z=Z+s*16.8;
   b(-132,.008,z,11,.25,4.7,0xbba07e,4,true);
   p(-132,.261,z,10.33,4.06,0x8f7651,8);
   b(-129.5,3.89,z,10.64,.21,4.97,cedar,5);
   for(let j of [-1,1])col(-134.56,Y+.256,z+j*2.1,3.637,.184)
 }
 detail=oldDetail;seed=oldSeed;
}

;
// porch.js
'use strict';
// The stepped massing and variant widths come from the parent sanctuary.
// The profiles, bays and restrained gilding on the returns are conjectural.
// Local u runs right as seen from outside, d measures projection from the stone.
function finishSanctuary(y,body,josephus){
 const old=detail, milk=0xfff8e5, chalk=0xf9edcf, trim=0xebb655, shade=0xac8861;
 function facade(x,z,nx,nz){
   const p=(u,h,d,a=1)=>[x+u*nz+d*nx,y+h,z-u*nx+d*nz,a];
   // Skip automatic subdivision of slim strips, but retain their real normals.
   const q=(a,b,c,d,k,t=4,ao=1)=>face(a,b,c,d,k,t,ao,null,true);
   // Open at the back. The four returns and drafted margin are one tapered mesh.
   function plate(u,h,w,H,d,D,k=milk,t=4,b=.04){
    let l=u-w*.5,r=l+w;
    const A=p(l,h,d,.76),B=p(r,h,d,.76),C=p(r,h+H,d,.9),E=p(l,h+H,d,.9);
    const a=p(l+b,h+b,D,.96),e=p(l+b,h+H-b,D),c=p(r-b,h+H-b,D),f=p(r-b,h+b,D,.96);
    q(A,B,f,a,k,t,.78);q(B,C,c,f,k,t);q(C,E,e,c,k,t);q(E,A,a,e,k,t);q(a,f,c,e,k,t)
   }
   // Extend each projecting course by its depth only at a convex corner.
   function course(w,mitreL,mitreR,profile){
    let left,right;
    for(let [h,d,k,t,a] of profile){
     let l=p(-w/2-(mitreL?d:0),h,d),r=p(w/2+(mitreR?d:0),h,d);
     if(left)q(left,right,r,l,k,t,a);left=l;right=r
    }
   }
   // The undercut must read from the far side of the valley on a small screen.
   function crown(w,h,L,R,large=true){
    // The side chambers retain the top course of small openings.
    const dy=large?1:.392,depth=d=>large||d<0?d:.13+.85*d;
    const pts=[
      [0,-.025],[.15,.24,chalk],[.24,.26,milk],[.3,.15,shade,4,.8],
      [.52,.15,chalk,4,.88],[.65,.25,milk],[.79,.28,trim,9],
      [.83,.19,shade,4,.72],[1.63,.19,large&&josephus?trim:chalk,large&&josephus?9:4],
      [1.76,.3,trim,9],[1.94,.3,milk],[2,.26,chalk,4,.72],
      [2.49,.26,shade,4,.79],[2.56,.55,chalk,4,.86],[2.62,.71,milk,4,.79],
      [2.87,.71,milk],[2.95,.44,chalk],[3,.39,trim,9],[3.11,.5,milk],
      [3.27,.64,milk],[3.35,.64,milk],[3.35,-.019,chalk]
    ];
    course(w,L,R,pts.map(([t,d,...rest])=>[h+t*dy,depth(d),...rest]));
    detail=5;
    let count=round(w/(large?.89:.73));
    for(let j=0;j<count;j++){
     let u=w*((j+.5)/count-.5);
     plate(u,h+2.03*dy,large?.435:.32,.475*dy,depth(.239),depth(.61),milk,4,.025);
    }
    detail=old;
   }
   function pier(u,h,H,w,d){
    plate(u,h,w*1.29,.29,.012,d+.16,chalk,4,.052);
    plate(u,h+.29,w*1.14,.38,.016,d+.1,milk,4,.086);
    plate(u,h+.67,w,H-1.73,.025,d,milk,4,.08);
    plate(u,h+H-1.06,w*1.084,.186,.012,d+.074,chalk,4,.034);
    plate(u,h+H-.874,w*1.145,.44,.008,d+.145,milk,4,.109);
    plate(u,h+H-.434,w*1.318,.201,.012,d+.18,trim,9,.056);
    plate(u,h+H-.233,w*1.4,.23,.009,d+.27,milk,4,.043);
    detail=4;
    for(let side of [-1,1]){
     let v=u+side*w*.37;
     plate(v,h+.775,.083,H-1.95,d-.014,d+.043,chalk,4,.023)
    }
    detail=old
   }
   return {p,q,plate,crown,pier,course}
 }
 // West. Blind bays keep the central wall closed. Their heights align with
 // the offsets of the side chambers and with the clerestory to either side.
 let back=facade(0,-39.16,0,-1),baseWall=facade(0,-44,0,-1);
 back.crown(22,36.57,true,true);
 back.course(22,true,true,[[17.62,-.018],[17.73,.29,ivory],[18.05,.29,milk],[18.18,.16,chalk],[18.19,-.024,chalk]]);
 for(let i=-2;i<=2;i++){
   let u=4.96*i;
   back.pier(u,18.2,18.35,1.42,.452);
   if(i<2){
    // Recessed dados above a shadowed string course.
    const v=u+2.48;
    back.plate(v,18.38,3.36,2.19,-.022,.099,chalk,4,.115);
    back.plate(v,20.59,3.53,.225,-.012,.229,milk,4,.054);
    back.plate(v,35.06,3.39,.22,-.022,.195,milk,4,.044);
    back.plate(v,35.3,3.31,.812,-.01,.125,chalk,4,.086)
   }
 }
 baseWall.crown(body,15.94,true,true,false);
 for(let i=-2;i<=2;i++){
   let u=(body-2.24)*.25*i;
   baseWall.pier(u,1.33,14.6,1.27,.341);
   for(let h of [5.16,10.35])baseWall.plate(u,h,1.38,.442,.304,.424,chalk,4,.057)
 }
 for(let s of [-1,1]){
   let f=facade(s*11,-23.1,s,0),b=facade(s*body*.5,-25.52,s,0);
   f.crown(32.12,36.57,s<0,s>0);
   f.course(32.12,s<0,s>0,[[17.62,-.018],[17.73,.29,ivory],[18.05,.29,milk],[18.18,.16,chalk],[18.19,-.024,chalk]]);
   b.crown(36.96,15.94,s<0,s>0,false);
   for(let u of [-15.094,-9.325,-1.235,6.855,14.98])f.pier(-s*u,18.2,18.35,1.25,.339);
   for(let j=0;j<4;j++){
     // Use the positions of the existing openings, keeping their apertures free.
     let u=-s*(10.9-8.09*j);
     for(let side of [-1,1])f.plate(u+side*.472,23.93,.21,4.74,-.009,.212,milk,4,.039);
     f.plate(u,23.57,1.43,.194,-.012,.316,chalk,4,.036);
     f.plate(u,28.6,1.36,.251,-.014,.273,milk,4,.056);
     f.plate(u,28.86,1.53,.112,-.021,.361,ivory,4,.023);
     detail=4;
     for(let k=0;k<5;k++){
      let h=24.57+.84*k;
      f.plate(u,h,.71,.068,.114,.162,0xad7641,29,.013)
     }
     for(let a of [-1,1])f.plate(u+.156*a,24.07,.052,4.45,.119,.18,0xad7641,29,.013);
     detail=old;
     const v=-s*(15.17-9.25*j);
     for(let k=0;k<3;k++){
       let h=4.15+5.19*k;
       for(let side of [-1,1])b.plate(v+side*.291,h,.123,1.267,-.007,.1,milk,4,.023)
     }
   }
   // Turn the cornice at the projecting shoulders of the eastern porch.
   const wing=facade(16.5*s,-7.04,0,-1),short=facade(22*s,-3.52,s,0);
   wing.crown(11,36.57,s>0,s<0);
   short.crown(7.04,36.57,s<0,s>0);
   for(let side of [-1,1]){
    short.pier(2.24*side,.32,35.89,1.36,.394);
    wing.pier(3.93*side,18.2,18.35,1.43,.397)
   }
   // The facade already has its own frieze. Continue two fine profiles around
   // the returns rather than obscuring the stone or gilded variant.
   for(let [h,k,t] of [[31.49,milk,4],[34.52,trim,9]]){
    short.plate(0,h,7.03,.278,-.02,.35,k,t,.05);
    wing.plate(0,h,10.98,.278,-.02,.35,k,t,.05)
   }
 }
 // Fine drafted margins and shallow gilded panel joints seen from the east.
 let east=facade(0,0,0,1);
 detail=4;
 for(let s of [-1,1]){
   let x=14.45*s;
   for(let h of [.072,.61])east.plate(x,h,8.31,.496,.12,.52,milk,4,.053);
   east.plate(x,1.115,8.35,.256,.11,.67,ivory,4,.054);
   if(josephus){
    for(let j=0;j<13;j++){
     let h=1.42+j*2.206;
     let cuts=j%2?[-4.169,-2.81,0,2.81,4.169]:[-4.169,-1.394,1.394,4.169];
     for(let i=1;i<cuts.length;i++){
      let width=cuts[i]-cuts[i-1],u=x+(cuts[i]+cuts[i-1])/2;
      east.plate(u,h,width-.011,2.195,.14,.176,tone(0xffc356,.985+.016*sin(i*9+j*43)),9,.024)
     }
    }
   }
 }
 // Two narrow fillets define the edge of the upper frieze.
 for(let h of [35.66,38.254])east.plate(0,h,43.74,.146,-.002,.338,glint,9,.043);
 detail=old
}

;
// westshops.js
'use strict';
// A conjectural run of shops above the western causeway. Staggered plots
// descend towards +Z. Objects are aligned to a level shelf, not to the
// street's grade. The merchant and visitor can meet between the counters.
function westShops(){
 const keepSeed=seed, keepLayer=detail;
 const limestone=0xe0c69f, lime=0xf0dfbf, ash=0x8b5d3e, beamWood=0x66402b, ochre=0xd19848;
 const rush=0xc1955b,undyed=0xf4dfb1,indigo=0x244e63,wineDye=0x963c2d,oliveDye=0x797351;
 const ground=z=>cityHeight(-61,z);
 const strut=(a,b,r,c=ash,t=5,n=5)=>beam(a,b,r,c,t,n);
 function facade(front,lo,hi,H,c,style){
   const mid=(lo+hi)/2,w=hi-lo,x0=-68.78,depth=front-x0,x=(x0+front)/2;
   const y=ground(mid),bottom=ground(hi)-.47,top=y+H;
   detail=0;
   // The merchant fronts are set into a shallow, shaded recess.
   const nook=style===1||style===3, side=style===1?1.23:1.46;
   box(x,bottom,mid,depth,top-bottom,w,c,2,true);
   mapped.push([x,mid,depth,w,'house']);
   const f=front+(nook?.77:0);
   if(nook){
    box(front+.38,y+3.81,mid,.78,H-3.81,w,c,2,true);
    for(let s of [-1,1]){
     const z=mid+s*(w-side)*.5;
     box(front+.38,bottom,z,.78,y+3.81-bottom,side,c,2,true);
     box(f+.029,bottom,z,.11,y+1.61-bottom,side,limestone,2);
     box(f+.046,y+3.48,z,.16,.31,side+.144,lime,4)
    }
    const z1=lo+side,z2=hi-side;
    face([front+.014,bottom,z2],[front+.014,bottom,z1],[front+.014,y+3.8,z1],[front+.014,y+3.8,z2],0x78513c,4,.58);
    box(front+.42,y+3.59,mid,.78,.238,w-side*1.88,beamWood,5);
    for(let k of [-1,1]){
     let z=mid+k*(w*.5-side-.111);
     box(front+.55,bottom,z,.285,y+3.616-bottom,.21,beamWood,5,true);
     box(front+.55,y+3.361,z,.39,.234,.37,ash,5)
    }
   }
   box((f+x0)/2,top,mid,f-x0+.24,.182,w+.073,lime,4);
   box(f-.09,top+.182,mid,.39,.64,w,limestone,2);
   box(f-.09,top+.822,mid,.468,.097,w+.026,lime,4);
   if(style!==2){
    const roofHeight=style===1?2.56:1.45;
    box(x-.31,top+.18,mid,depth*.68,roofHeight,w*.58,tone(c,.99),2);
    box(x-.31,top+.18+roofHeight,mid,depth*.68+.23,.151,w*.58+.21,lime,4);
    box(x-.31+depth*.34,top+.18+roofHeight*.45,mid+.51,.046,.37,.578,0x4b3929,16)
   }
   detail=2;
   // Slight variations at each casing and pale projecting water channels.
   const F=joineryPlane(f,y,mid,1,true);
   if(!nook){
    F.door(false);
    let side=style?1:-1;
    F.dress(side*w*.29,1.38,.004,1.02,1.12,.056,0x504031,5);
    for(let i=-2;i<=2;i++)F.block(side*w*.29+i*.175,1.38,.078,.044,1.12,.062,ash,5);
    F.dress(side*w*.29,1.25,.012,1.32,.156,.242,limestone,4)
   }
   for(let i=0;i<2;i++){
     let u=(i-.5)*w*.5+.115*sin(hi+i),v=H-2.135+.132*sin(lo),W=.732+style*.068;
     F.panel(u,v,.012,W,1.16,i!==style%2?0x342820:0x513828,i!==style%2?0:16);
     F.windowAt(u,v,W,1.16,true)
   }
   const u=w*.39;
   F.block(u,H+.091,.415,.334,.079,.63,limestone);
   for(let s of [-1,1])F.block(u+s*.144,H+.163,.408,.053,.127,.646,lime);
   F.panel(u,H+.18,.131,.238,.151,0x52392d);
   // Exposed timber ends and a shallow moulding just below the parapet.
   F.block(0,H-.224,.053,w,.12,.134,limestone);
   const count=ceil(w/1.077);
   for(let j=0;j<count;j++)F.block(((j+.5)/count-.5)*w,H-.18,.143,.129,.127,.281,beamWood,5);
   if(style===2){
    F.block(0,3.71,.098,w-.073,.164,.232,lime);
    F.panel(0,3.32,.022,w-.15,.18,wineDye)
   }
 }
 function tent(lo,hi,front,back,main,trim,drop){
   const span=hi-lo,N=24;
   detail=2;
   function cloth(t,f,tail=0){
     let z=mix(lo,hi,t),rib=cos(20*PI*t+.18*sin(8*f)),bulge=sin(PI*t);
     let h=ground(z)+3.32-f*drop-.185*sin(f*PI)-.086*bulge+.036*rib*(.5+f);
     return [mix(back,front,f)+tail*(.21+.128*rib),h-tail*(1+.099*sin(49*t)),z,.98+.034*rib,span*t*2,3*f+tail]
   }
   for(let i=0;i<N;i++){
    let a=i/N,b=(i+1)/N,col=[2,3,11,12,20,21].includes(i)?undyed:main;
    for(let k=0;k<5;k++){
     const p=cloth(a,k/5),q=cloth(b,k/5),r=cloth(b,(k+1)/5),s=cloth(a,(k+1)/5);
     face(p,q,r,s,col,21)
    }
    for(let [j,k,c,t] of [[0,.178,col,21],[.178,.257,trim,31],[.257,.326,col,21]]){
     face(cloth(a,1,j),cloth(b,1,j),cloth(b,1,k),cloth(a,1,k),c,t)
    }
    if(i%2===0){
     const p=cloth(a,1,.325);
     strut(p,[p[0]+.012,p[1]-.084,p[2]+.013],.014,undyed,21,4)
    }
   }
   // Pole lashings and braces at each corner. Each post terminates
   // on its own independent stone shoe on the inclined path.
   let ends=[];
   for(let z of [lo+.105,hi-.105]){
    const x=front-.072,y=ground(z),top=y+3.25-drop;
    box(x,y-.139,z,.279,.326,.265,limestone,4);
    pillar(x,y+.178,z,.091,top-y-.186,.072,ash,28,9);
    solid(x,z,.23,.232,y-.1,top);
    ends.push([x,top,z]);
    for(let i=0;i<4;i++)pillar(x,top-.282+i*.033,z,.096,.027,.093,rush,27,8,1,0,false);
    strut([x,top,z],[back,y+3.263,z],.064,beamWood);
    strut([x,top-.585,z],[x-.677,top+.039,z],.053,ash);
    const s=z<lo+.2?1:-1;
    strut([x,top-.51,z],[x,top-s*.117,z+s*.688],.046,ash)
   }
   strut(ends[0],ends[1],.068,beamWood,5,7)
 }
 function stand(x,z,d,top,width=.992){
   const y=ground(z)+top;
   detail=2;
   for(let s of [-1,1])for(let j of [-1,1]){
    const u=x+s*(width/2-.089),v=z+j*(d/2-.11);
    box(u,ground(v)-.053,v,.113,y-ground(v)-.026,.112,beamWood,5)
   }
   for(let i=0;i<3;i++)box(x+(i-1)*width/3,y-.099,z,width/3-.005,.099,d,tone(ash,.89+.065*i),5);
   box(x,y-.211,z,width-.14,.115,d-.133,beamWood,5);
   solid(x,z,width,d,ground(z+d/2)-.1,y+.36);
   return y
 }
 function clothRoll(x,y,z,r,w,c,stripe){
   detail=1;
   strut([x-w/2,y+r,z],[x+w/2,y+r,z],r,c,21,9);
   for(let s of [-1,1]){
    let u=x+s*w*.37;
    strut([u,y+r,z],[u+.052,y+r,z],r+.004,stripe,31,9);
    const side=(k,R)=>[x+w*.5+.003,y+r+R*sin(k*TAU/9),z+R*cos(k*TAU/9)];
    if(s===1)for(let i=0;i<9;i++){
     face(side(i+1,r),side(i,r),side(i,r*.39),side(i+1,r*.39),tone(c,.91),21);
     face(side(i+1,r*.39),side(i,r*.39),[x+w*.5+.002,y+r,z],null,beamWood,5)
    }
   }
 }
 function hanging(x,y,z,d,len,c,edging){
   const N=16;
   function pt(i,f){
    let t=i/N,rib=sin(t*15+.36*f)+.63*cos(t*29-.41*f);
    return [x+.069+.054*rib*(f+.17),y+.025-len*f-.064*sin(t*PI)-.023*cos(11*t)*f,z+d*(t-.5),.9+.074*rib,4*t,3*f]
   }
   for(let i=0;i<N;i++){
    for(let [a,b,col,t] of [[0,.38,c,21],[.38,.76,c,21],[.76,.85,edging,31],[.85,.9,c,21],[.9,.936,edging,21],[.936,1,c,21]])
      face(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),i===0||i===N-1?edging:col,t);
    if(i%2===0){
      let p=pt(i,1);
      strut(p,[p[0]+.011,p[1]-.085,p[2]-.015],.009,edging,21,3)
    }
   }
   strut([x,y,z-d/2],[x,y,z+d/2],.079,c,21,9)
 }
 function dyer(){
   const z=-349.15,H=ground(z);
   tent(-352.8,-345.5,-58.813,-62.245,wineDye,ochre,.518);
   let y=stand(-59.77,z-1.866,2.235,.836);
   const dyes=[indigo,undyed,oliveDye,wineDye,ochre];
   // Folded goods drape over the near corner, with rolls for display.
   for(let i=0;i<3;i++){
     const w=.619-.022*i,u=-59.744+.028*sin(i);
     box(u,y+.104*i,z-2.48,w,.095,.683,dyes[i],21);
     strut([u+w*.5,y+.104*i+.047,z-2.824],[u+w*.5,y+.104*i+.047,z-2.135],.048,dyes[i],21,7)
   }
   hanging(-59.31,y-.002,z-2.03,1.436,.567,indigo,undyed);
   for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)
     clothRoll(-59.764,y+.242*j,z-1.952+.28*i+.14*j,.14,.949+.037*sin(i+2*j),dyes[(i+3*j)%5],j?undyed:ochre);
   const a=stand(-59.86,z+1.951,2.399,.814);
   hanging(-59.404,a-.008,z+1.643,1.485,.592,undyed,wineDye);
   for(let i=0;i<3;i++){
    const u=-59.854+.014*i,v=z+1.234+.071*i;
    box(u,a+.106*i,v,.853,.104,.697,dyes[4-i],21);
    strut([u+.418,a+.106*i+.049,v-.349],[u+.418,a+.106*i+.049,v+.349],.051,dyes[4-i],21,7)
   }
   craftedPot(-59.841,a,z+2.536,.298,0xd59a65);
   // A waist-height opening between both stands stays clear all the way
   // to the merchant, including the reach check performed by sight().
   detail=1;
   const rod=-62.124;
   strut([rod,H+2.831,z-2.62],[rod,H+2.831,z+2.62],.064,ash,5,8);
   for(let i=-2;i<=2;i++){
     const v=z+i*.94;
     hanging(rod,H+2.831,v,.892,1.48+.322*sin(3.53*i+.61),dyes[i+2],i===-1?wineDye:undyed);
     if(i===-2||i===2)strut([rod-.29,H+2.59,v],[rod,H+2.831,v],.041)
   }
   // A short rail across the uphill end presents a swatch in profile
   // from the main approach, unlike the cloth against the rear wall.
   const v=z-3.216,Y=ground(v);
   strut([-60.76,Y+2.294,v],[-59.222,Y+2.294,v],.039,beamWood);
   for(let u of [-60.691,-59.298])strut([u,Y+2.294,v],[u,Y+2.847,v-.22],.017,rush,27,4);
   const p=(i,t)=>[-60.619+i*.103,Y+2.293-t-.049*sin(i*.262),v-.042+.053*t*cos(i*1.82),.95+.075*sin(i*1.82),i*.23,t*1.65];
   for(let i=0;i<12;i++)for(let [a,b,c]of [[0,.568,indigo],[.568,.643,undyed],[.643,.732,indigo],[.732,.873,ochre],[.873,.963,indigo]])
     face(p(i,a),p(i+1,a),p(i+1,b),p(i,b),i===0||i===11?undyed:c,c===ochre?31:21);
   // Swatch and low partition define one compact collision volume.
   box(-59.885,Y-.181,v,1.37,.831,.16,ash,5);
   solid(-59.885,v,1.39,.197,Y-.218,Y+2.3)
 }
 function loaf(x,y,z,r){
   const color=tone(0xd89d55,range(.84,1.138));
   function point(i,h){
     let a=i*TAU/10,R=r*(1-.21*h)*(1+.038*sin(3*a+z));
     return [x+cos(a)*R,y+h*.045,z+sin(a)*R*.913,.89+.11*h]
   }
   for(let i=0;i<10;i++){
    face(point(i+1,0),point(i,0),point(i,1),point(i+1,1),color,8);
    face(point(i+1,1),point(i,1),[x+.02,y+.068,z],null,tone(color,1.13),8)
   }
 }
 function provisions(){
   tent(-343.4,-337.117,-59.137,-62.361,indigo,undyed,.622);
   const x=-60.119;
   let z=-341.979,y=stand(x,z,1.89,.852,1.134);
   detail=1;
   for(let i=0;i<3;i++)for(let j=0;j<2;j++)for(let k=0;k<1+(i+j)%3;k++)
     loaf(x-.286+j*.546+.033*sin(i*4+j+k),y+.065*k,z-.605+i*.562+.025*sin(i+j+k),.24);
   y=stand(x,-338.765,1.963,.733,1.125);
   harvest(x,y,-339.223,true);
   craftedAmphora(x-.16,y,-338.388,.246,0xbd7148);
   relic(3,x+.226,y,-338.166,1.536,1.73,0xffdbbb);
   detail=1;
   box(-62.227,ground(-340.29)+1.21,-340.29,.563,.094,4.49,ash,5);
   for(let s of [-1,1]){
    const v=-340.29+s*1.671;
    strut([-62.425,ground(-340.29)+.841,v],[-61.991,ground(-340.29)+1.21,v],.052,beamWood);
    craftedPot(-62.231,ground(-340.29)+1.304,v,.23,s>0?0xcc8351:0xb26b44)
   }
   solid(-62.226,-340.29,.58,4.49);
   for(let i=0;i<2;i++){
    let u=-60.71-i*.878,v=-335.591+.408*i;
    craftedPot(u,ground(v),v,.433-i*.037,i?0xb96841:0xcf8651);
    solid(u,v,.748,.748)
   }
 }
 function threshold(){
   // Two water vessels rest at a doorway on the high side.
   const z=-362.447;
   for(let j=0;j<2;j++){
    const u=-60.056-j*.773,v=z+.116*j;
    craftedPot(u,ground(v),v,.36+.043*j,j?0xc38357:0x9d5938);
    solid(u,v,.703,.703)
   }
   const a=-355.441;
   const y=stand(-60.134,a,1.849,.702,1.107);
   harvest(-59.995,y,a+.395);
   relic(0,-59.748,y+.005,a-.054,1.085,2.83,0xffddc5,.18);
   relic(1,-59.761,y+.005,a+.827,1.03,2.6,0xe5ea9c,.1);
   relic(3,-60.455,y,a+.747,1.14,.26,0xf1d8bb);
   craftedPot(-60.19,y,a-.486,.303,0xbf704c);
   sprig(-59.797,y+.007,a-.432,1);
   detail=1;
   const h=ground(-357.39);
   strut([-61.113,h+2.661,-358.97],[-61.113,h+2.661,-356.019],.051,beamWood);
   for(let t of [-358.93,-356.14])
    strut([-61.733,h+2.147,t],[-61.106,h+2.664,t],.047);
   hanging(-61.113,h+2.661,-357.447,1.61,1.169,undyed,indigo);
   box(-61.435,h-.264,-357.44,.81,.715,2.938,limestone,2,true)
 }
 try{
   seed=651775;
   facade(-61.247,-368.968,-360.891,7.265,0xe6cfaa,0);
   facade(-61.753,-360.868,-354.176,6.69,0xe3c599,2);
   facade(-62.44,-354.155,-344.17,7.909,0xebd1a8,1);
   facade(-62.533,-344.151,-334.085,6.27,0xddbb95,3);
   dyer();provisions();threshold()
 }finally{seed=keepSeed;detail=keepLayer}
}

;
// trail.js
'use strict';
// The terrain mesh and the hoof/foot queries share the same triangle diagonal.
// Extra rows along the riverbed keep a shallow crossing without floating roads.
const valleyRows=[125,129,133,140,150,160];
for(let z=168;z<320;z+=8)valleyRows.push(z);
valleyRows.push(320,325,328,329.7,331,333,335,336.3,338,342,350);
for(let z=358;z<947;z+=8)valleyRows.push(z);
valleyRows.push(948);
for(let z=956;z<=1572;z+=8)valleyRows.push(z);
function hillVertex(x,z){
 let hill=hillFormula(x,z),a=abs(z-333);
 if(a<17)hill=mix(streamBed(x)+(a<=2?-.19+.014*a:.14+.32*(a-3.3)),hill,smooth(3.3,17,a));
 return hill
}
const hills=new Map();
function hillPoint(i,j){
 let k=i*500+j;
 if(!hills.has(k))hills.set(k,hillVertex(i*10,valleyRows[j]));
 return hills.get(k)
}
function countryside(x,z){
 let l=0,h=valleyRows.length-1;
 while(h>l+1){let m=(l+h)>>1;if(z<valleyRows[m])h=m;else l=m}
 let i=floor(x*.1),u=x*.1-i,v=clamp((z-valleyRows[l])/(valleyRows[h]-valleyRows[l]),0,1);
 let a=hillPoint(i,l),c=hillPoint(i+1,h);
 return u>v?(1-u)*a+v*c+(u-v)*hillPoint(i+1,l):(1-v)*a+u*c+(v-u)*hillPoint(i,h)
}
function wet(x,z){return isWetSeason()&&inChannel(x,z)}
function inChannel(x,z){
 if(z<330||z>336||x< -385||x>268)return false;
 return abs(z-333)<2.55+.18*sin(x*.83)
}
function roadWidth(z){
 const s=.5*(roadEast(z+1)-roadEast(z-1));
 return (2.23+.31*sin(.217*z)+.29*cos(.063*z)+.12*sin(z*.49)+.78*smooth(182,140,z))*sqrt(1+s*s)
}
function surfaceAt(x,z){
 if(wet(x,z))return 'water';
 if(z>=(x>=-270?160:125))return abs(x-roadEast(z))<roadWidth(z)?'earth':'grass';
 return 'stone'
}
function landscape(){
 detail=9;
 function road(points,z,b){
   let n=ceil((b-z)/1.71);
   for(let j=0;j<n;j++){
    let u=mix(z,b,j/n),v=mix(z,b,(j+1)/n);
    let start=roadEast(u),end=roadEast(v),l=roadWidth(u),r=roadWidth(v);
    let frac=k=>(k-u)/(v-u),center=k=>mix(start,end,frac(k)),width=k=>mix(l,r,frac(k));
    let a=points;
    for(let inside of [p=>u-p[2],p=>p[2]-v,p=>p[0]-center(p[2])-width(p[2]),p=>center(p[2])-p[0]-width(p[2])]){
      let out=[];
      for(let i=0;i<a.length;i++){
        let p=a[i],q=a[(i+1)%a.length],f=inside(p),g=inside(q);
        if(f<=0)out.push(p);
        if((f<0&&g>0)||(f>0&&g<0))out.push(p.map((h,k)=>mix(h,q[k],f/(f-g))))
      }
      a=out;if(a.length<3)break
    }
    a=a.map(([x,y,k])=>[x,y+.028,k,1,(x-center(k))/(2*width(k))+.5,k*.171+x*.024]);
    let c=tone(0xd8b489,1+.034*sin(.61*u)+.053*cos(.122*u));
    for(let i=2;i<a.length;i++)face(a[0],a[i-1],a[i],null,c,19)
   }
 }
 for(let i=-95;i<34;i++)for(let j=0;j<valleyRows.length-1;j++){
   let x=i*10,z=valleyRows[j],b=valleyRows[j+1];
   if(x>=200&&z<160)continue;
   let pt=(u,v)=>[10*u,hillPoint(u,v),valleyRows[v]];
   let A=pt(i,j),B=pt(i,j+1),C=pt(i+1,j+1),D=pt(i+1,j);
   let tan=0xc3a26e,sage=0xb9ad71,waterbank=0x857957;
   let carpet=sin(x*.079+z*.056)+.53*sin(x*.236-z*.187)+.63*cos(x*.029+z*.149);
   let pasture=z>395&&z<1542&&abs(x-roadEast(z))<83+26*carpet;
   let col=abs((z+b)*.5-333)<6?waterbank:z<361?tan:pasture?(carpet>.44?0x909650:carpet<-.71?0xb0a962:0x9da25e):z>800?tan:sage;
   for(let P of [[A,B,C],[A,C,D]]){
     face(...P,null,col,8);
     if(min(roadEast(z),roadEast(b))<=x+20&&max(roadEast(z),roadEast(b))>=x-10)road(P,z,b)
   }
   if(j===5&&i>=-27&&x<200){
    // The eastern retaining wall: ashlar courses leaning slightly back.
    const a=eastEdge(x)-.05,b=eastEdge(x+10)-.05,g=eastFoot(x),h=eastFoot(x+10),n=9,lean=.7;
    for(let k=0;k<n;k++){
     const t=k/n,T=(k+1)/n,at=(X,G,e,q)=>[X,G*(1-q),e+lean*(1-q),.72+.28*min(1,q*3)];
     face(at(x,g,a,t),at(x+10,h,b,t),at(x+10,h,b,T),at(x,g,a,T),tone(0xe3cda6,.95+.06*sin(x*1.7+k*2.3)),3)
    }
   }
 }
 // Seasonal ribbon of water. A local interpretation of the rainy-season valley.
 function edge(i,s){
   let x=i*1.25,z=333+s*(2.63+.16*sin(.78*x));
   return [x,countryside(x,333)+.178-.022*s*s,z,1-.08*abs(s),x*.2,z*.2]
 }
 buildStyle=3;
 for(let i=-308;i<214;i++){
   let strips=[-1,-.85,-.56,0,.56,.85,1];
   for(let j=1;j<strips.length;j++){
    let a=strips[j-1],b=strips[j];
    face(edge(i,a),edge(i,b),edge(i+1,b),edge(i+1,a),j===1||j===6?0x858569:j===2||j===5?0x698777:0x487d79,7)
   }
 }
 buildStyle=0;detail=0
}
function wayside(){
 const old=seed;seed=6767;
 const twig=0x79513a;
 function rock(x,z,r){
  let y=height(x,z),c=pick([0xceb48c,0xbca278,0xa18c68,0x968064]),phase=range(0,6),q=range(.69,1.07);
  let ring=Array.from({length:6},(_,i)=>{
   let a=phase+TAU*i/6;return [cos(a)*r*range(.78,1.12),sin(a)*r*q]
  });
  for(let i=0;i<6;i++){
   const pt=(k,t)=>[x+ring[k][0]*(t?.61:1),y+r*(t?.42+ring[k][0]*.1:-.35),z+ring[k][1]*(t?.61:1),t?1:.55];
   let j=(i+1)%6;
   face(pt(j,0),pt(i,0),pt(i,1),pt(j,1),c,8);
   face(pt(j,1),pt(i,1),[x+.1*r,y+.55*r,z],null,c,8)
  }
 }
 function bush(x,z,H,reed=false){
   let c=reed?pick([0x76803b,0x7b8c51,0x475830]):pick([0x979046,0xb5944c,0x949347,0xc8ab60,0x6c7739]);
   for(let k=0;k<(reed?15:9);k++){
    let a=2.4*k+x,r=H*range(.11,.72),u=x+cos(a)*r,v=z+sin(a)*r,Y=height(u,v)-.037;
    let w=H*(reed?.064:.107),h=H*range(.46,1.24),dx=w*sin(a),dz=-w*cos(a);
    let mid=[u+cos(a)*h*.21,Y+h*.6,v+sin(a)*h*.21,.91];
    let tip=[u+cos(a)*h*.59,Y+h,v+sin(a)*h*.59,1.28];
    let l=[u-dx,Y,v-dz,.39],b=[u+dx,Y,v+dz,.43],q=[mid[0]+dx,mid[1],mid[2]+dz];
    face(l,b,q,mid,c,18,1,[.32*cos(a),.86,.32*sin(a)]);face(mid,q,tip,null,c,18,1,[.36*cos(a),.79,.4*sin(a)])
   }
 }
 detail=1;
 for(let i=0;i<2510;i++){
   let z=range(143,820),s=(i&1)?1:-1,x=roadEast(z)+s*(roadWidth(z)+range(-.36,.25)+pow(rand(),2)*16.3);
   if(abs(z-333)<3)continue;
   if(i%5===0)rock(x,z,range(.14,.61));
   else bush(x,z,range(.17,.61))
 }
 for(let i=0;i<660;i++){
   let x=range(-215,100),z=333+(i%2?-1:1)*range(2.84,6.2);
   if(abs(x-roadEast(z))<4.1)continue;
   if(i%4===0)rock(x,z,range(.3,.92));
   else bush(x,z,range(.35,1.17),true)
 }
 const grassSeed=seed;
 // Bunch grasses, scattered seed heads, and darker groups on moist slopes.
 for(let i=0;i<13150;i++){
   let pasture=i>=12500,extension=i>=8950;
   let z=pasture?range(842,865):extension?range(814,1495):range(147,814),s=i%2?-1:1;
   let x=roadEast(z)+s*(roadWidth(z)+pow(rand(),1.6)*(pasture?11:25)-.18);
   if(extension&&!pasture&&(z>980&&z<1047||z>1240&&z<1318))continue;
   if(inChannel(x,z)||sin(z*.277+x*.16)+.79*cos(.479*x-z*.238)<-.87)continue;
   let color=abs(z-333)<7?0x788248:pick([0x8b944b,0x7b8840,0xabb365,0xc9b575,0xa2a05a,0xcbb46e]);
   let H=range(.22,.77),W=H*range(.75,1.3);
   if(pasture){H*=.83;W*=1.18;color=pick([0x9da654,0x7d8d33,0xb6bd63,0x618038,0x879a40])}
   for(let j=0;j<3;j++){
     let a=i*2.44+j*1.043,u=W*cos(a),v=W*sin(a);
     function corner(k,l){
       let U=x+u*k,V=z+v*k;
       return [U,height(U,V)-.057+H*l,V,l?1.31:.47,.5+.5*k,1-l]
     }
     face(corner(-1,0),corner(1,0),corner(1,1),corner(-1,1),color,25,1,[.23*cos(a),.88,.23*sin(a)])
   }
 }
 for(let i=0;i<95;i++){
   const z=range(839,870),x=roadEast(z)+(i%2?1:-1)*(roadWidth(z)+range(.3,12.7));
   if(i%4===0)rock(x,z,range(.18,.51));else bush(x,z,range(.25,.61))
 }
 seed=grassSeed;
 detail=0;
 for(let i=0;i<69;i++){
   let z=range(179,772),x=roadEast(z)+(i%2?1:-1)*(roadWidth(z)+range(6,13));
   if(abs(z-333)>13&&!(z>352&&z<397&&x< -75))olive(x,z,range(3.7,6))
 }
 for(let s of [-1,1]){
   for(let k=0;k<4;k++)tree(-335+s*(7.7+k%2*3.3),88+8*k,7.4+1.6*k,k%2);
   let Y=height(-335,122);
   for(let j=0;j<11;j++){
    let h=Y+.543*j;
    relief(-335+s*3.99,h,120.48,.92,.526,.22,ivory,4,.05)
   }
   for(let j=0;j<4;j++){
    let u=-335+s*(3.38-j*.075);
    box(u,Y,122.5,.068,5.65,3.59,wood,5);
    if(j===3){
     solid(u,122.5,.29,3.62,Y,Y+5.65);
     for(let h of [.47,1.28,4.36,5.11])box(u,Y+h,122.5,.15,.24,3.64,0x594331,9)
    }
   }
   for(let i=0;i<14;i++){
    let x=-335+s*(5.42+range(0,2.42)),z=110+range(-1.46,1.34);
    pot(x,height(x,z),z,range(.22,.52),pick([0x945735,0xc48050,0xd39867]))
   }
   solid(-335+s*6.65,110,3,3.27);
   for(let k=0;k<5;k++){
     let z=145+k*4.23,x=roadEast(z)+s*5.02,y=height(x,z);
     pillar(x,y-.04,z,.106,1.18,.08,twig,5,7);
     if(k)for(let h of [.47,.91]){
       let u=roadEast(z-4.23)+s*5.02;
       beam([x,y+h,z],[u,height(u,z-4.23)+h,z-4.23],.051,twig,5,6)
     }
     solid(x,z,.23,.23,y,y+1.13)
   }
 }
 detail=3;
 for(let i=0;i<18;i++){
   let a=PI*i/18,b=PI*(i+1)/18;
   function pt(k,r){return [-335+r*cos(k),height(-335,122)+3.18+sin(k)*r,120.38]}
   face(pt(a,3.03),pt(a,3.62),pt(b,3.62),pt(b,3.03),i%2?stone:ivory,4);
   face(pt(a,3.03),pt(b,3.03),[...pt(b,3.03).slice(0,2),124.5],[...pt(a,3.03).slice(0,2),124.5],stone,4)
 }
 detail=0;
 seed=old
}

// An imagined series of farms on the eastern extension of the measured relief.
// Keep a clear right of way on curves and preserve the seed of the old city.
function eastFarms(){
 const before=seed,level=detail;seed=32179;detail=0;
 const track=roadEast;
 for(let z=830;z<1549;z+=14+floor(rand()*13)){
   const side=rand()<.5?1:-1;
   const x=track(z)+side*range(8,25);
   if(z>977&&z<1035||z>1240&&z<1316||z>1470)continue;
   if(z%3)olive(x,z,range(3.8,5.5));else tree(x,z,range(5,9),1)
 }
 for(let s of [-1,1]){
   for(let i=0;i<104;i++){
     const z=832+rand()*712,x=track(z)+s*range(18,183),h=height(x,z);
     if((z<1032&&z>968||z>1230&&z<1324||z>1460)&&abs(x-track(z))<42)continue;
     const r=range(.43,3.4);
     const colour=pick([0xb3a37a,0xd5bc95,0xcbaf7d]);
     const ring=(k,t)=>{
       let a=(k%7)*TAU/7+x,L=r*(.86+.14*cos(a*3+x))*(t?.73:1);
       return [x+cos(a)*L+t*r*.16,h+r*(t?.36+.14*cos(a*2)+.11*sin(a):-.72),z+sin(a)*L*.91,t?.98:.5]
     };
     for(let k=0;k<7;k++){
       face(ring(k+1,0),ring(k,0),ring(k,1),ring(k+1,1),colour,2);
       face(ring(k+1,1),ring(k,1),[x+.16*r,h+.56*r,z],null,colour,2)
     }
     if(r>1.25)solid(x,z,1.3*r,1.3*r)
   }
 }
 // Individually coursed, tapered field shelter with a low doorway.
 const tx=track(1004)-10,tz=1004,ty=height(tx,tz);
 solid(tx,tz,4.4,4.4);
 for(let l=-4;l<14;l++){
   const n=22,r=2.3-.037*l;
   for(let i=0;i<n;i++){
     let u=TAU*(i+.5*(l&1))/n;
     if(cos(u)>.95&&l<6)continue;
     function q(j,top,inside){
       let a=u+(j?1:-1)*(PI/n-.002),d=r-.45*inside-.035*top;
       return [tx+cos(a)*d,ty+(l+top)*.31,tz+sin(a)*d,.84+.16*top]
     }
     let c=tone(0xc4af88,range(.88,1.11));
     face(q(0,0,0),q(0,1,0),q(1,1,0),q(1,0,0),c,2);
     for(let j=0;j<2;j++)face(q(j,0,0),q(j,0,1),q(j,1,1),q(j,1,0),c,2);
     if(l===13)face(q(0,1,0),q(0,1,1),q(1,1,1),q(1,1,0),c,2)
   }
 }
 pillar(tx,ty-1,tz,1.75,4.35,1.62,0x564337,5,20);
 box(tx+2.13,ty+1.75,tz,.65,.28,1.96,ivory,2);
 for(let j of [-1,1])tree(tx-1,tz+j*5.7,7.8,1);
 for(let side of [-1,1])for(let row=0;row<4;row++){
   for(let i=0;i<15;i++){
     let z=1260+i*2.66,x=track(z)+side*(8+row*6.4);
     if(i===6+row||i===7+row)continue;
     let y=height(x,z);
     box(x,y-1.17,z,.74,1.89,2.72,0xb9a27e,2,true);
     box(x,y+.72,z,.91,.14,2.69,0xdbc199,2);
     if(i%3===1&&row%2)olive(x+3*side,z,4.74)
   }
 }
 // A trellised strip and coloured fruit to the east of the shelter.
 for(let j=0;j<4;j++)for(let i=0;i<14;i++){
   let z=1014+2*i,x=track(z)+10+j*4,y=height(x,z);
   beam([x,y-.2,z],[x+.12,y+1.37,z],.058,wood,5,6);
   if(i<13)beam([x,y+1.16,z],[track(z+2)+10+j*4,height(track(z+2)+10+j*4,z+2)+1.16,z+2],.041,wood,5,5);
   detail=3;
   for(let k=0;k<8;k++){
     let a=k*2.39,w=range(.26,.62),u=x+cos(a)*.28,h=y+range(.74,1.4),v=z+sin(a)*.87;
     face([u-w,h-.2,v,.62,0,1],[u+w,h-.2,v,.62,1,1],[u+w,h+.64,v+.38,1.2,1,0],[u-w,h+.64,v+.38,1.2,0,0],pick([0x668339,0x718948,0x8d9b50]),24,1,[.3,.9,.3])
   }
   detail=0
 }
 let w=track(1510)+7.65,z=1510,h=height(w,z);
 for(let [x,d] of [[17,-13],[21,1],[17,15],[-16,14],[-19,-8],[-18,-20]])house(track(z+d)+x,z+d,9,8,4.45);
 stall(w,z-8,1,0x865035);tree(w+1,z+6,8);tree(w-13,z+2,6.3);
 pillar(w,h-.9,z,1.12,1.54,1.04,stone,2,18);pillar(w,h+.64,z,.86,.036,.86,0x342b23,0,20);
 for(let s of [-1,1])box(w+s*.94,h+.56,z,.14,2.13,.15,wood,5);
 box(w,h+2.68,z,2.52,.21,.21,wood,5);beam([w,h+.65,z],[w,h+2.68,z],.018,0x9c723d,5);
 solid(w,z,2.13,2.13);pot(w-1.61,height(w-1.61,z),z,.53,0xab6035);
 let b=height(w,z-3);box(w,b-.7,z-3,3.68,1.27,1.48,stone,2,true);
 water(w,b+.61,z-3,3.33,1.16);
 for(let s of [-1,1])box(w,b+.56,z-3+s*.66,3.69,.16,.18,ivory,2);
 seed=before;detail=level
}

;
// sculpt.js
'use strict';
// Decoded once. Positions, outward normals and local colour at each vertex.
let _sculptTemp=new Float32Array(0);
function getSculptTemp(n){if(_sculptTemp.length<n)_sculptTemp=new Float32Array(n);return _sculptTemp}
function readSurface(pos,faces){
 const v=Uint8Array.from(atob(pos),c=>c.charCodeAt(0)),d=new Int16Array(v.buffer);
 const count=v.length/12,b=new Float32Array(count*9);
 for(let i=0;i<count;i++)for(let j=0;j<3;j++){
  b[i*9+j]=d[6*i+j]/12000;b[i*9+3+j]=(v[i*12+6+j]-127)/126;b[i*9+6+j]=v[i*12+9+j]
 }
 const _n=count*10;return {b,ix:new Uint16Array(Uint8Array.from(atob(faces),c=>c.charCodeAt(0)).buffer),get temp(){return getSculptTemp(_n)}}
}
const bayHorse=readSurface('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bAHSNoQtiVz4iEYnPP6WNm0tdFr3iEYnWf6+N7ctdGT6i0gokAEJOMktimb6ikcnDvt4OHotbmv6i0gojARhOIQtj2r6hkYm8PuDOb0tb3T8ikcnWgR8Oaotj3P7hkUmkPttOrUtbnv8iUcnCQTcOsQtj3/8iUcnhfuTO64tboX8jEgojAUNPHktk4n7ikcnNv5jPeEtc5T7jUkosv6hPq8tdp/5jEgoEQKRPdYtjJb6ikcnfAKrPoItjZ/4ikcnZQC/Pestgpf7i0gonf4AOfYtdW/8ikgnzgEUOfQti2/7iEYnEf5OOg8ucnr8iUcnNAAhOi4ugXj9iEcnJgILOggujHj8h0Ynr/1COwUucYL8jEgorv/MOykufIf9jUkodAEEOyMuioD9ikcnsP09PPgtcYr8jkkoTwJfPPItjYz8jEgo','AAABAAIAAgADAAQAAQADAAIAAAAFAAEABgAFAAAABwAIAAAACAAGAAAAAwAJAAQAAQAFAAMACAAKAAYACwAKAAgAAwAMAAkABQANAAMADQAMAAMABgAKAAUACgANAAUADgAJAAwADwAMAA0ACgAPAA0AEAAPAAoAEAAKAAsAEQAOAAwADwARAAwAEgARAA8AEgAPABAAEwAUABUAEwACABYAFQACABMAAAACABUAAAAVABcABwAAABcAGAAHABcACAAHABgAGQAIABgAAgAEABYAGgAIABkABAAJABsAGgAcAAsACAAaAAsAHQAcABoAGwAJAB4ACQAOAB4AEAALABwAEAAcAB8AHgAOACAADgAhACAADgARACEAIQARABIAEgAQACIAIwAiABAAIwAQAB8AJAAgACEAEgAlACEAJQAkACEAIgAlABIAJgAnABQAKAAVACcAFQAUACcAKQAXACgAFwAVACgAKQAqABcAJgATACsAFAATACYAGAAXACoALAAtACoALQAYACoAKwAWAC4AEwAWACsAGQAYAC0ALwAZAC0AFgAEAC4ABAAwAC4ALwAxABkAMQAaABkAMgAwABsABAAbADAAHQAaADEAHQAzABwANAAyABsAGwAeADQAHAAzAB8AHwAzADUANAAeADYAHgAgADYAHwA3ACMAHwA1ADcAIAA4ADYAOAAgACQAIgAjADkAIwA3ADkAOAAkADoAJAA7ADoAJAAlADsAJQAiADwAOwAlADwAPAAiADkAPQA+ACcAPgA/ACcAKAAnAD8AKQAoAEAAKAA/AEAAQAAqACkAJgBBAD0AJwAmAD0AKwBCAEEAJgArAEEALABDAC0AKwAuAEIALwAtAEMALgBEAEIALwBDAEUARgBEAC4ARgAuAEcARwAuADAARQBIAC8ALwBIADEAMAAyAEcARwAyAEkAMQBIAB0ASABKAB0ASQAyAEsAHQBKADMASgBMADMATQBLADQANABLADIATgA1AEwATAA1ADMANgBPAE0ANAA2AE0ANQBOAFAANgBRAE8ANQBQADcAUgBRADYANgA4AFIANwBTADkAUABTADcAOABUAFIAOgBUADgAVQA6ADsAVQA7ADwAOQBWADwAUwBWADkAPgBXAD8AVwBAAD8APgA9AFgAQABZACoAKgBZACwAWQBaACwAQgBbAEEALABaAEMAWgBcAEMAQgBdAFsAQgBEAF0ARABeAF0AQwBcAEUAXABfAEUARABgAF4ARgBgAEQAYABGAEcAYQBgAEcARQBiAGMASABFAGMAYgBFAF8ARwBJAGEASABjAEoASQBLAGQASgBlAEwAZgBkAE0AZABLAE0ATABlAGcATgBMAGcATgBnAGgATQBPAGYATgBpAFAATgBoAGkAaQBqAFAAawBRAFIAUABsAFMAagBsAFAAUgBtAGsAVABtAFIAUwBuAFYAbABuAFMAbwBUADoAVQBvADoAcABVADwAVgBwADwAQABxAFkAWABBAHIAWAA9AEEAWQBzAFoAWgBzAHQAQQBbAHIAWgB0AFwAXAB0AHUAXQB2AHcAXQBeAHYAXAB1AF8AXwB1AHgAXgBgAHYAYAB5AHYAeQBgAGEAYgB6AHsAYwBiAHsAXwB6AGIAeAB6AF8AYQBJAHkAeQBJAHwAYwB7AEoAewB9AEoAfgB8AGQAZAB8AEkAfwBlAH0AfQBlAEoAgACBAGYAZgCBAIIAfgBkAIIAggBkAGYAZQB/AGcAfwCDAGcAZwCDAGgAgwCEAGgAaACEAIUAhgCAAGYAZgBPAIYAaACHAGkAaACFAIcAUQCIAIYAUQCGAE8AaQCHAGoAawCIAFEAawCJAIgAbQCJAGsAbACKAG4AVABvAG0AbgBwAFYAVQCLAG8AVQCMAIsAcACMAFUAcACNAIwAjgCNAHAAbgCOAHAAPgCPAFcAVwCPAJAAQABXAJAAQACQAHEAWAByAJEAPgBYAJEAcQCSAFkAcwBZAJIAcgCTAJQAcwCVAHQAlQCWAHQAkwByAFsAlwB0AJYAXQCYAJMAkwBbAF0AdQB0AJcAmABdAHcAmQB4AJcAlwB4AHUAmgCbAHcAmwCYAHcAdwB2AJwAmgB3AJwAnAB2AHkAewB6AJ0AegB4AJkAegCZAJ0AnQCZAJ4AngCZAJ8AnACgAJoAeQB8AJwAfACgAJwAnQChAHsAoQB9AHsAngCiAJ0AogChAJ0AogCeAJ8AgQCbAJoAgQCjAJsAgQCaAIIAggCaAKAAfgCCAHwAfACCAKAAfwB9AIMAgwB9AKEAhACDAKIAogCDAKEAogCfAIQAnwCkAIQAgAClAIEApQCjAIEApACFAIQApgCFAKQApQCAAIYAhQCmAIcApQCGAIgApwClAIgAhwCmAKgAagCHAKgAagCoAKkAbABqAKkAqQCKAGwAqgBuAIoAbwCrAG0AiwCrAG8AbgCsAI4AqgCsAG4AiwCMAK0AjACNAK0ArgCtAI0AjgCuAI0APgCRAI8AkQByAK8AkgCwAHMArwByAJQAcwCwAJUAkwCxAJQAkwCyALEAlgCzAJcAmACyAJMAtACyAJgAtQCZAJcAtQCXALMAmACbALQAtACbALYAtQC3AJkAtwCfAJkAtwC4AJ8AmwCjALYAtgCjALkAnwC4AKQAuAC6AKQAuwC5AKUAuQCjAKUAugCmAKQAvACmALoAuwClAL0AvAC+AKYAvQClAKcApgC+AKgAiAC/AKcAiQC/AIgAiQDAAL8AwACJAG0AwQDAAG0AwQBtAKsArACqAMIAwQCrAMMAxACsAMIAqwCLAMUAiwCtAMYAiwDGAMUArgCOAMcAxwCOAKwArQDIAMYArgDIAK0AkACPAMkAjwDKAMkAkADJAHEAjwCRAMsAzACSAHEAlACxAM0AzQCvAJQAlQCwAM4AzwCVAM4AlgCVAM8AsQCyANAA0ACyANEAlgDPALMAsgC0ANEAswDSALUAtAC2ANMA1AC9AKcAqAC+ANUApwC/ANQAqADVAKkA1QDWAKkAqQDWANcAigCpANcAigDYAKoAigDXANgAqgDYAMIAwwDZAMEAwgDaAMQAwgDYANoAwwCrANsAqwDFANsAxwCsANwA3ACsAMQAxgDdAMUA3QDGAMgA3gCPAMsAygCPAN4A3wBxAMkA3wDMAHEA4ACRAK8AywCRAOAAkgDhALAArwDNAOAAsADhAM4AsQDQAM0A0QC0AOIAtADTAOIAtwC1AOMAtgDkANMAuAC3AOMAuQDkALYAugC4AOUAuQC7AOQA5AC7AOYAugDlALwA5QDnALwA5gC7AL0AvgC8AOcA5gC9ANQA5gDUAOgAvgDnANUA6QDUAL8A6QC/AOoA6gC/AMAA1wDrANgAwQDsAMAA7ADqAMAA2ADrAO0A2QDsAMEA2gDYAO0AxADaAO4A3ADEAO8A7wDEAO4ArgDwAMgA8ADHAPEA8ACuAMcA3ADxAMcAyQDKAPIAyQDyAN8AzADzAJIA4QCSAPMA9ACzAM8A0gCzAPQA0ADRAPUA0QDiAPUA9gC1ANIAtQD2AOMA4gDTAPcA0wDkAPcA4wD4ALgA5wD5ANUA6ADUAOkA1QD5ANYA+QD6ANYA1wDWAPsA1gD6APsA6gD8AOkA6wDXAPsA7QD9ANoA/gDsANkA2gD9AO4AwwD/ANkAwwDbAP8A2wAAAf8A2wDFAAEBAAHbAAEBxQDdAAEB3QDIAAIBAgHIAPAAygADAQQBygAFAfIABAEFAcoABQEGAfIABwEIAcsA3gDLAAMBywAIAQMBAwHKAN4A8gAGAd8AzADfAAkB3wAGAQkB8wDMAAkBBwHgAAoBywDgAAcB4QDzAAsB4ADNAAoBzQAMAQoBCwHOAOEACwENAc4AzQDQAAwBDQHPAM4AzwANAfQA0AD1AA4B9gDSAPQA9gAPAfgA+ADjAPYA+AAQAbgA9wDkABEBuAAQAeUAEQHkAOYA5wDlABIBEQHmABMB5gDoABMBEwHoABQB5wASAfkA6ADpABQBFAHpAPwA+QAVAfoA/ADqABYB6wD7AO0A+wAXAe0A6gDsABYBFgHsABgB7QAXAf0A/gAYAewAGQH+ANkA2QD/ABkB7wDuABoB/wAbARkBAAEbAf8A3AAcAfEA3ADvABwBAQHdAB0BHQHdAAIBAgHwAB4BHgHwAPEA8wAJAR8B8wAfAQsB0AAOAQwB9QAgAQ4BDwH2APQA9QDiACABIAHiACEB4gD3ACEBEwEUASIBEgEVAfkAFAH8ACIBIgH8ACMBFQEkAfoAJAElAfoA+gAlAfsAFgEjAfwAJQEmAfsAJgEXAfsAFwEnAf0AKAEYAf4AKQEoAf4A/gAZASkB/QAqAe4AKgH9ACcB7gAqARoBHAHvACsBKwHvABoBLAEbAQABAQEsAQABLQEdAQIBHgEtAQIBBAEDAS4BAwEvAS4BBQEEAS4BBQEuATABBgEFATEBBQEwATEBCAEHAS8BBwEyAS8BLwEDAQgBCQEGATEBCQExAR8BMgEHAQoBMwEyAQoBCwEfATQBDAE1AQoBCgE1ATMBCwE0AQ0BNAE2AQ0BDAEOATUBNgH0AA0BNQEOATcBNgE4AfQADgEgATcBDwH0ADgBOQE3ASABOgEPATgBIAEhATkBOgH4AA8BOgE7AfgAIQH3ADwB+AA7ARAB9wARATwBPAERAT0BEAE7AeUAOwE+AeUAPQERAT8B5QA+ARIBEQETAT8BPgFAARIBEwEiAT8BJAEVAUABFQESAUABIwE/ASIBJgElAUEBGAFCARYBQgFDARYBRAEXASYBJwEXAUQBJwFFASoBRgEoASkBKQFHAUYBRwEpARkBGgFIASsBSAEaASoBAQFJASwBSQEBAR0BHgHxAEoB8QAcAUoBSwFMAS8BTAEuAS8BLgFMATABSwEvATIBHwExAU0BNAEfAU0BMwE1AU4BTwE2ATQBUAFOATUBNQE3AVABTwE4ATYBOAFRAToBUgE6AVEBOgFSATsBOQEhATwBOwFTAT4BVAE/AVUBJAFAAVYBPwEjAVUBVgElASQBVQEjAUMBVgFBASUBIwEWAUMBGAEoAUIBQgEoAVcBWAFHARkBGQEbAVgBHAErAVkBKwFIAVkBHAFaAUoBWQFaARwBTAFLAVsBWwFcAUwBTAFcATABMAFcATEBMgFdAUsBSwFdAVsBMQFcAV4BTQExAV4BMwFfATIBXwFdATIBTQFeAWABYAE0AU0BTgFfATMBNAFgAWEBYQFPATQBUAE3AWIBOAFPAWMBYwFPAWEBYgE5AWQBNwE5AWIBYwFRATgBUQFlAVIBZAE8AWYBOQE8AWQBZwE7AVIBPAE9AWYBZgE9AWgBOwFnAVMBPQE/AWgBaAE/AWkBUwFqAT4BPwFUAWkBPgFqAUABagFWAUABVAFVAWsBVQFDAWsBQwFCAWwBJgFBAUQBQQFtAUQBRAFuAScBJwFuAUUBRgFvASgBbwFXASgBRQFuAXABKgFxAUgBGwFyAVgBGwEsAXIBcwFJAR0BLQFzAR0BdAEtAR4BSgF0AR4BXQF1AVsBXAFbAXYBWwF1AXYBXAF2AXcBXgFcAXcBXQFfAXgBdQFdAXgBeQFeAXcBYAFeAXkBXwFOAXoBeAFfAXoBYAF5AXsBYQFgAXsBTgFQAXwBfAF6AU4BUAFiAXwBYQF9AWMBewF9AWEBfAFkAX4BYgFkAXwBYwF9AVEBfQF/AVEBfgFkAYABfwFlAVEBgAFkAYEBZAFmAYEBggFSAWUBZwFSAYIBgQFmAWgBZwGCAYMBgwFTAWcBUwGDAWoBgwGEAWoBaQFUAYUBhAGGAWoBVAGHAYUBVAFrAYcBagGIAVYBiAGJAVYBawFDAWwBVgGJAUEBQQGJAW0BigFsAUIBiwGKAUIBQgFXAYsBRAFtAW4BjAFvAUYBRgFHAYwBRQGNASoBjQFFAXABKgGNAXEBjgGMAUcBRwFYAY4BWAGPAY4BWAFyAY8BkAFyASwBSQGQASwBWgGRAUoBWQGRAVoBkgFzAS0BdAGSAS0BeAGTAXUBdgF1AZMBlAF2AZMBdwF2AZQBlQF3AZQBlQF5AXcBegGWAXgBlgGTAXgBlQGXAXkBeQGXAXsBegF8AZgBmAGWAXoBmAF8AZkBmgF7AZcBewGaAX0BfAF+AZkBfgGbAZkBnAF/AZoBmgF/AX0BnQGbAX4BgAGdAX4BngF/AZwBfwGeAWUBgAGBAZ8BnQGAAZ8BggGeAaABggFlAZ4BnwGBAaEBggGgAaIBaAGjAYEBgQGjAaEBgwGCAaIBaAFpAaMBagGGAYgBhgGkAYgBhwFrAaUBawFsAaUBiQGmAW0BbQGmAW4BpwGLAVcBVwFvAacBbwGMAagBcAGpAY0BcQGqAUgBSAGrAVkBSAGqAasBcgGsAY8BrAFyAZABSQGtAZABrQFJAXMBdAFKAa4BkQGuAUoBlgGvAZMBlAGTAa8BlQGUAbABsAGUAa8BlQGwAZcBmAGxAZYBrwGWAbEBsgGvAbEBsAGvAbIBswGwAbIBsAGzAZcBmAGZAbQBsQGYAbQBtQGxAbQBtgGyAbUBtQGyAbEBswGyAbYBlwGzAZoBswG2AbcBmgGzAbcBmQGbAbQBtQG0AbgBuAG0AZsBtgG1AbgBuQG2AbgBtwG2AbkBmgG3AZwBnAG3AbkBugGbAZ0BuwG4AboBugG4AZsBuwG8AbgBuAG8AbkBnAG5AZ4BngG5AbwBnQGfAb0BugGdAb0BvgGeAbwBoAGeAb4BvwGDAaIBvwGEAYMBaQGFAaMBhAG/AYYBvwHAAYYBpAHBAYgBpQFsAcIBiAHBAYkBwQHDAYkBbAGKAcIBwgGKAcQBiQHDAaYBbgGmAcUBbgGpAXABqQFuAcUBqAGnAW8BjQHGAXEBjQGpAcYBxwGMAY4ByAGRAVkByAFZAasByQG6Ab0BuwG6AckBygG7AckBvAG7AcoBvAHKAb4BvQGfAcsByQG9AcsBoAG+AcwBzAGiAaABzQGfAaEBzQGhAaMBzgHNAaMBowGFAc4BzgGFAc8BhQGHAdABwAHRAYYB0QGkAYYB0QHBAaQBigGLAcQBxAGLAdIBiwGnAdMBqAGMAdQBqQHVAcYBxwHUAYwBcQHGAaoB1gGOAY8BjwHXAdYBrAHXAY8BkAHYAawB2AGQAa0B2QG+AcoBvgHZAdoBzAG+AdoBnwHNAdsBywGfAdsBhQHQAc8BhwGlAdABwQHcAcMBwgHEAd0BxAHSAd0BwwHeAaYBpgHeAcUBiwHTAdIBqQHFAdUBqAHUAacB1QHfAcYB1gHHAY4BqgHgAasBrgGRAeEBkQHIAeEBcwHYAa0B4gHYAXMBcwGSAeIBdAHjAZIB4wHiAZIBrgHjAXQB5AHjAa4B4QHkAa4BygHJAeUByQHmAeUBygHlAecBygHnAdkBogHMAegB6AG/AaIB6QHAAb8B6QHRAcABzwHQAeoB0QHrAcEBpQHsAdABwQHrAdwB7AGlAd0BpQHCAd0B3AHtAcMB3QHSAe4B0wGnAe8BxQHwAdUB1AHvAacB3wHxAcYBqgHGAfIBqgHyAeABrAHzAdcBrAHYAfMByAH0AeEBqwH0AcgBqwHgAfQB4wH1AeIByQHLAfYB5gHJAfYBzQHOAfcBvwHoAfgB+AHpAb8B+QHRAekB0QH5AesB0AHsAeoB6gHsAfoBwwHtAd4B7QH7Ad4B7gHSAfwB+wH9Ad4B0gHTAfwB3gH9AcUB0wHvAfwBxQH9AfAB1AH+Ae8B/wHUAccBAAL/AccBAALHAQECAQLHAdYBxgHxAfIB1gHXAQEC1wECAgEC1wHzAQICAwLzAdgB2AEEAgMC2AHiAQUCBALYAQUCBQLiAfUBywHbAQYC9gHLAQYCBwLaAdkBzAEHAggCzAHaAQcCzAEIAugB9wHOAQkCzgHPAQkC6gEJAs8B+QHpAfgB6wEKAtwBCgLtAdwB7AHdAQsC3QHuAQsC8AEMAtUB/wH+AdQB3wHVAQwC3wEMAvEB8gENAuAB4AEOAvQB4AENAg4C8wEPAgICDwLzAQMCEAIRAhIC9QHjARMC4wHkARQCEwLjARQC5AEVAhQC5AHhARUC9AEVAuEBFgIXAhgCGQIXAhYCEQIaAhICGwIaAhECEwIFAvUBGAIcAhYC2QHnAR0CBwLZAR0CzQH3AR4C2wHNAR4C6AEIAh8CHwL4AegB6gH6AQkC+QEgAusB7AELAvoBCwLuASECIQLuASIC7QEjAvsB7gH8ASIC+wEjAv0BIwIkAv0BIgL8ASUC/AHvASUCJAImAv0BJQLvAScC/QEmAvAB7wH+AScC8AEmAgwCDAIoAvEB/wEAAikCKAIqAvEBAAIBAikC8QEqAvIBAQIrAikC8gEsAg0C8gEqAiwCLQIuAhACLgIvAhACLwIrAjACKwIBAjACAQIxAjACAQICAjECDQIyAg4CLAIzAg0CMwIyAg0CMwI0AhkCLAI0AjMCGQI1AhcCNAI1AhkCNQI2AhcCEAI3Ai0CLwIRAhACMAI4Ai8COAIRAi8COAIwAjECAgI5AjECAgIPAjkCMgI6AjsCMgIzAjoCGQI6AjMCNgI8AhcCEAISAj0CEAI9AjcCPgIRAjgCFQL0AQ4CPwI7AjoCGQIWAj8CGQI/AjoCGAIXAkACQAIXAjwCEgIaAj0CPQIaAkECGwIRAj4CGwI+AkICFgIcAj8CPwIcAkMCGAJAAkQCRQJBAkYCQQIaAkYCGwJHAhoCRwJGAhoCRwIbAkICQwIcAkgCGAJJAhwCSQJIAhwCSQIYAkQCCAIHAkoCHwIIAkoC+AEfAksC9wEJAkwCTQL5AfgBIAL5AU0CTAIJAvoBIAJOAusB6wFOAgoC+gELAk8CTwILAlACCwIhAlACCgJRAu0B7QFRAiMCJwL+AVIC/gH/AVIC/wEpAlMCKAJUAioCUwJVAlYCUwIpAlUCVAJXAioCVwJUAlgCWQJWAi4CVQIvAlYCLwIuAlYCKQIrAlUCVQIrAi8CLAIqAlcCLAJXAjQCWAI1AlcCNQI0AlcCWAJaAjUCLgJbAlkCLgItAlsCNQJaAjYCWgJcAjYCLQJdAlsCLQI3Al0CMQJeAjgCMQI5Al4CMgI7Ag4CXAI8AjYCXwI8AlwCNwI9Al0CXQI9AmACXgJhAj4COAJeAj4COQJiAl4CXgJiAmECOQIPAmICDgJjAhUCDgI7AmMCYwI7AmQCOwI/AmQCPAJfAkACXwJlAkACPQJBAmACYAJBAmYCYQJnAj4CPgJnAkICZAI/AmgCaAI/AkMCQAJlAkQCZQJpAkQCRQJmAkECQgJqAkcCQgJnAmoCFAIVAmsCbAJoAkMCQwJIAmwCRAJtAkkCRAJpAm0CRgJuAkUCRwJvAkYCRgJvAm4CagJvAkcCcAIEAgUCEwJwAgUCFAJxAhMCSAJyAmwCSQJzAkgCSAJzAnICbQJzAkkCBgJ0AvYBdALmAfYB5QHmAXUC5QF1AucB2wEeAnYCBgLbAXYCdwIHAh0CSgIHAncCHwJKAksC9wFMAngC9wF4Ah4C+AFLAk0C+gFPAkwCTgJ5AgoCUAJ6Ak8CeQJRAgoCIQIiAnsCIwJ8AiQCJQJ7AiICewIlAicCJAJ8AiYCfAJ9AiYCfQJ+AiYCUgL/AX8CJgJ+AgwCfgKAAgwC/wFTAn8CDAKAAigCgQJ/AlMCKAKAAlQCgAKCAlQCVgKDAoECUwJWAoECggJYAlQCggKEAlgCgwJZAoUCgwJWAlkChgJaAoQCWAKEAloChQJbAocCWQJbAoUCWgKIAlwChgKIAloCWwJdAokCWwKJAocCXAKIAooCXAKKAl8CYAKLAowCiQJgAowCiQJdAmACigJlAl8CigKNAmUCYAJmAosCZwJhAmICYwJkAmgCZgJFAo4CZwKPAmoCkAJnAmICDwKRApACDwKQAmICDwIDApECFQJjApICaAKSAmMCkwJoAmwCaQKUAm0CbgKOAkUClQJuAm8CagKPAm8CbwKPApUCAwKWApEClgIDAgQClwKTAnICcgKTAmwClwJyAnMClAJzAm0CcAKWAgQCcAITAnECawJxAhQCdQKYAucB5wGYAh0CBgJ2ApkCmQJ0AgYC5gF0AnUCdwIdApgCTAKaAngCTAJPApoCIAJNAk4CTwJ6ApoCmwJRAnkCegJQApwCUAIhApwCUQKbAiMCmwJ8AiMCewKcAiECewInAp0CnQInAlICgQKeAn8CggKAAp8CoAKeAoMCngKBAoMCnwKhAoQCggKfAoQCgwKFAqACoAKFAqIChAKhAoYChQKHAqICogKHAqMChgKhAogCoQKkAogChwKlAqMCiQKlAocCpAKKAogCpgKKAqQCjAKLAqcCiQKMAqUCjAKnAqUCjQKKAqgCigKmAqgCqAJlAo0CqQJlAqgCZgKqAosCqQJpAmUCqwJpAqkCqgJmAqwCrAJmAo4CZwKtAo8CrQJnApACkgJoAq4CaAKTAq4CaQKrApQCbgKvAo4CjgKvAqwCjwKwApUCrQKwAo8CkQKtApACFQKxAmsCFQKSArECrgKxApICkwKyAq4CkwKXArIClwJzArMCcwKUArMClQKvAm4CmQJ2ArQCdgIeArQCSgJ3ArUCSwJKArUCHgJ4ArYCHgK2ArQCTQK1ArcCTQJLArUCeAKaArYCtwK4Ak0CuQK2ApoCTgJNArgCmgJ6ArkCTgK4AnkCuAK6AnkCuwK5AnoCugKbAnkCegKcArsCuwKcArwCugK9ApsCvQJ8ApsCvQK+AnwCnAJ7ArwCvAJ7Ap0CfAK+An0CnQJSAr8CvgJ+An0CUgJ/Ar8CfgLAAoACvwJ/AsECwALCAoACfwKeAsECwQKeAsMCgALCAp8CoALDAp4CxALDAqACnwLCAsUCoQKfAsUCoAKiAsQCxAKiAsYCxQLHAqECyALGAqMCowLGAqICoQLHAqQCxwLJAqQCpwLKAqUCywLKAqcCyAKlAsoCyAKjAqUCpgKkAswCpALJAswCpgLNAqgCzALNAqYCpwKLAssCiwLOAssCqALNAqkCzgKLAqoCqgKsAs8CqwLQApQCrAKvAs8ClQLRAq8CsALSApUClQLSAtECrQLTArACsALTAtICkQLTAq0C1AKxAq4CsgLVAq4CrgLVAtQClwKzArIClALQArMC1gLTApECsQLXAmsC1ALXArEC2ALWApEClgLYApECcQJrAtkCawLXAtkC2gLYApYCcALbAtoCcALaApYCcAJxAtwC2wJwAtwCcQLZAtwCdAKZAt0CmQLeAt0CdQJ0At0CdQLdAt8CmAJ1At8CmALfAuACdwKYAuAC3gKZArQC4QLeArQCdwLgArUCtQLgAuIC4wK0ArYC4wLhArQC4gK3ArUC5AK3AuICtgLlAuMC5AK4ArcC5gK4AuQC5QK2ArkC5wLlArkC6AK6AuYC5gK6ArgCuQK7AucC6QLnArsC6ALqAroC6QK7ArwC6gK9AroC6QK8AusCvQLqAr4C6gLsAr4CvAKdAusC6wKdAu0C7ALuAr4CnQK/Au0CvgLuAn4C7gLAAn4CvwLBAu8CwALwAsICwQLDAu8C7wLDAvEC8ALyAsIC8QLDAsQCwgLyAvMCxQLCAvMC9ALxAsYCxgLxAsQCxQLzAscC8wL1AscC9ALIAsoCxgLIAvQC9QLJAscC9QLMAskCywL2AvcCygLLAvcC+ALNAswC+AL5As0CywLOAvYC9gLOAvoCzQL5AqkC+QL7AqkCqgL6As4C/AL6AqoCqwL7Av0C+wKrAqkC/AKqAs8C0AKrAv0CzwKvAv4C0QL+Aq8C0gL/AtEC0QL/Av4C0wL/AtICAAPUAtUCsgIBA9UC1QIBAwADswICA7ICsgICAwEDAgOzAtAC1gL/AtMC1AIDA9cCAAMDA9QC2wIEA9oCBAPbAtwC3gIFAwYD3QLeAgYD3wLdAgcD3QIGAwcD4ALfAggD3wIHAwgDCQMFA+ECBQPeAuEC4AIIA+IC4gIIAwoDCQPhAuMC4gIKA+QC5QILA+MC5AIMA+YC5QINAwsD5QLnAg0D6ALmAg4DDwMNA+cC6QIPA+cC6QIQAw8D6AIOA+oC6gIOAxEDEgPtAr8C7wISA78CEwMSA+8CFAMTA+8C7wLxAhQD8AIVA/IC8QIWAxQD8gIXA/MC8gIVAxcD8QL0AhYDFwP1AvMCFwP4AvUC9wL2AhgDGAMWA8oCGAPKAvcC9ALKAhYD9QL4AswC+AIZA/kCzwIaA/wCGwPQAv0CzwL+AhoDGgP+AhwD/wIcA/4CHQMAAwEDGwMCA9ACGwMdAwIDHQMBAwID2AIeA9YCAwMfA9cC2AIgAx4DIAPYAtoC1wIhA9kCHwMhA9cCIgMgA9oCBAMiA9oC3AIjAwQD2QIjA9wCIQMjA9kCJAMlAwYDBgMmAwcDJQMmAwYDJgMnAwcDJAMFAygDJAMGAwUDJwMIAwcDKQMIAycDKQMqAwgDKAMJAysDBQMJAygDKgMKAwgDKgMsAwoD4wILAysDCQPjAisDCgMsA+QCLAMMA+QCDAMtA+YC5gItAw4DEQMuA+oCEAPpAi8D6QLrAi8DLwPrAjAD6gIuA+wCLgMxA+wCMAPrAu0CMQMyA+wCMAPtAjMD7AIyA+4C7QISAzMDMgM0A+4C7gI0A8ACNAM1A8ACwAI1A/ACFQPwAjYD8AI1AzYDFgM3AxQDNwMTAxQDOAMVAzYDFwMVAzgDGAM3AxYDGAM5AzcDFwM4A/gCOAM6A/gCGAP2AjkDGQP4AjsDOwP4AjoD9gL6AjkD+gI8AzkD+QIZAzsD+QI7A/sC+wI7Az0DPAP6AvwCPAP8Aj4D/QI9Az8D/QL7Aj0D/AIaAz4DGwM/A0ADPwMbA/0CQQMaAxwDQQM+AxoDAAMdA0ADQAMdAxsD/wJCA0ED/wJBAxwDAANDAwMD1gJCA/8C1gJEA0IDHgNEA9YCAwNDAx8DRQMiAwQDIwNFAwQDKANGA0cDKANHAyQDJANHAyUDKAMrA0YDCwNIAysDLANJAwwDCwNKA0gDCwMNA0oDDANJAy0DSgMNAw8DLQNLAw4DDwMQA0oDLgMRA0sDSwMRAw4DTAMvAzADMwNMAzADTQMzAxIDTQMSAxMDTQMTA04DEwM3A04DNgM6AzgDNwM5A04DTgM5A08DOgNQAzsDOQM8A08DTwM8A1EDUANSAzsDUQM8A1MDPQM7A1IDUwM8Az4DPQNSAz8DPwNSA1QDVQNTAz4DQAM/A1QDVQM+A0EDQQNWA1UDVgNBA0IDQANXAwADAANXA0MDIANYAx4DHwNZAyEDIANaA1gDIgNaAyADIgNFA1oDIwNbA0UDIQNZAyMDWQNbAyMDRwNcAyUDJgMlA1wDJgNcA10DJgNdAycDXQNeAycDRgNfA2ADRgNgA0cDXgNhAycDJwNhAykDYQNiAykDYwNfA0YDKQNiAyoDRgMrA2MDKgNiAywDLANiA2QDKwNIA2MDLANkA0kDSgNlA0gDSQNLAy0DEANmA2UDEANlA0oDSwNnAy4DEAMvA2YDZgMvA2gDZwNpAy4DLgNpAzEDLwNMA2gDaQNqAzEDMQNqAzIDagM0AzIDNQM0A2sDNQNrAzYDNgNrAzoDTgNPA00DTQNPA2wDOgNrA1ADawNtA1ADTwNRA2wDUANtA1IDUQNTA24DUgNtA28DUgNvA1QDUwNVA24DbgNVA3ADVANvA3EDVANxA0ADVgNwA1UDQANxA1cDQgNyA1YDcgNCA0QDcwNDA1cDcgNEAx4DHwNDA3QDdANDA3MDHgN1A3IDWAN1Ax4DdANZAx8DdgNbA1kDdwNaA0UDWwN3A0UDdgN3A1sDYAN4A0cDRwN4A1wDXAN5A10DSAN6A3sDewNjA0gDfANJA2QDSANlA3oDSQN8A0sDfAN9A0sDfQN+A0sDSwN+A2cDfwNoA0wDMwN/A0wDgAN/AzMDagOBAzQDNAOBA2sDMwNNA4ADgANNA2wDgQOCA2sDawOCA20DbANRA4MDggOEA20DUQNuA4MDbQOEA28DhANxA28DcQOFA1cDhgNwA1YDcgOGA1YDWQOHA3YDWgOIA1gDWgN3A4gDYAOJA3gDXAN4A3kDXQN5A4oDXgNdA4oDYQNeA4sDXgOKA4sDYANfA4kDXwOMA4kDYgNhA40DYQOLA40DjgOMA2MDjANfA2MDjQNkA2IDjwNkA40DjgNjA3sDegOQA3sDjwN8A2QDegORA5ADZQORA3oDZQOSA5EDZQNmA5IDkgNmA5MDaAOTA2YDaAOUA5MDZwN+A2kDfgOVA2kDaAN/A5QDaQOVA2oDagOVA4EDgANsA4MDgwNuA5YDbgNwA5YDcQOEA5cDhQNxA5cDmANwA4YDhQOZA1cDcwNXA5kDcgOaA4YDcgObA5oDmwNyA3UDnAN0A3MDnQN1A1gDngNZA3QDngN0A5wDWAOIA50DnwOIA3cDdwN2A6ADhwOgA3YDngOHA1kDoAOfA3cDeQOhA6IDowOkA4kDeAOJA6QDeAOkA6EDoQN5A3gDeQOiA4oDigOiA6UDiwOKA6UDiwOlA6YDjAOnA6MDowOJA4wDpgONA4sDjAOOA6cDjQOoA48DqQOOA3sDkAOpA3sDjwOqA3wDqwN8A6oDfQN8A6sDqwOsA30DfQOsA34DrQN+A6wDfgOtA5UDrQOuA5UDlAN/A68DrgOwA5UDfwOAA68DrwOAA7EDlQOwA4EDgQOwA7IDswOxA4ADgQOyA4IDswOAA4MDswODA7QDtQO0A4MDggO2A4QDgwOWA7UDcAOYA5YDdQO3A5sDtwN1A50DiAO4A50DhwOeA7kDiAOfA7gDpgOoA40DjgO6A6cDjwOoA7sDugOOA6kDvAOpA5ADjwO7A6oDkAORA7wDvAORA70DvgOrA6oDkQOSA70DvQOSA78DqwO+A6wDvgPAA6wDkwO/A5IDwAPBA6wDkwPCA78DwQOtA6wDkwOUA8IDwgOUA8MDlAOvA8MDsQOzA8QDsgPFA4IDggPFA7YDtgOXA4QDlgOYA8YDlwPHA4UDmQOFA8gDmQPJA3MDcwPJA5wDygOeA5wDygO5A54DoAPLA58DoAPMA8sDhwPMA6ADuQPMA4cDoQPNA84DogOhA88DoQPOA88DpAOjA9ADowPRA9ADzQOhA6QD0APNA6QDpgOlA9IDwQPTA60DrQPTA64D0wPUA64DwwOvA9UDrgPUA7ADrwOxA9UD1QOxA9YD1APXA7AD1gOxA8QD1wPYA7ADsAPYA7ID2APFA7IDxgPZA5YDmAPaA8YDhQPHA8gD2gOYA4YDhgPbA9oD2wOGA5oDmQPIA8kDmgPcA9sD3AOaA5sD3QObA7cDnAPeA8oD3gOcA8kDtwOdA90DnwPfA7gDnwPgA98DnwPLA+ADuQPhA8wDpQOiA88DpQPPA9IDowPiA9EDpwPiA6MDpgPSA+MD4wOoA6YDpwO6A+ID5AO7A+MDuwOoA+MD4gO6A6kDqQO8A+UD5APmA7sD5gOqA7sDvAO9A+UD5gO+A6oDxAOzA+cDswO0A+cD2APoA8UDxQPoA7YD2QO1A5YDlwO2A+kD2QPGA+oDlwPpA8cDxgPaA+oDyQPIA+sDmwPsA9wD7AObA90D7QPdA50D7gO5A8oDnQO4A+0DuAPfA+0D7wPLA8wDzAPwA+8DzAPhA/AD7gPhA7kDzgPNA/EDzQPyA/EDzwPOA/MDzgPxA/MD9APPA/MD0APRA/UD0AP1A/ID8gPNA9AD0gPPA/QD4gOpA/YDqQPlA/YDvQP3A+UD5gP4A74DvQO/A/cD+APAA74D+QPAA/gDwAP5A8EDwgP6A78D+gP3A78D+wPBA/kD+gPCA/wD+wPTA8EDwgPDA/wD+wP9A9MD/APDA/4D0wP9A9QDwwPVA/4D/QP/A9QD/gPVAwAE1QPWAwAE1AP/A9cD/wMBBNcD1wMBBNgDxAPnAwIE2AMDBOgD5wO0AwQEtAO1AwQEBAS1A9kDtgMFBOkD2QPqAwYExwMHBMgDBwQIBMgD3gPJA+sDCQTKA94DywPvA+AD8gMKBAsE8QPyAwwE8gMLBAwE8wPxAw0E8QMMBA0E9APzAw4E8wMNBA4E9QMPBAoECgTyA/UD0gP0AxAE9AMOBBAE0QMRBA8E4gMRBNEDDwT1A9ED4wPSAxAEEgTjAxAEEgTkA+MDEwTkAxIE4gP2AxEEEwTmA+QD+APmAxMEAQQDBNgD6AMUBLYDtgMUBAUE6QMVBMcDFQQHBMcDFgTaA9sDCATrA8gDFgTbA9wDygMXBO4DFwTKAwkE3wMYBO0DGQQaBAsEGwQMBBoEDAQLBBoEHAQNBBsEDQQMBBsEHQQNBBwEGQQKBB4ECwQKBBkEHQQOBA0EHwQOBB0EDwQgBB4EHgQKBA8EHwQQBA4EHwQhBBAEEQQiBCAEDwQRBCAEEAQhBBIEEgQjBBMEEgQhBCMEJAQiBPYD9gMiBBEEEwQjBCUE9gPlAyQEJQT4AxMEJQQmBPgD5QP3AyQEJAT3AycEJgQoBPgD+QP4AygEJwT3A/oDKAT7A/kD/AP+AwAEAATWAwIE/wMpBAEE1gPEAwIEAQQpBAMEAgTnAyoEKgTnAwQE6gPaAysELAQWBNwD6wMtBN4D7AMsBNwD3gMtBAkE3QMuBOwDLgTdA+0DLwQYBN8D4QMwBPAD4QPuAzAE3wPgAy8E4AMxBC8E7wMxBOADMgQzBBwENAQbBBoEHAQbBDQEHQQcBDMEGQQeBDUENQQeBDYEGgQZBDUEHQQzBB8EHwQzBDcENgQeBCAEOAQfBDcEIQQfBDgEOQQhBDgEOgQ7BCIEIAQiBDsEIwQhBDkEJAQ8BDoEIgQkBDoEIwQ5BCUEOQQ9BCUEJAQ+BDwEPQQmBCUEPQQ/BCYEQAQ+BCcEJwQ+BCQEJgQ/BCgEQQQoBD8EJwT6A0AEKARBBPsDQAT6A0IEQgT6A/wD+wNBBP0DQQRDBP0D/AMABEIEQgQABEQE/QNDBP8DQwQpBP8DAAQCBEQEBATZA0UE2QMGBEUE6QMFBBUE6gNGBAYERwQHBBUERgTqAysEBwRHBAgE2gMWBCsE6wMIBEgE6wNIBC0ESQQsBOwD7AMuBEkE7QNKBC4E7QMYBEoESwTwAzAE7gNMBDAETATuAxcE7wNLBDEE8ANLBO8DTQQyBDQETgQaBDUENAQaBE4EMgQcBDQENwQzBE8EUAQgBDsENgQgBFAEOwQ6BFEEOQQ4BFIEOQRSBFMEOQRTBD0EPAQ+BFQEVQQ/BD0EVQRWBD8EQARUBD4EVARABFcEPwRWBEEEWARXBEAEWARABEIEQQRWBFkEQQRZBEMEWARCBFoEQgREBFoEWQRbBEMEWgREBFwEQwRbBCkERAQCBFwEKgQEBF0EAwReBOgDXgQUBOgDFARfBAUECQQtBGAECQRgBBcETQQ0BE4EMwQyBGEEYgQzBGEEYwQ1BGQETgQ1BGMETwQzBGIEZAQ2BFAENQQ2BGQEZQQ3BE8EOAQ3BGUEUAQ7BFEEZgRRBDwEUQQ6BDwEPQRnBFUEUwRnBD0EaARmBFQEZgQ8BFQEVwRoBFQEVQRpBFYEWARqBFcEVgRrBFkEagRYBGwEawRtBFkEWgRsBFgEbQRuBFkEWQRuBFsEbgRvBFsEWwRvBCkEcARcBAIEbwRxBCkEKQRxBAMEcAQCBCoEcgQUBF4EcgRfBBQEBQRfBBUEBgRGBEUEcwRHBBUEdAQIBEcEKwQWBHUECAR0BEgEdQQWBCwEFwRgBHYEGAR3BEoEdwQYBC8EdgRMBBcETQROBHgETgRjBHgEeQRPBGIEZARQBHoEUARRBHsEOAR8BFIEOARlBHwEfAR9BFIEUwRSBH0EaAR+BGYEfgRRBGYEUwR9BGcEZwRpBFUEVgRpBH8EaARXBIAEgARXBGoEfwRrBFYEbARaBIEEgQRaBIIEWgRcBIIEcQReBAMEgwRdBAQEBARFBIMEhARGBCsELwSFBHcEMASGBEsEMARMBIYELwSHBIUELwQxBIcEMQRLBIcEiASJBDIEMgSJBGEEiQSKBGEEiARNBHgEMgRNBIgEigRiBGEEeQRiBIoETwR5BIsETwSLBGUEiwR8BGUEegRQBHsEfgSMBFEEewRRBIwEfQR8BI0EjgRnBH0EaQRnBI8EaASABJAEjwR/BGkEgARqBJEEkQRqBJIEfwSTBGsEkwSUBGsEagRsBJIEkgRsBIEEawSUBG0EggRcBJUEbgSWBG8EXARwBJUElQRwBJcEbwSWBHEElgSYBHEEKgSXBHAEFQRfBJkERQRGBJoEFQSZBHMEmgRGBIQEcwR0BEcEKwR1BIQESAR0BJsESASbBC0ESQScBCwEnARJBC4ETAR2BJ0ESgR3BC4ESwSGBJ4ETASdBIYESwSeBIcEnwSgBGMEiAR4BKAEoAR4BGMEoQR5BIoEegR7BKIEZAR6BKIEjQSjBH0EZwSOBI8EaASQBH4EgASkBJAEjwSlBH8EpQSTBH8EpASABJEEbQSUBKYEpwSSBIEEbQSmBG4EpgSWBG4EggSnBIEEqASYBJYEmASpBHEElwQqBF0EXgRxBKkEXgSpBHIEcgSqBF8EXwSqBJkEdQQsBKsErAQtBJsELAScBKsErARgBC0ELgStBJwErQQuBHcErgSHBJ4ErwSIBKAEiQSIBK8EigSJBLAEnwRjBLEEoQSKBLAEZASiBLEEYwRkBLEEeQShBLIEeQSyBIsEiwSyBHwEogR7BLMEewSMBLMEtASMBH4EowSOBH0EfgSQBLQEjwSOBLUEtQSlBI8EkQSSBLYEpgS3BJYEpwSCBLgElgS3BKgElQS4BIIElwRdBLkEXQSDBLkEqQSqBHIEgwRFBLoEqgS7BJkEugRFBJoEcwSZBLwEcwS8BHQEdQS9BIQEvQR1BKsEvgRgBKwEdwS/BK0EnQR2BL4EvgR2BGAEdwSFBL8ErgSeBMAEngSGBMAErwSgBMEEwgShBLAEogSzBMMEsQSiBMMEsgTEBHwEjQR8BMQEjQTEBMUEjAS0BMYEswSMBMYEjQTFBKMEkATHBLQEyATHBKQExwSQBKQEpASRBMgEyQTKBJQEkwTJBJQElATKBKYEtgSSBKcEygS3BKYEtwTLBKgEqATLBJgEzASVBJcEzASXBLkEzQS5BIMEqQTOBKoEzwTQBJoEmgSEBM8EzwSEBL0EdAS8BNEE0QSbBHQEhQTSBL8EhwTSBIUEhwSuBNIEhgTTBMAE0wSGBJ0E1ATVBJ8E1QSgBJ8EwQSgBNUE1gSJBK8EiQTWBNcEsASJBNcEwgSwBNcE1ASfBLEExwTYBLQEowTZBI4EjgTZBLUEtQTaBKUE2gTJBJMEpQTaBJMEkQTbBMgEkQS2BNsEtgSnBNwE3ASnBLgEygTdBLcEtwTdBMsEuASVBN4ElQTMBN4EywTfBJgEqQSYBN8EqQTfBM4EgwS6BM0EugSaBNAEuwTgBJkEmQTgBOEEmQThBLwEzwS9BOIEvATjBNEE5ATiBL0EmwTRBOUEqwTkBL0E5gTkBKsErATlBOcE5QSsBJsEnATmBKsE5gScBK0E6ATmBK0E6QS+BOcE5wS+BKwEvwToBK0EvwTqBOgE0wSdBOkE6QSdBL4E6gS/BNIErgTrBNIEwATsBK4ErgTsBOsE1gTtBNcE1gSvBMEE7gSxBO8E1ASxBO4EwgTwBKEEsQTDBO8EsgShBPAE8QSzBPIEwwSzBPEEswTGBPIE8wTGBLQEowTFBNkE2ATzBLQExwT0BNgE9QS1BNkEyAT0BMcE2gS1BPYE2wS2BPcEyQT4BMoE+AT5BMoE9wS2BNwE+QTdBMoE3AS4BN4E+gTfBMsE3gTMBPsE+wTMBPwE/ATMBLkE/AS5BM0E/QS7BKoE/QTgBLsE0ATPBP4E0wTpBP8E6gTSBOsE7ATABP8E0wT/BMAEAAUBBcEEAAXBBNUEAQXWBMEE7QTWBAEFAgXCBNcE8ATCBAIF7wTDBPEE8AQDBbIEsgQDBcQEAwUEBcQE9AQFBdgE9QT2BLUE9ATIBAYF9gQHBdoE2gQHBckEBwX4BMkE3QT6BMsE+gQIBd8E3wQJBc4ECQX9BM4EzgT9BKoEvAThBOMECgX+BM8ECgXPBOIE5ATmBAsF6AQLBeYE6AQMBQsFDQXpBA4FDgXpBOcE6ATqBAwF6gTrBA8FDwXsBBAF7AT/BBAFDQX/BOkE7AQPBesEAAURBQEFAAXVBBIFEwXtBAEF1wTtBBMF1wQTBQIFAgUTBRQFFAXwBAIF1ATuBBIFEgXuBBUF1QTUBBIFFgXvBPEE7gTvBBYF8QTyBBcF8gQYBRcFxAQEBcUE8wQYBcYEGAXyBMYExQQZBRoFxQQaBdkE2QQaBfUEGwX2BPUEHAUHBfYEBgXIBNsE2wT3BB0F+AQeBfkE9wTcBB8FHgUgBfkE+QQgBd0EIAUhBd0EHwXcBCIF3ATeBCIFIQX6BN0EIgXeBPsE+wT8BCMFIwX8BCQFCAUlBd8EJQUJBd8E/ATNBCQFJAXNBCYFugQmBc0EugTQBCYFJwUKBeIE0QTjBCgFJwXiBOQEDAXqBCkF6gQPBSkF/wQqBRAFDQUqBf8EKwUsBS0FLgUrBS0FLgURBSsFLwURBS4FLgUwBS8FMAUxBS8FMgUsBRIFLAUrBRIFKwUABRIFEQUABSsFLwUBBREFEwUBBS8FEwUvBTEFFAUTBTEFMwUUBTEFMwU0BRQFEgUVBTIFNAXwBBQF8AQ0BTUF7gQWBRUFFQUWBTYF8AQ1BQMFFgUXBTcFFgXxBBcFAwU4BQQFAwU1BTgFBAUZBcUEOQUYBfME2AQFBTkF2AQ5BfME9gQbBRwFBQX0BDoF9AQGBToFBgXbBDsFOwXbBB0FBwU8BfgEPAUeBfgEPQX3BB8FHwUiBT4FIQU/BfoE+gQ/BQgFCQVABf0E/QRABeAEQAVBBeAEQQVCBeAEQwUmBdAEQgXhBOAE0AT+BEMFKAXjBEQF4wThBEQF0QRFBeUE5AQLBUYFRgULBUcFCwVIBUcFCwUMBUgFSAUMBSkFSQUpBQ8FEAVJBQ8FSgUwBUsFLQUsBUwFLgUtBU0FSwUuBU0FMAUuBUsFTgVPBTAFMgVQBSwFMQUwBU8FMwUxBU8FUQUzBU8FUQU0BTMFFQU2BVAFMgUVBVAFNQU0BVIFUgU4BTUFUwU2BTcFNgUWBTcFNwUXBRgFGQVUBRoFGgVUBVUFGgVVBfUE9QRVBRsFOwU6BQYFHAVWBQcFVgU8BQcFHQX3BFcFVwX3BD0FWAUgBR4FPQUfBVkFWQUfBT4FWgUiBfsEPwVbBQgF+wQjBVoFWwUlBQgFIwUkBVwFXAUkBV0FJQVABQkFJAUmBV0FXQUmBUMFQwX+BF4FRAXhBEIFXgX+BAoFCgUnBV8FRQXRBCgFRQVgBeUE5ARhBScF5ARGBWEFYAViBecEYAXnBOUEYgUOBecEKgUNBWMFYwUNBQ4FSQVkBSkFKQVkBWUFZgVnBWgFaQVmBWgFaQVqBWYFawVqBWkFZgVsBW0FbQVsBW4FagVsBWYFawVKBWoFbAVMBW4FagVLBWwFSwVNBWwFSgVLBWoFawVOBUoFbwVwBWsFcAVOBWsFbAUtBUwFTQUtBWwFMAVKBU4FTAUsBXEFLAVyBXEFTwVOBXAFUQVPBXAFcwVRBXAFdAVRBXMFdQVyBVAFLAVQBXIFUAU2BXUFNAVRBVIFUgVRBXQFUgV0BXYFdQU2BVMFdgU4BVIFUwU3BXcFBAV4BRkFOAV4BQQFNwUYBXcFOQUFBXkFVwU7BR0FegUeBTwFegVYBR4FIAVYBXsFIAV7BSEFewU/BSEFfAUiBVoFWgUjBVwFXgUKBV8FYwUOBX0FfQUOBWIFEAUqBX4FfgUqBWMFfwWABYEFgAWCBYEFgwWEBYUFfwWDBYUFhgWBBYIFhAWDBYcFgQWDBX8FgQVnBYMFiAWGBYkFgwWKBYcFhwWLBYwFigWLBYcFgwVnBYoFgQVoBWcFhgVoBYEFjQVoBYYFiAWNBYYFjgWNBYgFZwVmBYoFjQVpBWgFjwWMBYsFbQWPBYsFigVtBYsFigVmBW0FkAVpBY0FjgWQBY0FkQWQBY4FkAVvBWkFbwVrBWkFkQVvBZAFbgWSBY8FbQVuBY8FkQWTBW8FcAVvBZMFcwVwBZMFlAVzBZMFcQWSBW4FTAVxBW4FkgVxBZUFlQVyBZYFlQVxBXIFdAVzBZcFlgV1BZgFlgVyBXUFdgV0BZcFmQWYBXUFdQVTBZkFOAV2BZoFmwWZBZwFmQVTBZwFUwV3BZwFeAU4BZoFGQV4BVQFVAV4BVUFOQWdBRgFGAWdBXcFBQWeBXkFnwUbBVUFBQU6BZ4FnwUcBRsFOgU7BaAFegU8BVYFVwU9BaEFoQU9BVkFWAWiBXsFewWjBT8FPgUiBXwFowVbBT8FWwWkBSUFpAWlBSUFJQWlBUAFQAWlBUEFXQVDBaYFpgVDBacFQQWoBUIFqAWpBUIFQwWqBacFQwVeBaoFQgWpBUQFXwUnBasFJwVhBasFKQWsBUgFrAUpBWUFZAVJBa0FrgWtBRAFrQVJBRAFfgWuBRAFrwWFBbAFsQWCBYAFsgWzBbQFswWFBbQFrwV/BYUFgAV/Ba8FhQWEBbQFhgWCBbUFiQWGBbUFhAWHBbYFtwWIBYkFuAWIBbcFjAW5BbYFhwWMBbYFuAW6BYgFugWOBYgFuQWMBbsFjAW8BbsFjwW8BYwFugW9BY4FvQWRBY4FvAWPBZIFvQWUBZMFkQW9BZMFlAW9Bb4FkgWVBbwFlgW/BZUFcwWUBZcFvgWXBZQFlwW+BcAFvwWWBcEFlgWYBcEFdgWXBcAFdgXABcIFmAWZBcMFmQWbBcMFmgV2BcIFmgXCBcQFmgXEBXgFnAWdBcUFnAV3BZ0FxgXHBVUFeAXGBVUFOQV5BZ0FxwWfBVUFyAUcBZ8FoAWeBToFHAXJBVYFVgXKBXoFOwVXBcsFogXMBXsFWQU+Bc0FzAWjBXsFzQU+BXwFowXOBVsFfAVaBc8FXAXPBVoFXAVdBdAF0AVdBaYFRQXRBWAF0QVFBSgFRgVHBdIFRwVIBawFRwWsBdIF0wV+BWMFsAXUBa8F1QWwBbMFgAWvBbEFhQWzBbAFggWxBdYFtQWCBdYF1wW1BdYF2AW1BdcF2AWJBbUFhAXZBbIFsgW0BYQF2AW3BYkF2gW3BdgFhAW2BdkF2gW4BbcFtgW5BdkF2wW6BbgF2wXcBboFugXcBb0F3QW7Bd4FuwW8Bd4F3AXfBb0F3wXcBeAFvQXfBb4F3gW/BeEFvAW/Bd4FvgXfBeAFvAWVBb8F4AXiBb4F4gXABb4FwAXiBeMF5AXBBcMFwQWYBcMF4wXCBcAFxAXCBeMFmwWcBcUFxAXlBXgFxQWdBeYFxwXnBZ8F5wXIBZ8FyAXJBRwFngWgBegFywXoBaAFoAU7BcsFywVXBekFygXqBXoFegXqBVgFVwWhBekFoQVZBc0FzQV8BesFzAXOBaMFzgWkBVsFzwVcBdAF0AWmBewF7AWmBe0FpQXuBUEF7gWoBUEFpgWnBe0FRAXvBSgFqQXvBUQFqwVeBV8F0QXwBWAFYQVGBfEF8QVGBdIFYAXwBWIFrgV+BdMF0wVjBfIFfQXyBWMF8wX0BdQF9AX1BdQF8wWwBdUF1AWwBfMF9gWxBfUF9QWvBdQFsQWvBfUF1gWxBfYF9wX4BfYF+AXWBfYF+QWzBfoF1QWzBfkF1gX4BdcFswWyBfoFsgX7BfoF/AX7BdkFsgXZBfsF2AX9BdoF/gX8BdkFuQX+BdkF2wW4BdoF/gW5Bf8FuQW7Bf8FAAbcBdsFuwXdBf8F3AUABgEGAQbgBdwF3gXhBd0F4AUBBgIGvwUDBuEF4gXgBQIGwQUDBr8FAwbBBeQF4gUEBuMFwwUFBuQFwwWbBQUG4wUEBsQFxQUFBpsF5QXEBQQGxQUGBgUGBgbFBeYF5QUHBngFeAUHBsYFCAbmBZ0FxwXGBQkGnQV5BQgGVgXJBcoF6gUKBlgFWAUKBqIFCgYLBqIFCwbMBaIFoQXNBQwG6wV8Bc8FpAUNBqUFDQbuBaUF7QWnBQ4GDwYOBqoFDganBaoFqQUQBhEGqQWoBRAGqQURBu8FDwaqBV4FDwZeBasFEgYoBe8FEgbRBSgFqwXxBRMGqwVhBfEFFAZ9BWIF8AUUBmIFFQasBRYGFgasBWUFZAUWBmUFFwYYBvMF9AXzBRgGGQYaBvUF8wXVBRcGGQb1BfQFGgb2BfUFGwb2BRoGGwb3BfYFFwb5BRwG1QX5BRcG9wUdBvgFHgb6BR8G+QX6BR4G1wX4BR0GIAbXBR0G/AUfBvsF+gX7BR8G2AXXBSAGIAb9BdgF2gX9BdsFIQbbBf0F/gX/BSIG/wUjBiIGIQYABtsF/wXdBSMG3QUkBiMG3QXhBSQGJQYCBgEGJQYmBgIG4QUDBicGAwbkBSgGAgYpBuIF4gUpBgQG5AUFBigGKgYoBgUGBgYqBgUG5QUEBisGBwblBSsGBgbmBSwGCQbGBQcGeQUtBggGeQWeBS0GLQaeBS4G5wUvBsgF6AUuBp4FyAUvBskF6AXLBTAGyQUxBsoF6QWhBTIGMgahBQwGDAbNBTMGMwbNBesFzgU0BqQFNAYNBqQFNQbPBdAFNQbQBewF7gU2BqgFNgYQBqgFNwYPBqsFNwarBTgGEwY4BqsF0gWsBTkGOQasBRUGFAbyBX0FZAU6BhYGZAWtBToGrQWuBToGGAY7BvQF9AU7BhkGOwY8BhkGGgYZBjwGHAY9BhcGGAYXBj0GPgYbBhoGPwb3BRsGHAb5BUAG+QUeBkAGPwYdBvcFQQYdBj8GQgYgBh0GQwYfBvwFQwb8BUQG/QUgBkIG/AX+BUQGRQb9BUYG/gVHBkQGRQYhBv0F/gUiBkcGSAYhBkUGIQZIBgAGAAZIBgEGSAYlBgEGSQYmBiUG4QUnBiQGJwYDBkoGJgYpBgIGSwYmBkwGKQYmBksGSgYDBk0GTQYDBigGTgYpBksGKgZPBigGKQZOBgQGTgYrBgQGBwYrBlAG5gVRBiwGBwZSBgkG5gUIBlEGUQYIBlMGUgZUBgkGUwYIBi0GCQZUBscFxwVUBucFVAZVBucFVQYvBucFyQUvBlYGLgboBTAGVgYxBskFMAbLBVcGMQZYBsoFVwbLBekFWAbqBcoFCwZZBswFWQZaBswFWgbOBcwFWwbrBc8FWwbPBTUGNQbsBVwGXAbsBe0F7gVdBjYGEQZeBu8F7wVeBhIG0QVfBvAFEgZfBtEFEwbxBWAG8QXSBTkGOgauBWEGYQauBdMFYgbTBfIFYwZkBj0GZAYYBj0GZQYYBmQGOwYYBmUGGgY8BmYGGgZmBj4GQAZjBj0GPQYcBkAGPwYbBj4GZwY/Bj4GZwZoBj8GaAZBBj8GQAYeBmkGagYdBkEGaQYfBmsGHgYfBmkGHwZDBmsGHQZqBkIGQgZqBmwGbAZGBkIG/QVCBkYGIgZtBkcGIgYjBm0GbQYkBm4GbQYjBiQGJAZvBm4GSAZJBiUGSQZIBnAGcQZvBiQGJAYnBnEGcQYnBkoGJgZJBkwGTAZJBnIGcwZLBkwGKAZ0Bk0GTwZ0BigGTgZLBnMGdQZPBioGTgZQBisGKgYGBiwGdQYqBiwGVQZWBi8GLgYwBnYGdwZXBukFMgZ3BukFCgbqBVgGCgZ4BgsGeQYyBgwGeQYMBjMGMwbrBVsGNAbOBVoGDQY0BnoGDQZ6Bl0GDQZdBu4FYAbxBXsGXwZ8BhQG8AVfBhQG8QU5BnsGYQbTBWIGZQZ9BjsGfQZ+BjsGOwZ+BjwGPAZ+BmYGfwY+BmYGfwZnBj4GgAaBBkAGgQZjBkAGQAZpBoAGawZDBoIGggZDBkQGgwZsBoQGRgZsBoMGRAaFBoIGRQZGBoMGhQZEBkcGRwaGBoUGhwZFBoMGhgZHBm0GRQaHBkgGhwaIBkgGiAZwBkgGcgZJBnAGcgZzBkwGSgZNBnQGcQZKBnQGiQZ0Bk8GTgZzBooGiwaJBk8GdQaLBk8GTgaMBlAGjAaNBlAGdQYsBo4GLAZRBo4GjQZSBgcGUAaNBgcGUgaPBlQGjwZVBlQGUwYtBpAGLgaQBi0GVQaRBlYGdgYwBlcGMQaSBlgGWAaTBgoGkwZ4BgoGeAZZBgsGlAYzBlsGNQZcBpUGlQZcBpYGXAbtBZYGlgbtBZcGlwbtBZgGNgaZBhAG7QUOBpgGDgYPBpoGEQYQBpkGNwaaBg8GXgabBhIGmwZfBhIGEwacBjgGYAacBhMGFAZ8Bp0GYgbyBZ0GnQbyBRQGngYVBhYGOgaeBhYGnwaeBjoGoAafBjoGYQagBjoGoQaiBmQGZQZkBqIGfQZlBqIGowZmBn4GowZ/BmYGgQahBmMGZAZjBqEGZwZ/BqQGgAalBoEGpQZpBqYGgAZpBqUGQQZoBqcGpgZrBqgGaQZrBqYGagZBBqcGqQZqBqcGqAaCBqoGawaCBqgGagapBmwGbAapBoQGqwaqBoIGggaFBqsGgwaEBqwGhQatBqsGrgatBoYGhQaGBq0GgwasBocGhgZtBq4GrgZtBq8GbQZuBq8GcAaIBrAGbgZvBrEGrwZuBrEGsQZvBrIGcAawBnIGbwZxBrIGsgZxBrMGswZxBnQGcgaKBnMGiQazBnQGTgaKBowGiwZ1Bo4GjQaPBlIGjgZRBrQGUQZTBrQGVQaPBpEGkAa0BlMGkAYuBrUGLgZ2BrUGMQZWBpIGdgZXBrYGtgZXBncGWAaSBpMGdwYyBrcGtwYyBrgGkwa5BngGuAYyBnkGeAa6BlkGeQYzBpQGWQa6BloGNAZaBrsGvAY1BpUGXQa9BjYGNga9BpkGmAYOBpoGEQa+Br8GvgYRBpkGmgY3BsAGXgYRBr8GwAY3BsEGXga/BpsGOAbBBjcGnAbBBjgGwgY5Bp4GYQZiBsMGwwZiBp0GngY5BhUGxAbFBn0GfQbFBn4GxQbGBn4GxgbHBn4GyAZ9BqIGxAZ9BsgGowZ+BscGfwajBskGyQbKBn8GoQaBBssGygakBn8GZwakBswGZwbMBmgGpwZoBswGpgaoBs0GqAaqBs0GzgaqBqsGhAapBs8GhAbPBtAGzgarBq0GhAbQBqwGrAbQBtEGhwasBtIGhwbSBogG0wauBq8GiAbSBrAGsAbSBtQGsQbTBq8G1QawBtQGsgbTBrEGsAbVBnIG1QbWBnIGcgbWBooG1waKBtYG2AaJBosGjAaKBtcG1wbZBowG2AaLBo4G2AaOBtoGjQaMBtkGjwaNBtkGtAbaBo4GjwbbBpEGtAaQBtwG2wbdBpEGkAa1BtwGkQbdBlYGVgbeBpIG3gbfBpIGuAZ5BuAGlAbgBnkGeAa5BroGugbhBloG4Qa7BloGlAZbBuIG4gZbBrwGWwY1BrwGuwbjBjQG4wZ6BjQGegbkBl0GXQbkBr0GmQblBr4GXwabBuYGnAZgBucG5wZgBnsG6AZ8Bl8GewY5BsIGngafBukG6gbHBsYG6wbIBqIGxwbJBqMG6wahBssGogahBusGygbsBqQGywaBBu0GzAakBuwGpQbuBu0GgQalBu0GpgbvBu4GpQamBu4GpwbMBvAGpgbNBu8GpwbwBqkG8AbxBqkG8gbNBqoGzwapBvEG8gaqBs4G0AbPBvMG0AbzBtEGrQb0Bs4G9Qb0Bq4G9AatBq4GrAbRBtIG0gbRBvYG9gb3BtIG9QauBtMG0gb3BtQG1Ab4BtUG0wayBvkG+Ab6BtUG1Qb6BtYGswb7BvkGswb5BrIGswb8BvsG/AazBokG2Ab8BokG1wb9BtkG/gbaBrQG2Qb/Bo8G/ga0BgAHjwb/BtsG3AYAB7QG3QbeBlYGtQZ2BrYGtgZ3BgEH3wYCB5IGdwa3BgEHAQe3BrgGkgYCB5MGAgcDB5MGkwYDB7kGegbjBuQGBAeXBpgGmQa9BgUHmQYFB+UGBgeYBpoGmgbABgYHXwbmBugGBwedBnwG6AYHB3wGoAZhBggHwwYIB2EGCQcKB8QGxQbEBgoHxQYKBwsHxgbFBgsHxgYLB+oG6wYJB8gGxAbIBgkHDAfHBuoGyQbHBgwHDQfKBskGDQfsBsoGywbtBg4H8AbMBg8HzQYQB+8G8AYRB/EGEAfNBvIGzwbxBhIHzwYSB/MGEwfyBs4G8wYUB9EGEwfOBvQG0QYUB/YGFQf0BvUG9wb2BhYH9QYXBxUHGAf3BhYH9QbTBhcH9wYYB9QGFwfTBhkH1AYYB/gG0wb5BhkHGQf5BvsG1gb6BtcGGgfXBvoGGgf9BtcGGwf8BtgG2AbaBhsH/QYcB9kGGwfaBv4GHAf/BtkG/wYdB9sG2wYdB90G3Aa1Bh4H3QYfB94GIAfeBh8HtgYeB7UG3gYgB98GtgYBByEHAwciB7kGuAbgBiMHuQYiB7oG4AaUBiQHJAeUBuIGlQaWBiUHlgaXBiUHJQeXBgQHmwYmB+YGmwa/BiYHwQacBucG5wZ7BicHJwd7BsIGwwadBigHBwcoB50GKQfCBp4GngbpBikH6QafBioHKgefBqAGKwegBggHCgcsBwsHLQfqBgsHDAfqBi0HDgcuB+sGCQfrBi4HDQfJBgwH6wbLBg4H7AYNBy8HDgftBjAHLwfMBuwGzAYvBw8HMAfuBjEH7QbuBjAH7gbvBjEH8AYPBxEH7wYQBzIHEQczB/EGMwcSB/EGNAcQB/IGEgcUB/MGEwc0B/IGFQc1B/QGNQcTB/QGFAc2B/YG9gY2BzcHNwcWB/YGOAcVBxcHFgc5BxgHOAcXBzoHFwcZBzoHOgcZBzsHGAc5B/gGOQc8B/gGOwcZBz0H+AY8Bz4H+wY9BxkH+gb4Bj4H+wb8Bj8H/AYbBz8HGgccB/0GQAcbB/4G/gYAB0AHQAcAB0EH/wZCBx0HAAfcBkEHHgdBB9wGHQcfB90GHwdDByAHHge2BiEH3wYgBwIHAQe4BkQHRAe4BiMHRQcjB+AGJAfiBkYH4QZHB7sGRgfiBrwGuwZHB+MGvAaVBkgHSAeVBiUH5AZJB70GBQe9BkkHBgcEB5gGvgblBkoHvgZKB78GSwcGB8AGwAbBBksHSwfBBucGCgdMB00HLAcKB00HCwcsB04HLQcLB04HLQdOB08HLgdQBwkHCQdQB0wHCgcJB0wHDQcMB1EHDActB1EHLwdSBw8HMQfvBjIHDwdTBxEHEQdTBzMHNAdUBxAHFAcSB1UHEwc1BzQHVQc2BxQHNwdWBxYHVgc5BxYHVwc9B/sG+gY+B1gH+gZYBxoHPwdXB/sGGwdZBz8HGgdaBxwHQAdZBxsHHAdaB/8GHQdCBx8HHgchB1sHIAdDB1wHXQchBwEHIAdcBwIHXQcBB0QHAgdcBwMHAwdeByIHIgdeB18HRQfgBiQHIgdfB7oGugZfB+EG4wZHB2AHYAfkBuMG5QYFB2EH5QZhB0oHvwZiByYHvwZKB2IHJgdjB+YG5wYnB2QH6AZlBwcH5gZlB+gGJwfCBmYHwgYpB2YHKQfpBioHCAfDBmcHZwfDBigHKwcqB6AGaAdpB2oHaAdrB2kHbAdtB24HbwdsB24HcAdsB28HawdxB2kHcQdrB3IHcwdtB2wHcAdzB2wHdAdpB3UHaQdxB3UHdQdxB3YHcgd2B3EHcwd3B20HdwdzB3gHeAdwB3kHeAdzB3AHTQd6BywHegdOBywHTQdMB3sHfAd9By4HUAcuB30HDQdRB34Hfgd/Bw0HgAd8Bw4HLgcOB3wHfwcvBw0HLwd/B1IHMAeBB4AHDgcwB4AHMQeCB4EHMAcxB4EHDwdSB4MHDweDB1MHMQcyB4IHUweEBzMHEAeFB4IHEAeCBzIHEAdUB4UHhgcSBzMHhgdVBxIHVAc0BzUHVQeHBzYHNgeHBzcHNweHB4gHFQeJBzUHiAdWBzcHigeJBzgHiQcVBzgHVgeIB4sHigc4B4wHVgeLBzkHiweNBzkHOAc6B4wHjQeOBzkHOgc7B4wHjAc7B48HOQeOBzwHjgeQBzwHOwc9B48Hjwc9B5EHPAeQBz4HPQdXB5EHPgeQB5IHPgeSB1gHkwdXBz8HWQeTBz8HGgdYB1oHWgeUB/8GQAdBB5UH/waUB0IHQQceB5UHHgdbB5UHIQddB1sHQweWB1wHXAdeBwMHRAcjB5cHIwdFB5cHXweYB+EGmQckB0YHRwfhBpgHSAdGB7wGJQcEB5oHBAcGB5oHJgebB2MHYgebByYHSwfnBmQHYwdlB+YGnAdqB50HaAdqB54HngdqB5wHaAeeB58HoAehB58HoQdoB58HoAeiB6EHbgejB6QHpAelB24HbwduB6YHpgduB6UHbwemB6cHqAdvB6cHqQedB6oHagdpB6oHageqB50HawdoB6EHqwehB6IHbgdtB6MHcAdvB6wHrAdvB6gHrAeoB60HawehB3IHqweuB6EHrgdyB6EHbQevB6MHsAepB6oHsQepB7AHaQd0B6oHqgd0B7AHdgdyB7IHsweyB64HsgdyB64HrwdtB7QHbQd3B7QHeQdwB6wHeQesB7UHtQesB60Htge0B3cHeAe2B3cHtwe4B7kHuge7B7cHuwe4B7cHvAe9B74HvAe/B70HwAe/B7wHuAfBB7kHuAfCB8EHuwfDB7gHwwfCB7gHxAfFB70HvwfGB70HxgfEB70HwAfHB78HxwfGB78HTQd7B8gHegdNB8gHTgd6B8kHTwdOB8kHUAd9B8oHygdMB1AHewdMB8oHLQdPB1EHhAeGBzMHNQfLB1QHNQeJB8sHjgeNB8wHkweRB1cHkgfNB1gHkwdZB84HWAfNB1oHWQdAB84HlAdaB80HQAeVB88HlAfQB0IHQgfQB9EHQgfRBx8H0QfSBx8HlQdbB9MHHwfSB0MHWwddB9MH0wddB9QH1AddB0QHRAeXB9QHXgfVB18HRQckB5kHRweYB2AHYAfWB+QG1wdIByUH5AbWB0kH2AcGB0sHSwdkB9kH2gecB9sHngecB9oH3AeeB9oHnweeB9wH3QefB9wHnwfdB6AH3QfeB6AHpAffB+AH4QekB+AH4QelB6QHpgelB+EH4gemB+EHpwemB+IHpwfjB6gHpwfiB+MHnQfkB9sHnAedB9sHoAfeB6IHowflB98HpAejB98HqAfjB+YHqQfkB50H5wfkB6kHogfoB6sHqAfmB60HrQfmB+kHqwfoB64H6AfqB64HowevB+UH5QevB+sHsQfnB6kHrgfqB7MHrQfsB7UH7AetB+kH7QfrB68Hrwe0B+0H7gexB7AHsAd0B+4HdgeyB+8H7weyB7MHtAfwB+0H8Ae0B7YHeQe1B/EH8Qe1B+wH7gd0B/IHdQfzB3QH8wfyB3QHdgf0B3UH9AfzB3UH9Ad2B+8HeAf1B7YHeQf2B3gH9gf1B3gH9gd5B/EH9we5B/gH+Qe3B/cHtwe5B/cH+ge6B/kHuge3B/kH+we6B/oH/Ae+B/0H/ge8B/wHvAe+B/wH/wcACP4HAAi8B/4HAQgACP8HAgj9BwMIvgcDCP0Huwe6BwQIBAi6B/sHBQgECPsHAggDCAYIvge9BwMIvAcACMAHwAcACAcIBwgACAEIBwgBCAgICQgKCPgHCwgKCAkIuQfBBwkI+Ae5BwkIBQgMCAQIAwjFBwYIAwi9B8UHDQgHCAgIBAgOCMMHuwcECMMHDggECAwIxQcPCAYIwAcHCMcHEAgLCAkIEQgLCBAIwQcSCAkICQgSCBAIwQfCBxIIxwcHCBMIEwgHCA0IFAgPCMUHxAcUCMUHFQgSCMIHwwcVCMIHFggVCMMHDggWCMMHxAcXCBQIxgcXCMQHGAgXCMYHxwcYCMYHGQgYCMcHewfKBxoIygcbCBoIewcaCMgHyAccCHoHegccCMkHTwcdCFEHygd9Bx4IUQcdCH4HfAeABx8IggcgCCEIgQeCByEIUweDByIIIgiEB1MHggeFByAIhAcjCIYHVAckCCUIhQdUByUIhgcjCFUHVQcjCCYIywckCFQHJgiHB1UHJggnCIcHKAjLB4kHhwcnCIgHiAcnCCkIKQgqCIgHKwgoCIoHKAiJB4oHiAcqCIsHigeMBysIiwcqCI0HKwiMBywIKgjMB40HLAiMBy0IjAePBy0ILQiPBy4IjweRBy4IjgcvCJAHkQeTBzAIzgcwCJMHzgdABzEIQAfPBzEIMgjPB5UHlQfTBzII0wfUBzMIlgc0CFwHNQjUB5cHXAc0CF4HNAjVB14Hlwc2CDUIRQc2CJcH1QeYB18HRQeZBzYImAc3CGAHOAiZB0YHRgdIBzgIOAhIB9cHNwjWB2AH1wclBzkISQfWBzoIOQglB5oHBQdJBzoIOwiaBwYHSgdhBzwI2AdLB9kHPQg+CNoH3AfaBz8I2gc+CD8I3QfcBz8I3Qc/CEAI4AdBCOEH4gfhB0EI4gdBCEII4gdCCEMIPQjbB0QI2gfbBz0I3QdFCN4H3QdACEUI4AffB0YI4gdDCOMH4wdDCEcI2wfkB0QI3gdFCKIHRQhICKIH3wdJCEYI3wflB0kIRwjmB+MHRwhKCOYHSwjkB+cHSAjoB6IHSAhMCOgHTQhJCOUH5gdKCOkHSwjnB04ITwjoB0wI6gfoB08I6wdNCOUHUAhNCOsHSghRCOkHTgjnB1IIUgjnB7EH6QdRCOwH6gdPCLMHUAjrB1MIUwjrB+0H7AdRCFQIVQhSCLEHsQfuB1UIswdWCO8HswdPCFYI7AdUCPEHVwjtB/AH8Ae2B1cIWAhZCPcHWgj5B1kI+Qf3B1kIWwj6B1oI+gf5B1oI+gdbCFwIXQheCPwHXwj+B14I/gf8B14IYAj/B18I/wf+B18I/wdgCGEIYghYCPgH9wf4B1gIAghdCP0H/Af9B10I+gdcCPsH+wdcCGMI/wdhCAEIAQhhCGQIYgj4BwoI+wdjCAUIBQhjCGUIAQhkCAgIZghiCAoIBghnCAIIaAgICGQICwhmCAoIBQhlCAwIZQhpCAwIZwgGCGoIDQgICGgIEQhmCAsIBggPCGoIawgNCGgIbAgMCGkIDQhrCBMIDAhsCA4IEAhtCG4IEAhuCBEIEAgSCG0IEwhrCG8IcAgOCGwIcQgPCBQIGQjHBxMIcggTCG8IEghzCG0IFQhzCBIIDghwCBYIdAhxCBQIFwh0CBQIEwhyCBkIdQhzCHYIcwgVCHYIFgh2CBUIGAh3CBcIdwgYCBkIeAh5CHoIewh6CHkIfAh9CH4IfwiACHwIgAh9CHwIgQiCCH8IggiACH8IgwiBCIQIgwiCCIEIewiFCHoIhgiHCHsIhwiFCHsIhwiGCIgIiQh4CIoIegiKCHgIiwiMCH4IjQiLCH4IfQiNCH4IggiOCIAIgwiOCIIIjwiQCIMIhwiRCIUIiAiSCIcIkgiRCIcIkgiICJMIfQiUCI0IgAiVCH0IlQiUCH0IjgiVCIAIgwiWCI4IkAiWCIMIigiXCIkIlwiYCIkIegiZCIoImQiXCIoIhQiaCHoImgiZCHoIkQiaCIUImwiSCJMInAiLCI0IjgidCJUIlgidCI4IkAieCJYIkQifCJoIkgifCJEIoAicCI0IlAigCI0IlAihCKAIlQiiCJQIogihCJQInQiiCJUIlgijCJ0IowiWCJ4IpAiYCJcImQilCJcIpQikCJcImgimCJkIpgilCJkInwimCJoIkginCJ8InQioCKIIqAidCKMInwipCKYIqQifCKcIGggcCMgHHgiqCMoHygeqCBsIqwjJBxwIyQerCKwITwfJB6wITwesCB0IHwgeCHwHHgh9B3wHrQh+Bx0IfgetCH8HfwetCK4IgAeBBx8IfweuCFIHrgiDB1IHIgivCIQHhQclCCAIrwgjCIQHJAjLB7AIsQiwCMsHywcoCLEIJwiyCCkIswjMByoIzAe0CI4HtAgvCI4HLgiRB7UILwi2CJAHMAi1CJEHkAe3CJIHtwiQB7YIkge3CM0HuAjNB7cIlAfNB7gIuQjOBzEIuAjQB5QHuggyCNMHQwfSB5YH0ge7CJYH0wczCLoIlge7CDQIMwjUBzUINAi8CNUH1Qe8CJgHvAi9CJgHvgg2CJkHmAe9CDcIvgiZBzgIYQcFBzoIYQc6CDwImwe/CGMHvwjACGMHZAcnB8EIZAfBCMIIwQgnB8MIZQfECAcHwAjECGUHYwfACGUHJwdmB8MIZgcpB8UIKQcqB8YIxQgpB8YIKwcIB8cIxwgIB2cHyAgqBysHPQjJCD4IPwg+CMoIQAg/CMsIPwjKCMsI4AfMCM0IQQjgB80IQQjNCM4IQQjOCEIIyQg9CEQIzwjJCEQIQAjLCNAIRQhACNAIzAjgB0YIRwhDCNEIRAjkB88IzwjkB9II0AhICEUIzAhGCEkI0wjMCEkIRwjRCEoI0QjUCEoI0gjkB0sISQhNCNMI1QhKCNQISwhOCNYITAjXCE8ITQhQCNgISgjZCFEI2QhKCNUI1ghOCFII1ghSCNoI1wjbCE8IUwjYCFAIUQjZCFQI2QjcCFQIUghVCNoITwjbCFYI2wjdCFYI3gjaCFUI3whTCO0HVAjcCOAIVQjhCN4I7gfhCFUIVgjiCO8H4ghWCN0I7QdXCN8IVAjgCPEH4wjhCO4H7gfyB+MI7wfkCPQH7wflCOQI7wfiCOUI9gfxB+YI5gjxB+AI8gfnCOMI5wjyB/MH6AjfCFcI6QjfCOgIVwi2B+gI5wjqCOMI8wfrCOcI9AfsCPMH7AjrCPMH5AjtCPQH7QjsCPQH7QjkCOUItgfuCOgI9QfvCLYH7wjuCLYH9gfwCPUH8AjvCPUH5gjxCPYH8QjwCPYH6gjnCPII6wjyCOcI6wjzCPII7Aj0COsI9AjzCOsI9AjsCO0I6AjuCPUI7wj2CO4I9gj1CO4I9wj2CPAI9gjvCPAI8Qj3CPAI+AhaCPkI+ghaCPgI+whfCPwIYAhfCPsI/Qj5CP4I+ghbCFoI/whbCPoIAAkBCQIJ/AheCAIJXggACQIJXwheCPwIAwkECWAI+QhZCP4IWghZCPkI/wgFCVsIBQn/CAYJBwn+CFgI/ghZCFgIWwgFCVwICAkFCQYJXAgFCQgJAQkACQkJAAldCAkJAAleCF0IYAgECWEIYQgECQoJWAhiCAcJXAgICWMIYwgICQsJCQldCAIICglkCGEIYggMCQcJAggNCQkJCgkOCWQICwllCGMIDQkCCGcIDAliCGYIZQgLCQ8JDgkQCWgIDgloCGQIaQhlCA8JaggNCWcIEQkNCWoIZggRCBIJaAgQCWsIEAkTCWsIEgkRCBQJaQgVCWwIbggUCREIaggWCREJFglqCA8IbwhrCBMJbAgXCXAIbAgVCRcJcQgWCQ8IGAkUCW4IbghtCBgJGAltCBkJcwh1CG0IbQh1CBkJcAgaCRYIFwkbCXAIGwkaCXAIGQhyCBwJHQkcCW8IHAlyCG8IdggWCB4JFggaCR4JdAgfCXEIFwggCXQIIAkXCHcIdwgZCCEJHAkhCRkIIgkYCRkJHwl0CCMJIAkjCXQIdQh8CBkJdgh8CHUIIAl5CCMJdwh5CCAJJAkiCRkJJQkiCSQJfAgkCRkJdgh/CHwIHgmBCHYIgQh/CHYIGgmECB4JhAiBCB4JJgkaCRsJhAgaCSYJJwkfCSMJdwh7CHkIIQmGCHcIhgh7CHcIHAkoCSEJKAmGCCEJKQkcCR0JKAkcCSkJIwl4CCcJeQh4CCMJKgklCYwIfgiMCCQJJAmMCCUJfAh+CCQJjwiDCIQIjwiECCYJhggoCYgIKQmTCCgJkwiICCgJkwgpCSsJLAmPCCYJJwmJCC0JJwl4CIkIjAiLCCoJjwgsCZAIiwguCSoJLAkvCZAIiQiYCDAJLQmJCDAJKwmbCJMIiwicCC4JkAgvCZ4IKwkxCZsInggvCTIJnAgzCS4JMAmYCDQJNQmbCDEJngg2CaMIMgk2CZ4ImAg3CTQJmAikCDcJmwg4CacIkgibCKcIOAmbCDUJOQkzCZwInAigCDkJOgmjCDYJpAg7CTcJpgipCDwJpwg8CakIPQk5CaAIoQg+CaAIPgk9CaAIogg+CaEIqAg/CaIIPwk+CaIIowg/CagIPwmjCDoJOwmkCEAJpQhBCaQIQQlACaQIpghBCaUIPAlBCaYIpwhCCTwJQgmnCDgJPglDCT0JQwk+CUQJPwlECT4JRQlACUEJRglACUUJRQlBCTwJRAlHCUgJSQlHCUQJGwhKCRoIHAgaCEoJHAhKCUsJTAlGCU0JRglFCU0JTglNCUUJSAkeCE8JRwkeCEgJqggeCEcJSQmqCEcJGwiqCEkJUAkbCEkJSgkbCFAJTAkdCKwITQkdCEwJrQgdCE0JTgmtCE0JTglRCa0IHggfCE8JUQmuCK0IHwiBB1IJrghTCYMHgQchCFIJgwdTCSIIJQhUCSAIIwhVCSYIVQlWCSYIJghWCScIsAixCFcJJwhWCbIIKQiyCFgJsQgoCFkJKQhYCSoIWQkoCCsIWAmzCCoILAhaCSsIWwnMB7MIWwm0CMwHXAkvCLQIXQm1CDAIMAjOB7kIuAheCdAHzwdfCTEIXgnRB9AHzwcyCF8J0QdgCdIHYAlhCdIHughiCTIIYQm7CNIHMwg1CGMJYwk1CGQJuwhlCTQIZAk1CGYJNAhlCbwINghmCTUINgi+CGYJZwk4CNcH1gc3CGgJZwnXBzkI1gdoCToIOQiaBzsIOwgGB9gHSgc8CGIHmwdpCb8IYgdpCZsH2QdkB2oJZAfCCGoJKAcHB2sJxAhrCQcHxggqB8gIyAgrB8cIPgjJCGwJygg+CG0JPghsCW0JywjKCG4JyghtCW4JzAhvCc0IzQhvCXAJzgjNCHAJQgjOCHEJzghwCXEJcglDCHEJQwhCCHEJcwnJCM8IywhuCXQJ0AjLCHQJdQlvCcwIQwhyCdEI0QhyCXYJzwjSCHMJcwnSCHcJSAjQCHgJeAnQCHQJdQnMCNMI0Qh2CdQISwh3CdIIeAl5CUgIeQlMCEgI0whNCHoJSwjWCHcJdwnWCHsJTAh5CdcITQjYCHoJfAnZCNUIegnYCH0J1gjaCHsJ2wjXCH4J1wh5CX4J2AhTCH0J2Qh8CdwIfAl/CdwIewnaCIAJ2wh+Cd0IgQl9CVMI2gjeCIAJfgmCCd0IgQlTCN8I3Ah/CeAI3QiCCeIIgQnfCIMJ4Ah/CYQJhQneCOEI4giGCeUI4giCCYYJ4AiECeYI4QjjCIcJhQnhCIcJ6QiDCd8IiAmDCekIhAmJCeYI4wjqCIcJ5QiKCe0IignlCIYJ5giJCfEIhwnqCIsJigmMCe0IjQmICekI6QjoCI0J9wjxCI4JjgnxCIkJjwmLCeoI8giQCeoI6giQCY8JkAnyCPMI9AjtCJEJkQntCIwJkgmNCegI6Aj1CJIJ9AiTCfMIkwn0CJEJkgn1CJQJ9giUCfUI8wj4CJAJ+AiVCZAJkwn4CPMIlgmTCZEJlwmSCZQJ9gj7CJQJ9wiYCfYImAn7CPYI+Aj5CJUJmQmVCfkIkwn6CPgIlgn6CJMJAgmaCZcJlAn8CJcJ/AgCCZcJ+wj8CJQJmAlgCPsImwkDCZgJAwlgCJgJlgn/CPoI/wiWCZwJnQmaCQIJ+Qj9CJkJngkDCZsJnwmgCZkJoQn/CJwJ/QifCZkJAgkBCZ0J/wihCQYJ/gifCf0IogmdCQEJAwmeCQQJngmjCQQJnwn+CKQJoQmlCQYJpAn+CAcJBgmlCQgJCAmlCaYJCQmiCQEJowmnCQoJBAmjCQoJBwkMCaQJpAkMCagJCAmmCQsJpgmpCQsJqgmiCQkJpwmrCQoJCQkNCaoJqwkOCQoJDAlmCKgJCwmpCQ8JDgmrCRAJqAlmCKwJqQmtCQ8JDQkRCaoJqgkRCa4JqwmvCRAJZggSCawJDwmtCWkIEwkQCa8JaQitCRUJsAmsCRIJEgkUCbAJFQmtCbEJFgmyCREJsgmuCREJswkTCa8JtAmwCRQJEwmzCW8Iswm1CW8IFAkYCbQJFQmxCRcJtgmyCRYJFglxCLYJsQm3CRsJFwmxCRsJbwi1CR0JuAm0CRgJcQgfCbkJtglxCLkJugkdCbUJIgm4CRgJJQm4CSIJuwm4CSUJvAkbCbcJvAkmCRsJHwknCbkJKQkdCboJJwm9CbkJvgkpCboJJQkqCbsJvQknCS0JKQm+CSsJKwm+Cb8JKgnACbsJJgm8CSwJLAm8CcEJLQnCCb0JKgkuCcMJwAkqCcMJLAnBCS8JwgktCcQJxQkrCb8JwQnGCS8JLQkwCcQJKwnFCTEJLwnGCTIJwwkuCTMJxgnHCTIJMAk0CcQJNQkxCcUJyAnDCTMJxAk0CckJMgnKCTYJygkyCccJywnJCTQJzAnICTMJMwk5CcwJOgk2CcoJNwk7CcsJNAk3CcsJzAk5Cc0JOQk9Cc0JOAnOCUIJzgk4CTUJOwnPCcsJPQlDCc0JPwnQCUQJOgnQCT8JygnQCToJOwlGCc8JRgnRCc8JQAlGCTsJPAlCCUUJQwnSCc0JSAnSCUMJRAlICUMJSQlECdAJUAlJCdAJ0AnTCVAJUAnTCUoJSgnTCdQJSgnUCUsJHAhLCdUJSwnWCdUJqwgcCNcJHAjVCdcJ0QmsCNgJ2AmsCKsITAmsCNEJRglMCdEJRQlCCU4J2QlOCUIJ2QlCCc4JSAlPCdIJ2QlRCU4JUQnZCdoJTwkfCFIJUQnaCa4IrgjaCVMJUgkhCNsJUwncCSIIIAjdCdsJIQggCNsJ3AmvCCIIVAndCSAIIwivCN4JJAhUCSUIIwjeCVUJJAiwCN8JsAhXCd8JsQhZCVcJ4AlZCSsI4AkrCFoJLwhcCbYI4Qm2CFwJ4QniCbYItgjiCbcItwjiCeMJMAi5CF0JtwjjCbgI4wleCbgIXwkyCGIJugjkCWIJuwhhCeUJuggzCOQJMwhjCeQJuwjlCWUJZQnmCbwIvAjmCb0I5gnnCb0IvgjoCWYJ6Am+COkJNwi9COoJvgg4COsJaAk3COoJOAhnCesJZwk5COwJOghoCe0JOgjtCTwIYgc8CGkJ2AfZB+4J7wnDCGYHZgfFCO8J8AnHCGcHKAfwCWcHawnwCSgH8QlsCckIbQlsCfEJbQnxCfIJbgltCfIJ8wlwCW8JcAnzCfQJcQlwCfUJcAn0CfUJ9QlyCXEJyQhzCfYJ8QnJCPYJbgnyCfcJdAn3CfgJdAluCfcJbwl1CfkJbwn5CfMJcgn1CfoJdglyCfoJcwn7CfYJcwl3CfsJ+Al4CXQJdQnTCPwJdQn8CfkJdgn6Cf0J/QnUCHYJdwn+CfsJeQl4Cf8J0wh6CfwJ1Aj9CdUIewn+CXcJ/Al6CQAK1Qj9CXwJ/QkBCnwJ/gl7CQIK/wkDCnkJegl9CQAKAgp7CQQKAwp+CXkJAAp9CQUKfAkBCn8JAQoGCn8JewmACQQKfgkDCgcKBQp9CYEJBAqACQgKfgkHCoIJBQqBCQkKBgoKCn8JgAneCAgKBwoLCoIJgQmDCQkKfwkKCoQJ3giFCQgKggkLCoYJCwoMCoYJCQqDCQ0KCgoOCoQJhQmHCQgKCAqHCQ8KiAkNCoMJhAkOCokJhgkMCooJDAoQCooJDgoRCokJhwmLCQ8KDwqLCRIKigkQCowJEwqICY0JiQkUCo4JFAqJCREKiwkVChIKFQqLCY8JjAkWCpEJFgqMCRAKFwoTCo0JjQmSCRcKjgkYCvcIGAqOCRQKGQoVCo8JGgoVChkKkAmVCRkKjwmQCRkKGwqRCRYKlgmRCRsKlwkXCpIJHAoXCpcJGAodCpgJ9wgYCpgJHgoaChkKGwofCpYJlwkgChwKmQkeChkKGQqVCZkJmgkgCpcJmAkdCpsJlgkfCpwJHQohCpsJHwoiCpwJmQmgCR4KHgqgCSMKmgmdCSAKmwkhCp4JIQokCp4JJQogCp0JoAmfCSMKnAkiCqEJJgqhCSIKJwojCp8JnQmiCSUKKAqeCSQKowmeCSgKnwmkCScKoQkmCqUJJgopCqUJJQqiCSoKJwqkCSsKpQkpCqYJowkoCqcJKAosCqcJpAmoCSsKKwqoCS0KLgqpCSkKKQqpCaYJqgkvCioKKgqiCaoJpwksCqsJqwksCjAKMAoxCqsJqAmsCS0KLQqsCTIKqQkuCq0JLgozCq0JqgmuCS8KLwquCTQKqwkxCq8JMQo1Cq8JMwo2Cq0JNAquCTcKrAmwCTIKMgqwCTgKrQk2CrEJrgmyCTcKrwk1CrMJtAk4CrAJtQmzCTUKNgo5CrEJsgm2CTcKNwq2CToKOwq1CTUKPAo4CrQJsQk5CrcJuAk8CrQJtgm5CToKugm1CTsKPQq3CTkKOgq5CT4KPwq6CTsKuwk8CrgJQAo8CrsJtwk9CrwJuQm9CT4Kvgm6CT8KPQrBCbwJPwpBCr4JwAlCCkAKwAlACrsJwglDCj4KPgq9CcIJQQq/Cb4JRArBCT0KwAnDCUIKQgrDCUUKRApGCsEJwgnECUMKQwrECUcKvwlBCsUJwQlGCsYJQQpICsUJRQrDCUkKxglGCscJSgrFCUgKyAlJCsMJxAnJCUcKxwlGCksKxQlKCjUJyQnLCUwKxwlLCsoJSgpNCjUJNQlOCs4JNQlNCk4KyglLCk8KywnPCVAKTArLCVAKzAnNCVEK0AnKCdMJ0wnKCU8KUgpQCtEJUArPCdEJzQnSCVEK1AnTCVMKSwnUCVMKSwlTCtYJqwjXCVIKUgrRCdgJUgrYCasITgpUCs4JVArZCc4J0glPCVUKUQrSCVUK2gnZCVQKTwlSCVUKVgpUCSQIVgokCN8J3wlXCVcKWAqyCFYJWApZCrIIsghZClgJWgpYCVkKWgpbClgJWAlbCrMIswhbClsJWgksCFwKWwldCrQIXgpcCi0ILQhcCiwILQguCF4KtAhdClwJXgouCF8KLgi1CF8KXQlgCrUIXQm5CGEKYgphCrkIuQgxCGIK4wljCl4JXwliCjEIYwpgCV4JXglgCdEHYwlkCWQKZAlmCWQKZApmCWUKZgq9COcJvQhmCuoJ6Qm+COsJOwjYB+4J7gnZB2oJaQlnCr8I9gloCmkK8Qn2CWkKagrxCWkK8gnxCWoKawryCWoK9wnyCWsK8wn5CWwK8wlsCm0K9AnzCW0Kbgr0CW0K9Qn0CW4Kbwr1CW4K+gn1CW8K9gn7CWgK+An3CXAK+AlwCngJ+Qn8CXEK+QlxCmwK+glvCnIK/Qn6CXIK+wn+CXMKcwpoCvsJcAr/CXgJdAr9CXIKcAp1Cv8J/AkACnEKcQoACnYKdAoBCv0J/gkCCnMK/wl1CgMKdAp3CgEKAgoECnMKcwoECngKdQp5CgMKegp2CgAKBQp6CgAKAQp3CgYKAwp5CgcKdwp7CgYKBAoICngKeAoICnwKeQp9CgcKBQoJCnoKegoJCn4KBgp7CgoKBwp9CgsKewp/CgoKfAoICoAKgQoMCn0KfQoMCgsKDQqCCn4KDQp+CgkKCgp/Cg4KfwqDCg4KDwqACggKgAoPCoQKhQoMCoEKEAoMCoUKDQqICYIKggqICYYKgwqHChEKgwoRCg4KDwoSCoQKiAoQCoUKEwqGCogJhAoSCokKigqGChMKEQqHChQKhwqLChQKFQqJChIKEAqIChYKiAqMChYKigoTChcKjQqJChUKjgqKChcKFAqLCo8KFAqPChgKjQoVChoKjAqQChsKFgqMChsKFwocCo4KGAqPCh0KkAofChsKHwqQCpEKkgqOChwKHQqPCiEKHgqNChoKIAqSChwKjwqTCiEKjQoeCpQKHwqRCiIKlAoeCiMKkQqVCiIKkwqWCiEKkgogCpcKIQqWCiQKIAolCpcKlAojCpgKIgqVCiYKIwonCpgKlQqZCiYKlwolCpoKlgqbCiQKJAqbCigKmAonCpwKJgqZCikKJQoqCpoKJworCpwKmQqdCikKmgoqCp4KKAqbCiwKmwqfCiwKKwotCpwKnAotCqAKKQqdCqEKLgopCqEKKgqiCp4KLwqiCioKnwqjCiwKMAosCqMKMAqjCjEKLQoyCqAKoAoyCqQKLgqhCjMKoQqlCjMKLwo0CqIKogo0CqYKowqnCjEKMQqnCjUKMwqlCjYKNAo3CqYKMgo4CqQKpAo4CqgKpQqpCjYKpgo3CqoKpwqrCjUKNgqpCjkKNwo6CqoKqgo6CqwKNQqrCjsKOAo8CqgKqAo8Cq0KqQquCjkKqwqvCjsKOQquCj0KrgqwCj0KOgo+CrEKrAo6CrEKOwqvCj8KrwqyCj8KPApACq0KrQpACrMKsAq0Cj0KPgpDCrEKsQpDCrUKPwqyCkEKQApCCrMKswpCCrYKPQq0CkQKsgq3CkEKuAq1CkMKtgpCCkUKRgpECrQKRwq4CkMKtwq5CkEKugpGCrQKQQq5CkgKuwq4CkcKRQpJCrwKRgq9CksKvQpGCroKvgq7CkcKRwrJCb4KSAq/CkoKSQrICbwKvArICcAKvQrBCksKyQlMCr4KTQpKCr8KwgrACsgJyAnMCcIKSwrBCk8KUAq+CkwKzAlRCsIKTwrDCtMJxApQClIK0wnDClMK1glTCsUK1gnFCsYK1QnWCcYK1wnVCcQKxApSCtcJTgpNClQKUQpVCscKwgpRCscKVArICtoJUgnbCccKVQpSCccK2gnIClMJyArcCVMJyQreCcoKygreCa8IyQrLCt4JywpVCd4JywrMClUJ3wlXClYKVglVCcwKWApWCcwKVwpXCc0KWQnNClcJWQngCc0K4AlaCVwKXQpbCc4KXwq1CGAK4QnPCuIJ0ApgCl0J4gnRCuMJ0ApdCWEKYwrjCdIKYgnTCl8JYgnkCdQKYQnVCuUJ5QnWCmUJZQnWCuYJ1wplCmYJ5gnWCtgK1wpmCegJ2ArnCeYJ6QnrCdkK2QrrCWcJaAnqCe0J7QnqCdoK7QnaCtsK7Ak5CNwKPAjtCdsKOQg7CNwKPAjbCmcKaQk8CGcKZwrdCr8I3QrECMAIvwjdCsAIxQjGCN4KaArfCmkKagppCuAK4AppCt8KawpqCuEK4QpqCuAK9wlrCuIKawrhCuIK9wniCnAKbApxCuMKbArjCm0K4wrkCm0KbgptCuUK5QptCuQKbwpuCuYK5gpuCuUKbwrmCnIKaApzCucK5wrfCmgK4gp1CnAKcQp2CugK6ArjCnEK6QrnCnMKcgrqCncKcgp3CnQKcwp4CukK6wp1CuIKdQrrCnkKdgp6CugK6Ap6CuwK7Qp3CuoKdwrtCnsK6Qp4Cu4KeAp8Cu4KeQrrCn0K6wrvCn0Kegp+CuwK7Ap+CvAK7gp8CvEK7wryCn0K8Ap+CvMKewrtCn8K7Qr0Cn8KfAqACvEKgQp9CvIKggrzCn4Kfwr0CoMKgAr1CvEK8gr2CoEK8wqCCvcKgAqECvUK9QqECvgKgQr2CoUKggqGCvcKgwr5CocK+AqECvoKhQr7CogK9wqGCvwKhwr5Cv0K+gqECokKhgqKCvwKhwr9CosK+gqJCv4KiAr7Cv8KiAr/CowKAAv8CooKiQqNCv4KigqOCgALiwoBC48Kiwr9CgELjQoCC/4KjAr/CpAK/woDC5AKAAuOCgQLkAoDC5EKjgqSCgQLBQsCC40KBAuSCgYLjwoBC5MKAQsHC5MKjQqUCgULkQoDC5UKAwsIC5UKlgqTCgcLBQuUCgkLkgqXCgYLBguXCgoLlAqYCgkLBwsLC5YKCQuYCgwLlQoIC5kKlwqaCgoLlgoLC5sKCAsNC5kKmAqcCgwLCguaCg4LDAucCg8LmQoNC50KDQsQC50KmgqeCg4LDgueChELEgubCgsLEgufCpsKnAqgCg8LoQqdChALngqiChMLngoTCxELnwoSC6MKoAoUCw8LoQoQCxULFgujChILFAugChcLFQsYC6EKoAqkChcLoQoYC6UKowoWC6cKFgsZC6cKFwukChoLGAsbC6UKGQscC6cKpAqoChoLpQobC6kKpgqqCh0LpwocC6sKGguoCh4LGwsfC6kKqgqsCh0LHQusCiALHAshC6sKqAqtCh4LqQofC64KqwohC68KIgsgC6wKIQsjC68KHgutCiQLrgofCyULrgolC7AKrAqxCiILIwuyCq8KJAutCrMKIwsmC7IKJQsnC7AKIguxCigLsAonC7QKsQq1CigLtgokC7MKsgomC7cKJwspC7QKtQq4CigLtgpFCioLKAu4CisLtAopC7oKKQssC7oKuAq7CisLuQotC0gKRQq8CioLugosC70KSAotC78Kuwq+Ci4LLwu/Ci0LMAvBCr0KMQsuC74KMgvACsIKMwvBCjALTwrBCjMLvgpQCjELUAo0CzELvwovC00KTwo1C8MKTwozCzULNQs2C8MKxAo3CzQLxAo0C1AKLws4C00KMgvCCjkLwwo2C1MKUwo2CzoLxQpTCjoLxgrFCjsL1QnGCjcLNwvECtUJTQo4C1QKxwo5C8IKVAo4C8gKPAvHCtsJ2wndCTwLrwjcCcoKVAk9CzwLVAk8C90JVAlWCj0LVgpXCj4LzAo/C1gKVwpACz4LVwrNCkALWAo/C1kKzQrgCUELWwrOClsJXQpCC1wJXgpfCkMLXAlCC+EJYApDC18K4QlCC88KzwrRCuIJ4wnRCtIKYgpfCdMKYwpEC2AJYQlgCUQLYQlEC9UK1QpFC+UJ5AljCdQK1ApjCUYL5QlFC9YKRgtjCWQK1gpHC9gK1wroCUgLSQvnCdgKSAvoCekJ5wlJC2YK3ArZCuwJ2QpnCewJSgvcCjsISwvICMcI3wpMC+AKTAvhCuAK4wpNC+QK5QrkCk0L5grlCk4L5gpOC3IK5wrpCk8L5wpPC98KTwtQC98KTAvfClAL4QpMC1EL4grhClILUgvhClEL4wroClMLTQvjClML5QpNC1QLTgvlClQLcgpOC1ULcgpVC+oK4gpSC+sK7ApTC+gK6gpVC+0K6QruClYL6QpWC08LVwvrClIL6wpXC+8K7ArwClgLWAtTC+wK7QpVC1kL7grxClYLWQv0Cu0KVgvxCloL8grvClsLXAvwCvMKWQtdC/QK9QpaC/EK8gpbC/YK8wr3ClwLXAv3Cl4L9ApdC18Lgwr0Cl8L9Qr4CmAL9gphC4UKXgv3CmILgwpfC/kK+Ar6CmALYAv6CmMLhQphC/sKYQtkC/sK9wr8CmILYgv8CmUL+QpmC/0K+gpnC2MLZQv8CmgL/QpmC2kL+gr+CmcL/wr7CmQLaAv8CgALagtnC/4KZAtrC/8KaAsAC2wLAQtpC20LAQv9CmkL/goCC2oLagsCC24LbwsDC2sLAwv/CmsLcAtsCwQLbAsACwQLAQttC3ELAgsFC24LBAsGC3ALAQtxCwcLcAsGC3ILbwsICwMLCQtzCwULBgsKC3ILDQsIC3QLBwt1CwsLCQsMC3MLcwsMC3YLdwsNC3QLcgsKCw4LDgt4C3ILdQt5CwsLDAsPC3oLDAt6C3YLewsNC3cLDQt7CxALEQt4Cw4LEgsLC3wLfAsLC3kLfQsQC3sLfQt+CxALEQsTC38LDwsUC4ALgAsUC4ELfgsVCxALEguCCxYLEwuiCoMLogqmCoMLgwumCoQLFwsaC4ULGAuGCxsLpgodC4QLhQsaC4cLhguICxsLhAsdC4kLGQuKCxwLiAuLCxsLiQsdC4wLiguNCxwLGgseC4cLhwseC44LGwuLCx8LHQsgC4wLHAuNCyELjQuPCyELIAuQC4wLkQsfC4sLIAsiC5ALIQuPCyMLHgskC44LkQslCx8LkAsiC5ILjwuTCyMLJAuUC44LkQuVCyULIwuTCyYLJQuVCycLIgsoC5ILlAskC5YLKAuXC5ILkwuYCyYLJAu2CpYLmAu3CiYLlgu2CpkLlwsoC5oLmAubC7cKtgoqC5kLKAsrC5oLtwqbC7kKmQsqC5wLKQudCywLuQqbCy0LmwueCy0LnAsqC58LnQugCywLnguhCy0LKgu8Cp8LKwu7Ci4LLAugC70KLQuhCy8LvArACp8LnwvACjILvQqgCzALNQuiCzYLNQszC6ILOAsvC6MLxQo6CzsLxgo7C6QLpAs3C8YKxwqlCzkLpgs4C6MLyAo4C6YLPAulC8cKyAqmC9wJpgunC9wJpwvKCtwJzQqoC0ALzQpBC6gLWgqpC1sK4AlcCkELWwqpC84KzgqqC10KXApeCqsLqwteCkMLXQqqC0ILzwqsC9EKYArQCq0L0QqsC64L0AphCq8LYQpiCq8L0QquC9IKsAvTCmIJRQvVCrELRQuyC9YK1gqyC7MLZAq0C0YLswtHC9YKZAplCrQLtQtIC+kJtQvpCdkK6glmCrYL6gm2C9oK2QrcCrcL2wraCrgL3ApKC7cLuAu5C2cK2wq4C2cKSgs7CLoLOwjuCboLuQvdCmcK7glqCboLagm7C7oLagnCCLsLwgi8C7sLwgjBCLwLwQjDCLwLvAvDCO8J7wnFCL0LvQvFCN4KSwvHCL4LvgvHCPAJawm/C/AJwAveCsYIyAjAC8YISwvAC8gITAtQC8ELUQtMC8ILwgtMC8ELUQvCC1ILUwvDC00LVAtNC8QLxAtNC8MLTgtUC8QLTwtWC8ULxQvGC1ALxQtQC08LwQtQC8YLxwtSC8ILxwtXC1ILUwtYC8gLwwtTC8gLyQtOC8QLVQvJC8oLVQtOC8kLVQvKC1kLVgvLC8ULWQvKC8wLywtWC1oLWwvvClcL8ApcC1gLzAtdC1kL9QrNC1oLzgv2ClsLzQv1CmAL9grOC2ELXwvPC/kKYQvQC2QLzwtmC/kKYwtnC9ELZAvQC9IL0wtlC2gLaQtmC9QL0QtnC2oL1AttC2kLawtkC9IL0wtoC2wLagtuC9ULbwtrC9YLbAtwC9cLbQvYC3ELbgsFC9UL1QsFC9kL1gvaC28LcAtyC9cL1wtyC9sLcQvYCwcLbwvaCwgLBQtzC9kLCAvaC3QLBwvYC3UL2AvcC3UL2gvdC3QL2wtyC94L2QtzC98L3QvgC3QL3gtyC+ELcwt2C98LdAvgC3cLcgt4C+ELdQvcC3kL3AviC3kL4At7C3cL4Qt4C+MLdgt6C98LeAsRC+MLeQviC3wLEQt/C+MLDwuAC3oLfwsTC+QLggsSC3wLgwvkCxMLggvlCxYLFAsXC+YL5guBCxQLfguGCxULhgsYCxULFwuFC+YL5wsWC+ULFgvnCxkL5guFC+gL5wuKCxkL6AuHC+kLhQuHC+gL6gvpC4cLiAvrC4sLiQuMC+wLjQuKC+0L7guLC+sL7AuMC+8L8AuNC+0LhwuOC+oL8AuPC40L6guOC/ELjAuQC+8LiwvuC5ELkAvyC+8L8AvzC48LkAuSC/ILjwvzC5MLlAv0C44L9AvxC44LkQv1C5UL8guSC/YL8wv3C5MLlAuWC/QLJwuVC/ULkgv4C/YLlwv4C5ILkwv3C5gLlgv5C/QL9Qv6CycLlguZC/kLJwv6CykLlwuaC/gL+AuaC/sL+QuZC/wL/QspC/oLmQucC/wLnQspC/0LmgsrC/sL+wsrC/4LnAufC/8LKwsuC/4LngsADKEL/gsuCwEMnwsyC/8LMAugCwIMLgsxCwEMoQsADC8L/wsyCwMMMAsCDDMLAgwEDDMLMQs0CwEMAQw0CwUMMgs5CwMMMwsEDKILNguiCwYMpAsFDDcLBQw0CzcLLwsADKMLAww5C6ULOws6CwcMOwsHDAgMCAykCzsLPAs9C6ULpwvJCsoKPQtWCgkMyQoKDMsKVgo+CwkMywoLDMwKDAw/C8wKPgtACw0MDAwODD8LDQxACw8MPwsODFkKDgwQDFkKEAxaClkKQQtcChEMXAqrCxEMqgsSDEILEgysC0ILQwtgCq0LQgusC88KrQvQCq8LrwtiChMMYgoUDBMMrgsVDNIKYgrTChQM0goVDGMKFgxjChUMFAzTCrALYwoWDEQLYgnUCrAL1QpEC7EL1ApGCxcMtAsYDEYLswsZDEcLtAtlCtcKGgy0C9cKRwsZDNgKSAsbDNcKZgpJCxwMZgocDLYLHQy1C9kKHQzZCrcLHgzdCrkLHgwfDN0KvwtrCR8MHwxrCcQI3QofDMQIvQu8C+8Jvwu+C/AJywsgDMULxgvFCyAMyAtYCyEMyAshDCIMwwvICyIMygvJCyMMIwzMC8oLVwvHCyQMJAxbC1cLWAtcCyEMWgvNC8sLzgtbCyQMXAteCyUMXAslDCEMXQvMC18LzAsmDF8LzQtgCycMzgsoDGELJQxiCykMXgtiCyUMXwsmDM8LYAtjCycMJwxjCyoMKAzQC2ELYgtlCykMzwsrDGYLYwvRCyoMZQvTCykMZgsrDNQL0QtqCywMbQvUCy0M0gsuDGsLbAsvDNMLagvVCywMLAzVCzAMawsuDNYLLgwxDNYLbAvXCy8MLwzXCzIMMwzYCy0M2AttCy0MMAzVCzQMMgzXCzUM1QvZCzQM1gsxDNoL1wvbCzUMNgzYCzMMNAzZCzcMMQzdC9oLNgzcC9gLNQzbC94LOAzcCzYMNwzZCzkM2QvfCzkM3Qs6DOAL3gvhCzsMPAw5DN8LOgw9DOALOwzhCz4M4gvcCzgMPwziCzgM4As9DHsL4QvjCz4Megs8DN8LfAviCz8MQAw8DHoLewtBDH0LPQxBDHsLPgzjC0IM4wt/C0IMQwx8Cz8MeguAC0AM5AtCDH8LQwyCC3wLgAuBC0QMgAtEDEAMfQtBDEUMRQx+C30LQgzkC0YMRwyCC0MMRQxIDH4LgwtGDOQLRwzlC4ILhgt+C0gMSQxGDIMLRwxKDOULSwyGC0gMgwuEC0kM5QtKDOcLSQyEC0wMiAuGC0sMhAuJC0wM6AvpC00MiAtLDE4MTwxMDIkLiAtODOsLiQvsC08M7QuKC1AMTQzqC1EMTQzpC+oLTgxSDOsLTwzsC1MMUAxUDO0L7gvrC1IM7AvvC1MMVAzwC+0LVQzuC1IMVgxTDO8L6gvxC1cMVwxRDOoLWAzwC1QM7wvyC1YMVgzyC1kMWAzzC/ALVwzxC1oM7gtVDJEL9AtaDPELWwyRC1UMWwz1C5EL8gv2C1kMXAzzC1gMWwxdDPULWQz2C14MXAz3C/MLWgz0C18M+AteDPYL+QtfDPQLXQz6C/UL9wtgDJgLXQxhDPoL+Qv8C2IMmAtgDJsL/Qv6C2EMYAxjDJsL/QtkDJ0L+wv+C2UMYwyeC5sL/wv8C5wLZgz8C/8LnQtkDKALYwxnDJ4LngtnDAAMZAwCDKAL/gsBDGUMAwxmDP8LZwxoDAAMBAxpDKILogtpDAYMpAsIDGoMagwFDKQLAAxoDKMLOgs2C2sMNgsGDGsMBww6C2wMowtoDG0MowttDKYLpgttDKcLPQsJDG4MywoKDAsMCQw+C28MDAzMCgsMQAuoCw8MDwyoC3AMEAxxDFoKWgpxDKkLqAtBC3IMQQsRDHIMcQxzDKkLqQtzDM4KEQyrC3QMzgpzDKoLcwx1DKoLdgx0DKsLdgyrC0MLqgt1DBIMdgxDC3cMQwutC3cMrQuvC3gMrAt5DK4LegywC9QKegzUChcMRgsYDBcM2AoZDHsM2Ap7DHwMSQvYCnwMGwwaDNcKSAt9DBsMfAwcDEkLSAu1C30MfgwdDLcLuAvaCrYLfwy5C7gLSgu6C4AMgAy6C4EMugu7C4EMgQy7C4IMggy7C7wLgwy9C94KwAuDDN4KIAyEDMYLhAyFDMYLhQzBC8YLwgvBC4YMwQuFDIYMxwvCC4YMhwzDCyIMxAvDC4gMwwuHDIgMiQzJC4gMyQvEC4gMiQwjDMkLxwuGDIoMJAzHC4oMywvNC4sMiwwgDMsLJAyKDIwMjAzOCyQMIQwlDI0MJgzMCyMMiwzNCycMzguMDCgMjAyODCgMJQwpDI0MjQwpDI8MkAzPCyYMKAyODNALjgyRDNALjwwpDJIMKwzPC5AMKgzRC5MM0gvQC5EMkgwpDNMLlAzUCysMkwzRCywM0guRDC4M0wsvDJIM1AuUDC0MlQyTDCwMkQyWDC4MkgwvDJcMmAwtDJQMLAwwDJUMMAyZDJUMMQwuDJYMLwwyDJcMLQyYDDMMNAyZDDAMMgw1DJcMmAyaDDMMlww1DJsMMwyaDDYMnAyZDDQMlgydDDEMNAw3DJwMMQydDN0LmgyeDDYMmww1DN4L3gufDJsMnAw3DKAM3QudDKEMNgyeDDgMoAw3DDkMogw4DJ4MoQyjDN0LpAyfDN4LOwykDN4L3QujDDoMpQyiDJ4MOQw8DKAMowymDKcMOgynDD0MowynDDoMPgykDDsMogylDKgMOAyoDD8MogyoDDgMoAw8DKkMpgygDKkMpAw+DKoMpQykDKoMqQxADKsMPAxADKkMpgypDKwMrAypDKsMpwymDK0MrQymDKwMPQytDEEMpwytDD0MQgyqDD4MQgyuDKoMpQyqDK8MrwyqDK4MqAylDLAMsAylDK8MPwywDEMMqAywDD8MQAxEDLEMqwxADLEMQQytDLIMRQxBDLIMQgxGDLMMrgxCDLMMQwywDLQMtAxHDEMMtQxFDLIMRQy1DEgMtgyzDEYMRAzmC7cMgQvmC0QMRgxJDLYMSgxHDLQMSAy1DEsMtQy4DEsMtgxJDLkMSgy6DOcLuwy3DOgLtwzmC+gLuAy8DEsMSQxMDLkMuQxMDL0M5wu+DIoLugy+DOcL6AtNDLsMTQy/DLsMvAxODEsMvQxMDE8MvgxQDIoLwAy9DE8MUAy+DMEMUQzCDE0Mwgy/DE0MwgzDDL8MTgzEDFIMwAxPDFMMUAzBDFQMUgzEDMUMwAxTDMYMxwzBDMgMyQzHDMgMwQzHDFQMygzCDFEMxwzLDFQMUQxXDMwMzAzKDFEMzQxSDMUMUgzNDFUMVgzODFMMxgxTDM4MVAzLDFgMVgxZDM8MzwzODFYMVwxaDNAM0AzMDFcM0QxVDM0M0QxbDFUMWQzSDM8MWgzTDNAMWQxeDNIMWgxfDNMM0wxfDNQMXAzVDPcLXQxbDNYMXwz5C9QMXgz4C9cM9wvVDGAM1Az5C9gMXQzWDGEM+QtiDNgM+wvZDPgL+AvZDNcM1QzaDGAMYAzaDGMM2Qz7C9sMYQzcDP0L/QvcDGQM+wtlDNsM3QxjDNoM/AtmDGIMYgxmDN4M2wxlDN8MYwzdDGcM3QzgDGcMZAzcDAIMZQwBDN8M3AzhDAIM4gzfDAEMZgwDDN4M3gwDDOMMBAwCDOEM5AwEDOEMBQzlDOIMAQwFDOIMZwzgDGgMBAzkDGkM5gwGDGkMCAznDGoM5QwFDGoMAwylC+MMawwGDOgMBgzmDOgMOgtrDGwMCAwHDOcM4wylC24MPQtuDKULpwttDMkKbQwKDMkKbgwJDG8Mbww+Cw0M6QwMDAsMDAzqDA4MDQwPDOsMDgzqDBAMcQzsDHMMdQztDBIMEgztDKwL7QzuDKwLdwytC3gMrAvuDHkMeAyvCxMMeQzvDK4LrgvvDBUM7wzwDBUMEwwUDPEM8QwUDPIMsAvyDBQMFgyxC0QLsAt6DPIMsQvzDEULRQvzDLIL9AwYDLQLsgv1DLMLswv1DBkM9Ay0CxoM9gz0DBoM9wx9DLULtQsdDPcM+Ay4C7YLtwtKC/kMtwv5DH4MSguADPkMfwz6DLkL+gweDLkL+gz7DB4M+wwfDB4Mggy8C/wMvAu9C/wM/Ay9C4MM/Qy+C78L/QxLC74LhAz+DIUMhgyFDP4M/wyGDP4MigyGDP8MhwwiDAANiAyHDAANAQ2IDAANiQyIDAENIAyLDAINAg2EDCAMigz/DAMNjAyKDAMNIQyNDAQNIQwEDSIMAA0iDAQNiQwFDSMMIwwFDSYMiwwnDAYNiwwGDQINjgyMDAMNBw2ODAMNCA0EDY0MjwwIDY0MkAwFDQkNkAwmDAUNCg0GDScMKgwKDScMkQyODAcNCw2RDAcNDA0IDY8MkgwMDY8MkAwJDSsMKwwJDQ0NKgyTDAoNlAwrDA0NCg2TDJUMlQwODQoNDA2SDJcMDw2UDA0NlgwLDRANCw2WDJEMEQ0MDZcMlAwPDZgMlQyZDA4NEg0QDRMNlgwQDRINlgwSDZ0MmAwPDZoMEw0ODaYMEg0TDaYMlwybDBENFA0RDaUMDw0UDaUMmQycDA4NnQwSDaEMmgwPDZ4MmwyfDBENDw2lDJ4MnAygDA4NpgwODaAMEg2mDKMMEg2jDKEMnwykDBENpQwRDaQMqwwVDawMFQ2tDKwMrgwWDa8MFg2wDK8MsQwXDasMFQ2rDBcNrQwVDRgNrQwYDbIMswwZDa4MFg2uDBkNsAwWDRoNsAwaDbQMsQxEDBsNGw0XDbEMGA0cDbIMsgwcDbUMswy2DB0NHQ0ZDbMMRAy3DBsNHg20DBoNtAweDUoMtwwfDRsNuAy1DBwNIA24DBwNIQ0dDbYMuQwhDbYMSgwiDboMHg0iDUoMtwy7DB8NHw27DCMNvAy4DCANJA28DCANvQwhDbkMJQ0hDb0MugwmDb4MIg0mDboMuwy/DCMNJw0jDb8MKA3EDCQNvAzEDE4MJA3EDLwMJg0pDcEMJg3BDL4MwwwnDb8MKg0nDSsNKw0nDcMMKw0sDSgNKg0rDSgNKA0sDcQMvQzADCUNLQ0lDS4NLg0lDcAMLg0vDTANLQ0uDTANKQ0wDS8NKQ0vDcgMwQwpDcgMwwzCDDENKw3DDDENLA0rDTINMg0rDTENxAwyDcUMLA0yDcQMLg3GDDMNwAzGDC4NLw0uDckMyQwuDTMNyAwvDckMygwxDcIMygw0DTENNQ0xDTQNMg0xDTYNNg0xDTUNMg02DcUMyQwzDTcNOA3JDDcNyQw4DccMxQw2DTkNxQw5Dc0Mzgw6DcYMMw3GDDsNOw3GDDoNNw0zDTsNzAw8DcoMPA00DcoMOA09DccMxww9DcsMPg08DcwMPw3NDDkNzQw/DdEMPQ1ADcsM0Aw+DcwM0Qw/DUENQg3ODM8MWAzLDEANQw0+DdAMzwzSDEINRA1YDEANWAxEDVwMQw3QDNMMWwzRDEUNRQ3RDEENRg1cDEQNRQ1HDVsM0gxeDEgNRg3VDFwM1gxbDEcNXgzXDEgNRw1JDdYMSg3VDEYN1AzYDEsN1gxJDWEM1QxKDdoMSg1MDdoM2AxiDEsNTQ1hDEkNTQ3cDGEMTg1LDWIM2gxMDd0M2QzbDE8NYgzeDE4NTQ1QDdwM2wzfDE8NUA1RDdwMTw3fDOIMTg3eDFINUQ3hDNwM3gzjDFIN4AxTDWgM5AzmDGkMagznDOUMBwxsDFQNBwxUDecMaAxTDW0MbgxVDeMMUw0KDG0MbgxvDFUNCwwKDOkMbwwNDFYNVg0NDOsM6QxXDQwMDAxXDeoMDwxwDOsMWA0QDOoMcAyoC1kNqAtyDFkNdAx2DFoNWg12DFsNdQxcDe0MWw12DHcMXQ0VDPAMFQxdDRYMFgxdDbELXg3yDHoMXg16DBcMsgvzDF8NfAx7DGAN9gwaDBsMfAxgDWENfAxhDRwMYg33DB0MYQ22CxwM+Ay2C2ENHQx+DGIN+Ax/DLgL/Qy/C2MNZA1jDb8LZA2/Cx8M+wxkDR8MwAtlDYMMwAtLC2UNZQ1LC2YNSwv9DGYNhAwCDWcNhAxnDf4MZw1oDf4M/wz+DGkNaQ3+DGgN/wxpDQMNBA1qDQANAQ0ADWsNaw0ADWoNiQwBDWwNAQ1rDWwNiQxsDQUNAg0GDWcNBg1tDWcNaA1nDW0NaQ1oDW4NAw1pDQcNBw1pDW4Nag0EDQgNaw1qDW8NbA1rDXANcA1rDW8NBQ1sDQkNbA1wDQkNbQ0GDQoNaA1tDXENbg1oDXINcg1oDXENBw1uDQsNCw1uDXINag0IDXMNcw0IDQwNbw1qDXQNdA1qDXMNcA1vDXQNCQ1wDQ0NCg0ODW0NcQ1tDQ4NCw1yDRANcA10DQ8NcA0PDQ0NEw1xDQ4Ncg1xDRANEA1xDRMNDA0RDXMNdA1zDRQNFA1zDRENDw10DRQNFw11DRUNdQ0YDRUNGQ0dDXYNGQ13DRYNdg13DRkNdw0aDRYNFw0bDXgNdQ0XDXgNGA11DXkNGA15DRwNGg13DXoNGg16DR4NHw14DRsNHw17DXgNdQ14DXwNfA14DXsNeQ11DX0NfQ11DXwNHA15DSANIA15DX0Ndg0dDX4Nfg0dDSENdw12DX8Nfw12DX4Neg13DX8NHg16DSINew0fDSMNIA19DSQNeg1/DYANeg2ADSINJw17DSMNfA17DSoNKg17DScNfQ18DSgNKA18DSoNJA19DSgNJQ0tDSENLQ1+DSENfw1+DTANMA1+DS0NgA1/DSkNKQ1/DTANIg0pDSYNgA0pDSINPA2BDTQNNQ00DYINgg00DYENNg01DYMNgw01DYINOQ02DYMNNw07DYQNOA03DYUNhQ03DYQNOA2FDT0Nhg1FDUEN0gxIDYcNhw1CDdIM0wzUDIgNiA1DDdMMhg1HDUUNiQ1GDUQNSA2KDYcN1AyLDYgNjA2KDUgNRg2JDUoNiQ2NDUoN1AxLDYsNRw2GDY4Njg1JDUcNSA3XDIwNSg2NDY8Niw1LDZAN1wzZDIwNSg2PDUwNSQ2ODU0Njw2RDUwNkg1NDY4Nkw2MDdkMSw1ODZANTg2UDZAN2QxPDZMNTA2RDd0MTQ2SDVANlQ3dDJENkw1PDZYNlA1ODZcNTw3iDJYN3QyVDeAMlQ2YDeAMTg1SDZcN4QxRDZkN4gyaDZYNlw1SDZsN4QyZDeQMmQ2cDeQM4gzlDJoNmg3lDJ0N4AyYDVMNnA3mDOQM5wyeDeUMng2dDeUM4wxVDZsNmw1SDeMM6AzmDJ8NbAxrDKANng3nDFQNmA2hDVMNUw2hDQoMCgyhDekMbwxWDVUNog1WDaMNpA2lDekMVg3rDKMN6QylDVcNVw2mDeoM6wxwDKcN6gymDVgNWA1xDBAMcgyoDVkNcgwRDKgN7AypDXMMqA0RDKoNqQ2rDXMMEQx0DKoNcwyrDXUMqg10DFoN7QxcDawNrA3uDO0Mdwx4DFsNWw14DK0NeQzuDK4NeAyvDa0NeQyuDe8MeAwTDK8NEwzxDK8N8AywDV0NsQtdDfMMsQ0XDBgMXw2yDbILsQ0YDPQMsguyDfUMGQz1DLMNtA30DPYMtQ20DfYMGQyzDXsMtg32DBsMtg0bDH0Mtw1/DPgMfgz5DGINfwy3DfoMgAyBDLgNuQ2DDGUNOQ2DDboNOQ26DT8NPg27DTwNuw2BDTwNzgy8DToNOw06DbwNPg1DDb0NvQ27DT4NQg2+Dc4MvA3ODL4NPQ2/DUANQA2/DUQNQw3ADb0NPw3BDUENQQ3BDYYNQg2HDcINwg2+DUINQw2IDcANRA2/DcMNww2JDUQNiA2LDcQNjg2GDcUNxg2KDYwNxQ3HDY4Niw2QDcgNjg3HDZINjA2TDcYNxg2TDckNxw3KDZINkA2UDcgNlA3LDcgNyg1QDZINyg3MDVANkw2WDckNlA2XDcsNUA3MDVENyQ2WDZoNzQ2YDZUNUQ3MDZkNzQ3ODZgN5gycDc8Nzw2fDeYMawzoDNANawzQDaANzg2hDZgNzg2kDaENoQ2kDekMow3rDNEN6wynDdENcAxZDacNpw1ZDdINWA3TDXEM0g1ZDdQN0w3VDXEMWQ2oDdQN1Q3sDHEM7AzVDakNqw1cDXUMWg1bDdYNrA3XDe4M8QzYDa8NsA3wDO8M8QzZDdgN2Q3xDPIMXQ2wDdoNXQ3aDfMMXg0XDLEN2w2xDfQMtA3bDfQMewyzDdwNYA17DNwNtQ32DLYNtg19DPcM3Q33DGINYQ23DfgMYg35DN4Ntw3fDfoM+QyADN4NgAy4Dd4NuA2BDOANgQyCDOANggz8DOAN/AyDDLkNvA3hDTsN4Q2EDTsNuw3iDYENgg2BDeMN4w2BDeINgw2CDeQN5A2CDeMNgw3kDboNhA3hDeUNhQ2EDeYN5g2EDeUNPQ2FDecNhQ3mDecNPQ3nDb8NPw26DegNPw3oDcENhw3pDcINiA3EDcAN6g2GDcENhg3qDcUNhw2KDekN6w2JDcMNiQ3rDY0Nig3GDekN6w2PDY0Niw3sDcQNxw3FDeoN6w3tDY8NyA3sDYsNxg3JDe4NkQ2PDe0Nxw3vDcoN7g3JDfAN7Q2VDZENyA3LDewN7Q3xDZUNyg3vDfIN8g3MDcoNyQ3zDfANyw2XDfQNyQ2aDfMNlQ3xDfUN9Q3NDZUN9A2XDfYNzA3yDfcNmQ3MDfcN9Q34Dc0Nlw2bDfYNmQ33DZwN9w35DZwN+g2aDZ0NzQ34Dc4Nzw2cDfkN+g2dDZ4N+w36DZ4Nmw1VDfYN6AyfDfwN6Az8DdANbAygDf0NbAz9DVQN+w2eDVQN9g1VDf4NVQ1WDf4Nzg3/DaQN/g1WDQAOpA3/DQEOVg2iDQAOAA6iDQIOow0CDqINpA0BDqUNow0DDgIOpQ0EDlcNVw0EDqYNow3RDQMOWA2mDQUOqA2qDQYO1g1bDQcOWw2tDQcO7gzXDa4Nrg0IDu8Mrw3YDQkO7wwIDrAN8gxeDdkN2Q1eDQoO2g0LDvMMDA4KDl4NCw5fDfMMDA5eDbENDQ71DLIN9QwNDrMNDg60DbUNDw5hDWANDw63DWENEA63DQ8OYg3eDd0Ntw0QDt8NEQ77DPoMEQ76DN8NZA37DBEOEg7gDfwM/Ay5DRIOEw5mDf0MYw0TDv0MvQ0UDrsNFA7iDbsNvg3CDRUOFQ68Db4N5g0WDucN5w0WDr8NwA0XDr0NFw4UDr0Nug0YDugN6A0YDsENFg4ZDr8Nvw0ZDsMNGA4aDsENwQ0aDuoNwg3pDRsOGw4VDsINwA3EDRwOHA4XDsANHQ7DDRkOww0dDusNHg7qDRoOHw7rDR0O6w0fDu0NxA3sDSAOHA7EDSAOHg7HDeoN6Q3GDSEOxg3uDSEOIg7HDR4O7w3HDSIO7A3LDSMO7Q0kDvENIw7LDfQNJQ7yDe8N9A32DSYO+g3zDZoNJw7ODfgNzg0nDv8NAQ7/DSgOKQ6lDQEOKQ4qDqUNAg4DDisOpQ0qDgQOBA4sDqYNpw0tDtENpw3SDS0OWA0FDtMNqA0GDtQN1Q0uDqkNBg6qDS8OqQ0wDqsNMA4xDqsNqg1aDS8Oqw0xDlwNLw5aDTIOWg3WDTIOXA0xDqwNBw6tDTMO1w00Dq4NrQ2vDTMOMw6vDQkONA4IDq4NCA41DrANsA02DtoNXw0LDjcOXw03DjgOsg1fDTgOOA4NDrINtA0ODtsN3A2zDTkOtg06DrUNYA07Dg8OOQ5gDdwNOw5gDTkO9ww8DrYN3Q08DvcM3g09Dt0NEA4+Dt8N3g24DT8O3g0/Dj0OYw1kDUAOQA5kDREOZQ1BDrkNZg0TDmUNZQ0TDkEOvA1CDuENQg7lDeENFA5DDuIN4w3iDUQORA7iDUMO5A3jDUUORQ7jDUQOug3kDUYO5A1FDkYOug1GDhgOvA0VDkcOQg68DUcO5Q1CDkgO5g3lDUkOSQ7lDUgO5g1JDhYOGA5KDhoOSw4XDhwOGg5KDh4OGw7pDUwOTA4VDhsOGQ5NDk4OGQ5ODh0OIA5LDhwO6Q0hDkwOHQ5ODh8OIg4eDkoOIQ7uDU8OUA4fDk4OHw5QDu0N7A0jDlEO7A1RDiAOUg7vDSIO7g3wDVMO7g1TDk8OUA4kDu0NUg4lDu8NUw7wDVQO8A3zDVQOVQ5UDvMN8Q0kDvUNJA5WDvUNVw73DfINVw7yDSUO+g1YDvMNVg74DfUNVw75DfcNWA76DVkOVg5aDvgN+g37DVkO+A1aDicOJg72DVsOnw3PDVwOnw1cDvwNVA39DV0OVA1dDvsN9g3+DVsOWw7+DV4O/w0nDigO/g0ADl4OXg4ADl8OKA5gDgEOAA4CDl8OAg5hDl8OKQ4BDmAOAg4rDmEOKw4DDmIOAw5jDmIO0Q1jDgMOLA4FDqYNqQ0uDjAOMg7WDWQOMQ5lDqwN1g0HDmQOZQ7XDawNZQ40DtcNNQ5mDrANNg6wDWYO2A3ZDWcO2Q0KDmcO2g02DgsOaA4MDrENsQ1pDmgOsQ3bDWkOag4ODrUNaw6zDQ0OPA46DrYN3Q09DjwObA4QDg8OEA5sDj4OPw64DeANPg5tDhEOPg4RDt8NQA4RDm0Obg65DUEOEw5jDW8OQA5vDmMNFA4XDnAOQw4UDnAORg5FDnEORg5xDhgOFg5JDnIOFg5yDhkOFw5zDnAOdA5DDnAORA5DDnQOdQ5EDnQORQ5EDnUOdQ5xDkUOGA5xDnYOGA52DkoOFQ5MDncORw4VDngOeA4VDncOeA55DkIOeA5CDkcOSA5CDnkOeg5IDnkOSQ5IDnoOeg5yDkkOGQ5yDk0OFw5LDnMOdg57DkoOSg57DiIOSw4gDnwOcw5LDnwOIQ5PDn0OIQ59DkwOdw5MDn0Ofg5ODk0OTg5+DlAOIA5RDnwOIg57DlIOUg5/DiUOUw5UDk8O9A2ADiMOVQ7zDVgO9A0mDoAOgA4mDlsO+Q1XDoEOgQ7PDfkNzw2BDoIOzw2CDlwO0A38DYMOoA3QDYMOgw79DaANJw5aDoQOWw5eDoUOJw6EDigOhA6GDigOKA6GDmAOYQ4rDocOKQ6IDioOLQ7SDYkOBQ6KDtMN1A2JDtIN1Q3TDYoOiQ7UDYsOig4uDtUN1A0GDosOMw4JDowOjQ4IDjQOCA6NDjUOjA4JDtgNjg6MDtgN2A1nDo4OZw4KDo8OCw6QDjcONw6QDjgO2w1qDmkODg5qDtsNkQ5qDrUNsw1rDjkOtQ06DpEODw47DpIOPA49DpMOkg5sDg8OPQ6UDpMOlQ4+DmwOPQ4/DpQO4A2WDj8Olg7gDRIOEg65DW4ObQ6XDkAOmA5BDhMObw6YDhMOcw6ZDnAOdA5wDpkOdQ50DpoOcQ51DpsOmw51DpoOcQ6bDnYOdw6cDngOeQ54DpwOeg55Dp0Ocg56Dp4Ong56Dp0Ocg6eDk0OfA6fDnMOnw6ZDnMOmw6gDnYOdg6gDnsOfQ6hDncOoQ6cDncOTQ6eDn4Oog57DqAOUg57DqIOUQ6jDnwOUg6iDqQOpA5/DlIOTw5UDqUOfQ5PDqUOUA5+DqYOUQ4jDqcOUQ6nDqMOfw6kDqgOJA6mDqkOJA5QDqYOIw6ADqcOJQ5/DqgOqQ5WDiQOJQ6oDqoOVw4lDqoOWQ6rDlgOqw5VDlgOrA5WDqkOVg6sDloOgA5bDq0OVw6qDoEO/A1cDq4O/A2uDoMO+w1dDq8Orw5ZDvsNWg6sDoQOWw6FDq0OhQ5eDrAOhA6xDoYOsA5eDrIOXg5fDrIOXw5hDrMOsw5hDrQOYA61DikOtQ62DikOYQ6HDrQOiA4pDrYOBg4vDosOLg63DjAOuA5kDgcOBw4zDrgOZQ65DjQONA65Do0ONg66DgsOCw66DpAOCg4MDo8Ojw4MDrsOuw4MDmgOvA4NDjgOvQ5rDg0OOQ5rDr4OOQ6+DjsOPA6/DjoOPA6TDr8OlQ5sDpIOPw7ADpQOwA4/DpYObQ7BDpcObQ4+DsEOwQ4+DpUOEg7CDpYOwg4SDm4Obg5BDsMObw7EDpgOxA5vDkAOlw7EDkAOmQ7FDnQOdA7GDpoOxQ7GDnQOxg6bDpoOnA7HDnkOeQ7HDp0Oxw7IDp0OyA6eDp0OmQ6fDsUOmw7GDskOyg6bDskOoA6bDsoOoQ7LDpwOxw6cDssOzA6eDsgOng7MDn4OfA6jDs0OfA7NDp8Ofg7MDs4Ofg7ODqYOVA5VDs8OVA7PDqUOVQ6rDs8OgA6tDqcOgQ6qDtAOqw5ZDtEO0g6sDqkOgQ7QDoIOgg7QDtMOXA6CDtQOgg7TDtQOXA7UDq4Ogw6uDtUO/Q2DDtYOgw7VDtYO/Q3WDl0OWQ6vDtEOrA7SDoQOrQ6FDtcO2A6EDtIOhQ6wDtcOhA7YDrEO2A7ZDrEOsg5fDtoOhg7bDmAOtQ5gDtsOKw5iDtwO0Q3dDmMO3Q7RDS0Oiw4vDt4Otw7fDjAOMA7fDjEOLw4yDt4O3g4yDuAOMQ7fDmUOMg5kDuAOuA4zDuEO4Q4zDuIOjA7iDjMO4w41Do0O5A6MDo4ONQ7jDmYOZg66DjYOOA6QDuUOOA7lDrwOaQ7mDmgOag7mDmkODQ68Dr0O5w5qDpEOvg5rDr0OOg7oDpEOOg6/DugOkw7pDr8Okw7qDukOkg7rDpUOlA7qDpMOlA7ADuoOwg5uDsMO7A6YDsQO7A7DDkEOmA7sDkEOxQ7JDsYOyw7IDscOnw7NDu0OxQ6fDu0O7g7FDu0OyQ7FDu4OoA7KDu8O7w6iDqAOfQ7wDqEOoQ7wDvEOoQ7xDssO8g7LDvEOyA7LDvIOzA7IDvMO9A7MDvMOzA70DvUOzA71Ds4O9g6iDu8OpA6iDvYOfQ6lDvcOfQ73DvAOow6nDvgO+A7NDqMOqA72DvkOqA6kDvYOpQ7PDvoOpQ76DvcOpg7ODvsOpg77DqkOqA75DqoOpw6tDvwO/A74DqcOqg75Dv0O/Q7QDqoOzw6rDtEO0g6pDvsO1Q6uDv4Org7UDv4O1g7VDv8Orw5dDgAPXQ7WDgAP0Q6vDgEPrw4ADwEPrQ7XDgIPrQ4CD/wO2A7SDgMP1w6wDgQPBA8CD9cO2Q7YDgMPsA6yDgQPBA+yDgUPBg+xDtkOBg+GDrEOsg7aDgUPhg4GD9sOXw6zDtoO2g6zDgcPtg61DtsOtA4HD7MOtA6HDggPhw4rDggPCQ8EDioOLA4KDwUOBQ4KDwsP3w4MD2UO4A5kDrgOZQ4MD7kOjA7kDg0PZg4OD7oOZw6PDg8PDg8QD7oOug4QDxEPkA66DhEPuw4PD48ODw+7DhIPEg+7DmgOkA4RD+UOEw8SD2gO5g4TD2gO5g5qDucOOw6+DpIO6w7BDpUOlg4UD8AOFQ+XDhYPFg+XDsEOFA+WDsIOFA/CDhcPww4XD8IOww4YDxcP7A4ZD8MOww4ZDxgPxA4VD+wOlw4VD8QO7g4aD8kO8g7zDsgOyg7JDhoPGw/KDhoP7w7KDhsPzQ74DhwPzQ4cD+0OHQ/2Du8O9g4dDx4P9g4eD/kOzg71Dh8Pzg4fD/sO+A78DiAPHA/4DiAP+Q4eD/0OIQ/PDtEO+g7PDiEPIg/7Dh8P+w4iD9IO/Q4jD9AO0A4jDyQP0w7QDiUP0A4kDyUP1A7TDiUP1A4lD/4OIQ/RDgEPAg8gD/wOAw/SDiIPAg8EDyYPJw/ZDgMPJg8EDygPJw8pD9kOBA8FDygPBg/ZDikPBQ/aDioPKw/bDgYP2g4HDyoPKw8sD9sOLA+2DtsOiA62DgkPiA4JDyoOCA8rDtwOLQ8EDgkPBA4tDywOYg5jDi4PLQ6JDt0OBQ4LD4oO3Q6JDi8PiQ6LDjAPMA8vD4kOLg6KDjEPtw4yD98OuQ4zD40OjQ4zDzQPjA4ND+IOjQ40D+MOZg7jDjUP5A6ODjYPZg41Dw4Pjg5nDjYPDw82D2cOvQ68DjcPkQ7oDucOvg44D5IOkg44D+sO6w44DzkP6g46D+kOwA46D+oOFg/BDjsPGQ/sDjwPFQ88D+wO7Q4cDz0PPg/uDj0PPQ/uDu0OGg/uDj4PPw8aDz4PGw8aDz8PGw8dD+8O8A5AD/EO8g7xDkAPQQ/yDkAP8w7yDkEPQg/zDkEP8w5CD/QO9A5CD/UOHA9DDz0PHg8dD0QP9w76DkUP9w5FD/AOQA/wDkUPQg9GD/UO9Q5GDx8PIA9HDxwPRw9DDxwPHg9ED0gP/Q4eD0gPRQ/6DiEPRg9JDx8PHw9JDyIP/Q5ID0oP/Q5KDyMPJQ8kD0sP/g4lD0wP/g5MD00P1Q7+Dk0P1Q5ND/8O1g7/Dk4P1g5ODwAPAQ8AD08PIQ8BD1APUA8BD08PUQ8iD0kPIA8CD1IPUw8iD1EPIg9TDwMPAg8mD1IPUw8nDwMPJg9UD1IPKA9UDyYPKQ8nD1MPVQ8GDykPKw8GD1UPLA9WD7YOCA9XD7QOCQ+2DlYPYg4uD9wOLQ8KDywOYw7dDi4PCw8xD4oOLg4xDzIPLg4yD7cOiw7eDjAPWA+4DuEODA8zD7kOWQ9aDw8PEg9ZDw8P5Q4RD1sP5Q5bD7wOvA5bDzcPXA8TD+YO5g7nDlwPNw9dD70OXQ++Dr0OXg/oDr8OOw/BDusOOw/rDjkPOg/ADl8PFA9fD8AOFA9gD18PFA8XD2APGA8ZDzwPPw8+D2EPGw8/D2IPYg8/D2EPQQ9AD2MPYw9AD2QPQg9BD2MPQw9lDz4PQw8+Dz0PYQ8+D2UPHQ8bD2IPRA8dD2IPIQ9mD0UPQA9FD2YPZA9AD2YPZw9CD2MPZw9GD0IPRw9oD0MPIw9KD2kPJA8jD2oPIw9pD2oPSw8kD2oPJQ9LD0wPZg8hD1APRg9rD0kPRw8gD2wPbA9oD0cPaw9RD0kPIA9SD2wPVA9sD1IPbQ8pD1MPKA8FD24PVQ8pD20PBQ8qD24Pbw8rD1UPBw9wDyoPcA9uDyoPbw8sDysPBw+0DnAPcA+0DlcPcQ8tDwkPLg/dDnIPMA/eDnMPMg90D98OdA91D98O3g7gDnMPcw/gDnYPDA/fDnUPdg/gDrgODQ/kDncP5A42D3cPNQ94Dw4PNg8PD1oPDg94DxAPeA95DxAPWQ8SDxMPXA/nDnoPew96D+cOvg5dD3wP6A57D+cO6A5eD3sPvg58DzgPvw59D14Pvw7pDn0PYQ9lD34PYg9hD34Pfw9iD34PRA9iD38PgA9ED38PRA+AD0gPSg9ID4EPSA+AD4EPaQ9KD4EPaQ+BD4IPag9pD4IPAA9OD4MPTw8AD4QPAA+DD4QPUA9PD4UPTw+ED4UPZg9QD4UPhg9mD4UPZA9mD4YPhw9kD4YPYw9kD4cPiA9jD4cPZw9jD4gPaA+JD0MPiQ9lD0MPZw+KD0YPRg+KD2sPaA9sD4sPiw+JD2gPaw+KD4wPUQ9rD4wPbA9UD40PjQ+LD2wPbQ9RD4wPUQ9tD1MPVA8oD44PVA+OD40PKA9uD44PbQ+PD5APkA9VD20PkQ+OD24PkA9vD1UPkQ9uD3APbw+SDywPkg9WDywPCA/cDpMPlA9xDwkP3A4uD5MPcQ+VDy0Plg8uD3IP3Q4vD5cPdQ+YDwwPdg+4DlgPDA+YDzMPEQ95D5kPeQ8RDxAPEQ+ZD1sPWw+ZD5oPWw+aD5sPEw+cD1kPmw83D1sPEw9cD5wPnQ9dDzcPfA9dD50POQ84D54POw+fD6APOw85D58PYA+hD18Pog8VD6APFg+gDxUPoA8WDzsPYA8XD6EPoQ8XD6MPGA+jDxcPPA+kDxgPGA+kD6MPPA+iD6QPog88DxUPag+lD0sPSw+lD0wPTQ+mD/8Opg9OD/8Ofw+nD4APpw+oD4APqA+BD4APgQ+oD6kPgg+BD6kPqg+FD4QPqg+GD4UPZQ+rD34Pfw9+D6sPpw9/D6sPhw+GD6oPrA+HD6oPhw+sD4gPiA+sD60PrQ9nD4gPiQ+uD2UPrg+rD2UPZw+tD4oPiQ+LD64Prw+KD60PjA+KD68Piw+ND7APrg+LD7APrw9tD4wPjg+wD40PbQ+vD48PsQ+wD44PkA+PD7IPsQ+OD5EPsw+RD3APsw9wD7QPcA+1D7QPVw+1D3APVg+SD5QPVw8ID7UPtQ8ID7YPVg+UDwkPCA+TD7YPkw8uD5YPlQ8KDy0P3Q6XD3IP4Q7iDlgPWA/iDrcPtw/iDrgPMw+5DzQPuQ+6DzQPuA/iDg0PNA+6D+MOWQ+7D1oPNw+bD7wPNw+8D50PvQ97D14Pvg84D3wPXg99D70Pvg+eDzgP6Q6/D30P6Q46D78Pgg+lD2oPTA+lD8APTQ9MD8APTQ/AD8EPTQ/BD6YPTg+mD8IPqA/DD6kPTg/CD4MPhA+DD8QPxA+qD4QPxQ+qD8QPqw/GD6cPxg/HD6cPqA+nD8MPpw/HD8MPrA+qD8gPqg/FD8gPrg/JD6sPxg+rD8kPrA/ID8oPrQ+sD8oPyw/JD64PrQ/KD8wPrw+tD8wPrg+wD8sPrw/MD80Pyw+wD84Pjw+vD80Pzg+wD7EPjw/ND7IPsw+xD5EPkA+yD88PkA/PD28Pzw+SD28Pkw+WD9APCw8KD9EP0Q8xDwsPLw8wD9IPMQ/TDzIPmA+5DzMPug/UD+MOuA8ND3cPNQ/jDtQPeA81D9QPeQ94D9UPeQ/WD5kPuw9ZD5wP1w+/DzoPOQ+eD58Pgg+pD9gPgg/YD6UPxg/ZD8cPxw/ZD8MP2Q/GD8kPyg/ID9oPyA/FD9oPyw/bD8kP2Q/JD9sPzA/KD9wPyg/aD9wPyw/OD9sP3A/ND8wPsw+0D90P3g+VD98PlQ/eDwoP3g/RDwoPcg+XD+APlw8vD+EP0Q/TDzEPLw/SD+EP0g8wD+IP0w90DzIPMA9zD+IPdA/jD3UP4w/kD3UPcw92D+IPdQ/kD5gPdg9YD+UP5g+4D3cPNg/mD3cPeA/nD9UP5w94D9QP5g82D+gPWg/oDzYP6Q/oD1oPnA/qD7sPmw+aD7wP6w/qD5wPXA/rD5wP7A/rD1wPnQ+8D+0Peg/sD1wPew/sD3oPfQ+/D70P1w86D18PqQ/uD9gPqQ/DD+4Pwg/vD4MPgw/vD8QP2Q/wD8MPxQ/ED/EP2Q/bD/APxQ/xD9oP2w/OD/IP8w/ND9wP9A/OD7EPsg/ND/MP9A+xD7MPsg/zD88P9A+zD90P9Q+SD88Pkg/1D5QPtg+TD/YPlA/3D3EP9w/4D3EPkw/QD/YPcQ/4D5UP+A/fD5UPlg9yD/kP4A/5D3IPlw/hD+AP0w/jD3QP4g92D+UP+g+5D5gP+g+6D7kP1Q/WD3kPWg+7D+kP+w+ZD9YPmQ/7D5oP7Q98D50PXw/8D9cPoQ/9D18PXw/9D/wPoA/+D/8Pnw/+D6APow8AEKEPoQ8AEP0PpA8BEKMPow8BEAAQog8CEKQPpA8CEAEQ/w8CEKAPAhCiD6APwA8DEMEPBBClD9gPwA+lDwQQBRDuD8MP2w8GEPAP2w/yDwYQ3A/aDwcQzg8IEPIP3A8JEPMPCBDOD/QP3Q+0D7UPChDdD7UPlA/1DwsQtQ+2DwoQlA8LEPcPDBDQD5YPDBCWD/kP3g8NENEP4A/hDw4QDRAPENEPDhDhDxAQ0Q8PENMPDxARENMP0g8QEOEP0g/iDxIQEhDiDxMQ4w8UEOQPExDiD+UP5A/6D5gP5Q9YDxUQFRBYD7cPFhC3D7gPug8XENQP5g8WELgP6Q+7DxgQ6g8YELsPGRAYEOoPGhC8D5oPGRDqD+sPGxDsD3sPHBB8D+0PvQ8bEHsPHBC+D3wPvQ+/Dx0Qng++Dx4Q/g+fDx4QHhCfD54P2A8fEAQQpg8gECEQpg8hEMIPxA/vDyIQBRDDD/APxA8iEPEP2g/xDwcQ3A8HEAkQ8w8JECMQJBAIEPQP8w8jECUQzw/zDyUQJhD0D90PJRD1D88Ptg/2DwoQ9w8nEPgP0A8MEPYPERDjD9MP0g8SEBAQFBDjDxEQFBAoEOQPExDlDykQKBD6D+QP5Q8VECkQFRC3DyoQ+g8rELoPKxAXELoPtw8WECoQ1A8XECwQLRAWEOYP1A8sEOcP5g/oDy0QvA8aEC4QvA8uEC8QLxDtD7wPAhD/DzAQwA8EEAMQpg/BDzEQwQ8DEDEQ7g8fENgPwg8hEDIQwg8yEO8PMxAFEPAP8Q8iEDQQ3Q8KECYQJxD3DwsQ3w8NEN4PKBA1EPoPKRAVEDYQ+g81ECsQNhAVECoQNxAtEOgPNxDoD+kP1Q84ENYP1g84EDkQORD7D9YPmg85EBoQORCaD/sPGRDrDzoQ6w87EDoQ6w/sDzsQvQ8dEBsQvg8cEDwQPRAdEL8PPBAeEL4P1w89EL8P1w/8Dz0Qpg8xECAQBRA+EO4P8A8/EDMQBhA/EPAP8Q80EEAQ8Q9AEAcQQRAGEPIPQRDyDwgQ9A8mECQQNRBCECsQQxA2ECoQKxBCEBcQQhBEEBcQQxAqEBYQRBAsEBcQRRAsEEQQFhAtEEYQRhAtEEcQLBBFEOcPRRBIEOcPLRA3EEcQ5w9IENUPOBDVD0gQNxDpD0kQSRDpDxgQShAYEBkQ7Q9LEBwQTBD+D00Q/A/9D04Q/Q8AEE4QABABEE8QTBAwEP8P/g9MEP8P7g9QEB8QMhAhEFEQBRBSED4QIhDvDzIQBhBTED8QQBBUEAcQBhBBEFMQCBBVEEEQVhAJEFcQCRBWECMQ9g8MEFgQJxBZEPgPWRBaEPgPDBBbEFgQDBD5D1sQ+A9aEN8PWxD5D1wQXRANEN8P+Q/gD1wQXBDgD14QXRBfEA0Q4A8OEF4QDRBfEA8QXxBgEA8QEBBhEA4QYBAREA8QYBBiEBEQYRAQEGMQQxAWEEYQRhBHEGQQZRA5EDgQGBBKEEkQORBlEGYQZhAaEDkQ7A9nEDsQ7A8bEGcQHRBoEBsQHhBpEE0QHhA8EGkQTRD+Dx4QABBPEE4QAhAwEAEQBRAzEFIQCRAHEFcQBxBUEFcQJBBqEFUQVRAIECQQaxAjEFYQJhBqECQQJRAjEGsQJhBsEGoQJhBtEGwQ9Q8lEG4QChBtECYQbhALEPUPChBvEG0QbhBwEAsQChBxEG8QChD2D3EQCxBwECcQcBBZECcQ9g9YEHEQWhBdEN8PDhBhEF4QYhByEBEQYxAQEHMQEBASEHMQERByEBQQchB0EBQQEhATEHMQcxATEHUQdBB2EBQQFBB2ECgQExApEHUQdhB3ECgQNRAoEHcQQxBGEHgQeRBFEEQQRhBkEHgQeRB6EEUQZBBHEHsQRRB6EEgQSBB6EHwQfRB7EDcQexBHEDcQSBB8EDgQfhB9EEkQfRA3EEkQfBBlEDgQSRBKEH4QGRB/EEoQOhB/EBkQZhAuEBoQ7Q8vEIAQgBBLEO0PPRD8D4EQ/A9OEIEQARCCEE8QTxCCEIMQghABEDAQ7g8+EFAQBBAfEIQQhBCFEAQQAxAEEIUQhRAxEAMQIRAgEFEQMxCGEIcQMxCHEFIQPxCIEIYQMxA/EIYQPxBTEIgQaxBuECUQdRApEIkQiRApEDYQNRB3EIoQNRCKEEIQixBlEHwQZhBlEIsQfhBKEH8QZhCMEC4QOxB/EDoQHRCNEGgQPRCNEB0QTxCDEE4QThCDEI4QghAwEI8QMBBMEI8QMhBREJAQPhBSEJEQMhCSECIQNBAiEJMQNBCTEEAQVxBUEJQQWRCVEFoQNhBDEJYQihCXEEIQQxCYEJYQRBBCEJkQmRBCEJcQQxB4EJgQRBCZEHkQfRCaEHsQmhB9EJsQnBCdEHwQfBCdEIsQfRCeEJsQfhCeEH0QnxBmEIsQfhB/EKAQZhCfEIwQaBBnEBsQPBAcEEsQgRBOEI4QPhCREFAQHxBQEKEQoRCEEB8QMRCiECAQIBCiEFEQMhCQEJIQoxBXEJQQVxCjEFYQVhCkEGsQbhClEHAQcBClEFkQlRBdEFoQXRCmEF8QXhCnEKgQqRBgEF8QXhBhEKcQYBCpEGIQlhCJEDYQmBB4EKoQmRCrEHkQeBBkEKoQeRCrEHoQZBB7EJoQfBB6EJwQixCdEKwQfhCtEJ4QrBCfEIsQoBCtEH4QfxCuEKAQOxCuEH8QrxAuEIwQZxCuEDsQLxCvEIAQrxAvEC4QPRCBELAQMRCFELEQMRCxEKIQUhCHEJEQIhCSEJMQVBBAELIQVBCyEJQQQRCzEFMQsxBBEFUQtBCzEFUQtBBVEGoQtRBuEGsQXBBeEKgQqRC2EGIQYRBjEKcQYxBzELcQchB2EHQQqhBkELgQqxC5EHoQZBCaELgQehC5EJwQuhCfEKwQnxC6ELsQuxCMEJ8QjBC7ELwQvBCvEIwQvRCuEGcQZxC+EL0QZxBoEL4QPBC/EMAQvxA8EEsQPRDBEI0QPRCwEMEQaRDAEE0QwBBpEDwQsBCBEMIQgRCOEMIQwxBMEE0QUBCREMQQURCiEJAQkhDFEJMQhhDGEIcQQBCTELIQaxCkELUQbBBtEMcQbRBvEMcQyBBZEKUQWRDIEJUQWxBcEMkQXBCoEMkQpxBjELcQYhC2EHIQcxB1EMoQuRDLEJwQmhCbEMwQzBCbEJ4QrRDNEJ4QzhDNEK0QoBDOEK0QzxDOEKAQzxCgEK4Q0BCAEK8QgBDQEEsQaBDREL4QaBCNENEQTRDAEMMQjhCDEMIQghDSEIMQghDTENIQghCPENMQTBDUEI8Q1BBMEMMQhRCEENUQhRDVELEQkhCQENYQkRCHENcQhhCIEMYQiBDYEMYQ2RCIEFMQ2RDYEIgQ2RBTELMQlBDaEKMQVhCjEKQQxxBqEGwQXRCVENsQphCpEF8QthDcEHIQchDdEHYQuBCaEN4Q3xCcEMsQ3hCaEMwQnBDfEJ0QnRDfEOAQzBCeEM0QnRDgEKwQuxC6EOEQuxDhEOIQ4xDPEK4QvBC7EOIQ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pBFfEZQRhRGVEcURhhHGEaYRxxGGEXIRhxHIEUURRRHIEbQRdBG0EXURtRFhEXYRthG5EUwRdxHJEbgRdxGIEckRyRGIEcoRiBG6EcoReBFkEboRyxGaEXoRixHMEaoRvhFnEZwRjBHNEY0RzRGrEY0RjhHOEWgRVBGsEc8RjhGdEc4RzxGPEVQRwBGQEdARaxHQEZARnxHREWsRkhHSEaARkhGREdMRahHUEZER1BFqEcER1RGTEW4RsBHVEW4RcRHWEbERWxHXEXER1xHWEXERWxGyEdcRlBGjEdgRlBHYEaQRShGlEdkRShHZEbMRhxGzEdoRhxHaEcgRcxHHEXIRxxFzEbURdhG3EbURlhG5EdsRqBHcEZcReRG8EbsRmBGZEd0RmRGKEd4RihGbEd8RfhHgEZsRfhG+EeARURHhEb8RaBHhEVER4hGsEasRaBHOEeERjxHPEeMR4xGeEY8RaxHREdARnxHkEdER5RGgEdIRkhHTEdIR5BGfEYAR5RHkEYARoBHlEYARoRGuEeYRoRHmEYERgRHnEcIRghHCEegRghHoEcMRWRFYEekRWBHDEekRWRHpEaIRsBGxEeoRgxHEEesRgxHrEYQRoxHsEdgRxRGyEYURpBHtEaURxhGGEccRthF1EbQRuBHJEe4RlhHvEYkRiRHwEacRuhFkEfERpxHyEagRZBG7EfERlxHcEXoRvBGYEd0RmhHLEb0RqRHMEYsR8xGMEaoRqxHNEeIRrBHiEfQR9BHPEawRnRH1Ec4RnRGtEfURnhHjEcERkRHUEdMRrhH2EeYRgRHmEecRkxHVEa8R9xGuEa8R+BGjEYQRpBHYEfkRpBH5Ee0R+hHFEZURlRGmEfoRtRG3EfsR7xGWEdsR7xHwEYkR8hH8EagRqBH8EdwR3BHLEXoR3RGZEf0RmRHeEf0R3hGKEd8RqRH+EcwR/xGqEcwR4BEAEpsRqhH/EfMRARLgEb4RjBHzEQISvhEDEgESnBEDEr4RAhLNEYwRnBG/EQMSwBHQEQQSwREFEtQRwREGEgUS0BHREQcSrxHVEfcR9hGuEfcRsBHqEdURsRHWEeoRxBGiEQgSxBEIEusRhBHrEfgR7RHZEaURphHGEfoRxhHHEQkSyBEKErQRtBEKErYRCxK5EbYRvREMEqkRqREMEv4RmxEAEt8RDRL/EcwRzhEOEuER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NxQ1FGUUNxRlFGoUZhRrFCkUaxQvFCkUKhQuFGkUMxRsFGgULxRrFDAULhQxFGkUMxQyFGwUaxT8EzAU/BNrFG0UMRQ0FG4UahQ+FDcUPhQ2FDcU/BNtFP0TbRQ4FP0TfhP+E/8T/hM5FP8TYBP/E28UlBNgE28UlBNvFDoUPBQ7FHAUbhQ8FHAUNBQ8FG4UMhQ9FGwUPxRxFGwUbBQ9FD8UBBQ+FAUUBRQ+FHIUBRRyFAcUcxQ/FAgUBxRyFEAUdBRzFAgUCBRCFHQUdRRCFEQURBR2FHUURBRHFHYURRR3FEYUdhRHFHgURxTcE3gURhR3FNsTdxQOFNsTeBTcE0gUSxR5FLwTuxN6FBAUvBN5FBEUuxO9E3oUERR7FN8TvRMSFHoUexQTFN8TFBR8FOETfRRMFBUUfRQVFL4TfBR+FOET4RN+FBYUTRR9FL4TFxQWFH8UFhR+FH8UFxRQFBgUFxR/FFAUURSAFE8UgRSAFFEUURQZFIEUGRSCFIEUVBSCFBkUUxSDFFUUWBSEFFYU6RMbFFgUVxQcFBoUWxSFFIYUWhRbFIYUXBRaFIcUXBSHFGEUYRSHFIgUiBSJFGEUihSLFGMUXhRjFIwUjBRjFIsUXRReFIwUYxRkFIoUjRRfFF0UjRSOFF8UhRRgFI8UWxRgFIUUYRSJFGIUYhSJFJAUZxSKFGQUjxRgFJEUXxSOFGUUkhRlFI4UkxSRFGgUYBRoFJEUYhSQFGYUZxRpFJQUZRSSFGoUahSSFJUUaxRmFJYUlxSUFGkUaBSYFJMUaBRsFJgUaxSWFJkUaRQxFJcUmBRsFHEUaxSZFG0UmRSaFG0UMRRuFJcUlRSbFD4UahSVFD4UOBRtFJoUORQ4FJwUnBT/EzkUbxSdFDoUOxQ6FHAUOhSdFHAUPhSbFHIUchSbFJ4UcxSfFHEUPxRzFHEUdBSfFHMUnhRAFHIUQRRAFKAUQhR1FHQUQRSgFEMUoBShFEMUohR1FHYUQxShFEUURRShFKMURRSjFHcUoxSkFHcUpRSiFHgUeBSiFHYUpRR4FEgUdxSkFA4UpBSmFA4UphRJFA4USBQPFKcUphSoFEkUpxQPFKkUDxTdE6kUSRSoFEoUqBSqFEoU3RO6E6kUqRS6E6sUShSqFEsUuhPeE6sUqxTeExAUEBR6FKwUeRR7FBEUehQSFK0UrRQSFEwUExSuFBQUFBSuFHwUrxStFEwUrxRMFH0UTRSwFH0UsRSwFE0UTRROFLEUThSyFLEUThRPFLIUsxRSFFAUTxSAFLIUUhSzFFMUVBS0FIIUtRS0FFQUtRRUFFYUVRS2FFcUgxS2FFUUVhSEFLUUtxRZFBwUVxS3FBwUuBRYFBsUGxS5FLgUWRS5FBsUuhS7FIYUWhSGFLsUvBRaFLsUhxRaFLwUvRSIFIcUvRS+FIgUvxTAFIsUwRSLFMAUjBSLFMEUwhSMFMEUXRSMFMIUwxRdFMIUXRTDFI0UwxTEFI0UhhSFFLoUvhSJFIgUihTFFL8UixSKFL8UxhSNFMQUhRSPFMcUiRS+FMgUjhSNFMYUjxSRFMcUiRTIFJAUxRRnFMkUxRSKFGcUkhSOFMoUyxSRFJMUZhSQFMwUyRRnFJQUlRSSFM0UkxSYFMsUZhTMFJYUlhTMFM4UzxSUFJcUlhTOFJkUmBRxFNAUbhTRFM8UlxRuFM8UzRSeFJsUlRTNFJsUnBQ4FNIUOBSaFNIUcBSdFNEUnRTTFNEU0RRuFHAU/xOcFNQUbxT/E9QUbxTUFNUUbxTVFJ0U1hTQFJ8U0BRxFJ8UnxR0FNYUQBSeFNcU1xSgFEAU1hR0FHUUdRSiFNgUSBSnFKUUExTZFK4UrxR9FNoUfBTbFH4U3BTaFH0UfhTbFN0UsBTcFH0UfhTeFH8UfhTdFN4UUBR/FN8U3xR/FN4U3xSzFFAUgRTgFIAU4RSDFOIU4hSDFFMUsxTiFFMUghS0FIEUgRS0FOMUgxThFLYUhBTkFLUUVxTlFLcUVxTmFOUUthTmFFcUuBSEFFgUWRTnFLkUtxTnFFkUuhToFLsU6BTpFLwU6BS8FLsUhxS8FOkU6hSHFOkUvRSHFOoUvRTqFOsU7BTBFMAU7RTBFOwUwhTBFO0U7hTCFO0U7hTvFMIUwhTvFMMU7xTEFMMU6xS+FL0UvhTrFPAU8RSFFMcUuhSFFPEUvhTwFMgUvxTFFPIUxBTzFMYUxhTzFPQUxhT0FI4U9BT1FI4U9hT3FJEU9xTHFJEUyBT4FJAU9RTKFI4U9RT5FMoUkRTLFPYUkBT4FMwU+hTJFJQU+RT7FJIU+RSSFMoUkhT7FM0UmBT8FMsU/RTOFMwUzxT6FJQU/BSYFP4UmBTQFP4UmRTOFP8UmRQAFZoUmRT/FAAV0RQBFc8UzRQCFZ4UAhXXFJ4UABUDFZoUmhQDFdIUnRQEFdMUnRTVFAQV1RQFFQQV0BTWFP4U1hR1FAYV1xQHFaAUoBQHFaEUBxUIFaEUBhV1FNgUoRQIFaMUohQJFdgUohSlFAkVoxQKFaQUCRWlFAsVpxQLFaUUpBQKFaYUCxWnFAwVChUNFaYUpxSpFAwVphQNFagUDRUOFagUqBQOFaoUqhQPFUsUqxQQFBAVSxQPFXkUEBSsFBAVeRQRFXsUEhUTFXoUehStFBIVexTZFBMUEhWtFBQVFRUUFa0UFRWtFK8UfBSuFBYVFhXbFHwUgBTgFLIUgRQXFeAU4xQXFYEUtRQYFbQUtBQYFRkVGBW1FOQUthQaFeYU4RQaFbYUuRQbFbgUuRTnFBsV5RTnFLcU6hQcFesUHBUdFesU8RQeFboUHhXoFLoU6xQdFfAUHxXsFMAU7xQgFcQUxBQgFfMUHxW/FPIUwBS/FB8V8RTHFPcU8BQhFcgU8hTFFCIVyBQhFfgUIhXFFCMV9hQkFfcUIxXFFMkU+BQlFcwUyRT6FCMV9hTLFCYVJRX9FMwU/BQmFcsU+xQCFc0U/RT/FM4U+hTPFAEVJxX8FP4U/xQoFQAV0RQpFQEV1xQCFSoV0xQEFSkVKRXRFNMUnBTSFCsV0hQDFSsVnBQrFdQU1RTUFAUV1BQsFQUV/hTWFCcVJxXWFAYVKhUHFdcUBhXYFC0V2BQJFS4VCBUvFaMUoxQvFQoVCxUMFTAVMRUMFakUqRSrFDEVqhQOFTIVDxWqFDIVqxQQFTEVrBR6FBMVERUzFXsUexQzFdkU2RQ0Fa4UrhQ0FRYVNRWyFOAU3xQ2FbMUsxQ3FeIUNhU3FbMU4xS0FBkVOBUaFeEU4hQ4FeEU5BQ5FRgVuBQbFYQU5RQ6FecU5RQ7FToV5hQ7FeUUGhU7FeYUPBU9FekU6RQ9FeoUPRUcFeoUPhU/Fe0U7RRAFe4UPxVAFe0UHhVBFegUPBXoFEEV6RToFDwVHxVCFewUQhU+FewU7RTsFD4VQBXvFO4UQBVDFe8U7xRDFSAV8RREFUUVRRUeFfEUHRVGFfAU8BRGFUcVSBVJFR8VIBVKFfMUSxXzFEoV8RRMFUQV8BRHFSEVSBXyFCIVHxXyFEgV9BTzFEsVTRX0FEsV9xQkFUwVTBXxFPcU9RT0FE0VThX1FE0VTxX4FCEVTxVQFfgUURUiFSMV9hRSFSQV+BRQFSUVUxVRFSMV9RROFfkUThVUFfkUUxUjFfoUJRVVFf0U+hRWFVMV+RRUFfsU+xRUFVcV+hQBFVYVJhX8FFgV+xRXFQIVVxVZFQIV/RRVFf8UWhVWFQEV/BQnFVgVWxUoFf8UKRVaFQEVAhVZFSoVABVcFQMVABUoFVwVKRUEFV0VXBUrFQMV1BQrFSwVXRUEFV4VXhUEFQUVJxUGFS0VKhVfFQcVBxVfFQgVLRXYFC4VChVgFQ0VDRVgFQ4VEBWsFGEVeRQPFREVExVhFawUYhWvFNoU2xRjFWQV3BRlFdoU2xRkFd0UZhXcFLAUsBSxFGYVsRRnFWYVsRSyFGcVshQ1FWcV4xQZFWgV5BSEFBsVOxUaFWkV5xRqFRsVOhVqFecURRVBFR4VSRVCFR8VIRVHFWsVTxUhFWsVIhVRFWwVbBVIFSIVJBVSFUwVbRVUFW4VbhVUFU4V9hRvFVIV9hQmFW8VUBVVFSUVVBVtFVcVWBVvFSYVVRVbFf8UcBUoFVsVKRVxFVoVWBUnFXIVXBUoFXAVcRUpFV0VKxVcFXMVLBUrFXQVBRUsFXUVLBV0FXUVBRV1FV4VdhVdFV4VWRV3FSoVJxUtFXIVdxVfFSoVLhVyFS0VCBVfFS8VLhUJFXgVCRULFXgVeBULFTAVLxV5FQoVeRVgFQoVMBUMFXoVDBUxFXoVDxV7FREVMxV8FdkU2RR8FTQVfRUUFRUVfhUVFa8UFhV/FdsUZRViFdoU3BSAFWUVgBXcFGYV3xTeFIEVgRXeFN0UgRU2Fd8U4xSCFRcV4hSDFTgVNxWDFeIU5BSEFTkVGxWEFeQUGxVqFYQVOxWFFToVPBWGFT0VhhWHFT0VhxWIFT0VPhWJFT8ViRWKFT8VihVAFT8VixU8FUEViBUcFT0VQBWMFUMVjRVEFUwVaxWOFU8VbBVRFY8VTRVLFZAVbhVNFZAVkRVPFY4VURWSFY8VThVNFW4VUhWTFUwVkRVQFU8VURWUFZIVUhWVFZMVkRWWFVAVURVTFZQVUhVvFZUVUBWWFVUVlhWXFVUVUxVWFZQVVhWYFZQVmRVXFW0VWBWaFW8VlxVbFVUVmBVWFZsVVxWZFVkVWhWbFVYVmRWcFVkVWBVyFZoVWhVxFZsVKxVzFZ0VKxWdFXQVWRWcFXcVdxUvFV8VDhWeFTIVMhWfFQ8VDxWfFXsVYRUTFaAVNBWhFRYVFhWhFX8VYhV+Fa8U2xR/FWMV4BSiFTUVFxWiFeAU4xRoFYIVGRWjFWgVGBWjFRkVGBU5FaMVhBWkFTkVOxWlFYUVaRWlFTsVGhWmFWkVOBWmFRoVgxWmFTgVPBWLFYYVPhWnFYkVQBWKFYwVRRWoFUEVqRVBFagVixVBFakViBUdFRwVRhUdFaoVSRWrFUIVqxWnFUIVPhVCFacVQxWsFSAVShUgFawVqhVHFUYVjRVMFa0VkBWuFW4VTBWTFa0VjhWvFZEVkRWvFZYVkhWUFbAVbhWxFW0VsRWyFW0VlBWYFbAVmRVtFbIVbxWaFbMVtBVbFZcVsxWaFbUVWxW0FXAVtBW2FXAVthVcFXAVcxVcFbYVXRV2FXEVchW1FZoVXhV1FXYVnBW3FXcVtRVyFbgVtxW5FXcVLhW4FXIVdxW5FS8VuRV5FS8VuBUuFXgVeBUwFXoVeRWeFWAVYBWeFQ4VEBW6FTEVERV7FTMVExUSFaAVuxUSFRQVFBV9FbsVoRU0FbwVfhV9FRUV3RS9FYEV3RRkFb0VZxU1Fb4VNRWiFb4VFxWCFaIVoxW/FWgVORXAFaMVpBXAFTkVOhXBFWoVQxWMFcIVrBVDFcIViBXDFR0VwxWqFR0VSRXEFcUVxRWrFUkVShWsFcYVqBVFFUQVRxWqFccVxxVrFUcVyBVrFccVSBVsFcQVxBVJFUgVShXGFckVShXJFUsVkBVLFckVjhVrFcgVrRWTFcoVrhWxFW4VkxWVFcoVyhWVFcsVzBWWFa8VlRXNFcsVzBXOFZYVlRVvFc0VlhXOFZcVsBWYFc8VshXQFZkVbxWzFc0VzRWzFdEVzhXSFZcV0BXTFZkVtBWXFdIVmBWbFc8VmRXTFZwVzxWbFdQV0xW3FZwVcRXVFdQV1BWbFXEVdhXVFXEV0xXWFbcVtxXWFbkVuBV4FdcVeBV6FdcVehUxFdgVnhXZFTIVMRW6FdgVMhXZFZ8VEBVhFboVuhVhFdoVfBUzFdsVuxWgFRIVfBW8FTQVZxW+FWYVgRXcFTYV3RU3FTYV3BXdFTYVoxXAFd4VhBXfFaQVhRXgFToVOhXgFcEVhRXhFeAVhRWlFeEVaRXiFaUVaRWmFeIVixXjFYYVhxWGFeQVhhXjFeQVhxXkFYgV5BXlFYgVpxXmFYkV5hXnFYkVihWJFecVihXnFegVihXoFYwV6BXCFYwV5RXDFYgV5hWnFasVRBWNFekVjRXqFekVqBVEFekVjRWtFeoVkhXrFewV7BWPFZIV6xWSFbAV7RXrFbAVsRXuFbIVzRXvFcsVshXuFdAVsBXPFe0V7RXPFfAV0hXxFbQVzxXUFfAV0RWzFfIVthW0FfEV8xVzFbYVdhX0FfUV9RXVFXYVsxW1FfIVcxXzFZ0VdBWdFfYVdRV0FfQVdBX2FfQV9BV2FXUV0xX3FdYV8hW1FfgV+RX4FbUVuBX5FbUV1hX6FbkVuBXXFfkVuRX6FXkV+hWeFXkV+xXXFXoV+xV6FdgVYRWgFdoVvBV8FdsVgBX8FWUV/BWAFWYVZhX9FfwV/RVmFb4V3BWBFb0V/hWiFYIV/hWCFWgV3hXAFaQVahXBFYQVphWDFf8V/xWDFTcV3RX/FTcVvxX+FWgV3hW/FaMVABbhFaUV4hUAFqUVARaoFQIWqRWoFQEWAxarFcUV5hWrFQMWqhUEFscVyBXHFQQWBRbEFWwVyRUGFpAVBRZsFY8V7BUFFo8VkBUGFq4VjhUHFq8VBxYIFq8VrhUJFrEVCRbuFbEVrxUIFswVzBUKFs4V7xXNFQsWzhUKFtIVzRXRFQsWCxbRFQwWDRbSFQoW0BUOFtMVDBbRFfIV0hUNFvEV0xUOFvcV+BUPFvIV9xUQFtYV1hUQFvoVERb5FdcV1xX7FREWnxUSFnsVexUTFjMVMxUTFtsVFBagFbsVFRZ9FX4VFhYVFn4VFhZ+FWIVfxUXFmMVYhUYFhYWGBZiFWUVYxUZFmQVZBUaFr0VZBUZFhoWvRUaFhsWvRUbFtwVvhUcFv0VvhWiFRwWohUdFhwWohX+FR0WpBUeFt4VphUfFuIVphX/FR8WIBYhFosVixUhFuMVIRYiFuMV4xUiFiMW5BXjFSQW4xUjFiQW5BUkFiUW5BUmFuUVJRYmFuQVJxYoFuYV5xXmFSgW5xUoFikW6BXnFSoW5xUpFioW6BUqFisWKxYsFugVIBapFQEWixWpFSAW5RUmFi0W5RUtFsMVwxUtFqoVAxYnFuYVLBbCFegVwhUuFqwVwhUsFi4WLhYvFqwVqBXpFQIWrBUvFsYVMBbGFS8WBBYHFsgVxhUwFskVrRUxFuoVjhXIFQcWCRauFQYWrRXKFTEWyhXLFTEWMhbsFTMW6xUzFuwVNBbuFQkWNRbLFe8VCBY2FswVNhYKFswVMxbrFe0VNxYzFu0V0BXuFTgW7RXwFTcWNxbwFTkW0BU4Fg4WDRY6FvEVORbwFdQVDBbyFTsWOha2FfEVPBa2FToW1BXVFfUVDhY9FvcVthU8FvMV8hUPFjsW8xU+Fp0V9xU9FhAWPRY/FhAW+BX5FQ8WDxb5FUAWERZAFvkVEBZBFvoV+hVBFp4VQRZCFp4VnhVCFtkVEhYTFnsV2hWgFRQWQxa7FX0VvBVEFqEVfRUVFkMWoRVFFn8VoRVEFkUWRRYXFn8VYxUXFhkWGBZlFfwV3RXcFUYWRxbdFUYWSBbeFR4WpBXfFR4WhBXBFd8V4RVJFuAVvxVKFv4V3hVIFr8VSxYBFgIWIBYBFksWLRZMFqoVTRaqFUwWxRVOFk8WTxYDFsUVAhbpFVAWqhVNFgQWxBVRFk4WThbFFcQV6RXqFVAWURbEFQUWyRUwFgYWBRbsFVEWURbsFTIWMRbLFTUWNRbvFVIWOBbuFTQWUxYzFjcWChZUFg0WVBZVFg0WORZWFjcWVxYOFjgWCxYMFjsWDRZVFjoW1BVYFjkWORZYFlYWWBbUFfUVDhZXFj0W9BVZFvUVnRU+FvYV9BX2FVkWDxZaFjsWWhYPFlsWDxZAFlsWPxZcFhAWXRYQFlwWEBZdFkEW+xXYFV4W2BW6FV4WXha6FV8W2RVCFp8VQhZgFp8VYBYSFp8VuhXaFV8W2hUUFmEWExZiFtsV2xViFmMWZBYUFrsV2xVjFrwVuxVDFmQWYxZEFrwV/RVlFvwVZRb9FRwWRhbcFRsWHRZmFhwWwRVnFt8VaBb/Fd0VRxZoFt0V/hVmFh0W/hVKFmYW4RVpFkkWABZpFuEV4hVpFgAW4hUfFmkW/xVqFh8WaBZqFv8VaxYuFiwWLhZrFi8WAhZQFmwWTRZtFgQWbhZQFuoVBxYEFm0WbxYGFjAW6hUxFm4WbRYIFgcWMhZwFlEWbxYJFgYWMRY1FnEWMhYzFnIWMxZTFnIWcxZ0FjgW7xULFlIWUhYLFnUWdBZ2FjgWOBZ2FlcWCxY7FnUWVRY8FjoW9RV3FlgW8xU8FngWeBY+FvMV9RVZFncWdhZ5FlcWVxZ5Fj0WPRZ5Fj8WeRZ6Fj8WehZcFj8WexYRFvsV+xVeFnsWXxbaFWEWYRYUFnwWFBZkFnwWFxZFFn0WFxZ9FhkWGBZ+FhYWGBZ/Fn4WfxYYFvwVgBZ/FvwVGxYaFoEWZRaAFvwVGxaBFkYWZhaCFhwW3xWDFh4WZxaDFt8VhBZnFsEV4BWEFsEV4BWFFoQW4BVJFoUWahaGFh8WhxZKFr8VSBaHFr8VhhZpFh8WiBYoFicWSxYCFmwWUBZuFokWiRZsFlAWMBYvFooWbxYwFooWbhYxFosWCBZtFowWjRZwFjIWbxaOFgkWjhaPFgkWMRZxFosWCBaMFjYWMhZyFo0WcRY1FpAWCRaPFjQWNRZSFpAWkRYKFjYWChaRFlQWcxY4FjQWUxY3FpIWkhY3FpMWlBZVFlQWNxZWFpMWUhZ1FpUWlBaWFlUWVhaXFpMWVRaWFpgWVRaYFjwWmBaZFjwWVhZYFpcWmRZ4FjwWdRY7FpoWOxZaFpoWWxabFloWWxZAFpsWXBacFl0WnBadFl0WmxZAFp4WQBYRFp4WXRadFkEWERZ7Fp4WnRafFkEWQRafFkIWExagFmIWYxahFkQWZBZDFqIWQxajFqIWRRZEFqEWQxYVFqMWpBajFhUWpBYVFhYWGhYZFqUWGhalFoEWphZGFoEWHBaCFmUWRhanFkcWphanFkYWSBYeFqgWqBYeFqkWgxapFh4WShaqFmYWShaHFqoWSBaoFocWqxaFFkkWaRarFkkWahasFoYWIBZLFq0WIRYgFq0WrhYlFiQWJRavFiYWJRauFq8WrxawFiYWsRYoFogWKRYoFrEWKxayFiwWshZrFiwWsBYtFiYWLRawFrMWtBYDFk8WJxYDFrQWLRazFkwWaxa1Fi8WihYvFrUWjBa2FjYWNha2FpEWchZTFrcWjxa4FjQWuBZzFjQWkha3FlMWUha5FpAWuhZUFpEWUhaVFrkWuhaUFlQWuxZ0FnMWuRaVFrwWuxa9FnQWvhaWFpQWlRZ1FrwWvxZ0Fr0WdBa/FnYWvBZ1FsAWlxZYFsEWwhbAFnUWwxZ4FpkWWBZ3FsEWxBZ2Fr8WeBbDFsUWeBbFFj4WdxZZFsYWxBbHFnYWxxZ5FnYWdRaaFsIWmhZaFsgWeRbHFnoWxxbJFnoWWhbKFsgWehbJFlwWWhabFsoWXBbJFpwWXxZhFssWEhagFhMWfBZkFswWZBaiFswWoRbNFkUWfRZFFs0WFhbOFqQWzhYWFn4WGRZ9Fs8WGRbPFqUW0BbRFmYWZhbRFoIWgxbSFqkWZxaEFoMWhBaFFtMW1BZoFkcW1BZHFqcWZhaqFtAWaRbVFqsWaRaGFtUWaBasFmoW1hYkFiMW1hauFiQWJxa0FtcWiBYnFtcWSxZsFtgWrRZLFtgW2RZMFrMW2RZNFkwW2hZPFk4WTRbZFm0WbhaLFtsWjRZyFtwWcRaQFt0Wcha3FtwWthbeFpEWuBbfFnMWkRbeFroW3hbgFroW3xbhFnMWkBa5FuIWcxbhFrsWkhaTFuMW5Ba7FuEWuhblFpQW4xaTFuYWlBblFr4W5Ba9FrsWkxbnFuYWkxaXFucW5xaXFugW6RaZFpgWlxbBFugWmRbpFsMWdxbGFsEWWRbqFsYW9hU+FusW6xZZFvYVnBbsFp0WnhbtFpsW7RaeFu4W7BafFp0WnhZ7Fu4WexZeFu8WnxbwFkIWQhbwFmAWXxbvFl4W8RbvFl8WYBbyFhIW8RZfFssWYRZ8FssWoBbzFmIWYhb0FmMWYxb0FqEW9RahFvQWzRahFvYW9hahFvUWfRb3Fs8W+BaAFmUWghb4FmUWghbRFvgW+RbQFqoWqBapFvoWqxbTFoUWaBb7FqwW+xZoFtQW/Bb5FqoWhxb8FqoW+hb8FocWqBb6FocW/RbVFoYWrBb9FoYWKhb+FisW/hayFisWshb/FmsW2BZsFgAXTxbaFgEXARe0Fk8WaxYCF7UWaxb/FgIXbBaJFgAXThZRFtoWtRYCF4oWcBaNFgMXBBeOFm8WjxYFF7gWtxaSFgYXkhbjFgYXBhfjFgcX4ha5FggX5Ra6FuAWuRYJFwgXvBYJF7kW5RYKF74WvRbkFgsXDBcJF7wWDBe8Fg0Xlha+Fg4XDhe+FgoXDxe/Fr0WwBYQF7wWvBYQFw0XlhYOFxEXEReYFpYWmBYRF+kWwRYSF+gWwBbCFhMXxhYSF8EW6xbqFlkWxhbqFhQXmhYVF8IWwhYVFxMXmhbIFhUXxxYWF8kWyBbKFhcXGBecFskWyhabFhcXFxebFhkXGBcaF5wWmxbtFhkXGhfsFpwWYBbwFvIW8hYbFxIWEhYbF6AWyxZ8FhwX9BZiFvMWoxakFh0XfRbNFvYWpBbOFh0XfRb2FvcWHhd+Fn8WzxYfF6UWHhd/FoAWgRalFh8XHheAFvgWphaBFiAXIBeBFh8XpxamFiAXIRf6FqkW0hYhF6kWhBYiF4MWhBbTFiIXIxesFvsWqxYkF9MWqxbVFiQXrBYlF/0WIxclF6wWsBYmF7MWJhfZFrMWiRZuFicXJxduFtsWKBdtFtkWKBeMFm0WKBcpF4wW2xaLFioXAxeNFisXixZxFioXKhdxFt0WjBYpF7YWKRcsF7YW3BYtFysX3BYrF40WjhYuF48WLhcFF48WthYsF94WLBcvF94W3Ba3Fi0X3RaQFjAXMBeQFuIWLxfgFt4WuBYFF98W3xYxF+EWMRcyF+EWMhczF+EW4hYIFzQX4RYzF+QWCBcJFzUX4xbmFgcX5BYzFwsX5hbnFjYXCxc3F70WDxe9FjcXOBe/Fg8X6RYRFzkXwBYTFzoXEBfAFjoXwxY5FzsXwxbpFjkXEhfGFhQXvxY4FzwXPBfEFr8WwxY7F8UWxRY7Fz0XPhbFFj4XxRY9Fz4XPhY+F+sWxBY/F8cWFhfHFj8XyBYXFxUXFhdAF8kWQBcYF8kWGRftFkEXGhdCF+wW7RbuFkEX7BZCF58W7xbuFnsWQhfwFp8W7hbvFkMX8RbLFkQXoBYbF/MWfBbMFhwXRReiFqMW9RZGF/YWoxYdF0UXzhZ+FkcXzxb3FkgXRxd+Fh4XzxZIFx8X+BZJFx4X1BanFkoXShenFiAX0BZLF9EWgxZMF9IWIhdMF4MW0xZNFyIX0BZOF0sX0Bb5Fk4X/BZPF/kWJBdNF9MWtBYBF1AX1xa0FlAXARfaFlEXiRYnF1IXiRZSFwAXURZwFtoWihZTF28WUxcEF28WLheOFgQXMBfiFlQXMRcFF1UXBRcxF98WVhdXF+AW4BZXF+UWVxdYF+UWWRczFzIXWBdaF+UWBxfmFlsXNRcJF1wX5RZaFwoXWxfmFl0XCRcMF1wXWhdeFwoX5hY2F10XDhcKF14XNhfnFl8XEBdgFw0XXxfnFmEX5xboFmEXOBcPF2IX6BZjF2EXEhdjF+gWYxcSFxQXFBfqFmQXPBdlF8QWZRc/F8QWExcVF2YXFRcXF2cXFhc/F0AXFxcZF2gXGRdBF2gX7hZDF0EXQhdpF/AW8BZqF/IW8hZqFxsX8RZEF2sX8xZsF/QWbRccF8wWzBaiFm4X9BZGF/UWbheiFkUXbxf2FkYX9hZvF3AXcRcdF84W9hZwF/cWchf3FnAXcRfOFkcX9xZyF0gXHhdzF0cX+BZ0F0kX+BZLF3QX0RZLF/gW0hZ1FyEX0hZMF3UXIhd2F0wXIhdNF3YXdxf7FtQWdxfUFkoX+RZPF04X+hZ4F/wW/BZ4F08X+hZ1F3gXIRd1F/oW1RZ5FyQX1Rb9FnkXehd7F3wXfRd+F38XfBeAF3oXgBeBF3oXgBd8F4IXgxd9F4QXfxeEF30XhReEF38XgReAF4YXhxeGF4AXgheHF4AXiBeDF4QXiBeEF4UXKRaJFyoWiRf+FioW2BaKF60WixetFooXixchFq0WIhYhFosXUBcBF1EXshaMF/8WAhf/FowXjRdTFwIX2hZwFo4XjhdwFgMXAhdTF4oWKRePFywXjxcvFywXLRe3FpAXLxdWF+AWtxYGF5AXkBcGF5EX4haSF1QXNBeSF+IWkRcGFwcXkxcyFzEXCBeSFzQXBxdbF5QXWReVFzMXMxeVFwsXlReWFwsXXBcMF5cXCxeWFzcXDBcNF5gXDBeYF5cXmRcOF14XNhdfF5oXDxc3F5sXmxc3F5YXmBcNF2AXERcOF5kXYReaF18XYhcPF5sXORcRF5wXYBcQF50XORecFzsXFBeeF2MXOxefFz0X6hbrFmQXFBdkF54XEBc6F6AXZhehFxMXoRc6FxMXohc/F2UXZhcVF2cXPxejF0AXGBdAFxoXaBdBF6QXGhelF0IXQhemF2kXQxfvFqcX7xbxFqcX8RZrF6cXyxaoF0QXyxYcF6gXzBZuF20X9BZsF0YXbhdFF6kXRRcdF6kXqRcdF3EXqhdzFx4XHxerFyAXqhceF0kXqxdKFyAXrBd2F00XSxdOF60XJBeuF00XTReuF6wXJBd5F64XeRf9FiUXJRcjF68X+xZ3FyMXsBexF7IXsBd6F7EXsxd7F7AXexd6F7AXtBd7F7MXtRd7F7QXthd9F7cXuBd+F7YXfhd9F7YXuRd+F7gXuhd+F7kXuxexF7wXehe8F7EXghd8F3sXghd7F7UXvRe1F74XvReCF7UXtxeDF78XfReDF7cXfxd+F8AXwBd+F7oXwBe6F8EXeheBF7wXgxfCF78XfxfAF4UXwxe7F7wXxBe7F8MXgReGF7wXvBeGF8MXhxeCF8UXxhfFF70XxReCF70XxxfCF8gXwheDF8gXgxeIF8gXhRfAF8kXyRfAF8EXwxeGF8oXhhfLF8oXhheHF8sXyxeHF8wXxRfMF4cXiBfNF8gXzReIF84XiBeFF84XzheFF88X0BfPF8kXzxeFF8kXrhbRF68W0RewFq8W/hbSF7IW0heMF7IW2BZSF9MX0xeKF9gWABdSF9gWjBeNFwIX2RbUFygXKhfdFtUXLhfWFwUX3RYwF9UX1hdVFwUXCBc1F9cXWBfYF1oXlBdbF9kX1xc1F1wX2BfaF1oXWxddF9kXWhfaF14X2hfbF14XXRc2F9wXmRdeF9sXNheaF9wX3RcRF5kXmhdhF94XERfdF5wXYRdjF94XOxecF98X3xefFzsX4Bc4F2IXEBegF50XPBc4F+AXOhehF6AXZhfhF6EXZhdnF+EXohejFz8XZxcXF+IX4xdAF6MXFxdoF+IXaBfkF+IXQBfjFxoX4xflFxoX5RelFxoXpRfmF0IXQRdDF6QXpBdDF+cXphdCF+YXaRfoF/AW8BboF2oXahfpFxsX8xYbF+oX6hcbF+kX8xbqF2wXHBdtF6gXbBfrF0YXRhfrF28X7BdxF0cX7RdIF3IXSBftFx8XHxftF6sXSherF+4X7xd1F0wXShfuF3cXdRfwF3gXeBfwF/EX7xfwF3UXIxfyF68XIxd3F/IXTxfzF04XeBfxF08XTxfxF/MXJRevF3kXrxf0F3kXshf1F7AX9Rf2F7MX9RezF7AXsxf2F7QXtBf3F7UXtBf2F/cXthf4F/kX+Rf6F7gX+Re4F7YXuBf6F7kXuRf6F/sXshexF/wXtRf3F74Xtxf9F/gXthe3F/gXuRf7F7oXuhf7F/4X/xf8F7sX/BexF7sXvhcAGL0Xvxf9F7cXuhf+F8EXwRf+FwEYAhj/F7sXvxfCF/0X/RfCFwMYBBjBFwEYxBcCGLsXxhe9FwUYvRcAGAUYxxcDGMIXyRfBFwQYxhcGGMUXBhjGFwUYBxgDGMcXxxfIFwcYyRcIGNAXBBgIGMkXzBfFFwkYxRcGGAkYyBcKGAcYChjIF80XzhfPFwsYzxfQFwsYDBjDF8oXyxcMGMoXDRgMGMsXzBcNGMsXDhgNGMwXCRgOGMwXDxgKGM0XzhcPGM0XEBgPGM4XCxgQGM4X1xZQFxEY0RcSGLAWExgmFxIYEhgmF7AWExjZFiYXKxctFxQYFBgtF5AX1RcwF1QX1hcVGFUXLxcWGFYXFhgXGFYXFRiTF1UXVReTFzEXVhcXGFcXFxgYGFcXkhcIFxkYkRcHFxoYkxcbGDIXVxcYGFgXBxeUFxoYMhcbGFkXlRccGJYXXBeXFx0YHBgeGJYXlxeYFx0YHRiYFx8YIBiZF9sXlhceGJsXHhghGJsXYBcfGJgX3ReZFyAYmxchGGIXYBciGB8YYxcjGN4XYhchGOAXYBedFyIY3xecFyQYYxeeFyMYnxffFyUYPRefFyYYnxclGCYYPRcmGD4XZBfrFicY6xYoGCcYZBcnGJ4XKRg8F+AXKRhlFzwXZRcpGCoYKhiiF2UXZxfiF+EX5BdoFysYaBekFysYphcsGGkX5xdDFy0YQxenFy0YaRcsGOgXpxdrFy0YaxdEFy4YLhhEF6gXqBdtFy8YbRduFy8Y6xdsF+oXMBhuF6kXqRdxFzEYMhjsF0cXMhhHF3MXMxiqF0kXMxhJF3QXSxc0GHQXNRhMF3YXSxetFzQYThc2GK0XNRjvF0wXrBc1GHYXrBc3GDUYrBeuFzcYThfzFzYYeRf0F64X9Rc4GDkY9Rc5GPYXORg6GPYXOhg7GPYXPBg9GPkX+Rc9GPoXPRg+GPoXPhg/GPoXQBg4GLIXOBj1F7IX9hc7GPcX9xc7GEEYPBj4F0IYPBj5F/gX+hc/GPsXQxj7Fz8Y/BdEGEAYshf8F0AY9xdBGL4XQRhFGL4X+Bf9F0IY/RdGGEIY/hf7F0MYRxj+F0MYSBhEGP8X/xdEGPwXRRhJGAAYRRgAGL4X/RdKGEYY/hdHGAEY/xcCGEsYSBj/F0sYAxhKGP0XTBhKGAMYARhNGAQYBRgAGEkYThhMGAMYTRhPGAQYThgDGFAYUBgDGAcYCBgEGE8YURjEF8MXURjDFwwYCxjQF1IYUhjQFwgYDhgJGFMYVBgMGA0YDhhUGA0YVRgPGBAYCxhVGBAYiBbXFhEYURfaFlYYUBdRF1YYExjUF9kWjRdXGFMXVxgEF1MX1BcpFygXJxfbFlgYWBjbFioXBBdZGC4XjxdaGC8XWhgWGC8X1RdUF1sYWxhUF5IXkBeRF1wYXBiRF10YXhiSFxkYXRiRFxoYXxgbGJMXGBhgGFgXCBfXFxkY1xdhGBkY2BdYF2AYlRcbGGIYWRcbGJUXYxjYF2AYZBiUF9kXYRjXF2UYYhgcGJUX1xdcF2UY2BdjGNoX2RddF2YYZhhdF2cYXBcdGGUY2hdoGNsXXRfcF2cYZxjcF2kYHRgfGGoYIBjbF2gYmhdrGNwX3BdrGGkYbBghGB4YbRjdFyAYmhfeF24YmhduGGsYHxgiGGoYnBdtGG8YnBfdF20Y3hcjGG4YbBjgFyEYnBdvGCQYcBgjGJ4XcRjgF2wY6xY+FyYY6xYmGCgYnRegFyIYcRgpGOAX4RfiF3IYohdzGKMXdBijF3MYdBjjF6MX6Bd1GGoXLRhrF3YYaxcuGHYY6Rd3GOoXqBcvGHgY6xd5GG8XqRd6GDAYbxd5GHsYqRcxGHoYbxd7GHAXcRfsFzEYcBd7GHIXexh8GHIXfBjtF3IXfRjtF3wYfhgyGHMXfhhzF6oXfxh+GKoXqxftF4AYfxiqFzMYgRgzGHQXqxeAGIIY7herF4IYdBc0GIEYrReDGDQYrRc2GIMY8BeEGPEX8ReEGIUY7xeGGPAX8BeGGIQYdxeHGPIXhxh3F+4X8xeIGDYY8ReFGPMXrhf0F4kY9BevF4oYOhg5GIsYOhiLGDsYPRg8GIwYPBiNGIwYPhg9GI4YPRiMGI4Yjhg/GD4Yjxg/GI4YkBg4GEAYOxiRGEEYjRg8GEIYkhiNGEIYPxiPGEMYQBhEGJAYkBhEGJMYQRiRGEUYkRiUGEUYRhiSGEIYQxiVGEcYkxhEGEgYlBhJGEUYlhhJGJQYlxgBGJUYlRgBGEcYSBhLGJgYlhiZGEkYShhMGJoYARiXGE0YSRiZGAUYTBhOGJoYTRiXGJsYTRibGE8YmBhLGJwYnBhLGAIYnRgFGJkYxBecGAIYBRidGAYYCBhPGJ4YTxibGJ4YnxicGMQXxBdRGJ8YBhigGAkYBhidGKAYBxgKGFAYCBihGFIYnhihGAgYCRiiGFMYCRigGKIYChijGKQYChikGFAYChgPGKMYUhilGAsYUhihGKUYDBimGFEYURimGKcYphgMGFQYVBgOGKgYDhhTGKgYDxipGKMYqRgPGFUYVRgLGKoYCxilGKoYphirGKcYqxisGKcYVBirGKYYrRikGKMYqRitGKMYpRiuGKoYVBivGKsYqBiwGFQYsBivGFQYUxixGKgYsRiwGKgYqRiyGK0YVRizGKkYsxiyGKkYqhi0GFUYtBizGFUYtBiqGK4Yqxi1GKwYrxi1GKsYthi1GK8YsBi2GK8Ytxi2GLAYsRi3GLAYshi4GK0Ysxi4GLIYuRi4GLMYtBi5GLMYuhi5GLQYuxgiFosXIxYiFrsYvBgjFrsY1hYjFrwYERi9GIgWvRixFogWvhgpFrEWiRcpFr4YiRe/GP4WvxjAGP4WihfTF8EY0RfCGBIYwBjSF/4W0hfAGMMYEhjCGBMY0hfDGIwXUhcnF8QYAxcrF8UYxRgrFxQYWBgqF8YYxhgqF9UXKRfHGI8XxxhaGI8XFBiQF8gYyBiQF1wYFRhfGJMXZBgaGJQXyRjaF2MYHRjKGGUYyRhoGNoXHBjLGB4YyxjMGB4YHRjNGMoYHRhqGM0YaBjOGCAYHhjMGM8YzxhsGB4YzRhqGNAYzhhtGCAYIxjRGG4YahgiGNAYIxhwGNEYbBjPGHEYzxjSGHEYnhcnGNMY0xhwGJ4XIhigF9AY0BigF9QYcRjSGCkY0hgqGCkYoRfUGKAXKhhzGKIXchihF+EXchjiF9UY4hfkF9UY5BcrGNYY5RfXGKUXpBfYGCsYpRfXGOYXpBfnF9gY2BjnF9kY5hfaGKYXphfaGCwY5xctGNkYdRjbGGoXahfbGOkXLhioF3gYdxjcGOoX3BjrF+oX3RgvGG4X6xfcGN4YbhcwGN0Y3hh5GOsXMRjsF98Y7BcyGN8YfRjgGO0X7RfgGIAY7heCGIcYNRjhGO8X7xfhGIYYNRjiGOEYNxjiGDUYNxiJGOIYrheJGDcY4xivF/IX8heHGOMYNhiIGOQY8xflGIgY8xeFGOUY9BeKGIkY4xiKGK8X5hjnGDgY5xg5GDgYixg5GOcYixjnGOgYOxiLGOgYjhiMGOkY6RiPGI4YOBiQGOYY5hiQGOoYOxjoGJEYkRjoGOsY7BiNGJIY7RhDGI8YkBiTGOoYkRjrGJQYRhjuGJIYkhjuGOwY7RiVGEMYSBjvGJMY8BiWGJQYRhhKGO4YlxiVGPEY7xhIGPIYSBiYGPIYlhjwGJkY8BjzGJkYShiaGO4Y7hiaGPQY9RiXGPEYlxj1GJsY8hiYGJwY9hjyGJwYnRiZGPcYmRjzGPcYmhhOGPQY9BhOGPgY9Rj5GJsY9hicGPoYnRj3GPsY+BhOGFAYmxj5GJ4YnBifGPoYnRj7GKAY+BhQGPwY/Rj6GJ8YnxhRGP0YoBj7GKIYpBj8GFAYoRj+GKUY/hihGJ4YURinGP0Yohj/GFMY/RinGAAZ/xgBGVMYpRj+GK4YpxisGAAZUxgBGbEYAhn8GKQYpBitGAIZrhj+GAMZrBgEGQAZBRkEGawYrBi1GAUZtxixGAYZBhmxGAEZAhmtGAcZrRi4GAcZuhi0GK4YuhiuGAgZCBmuGAMZtRi2GAkZtxgJGbYYBxm4GAoZuRgLGbgYCxkKGbgYCxm5GLoY1hYMGa4WDBkNGa4WixeKF8EYDRnRF64W0RcNGcIYDhlQF1YYERhQFw4ZUhfEGA8ZUhcPGdMX2haOF1YYwxiNF4wX1BfHGCkXxRgUGBAZEBkUGBEZWRjWFy4XFBjIGBEZ1hcSGRUYWxiSFxMZFhgUGRcYkhdeGBMZFxgUGRgYXhgZGBUZFBlgGBgYXxgWGRsYFRkZGGEYFhliGBsYYBgXGWMYZhhkGNkXZxgYGWYYyRgZGRoZGhloGMkYZxgbGRgZZxhpGBsZaBgaGc4YaRhrGBsZzxjMGBwZzRjQGB0ZHhltGM4YaxgfGRsZbhgfGWsYHBkgGc8YHhlvGG0YIRlvGB4ZbhjRGB8ZHRnQGCIZIxkkGCEZJBhvGCEZzxggGdIYIBkkGdIYJBgjGd8X3xcjGSUZ3xclGSUYKBgmGCYZKBgmGScY0BjUGCIZIhnUGCcZ0hgkGSoY1BihFycZKBkqGCQZJxmhF3IYKBlzGCoYchjVGCkZKhnlF+MXKhnXGOUX5hfXGNoYLBh1GOgX2xgrGekX6RcrGXcY3RgwGCwZMBh6GCwZeRgtGXsYexgtGXwYgBjgGC4ZLxl/GDMYgBguGTAZLxkzGIEYgBgwGYIYNhgxGYMYNhjkGDEZhBgyGYUYhRgyGTMZhhg0GYQY5xjmGDUZNhnnGDUZ6BjnGDYZjRg3GYwYOBmMGDcZOBnpGIwY6Rg4GY8YORnmGOoYNRnmGDkZ6Bg2GToZ6xjoGDoZjRjsGDsZjRg7GTcZjxg4GTwZPBntGI8Y6hiTGD0ZORnqGD0ZOhk+GesYPhmUGOsYOxnsGD8Z7BjuGD8Z7Rg8GUAZQBmVGO0YkxjvGD0Z8BiUGD4Z7hhBGT8ZlRhAGfEY7hj0GEEZ8RhCGfUYQxnvGPIYRBnzGPAYQRn0GEUZ8hj2GEMZQxn2GEYZ8xhEGfcY9Bj4GEUZ9RhCGfkYQhlHGfkY9hj6GEYZ9xhEGUgZ+xj3GEgZRhn6GEkZShn4GPwY+RhHGZ4YRxlLGZ4Y+hj9GEkZ+xhIGaIYSBlMGaIYnhhLGf4YSRn9GE0ZohhMGf8YShn8GE4ZSxlPGf4Y/RgAGU0ZTBlQGf8YTRkAGVEZ/xhQGQEZ/BgCGU4ZThkCGVIZAxn+GFMZ/hhPGVMZBBlRGQAZARlQGVQZARlUGQYZVRlSGQIZAhkHGVUZAxlWGQgZUxlWGQMZBRlXGQQZVxkFGbUYBhlYGbcYBhlZGVgZBhlUGVkZVxm1GFoZtRgJGVoZCRm3GFsZtxhYGVsZBxlcGVUZChlcGQcZCxm6GF0ZXRm6GAgZXhlaGQkZWxleGQkZChlfGVwZCxlfGQoZYBlfGQsZXRlgGQsZixfBGGEZixdhGbsYYhkRGA4ZvRgRGGIZDxnBGNMXwBhjGcMYZBkOGVYYwxhjGVcYExhlGdQXVhiOF2YZZhmOFwMXwxhXGI0XWRhnGdYXZxkSGdYX1RdbGGgZaBlbGGkZFhhaGGoZaxkWGGoZEhlsGRUYaRlbGBMZbBltGRUYaxkUGRYYFRhtGV8YExleGBUZGhhuGV0YbRkWGV8YGhhkGG4ZbxliGBYZYRhlGHAZYxgXGckYcRlmGHIZYhhvGRwYbxnLGBwYchlmGBgZzRhzGcoYGhkZGXQZGBkbGXUZzRh2GXMZdxnOGBoZHRl2Gc0YdxkeGc4YHBl4GSAZHRkiGXYZ0Rh5GR8ZeRnRGHAYIBl6GSQZJRglGXsZJhglGHwZJRh7GXwZJhh8GSYZJxgmGX0ZJxh9GdMYehl+GSQZIhknGX8ZfhkoGSQZfxknGSkZJxlyGCkZcxiAGXQYKhnjF3QYgRnkF9YY1hgrGIIZKxjYGIIZ2hjXGIMZ2BjZGIQZ2hiFGSwY2RgtGIQZhBktGIYZLBiFGXUYLRh2GIYZdhguGIcZLhh4GIcZeBgvGIgZiBkvGN0Y3BiJGd4Y3hiKGXkYMhiLGd8YMhh+GIsZLxl+GH8YjBkvGYEYghgwGY0ZNBiOGYEYgRiOGYwZghiNGYcYgxiOGTQYgxgxGY4ZhBg0GTIZ4RiPGYYYhhiPGTQZ4RiQGY8Z4hiQGeEYiRiQGeIY4xiRGZIZhxiTGeMYhRgzGeUYihiUGYkYkhmKGOMYlRk1GTkZNhk1GZYZlhk1GZUZNhmWGZcZOhk2GZcZNxk7GZgZmRk3GZgZOBk3GZoZmhk3GZkZOBmaGZsZPBk4GZsZORk9GZwZlRk5GZwZOhmXGZ0ZOhmdGZ4ZOhmeGT4ZOxk/GZgZPBmbGZ8ZQBk8GZ8ZoBlAGZ8ZQBmgGfEYPRnvGKEZPhmeGfAYnhmiGfAYQRmjGT8ZoBlCGfEY7xhDGaEZoRlDGaQZRBnwGKIZRRmjGUEZoBmlGUIZQxlGGaQZphlEGaIZpxmjGUUZQhmlGUcZpBlGGagZRBmmGUgZSBmmGakZqhmnGUUZ+BiqGUUZpRmrGUcZRhlJGagZShmqGfgYRxmrGUsZqxmsGUsZqBlJGa0ZqRmuGUwZqRlMGUgZrxmqGUoZTRmtGUkZThmvGUoZSxmsGU8ZrBmwGU8ZrRlNGbEZshlMGa4ZUBlMGbIZsxmvGU4ZTRlRGbEZUhmzGU4ZsBm0GU8ZTxm0GVMZsRlRGbUZUBm2GVQZthlQGbIZtxmzGVIZtBm4GVMZURkEGbUZtxlSGVUZVhlTGbgZuRm1GQQZBBlXGbkZVBm2GVkZuhm3GVUZXBm6GVUZCBm7GV0ZCBlWGbsZvBm5GVcZWhm9GVcZVxm9GbwZvRlaGV4ZWxlYGb4ZvhlYGVkZvxm6GVwZXBlfGb8ZYBldGcAZXRm7GcAZwBm7GcEZWxnCGV4ZvhnCGVsZXxnDGb8ZxBm8Gb0ZxRnCGb4ZwBnGGWAZxhnAGcEZxBm9GV4ZxxnDGV8ZYBnHGV8ZwhgNGcgZZBliGQ4ZyBkTGMIYVhhmGWQZxBgnF1gYVxjJGQQXyRlZGAQXxxjKGVoYxhjVF2gZyBhcGMsZyxlcGMwZaRkTGc0ZXBhdGMwZaxnOGRQZzBldGG4ZExkVGc8ZbRnQGRYZFBnOGWAYzhnRGWAY0RkXGWAYbhlkGHEZFRlhGHAZZBhmGHEZcBllGNIZ0hllGMoYFxnTGckY0xkZGckYbxnUGcsYyxjUGcwY1BkcGcwY1RkaGXQZGxnWGXUZdxkaGdUZGxnXGdYZHxnXGRsZdhkiGdgZdxkhGR4Z2RkhGXcZHxl5GdcZeBl6GSAZ2RkjGSEZcBjaGXkZcBjTGNoZIhl/GdgZehnbGX4Z2xncGX4ZfxkpGd0ZfhncGSgZ3BneGSgZ3hlzGCgZ3hmAGXMY1RjkF4EZhRnfGXUY3xngGXUYhhl2GOEZdRjgGdsYdhiHGeEZhxl4GOIZ4hl4GOMZKxnkGXcYeBiIGeMZdxjkGdwYiBndGOUZ3RgsGeUZ3hiJGYoZeRiKGS0ZMRjmGXoYMRjfGOYZLRnnGXwYfBjnGegZ6Bl9GHwYixl+GOkZ4Bh9GOgZ6Rl+GC8ZLxmMGeoZhxiNGZMZiBjrGeQYiBjlGOsZMhnsGTMZiRiUGZAZ4xiTGZEZ6xnlGDMZkhmUGYoYnBntGZUZlhmVGe0ZnBk9Ge4Z7hntGZwZlxnvGZ0ZnRnvGZ4ZPxnwGZgZ8BmZGZgZPRmhGe4Z7xnxGZ4ZnhnxGaIZPxmjGfIZ8hnwGT8ZoRmkGfMZ9BmgGZ8ZoBn0GaUZohnxGaYZ8Rn1GaYZoxmnGfIZpBmoGfMZ8xmoGfYZphn1GakZ9Rn3GakZpxmqGfgZpRn0GasZ9Bn5GasZqxn5GawZ+Rn6GawZqBmtGfYZ9hmtGfsZ9xmuGakZ+BmqGfwZqhmvGfwZrRn9GfsZ+hmwGawZrRmxGf0ZrxmzGfwZ/BmzGf4Zsxm3Gf4Z/hm3Gf8ZtRm5GQAathkBGlkZ/xm3GQIaAhq3GboZVhm4GQMaVhkDGrsZABq5GQQaBBq5GbwZARoFGlkZWRkFGr4ZBhoCGroZuhm/GQYauxkDGsEZAxoHGsEZvxnDGQYaCBoEGrwZCRoEGggavBnEGQgaxRm+GQUawxkKGgYaCxrBGQcaDBrFGQUaxhnBGQ0aDRrBGQsawhnFGQ4aDhrFGQwaDxoKGsMZEBoIGsQZERrGGQ0awhkSGl4ZEhrCGQ4aExoPGsMZxxkTGsMZFBoVGhYaFxoYGhkaFBq7GGEZFhq8GBQavBi7GBQa1ha8GBYaGhoMGRYaDBnWFhYaGhobGgwZvRhiGRwaGRq9GBwaGRqxFr0YvhixFhkaGBqJFxkaiRe+GBkavxiJFxgaYRnBGB0aDBkbGg0ZGxrIGQ0ZvxgeGsAYwRgPGR0aZBlmGR8aYhlkGR8awBggGmMZwBgeGiAaExjIGWUZEBkRGSEayhkiGloYIRoRGcgYZxlsGRIZIxpsGWcZWhgiGmoZIhokGmoZahkkGmsZJRptGSYabRlsGSYazRkTGc8ZzBluGScaJRrQGW0ZbhkoGicazxkVGSka0BkqGhYZFRlwGSka0RkrGhcZbhlxGSgabxkWGSoaKxrTGRcZKhosGm8ZLRpwGdIZLBrUGW8Z0hnKGC4a0xl0GRkZchkYGS8aLxoYGTAayhhzGS4aLhpzGTEadRkwGhgZ1BkyGhwZ1Rl0GTMaMhp4GRwZfBl7GTQa0xh9GTUa0xg1GtoZ2Bl/GTYafxndGTcaNxrdGTgaKRnVGN0Z3RnVGDka1RiBGTkadBg6GioZgRnWGIIZ1xgqGYMZ2BiEGYIZ2hiDGYUZhBmGGTsaOxqGGeEZ4Bk8GtsY2xg8GisZPRrcGOQZ3Bg9GokZPhrlGSwZLBl6GD4aPhp6GOYZLRmKGT8aQBrgGOgZLhngGEAaLxnqGekZQRqNGTAZ5BhCGjEZ5BjrGUIa6xkzGUMaMhk0GewZjxlEGjQZkBlFGo8ZjxlFGkQalBlFGpAZlBlGGkUakhmRGUcakhlGGpQZlhntGUgalxmWGUkaSRqWGUgalxlJGu8Z8BlKGpkZmhmZGUsaSxqZGUoamxmaGUwaTBqaGUsamxlMGp8ZTBpNGp8ZnxlNGvQZoRnzGU4aoRlOGu4Z7xlPGvUZ7xn1GfEZ8hmnGVAaUBrwGfIZ8xn2GVEaThrzGVEaTxr3GfUZUBqnGVIapxn4GVIaUxr0GU0a9BlTGvkZURr2GVQaTxpVGvcZUhr4GVYa9hn7GVQaVRquGfcZ+BlXGlYa/BlXGvgZ+RlYGvoZVRpZGq4ZWBqwGfoZrhlZGrIZWRpaGrIZ/Bn+GVcaVxr+GVsaWBpcGrAZ/RmxGV0aWhpeGrIZWxr+GV8asBlcGrQZXBpgGrQZsRm1GV0aXRq1GWEashleGrYZ/hn/GV8auBm0GWAaYhq2GV4aXxr/GWMaYBpkGrgZtRkAGmEathliGgEaYxr/GQIauBlkGgMaYRoAGmUaYxoCGmYaABoEGmUaBRoBGmcaARpiGmcaAhoGGmYaAxpoGgcaZBpoGgMaZRoEGmkaBBoJGmkaChpqGgYaahpmGgYaBxpoGgsaBRprGgwaaxoFGmcaaBpsGgsaaRoJGm0aCxpsGg0aCRoIGm0aEBpuGggabhptGggaaxpvGg4aDBprGg4acBpqGgoaChoPGnAaDRpxGhEaDRpsGnEaDxoTGnAachpuGhAacxoOGm8adBpwGhMaxhkRGnUadRoRGnEadhpyGhAaxBl2GhAaXhl3GsQZXhkSGncadxoSGngaDhp5GhIaeRp4GhIaeRoOGnMaYBl6GscZYBnGGXoaxBl7GnYadxp7GsQZdhp7GnwafRp0GhMaxxl+GhMafhp9GhMaehp+GscZxhl/GnoafxrGGXUagBp+GnoagRqCGoMahBqDGoIahRqGGoQahhqFGocaiBqJGooagBqKGokahBqLGoMahhqLGoQagBqMGooajRqOGoAajhqMGoAajhqNGo8agxqQGoEakBqRGoEaixoVGoMaFRqQGoMahhqSGosakhoVGosahxqTGoYakxqSGoYakxqHGpQaihqVGogalRqWGogajBoXGooaFxqVGooajhqXGowalxoXGowajxqXGo4ajxqYGpcamRqRGhQakBoUGpEaFRoUGpAakhoWGhUaFhqSGhoaGhqSGpMamhqTGpQaGhqTGpoamxqWGpwalhocGpwaGRocGpUalRocGpYaFxoZGpUalxoYGhcaGBqXGpgaGBqYGp0aFBodGpkaFBphGR0aGhqaGhsamhqeGhsaHxqcGmIZHBpiGZwavxidGh4avxgYGp0aGxqeGsgZIBpXGGMZZRmfGtQXnxrHGNQXZhkDF6AaoBoDF8UYxBhYGKEaoRpYGMYYyRmiGlkYohpnGVkYIRrIGMsZzRmjGmkZJBqkGmsZyxnMGaUapBrOGWsZpRrMGScaJhqmGiUapxrOGaQazRnPGaMaoxrPGagaJRqmGtAZzhmnGtEZpxorGtEZqBrPGSkaphoqGtAZcBktGikaKBpxGakaKxqqGtMZqxqqGisaqRpxGS8acRlyGS8arBotGtIZLhqsGtIZrRrTGaoaMhrUGa4arhrUGSwa0xmtGnQZrRozGnQZdRnWGTAacxl2GTEaMhqvGngZrxqwGngZ1hnXGbEaehl4GbAashp3GdUZ1xmzGrEadxmyGtkZshq0GtkZ1xl5GbMasxp5GbUatBojGdkZthojGbQaeRnaGbUa2xl6GbcauBrYGTYaJRkjGbkaIxm2GrkaJRm5GnsZJhl8GX0ZNhp/GTca2xm6GtwZuxreGdwZvBo4Gt0ZghmEGb0avhqFGYMZhBk7Gr0ahRm+Gt8Z5RnjGYgZvxrlGT4aiRk9GsAaiRnAGooZPxqKGcAaLRk/GucZ3xjBGuYZ3xiLGcEawRqLGcIa5xnDGugZ6BnDGkAaixnpGcIaQBowGS4ZQRowGUAajhnEGowZQhrEGo4ZkxnFGpEZkxmNGcUaMRlCGo4Z6xlDGsYaMxnsGUMaNBnHGuwZRBrHGjQZkhlHGkYakRnIGkca7RnuGckayRpIGu0Z7hlOGskayhpIGskaSRpIGsoayxpJGsoa7xnLGswa7xlJGssa7xnMGk8a8BlQGs0a8BnNGs4a8BnOGkoaSxpKGs4azxpLGs4aTBpLGs8a0BpMGs8aTRpMGtAaTxrMGtEaUBpSGs0aTRrQGtIa0hpTGk0aURpUGtMaThpRGtMa0RrUGk8a1BpVGk8aVBr7GdUa+RlTGlgaUxrWGlga/RnVGvsZVhpXGtca1Rr9GdgaVxpbGtca1hpcGlga/RldGtgaWhrZGl4aWxpfGtoaXBrbGmAa3BpdGmEa2hpfGt0a2RpiGl4a3RpfGmMaYBrbGmQa3BphGt4a2RrfGmIa3RpjGuAa2xrhGmQaYRplGt4aYxpmGuAa4BpmGuIa4RrjGmQa3hplGuQaYhrfGmca3xrlGmca4xpoGmQaZRppGuQa5RrmGmca4hpmGucaZhpqGuca6BpoGuMa5BppGukaZxrmGmsabBpoGugaaRptGuka6hpsGuga5hrrGmsa5xpqGuwabhrpGm0aaxrrGm8aahpwGuwabBrqGnEa7RrpGm4a7hpvGusa7xrsGnAa6hrwGnEabhpyGu0a7RpyGvEabxryGnMa8hpvGu4a8xrvGnAacBp0GvMa8Br0GnEachp2GvEacRr0GnUafBr1GnYa9RrxGnYacxryGnkadBp9GvMa9hp1GvQa9xr1GnwaeRr4Gnga+Rp5GvIa+Bp5Gvka+hrzGn0afxp1GvYa+xr3Gnwaexr7GnwaexqCGvsadxqEGoIaexp3GoIaeBqFGoQadxp4GoQa+BqFGnga/Br4Gvka/Rr6Gn0afhqJGn0aiRr9Gn0afhqAGokafxqNGoAaehp/GoAa9hr+Gn8a/hqNGn8a/xr3GvsaghqBGvsahRr4Goca/BqHGvga/RqIGvoa/RqJGogajxqNGv4a+xqBGv8aABuHGvwaiBoBG/oaAhuPGv4agRqRGv8ahxoAG5QalBoAGwMbiBqWGgEbAhsEG48a/xqRGpkaARuWGpsajxoEG5gamhqUGgMbnBoFG5samBoEG50anRoEGwYbmRoHGwgbmRodGgcbmhoDG54aHxoJGwUbHxoFG5wanRoGGx4aBhsKGx4aHRoPGQcbnhplGcgZHxpmGQkbZhmgGgkbIBoeGgobDxnEGAcbBxvEGKEaIBoKG1cYChvJGVcYnxrKGccYoBrFGAsboRrGGAwbDBvGGGgZxRgQGQsbCxsQGSEaohoNG2cZZxkNGyMaDRsOGyMaDhtsGSMayxkPGyEaEBtpGaMaIhoRGyQaJBoRGxIbExsPG8sZbBkUGyYaEhukGiQapRoTG8sZFBsVGyYaExulGhYbFxujGqgaJhoVG6YapxqkGhgbpRonGhYbGRsrGqcaJxooGhYbKBoaGxYbqBopGhsbHBsaGygaphodGyoaGxspGh4bGRurGisaHBsoGh8bHRsgGyoaKRotGh4bHhstGqwaKBqpGh8bKhogGywaIBuuGiwaIRupGi8arRqqGiIbMxqtGiIbLxowGiEbIRswGiMbMhquGiQbJBuvGjIaMBrWGSMbMRp2GSUbJhvVGTMaJhuyGtUZ1hmxGiMbdhnYGSUb2Bm4GiUbsBq3GnoZ2hknG7Uaexm5GigbexkoGzQafBk0GikbfBkpG30ZfRkqGzUa2hk1Gicb2xkrG7oauhq7GtwZNxo4GiwbuxotG94Z3hkuG4AZORovG90ZLhs6GoAZgBk6GnQYghkwG4EZMBs5GoEZKhk6GjEbKhkxG4MZMBuCGTIbMRszG4MZvRoyG4IZvhqDGTMbvRo7GjQbvho1G98ZOxrhGTQb3xk1G+AZ4RmHGTYb4hk2G4cZPBo3GysZ4hnjGTgbKxk3G+QZOBvjGTkb5Rk5G+MZPRrkGTobPRo6G8Aa5hnBGj4a6Rk7G8Ia6hk8G+kZjBk8G+oZjBnEGjwbjRlBGsUaRBo9G8caRBpFGj4bPRtEGj4bkRk/G8gakRnFGj8b6xlAG0Ia6xnGGkAbRhpBG0UaRRpBGz4bRhpHGkEbyRpOGkIbyhrJGkIbzBrLGkMbzBpDG9EaUhpWGkQbUhpEG80a0hrQGkUbUxrSGkUb0xpUGtUaUxpFG0YbRhvWGlMaVRrUGlkaRhtHG9YaSBtZGtQaSBtaGlka1xpbGkkbXBrWGkobShvWGkcb2BpdGksbWhpIG9kaSBtMG9kaWxraGkkb2xpcGkobTRvbGkobXRrcGksbThvZGkwb2xpNG08b3BreGlAb2RpOG98aThtRG98a4RrbGk8bUBveGlIbUxvgGuIa5BpSG94a4hrnGlQbVRvjGlYb6BrjGlUb5RpXG+Ya5BrpGlgbVBvnGlkbWhvoGlUbWhvqGuga5hpXG+sa5xrsGlkbWBvpGlsbVxtcG+saWRvsGl0bWhteG+oa6RrtGlsb6xpcG+4a7BrvGl0b6hpeG/AaWxvtGl8bXBtgG+4a7RrxGl8bXRvvGmEbYBtiG+4a9BrwGmMb8BpeG2Mb7hpiG/Ia9RpkG/EaZBtfG/Ea7xrzGmEbYRvzGmUb8hpiG2Yb9BpnG/YaZxv0GmMbaBtkG/Ua9Rr3Gmgb+RryGmYb+hplG/MaaRtlG/oaahv5GmYb/Br5GmobZxtrG/4a9hpnG/4a/xpoG/caahtsG/wa+hoBG2kbARttG2kb/xpuG2gbbBsAG/wa/hprGwIbaxtvGwIbABtsGwMbARubGm0bAhtvGwQb/xqZGggbbhv/GggbbRubGgUbBhsEG28bAxtwG54acBtlGZ4aBRsJG3EbChsGG3IbchvJGQobnxpzG8oZCxshGnQbdRtoGWkZyhl2GyIadhsRGyIaDhsUG2wZdxsQG6MadxujGhcbpBoSG3gbeBsYG6QaeRsTGxYbFht6G3kbFxuoGnsbfBsYG30bFRt+G6Yafht/G6YapxoYG3wbgBt6GxYbexuoGhsbGRt8G4EbGRunGnwbFhsaG4AbHRt/G4IbfxsdG6YagxsZG4EbhBsdG4IbhRuGGxsbHhuFGxsbGRuDG6saHBsfG4cbIBsdG4QbHhuIG4UbHhusGogbiRurGoMbiRuqGqsahxsfG4obHxupGoobIBuEG4sbixuuGiAbrBouGogbiBsuGowbiRsiG6oaihupGiEbrhqLGyQbIhuNGzMaIRsjG44bMRqMGy4ajxuvGiQbMxqNGyYbjxuwGq8aIxuxGrMakBuzGrUakRuQG7UauBo2GpIbtBqTG7YatRonG5EbtxorG9sZthqTG7kalBt9GSkbKht9GZQbNho3GpIbLBs4GrwauxqVGy0b3hktGy4blhuXGzoaMRs6GpcbNRu+GjMbNBvhGZgbNRuZG+AZmBvhGTYbmRs8GuAZNhviGZob4hk4G5obNxubG+QZ5BmbGzobORvlGb8anBs/GsAawRqdGz4a5xk/GpwbOxvpGZ4bQBrDGp8bPBueG+kZQBqfG6AbQRpAGqAboRtBGqAboRvFGkEaxxqiG+wZ7BmiG6Mbxxo9G6IboxtDGuwZRxqkG0EbRxrIGqQbThrTGqUbQhtOGqUbphvLGsoaQxvLGqYbRBunG80azhrNGqcbqBvPGs4a0BrPGqgbqRvQGqgbRRvQGqkbRhtFG6ob0xrVGqsb0RqsG9Qa1xqtG1YaVhqtG0QbRhuqG0cb1RrYGqsbqxvYGq4bSBvUGqwbSRutG9ca2BpLG64b2hqvG0kbSxvcGrAb2hrdGq8brxvdGlMb3BpQG7AbUxvdGuAa4RpPG7Eb3xpRG7Ib4RqxG+MasRuzG+MaUhvkGrQb3xqyG+Uashu1G+UaUxviGrYb4xqzG1Yb5BpYG7Qb4hpUG7YbVBtZG7cbtxu2G1QbVRtWG1obuBvlGrUb5Rq4G1cbuRtaG1YbWBtbG7obVxu4G1wbtxtZG7sbuBu8G1wbWRtdG7sbWhu5G14bWxtfG7obuhtfG70bXBu8G2AbuxtdG74bvBu/G2AbXRthG74bYBu/G2IbXhu5G2MbuRvAG2MbXxtkG70bvRtkG8EbvhthG8IbYRtlG8IbYhu/G2YbvxvDG2YbYxvAG2cbwBvEG2cbZBtoG8EbwRtoG8UbZRtpG8IbwhtpG8YbZhvDG2obZxvEG2sbxBvHG2sbxRtoG8gbyRtqG8MbbRvKG8YbbRvGG2kbahvJG2wbyBtoG24bxxvLG28baxvHG28bbhsIG8gbyBsIG8wbbBvJGwMbyRtwGwMbbRsFG8obyhsFG3EbbxvLGwYbyxtyGwYbCBsHG8wbzBsHG80bcBvOG2UZcRsJG88bBxuhGs0bzhufGmUZoBoLG88bzxsJG6AachuiGskZDBtoGXUbcxvQG8oZ0Bt2G8oZEBt1G2kZIRoPG9Eb0RsPG9Ib0hsTG3kb0hsPGxMb0xt4GxIbFBvUGxUbFRvUG9Ub1ht3GxcbGBt4G30bFRvVG34bFxt7G9YbexvXG9Yb2Bt+G9UbgBvZG3obfBt9G9obfxt+G9gb2xt/G9gb3BvXG3sb3Rt8G9obfxvbG94b3xvcG3sb4BvZG4Ab4RveG9sbexsbG98bfBviG4EbfBvdG+Ib4xvgG4AbfxveG4Ib3xuGG+QbGxuGG98b4hvlG4EbgBsaG+Mb3hvmG4Ib5BuGG+cb5RvoG4Eb6BuDG4Eb4xsaG+kbGhscG+kb6huCG+Yb6huEG4IbhhuFG+cb5xuFG+sb6BvsG4MbHBuHG+kb6hvtG4QbiBvrG4UbiRuDG+wbhxuKG+kbixuEG+0b7hvrG4wbjBvrG4gbiRvsGyIbixvtGyQb7RvvGyQbjxskG+8bjBsxGiUbjRvwGyYbjhsjG/EbjxvyG7AaJhvwG7IaIxuzGvEb8hu3GrAaJRu4GpIbshrwG/Mb9Bu0GrIa9BuyGvMb9BuTG7QakRsnG/UbuRqTG/Yb9hsoG7kaKhv3GzUaJxs1GvUbNRr3G/UbNBooG/gbNBr4Gykbkhs3GiwbKxu7GroavBrdGS8bLhuWGzoaORowG/kb+hsxG5cb+RswGzIb+hv7GzEbMRv7GzMbMhu9Gvwb/Bu9Gv0bNBv9G70a/hs1GzMbmRs1G/4bmRs3Gzwamxv/GzobOhv/GwAcPhqdG78aABzAGjobABycG8AaARznGZwb5xkBHMMaxBoCHDwbxBpCGgMcQBsEHEIaQhoEHAMcQxqjGwUcPhsGHD0bQRsHHD4bPhsHHAYcpBvIGggcyBo/GwgcxhoEHEAbQxoFHMYapBsHHEEbQhsJHMoaCRymG8oapxsKHM4aChyoG84apRsLHEIbCRxCGwscQxumGwwcQxsMHNEaRRupG6ob0xqrGw0c0xoNHKUb0RoMHKwbrRunG0QbRxuqGw4crhsNHKsbrBsPHEgbrRtJGxAcERxHGw4cRxsRHEobSBsSHEwbDxwSHEgbSRuvGxAcEByvGxMcShsRHE0bSxuwG64bsBsUHK4bTBsSHE4bFRxPGxEcERxPG00bFhxOGxIcrxtTGxMcUxsXHBMcTxsVHBgcsBtQGxQcFBxQG1IbThsWHFEbsRtPGxgcURsWHLIbFxxTGxkcGByzG7EbUhu0GxocshsbHLUbUxu2GxkcHBxWG7MbGhy0Gx0cGRy2G7cbGxweHLUbtRseHLgbtBtYGx0cVhscHLkbWBu6Gx0ctxu7Gx8cIBwdHLobuhu9GyAcuBshHLwbuxu+Gx8cIhy5GxwcvBshHL8bIRwjHL8buRsiHMAbIhwkHMAbvRvBGyAcIBzBGyUcvhvCGx8cIxwmHL8bvxsmHMMbHxzCGyccwBskHMQbwRvFGyUcJRzFGygcwhvGGyccJxzGGykcJBwqHMQbJhwrHMMbxBsqHMcbyBsoHMUbwxsrHMkbxhvKGykcKhwsHMcbyBstHCgcKxwuHMkbKRzKGy8cxxssHMsbLRzIGzAcLhwxHMkbLxzKGzIcLBwzHMsbyBvMGzAcyRsxHHAbyhtxGzIcyxszHHIbMBzMG80bzhtwGzEcMhxxG88bMxw0HHIbzRuhGjUczhtzG58achs0HKIaoRoMGzUcoho2HA0bDhsNGzYcdBshGtEbEhsRGzccERt2GzccDhs4HBQbFBs4HNQbEBt3GzkcORx3GzocOhx3G9YbOxx4GzwceBvTGzwc0ht5Gz0cPhzVG9QbPxx9GzscOxx9G3gbeRt6Gz0cehtAHD0c1Rs+HEEcQhzWG9cb1xtDHEIcfRs/HEQcehtFHEAc2BtBHEYcRxzYG0YcQRzYG9UbSBxDHNcbfRtEHNobehvZG0Uc2RtJHEUcShxEHEscRBxKHNob2xvYG0ccTBzbG0cc1xvcG0gcSBzcG00cThzaG0ocTxxJHNkb3BvfG00cTRzfG1Ac3RvaG04c3RtOHFEc2RvgG08cTxzgG1Ic2xtMHOEbTBxTHOEb3xvkG1AcUBzkG1Qc3RtRHOIbVRxSHOMb4xtSHOAb4RtTHN4bURzlG+IbURxWHOUb3htTHOYb5xtXHFQc5BvnG1Qc5RtWHOgb4xvpG1Uc6RtYHFUc6hvmG1McWRzqG1Mc5xvrG1ccVhzsG+gb6htZHO0b6xvuG1ccVhxaHOwb6RuKG1gcihtbHFgc7xvtG1kcIhvsG1ocIRtcHFscWxyKGyEb7huMG10cIhtaHI0bWhxeHI0bIRuOG1wc7xtfHI8b8BuNG14cjhvxG1wcjBslG10cXRwlG2AcjxtfHPIbJRuSG2AcYBySG2EckBvxG7Ma8hsrG7caYRySG2IcYxyTG/QbkhssG2Ic9huTG2McKxtkHLsaZByVG7salRtlHC0bvBovG2YcLRtlHC4bLhtnHJYbLxs5GmgcORr5G2gc+RsyG/wb+xv+GzMbNBuYG2kcmBs2G2kcaRw2G5obmRtqHDcbahxrHDcbmxs3G2scmhs4G2wcbBw4Gzkbaxz/G5sbORu/Gm0cbRy/Gp0bnRvBGm4cARycG28ccBxuHMEacBzBGsIacBzCGjsbwxoBHHEcwxpxHJ8bPBtyHJ4bAhxyHDwbcxzFGqEbAhzEGnQcxBoDHHQccxx1HMUaxhoFHAQcoxt2HAUcoht2HKMboht3HHYcPRt3HKIbPRt4HHccBhx4HD0bxRp1HD8bChx5HKgbeRypG6gbpRsNHAscDRx6HAscehx7HAkcehwJHAscphsJHHscfBymG3scDBx8HH0cDBymG3wcDBx9HKwbpxutG34cfxwKHH4cfhwKHKcbeRwKHH8ceRyAHKkbqhupGw4cqRuAHA4cgRx6HA0crBt9HA8cEBx+HK0bgByCHIMcgByDHA4cDhyDHBEcDRyuG4QchByBHA0cDxyFHBIcfRyFHA8cfhwQHIYchhwQHBMcrhsUHIQchxwVHIMcgxwVHBEcFByIHIQciRwWHIUchRwWHBIcExwXHIYcFxyKHIYcGBwVHIccUhuIHBQcGByHHIscUhsaHIgcshsWHIkcjByyG4kcjRyKHBccGRyNHBccixyzGxgcGhyOHIgcGxyyG4wcixyPHLMbkByOHBockRyNHBkcHByzG48ckhwbHIwcGhwdHJAcGRy3G5EcGxySHB4ckRy3G5McjxyUHBwckBwdHJUctxsfHJMcHhwhHLgbkxwfHJYclBwiHBwcHRwgHJUclxyVHCAcIRyYHCMcIBwlHJccIxyYHCYcIhyZHCQcJRwoHJccJxwpHJocJByZHCocJhyYHCscmRybHCoclxwoHJwcnRyaHCkcnRwpHJ4cnxwsHJscmxwsHCocKBwtHJwcKxygHC4cKRwvHJ4cLByfHDMcMRxzG84bMhzPG6EcMxyiHDQczxsLG6EcoRwLG3QbNByiHKIaohw2HKIaNRwMG6McDBt1G6McNhykHA4boxx1GxAbpBw4HA4bNxylHBIbEhulHNMb0RvSG6YcOhzWG6ccPByoHDsc1BupHD4c1htCHKccQhyqHKccqxw/HKgcqBw/HDscQBysHD0crBytHD0crhw+HKkcqhxCHK8csBw/HKscQByxHKwcPhyuHLIcPhyyHEEcQhxDHK8crxxDHLMcPxywHEQcRBywHLQcsRxAHLUcQRy2HEYcshy2HEEcRBy0HEsctBy3HEscQBxFHLUctRxFHLgcthy5HEYcuRxHHEYcQxxIHLMcsxxIHLocRRxJHLgcuRy7HEccSxy3HEoctxy8HEocuBxJHL0cRxy7HEwcSBxNHLocuhxNHFAcvBxOHEocUhy9HE8cTxy9HEkcVBy+HFAcThy8HFEcvxxTHLscuxxTHEwcVRy9HFIcVRzAHL0cVBzBHL4cURy8HFYcvBzCHFYcUxy/HMMcVxzBHFQcWBzEHMAcWBzAHFUcUxzDHFkcxRzBHFccwhzGHFYcVxzuG8Uc7hvHHMUcVhzGHFocxhzIHFocWRzJHO8b7hvKHMccXhxaHMgc7htdHMoc7xvLHF8czBzwG14c8RvNHFwczBzOHPAb8hvPHCsb8BvOHPMbzRzxG5Ab0BzNHJAbKxvPHGQc8xvRHPQbkRvSHJAbkBvSHNAc0RxjHPQbkRv1G9Ic9Rv3G9Mc0xzSHPUbKBv2G9Qc9hvVHNQcKBvUHPgbKRv4G9YcKRvWHJQbKhuUG9ccKhvXHPcbLBtmHGIclRtkHGUcLBu8GmYcZRxnHC4bLxtoHGYcZxzYHJYblhvYHJcb+Rv8G9kc/Rs0G9oc/hvbHJkbNBtpHNoc3BwAHP8b3RxtHJ0bABzcHJwb3RydG24cbxzeHAEcARzeHHEc3xxwHDsbOxueG98cAxzgHHQc4BwDHAQceBwGHOEcCBw/G+IcPxt1HOIcBRzjHAQcdhzjHAUcBxzhHAYcBxzkHOEcpBvlHAccBxzlHOQc5RykGwgcehyBHHscgRzmHHscfBx7HOcc5xx7HOYcfBznHH0cfxx+HOgceRx/HOkc6Rx/HOgcgBx5HIIceRzpHIIcfRznHIUcfhyGHOgc5hyBHOoc5xzmHOoc6RzoHOscghzpHIcchxzpHOscghyHHIMchByIHIEc6hyBHIgc5xzqHIkc5xyJHIUchhyKHOgc6xzoHIoc6hyIHOwciRzqHOwc6xyKHO0cixyHHO0chxzrHO0cihyNHO4c7RyKHO4ciByOHO8c7ByIHO8ciRzsHPAciRzwHIwcixztHPEcixzxHI8cjBzwHJIckRzuHI0cjhyQHO8c8hySHPAckRyTHPMc8xzuHJEc8Rz0HI8clByPHPQc9RzvHJAc8xyTHPYckByVHPUc8hweHJIcHhzyHCEckxyWHPYc9xyUHPQc9RyVHPgclBz3HCIc9xz5HCIclhwfHPoclRyXHPgcHxwnHPocmBwhHPsclxz8HPgc+hwnHP0cIhz5HJkc+Rz+HJkcJxyaHP0cmBz/HCsclxycHAAd/xwBHSscmhydHAIdnBwDHQAdKxwBHQQdoBwrHAQdnxybHAUdBR2bHAYdnBwtHAMdAx0tHAcdBR0IHZ8cLRwwHAcdCR0uHKAcCh2eHC8cBx0wHAsdLhwJHTEcLxwyHAodnxwIHTMcCB0MHTMcCx0wHA0dCR0OHTEcCh0yHKEcDB2iHDMcMBzNGw0dMRwOHXMbzRs1HA0dDh3QG3MbDR01HKMcDx2hHHQbohwQHTYcORwRHRAbER2jHBAbOhwSHTkcPBzTG6UcEx2mHNIbPBylHBQd0hs9HBMdPRwVHRMdOBwWHdQbOhynHBIdpxwXHRIdPBwYHagcFB0YHTwcrRwZHRUdPRytHBUdGh2pHBYdFh2pHNQbFx2nHBsdqBwYHRwdGR2tHB0dqRwaHR4dpxyqHBsdGx2qHB8dqBwcHascHB0gHascrRysHB0dHR2sHCEdqRweHa4cHh0iHa4cqhyvHB8dqxwgHbAcrByxHCEdrhwiHbIcrxyzHB8dHx2zHCMdsBwgHbQctRwhHbEcJB2yHCIdthyyHCQdIB0lHbccIB23HLQctRy4HCYdIR21HCYdthwkHbkcsxy6HCMdJB27HLkctxwlHbwcvBwlHScdwBwmHb0cJh24HL0cUBy+HCMdIx26HFAcJB2/HLscvxwkHcMcvBwnHcIcwhwnHcYcwxwoHVkcxBxYHCkdWRwoHckcWxwqHSkdKR1YHFscyRzLHO8bWxxcHCodKh1cHCsdyxwsHV8cXBzNHCsdXRxgHMocyhxgHC0dXxwsHfIbzxzyGywdYBxhHC0d8xvOHC4dLh3OHC8dMB0tHWEcZBzPHDEdYRxiHDAd8xsuHdEcMB1iHDIdMx1jHNEcYxwzHfYbMR00HWQc9hszHdUcNR33G9ccNR3THPcbNh2UG9Yc1xyUGzYdYhxmHDIdNx1lHGQcNx1kHDQd2BxlHDcd2BxnHGUcOB1mHGgcaBz5GzkdOh2XG9gcOR35G9kcOh36G5cb+hs6HfsbOx3ZHPwb/Bv9Gzsd+xs8Hf4bOx39G9oc/hs8Hdsc2hxpHD0d2xw+HZkbmRs+HWocaRyaGz0dmhs/HT0dahxAHWscmhtsHD8d/xtrHEAdQR1sHDkbORttHEEdQh3cHP8bnBvcHG8c3hxDHXEccRxDHUQdchzfHJ4bRB2fG3EcoBtEHXMcRB2gG58bAhxFHXIccxyhG6AbAhx0HEYdAhxGHUUdRx11HHMcBBxIHeAcSB0EHEkd4xx2HEoddxxKHXYceBzhHHccRx3iHHUc4xxJHQQc7xxLHewcSx1MHewc8BzsHE0dTR3sHEwd8BxNHfIc7hzzHE4d7RzuHE4d8RztHE8d8RxPHfQc7xz1HEsd8xz2HE4d7RxOHVAdTx3tHFAd9BxPHfccUR1LHfUcUh3yHE0d8hxSHSEcUx1OHfYc9xxPHVQd9Rz4HFEd9hyWHFMdlhz6HFMdUh37HCEcUh1VHfscUx36HFYd9xxUHVcdVx35HPccUR34HPwc+hz9HFYd+RxXHf4cmBz7HP8c/xz7HFUd/RyaHAId/hwGHZkcAB38HJccmRwGHZscAh2dHFgdWB2dHFkdnRyeHFkdCR2gHAQdWR2eHAodCh2hHA8dDB0QHaIcDR2jHFod0BsOHVsd0BtbHXYbDx10G1wdEB1dHTYcWh2jHBEddhtbHTccWx1eHTccdBvRG1wdXB3RG6YcNhxdHaQcpRw3HF4dER05HF8dYB2lHF4dEx1hHaYcOBykHGIdXx05HBIdpRxgHWMdFh04HGIdXx0SHWQdFB1jHWUdpRxjHRQdZh1hHRUdYR0THRUdFh1iHWcdEh0XHWQdZB0XHWgdFB1lHRgdZR1pHRgdZh0VHRkdZh0ZHWodFh1nHRodZx1rHRodFx0bHWgdaB0bHWwdaR0cHRgdHR1qHRkdGh1rHR4dHx1sHRsdHB1pHSAdHR0hHWodHh1rHSIdax1tHSIdIR1uHWodIx1vHWwdbB0fHSMdIB1pHXAdIh1tHSQdIB1wHSUdIR0mHW4dJB1tHXEdIx2+HG8dbx2+HHIdcB0nHSUdJh3AHG4dJB1xHcMcJx1wHXMdwBx0HW4dwBzEHHQdwxxxHXUdvhzBHHIdwRx2HXIdJx1zHcYcdB3EHCkdwxx1HSgdcx13HcYcwRzFHHYdKB11Hckcxxx2HcUcdx3IHMYceB3IHHcdyRx1HcscdR15HcscxxzKHHYdyhx6HXYdyBx4HV4cXhx4Hcwcyxx5HSwdex0sHXkdyhwtHXodKx3NHHwdfB3NHH0dLx3OHMwcLB17Hc8cfh16HS0dzxx7HX8dzRzQHH0dzxx/HTEdMB1+HS0dgB19HdAcfx2BHTEd0BzSHIAdgh3RHC4dgx2AHdIcgR00HTEdgh0zHdEc0hzTHIMd+BvUHIQd1hz4G4QdZhw4HTIdOh2FHfsbPB37G4Udahw+HYYdahyGHUAdQR0/HWwc/xtAHYcdhx1CHf8bQR1tHIgdbRzdHIgd3ByJHW8cbxyJHd4cih1wHN8cRh10HOAc4xxKHUkd4RzkHIsdCByMHeUcjB0IHOIcSx1RHY0dSx2NHUwdTR1MHY4dTR2OHVIdTx1QHY8dTx2PHVQdTh1THZAdkB1QHU4dVB2PHVcdUR38HJEdkR2NHVEdkh1SHY4dUh2SHVUdUx1WHZMdkx2QHVMdlB1XHY8dVh39HJMdkR38HJUdVR2SHf8cVx2UHf4clR38HJYdkh2XHf8cAh2YHf0c/RyYHZMd/hyUHQYdlB2ZHQYd/BwAHZYdAB2aHZYd/xyXHQEdmB0CHZsdAh1YHZsdnB0GHZkdAB0DHZodAR2dHQQdnB0FHQYdAx2eHZodnx0FHZwdAx0HHZ4dnx0IHQUdnh0HHaAdBB2hHQkdnx2iHQgdBx0LHaAdWR0KHaMdCB2iHQwdCx0NHaAdoB0NHaQdCR2lHQ4doR2lHQkdCh0PHaMdDB2iHRAdoh2mHRAdpB0NHVodWx0OHaUdph1dHRAdpx1aHREdXh1bHagdqR2qHaYcqh1cHaYcpBxdHasdpx0RHawdrR2sHV8drB0RHV8dXh2oHWAdqB2uHWAdphxhHakdqR1hHa8dYh2rHbAdYh2kHKsdrR1fHbEdYx1gHa4drx1hHbIdYh2wHbMdaB2xHWQdZB2xHV8dtB1jHa4dZR1jHbQdZh2yHWEdYh2zHWcdaR1lHbQdtR1mHWodsx1rHWcdbB22HWgdaR20HXAdtB23HXAdah1uHbUduB1rHbMdbR1rHbgdbB1vHbYduR21HW4dbR24HXEdcB23Hbodth1vHXIdbh10Hbkdch27HbYdcB26HXMdcR24Hbwduh29HXMdcR28HXUdch12HbsddB0pHbkdcx29HXcduR0pHb4ddh2/HbsdvR14HXcdKR0qHb4ddR28HXkdvB3AHXkddh16Hb8dvR3BHXgdKh0rHb4dvx16HcIdeB3BHcwcKx18Hb4deR3AHXsdzBzBHS8deh1+HcIdwR3DHS8dLh0vHcMdMB3EHX4dLh3DHYIdMB0yHcQdxR0zHYIdMx3FHdUcNR3GHdMcxh2DHdMcgR3HHTQd1RzFHcgd1BzVHMkd1RzIHckdhB3UHMkd1hyEHcodNh3WHModNR3XHMsdyx3GHTUdNB3HHTcdxx3MHTcdMh04HcQdOB3NHcQdNx3MHdgcOB1oHM0dzh3YHMwdaBzPHc0daBw5Hc8dzh06HdgcOR3ZHM8dzx3ZHNAd2Rw7HdAdhR3RHTwd0B07HdId2hzSHTsd0x3SHdocPR3THdocPB3RHdsc0R3UHdsc2xzUHT4dPR0/HdUd1h1AHYYdQB3WHYcdiB3dHNcd3BxCHYkd1x3dHG4c1x1uHNgd3hyJHdkdcBzYHW4c3hzZHUMd2B1wHIod3xzaHYodQx3bHUQdchzaHd8cRR3aHXIcRB3bHdwd3B1zHEQd3B1HHXMcSB3dHeAcjB3iHEcdSR3dHUgd3h1JHUoddxzeHUod3x3eHXcc4RzfHXcc4B3fHeEcix3gHeEc4R2LHeQc5RzhHeQcjR3iHUwdTB3iHY4djR2RHeMd4h2NHeMdjh3iHeQdjh3kHZIdUB2QHeUdjx1QHeYdUB3lHeYdjx3mHZQdlR3jHZEdkh3kHecdkB2THegd6B3lHZAdkh3nHZcdkx2YHekd6R3oHZMdlR2WHeod6h3jHZUd6x2UHeYdlB3rHZkdlh2aHeodAR2XHewd7B2XHecdmB2bHe0dmB3tHekd6x2cHZkd7B2dHQEdWB3uHZsdWB1ZHe4dBB2dHaEd7h1ZHe8d8B2iHZ8dox3vHVkd8R3vHaMdoh3wHaYdox0PHfEd8R0PHVwdph3yHV0d8x1aHacdqx1dHfIdrR2xHawdqB30Ha4d9R2zHbAdaB32HbEdrh30HbQd9B33HbQdsh1mHfgdsx31HfkdaB22HfYdZh21Hfgd9h22HfodtB33Hbcd9x37Hbcdsx35Hbgd+B21Hfwd+R39HbgdtR25Hfwdtx37Hbod+x3+Hbodth27Hfod+h27Hf8d/R28Hbgduh3+Hb0d/B25HQAe/R0BHrwduR2+HQAeux2/Hf8d/x2/HQIeAx69Hf4dvB0BHsAdAx7BHb0dAB6+HQQeAh6/HQUevx3CHQUeAx4GHsEdvh18HQQewB0BHgcewB0HHnsdfB19HQgeBB58HQgewh1+HQUeCR7BHQYefR0KHggeex0HHn8dBx4LHn8dfh0MHgUeCR7DHcEdfh3EHQwefR2AHQoeCh6AHQ0eCx6BHX8dCx4OHoEdxB0PHgwegB2DHQ0egx0QHg0egR0OHscdgx3GHRAeyB3FHREeyh2EHckdNh3KHRIe1xw2HRIeyx3XHBIexB3NHQ8ezh0THjodEx4UHjodhR06HRQehR0VHtEd0x09HRYePR3VHRYehh0+HdQd1R0/HRcePx1BHRceFx5BHRgeGB5BHYgdiR1CHRkeiR0ZHtkdQx3ZHdsd2h1FHRoeRR0bHhoeRR1GHRseRh0cHhsejB1HHR0e3B0dHkcdRh3gHBwe3R0cHuAcSR0eHt0dSR3eHR4eix3hHeAd5B3iHR8e5B0fHucd4x3qHSAe4h3jHSEeIR7jHSAeHx7iHSEe6R0iHugd5R3oHSMeIx7oHSIe5h3lHSQeJB7lHSMe5h0kHusdHx4lHucd5x0lHuwd7R0iHukd6h2aHSYeIB7qHSYemh2eHScemh0nHiYe7B0lHigeKB6dHewdmx3uHSke7R2bHSkeKh6cHesdnB0qHp8dnh2gHSsenh0rHiceLB6dHSgenR0sHqEd8B2fHSoe7h3vHS0eKx6gHS4eoB2kHS4eoR0sHqUdLB4vHqUd7x3xHS0e8B0wHqYd8x0uHlodLh6kHVodpR0vHlsdLx4xHlsd8R1cHTIeMB7yHaYd8x2nHTMeqB0xHjQeWx0xHqgdXB2qHTIeqx3yHTUepx2sHTMeMx6sHTYeqB00HvQdNB43HvQdqR2vHaodqh2vHTgesB01HjkesB2rHTUerB2xHTYerx2yHTge9R2wHTkesR32HTYeNh72HToesh34HTge9B03HvcdNx47HvcdOB74HTwe9R05HvkdOR49Hvkd9h36HToeOh76HT4e9x07Hvsd+B38HTwePB78HT8e+R09Hv0dOx5AHvsdPR5BHv0d+x1AHv4d+h3/HT4eQB5CHv4dPx78HUMePh7/HUQe/B0AHkMe/R1FHgEeQR5FHv0d/x0CHkQe/h1CHgMeQh5GHgMeRR5HHgEeAB4EHkMeAh4FHkgeAh5IHkQeAx5GHgYeSR5DHgQeBx4BHkceSh4HHkceRh4JHgYeBB4IHkkeBx5KHgseDB5LHgUeCR5MHsMdDB4PHkseTB6CHcMdTR6CHUwegh1NHsUdER7FHU0eyB0RHk4eyB1OHskdyh3JHU8eEh7KHU8eEh5PHlAeyx0SHlEeEh5QHlEexh3LHVEeUh7HHQ4exx1SHswdDx7NHVMeUh7OHcwdzR3PHVMezx1UHlMeEx7OHVIezx3QHVQeFR6FHRQeFR7UHdEdhh3UHVUehh1VHtYd1h1WHocdQh1WHhkehx1WHkIdVx6IHdcdih3aHdgd2x3ZHVgeWR6MHR0eWh4eHt4dWx5aHt4d3x1bHt4dXB7fHeAdXR5cHuAd4R1dHuAdXh5dHuEd5RxeHuEdXx5eHuUcjB1fHuUcJh5gHiAeIR4gHmEeYR4gHmAeHx4hHmIeYh4hHmEeHx5iHiUe7R1jHiIeIx4iHmQeZB4iHmMeJB4jHmUeIx5kHmUeZR7rHSQeZh4lHmIeKB4lHmYe7R0pHmceYx7tHWceZR5oHusd6x1oHioeaR4oHmYeaR4sHigeah4qHmgeKh5qHvAdJx4rHmseLR4pHu4dKx4uHmseLR7xHWwe8B1qHjAeLh7zHW0ebh4xHi8e8R0yHmweMB5vHvIdbB4yHnAebR4zHnEebR7zHTMeMR5uHjQebh5yHjQeMh6qHXAecx41Hm8eNR7yHW8ecB6qHXQedR5xHjMeNh51HjMeNB5yHjcedB6qHTgeNR5zHjkeOR5zHnYedB44HnceNh46HnUech54HjceeB47HjceOB48HncePR45HnYedR46Hnkeeh49HnYeOh4+Hnkedx48HnseeR4+HnweeB59HjsePB4/HnseOx59HkAeeh5BHj0eex4/Hn4eeh5/HkEeQh5AHn0eQx5+Hj8ePh5EHnwefB5EHoAegR5CHn0egh5+HkMeQR5/HkUefx6DHkUeQh6BHkYeRx5FHoMehB5HHoMeRB5IHoUehR6AHkQehh5GHoEegh5DHoceQx5JHoceiB5HHoQeiB5KHkceSB6JHoUeih5GHoYeRh6KHgkeSR4IHoseix6HHkkejB5KHogeSB4FHokeCB6NHosejh6JHgUeCR6KHo8eCB4KHo0ekB5KHoweSh6QHgseBR5LHo4eCh6RHo0ekh4JHo8eCR6SHkweCh4NHpEekx4LHpAeCx6THg4eDR6UHpEeSx4PHpUeTB6SHpYelh5NHkweDR4QHpQekx6XHg4eEB7GHZgeEB6YHpQeER5NHpkeTh4RHpkemh7GHVEemB7GHZoemx7JHU4eTx7JHZseDh6XHlIelx6cHlIeUx6VHg8enB6dHlIeUh6dHhMeVB7QHZ4eFB6fHhUe0B3SHZ4eFR6gHtQdoB5VHtQdFh7VHaEe1R0XHqEeFx4YHqIeVh7WHaMeGB6IHaIeoh6IHVce2R0ZHqQe2R2kHlge2B3aHaUe2h2mHqUeWB6nHtsd2h0aHqYeGh6oHqYepx6pHtwd2x2nHtwdGh4bHqoeGh6qHqgeqx4dHqkeqR4dHtwdGx4cHqoeqx5ZHh0erB4cHt0d3R0eHqweHh6tHqweHh5aHq0e3x2uHlse3x1cHq4eWR5fHowdJh4nHq8eJh6vHmAeZh5iHrAeaR5mHrAeKR6xHmceYx5nHrEesh5oHmUeaB6yHmoesx6vHmseax6vHicetB5pHrAeaR60HiweKR4tHrUetR6xHikeLB60Hi8eLR5sHrUeMB5qHrIeth4wHrIeax5tHrceLh5tHmsetB5uHi8etR5sHrgebx4wHrYeuR5vHrYebB5wHrgebR5xHrcetx5xHroech5uHrsevB64HnAebx65HnMedB68HnAevR5zHrkeuh5xHnUecx69HnYedx6+HnQedB6+Hrweuh51Hr8ech67Hngeux7AHngedR55Hr8eex6+Hncedh69HnoevR7BHnoefR54HsAewh59HsAefB6/Hnkewx6+HnsexB7DHnsexR6/Hnweex5+HsQeeh7BHsYeeh7GHn8exx59HsIeyB7HHsIeyR7DHsQeyh7FHnwefB6AHsoefR7HHoEefh6CHsQefx7GHoMexB6CHsseyx7JHsQegx7GHswezR7FHsoezh7HHsgeyh6AHs8ezx7NHsoehB6DHswegB6FHs8e0B7HHs4egR7HHoYexx7QHoYegh6HHssehx7RHsse0h6EHswe0x6EHtIehB7THogehR6JHtQe1B7PHoUe1R6GHtAehh7VHooehx6LHtYe1h7RHoceiB7THtce1x6MHoge2B7UHoke2R6KHtUeix6NHtoe2h7WHose2x6MHtceiR6OHtgejx6KHtke2x6QHoweSx7cHo4eSx6VHtwe3R5NHpYe3R6ZHk0eTx7eHlAeUB7eHlEemh5RHt4eUx7fHpUeUx5UHt8e4B7fHlQenR7hHhMeVB6eHuAeFB4THuEenh7SHeIeoB4VHp8e0h3THeIe4h7THeMe4x7THRYe4x4WHqEeoR4XHuQeVR6jHtYdFx6iHuQeVh6jHuUe5R4ZHlYeGR7lHqQe5h5XHtcd5h7XHdgd2B2lHuYeqh4cHuce5x4cHqwerR5aHugeWh5bHugeXB5dHuke6R5dHl4erh7oHlse6R6uHlweYB6vHuoeYR5gHuse6x5gHuoeYh5hHuwe7B5hHuseYh7sHrAesR7tHmMeZB5jHu4e7h5jHu0eZR5kHu8e7x5kHu4eZR7vHrIerx6zHuoe6h6zHvAe8B7rHuoe8R7sHuse8R7yHuwe7B7yHrAesB7yHrQesR61HvMe9B7tHvMe8x7tHrEe7h7tHvQe7h71Hu8esh7vHrYeth7vHvUeax63HrMetx7wHrMetB7yHm4etR64HvMe9R65HrYe8B63HvYe8B72Hvce8R74HvIe8h74Hrse8h67Hm4e+R70HvMe+h71Hvse9R76Hrke9h63Hroe/B73HvYeuB68HvMe+R7zHrwevR65Hvoevx72Hroevx79HvYe/B72Hv0eux74HsAevB6+HsMe+R68Hv4e/h68HsMe+x75Hv4e+h77Hv8e+h7/Hr0evR7/HsEewB74HsIe/B79HgAf+B78HgEfAR/8HgAfwh74HgEf+x7+HgIf/x77HgIf/R6/HsUewh4BH8gewR7/HsYe/h7DHske/R7FHgMfAB/9HgMf/h7JHgQfAh/+HgQf/x4CHwUf/x4FH8YeAR8AHwYfyB4BHwYfxh4FH8weAx/FHs0eyB4GH84eyR7LHgcfBB/JHgcfzR7PHggfAx/NHgkfCR/NHggfAB8DHwofCh8DHwkfBh8AHwsfCx8AHwofzh4GHwwfDB8GHwsfzh4MH9Aeyx7RHgcfBB8HHw0fAh8EHw4fDh8EHw0fBR8CHw8fDx8CHw4fzB4FH9Ie0h4FHw8fCB/PHhAfEB8JHwgfCx8RHwwf0B4MHxIfEh8MHxEf0B4SH9Ue0R7WHhMfFB8HHxMfEx8HH9EeDR8HHxQfDx8VH9Ie0h4VH9Me1B4QH88e1h7aHhYfFh8TH9Ye2B4XH9QeEB/UHhcf1x7THhgf2x7XHhgfjh7cHhkfGR/YHo4eGh+PHtkejx4aH5IejR6RHhsfGx/aHo0eHB+QHtsekB4cH5MeGR/cHh0fHh+SHhofkR6UHhsflh6SHh4fHx+THhwfIB+WHh4flh4gH90elB6YHiEfGx+UHiEf3B6VHh0fmB6aHiIfIR+YHiIfHx+XHpMeIx+ZHt0eTh6ZHiMfTh4jHyQfmx5OHiQfTx6bHiUfmx4kHyUf3h5PHiUfmh7eHiYfIh+aHiYfJx+XHh8flx4nH5welR7fHigfKB8dH5UeJx+dHpweKR8oH98e3x7gHikf4B6eHiofFB7hHp8e4R4rH58enh7iHiofKx8sH58eoB6fHiwfoB4sH1UeLB8tH1Ue4x6hHi4fLh+hHuQeox5VHi0f5B6iHi8fMB/lHqMeoh5XHi8fLx9XHjEfVx7mHjEfMh+kHuUeMx+kHjIfpB4zH1gepR6mHjQfMx81H6ceWB4zH6ceNR+pHqceNB+mHqgeqB42HzQfqB6qHjYfNh+qHuceqR43H6se5x6sHjgfOB+sHjkfOh9fHjsfOx9fHjwfXx5ZHjwfPB9ZHqseOR+sHq0ePR+tHuge6B4+Hz0frh4+H+ge6R4+H64eXh46H+keXx46H14e6x7wHvce9x7xHuse9B4/H+4e7h4/H/Ue+B7xHvce+R77HvQe+x4/H/Qe9R4/H/se+B73HvweCR8QH0AfCR9AHwofCh8RHwsfQB8RHwofFB9BHw0fDR9BHw4fDh8VHw8fQR8VHw4fQh9AH0MfQx9AHxAfRB8RH0AfRB9FHxEfER9FHxIfEx9GHxQfRh9HH0EfRh9BHxQfSB8VH0EfSB9JHxUfFR9JH9MeFx9KHxAfSh9DHxAfEh9FH9UeFh9LHxMfRh8TH0sfSR9MH9Me0x5MHxgfRR9NH9Ue1R5NH9ke2B4ZH04fTh8XH9geTx/ZHk0f2R5PHxof2h4bH1AfUB8WH9oeUR/bHhgf2x5RHxwfUh8cH1EfGR8dH1MfUx9OHxkfIB8eHxofIR9QHxsfHB9SHx8fIB9UH90e3R5UH1UfVR8jH90eIh8mH1YfVx/eHiUfJh/eHlcfHx9SH1gfWB8nHx8fWB9ZHycfJx9ZH50eWh+dHlkfnR5aH+EeKR/gHlsfKh9bH+AeKh/iHlwf4h7jHlwfLh/kHl0fLR9eH6MeXR/kHi8fMB+jHl4fXx8vHzEfMR/mHmAf5h6lHmAfNR9hH6keYR83H6keYh82H+ceYh/nHjgfNx88H6seYx84HzkfPR85H60ePh/pHmQf6R46H2QfQh9EH0AfRx9lH0EfZR9IH0EfRR9mH00fFx9OH2cfZx9KHxcfFh9QH2gfaB9LHxYfTB9pHxgfGB9pH1EfUB9qH2gfaR9rH1EfUR9rH1IfbB9nH04fTh9TH2wfbR8aH08fGh9tHyAfUB8hH2ofIB9tH1QfIR8iH2ofVB9uH1UfVh9vHyIfIh9vH2ofVR9wHyMfcB8kHyMfJB9xHyUfJR9xH1cfVx9yHyYfJh9yH1YfVh9zH28fdB9THx0fHR8oH3QfdR90HygfKB92H3UfKB8pH3YfWR93H1ofWx92Hykf4R5aHysfWh94HysfWx8qH3kfeB96HysfXB95HyofKx96Hywfeh97HywfXB/jHnwfLB97Hy0f4x4uH3wffB8uH10fex9eHy0fXR8vH18ffR/lHjAffh8yH30ffR8yH+Uefx8zH34ffh8zHzIfpR6AH2AfpR40H4AfgR+AHzQfMx9/HzUfNB+CH4EfNB82H4Ifgh82H2IfOR89H2MfYx89H4MfZB86H4QfOh87H4QfhR+EHzsfPB+FHzsfPh+DHz0fhh+DHz4fZB+GHz4fQx9KH4cfQx+HH0IfRB9CH4gfiR9EH4gfRB+KH0UfRB+JH4ofRR+KH2YfRh+LH0cfZR9HH4sfSB9lH4wfSB+MH0kfQh+HH40fiB9CH40fSx+OH0Yfix9GH44fZR+LH48fjB9lH48fSR+MH5AfSR+QH0wfSh9nH5Efhx9KH5EfTB+QH5IfTB+SH2kfTR9mH5MfTR+TH08fSx9oH5QflB+OH0sfkx+VH08fTx+VH20flh9oH2ofbR+VH1Qfbx+WH2oflR9uH1Qflx9sH1MfVR+YH5kfVR9uH5gfVR+ZH3AfcB9xHyQfcR+aH1cfVx+aH3IfVh9yH3Mfmx9SH2sfUx90H5cfUh+bH1gfnB9ZH1gfWR+cH3cfeB9aH3cfWx+dH3YfeR+dH1sfXx+eH10fnx8wH14fMB+fH30fMR+gH18fMR9gH6AfYR+hH6IfoR9hHzUffx+hHzUfYR+iHzcfox+CH2IfNx+kHzwfox9iHzgfpR+jHzgfOB9jH6UfYx+mH6Ufph9jH4MfpB+FHzwfpx+GH2QfhB+nH2Qfih+JH6gfih+oH2YfZh+oH6kfZh+pH5Mfjh+UH6ofqh+LH44flh+rH2gflB9oH6sfZx9sH6wfkR9nH6wfqR+tH5Mfkx+tH5Ufqx+WH64faR+SH68faR+vH2sfrR+wH5UflR+wH24flh9vH64fbh+wH7EfsR+YH24fcx+uH28fbB+XH7Ifsh+sH2wfsx+YH7EfmR+0H3AftB9xH3AftR9xH7Qfmh9xH7Ufrx+2H2sfax+2H5sftx+XH3QfWB+bH7gfdB91H7cfWB+4H5wfnB+5H3cfeB93H7kfnR91H3YfnR95H7ofeB+7H3ofeR9cH7ofuh9cH7wfvR96H7sfeh+9H3sfvB9cH3wfvB98H74ffB9dH74fXh97H78fXh+/H58fnh++H10fnh9fH6AfoB9gH8AfwR/AH2AfgB/BH2AfgB/CH8EfgB+BH8Ifgh/DH4Efwx+CH6Mfoh+kHzcfpx+EH8QfxR/EH4QfxR+EH4UfpB/FH4Ufxh+mH4Mfgx+GH8Yfxh+GH8cfxx+GH6cfix/IH48fyB+MH48fiB+NH8kfiR+IH8ofyh+IH8kfiR/KH6gfqh/LH4sfyB+LH8sfkR/MH4cfjR+HH80fzR+HH8wfyR+NH80fjB/IH84fkB+MH88fzx+MH84fkB/PH5IfrR+pH6gfsB+tH7EflB+rH9Af0B+qH5Qfkh/PH9Efkh/RH68frB/SH5Ef0h/MH5Ef0x+tH6gfrR/TH7Efcx9yH9Qfcx/VH64f1R+rH64fmB+zH9YfmB/XH5kf1h/XH5gfmR/XH7Qfmh+1H9gfmh/YH3Ifch/YH9Qf1B/VH3Mf2R+bH7Yfmx/ZH7gfuR+cH7gf2h+3H3UfdR+dH9ofuR/bH3gfnR+6H9ofeB/bH7sfvR+7H9sf3B+6H7wfvR+/H3sf3B+8H74fnx+/H90fnh/eH74fnh+gH94foB/AH94f3x99H58f4B9+H98f3x9+H30f4B/hH38ffh/gH38f4R+hH38fgR/iH8If4h+BH8Mf4x+iH+QfoR/kH6If5R/DH6MfxR+kH+Mfoh/jH6Qf5R+jH6Uf5h/lH6UfpR+mH+Yf5h+mH8YfxR/nH8QfxB/HH6cfqB/KH+gf6B/TH6gfyR/NH+kf6B/KH8kf1R/qH6sf0B+rH+ofqh/QH+sfyx+qH+sf0x/oH+wfsR/TH+0f7R/TH+wfsx+xH+0f7R/WH7Mf1x/uH7QftR+0H+4f7x+1H+4f2B+1H+8f7x/wH9gf1B/qH9Uf7h/XH9Yf1B/YH/Afsh/xH6wf8R/SH6wf8h+vH9Efrx/yH7Yfsh+XH/Efth/yH9kflx+3H/Mflx/zH/Ef2h/zH7cf9B+4H9kfuB/0H7kf9B/bH7kfuh/1H9of9h+9H9sf3B/1H7ofvx+9H/Yf3R+/H/Yf9x/cH74fvh/eH/cfnx/dH/gf+R/fH/gf+B/fH58fwB/6H94f+R/gH98fwB/BH/of+x/BH8If4h/7H8If/B/7H+If/R/8H+If/h//H+QfoR/+H+Qf4R/+H6Efwx/9H+If/R/DH+Uf/x/jH+QfACDlH+YfASDFHwIgAiDFH+MfxR8BIOcfAyDmH8YfBCADIMYfxh/HHwQgxB8EIMcf5x8EIMQfyR/sH+gfyR/pHwUg7B/JHwYg7B8HIO0f1h8IIO4f7x/uHwgg1B8JIOofCSDrH+of0B/qH+sfyx/rHwogyB/LHwogBSAGIMkf7B8GIAcg7R8HIAsgCyDWH+0fCCDWHwsgDCDwH+8f8B8MINQfCSDUHwwgCiDrHw0gzx/OHw4gzx8OINEfDyDIHwogDyDOH8gf0R8OIBAg0R8QIPIf8R8RINIfESDMH9If8x8SIPEf8h8TINkf8x/aHxIg9B/ZHxMg2h8UIBIg9R8UINofFSDbH/QfFiAUIPUf9h/bHxUgFyD2HxUg3B8WIPUf9x8WINwf3R/2HxcgFyD4H90f3h8YIPcf3h/6Hxgg+R8ZIOAf+x/6H8EfGSD+H+EfGSDhH+AfGiD8H/0f/h8bIP8fHCDjH/8f5R8dIP0fACAdIOUfHSAAIB4gHyABIAIg4x8cIAIgAyAAIOYfICDnHwEg5x8gIAQg6R8hIAUgBSAiIAYgIiAHIAYgCCALICMg7x8IICMgJCDvHyMgDCDvHyQgJSAMICQgDCAlIAkgCSAlIOsfIiAFICEgCyAHICIg6x8lICYgDSDrHyYgzB8nIM0f6R/NHyggKCDNHycgKCAhIOkfzh8PICkgzh8pIA4gzB8RICogKiAnIMwf8R8SICsgKyARIPEfECAsIPIf8h8sIBMgLSATICwgFCAuIBIgLiArIBIgLyATIC0gEyAvIPQf9B8vIBUgFiAuIBQgFyAVIDAgMSAWIPcfFyAwIDIgMSD3HxggFyAyIPgfMiAzIPkfMiD5H/gf+h80IBggMyAZIPkf+h/7HzQgNSA0IPsfGSA2IP4fNSD7H/wfGiA1IPwf/h82IBsgHSAaIP0fNyAaIB0g/x8bIBwgHCAfIAIgOCAeIAAgOCAgIDkgASA5ICAgHyA5IAEgOCAAIAMgBCA4IAMgICA4IAQgCyA6ICMgIiA6IAsgJCAjIDogOyAkIDogJCA7ICUgISA8ICIgPCA6ICIgJSA7ICYgDSAmID0gCiANID0gKCA+ICEgPCAhID4gCiA9IA8gPyBAICkgKSBAIA4gECAOICwgDiBAICwgESArIEEgKiARIEEgLSAsIEAgQiBBIC4gLiBBICsgLSBDIC8gRCBCIC4gLyBDIBUgRCAuIBYgRCAWIEUgRiAwIEMgQyAwIBUgFiAxIEUgMSBHIEUgMiAwIEYgRiBIIDIgMiBIIDMgRyAxIEkgSSAxIBggMyBIIEogGCA0IEkgSiAZIDMgSyBJIDUgNSBJIDQgSiBMIDYgGSBKIDYgTSA2IEwgTiA1IBogNiBNIBsgTSBPIBwgGyBNIBwgUCA3IB0gHiBQIB0gUCAeIFEgTyA5IB8gHCBPIB8gOCBRIB4gUiBRIDggOSBSIDggOiA8IFMgVCA6IFMgOiBUIDsgJiA7IFQgUyA8ID4gJiBUIFUgJiBVID0gKCBWID4gViAoICcgVyA+IFYgDyA9IFggDyBYICkgKiBBIFkgJyAqIFkgWiAnIFkgViAnIFogWCA/ICkgWSBBIEIgQCA/IFsgWSBCIFwgQCBbIC0gLSBbIEMgXCBCIEQgQyBbIF0gXCBEIF4gXyBdIFsgXiBEIEUgQyBdIEYgXiBFIEcgRyBgIF4gRiBhIEggYCBHIEkgYiBgIEkgYiBJIEsgYSBjIEwgSCBMIEogSCBhIEwgYyBkIEwgTiBLIDUgTCBkIE0gZCBlIE0gNyBOIBogZiBOIDcgUCBmIDcgZSBnIE8gTSBlIE8gUSBoIFAgUSBSIGkgaCBRIGkgaSBSIGcgZyBSIDkgTyBnIDkgVCBTIGogVyBrID4gUyA+IGsgaiBTIGsgbCBUIGogVSBUIGwgVSBsIG0gVSBtID0gbSBYID0gVyBWIG4gbiBWIFogWCBtIG8gcCBYIG8gWCBwID8gWSBxIFogPyBwIFsgWSBcIHEgWyBwIHIgcyBxIFwgWyByIF8gciB0IF8gXCBeIHUgcyBcIHYgdiBcIHUgdyBfIHQgeCBfIHcgdiB1IHkgXSBfIHggdSBeIGAgeSB1IGAgXSB4IEYgeSBgIHogRiB4IHsgRiB7IGEgeiBgIGIgeiBiIHwgfSBjIHsgYSB7IGMgfCBiIH4gfSB/IGMgSyBOIGIgTiB+IGIggCB+IE4gZCB/IIEgYyB/IGQggCBOIGYggiBmIGggZSCBIIMgZCCBIGUgUCBoIGYgaSCEIGgggyCEIGkgZyCDIGkgZSCDIGcghSBsIGogbiCGIFcgVyCGIGsgaiBrIIYghSBqIIYgbCCFIG0gbSCFIG8ghiBuIIcghSCGIIcgbyCFIIggWiBxIIkgWiCJIG4ghyBuIIkgbyCIIIogbyCKIHAgcCCKIHIgiSBxIHMgiyCJIHMgciCKIIwgciCMIHQgiyBzII0gjSBzIHYgdCCMII4gdyB0II4gjSB2II8gjyB2IHkgdyCOIJAgeCB3IJAgjyB5IHwgfCB5IHogeyB4IJAgkCB9IHsggCB8IH4gkSB8IIAgkiCRIIAgfSCTIJQgfyB9IJQglSCUIJMgkiCAIIIglSCSIIQghCCSIIIglCCVIIQgfyCUIIEggCBmIIIglCCEIIMggSCUIIMghCCCIGgghyCIIIUghyCJIJYgiCCHIJYglyCIIJYgiCCXIIogiSCLIJYgiiCXIIwgliCLIJggmSCWIJgglyCWIJkgmiCXIJkgjCCXIJogmCCLII0gmiCOIIwgmCCNIJsgnCCYIJsgmSCYIJwgnSCZIJwgmiCZIJ0gjiCaIJ0gmyCNII8gmyCPIJ4gnCCbIJ4gnSCcIJ8gjiCdIJ8gkCCOIJ8gfCCeII8gfCCRIJ4gnCCeIJEglSCcIJEgnyCcIJUgkyCfIJUgfSCfIJMgkCCfIH0glSCRIJIg');
const faceSculpt=readSurface('9P+TSLj5dmUEurq6/f/YSLv5fLcO0dHRw//CSLr5Up4NysnJQQDDSMb5saAQysrKsP9fSPb5RS0ympqa/P9KSOP5fCQooKCgMABYSOP5oioonZ2dkP+jSOP5Knkiu7q6RQCISML5sVkSsbGxigCUSPr53msvsrKykP/MSOn5LaoqysnJxP/oSN75U8ok1NPT/P8FSfn5fOc329raKgD4SOT5ndkr19fXaQBmSAD6yDU4mpqahQDMSAj636w8ycjIWAD6SAv6vdpC1dXV8P8LSBn6bTQbqampJQAXSB36piwoo6OjVwA0SFH64jZimZmZTv+ISC/6HGU2q6qqS/+3SDv6FqdFw8LChv/nSCX6JcpP0M/Pw/8NSSf6UupO2dnZvf8RSDX6ODQ3o6Ojef9gSDr6MCFlkZGRoQBtSEL6zyxMlpWVuwCqSDn66Jg+vr29fgD4SEb61tVh0tHR+f8wSUH6eeo929vbMwAkSTb6pOtK2tracgBZSEb61CKEkpKSof82SEr6ITFilpaWJv9xSHj6IU47nJubrwDQSHX6289gzczMGQDVR0z6tEwZtLGx7f/GR1H6UUQas62tPgD0R1r63Eg+r66usP8HSHr6F0FdqKenmv9XSGL6GjqcmJeXof82SHL6Bl5znp6eVv9uSGX6WA9TkZCQg/9tSGb6TQ6XlJOT1wB+SGf64mQ2pqSkUv/WSHP6JNFjzs3NYQAcSVv6ytxX1dTUif8KSYX6H81o0dDQ0P/QR2z6HUZIsq+v6P+mR4f6PRhgqpiYDACsR3v6pRFPqZqaMADOR3r65EBXsa2tYwBUSHj68kyIm5qaQ/9gSI76bxQ+jIuLgABmSHb6pwiOkI+PrwBfSIr6aBFHjIuL0ABlSHP6zDY8k5KSFP+SSID6EJBFtbS04gCgSIz66qpMvry8yP9YSXD6Rbgf0NDQ9v95SXL6dK0Kzs7OJwB1SXz6qqkQzc3NUgD+R5T67EFyqqqqkf8tSKj6F0ZUmpqanf9LSI/6Bmlhn56eZgBISJn683FPn5+flv9jSIr6Jidvl5aWcv9pSIv6hgVhj4+PiABmSJ/6ghQ8kZGRH/+vSKf6G8RfxsTES//VSMb6NuV50dDQfAAfSbH68K1hy8rKUQBESYP607Yzz87O4v/jSaD6Xq4Px8fHwP/PSar6OqcdxsbGCwD0Sab6jLEMx8fHPwAGSsv6xKsfwsLCFACaR6j6sBtEqpGR3f+iR7n6Jkk4sp6e0v/TR7L6GTiUsK2tLADOR7f65zuWsa2tewAvSLH60S1NlJSUX/9GSLH6fRwxi4qKZP9bSKL6oyMxj46OLP9QSMD6OhljiYiIbQBfSJ360TJGl5eXmwBbSKn6WScukI+PqQBHSLX6hRU8iYiI2wBXSLH6ziRajIuLqQDeSNb6y+R/0dDQnf94SbT6GZc5xsbGiv8oScX6CZldyMfHWgCDSbj64pg1x8fHEACCR7/6jjoXrYODZwAVSOn6vxaampmZr/8ISMT6HjKWpaSkgf8pSN/6UwmAj46OhP9TSKf6TT0glZSUgQBSSLH6nDkak5OTsQA4SOL6pgd6h4eHCf+BSN36AXiBq6mp9QB6SND6+2p2pqSk3ACrSOT65MqGxsXFmgANSQb77ZBExMPDz/9uSuH6UaoSvr6+pf+RR8j6V5AJvKCgi/93R8/6a2EGsIWFeQCRR876m54IvqOjQACtR8/6yMAvx7q68v/PR+L6Pl3lt7OzGwDLR9365m7Gura2Uf87SPv6VgiMh4aG4gBUSPz62iuTjYyMHf9WSAD7Ii2Wjo2NIv+wSPP6G8uMx8bGSf/PSA37Lt95z87Oef9TSfj6EH9EwcHBiQBgSfj67IFAwcHBh//mSfv6Hpcyvb29q/8KStX6LaQmv76+egDRSfX64ZQzvr6++f9vStT6eK8LwsLCJwCYSun6oKEKvr6+pf/jRdz6bGgFuLi4iP+WRQT7ZzwXsLCw8P+6Rd/6fFEKtLS0JQD0Rdj6h3ICurq6TwC7ReX6j1ELtLS0uQDxRf76qG8Jubm53v8hRtj6eI0Cvb29fv8dRuX6ZIsFvb29WgBWRvD6kaMIurq6yv9mRvL6dKgIuLi4GQAlR+/6hV0Gm3h4cf9PR+X6aF0IpXZ2Z/8fR/76YFINlHt7HABcR9P6h04LqXBwsABKR/b6o2AKonh4zgAiRxL7sFYSk319DP92R/r6S1oSnoKCyQB2R+36ol0Lp4WFNf+VR/H6Xr4Xu6io3gCQR/D6p68StKCgtf+uR+X6V942zL+/X/+wRw/7bvFNy8HBnwCqRwj7kutByr29HQC6R+z6q+5X0cfH5P8ISAP7USnOp6enIQD2R/b6vTTPrKysvwDOSBL71Ntwzs3Ncf/+SOf6DrVxy8rKfQAqSfH694Jaw8PDRgCKSvv6up0Uu7u77v9gRSD7fCQorKysGQCJRfv6hDcYr6+vjwCQRQr7mzkasLCwG//2RQr7THINurq62wBmRhT7qqEOt7e3R/9aRgj7WaEMubm5KACtRgX7hqYHoqKimv+6RhP7bJsGnJubqv/7Rgn7bzkXiH5+JQDsRgj7hkgOioSEjwAERwv7mj0Xin19Jf88RwT7T2EOmnp6Ev8gRx77RFQZj319EgFARyr70WkilHt7+f5cRxf7O0Umk3V1HwGNRyv73rtFp5iYo/9wSgn7L5wiuLe3bABJSh77554/tra2SQDPSgj7qIwIu7u7mv/bShj7VYIIuLi4+P/tSgb7eZsEwMDAVQBgRSX7jyQqrKysBv+nRSP7S0MdsrKy/gCiRSv7tEAgsbGxJQHcRSr7wWEYt7e3OQFCRj37wpAWu7u76P5fRi37RpoSuLi4Ff+jRi37VKEOpKSkpQDCRhX7nY8GmJeXFAGnRjr7sZwPo6OjAwH3Rjj7tlcViYSEKv/vRin7VFYQioWF5/49Rzb7J28nlHx8FQEnRzP7zWUgkH5+FQFgRxr7yEItkHV1x/51RzP7EWBJkHx8MQF0RyP74Vo4kHx8zf6MRy37GrdLopSU9v6mRzX7T/BiuK+v+/+9Rxz7e/le08vLov8oSCL7XQeOkpKSPwAeSC/7sg1umZmZrQBASCn7rguNh4aG7AB8SCj7+WGJpKOjIv+vSCf7D7Jmw8HB4gCxSC/766RJwL+/UP/2SCX7NpAaw8LCLP9DSS37V3QIvLu73ABDSS/7pHQHvLu7T/+pSR77PI0Vvb294wCkSS37qZYKvby8Y//1STb7GbZOvb29mQDySS/75bBIvby8g/9FSjf7CplZtLS0gADNSh37q2sLsrKyaQAOSxj7kZIEvr6+7P0HSxr7blQKrKysbP4dSxL7hY4Cubm5hf0gSy37V5UKvb29m/4GSxP7hV8Fra2tYP8eSxn7fZUDvr6+sgH7Shj7gEIRpaWl2QEaSxP7hYUBt7e3EwHzShz7flQJq6urCAEXSxf7eogBubm5ewIESzf7pksTra2t5/4+Syn7g70RxcXFGf43SyL7d8UXxcXFCwA7Syf7gbUNxsbGnAE8SyD7fMkZxsbGHP91RUH7Uioura2tjv9RRUP7ahw0q6ur1ABjRVL7qCI1rKyss/7cRUj7Ml8gtra2sv6fRXD7NTo0sLCwUQHBRVD7y08ntLS0kf5TRmL7MoscuLi41v4PR037OGkZjYSEEgEZRzj7x1ggjH9/+gC3R1v7rOpNvLe3VP/AR0r7aPJRy8XFhwDER0P7kPRSzsnJ7/8dSD77ahNBoKCgU/9DSC/7TwuJh4aGFP94SDf7C1JroJ6e2QDpSDr7rn4Kvr29/f6CSTX7XIQGvLq65P62SVH7WMwjwcDAPP/RST37PMgxwsHBxgDSSUn7vtM5w8PDiAAjSkz79KZlt7e3hf+gSj/7ImQura2teQCWSkf75Wc5ra2tqwDGSjz7ojkdpaWlOP/PSj77bTIdo6OjEP7kSjv7dCEsmpqaq/7USkL7eh8ul5eX//7zSiL7f1cIrKysSAHOSkb7hRozlZWV9gHpSiz7iSUonJycSv3/SlH7TD4grKysgAIfSyT7p5IJvLy8jf09Szj7YNEkycnJlP9bSzr7dbsRxsbGcQBMSzT7hrkPxsbG8gBISzL7gsATxsbGaAI4SzX7nskex8fH7P1RS0P7cuY3zc3NfP5bS0j7et8tzMzMagFcS0H7g9wqy8vL9QFfS1X7iexBzs7ONQA2RWX7iBJBqampawH+RVn70m4iubm5y/67Rk/7SJMQnZ2du/4wR2H7Lo8gk4SEUAEpR2n7zo4ekoWFs/5hR2T7GX01kX19RQFlR0/772lJj3p6sP6BR1b7CZdYl4iIRgGRR3n71rQ1n5OT7/6yR2H7S+ZNt7Cw/f/hR1j7faMGw8HBm/8qSE37ZC0jmJeX9/8TSFn7ek4Lra2tfwAtSFL7mzAglJSUP/9LSFX7SjAsjYyM1QBdSFX7vzsqkpGR/ACrSFH7uGwQtbOz9/7RSE37U24Kuri4PwEESVf7oGwHu7e3Zf4zSV37ZHcEvrm5cgFsSVL7oIIGvbm5sf6FSUj7W4wHvLq6oQGiSWb7na8Ovru7JQG+SV/7otswwsHBqQALSm773sFNurq6aP8iSmb7D6tbtra2cv9kSnL7DHVNqqqqjQBaSm/79YBSrKys2v67SmP7dhBDkZGRQv+hSm/7UB49mZmZ+AHNSlf7jRU8kZGRdgLfSl/7mxY/nZ2db/3dSmT7YBVCnp6e5AIfS1n7w5QXvr6+jwJZS3X7nO5Mz8/PHf5yS3v7bu1Ez8/PFP97S1f7dMgZycnJoQCCS1X7ib8Tx8fHGQCBS0z7hLsQx8fHIf9IRXz7VhdFqqqqlP8lRYz7bQxOqKio1f5sRYH7QyJCrKysXgGfRYL7zTk6sLCwbv4MRnr7JW4puLi4ZgHARm37vo8TnZ2dvP6fR3D7L8xDpZyc//7AR3T7T8gktrKySf/XR2/7YKwNvbu7vwDmR2v7n5oIt7a2Pv/9R3n7YXQFq6urSf8vSGj7X04PlZWVoQAhSGb7m1MMm5ub8f5zSGX7TlkRoZ+fGwGISGj7q14Oqqioc/6tSHj7YlwJt7GxwAHRSHj7l2AHvLS03AE7SWz7mHwDwrq6Qv6OSWv7YZoIvru7Vf7OSY77c9Miube3Kv/vSXD7R91Bv76+4QDgSXT7rOE+wcHByv6cSpT7dBo1iIiIsgCfSmv7uSQ/nJycrv22Spv7XhRFkJCQT/65SnP7ehFCiIiI1wGnSpr7hhg3g4ODaQLASqH7oBFMlJSU4gLuSoT7sx5CpqamFAMGS5j71EU2sLCw8fwfS3z7Kpclv7+/Kf08S2b7S9QyysrK9wI6S4X7vdU7y8vLjv1eS337Z/FQ0NDQkQF3S3D7j+M0zc3Nnv6WS4P7ZdIky8vLjv/NS2r7caAGwsLCLQGTS3T7lMsdycnJ8//TS2f7faAFwsLCSwAFTHT7iZkEwcHBxADbS3r7l6AIwsLCAgAORav7fwdZp6en7QA6Ra37qhBVqampRwFrRaP7wSBNq6urYv7nRZ37IFg3tbW1rAECRp/732Mzt7e3owFlRoz704MhtbW1h/4CR4P7O4oVk5CQNv6yRrH7MX8cpaWlWwFiR4D70ZIhlIGBKAG5R4X7uLQcqqWl3v7NR477TpsOqaenIAHdR4z7rY4LqaenSQE7SIj7qFwNm5mZrf4/SI37VloOnJmZwf3YSJD7Z14Iwra2nf0bSYb7Y3gEyL29fQLkSJr7nmEJxbm5bQI2SY77nYMFyb+/nP1USYv7YI4GycDAKQJ9SX/7nZYHw729NgK/SZ77m7IPvLi4rQHKSY37jNEguri4w/7dSYz7aN4vurm5PgHgSZP7ldoruLi4HgGjSor7jBY6jIyMGf3jSqj7ThNVo6OjXP3NSo37YA1Um5ub0P19S777Ye9O0NDQ8wGFS6z7nOlBz8/PXAJ4S7j7mvRZ0NDQCP/cS4f7YaIKwsLCy/9cTIb7eJYDwMDAdQAURbX7kghbp6enI/8nRdL7WQtiqKioG/5NRtH7H2swtbW1Lv4dR8j7NZccoZ2d0AEGR8j7yo8bn52dfgFoR6P7xJoZlYeHaQG2R637vJQSm5iYm/7sR6z7SnYNoZ+fBf5sSKv7YkYSsqqq9AGQSJT7mE4Ot66uKP0ESa/7Tm8Myb29rf23Sab7XK0Pvrq6mQHpSav7hcwcr66u4v4USrP7ZLMQpqam8gAQSqP7prsXr66uSf8ySpn7N6Adrq2txwBJSqn7tocOpaWlNf9ySqD7TVEVm5ub1gB+SqH7p0EZl5eXS/3AStf7UhBZm5ub2ALXSsD7qg1foKCg1fwGS7j7IEJHsLCwOAMgS7z7651FwcHB4vw9S7j7ON5UzMzMKP1aS7f7WPNh0NDQ7QJUS9D7rfJn0NDQngJqS6r7mvZg0dHRLv6aS7/7WNgvzMzMpQGaS6v7otQpy8vLlP4BTLz7UJoNwcHBDwEPTJr7opgJwcHBqACTTJ77lZUFwMDANP+aTKr7ZJUGwMDAof/vTKT7cpoFwcHBCAAPTav7gJ0FwcHBx/5TRc37QhZcqqqqiv6FRcn7LihUra2tTv7ERd37Hj9PsbGxyQHhRd7740pJs7OzBAKIRub72m0qrq6udP6JR6/7OZsal46OywGIR+H7yJQaopyckQH9R7z7tGYPoqCg/QFNSLv7oUMWr6ioNv4NSND7TlMTp6SkiwKiSLX7oUcTvrGxX/2YSMj7WEEYvLCwFAPoSNH7wGEXxbq69wI8Sb77uYwQzMLCF/1bSbr7SJkRzMPDswKcSbn7r60Ux8LCEP4YSsD7f6oImZiYef76SbL7d8QWqKen8gEFSrv7gbUNoqCgaQETSrz7jLEMnp2dEf9MSrz7XIIGnJycw/51Sr/7bkoOh4eHFgFqSsP7l14IkJCQYQGHSrb7iC4fgYGBLv6OSrb7eyoifn5+5QF+SsT7hEASfn5+dwKiSuj7vzA1lJSUHQPvStT7xBpip6envfwiS+v7CqVkwsLCkQH6S8r7spsQwcHBMwGfTMb7qJQKwMDA5gBCTdL7nqEKwsLCdwBUTcD7j6MHw8PDev9jTcf7baUIw8PDo/8GRfL7cANtpqamNgAARfD7iANtpqamtAGqRQD83DFcrq6uFv4FRvv7GU9Hs7Oz1QHSR+r7wW8VpqSkMP7BR+z7OnoWpaKiuP0vSOz7VjYhsKmprAJkSPP7qzEmtaur9QKtSNb7tkYdv7OzwfwWSdr7MnocyL+/K/22SdX7R7YcxsLCcQIESs37rLIVrqyslv0kStf7TqoTpKOjd/4qSsv7eJ0FkZGRuv5JSs37boECjo6OHwFCSsX7mIkElpaWmgFUSsz7g3ECgoKCKAJQStP7mIIDjYyMUv5bSs77fmoDgICAqv1+SuH7QFwYkJCQ7f1eStD7bm8DhoaGRQKCStv7tlUWjY2NNAM3S93709hjy8vL+vxVS/L7TfJz0NDQtAJvS+37pPVp0dHRav11S/v7VfJg0NDQuP2gSxL8RNI2y8vLl/69TOD7T5YNwMDAPP4zTPD7RJUSwMDAx//JTeH7d64KxMTENQDmTe/7hrELxcXFNAE+RRD8tw9yqKiobwFoRQD8yBtoqqqqOf6xRSL8Ii9jrq6uFAI+Rg/841c+s7Oz4v3pRgT8JIMoqKenBv5qR/37LpchrKenDwKvRxb8znYdr6ysIgIQSPb7rz8erqmpKv1aSBH8SywwtKur1PzJSOr7OFIhwbe3WQNDSQL815InycLCv/xXSe77MJshysTEEAOoSfX7w7glycXFOv0ISgD8P7wlube3wAL6Sez7u7siuri4hQJLSvX7xZsaoKCgVf2hSh/8LkE2np2dB/3UShr8PxRso6OjygK+Sgr8vhlXnp6e1/zySgH8Mhx1qKiouvwKSxv8DUqGsrKyPwMGSxT86z6Br6+vJ/1oSw38UvRw0NDQVQKOSwb8s+JEzc3NHwK3SwX8vcAmyMjIGv7HS+z7RbMcxcXFrgGLTPb7t5MQwMDAfQE5TQf8saAQwsLC9v5hTeT7XKQMw8PDrADOTfL7lq4MxMTEUf8NTg/8Z7QPxcXFxwAZRQ38oQZ0p6enZP6CRT/8Lx5yq6ur1v0+RjX8G05FsrKySQL+Rjb844szrq6uUgKhRj/85GQ4rKysKgJpRyf82ZIptLGx4P2kRy38K3ghsa6u1P3hRyD8Pk0gr6urjv0NSB/8SzErr6qqQAOlSBr8zEAyu7Kyg/z/SBf8Hm0ww7y8bwP1SBH83Ggtw7u73vy1SRL8NbwtycXFZf1YShH8MZgfo6Ojcv2DShb8LGsinJycMf26Sib8NCVPoKCgSgMjSxr89aqGw8PD0vw+SyD8MeKEzc3NtwJ5S0T8wOJWzc3NCgIkTBb8wpUXwMDAI/7nTCT8QZkUwcHBiv5aTQj8TqMRw8PDJgHLTRP8pq0RxMTEjABVTi38krsSx8fH1/9ZTiP8ebsQx8fH///8RD38fwGBpqamNv8XRTT8XQZ+p6enyf5ERVD8Rw6AqKiorf1eR1X8HI0yt7W1LgLdRyD8wU4gr6ysjgIDSEL8ui4yr6qq+AJLSDz8vCc8sqqqrPycSDL8LT06ubGxkgMdSTb86H05xL6+g/xjST/8G6E7ycTEUgO6SU781r8+ycbG7AIiSjP8y7wvubi4sQJ7Si7813klo6OjyQKkSj382Ek5o6OjFgPgSiX8xhd3pqamLwM6Szb81NuMzMzM+wJZS0T8wep0z8/P2v0WTCP8OZUZwMDADwK4TDj8w5UXwMDAXv7UTVH8SK4YxMTEy/7MTRb8Vq0RxMTEnQHDTUP8tawXxMTE1/5GTlL8V7kWxsbG7wAtTi/8n7cTxsbGqP8TRaL8cQOTpqamaAAERUb8kAKDpqam2AGqRZH80iF1rKysFALlRX/83S9lrq6uGQILRkf840BTsbGxsv2YRkL8G2A5ra2tm/3+Rlj8FYo8sLCwVwKzR1D81F0os7GxX/0ESE78Qys3r6qqiwNbSUj8554/yMTErvzFSVn8J8BBycbG/vwhSlL8L701vLu7MP13Slj8Iosrq6qqCwO/Snz85UlNrKys+vxXS0v8Ouh3zs7Opf2/THH8MpUewMDA8wFbTU/8wKMZwsLCbAE9Tmv8r7gZxsbGif+iTlb8b8IVyMjIMACHTj38hr8TyMjIJwE9RXX8sQyHqKiogwFvRZj8whSEqamp6v0ARlH8HDxXsLCwgwJkR5D86YA7ube39fxGSFb8PSZDsaqqPQNgSGb8yypKs6yseQOTSH383TlRtrCwZ/zESH/8FE5Su7W1mgPdSGj87FtKvri4NgMdSpP8271DwcDA1PzySlr8GjR/rKysMAPtSnL86Tx2rq6uwfwYS2j8A4iUvb29QgMQS5H8/Xt9urq61fw4S4L8FsR7yMjIIv1rS2f8M91bzMzMRv2US3T8LcQ9yMjIpgKiS2z80L01x8fHcP0ATHP8LJUjwMDAhwIfTHP80ZIhwMDA3v2STYb8OKcfw8PDMf+TTmD8Y8AXyMjIyAAsRcP8ngeVp6en9/3VRZH8JSlrra2tZgJ1Rnv851BJr6+vmP1nRor8GEpOr6+vdP3kRqH8C3xOsbGxiALpRpH88n9KsbGxgf01R4f8EolAt7a2j/25R238KlEvs7CwnALBR5L81EI5sa+v8wILSJ/8xyVNrqqqvfxPSKD8LidWsaurVvwZSV78DntHw76+rgMvSYD89IdRxL+/gPyxSZf8GbpSycbGlQOPSZ787LBWyMXF9gKTSob85Xo1r6+v//zHSnX8GkZPq6urcwL7TJH8z5ohwcHB7QCZTm78n8EYyMjIfADbTn78kMcZycnJ6/8VT6T8fM0cysrKPAASRbr8iASWpqamH/8zRdD8XAiVp6enb/54Rb/8PRSGqampJ/32R5b8NilHrqqqVwNPSM781yphsKysV/xuSbT8C6NexsTEDgNgSpn84KM4t7e3+fybSqP8Fns5srKyKgM6S5L8679yx8fH5vxQS7X8GL1Zx8fHEANWS6v848FXyMjIQf2gTMH8J5InwMDAEALMTZP8xK0gxMTEa/6ETqv8Sb4gx8fH1/7NTqj8V8UeycnJRP8PT7f8ZcwfysrKzAGgRfD8xRaAqqqqYwI/RsD84zper6+vnP01Rs/8HDdirq6uY/2iRu78CGBmsbGxVv11R8z8EmxDt7a2QvwQSbz8BHZkwLy8bQPqSbr8475TxsXFrvwBSqX8IL9LxcTE1PxUSr38G6g/vLu7YgM5Sgb966hNwMDA0/zJSs78D29Htra20PzwSqf8CWBgtbW1OAPZSsP88WVRtbW1/fx7S8T8HbNCxcXF9gJ9S7P83rlDxsbGWf1xTe38KaQrw8PDAf46Tr38PLYkxsbGWgHJTrv8rcUhyMjI5QACT7P8nssfycnJvf5gRSb9UguRqKioHP6yReX8NBp7qqqqngK1RuP892hisbGxtAIrR/L89XZTtra2nQOeSPr87EJxtbKyg/xtSAr9GzRvsq6uvQP3SMr8+Whovbq6uwNRSf38+5Jxw8HBv/wIS+D8CINWvLy8BP34S+T8H5Avv7+/CgPQS+r84JQywMDA6QKHTOT83JArv7+/ygIcTeX82JwrwcHBiAKATc380aUow8PD4gFxTs78vrwkx8fHdf9yT//8bNYmy8vLmABlT/v8lNUly8vLvf0IRkL9JSaArKys1gKbRw79505Ls7KyTvzDSCn9CVJ7uLW1QfxOSQr9A5B0wsDAQQM3S+/88aBUwsLCqP0BTt78MrEoxcXFXQIWTvb8zbMqxcXFTQFrRU/9qwqQqKioDgLbRWL9yxuIq6urQwIGRv782Cdwra2tUP0KR//8B3NbtLS0B/3jR+j8KS5Sr6ysmAPQSRH98LFlxcTEfvwNShH9Ea9Zw8PDOgOXSur864c/ubm5rvyYSg39EYdCu7q6XgP0Sin98oVLvLy8u/x9SyP9FZpBwcHBLgNsS/n86KZFw8PD+vyrTBD9H5MwwMDAIf0ITfj8I5otwcHBsP1hThX9M7ktxsbGBP7JTiX9PMMtyMjIev77Tvv8S8knycnJOQFMTxv9qdEqy8vLy/4yTwD9Vc8nysrKhgA4RV39kAWZp6enPv1FRyj9C2dVtra2EP2OR1D9FE9StLOzJQP6Ryv92zBer62tO/wSSV39AnODvLu7lfz+Skr9DYhKvb29yQK2TSz92akxxMTEKAKaTiD9x78tx8fHwAHyThn9u8grycnJvv+kTyb9dtspzMzMKwC4Tz/9hd0szc3NmP9ARaP9cgOSpqamHQA0RX39gwOXpqam6QBaRcD9nAWOp6enBf7PRZb9OBiPqqqqmQKBRlX98kt9sbGxbP10Rk79DUh+sbGxvQLvRjj9+GZntLOzDgO4R3L95kNWsrGxx/wOSC39Ii5jr62tbANBSFX95DVxsK6um/wySG/9GDdwsK+vvgPnSFL9+mKCuri4T/y2SVH9B6Nww8LCSANhTFb95ow3v7+/FgMPTT794Zs0wcHBBP+CTzX9XdcszMzMtwGhRWr9uhCKqampZv6XRZj9SQ6PqKioO/36RlX9B2FotLS00wI9R1T9819btbW1xAM9SYX9/YCCvr29uAOvSXD9+Z1ywsHBeQOUSl398IhIvb29YAORS1P96pBAv7+/qvyCTHn9Fo87v7+/7vwxTUr9HZ41wsLCWf0dTkP9KbIzxcXFfgJ0Tlr90bs0x8fHZv5iT2/9SNMzy8vLuAFoT4r9utM2y8vLBwHRT5r9o982zc3NW//RT2/9aN8xzc3NG/9TRZT9YwaRp6enZAIsRoz94C+Lrq6udPxlSK39D0V6srKyPfxrSZv9Aop9v76+nQM8Sn/99JFVv7+/c/yzSoD9DYZKvb29KQOZTZr946Y9w8PD6/zMTaP9Has9xMTEeP2fToj9LL45x8fHWQGdT379rtk0zMzMlgDmT4j9lOIzzs7OzQLvRp799FNvs7OzUfxjSrb9CYVSvb29jQMiTL797YhCvr6+Fv1GTrb9IbU/xsbGIAL7TnD9xsg1ycnJ0P8SULL9eOY3zs7Oif1QRuT9HDKKrq6uRP28RsL9DUl6srKyuAKsRsn970Z9sbGxAANkR8f97Eles7OzSAPnR8f97EZisrKyowMmS8f98odMvr6+c/ybS6n9EIlFvr6+2gJFTqX927Y9xsbG1f0pT6z9Nsw7ysrK1v7XT7L9Vt84zc3NUAAqUNj9iuk7z8/P2f0ARif+Lx+Oq6ur//xJR9b9EEpis7OzuPzqR8b9EkZjsrKylgNwSM398Up7s7OzugPdSA/++mJ/t7e3OfwrSQf+AnJ+urq6xQOWScL9/It2v76+xwNOSvX994FZvLy8Y/yJTPH9D49Hv7+/qPxVTcH9FqBBwsLCeAPnTMr965dDwMDAdAL7TtH90cc/ycnJGAJMT779xs88ysrKEf59T839PdQ9y8vL9f5xRT3+XAeLp6enkwJxRu/95ziGr6+vSfzISBT+BV9/tra2NPwaSgn+BX9evLy8aP0ITw/+KchGycnJVP7DT/X9RdxAzc3NgQHVT+r9s94/zc3NQf8pUPb9ZOg/z8/P7wBuRZn+oAWDp6enUQGNRXH+rQqIqKioSQIgRhX+1iWNrKysxgNKSfz9/Xh8u7u7MPyQSUv+A3Vturq6dfwaTfz9EZtIwcHBfQN0TRj+7KNKwsLCNwMbThn+5bFJxcXFHP2XTv39Ib1Fx8fHIwBPRXD+hAGFpqamyP9URZb+dwGCpqamkABVRVD+kgOIpqamYv9aRUL+agOJpqammgGmRRD+tw+QqKio7gHaRSL+xRiPqqqqHv30Rgv+EUNxsrKyTPwlS+r9C4ZPvb29NfwMTD7+C4VOvb292wK8Thz+3MBIyMjIFwKaTzD+xtdHzMzMp/6RRZL+TwuFqKioPv7CRYL+QBKIqampPAOgRyr+7klns7Ozs/y7R0z+Dkxrs7Oz1APTSUH++nlmu7u7zQMzTEz+84hPvr6+1/2NTy7+NtVHy8vLuP4cUC/+UuZFzs7OPAEnUDj+qudGzs7OwwBGUDD+mutFz8/Ps/9wUFX+dPBI0NDQTf2kRl/+GjR6r6+v5/xFR3r+E0BwsbGxbwP4R3z+9FJytLS0oAN4SFj+91l1tbW14ANMS1v+9oFXvLy8PPz9THP+DJhTwcHBwgP0TGr+8phSwcHBe/yiTUr+EqZPw8PDw/w8TkT+GLRNxcXFkQI/T1H+1M1MysrKDgBVUBL+ge1B0NDQQwB4UGD+iPFJ0NDQpf07RpL+KCSCrKys0wLWRj3+6Tx1sLCwJgNaR27+7ENvsrKyefw9SFr+CVZxtbW1KvwXS0L+CIFXvb29tQNkTZD+8aFWwsLCHAOhTnL+471Rx8fHsgEYUJP+uuRQzs7OEv9kUHv+Xu5N0NDQG/wmSpf+A3hou7u78wPMSpr++XxhvLy8/PzTTov+HcJTyMjI3wIVT53+3chUycnJPv7/T3L+QuFNzs7OIwIPRrb+zh2Bq6urgAJjRoz+3Cp/ra2txwMsSaT++mhzuLi4DfyJTL3+CI9av7+/hwPKTXj+7apTxMTEm/5GUJv+TulRz8/PwQHMRbn+vxOCqampHP3fRvv+GDaAr6+vAwMFR8T+6Dp5sLCwoQN/SMv++Ft7tra2MfwuScX+BGd1uLi48QMpStz++3Vuurq6CfztSrX+BXtivLy8afz2Tc3+D61bxMTEbgNQTuD+67VcxsbGZv1kT6L+KdBUysrKj/9gRRz/bwKBpqamU/yeSNf+Blx6tra2GfzPSeD+A3Fxurq6A/zcS8X+BoFbvb29DATiS/f++YJgvb29+QOVTNj+95Bdv7+/mPxpTuv+E7ddxsbGHwLkT7j+x91Vzc3NKAFwUMb+qO5V0NDQyP57UPf+VO9a0NDQlQCaUMz+lPRV0dHRifwGSPH+CVOAtLS0MPx6Tfv+CqJfwsLCugOxTfb+8qdfw8PDxfzJTgD/GMBfyMjIJAPaTt/+5MJbyMjIggKYT9v+09VZy8vL1P3eT8r+Nd1Xzc3NZf+lUPT+afVZ0dHRBgCqUNP+gPZW0dHR7P0HRiD/MxqCqqqqgf1mRhb/JSeCra2tuwKjRu3+4C9+rq6uQAN2R+/+8EeAsrKyAvztTCD/BpdjwMDABf0vTyn/HspiycnJfP26Tzj/K9hjzMzMR/48UPL+Q+haz8/PmAFYUAv/t+tdz8/P+gH4RTf/yBiFqqqqVwJCRj//1CKHrKysxPyARzr/DkiJsrKydQP7RyX/9FGFtLS05vtfTD//BItmvr6+6AMcTfn+9ptfwcHBEQIZUDr/xuNizs7O3ACrUCr/nvVf0dHRGgBYRTf/gwGEpqambwBaRRT/jwKApqamDv94RTL/XAaDp6entgBqRU3/mQSHpqamJQGJRT3/qQiFp6enov6eRUL/TAyFqKio/QIER0n/6TuKsLCwOvzgSCL/D1pTtra2rgOcSCb/81NptLS0ygPvSBr/8l1Ytra22wN3Sfv++2xwubm59vurSkH/A3Rturq69QJATzP/38tjysrK6v/OUE3/fPpj0tLSS/7LRWT/QBKKqampmwHCRVv/uxCJqampU/2aRnf/Hy+Orq6ulANJSGL/6T9psbGxcPw/SGr/FjxqsLCwVfyBSDz/Ekpcs7OzFfyDSSP/C3NPurq69QPzSS3/+nZju7u7EQSySl7/+3Rturq6GQQ1Sz3/+nZnu7u74vujS1D/A31ovLy8GASqTHP/+pFrv7+/SwPWTmb/6MFoyMjI7/0jUFn/OORlzs7ORgGQUFP/rPFk0NDQagDDUDf/jvhg0tLSmQKJRoz/3S2Rrq6ujPwGSID/D0WFsrKyI/wjSS3/HmkxuLi44ANNSSj/7G1Dubm5BvwISj7/Bnpdu7u7QvzuTWr/C6xpxMTEvAP1TWn/8q1pxMTErAFpUG7/uexnz8/PDP0BR4T/FjuQsLCwRwOPR1n/8EmMs7OzH/zMSET/ZmEHt7e3zwN7SFb/hUoNs7Oz7gPiSDv/nGoGuLi42vvtSEb/Y3cEu7u79ftoSFv/elQJtbW1APxESUH/V4EIvb29/AM+STr/sX0LvLy8OgQYSUv/q4EJvb29wvuESVb/TpcOwMDAIASPSUz/rZUMwMDA9vu9SUz/MZAev7+/9gOYSTr/4X8wvLy8kvycTnX/E7xqx8fH/f6qUGH/W/Vl0dHRcf/SUKP/a/ps0tLSbf9wRcr/agWXp6enYABeRZj/jQOQpqamO/xsSGD/e0ERsbGxXfxhSGn/MzFArq6upQNpSGT/zzVBr6+vtfuXSFb/SGQRt7e3IASXSE//lWIGt7e3FwQ/SGz/jkcPsrKynPsOSVj/NX8ZvLy8VgS2SFP/vmwTubm5TQSLSVv/uZgSwcHB8vseSmn/F5I7v7+/FAT9SVz/25UswMDAEwRzSn7/+INbvb297PtxSof/CIdYvr6+8ANkTXr/96BrwsLC//tJTb7/Bp5xwsLCmQNcTqr/77ZvxsbGowK4T57/19htzMzMPP2XT53/JNRty8vLeP56UH7/Se9o0NDQ1wDAUJX/nfhq0dHRXADZUJv/jPtr0tLSVwGpRcL/sQ2WqKio/gENRr//yRyWq6ur0/x4R67/EEeVsrKyJQN1R7//7UeXsrKyqPzXR7D/D0iSsrKybQP5R7H/6DqLsLCwtfs0SH3/QUYhsrKy7PsCSJH/ciwhra2tI/wtSHv/nzwZsLCw2gMeSIz/VjYhr6+vqgNJSH7/iyYnrKysZQRnSHr/0FgntbW1hvuOSH7/HmYzuLi4egToSGb/23kpu7u7efsdSXP/FoM6vb29dQSGSXf/5JQ2wMDAjPt9SWn/JpMowMDATgTuSXn/wasdxMTEm/vUSX7/KaMqw8PDzPv+SXT/QqsaxMTEIATVSsP/+3lsu7u72fvUStz/A39rvLy8MwQATMv//IRzvb292fujTMT/A5Fyv7+/3AFZUKP/v+ptz8/P/P9hRcX/fgOWpqam9P6KRbr/WAmVp6enGgT/R4//ki0irq6uRgQRSJD/uzgqsLCwU/w7SIb/hyUnrKysjvsfSKv/IUREsrKykQSmSIj/7G5Dubm5c/u/SKH/AYeGvr6+hAQHSZD//IqNvr6+f/ttSYr/Aoxyvr6+dwR9SZr/9YKsvb29OARdSqr/1bY1xsbGzftOSpz/K7IwxcXFMARIS+z//HZ1u7u70PtrS/f/AXh3u7u7zfsdTMD/AoZyvb29FAQRTef/+pp1wcHBG/zBTfn/CKh3w8PDqv0FUNb/MOByzc3NGv5XUM3/Pepxz8/PHQI0UPT/yOV1zs7O///kUNz/f/xy0tLSagB0RQYAjgafp6en9gCPRe3/ogmcp6eni/7BRfH/SRGcqampG/77ReL/ORqaqqqqSAJIRtn/0iSarKyssv1PRs//KyWYrKysvwLoRv7/4jifsLCwr/vrR8r/MyZQrKysLvz7R7P/tiQ7rKysAwTeR7z/eRQ9qampzAPwR8P/Qx9Hq6urbfwiSLD/egtPqKiooQMZSLH/WRdEqqqqZgQBSNT/3TNar6+viwRPSMj/+GNnt7e3jwSbSKv//YB7vLy8jfsESa3/I5LTwMDAfPucSLz/D5yxwcHBjftzSaH/FX7EvLy8pftwScH/GHjHu7u7kfvNSaj/AoOOvb29eQTVSab//It7vr6+cwQCSqD/5qZCw8PDo/sfSqH/KrMyxcXFYAQ7SrL/1rg4xsbGKASpStj/9pVdwMDA3vwsT9j/GslzycnJFANCT9H/48tyysrK5f64UPv/V/Z10dHRpQHiRQkAvBafqqqqWP24RvL/HzOdr6+vZAJ3RhcA1iuhra2t6vvQR87/bg1NqKioOQTiR7b/syA/q6uriPsDSNz/GTpisLCwePs/SMr/CllitbW1hARsSNj/+JWbwMDAeftWSPH/BJCSv7+/bQS1SNj/3qvFxMTEWwQ1Scn/6IbFvb29XQSwSc3/6mq9uLi4k/sbSsf/BJNrwMDAo/tXStL/Ir1Gx8fHLQSbTAkA/JB4v7+/R/wnTtn/DLF0xcXF5AO5TRQA9qd5w8PDaQPKTgsA6794yMjIdvyPTg4AELp4x8fHR/2xTwwAJdd4zMzMb/6MUAgASPB30NDQbQGUUOf/svJz0NDQCv05R/7/FkGesbGxFPzPRwYAogZ8p6enUAMUSD8A4TypsLCw5gPRR/7/Vgh1p6enswPzR/L/MR5uq6urXPwESPL/0CBvq6uri/wbSO//Sw6RqKiokAMQSAMAOhaEqqqqlPuVSOD/G7G5xcXFtfsGSeL/C4+tv7+/vft/SfD/BnWhurq6ovvbSd7/EF+yt7e3aQQeSub/+2+Mubm5l/s0SgAAAm+Cubm5XwRpSu3/4cBTyMjISQSXShYA5cVnycnJxvuQStj/GLRNxsbG2AKYTyIA3NR6y8vLiwLmTysA1Nx7zc3NSf/aUDMAZfp70tLSnQDYUDQAlft80tLSov/nUCkAcvx60tLSFP+eRTYAXQylqKioUQG9RScAsBGjqampv/zaRxUAE0igsrKyLATLRwAAqgl3p6encwMqSB8AkAqqqKiodARuSPr/6reixsbGsPuvSCAAB6WCw8PDRQT5SBoA+5KGv7+/OwRzSQwA/HiOu7u7SgTZSQ0A+GGPt7e3oft8SiUAF8RvyMjIw/u3SiQACq1xxMTErPzxTlAAFcN/yMjIyf+BRUAAdwimp6en9/04Rk4ANCKorKysCAOaR18A6UinsrKyx/vMRxEARw6GqKiojvsGSCcAFjuQsLCwSPzuRy0AzR+Yq6urWQTiRzAA0CKZrKyscPwnSDwAzSWorKysewQZSDYA7kiVs7OzgQRJSBEA+46Lv7+/jPtbSB4ADLKHxcXFZgSFSDIA7rpzx8fHx/tDSRwAAYGEvb29ZwR+SiMA58RvyMjI0fvkSmoAAYOGvb29N/wQTjsACq99xcXFrQNQTjgA8bR8xsbGEf12T3EAH9CCy8vLG/5fUEYAPep+z8/PIgG5UH0AqPaD0dHRrgCrRYYAmA2wqKioIAHKRXwAqRKuqampQf4FRlUAPhupq6urrv2gRn8AKi+urq6u4fvWR1YAZhK6qampAATPR0IAdgqtqKioLgTWR1UAqBa3qqqqr/vaSSUABV5+tra2QASmSUUA+m5qubm5XwT4SUkA8FNftLS0jvsySloABW1nubm5dARJSkQA/INzvb29awRuSmMA6r+Tx8fHLgTZSlEA/YqBvr6+PQTHS2AA/YCAvLy83fvTTHQAA5WCwMDAGgQETWcA+pmBwcHBHAM9T30A5MuDysrKPwCTRXsAiAquqKio/gE4RlMAySKprKysTf0ZR3gAHj2ssLCw/vyrR4IAFkiqsrKysvveR0wAOiCsq6urHfzXR0sApxOxqampwwP0R0YAOCCqq6urlwM4SGgAMjG+rq6uf/s/SE0ABWmTuLi4lPxGSFYAYxnDqqqqdgNsSHwAfiDSq6urfARGSFoA+WqVuLi4k/tqSFAACqlqxMTEv/sRSUwABIxlvr6+u/uOSVgAB3Jcurq6yPsVTFsAAYaAvb29EPyZTXwAB6WDw8PDPAIfUKwAy+OIzs7OpwF8UI8Aue+F0NDQkf6aUJwATPKH0NDQBADoUJUAgP2G0tLSZ/+oRYsAaQ2wqKionv73RZgASxiyqqqqhwH9RYIAuBmvqqqqOANfSA0B5kCisbGxufxESKIAGkKrsbGxo/u/SGcAE6NKwsLCVwTdSGsA7ppKwcHBPARGSU8A+oFlvb29ovvrSWkAE1tKtra2jvtkSnYAFLqdx8fHtfuUSnkAGcChyMjIRgSMSoEA48CoyMjI0PtSS7EAAneHu7u7LgRIS8YA/HaJu7u7MwRjTIoA/IyEvr6+xwMOTpsA86+GxcXFgAOdTq4A7buIx8fHpP0GUIAAL+CDzc3NCv/KRaQAWxKzqampRAKtRqQA0zCzrq6urQJAR7MA3z+ysbGxqfsUSIUANzXIr6+vCPz0R4MAjyLSrKysQPwcSHwAwTDIrq6u/gMPSJYAdSrcra2tTQQLSIEAvzDJrq6uhPs5SH0AGky2s7OzcARQSJ8A2EzIs7OzcPxwSJUAtzjWsLCwhPt7SIUAAneNu7u7dAR8SIUA/XuHu7u7ovtVSYUAGn40vLy8pfu3SYEAFmk9uLi4ZQRbSY0A3nwtvLy8egTsSYsA7GdFuLi4gwQTSp8A9pmewcHBgfsUSqUAC52nwcHBZPxmTq4ADraHxsbGsQK8T6AA2NiGzMzMHv5cUMgAPuqLz8/PBv/HUJIAXPiG0dHRc//YUMkAa/uM0tLS4v+xRbgAew62qKio3fsQSJ4AZi7crq6uwQMYSIkAQTLNr6+vh/vwSJwAGZE3v7+/e/u1SK0ACG6lubm5dgTPSKIA+Ihcvr6+mftPSqkAJLjBxsbGzvvAS/sAAn+OvLy8MATrS/4A/IKOvb290/tSTPEAAoqNvr6+7wOKTdsA96SLw8PDvvwDT8MAF8WKyMjIWQEmRvIAsh6+q6urJv5kRs0AOie5ra2twgFdRuMAwCa8rKyskv0yRxEBJzy7sLCwQ/2kRxUBH0G1sbGx8/wzSDUBGz6msbGxCfxVSMMAjUHssbGxivttSKoAIVTItbW1RvyHSMUAtk3ls7OzbAOlSNIA1zm4sLCwxQNRSLUASULfsbGxj/yHSKQATSrOra2tnAOSSLcAT0PjsbGxfwSkSLwA4mDHt7e3eQT+SKsA9IZSvb29gQQBSbsA/HmOu7u7jPvaSZMAEmlDuLi4ZwQ5SrMA2rLGxcXFw/tVSsYAL7HSxcXF2fuSSrgACpGqv7+/JASOSr0A9I+sv7+/FgSySv4A+m+Uubm5GQTvTOMA+peMwMDA//sqTRoBBpyRwcHBOAMGTwYB5sWQycnJYP2+T/UAJ9iPzMzMOAGrUNoAq/SN0dHRwwDLUO4Am/mQ0tLSYgDkUL4AjfyK0tLSbf/tRQEBaRbBqqqqVAC9Rc4AixC5qamp+wAIRv4ApBrAqqqq8v4aRhEBVxzCq6urUgIeRx8B0zq+sLCw6ALmRyAB4kGvsbGxvPt0SMwATE3ms7Oz9AN0SNsAb0vxs7OzMwR2SNYAo0zts7Ozk/y7SPEAHD+ssbGxY/yuSMoAn0TqsrKyhwPESM0ApDXer6+vd/zGSNUAWDffr6+viPvbSNEAIWjQuLi4d/sLSb4ABHiZu7u7f/uDSbkAAn1tvLy8hQSKSb0A/YCGvLy8NARLStMA0KjWw8PD7fukSgEBBG6Wubm53/u6TPUAA5ONwMDABv1gT+0AHs6OysrKvAFfUCQBvOuVz8/Pk/5xRj8BSSfHra2t3P3eRhQBMDS/r6+vtvyWSCkBFkGfsbGxywOnSOIAWFTvtbW1ZQTASOEAx2Hit7e3gQQdSdoA4XTNurq6fftTSdcAFn3FvLy8fAS5SdYA4ZDMv7+/m/vcSdkAKprYwcHBTgTnSegAvp3owcHB8PtDSvIAFYLDvb29OPzcTSoBCquTxMTErQMqTh0B8bGSxcXFYwLlT0UB0N2Xzc3NdgGOUPgAs/GQ0NDQmAD/RRwBlRjEqqqq8vvSSPYAeWD5t7e3JfzISO4AnVz0tra2u/sBSfYATWvxubm5Ufz1SPIAfE/ztLS0tAP6SPEAelP1tLS0l/tRSe0AMXzivLy8XwRXSfUAxX3ovLy8EgT1SQEBvozsv7+/1vsISu8ASJ7swsLCAQQ8ShwB9Gupubm5FQShTEkB+pGVv7+/+gM6TUQB952VwcHBmvyzTiwBE72Tx8fHagOnTjoB67yVx8fH3wJyTx8B3dCTysrKIQIkUCsByOSVzs7O1P0aUCABNeOUzs7OVv5iUE4BReyZz8/P2f/UUDcBevqY0tLSTgDPUEYBivqZ0tLSDwAGRjgBgRnIqqqq6gHURkgBxjLFr6+v/APtSPsAeGX6uLi4OgT/SP4Ap2v1ubm5Z/wsSSMBGEitsrKykgMPSRAB30S3srKy7vs8SQkBdHb8u7u7JPw3SQoBfmn7uLi4S/xKSREBMk7WtLS0twNNSREBzE/XtLS03wNcSQYBiW78ubm5HwSBSQMBl4T7vb290PuRSQABW4n3vr6+8QOuSQwBr3jzu7u7AvzbSQ0BOHznvLy8cfxYTlMBELWXxsbG9f6oUDoBWvWY0dHRiwGORlIBuCrIra2tMv7jRnIBPDHIrq6ujgKXR1MB2T25sLCwrQN7SVgB8FCdtLS0CfyHSRABZXn6u7u7NfyRSSkBG1bAtbW1zgOKSRgB1FvVtra23wPQSS0B7F62tra2F/wLSjoBCmCit7e35vstS1MBBHOWurq6BATpSpMB+G6cubm53fwOT00BGsaXycnJMv10T2EBI9GZy8vLMQGcUDwBqvOY0dHRm/9aRpgBcCLSrKys0gCFRqwBnibSrKysOAGHRn4BrSjOra2tjPwMSXEBEkabsrKy8QNkSn0B92Oat7e3HwSAS2YB+nqXu7u77PvnS5UBBIKcvb299/umTH4BBZGav7+/wgPETX8B86maw8PDGQP/TpYB48WeycnJlP3NT4IBLtqdzMzMzgCmUJIBnPWh0dHRh/+3UIwBbveh0dHRN/9PRnQBYSLOrKysGwJWR54ByzXDr6+v3f09R4ABMjfDr6+vsgIBSKoB2TOrr6+vPf0USKsBJDOor6+vcQMJSXUB7EabsrKyF/xvSqQBCGSet7e3L/x7TaMBCqOewsLC9f0SUJ4BOeKhzs7ObABoRqYBjyPTrKys7P6ERpEBVyfQra2tyvzNSM8BGECjsbGx8wKCSPYB3ziosLCwT/ymSZABDVOdtLS0zAP1SZAB9Fqctra2EQQFTKIB+YSdvb29DvwTTZYBB5qcwcHB2ANETcIB9J6gwsLCuPyNTtoBFrukx8fHnAKIT7cB1tOiy8vL3wEuUJYBwOagzs7Otf5zULkBUe6l0NDQMf+LUOYBYvKq0NDQAwB2RsEBfyPVrKysqv2xR8sBLjC2rq6uZ/wDTr8BD66hxMTEdQNdTqkB7LafxsbGF/0eT9kBIMmlycnJUwFwUKwBru6j0NDQmP77RuABSyzOra2tH/5QR9gBOy/Erq6ukgEKR9IBuS7Mrq6uXgK/R8sB0TC0rq6uQQPHSKsB50CgsbGxBvw0S+QBB3Sjurq67AOlTO0B9pGkv7+/av2CT9YBKdOly8vLAwCsUNABf/ao0dHRewCTUP8BkPOt0dHRO//URggCYibTrKysD/1xSOcBHzemr6+vjQOnSQYC7lOntLS0+wNrS/IB93iku7u7BgLnTwMCxN6rzc3NUP4uUOwBROapzs7OMwDZRiwChyLUrKyskQC5RvoBlCXVrKysEAETRzcCpiLLrKysSQMbSRcC50eqsrKyifxkSQMCEk2ns7OzxQNXShAC82Kot7e3JPxQTDoCCoqrvr6+M/wNTQ8CC5qnwcHBXPyeTRcCDqapw8PDgAPjTSkC7KyrxMTEJQOSTjIC5Lutx8fH9ABsUB0Coe6v0NDQ6AGSRyYCwiS3rKysa/1CSEsCKTGxrq6uagIGSC0C0Cuura2tXvwGSjcCD1ustra2MPyrSiwCC2mquLi42wPkSi0C9G2qubm5EvzCSyUCCH+pvLy85wP8SywC9YSqvb290AImTwwC28qqycnJ2P3ITxQCNtuszMzMcgE2UB8Csuivz8/Pzv5KUDMCVeqxz8/Pr/+PUBgCdPOv0dHRv/++RgwCdSTWrKysngAER08Clh/Nq6urOf6CRzQCQCO5rKyspAMnTWcC75ywwcHBmvz1TVYCFK2vxMTEyP5MR2UCUx3Bq6uraQFfR1sCsh6+q6ur2f3kR10CNie0ra2tn/yiSYECFVOztLS0ygODTF0C84+uv7+/ef1JT1gCK86yysrKaAJ7TzwC0NOwy8vLFgBZUIYCgu670NDQ/AHXR4QCwya4rKysGf2+SG8CIT6zsbGxEgMNSYIC4UW0srKy0vw2SXgCGkmzs7OzMvxAS2UCC3Wvurq6HP3PTmECIcKyyMjIWv7vT3UCRuC3zc3Nu/8YR3YCdRrKqqqqTP8+R5MCZhjDqqqqiwJzSKEC0za5r6+vRwOLSZsC5lC2tLS0rQOkSoYC8GiyuLi4wgNES4EC8nWyurq6Z/y7TLECEJO3wMDAPgMjTocC5bK0xcXF7fxNTqICHba3xsbGuAL5TnkC2Ma1ycnJjwHsT5ACteC6zc3NZP9YUGwCae240NDQqgBFUI8Cl+u8z8/PNwBDR7IChxXDqamphwGzR74CtCG/rKysVP7AR7ACRSK9rKysNwIgSKsCyi27rq6ugAMjSpwC7F21tra2cvylSrkCEWi4uLi4OfzJS4cCDICyvLy8ffxiTY8CEqG0wsLCXv37Tp8CKMa5ycnJVQJIT6YCzc66ysrK/AGkT5ECw9i5zMzM9P2AT7ICOdS8y8vL4/4LULICWOS/zs7OGwEeUJkCpua8zs7Ozv0gSLECNS28rq6u0gLUSK0C2z+5sbGxtgPzS6EC8YO1vb29lAOOTMoC7pC5v7+/+QJhTrwC37i6xsbGoP0RT9wCMMm/ycnJIwF5R7QCpxq/qqqqNf0fSQADJEbBsrKyq/wMStwCFlu8tra2a/xaS94CEHe7u7u7Sv2qTtoCJr++x8fHeAAQUPYCkObGzs7OtwByR9oCmBjEqqqqCv+XR/QCXR3Gq6ur1AEkSBIDvizHrq6uk/2USPICLjjBsLCw7fybSfsCHVHAtLS08AJYSf8C3UvAs7OzkwNqS+YC7Xi8u7u7c/wDTO0CEYS8vb29ZQMHTfcC6Zq+wcHBOgOuTeEC5ai9w8PD2/yzTQADG6jAw8PDhQLFTvwC0sLCyMjIrAGaT/ACudjEzMzMhv8IUPYCbuXHzs7Ow/+ERw0DdhrJqqqqTQCPRx4DihvLq6urHv4rSBQDPy3Grq6uLQMJShoD41vCtra2eAPBSvEC62q9ubm5eAPsSxUD64PAvb29s/wQTRgDF5vBwcHBAgI4TxQDw87GysrKdP6cTwcDStjGzMzM2QDpTwgDneHIzs7OEQHGRycDpCLLrKysZAEKSEoDrynNra2tOgKESB0DyTfGr6+vkgLrSB0D00HFsbGxtfwGS0gDGHDGubm5svxzTEQDF47Fv7+/ywIbTjYD2bLGxcXF9P7STxEDWt/Izc3NSgG+TwgDrNzHzc3NIAD8TxsDg+TKzs7Onf7mRyUDTybKrKysx/yESj4DGmXFuLi4VQNTS0gD53bFu7u7OP0sTi8DJbTGxcXF6wK7SU8D3FTItbW1qPyDS0gDF3rFu7u7QAN0TFkD5Y7Hv7+/mP2fTkQDL7/Jx8fHCf4QT0oDPcrLycnJTf+6T1EDZt3Pzc3NDf8aSJMDXirWra2tdv/ZR28DbCPTrKysngDVR2UDlSLSrKysB/0pSmwDIF3Ktra2IQO9SnAD4mrKuLi4HwMNTV4D4pvIwcHB5AKBTXYD3KXMw8PDcwJnTmcD0LnMxsbGMALDTl4DyMLNyMjI4P6BT2gDWNbRzMzM/ACFT3EDodfSzMzM6P+mT3wDfNzUzMzMMwDOR3IDhiLTrKysgP5PSIMDTDDSrq6uBv6iSHYDPDnQsLCw7gGrSIYDwDnRsLCwQQINSY4DykPRsrKyo/0ZSXoDMUTOsrKypgJ2SXED1U3Ms7OzUf2kSX8DKFHOtLS0xQIlSqcD2FzRtra2MwPUS38D44HLvLy80/zlS4QDG4LMvb29BP1ATXYDIJ/LwsLCdwFMT2sDsdHQy8vLgAC7T1wDkd3Rzc3NAQNgS7gD3nfRu7u7Af3ATJwDIJTPwMDA7wKfTLoD3JLSv7+/Qv2jTZADJqjPw8PDkv0ZTqEDL7PSxcXFvgHLTq4DusTWyMjIgf41T4IDTM7SysrK6P8FSKwDfCfZra2t9wA9SLMDoS3Zrq6ufgGNSLcDsjbYr6+vE/3pSrsDIm3Subm56fxqS6ADHnjPu7u7A/1CTLoDIIrRvr6+ggLVTbID0a3TxMTE4/2GTqIDOb3Tx8fHIAJYTrwDxrnWxsbGa/9kT7IDa9XZy8vLUQKdSdkDy1DYtLS0ywILTcQD2ZvTwcHBsAJlTcED1qLTwsLCZv6wTtsDSMLbyMjICQEyT78Do8/ZysrKhABLT8sDkdLcy8vLZwAwSM4DjSvcra2tXv7FSNIDSDvasLCwCv4kSdsDPUXZsrKytv2iSeIDNFDYtLS0b/1QSu4DLGDYt7e30QLhStgD2WzVubm5OAHmTugDqcjdycnJ//4MT98DXMzdysrK8/86T+kDfdHfy8vLl/9QSOoDcS7frq6uUP+aSBYEZzbjr6+v1/7ASAcEVzrgsLCw0QEuSfkDvEXdsrKy2QIJTOQD2oXWvb29Z/0ITfIDK5vZwcHBqP2MTf4DMqbbw8PDB/4FTgoEPbLexcXFogCqSCUElTfksLCwWgIYSgwEzFvctra2bwK3SigEzmjeuLi4M/28S/YDJX/YvLy8V/1mTAwEKY3av7+/cwKZTC4Ez5Hfv7+/cwJHTQIEz6DbwsLCvAFITg0EubjfxsbGywD0TgcEmsnhycnJp//xTh4Ec8rkycnJGgCLSCAEgzTkr6+vEwG5SBEEpDnhsLCwWAEISSgErUHjsbGxbv5SSTQESkjjsrKyCv6ZSSAEPk/gtLS0e/0hSy0ELXLeurq6AQLATSUEwqzgxMTEUgF3TikErL3jx8fH8P6bTi4EW8HkyMjITwDHTjsEisbnycnJ5wHcSUUEvlXjtbW10P0ESicEN1nftbW1zv2ISk8EN2Tjt7e3ngJnSx4E03fcu7u7AP53TUsEPaXjw8PDrv4VTlsEUrToxsbGX/+vTkMEacPnyMjI6wA3SWoEnkXqsrKyHAJYSlEExWDjt7e3sP3oS2EENILkvb29bALrS04EzoPhvb29tf2RTFUENJHjv7+/FwIkTVUExJ7kwsLC3v0GTVcEOZvkwcHBYv6QTXcESajpw8PD2QCRTkYEnMDnyMjIx//iSFgEdzzqsLCwWAAUSXUEi0HssbGxXP8lSXAEaUPrsrKy7f5+SX8EWkvss7OzaAGJSWUEr03os7OzKf72SVoEQlfmtbW1bwH1TWMEsLHoxcXFtQFrSpQEuGHrt7e39AHjSooEwGzpubm56v0vS4EEOnPourq6MQJuS3UEx3jmu7u7jAFQTZUEs6LswsLCPv4aTY0ERJ3qwcHBAgEpTncEobbrxsbGTf85ToAEZ7jtxsbG5P9WToQEe7vux8fHkf7lSYkET1XstbW1dQEMSpYEsFnttbW1Vf6MSp8ER2Ttt7e3BwIZTI8Ewofqvr6+2QG2TJUEvJTrwMDANf5vTKgEQ47tv7+/jQAUTpoEkrXvxsbG9f+ESbAEfUvys7OziwCSSa0Ekk3xs7Oz+gDuSbcEoFXxtbW1pwGeS8YEtnzwvLy8HP68S6oEQX/svLy8vf6UTaAEVKjuw8PDBwGpTa0EoqvwxMTEIP+fTbgEYaryxMTEaf/JScEEa1LztLS0/P5XStMEXF/0t7e3bwEDS9MEr27yubm5dv5GS88ES3Txurq6nAFETMgEtYrwvr6+WAGtTNYErJTzwMDAy/78TM4EVpvzwcHBr/+0TcsEdKz0xMTEMACnTdQEhav1xMTE0v8KSuYEeVj3tbW1WwAeSuUEi1n3tra2OQGCStEEqGPzt7e3rf7OStgEU2rzuLi4e/7iS9oETILyvb29EAEVTdgEo530wcHBngA/TeYElKH2wsLCxwB9SvEEmWL3t7e3g/9RSvQEbl74tra2SQEeTO8Eqof1vr6+w/5DTPAEVYv1vr6+/P8kTf8Efp/5wsLC6/+OSgkFfGT6t7e3e//fSg8FbWv6ubm52AAYSwcFnHD5urq6Af8cS/0EXXH4urq67f69SwMFW3/4vLy8GgGmSwAFpH33vLy84QBvTAMFnY/4v7+/e/8MTfgEbZ34wcHBSgAuTfoEiaD4wsLCXwDPShEFjGn6uLi4mwDYSx4FlIH7vb29Vf9KTBMFaIv6vr6+WACeTBQFi5P7wMDA4f+DTB4Fe5D8v7+/7P80SyQFfHP8urq6UAB5SycFinn8u7u7dP+MSyAFbHr8u7u74P/fSywFe4L9vb29NQAPTCsFhob9vb29','AAABAAIAAwABAAAABAAFAAAAAAAFAAYAAAAHAAQAAAAGAAgAAgAHAAAAAAAIAAMAAwAIAAkACgAHAAIAAgALAAoAAgABAAsADAALAAEADQAMAAEAAwANAAEABgAOAAgACQAIAA4ACQAPAAMAAwAQAA0ADwAQAAMABAARAAUABQASAAYAEQASAAUABgASABMAEwAOAAYAFAAEAAcAFQAHAAoACgALABYACwAXABYAFwALAAwAGAARAAQAGAAEABkAFAAZAAQADgAaAAkACQAbAA8ACgAWABUADwAcABAADAAdABcADAAeAB0ADAANAB4ADgATAB8AIAAYABkADgAfABoAGQAUACEAFQAUAAcAGwAiAA8ADwAiABwADQAQAB4AIwARACQAEQAYACQAIwASABEAEgAjACUAGAAgACYAEgAlABMAGQAnACAAIAAnACgAIQApABkAKQAqABkAJwAZACoACQAaACsAGwAJACsAFQAWACwALQAQABwAFwAuABYALQAeABAAJAAvADAAMQAkADAAMQAjACQAMQAyACMAGAAmAC8AJAAYAC8AIwAyACUAJgAgACgAHwATADMAIQA0ACkAHwAzADUAHwA1ABoAGgA1ADYAGgA2ADcAOAAhABQAGgA3ACsAFQA4ABQAKwA5ABsAGwA5ACIAFgAuACwAFwA6AC4AOgAXAB0AOgAdADsAHgA8AB0APAA7AB0AMgA9ACUAKAA+ACYAPQATACUAKAA/AD4AEwBAADMAKAAnAD8APwAnAEEAQgApADQAQgAqACkAQgBBACoAQQAnACoANQBDADYARAA4ABUAFQAsAEQALAAuAEUALQAcAEYARgAcACIALQBHAB4AHgBHADwAOwBIADoASABJADoAPABKADsASgA8AEsAMQAwAEwAMABNAEwATgAwAC8ATwAyADEAPQAyAE8ATgAvACYAUAATAD0AUABAABMANABRAFIANABTAFEAQABUADMAVQBWADYANgBXADcANgBWAFcANAAhAFMANABSAEIANQAzAFQANQBUAEMAVQA2AEMAVwArADcALABFAEQAWABGACIAWQBaAC4ALgA6AFkALQBGAEcARwBbADwASwA8AFsASQBZADoASAA7AEoAXABMAE0AMABOAE0ATABPADEATwBdAD0ATgAmAF4APgBeACYAUwBfAFEAPgBgAFEAPgA/AGAAQABQAGEAVgBhAFAAVgBiAFcAYABSAFEAYAA/AEEAVABAAGEAYQBWAFUAUwAhAGMAQgBSAGAAYABBAEIAVABhAEMAVQBDAGEAVwBkACsAIQA4AGMAKwBkADkAZABlADkAIgA5AGUAWAAiAGUAWABmAEYAWwBHAEYASABnAEkAXABoAGkAXABNAGgAXABqAEwAawBMAGoAbABNAE4AbQBPAGsATABrAE8APgBfAF4AUAA9AF0AUwBuAF8AXwA+AFEAUABdAGIAVgBQAGIAVwBiAG8AcABuAFMAYwBwAFMAYwA4AEQARQBxAEQAcgBxAEUAWgBZAHMARgB0AFsAcwBZAHUAWQBJAHYASQBnAHYASwBbAHcASAB4AGcASABKAHgAeQBKAEsAeABKAHkAegB7AHwAfQB6AHwAfgB9AHwAfwB9AH4AgACBAHoAfQCAAHoAfwCCAH0AggCAAH0AgQCAAIMAgwCAAIIAhACFAIYAhwCFAIQAiACHAIQAiACEAIkAigCFAGkAhwBpAIUAXABpAIcAiACLAIcAiwBcAIcAaQCMAIoAaACMAGkAagBcAIsAjQBqAIsAjgCPAIwAjABoAI4AjgBoAE0AawBqAJAAjQCQAGoATQBsAI4AbACRAI4AbABtAJEAawCRAG0AkACRAGsATgCSAGwATwBtAJMATgBeAJIAXQBPAJMAVwBvAGQAcQBjAEQAWABlAJQARQCVAHIAlABmAFgARQAuAJUAZgCWAEYALgBaAJUAdABGAJYAdQBZAHYAWwB0AHcAeQBLAJcAmACZAHsAmQB8AHsAfgB8AJkAmgB+AJkAegCbAHsAmgB/AH4AegCBAJsAnACCAH8AgwCdAIEAggCeAIMAngCfAIMAhACGAKAAoQCEAKAAogCEAKEAiQCEAKIAhgCjAKQAhQCjAIYApQCIAIkAowCFAKYAhQCKAKYApwCNAIsApwCQAI0AbACTAG0AkgBeAF8AlQBaAHMAqAB1AHYAqQBLAHcAlwBLAKkAdgBnAKgAlwCqAHkAqwBnAKwAZwB4AKwAeQCsAHgArQCZAJgAmQCtAJoAewCbAK4AfwCaAK8AsAB/AK8AsACxAH8AgQCdAJsAnQCyAJsAsQCcAH8AnwCzAJ0AnQCDAJ8AnAC0AIIAtACeAIIAtQC0AJwAngChAJ8AoQCgAJ8AtAChAJ4AtACiAKEAogC0ALYApAC3AIYAoACGALcAtgCJAKIAuACkAKMApQCJALkAugCIAKUAuwCmAIoAugCLAIgAugC8AIsAigCMAL0AuwCKAL0ApwCLALwAjAC+AL0AjwC+AIwAjgC/AI8AkQC/AI4AkgCTAGwAwACSAF8AXQCTAMEAXwBuAMAAYgBdAMIAXQDBAMIAwgBvAGIAwwBkAG8AYwBxAMQAZQDDAMUAZQBkAMMAxABxAHIAZQDFAJQAlQDGAHIAxwDGAHMAxgCVAHMAZgB0AJYAdABmAMgAcwDJAMcAygB0AMgAcwB1AMkAdwB0AMoAyQB1AMsAzAB3AMoAzQDLAHUAdwDMAKkAzQB1AKgAlwCpAM4AZwCrAKgAzgCqAJcAzwCqAM4AqgDPAHkA0ADRANIA0wDRANAArADUAKsAzwCsAHkA1QDWANcA1gDYANcA2QDWANUA2gDbANEA3ADUAKwAzwDcAKwA1gDdANgA3gDfAHsAmAB7AN8A4ACaAK0A4ACvAJoAewCuAN4A4QDiAK4ArgCbAOEArwDjALAA4QCbAOQAmwCyAOQAnQCzALIAnwC3ALMAoAC3AJ8AtAC1ALYA5QC3AKQAtgDmAIkApAC4AOUAuQCJAOYAowCmALgAkACnAOcAjwDoAL4AjwC/AOgAkAC/AJEAkADnAOkA6gCSAMAAkwCSAMEAkgDqAMEAbgDrAMAAcADrAG4AYwDsAHAA7ADrAHAAwwBvAMIAYwDEAOwAxgDEAHIA7QCUAMUAlADtAGYAZgDtAMgAxwDJAO4A7wDuAMkAyQDLAPAAzADKAPEAzADyAKkA8wDNAKgAqQD0AM4A9QDOAPQAqACrAPMAqwD2APMA9wD4APkA+AD2APkAqwD5APYA1wDOAPUA+gDXAPUA1wD6ANUA+gD7ANUA/AD3ANAA0wDQAPcA+QDTAPcA1ADTAPkAqwDUAPkA2ADPAM4A1wDYAM4A2QDVAPsA0ADSAPwA1ADRANMA/QDWANkA0gDbAP4A0gDRANsA1ADaANEA/wDaANQA/wDUANwA3ADPAAABAQEAAc8AzwDYAAEB2ADdAAEB/QACAdYAAgHdANYAAwH+ANsABAEDAdsA2gAEAdsABQEBAd0ABgEFAd0AAgEGAd0A3wAHAZgAmAAHAa0A3gCuAOIAsQCwAAgBsgCzAAkBnACxALUAtwAJAbMAtwDlAAkB5QC4AAoB5gALAbkAuQALAaUAuACmAAwBpQANAboAuwAOAQwBDAGmALsAvAC6AA0BuwC9AA4BvAANAacApwAPAecA6AAQAb4AvwCQAOkAvwARAegAvwDpABEBEgETAeoAwQDqABMBEwEUAcEAwADrABIB6wAVARIB6gDAABIBwgDBABQBFgHCABQBFQHrAOwAFgHDAMIAFgEXAcMAGAHsAMQAwwAXAcUAxADGABgB7QDFABcB7QAXARkBGAHHABoBGAHGAMcAyADtABkBxwDuABoBGwHIABkB7gAcARoBGwHKAMgA7gDvABwBGwEdAcoAygAeAfEAygAdAR4ByQDwAO8A8QAfAcwAzAAfAfIAywDNACABIAHNACEB8gAiAakAzQDzACEBqQAiAfQAIwEkAfYA8wD2ACQB+AAjAfYA+wD6ACUB+wAlASYB9wD8ACcBJgHZAPsAKAH9ANkAAgH9ACgBBgECASkBKgEDAQQBBAHaACsB/wArAdoAAAEBASwB3AAtAf8ALAEtAQABLQHcAAABLgEvAd8ABwHfAC8B4ACtAAcBLgHfAN4A3gDiADABrwDgADEBrwAxAeMA4wAIAbAA4QDkADIBsgAJAeQAtQCxADMBMwG2ALUAMwELAbYACwHmALYAuAAMAQoBCwENAaUADgG9ADQBDQEPAacAvgAQATQBvgA0Ab0A6AA1ARAB6AA2ATUB6AARATYBEQHpADcB5wA3AekAEQE4ATYBEwE5ATgBEQETATgBNwE6AREBOgETAREBEgE5ARMBFAETAToBEgEVATkBFgEUAToBOQEVATsBPAEWAToB7AA7ARUBPAEXARYBGAE7AewAGAE9ATsBGQEXATwBPgEZATwBGAEaAT0BPwEZAT4BPwEbARkBHAFAARoB7wBAARwBQQFAAe8A8ABCAe8AQwHxAB4BQgHwAMsAQwEfAfEAywAgAUIBIwFEASQB9QD0AEUBRQH6APUAJwFGAfcARgFHAfcA+AD3AEcB+ABHASMBJQH6AEgBJQFJASYBSgHZACYBSgFLAdkA0gBMAfwASwEoAdkATAHSAE0B0gD+AE0BAgEoAU4BTwFNAf4ATwH+AAMBTgEpAQIBAwEqAU8BUAEFAQYBKwFRAQQB/wBSASsB/wAtAVIBAQFTASwBLQFUAVIBVQFUAS0BLAFVAS0BVgFVASwBBwEvAVcBMAEuAd4AWAFZAeAA4ABZATEB4gDhAFoB4wAxAVsB4wBbAQgBMgFaAeEACAFcAbEAMwGxAFwBXQFeAeQA5AAJAV0BXQEJAeUA5QAKAV0BCgEMAV0BCwFfAQ0BNAEMAQ4BXwEPAQ0BNAEQATUBDwFgAecANQE2AWEBNwHnAGIBYAFiAecANgE4AWEBYgFjATcBYwE6ATcBOAE5AWQBOQE7AWQBOgFjATwBYwE+ATwBOwE9AWQBPQEaAWUBGgFmAWUBZwFoAT4BaAE/AT4BGgFpAWYBagE/AWgBQAFpARoBagEbAT8BagEdARsBawEdAWoBHgEdAWwB7wBtAUEBbQHvAEIBQwEeAW4BbAFuAR4BIgHyAB8B8wAkASEB9AAiAUUBRwFEASMB+gBFAW8BbwFIAfoAcAFxAScBJwH8AHABKgFyAU8BKgEEAVEBBgFzAVABKQF0AQYBKwF1AVEBKwFSAXUBAQEFAVMBUAFTAQUBLAFTAVYBVAF2AVIBdgFUAVUBVwF3AQcBdwFYAQcBLwEuAXgBWAHgAAcBWwFcAQgBMgHkAHkBeQHkAF4BXQF6AV4BMwFcAXsBewELATMBXwELAXwBfAELAXsBXwF8AQ8BNAE1AWEBDwF9AWABDwF8AX0BfQFiAWABYQE4AX4BOAFkAX4BZAE9AX8BPgFjAYABPQFlAX8BZwE+AYABgQFlAWYBaQGBAWYBQAGCAWkBggFAAUEBHQFrAWwBbgFsAYMBbQFCAYQBQwGFAR8BbgGFAUMBQgGGAYQBIAGGAUIBIAEhAYYBHwGHASIBhQGHAR8BiAGGASEBhwGJASIBiAEhASQBiQFFASIBRAGIASQBiQFvAUUBSAFJASUBJwFxAUYBcQGKAUYBSQGLASYBiwFKASYBcAH8AIwBjAH8AEwBSwGNASgBTQGOAUwBKAGNAU4BTQGPAY4BjwFNAU8BkAEpAU4BkAGRASkBBgF0AXMBkQF0ASkBkgEqAVEBUwFQAZMBcwGTAVABdQGUAVEBUwGVAVYBlQGWAVYBlAF1AZcBUgGXAXUBUgF2AZcBVQFWAZYBlwF2AZgBmQGYAXYBVQGZAXYBlgGZAVUBmgF4AS4BmgEuATABmwEwAeIAmwHiAJwBnAHiAFoBMQGdAVsBeQFaATIBngF7AVwBegFdAZ8BXQEMAZ8BDAE0AZ8BNAFhAZ8BfQF8AaABYQF+AZ8BoQFiAX0BoQFjAWIBYwGiAYABZAF/AaMBpAGAAaIBfwFlAaUBpAFnAYABZwGkAaYBpwFnAaYBpwFoAWcBaQGoAYEBaAGpAWoBaQGCAagBagGpAWsBqgGCAUEBqwGqAUEBQQFtAasBqwFtAYQBgwFsAawBawGsAWwBrQGFAW4BgwGtAW4BhAGGAa4BiAGvAa4BhgGIAa4BsAGJAYcBsAGxAYkBRgGyAUcBRwGyAUQBsgGvAUQBiAFEAa8BsQFvAYkBbwGxAUgBsQGzAUgBSAG0AUkBcAGKAXEBiwG1AUoBSgG1AUsBtgGMAUwBTAGOAbYBKgGSAXIBlQFTAbcBtwFTAZMBlgGVAbgBtwG4AZUBuQGWAbgBlgG6AZkBlwGYAbsBeAG8AS8BVwEvAbwBdwFXAb0BmgEwAZsBvgExAVkBMQG+AZ0BWgG/AZwBXAFbAZ4BoAF8AXsBoAHAAX0BwQGfAX4BfgGjAcEBoQF9AcABfgFkAaMBogFjAaEBowF/AcIBfwGlAcIBwwGkAaIBxAGkAcMBZQGBAaUBpgGkAcQBgQGoAcUBaAGnAakBqAGCAcYBxwFrAakBxgGCAcgBqgHIAYIBgwGsAa0BxwGsAWsBqwHJAaoBhAHJAasByQGEAcoBrgHKAYQBhQHLAYcBrQHLAYUBzAHLAa0BrAHMAa0BzQHMAawBygGvAc4BrgGvAcoBsAGHAcsBzAGwAcsBzAHNAbMBsgHPAdABzgGyAdABrwGyAc4BzAGxAbABswGxAcwBsgFGAc8B0QFIAbMBSAHRAbQBjQHSAU4BjwHTAY4B0gGQAU4BkQGQAdQBTwHVAY8BTwFyAdUBkQHUAXQBkgHWAXIBkgFRAZQB1wHYAZQBlAGXAdcBugGWAbkBmQG7AZgBmQHZAbsB2gHZAZkBugHaAZkBVwG8Ab0B2wHcAVgBWAHcAVkBWQHcAb4BmwGcAd0BnQHeAVsBeQG/AVoBWwHeAZ4BXgHfAXkBegHfAV4BegGfAeAB4AGfAcEB4QHAAaAB4gGhAcABogGhAeIBwgGlAeMB4wGlAeQBpQGBAeQBgQHFAeQBpwGmAeUBxQGoAeYBpwHnAakB5wGnAeUBxgHmAagBxgHIAegBxwGpAekB6QGpAecBrAHHAc0BzQHHAeoB6gHHAekBqgHQAcgByQHOAaoBzgHQAaoBygHOAckB0AHPAcgB6gHRAc0B0QGzAc0BzwFGAesB6wFGAYoBcAHsAYoBSQHtAYsBcAHuAewBjAHvAe4B7gFwAYwB8AFLAbUBtgHvAYwB8AGNAUsB8QHTAY8BjwHVAfEBcgHWAdUB8gFzAXQBkwFzAfMBkgGUAfQBtwGTAfMB9AGUAdgB9QG4AbcB9gG4AfUBuQG4AfYB1wGXAfcBlwG7AfcBugG5AfgB2gG6AfgBuwHZAfkBdwG9AfoBWAF3AfoB2wFYAfoB+wGaAZsB+wGbAd0B/AG/AXkB/QGeAf4BewGeAf0B4AHfAXoBewH/AaAB4AHBAQACAQKjAcIBwQGjAQECwgHjAQIC4gHDAaIBwwEDAsQBpgHEAQMCxQEEAuQBpgEFAuUB5gHGAQYCxgHoAQYC6AHIAQcCyAHPAQcCBwLPAQgCzwHrAQgCigEJAusBSQG0Ae0BigHsAQkCCgKNAfABCwK2AY4BjQEKAtIB0wELAo4BDAJ0AdQBDALyAXQB8gHzAXMBkgH0AdYBtwHzAQ0C9QG3AQ0CDgLYAdcB1wH3AQ8CuQH2ARACuQEQAvgBuwH5AfcBEQLaAfgB2gESAtkBvAETAr0BeAEUArwBeAEVAhQCeAGaARUCmgH7ARUC3gH+AZ4B3wHgARYC/QH/AXsBAALBAQECwAHhARcCwAEXAuIBGALDAeIBGAIZAsMBGQIDAsMB5AEEAhoCpgEDAgUC5QEFAhsC5gEEAsUBHAIEAuYB5gEGAhwC5QEdAucB5wEeAukBHgLqAekB6gEfAtEBHwLqAR4C0QEfArQBtAEfAiACtAEgAu0BtQGLASECiwHtASECIQLwAbUB0gEKAiIC0gEiApABkAEiAiMCkAEjAtQB1gH0ASQC9AHYASQC9QENAiUCDgIkAtgB1wEPAg4C9gH1ASUCDwImAg4C9wEnAg8C9gEoAhAC9wH5AScCJwL5ASkCEAIqAvgB+QHZARIC+AEqAhECKwITArwBLAK9ARMC+gG9ASwCLQK+AdwBLgK+AS0CLwKdAb4BnQEvAt4BMAL8AXkBMAJ5Ad8BMQIwAt8BMQLfARYCFgLgAQAC/wEyAuEBoAH/AeEB4QEyAhcCAQLCAQICFwIYAuIBMwICAuMB4wHkARoCGwI0AuUBHAIGAjUCHQLlATQC5wEdAh4CBgI2AjUCBgLoATYC6AEHAjYCNwIHAggCCALrATcCOALtASAC0wE5AgsC0wHxATkCDgI6AiQCOwL2ASUCDwInAiYCKAL2ATsCEAIoAjwCEgI9AvkB2gE+AhICEQI+AtoBvAEUAisCPwLbAfoBQALcAdsB3AFAAi0CnAFBAt0BLgIvAr4BQQKcAb8B/wH9AUICFwIyAhgCAQICAjMCQwIzAuMBGQJEAgMCQwLjARoCRAJFAgMCGgIEAkYCBQIDAkcCRwIbAgUCHQJIAh4CBwI3AjYC7gFJAuwB7QE4AiECSQLuAe8BSgLwASEC7wG2AUsCSwJJAu8BCgLwAUwCTALwAUoCSwK2AQsCSwILAk0CCgJMAiICCwI5Ak0C8QFOAjkCDALUASMC1QFOAvEB1QFPAk4C1QHWAU8CDAJQAvIB8gFQAvMBJAJRAtYB8wFSAg0CUwIOAiYCJgInAikCKgIQAjwCKQL5AVQCPQJUAvkB+gEsAlUC+gFVAj8C2wE/AkACVgL7Ad0B/AFBAr8BLwJXAt4B/AEwAlgC3gFXAv4BMAJZAlgCMAIxAlkC/gFaAv0BFgJbAjECFgIAAlwCXAIAAgECAQIzAlwCMgJdAhgCXgIZAhgCQwIaAl8CGgJGAl8CRQJHAgMCBAJgAkYCBAIcAmACGwJhAjQCYgIcAjUCHQI0AmMCHwJkAiAC6wEJAmUCIAJkAjgCCQLsAWUC7AFJAmUCSgIhAjgCUQJPAtYBUAJSAvMBUQIkAjoCZgIlAlICJQINAlICUwI6Ag4CEQIqAmcCZwIqAjwCEQJoAj4CZwJoAhECEgJpAj0CPgJpAhICLAITAmoCLAJqAlUCawIUAhUC+wFsAhUC/AFYAkEC/gFXAloCMgL/AUICMwJtAlwCMwJDAm0CGQJeAkQCRAJuAkUCRwJhAhsCbwJgAhwCYQJjAjQCYgJvAhwCSAJwAh4CHgJwAh8CHwJwAmQCcQI3AusBZQJxAusBcgIiAkwCcwJNAjkCcgIjAiICdAIjAnICTgJzAjkCdAIMAiMCUQI6AnUCOwIlAmYCKAI7AnYCPAIoAnYCJgIpAncCdwIpAngCKQJUAngCPQJ5AlQCaQJ5Aj0CPgJoAmkCFAJrAisCLQJAAnoCQQJWAt0BewIvAi4CQQJYAnwCewJXAi8CWAJZAn0CWQIxAlsC/QFaAkICfgJbAhYCFgJcAn4CMgJCAl0CXQJeAhgCXwJtAkMCYAJ/AkYCfwJgAm8CHQJjAoACgQJiAjUCSAIdAoACNgKBAjUCggKBAjYCgwJwAkgCNgI3AoICcQKCAjcCZQKEAnECZQKFAoQCSQKFAmUCOAKGAkoCSQJLAoUChwJOAk8CDAKIAlACOgJTAokCOwJmAnYCUwImAooCigImAncCZwI8AosCiwKMAmcCaAJnAowCEwIrAmoCFQKNAmsCVgKOAvsBQQJ8AlYCewKPAlcCWgKQAkICXAJtAn4CbgJEAl4CkQJFAm4CkgJfAkYCRQKRAkcCRwKTAmECYQKUAmMCSAKAAoMChgJMAkoChQJLApUCSwJNApUCTgKHAnMCdAKIAgwChwJPApYCiAKXAlAClgJPAlECUAKXAlICmAJSApcCdQKWAlECUgKYAmYCZgKYApkCdQI6AokCdgJmApoCPAJ2ApsCmwKLAjwCeQJ4AlQCnAJ5AmkCjAKdAmgCjgJsAvsBngKOAlYCVwKPAloCWQJbAn4CQgKfAl0CXQKfAl4CRgKgApICkQKTAkcCRgJ/AqACkwKUAmECfwJvAqEChAKFApUCTAKiAnICcwKVAk0CdAJyAqICmQKaAmYCiQJTAqMCmwJ2AqQCnQJpAmgCPwJVAqUCLQJ6AqYCLQKmAqcCLgItAqcCngJWAnwCLgKnAnsCWAJ9AnwCfQJZAqgCjwKQAloCqAJZAn4CQgKQAp8CbQKpAn4CbQJfAqkCqgJjApQCqwJvAmICgAJjAqoCqwJiAoECgwKsAnACrQKCAnECcAKsAmQCcQKEAq0CZAKsAjgCOAKsAoYCrgJMAoYCrgKiAkwClQJzAq8CdAKiArAChwKvAnMCiAJ0ArACsQKWAnUCdQKJArICpAJ2ApoCUwKKAqMCigKzAqMCtAKzAooCigJ3ArQCdwJ4ArUCjAKLArYCtwK1AngCtwJ4AnkCVQJqArgCjQIVAmwCqAJ+ArkCqQK6An4CnwK7Al4CXgK7Am4CfwK8AqACgQKCAqsChgKsAq4ChAKVAq0CrQKVAr0CsAKXAogCsQJ1ArICmQK+ApoCpAK/ApsCiwKbAsACwAKbAr8CtgKLAsACtgKdAowCaQLBApwCwQJpAsICaQKdAsICKwJrAsMCagIrAsQCpQJVAsUCPwKlAkACjgKeAsYCjwJ7AscCfAJ9AsgCjwLJApACfgK6ArkCuwKfAsoCywKpAl8CywJfApICzAJuArsCzQLLApICbgLMApECkQLOApMCkwLOApQCfwKhArwCzwJvAqsCgAKqAoMClQKvAr0CmAKXAtACmALRApkCmQLRAr4CmgK+AqQCtAJ3ArUC0gK3AnkC0gJ5ApwCegJAAtMC1AJsAo4C1AKOAsYCfALIAp4CewKnAscCjwLHAskCyAJ9AtUCfQKoAtUCkALWAp8CzgLXApQC2AKUAtcCoQJvAs8CrQKrAoICgwLZAqwCogLaArAC0AKXAtoC2wKWArEC0QKYAtAC3AKxArICiQLcArICiQKjAt0CvgLeAqQCswLdAqMCpALeAr8CtQLfArQC3wK1ArcCtgLAAuAC4QKdArYC4gLSApwCwQLiApwCKwLDAsQCagLEArgCawKNAuMCbALUAo0CpwLkAscCuQLVAqgCyQLWApACqQLLAroCkgKgAuUCvAKhAuYClALYAqoCqgLnAoMCrQLoAqsCogKuAtoCsALaApcChwKWAq8C0QLpAr4C3AKJAuoC3QLqAokCswK0AusCtgLgAuwC0gLfArcCnQLhAu0CnQLtAsICawLjAsMCVQK4AsUCQAKlAtMCegLTAqYC5AKnAqYCxwLuAskC7gLWAskCkgLlAs0C5gKhAs8CqgLYAucC7wKrAugCgwLnAtkC6AKtAr0CrgKsAtkCrwKWAtsC8ALQAtoC3QLxAuoCswLrAt0C3gLyAr8CvwLyAsAC8gLgAsAC7ALhArYCwQLCAvMCyAL0Ap4C1QL1AsgCxwL2Au4CuQK6AtUC1gL3Ap8CnwL3AsoC+AK7AsoC7wLPAqsC2QL5Aq4CrgL5AtoCvQKvAvoC+gKvAtsC3ALbArECvgL7At4C/AK0At8C/QLfAtIC8wLiAsEC/gLzAsIC7QL+AsICxgKeAv8CyAL1AvQCugIAA9UC+ALKAvcCugLLAgEDzQIBA8sC+ALMArsCkQLMAgIDAgPOApECAgMDA84CvALmAgQD1wIFA9gC2AIGA+cC8ALaAvkC+gLbAgcDCAPbAtwC0QLQAgkD6QLRAgkD6gIIA9wCvgLpAvsC6wLxAt0C3gIKA/ICtAL8AusC8gILA+AC3wIMA/wC4gL9AtIC4wKNAg0D/wKeAvQCDgPHAuQCxwIOA/YC1QIAA/UC7gL3AtYCugIBAwADDwOgArwCDwO8AgQDAwPXAs4C2AIFAwYDzwLvAhAD2QLnAvkC6AK9AvoC8AIJA9AC6wL8AhEDCgMLA/ICEgMMA98C3wL9AhID4QLsAhMD4gLzAhQDxQIVAxYDxQIWA6UC5AKmAhcDAQPNAuUC+AICA8wC5QKgAg8D1wIYAwUDGQPmAhADEAPmAs8CGgPbAggDCQMbA+kCHAPpAhsD6QIcA/sCHQPxAusC3gL7AgoD4AITA+wCxALDAh4DwwIfAx4DuALEAiADxAIeAyADuAIgA8UCjQLUAg0DDQMhA+MCIgPTAqUCIwOmAtMCFwOmAiMD9QIAAyQD7wLoAiUD6AL6AiUD+gIHAyYDBwPbAhoD+wIcAycDEQMdA+sCCwMoA+ACwwLjAiEDHwPDAiEDxQIgAxUD1AIpAw0D1AIqAykDxgIqA9QC0wIiAyMD/wIqA8YCFwMOA+QCKwP4AvcCAQMsAwAD1wIDAxgDBAPmAhkDGAMtAwUDBgP5AucCJgMlA/oC+QIuA/ACLgMJA/AC+wInAwoD/AIvAxEDDAMvA/wCKAMTA+AC/QIwAxIDEwMxA+EC/QLiAhQD4QIyA+0CMQMyA+EC8wIzAxQD7QIyA/4CIgOlAhYD9AL1AjQD9QIkAzQDNQMkAwADAAMsAzUDNgP4AisDNwMDAwIDBQMtAwYD+QIGAzgDBwMaAzkDGwMJAzoD6gI7AwgDPAM7A+oCPAPqAvECHQM8A/ECJwM9AwoDCgMoAwsDCgM9AygDEgMvAwwDFAMwA/0C8wI+AzMD/gI+A/MCMgM/A/4C/wL0AkADQQP2Ag4D7gL2AkED7gJBA/cCQgMrA/cCNgMCA/gCAQPlAkMD7wIlA0QDJgMHAzkDCQMuAzoDOgNFAxsDGgMIAzsDHANGAycDEwNHAzEDFANIAzADPgP+Aj8DQgP3AkEDNgMrA0IDAQNDAywDQwPlAg8DGQMQA0kDLQNKAwYDEAPvAkQDBgNKAzgD+QI4Ay4DSwM8Ax0DSwMdAxEDJwNMAz0DEgNNAy8DMANNAxIDMwNIAxQDFwMjA04DDgMXA08DNQM0AyQDAgM2AzcDAwNQAxgDGANQAy0DJgNEAyUDJgM5A1EDUgMbA0UDGwNSAxwDJwNGA0wDKANHAxMDUwMwA0gDPwMzAz4DIgMWA1QDVAMjAyIDFwNOA08DTwNBAw4DVQM0AzUDQQNWA0IDNwM2A1cDBANYAw8DUANZAy0DSQMQA1oDEANEA1oDOwM5AxoDWwM7AzwDRgMcA1wDEQNdA0sDXQMRAy8DMANTA00DIQMNA14DIwNUA04DQAP0AjQDQwMPA18DDwNYA18DNwNXAwMDGQNYAwQDGQNgA1gDRAMmA2EDOANiAy4DYQMmA1EDLgNjAzoDHANSA1wDZANbAzwDPANLA2QDZQNHAygDRwNmAzEDSANnA1MDMgNoAz8DNQMsA2kDaQMsA0MDUAMDA1cDYAMZA0kDYQNaA0QDYgNjAy4DagM5AzsDUgNFA2sDbANkA0sDTANGA20DbgM9A0wDKAM9A24DLwNvA10DZQMoA24DTQNvAy8DcANIAzMDPwNxAzMDHwMhA14D/wJyAyoD/wJAA3IDcwNAAzQDdANBA08DdANWA0EDQgN1AzYDSgNiAzgDUQM5A3YDSwN3A2wDXQN3A0sDbwN4A10DTQN5A28DUwN5A00DRwN6A2YDMQNmAzIDMwNxA3ADVAN7A04DfAN0A08DVQNzAzQDVgN1A0IDVQM1A30DNQNpA30DNgN+A1cDQwNfA2kDLQNZA0oDYQNRA38DfwNRA3YDdgM5A2oDOgOAA0UDRQOAA2sDagM7A1sDawNcA1IDRgNcA20DRwNlA4EDgQN6A0cDUwNnA3kDaAMyA2YDZgOCA2gDaANxAz8DHgMfA4MDHwNeA4MDHgODA4QDIAMeA4QDhQNeAw0DIAOEA4YDFQMgA4YDFgMVA4cDKgOIAykDcwNyA0ADTwNOA3wDVgN0A4kDVgOJA3UDNgN1A34DXwNYA4oDiwNQA1cDjANQA4sDjAONA1ADUAONA1kDYANJA44DYwOAAzoDTANtA48DSANwA2cDcQOQA3ADhgOHAxUDhQMNAykDiAOFAykDKgORA4gDVAMWA5IDFgOHA5IDkgN7A1QDKgNyA5EDewN8A04DkwNzA1UDVwN+A5QDlQNpA5YDlAOLA1cDXwOWA2kDlgNfA4oDYAOXA1gDjQOYA1kDWQOYA5kDSQNaA44DWQOaA0oDWgNhA5sDYwOcA4ADXAOdA20DjwNtA50DXQN4A3cDbgNMA48DgQNlA24DbwOeA3gDngNvA3kDZgN6A58DnwOCA2YDcQOgA5ADaAOgA3EDoQN0A3wDiQN0A6EDaQOiA30DogNpA5UDWAOjA4oDjAOkA40DowNYA5cDpAOYA40DlwNgA6UDYAOOA6UDWQOZA5oDSgOaA2IDYwNiA5wDpgNbA2QDawOnA1wDqAN6A4EDqAOfA3oDkwNVA6kDiQOqA3UDdQOqA34DqwOWA4oDrAOMA4sDrAOtA4wDqwOuA68DqwOKA6MDjAOtA6QDqwOwA64DowOwA6sDsQOkA60DsgOxA60DswOuA7ADtAOxA7IDsAOXA7UDsAOjA5cDsQO2A6QDtgOxA7QDpQO1A5cDmAOkA7YDjgNaA5sDYQN/A5sDagNbA6YDtwNkA2wDZwNwA7gDggOgA2gDcAOQA7kDhQO6A14DhAODA7sDVQN9A6kDlgO8A70DlgO9A5UDvgOLA5QDvAOrA68DiwO+A6wDrwOuA78DlgOrA7wDwAOsA8EDrgPCA78DwAOtA6wDsgOtA8ADwwOyA8ADrgOzA8IDsAO1A7MDxAO0A7IDtQOlA8UDtAPGA7YDtgPGA5gDxgPHA5gDxQOlA8gDjgPIA6UDmAPHA5kDnAPJA4ADygN2A2oDpwPLA1wDnQNcA8sDbAN3A7cDbgOPA8wDzQN3A3gDgQNuA8wDzgN5A2cDZwO4A84DuQO4A3ADnwPPA4IDoAPQA5ADhAO7A4YDkgOHA9EDfAN7A9IDqQN9A9MD1AOqA4kDfQOiA9UDqgPWA34D1wPYA68D2QOvA9gDrwO/A9cDvAOvA9kD2gOsA9sDwQOsA9oD3APAA8ED3QPXA78DrAO+A9sDwwPAA9wDvwPCA90D3gPDA9wD3wPdA8IDwwPeA7ID3gPgA7ID4QPfA8IDsgPgA8QDwgOzA+ED4gPEA+ADswPjA+EDtQPkA7MDxAPiA7QD4gPGA7QD4wOzA+QDtQPFA+QDxwPlA5kDyAOOA+YDmgPnA2IDfwN2A+gD6AN2A8oDagOmA8oDawOAA8kDawPJA6cDZAO3A6YDeQPOA54DgQPpA6gDzwOgA4IDXgO6A+oDgwNeA+oDgwPqA7sDhQOIA+sDewOSA9ID1QPTA30D1APWA6oDwQPaA+wD7QPBA+wD7QPcA8ED2QPuA7wDvQO8A+4DlQO9A+4DlAPbA74D7wPXA90D3APwA94D8QPdA98D8APyA94D8wPxA98D3wPhA/MD3gPyA+AD8gP0A+AD4wPzA+EDxgPiA/UDxgP1A8cD5APFA/YD9gPFA8gDmQP3A5oDjgObA/gDmwN/A/kDnANiA+cD6AP5A38DnAP6A8kDygOmA/sDngP8A3gDngP9A/wDgQP+A+kDngPOA/0DoAPPA9AD/wO5A5AD0AP/A5ADuwMABIYDhQPrA7oDAQSHA4YDhwMBBNEDiAMCBOsDAgSIA5EDAwSRA3IDfAPSAwQEcwMFBHIDBAShA3wDcwOTAwUE1AOJAwYE7wMHBNcD2APXAwcECATZA9gDCQTaAwoE7APaAwkE2QMIBO4DCAQLBO4DogOVAwsE1gOUA34DDASUA9YDCgTaAwwE7gMLBJUDDATbA5QD2gPbAwwE7QMNBNwDDQQOBNwDDgTwA9wDDgQPBPAD8QMQBBEEDwTyA/AD8wMQBPEDEATzAxIEEgQTBBAEEgTzAxQE9AMVBOAD8wPjAxQE4AMWBOIDFgTgAxUEFwQUBOMDFwTjA+QD9QPiAxgEGATiAxYEFwTkA/YD9QMZBMcDxwMZBOUDmQPlA/cDjgP4A+YDGgS3A3cDjwOdAxsEdwPNAxoEjwMbBMwD/APNA3gDzAP+A4EDuAMcBM4DuAO5AxwEhgMABAEEkgPRAx0EkQMDBAIE0gOSAx0EAwRyAwUEHgQFBJMDkwOpAx4EHwQGBKEDBgSJA6EDIATYAwcECATYAyAECQQhBOwD7QPsAyEEIQQNBO0D7wMiBAcE7wMjBCIE3QMjBO8D3QPxAyMEDwQOBCQEJQTxAxEEJgQPBCQEDwQmBPIDJwTyAyYE8gMnBPQDJwQoBPQDFAQTBBIEFQT0AygEFAQXBCkEKgQpBBcE9gMqBBcE9wPnA5oDnAPnAysEKwT6A5wD+wOmAywEyQMtBKcDywOnAy0ELASmA7cDywMuBJ0DtwMaBC8EnQMuBBsEMATNA/wDzgMxBP0DnwOoAzIEzgMcBDEEnwMyBM8DoQMEBB8E0wMzBKkDCAQgBDQE1AM1BNYDNgQKBDcECQQKBDYECAQ4BAsE1QOiAzkEDAQ6BDcECgQMBDcEogMLBDkECwQ4BDkEDATWAzoEJQQjBPEDEQQQBDsEJQQRBDsEPAQ7BBAEEAQTBDwEPQQ8BBMEEwQUBD4EPgQ9BBMEFAQpBD4EKAQ/BBUEFgQVBD8EKQQqBEAEFgQ/BBgEGAQ/BEEE9QNBBEIE9QMYBEEE9gNDBCoEQwT2A8gD9QNCBBkE5gNDBMgD+AObA/kD+gMtBMkDLAS3Ay8EMAQaBM0DRATMAxsEzANFBP4DqAPpAzIEuQNGBBwE0APPA0cEuQP/A0gEugPrA0kESgQdBNEDqQMzBB4EMwTTA0sE1QNLBNMDCQQ2BEwEIQQJBEwECAQ0BDgEIQRMBA0ESwTVAzkENQRNBNYD1gNNBDoEJAROBCYEOwQ8BE8EJgRQBCcEUARRBCcEJwRRBCgEUQRSBCgEKARSBD8EKQRABD4EUwRABCoEQwRTBCoEQwTmA1QEVQQvBBoERwTPAzIEugNWBOoDuwPqAwAESQTrAwIE0QMBBEoEVwQDBAUEWATUAwYE1ANYBDUEBwRZBCAEIARZBDQEBwRaBFkEIgRaBAcEOAQ0BFsEDQRMBFwEXQQ4BFsEXgQNBFwEIgQjBFoEOARdBDkEDQReBA4EXgRfBA4EDgRfBCQEYAQlBDsEXwROBCQEYAQ7BE8EYQQmBE4EYQRQBCYETwQ8BGIEPAQ9BGIEQgRBBGMEQwRUBFME5gP4A2QELARlBPsDLQRmBMsDZwQaBDAERQTMA0QE/QNoBPwDMQRoBP0D6QP+AzIEaQRHBDIEuQNIBEYE0ANHBP8DugNJBFYEAQQABGoEAQRrBEoEbAQCBAMEbAQDBFcEBQQeBG0ENARZBG4ETAQ2BG8ETARvBHAEcARcBEwETgRfBGEEYgQ9BHEEcgRSBFEEPQQ+BHEEcgRzBFIEPgRABHEEcwQ/BFIEcQRABHQEcwR1BD8EPwR1BEEEQARTBHQEQQR1BGMEdQR2BGME5QN3BPcD9wN4BOcDeQToA8oDKwR6BPoDZQQsBC8EywNmBC4ELgR7BBsEVQQaBGcEGwR7BEQEVgQABOoDfAQABFYEAAR8BGoEAQRqBGsE0gMdBH0EfQQEBNIDBAR9BB8EBQRtBFcEHgR+BG0EHgQzBH4EMwRLBH8EWQSABG4ENARuBIEEgQRbBDQENwSCBDYENgSCBG8EWgSABFkEOgSCBDcETQSDBDoEgwSCBDoEIwQlBFoEWgQlBIQEOQRdBIUEhQRLBDkETQQ1BIYEhgSDBE0EXgSHBF8EJQRgBIQEhARgBIgEYQRfBIcEYARPBIgETwRiBIkEYgRxBIoEYwR2BEIEGQRCBHcEVATmA2QEGQR3BOUD+AP5A4sE+QPoA4sEiwToA3kEjATKA/sD+gN6BC0EjAT7A2UERQSNBP4DjQSOBP4D/gOOBDIEMQQcBI8E/wOQBEgE/wNHBJAEkQRWBEkESQQCBJIEkgQCBGwEHQRKBJMEWASUBDUESwSFBJUElgSIBE8ElgRPBIkEYQSXBFAEUASYBFEEmARQBJcEiQRiBIoEUQSYBHIEigRxBJkEcQR0BJkEmgR0BFMEmgRTBJsEmwRTBFQEQgR2BJwEQgScBHcEZAT4A50EdwSeBPcD9wOeBHgEeASfBOcD5wOfBCsEygOMBHkELQSgBGYEZgShBC4E/AOiBDAE/ANoBKIEMQSPBGgEowSRBEkESQSSBKMESgRrBJMEfQQdBJMEHwR9BKQEpAQGBB8EpQRYBAYEMwR/BH4EbgSABKYEpwSBBG4EqASBBKcEgQSoBFsEbwSCBKkEcARvBKkEqgRcBHAEWgSmBIAEqgReBFwEqwSmBFoEqARdBFsErAReBKoEWgSEBKsErQRdBKgEXQStBIUErASHBF4EhASIBK4EiASWBK4EhwSvBGEElwRhBK8ElgSJBLAEiQSKBLAEsASKBLEEmASyBHIEigSZBLEEsgRzBHIEswR1BHMEswS0BHUEtQR0BJoEtAR2BHUEVARkBJsE+AOLBJ0EZQQvBLYEtgQvBFUEoQR7BC4EtwREBHsERQREBLcEogRnBDAEtwSNBEUEaASPBLgEMgSOBGkEuQSPBBwERgS5BBwERgS6BLkERgRIBLoEuwRWBJEEBgSkBKUEbgSmBLwEpwRuBLwEfwRLBJUEqQSCBL0EqgRwBKkEggSDBL0EhASuBKsEhwSsBK8ErgS+BL8EvgSuBJYErwTABJcEsAS+BJYElwSyBJgEswRzBLIEmwTBBJoEnQSLBMIEngTDBHgEwgSLBMQEeATDBJ8EiwR5BMQEnwR6BCsEegTFBC0ELQTFBKAEtgRVBMYEVQRnBMYEaAS4BKIEVgS7BHwEkwRrBMcEkgRsBMgEbARXBMgEbQTIBFcEfQTJBKQEygRtBH4EfgR/BMsEfwTMBMsEfwSVBMwEzQSnBLwEzQSoBKcEzgSmBKsEqATPBK0ElATQBDUEvQSDBNEEqwSuBM4ElQSFBNIEhgTTBIMEgwTTBNEE1ASvBKwE0gSFBK0ErgS/BM4ErwTUBMAEwATVBLIElwTABLIEsgTVBNYE1wSwBLEEsQSZBNcEmQR0BNcE1wR0BLUEtQSaBMEEdgS0BNgEdgTYBJwE2QSbBNoEmwRkBNoEnATbBHcE2wTcBHcEnwTdBHoEeQSMBN4EoQRmBKAE3wR7BKEE4ARnBKIEaQSOBOEERwRpBOIESASQBLoERwTjBJAERwTiBOMEuwSRBOQE5QR8BLsEfATlBGoEawRqBOYEowSSBOcEawTmBMcEfQSTBMkE6ASlBKQEfgTLBMoEWASlBOkE6QSUBFgEpgTqBLwEzQTPBKgE0QSpBL0E6wTsBKkEqQTsBKoEpgTOBOoErASqBOwElQTSBO0ErQTPBO4EhgTQBO8EhgQ1BNAErQTuBPAE0gStBPAE0wSGBO8EzgS/BPEE8QS/BPIE1ATWBMAEwATWBNUEvwS+BPIE8wTyBL4EvgSwBPMEsgTWBPQEsATXBPMEsgT0BLMEtQTzBNcE9AS0BLMEwQSbBNkE2AT1BJwE2gRkBPYE3ASeBHcE9wTEBHkEeQTeBPcExQR6BN0EtgSMBGUE+ATGBGcE+ARnBOAEjgSNBPkEaQThBOIE5ASRBKME+gSSBMgEyQSTBMcEbQT7BMgEbQTKBPsE/ATMBJUEvATqBM0E0QTrBKkElQTtBPwE0wT9BNEE7AT+BKwErAT+BNQE8QTqBM4E/wTUBP4E1AT/BNYEAAXxBPIE8wQABfIE1gT/BPQE/wQBBfQEAgUABfME8wS1BAIF9AQBBbQEtQTBBAIFAwXYBAEFAQXYBLQE2QQCBcEEAwX1BNgE2QTaBAQF9QTbBJwEZASdBPYEBQWMBLYEoAQGBaEEtwQHBY0EjgT5BAgFjgQIBeEEagTlBAkFCQXmBGoE5ASjBOcE5wSSBPoEzQTqBAoF0QT9BOsEzwTNBAsF6gTxBAwFDAUKBeoEzwQLBQ0FzwQNBe4E0gTwBO0E7wQOBdME/QTTBA4FDQXwBO4EDwUMBfEE8QQABQ8FEAX/BP4E/wQQBQEFAAUCBQ8FAwUBBRAFAwURBfUEAgXZBBIFEwX1BBEFEgXZBAQFEwXbBPUEwwQUBZ8ExQTdBBUFxQQGBaAEtgTGBBYFoQQXBd8EewTfBBgFtwQYBQcFGAW3BHsEjQQZBfkEuAQaBaIEGwW4BI8EkAQcBboEkAQdBRwF4wQdBZAEuwTkBB4F5QS7BB4FpATJBB8FHwXoBKQECgULBc0E6wT9BCAFIAXsBOsE/QQOBSAF7AQgBSEF7AQhBf4E8AQiBe0EIwXvBNAECgUMBSQFDQUiBfAEDgXvBCMFJAUlBQoFCgUlBQsFDQULBSUFIgUNBSYFJwUOBSMFIAUOBSgFKAUpBSAFKQUhBSAF/gQhBRAFDAUPBSoFKgUkBQwFDQUlBSYFKAUOBScFKQUQBSEFKgUPBQIFEAUpBQMFKQUrBREFLAUqBRIFEgUqBQIFKQURBQMFEgUEBSwFBAXaBPYEEwXcBNsEnwQUBd0E3gSMBAUFFgUtBbYEogQaBeAEuAQbBRoFuQQuBY8EuQS6BC4F4wTiBB0F5QQeBQkFyQTHBC8FyQQvBR8FyAT7BDAFMQWlBOgE6QSlBDEFMgUnBSMFJQUkBTMFMwUkBSoFJgUlBTQFNAUiBSYFNQUnBTIFKAUnBTUFNQUrBSgFKQUoBSsFLAUzBSoFJQUzBTQFLAU0BTMFNgUrBTUFEQUrBTYFNwU0BSwFLAUEBTcFEwURBTYFNwUEBfYE9gSdBDgF3AQ5BZ4EtgQtBQUFoQQGBRcFFgXGBDoF+AQ6BcYEOwX4BOAEGQWNBAcFjwQuBRsF4gThBDwFPAXhBAgFHgXkBD0FPgXmBAkFPwXmBD4FxwTmBD8F+gTIBDAF/ATtBEAFNgU1BTIFEwVBBdwEOQXcBEEFOAWdBMIEwwSeBEIFwgTEBEMFxAT3BEQFRAX3BN4E3QQUBRUFxQQVBUUFxQRFBQYF3wRGBRgF+AQ7BToFOwXgBEcF4AQaBUcFSAXiBDwFugRJBS4FugQcBUkFSgXkBOcEPQXkBEoFLwXHBD8F6AQfBUsF+wTKBEwFMQXoBEsFTQXpBDEFzAROBcsE7QQiBUAFIwXQBE8FIwVPBTIFNwX2BFAFOQVCBZ4EQwXEBEQFUQXeBAUFRgXfBBcFGgUbBVIFCAX5BDwFCQUeBVMF+gRUBecESgXnBFQF/ARVBcwEVgWUBOkETwXQBJQEQAUiBVcFNAVXBSIFNAU3BVcFNgUyBVgFNgVYBRMFQgVZBcMEwwRZBRQFRAXeBFoFFAVbBRUFLQUWBVwFOgVcBRYFGAVdBQcFGgVSBUcFBwVeBRkFLgVfBRsFLgVJBWAF4gRIBR0FHgU9BWEFUwUeBWEFUwU+BQkFMAX7BEwFywRiBcoEVgXpBE0F/ARABVUFVwU3BVAFWAVBBRMF9gQ4BVAFOAXCBEMFWgXeBFEFRQUVBVsFYwUFBS0FFwUGBWQFFwVkBUYFGAVGBV0FOgU7BWUFXgX5BBkF+QReBWYF+QRmBTwF+gQwBWcFZwUwBWgFHwUvBWkFSwUfBWkFMAVMBWgFygRiBUwFYgXLBE4FMQVqBU0FawWUBFYFawVPBZQEUAU4BWwFFAVtBVsFYwVRBQUFBgVFBWQFLQVcBWMFbgVlBTsFXwUuBWAFbwUdBXAFSAVwBR0FHQVvBRwFVAVxBUoFSgVxBT0FLwU/BWkFSwVqBTEFcgXMBFUFcwUyBU8FMgVzBVgFdAVCBTkFOAVDBWwFWQVtBRQFZQVcBToFRwVuBTsFdQUHBV0FdQVeBQcFdgVSBRsFdgUbBV8FPAVmBUgFHAVvBUkFYQV3BVMFdwV4BVMFPwU+BXkF+gRnBVQFTgXMBHIFegVPBWsFQAVXBXsFcwVPBXoFQQV8BTkFQgV0BVkFfQVDBUQFfgVaBVEFUQVjBX8FZAVFBYAFRgVkBYEFSAVmBYIFeAU+BVMFcQVUBWcFaQU/BXkFgwVqBUsFYgVOBYQFTQVqBYUFTQWFBVYFcgWEBU4FewVXBYYFVwVQBYYFfAVBBVgFUAVsBYcFiAV0BTkFbAVDBYkFigVtBVkFWgV+BUQFfwV+BVEFRQVbBYAFiwVdBUYFjAVuBUcFUgWMBUcFjQVmBV4FjQVeBXUFdgVfBY4FXwVgBY4FcAVIBYIFjwVJBW8FPQWQBWEFkAV3BWEFkAU9BXEFkQU+BXgFeQU+BZEFaAWSBWcFaQWDBUsFaAVMBWIFkgVoBWIFawVWBXoFQAV7BVUFcwV8BVgFhgVQBYcFiAU5BXwFdAWKBVkFQwV9BYkFRAV+BX0FbQWTBVsFfwVjBZQFZAWABYEFgQWLBUYFUgV2BYwFggVmBY0FYAVJBY8FZwWVBXEFaQV5BZYFlQVnBZIFagWDBYUFYgWEBZcFewWGBZgFigWZBW0FkwWABVsFlAVjBVwFbgWaBWUFXQWLBZsFjAWaBW4FmwV1BV0FcAWcBW8FdwWRBXgFgwVpBZYFhQWDBZ0FcgVVBZ4FnwV6BVYFVQWgBZ4FVQV7BaAFbAWJBaEFmQWTBW0FogVcBWUFmgWiBWUFdgWOBaMFcQWkBZAFlQWlBXEFkgViBZcFpgVWBYUFegWfBacFewWYBaAFpwVzBXoFiAV8BagFhwVsBaEFiAWpBXQFqQWKBXQFfQV+BaoFgQWABasFrAWUBVwFgQWtBYsFrQWbBYsFjAV2BaMFdQWuBY0FjgVgBa8FYAWPBa8FsAVwBYIFbwWcBY8FsAWcBXAFdwWQBaQFsQV3BaQFkQV3BbEFgwWWBbIFswWSBZcFhQWdBbQFcwW1BXwFtQWoBXwFtgWHBaEFqAWpBYgFiQW3BaEFfQW3BYkFqgV+BbgFuAV+BX8FXAWiBawFmgW5BaIFrQW6BZsFmwW6BbsFmgWMBbwFjAWjBbwFmwW7BXUFrgV1BbsFowWOBb0FjgWvBb0FsAWCBb4FvgWCBY0FpAVxBaUFlQWSBbMFnQWDBbIFhAW/BZcFhQW0BaYFhAVyBZ4FwAVWBaYFVgXABZ8FhgWHBbYFqQXBBYoFmQWKBcEFmQXCBZMFfwWUBbgFgQWrBcMFgQXDBa0FmgXEBbkFmgW8BcQFvgWNBa4FjwWcBa8FsgWWBcUFlgV5BcUFswWXBb8FngWgBcYFtQVzBacFmAWGBccFxwWGBbYFtgWhBcgFwQXCBZkFogW5BckFnAWwBcoFeQWRBcsFxQV5BcsFzAWlBZUFnQWyBc0FnQXNBbQFvwWEBc4FhAWeBc4FngXGBc4FoAXPBcYFnwXQBacFoAWYBc8FmAXHBc8FyAWhBbcFqQXRBcEFtwV9BdIF0gV9BaoF0wWTBcIFgAWTBdQFuAWUBdUFqwWABdQF1QWUBawFrAWiBckFrQXWBboFuwXXBa4FrwXYBb0FnAXYBa8FzAXZBaUFpAWlBdkFsQWkBdkF2gWxBdkFkQWxBcsFsQXaBcsFzAWVBbMFswW/BdsF0AWfBcAFtQWnBdwFtQXdBagF3QWpBagF3QXRBakFwgXBBd4FqgW4Bd8F1QXfBbgF0wXUBZMFqwXUBcMFuwXgBdcFugXgBbsFowXhBbwFowW9BeEFsAW+BeIFsgXFBeMF5AWyBeMFsgXkBc0FtAXNBeUFvwXOBdsFtAXlBaYFwAWmBeYF3AWnBdAFyAXnBbYFyAW3BdIF0QXeBcEF0gWqBegFwwXUBekFwwXWBa0F6gXhBb0F1wXrBa4F6wW+Ba4F6gW9BdgF4gXKBbAF7AXYBZwFygXsBZwF4wXFBcsFzAWzBe0FpgXlBeYF3AXdBbUFxwW2Be4F3gXRBe8FqgXfBegF1QWsBfAF8AWsBckFuQXEBckF1gXgBboF6wXiBb4F2wXtBbMFwAXmBdAF0AXxBdwF7gW2BecF0QXdBe8F5wXIBfIFyAXSBfIFwgXzBdMFwwXpBdYFyQXEBfQFxAX1BfQFxAW8BfUFvAXhBfUF6gXYBfYF9wX4BcwF2QXMBfgF+QXLBdoF7QX3BcwF4wXLBfkFzwXHBfoFxwXuBfoF+wXdBdwF3gXzBcIF8wX8BdMF1AXTBfwF1AX9BekF1gXpBf4F1gX/BeAF4QXqBQAGAQbiBesFAgbYBewFAwb5BdoF7QXbBQQG2wXOBQUG5QXNBQYG5QUHBuYFzgXGBQgGzgUIBgUG5gUJBtAFxgXPBQoG8QXQBQkG3AXxBQsG3QX7Be8F7wUMBt4F8gXSBQ0GDQbSBegF/QXUBfwFDgbfBdUF8AXJBfQF/gX/BdYF4AUPBtcFAQbrBQ8GDwbrBdcFAAbqBfYF9gXYBQIG7AXKBRAGEAbiBQEGEAbKBeIF2gXZBQMG2wUFBgQG5QUGBgcGxgUKBggGzwX6BQoG+wXcBQsGEQYMBu8F8wXeBQwG6AXfBRIG/AXzBRMGDgbVBRQG1QXwBRQG8AX0BRUG/wUWBuAF9QXhBRcG4AUWBg8G4QUABhcGEAYCBuwFGAbZBfgFAwbZBRgGGQbjBfkFGQbkBeMF9wXtBQQGzQXkBRoGzQUaBgYGCQbmBQcGCwbxBQkG5wUbBu4F+wURBu8F8gUcBucFDQYcBvIFHQYNBugF6AUSBh0GEgbfBQ4G8AUVBhQGHgb+BekFFQb0BR8G/gUgBv8F9AX1BR8GIQYABvYFGgbkBRkGCQYHBiIG7gUbBvoF5wUcBhsG/AUTBiMG/QX8BSMGJAb9BSMGHgb9BSQGHgbpBf0FIAb+BR4G/wUgBhYGHwb1BSUGDwYmBgEGJwYQBgEGAgYhBvYFAwYYBigGAwYoBvkFGQb5BSgGBAYFBikGBQYqBikGBQYIBioGCAYKBisGCgb6BSwG+wULBi0GLQYRBvsFFwYlBvUFLgYPBhYGLwYXBgAGAAYhBi8GJgYnBgEGMAYhBgIGEAYnBgIG+AUxBhgG9wUyBjEG+AX3BTEGBAYzBvcF9wUzBjIGMwYEBikGNAYHBgYGKgYIBisGCwYJBiIG+gUbBiwGEQY1BgwGDAY1BvMFNQYTBvMFEgYOBjYGDgYUBjYGFAYVBjcGHwY4BhUGDwYuBiYGGQYoBjkGGgY0BgYGIgY6BgsGLAYrBgoGLQYLBjsGDQY8BhwGPAYNBh0GEgY9Bh0GEwY1Bj4GPQYSBjYGPgYjBhMGFAY3BjYGPwYeBiQGFQY4BjcGHwYlBjgGIAZABhYGFwYvBiUGQQYmBi4GLwYhBkIGJgZBBicGQgYhBjAGJwYwBgIGMQZDBhgGKAYYBkMGOQZEBhkGRAYaBhkGGgZFBjQGKgZGBikGRwYqBisGBwY0BiIGOgY7BgsGLAYbBkgGHAY8BhsGPAYdBj0GPwYkBiMGSQYeBj8GSQYgBh4GIAZJBkAGQAZKBhYGSgYuBhYGSwYlBi8GMAYnBkwGOQYoBkMGGgZEBkUGRgYzBikGKgZHBkYGNAZNBiIGKwYsBk4GLAZPBk4GSAZPBiwGLQZQBhEGGwY8BkgGUAY1BhEGPgY/BiMGNwY4BlEGJQZSBjgGSwZSBiUGUwZLBi8GQgZTBi8GQQZMBicGVAZEBjkGRQZEBlQGIgZNBjoGKwZOBkcGOgZVBjsGOwZQBi0GSAY8BlYGUAZXBjUGNQZXBj4GPQY2BlgGWQY/Bj4GNwZaBjYGOAZbBlEGXAYuBkoGLgZcBkEGXAZMBkEGMgZdBjEGMQZdBkMGXgY5BkMGMwZfBjIGVAY5Bl4GRgZgBjMGXwYzBmAGVAZhBkUGRQZhBjQGYQZNBjQGYgZGBkcGTgZiBkcGTQZVBjoGPAY9BlYGPQZYBlYGNgZaBlgGUQZaBjcGPwZZBkkGYwZABkkGUgZbBjgGTAZCBjAGXQZeBkMGXQYyBl8GVQZNBmQGTwZiBk4GVQZlBjsGTwZIBmYGZQZnBjsGOwZnBlAGSAZWBmYGVwZQBmcGWQZoBkkGWwZpBlEGaAZjBkkGYwZqBkoGQAZjBkoGawZSBksGUwZrBksGSgZqBlwGTAZsBkIGRgZtBmAGYgZtBkYGYQZuBk0GTQZuBmQGYgZPBm8GZAZlBlUGZgZvBk8GVwZnBnAGcQY+BnAGcAY+BlcGcgZYBloGPgZxBlkGaQZaBlEGWQZxBmgGagZzBlwGbAZrBlMGXAZzBkwGbAZTBkIGXQZfBnQGdQZUBl4GVAZ2BmEGbQZiBm8GcAZnBncGZgZWBngGeAZWBnIGVgZYBnIGUgZ5BlsGaAZ6BmMGawZ7BlIGYwZ6BmoGcwZsBkwGXwZ8BnQGXgZdBnQGfAZfBmAGVAZ1BnYGfQZgBm0GYQZ2Bm4GZQZkBn4GbwZmBn8GZQZ3BmcGfwZmBngGgAZxBnAGcgZaBmkGgQZoBnEGggZpBlsGeQaCBlsGewZ5BlIGegZzBmoGawaDBnsGawZsBoMGcwaEBmwGdAZ8BoUGXgZ0BnUGfAZgBn0GdgZ1BoYGbQZvBn0GZAZuBocGhwZ+BmQGiAZvBn8GfgZ3BmUGfwZ4BokGiQZ4BnIGdwaABnAGgAaBBnEGggZyBmkGgQaKBmgGaAaKBnoGiwZzBnoGhAaDBmwGdAaFBoYGdAaGBnUGdgaGBowGhQZ8Bo0GjQZ8Bn0GbgZ2BocGdgaMBocGbwaIBn0GdwaOBoAGiQZyBo8GjwZyBoIGewaCBnkGegaKBosGgwaEBpAGcwaLBoQGhgaFBpEGjQZ9BpIGhwaMBpMGiAaUBn0GhwaTBn4GlAaIBn8GlAZ/BpUGlQZ/BokGdwZ+BpYGlgaOBncGlQaJBo8GjgaXBoEGjgaBBoAGiwaKBpcGgQaXBooGewaYBoIGewaDBpgGkAaYBoMGmQaQBoQGiwaZBoQGjQaRBoUGjAaGBpoGhgaRBpoGkQaNBpIGlAaSBn0GjAaaBpMGfgaTBpYGmwaWBpMGlwaWBpsGlgaXBo4GnAaVBo8GjwaCBpwGmAacBoIGlwadBosGmAaQBp4GnQaeBpAGnQaQBpkGnQaZBosGkgafBpEGkQafBpoGmgagBpMGmgafBqAGlAahBpIGnwaSBqEGkwagBpsGoQaUBpUGnwahBqIGnwaiBqAGmwagBqMGoQaVBpwGowagBqIGogahBpwGmwajBp0GlwabBp0GogacBp4GowaiBp4GngacBpgGnQajBp4G');

;
// saddle.js
'use strict';
// Two indexed meshes produced by offline/charger.py and offline/portrait.py. Decode the declared glTF
// subset, retaining the original low LOD for distant people and slow devices.
const smallBay={...bayHorse,ix:bayHorse.ix.slice()},smallHead={...faceSculpt};
// The low LOD comes wound the other way round from its normals; turn its triangles so lighting is not read off the back face.
for(let t=0;t<smallBay.ix.length;t+=3){const k=smallBay.ix[t+1];smallBay.ix[t+1]=smallBay.ix[t+2];smallBay.ix[t+2]=k}
function readBronze(buffer){
 const header=new DataView(buffer);
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2)throw Error('GLB');
 const size=header.getUint32(12,true),base=28+size;
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)));
 function view(i){
  const ac=gltf.accessors[i],bv=gltf.bufferViews[ac.bufferView],start=base+(bv.byteOffset||0)+(ac.byteOffset||0);
  if(bv.byteStride)throw Error('interleaved mesh');
  return ac.componentType===5123?new Uint16Array(buffer,start,ac.count):new Float32Array(buffer,start,ac.count*3)
 }
 return ['Bay','Pilgrim'].map(name=>{
  const {attributes:a,indices}=gltf.meshes.find(m=>m.name===name).primitives[0];
  const pos=view(a.POSITION),norm=view(a.NORMAL),color=view(a.COLOR_0),ix=view(indices),count=pos.length/3;
  const b=new Float32Array(count*9);
  for(let k=0;k<count;k++)for(let c=0;c<3;c++){
   b[k*9+c]=pos[k*3+c];b[k*9+c+3]=norm[k*3+c];b[k*9+c+6]=255*color[k*3+c]
  }
  if(!b.every(Number.isFinite)||!ix.every(i=>i<count))throw Error('Invalid mesh');
  const _n=count*10;return {b,ix,headRig:gltf.meshes.find(m=>m.name===name).extras?.headRig,get temp(){return getSculptTemp(_n)}}
 })
}
async function refineSculpt(){
 if(window.__STANDALONE_LIVE__)return;
 try{
  const reply=await fetch('rider.glb');
  if(!reply.ok)return;
  const [bay,face]=readBronze(await reply.arrayBuffer());
  Object.assign(bayHorse,bay);Object.assign(faceSculpt,face)
 }catch{/* The small LOD is available synchronously. */}
}
// A clay flask in a leather sling. Gravity, the moving strap anchor and
// collision with the saddle determine its swing. Simulation runs at 60 Hz.
function waterSling(p,t,bob,oval,rod){
 let [dx,dy,dz]=[.007*sin(2*t),-.255,.055*p.gait*sin(p.phase)];
 let x=.423+dx,y=1.488+bob+dy,z=.341+dz;
 for(let side of [-1,1]){
  rod([.319,1.51+bob,.34+side*.082],[x,y+.061,z+side*.044],.009,0x5c3825);
  rod([x,y+.061,z+side*.044],[x,y-.04,z+side*.069],.008,0x633c28)
 }
 oval(x,y,z,.059,.096,.078,0xa65b35,12);
 oval(x,y+.086,z,.033,.041,.031,0x874128);
 oval(x,y+.123,z,.036,.012,.035,0xc98657);
 oval(x,y+.136,z,.025,.013,.024,0x563420);
 for(let j=0;j<16;j++){
  let pt=i=>[x+.061*cos(i*PI/8),y+.001,z+.078*sin(i*PI/8)];
  rod(pt(j),pt(j+1),.006,0x542f21)
 }
}

;
// neighbours.js
'use strict';
const locals={
 clothier:['יוסף','סוחר האריגים',-60.95,-349.15,PI/2,6,0x417e86,22,-58.01,-349.15,'סוחרים שלחו אליי צמר מהרי יהודה. נסה לזהות את פסי הצבע באריגים בצל, לפני שהשמש מסנוורת אותך.'],
 potter:['חנניה','הקדר',-508.45,-159,PI/2,17,0x784638,21,-506.85,-160.36,'רואה את הקווים הדקים בדופן? היד שלי נשארת כמעט במקום והכד מסתובב. לפני השרפה צריך לתת לו להתייבש.'],
 baker:['יואל','האופה',-505.25,-159,-PI/2,9,0xc78a53,21,-506.64,-160.22,'הכיכרות הראשונות כבר על המדף. את הבצק הדק אני מצמיד לדופן החמה של התנור, ומקלף אותו כשהוא מתנפח.'],
 weaver:['שלומציון','האורגת',-505.8,-155.7,0,13,0x425579,21,-506.85,-157.22,'המשקולות למטה מותחות את חוטי השתי. ביניהם אני מעבירה את חוט הערב, שורה אחר שורה.'],
 keeper:['מתתיה','שומר המים',271.5,71.56,0,26,0x337479,19,272.18,69.65,'ממני והלאה לכיוון צפון נמצאת בריכת האגירה. מצדה האחר של הסוללה יורדות המדרגות הארוכות אל המים.'],
 host:['מרים','בעלת החצר',246.8,116.35,.46,25,0x743c53,20,248,114.6,'את הטיח שעל האגנים אנחנו בודקים לפני הגשם הראשון. די בסדק אחד וכל המים נבלעים באדמה.'],
 guide:['אלעזר','מגדל הזיתים',1.9,742.35,-1.25,21,0x76723d,14,.12,743.3,'מכאן רואים את הדרך כולה. את הזיתים נוריד אל בית הבד בסלים לפני שיתרככו.']
};
const townsfolk={};
function marketOpen(){return hour>=6&&hour<18&&!sabbathNow()}
function settle(){
 for(let [role,[name,job,x,z,face,appearance,color]] of Object.entries(locals)){
  let n=addWalker(x,z,'merchant',null,face);
  if(!n)continue;
  Object.assign(n,{role,visitor:Object.hasOwn(visitors,role),name,job,face,appearance,color,s:.959+.041*sin(appearance),wait:1e7});
  townsfolk[role]=n
 }
 for(let [x,z,X,Z]of [[225,38,266,38],[258,39,313,39],[244,47,244,54],[233,98,269,98],[272,57,272,82],[237,116,257,116],[241,104,268,104],[318.3,52,318.3,84]]){
   if(sight(x,z,height(x,z),X,Z))addWalker(x,z,'local',[[X,Z],[x,z]],atan2(X-x,z-Z))
 }
}
function duty(n){
 if(n.combat==='gone')return false;
 if(n.visitor||n.kind==='soldier')return true;
 if((window.__raining||0)>.45&&n.kind!=='soldier'&&!n.role&&n.gather!=='tamid'&&n.gather!=='torah'&&n.id%3)return false; // in hard rain most go indoors and under the colonnades
 if(n.gather)return gatherOn(n.gather);
 if(n.festival&&!feast)return false;
 if(n.talk||n.role==="clothier"||n.western&&n.id%2===0)return true;
 if(n.role)return marketOpen();
 if(n.kind==='pilgrim'&&n.home[0]> -410&&n.home[0]< -351&&abs(n.home[1]+164)<9&&n.id%3===1)return true;
 if(n.kind==='merchant')return hour>=(6+(n.id%4)*.23)&&hour<17.84+(n.id%3)*.25&&!sabbathNow();
 if(n.kind==='traveler'&&sabbathNow()&&!n.nabatean)return false;
 if(n.kind==='traveler'&&hour>=5.65&&hour<18.5)return true;
 if((solar?.alt??5)<-6)return n.kind==='priest'?n.id%3===1:n.id%6===2;
 if(calWeekday()===5&&hour*60>times.set-150&&hour*60<times.set)return true; // erev Shabbat: everyone is out buying bread and wine
 return !(n.kind==='local'&&hour>12&&hour<14&&n.id%5===0)
}
function tradeMotion(t,cam){
 if(!marketOpen()||hypot(cam.x+506.85,cam.z+159)>22)return;
 let x=-509.826,z=-160.13,h=height(x,z)+.786;
 let a=t*3.66+.57*sin(t*3.3);
 for(let i=0;i<3;i++){
  let b=a+TAU*i/3,u=x+.475*cos(b),v=z+.475*sin(b);
  beam([u,h,v],[u,h+.018,v],.024,0xe6bf80,5,6)
 }
 x=-503.828;z=-160.09;h=height(x,z);
 for(let i=0;i<6;i++){
   let s=(t*.91+i*.317)%1,u=x+.18*sin(i*17+s*2),v=z+.12*cos(i*17+s*2),Y=h+.529+s*.51;
   beam([u,Y,v],[u+.012,Y+.038,v],.011*(1-s),0xffbd63,15,3)
 }
}
// Fictional encounters. An individual's provenance comes from the conversation,
// never from a face preset. Positions off the walking line leave room for crowds.
const visitors={
 alexandria:['יהודית','עולת רגל מאלכסנדריה',-857.36,-154.74,-PI/2,16,0x375f70,16,-859,-154.61],
 herald:['נתן','תושב ירושלים',-693,-166.33,PI,24,0x917544,5,-693,-164.5],
 brother:['אלכסנדר','אחיה של יהודית',-313.75,-56,PI/2,20,0x944b34,4,-312,-56],
 rome:['לוקיוס','סופר רומי',-57.02,-331,PI/2,14,0xe3c9a7,22,-55,-331],
 caravaner:['מלכו','סוחר נבטי מפטרה',-53.14,-315,-PI/2,27,0x6e463a,22,-55,-315],
 cyrene:['תמר','עולת רגל מקירנה',-56.86,-269,PI/2,22,0x565478,23,-55,-269]
};
Object.assign(locals,visitors);

;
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
const _walkerList=[],_walkerBins=new Map(),_walkerUsedBins=[];
let _walkerTick=0;
let garrisonFrame=0;
function walkers(p,dt,t){
 _walkerTick++;
 for(let i=0;i<_walkerUsedBins.length;i++)_walkerUsedBins[i].length=0;
 _walkerUsedBins.length=0;
 if(_walkerBins.size>600)_walkerBins.clear();
 _walkerList.length=0;
 const px=p.x,pz=p.z;
 for(let i=0;i<crowd.length;i++){
   const n=crowd[i];
   if(abs(n.x-px)>105||abs(n.z-pz)>105||!activeWalker(n))continue;
   _walkerList.push(n);
   const b=floor(n.x*.33333333)*2000+floor(n.z*.33333333);
   let arr=_walkerBins.get(b);
   if(!arr){arr=[];_walkerBins.set(b,arr);}
   if(arr.length===0)_walkerUsedBins.push(arr);
   arr.push(n);
 }
 const bins=_walkerBins;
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
  let d=sqrt(d2),bearing=atan2(dx,-dz);
  let score=d-(n.role?.58:0)+.45*(1-cos(p.heading-atan2(-dx,dz)));
  if(d<3.23&&score<best&&abs(y-p.y)<1.56&&sight(x,z,y,p.x,p.z)){best=score;selected=n}
  n.wait=max(0,n.wait-stepDt);n.cool-=stepDt;n.talk=max(0,n.talk-stepDt);n.chat=max(0,n.chat-stepDt);
  if(n===speaking)n.talk=max(n.talk,2); // stay and face the player for the whole conversation
  if(n.talk>0&&d>5)n.talk=0;
  if(n.cv){n.cv(bearing,d,stepDt,t);continue} // the people of the caravans walk with their camels (caravan.js)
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
  const K=floor(x*.33333333)*2000+floor(z*.33333333);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const others=bins.get(K+i*2000+j);if(!others)continue;
    for(let oi=0;oi<others.length;oi++){
     const b=others[oi];
     if(b===n||abs(b.y-y)>1.35)continue;
     const u=x-b.x,v=z-b.z,d2b=u*u+v*v;
     if(d2b>5.5696)continue;
     const L=sqrt(d2b)||.001;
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
  if(n.gather&&!risk&&d>=safe){vx=vz=0;n.wait=1e7;n.tx=undefined;if(!n.talk&&!n.chat&&n.grace<=0)turn=n.face+.2*sin(t*.37+n.id*2.1)}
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
  let a=x+n.vx*stepDt,b=z+n.vz*stepDt;
  if(available(a,b,y)){n.x=a;n.z=b}
  else if(available(a,z,y)){n.x=a;n.vz=0}
  else if(available(x,b,y)){n.z=b;n.vx=0}
  let walk=hypot(n.x-x,n.z-z);
  n.stuck=walk<.14*stepDt&&desired>.41?n.stuck+stepDt:0;
  if(n.stuck>1.6){n.tx=undefined;n.stuck=0;if(n.path)n.index=1-n.index;n.wait=.73}
  n.phase+=walk*TAU/((window.__stride?__stride(n.id):1.39)*n.s);n.gait=mix(n.gait,min(1,walk/max(.001,stepDt)/.57),min(1,stepDt*10));
  n.y=height(n.x,n.z,y);n.visualY=mix(n.visualY??n.y,n.y,min(1,stepDt*12))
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
 const lowDet=economy(),g=hero?(lowDet?12:18):pose.close?(lowDet?10:14):(lowDet?6:8),body=veil?.90:1+sin(id*716)*.113;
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
 function limb(a,b,w,k,end=w){beam(a,b,w,k,k===skin?23:k===hair?32:k===cloth?21:30,custom?(lowDet?6:8):5,end)}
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
 let lit=!field||field[round((z-footY*SZ+SHZ)*SCALE)*SM+round((x-footY*SX+SHX)*SCALE)]<(footY+.38+128)*256;
 if(!lit&&!rider){
   for(let s of [-1,1]){
     let foot=feet[s>0?1:0],u=x+foot.side*co-foot.zf*si,v=z+foot.side*si+foot.zf*co;
     pillar(u,height(u,v,y)+.014,v,.091,.002,.096,0x8e7866,12,10,.81)
   }
 }
 if(lit){
  if(!hero&&!rider){
   const sy=footY+.015;
   face([x-.2,sy,z-.12],[x+.13,sy,z+.21],[x+.13-1.74*SX,sy,z+.21-1.74*SZ],[x-.2-1.74*SX,sy,z-.12-1.74*SZ],0x9b8575,12)
  }else{
   const baseY=footY+(rider?.043:.015),slopeDiv=z>125?clamp(1-(si*SX-co*SZ)*(pose.grade||0),.45,2.8):1;
   for(let i=i0;i<end;i+=10){
    const dh=(ar[i+1]-y+(rider?.684:0))/slopeDiv;
    streamVertex(ar[i]-dh*SX,baseY,ar[i+2]-dh*SZ,0,0,157,133,116,12,0)
   }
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
 if(!liveShadows&&field&&field[round((z-y*SZ+SHZ)*SCALE)*SM+round((x-y*SX+SHX)*SCALE)]<(y+.38+128)*256)
 face([x-.2,y+.015,z-.12],[x+.13,y+.015,z+.21],[x+.13-1.74*SX,y+.015,z+.21-1.74*SZ],[x-.2-1.74*SX,y+.015,z-.12-1.74*SZ],0x9b8575,12)
}
function veryDistant(x,y,z,s,c,id){
 const priest=c===ivory,veil=!priest&&id%3===1,cloth=priest?0xfff7df:veil||id%3===0?c:0xe9d1a8;
 pillar(x,y+.15*s,z,.21*s,.85*s,.16*s,cloth,0,5,.82,0,false);
 pillar(x,y+1.0*s,z,.17*s,.4*s,.2*s,priest||id%4===0?cloth:tone(npcCloth[(id+2)%8],.92),0,5,.8,0,false);
 pillar(x,y+1.45*s,z,.11*s,.22*s,.1*s,priest?white:veil?cloth:0xad7652,0,5)
}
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
function beastsStep(dt){
 for(const b of beasts){
  const L=b.leader;let back=b.beast==='camel'?(L.kind==='camel'?3.4:2.8):L.kind==='merchant'?1.6:2.3,side=L.kind==='merchant'?(b.beast==='camel'?2.2:1.1):.35;
  if(b.lead){back=.55*(b.beast==='mule'?1.15:1);side=.82} // led by the halter: the animal's head at the handler's right hand
  let tx=L.x-sin(L.angle)*back+cos(L.angle)*side,tz=L.z+cos(L.angle)*back+sin(L.angle)*side;
  if(b.lead&&!valid(tx,tz,b.y,.3)){tx=L.x-sin(L.angle)*1.5;tz=L.z+cos(L.angle)*1.5} // no room beside him: it falls in behind
  const dx=tx-b.x,dz=tz-b.z,d=hypot(dx,dz);
  if(d>12){b.x=tx;b.z=tz}
  const go=b.lead?(d>.04?min(d,dt*min(4,1.6+d*5)):0):d>.25?min(d,dt*clamp(d*1.4,0,1.9)):0,ox=b.x,oz=b.z;
  if(go>0){b.x+=dx/d*go;b.z+=dz/d*go}
  const moved=hypot(b.x-ox,b.z-oz),sp=moved/max(dt,1e-3);
  if(moved>1e-3){const want=atan2(b.x-ox,oz-b.z),dh=deltaTurn(b.heading,want);b.turn=dh;b.heading+=dh*min(1,dt*3)}
  b.phase+=moved*TAU/(b.beast==='camel'?2.6:1.55);b.gait=mix(b.gait,min(1,sp/1.1),min(1,dt*4));b.pace=sp;b.idle=sp<.08;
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
// The Temple's day, heard across the city: silver trumpets at the morning and
// afternoon daily offering (Mishnah Tamid 3, 7; Pesachim 5:1), and on Friday
// afternoon the shofar blasts that stop work before the Sabbath (Shabbat 35b).
function horn(kind,x,z){
 if(!audio||muted||audio.state!=='running')return;
 const d=hypot(x-p.x,z-p.z),g=.32*clamp(1-d/1600,0,1)**1.5;if(g<.01)return;
 const shofar=kind==='shofar',f0=shofar?233:440,pat=shofar?[[0,2.2,'t'],[2.8,1.6,'s'],[4.9,2.2,'t']]:[[0,1.3,'t'],[1.5,1.2,'r'],[3,1.3,'t']];
 for(const [t0,dur,type] of pat){
  const now=audio.currentTime+.05+t0,o=audio.createOscillator(),o2=audio.createOscillator(),lp=audio.createBiquadFilter(),gn=audio.createGain(),lfo=audio.createOscillator(),lg=audio.createGain();
  o.type='sawtooth';o2.type='square';lp.type='lowpass';lp.frequency.value=shofar?950:2600;lp.Q.value=3;
  o.frequency.setValueAtTime(f0*.93,now);o.frequency.exponentialRampToValueAtTime(f0,now+.15);o2.frequency.value=f0*2.003;
  if(shofar&&type==='t'){o.frequency.setValueAtTime(f0,now+dur-.35);o.frequency.exponentialRampToValueAtTime(f0*1.49,now+dur-.2)}
  lfo.frequency.value=shofar?4.2:5.6;lg.gain.value=shofar?3:2;lfo.connect(lg);lg.connect(o.frequency);
  const mix2=audio.createGain();mix2.gain.value=.25;o2.connect(mix2).connect(lp);o.connect(lp);lp.connect(gn);gn.connect(volume);if(hall)gn.connect(hall);
  gn.gain.setValueAtTime(0,now);
  if(type==='r'||type==='s'){const n=type==='r'?9:3,step=dur/n;for(let k=0;k<n;k++){const a=now+k*step;gn.gain.setValueAtTime(0,a);gn.gain.linearRampToValueAtTime(g,a+.03);gn.gain.setValueAtTime(g,a+step*.6);gn.gain.linearRampToValueAtTime(0,a+step*.85)}}
  else{gn.gain.linearRampToValueAtTime(g,now+.1);gn.gain.setValueAtTime(g,now+dur-.15);gn.gain.linearRampToValueAtTime(0,now+dur)}
  for(const q of [o,o2,lfo]){q.start(now);q.stop(now+dur+.1)}
 }
}
const hornDone=new Set();
function templeDay(){
 const m=hour*60,day=calJD(),w=calWeekday(),ev=[['dawn',times.rise-25,'trumpet'],['tamid',times.noon+150,'trumpet']];
 if(w===5)ev.push(['erev1',times.set-45,'shofar'],['erev2',times.set-20,'shofar']);
 for(const [k,at,kind] of ev){const key=k+day;if(m>=at&&m<at+3&&!hornDone.has(key)){hornDone.add(key);horn(kind,0,30);if(k==='erev1')toast('תקיעות השופר מן המקדש: ערב שבת. השוק נסגר.');if(k==='dawn')toast('תקיעת חצוצרות מן המקדש: קרבן התמיד של שחר.')}}
}
let callClock=0;
function animalCalls(dt){
 callClock+=dt;if(callClock<1)return;callClock=0;templeDay();
 for(const b of flock){if(hypot(b.x-p.x,b.z-p.z)>40)continue;
  if(b.dog){if(rand()<(solar?.alt<0?.05:.015))animalCall('dog',b.x,b.z,.5)}
  else if(rand()<.012)animalCall('sheep',b.x,b.z,b.goat?.35:.45)}
 for(const b of beasts){if(hypot(b.x-p.x,b.z-p.z)>40)continue;
  if(rand()<(b.beast==='camel'?.008:.006))animalCall(b.beast==='camel'?'camel':'donkey',b.x,b.z,.55)}
}
// Work in the fields by month (the Gezer calendar and the Mishnah): barley and
// wheat harvest, threshing on the village floor, vintage, the olive press, ploughing.
const fieldWork=new Map(),ghosts=[];
function workOf(m){return m<=1?'barley':m===2?'wheat':m===3?'thresh':m<=5?'vintage':m<=7?'olive':m<=9?'plough':'prune'}
function circler(cx,cz,r,speed){const g={cx,cz,r,ang:0,speed,kind:'camel',id:1,home:[cx,cz],get x(){return this.cx+cos(this.ang)*this.r},get z(){return this.cz+sin(this.ang)*this.r},get y(){return height(this.x,this.z)},get angle(){return atan2(-sin(this.ang),-cos(this.ang))}};ghosts.push(g);return g}
function villageLife(){
 const W=window.__villageWork||{},job=workOf(cal.m);
 for(const s of landVillages()){
  if(!s.houses||s.people==='roman')continue;
  const [cx,cz]=landGame(s.lat,s.lon),d=hypot(cx-p.x,cz-p.z),have=fieldWork.get(s.id);
  if(have&&(d>1600||have.job!==job)){for(const n of have.people){const j=crowd.indexOf(n);if(j>=0)crowd.splice(j,1)}for(const b of have.beasts){const j=beasts.indexOf(b);if(j>=0)beasts.splice(j,1)}for(const g of have.ghosts){const j=ghosts.indexOf(g);if(j>=0)ghosts.splice(j,1)}fieldWork.delete(s.id);continue}
  if(have||d>600||!W[s.id])continue;
  const w=W[s.id],rec={job,people:[],beasts:[],ghosts:[]};fieldWork.set(s.id,rec);
  const spot=(job==='thresh'?w.thresh:job==='olive'?w.press:null)||w.thresh||w.press;if(!spot)continue;
  const [sx,sz]=spot;if(job==='thresh')rec.straw=[sx,sz];
  if(job==='thresh'||job==='olive'){ // an animal walking the floor or turning the crushing stone
   const g=circler(sx,sz,job==='thresh'?4.2:2.1,job==='thresh'?.32:.22);rec.ghosts.push(g);const b=addBeast(g,'donkey',s.houses);b.load=-1;rec.beasts.push(b);
  }
  const n=job==='olive'?3:4;
  for(let k=0;k<n*4&&rec.people.length<n;k++){const a=k*1.37,r=(job==='thresh'?8:job==='olive'?4:16)+k%3*3,x=sx+cos(a)*r,z=sz+sin(a)*r;
   const q=addWalker(x,z,'local',[[x+3,z+2],[x-3,z-2]],a);if(q){q.group='farmer';q.job=job;q.people=s.people;q.id=q.id*3;q.pace=.6;rec.people.push(q)}}
 }
}
// People of the village: they go between their gates and the middle of the village, and stay in after dark.
const villagers=new Map();
function villageFolk(){
 const K=window.__villageKit||{},cap=matchMedia('(pointer: coarse)').matches?6:12;
 for(const s of landVillages()){
  const k=K[s.id],have=villagers.get(s.id);if(!have&&!(k&&k.mid))continue;
  const c=k?.comps,[mx,mz]=k?.mid||[0,0],d=hypot(mx-p.x,mz-p.z),night=solar&&solar.alt<-6;
  if(have){if(d>700||night){for(const n of have){if(n===speaking)continue;const j=crowd.indexOf(n);if(j>=0)crowd.splice(j,1)}villagers.delete(s.id)}continue}
  if(d>320||night)continue;
  const list=[];villagers.set(s.id,list);
  for(let i=0;i<c.length&&list.length<cap;i++){const g=c[i].gate,t=.25+.5*((i*.618)%1),x=mix(g[0],mx,t)+(i%3-1)*.8,z=mix(g[1],mz,t)+(i%2-.5),n=addWalker(x,z,i%4===3?'merchant':'local',[[mix(g[0],mx,.12),mix(g[1],mz,.12)],[mix(g[0],mx,.85)+(i%5-2)*1.6,mix(g[1],mz,.85)+(i%3-1)*1.8]],i);
   if(n){n.people=s.people;n.villager=1;n.group='villager';n.pace=.7+.3*((i*.37)%1);list.push(n)}}
 }
}
function ghostStep(dt){for(const g of ghosts)g.ang+=dt*g.speed/max(g.r,1)*1.4}
function flockStep(dt){
 for(const b of flock){
  const L=b.leader;b.wait-=dt;
  if(b.wait<0){const a=rand()*TAU,r=1.6+rand()*(b.roam||(b.dog?10:b.goat?8:6));b.ox=cos(a)*r;b.oz=sin(a)*r;b.wait=b.dog?2+rand()*5:3+rand()*7}
  const tx=L.x+b.ox,tz=L.z+b.oz,dx=tx-b.x,dz=tz-b.z,d=hypot(dx,dz);
  if(d>30){b.x=tx;b.z=tz;b.y=height(tx,tz);continue}
  const sp=d>.6?min(b.dog?2.2:1.3,d*.45):0,ox=b.x,oz=b.z;
  if(sp){const a=b.x+dx/d*sp*dt,c=b.z+dz/d*sp*dt;if(available(a,c,b.y)){b.x=a;b.z=c}else b.wait=0}
  const m=hypot(b.x-ox,b.z-oz);
  if(m>1e-4){const want=atan2(b.x-ox,oz-b.z);b.heading+=deltaTurn(b.heading,want)*min(1,dt*4)}
  b.phase+=m*TAU/.55;b.gait=mix(b.gait,min(1,m/max(dt,1e-3)/.7),min(1,dt*5));b.y=height(b.x,b.z,b.y)
 }
}
function blobber(T,id){
 return function blob(cu,cv,cw,ru,rv,rw,col,m=7,n=9,lump=0){
  let last;
  for(let i=0;i<=m;i++){
   const f=PI*i/m,rr=sin(f),w=cw-rw*cos(f),row=[];
   for(let j=0;j<n;j++){const a=TAU*j/n,l=1+lump*sin(a*3+i*2.1+id);row.push(T(cu+cos(a)*ru*rr*l,cv+sin(a)*rv*rr*l,w))}
   if(last)for(let j=0;j<n;j++){const jj=(j+1)%n;face(last[j],last[jj],row[jj],row[j],tone(col,.9+.12*sin(j*2.3+i)))}
   last=row
  }
 }
}
// Canaan-type dog: sandy coat, pricked ears, tail curled over the back.
function dog(b,t){
 const {x,y,z}=b,si=sin(b.heading),co=cos(b.heading),k=b.s,q=b.gait;
 const T=(u,v,w)=>[x+(co*u-si*w)*k,y+v*k,z+(si*u+co*w)*k],blob=blobber(T,b.id);
 const coat=[0xb08a5a,0x9c7448,0xc9a878,0x5a4636][b.id%4],bob=.01*q*sin(b.phase*2),sniff=(1-q)*.12*smooth(0,.8,sin(t*.7+b.id));
 blob(0,.46+bob,0,.1,.12,.3,coat,8,10);
 beam(T(0,.5+bob,-.24),T(0,.6+bob-sniff,-.38),.06,coat,0,6,.05);
 blob(0,.6+bob-sniff,-.45,.06,.065,.1,coat,5,8);beam(T(0,.58-sniff,-.52),T(0,.57-sniff,-.6),.03,tone(coat,.7),0,5,.02);
 for(const s of [-1,1])beam(T(s*.035,.64-sniff,-.42),T(s*.045,.73-sniff,-.41),.022,coat,0,4,.003);
 beam(T(0,.52+bob,.27),T(0,.66+bob,.33),.03,coat,0,5,.025);beam(T(0,.66+bob,.33),T(.04,.68,.22),.025,tone(coat,1.1),0,5,.01);
 for(const [s,fw] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const ph=b.phase+(s*fw>0?0:PI),sw=.1*q*sin(ph),lift=.05*q*max(0,cos(ph));
  beam(T(s*.06,.4+bob,fw*.21),T(s*.06,lift,fw*.21+sw),.022,tone(coat,.9),0,5,.016)}
}
// Dromedary of a Nabatean caravan: hump, long curved neck, pacing gait, pack saddle.
function camel(b,t){
 const {x,y,z}=b,si=sin(b.heading),co=cos(b.heading),q=b.gait;
 const K=1.12,T=(u,v,w)=>[x+(co*u-si*w)*K,y+v*K,z+(si*u+co*w)*K],blob=blobber(T,7);
 const hide=b.coat||0xa88456,dark=tone(hide,.75),bob=.03*q*sin(b.phase*2),sway=.04*q*sin(b.phase);
 blob(sway,1.55+bob,0,.42,.46,.92,hide,16,22,.015);
 blob(sway,1.98+bob,.05,.3,.36,.44,hide,10,18);
 const n0=T(sway,1.62+bob,-.72),n1=T(0,1.42+bob,-1.12),n2=T(0,1.72+bob,-1.42),hd=1.9+bob+.04*sin(t*.9);
 beam(n0,n1,.24,hide,0,8,.15);beam(n1,n2,.15,hide,0,8,.11);beam(n2,T(0,hd,-1.55),.1,hide,0,8,.09);
 blob(0,hd,-1.68,.1,.11,.24,hide,6,9);blob(0,hd-.04,-1.9,.075,.07,.08,dark,4,8);
 for(const s of [-1,1]){beam(T(s*.06,hd+.08,-1.55),T(s*.09,hd+.13,-1.52),.02,hide,0,4,.008);blob(s*.085,hd+.03,-1.72,.012,.016,.022,0x1a120c,3,6)}
 blob(sway,2.12+bob,.05,.3,.1,.42,0x7a2a20,5,12);
 for(const s of [-1,1]){blob(s*.5+sway,1.6+bob,.05,.16,.3,.36,[0xcbb38a,0x8a6a48][(s+1)/2],9,14,.04);beam(T(s*.25,2.08+bob,-.2),T(s*.5,1.85+bob,-.2),.015,0x5a4330,0,4,.015)}
 beam(T(0,1.6+bob,.82),T(0,.95+bob,.95),.035,dark,0,5,.02);
 for(const [s,fw] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  const ph=b.phase+(s>0?0:PI),sw=.35*q*sin(ph),lift=.12*q*max(0,cos(ph));
  const hip=T(s*.22+sway,1.3+bob,fw*.6),knee=T(s*.2,.62+lift*.6,fw*.62+sw*.6+(fw<0?-.04:.06)),foot=T(s*.19,lift,fw*.6+sw);
  beam(hip,knee,.13,hide,0,7,.065);beam(knee,foot,.06,hide,0,6,.045);blob(s*.2,.04+lift,fw*.6+sw-.04,.09,.04,.11,dark,3,8)
 }
}
function sheep(b,t){
 if(b.dog)return dog(b,t);
 const {x,y,z,goat}=b,si=sin(b.heading),co=cos(b.heading),k=b.s,q=b.gait;
 const T=(u,v,w)=>[x+(co*u-si*w)*k,y+v*k,z+(si*u+co*w)*k];
 const graze=(1-q)*smooth(-.2,.6,sin(t*.4+b.id*1.7));
 function blob(cu,cv,cw,ru,rv,rw,col,m=7,n=9,lump=0){
  let last;
  for(let i=0;i<=m;i++){
   const f=PI*i/m,rr=sin(f),w=cw-rw*cos(f),row=[];
   for(let j=0;j<n;j++){const a=TAU*j/n,l=1+lump*sin(a*3+i*2.1+b.id);row.push(T(cu+cos(a)*ru*rr*l,cv+sin(a)*rv*rr*l,w))}
   if(last)for(let j=0;j<n;j++){const jj=(j+1)%n;face(last[j],last[jj],row[jj],row[j],tone(col,.9+.12*sin(j*2.3+i)))}
   last=row
  }
 }
 const wool=goat?0x26201c:[0xa89a80,0x9c8d74,0xb3a58b][b.id%3],face0=goat?0x2b2420:0x6e4a32,leg=goat?0x221c18:0x5a4230;
 const bob=.012*q*sin(b.phase*2);
 blob(0,.56+bob,0,goat?.15:.21,goat?.17:.22,goat?.36:.4,wool,10,14,goat?.04:.07);
 if(!goat)blob(0,.47+bob,.42,.13,.15,.11,tone(wool,.95),5,8,.05); // the fat tail
 else beam(T(0,.66,.33),T(0,.78,.4),.02,wool,0,4,.008);
 const hv=.74+bob-.34*graze,hw=-.47-.05*graze;
 beam(T(0,.62+bob,-.3),T(0,hv,hw),goat?.06:.08,goat?wool:tone(wool,.9),0,6,.055);
 blob(0,hv-.02,hw-.09,goat?.055:.065,goat?.065:.075,.12,face0,5,7);
 for(const s of [-1,1]){
  beam(T(s*.05,hv+.02,hw-.03),T(s*(goat?.12:.13),hv-(goat?.04:.07),hw+.0),.016,face0,0,4,.008); // ears
  if(goat)beam(T(s*.025,hv+.05,hw-.06),T(s*.05,hv+.17,hw+.06),.014,0x5a4a3a,0,4,.004); // horns
 }
 if(goat)beam(T(0,hv-.08,hw-.15),T(0,hv-.16,hw-.13),.014,wool,0,4,.004); // beard
 for(const [s,fw] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  const ph=b.phase+(s*fw>0?0:PI),sw=.12*q*sin(ph),lift=.05*q*max(0,cos(ph));
  const hip=T(s*(goat?.08:.11),.44+bob,fw*(goat?.24:.27)),foot=T(s*(goat?.08:.1),lift,fw*(goat?.24:.27)+sw);
  beam(hip,foot,goat?.024:.028,leg,0,5,.016)
 }
}
// Festival camps: pilgrims' goat-hair tents on the slopes round the city at
// Passover and Sukkot (War 6.423-425 counts the Passover crowds), and leafy
// booths beside the houses at Sukkot.
const feastSpots=[];
function placeFeastSpots(){
 for(let z=300;z<1300;z+=17)for(const off of [-46,-28,24,40,62]){const x=roadEast(z)+off+((z*7)%9),zz=z+((x*3)%5);
  if(valid(x,zz,height(x,zz),2.2))feastSpots.push({x,z:zz,y:height(x,zz),a:(z*.37+off)%TAU,tent:true})}
 for(const n of crowd){if(n.kind!=='local'||n.id%3)continue;const x=n.home[0]+2.6,z=n.home[1]+1.4;if(valid(x,z,height(x,z),1.4))feastSpots.push({x,z,y:height(x,z),a:n.id%4*PI/2,tent:false})}
}
function feastKind(){const f=calFeastName();return f.includes('פסח')?'pesach':f.includes('סוכות')?'sukkot':''}
function tent(q){
 const si=sin(q.a),co=cos(q.a),T=(u,v,w)=>[q.x+co*u-si*w,q.y+v,q.z+si*u+co*w];
 const W=1.9,L=2.3,H=1.7,lo=.35,c=[0x2a231d,0x352b23,0x221c17][(q.x|0)&1?0:1];
 for(const s of [-1,1]){face(T(0,H,-L),T(0,H,L),T(s*W,lo,L),T(s*W,lo,-L),c,21);beam(T(s*W,lo,-L),T(s*W*1.5,0,-L-.4),.012,0x8a7a5a,0,3)}
 face(T(-W,lo,L),T(W,lo,L),T(0,H,L),T(0,H,L),c,21);
 for(const w of [-L,0,L])beam(T(0,0,w),T(0,H,w),.03,0x5a4330,0,4);
 for(let k=-2;k<=2;k++)beam(T(-W*.98,lo+.05,k*.9),T(W*.98,lo+.05,k*.9),.008,0x6a5a48,0,3)
}
function booth(q){
 const si=sin(q.a),co=cos(q.a),T=(u,v,w)=>[q.x+co*u-si*w,q.y+v,q.z+si*u+co*w],H=2.1;
 for(const [u,w] of [[-1,-1],[1,-1],[-1,1],[1,1]])beam(T(u,0,w),T(u,H,w),.05,0x7a5a3a,0,5);
 for(const w of [-1,1])beam(T(-1.05,H,w),T(1.05,H,w),.04,0x6a4a2e,0,4);
 for(let k=0;k<7;k++){const u=-1+k/3;beam(T(u,H+.04,-1.1),T(u,H+.04,1.1),.03,0x5a6a2e,0,4);
  face(T(u-.18,H+.08,-1.1),T(u+.18,H+.08,-1.1),T(u+.18,H+.1,1.1),T(u-.18,H+.1,1.1),[0x5e7430,0x6c7a34,0x4e6428][k%3],21)}
 for(let k=0;k<9;k++){const w=-1+k/4;beam(T(-1,0,w),T(-1,1.4+.1*sin(k*3),w),.02,0x9a8a5a,0,3)}
}
const visibleCrowd=[];
function actors(p,t,cam,show){
 const limited=economy(),gait=gpu&&window.__gait;dynamic=streamMesh;dynamic.used=0;if(gait)gait.start();
 if(p.riding){if(gait&&gait.put(p,t))ridden(p,t,!show,gait);else horse(p,t,!show)}
 else if(show&&!window.__THREE_ACTIVE__)person(p.x,p.y,p.z,p.heading,p.phase,p.gait,1,white,true,t,0,p);
 if(restingHorse){const rx=restingHorse.x-p.x,rz=restingHorse.z-p.z;if(rx*rx+rz*rz<2209&&!(gait&&gait.put(restingHorse,t)))horse(restingHorse,t)}
 {let drawn=0;const cap=economy()?1:portable?2:4,near=[];
  for(const b of beasts){const dx=b.x-cam.x,dz=b.z-cam.z,r2=dx*dx+dz*dz;if(r2<1600&&(r2>1.7||cam.y>b.y+2.6)&&dx*cam.si-dz*cam.co>-3&&(b.leader.kind==='camel'||activeWalker(b.leader))&&(b.beast==='camel'||!sabbathNow())&&!(b.x>-310&&b.x<134&&b.z>-58&&b.z<124))near.push([r2,b])}
  near.sort((a,b)=>a[0]-b[0]);for(const [,b] of near){if(gait&&gait.put(b,t)){halter(b,t);continue}if(b.beast==='camel'){camel(b,t);continue}if(drawn++>=cap)continue;horse(b,t)}}
 if(gait)gait.end();
 {const fk=feastKind();if(fk){let drawn=0;const cap=economy()?12:portable?24:50;
  for(const q of feastSpots){if(q.tent!==(fk==='pesach')&&!(q.tent&&fk==='sukkot'))continue;const dx=q.x-cam.x,dz=q.z-cam.z;if(dx*dx+dz*dz>9000||dx*cam.si-dz*cam.co<-4)continue;if(drawn++>=cap)break;q.tent?tent(q):booth(q)}}}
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
 for(let i=0;i<crowd.length;i++){
  const n=crowd[i],dx=n.x-cam.x,dz=n.z-cam.z,r2=dx*dx+dz*dz;
  if(r2>maxR2||r2<.1521)continue;
  const dep=dx*cam.si-dz*cam.co,side=abs(dx*cam.co+dz*cam.si);
  if(dep<-.4||side>cam.fw*(dep+4)+2||!activeWalker(n))continue;
  if(side<.59&&r2<camPlayerDist2)continue;
  n._r2=r2;visibleCrowd.push(n)
 }
 visibleCrowd.sort((a,b)=>(b.talk?1:0)-(a.talk?1:0)||(b.combat||b.hasBeast?1:0)-(a.combat||a.hasBeast?1:0)||a._r2-b._r2);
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
// horse.js
'use strict';
// Articulated four-beat walk and diagonal trot. The horse faces local -Z.
function emitSculpt(shape){
 let {temp,ix}=shape,out=dynamic.v,k=dynamic.used;
 if(k+10*ix.length>out.length){let buf=new Float32Array(max(out.length*2,k+10*ix.length));buf.set(out);dynamic.v=out=buf}
 for(let index=0;index<ix.length;index++){
  let s=ix[index]*10;
  out[k]=temp[s];out[k+1]=temp[s+1];out[k+2]=temp[s+2];out[k+3]=temp[s+3];out[k+4]=temp[s+4];
  out[k+5]=temp[s+5];out[k+6]=temp[s+6];out[k+7]=temp[s+7];out[k+8]=temp[s+8];out[k+9]=temp[s+9];
  k+=10;
 }
 dynamic.used=k
}
// Shared with the audio onsets and contact marks. Indices 0-1 are
// hind hooves, 2-3 front. Blend continuously through diagonal trot.
function hoofCycle(speed,index){
 let fast=smooth(4.8,7.2,speed),trot=smooth(1.8,3.23,speed)*(1-fast);
 let delay=(index%2?.5:0)+(index>1?.25+.25*trot:0);
 return mix(delay,(index>1?.377:0)+(index%2?.185:0),fast)
}
function strideLength(speed){return mix(1.71,2.65,smooth(.7,4.4,speed))+2.27*smooth(4,10.9,speed)}
function reachAt(speed){
 let g=smooth(4.8,7.2,speed),tr=smooth(1.8,3.23,speed)*(1-g);
 return .5*(.59-.19*tr-.336*g)*strideLength(speed)
}
// Local-space coat, muscle relief and facial markings are sampled only when
// the mesh or livery changes. Keep the original Blender asset immutable.
let livery='bay';
function dressHorse(surface){
 if(surface.source===surface.b&&surface.tint===livery)return surface.hide;
 const b=surface.hide=surface.b.slice();
 surface.source=surface.b;surface.tint=livery;
 for(let i=0;i<b.length;i+=9){
   const x=b[i],u=abs(x),y=b[i+1],z=b[i+2],nx=b[i+3],ny=b[i+4],nz=b[i+5];
   const bump=(a,d)=>Math.exp(-a*a-d*d);
   let shoulder=bump((z+.61-.23*(y-1.26))/.144,(y-1.21)/.274);
   let fore=bump((z+.506+.46*(y-1.2))/.057,(y-1.175)/.206);
   let thigh=bump((z-.59+.33*(y-1.2))/.176,(y-1.21)/.24);
   let haunch=bump((z-.74-.27*(y-1.2))/.12,(y-1.27)/.263);
   let crest=bump((z+.84)/.255,(y-1.75)/.275);
   let muscle=.023*shoulder-.008*fore+.024*thigh+.02*haunch+.022*crest;
   b[i]+=nx*muscle;b[i+1]+=ny*muscle;b[i+2]+=nz*muscle;
   const eye=bump((z+1.228)/.057,(y-1.871)/.045);
   const blaze=(.019+.035*bump((y-1.94)/.053,0)+.005*cos(85*y));
   const white=smooth(blaze+.019,blaze-.009,abs(x+.006*cos(45*y)))*smooth(-1.16,-1.24,z)*smooth(1.649,1.75,y)*smooth(.13,-.66,nz);
   const dapple=.04*sin(z*31+y*41)*cos(x*58+y*9)+.016*sin(z*100+x*15+y*107);
   const light=1.035+dapple+.095*ny+.145*shoulder-.155*fore+.093*thigh-.074*haunch+.16*crest-.35*eye;
   for(let k=0;k<3;k++){
     let base=b[i+6+k]*light;
     if(livery==='flax')base=base*[1.132,1.039,1.057][k];
     if(livery==='ash')base=[194,190,177][k]*light*(.83+.09*ny+.054*cos(11*y+x*4))*mix(.324,1,smooth(.11,.83,y))*mix(1,.35,smooth(-1.362,-1.51,z));
     b[i+6+k]=mix(base,[243,224,190][k],white)
   }
 }
 return b
}
// The lead rope from the halter's left ring to the handler's right hand.
function leadRope(p,hy,hz,look,slope,sc){
 const {x,y,z}=p,si=sin(p.heading),co=cos(p.heading);
  let lu=-.133,lh=hy-.239,lw=hz-.379;
  lh-=.16*smooth(.22,1.05,lh);lu*=1+.13*smooth(.75,1.1,lh);
  if(lw<-.5&&lh>1.29){const bend=look*smooth(-.5,-1.17,lw)*smooth(1.29,1.59,lh);lu+=(-lw-.54)*bend;lw+=lu*bend}
  lh-=lw*slope*smooth(.36,1.19,lh);lu*=sc;lw*=sc;lh*=sc;
  const H=[x+co*lu-si*lw,y+lh,z+si*lu+co*lw];
  const L=p.leader,ls=L.s||1,la=L.angle,g=min(1,L.gait||0),arm=.8*.42*g*sin(L.phase||0);
  const fw=.1+.5*sin(arm),K=[L.x+cos(la)*.25*ls+sin(la)*fw*ls,(L.visualY??L.y)+(.84+.06*g)*ls,L.z+sin(la)*.25*ls-cos(la)*fw*ls];
  const len=hypot(K[0]-H[0],K[1]-H[1],K[2]-H[2]);
  if(len<2.5){const sag=max(0,1.15-len)*.35+.03;let prev=H;
   for(let j=1;j<=8;j++){const u=j/8,P=[mix(H[0],K[0],u),mix(H[1],K[1],u)-sag*sin(PI*u),mix(H[2],K[2],u)];beam(prev,P,.008,0x8a7452,30,5);prev=P}}
}
function halter(b,t){ // the rope of an animal that gait.js draws
 if(!b.lead||!b.leader||b.beast==='camel')return;
 const q=b.gait,a=b.phase;
 leadRope(b,1.86+.036*q*cos(a),-1.042+.027*q*sin(a),clamp((b.turn||0)*.135,-.21,.21),clamp(b.grade||0,-.52,.52),b.beast==='donkey'?.74:.9)
}
// The rider's own hands on the reins, seen in first person.
function reinHands(p,bob,slope){
 const {x,y,z}=p,si=sin(p.heading),co=cos(p.heading);
   for(let s of [-1,1]){
     let at=(u,h,w)=>[x+co*u-si*w,y+h-w*slope,z+si*u+co*w];
     beam(at(.249*s,1.73+bob,-.204),at(.116*s,1.834+bob,-.413),.056,0xb87b4f,0,9,.04);
     beam(at(.116*s,1.82+bob,-.402),at(.109*s,1.848+bob,-.484),.053,0xc38b5b,0,9,.041)
   }
}
function ridden(p,t,eyes,gait){const e=gait.extras(p,t);if(eyes)reinHands(p,e.bob,e.slope);else if(!p.idle)window.__THREE_RIDER__=e.rider}
function horse(p,t,eyes=false){
 let {x,y,z,heading:ang,phase:a,gait:q}=p,fast=p.pace>5.7;
 let slope=clamp(p.grade||0,-.52,.52),bank=p.bank||0;
 const gallop=smooth(4.8,7.2,p.pace),trot=smooth(1.8,3.23,p.pace)*(1-gallop);
 let si=sin(ang),co=cos(ang),start=dynamic.used,bob=q*((.023+.029*trot)*cos(a*2)+gallop*.064*sin(a-1.13))+.007*sin(t*2.14);
 // p.beast: a pack donkey or mule on the same skeleton, smaller, long-eared, with a pack saddle.
 const beast=p.beast,sc=beast==='donkey'?.74:beast==='mule'?.9:1;
 const flax=!beast&&livery==='flax',coat=beast==='donkey'?(p.coat||0x6a6158):beast==='mule'?0x553a2a:livery==='ash'?0xb6ae9e:flax?0x6b3d26:0x5c3524,deep=beast==='donkey'?0x564e46:beast?0x3e2a20:livery==='ash'?0x716862:0x622f1e;
 const hair=beast==='donkey'?0x3b342e:beast?0x2a1d17:flax?0xdbc49b:livery==='ash'?0x4a4039:0x281c19,hide=0x492722,brass=beast?0x7a5a3a:0xc99856;
 const fine=p.lite?false:!economy()||p.study;
 const look=clamp((p.turn||0)*.135,-.21,.21)+.024*sin(.86*t)*(1-q)+.011*q*sin(a);
 const pause=sin(t*.83+.4)*(1-q);
 function shape(rows,col,n=12){
   let last;
   for(let [Z,Y,Xr,Yr,xx=0] of rows){
    let b=[];
    for(let i=0;i<n;i++){
     let k=TAU*i/n;b.push([xx+cos(k)*Xr,Y+sin(k)*Yr,Z,1+sin(k)*.143+.026*cos(4*k)])
    }
    if(last)for(let i=0;i<n;i++){let j=(i+1)%n;face(last[i],last[j],b[j],b[i],col)}
    last=b
   }
 }
 function oval(x,y,z,r,h,d,c,n=9){shape([[-1,.001],[-.66,.77],[0,1],[.66,.77],[1,.001]].map(([a,b])=>[z+a*d,y,r*b,h*b,x]),c,n)}
 function rod(a,b,w,c,r=w,n=7){beam(a,b,w,c,c===brass?29:c===hide?30:32,n,r)}
 function ground(u,v){if(p.study)return 0;return clamp(height(x+co*u-si*v,z+si*u+co*v,y)-y,-.45,.45)}
 let h=1.21+bob;
 const ribs=.0038*sin(2.28*t)+.0047*gallop*sin(a+.44);
 const lean=-.061-.247*smooth(3,10,p.pace)-.007*clamp(p.accel||0,-5,5)-.119*slope+.052*q*cos(a-.38);
 const rise=.05*gallop*sin(a-.24)+trot*q*.042*cos(2*a-.68);
 const roll=-bank*.51+.019*q*cos(a)+.012*pause;
 const saddleShift=-.073*gallop+.029*q*sin(a-.59);
 const reach=reachAt(p.pace);
 const nod=.016*sin(t*1.5)+q*(.036*cos(a)+.077*gallop*sin(a-.86))-(p.idle?.42*smooth(.11,.94,sin(.61*t)):0)-.063*gallop;
 const push=.027*q*sin(a)+min(nod,0)*.36-.104*gallop;
 let hy=h+.65+nod,hz=-1.042+push;
 // Blend each point of the continuous hide between the limb's moving joints.
 const legs=[];
 for(let s of [-1,1])for(let fore of [false,true]){
   let delay=TAU*hoofCycle(p.pace,(s===1?1:0)+(fore?2:0));
   let phase=((a-delay)/TAU+100)%1,plant=.59-trot*.19-gallop*.336;
   let swing=q*(phase<plant?2*phase/plant-1:cos(PI*(phase-plant)/(1-plant)));
   let lift=phase<plant?0:q*sin(PI*(phase-plant)/(1-plant));
   let xx=s*.171, dz=swing*reach+(1-q)*s*(fore?.105:-.124);
   // Tilt the hoof on a slope and curl the toe during the swing phase.
   let toe=(fore?-.684:.627)+dz,Y=ground(xx,toe)+lift*(.134+.084*trot+.153*gallop);
   const groundTilt=clamp((ground(xx,toe+.082)-ground(xx,toe-.082))/.164,-.36,.36);
   const hoofTilt=.54*lift+groundTilt*(1-lift);
   legs.push({dz,lift,Y,fore,hoofTilt});
   let prev;
   for(let [dy,rx,rz,shift,col] of [[.003,.069,.09,-.024,0x221e19],[.019,.071,.089,-.026,0x39332e],[.076,.064,.062,-.009,0x51453c],[.097,.051,.054,.003,deep]]){
     let ring=[];
     for(let i=0;i<15;i++){
       let b=i*TAU/15,dr=sin(b)*rz;
       ring.push([xx+rx*cos(b),Y+dy+hoofTilt*(dr+shift),toe+shift+dr,.94+.079*cos(i*2.2)])
     }
     if(prev)for(let i=0;i<15;i++){
       let j=(i+1)%15;face(prev[j],prev[i],ring[i],ring[j],col)
     }prev=ring
   }
   // Fine wisps around the pastern shade the seam at the hoof wall.
   let count=fine?25:13;
   for(let n=0;n<count;n++){
     let k=TAU*n/count,C=cos(k),S=sin(k),r=.07+.009*cos(4.33*n);
     const sock=flax||s===(fore?1:-1);
     const root=[xx+.045*C,Y+.162+.009*cos(k),toe+.053+.047*S];
     const tip=[xx+r*C,Y+.049+.022*sin(n*2.474)+hoofTilt*.09*S,toe+.004+r*S];
     const mid=[xx+.062*C,Y+.096,toe+.029+.062*S];
     let L=[mid[0]-.011*S,mid[1],mid[2]+.011*C],R=[mid[0]+.011*S,mid[1],mid[2]-.011*C];
     face(root,L,tip,R,tone(sock?0xdac5a5:0x3e2722,.85+.18*cos(n*4.11)),22,1,[.91*C,.29,.91*S])
   }
 }
 const surface=typeof smallBay!=='undefined'&&(p.lite||economy()&&!p.study)?smallBay:bayHorse;
 const {temp}=surface,b=dressHorse(surface);
 for(let i=0,j=0;i<b.length;i+=9,j+=10){
   let X=b[i],H=b[i+1],Z=b[i+2],u=X,v=H+bob,w=Z;
   let side=X>0?2:0;
   if(H<1.24&&abs(Z)>.206){
     let {fore,dz,Y,lift,hoofTilt}=legs[side+(Z<0?1:0)];
     let wt=smooth(.22,.42,abs(Z))*smooth(1.24,.84,H)*smooth(.018,.112,abs(X));
     let flex=(fore?-.207:.126)*lift;
     let knee=dz*.548+flex,elbow=dz*.147+(fore?.068:-.085)*lift;
     let dzB=mix(dz,knee,clamp((H-.169)/.356,0,1));
     let dzT=mix(knee,elbow,clamp((H-.524)/.352,0,1));
     let shift=mix(dzB,dzT,smooth(.451,.578,H));
     let dy=(Y-bob)*clamp((1.03-H)/.86,0,1);
     let liftB=hoofTilt*smooth(.263,.12,H)*(Z-(fore?-.684:.627));
     v+=wt*(dy+.047*lift*smooth(.16,.51,H)+liftB);
     w+=wt*shift;u+=Math.sign(X)*.03*lift*wt
   }
   let neck=smooth(1.366,1.862,H)*smooth(-.43,-.93,Z);
   if(Z< -1.05)neck=max(neck,smooth(-1.05,-1.226,Z));
   w+=push*neck;v+=nod*neck;
   let barrel=smooth(.84,1.15,H)*smooth(1.53,1.34,H)*smooth(.67,.21,abs(Z));
   u+=ribs*barrel*X*3.14;
   v+=gallop*.042*sin(a+.26)*clamp(Z/.68,-1,1)*smooth(.48,1.23,H)*smooth(1.82,1.37,H);
   let sock=!beast&&(flax||Z<0&&X>0||Z>0&&X<0);
   let marking=sock?smooth((Z<0?.292:.348)+.024*sin(77*X+38*Z)+.037*(X>0),.172,H)*.951:0;
   let shade=(.982+.014*sin(23*H+11*X+7*Z)+.009*cos(74*X-13*H))*(1-.25*barrel*smooth(.49,.39,abs(Z)));
   const flexion=smooth(.93,1.3,H)*smooth(.29,.61,abs(Z))*smooth(1.62,1.32,H);
   u+=X*.054*flexion*q*sin(a+(Z<0?.2:2.5)+(X<0?PI:0));
   temp[j]=u;temp[j+1]=v;temp[j+2]=w;
   temp[j+3]=(X*.63+Z)*3.4;temp[j+4]=H*4.76+Z*1.81;
   temp[j+5]=mix(b[i+6]*shade,215,marking);
   temp[j+6]=mix(b[i+7]*shade,192,marking);
   temp[j+7]=mix(b[i+8]*shade,157,marking);temp[j+8]=22;
   if(beast){ // repaint the bay hide in the animal's own coat, keeping its shading; pale belly and muzzle
     const l=clamp((b[i+6]+b[i+7]+b[i+8])/285,.55,1.35)*shade,pale=max(smooth(-.3,-.75,b[i+4])*smooth(1.25,.95,H)*smooth(.75,.2,abs(Z)),smooth(-1.2,-1.32,Z)*smooth(1.8,1.6,H))*(beast==='donkey'?.8:.4);
     temp[j+8]=0;     temp[j+5]=mix((coat>>16)*l,170,pale);temp[j+6]=mix((coat>>8&255)*l,160,pale);temp[j+7]=mix((coat&255)*l,146,pale)
   }
   temp[j+9]=normalKey(b[i+3],b[i+4],b[i+5])
 }
 emitSculpt(surface);
 const hideEnd=dynamic.used;
 // Locks follow the arc of the crest. Taper them individually.
 const locks=fine?87:47;
 for(let i=0;i<=locks;i++){
   let u=i/locks,cy=mix(h+.383,hy+.16,u)+.067*sin(u*PI),cz=mix(-.36,hz+.02,u);
   let wind=.009*sin(t*2+i*.49)+.031*gallop*sin(a+i*.12);
   let side=i%4===1?-1:1,prev=[0,cy+.007,cz],shade=tone(hair,.91+.2*cos(i*7.1)+.084*sin(.51*i));
   for(let k=1;k<=5;k++){
    let d=k*.2;
    let next=[side*(.153+.082*(1-u))*sin(d*1.69)+wind*d,cy+.094*sin(d*PI)+.031-(.202+.032*cos(17*u))*d*d-.034*d*sin(1.71*i)+.058*gallop*d*sin(a-.62-u*5.1),cz+.066*d+(.104+.104*gallop)*q*d*d+.022*sin(i*9)];
    rod(prev,next,.023-.015*d,shade,k===5?.001:.021-.012*d,4);prev=next
   }
 }
 // A short forelock is attached to the brow rather than the bridle.
 for(let i=-12;i<=12;i++){
   const v=i/12;let last=[.054*v,hy+.155,hz-.086];
   for(let j=1;j<=6;j++){
     const u=j/6;
     let next=[v*(.055+.018*u)+.028*u+.012*u*sin(t*2+i),hy+.156+.085*sin(u*PI)-u*u*(.066+.017*cos(i*1.76)),hz-.086-.16*u+.02*v*v];
     rod(last,next,.012-.006*u,tone(hair,.96+.22*cos(i*1.12)),j===6?.001:.012-.006*u,4);last=next
   }
 }
 for(let s of [-1,1]){
   let flick=smooth(.82,.997,sin(2.67*t+2*s))*(1-.62*q);
   let ear=s*(.112+.011*sin(t*2+s)+.061*flick);
   let prev;
   for(let j=0;j<=6;j++){
    let u=j/6,r=(beast?1.4:1)*(.008+.042*pow(max(0,sin(PI*pow(u,.74))),.68)),ring=[];
    for(let i=0;i<10;i++){
     let a=i*TAU/10;
     ring.push([mix(s*.069,ear*(beast?1.25:1),u)+r*cos(a),hy+.137+(beast==='donkey'?.42:beast?.33:.214)*u,hz-.055-.081*u+.021*u*cos(t+s)+.084*flick*u+r*.65*sin(a),sin(a)<-.4?.67:1])
    }
    if(prev)for(let i=0;i<10;i++){let n=(i+1)%10;face(prev[n],prev[i],ring[i],ring[n],j===6?hair:i>5?deep:coat)}
    prev=ring
   }
   let blink=1-smooth(.976,.998,sin(t*1.83+.45));
   const ey=hy+.017,ez=hz-.193;
   oval(s*.125,ey,ez,.017,.025*blink+.001,.036,0x49261b,13);
   if(blink>.1){
    oval(s*.134,ey,ez,.01,.0155*blink,.023,0x231b13,12);
    oval(s*.141,ey,ez-.003,.005,.009*blink,.016,0x100d0b,10);
    oval(s*.146,ey+.006*blink,ez-.01,.0038,.0037,.0055,0xffefd8,6)
   }
   for(let k=0;k<10;k++){
    const edge=i=>[s*(.131+.008*sin(i*PI/10)),ey+.019*blink*sin(i*PI/10)-.003,ez+.03*cos(i*PI/10)];
    rod(edge(k),edge(k+1),.0039,hair,.0033,5)
   }
   let flare=1+gallop*.17+.087*sin(t*2.3);
   oval(s*.091,hy-.27,hz-.476,.013,.02*flare,.023*flare,0x211715,11);
   for(let k=0;k<10;k++){
     let rim=a=>[s*(.097+.005*cos(a)),hy-.27+sin(a)*.024*flare,hz-.476+.024*cos(a)*flare];
     rod(rim(k*.374-.45),rim(k*.374-.076),.0033,0x694430,.0027,4)
   }
   rod([s*.081,hy-.32,hz-.438],[s*.063,hy-.327,hz-.512],.005,0x392421,.003);
   // Curve the cheekpiece behind the orbit, then beneath the cheekbone.
   let path=[[.083,.163,-.062],[.118,.092,-.082],[.142,.04,-.099],
      [.149,-.01,-.109],[.157,-.061,-.128],[.148,-.107,-.16],
      [.114,-.144,-.21],[.101,-.173,-.264],[.098,-.203,-.331],[.123,-.239,-.382]];
   let cheek=i=>[s*path[i][0],hy+path[i][1],hz+path[i][2]];
   for(let k=1;k<path.length;k++){
    rod(cheek(k-1),cheek(k),.013,hide,.013,8);
    if(k%2===1)oval(s*(path[k][0]+.012),hy+path[k][1],hz+path[k][2],.004,.007,.007,brass,6)
   }
   oval(s*.1,hy-.239,hz-.382,.029,.029,.029,brass,6);
   let ring=i=>[s*.133,hy-.239+.052*cos(i*PI/6),hz-.382+.052*sin(i*PI/6)];
   for(let i=0;i<12;i++)rod(ring(i),ring(i+1),.008,brass,.008,5);

   let last=[s*.133,hy-.239,hz-.379];
   if(!beast)for(let j=1;j<=16;j++){
    let u=j/16,slack=(.107+.042*(1-gallop)+.029*q*sin(a+u*2))*sin(PI*u);
    let next=[s*(.133+.135*sin(PI*u)-.023*u)+roll*u,
      mix(hy-.239,(p.idle?1.519:1.828+rise-.025*q*cos(a))+bob,u)-slack,
      mix(hz-.379,-.415+lean*.38+saddleShift,u)];
    rod(last,next,.009,hide);last=next
   }
 }
 for(let [y0,z0,w]of [[-.21,-.346,.103],[.104,-.089,.115]]){
   function bridle(i){
     let u=PI*i/18;
     return [w*cos(u),hy+y0-.003*sin(u),hz+z0-(y0>0?.139:.142)*sin(u)]
   }
   for(let i=0;i<18;i++){
     rod(bridle(i),bridle(i+1),.014,hide);
     if(i%3===1){let [u,v,w]=bridle(i);oval(u,v,w-.014,.005,.006,.005,brass,5)}
   }
 }
 if(!beast){
 // Swept breast collar, contrasting piping and inset metal studs.
 for(let s of [-1,1]){
   const control=[[0,1.146,-.921],[.135,1.17,-.898],[.251,1.214,-.844],[.316,1.26,-.748],[.372,1.307,-.626],[.384,1.339,-.509],[.394,1.37,-.362]];
   function strap(j,edge,lift=0){
     const [x0,y0,z0]=control[j],u=PI*.5*j/6;
     return [s*(x0+lift*sin(u)),y0+bob+edge,z0-lift*cos(u),1,j*.62,edge*4]
   }
   for(let j=1;j<=6;j++){
     face(strap(j-1,-.045),strap(j,-.045),strap(j,.045),strap(j-1,.045),0x8a472a,30,1,[s*sin(j*.247),.17,-cos(j*.247)]);
     for(let side of [-1,1])rod(strap(j-1,.037*side,.004),strap(j,.037*side,.004),.0048,0xd3a062,.0048,5);
     const B=strap(j,0,.005);
     oval(B[0],B[1],B[2],.013,.013,.013,brass,5)
   }
 }
 oval(0,1.145+bob,-.937,.062,.064,.016,brass,13);
 oval(0,1.145+bob,-.954,.043,.044,.009,0x804924,10);
 oval(0,1.145+bob,-.965,.02,.021,.009,brass,7);
 // Woven blanket, contrasting border and separate swinging tassels.
 function blanket(i,d){
   let u=PI*(i/32*1.317-.1585),drop=1-smooth(-.2,.37,sin(u));
   return [(.389-.036*d+.005*cos(d*47)+.01*drop)*cos(u),
      h-.013+(.381+.033*d*d)*sin(u)-.035*d+.007*drop*sin(21*d+2*t),
      d+.016*drop*q*sin(a+d*11),.93+.06*sin(u)+.038*cos(i*1.6),i*.354,d*6]
 }
 let borders=[-.414,-.399,-.378,-.323,-.306,-.216,-.102,0,.101,.227,.323,.371,.388,.436,.449,.483,.504];
 for(let i=0;i<32;i++)for(let j=1;j<borders.length;j++){
   let lo=borders[j-1],hi=borders[j],k=min(i,31-i);
   let border=j===2||j===4||j===12||j===14||k===1||k===3,pattern=(j===3||j===13||k===2)&&!border;
   let c=border?0xd5ac70:pattern?0x9b4232:k===0||j===1||j>=15?0x6c2b23:0x30404a;
   face(blanket(i,lo),blanket(i+1,lo),blanket(i+1,hi),blanket(i,hi),c,pattern?31:21)
 }
 for(let s of [-1,1]){
   let edge=s>0?0:32;
   for(let j=0;j<26;j++){
     let d=-.414+.918*j/26;
     let P=blanket(edge,d),A=[P[0]+s*.003,P[1]-.027,P[2]+q*.013];
     beam(P,blanket(edge,d+.918/26),.009,hide,30,5);
     if(j%2)continue;
     let tip=[A[0]+s*.01*sin(t*3+j),A[1]-.061-.013*sin(a+j),A[2]+.044*q+.012*sin(a*2+j)];
     rod(P,A,.006,brass,.009,5);beam(A,tip,.006,j%4===1?0x933431:ivory,21,5,.013)
   }
   let ring=i=>[s*(.384+.012*sin(i*.27))*cos(i*PI/24),h-.012-.389*sin(i*PI/24),-.222+.014*sin(i*.29)];
   for(let j=0;j<12;j++)rod(ring(j),ring(j+1),.034,hide,.034,7);
   oval(s*.364,h-.104,-.214,.012,.051,.042,brass,8);
   oval(s*.242,h+.293,.402,.146,.094,.113,hide,11);
   for(let r of [.181,.29]){
     let band=i=>[s*r,h+.287+.104*sin(PI*i/12),.404+.122*cos(PI*i/12)];
     for(let j=0;j<12;j++)rod(band(j),band(j+1),.014,0x9b5d34,.014,5)
   }
 }
 }else{
  // Pack saddle (a felt pad on a wooden frame), girth, and two loads hanging on the flanks.
  oval(0,h+.36,-.06,.31,.07,.37,0x4d3c2f,12);
  for(const zz of [-.3,.18])rod([-.22,h+.42,zz],[.22,h+.42,zz],.022,0x6a4a2e,.022,6);
  for(let s of [-1,1]){
   const girth=i=>[s*(.384+.012*sin(i*.27))*cos(i*PI/24),h-.012-.389*sin(i*PI/24),-.2];
   for(let j=0;j<12;j++)rod(girth(j),girth(j+1),.02,0x5a4330,.02,5);
   const L=p.load||0;if(L<0)continue;
   if(L===0){oval(s*.45,h+.06,-.06,.15,.25,.27,0x9a7646,12);for(let k=0;k<5;k++)rod([s*.6,h-.15+k*.1,-.3],[s*.6,h-.15+k*.1,.18],.006,0x6f5232,.006,4)} // wicker basket
   else if(L===1){oval(s*.43,h+.1,-.06,.13,.2,.3,0x7a6a55,10);oval(s*.43,h+.3,-.06,.09,.05,.22,0x6a5a46,8)} // goat-hair sack
   else{for(const zz of [-.22,.12]){oval(s*.42,h+.05,zz,.13,.22,.13,0xa7643c,12);oval(s*.42,h+.29,zz,.05,.05,.05,0x8e5332,7)}} // two jars
   rod([s*.2,h+.42,-.26],[s*.43,h+.3,-.26],.01,0x6b5236,.01,4);rod([s*.2,h+.42,.14],[s*.43,h+.3,.14],.01,0x6b5236,.01,4)
  }
 }
 if(!beast&&typeof waterSling==='function')waterSling(p,t,bob,oval,rod);
 // Continuous tapered tail with separate locks and delayed lateral sway.
 const tailBase=dynamic.used;
 function hairPoint(u,f,r){
   const pull=.33*q+.069*gallop;
   let swat=pow(max(0,cos(.96*t-.79*u)),14)*.26*sin(5.7*t-1.85*u);
   let side=(.12*sin(t*1.42-2.11*u)+swat)*u+.062*q*sin(a-u*3.26)*u*u+bank*.43*u;
   return [side+r*cos(f),h+.236-u*(1.142-.126*q+.023*cos(f)),.887+.179*(1-Math.exp(-u*8))+pull*u+.03*sin(4*u+t*2)*u+r*sin(f)]
 }
 let tailRing;
 for(let i=0;i<=16;i++){
   let u=i/16,ring=[];
   for(let j=0;j<11;j++){
     let f=TAU*j/11;ring.push(hairPoint(u,f,.079+.04*sin(PI*u)-.061*u**3))
   }
   if(tailRing)for(let j=0;j<11;j++){
    let k=(j+1)%11;face(tailRing[j],tailRing[k],ring[k],ring[j],tone(hair,.92+.19*cos(j*4.63)))
   }
   tailRing=ring
 }
 for(let j=0;j<(fine?52:24);j++){
   let f=j*2.4,prev=hairPoint(0,f,.038);
   for(let i=1;i<=9;i++){
     let u=i/9,r=.065+.055*sin(PI*u)+.027*sin(u*7+j)*u;
     let next=hairPoint(u,f+.21*sin(u*5+j),r);next[1]-=u*u*(.023+.094*cos(f*.64));
     rod(prev,next,.016-.006*u,tone(j%5?hair:flax?0xa98963:0x46322a,.97+.17*cos(f)),i===9?.001:.016-.006*u,4);prev=next
   }
 }
 let v=dynamic.v,end=dynamic.used;
 for(let i=start;i<end;i+=10){
   if(beast){const hh=v[i+1];v[i+1]=hh-.16*smooth(.22,1.05,hh);v[i]*=1+.13*smooth(.75,1.1,hh)} // shorter legs, deeper barrel
   let w=v[i+2],h0=v[i+1],u=v[i]-bank*max(0,h0-.24)*.6;
   if(w<-.5&&h0>1.29){
     const bend=look*smooth(-.5,-1.17,w)*smooth(1.29,1.59,h0);
     u+=(-w-.54)*bend;w+=u*bend
   }
   v[i+1]-=w*slope*smooth(.36,1.19,h0);
   let n=v[i+9],nx=((n>>16)-127)/126,nz=((n&255)-127)/126;
   v[i+9]=normalKey(co*nx-si*nz,((n>>8&255)-127)/126,si*nx+co*nz);
   if(sc!==1){u*=sc;w*=sc;v[i+1]*=sc}
   v[i]=x+co*u-si*w;v[i+1]+=y;v[i+2]=z+si*u+co*w
 }
 if(p.lead&&p.leader)leadRope(p,hy,hz,look,slope,sc);
 if(!liveShadows&&!eyes&&field&&field[round((z-y*SZ+SHZ)*SCALE)*SM+round((x-y*SX+SHX)*SCALE)]<(y+.45+128)*256)for(let i=start;i<end;i+=10){
   if(i>=tailBase+6600)break;
   if(i>=hideEnd+45000&&i<tailBase){i=tailBase-10;continue}
   let dh=v[i+1]-y;
   if(z>125)dh/=clamp(1-(si*SX-co*SZ)*slope,.45,2.8);
   let u=v[i]-SX*dh,w=v[i+2]-SZ*dh;
   streamVertex(u,height(u,w,y)+(surfaceAt(u,w)==='earth'?.046:.016),w,0,0,139,112,95,12,0)
 }
 if(!p.idle&&!eyes&&!beast){
  if(window.__THREE_ACTIVE__){window.__THREE_RIDER__={x:x+co*roll-si*saddleShift,y:y+.678+bob+rise,z:z+si*roll+co*saddleShift,heading:ang,bank,cycle:a,power:q,idle:!!p.idle,lean:typeof lean==='number'?lean:0,pace:p.pace,accel:p.accel||0,grade:slope,t};}else
  person(x+co*roll-si*saddleShift,y+.678+bob+rise,z+si*roll+co*saddleShift,ang,0,0,1,white,true,t,0,{rider:true,bank,cycle:a,power:q,pace:p.pace,accel:p.accel||0,grade:slope})
 }
 if(eyes)reinHands(p,bob,slope);
}

;
// motion.js
'use strict';
// The trail is optional. A single steering input cancels the reins assist.
// Steering follows a point ahead of the horse, never snapping it to a spline.
let trailEnd=744,trailSign=0,freeLook=0,waitOnTrail=0,restingHorse=null,rideReady=0;
const pad={x:0,y:0,dash:false,buttons:[],lookX:0,lookY:0};
const footfalls=[],particles=[];
let autoLook=true,stickBasis=null,followTail=0,manualLook=0,lastStick=0;
// The preset describes the camera boom, relative lift, downward angle and field scale.
// Short easing keeps a second tap continuous in the middle of a move.
const lenses={
 follow:{name:'מעקב מוגבה',shape:[1,.127,.093,1]},
 wide:{name:'מבט רחב',shape:[1.51,.268,.254,1.13]},
 high:{name:'מבט מלמעלה',shape:[1.46,1.30,.828,1.025]},
 first:{name:'גוף ראשון',shape:[1,0,0,1]},
 manual:{name:'מבט ידני',shape:[1,.127,.093,1]}
};
const cameraOrder=Object.keys(lenses);
let lens='follow',lastOutside='follow',lastAuto='follow',blendFrom=null,blendAt=0;
function cameraShape(){
 const dst=lenses[lens].shape;
 if(!blendFrom)return dst;
 const t=smooth(0,.29,time-blendAt);
 if(t>=1){blendFrom=null;return dst}
 return dst.map((v,i)=>mix(blendFrom[i],v,t))
}
function updateCameraControl(){
 const title='מצלמה · '+lenses[lens].name+' · הבא בתור '+lenses[nextLens()].name;
 const button=$('cameraSwitch');
 button.classList.toggle('on',autoLook);button.title=title+' (V)';button.setAttribute('aria-label',title);
 $('cameraIcon').setAttribute('href','#cam-'+lens);$('cameraSelect').value=lens
}
function nextLens(){return cameraOrder[(cameraOrder.indexOf(lens)+1)%cameraOrder.length]}
function setLens(mode,announce=true,animate=true){
 if(!Object.hasOwn(lenses,mode))return;
 const switchingEyes=first||mode==='first';
 blendFrom=animate&&!switchingEyes?cameraShape():null;blendAt=time;
 if(mode!=='first')lastOutside=mode;
 if(mode!=='manual')lastAuto=mode;
 const prevFollow=autoLook;
 lens=mode;first=mode==='first';autoLook=mode!=='manual';
 if(prevFollow!==autoLook)stickBasis=null;
 manualLook=followTail=0;
 updateCameraControl();
 if(announce)toast(lenses[mode].name+(autoLook?'':' · גררו כדי להביט סביב'))
}
function userCamera(mode){
 // Finish the temporary quest view before applying the player's explicit choice.
 if(typeof lookingFromRoof!=='undefined'&&lookingFromRoof)stopScan();
 if(mode!=='manual')pitch=mode==='first'?-.009:p.riding?-.088:-.049;
 setLens(mode)
}
function cycleCamera(){userCamera(nextLens())}
function toggleLook(){userCamera(autoLook?'manual':lastAuto)}
// The movement pad has its own analog response. Ease only keyboard steering.
let keyboardSide=0,keyHeld=0;
function keyTurnGain(side,dt){
 if(side!==keyboardSide){keyHeld=0;keyboardSide=side}
 if(!side)return 1;
 const gain=.79+.15*smooth(0,.15,keyHeld+.5*dt);
 keyHeld+=dt;return gain
}
// Capture one reference frame per stick stroke. The following camera must
// not feed its own rotation back into the movement vector.
function aimFromStick(a,b,walking){
 let angle=atan2(a,b);
 if(!autoLook||!walking){stickBasis=null;return yaw+angle}
 if(stickBasis===null)stickBasis=yaw;
 // Returning a turned stick to the forward sector takes over the heading.
 // The stick can then command a new turn without ever lifting a finger.
 if(abs(angle)<.125&&abs(lastStick)>=.125&&abs(deltaTurn(stickBasis,yaw))>.23)stickBasis=yaw;
 lastStick=angle;
 return stickBasis+angle
}
function followMovement(dt,walking,looking){
 if(!autoLook)return;
 if(walking)followTail=.83;
 if(looking){manualLook=1.05;if(!walking)followTail=0;return}
 manualLook=max(0,manualLook-dt);
 if(manualLook>0)return;
 followTail=max(0,followTail-dt);
 if(!walking&&followTail<=0)return;
 let t=smooth(0,.48,1.05-manualLook);
 let d=deltaTurn(yaw,p.heading),rate=first?7.3:p.riding?4.45:5.82;
 yaw+=clamp(d*(1-Math.exp(-dt*rate*t)),-4.1*dt,4.1*dt);
 let slope=Math.atan(p.grade||0),home=first?-.009:p.riding?-.088:-.049;
 pitch=mix(pitch,home+clamp(slope*.48,-.155,.175),1-Math.exp(-dt*3.68*t))
}
function resetMotion(){
 keyboardSide=keyHeld=0;
 stickBasis=null;followTail=manualLook=0;
 Object.assign(p,{grade:0,bank:0,turn:0,air:0,vy:0,shock:0,accel:0,rolling:0,foot:0});
 trailEnd=744;trailSign=0;waitOnTrail=0;rideReady=0;freeLook=0;footfalls.length=0;particles.length=0
}
function trailLocation(){
 return p.z>=85&&p.z<=1540&&abs(p.x-roadEast(p.z))<(p.z<=128?3.48:8)
}
function trailSwitch(dir){
 if(trailSign){trailSign=0;toast('שליטה חופשית');return}
 if(!trailLocation())return;
 if(p.z>751||!dir&&p.z>=728&&cos(p.heading)<0)trailEnd=1510;
 trailSign=dir||(p.z>=trailEnd-12?-1:p.z<137?1:cos(p.heading)>0?-1:1);
 waitOnTrail=0;freeLook=0;
 toast(trailSign===1?(trailEnd>744?'דרך הכרמים · תנועה ידנית תחזיר את השליטה':'הר הזיתים · תנועה ידנית תחזיר את השליטה'):'חזרה לשער · תנועה ידנית תחזיר את השליטה')
}
function rideFromGate(auto=false){
 visit(11);changeView(false);toggleRide();
 if(p.riding){pitch=-.083;if(auto)trailSwitch(1);else{yaw=p.heading-1.26;distance=3.87;pitch=-.105}}
}
function readPad(){
 let gp;
 try{gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g&&g.mapping==='standard')}catch{}
 let dz=a=>abs(a||0)<.16?0:Math.sign(a)*(abs(a)-.16)/.84;
 pad.x=dz(gp?.axes[0]);pad.y=-dz(gp?.axes[1]);pad.lookX=dz(gp?.axes[2]);pad.lookY=dz(gp?.axes[3]);pad.dash=!!gp?.buttons[7]?.pressed;
 if(!gp){pad.buttons=[];return}
 let press=i=>gp.buttons[i]?.pressed&&!pad.buttons[i];
 if(panel.open){
   if(press(1)||press(9)||press(8))panel.close()
 }else if(press(9))openPanel('options');
 else if(press(8))openPanel('chart');
 else if(press(0))interact();
 else if(press(3))toggleRide();
 else if(press(2))cycleCamera();
 else if(press(1)&&p.riding)trailSwitch();
 else if(press(1)&&speaking)endChat();
 pad.buttons=gp.buttons.map(b=>b.pressed)
}
function stepImpact(index,delay=0){
 const side=index%2?1:-1,s=sin(p.heading),c=cos(p.heading);
 let offset=side*(p.riding?.171:.099);
 let fore=p.riding?(index<2?-.627:.684)+reachAt(p.pace):.5*mix(.565,.333,smooth(2,4.6,p.pace))*mix(1.48,2.47,smooth(1.4,4.5,p.pace));
 let x=p.x+offset*c+s*fore,z=p.z+offset*s-c*fore,y=height(x,z,p.y),ground=surfaceAt(x,z);
 if(typeof hoofSound==='function')hoofSound(side,ground,delay,index>=2);
 if(ground==='stone')return;
 let water=ground==='water';
 if(water||ground==='earth'){
  footfalls.push({x,z,y:y+(water?.198:.045),water,angle:p.heading,ride:p.riding,life:0});
  if(footfalls.length>52)footfalls.shift()
 }
 for(let i=0;i<(water?15:p.riding?6:2);i++){
  let a=range(0,TAU),speed=range(.15,water?1.81:.74);
  particles.push({x,y:y+(water?.17:.046),z,vx:cos(a)*speed-s*.16*p.pace,vy:range(.33,water?2.77:1.22),vz:sin(a)*speed+c*.16*p.pace,r:range(.009,.027),water,life:0})
 }
}
function integrateEffects(dt){
 for(let i=footfalls.length-1;i>=0;i--){
  let mark=footfalls[i];mark.life+=dt;if(mark.life>(mark.water?.92:9))footfalls.splice(i,1)
 }
 for(let i=particles.length-1;i>=0;i--){
  let a=particles[i];a.life+=dt;a.vy-=(a.water?9.81:3.6)*dt;
  a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;
  if(a.life>.9||a.y<height(a.x,a.z,p.y))particles.splice(i,1)
 }
}
const _trCos=new Float32Array(15),_trSin=new Float32Array(15);
for(let i=0;i<=14;i++){_trCos[i]=cos(TAU*i/14);_trSin[i]=sin(TAU*i/14)}
const _trN=[0,1,0];
function tracks(cam){
 for(let fi=0;fi<footfalls.length;fi++){
  const mark=footfalls[fi],{x,y,z,angle,life,water,ride}=mark;
  if(abs(x-cam.x)>25||abs(z-cam.z)>25)continue;
  const s=sin(angle),c=cos(angle),r=water?.092+life*.93:ride?.078:.051;
  const baseY=water?countryside(x,333)+.19:(mark._y??(mark._y=height(x,z,y)+.037));
  const vyScale=water?1:ride?1.2:2.05;
  const m=water?.931+.066*life:ride?.67:.21;
  const col=water?0xc0dcd4:0x997749;
  for(let i=0;i<14;i++){
    if(water&&!wet(x+_trCos[i]*r,z+_trSin[i]*r))continue;
    if(!water&&ride&&i>2&&i<5)continue;
    const u0=r*_trCos[i],v0=r*_trSin[i]*vyScale,u1=r*_trCos[i+1],v1=r*_trSin[i+1]*vyScale;
    const X0=x+u0*c-v0*s,Z0=z+u0*s+v0*c,X1=x+u1*c-v1*s,Z1=z+u1*s+v1*c;
    const X2=x+(u1*c-v1*s)*m,Z2=z+(u1*s+v1*c)*m,X3=x+(u0*c-v0*s)*m,Z3=z+(u0*s+v0*c)*m;
    const Y0=water?baseY+wave(X0,Z0,time):baseY,Y1=water?baseY+wave(X1,Z1,time):baseY;
    const Y2=water?baseY+wave(X2,Z2,time):baseY,Y3=water?baseY+wave(X3,Z3,time):baseY;
    face([X0,Y0,Z0],[X1,Y1,Z1],[X2,Y2,Z2],[X3,Y3,Z3],col,0,1,_trN)
  }
 }
 for(let a of particles){
   let {x,y,z,r,water}=a;
   let u=r*cam.co,v=r*cam.si;
   face([x-u,y,z-v],[x+u,y,z+v],[x,y+r*(water?2.19:1.18),z],null,water?0xc3e3ee:0xd9b78d,0,1,[0,1,0])
 }
}
// A game boundary, not a reconstructed plan for ritual access.
function innerBounds(x,z){return abs(x)<29&&z<22&&z> -54}
let gateNote=-10;
function canWalk(x,z){
 if(!observer&&innerBounds(x,z)&&!innerBounds(p.x,p.z)){
  if(typeof time!=='undefined'&&time-gateNote>4){toast('גבול עזרת ישראל · סיור חופשי בתפריט');gateNote=time}
  return false
 }
 let h=height(x,z,p.y);
 if(abs(h-height(p.x,p.z,p.y))>.54||!valid(x,z,h))return false;
 if(p.riding){
   if(footOnly(x,z)){dismount(true);return false}
   if(!horseClear(x,z,p.heading))return false
 }else if(restingHorse){
   const u=x-restingHorse.x,v=z-restingHorse.z,a=restingHorse.heading;
   if(abs(u*cos(a)+v*sin(a))<.58&&abs(u*sin(a)-v*cos(a))<1.34&&abs(h-restingHorse.y)<1.7)return false
 }
 return true
}
function move(dt){
 if(p.fall)return; // knocked down in a fight
 if(p.grade===undefined)resetMotion();
 const side=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),steer=keyTurnGain(side,dt);
 let a=side+dx+pad.x,b=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+dz+pad.y;
 let turnLook=(down('KeyE')-down('KeyQ'))*.91+pad.lookX*1.32;
 yaw+=turnLook*dt*1.91;pitch=clamp(pitch-dt*pad.lookY*1.64,-1.12,1.14);
 freeLook=drag||turnLook||pad.lookY?3:max(0,freeLook-dt);
 let k=hypot(a,b),fast=(running||down('ShiftLeft','ShiftRight')||pad.dash)&&!(window.hudTired&&!p.riding),walking=k>.12;window.hudSprint=fast&&walking&&!p.riding;
 if(trailSign&&(walking||!p.riding||!trailLocation()))trailSign=0;
 let target=aimFromStick(a,b,walking),bend=0;
 if(trailSign){
   let z=p.z+trailSign*clamp(2.2+p.pace*.61,2,6.5),u=roadEast(z);
   target=atan2(u-p.x,p.z-z);
   bend=abs(deltaTurn(target,atan2(roadEast(z+trailSign*9)-u,-trailSign*9)));
   walking=true;k=1;
   if(trailSign>0?p.z>=trailEnd-2:p.z<=98){
    trailSign=0;walking=false;toast(p.z>1490?'הגעת לחצר הבאר':p.z>700?'הגעת לתצפית · ירושלים ממערב':'הגעת לשער העיר')
   }
 }
 const onFoot=typeof tour!=='undefined'&&tour&&!tour.race;
 if(onFoot&&tour.auto&&(p.riding||walking||typeof speaking!=='undefined'&&speaking)){
   guideFoot(false)
 }
 const guided=onFoot&&tour.auto&&!p.riding;
 if(guided){
   const [X,Z]=tour.route.nodes[tour.at];
   const gap=hypot(X-p.x,Z-p.z);
   target=atan2(X-p.x,p.z-Z);
   walking=true;
   k=clamp(gap/(fast?1.53:.63),.11,1);
   if(gap<.05)k=0
 }
 let footTraffic=false;
 if(p.riding&&p.z<125){
   const sn=sin(p.heading),cs=cos(p.heading);
   footTraffic=crowd.some(n=>{
    const x=n.x-p.x,z=n.z-p.z,d=x*sn-z*cs;
    return d>0&&d<5.7&&abs(x*cs+z*sn)<1.26&&abs(n.y-p.y)<1.55&&activeWalker(n)
   })
 }
 let before=p.pace,oldX=p.x,oldZ=p.z,dist=0;
 const count=max(1,ceil(dt*90)),step=dt/count;
 for(let j=0;j<count;j++){
  let diff=deltaTurn(p.heading,target);
  let rate=p.riding?min(2.62,7.85/max(1,p.pace)):10.6;
  let w=walking?clamp(diff*6,-rate,rate)*steer:0;
  p.turn=mix(p.turn,w,1-Math.exp(-step*(p.riding?10:28)));
  let da=clamp(p.turn*step,-abs(diff),abs(diff));
  if(!p.riding||horseClear(p.x,p.z,p.heading+da))p.heading+=da;
  let s=sin(p.heading),c=cos(p.heading),Y=height(p.x,p.z,p.y);
  // the horse reads the ground under its fore and hind hooves (±1.1 m) and a little ahead at speed (after Vesper)
  const hs=p.riding?1.1:.78,ah=p.riding?min(1.2,p.pace*.12):0;
  let rise=height(p.x+s*(hs+ah),p.z-c*(hs+ah),p.y)-height(p.x-s*(hs-ah),p.z+c*(hs-ah),p.y);
  let grade=clamp(rise/(2*hs),-.67,.67);
  p.grade=mix(p.grade,grade,1-Math.exp(-step*10));
  let speed=p.riding?(fast?10.84:4.12):(fast?4.62:1.61);
  let terrain=surfaceAt(p.x,p.z),inWater=terrain==='water';
  speed*=walking?min(k,1)*max(0,cos(diff)*(p.riding?1:.75)+(p.riding?0:.25)):0;
  if(guided)speed*=abs(diff)>.18?0:cos(diff)**3;
  speed*=inWater?.53:terrain==='grass'?.91:1;
  speed*=clamp((1-.83*max(0,p.grade)-.27*abs(p.grade))/sqrt(1+p.grade*p.grade),.45,1);
  if(p.riding){
    speed*=1-.52*min(1,bend);if(footTraffic)speed=min(speed,2.35);
    if(abs(diff)>.55)speed*=.64
  }
  let drive=clamp((speed-p.pace)*5,-(p.riding?8.65:11),p.riding?4.94:7.5);
  let gravity=-9.81*p.grade/sqrt(1+p.grade*p.grade);
  const previousSpeed=p.pace;
  p.pace=max(0,p.pace+(drive+gravity*clamp(p.pace*.29,0,.51))*step);
  if(!walking&&p.pace<.042)p.pace=0;
  let d=p.pace*step,u=s*d,v=-c*d,X=p.x,Z=p.z;
  if(d>.00001){
   if(canWalk(p.x+u,p.z+v)){p.x+=u;p.z+=v}
   else if(p.pace>0){
    if(canWalk(p.x+u,p.z))p.x+=u;
    if(canWalk(p.x,p.z+v))p.z+=v
   }
  }
  let travel=hypot(p.x-X,p.z-Z);
  if(d>.0001&&travel<d*.11)p.pace=0;
  let h=height(p.x,p.z,Y);
  // Short steps are absorbed by a spring. Large drops use ballistic descent.
  if(p.y-h>.34&&p.vy<=0)p.vy-=9.81*step;
  else {
   let f=p.riding?24:34;
   p.vy+=(f*f*(h-p.y)-1.78*f*p.vy)*step
  }
  p.y+=p.vy*step;
  if(p.y<h-.095){p.y=h-.095;p.vy=max(0,p.vy)}
  if(abs(p.y-h)<.0003&&abs(p.vy)<.02){p.y=h;p.vy=0}
  let use=hypot(travel,min(travel*.65,abs(h-Y)));
  dist+=use;
  let stride=p.riding?strideLength(p.pace):window.__stride?__stride(p.id,p.pace):mix(1.48,2.47,smooth(1.4,4.5,p.pace));
  let oldPhase=p.phase;
  p.phase+=TAU*use/stride;
  for(let i=0;i<(p.riding?4:2);i++){
    const now=p.riding?hoofCycle(p.pace,i):.25+i*.5;
    const prior=p.riding?hoofCycle(previousSpeed,i):now;
    const last=oldPhase/TAU-prior,next=p.phase/TAU-now;
    if(travel>0&&floor(next)>floor(last)){
      let delay=step*(j+(floor(next)-last)/max(.00001,next-last));
      stepImpact(i,delay+(p.riding&&i>=2?.009:0))
    }
  }
  p.bank=mix(p.bank,clamp(-Math.atan(p.pace*p.turn/9.81)*.47,-.29,.29),1-Math.exp(-step*6));
 }
 p.accel=mix(p.accel,(p.pace-before)/max(.001,dt),1-Math.exp(-dt*5));
 p.pedometer+=dist;p.gait=mix(p.gait,min(1,dist/max(.0001,dt)/(p.riding?1.77:1.55)),1-Math.exp(-dt*16));
 if(guided){
   tour.idle=hypot(p.x-oldX,p.z-oldZ)<.04*dt?(tour.idle||0)+dt:0;
   if(tour.idle>2){guideFoot(false);toast('המעבר חסום · עקפו את המכשול ולחצו להמשך')}
 }
 if(trailSign){
   waitOnTrail=hypot(p.x-oldX,p.z-oldZ)<.03*dt?waitOnTrail+dt:0;
   if(waitOnTrail>1.78){trailSign=0;toast('הדרך חסומה · שליטה חופשית')}
 }
 if(p.riding&&footOnly(p.x,p.z))dismount(true);
 followMovement(dt,walking,drag||turnLook||pad.lookY);
 integrateEffects(dt);sounds(false,fast,dt);updatePlace()
}

;
// routes.js
'use strict';
// Each bend is a traversable point, in order. No position changes after starting.
const routes=[
 {start:6,angle:PI/2,label:'מהבריכות בדרום אל המקדש',nodes:[
 [-859,roadZ,'פנייה לכיכר השוק',2.2],[-859,-154.61,'שולחן המידות',1.54],[-859,roadZ,'חזרה לרחוב המדורג',2.1],
 ...[-815,-782,-727,-693,-652,-586,-547,-498,-432,-390,-350].map(x=>[x,pilgrimZ(x),x===-693?'דרך עולי הרגל':'הרחוב המדורג',2.67]),[-312,roadZ,'סוף השוק',3.1],[-312,-56,'מדרגות שערי חולדה',3.1],
 [-278,-56,'השער הכפול',2.13],[-179,-56,'המעבר המקורה',2.11],
 [-179,116,'מזרח הר הבית',3.19],[0,116,'פתח הסורג',3.25],[0,91,'עזרת הנשים',2.1],
 [0,48,'מדרגות שער ניקנור',3],[0,31,'עזרת ישראל',2],
 [5,27,'תצפית על המקדש',2.3]]},
 {start:7,angle:0,label:'ביקור בבית בעיר העליונה',nodes:[
 [-55,-472,'פנייה לסמטה',1.8],[-45,-472,'דלתות הבית',1.06],
 [-35,-472,'החצר ובור המים',1.25],[-35,-478.51,'רצפת הפסיפס',1.04]]},
 {start:18,angle:PI,label:'הבריכות ובית החצר',nodes:[
 [245.5,54.8,'המדרגות אל המים',1.14],[245.5,39,'עלייה מן הבריכה',1.2],[272.25,39,'הכניסה לסכר',1.35],
 [272.25,48,'הסכר',1.48],[272.25,69,'פיר המים',1.4],[272.25,98,'הגדה המזרחית',1.3],
 [211,98,'היציאה הדרומית',1.54],[211,103,'מסביב לחומה',1.32],[248,103,'חצר האגנים',1.1],[248,114.5,'החצר הפנימית',1.2]]},
 {start:22,angle:PI,label:'דרך הגשר',nodes:[[-55,-301,'הכניסה לגשר',3.5],[-55,-155,'שער ההר',2.8],[-55,-117,'הסטיו המערבי',3.5],[-55,116,'המזרח',3.55],[0,116,'פונים אל ההיכל',2.6],[0,91,'עזרת הנשים',2.3],[0,48,'שער ניקנור',2.2],[0,31,'ראש המעלות',2],[5,27,'תצפית על המקדש',2.4]]},
 {start:22,angle:PI,label:'בית המזרקה',nodes:[[-55,-303,'לפני הגשר',2],[-71,-303,'פנייה דרומה',2],[-143,-303,'במורד הגיא',2],[-143,-276,'הכניסה לחצר',1.45],[-143,-266,'פתח החצר',1.8],[-143,-248,'החצר',1.8],[-139,-248,'המזרקה',1.6]]},
 {start:22,angle:0,label:'גג האורגים',nodes:[[-55,-375,'פנייה במדרגות',1.5],[-76,-375,'ראש המדרגות',1.1],[-79,-355,'חוצים את הגג',1.4],[-79,-346,'תצפית מעל הגגות',1.8]]}
];
let tour=null;
function beginTour(i){
 let route=routes[i];visit(route.start);endChat();
 yaw=route.angle;p.heading=yaw;pitch=-.08;changeView(true);
 tour={route,at:0};updateTour();toast('עקוב אחרי הסימון הזהוב במצפן')
}
function stopTour(){
 if(tour?.auto&&typeof p!=='undefined')p.pace=0;
 tour=null;$('waypoint').hidden=true
}
function guideFoot(on){
 if(!tour||tour.race)return;
 if(on&&tour.waiting){const n=townsfolk[tour.waiting];if(hypot(n.x-p.x,n.z-p.z)<3.15){if(!speaking){conversationalist=n;interact()}return}tour.waiting=null}
 if(on&&p.riding){toast('יש לרדת מהסוס כדי לצאת להליכה');return}
 if(on&&typeof speaking!=='undefined'&&speaking)endChat();
 if(tour.auto&&!on)p.pace=0;
 tour.auto=!!on;tour.idle=0;
 if(on){stickBasis=null;p.turn=0}
 syncGuide()
}
function syncGuide(){
 const b=$('autoFoot');b.hidden=!tour||!!tour.race;
 if(b.hidden)return;
 b.textContent=tour.auto?'עצירה':'הליכה';
 b.setAttribute('aria-pressed',String(!!tour.auto));
 b.title=tour.auto?'השהיית הליכה אוטומטית':'הליכה אוטומטית ליעד'
}
function updateTour(){
 if(!tour)return;
 let {nodes}=tour.route;
 let [x,z,label,r]=nodes[tour.at],d=hypot(p.x-x,p.z-z);
 if(tour.lastHUD!==tour.at){syncGuide();tour.lastHUD=tour.at}
 if(d<=(tour.auto ? .052 : r)){
  if(tour.story&&meetPilgrim(tour.at))return;
  if(tour.auto){p.pace=0;p.turn=0}
  tour.at++;note(587,698,.19,.036);
  if(tour.at>=nodes.length){
    const finished=tour;
    stopTour();toast('הגעת ליעד · '+label);
    if(finished.story==='lost')finishProcession();
    if(finished.route===routes[0]||finished.route===routes[3]||finished.story==='west'){yaw=p.heading=-.18;pitch=.28;manualLook=1.6}
    if(label==='רצפת הפסיפס')pitch=-.91;
    return
  }
  return updateTour()
 }
 let text=label+' · '+ceil(d)+' מ׳';
 if($('nextTurn').textContent!==text)$('nextTurn').textContent=text;
 $('waypoint').hidden=false;
 let a=deltaTurn(yaw,atan2(x-p.x,p.z-z));
 $('bearing').style.transform='rotate('+a+'rad)';tour.bearing=a;
}
function drawRoute(ctx,X,Z,s){
 if(!tour)return;
 let {nodes}=tour.route;
 ctx.save();ctx.translate(X,Z);ctx.scale(s,s);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(let [w,c] of [[5,'#55320d'],[3,'#ffda70']]){
   ctx.beginPath();ctx.moveTo(p.z,-p.x);
   for(let j=tour.at;j<nodes.length;j++)ctx.lineTo(nodes[j][1],-nodes[j][0]);
   ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 let [u,v]=nodes[tour.at];ctx.beginPath();ctx.arc(v,-u,4.2,0,TAU);ctx.strokeStyle='#653712';ctx.fillStyle='#ffdc78';ctx.lineWidth=1.41;ctx.fill();ctx.stroke();ctx.restore()
}
function routeCompass(ctx){
 if(!tour)return;
 let x=420+clamp(tour.bearing*346.07,-367,367);
 ctx.save();ctx.translate(x,69);ctx.rotate(PI/4);ctx.fillStyle='#ffce62';ctx.strokeStyle='#6b370e';ctx.lineWidth=2;ctx.fillRect(-9,-9,18,18);ctx.strokeRect(-9,-9,18,18);ctx.restore()
}

;
// stream.js
'use strict';
// All coordinates, collision volumes, clocks and actors stay in the original
// simulation. Only the draw list and texture levels may change under the player.
const districtStream=(()=>{
 const MiB=1048576, mark='house.v19.pending';
 let active=false,started=false,busy=false,enabled=!basicOnly,held=false,reduced=false;
 let pages=[],span=104,baseBytes=0,extra=0,pending=null,clock=0,wait=0;
 let mean=0,hot=0,cool=0,delay=0,shadowDue=0,lastShadow=0,stableFrames=0;
 let generation=0,controller=null,failed=0,previous='',running='',locked=false;
 const known=new Map(),now=()=>performance.now();
 function check(ok){if(!ok)throw Error('Invalid scenery data')}
 function stamp(id){
   try{
     if(id)sessionStorage.setItem(mark,JSON.stringify({id,t:Date.now()}));
     else sessionStorage.removeItem(mark)
   }catch{}
 }
 function budget(){return (safeView||reduced?14:portable?10+26*window.__detail:79)*MiB}
 function classic(){
   if(typeof recoveredModels!=='undefined')return;
   return Promise.all(['layout','scans','ewer'].map(name=>new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.dataset.optional='true';script.src=name+'.js?v=19';
     script.onload=resolve;script.onerror=()=>reject(Error(name));document.head.appendChild(script)
   })))
 }
 async function read(id,ctl,limit,urgent=false){
   const timer=setTimeout(()=>ctl.abort(),urgent?12500:9000);
   try{
     const res=await fetch('regions/'+id+'.bin?v=30',{signal:ctl.signal,priority:urgent?'high':'low'});
     check(res.ok&&res.body);
     const reader=res.body.pipeThrough(new DecompressionStream('gzip')).getReader();
     let parts=[],size=0;
     while(true){
       const {done,value}=await reader.read();if(done)break;
       size+=value.length;
       if(size>limit){await reader.cancel();throw Error('Scenery over budget')}
       parts.push(value)
     }
     const data=new Uint8Array(size);let i=0;
     for(const part of parts){data.set(part,i);i+=part.length}
     return data
   }finally{clearTimeout(timer)}
 }
 function decode(data,id,expected){
   const header=new DataView(data.buffer,data.byteOffset,4).getUint32(0,true);
   check(header>0&&header<=1200000&&header+4<data.length);
   const meta=JSON.parse(new TextDecoder().decode(data.subarray(4,4+header)));
   check(meta.id===id&&meta.v===19&&Array.isArray(meta.rows));
   const n=(data.length-4-header)/27;
   check(n>0&&n%3===0&&(!expected||expected===n*28));
   const b=new Uint8Array(n*28);
   let src=4+header;
   for(let i=0;i<n;i+=1024){
     const count=min(1024,n-i);
     for(let ch=0;ch<28;ch++){
       let j=i*28+ch,prev=0;
       if(ch===23){for(let r=0;r<count;r++,j+=28)b[j]=255;continue}
       for(let r=0;r<count;r++,j+=28){prev+=data[src++];b[j]=prev}
     }
   }
   let parts=[],offset=0;
   for(const [count,detail,style]of meta.rows){
     check(count>0&&count%3===0&&offset+count<=n&&detail>=0&&detail<=9&&style>=0&&style<=6);
     const v=new Float32Array(b.buffer,offset*28,count*7),bytes=b.subarray(offset*28,(offset+count)*28);
     let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
     for(let i=0;i<v.length;i+=7){
       x=min(x,v[i]);y=min(y,v[i+1]);z=min(z,v[i+2]);X=max(X,v[i]);Y=max(Y,v[i+1]);Z=max(Z,v[i+2]);
       check(bytes[i*4+24]<39&&Number.isFinite(v[i+3]+v[i+4]))
     }
     check(Number.isFinite(x+y+z+X+Y+Z));
     const c={v,bytes,x,y,z,X,Y,Z,count,used:v.length,style,detail,
       cx:(x+X)*.5,cy:(y+Y)*.5,cz:(z+Z)*.5,rad:hypot(X-x,Y-y,Z-z)*.5};
     spatialRuns(c);parts.push(c);offset+=count
   }
   check(offset===n);
   return {meta,parts,size:b.length}
 }
 function mips(data,step=1,force=false){
   const chain=[data];
   if(!force&&!safeView&&(gpu||!started))return chain;
   for(let w=128;w>=1;w>>=1){
     const next=new Uint8Array(w*w*step);
     for(let y=0;y<w;y++)for(let x=0;x<w;x++){
       const j=(4*y*w+2*x)*step,l=w*step*2;
       for(let q=0;q<step;q++){
         const k=j+q;
         next[(y*w+x)*step+q]=(data[k]+data[k+step]+data[k+l]+data[k+l+step]+2)>>2
       }
     }
     chain.push(next);data=next
   }
   return chain
 }
 function ensureCpuMips(){
   for(let id=0;id<textures.length;id++)if(textures[id]?.length===1)textures[id]=mips(textures[id][0],1,true);
   for(let id=33;id<waresRGB.length;id++)if(waresRGB[id]?.length===1)waresRGB[id]=mips(waresRGB[id][0],3,true);
 }
 function initialTextures(data){
   check(data.length===4096*(39+18));
   let off=0;
   function upsample(step){
     let out=new Uint8Array(65536*step);
     for(let j=0;j<65536;j++){
       const k=off+(((j>>10)<<6)+((j>>2)&63))*step;
       for(let ch=0;ch<step;ch++)out[j*step+ch]=data[k+ch]
     }
     off+=4096*step;return mips(out,step)
   }
   for(let id=0;id<39;id++){
     textures[id]=upsample(1);
     if(id>=33){waresRGB[id]=upsample(3);Tsize[id]=[.22,.19,.69,.56,1.5,.77][id-33]}
   }
   textures[17]=mips(tablet())
 }
 function decodeMaterial(data){
   let i=0,items=[];
   function take(n){check(i+n<=data.length);i+=n;return data.subarray(i-n,i)}
   while(i<data.length){
     const [v,id,norm,color]=take(4);
     check(v===19&&id<39&&id!==17&&color===+(id>=33)&&norm<=1);
     const tex=mips(take(65536)),normal=norm?take(196608):null,rgb=color?mips(take(196608),3):null;
     items.push({id,tex,normal,rgb})
   }
   check(items.length&&items.length<=5);return items
 }
 function applyMaterial(items){
   for(const a of items){
     textures[a.id]=a.tex;studyNormals[a.id]=a.normal;waresRGB[a.id]=a.rgb
   }
   if(gpu&&uploadMaterials){uploadMaterials(items.map(a=>a.id));if(!safeView)for(const a of items)studyNormals[a.id]=null}
 }
 function attach(key,parts){for(let i=0;i<parts.length;i++){parts[i].page=key;cells.set(key+':'+i,parts[i])}}
 function reset(){
   active=started=false;generation++;controller?.abort();controller=null;
   pages=[];known.clear();cells.clear();terrainSizes=null;
   solids.length=mapped.length=lamps.length=0;collisionGrid.clear();if(lampMap)lampMap.fill(0);
   seed=1981;detail=buildStyle=0;skyStamp=-1
 }
 async function open(phase){
   const ctl=new AbortController();
   const [entry,first]=await Promise.all([read('start',ctl,16*MiB,true),read('first',ctl,300000,true)])
     .catch(err=>{ctl.abort();throw err});
   await phase(32,'רחוב האורגים');
   const {meta,parts,size}=decode(entry,'start');
   check(meta.span===104&&meta.pages.length>0&&meta.solids.length>0);
   span=meta.span;
   pages=meta.pages.map(([id,tier,x,z,raw,transfer])=>{
     check(/^[12]_-?\d+_-?\d+_\d+$/.test(id)&&raw>0&&raw<=4*MiB&&Number.isFinite(x+z));
     return {id,tier,x,z,raw,transfer,until:0,tries:0}
   });
   // Materials and the high-resolution rider use the same single request slot.
   for(let i of [0,1,6,4,5,3,7,2])pages.push({id:'mat'+i,tier:3,until:0,tries:0});
   // Only request packs that this build actually ships.
   if(window.__PACKS__)pages=pages.filter(q=>q.id.startsWith('mat')||window.__PACKS__.includes(q.id));
   try{
     const last=JSON.parse(sessionStorage.getItem(mark)||'null');
     if(last&&Date.now()-last.t<45000){previous=last.id;reduced=true}
   }catch{}
   if(interrupted){reduced=true}
   stamp('');
   initialTextures(first);sky=atmosphere();
   await phase(48,'דרכים וגבולות התנועה');
   terrainSizes=meta.terrainSizes;
   landscape();ridgeHorizon();finalize();terrainSizes=null;
   baseBytes=size;for(const o of cells.values())baseBytes+=o.bytes.length;
   attach('start',parts);
   for(const bounds of meta.solids){
     const [x,z,X,Z,y,Y,style]=bounds;buildStyle=style;
     solid((x+X)/2,(z+Z)/2,X-x,Z-z,y,Y)
   }
   buildStyle=0;seed=meta.seed;
   for(const item of meta.mapped)mapped.push(item);
   for(const l of meta.lamps){lamps.push(l);bakeLamp(l.x,l.z,l.y,l.size,l.phase,l.kind)}
   active=true
 }
 function begin(){
   if(started)return;
   started=true;wait=now()+40;
   const wrap=$('streamInfo'),toggle=$('streamToggle');
   wrap.hidden=false;toggle.checked=enabled;
   toggle.onchange=()=>{
     enabled=toggle.checked;
     if(!enabled){generation++;controller?.abort();locked=false;failed=0}
     else{wait=now();failed=0;locked=false;for(const page of pages)if(page.tries>=2){page.until=0;page.tries=0}}
     display()
   };
   // Ordinary navigation is not a crash. Keep the marker only when the
   // renderer disappears without a page lifecycle notification.
   addEventListener('pagehide',()=>{generation++;controller?.abort();stamp('')});
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden){generation++;controller?.abort()}
     else{wait=now()+450;stableFrames=0}
   });
   display()
 }
 function display(){
   const box=$('streamInfo');
   if(!started||!box)return;
   const status=!enabled?'פרטים נוספים מושהים':locked?'טעינת הפרטים נעצרה':
     held||delay>now()?'האטה לשמירת ביצועים':busy?'משפר את הסביבה':
     failed?'חלק מהפרטים לא נטענו':next(now())?'מוסיף פרטים בהדרגה':'הסביבה מוכנה';
   box.dataset.state=locked||held||failed?'slow':busy?'active':'idle';
   $('streamState').textContent=status;
   $('streamMeter').textContent=((baseBytes+extra)/1e6).toFixed(1)+' MB'
 }
 function distance(page,x,z){
   return hypot(max(0,page.x-x,x-page.x-span),max(0,page.z-z,z-page.z-span))
 }
 function remove(page){
   if(!known.has(page.id))return;
   for(let j=0;j<page.n;j++)cells.delete(page.id+':'+j);
   known.delete(page.id);extra-=page.raw;
   if(pending?.page===page){pending=null;stamp('')}
 }
 function room(page){
   if(extra+page.raw<=budget())return true;
   const far=[...known.values()].sort((a,b)=>distance(b,p.x,p.z)-distance(a,p.x,p.z)+(b.tier-a.tier)*48);
   const priority=distance(page,p.x,p.z)+page.tier*48;
   for(let old of far){
     if(distance(old,p.x,p.z)+old.tier*48<priority+21)break;
     remove(old);
     if(extra+page.raw<=budget())return true
   }
   return false
 }
 function next(t){
   let best,score=Infinity;
   const reach=clamp(12+p.pace*2,12,38);
   const x=p.x+sin(p.heading)*reach,z=p.z-cos(p.heading)*reach;
   const light=held||delay>t||!enabled||locked;
   for(const page of pages){
     if(page.until>t||page.id===previous||page.done||known.has(page.id))continue;
     let value;
     if(page.tier>2){
       if(light)continue;
       value=page.tier===4?(p.riding||stable.open?-100:45):[9,19,140,105,68,79,29,120][+page.id.slice(3)];
     }else{
       const d=distance(page,p.x,p.z),ahead=distance(page,x,z);
       if(page.tier===2&&(light||quality==='low'||d>(safeView||reduced?49:99)))continue;
       if(page.tier===1&&d>(light?75:safeView||reduced?206:portable?297:445))continue;
       value=min(d,ahead+3)+(page.tier===1?0:36)+page.transfer/50000;
       if(page.tier===1&&d<5)value-=16
     }
     if(value<score){score=value;best=page}
   }
   return best
 }
 function cooling(ms){
   held=true;delay=now()+ms;cool=0;hot=0;
   if(quality==='auto'&&gpu)level=min(level,.49);
   display()
 }
 function recover(){
   if(!active)return;
   generation++;controller?.abort();reduced=true;
   for(let page of known.values())if(page.tier===2||distance(page,p.x,p.z)>115)remove(page);
   for(const page of [...known.values()].sort((a,b)=>distance(b,p.x,p.z)-distance(a,p.x,p.z))){
     if(extra<=budget())break;
     remove(page)
   }
   pending=null;stamp('');cooling(4500)
 }
 function undo(){
   if(!active||!pending)return false;
   const a=pending;pending=null;
   previous=a.page.id;
   if(a.rollback)try{a.rollback()}catch{}
   else remove(a.page);
   stamp('');generation++;controller?.abort();prev='';sleep=0;
   cooling(5500);return true
 }
 function swap(page,rollback){
   pending={page,rollback,frames:0,spikes:0,skip:true,baseline:mean||16};
   stamp(page.id);prev='';sleep=0
 }
 function stale(page,epoch){
   return generation!==epoch||document.hidden||page.tier<=2&&distance(page,p.x,p.z)>470||
     page.tier>1&&(!enabled||held||locked||now()<delay)
 }
 async function load(page){
   busy=true;running=page.id;stamp(page.id);
   const epoch=generation,ctl=controller=new AbortController();
   display();
   try{
     if(page.tier===4){
       const timer=setTimeout(()=>ctl.abort(),9000);
       let buffer;
       try{
         const response=await fetch('rider.glb',{priority:'low',signal:ctl.signal});
         check(response.ok);buffer=await response.arrayBuffer();check(buffer.byteLength<=2*MiB)
       }finally{clearTimeout(timer)}
       if(stale(page,epoch))return;
       const [bay,head]=readBronze(buffer),old={...bayHorse},face={...faceSculpt};
       swap(page,()=>{Object.assign(bayHorse,old);Object.assign(faceSculpt,face)});
       Object.assign(bayHorse,bay);Object.assign(faceSculpt,head);page.done=true
     }else{
       const data=await read(page.id,ctl,2*MiB);
       if(stale(page,epoch))return;
       if(page.tier===3){
         const items=decodeMaterial(data);
         const before=items.map(({id})=>({id,tex:textures[id],normal:studyNormals[id],rgb:waresRGB[id]}));
         swap(page,()=>applyMaterial(before));
         applyMaterial(items);page.done=true
       }else{
         const staged=decode(data,page.id,page.raw);
         if(stale(page,epoch)||!room(page)){page.until=now()+3500;return}
         page.n=staged.parts.length;
         swap(page,null);attach(page.id,staged.parts);known.set(page.id,page);extra+=page.raw;
         if(!shadowDue)shadowDue=now()+1000
       }
     }
     page.tries=0;failed=0
   }catch(err){
     if(generation!==epoch)return;
     if(pending?.page===page)undo();
     page.tries++;page.until=page.tries>=2?Infinity:now()+8500;
     if(++failed>=3)locked=true;
     console.warn('Optional detail deferred',page.id,err.message)
   }finally{
     if(!pending)stamp('');
     busy=false;running='';controller=null;wait=now()+(held?1020:portable?105:55);display()
   }
 }
 // Use measured draw cost and motion cadence. CPU mode intentionally skips idle
 // frames, so the idle timer is never counted as slow drawing.
 function tick(cost,moving,dt){
   if(!started||(!enabled&&!pending))return;
   const t=now();clock++;
   const sample=max(cost,moving?min(250,dt*1000):0);
   const limit=gpu?49:155;
   mean=mean?.83*mean+.17*sample:sample;
   if(pending){
     if(pending.skip){pending.skip=false;return}
     pending.frames++;
     pending.spikes=cost>max(limit*1.9,pending.baseline*1.85)?pending.spikes+1:0;
     if(pending.spikes>=(gpu?5:3)&&pending.page.tier>1){undo();return}
     if(pending.frames>=(gpu?6:3)){pending=null;stamp('')}
   }
   if(sample>limit){cool=0;hot++;stableFrames=0}
   else {hot=0;stableFrames++;if(mean<limit*.92)cool++}
   if(!held&&(hot>=4||sample>limit*3.5))cooling(2500);
   if(held&&t>=delay&&cool>=(gpu?14:4)){held=false;display()}
   if(busy||pending||t<wait||document.hidden||stable.open||panel.open||locked||!enabled)return;
   if(shadowDue&&t>shadowDue&&!nextField&&!held&&t-lastShadow>3500){
     shadowDue=0;lastShadow=t;shadowKey='';skyStamp=-1
   }
   // A sustained slow ride can still fetch the nearest structural cells once
   // per second. Pausing all geometry indefinitely would leave bare streets.
   if(moving&&!held&&stableFrames<2&&hot>0)return;
   const page=next(t);
   if(!page){wait=t+460;display();return}
   if(page.raw&&!room(page)){page.until=t+3500;return}
   // Leave the current frame before starting network work.
   wait=t+80;const epoch=generation;
   setTimeout(()=>{
     if(!busy&&!pending&&epoch===generation&&!stale(page,epoch)&&!panel.open)load(page)
   },0)
 }
 return {open,begin,tick,reset,recover,undo,classic,ensureCpuMips,get active(){return active},
   stats:()=>({baseBytes,extra,limit:budget(),running,held,failed,locked,previous,pages:known.size,frames:clock})}
})();

;
// game.js
'use strict';
const $=id=>document.getElementById(id);
// Frame pacing: the average of 45 frame times (without the 5 longest) sets the render resolution, so a picture that jumps between 30 and 60 counts as slow.
// The first 25 seconds of play measure the device (up to 50 while it is still far too slow) and turn two knobs: the resolution (scale) and window.__detail, 0 to 1: how much of the city
// is held in full detail, how many people are full figures, the size of the crowd and the reach of trees and plants. Then the level is held:
// changes in mid-play look bad. If play stays choppy for about ten seconds, it steps down once, behind an open menu when there is one, and never back up.
// The held level is remembered (the next start only checks it, 8 seconds), with the level that proved too much (cap); a new version measures again.
// Measuring: one test tells whether pixels are what holds it back. If they are, resolution goes first; if not, detail. Only when both are spent
// does it settle for a steady 30. window.__lowFx (no AO, far shadow and bloom, see three_post.js) is for devices that miss 30 even at the lowest setting.
const resPace={scale:1,aim:60,trying:false,helps:null,top:9,dTop:9,last:'',ring:[],wait:0,ms:0,V:1100,left:25000,held:false,bad:0,stepped:false,cap:null,
 init(){let s=1,d=portable?.6:1;try{const g=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl'),e=g&&g.getExtension('WEBGL_debug_renderer_info'),n=e?String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)):'';
   if(/Mali-(T|G[1-5]\d)|Adreno \(TM\) [3-5]\d\d|PowerVR/i.test(n)){s=.72;d=.3}else if(/Mali|Adreno \(TM\) 6/i.test(n)){s=.84;d=.45}else if(/Intel/i.test(n)){s=.88;d=.7}
   const k=JSON.parse(localStorage.getItem('house.pace')||'null');if(k&&k.v===this.V){s=clamp(k.s,.64,1.2);this.aim=k.aim===30?30:60;d=clamp(k.d,0,1);this.left=8000;if(k.cap){this.cap=k.cap;this.top=k.cap[0]+.001;this.dTop=k.cap[1]+.001}window.__lowFx0=!!k.low}}catch{}window.__lowFx=!!window.__lowFx0;window.__detail=d;this.scale=s},
 set(s,aim=this.aim,low=!!window.__lowFx,d=window.__detail){this.last=d>window.__detail?'d':s>this.scale?'s':'';this.wait=d===window.__detail?20:45;this.scale=s;this.aim=aim;window.__lowFx=low;window.__detail=d;this.ring.length=0;
  if(!this.trying)this.save()},
 save(){try{localStorage.setItem('house.pace',JSON.stringify({v:this.V,s:+this.scale.toFixed(3),aim:this.aim,d:+window.__detail.toFixed(2),low:!!window.__lowFx,cap:this.cap}))}catch{}},
 less(by=.2){this.set(this.scale,this.aim,!!window.__lowFx,max(0,window.__detail-by))},
 more(){if(window.__detail+.1<min(1.001,this.dTop)){this.set(this.scale,this.aim,!!window.__lowFx,min(1,window.__detail+.1));return true}},
 // held: ten seconds in a row far below the aim are worth one step down, at once in an open menu, else after sixteen
 watch(m){const slow=m>(this.aim===60?27:42);this.bad=slow?this.bad+m*.045:0;if(this.stepped||this.bad<10||!document.querySelector('dialog[open]')&&this.bad<16)return;
  this.stepped=true;const s=max(.64,this.scale*.88),d=max(0,window.__detail-.25);this.cap=[s,d];this.set(s,30,!!window.__lowFx||d===0&&s===.64,d)},
 add(ms){if(!(ms>0&&ms<250))return;this.left-=ms;if(this.wait>0){this.wait--;return}const r=this.ring;r.push(ms);if(r.length<45)return;
  const m=this.ms=[...r].sort((a,b)=>a-b).slice(0,40).reduce((a,b)=>a+b)/40,s=this.scale,d=window.__detail;r.length=0;
  if(this.held)return this.watch(m);
  if(this.left<=0&&!this.trying&&(m<=38||this.left<-25000)){this.held=true;this.save();return}
  if(this.trying){this.trying=false;this.helps=m<=20.5;this.set(m>20.5?1:s);return}
  if(this.aim===60){
   if(m>20.5){
    if(this.last==='d'){this.dTop=d-.01;this.less(.1);return}            // the last bit of detail was too much
    this.top=s-.02;
    if(this.helps===null&&m>27&&s>.8){this.trying=true;this.set(.64)}  // the one test
    else if(this.helps!==false&&s>.8)this.set(max(.64,s*.92));
    else if(d>.01){this.dTop=d-.01;this.less()}
    else if(this.helps!==false&&s>.64)this.set(max(.64,s*.92));else this.set(1,30,false,.5)}
   else if(m<18.4){this.last='';if(s+.068<min(1.2,this.top))this.set(s+.068);else if(!this.more()){this.top+=.001;this.dTop+=.002}} // what was too much a while ago may fit now
  }else if(m<18.4){this.top=this.dTop=9;this.set(s,60,false)}
  else if(m>38){if(this.last==='d')this.dTop=d-.01;if(d>.01)this.less();else if(s>.64)this.set(max(.64,s*.88));else if(!window.__lowFx)this.set(s,30,true)}
  else if(m<35&&!window.__lowFx){this.last='';if(s<1.2)this.set(min(1.2,s+.068));else if(!this.more())this.dTop+=.002}}};
resPace.init();
let canvas=$('game'),panel=$('panel'),time=0,yaw=0,pitch=.1,distance=4.4,first=false,running=false,quality="auto",level=1,muted=false,render,gpu=false;
const p={x:0,y:0,z:0,heading:0,phase:0,gait:0,riding:false,pace:0,pedometer:0},keys=new Set();
const sites=[
 ['עזרת הנשים',4.3,65,-.121,.19,'ארבע לשכות שכנו בארבע פינות החצר. ממערב, חמש עשרה מדרגות מעוגלות עלו אל שער ניקנור. לפי המשנה, הלויים היו עומדים עליהן ושרים. משני צדי שער ניקנור נראים פתחים קטנים המכונים פשפשים. למרגלות המדרגות שחזרנו את פתחי הלשכות לאחסון כלי הנגינה של הלויים, בהשראת איורי מכון המקדש. מיקום הפתחים המדויק ועיטורי הנחושת משוערים.'],
 ['עזרת ישראל',6.64,27.14,-.213,.438,'מעבר לשער ניקנור ניצבת חזית האולם, ולפניה המזבח והכבש שהוביל אליו מדרום. בפתח הפנימי נראים גפן הזהב והנברשת שתרמה המלכה הלני. בתיאורו של יוסף בן מתתיהו, לובן האבן וזהב החזית בלטו למרחוק.'],
 ['הר הבית',-48,104,.53,.12,'הורדוס הרחיב את רחבת הר הבית ובנה סביבה קירות תמך וסטווים. מן הרחבה המזרחית אפשר להתקרב לעזרות דרך השער שמול חזית ההיכל. על הסורג הנמוך ניצבו לוחות אבן ובהם אזהרה לנוכרים שלא לעבור את המחיצה.'],
 ['הסטיו המלכותי',-251,76,0,.08,'בצדה הדרומי של הרחבה עמד אולם עמודים מפואר. ארבע שורות של 162 עמודים חילקו אותו לשלושה אגפים, והאגף האמצעי היה גבוה מהאחרים (יוסף בן מתתיהו, קדמוניות היהודים ט״ו 411–416).'],
 ['שערי חולדה',-312,-56,PI/2,.16,'המדרגות בדרום הובילו אל שני מערכי שערים. עולי הרגל עברו במעברים מקורים מתחת לרחבה ועלו אל הר הבית. המרחק בדגם בין השער הכפול לשער המשולש הוא כ־70 מטר.'],
 ['דרך עולי הרגל',-693,roadZ,PI/2,.06,'רחוב מרוצף ומדורג עלה מבריכת השילוח לעבר הר הבית. לאורך הרחוב נחשפו עדויות לפעילות מסחרית. כדי להגיע לשערי חולדה המשיכו צפונה ופנו ימינה בסוף השוק. גישה נוספת אל ההר עוברת במדרגות שעל קשת רובינסון, סמוך לפינה הדרום־מערבית.'],
 ['הבריכות בדרום העיר',-876,roadZ,-PI/2,-.181,'מצפון לברכת אל־חמרה נחשפו מדרגות רחבות. בחפירות החדשות התברר שאינן נמשכות עד מרכז השקע. יש המזהים כאן את בריכת השילוח ואחרים מציעים את ברכת סילואן הסמוכה. היקף הבריכה ועומק המים בדגם משוערים.'],
 ['העיר העליונה',-55,-418,PI,-.022,'על הגבעה המערבית שכנו בתי אמידים וחצרות מרוצפות. מעבר לגיא שבין הגבעה להר הבית נמתח גשר שהוביל אל מתחם המקדש.'],
 ['ארמון הורדוס',-181,-869,0,.1,'ארמונו של הורדוס ניצב סמוך לחומה המערבית של העיר. תיאורי התקופה מזכירים אולמות, גנים ובריכות. סידור המבנים המדויק אינו ידוע.'],
 ['מצודת אנטוניה',136,-78,PI/2-.46,.235,'המצודה חלשה על הפינה הצפון־מערבית של הר הבית. לפי יוסף בן מתתיהו, המגדל הדרום־מזרחי היה הגבוה מבין ארבעת מגדליה.'],
 ['ההיכל',0,-10.8,0,.07,'בדרום משמאל נראית מנורת שבעת הקנים ובצפון מימין שולחן לחם הפנים. מזבח הקטורת ניצב לפניהם. מעבר לפרוכת היה קודש הקודשים. הכניסה להיכל הייתה שמורה לכוהנים במסגרת עבודתם.'],
 ['שער העיר המזרחי',-335,96,PI,.04,'הדרך היוצאת מן העיר מזרחה יורדת אל נחל קדרון. מיקומו של פתח זה ושמו במשחק משוערים. המשיכו לאורך השביל הבהיר עד לתחתית העמק.'],
 ['נחל קדרון',-44,333,-2.06,.098,'בין חומות ירושלים להר הזיתים עובר ערוץ הקדרון. הערוץ עונתי. בחרו ״לאחר הגשם״ בתפריט כדי לראות את המעבר כשהמים זורמים. בגדה המזרחית נראים מבני קבורה חצובים בסלע.'],
 ['מטעי הזיתים',-44,526,PI,.18,'מהנחל מטפסים למדרון המזרחי. עצי הזית פזורים בין טרסות האבן. חלקות המטעים והשבילים במודל משוערות.'],
 ['הר הזיתים',0,744,0,-.043,'מעברו השני של הקדרון נשקף המקדש ממזרח. מכאן אפשר לרדת ברגל או ברכיבה, לחצות את הנחל ולחזור אל העיר.'],
 ['בית בעיר העליונה',-47.8,-472,PI/2,.018,'מעבר לדלתות העץ נכנסים לחצר מרוצפת. מימין נמצא פתח בור המים ומשמאל חדר עם פסיפס שושנה. בחפירות הרובע ההרודיאני נמצאו בתי אמידים ובהם חצרות, בורות, פסיפסים וכלי אבן. הבית במשחק משלב פרטים מכמה ממצאים. מיקומו ותכנית החדרים משוערים.'],
 ['כיכר השוק',-859,-155.7,PI,-.15,'חפשו מתחת לסככה את שולחן האבן. בשריד שנמצא סמוך לרחוב המדורג נותרו שני שקעים חרוטיים עם חור בתחתית. ייתכן שהשתמשו בהם לבדיקת נפח הנוזלים שנמכרו בשוק. הכיכר והדוכנים במשחק הם הצעת שחזור.'],
 ['חדר הפסיפס',-34.91,-477.08,0,-.57,'שושנה רבת עלים במרכז ורימונים בארבע הפינות. דגם כזה עיטר את רצפת המבואה של בית המידות שנחשף בעיר העליונה. כאן אפשר להקיף את הפסיפס ולבחון את הצבעים והאבנים. העיצוב המדויק במשחק הוא פרשנות.'],
 ['בריכות בית חסדא',245.5,43.7,PI-.27,-.14,'מצפון להר הבית נחשפו שתי בריכות שהפריד ביניהן סכר. גרם מדרגות רחב ירד אל הבריכה הדרומית ממערב. ייתכן ששימשה לטבילה. חמשת הסטווים מוכרים מתיאור עתיק, ומראם בדגם משוער.'],
 ['הסכר בין הבריכות',272.25,48,PI-.13,-.06,'סכר ברוחב של כשישה מטרים וחצי הפריד בין הבריכה הצפונית שאגרה מי גשמים לבין הדרומית. בסכר נמצא פיר שהוביל למנהרת מים. מתקן ההרמה ומפלסי המים בדגם משוערים.'],
 ['חצר האגנים',248,111,PI-.36,-.176,'ממזרח לבריכה הדרומית נחשפו חדרים חצובים, בריכות, אגנים מטויחים ובור מים. נמצאו גם שקתות אבן, אולי עדות לאורווה. סידור החצר והחדרים בדגם משוער.'],
 ['סמטת בעלי המלאכה',-506.85,-161.38,PI,-.115,'דוכני כלי חרס, לחם ובדים פונים זה לזה בסמטה שלצד הרחוב המדורג. מיקומם כאן הוא בחירה במשחק. בתי יוצר לכלי חרס מסוף ימי הבית השני נחפרו ממערב לעיר, באזור בנייני האומה של ימינו.'],
 ['רחוב האורגים',-55.35,-356,PI-.034,.007,'מעבר לגגות נראה גבו של ההיכל. הרחוב יורד מזרחה אל הגשר שעל הגיא. מיקומו של דוכן האריגים, שם הרחוב והבתים הם חלק מהסיפור. במערב הרחוב מדרגות עולות לגג.'],
 ['הגשר הגדול',-55,-272,PI-.14,.066,'קשת וילסון נשאה גישה מערבית אל ההר. בדיקות פחמן 14 תיארכו את הרחבת הקשת לשנים 30 עד 60 לספירה. רוחב המדרך בדגם 14.8 מטרים. שאר הקשתות משוחזרות בקירוב.'],
 ['חצר המזרקה',-139,-248,PI/2,.065,'במערב הר הבית נמצאו שני אולמות הסבה וביניהם מזרקה. לקראת סוף ימי הבית הוכנסו במבנה שינויים ובהם מקווה. כאן מוצג השלב המוקדם. ייתכן שבשנת 66 המזרקה כבר לא פעלה. מיקום החצר, מפלסה וזרמי המים משוערים.'],
 ['הבמה המדורגת',-675,pilgrimZ(-675)-.15,PI,-.37,'מבנה מדורג קטן נחשף בצד המזרחי של הרחוב. ייתכן ששימש להכרזות על אבדות או לדיון משפטי. תפקידו אינו ודאי.'],
 ['סמטת המעלה',-691,-176,0,.066,'מרחוב ראשי בירושלים הסתעף רחוב ברוחב כשלושה מטרים. תועדו כ־24 מטרים ממנו. כאן משוחזרת הסתעפות דומה במיקום ובמפלס משוערים.'],
 ['המחצבה הצפונית',261,-294,PI/2,-.12,'בחלק מצפון העיר שימשה מחצבה בימי הבית השני. המיקום המקומי משוער. החומה השלישית מסומנת בחלקים בגובה שונה בשל אי הוודאות לגבי מצב הבנייה בשנת 66.'],
 ['גג האורגים',-79,-346,PI-.224,.016,'ממזרח נשקף ההיכל. ממערב לגיא שכנה העיר העליונה. הגג הזה שייך למשפחה בדיונית. המדרגות בצדו המערבי יורדות לרחוב.'],
 ['שומרת הכרם',roadEast(1004),1004,-1.57,.06,'אחרי העלייה להר הזיתים נפתח שביל בין חלקות אבן. לצד הדרך עומדת שומרה, מבנה קטן לתצפית על הכרם. מיקומה וצורתה כאן הם פרשנות לצורכי המשחק.'],
 ['מדרגות הזיתים',roadEast(1278),1278,1.57,-.08,'חלקות מדורגות מחלקות את המדרון. רדו מהסוס וחפשו את המרווחים בין קירות האבן. הסידור כאן דמיוני ומסתמך על תבליט הגבעות המודרני.'],
 ['חצר הבאר',roadEast(1510),1510,1.57,-.09,'בקצה הדרך נפגשים עוברי אורח סביב באר ושוקת. החצר היא מקום בדיוני. אפשר לחזור מכאן לאורך הרכס עד לשער העיר.'],
 ['עיר דוד · המצודה הקדומה',-745,-42,PI/2-.22,.08,'גרעינה המקראי של ירושלים על השלוחה הדרומית שמעל מעיין הגיחון ונחל קדרון. כאן כבש דוד המלך את מצודת ציון מן היבוסים (כ־1000 לפנה״ס), כאן חצב חזקיהו המלך את נקבת השילוח ערב מצור סנחריב (701 לפנה״ס), ומכאן עלו עולי הרגל אל בית המקדש.'],
 ['קשת רובינסון והשוק הדרומי',-292,-158,PI/2+.35,.14,'בפינה הדרום־מערבית של הר הבית התנשא מחלף מדרגות אבן אדיר על קשת רחבה. למרגלותיו פעלו חנויות אבן, שולחניים להמרת מחצית השקל ודוכני קורבנות לעולי הרגל הבאים אל ההר.'],
 ['שער שושן · שער המזרח',-45,122,0,.04,'השער המזרחי של הר הבית פנה ישירות אל הר הזיתים, ועליו הייתה חקוקה צורת שושן הבירה לזכר שיבת ציון. מן השער נמתח לפי המשנה גשר אבן קשתי אל הר הזיתים שעליו הוליכו את הפרה האדומה.'],
 ['לשכת הגזית · מושב הסנהדרין',-55,58,-PI/2,.08,'בצדה הדרומי של העזרה שכנה לשכת הגזית — אולם אבני הגזית המפואר שבו ישבה הסנהדרין הגדולה בת 71 הדיינים. כאן הוכרעו דיני תורה, קידוש החודש ושאלות משפט של האומה כולה.'],
 ['בית הכהן הגדול · הרובע ההרודיאני',-115,-515,PI-.18,.04,'בלב העיר העליונה התגוררו משפחות הכהונה הגדולה בבתי מידות מפוארים בעלי חצרות אבן, פרסקאות צבעוניים, מקוואות טהרה פרטיים וכלי אבן יוקרתיים המשקפים הקפדה על דיני טהרה.'],
 ['מגדלי פצאל והיפיקוס',-120,-830,.15,.12,'שלושת מגדלי הענק שבנה הורדוס (פצאל, היפיקוס ומרים) הגנו על ארמונו ועל שער יפו הקדום במערב ירושלים. יוסף בן מתתיהו תיאר את אבני הגזית הלבנות שלהם כמרשימות ביותר בכל העולם הרומי.'],
 ['גיא בן הינום · הגבול הדרומי',-850,-312,-1.1,.05,'העמק התלול המקיף את ירושלים מדרום־מערב ושימש במקרא כגבול בין נחלת שבט יהודה לנחלת שבט בנימין. מדרונותיו הסלעיים שימשו בימי הבית השני כבית קברות של תושבי העיר העליונה.'],
 ['מצבות נחל קדרון · יד אבשלום',-190,335,-1.8,.12,'בגדתו המזרחית של נחל קדרון נחצבו בסלע הגיר מצבות קבורה מונומנטליות מימי הבית השני — יד אבשלום, קבר בני חזיר וקבר זכריה — המשלבות עמודים יווניים ופירמידות מזרחיות.'],
 ['בית פגי · מעלה הר הזיתים',55,910,-PI/2,.04,'כפר יהודי על פסגת הר הזיתים שסימן את קצה תחום השבת ממזרח לירושלים. ממנו יצאו שיירות עולי הרגל מבקעת יריחו והגליל בדרכן אל שער המזרח של העיר.'],
 ['תצפית מדבר יהודה והבקעה',105,1380,-1.2,-.05,'ממזרח לרכס הר הזיתים משתפל הנוף הדרמטי של מדבר יהודה אל דרך יריחו, בקעת הירדן וים המלח. בימי הבית השני העבירו מכאן משואות אש לבשר על קידוש החודש עד בבל.'],
 ['גיא הטירופיאון · השוק התחתון',-440,-235,PI/2,.06,'״גיא עושי הגבינה״ (יוסף בן מתתיהו, מלחמת היהודים ה׳ 140) — העמק המרכזי שחצה את ירושלים בין העיר העליונה להר הבית. לאורכו שקקו שווקים, בתי מלאכה וחנויות מזון לעולי הרגל.'],
 ['שער המים · חצר העזרה הדרומית',-118,32,-PI/2,.10,'מן השערים הדרומיים של העזרה (משנה מידות א׳ ד׳). דרכו הכניסו בחג הסוכות את צלוחית הזהב של מי השילוח לניסוך המים על המזבח בשמחת בית השואבה.'],
 ['ברכת ישראל · המאגר הצפוני',162,75,PI-.2,-.12,'מאגר המים העצום שנבנה בצמוד לחומה הצפונית של הר הבית כדי לאגור מי נגר ולספק מים שוטפים לעבודת המקדש ולרבבות עולי הרגל.'],
 ['בית זיתא · העיר החדשה',245,-165,PI/2,.05,'״בזיתא״ (יוסף בן מתתיהו, מלחמת היהודים ה׳ 149) — הרובע הצפוני החדש שצמח במהירות מחוץ לחומה השנייה והוקף בחומה השלישית של אגריפס הראשון סמוך לשנת 66.'],
 ['החומה הרחבה · מערב העיר העליונה',-245,-610,.25,.04,'מפלס המגורים המערבי של העיר העליונה, סמוך לתוואי החומה הרחבה שבנה חזקיהו המלך בימי הבית הראשון (ישעיהו כ״ב י׳; נחמיה ג׳ ח׳) ומעליו בתי האמידים של שנת 66.'],
 ['מעיין הגיחון · ראש נקבת חזקיהו',-690,95,PI-.3,-.10,'מקור המים החי של ירושלים הקדומה במורד המזרחי של עיר דוד. כאן נמשח שלמה למלך (מלכים א׳ א׳ ל״ג), ומכאן הטה חזקיהו את המים בנקבה חצובה אל בריכת השילוח (דברי הימים ב׳ ל״ב ל׳).'],
 ['חקל דמא ומערות הקבורה בדרום',-925,-295,PI/2-.2,.06,'מדרונות הסלע שבמפגש גיא בן הינום ונחל קדרון, שבהם נחצבו מערות קבורה משפחתיות מפוארות מימי הבית השני עם כוכים וגלוסקמאות אבן מעוטרות.' ],
 ['גת שמנים · בית הבד למרגלות ההר',-15,435,PI,.14,'מטע הזיתים ובית הבד (״גת שמנים״) שבשיפולי הר הזיתים, מעבר לגשר נחל קדרון. כאן הפיקו שמן זית טהור לשימוש העיר והמקדש.'],
 ['עין רוגל · מפגש הנחלים',-915,165,-PI/2+.3,.04,'המעיין המקראי הקדום במפגש נחל קדרון וגיא בן הינום מדרום לעיר דוד, ששימש נקודת גבול בין יהודה לבנימין (יהושע ט״ו ז׳) ומקום כינוס בימי דוד ושלמה (שמואל ב׳ י״ז; מלכים א׳ א׳).'],
 ['דרך יריחו · מעלה אדומים הקדום',-85,1515,-1.4,-.04,'הנתיב ההיסטורי שירד מרכס הר הזיתים דרך בית עניה ומדבר יהודה אל יריחו ובקעת הירדן — הדרך הראשית שבה עלו שיירות עולי הרגל מן הגליל ומעבר הירדן בשלוש הרגלים.'],
 ['הקסיסטוס · רחבת העמודים',-140,-315,PI/2,.05,'רחבה מרוצפת מוקפת סטווים בעיר העליונה, מול הגשר להר הבית. מכאן נאם אגריפס השני אל העם בקיץ 66 והפציר בו שלא למרוד ברומא (מלחמה ב׳ 344). המיקום משוער.'],
 ['הארכיון ובית המועצה',-121,-288,PI/2,.05,'כאן נשמרו שטרי החוב של העיר. באב 66 הציתו אותו המורדים כדי למחוק את החובות ולמשוך את העניים למרד (מלחמה ב׳ 427). המיקום משוער.'],
 ['ארמון החשמונאים · בית אגריפס וברניקי',-81,-476,PI/2,.06,'הארמון הישן של בית חשמונאי, שבו גרו אגריפס השני ואחותו ברניקי. מחדר האוכל הגבוה צפו אל חצרות המקדש. נשרף באב 66 (מלחמה ב׳ 426). המיקום משוער.'],
 ['בית הכנסת של תאודוטוס',-693,-76,PI/2,.05,'״תאודוטוס בן ויטנוס, כוהן וראש בית כנסת... בנה את בית הכנסת לקריאת התורה וללימוד המצוות, ואת האכסניה והחדרים ומתקני המים לנצרכים מן הגולה״. הכתובת נמצאה בעיר דוד; הבניין עצמו לא נמצא.'],
 ['השוק העליון',-407,-482,PI/2,.05,'שוק העיר העליונה. באייר 66 שלח לכאן פלורוס את חייליו, והם טבחו באנשי השוק (מלחמה ב׳ 305). המיקום משוער.'],
 ['שוק העצים · בית זיתא',200,-190,PI/2,.05,'שוק העצים בעיר החדשה. קסטיוס גאלוס הצית אותו כשנכנס לבית זיתא בתשרי 66 (מלחמה ב׳ 530). המיקום משוער.'],
 ['שוק הצמר',255,-296,PI/2,.05,'שוק הצמר של העיר החדשה, בין החומה השנייה לשלישית (מלחמה ה׳ 331). המיקום משוער.'],
];
let current=0,notice;
function toast(s){$('toast').innerText=s;$('toast').style.opacity=1;clearTimeout(notice);notice=setTimeout(()=>$('toast').style.opacity=0,1800)}
function locationAt(x,z){
 if(hypot(x+140,z+315)<20)return 52;if(hypot(x+106,z+288)<13)return 53;if(hypot(x+81,z+476)<20)return 54;if(hypot(x+693,z+76)<14)return 55;if(hypot(x+407,z+482)<15)return 56;if(hypot(x-200,z+190)<15)return 57;if(hypot(x-255,z+296)<13)return 58;
 if(hypot(x+85,z-1515)<85)return 51;
 if(hypot(x-105,z-1380)<95)return 41;
 if(hypot(x+915,z-165)<75)return 50;
 if(hypot(x+15,z-435)<58)return 49;
 if(hypot(x+925,z+295)<55)return 48;
 if(hypot(x+690,z-95)<56)return 47;
 if(hypot(x+245,z+610)<68)return 46;
 if(hypot(x-245,z+165)<62)return 45;
 if(hypot(x-162,z-75)<48)return 44;
 if(hypot(x+118,z-32)<24&&onMount(x,z))return 43;
 if(hypot(x+440,z+235)<55)return 42;
 if(hypot(x-55,z-910)<75)return 40;
 if(z>895)return z<1146?29:z<1395?30:31;
 if(hypot(x+190,z-335)<62)return 39;
 if(hypot(x+885,z+410)<88)return 38;
 if(hypot(x+120,z+830)<52)return 37;
 if(hypot(x+115,z+515)<38)return 36;
 if(hypot(x+55,z-58)<18&&onMount(x,z))return 35;
 if(hypot(x+45,z-122)<14)return 34;
 if(hypot(x+292,z+158)<32)return 33;
 if(hypot(x+745,z+42)<68)return 32;
 if(roofLevel(x,z)!=null)return 28;
 if(banquetArea(x,z))return 24;
 if(abs(x+55)<7.45&&z>=-300&&z< -155)return 23;
 if(abs(x+55)<16&&z>=-392&&z< -300)return 22;
 if(x>249&&z< -272&&z> -322)return 27;
 if(abs(x+691)<2&&z< -169&&z>=-194)return 26;
 if(abs(x+675)<4&&abs(z-pilgrimZ(x))<5.4)return 25;
 if(x>229&&x<266&&z>102&&z<125)return 20;
 if(x>268&&x<324&&z>34&&z<102)return 19;
 if(x>214&&x<325&&z>30&&z<130)return 18;
 if(abs(x+506.85)<4.9&&z>-165.3&&z< -151.9)return 21;
 if(x> -40&&x< -30&&z< -476.4&&z> -481.7)return 17;
 if(x> -50&&x< -24&&abs(z+472)<10.4)return 15;
 if(x> -870&&x< -849&&z> -160.3&&z< -138)return 16;
 if(abs(x)<5&&z<-.1&&z>-26)return 10;
 if(z>(x>=-270?160:125))return z>682?14:z>412?13:z>235?12:11;
 if(onMount(x,z)){
   if(abs(x)<29.7&&z<93.5&&z> -49)return z<35.24?1:0;
   if(x>125&&z< -57)return 9;
   if(x< -184&&p.y< -1.8)return 4;
   return x< -235?3:2
 }
 if(x< -867)return 6;
 if(x< -321&&z>54)return 11;
 if(x< -320&&z> -300)return 5;
 if(x< -269&&z> -156)return 4;
 if(z< -814&&x<45&&x> -385)return 8;
 if(z< -155)return 7;
 return 11
}
function updatePlace(){
 if(p.x>325||p.x< -937||p.z>1550||p.z< -980){
  let best='ארץ יהודה',bd=3000;
  for(const [n,la,lo] of allLandPlaces()){const [gx,gz]=landGame(la,lo),d=hypot(gx-p.x,gz-p.z);if(d<bd){bd=d;best=(d<900?'':'בדרך ל')+n}}
  if(__src($('here'))!==best)$('here').textContent=best;current=-1;return
 }
 let i=locationAt(p.x,p.z);if(i!==current){if(i===10)toast('סיור בהיכל · הכניסה הותרה לכוהנים');current=i;$('here').textContent=sites[i][0]}
}
function visit(i){
 if(typeof triggerTravelFade==='function'&&$('load')?.hidden&&!aaaState.titleOrbit)triggerTravelFade(sites[i]?.[0]||'');
 endThread();cancelRelay();stopScan();sealTarget="";
 stopTour();
 let [name,x,z,a,b]=sites[i];
 resetMotion();dismount(false);running=false;$('run').classList.remove('on');p.pace=0;endChat();
 yaw=a;pitch=b;p.x=x;p.z=z;p.y=height(x,z);p.heading=a;p.phase=0;p.gait=0;distance=4.45;
 if(i===10){setAccess(true);toast('סיור חופשי בדגם · ההיכל')}
 if(i===14)distance=5.7;
 if(i===22){if(first)changeView(false);distance=4.23}
 if(i===15||i===16||i===17||i>=18&&i<29&&i!==22)changeView(true);
 if(restingHorse&&hypot(p.x-restingHorse.x,p.z-restingHorse.z)<2)restingHorse=null;
 freeSpot();faceOpen();{const x0=p.x,z0=p.z;for(const ms of [1500,4000,9000,15000])setTimeout(()=>{if(p.x===x0&&p.z===z0&&!p.riding){freeSpot();faceOpen()}},ms)}
 if(panel.open)panel.close();updatePlace();paintHUD()
}
// Turn to the most open view when a place's set view would start facing a wall: keep the authored heading if
// at least 4 m ahead are clear and the camera behind has room; otherwise pick the clearest heading nearest to it.
function clearRun(yw,max){const dx=sin(yw),dz=-cos(yw);let d=0;for(;d<max;d+=.5)if(!valid(p.x+dx*d,p.z+dz*d,p.y))break;return d}
// A place's set point can sit inside a wall that streams in later: step out to the nearest free ground nearby.
function freeSpot(){
 const open=(x,z,y)=>{let o=0;for(let k=0;k<8;k++){const a=k*PI/4,dx=sin(a),dz=-cos(a);let d=0;for(;d<8;d+=1)if(!valid(x+dx*d,z+dz*d,y))break;o+=d}return o};
 const y0=p.y;let best=null,bs=valid(p.x,p.z,p.y)?open(p.x,p.z,p.y):-1;
 if(bs>=40)return;
 for(let r=1;r<=40;r+=1.5)for(let k=0;k<16;k++){const a=k*PI/8,x=p.x+sin(a)*r,z=p.z-cos(a)*r,y=height(x,z);
  if(abs(y-y0)>6||!valid(x,z,y))continue;const sc=open(x,z,y)-r*.35;if(sc>bs){bs=sc;best=[x,z,y]}}
 if(best){p.x=best[0];p.z=best[1];p.y=best[2]}
}
function faceOpen(){
 if(clearRun(yaw,4)>=4&&clearRun(yaw+PI,2.5)>=2.5)return;
 let best=yaw,score=-1;
 for(let k=0;k<32;k++){const yw=yaw+k*PI/16,f=clearRun(yw,24),bk=clearRun(yw+PI,3),turn=abs(((k*PI/16+PI)%(2*PI))-PI);
  const sc=f+(bk>=3?6:bk*2)-turn*1.5;if(sc>score){score=sc;best=yw}}
 yaw=p.heading=best
}
function mapGround(ctx){
 ctx.fillStyle='#d8c194';ctx.fillRect(-1200,-720,3000,2080);
 { // painted hillshade of the whole sheet, light from the north-west as on old survey maps; one pixel per 12 m, smoothed up
  const H=(x,z)=>{try{return z<125?cityHeight(x,z):hillFormula(x,z)}catch(e){return 0}};
  const c=document.createElement('canvas');c.width=250;c.height=174;const g=c.getContext('2d'),d=g.createImageData(250,174);
  for(let j=0;j<174;j++)for(let i=0;i<250;i++){
   const x=-(-720+j*12),z=-1200+i*12,h=H(x,z),sl=((H(x,z+6)-h)-(H(x+6,z)-h))/6*0.7,o=(j*250+i)*4;
   if(!isFinite(sl))continue;
   if(sl>0){d.data[o]=255;d.data[o+1]=241;d.data[o+2]=206;d.data[o+3]=min(.42,sl*.9)*255}else{d.data[o]=92;d.data[o+1]=62;d.data[o+2]=30;d.data[o+3]=min(.38,-sl*.8)*255}
  }
  g.putImageData(d,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,-1200,-720,3000,2088)
 }
 drawElevations(ctx);
 ctx.fillStyle='#efdcaf';ctx.beginPath();for(let [u,v] of [[-983,-327],[160,-327],[125,939],[-320,939],[-320,540],[-983,540]])ctx.lineTo(u,v);ctx.fill();
 ctx.fillStyle='#fae7be';ctx.fillRect(-155,-214,280,484);
 ctx.lineWidth=12;ctx.strokeStyle='#76613988';ctx.beginPath();ctx.moveTo(333,-327);ctx.lineTo(333,939);ctx.stroke();
 for(let [width,c] of [[12,'#94663f'],[7,'#fff0bf']]){
  ctx.lineWidth=width;ctx.strokeStyle=c;ctx.beginPath();
  for(let j=125;j<=1550;j+=2)ctx.lineTo(j,-roadEast(j));ctx.stroke()
 }
 for(let z=440;z<1535;z+=13){
   let x=roadEast(z)+(21+19*cos(.7*z))*(z%2?1:-1);
   ctx.fillStyle='#76824783';ctx.beginPath();ctx.arc(z,-x,7,0,TAU);ctx.fill()
 }
 // Buildings drawn like an illustrated survey: a soft cast shadow, a warm wash per roof, an ink outline.
 for(let [x,z,w,d,type]of mapped){ctx.fillStyle='rgba(60,38,16,.22)';ctx.fillRect(z-d*.5+2.2,-x-w*.5+2.2,d,w)}
 for(let [x,z,w,d,type]of mapped){
  const k=(abs(sin(x*12.9898+z*78.233))*43758.5)%1;
  ctx.fillStyle=type==='house'?['#cfae82','#c49f73','#d6b98f','#bf9a6c'][(k*4)|0]:{tower:'#8a6440',keep:'#b08353',wall:'#94704a',pool:'#5d8e8a',court:'#e6cfa2',altar:'#b88a52'}[type];
  ctx.fillRect(z-d*.5,-x-w*.5,d,w);
  if(type==='court'){ctx.fillStyle='#f2e0b8';ctx.fillRect(z-d*.5+3,-x-w*.5+3,d-6,w-6)}
  if(type==='pool'){ctx.fillStyle='rgba(220,240,232,.35)';ctx.fillRect(z-d*.5+1.5,-x-w*.5+1.5,d-3,2)}
  ctx.lineWidth=type==='house'?.8:1.6;ctx.strokeStyle=type==='house'?'#5a3b1d70':'#4a2e14b0';ctx.strokeRect(z-d*.5,-x-w*.5,d,w)
 }
 ctx.fillStyle='#a77138';ctx.beginPath();ctx.lineWidth=8.1;ctx.strokeStyle='#a77138';for(let x=-876;x<=-270;x+=2)ctx.lineTo(pilgrimZ(x),-x);ctx.stroke();ctx.fillRect(-40,-17,43,34);
 ctx.fillStyle='#edc18a';ctx.fillRect(-30,-6,30,12)
}
let atlas,mapArea='all';
const mapDensity=safeView?.34:portable?.5:1;
const mapAreas={all:[300,310,2700],town:[-396,313,1970],mount:[82,49,700],east:[952,140,1530]};
for(const name of Object.keys(mapAreas)){
 $('area-'+name).onclick=()=>{mapArea=name;paintMap()}
}
// The whole land of Judea and Samaria, over a real hillshade (Copernicus DEM).
var landRose=new Image();landRose.src='ui/rosette.webp';
const landRelief=new Image();landRelief.src='relief.jpg';landRelief.onload=()=>{if(mapArea==='land'&&!$('chart').hidden)paintMap()};
$('area-land').onclick=()=>{mapArea='land';paintMap()};
const landPlaces=[
 ['ירושלים',31.778,35.235,3],['בית לחם',31.704,35.207,2],['הרודיון',31.666,35.241,2],['חברון',31.524,35.11,2],
 ['יריחו',31.857,35.444,2],['קומראן',31.741,35.459,1],['עין גדי',31.461,35.392,1],['מצדה',31.316,35.354,2],
 ['אמאוס',31.839,34.989,1],['לוד',31.951,34.889,1],['יפו',32.054,34.752,2],['קיסריה',32.5,34.892,2],
 ['סבסטיה · שומרון',32.276,35.197,2],['שכם',32.213,35.282,2],['בית אל',31.927,35.238,1],['גבעון',31.847,35.185,1],
 ['בית חורון',31.885,35.124,1],['גופנה',31.958,35.213,1],['מודיעין',31.931,34.987,1],['בית שמש',31.751,34.976,1],
 ['לכיש',31.565,34.849,1],['אנטיפטריס',32.105,34.93,1]];
const landRoads=[['ירושלים','בית חורון','גבעון','לוד','יפו'],['ירושלים','יריחו'],['ירושלים','בית לחם','חברון'],
 ['ירושלים','גבעון','בית אל','גופנה','שכם','סבסטיה · שומרון'],['לוד','אנטיפטריס','קיסריה'],['יריחו','קומראן','עין גדי','מצדה'],['ירושלים','אמאוס','לוד']];
// Every 66 CE site from land/sites.json that is not already one of the named places above.
let landExtraCache=null;
function landExtras(){
 const L=window.__landSites;if(!L)return [];if(landExtraCache)return landExtraCache;
 return landExtraCache=landVillages().filter(s=>!s.hamlet||s.named).filter(s=>s.id!=='temple'&&!landPlaces.some(([,la,lo])=>hypot((la-s.lat)*111,(lo-s.lon)*94.4)<2.5)).map(s=>[s.he,s.lat,s.lon,0,s]);
}
const allLandPlaces=()=>landPlaces.concat(landExtras());
function landNote(name){const s=landVillages().filter(s=>!s.hamlet||s.named).find(s=>s.he===name||s.he.startsWith(name)||name.startsWith(s.he));if(!s)return '';const h=siteHolder(s.id);return (h?h.people_he+' ('+calShort()+')':s.people_he)+' · '+s.note66}
// Places with real terrain loaded around them can be reached by tapping them on the land map.
const landGame=(la,lo)=>[6+(la-31.7781)*111000,25+(lo-35.2354)*94370];
function landReachable(la,lo){
 const m=window.__regions&&window.__regions.meta;if(!m)return false;
 const x=(lo-35.2354)*94370,z=-(la-31.7781)*111000,T=m.tile.size_m;
 return x>=m.ix[0]*T+T&&x<=(m.ix[1]+1)*T-T&&z>=m.iz[0]*T+T&&z<=(m.iz[1]+1)*T-T;
}
let landHits=[],landTrip=0;
// Fog of war on the land map: 1 km cells the player has walked through, kept between visits.
const landSeen=new Set((()=>{try{return JSON.parse(localStorage.getItem('house.explored')||'[]')}catch{return []}})());
let exploredSave=0;
function markExplored(){
 const k=round(p.x/1000)+'_'+round(p.z/1000);
 if(!landSeen.has(k)){landSeen.add(k);clearTimeout(exploredSave);exploredSave=setTimeout(()=>{try{localStorage.setItem('house.explored',JSON.stringify([...landSeen]))}catch{}},2000)}
}
setInterval(()=>{if(typeof p!=='undefined')markExplored()},2000);
function travelLand(name,la,lo){
 if(name==='ירושלים'){visit(2);return}
 const [gx,gz]=landGame(la,lo),trip=++landTrip;
 if(typeof triggerTravelFade==='function')triggerTravelFade(name);
 stopTour();resetMotion();dismount(false);endChat();running=false;p.pace=0;
 p.x=gx;p.z=gz;p.y=height(gx,gz)+40;p.gait=0;if(first)changeView(false);distance=4.45;pitch=-.05;
 if(panel.open)panel.close();
 const t0=performance.now();
 (function settle(){
  if(trip!==landTrip)return;
  const h=window.__regions&&window.__regions.heightAt(p.x,p.z);
  if(h!=null){p.y=height(p.x,p.z);updatePlace();paintHUD();toast(name+(landNote(name)?' · '+landNote(name):''));
   // the site streams in after arrival: step clear of any wall it puts here and face the open view
   let x0=p.x,z0=p.z;for(const ms of [0,3000,8000,15000,25000,40000])setTimeout(()=>{if(trip===landTrip&&p.x===x0&&p.z===z0&&!p.riding){freeSpot();faceOpen();x0=p.x;z0=p.z}},ms);return}
  if(performance.now()-t0<120000)setTimeout(settle,150);
 })();
}
$('cityMap').addEventListener('click',e=>{
 if(mapArea!=='land')return;
 const c=e.currentTarget,r=c.getBoundingClientRect();
 const x=(e.clientX-r.left)*c.width/r.width/(portable?.5:1),y=(e.clientY-r.top)*c.height/r.height/(portable?.5:1);
 let best=null,bd=70;
 for(const h of landHits){const d=hypot(h[1]-x,h[2]-y);if(d<bd){bd=d;best=h}}
 if(best){if(window.jShowCard)jShowCard(best[0],best[3],best[4]);else travelLand(best[0],best[3],best[4])}
});
function paintLand(ctx){
 const W=2030,H=1375;
 const g=ctx.createRadialGradient(W/2,H/2,200,W/2,H/2,1300);g.addColorStop(0,'#f3e4c2');g.addColorStop(1,'#b99a66');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // Fit the relief: show from the coast to beyond the Jordan.
 // Crop to Judea and Samaria: 31.25-32.45 N, 34.70-35.62 E.
 const N=32.45,S=31.25,Wl=34.7,E=35.62,sx=(Wl-34.6)/1.05*1303,sw=(E-Wl)/1.05*1303,sy=(32.6-N)/1.4*2048,sh=(N-S)/1.4*2048;
 const ih=H-60,iw=sw*ih/sh,ix=(W-iw)/2,iy=30;
 ctx.save();ctx.shadowColor='#2a1d0c88';ctx.shadowBlur=40;ctx.fillStyle='#000';ctx.fillRect(ix,iy,iw,ih);ctx.restore();
 if(landRelief.complete&&landRelief.naturalWidth){ctx.drawImage(landRelief,sx,sy,sw,sh,ix,iy,iw,ih);
  // tint the satellite-like relief into an inked, sepia sheet
  ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='#ecd5a4';ctx.fillRect(ix,iy,iw,ih);
  ctx.globalCompositeOperation='soft-light';ctx.fillStyle='rgba(255,236,190,.55)';ctx.fillRect(ix,iy,iw,ih);
  ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(120,96,60,.35)';ctx.fillRect(ix,iy,iw,ih);ctx.restore()}
 
 { // fog: darkness everywhere except around walked cells and Jerusalem
  const fog=document.createElement('canvas');fog.width=iw;fog.height=ih;const f=fog.getContext('2d');
  f.fillStyle='rgba(58,42,22,.62)';f.fillRect(0,0,iw,ih);f.globalCompositeOperation='destination-out';
  const R=iw/((E-Wl)*94.4)*4.5,hole=(lat,lon)=>{const x=(lon-Wl)/(E-Wl)*iw,y=(N-lat)/(N-S)*ih,gr=f.createRadialGradient(x,y,R*.3,x,y,R);gr.addColorStop(0,'#000');gr.addColorStop(1,'#0000');f.fillStyle=gr;f.fillRect(x-R,y-R,2*R,2*R)};
  hole(31.778,35.235);for(const k of landSeen){const [a,b]=k.split('_').map(Number);hole(31.7781+(a*1000-6)/111000,35.2354+(b*1000-25)/94370)}
  ctx.drawImage(fog,ix,iy);
 }
 ctx.strokeStyle='#5b4220';ctx.lineWidth=6;ctx.strokeRect(ix,iy,iw,ih);ctx.strokeStyle='#e8cf98';ctx.lineWidth=2;ctx.strokeRect(ix-10,iy-10,iw+20,ih+20);
 const P=(lat,lon)=>[ix+(lon-Wl)/(E-Wl)*iw,iy+(N-lat)/(N-S)*ih];
 const at={};for(const [n,la,lo] of landPlaces)at[n]=P(la,lo);
 ctx.setLineDash([14,10]);ctx.lineWidth=4;ctx.strokeStyle='#6e2f12cc';ctx.lineCap='round';
 for(const r of landRoads){ctx.beginPath();for(const n of r)ctx.lineTo(...at[n]);ctx.stroke()}
 ctx.setLineDash([]);
 ctx.font='italic 600 34px Georgia,serif';ctx.fillStyle='#24506a';ctx.textAlign='center';
 {const [sx2,sy2]=P(31.86,34.717);ctx.save();ctx.translate(sx2,sy2);ctx.rotate(-PI/2);ctx.font='italic 700 30px Frank,Georgia,serif';ctx.fillText('הַיָּם הַגָּדוֹל',0,0);ctx.restore()}ctx.fillStyle='#e9f4f7';ctx.fillText('ים המלח',...P(31.62,35.5));
 ctx.direction='rtl';landHits=[];
 const seen=(la,lo)=>[...landSeen].some(k=>{const [a,b]=k.split('_').map(Number);return hypot((31.7781+(a*1000-6)/111000-la)*111,(35.2354+(b*1000-25)/94370-lo)*94.4)<5})||hypot((la-31.778)*111,(lo-35.235)*94.4)<5;
 // Labels in ink with a thin paper halo, placed beside their mark on whichever side is free.
 const used=[];
 const label=(n,x,y,r,font)=>{
  ctx.font=font;const w=ctx.measureText(n).width,h=parseInt(font.match(/(\d+)px/)[1]);
  for(const [dx,dy] of [[-r-10-w/2,h*.35],[r+10+w/2,h*.35],[0,-r-8],[0,r+h]]){
   const bx=[x+dx-w/2-3,y+dy-h,x+dx+w/2+3,y+dy+4];
   if(used.some(b=>bx[0]<b[2]&&bx[2]>b[0]&&bx[1]<b[3]&&bx[3]>b[1]))continue;
   used.push(bx);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=h/6;ctx.strokeStyle='rgba(243,229,193,.82)';
   ctx.strokeText(n,x+dx,y+dy);ctx.fillStyle='#2a1a08';ctx.fillText(n,x+dx,y+dy);return true}
  return false};
 for(const [n,la,lo,rank] of landPlaces){
   const [x,y]=at[n],r=rank===3?13:rank===2?8:6;
   const go=n==='ירושלים'||landReachable(la,lo);
   if(go){landHits.push([n,x,y,la,lo]);ctx.beginPath();ctx.arc(x,y,r+6,0,TAU);ctx.lineWidth=2.5;ctx.strokeStyle='#b08a3e';ctx.stroke()}
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=rank===3?'#8E2F2A':'#3a2610';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#f3e5c1';ctx.stroke();
   label(n,x,y,r,(rank===3?'900 60px ':rank===2?'800 40px ':'700 32px ')+'Frank,Georgia,serif');
 }
 for(const [n,la,lo,rank] of landExtras()){ // smaller 66 CE sites; unexplored ones are a dashed question mark
   const [x,y]=P(la,lo),go=landReachable(la,lo);
   if(go)landHits.push([n,x,y,la,lo]);
   if(!seen(la,lo)){ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.lineWidth=1.6;ctx.strokeStyle='#3a2610aa';ctx.stroke();ctx.setLineDash([]);
    ctx.font='900 13px Frank,Georgia';ctx.fillStyle='#3a2610';ctx.textAlign='center';ctx.fillText('?',x,y+5);continue}
   ctx.beginPath();ctx.arc(x,y,4.5,0,TAU);ctx.fillStyle='#3a2610';ctx.fill();
   label(n,x,y,4.5,'600 27px Frank,Georgia,serif');
 }
 ctx.direction='ltr';ctx.textAlign='center';
 // Player: the game's Temple (6,25) sits at 31.7781 N 35.2354 E.
 const [px,py]=P(31.7781+(p.x-6)/111000,35.2354+(p.z-25)/94370);
 const t=performance.now()/600;ctx.beginPath();ctx.arc(px,py,22,0,TAU);ctx.fillStyle='#264B73';ctx.fill();ctx.strokeStyle='#fff3d6';ctx.lineWidth=5;ctx.stroke();ctx.beginPath();ctx.arc(px,py,30+6*sin(t),0,TAU);ctx.strokeStyle='rgba(142,47,42,.6)';ctx.lineWidth=3;ctx.stroke();
 // Scale bar (20 km) and north arrow.
 const km=iw/((E-Wl)*94.4);ctx.fillStyle='#2a1a08';ctx.fillRect(ix+iw+40,H-90,20*km,10);ctx.font='800 34px Frank,Georgia';ctx.textAlign='center';ctx.fillText('20 ק״מ',ix+iw+40+10*km,H-105);
 if(landRose.complete&&landRose.naturalWidth)ctx.drawImage(landRose,ix+iw+40,40,150,150);
 ctx.font='900 34px Frank,Georgia';ctx.textAlign='center';ctx.fillText('צפון',ix+iw+115,230);
 ctx.font='900 52px Frank,Georgia,serif';ctx.fillStyle='#2a1a08';ctx.textAlign='right';ctx.direction='rtl';
 ctx.fillText('ארץ יהודה',ix-40,90);ctx.font='600 30px David,Georgia,serif';ctx.fillStyle='#4a3418';ctx.fillText('יהודה ושומרון · שנת 66 לספירה',ix-40,150);ctx.fillText('תבליט אמיתי: Copernicus DEM',ix-40,190);
 if(landHits.length>1){ctx.font='700 30px Frank,Georgia,serif';ctx.fillStyle='#7a5512';ctx.fillText('טבעת זהב: לחצו לפרטים ולרכיבה',ix-40,260);ctx.fillStyle='#4a3418';ctx.fillText('? = מקום שעוד לא ביקרתם',ix-40,300)}
 { // legend
  const lx=ix-60,ly=H-330;ctx.font='800 32px Frank,Georgia';ctx.fillStyle='#2a1a08';ctx.fillText('מקרא',lx,ly);ctx.font='600 26px David,Georgia';
  const row=(y,t,draw)=>{draw(lx-14,y-9);ctx.fillStyle='#3a2610';ctx.fillText(t,lx-40,y)};
  row(ly+50,'עיר הבירה',(x,y)=>{ctx.beginPath();ctx.arc(x,y,11,0,TAU);ctx.fillStyle='#8E2F2A';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#f3e5c1';ctx.stroke()});
  row(ly+95,'עיר או מבצר',(x,y)=>{ctx.beginPath();ctx.arc(x,y,8,0,TAU);ctx.fillStyle='#3a2610';ctx.fill()});
  row(ly+140,'אפשר לרכוב לשם',(x,y)=>{ctx.beginPath();ctx.arc(x,y,11,0,TAU);ctx.lineWidth=2.5;ctx.strokeStyle='#b08a3e';ctx.stroke()});
  row(ly+185,'דרך ראשית',(x,y)=>{ctx.setLineDash([10,7]);ctx.lineWidth=4;ctx.strokeStyle='#6e2f12cc';ctx.beginPath();ctx.moveTo(x-18,y);ctx.lineTo(x+14,y);ctx.stroke();ctx.setLineDash([])});
  row(ly+230,'עוד לא נחקר',(x,y)=>{ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.lineWidth=1.6;ctx.strokeStyle='#3a2610';ctx.stroke();ctx.setLineDash([])});
 }
 ctx.direction='ltr';
}
function charts(){
 atlas=document.createElement('canvas');atlas.width=3000*mapDensity;atlas.height=2080*mapDensity;let g=atlas.getContext('2d');
 g.scale(mapDensity,mapDensity);g.translate(1200,720);mapGround(g);
 if(typeof createImageBitmap==='function'){
   const srcAtlas=atlas;
   createImageBitmap(srcAtlas).then(bmp=>{atlas=bmp;srcAtlas.width=1;srcAtlas.height=1}).catch(()=>{});
 }
 sites.forEach(([name,x,z],i)=>{
  let b=document.createElement('button');b.setAttribute('aria-label','מעבר אל '+name);b.innerHTML='<b></b>'+name;
  if(i===10)b.append(' · סיור חופשי');b.onclick=()=>visit(i);$('places').appendChild(b);
  let pin=document.createElement('button');pin.setAttribute('aria-label','סמן '+name);pin.dataset.name=name;pin.title=name;pin.innerHTML='<i></i><span>'+name+'</span>';

  pin.onclick=()=>visit(i);$('pins').appendChild(pin)
 })
}
function pointer(ctx,x,y,scale){
 ctx.save();ctx.translate(x,y);ctx.rotate(yaw-PI/2);ctx.scale(scale,scale);ctx.strokeStyle='#fff4c9';ctx.lineWidth=2.7;ctx.fillStyle='#0b5968';
 ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,13);ctx.lineTo(0,7);ctx.lineTo(-13,13);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
// Old-paper finish: fibre grain multiplied over the sheet and a darkened, foxed edge.
let paperGrain=null;
function paperFinish(ctx){
 if(!paperGrain){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);
  let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<d.data.length;i+=4){const v=232+r()*23;d.data[i]=v;d.data[i+1]=v-6;d.data[i+2]=v-18;d.data[i+3]=255}
  g.putImageData(d,0,0);g.strokeStyle='rgba(120,90,50,.08)';for(let i=0;i<70;i++){g.beginPath();const x=r()*256,y=r()*256;g.moveTo(x,y);g.lineTo(x+r()*30-15,y+r()*8-4);g.stroke()}
  paperGrain=ctx.createPattern(c,'repeat')
 }
 ctx.save();ctx.setTransform(portable?.5:1,0,0,portable?.5:1,0,0);
 ctx.globalCompositeOperation='multiply';ctx.fillStyle=paperGrain;ctx.fillRect(0,0,2030,1375);
 const v=ctx.createRadialGradient(1015,688,500,1015,688,1250);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(1,'rgba(120,80,35,.55)');
 ctx.fillStyle=v;ctx.fillRect(0,0,2030,1375);ctx.restore()
}
function paintMap(){
 paintSection();
 for(let id of ['pins','places'])Array.from($(id).children).forEach((el,i)=>el.classList.toggle('current',i===current));
 const mapCanvas=$('cityMap');
 const mw=portable?1015:2030,mh=portable?688:1375;
 if(mapCanvas.width!==mw||mapCanvas.height!==mh){mapCanvas.width=mw;mapCanvas.height=mh}
 let ctx=mapCanvas.getContext('2d');
 ctx.setTransform(portable?.5:1,0,0,portable?.5:1,0,0);
 $('area-land').setAttribute('aria-pressed',String(mapArea==='land'));
 if(mapArea==='land'){
  for(const name of Object.keys(mapAreas))$('area-'+name).setAttribute('aria-pressed','false');
  for(const el of $('pins').children)el.hidden=true;for(const el of $('places').children)el.hidden=false;
  paintLand(ctx);paperFinish(ctx);return
 }
 let [cx,cy,w]=mapAreas[mapArea],h=w*1375/2030,scale=2030/w;
 let left=cx-w/2,top=cy-h/2,x0=-left*scale,y0=-top*scale;
 for(const name of Object.keys(mapAreas))$('area-'+name).setAttribute('aria-pressed',String(name===mapArea));
 ctx.drawImage(atlas,(1200+left)*mapDensity,(720+top)*mapDensity,w*mapDensity,h*mapDensity,0,0,2030,1375);
 drawRoute(ctx,x0,y0,scale);storyMarker(ctx,x0,y0,scale);
 const pins=$('pins').children,places=$('places').children,marked=[];
 const size=max(224,$('mapFrame').clientWidth||350);
 // Give the current place and guide destinations priority in dense quarters.
 const order=[...new Set([current,1,32,33,35,37,39,41,45,47,49,50,51,11,14,22,31,29,30,6,8,18,12,13, ...sites.keys()])].filter(i=>sites[i]);
 for(let i of order){
   const [,x,z]=sites[i],U=(z-left)/w,V=(-x-top)/h;
   const out=U<0||U>1||V<0||V>1;
   const pin=pins[i];places[i].hidden=out;
   // label box in frame pixels: a dot with the name centred under it; skip any that would overlap
   const px=U*size,py=V*size*1375/2030,lw=sites[i][0].length*6.6+14,box=[px-lw/2,py-6,px+lw/2,py+24];
   pin.hidden=out||U<.03||U>.97||V<.04||V>.95||marked.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]);
   if(!pin.hidden){
     pin.style.left=U*100+'%';pin.style.top=V*100+'%';marked.push(box)
   }
 }
 const m=w<900?80:200;
 ctx.fillStyle='#342816';ctx.fillRect(67,1296,m*scale,10);ctx.font='800 50px Frank,Georgia';ctx.textAlign='center';ctx.fillText(m+' מ׳',67+m*scale/2,1268);
 if(landRose.complete&&landRose.naturalWidth)ctx.drawImage(landRose,1830,40,150,150);ctx.font='900 38px Frank,Georgia';ctx.fillText('צפון',1905,232);
 pointer(ctx,x0+p.z*scale,y0-p.x*scale,3.35);
 paperFinish(ctx)

}
let radarCtx=null,compCtx=null,radarGrad=null,compGrad=null,hudNextRadar=0,hudLastYaw=NaN,hudLastX=NaN,hudLastZ=NaN;
const compDirs=['N','NE','E','SE','S','SW','W','NW'];
function paintHUD(){
 if(!atlas)return;
 const nowMs=performance.now();
 const moved=abs(p.x-hudLastX)>.25||abs(p.z-hudLastZ)>.25||abs(yaw-hudLastYaw)>.015;
 if(nowMs>=hudNextRadar&&(moved||!radarCtx||nowMs-hudNextRadar>250)){
  if(!radarCtx){
   radarCtx=$('radar').getContext('2d');
   radarGrad=radarCtx.createRadialGradient(193,193,95,193,193,198);
   radarGrad.addColorStop(0,'#633b1700');radarGrad.addColorStop(1,'#70442599')
  }
  const ctx=radarCtx;
  ctx.drawImage(atlas,(1200+p.z-96)*mapDensity,(720-p.x-96)*mapDensity,192*mapDensity,192*mapDensity,0,0,386,386);
  ctx.fillStyle=radarGrad;ctx.fillRect(0,0,386,386);
  ctx.textAlign='center';ctx.font='bold 32px Georgia';ctx.fillStyle='#302318';ctx.fillText('N',193,39);
  drawRoute(ctx,193-p.z*386/192,193+p.x*386/192,386/192);storyMarker(ctx,193-p.z*386/192,193+p.x*386/192,386/192);
  pointer(ctx,193,193,1.61);
  hudLastX=p.x;hudLastZ=p.z;hudNextRadar=nowMs+(portable?120:75)
 }
 if(!compCtx||abs(yaw-hudLastYaw)>.0025){
  if(!compCtx){
   compCtx=$('comp').getContext('2d');
   compGrad=compCtx.createLinearGradient(0,0,840,0);
   for(let [t,c] of [[0,'#fff3d200'],[.22,'#fff3d2d9'],[.5,'#fff3d2'],[.78,'#fff3d2d9'],[1,'#fff3d200']])compGrad.addColorStop(t,c)
  }
  const ctx=compCtx;
  ctx.clearRect(0,0,840,124);
  const heading=(yaw*180/PI+270)%360;
  ctx.fillStyle=compGrad;ctx.fillRect(0,66,840,2);ctx.textAlign='center';
  for(let i=floor(heading/5)-14;i<heading/5+15;i++){
   let x=420+(i*5-heading)*6.04;
   ctx.fillRect(x,66,i%9===0?3:2,i%9===0?17:i%3===0?12:6);
   if(i%9===0){ctx.font=i%18===0?'bold 34px Georgia':'23px Georgia';ctx.fillText(compDirs[((i/9)%8+8)%8],x,48)}
  }
  ctx.fillStyle='#ffda8b';ctx.beginPath();ctx.moveTo(420,59);ctx.lineTo(430,69);ctx.lineTo(420,91);ctx.lineTo(410,69);ctx.closePath();ctx.fill();routeCompass(ctx);
  hudLastYaw=yaw
 }
}
function openPanel(tab){
 clockOpen(false);
 clearInput();for(let s of ['options','information','chart','journal','quests'])$(s).hidden=s!==tab;
 $('panelTitle').textContent=tab==='chart'?'מפת ירושלים':tab==='options'?'תפריט':(sites[current]?sites[current][0]:__src($('here')));$('story').textContent=sites[current]?sites[current][5]:'נוף אמיתי של ארץ יהודה לפי מודל גובה לווייני. היישובים כאן עדיין לא שוחזרו.';
 $('comparison').hidden=!(tab==='options'||tab==='information'&&(current===1||current===10));
 (tab==='options'?$('facade'):$('story')).after($('comparison'));
 if(tab==='journal')drawJournal();if(tab==='quests')writeQuest();panel.className=tab;
 if(tab==='information')roomSources(current);
 if(!panel.open)panel.showModal();if(tab==='chart'){mapArea=p.z>850?'east':'all';paintMap()}panel.scrollTop=0
}
function chooseRole(role,show=true){
 persona=role;
 for(let b of document.querySelectorAll('[data-role]'))b.setAttribute('aria-pressed',String(b.dataset.role===role));
 $('identity').textContent=role==='fighter'?'שמעון בר גיורא, יליד גרשה, צעיר חזק ונועז לפי יוסף בן מתתיהו. בסתיו 66 התנפל על מאסף הצבא הרומי במעלה בית חורון. כתונת צמר, גלימה קצרה עם ציציות וחרב בנדן לצד האבנט. צבעי הבגד ומראה הנדן הם פרשנות אמנותית.':'חנוך בן נתן, עולה רגל יהודי. כתונת ומעליה כסות בהירה עם ציציות ופתיל תכלת בארבע הכנפות. הגוון, האריגה והקשרים משוערים.';
 if(show){
  try{localStorage.setItem('house.persona',role)}catch{}
  panel.close();if(first)changeView(false);toast(role==='fighter'?'שמעון בר גיורא · לוחם יהודי':'חנוך · עולה רגל יהודי')
 }
}
function setAccess(value){
 observer=value;
 $('access').setAttribute('aria-pressed',String(value));
 $('access').textContent=value?'סיור חופשי בדגם · חזרה לביקור רגיל':'מגבלות כניסה פעילות · מעבר לסיור חופשי';
}
$('access').onclick=()=>{
 setAccess(!observer);
 if(!observer&&innerBounds(p.x,p.z))visit(1);
 panel.close();toast(observer?'סיור לימודי · פתיחת אזור הכוהנים בדגם':'הביקור מסתיים בעזרת ישראל')
};
for(let b of document.querySelectorAll('[data-role]'))b.onclick=()=>chooseRole(b.dataset.role);
$('pilgrimWalk').onclick=()=>beginTour(0);
$('northWalk').onclick=()=>beginTour(2);
$('alleyWalk').onclick=()=>visit(21);
$('houseWalk').onclick=()=>beginTour(1);
$('stopTour').onclick=stopTour;
$('menu').onclick=()=>openPanel('options');$('place').onclick=$('about').onclick=()=>openPanel('information');
$('openMap').onclick=$('seeMap').onclick=$('mini').onclick=()=>openPanel('chart');
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
function chooseSeason(next){
 weather=next;$('season').value=next;skyStamp=-1;prev='';footfalls.length=particles.length=0
}
$('season').onchange=e=>chooseSeason(e.target.value);
$('festival').onchange=e=>{feast=e.target.checked;prev=''};
$('calMonth').onchange=e=>setDate(+e.target.value,cal.d);
$('calDay').oninput=e=>setDate(cal.m,+e.target.value);
$('quality').onchange=e=>{quality=e.target.value;level=1};
function changeView(yes){
 // Preserve the selected outside view across first-person inspections.
 if(first!==yes)setLens(yes?'first':lastOutside,!panel.open,false)
}
$('cameraSwitch').onclick=cycleCamera;
$('cameraSelect').onchange=e=>{panel.close();userCamera(e.target.value)};
updateCameraControl();
$('run').onclick=()=>{running=!running;$('run').classList.toggle('on',running);toast(p.riding?(running?'דהרה':'רכיבה מתונה'):running?'ריצה':'הליכה')};
function westStart(guide=false){
 visit(22);yaw=p.heading=PI-.034;pitch=.007;distance=4.23;
 if(guide){tour={route:routes[3],at:0};updateTour()}
 paintHUD()
}
// A pilgrim's start: at the Siloam Pool, facing up the stepped street toward the Temple
function siloamStart(){visit(6);yaw=p.heading=PI/2;pitch=.03;distance=4.23;updatePlace();paintHUD();parkHorse()}
// The horse waits saddled beside the player, so it is in view from the first moment (H or the whistle mounts).
function parkHorse(){for(const [dx,dz] of [[0.6,2.7],[0.6,-2.7],[2.8,0],[-2.8,0]]){const x=p.x+dx,z=p.z+dz;if(horseClear(x,z,p.heading)&&valid(x,z,height(x,z))){restingHorse={x,y:height(x,z),z,heading:p.heading,phase:0,gait:0,pace:0,idle:true,bank:0,grade:0};return}}}
function streetStart(guide=false){
 visit(5);if(first)changeView(false);
 const x=-385,z=pilgrimZ(x);
 Object.assign(p,{x,z,y:height(x,z),heading:PI/2});
 yaw=PI/2;pitch=.043;distance=4.23;updatePlace();paintHUD();
 if(guide){
   tour={route:routes[0],at:routes[0].nodes.findIndex(q=>q[0]===-350)};updateTour()
 }
}
$('home').onclick=()=>westStart();
$('westWalk').onclick=()=>westStart(true);
$('fountainWalk').onclick=()=>beginTour(4);
$('roofWalk').onclick=()=>beginTour(5);
$('toTemple').onclick=()=>streetStart(true);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('מסך מלא אינו זמין בדפדפן הזה')}};
if(!document.fullscreenEnabled)$('full').hidden=true;
let pinch=null,drag=null,joy=null,dx=0,dz=0;
function clearInput(){keyboardSide=keyHeld=0;stickBasis=null;followTail=0;keys.clear();pinch=drag=joy=null;dx=dz=0;$('knob').style.transform=''}
addEventListener('blur',clearInput);
addEventListener('keydown',e=>{
 if(!$('load').hidden||stable.open||e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.code;
 if(!panel.open&&k==='KeyT'&&!e.repeat){clockOpen(clockMenu.hidden);return}
 if(!clockMenu.hidden&&k==='Escape'){clockOpen(false);return}
 if(!clockMenu.hidden&&e.target===$('hour'))return;
 if(panel.open){if(k==='KeyM'&&!e.repeat){e.preventDefault();panel.close()}return}
 if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
 if(!e.repeat){
 if(k==='KeyC')toggleLook();
 if(k==='KeyR'){if(p.riding)trailSwitch();else if(tour)guideFoot(!tour.auto)}
 if(k==='KeyG')passageMenu();
 if(k==='KeyH')toggleRide();if(k==='KeyF')interact();if(k==='KeyJ')openPanel('journal');if(k==='KeyB')stories();
 if(k==='KeyM')openPanel('chart');if(k==='KeyV')cycleCamera();if(k==='KeyI')openPanel('information');
 if(k==='Escape'){if(speaking)endChat();else if(window.hudPause)hudPause();else openPanel('options')}
 }
 keys.add(k)
});
addEventListener('keyup',e=>{if(keys.has(e.code))advanceSimulation();keys.delete(e.code)});
function zoom(newDistance){distance=clamp(newDistance,p.riding?2.82:2.12,8)}
canvas.onpointerdown=e=>{
 if(pinch)return;
 canvas.setPointerCapture(e.pointerId);
 let finger={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(!drag){drag=finger;return}
 pinch={...finger,span:max(8,hypot(finger.x-drag.x,finger.y-drag.y)),start:distance}
};
canvas.onpointermove=e=>{
 if(!drag)return;
 if(pinch){
  let a=e.pointerId===pinch.id?pinch:e.pointerId===drag.id?drag:null;
  if(!a)return;a.x=e.clientX;a.y=e.clientY;
  if(!first)zoom(pinch.start*pinch.span/max(8,hypot(pinch.x-drag.x,pinch.y-drag.y)));
  return
 }
 if(drag.id!==e.pointerId)return;
 let speed=Number($('sensitivity').value)*(e.pointerType==='touch'?.006:.0043);
 const dYaw=(drag.x-e.clientX)*speed,dPitch=(e.clientY-drag.y)*speed;
 yaw+=dYaw;pitch=clamp(pitch+dPitch,-1.12,1.14);drag.x=e.clientX;drag.y=e.clientY;
 if(e.pointerType==='touch'){aaaState.velYaw=dYaw*22;aaaState.velPitch=dPitch*22;}
};
canvas.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId){drag=pinch;pinch=null}
 else if(pinch?.id===e.pointerId)pinch=null
};
canvas.onwheel=e=>{e.preventDefault();zoom(distance+e.deltaY*.008)};
canvas.oncontextmenu=e=>e.preventDefault();
let stickRect=null;
function joystick(e){
 if(joy!==e.pointerId)return;
 const r=stickRect||(stickRect=$('stick').getBoundingClientRect());
 let x=e.clientX-r.left-.5*r.width,z=e.clientY-r.top-.5*r.height,mag=hypot(x,z),k=max(mag,r.width*.335);
 dx=x/k;dz=-z/k;$('knob').style.transform='translate3d('+dx*r.width*.29+'px,'+(-dz*r.width*.29)+'px,0)';
 const autoSprint=mag>r.width*.44;
 if(autoSprint!==aaaState.joySprint){
   aaaState.joySprint=autoSprint;
   if(autoSprint&&!running){running=true;$('run').classList.add('on');$('stick').classList.add('sprinting');}
   else if(!autoSprint&&running){running=false;$('run').classList.remove('on');$('stick').classList.remove('sprinting');}
 }
}
$('zone').onpointerdown=e=>{if(joy!==null)return;joy=e.pointerId;stickRect=$('stick').getBoundingClientRect();$('zone').setPointerCapture(joy);joystick(e)};
$('zone').onpointermove=joystick;
$('zone').onlostpointercapture=()=>{joy=null;stickBasis=null;stickRect=null;dx=dz=0;$('knob').style.transform='';if(aaaState.joySprint){aaaState.joySprint=false;running=false;$('run').classList.remove('on');$('stick').classList.remove('sprinting');}};
const down=(a,b)=>keys.has(a)||keys.has(b)?1:0;
// Alley camera (after Vesper's camera): when a wall cuts the boom short, the camera first rises over the shoulder and
// looks down, and close to a wall the pivot lifts toward 1.9 m. It moves in at once when blocked and eases out slowly.
const camAuto={tilt:0,free:1,t:-1};
function camera(aspect){
 const [reach,lift,dip,scale]=first?lenses.first.shape:cameraShape();
 const cdt=camAuto.t<0?0:clamp(time-camAuto.t,0,.1);camAuto.t=time;
 let fh=aspect<.8?.906:aspect<1.2?.76:.62;
 if(first&&current===1&&aspect<.82)fh=max(fh,min(1.51,.616/aspect));
 if(current===1){
  const spread=clamp((p.z-10)/16,0,1);
  fh=mix(fh,max(fh,first?.845:.809,min(1.83,.791/aspect)),spread)
 }
 if(p.riding)fh*=1+smooth(3,11,p.pace)*.093;
 else if(running&&p.gait>.3)fh*=1+p.gait*.045;
 fh*=scale;
 if(aaaState.cineMode){
   const a=time*.26;
   const rad=14,cx=p.x+sin(a)*rad,cz=p.z+cos(a)*rad,cy=max(p.y+5.5,height(cx,cz)+3.2);
   return [camAt(cx,cy,cz,atan2(p.x-cx,-(p.z-cz)),-.22,fh*.92,aspect),true];
 }
 let tilt=clamp(pitch-camAuto.tilt,-1.36,.385),d=first?0:(distance+(p.riding?.25:0))*reach;
 if(!first&&aspect<.78&&current!==1)d*=mix(.827,1,smooth(.5,.78,aspect));
 if(!first&&p.riding&&aspect<.84&&lens==='follow'){
   const breadth=abs(sin(yaw-p.heading));
   d=max(d,(.82+1.04*breadth)/(fh*aspect))
 }
 const offFor=tl=>{let o=p.riding?max(.54,1.31+d*(.079-tl)):max(.61,1.01+d*(.161-tl));if(current===1&&!p.riding)o=d*max(.137,.458-tl);return o};
 let offH=offFor(tilt);
 let pivot=(p.riding?2.03:1.58)+(p.riding||first?0:.32*smooth(3.9,1.6,camAuto.free*d)),X=p.x,Y=p.y+pivot,Z=p.z;
 let dist=d*cos(tilt*.66),shoulder=.245*d*clamp((p.z-7)/16,0,1)*clamp((32-abs(p.x))/10,0,1)*clamp((49-p.z)/9,0,1);
 if(!first&&!p.riding&&p.x< -321&&p.x> -855&&abs(p.z-pilgrimZ(p.x))<3)shoulder=.081*d;
 // AC-style Over-the-Shoulder cinematic framing & subtle organic stride cadence weight
 if(!first&&!p.riding&&lens==='follow')shoulder=max(shoulder,(aspect>.95?.135:.065)*d);
 const camBob=p.riding?sin(p.phase*2.)*.028*smooth(1,6,p.pace):sin(p.phase*2.)*.018*p.gait+sin(time*1.35)*.006*(1-p.gait);
 let vx=-sin(yaw)*dist+cos(yaw)*shoulder,vz=cos(yaw)*dist+sin(yaw)*shoulder;
 // Lift the camera and tip it back toward the street. The collision ray
 // follows the entire diagonal from the player's shoulders, including its vertical span.
 let targetH=p.y+offH+d*lift+camBob;
 // how far along the boom the camera stays clear (0..1)
 const freeOf=(ux,uz,uh)=>{let n=ceil(hypot(ux,uz,uh-p.y-pivot)/.15),f=0;
  for(let i=1;i<=n;i++){const t=i/n,x=p.x+t*ux,z=p.z+t*uz,y=mix(p.y+pivot,uh,t);if(!valid(x,z,y-.37,.14)||y<height(x,z,p.y)+.16)break;f=t}return f};
 if(!first){
  let f=freeOf(vx,vz,targetH),want=0;
  if(f<.95&&!p.riding&&lens==='follow'){ // blocked: try the boom higher and steeper before pulling it in
   let best=f;
   for(const up of [.3,.6,.9,1.2]){
    const tl=clamp(pitch-up,-1.36,.385),dd=d*cos(tl*.66),hx=-sin(yaw)*dd+cos(yaw)*shoulder,hz=cos(yaw)*dd+sin(yaw)*shoulder,g=freeOf(hx,hz,p.y+offFor(tl)+d*lift+camBob);
    if(g>best+.04){best=g;want=up}if(g>=.95)break}
  }
  // in fast, out slow
  camAuto.tilt+=(want-camAuto.tilt)*(want>camAuto.tilt?1-Math.exp(-12*cdt):1-Math.exp(-1.6*cdt));
  camAuto.free=f<camAuto.free?f:camAuto.free+(f-camAuto.free)*(1-Math.exp(-6.8*cdt));
  const t=min(f,camAuto.free);X=p.x+t*vx;Z=p.z+t*vz;Y=mix(p.y+pivot,targetH,t)
 }
 let show=!first&&hypot(X-p.x,Z-p.z)>(p.riding?2.07:window.__room?.on?1.05:1.56)&&pitch<(p.riding?.39:.55);
 if(!show){X=p.x;Y=p.y+(p.riding?2.39:1.62)+.02*p.gait*sin(2*p.phase);Z=p.z}
 else {Y=max(p.y+.22,Y)+p.gait*.009*sin(p.phase*2-.62)}
 if(p.riding&&!show){
   X+=sin(p.heading)*.185; Z-=cos(p.heading)*.185; Y+=.035*cos(p.phase*2)*p.gait+.038*p.grade
 }
 let viewPitch=show?clamp(pitch-camAuto.tilt*.8-dip,-1.36,1.14):pitch;
 if(show&&p.riding&&lens==='follow')viewPitch-=.068*abs(sin(yaw-p.heading));
 if(show&&aspect<.84)viewPitch-=.075; // phone portrait: feet near 65% of the screen, clear of the thumbs
 return [camAt(X,Y,Z,yaw,viewPitch,fh,aspect),show]
}
const clockMenu=$('clockPanel');
function clockOpen(on){
 clockMenu.hidden=!on;$('clock').setAttribute('aria-expanded',String(on));
 if(on)clearInput()
}
let displayed='';
let _cEls=null;
function clockFace(){
 const i=floor(hour*60+.000001),sec=flow?local.sec:-1;
 if(displayed===times.day*100000+i*61+(sec%60)+(flow?0:90000000))return;
 displayed=times.day*100000+i*61+(sec%60)+(flow?0:90000000);
 if(!_cEls)_cEls={val:$('clockValue'),hr:$('hour'),ph:$('phase'),st:$('sunTimes'),clk:$('clock'),fl:$('flow'),btns:Array.from(document.querySelectorAll('[data-minute]'))};
 const s=hhmm(i);
 _cEls.val.textContent=s;_cEls.hr.value=i;_cEls.hr.setAttribute('aria-valuetext',s);
 _cEls.ph.textContent=(flow?'ירושלים · ':'זמן ידני · ')+s;
 _cEls.st.textContent='זריחה '+hhmm(times.rise)+'   ·   שקיעה '+hhmm(times.set);
 _cEls.clk.classList.toggle('night',hour*60>times.set||hour*60<times.rise);
 _cEls.clk.classList.toggle('manual',!flow);
 _cEls.fl.textContent=flow?'עצירת השעון':'המשך מהלך היום';
 const ms=[times.rise,times.noon,times.set,(times.set+138)%1440];
 for(let j=0;j<_cEls.btns.length;j++){const b=_cEls.btns[j],m=round(ms[j]);b.dataset.minute=m;b.classList.toggle('chosen',!flow&&m===i)}
}
function chooseTime(minute){
 flow=false;hour=(Number(minute)+.00001)/60;prev='';clockFace()
}
$('clock').onclick=()=>clockOpen(clockMenu.hidden);
$('timeClose').onclick=()=>clockOpen(false);
$('hour').oninput=e=>chooseTime(e.target.value);
$('flow').onclick=()=>{flow=!flow;if(flow&&gameClock){gameClock={ms:Date.now(),h:hour,day:0};hour=liveTime()}else if(flow)hour=liveTime();skyStamp=-1;clockFace()};
for(let b of document.querySelectorAll('[data-minute]'))b.onclick=()=>chooseTime(b.dataset.minute);
document.addEventListener('pointerdown',e=>{if(!clockMenu.hidden&&!clockMenu.contains(e.target)&&!$('clock').contains(e.target))clockOpen(false)},true);
function chooseModel(which){
 variant=which;
 for(let b of document.querySelectorAll('[data-variant]'))b.setAttribute('aria-pressed',String(Number(b.dataset.variant)===which));
 $('reading').textContent=which===1?'פתח האולם ברוחב 20 אמה ובגובה 40. מעליו חמש קורות עץ ונדבכי אבן. רוחב גוף הבית 70 אמה.':'פתח האולם ברוחב 25 אמה ובגובה 70. לוחות זהב מכסים את רוב החזית. רוחב גוף הבית 60 אמה.';
}
$('facade').onclick=()=>{changeView(true);visit(1)};
const closeups={
 produce:[-58.946,-355.06,-1.628,-.56],
 nikanor:[.7,53.4,-.035,.264],
 vine:[0,2.22,0,.844],
 basin:[-12.3,6.47,-2.516,-.363],
 north:[23.35,-46.22,-2.42,.607],
 plaque:[6.35,115.07,0,-.346]
};
$('ridgeRide').onclick=()=>rideFromGate(true);
$('ridgeGate').onclick=()=>visit(11);
$('ridgeFord').onclick=()=>visit(12);
$('ridgeOlives').onclick=()=>visit(13);
$('ridgeSummit').onclick=$('olivet').onclick=ridgeView;
for(let b of document.querySelectorAll('[data-spot]'))b.onclick=()=>inspectPlace(b.dataset.spot);
function inspectPlace(id){
 endThread();cancelRelay();stopScan();sealTarget="";let [x,z,a,beta]=closeups[id];if(innerBounds(x,z))setAccess(true);
 stopTour();resetMotion();dismount(false);p.pace=0;endChat();changeView(true);yaw=a;pitch=beta;p.x=x;p.z=z;p.heading=a;p.gait=0;p.y=height(x,z);distance=4.45;
 if(panel.open)panel.close();updatePlace();paintHUD();if(innerBounds(x,z))toast('סיור חופשי בדגם')
};
for(let b of document.querySelectorAll('[data-variant]'))b.onclick=()=>{
 chooseModel(Number(b.dataset.variant));
 if(current===1||current===10){
  if(!valid(p.x,p.z,height(p.x,p.z)))visit(1);
  else panel.close()
 }else {changeView(true);visit(1)}
 prev='';skyStamp=-1;
 toast(variant===1?'חזית המקדש לפי מסכת מידות':'חזית המקדש לפי יוסף בן מתתיהו')
};
let meterCount=0,meterStart=0,meterActors=0,meterRender=0;
let lastClock=0,last=0,simMark=0,prev='',sleep=0,frameCost=0;
// Clock the physical simulation independently from the rasterizer. Never repay
// background time as motion. Use short substeps for low refresh rate devices.
// Fixed step (after Vesper): the world moves in equal steps of SIM_H whatever the screen's refresh rate,
// and the player is drawn between the last two steps so the camera glides at 60, 90 or 120 Hz.
const SIM_H=portable?1/30:1/60;let simAcc=0,simPrev=null,simShown=null;
function advanceSimulation(){
 // put back the true position if nothing moved the player since it was drawn in between
 if(simShown){if(p.x===simShown[3]&&p.y===simShown[4]&&p.z===simShown[5]){p.x=simShown[0];p.y=simShown[1];p.z=simShown[2]}simShown=null}
 const now=performance.now();
 if(!simMark||document.hidden||panel.open){simMark=now;simAcc=0;return}
 simAcc+=clamp(.001*(now-simMark),0,.32);
 simMark=now;
 let n=0;
 while(simAcc>=SIM_H&&n<12){
  simPrev=[p.x,p.y,p.z];
  time+=SIM_H;move(SIM_H);fordCheck();walkers(p,SIM_H,time);ghostStep(SIM_H);beastsStep(SIM_H);flockStep(SIM_H);animalCalls(SIM_H);updateTour();if((++garrisonFrame&63)===0){garrisonTick();flockTick();banditTick();villageFolk();villageLife()}
  simAcc-=SIM_H;n++
 }
 if(n===12)simAcc=0; // a long stall is not repaid as motion
 if(n){tickSeal();updateJourney()}
 if(simPrev&&hypot(p.x-simPrev[0],p.z-simPrev[2])<3){
  const a=simAcc/SIM_H,x=simPrev[0]+(p.x-simPrev[0])*a,y=simPrev[1]+(p.y-simPrev[1])*a,z=simPrev[2]+(p.z-simPrev[2])*a;
  simShown=[p.x,p.y,p.z,x,y,z];p.x=x;p.y=y;p.z=z
 }
}
document.addEventListener('visibilitychange',()=>simMark=performance.now());
panel.addEventListener('close',()=>{const mc=$('cityMap');if(mc){mc.width=1;mc.height=1}simMark=meterStart=performance.now();meterCount=meterActors=meterRender=0});
$('showFPS').onchange=()=>{$('fps').hidden=!$('showFPS').checked;meterStart=performance.now();meterCount=meterActors=meterRender=0};
let graphics=null,framesShown=0;

function rememberBoot(active){
 try{if(active)sessionStorage.setItem(bootKey,String(Date.now()));else sessionStorage.removeItem(bootKey)}catch{}
}
function changeRenderer(){
 // On mobile the compact source stays resident. The simulation, clock,
 // quests and input survive GPU failure without reloading the document.
 const old=canvas;
 if(!cells.values().next().value?.v){
   houseLaunch.error('התצוגה נעצרה. אפשר להמשיך במצב תאימות.');return false
 }
 const copy=old.cloneNode();copy.width=1;copy.height=1;
 for(let key of ['onpointerdown','onpointermove','onlostpointercapture','onwheel','oncontextmenu'])copy[key]=old[key];
 old.replaceWith(copy);canvas=copy;old.width=old.height=1;
 const gl=graphics;graphics=null;gpu=false;uploadMaterials=null;districtStream.recover();splitBatches=true;liveShadows=false;
 try{if(gl&&!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 clearInput();prev='';sleep=0;
 gpuGlobalShadow=false;
 if(!lampMap){lampMap=new Uint8Array(1024*1024*4);for(const l of lamps)bakeLamp(l.x,l.z,l.y,l.size,l.phase,l.kind)}
 if(!field){shadowKey='';illuminate(hour,true)}
 if(districtStream.ensureCpuMips)districtStream.ensureCpuMips();render=software(canvas);return true
}
function setupView(){
 if(!safeView&&typeof window.createThreeRenderer==='function'&&window.THREE&&window.__THREE_HUMANS__){
   try{
     const threeEng=window.createThreeRenderer(canvas,{portable,packedWorld,textures,waresRGB});
    graphics=threeEng.gl;window.__threeEng=threeEng;
     window.__THREE_ACTIVE__=true;
     gpu=true;liveShadows=true;
     uploadMaterials=ids=>threeEng.uploadMaterials(ids);
     render=(c,parts,figs,t)=>threeEng.renderFrame(c,parts,figs,t,{
       light,player:p,showHero:!first&&hypot(c.x-p.x,c.y-p.y-(p.riding?2.3:1.5),c.z-p.z)>.75,visibleCrowd,onMount,npcDress,ivory,persona
     });
     return;
   }catch(err){console.warn('Three.js init fallback:',err);window.__THREE_ACTIVE__=false}
 }
 if(!safeView){
   try{
     graphics=canvas.getContext('webgl2',{alpha:false,stencil:false,preserveDrawingBuffer:false,antialias:!portable,powerPreference:portable?'default':'high-performance'});
     if(graphics){
       const target=canvas;
       target.addEventListener('webglcontextlost',event=>{
         event.preventDefault();
         if(target===canvas&&gpu&&changeRenderer())toast('מצב תאימות פעיל')
       });
       render=hardware(graphics);gpu=true;
       if(graphics.isContextLost())throw Error('Lost during init');
       return
     }
   }catch(err){console.warn('Graphics recovery',err);if(!changeRenderer())throw err;return}
 }
 gpuGlobalShadow=false;
 if(!lampMap){lampMap=new Uint8Array(1024*1024*4);for(const l of lamps)bakeLamp(l.x,l.z,l.y,l.size,l.phase,l.kind)}
 if(!field){shadowKey='';illuminate(hour,true)}
 if(districtStream.ensureCpuMips)districtStream.ensureCpuMips();render=software(canvas)
}
// Shaders and the horse's poses are made behind the loading screen, so that the first steps in the city are smooth.
async function warmUp(){
 if(!window.__threeEng)return;
 const show=k=>$('loadProgress').style.setProperty('--amount',.89+.1*k),sleepMs=ms=>new Promise(r=>setTimeout(r,ms)),end=performance.now()+20000;
 $('loadPhase').textContent='אוכפים את הסוס';
 while(framesShown<4&&performance.now()<end)await sleepMs(30);
 while(window.__gait&&!__gait.ready('horse')&&performance.now()<end){__gait.warm(250);await sleepMs(0)}
 if(window.__gait)__gait.prepare();
 if(window.__avenue&&p.x<-150&&abs(p.z-roadZ)<220)await Promise.race([__avenue.start(),sleepMs(20000)]);
 await Promise.race([__threeEng.warm(show),sleepMs(15000)])
}
function revealWorld(){
 if(houseLaunch.failed)return;
 if(typeof performance.mark==='function')performance.mark('house-playable');
 const splash=$('load');
 splash.classList.add('done');
 if(districtStream.active)districtStream.begin();
 if(!portable&&!explicitSilence&&!document.hidden)unlockAudio();
 setTimeout(()=>{
   if(!houseLaunch.failed){
     splash.hidden=true;
     toast('ברוכים הבאים לירושלים · שנת 66 לספירה');
   }
 },340);
}
function loop(now){
 if(houseLaunch.failed)return;
 try{frame(now)}catch(err){
   console.error(err);
   if(districtStream.undo()){requestAnimationFrame(loop);return}
   if(gpu&&changeRenderer()){requestAnimationFrame(loop);return}
   houseLaunch.error('הצגת העיר נקטעה. אפשר לנסות שוב.')
 }
}
let _fW=0,_fH=0,_fQ='',_fL=0,_fF=null,_fD=0,_fY=0,_fP=0,_fX=0,_fZ=0,_elShowFps=null,_elFoley=null;
function frame(now){
 let dt=clamp((now-last)*.001,.001,.23);last=now;
 if(stable.open&&framesShown){studioFrame(now);requestAnimationFrame(loop);return}
 if(!document.hidden)readPad();
 if(!document.hidden&&(!panel.open||!framesShown)){
  illuminate(flow?liveTime():hour);clockFace();
  advanceSimulation();
  let moving=drag||keys.size||joy!==null||p.gait>.025;
  const changed=innerWidth!==_fW||innerHeight!==_fH||quality!==_fQ||lens!==_fL||first!==_fF||distance!==_fD||yaw!==_fY||pitch!==_fP||p.x!==_fX||p.z!==_fZ||!!blendFrom;
  if(changed||moving||now>=sleep){
   _fW=innerWidth;_fH=innerHeight;_fQ=quality;_fL=lens;_fF=first;_fD=distance;_fY=yaw;_fP=pitch;_fX=p.x;_fZ=p.z;sleep=now+(gpu?0:120);
   let w=innerWidth,h=innerHeight;
   let maxpx=gpu?(quality==='low'?720000:quality==='high'?3200000:1750000*level):(quality==='low'?225000:quality==='high'?1450000:moving?414000:1130000);
   if(portable)maxpx=gpu?(quality==='high'?1150000:quality==='low'?440000:(iosLiteWorld?720000:isIOS?880000:960000)*level):min(maxpx,moving?168000:370000);
   if(safeView)maxpx=min(maxpx,moving?123000:268000);
   let scale=min(min(devicePixelRatio,2),sqrt(maxpx/(w*h)))*(quality==='auto'?resPace.scale:1),W=round(w*scale),H=round(h*scale);
   if(abs(canvas.width-W)>2||abs(canvas.height-H)>2){canvas.width=W;canvas.height=H}
   const started=performance.now();
   const [cam,show]=camera(w/h),parts=visible(cam),a=performance.now(),figures=actors(p,time,cam,show),b=performance.now();
   render(cam,parts,figures,time);
   if(gpu&&framesShown<3){
     graphics.flush();
     if(graphics.isContextLost()||graphics.getError()!==graphics.NO_ERROR)throw Error('No first frame')
   }
   if(++framesShown===1){
     rememberBoot(false);
     warmUp().catch(e=>console.warn('warm up',e)).then(()=>{
      $('loadProgress').style.setProperty('--amount',1);$('loadProgress').setAttribute('aria-valuenow','100');
      $('loadPhase').textContent='ברוכים הבאים לירושלים';
      requestAnimationFrame(()=>requestAnimationFrame(revealWorld))
     })
   }
   if(!_elShowFps)_elShowFps=$('showFPS');
   if(_elShowFps.checked){
    meterCount++;meterActors+=b-a;meterRender+=performance.now()-b;
    if(now-meterStart>=1000){
      $('fps').textContent=(gpu?'WebGL 2':'CPU')+' · '+round(meterCount*1000/(now-meterStart))+' FPS · '+W+'×'+H+'\nActors '+(meterActors/meterCount).toFixed(1)+' ms · Draw JS '+(meterRender/meterCount).toFixed(1)+' ms';
      if(gpu){
        const triangles=parts.reduce((sum,o)=>sum+o.count,0)/3;
        $('fps').textContent+='\nCity '+(staticMeshBytes/1e6).toFixed(1)+' MB · '+round(triangles/1000)+'k tris'
      }
      meterStart=now;meterCount=meterActors=meterRender=0
    }
   }
   paintHUD();
   if(districtStream.active)districtStream.tick(performance.now()-started,moving,dt);
   if(gpu&&quality==='auto'&&framesShown>=150)resPace.add(now-lastClock);
   if(gpu&&quality==='auto'&&framesShown>=24){
     const drawMs=performance.now()-started;{const q=window.__perf||(window.__perf={js:0});q.js+=(performance.now()-now-q.js)*.02}
     const sampleMs=moving?max(drawMs,dt*1000):drawMs;frameCost=frameCost?mix(frameCost,sampleMs,.18):sampleMs;
   }
  }
 }
 lastClock=now;requestAnimationFrame(loop)
}
async function start(){
 function phase(step,label){
   const amount=step<10?[2,14,32,48,76,89][step]:step;
   $('loadProgress').style.setProperty('--amount',amount/100);$('loadProgress').setAttribute('aria-valuenow',amount);
   $('loadPhase').textContent=label;
   return new Promise(resolve=>{
     const backup=setTimeout(resolve,120);
     requestAnimationFrame(()=>{clearTimeout(backup);setTimeout(resolve,0)})
   })
 }
 if(houseLaunch.failed)return;
 if(portable){
   rememberBoot(true);
   addEventListener('pagehide',()=>rememberBoot(false))
 }
 if(safeView){
   const info=$('compatInfo');info.hidden=false;
   $('fullLaunch').href='?gpu=1'+location.hash;
 }
 let quick=false;
 // Prebuilt packs carry no house code, so the open doors come from a list baked from the full city.
 if(canStream)fetch('doorways.json?v=73').then(r=>r.json()).then(d=>{if(!window.__doorways)window.__doorways=d}).catch(()=>{});
 if(canStream){
   try{
     await phase(1,'מכינים את הדרך');
     await districtStream.open(phase);quick=true
   }catch(err){
     console.warn('Returning to procedural scenery',err);
     districtStream.reset()
   }
 }
 if(!quick){
 await districtStream.classic();
 refineSculpt();
 await phase(1,'אבן, אריגים וצמחייה');
 surfaces();sky=atmosphere();
 await phase(2,'הר הבית והחצרות');
 temple();
 await phase(3,'רחובות העיר והרי ירושלים');
 for(const [pct,title] of citySteps())if(portable)await phase(pct,title);
 placeLamps();finalize();
 }
 await phase(4,'אור, צל ותושבים');
 illuminate(hour,true);populate();charts();chooseModel(2);siloamStart();
 await phase(5,safeView?'הכנת תצוגה במצב תאימות':'הכנת התצוגה');
 setupView();if(gpu)rememberBoot(true);
 let savedRole;
 try{savedRole=localStorage.getItem('house.persona')}catch{}
 chooseRole('pilgrim',false);setAccess(false);
 function enterLocation(){
 if(location.hash==='#fighter'||location.hash==='#pilgrim'){
  westStart();chooseTime(545);chooseRole(location.hash.slice(1));distance=3.22;pitch=-.074
 }
 if(stable.open)stable.close();
 {const at=__at();
  const place={huldah:4,pools:6,market:16}[at];
  if(place!==undefined){chooseTime(600);visit(place)}
  else if(at==='caravan'){chooseTime(600);visit(12);window.__toCaravan=true;if(window.__caravan?.on)__caravan.go()} // caravan.js takes the player to the camels
  else if(at==='caravan'){chooseTime(600);visit(12);window.__toCaravan=true;if(window.__caravan?.on)__caravan.go()} // caravan.js takes the player to the camels
  else if(at){let n=0;const go=()=>{const s=(window.__landSites||[]).find(s=>s.id===at);if(s&&window.travelLand){chooseTime(600);travelLand(s.he,s.lat,s.lon);let m=0;const near=()=>{const k=window.__villageKit&&__villageKit[at],q=k&&(k.north||k.court);if(q){p.x=q[0]-6;p.z=q[1];p.y=height(p.x,p.z)}else if(m++<120)setTimeout(near,500)};near()}else if(n++<60)setTimeout(go,500)};go()}}
 if(location.hash==='#pasture'){chooseTime(549);startEastRide(false)}
 if(location.hash==='#vineyards'){chooseTime(555);startEastRide(true)}
 if(location.hash==='#well'){chooseTime(555);visit(31)}
 if(location.hash==='#produce'){chooseTime(828);inspectPlace('produce')}
 if(location.hash==='#nikanor'){chooseTime(519);inspectPlace('nikanor')}
 if(location.hash==='#ridge'){chooseTime(477);ridgeView()}
 if(location.hash==='#contours'){chooseTime(532);visit(12);requestAnimationFrame(()=>openPanel('chart'))}
 if(location.hash==='#passages')requestAnimationFrame(passageMenu);
 if(location.hash==='#voices')takePassage(3,true);
 if(location.hash==='#pilgrims')takePassage(0,true);
 if(location.hash==='#ascent')takePassage(0);
 if(location.hash==='#west'){chooseTime(545);westStart(true)}
 if(location.hash==='#roof'){chooseTime(538);beginTour(5)}
 if(location.hash==='#fountain'){chooseTime(573);visit(24)}
 if(location.hash==='#street'){chooseTime(522);streetStart()}
 if(location.hash==='#temple'){chooseTime(554);streetStart(true)}
 if(location.hash==='#quests'){chooseTime(542);requestAnimationFrame(stories)}
 if(location.hash==='#courier')startThread();
 if(location.hash==='#letter'){chooseTime(542);startObjective()}
 if(location.hash==='#mystery'){chooseTime(548);westStart();requestAnimationFrame(openMystery)}
 if(location.hash==='#sanctuary'){chooseTime(538);changeView(false);visit(1)}
 if(location.hash==='#studio'){chooseTime(561);inspectRider()}
 setDate(cal.m,cal.d);assignGroups();stockBeasts();placeFlocks();placeStrays();placeBeggars();placeTolls();placeFeastSpots();
 if(location.hash==='#ford'||location.hash==='#canter')chooseSeason('rain');
 if(location.hash==='#summer'){chooseSeason('summer');chooseTime(541);visit(13);p.x=roadEast(526);p.y=height(p.x,p.z);yaw=p.heading=PI/2+.17;pitch=-.29;changeView(true)}
 if(location.hash==='#festival'){feast=$('festival').checked=true;chooseTime(543);westStart()}
 if(location.hash==='#ford'){
   chooseTime(563);visit(12);changeView(false);p.z=327.3;p.x=roadEast(p.z);p.y=height(p.x,p.z);
   yaw=p.heading=atan2(roadEast(336)-p.x,-8.7);pitch=-.18;distance=3.76
 }
 if(location.hash==='#pools'){chooseTime(534);visit(18)}
 if(location.hash==='#dam'){chooseTime(641);visit(19)}
 if(location.hash==='#court'){chooseTime(613);visit(20)}
 if(location.hash==='#artisans'){chooseTime(588);visit(21)}
 if(location.hash==='#north'){chooseTime(564);beginTour(2)}
 if(location.hash==='#market'){chooseTime(565);visit(16);pitch=-.184}
 if(location.hash==='#jug'){
   chooseTime(565);visit(16);p.x=-858.16;p.z=-153.77;p.y=height(p.x,p.z);
   yaw=p.heading=PI+.035;pitch=-.392
 }
 if(location.hash==='#road'){chooseTime(551);visit(5);changeView(false);pitch=-.13;distance=3.19}
 if(location.hash==='#saddle'){chooseTime(588);rideFromGate(false)}
 if(location.hash==='#canter'){
   chooseTime(547);rideFromGate(true);running=true;$('run').classList.add('on')
 }
 if(location.hash==='#walk')beginTour(0);
 if(location.hash==='#house')beginTour(1);
 if(location.hash==='#grove'){visit(13);changeView(false);toggleRide();if(p.riding)trailSwitch(1)}
 if(location.hash==='#ride'||location.hash==='#trail')rideFromGate(location.hash==='#trail');
 }
 enterLocation();addEventListener('hashchange',enterLocation);
 lastClock=performance.now();simMark=lastClock;loop(lastClock);
 setInterval(()=>{if(!document.hidden&&!panel.open&&!stable.open&&performance.now()-simMark>48)advanceSimulation()},40)
}
addEventListener('DOMContentLoaded',()=>start().catch(err=>{
 console.error(err);houseLaunch.error('טעינת העיר נקטעה. אפשר לנסות שוב.')
}),{once:true});

;
// sound.js
'use strict';
// The sample clock owns both parts of the score. The movement phase owns impacts.
// Keep audio randomness independent of the seeded geometry and the crowd.
let audio,volume,musicMix,rhythmMix,master,hall,contacts,scoreEpoch=null,pulseOn=false;
let explicitSilence=false,beatSerial=0,acousticStamp=-1,attempt=0;
let outputProbe,probeData,signalReady=false,probeTimer;
function verifySignal(){
 if(!outputProbe||muted||document.hidden||audio.state!=='running'||scoreEpoch===null||audio.currentTime<scoreEpoch)return;
 outputProbe.getFloatTimeDomainData(probeData);
 if(probeData.some(v=>Math.abs(v)>.0005)){
  signalReady=true;clearInterval(probeTimer);probeTimer=null;audioStatus()
 }
}
const decoded={},loading={};
function blendBus(bus,value,fade=.068){
 if(!audio||!bus)return;
 let t=audio.currentTime;
 bus.gain.cancelScheduledValues(t);
 bus.gain.setTargetAtTime(value,t,fade)
}
function applyMix(){
 if(!audio)return;
 blendBus(master,muted||document.hidden?0:.89,.023);
 blendBus(volume,Number($('foley').value)*.01);
 blendBus(musicMix,Number($('score').value)*.01);
 $('sound').querySelector('use').setAttribute('href',muted?'#soundOff':'#soundOn');
 const title=muted?'הפעלת מוזיקה וצלילים':'השתקת מוזיקה וצלילים';
 $('volume').textContent=title;$('sound').title=title;$('sound').setAttribute('aria-label',title);
 $('sound').setAttribute('aria-pressed',String(!muted))
}
function audioStatus(){
 const pending=!muted&&audio?.state!=='running';
 $('sound').classList.toggle('pending',pending);
 const title=pending?'נגיעה להפעלת השמע':muted?'הפעלת מוזיקה וצלילים':'השתקת מוזיקה וצלילים';
 $('sound').setAttribute('aria-label',title);$('sound').title=$('volume').textContent=title;
 let state=muted?'מושתק':pending?'נגיעה במסך תפעיל את הקול':scoreEpoch===null||!contacts||!pulseOn?'טוען מוזיקה…':signalReady?'הקול פועל · במעלה ההר · פסקול מקורי':'במעלה ההר · פסקול מקורי';
 if(!muted&&!pending&&!Number($('score').value)&&!Number($('foley').value))state='עוצמת הקול באפס';
 if(!muted&&(!contacts||scoreEpoch===null||!pulseOn)&&attempt>=3)state='טעינת הצליל נקטעה. גע במסך כדי לנסות שוב';
 $('musicStatus').textContent=state;
 if(!muted)$('sound').title=state+' · '+title
}
function playTrack(name,destination,period){
 const s=audio.createBufferSource();s.buffer=decoded[name];s.loop=true;
 s.loopStart=0;s.loopEnd=min(period,s.buffer.duration);s.connect(destination);
 const at=max(audio.currentTime+.018,scoreEpoch);
 s.start(at,(at-scoreEpoch)%period)
}
let ascentEl=null,ascentNode=null;
function syncAscentPlay(){
 if(!ascentEl)return;
 if(muted||document.hidden){try{ascentEl.pause()}catch{}}
 else if(audio?.state==='running'){ascentEl.play().catch(()=>{})}
}
document.addEventListener('visibilitychange',syncAscentPlay);
function joinParts(){
 contacts=decoded.steps;
 if(decoded.ascent&&scoreEpoch===null){
   scoreEpoch=audio.currentTime+.045;
   if(decoded.ascent===ascentEl){syncAscentPlay()}
   else{playTrack('ascent',musicMix,96)}
   if(outputProbe&&!probeTimer)probeTimer=setInterval(verifySignal,110)
 }
 if(decoded.pulse&&scoreEpoch!==null&&!pulseOn){
   pulseOn=true;playTrack('pulse',rhythmMix,8)
 }
 audioStatus()
}
function loadPart(name){
 if(window.__STANDALONE_LIVE__)return;
 if(loading[name]||decoded[name])return;
 loading[name]=true;
 if(name==='ascent'&&typeof Audio==='function'&&audio?.createMediaElementSource){
   try{
     ascentEl=new Audio('ascent.mp3');ascentEl.loop=true;ascentEl.preload='auto';ascentEl.crossOrigin='anonymous';
     ascentNode=audio.createMediaElementSource(ascentEl);ascentNode.connect(musicMix);
     const ready=()=>{if(decoded.ascent)return;decoded.ascent=ascentEl;joinParts()};
     ascentEl.addEventListener('canplay',ready,{once:true});
     ascentEl.addEventListener('error',()=>{ascentEl=null;ascentNode=null;loading.ascent=false;attempt++;audioStatus()},{once:true});
     ascentEl.load();
     if(ascentEl.readyState>=2)ready();
     return;
   }catch{ascentEl=null;ascentNode=null}
 }
 fetch(name+(name==='steps'?'.wav':'.mp3')).then(r=>{
   if(!r.ok)throw Error('audio '+name+' '+r.status);return r.arrayBuffer()
 }).then(b=>audio.decodeAudioData(b)).then(buf=>{
   decoded[name]=buf;joinParts()
 }).catch(()=>{
   loading[name]=false;attempt++;audioStatus();
   if(attempt<=3)setTimeout(()=>loadPart(name),900*attempt)
 })
}
function unlockAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){$('musicStatus').textContent='צליל אינו זמין בדפדפן';return}
 if(!audio){
  try{audio=new AC({latencyHint:'interactive'})}catch{try{audio=new AC()}catch{return}}
  master=audio.createGain();master.gain.value=0;
  let guard=audio.createDynamicsCompressor();
  guard.threshold.value=-8;guard.knee.value=5;guard.ratio.value=5;guard.attack.value=.005;guard.release.value=.14;
  master.connect(guard);
  // Meter the real samples delivered by the master bus, independently of decode status.
  if(!window.__STANDALONE_LIVE__&&audio.createAnalyser){
   outputProbe=audio.createAnalyser();outputProbe.fftSize=2048;
   probeData=new Float32Array(outputProbe.fftSize);guard.connect(outputProbe).connect(audio.destination)
  }else guard.connect(audio.destination);
  function bus(dest,v=0){let b=audio.createGain();b.gain.value=v;b.connect(dest);return b}
  volume=bus(master);
  // mix buses (after Sandline): ambience and music each pass a ducker that drops them to half while someone speaks
  audio._duckM=bus(master,1);audio._amb=bus(volume,1);
  musicMix=bus(audio._duckM);rhythmMix=bus(musicMix);hall=bus(volume);
  for(let [lag,gain,side] of [[.046,.52,-.49],[.085,.33,.55],[.124,.27,.17],[.181,.15,-.39]]){
   let echo=audio.createDelay(.3);echo.delayTime.value=lag;
   let low=audio.createBiquadFilter();low.frequency.value=1830;
   let send=audio.createGain();send.gain.value=gain;
   if(audio.createStereoPanner){
    let pan=audio.createStereoPanner();pan.pan.value=side;send.connect(pan).connect(hall)
   }else send.connect(hall);
   echo.connect(low).connect(send);
   (hall.taps??=[]).push(echo)
  }
  // Spatial zone ambience (filtered pink-ish noise adapting to rooftop/market/temple/water)
  try{
    const abuf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),ad=abuf.getChannelData(0);
    let b0=0,b1=0,b2=0;
    for(let i=0;i<ad.length;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029;b1=.985*b1+w*.032;b2=.95*b2+w*.048;ad[i]=(b0+b1+b2+w*.018)*.45;}
    const asrc=audio.createBufferSource();asrc.buffer=abuf;asrc.loop=true;
    audio._ambFilter=audio.createBiquadFilter();audio._ambFilter.type='bandpass';audio._ambFilter.frequency.value=420;audio._ambFilter.Q.value=.9;
    audio._ambGain=audio.createGain();audio._ambGain.gain.value=0;
    asrc.connect(audio._ambFilter).connect(audio._ambGain).connect(audio._amb);
    asrc.start();
  }catch{}
  // Recorded-style ambience beds (wind, birds, night insects, cicadas, water), mixed by place and hour.
  audio._beds={};
  for(const name of ['wind','birds','night','cicadas','water']){
    const g=audio.createGain();g.gain.value=0;g.connect(audio._amb);audio._beds[name]=g;
    fetch('amb_'+name+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>audio.decodeAudioData(b)).then(buf=>{
      // grains (after Magic Carpet Wizard): 9 to 13 s from a random place in the recording, cross-faded, so no loop is heard
      const grain=()=>{
        if(audio.state!=='running')return setTimeout(grain,1000);
        const len=9+Math.random()*4,t=audio.currentTime,src=audio.createBufferSource(),e=audio.createGain();
        src.buffer=buf;src.loop=buf.duration<len;src.connect(e);e.connect(g);
        e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+1.5);e.gain.setValueAtTime(1,t+len-1.5);e.gain.linearRampToValueAtTime(0,t+len);
        src.start(t,Math.random()*Math.max(0,buf.duration-len));src.stop(t+len+.1);
        setTimeout(grain,(len-1.5)*1000)
      };
      grain()
    }).catch(()=>{})
  }
  // Animal calls (CC0 recordings, see credits.txt), placed and panned by distance.
  audio._sfx={};
  for(const name of ['sheep','donkey','dog','camel'])fetch('sfx_'+name+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>audio.decodeAudioData(b)).then(buf=>{audio._sfx[name]=buf}).catch(()=>{});
  audio.onstatechange=audioStatus
 }
 if(audio.state!=='running'&&!document.hidden)audio.resume().then(audioStatus,audioStatus);
 if(!explicitSilence)muted=false;
 applyMix();audioStatus();
 for(let name of ['ascent','steps','pulse'])loadPart(name)
}
function sound(){
 if(!muted&&audio?.state!=='running'){explicitSilence=false;unlockAudio();return}
 explicitSilence=!muted;muted=explicitSilence;
 if(muted){applyMix();syncAscentPlay();audioStatus()}else{unlockAudio();syncAscentPlay()}
}
$('sound').onclick=$('volume').onclick=sound;
for(let id of ['score','foley']){
 let input=$(id);
 try{let value=localStorage.getItem('lastHouse.'+id);if(value!==null)input.value=value}catch{}
 input.oninput=()=>{
  explicitSilence=false;unlockAudio();
  try{localStorage.setItem('lastHouse.'+id,input.value)}catch{}
 }
}
function gesture(e){
 if(explicitSilence||e.target.closest?.('#sound,#volume'))return;
 if(!audio||audio.state!=='running'||attempt>0&&(!contacts||scoreEpoch===null||!pulseOn))unlockAudio()
}
for(let evt of ['pointerdown','pointerup','touchend','keydown','click'])addEventListener(evt,gesture,{capture:true,passive:true});
// Leave the connection free for the opening scene. Gestures can always unlock audio.
addEventListener('pageshow',()=>{if(!explicitSilence&&!document.hidden&&(audio||!portable&&framesShown))unlockAudio()});
if(portable)audioStatus();
document.addEventListener('visibilitychange',()=>{
 clearInput();if(!audio)return;
 if(document.hidden){applyMix();audio.suspend().catch(()=>{})}
 else if(!muted)unlockAudio()
});
// === SUPER-AAA v21 ===
function sounds(){
 if(muted||!audio||audio.currentTime-acousticStamp<.124)return;
 acousticStamp=audio.currentTime;nearbySounds();
 let enclosed=current===24||current===10||current===17||current===35||current===36||current===48||(current===4&&p.x>-270&&p.y< -1);
 let onTemple=onMount(p.x,p.z);
 blendBus(hall,enclosed?.52:onTemple?.26:p.z<125?.18:.042,.32);
 blendBus(rhythmMix,p.riding?smooth(1.5,9,p.pace)*.12:smooth(1.85,4.6,p.pace)*.05,.6);
 if(audio._ambGain&&audio._ambFilter){
   if(!_elFoley)_elFoley=$('foley');
   const foleyVol=Number(_elFoley?.value??.8);
   const onRidge=p.z>120||p.y>11||current===40||current===41||current===51;
   const inMarket=(p.z<-120&&p.y<9)||current===16||current===21||current===33||current===42;
   const nearWater=current===24||current===18||current===19||current===12||current===6||current===44||current===47||current===50;
   const isRain=weather==='rain';
   const freq=isRain?1650:nearWater?1280:onRidge?620:inMarket?310:onTemple?440:380;
   const gain=foleyVol*(isRain?.115:nearWater?.088:onRidge?.076:inMarket?.054:onTemple?.042:.034);
   audio._ambFilter.frequency.setTargetAtTime(freq,audio.currentTime,.45);
   // The synthetic hiss is now only a faint room tone under the real beds.
   audio._ambGain.gain.setTargetAtTime(isRain?gain:0,audio.currentTime,.45); // no hiss: only rain uses the noise
   if(audio._beds){
     const sun=light.direct[0]+light.direct[1]+light.direct[2],day=clamp((sun-.5)/1.1,0,1),out=!enclosed;
     const open=onRidge||p.z>60||current===13||current===14||current===29||current===30;
     const mix={
       wind:(out?(open?.15:.06):.015)*(isRain?1.6:1),
       birds:out&&!isRain?day*(open?.14:inMarket?.03:.07):0,
       cicadas:out&&!isRain&&open?day*day*.12:0,
       night:out?(1-day)*(open?.3:.16):0,
       water:nearWater?.3:0};
     for(const k in mix)audio._beds[k].gain.setTargetAtTime(mix[k]*(window.__ambVol??1),audio.currentTime,1.2);
   }
 }
}
function hoofSound(side,ground,delay=0,fore=false,subject=p){
 if(muted||!audio||!contacts||audio.state!=='running')return;
 let ride=subject.study||subject.riding,bare=!ride&&onMount(p.x,p.z),hard=ground==='stone';
 let type=ground==='water'?3:ground==='grass'?2:ground==='earth'?1:bare?4:0;
 let idx=(ride?20:0)+type*4+((beatSerial++ + (side<0?2:0))%4);
 let snd=audio.createBufferSource(),g=audio.createGain();snd.buffer=contacts;
 snd.playbackRate.value=(side<0?.971:1.039)*(fore?1.08:.97)*(.954+Math.random()*.092)*(ride?1:1+.1*smooth(2,4,subject.pace));
 g.gain.value=(ride?.49:.36)*(hard&&bare?.77:1)*clamp(.38+subject.pace*(ride?.076:.137),.39,1.03)*(.86+.14*Math.random());
 snd.connect(g);
 if(audio.createStereoPanner){
  let pan=audio.createStereoPanner();pan.pan.value=side*(first?.235:.129);g.connect(pan).connect(volume)
 }else g.connect(volume);
 for(let tap of hall.taps)g.connect(tap);
 snd.start(audio.currentTime+delay,idx*.5,.5)
}
// Small resonant events at the nearest water source and bird calls in the grove.
// Web Audio's listener-relative pan follows the camera during free look.
let nextCall=0;
function nearbySounds(){
 if(audio.state!=='running')return;
 function event(x,z,from,to,ms,gain,delay){
  const d=hypot(x-p.x,z-p.z),at=audio.currentTime+delay;
  const v=audio.createGain(),osc=audio.createOscillator();
  osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+ms);
  v.gain.setValueAtTime(.00002,at);v.gain.linearRampToValueAtTime(gain,at+.008);v.gain.exponentialRampToValueAtTime(.00002,at+ms);
  osc.connect(v);
  if(audio.createStereoPanner){
    const pan=audio.createStereoPanner();
    pan.pan.value=clamp(((x-p.x)*cos(yaw)+(z-p.z)*sin(yaw))/max(.4,d),-.91,.91);
    v.connect(pan).connect(volume)
  }else v.connect(volume);
  osc.start(at);osc.stop(at+ms+.005)
 }
 const court=hypot(p.x+133.81,p.z+248)<16,stream=isWetSeason()&&abs(p.z-333)<12&&p.x>=-385&&p.x<268;
 if(court||stream){
   for(let i=0;i<5;i++){
    let x=court?-133.81:p.x+Math.random()*7-3.5,z=court?-248+(floor(Math.random()*6)-2.5)*1.84:333;
    let f=380+Math.random()**2*1390,gain=.012*smooth(14,1,hypot(p.x-x,p.z-z));
    if(gain>.0001)event(x,z,f,f*1.31,.053+.042*Math.random(),gain,i*.024+Math.random()*.02)
   }
 }
 // Gihon Spring & En-Rogel bubbling water
 const gihonD=hypot(p.x+690,p.z-95),rogelD=hypot(p.x+915,p.z-165);
 if(gihonD<45||rogelD<45){
  const sx=gihonD<rogelD?-690:-915,sz=gihonD<rogelD?95:165,sd=min(gihonD,rogelD);
  for(let i=0;i<3;i++){
   let f=440+Math.random()*980,gn=.014*smooth(45,2,sd);
   if(gn>.0002)event(sx,sz,f,f*1.28,.06+.04*Math.random(),gn,i*.03);
  }
 }
 // Olive groves & Gethsemane birdsong
 if(acousticStamp>nextCall&&p.z>340&&p.z<1250&&solar.alt>0){
  nextCall=acousticStamp+4+Math.random()*7;
  const x=p.x+14*cos(time),z=p.z+14*sin(time);
  for(let j=0;j<3;j++)event(x,z,1800+j*85,j===2?1300:2850,.14,.004,.16*j)
 }
 // 3D Directional Levite harp harmonics & distant silver trumpet near Temple Mount
 if(typeof window._nextTempleSound==='undefined')window._nextTempleSound=0;
 const dTemple=hypot(p.x-4,p.z-55);
 if(acousticStamp>window._nextTempleSound&&dTemple<220&&solar.alt>-.05){
  window._nextTempleSound=acousticStamp+9+Math.random()*11;
  const volT=smooth(220,18,dTemple)*.016;
  if(volT>.0006){
   // Soft modal Levite lyre arpeggio (D Phrygian / ancient Judean scale)
   const notes=[293.66,311.13,349.23,392.0,440.0,523.25];
   for(let k=0;k<4;k++){
    const f=notes[(floor(acousticStamp)+k)%notes.length];
    event(4,65,f,f*.996,.42,volT*(1-k*.14),k*.19);
   }
  }
 }
 // 3D Artisan chisel & market percussion in Craftsmen's Alley, Robinson's Arch & Tyropoeon
 if(typeof window._nextCraftSound==='undefined')window._nextCraftSound=0;
 const dCraft=min(hypot(p.x+506,p.z+161),hypot(p.x+292,p.z+158),hypot(p.x+440,p.z+235));
 if(acousticStamp>window._nextCraftSound&&dCraft<90&&solar.alt>0){
  window._nextCraftSound=acousticStamp+3.5+Math.random()*5;
  const volC=smooth(90,6,dCraft)*.014;
  if(volC>.0004){
   const cx=p.x+8*cos(time*1.3),cz=p.z+8*sin(time*1.3);
   event(cx,cz,1280+Math.random()*320,620,.055,volC,0);
   event(cx,cz,1340+Math.random()*280,680,.05,volC*.8,.21);
  }
 }
}

;
// journey.js
'use strict';
let speaking=null;
const explored=new Set();
try{for(let n of JSON.parse(localStorage.getItem('house.discovery.1')||'[]'))if(sites[n])explored.add(n)}catch{}
function note(from,to,duration,strength=.07,delay=0){
 if(muted||!audio)return;
 let at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+duration);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(strength,at+.016);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(g).connect(volume);o.start(at);o.stop(at+duration)
}
function horseClear(x,z,angle){
 if(footOnly(x,z))return false;
 for(let v of [-1.18,-.56,0,.62,1.46]){
  let a=x+sin(angle)*v,b=z-cos(angle)*v,h=height(a,b);
  if(onMount(a,b)||!valid(a,b,h,.436,2.52)||abs(h-height(x,z))>.86)return false
 }return true
}
function leaveMount(required){
 let a=p.heading;
 for(let [right,front] of [[1.18,0],[-1.18,0],[1.4,.4],[-1.4,.4],[0,1.87],[0,-1.8]]){
   let x=p.x+right*cos(a)+front*sin(a),z=p.z+right*sin(a)-front*cos(a),y=height(x,z,p.y);
   if(!valid(x,z,y)||!sight(p.x,p.z,p.y,x,z))continue;
   restingHorse={x:p.x,y:height(p.x,p.z,p.y),z:p.z,heading:a,phase:0,gait:0,pace:0,idle:true,bank:0,grade:p.grade||0};
   p.x=x;p.z=z;p.y=y;return true
 }
 return required
}
function dismount(warn=false){
 if(warn&&p.riding)leaveMount(true);
 trailSign=0;p.turn=0;p.vy=0;p.grade=0;p.bank=0;p.accel=0;
 p.riding=false;p.pace=0;p.gait=0;p.phase=0;
 $('ride').classList.remove('on');$('ride').setAttribute('aria-label','רכיבה על סוס');$('ride').title='רכיבה (H)';
 if(warn){distance=4.45;running=false;$('run').classList.remove('on');toast('מכאן ממשיכים ברגל')}
}
function toggleRide(){
 if(tour?.auto)guideFoot(false);
 if(p.riding){
   if(!leaveMount(false)){toast('צריך מקום פנוי לצד הסוס');return}
   dismount();running=false;$('run').classList.remove('on');distance=4.45;toast('הסוס מחכה כאן');return
 }
 if(footOnly(p.x,p.z)){toast('הכניסה לאזור הזה ברגל בלבד');return}
 if(sabbathNow()){toast('שבת היום. בשבת לא רוכבים, ממשיכים ברגל.');return}
 if(restingHorse&&hypot(restingHorse.x-p.x,restingHorse.z-p.z)<3.1&&sight(p.x,p.z,p.y,restingHorse.x,restingHorse.z)&&horseClear(restingHorse.x,restingHorse.z,restingHorse.heading)){
  let {x,y,z,heading}=restingHorse;Object.assign(p,{x,y,z,heading});yaw=heading
 }
 if(!horseClear(p.x,p.z,p.heading)){toast('צריך מקום פנוי לסוס');return}
 endChat();note(987,1568,.28,.067);note(1397,1109,.27,.055,.21);
 restingHorse=null;resetMotion();p.riding=true;p.phase=0;p.pace=0;distance=5.47;pitch=clamp(pitch,-.22,-.043);
 $('ride').classList.add('on');$('ride').setAttribute('aria-label','ירידה מהסוס');$('ride').title='ירידה מהסוס (H)';toast('רכיבה · לחיצה נוספת לירידה')
}
$('ride').onclick=toggleRide;
$('riderStart').onclick=()=>rideFromGate(false);
$('guidedRide').onclick=()=>rideFromGate(true);
$('follow').onclick=()=>trailSwitch();
$('diary').onclick=()=>openPanel('journal');
function drawJournal(){
 $('panelTitle').textContent='יומן מסע';
 $('journal').innerHTML='<div class="sub">הבית האחרון · ירושלים</div><p>גילית '+explored.size+' מתוך '+sites.length+' מקומות. עברת '+round(p.pedometer)+' מטרים במסע הנוכחי.</p><p class="muted">המרחקים בקו אווירי. תוכל להיעזר בשיחות עם אנשי העיר כדי למצוא את הדרך.</p>'+sites.map(([name,x,z],i)=>'<div class="entry"><span>'+(explored.has(i)?'◆ ':'◇ ')+name+'</span><span>'+round(hypot(x-p.x,z-p.z))+' מ׳</span></div>').join('')+'<button class="primary" id="diaryMap">מפת העיר</button>';
 $('diaryMap').onclick=()=>openPanel('chart');
 const b=document.createElement('button');b.className='secondary';b.textContent='איגרת להר הזיתים · '+trip.step+' מתוך 7';b.onclick=writeCaravan;$('journal').prepend(b)
}
// Cinematic conversation: the HUD steps aside, letterbox bars come in, and the camera frames the speaker over the player's shoulder.
let cineSaved=null;
(()=>{const c=document.createElement('div');c.id='choices';for(const id of ['asks','asks2','responses'])c.appendChild($(id));$('chat').appendChild(c);
 const bars=document.createElement('div');bars.id='cineBars';bars.innerHTML='<i></i><i></i>';$('world').appendChild(bars)})();
function audioDuck(on){if(!audio||!audio._amb)return;const t=audio.currentTime;for(const g of [audio._amb,audio._duckM])g.gain.setTargetAtTime(on?.5:1,t,on?.12:.6)}
function cineOn(n){audioDuck(true);
 if(!cineSaved)cineSaved={distance,pitch,first};
 document.documentElement.classList.add('cine');
 if(first)changeView(false);
 const a=atan2(n.x-p.x,p.z-n.z),d=hypot(n.x-p.x,n.z-p.z);
 yaw=a+(d<2.2?.6:.45);distance=p.riding?4.2:2.3;pitch=p.riding?.02:.1
}
function cineOff(){audioDuck(false);
 document.documentElement.classList.remove('cine');
 if(cineSaved){distance=cineSaved.distance;pitch=cineSaved.pitch;if(cineSaved.first)changeView(true);cineSaved=null}
}
addEventListener('keydown',e=>{
 if($('chat').hidden||e.repeat||!/^Digit[1-6]$/.test(e.code))return;
 const opts=[...$('choices').querySelectorAll('button')].filter(b=>!b.hidden&&b.offsetParent);
 const b=opts[+e.code.slice(5)-1];if(b){e.preventDefault();b.click()}
});
function endChat(){
 if(speaking)speaking.talk=0;speaking=null;$('chat').hidden=true;$('responses').replaceChildren();cineOff()
}
function interact(){
 if(!speaking&&sealAction())return;
 if(speaking){endChat();return}
 let n=conversationalist;if(!n)return;
 if(tour?.auto)guideFoot(false);
 clearInput();p.pace=0;speaking=n;n.talk=36;n.chat=0;
 let a=atan2(n.x-p.x,p.z-n.z);
 if(!p.riding)p.heading=a;
 cineOn(n);
 $('asks').hidden=$('asks2').hidden=!!n.role;
 $('purse').hidden=$('responses').hidden=!n.role;
 if(n.role){
   $('chat').hidden=false;$('speak').hidden=true;
   if(n.visitor)visitorTalk(n);else roleTalk(n);updateObjective();return
 }
 if(n.group&&n.kind!=='soldier'||n.shepherd){
  $('asks').hidden=$('asks2').hidden=true;
  const P=n.people||'judean',G=n.shepherd?'shepherd':n.group;
  $('speaker').textContent={farmer:'איכר'+({samaritan:' שומרוני',idumean:' אדומי'}[P]||''),publican:'מוכס',villager:'בן הכפר',kid:n.appearance%2?'ילדה':'ילד',bandit:'שודד מן המדבר',pharisee:'פרוש',essene:'איסיי',greek:'יווני מקיסריה',nabatean:'סוחר נבטי',beggar:'עני בשער',shepherd:'רועה'+({samaritan:' שומרוני',idumean:' אדומי'}[P]||'')}[G];
  const L={
   pharisee:['שלום עליך. עליתי להתפלל במקדש. את "שמע ישראל" כבר קראתי עם עלות השחר.','שלום עליך. אנחנו מקפידים על טהרת הפירות. מי שקונה ממני יודע שהם מעושרים.'],
   essene:['שלום. אנחנו מבני האחווה. אצלנו לא נשבעים, ואת הבגד הלבן לובשים עד שיבלה.','שלום. לפני הזריחה לא מדברים אצלנו על חולין. עכשיו כבר מותר, עבור בשלום.'],
   greek:['Χαῖρε! באתי מקיסריה למכור שמן. מעט מדברים כאן יוונית טובה.','Χαῖρε. אצלנו בקיסריה המתח גדול מאוד בין היהודים ליוונים. כאן לפחות השוק שקט.'],
   nabatean:['שְׁלָם. באנו מפטרה עם לבונה ומור. העלייה מיריחו קשה לגמלים.','שְׁלָם. את הבשמים קונים כאן בשביל המקדש. לנו נשאר רק להוריד את המשא.'],
   farmer:{barley:['קוצרים את השעורה. את העומר כבר הביאו למקדש, אז מותר לאכול מהתבואה החדשה.','החום עולה. עד הצהריים צריך לגמור את השורה הזאת.'],wheat:['קציר חיטים. אחרי השבועות נביא את הביכורים לירושלים.','את הפאה בקצה השדה משאירים לעניים, ככתוב.'],thresh:['החמור דש את השיבולים בגורן. בערב, כשהרוח מן הים, נזרה את התבן.','את התבואה סופרים בגורן. המוכסים כבר שואלים כמה יצא.'],vintage:['בוצרים. את הענבים דורכים בגת, והתירוש יורד לבור.','השנה הענבים מתוקים. רק שהמלחמה לא תגיע לכרמים.'],olive:['מוסקים זיתים. האבן כותשת אותם בבית הבד, ואחר כך סוחטים בקורה.','השמן הראשון, הכתית, הולך למנורה במקדש.'],plough:['היורה ירד, אפשר לחרוש ולזרוע.','האדמה רכה אחרי הגשם הראשון. מחר נזרע את החיטה.'],prune:['גוזמים את הגפנים לפני האביב.','זה זמן שקט בשדה. מתקנים את הגדרות ואת הטרסות.']}[n.job||'barley'],
   publican:['עצור. מכס על הסחורה. מה יש לך בשקים? אחד מכל עשרים, לפי החוזה של בית המלך.','אתה בלי משא? אז עבור. אבל אל תחשוב שלא אזכור אותך כשתחזור עם שקים.'],
   bandit:['הדרך הזאת שלנו. שים את הצרור על האבן והמשך ללכת, ואל תסתכל אחורה.','אנחנו לא שודדים, אנחנו אלה שהרומאים גירשו מהשדות. אבל את המעיל שלך בכל זאת תשאיר.'],
   kid:P==='samaritan'?['אבא אמר שמההר רואים את הים. אתה ראית פעם את הים?','הבאר עמוקה עמוקה. זרקתי אבן וספרתי עד שלוש.']:['שמעת את הלויים שרים? אחי הגדול לומד לשיר איתם.','אמא שלחה אותי להביא מים, ואני כבר הולך.','יש לי חמישה אגוזים. רוצה לשחק?','הרבי בבית הספר לימד אותנו היום את האות למ״ד.','ראית את החיילים? אבא אמר לא להתקרב אליהם.'],
   villager:P==='samaritan'?['שלום. מים יש בבאר, ולחם יש אצל השכן. מאיפה אתה בא?','אצלנו עולים להר גריזים. אבל אורח הוא אורח, שב בצל.']:P==='idumean'?['שלום. אבותינו קיבלו את התורה בימי הורקנוס. עכשיו גם אנחנו שומעים על המהומות בעיר.','היונים בשובך השמינו השנה. אם תרצה, אמכור לך זוג.']:['שלום עליך. הבן שלי ירד לירושלים ולא חזר עדיין. ראית שם מהומות?','ברוך הבא. התנור עוד חם, תיקח פת לדרך.','השנה הגשם איחר. בור המים שלנו חצי ריק, אז חוסכים.','אומרים שהמוכסים לא יעלו השנה לכפר. נראה מי יבוא במקומם.','שמור על הדרך. ליד המעלה ראו אנשים עם פגיונות.'],
   beggar:['צדקה, אדוני. אין לי שדה ואין לי מי שיעזור לי.','ברוך אתה. גם פרוטה אחת תביא לחם הערב.'],
   shepherd:P==='samaritan'?['שלום. אנחנו מבני שומרון, ואנחנו עולים להר גריזים, לא לירושלים.','שלום. היהודים העוברים כאן לא תמיד אוהבים אותנו. אבל הדרך פתוחה לכולם.']:P==='idumean'?['שלום. אנחנו אדומים, ומימי הורקנוס אנחנו נימולים ועולים לירושלים כמוכם.','שלום. העדר יורד אל הבאר לפני החום.']:['שלום לך. העדר יורד אל הבאר לפני הצהריים.','שלום. הכלב שומר על הכבשים יותר טוב ממני.']
  }[G];
  $('words').textContent=solar.alt<0?'שלום לך. כבר חשוך, אני ממהר הביתה.':L[n.id%L.length];
  $('chat').hidden=false;$('speak').hidden=true;return
 }
 if(n.kind==='soldier'){
  $('asks').hidden=$('asks2').hidden=true;$('speaker').textContent='חייל עזר מחיל המצב';
  const night=solar.alt<0,lines=persona==='fighter'||window.__gear?.armed()?['עצור. תראה את הידיים. אנחנו מכירים את הפנים שלכם מהשוק. לך מכאן.','שמעת מה שאמרתי? אין התקהלות ליד המצודה. זוז.']:['Χαῖρε. אני מבין קצת ארמית. המשך בדרכך ואל תעמוד ליד השער.','אנחנו מקיסריה. כאן אנחנו רק שומרים על הסדר. עבור.','אל תיגע בחנית, חבר. יש לך עניין כאן?'];
  $('words').textContent=night?'עצור. מי הולך בחושך? ...טוב, עבור, ומהר.':lines[n.id%lines.length];
  $('chat').hidden=false;$('speak').hidden=true;return
 }
 $('speaker').textContent={priest:'כהן',pilgrim:'עולת רגל',merchant:'סוחר',local:'תושב העיר',traveler:'נוסע'}[n.kind];
 if(n.kind!=='priest'){
  let male={pilgrim:'עולה רגל',merchant:'סוחר',local:'תושב העיר',traveler:'נוסע'};
  let female={pilgrim:'עולת רגל',merchant:'סוחרת',local:'תושבת העיר',traveler:'נוסעת'};
  $('speaker').textContent=(n.id%3===1?female:male)[n.kind]
 }
 $('words').textContent=sabbathNow()&&!p.riding?(calWeekday()===5?'שבת שלום. כבר תקעו בשופר, ממהרים הביתה להדליק את הנר.':'שבת שלום. היום נחים. השוק סגור עד צאת השבת.'):p.riding?'שלום לך. בבקשה, האט את הסוס כשאתה עובר בין האנשים.':solar.alt<0?'שלום לך. כבר ירדה החשכה. כדאי להישאר קרוב לאור.':n.kind==='priest'?'שלום לך. הרם את עיניך מעל לפתח ההיכל. אתה רואה את האשכולות?':(window.cityEcon&&cityEcon.reason(n.kind))||(n.kind==='merchant'?'שלום, עובר אורח. השוק כבר פתוח. הגעת מבריכת השילוח?':'שלום עליך. מאין באת לירושלים?');
 $('chat').hidden=false;$('speak').hidden=true
}
$('speak').onclick=interact;$('endChat').onclick=endChat;
$('asks').onclick=()=>{
 let s=current===16?'עלה בחזרה לרחוב המרוצף ופנה צפונה. אחרי דוכני השוק תראה את הפינה הגבוהה של ההר.':current===15?'בצד המערבי של החצר יש חדר עם שושנה בפסיפס. ממולו נמצא פתח הבור.':onMount(p.x,p.z)?'חזור לשער ניקנור ורד במדרגות המעוגלות. מעבר לעזרת הנשים תמצא לוח אבן ועליו כתובת ביוונית.':p.z>330?'טפס בשביל שעולה מזרחה בין הזיתים. מן הרכס אפשר לראות את המקדש כולו.':p.z>70?'צא בשער שבין שני המגדלים. השביל הבהיר יורד אל הקדרון ומשם מטפס להר הזיתים.':p.z< -225?'לך מזרחה דרך בתי העיר העליונה. הגשר שמעל לגיא מוביל להר הבית.':'לך צפונה ברחוב המדורג עד שתראה את קירות ההר. פנה ימינה אל המדרגות הרחבות.';
 $('words').textContent=s;if(speaking)speaking.talk=36
};
$('asks2').onclick=()=>{
 if(!speaking)return;
 speaking.talk=36;
 $('words').textContent=current===16?'אני בודק את מידות השמן. רואה את שני השקעים באבן? לכל אחד נפח משלו.':current===15||current===17?'את מי הגשמים אוספים מהגגות אל הבור בחצר. היום אני מסדר את כלי האבן.':{priest:'היום תורי לעבוד בעזרה. את הידיים והרגליים רוחצים בכיור שבין המזבח לאולם.',merchant:'הגיעו היום תמרים מיריחו. את הכדים שעל הדוכן הביאו אתמול מן ההר.',local:'דרך הסמטאות אפשר להגיע לשוק לפני שיתמלא בעולים מן השילוח.',pilgrim:'יצאנו לדרך לפני כמה ימים. את המקדש ראינו לראשונה מראש ההר.',traveler:'עצרנו בצל הזיתים. נרד חזרה לקדרון כשיתקרר האוויר.'}[speaking.kind]
};
function updateJourney(){
 if(p.riding&&footOnly(p.x,p.z))dismount(true);
 $('ride').hidden=footOnly(p.x,p.z);
 $('ridePanel').hidden=!p.riding;
 if(p.riding){
   const n=round(p.pace*3.6),k=p.pace<.15?'עמידה':p.pace<2.45?'הליכה':p.pace<5.7?'טרוט':'דהרה';
   const info=k+'  ·  '+n+' קמ״ש';
   if($('gait').textContent!==info)$('gait').textContent=info;
   $('follow').hidden=!trailLocation();$('follow').classList.toggle('active',!!trailSign);
   const title=trailSign?'עצירת הרכיבה':'מעקב אחרי השביל';
   if($('follow').textContent!==title)$('follow').textContent=title
 }
 const runAction=p.riding?'דהרה':'ריצה';
 if($('run').title!==runAction){$('run').title=runAction;$('run').setAttribute('aria-label',runAction)}
 if(speaking&&(p.pace>.25||hypot(p.x-speaking.x,p.z-speaking.z)>4.1))endChat();
 if(!speaking&&tracking){
   const target=townsfolk[tradeName()];
   if(target&&activeWalker(target)&&hypot(p.x-target.x,p.z-target.z)<3.13&&sight(p.x,p.z,p.y,target.x,target.z))conversationalist=target
 }
 $('speak').hidden=!!speaking||!conversationalist||p.pace>2;
 const link=conversationalist?.role?'שיחה עם '+conversationalist.name:'שיחה';
 if($('speak').textContent!==link)$('speak').textContent=link;
 updateObjective();
 for(let i=0;i<sites.length;i++){
   if(explored.has(i))continue;
   let [name,x,z]=sites[i];
   if(hypot(x-p.x,z-p.z)<(i>=18?5:i===17?2.25:i===16?4:i===15?5:i===10?3:i===1?7:14)){
    explored.add(i);try{localStorage.setItem('house.discovery.1',JSON.stringify([...explored]))}catch{}
    if(time>2&&!speaking&&!trailSign){toast('◆  '+name+' · נוסף ליומן');[392,493.88,587.33].forEach((v,j)=>note(v,v,.58,.045,.109*j))}
   }
 }
}
addEventListener('resize',()=>{clearInput();prev='';if(panel.open&&panel.className==='chart')paintMap()});
addEventListener('orientationchange',clearInput)

function startEastRide(guided,back=false){
 visit(back?31:14);
 if(!autoLook||first)setLens('follow',false,false);
 const z=back?1510:guided?744:855,x=roadEast(z);
 yaw=p.heading=atan2(roadEast(z+(back?-3:3))-x,back?3:-3);
 Object.assign(p,{x,z,y:height(x,z)});
 toggleRide();if(!p.riding)return;
 trailEnd=1510;distance=guided?4.45:3.24;pitch=-.065;
 if(guided)trailSwitch(back?-1:1);
 else{yaw=p.heading+1.31;freeLook=4}
 updatePlace();paintHUD()
}
$('vineRide').onclick=()=>startEastRide(true);
$('meetHorse').onclick=()=>startEastRide(false);
$('ridgeBeyond').onclick=()=>startEastRide(true);

try{
 const coat=localStorage.getItem('house.livery');
 if(['flax','bay','ash'].includes(coat))livery=coat
}catch{}
$('livery').value=livery;
$('livery').onchange=e=>{
 livery=e.target.value;
 try{localStorage.setItem('house.livery',livery)}catch{}
 prev=''
};

;
// stable.js
'use strict';
const stable=$('stable'),gaits=[0,1.5,3.9,9.8];
let stage,stageLock=false,stageRenderer,studioTime=0,angle=1.99,elevation=.094,studyZoom=1,targetPace=1.5,lastStudio=0,studyFocus=0;
const model={x:-335,z:96,y:0,pace:0,phase:0,gait:0,accel:0,heading:0,study:true};
function makeStream(){
 dynamic=streamMesh;dynamic.used=0;const shadows=liveShadows;liveShadows=true;
 try{horse(model,studioTime);const v=dynamic.v.subarray(0,dynamic.used);v.opaque=v.length;return v}
 finally{dynamic=null;liveShadows=shadows}
}
// Bin the moving mesh by finish so the whole rider fits in four draw calls.
// The main game and this viewer share a single gait, reins, skin and cloth model.
function makeDisplay(T,renderer){
 const world=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.045,75);
 world.background=new T.Color(0xefd6ae);world.fog=new T.Fog(0xefd6ae,6,18);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const key=new T.DirectionalLight(0xffe1b8,3.12);
 key.position.set(3.1,5.2,-2.8);key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.009;key.shadow.bias=-.00032;
 Object.assign(key.shadow.camera,{top:3.36,bottom:-2,left:-3.3,right:3.3,far:17});key.shadow.camera.updateProjectionMatrix();
 const rim=new T.DirectionalLight(0xffe6c2,2.08);rim.position.set(-3,2,2);
 world.add(key,rim,new T.HemisphereLight(0xeaf7ff,0xdaaa87,1.76));
 const texture=document.createElement('canvas');texture.width=texture.height=256;
 const c=texture.getContext('2d'),d=c.createImageData(256,256);
 for(let j=0;j<65536;j++){
   let i=j*4,x=j%256,y=j>>8,grain=225+13*sin(j*4.702)+6*cos(x*.44+y*.73)+5*sin(x*9+y);
   d.data.set([grain,grain,grain,255],i)
 }
 c.putImageData(d,0,0);let mat=new T.CanvasTexture(texture);
 mat.wrapS=mat.wrapT=T.RepeatWrapping;mat.colorSpace=T.SRGBColorSpace;mat.repeat.set(26,26);
 const earth=new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshStandardMaterial({color:0xbc9a77,map:mat,roughness:.97}));
 earth.rotation.x=-PI/2;earth.receiveShadow=true;world.add(earth);
 for(let [r,h,y,col]of [[2.29,.12,-.084,0x947356],[2.235,.018,-.018,0xc8954c],[2.201,.012,-.007,0xd8bc96]]){
  let ring=new T.Mesh(new T.CylinderGeometry(r,r,h,120),new T.MeshStandardMaterial({color:col,roughness:.85}));
  ring.position.y=y;ring.receiveShadow=true;world.add(ring)
 }
 earth.position.y=-.138;
 const parts=[[.49,.02],[.84,0],[.318,.68],[.53,.036]].map(([roughness,metalness])=>{
   let g=new T.BufferGeometry(),m=new T.Mesh(g,new T.MeshStandardMaterial({roughness,metalness,side:T.DoubleSide,vertexColors:true}));
   m.frustumCulled=false;m.receiveShadow=m.castShadow=true;world.add(m);return {m,g,n:0,cap:0}
 });
 const bin=id=>id===29||id===9?2:id===22||id===23?0:id===30||id===32?3:1;
 let lw=0,lh=0;
 const linear=Float32Array.from({length:256},(_,i)=>Math.pow(i/255,2.17));
 return (v,dx,dy,dz,cy,cz,fh,w,h)=>{
  if(lw!==w||lh!==h){renderer.setSize(w,h,false);lw=w;lh=h}
  for(let a of parts)a.n=0;
  for(let i=0;i<v.length;i+=30)parts[bin(v[i+8])].n+=9;
  for(let a of parts){
   if(a.n>a.cap){
    if(a.cap){a.g.dispose();a.g=a.m.geometry=new T.BufferGeometry()}
    a.cap=Math.ceil(a.n/900)*900;
    for(let name of ['position','color','normal'])a.g.setAttribute(name,new T.BufferAttribute(new Float32Array(a.cap),3))
   }
   a.g.setDrawRange(0,a.n/3);a.stride=0;a.m.visible=!!a.n
  }
  for(let i=0;i<v.length;i+=30){
   let part=parts[bin(v[i+8])],attrs=part.g.attributes,P=attrs.position.array,C=attrs.color.array,N=attrs.normal.array;
   for(let j=i;j<i+30;j+=10){
    const off=part.stride,n=v[j+9];
    P[off]=v[j]-model.x;P[off+1]=v[j+1]-model.y;P[off+2]=v[j+2]-model.z;
    N[off]=((n>>16)-127)/126;N[off+1]=((n>>8&255)-127)/126;N[off+2]=((n&255)-127)/126;
    for(let k=0;k<3;k++)C[off+k]=linear[clamp(round(v[j+5+k]),0,255)];
    part.stride+=3
   }
   // The game emits double-sided triangles with explicit outward normals.
   // Match winding so Three's back-face normal reversal remains correct.
   let k=part.stride-9,ax=P[k+3]-P[k],ay=P[k+4]-P[k+1],az=P[k+5]-P[k+2],bx=P[k+6]-P[k],by=P[k+7]-P[k+1],bz=P[k+8]-P[k+2];
   if((ay*bz-az*by)*N[k]+(az*bx-ax*bz)*N[k+1]+(ax*by-ay*bx)*N[k+2]<0){
    for(let j=k;j<k+3;j++)for(let a of [P,N,C]){let x=a[j];a[j]=a[j+3];a[j+3]=x}
   }
  }
  for(let a of parts)if(a.n)for(let b of Object.values(a.g.attributes))b.needsUpdate=true;
  cam.position.set(dx,cy+dy,cz+dz);cam.lookAt(0,cy,cz);cam.aspect=w/h;cam.fov=360/PI*Math.atan(fh);cam.updateProjectionMatrix();
  renderer.render(world,cam)
 }
}
function directMode(){
 stage=null;$('stage').hidden=true;$('tech').textContent=gpu?'WebGL 2':'תצוגת תוכנה';
 if(!stageLock)stageRenderer?.dispose()
}
async function prepareStudio(){
 if(stage||stageLock)return;
 if(portable){directMode();return}
 stageLock=true;
 try{
  const T=await import('./vendor/three.js');
  const renderer=new T.WebGPURenderer({canvas:$('stage'),antialias:true,powerPreference:'high-performance'});
  await renderer.init();stageRenderer=renderer;stage=makeDisplay(T,renderer);
  $('tech').textContent='Three.js · '+(renderer.backend.isWebGPUBackend?'WebGPU':'WebGL 2')
 }catch{directMode()}
}
function inspectRider(){
 clearInput();endChat();clockOpen(false);panel.close();
 model.y=height(model.x,model.z);lastStudio=0;
 stable.showModal();document.body.classList.add('studying');prepareStudio()
}
function studioFrame(now){
 if(!stable.open||document.hidden)return;
 if(!stage&&!gpu&&lastStudio&&now-lastStudio<70)return;
 const dt=lastStudio?min(.125,(now-lastStudio)/1000):0;lastStudio=now;
 const m=model;studioTime+=dt;m.accel=clamp((targetPace-m.pace)*5,-7,7);
 m.pace+=dt*m.accel;m.gait=smooth(.06,1.18,m.pace);
 let phase=m.phase;m.phase+=dt*TAU*m.pace/strideLength(m.pace);
 if(m.pace>.2)for(let k=0;k<4;k++){
  const step=TAU*hoofCycle(m.pace,k);
  if(floor((m.phase-step)/TAU)!==floor((phase-step)/TAU))hoofSound(k%2?1:-1,'earth',0,k>1,m)
 }
 let w=innerWidth,h=innerHeight,aspect=w/h,fh=.335,scale=min(devicePixelRatio,sqrt((portable?(gpu?940000:340000):stage||gpu?2050000:730000)/(w*h)));
 let W=round(w*scale),H=round(h*scale);
 let [cy,cz,r]=[[1.285,-.17,2.05],[1.843,-1.177,.75],[2.192,-.088,.68]][studyFocus];
 let dist=r/min(1,aspect)/fh/studyZoom,dx=dist*sin(angle)*cos(elevation),dy=dist*sin(elevation),dz=dist*cos(angle)*cos(elevation);
 const v=makeStream();
 if(stage){
  try{stage(v,dx,dy,dz,cy,cz,fh,W,H);$('stage').hidden=false;return}catch{directMode()}
 }
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const c=camAt(m.x+dx,m.y+cy+dy,m.z+cz+dz,-angle,-elevation,fh,aspect);
 render(c,visible(c),v,studioTime)
}
stable.onclose=()=>{document.body.classList.remove('studying');simMark=performance.now();prev='';clearInput()};
$('lookHorse').onclick=inspectRider;$('backWorld').onclick=()=>stable.close();
$('rideOut').onclick=()=>{stable.close();chooseTime(563);rideFromGate(true)};
const orbit=$('orbit');let orbitDrag;
orbit.onpointerdown=e=>{orbit.setPointerCapture(e.pointerId);orbitDrag=[e.clientX,e.clientY]};
orbit.onpointermove=e=>{
 if(!orbitDrag)return;
 angle-=(e.clientX-orbitDrag[0])*.008;elevation=clamp(elevation+(e.clientY-orbitDrag[1])*.006,-.11,.77);orbitDrag=[e.clientX,e.clientY]
};
orbit.onlostpointercapture=()=>orbitDrag=null;
orbit.onwheel=e=>{e.preventDefault();studyZoom=clamp(studyZoom*Math.exp(-e.deltaY*.0012),.78,2.25)};
for(let attr of ['pace','focus'])for(let b of stable.querySelectorAll('[data-'+attr+']'))b.onclick=()=>{
 const n=+b.dataset[attr];
 if(attr==='pace')targetPace=gaits[n];else{studyFocus=n;studyZoom=1;angle=n===2?PI-.41:n===1?2.21:1.99;elevation=.077}
 for(let a of stable.querySelectorAll('[data-'+attr+']'))a.setAttribute('aria-pressed',String(a===b))
}

;
// caravan.js
"use strict";
class Caravan {
    static goods = ['jug', 'bread', 'strap', 'water', 'letter', 'seal'];
    static names = { jug: 'כד חרס', bread: 'כיכר לחם', strap: 'רצועה ארוגה', water: 'כד מים', letter: 'איגרת חתומה', seal: 'חותם הזית' };
    static offers = { potter: 'jug', baker: 'bread', weaver: 'strap' };
    static prices = { jug: 4, bread: 2, strap: 3, water: 0, letter: 0, seal: 0 };
    static topics = ['הזמנה מן הקדר', 'לחם לדרך', 'מלאכת האריגה', 'שאיבת מים', 'בחצר האגנים', 'חציית הקדרון', 'איגרת על ההר', 'חותם הזית'];
    state = { stage: 0, coins: 6, taken: 0, earned: 0, goods: { jug: 0, bread: 0, strap: 0, water: 0, letter: 0, seal: 0 } };
    constructor(raw) {
        if (!raw)
            return;
        try {
            const o = JSON.parse(raw);
            const sane = (a, max = 1000000) => Number.isSafeInteger(a) && a >= 0 && a <= max;
            if (!sane(o.stage, 7) || !sane(o.coins) || !sane(o.taken) || !sane(o.earned) || !Caravan.goods.every(g => sane(o.goods[g], 100)))
                return;
            if (o.stage > 0 && o.stage < 4 && !o.goods.jug || o.stage >= 2 && o.stage < 5 && !o.goods.bread || o.stage === 3 && !o.goods.strap || o.stage === 4 && !o.goods.water || o.stage >= 5 && o.stage < 7 && !o.goods.letter || o.stage === 7 && !o.goods.seal)
                return;
            this.state = o;
        }
        catch { /* Start with a fresh bag if saved data is incomplete. */ }
    }
    get step() { return this.state.stage; }
    get title() { return Caravan.topics[this.step]; }
    count(g) { return this.state.goods[g]; }
    keep(g) {
        const n = this.step;
        return Number((g === 'bread' && n >= 2 && n <= 4) || (g === 'jug' && n > 0 && n < 4) || (g === 'strap' && n === 3));
    }
    trade(n, direction) {
        const g = Caravan.offers[n];
        if (!g || ![1, -1].includes(direction))
            return false;
        const s = this.state, cost = direction === 1 ? Caravan.prices[g] : 1 - Caravan.prices[g];
        if (direction === 1 && (s.coins < cost || this.count(g) >= 12) || direction === -1 && this.count(g) <= this.keep(g))
            return false;
        s.coins -= cost;
        s.goods[g] += direction;
        if (cost > 0)
            s.taken += cost;
        else
            s.earned -= cost;
        if (g === 'bread' && s.stage === 1 && direction === 1)
            s.stage++;
        if (s.stage === 2 && s.goods.strap)
            s.stage++;
        return true;
    }
    move(action, actor) {
        const s = this.state, g = s.goods, n = this.step;
        const credit = (k) => { s.coins += k; s.earned += k; };
        if (action === 'accept' && n === 0 && actor === 'potter') {
            g.jug++;
            credit(2);
        }
        else if (action === 'bake' && n === 1 && actor === 'baker') {
            g.bread++;
        }
        else if (action === 'weave' && n === 2 && actor === 'weaver') {
            g.strap++;
        }
        else if (action === 'draw' && n === 3 && actor === 'keeper' && g.jug && g.strap) {
            g.jug--;
            g.strap--;
            g.water++;
        }
        else if (action === 'give' && n === 4 && actor === 'host' && g.water && g.bread) {
            g.water--;
            g.bread--;
            g.letter++;
            credit(4);
        }
        else if (action === 'cross' && n === 5 && actor === 'ford' && g.letter) {
            // The rider must reach the ford before delivering the letter.
        }
        else if (action === 'finish' && n === 6 && actor === 'guide' && g.letter) {
            g.letter--;
            g.seal++;
            credit(6);
        }
        else
            return false;
        s.stage++;
        if (s.stage === 1 && g.bread)
            s.stage++;
        if (s.stage === 2 && g.strap)
            s.stage++;
        return true;
    }
}

;
// journeyStory.js
'use strict';
const questSave='last-house.caravan.10';
let savedBag,canRemember=true;
try{savedBag=localStorage.getItem(questSave)}catch{canRemember=false}
let trip=new Caravan(savedBag),tracking=trip.step>0&&trip.step<7;
const tasks=[
 ['potter','פגשו את חנניה הקדר בסמטת בעלי המלאכה. הוא זקוק למישהו שייקח כד אל חצר האגנים.','אל הקדר'],
 ['baker','קנו כיכר מיואל בדוכן שמול הקדר, או עזרו לו תמורת לחם.','אל האופה'],
 ['weaver','בסוף הסמטה מחכה שלומציון. בקשו ממנה רצועה לקשירת הכד.','אל האורגת'],
 ['keeper','לכו אל פיר המים באמצע הסכר בין בריכות בית חסדא. מתתיה יעזור לכם לשאוב מים.','אל פיר המים'],
 ['host','הביאו את המים והלחם למרים בחצר האגנים. מהסכר פנו דרומה בסוף הסטיו והקיפו את החומה.','אל מרים'],
 ['ford','רכבו מגדה לגדה בערוץ הקדרון בדרך להר הזיתים. תוכלו לצאת מהשער ברכיבה מודרכת ולכוון את הסוס בכל רגע.','לרכיבה בנחל'],
 ['guide','מסרו את האיגרת לאלעזר ליד התצפית בהר הזיתים. אם אתם עדיין רוכבים, המשיכו במעלה השביל.','אל התצפית'],
 ['end','אלעזר קיבל את האיגרת. חותם הזית נשאר בתרמילכם, מזכרת מהמסע מירושלים אל ההר.','חזרה אל הרחוב']
];
const speeches={
 potter:'הכד הזה נועד למרים. תוכל לקחת אותו אליה? הנה שתי פרוטות עבור כיכר אצל יואל, מולי. אחר כך תצטרך רצועה כדי להוריד את הכד למים.',
 baker:'כיכר אחת בשביל מרים? היא יצאה מהתנור ממש עכשיו. אפשר לשלם, ואפשר לעזור לי להכין את הכיכר הבאה.',
 weaver:'אם תגיד לי מה מותח את חוטי השתי בנול שמאחוריי, אתן לך רצועה בשביל הכד.',
 keeper:'הגעתם בזמן. העבירו את הרצועה דרך הידיות וקשרו אותה לחבל. כעת נוכל להוריד את הכד אל הפיר.',
 host:'חנניה שלח אותך? הנח כאן את הכד ואת הכיכר. אחי אלעזר במטע שעל ההר. יש לי איגרת בשבילו, תוכל להעביר לו אותה?',
 guide:'זה כתב ידה של אחותי! היא מזמינה את המשפחה כולה לארוחה בירושלים. קח את חותם הזית שלי בשכר טרחתך.'
};
function saveBag(){
 try{localStorage.setItem(questSave,JSON.stringify(trip.state));canRemember=true}catch{canRemember=false}
}
function tradeName(){return tasks[trip.step][0]}
function setActor(role){
 const n=townsfolk[role];if(!n)return false;
 if(!marketOpen())chooseTime(556);
 const [,,,,,,,i,x,z]=locals[role];
 visit(i);if(!first)changeView(true);
 Object.assign(p,{x,z,y:height(x,z),pace:0,heading:atan2(n.x-x,z-n.z)});
 yaw=p.heading;pitch=clamp(atan2(n.y+1.4*n.s-p.y-1.62,hypot(n.x-x,n.z-z)),-.48,.22);
 n.angle=atan2(x-n.x,n.z-z);n.look=0;
 updatePlace();conversationalist=n;interact();return true
}
function startObjective(){
 endThread();
 sealTarget="";cancelRelay();stopScan();
 const role=tradeName();
 if(role==='end'){streetStart();return}
 tracking=true;endChat();stopTour();
 if(role==='ford'){
  if(!marketOpen())chooseTime(582);
  rideFromGate(true);if(p.riding){running=true;$('run').classList.add('on')}
 }else setActor(role)
}
function packText(){
 return Caravan.goods.filter(g=>trip.count(g)>0).map(g=>Caravan.names[g]+(trip.count(g)>1?' × '+trip.count(g):'')).join(' · ')||'התרמיל ריק'
}
function writeQuest(){
 const s=trip.state,n=s.stage;
 $('panelTitle').textContent='איגרת להר הזיתים';
 const view=$('quests');view.replaceChildren();
 const item=(tag,txt,cls)=>{let el=document.createElement(tag);el.textContent=txt;el.className=cls||'';view.append(el);return el};
 item('span',n===7?'המסע הושלם':'משימה '+(n+1)+' מתוך 7','muted');
 const list=item('div','','steps');
 for(let k=0;k<7;k++)list.appendChild(document.createElement('i')).className=k<n?'done':k===n?'active':'';
 item('h2',trip.title);item('p',tasks[n][1]);
 const option=(title,fn,cls='primary')=>{let b=item('button',title,cls);b.onclick=fn;return b};
 option('לכל המשימות',adventureBook,'secondary');
 option(tasks[n][2]+(n<7&&!marketOpen()?' · בבוקר':''),startObjective);
 if(n<7)option(tracking?'הסתרת היעד מהמסך':'סימון היעד בעולם',()=>{sealTarget="";tracking=!tracking;stopTour();panel.close();updateObjective()},'secondary');
 item('h3','התרמיל שלי');item('div',s.coins+' פרוטות','wallet');item('p',packText());
 item('p','שעות המסחר במשחק הן 06:00 עד 18:00. המחירים והדמויות נועדו לסיפור. '+(canRemember?'ההתקדמות נשמרת בדפדפן הזה.':'אין אפשרות לשמור כשהאחסון חסום.'),'muted');
 if(n>0)option('התחלה מחדש',()=>{
   view.replaceChildren();item('p','לאפס את המשימות, התרמיל והמטבעות? המקומות שגילית יישמרו.');
   option('איפוס המסע',()=>{trip=new Caravan();saveBag();tracking=false;writeQuest()});
   option('ביטול',writeQuest,'secondary')
 },'resetTask')
}
function stories(){
 if(speaking)endChat();
 openPanel('quests');adventureBook()
}
function roleTalk(n,msg='',quiz=''){
 let role=n.role,focus=role===tradeName(),g=Caravan.offers[role],area=$('responses');
 if(speaking!==n)return;
 n.talk=180;area.replaceChildren();$('speaker').textContent=n.name+' · '+n.job;
 $('words').textContent=msg||(focus?speeches[role]:locals[role][10]);
 $('purse').textContent=trip.state.coins+' פרוטות · '+packText();
 function opt(label,fn,cls=''){
  const b=document.createElement('button');b.textContent=label;b.className=cls;
  b.onclick=()=>{if(speaking!==n)return;n.talk=180;fn()};area.appendChild(b)
 }
 function committed(text,old){
   saveBag();note(620,622,.2,.036);if(old!==trip.step){
     tracking=trip.step<7;note(933,930,.42,.043,.105);stopTour()
   }
   roleTalk(n,text);updateObjective()
 }
 function action(a,text){
  const old=trip.step;
  if(trip.move(a,role))committed(text,old)
 }
 function sale(sign){
  let old=trip.step;
  if(!trip.trade(role,sign))return roleTalk(n,'אין די מטבעות או מקום בתרמיל. אפשר לעזור לי בעבודה או למכור לי סחורה פנויה.');
  committed(sign>0?'קיבלת '+Caravan.names[g]+'. דרך צלחה!':'תודה, אוסיף את זה למדף.',old)
 }
 if(quiz){
  if(quiz==='bake'){
   opt('על הדופן החמה',()=>action('bake','יפה, דופן התנור אופה את הלחם במהירות. הנה הכיכר למרים.'));
   opt('בתוך הגחלים',()=>roleTalk(n,'כך הבצק ייחרך. הבט בתנור וחשוב היכן כדאי להצמיד את הכיכר.','bake'))
  }else{
   opt('משקולות החרס',()=>action('weave','בדיוק. המשקולות מושכות את החוטים מטה. הנה רצועה חזקה בשביל הכד.'));
   opt('מקל הערב',()=>roleTalk(n,'המקל מעביר את חוט הערב מצד לצד. חפש את מה שתלוי בתחתית הנול.','loom'))
  }
  return
 }
 if(role==='clothier')opt(seal.won?'מרוץ השליחים':'חותם האורגים',seal.won?relayPage:openMystery,'taskAction');
 if(focus){
  if(role==='potter')opt('אקח את הכד',()=>action('accept','תודה. שמור היטב על שתי הידיות. הזדקקנו לשלושה ניסיונות עד שהן יצאו שלמות.'),'taskAction');
  if(role==='baker'){
    opt('קניית לחם · 2 פרוטות',()=>sale(1),'taskAction');
    opt('עזרה באפייה',()=>roleTalk(n,'על איזה חלק של התנור תצמיד את הבצק?','bake'))
  }
  if(role==='weaver')opt('אנסה לענות',()=>roleTalk(n,speeches[role],'loom'),'taskAction');
  if(role==='keeper')opt('לשאוב מים',()=>action('draw','הכד מלא. השאר את הרצועה קשורה לחבל. מרים מחכה בחצר שממזרח לבריכה הדרומית.'),'taskAction');
  if(role==='host')opt('למסור את המים והלחם',()=>action('give','קח ארבע פרוטות ואת האיגרת החתומה. צא ברכיבה מן השער המזרחי וחצה את הקדרון.'),'taskAction');
  if(role==='guide')opt('מסירת האיגרת',()=>action('finish','תודה לך! הנה שש פרוטות וחותם זית. הישאר כאן עוד רגע. בשקיעה האור צובע את ירושלים בזהב.'),'taskAction')
 }else if(tracking&&trip.step<7)opt(tasks[trip.step][2],startObjective,'taskAction');
 if(g){
  if(!(role==='baker'&&focus))opt('קנייה · '+Caravan.names[g]+' ב־'+Caravan.prices[g],()=>sale(1));
  if(trip.count(g)>trip.keep(g))opt('מכירה · '+(Caravan.prices[g]-1)+' מטבעות',()=>sale(-1))
 }
 if(role==='guide'&&trip.step===7)opt('לראות את השקיעה',()=>{endChat();chooseTime(times.set-28);visit(14);changeView(true)});
 opt('על המלאכה',()=>roleTalk(n,(window.cityEcon&&cityEcon.reason(role))||locals[role][10]));
 opt(trip.step===7?'המסע הושלם':'המשימות שלי',stories)
}
function updateObjective(){
 if(sealHud())return;
 if(revoltHud())return;
 const n=trip.step,r=tradeName();
 if(!tracking||speaking||tour||n===7){$('goal').hidden=true;return}
 const a=r==='ford'?[roadEast(333),333]:locals[r].slice(2,4);
 const d=hypot(p.x-a[0],p.z-a[1]);
 let label=(!marketOpen()?'סגור · ': '')+tasks[n][2]+' · '+ceil(d)+' מ׳';
 if($('goalLabel').textContent!==label)$('goalLabel').textContent=label;
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(a[0]-p.x,p.z-a[1]))+'rad)';
 $('goal').hidden=false
}
let crossedFrom=0,sawChannel=false;
function fordCheck(){
 if(trip.step!==5||!p.riding||p.x< -385||p.x>268){
  crossedFrom=0;sawChannel=false;return
 }
 if(p.pace<.2)return;
 if(inChannel(p.x,p.z)){sawChannel=!!crossedFrom;return}
 const side=Math.sign(p.z-333);
 const complete=sawChannel&&side===-crossedFrom;
 sawChannel=false;crossedFrom=side;
 if(complete&&trip.move('cross','ford')){
   saveBag();note(526,701,.32,.05);toast('חצית את הקדרון · האיגרת בדרך להר')
 }
}
function storyMarker(ctx,x,z,s){
 if(tour)return;
 if(sealTarget&&hints){
   let [X,Z]=sealPlaces[sealTarget];
   ctx.save();ctx.translate(x+Z*s,z-X*s);ctx.rotate(PI/4);ctx.fillStyle='#ffcf6b';ctx.strokeStyle='#3f2515';ctx.lineWidth=2;ctx.fillRect(-6,-6,12,12);ctx.strokeRect(-6,-6,12,12);ctx.restore();return
 }
 if(!tracking||trip.step===7)return;
 const r=tradeName(),[X,Z]=r==='ford'?[roadEast(333),333]:locals[r].slice(2,4);
 ctx.save();ctx.translate(x+Z*s,z-X*s);ctx.rotate(PI/4);ctx.fillStyle='#ffcc64';ctx.strokeStyle='#5a300f';ctx.lineWidth=2;
 const h=s===1?16:8;ctx.fillRect(-h,-h,h*2,h*2);ctx.strokeRect(-h,-h,h*2,h*2);ctx.restore()
}
$('goal').onclick=$('questMenu').onclick=$('adventure').onclick=stories;

;
// seal.js
'use strict';
// A small persistent world mystery. Each location can be discovered on its own.
const sealKey='house.seal.1';
const decodeSeal=raw=>{
 let s;try{s=JSON.parse(raw)}catch{}
 let bits=(Number(s?.bits)||0)&3;
 return {bits,won:bits===3&&s?.won===true,started:!!bits||!!s?.started,best:typeof s?.best==='number'&&s.best>0?s.best:0}
};
let seal=decodeSeal(null),sealStored=true;
try{seal=decodeSeal(localStorage.getItem(sealKey))}catch{sealStored=false}
sealWon=seal.won;
let lookingFromRoof=false,alignedSince=null,savedLook=null,relay=null,sealTarget='',hints=true;
const sealPlaces={roof:[-79,-346,'גג האורגים'],water:[-139,-248,'המזרקה'],shop:[-58.01,-349.15,'יוסף סוחר האריגים']};
function saveSeal(){
 sealWon=seal.won;
 try{localStorage.setItem(sealKey,JSON.stringify(seal));sealStored=true}catch{sealStored=false}
}
function chime(finish=false){
 (finish?[293.66,440,587.33,659.25,880]:[329.63,440,659.25]).forEach((f,i)=>note(f,f,.55,.036,.106*i))
}
function bySeal(which){
 const [x,z]=sealPlaces[which];return !p.riding&&hypot(p.x-x,p.z-z)<(which==='water'?4.55:which==='shop'?3.35:3.1)&&abs(p.y-height(x,z))<1.3
}
function availableAction(){
 if(courier||speaking||relay||p.riding||p.pace>2.3)return '';
 if(lookingFromRoof)return 'ביטול תצפית';
 if(!seal.won&&bySeal('roof')&&!(seal.bits&1))return 'לתצפית על ההיכל';
 if(!seal.won&&bySeal('water')&&!(seal.bits&2))return 'בחינת המזרקה';
 if(bySeal('shop')&&!seal.won&&(!seal.started||seal.bits===3))return seal.bits===3?'פתיחת התיבה':'הסוד של יוסף';
 return ''
}
function sealAction(){
 if(courier?.done&&!speaking&&hypot(p.x-courier.x,p.z-courier.z)<3.1){threadFinish(true);return true}
 if(!availableAction())return false;
 if(lookingFromRoof)stopScan();
 else if(bySeal('roof'))startScan();
 else if(bySeal('water'))waterRiddle();
 else if(seal.bits===3)openCoffer();
 else openMystery();
 return true
}
function startScan(){
 if(!bySeal('roof'))return;
 stopTour();clearInput();p.pace=0;lookingFromRoof=true;alignedSince=null;
 savedLook={first,pitch,distance};
 if(!first)changeView(true);pitch=.015;$('aim').hidden=false;
 toast('כוונו את העיגול להיכל והשאירו אותו במרכז')
}
function stopScan(){
 if(!lookingFromRoof)return;
 lookingFromRoof=false;$('aim').hidden=true;
 if(first!==savedLook.first)changeView(savedLook.first);
 distance=savedLook.distance;pitch=savedLook.pitch;alignedSince=null
}
function checkFocus(){
 if(!bySeal('roof')||!first||speaking){stopScan();return}
 const off=deltaTurn(yaw,atan2(-p.x,p.z+17)),vertical=pitch-atan2(23-p.y-1.62,hypot(p.x,p.z+17));
 const target=abs(off)<.069&&abs(vertical)<.091;
 if(!target)alignedSince=null;
 else if(alignedSince===null)alignedSince=time;
 let f=target?clamp((time-alignedSince)/1.22,0,1):0;
 $('aim').style.setProperty('--sweep',360*f+'deg');
 $('gaze').textContent=target?'הישארו במרכז':abs(off)>.068?(off>0?'הביטו ימינה':'הביטו שמאלה'):(vertical>0?'הביטו למטה':'הביטו למעלה');
 if(f>=1){stopScan();earnMark(1)}
}
function earnMark(bit){
 if(seal.won||seal.bits&bit||!bySeal(bit===1?'roof':'water'))return;
 seal.bits|=bit;seal.started=true;saveSeal();chime();stopTour();
 const next=seal.bits===3?'shop':bit===1?'water':'roof';
 const page=sheetPage(bit===1?'קו הגגות':'שירת המים');
 page.add('div',bit===1?'◆  גפן':'◆  שישה זרמים','clue');
 page.add('p',bit===1?'מול ההיכל, על האבן בקצה הגג, חרוט אשכול ענבים. לידו נחקקו המילים ״הפרי ראשון, המים אחריו״.':'מבעד לששת הקילוחים אתם מבחינים בסימן מוכר על שפת האגן. על שבר חרס לצדו מופיעות שש נקודות.');
 page.add('p',seal.bits===3?'שני הסימנים בידיכם. עכשיו אפשר לפענח את חותם התיבה בדוכן האריגים.':'הרמז נרשם ביומן. אפשר להמשיך אליו גם מאוחר יותר.','muted');
 page.go('המשך אל '+sealPlaces[next][2],()=>pursue(next));
 page.go('המשך שיטוט חופשי',freeRoam,'secondary')
}
// Construct directions through the two branches, using the nearest point on
// each segment. No step of this guide advances the mystery or moves the player.
const streetAxis=[-55,-356,'רחוב האורגים',2.5];
function joinTrail(dest){
 const roads={roof:[streetAxis,...routes[5].nodes],water:[streetAxis,...routes[4].nodes],shop:[streetAxis,[-55,-349.15,'מול דוכן האריגים',2.6],[-58.01,-349.15,'דוכן האריגים',2.25]]};
 let best=Infinity,branch='',at=0;
 for(let [key,nodes] of Object.entries(roads)){
  for(let i=1;i<nodes.length;i++){
   let [a,b]=nodes[i-1],[x,z]=nodes[i],u=x-a,v=z-b,t=clamp(((p.x-a)*u+(p.z-b)*v)/(u*u+v*v),0,1);
   let d=hypot(p.x-a-u*t,p.z-b-v*t);
   if(d<best){best=d;branch=key;at=i}
  }
 }
 if(best>12)return null;
 if(dest===branch)return roads[dest].slice(at);
 const exit=roads[branch].slice(0,at).reverse().map(([x,z,,r])=>[x,z,branch==='roof'&&x<-65?'אל המדרגות':branch==='water'&&z>-302?'יציאה מהחצר':'אל הרחוב',max(1.85,r)]);
 return exit.concat(roads[dest].slice(1))
}
function freeRoam(){
 stopTour();sealTarget='';tracking=false;revoltTracking=false;panel.close();updateObjective()
}
function pursue(dest){
 stopTour();endChat();tracking=false;seal.started=true;saveSeal();sealTarget=dest;panel.close();
 const nodes=joinTrail(dest);
 if(hints&&nodes&&!bySeal(dest)){tour={route:{nodes},at:0,mystery:true};updateTour()}
 if(!hints)toast('ללא סימונים · הרמזים ביומן');
 else if(!nodes)toast('היעד מסומן בכיוון האווירי במפה');
 updateObjective()
}
function sealHud(){
 if(courier){threadHUD();return true}
 let action=availableAction();
 if(action){$('speak').hidden=false;$('speak').textContent=action}
 if(relay){
  $('goal').hidden=true;return true
 }
 if(!sealTarget||tour||speaking||!hints||lookingFromRoof)return false;
 const [x,z,label]=sealPlaces[sealTarget],d=hypot(x-p.x,z-p.z);
 $('goalLabel').textContent=bySeal(sealTarget)?'הגעתם · '+label:label+' · '+ceil(d)+' מ׳';
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(x-p.x,p.z-z))+'rad)';
 $('goal').hidden=false;return true
}
function sheetPage(title){
 endChat();if(!panel.open||panel.className!=='quests')openPanel('quests');
 const view=$('quests');view.replaceChildren();panel.scrollTop=0;$('panelTitle').textContent=title;
 function add(tag,label,cls=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=label;view.append(el);return el
 }
 const go=(text,fn,cls='primary')=>{const el=add('button',text,cls);el.onclick=fn;return el};
 return {view,add,go}
}
function waterRiddle(msg=''){
 if(!bySeal('water'))return;
 let page=sheetPage('הסימן שבמים');
 page.add('p',msg||'שמועה מספרת שמספר הנקודות בחותם כמספר קילוחי המים. כמה קילוחים נשפכים אל הבריכה?');
 const row=page.add('div','','menurow');
 for(let n of [4,5,6,7])row.append(page.go(String(n),()=>n===6?earnMark(2):waterRiddle('הסימנים שעל החרס אינם מתאימים. הביטו שוב, גם בקצוות האגן.'),''));
 page.go('מבט על כל המזרקה',()=>{
  panel.close();changeView(true);yaw=atan2(-133.8-p.x,p.z+248);pitch=.044;toast('סרקו את האגן מימין לשמאל')
 },'secondary')
}
function openCoffer(){
 if(!bySeal('shop')||seal.bits!==3||seal.won)return;
 const {add,go}=sheetPage('תיבת האורגים');
 add('p','שתי טבעות מסתובבות על מכסה עץ הזית. לחצו על כל אחת כדי לשנות את הסימן, ואז הטביעו את החותם.');
 let fruit=0,count=3;
 let holder=add('div','','coffer');
 const glyph=['תמר','רימון','גפן','זית'];
 const dial=(label,fn)=>{
   const b=document.createElement('button');b.setAttribute('aria-label',label);b.onclick=()=>{fn();paint();note(204,130,.084,.04)};holder.append(b);return b
 };
 let a=dial('שינוי הפרי',()=>fruit=(fruit+1)%4),b=dial('שינוי מספר הנקודות',()=>count=count%8+1);
 const err=add('div','','wallet');err.setAttribute('aria-live','polite');
 function paint(){a.textContent=glyph[fruit];b.textContent='•'.repeat(count)+'\n'+count;a.title=glyph[fruit];b.title=String(count);err.textContent='״הפרי ראשון, המים אחריו״'}
 paint();
 go('הטבעת החותם',()=>{
   if(fruit!==2||count!==6){err.textContent='הטבעות נעצרו. '+(fruit!==2?'זכרו את החריטה בגג.':'זכרו את מספר הזרמים בחצר.');note(164,98,.3,.035);return}
   if(!bySeal('shop')||seal.won)return;
   seal.won=true;saveSeal();chime(true);sealTarget='';stopTour();
   const win=sheetPage('חותם האורגים');
   win.add('div','◆   התיבה נפתחה','clue');
   win.add('p','מתחת לאריג מקופל נמצא חותם המשפחה. יוסף מצמיד לגלימתכם סיכת אשכול ומפקיד בידיכם את מסלול השליחים מן הגג אל הגשר.');
   win.go('למסלול השליחים',relayPage);win.go('בחזרה לרחוב',()=>{panel.close();if(first)changeView(false)},'secondary')
 });
 go('עיון ברמזים',openMystery,'secondary')
}
function openMystery(){
 const {go,add}=sheetPage('חותם האורגים');
 add('span',seal.won?'הושלם  ◆  סיכת אשכול':(seal.bits&1)+(seal.bits>>1)+' מתוך 2 רמזים  ·  בכל סדר','muted');
 add('p',seal.won?'חותם המשפחה שוב בידי יוסף. הסיכה מחוברת לגלימתכם בשתי הדמויות.':persona==='fighter'?'שמעון, גלה מי יכול לפתוח את התיבה שהופקדה אצלנו לפני סגירת השערים. רק בני הבית הכירו את שני הסימנים.':'חנוך, הגיעה אליי תיבה חתומה של משפחת אורגים. הם השאירו סימן בגג מול ההיכל וסימן בחצר שבה המים שרים. עזור לי לפתוח אותה.');
 if(!seal.won&&hypot(p.x+55,p.z+356)>15&&!joinTrail('roof'))go('מעבר לרחוב האורגים',()=>{chooseTime(552);westStart();openMystery()},'secondary');
 if(seal.bits&1)add('div','◆  גפן · הפרי ראשון','clue');
 else go('לגג האורגים',()=>pursue('roof'));
 if(seal.bits&2)add('div','◆  שישה זרמים · המים אחריו','clue');
 else go('אל חצר המזרקה',()=>pursue('water'));
 if(!seal.won&&seal.bits===3)go(bySeal('shop')?'פתיחת התיבה':'לחזור אל יוסף',()=>bySeal('shop')?openCoffer():pursue('shop'));
 if(!seal.won){
  add('p','המדרגות לגג נמצאות בקצה המערבי של הרחוב. לחצר פנו דרומה לפני הגשר, ואז מזרחה במורד. אפשר לגלות את הסימנים גם ללא מעקב.','muted');
  go(hints?'כיבוי רמזי הדרך':'הפעלת רמזי הדרך',()=>{hints=!hints;if(tour?.mystery)stopTour();openMystery()},'secondary')
 }else go('מרוץ השליחים',relayPage);
 go('שיטוט חופשי',freeRoam,'secondary');go('לכל המשימות',adventureBook,'secondary')
}

// The revolt of 66 CE, for Shimon the fighter. The events and places follow
// Josephus, Jewish War book 2. Shimon is Simon bar Giora (War 2.521, 4.503).
const revoltSave='house.revolt.66';
let revolt={step:0},revoltTracking=false;
try{const v=JSON.parse(localStorage.getItem(revoltSave)||'null');if(v&&Number.isInteger(v.step))revolt=v}catch{}
const revoltSteps=[
 {title:'הפסקת קרבן הקיסר',when:'קיץ 66, חודש אב',site:1,r:22,
  goal:'אל עזרת ישראל',
  brief:'אלעזר בן חנניה, סגן הכוהנים, שכנע את הכוהנים העובדים בעבודה שלא לקבל עוד קרבן מנוכרי. בכך הופסק הקרבן שהוקרב לשלום הקיסר, ומעשה זה היה ליסוד המלחמה. לכו אל עזרת ישראל, מול המזבח.',
  done:'בעזרה הצטופפו כוהנים ואנשי העיר. ראשי העם והכוהנים הגדולים ניסו לשכנע את המורדים לחזור בהם, אך אלה לא שעו להם. העיר נחלקה: אנשי השלום ישבו בעיר העליונה, והמורדים החזיקו במקדש ובעיר התחתונה.',
  cite:'מלחמת היהודים ב׳ 409–424'},
 {title:'שריפת הארכיון',when:'אב 66',site:36,r:26,
  goal:'אל בית הכוהן הגדול',
  brief:'המורדים, ועמם הסיקריים, פרצו אל העיר העליונה. הם הציתו את בית חנניה הכוהן הגדול ואת ארמונות אגריפס וברניקי, ושרפו את ארכיון העיר כדי להשמיד את שטרי החוב. לכו אל בית הכוהן הגדול ברובע ההרודיאני.',
  done:'האש אחזה בבתי העשירים. שטרי החוב עלו בעשן, ואנשי השלום נמלטו אל הארמון ואל המחילות.',
  cite:'מלחמת היהודים ב׳ 425–429'},
 {title:'כיבוש אנטוניה',when:'למחרת, ט״ו באב',site:9,r:28,
  goal:'אל מצודת אנטוניה',
  brief:'למחרת תקפו המורדים את מצודת אנטוניה שבפינת הר הבית. אחרי מצור של יומיים כבשו אותה, הרגו את חיל המצב הרומי והעלו אותה באש. לכו אל המצודה.',
  done:'אנטוניה בוערת. הדרך מן המקדש אל הארמון המלכותי פתוחה.',
  cite:'מלחמת היהודים ב׳ 430'},
 {title:'המצור על המגדלים',when:'אב–אלול 66',site:37,r:30,
  goal:'אל מגדלי פצאל והיפיקוס',
  brief:'מנחם בן יהודה הגלילי הגיע ממצדה עם נשק מבית הנשק של הורדוס, ועמד בראש המצור על ארמון הורדוס. חיילי המלך יצאו בהסכם, והרומאים נסוגו אל שלושת המגדלים: היפיקוס, פצאל ומרים. לכו אל המגדלים שבפינה הצפונית־מערבית של העיר העליונה.',
  done:'הרומאים, בפיקודו של מטיליוס, ביקשו להיכנע. יוסף בן מתתיהו מספר שהמורדים הפרו את הבטחתם וטבחו בהם, יום שחור שהביא אבל על העיר.',
  cite:'מלחמת היהודים ב׳ 431–456'},
 {title:'קסטיוס גאלוס בהר הצופים',when:'סתיו 66',lat:31.7925,lon:35.244,r:70,
  goal:'אל הר הצופים',
  brief:'קסטיוס גאלוס, נציב סוריה, עלה על ירושלים עם הלגיון השנים עשר. ליד גבעון יצאו נגדו היהודים, ובראשם הגיבורים שיוסף מונה בשמם: מונבז וקנדי, קרובי מלך חדייב, ניגר הפרואי ושילא הבבלי. שמעון בר גיורא התנפל על מאסף הצבא במעלה בית חורון ושלל בהמות משא רבות. אחר כך חנה קסטיוס על הר הצופים, מצפון לעיר. הוא תקף את החומה הצפונית של המקדש, ואז נסוג לפתע. צאו מן העיר אל הר הצופים.',
  done:'מן ההר נראה המחנה הרומי מתקפל. הצבא נסוג בדרך גבעון ובית חורון, והמורדים יוצאים בעקבותיו.',
  cite:'מלחמת היהודים ב׳ 517–545'},
 {title:'המארב במעלה בית חורון',when:'ח׳ במרחשוון',lat:31.8875,lon:35.087,from:[31.8855,35.112],r:90,
  goal:'אל בית חורון התחתונה',
  brief:'במורד בית חורון הצר הותקף הצבא הרומי מכל עבר. הרומאים נטשו את כלי המצור ואת המשא. רדו במעלה מבית חורון העליונה אל בית חורון התחתונה.',
  done:'לפי יוסף נפלו כחמשת אלפים ושלוש מאות רגלים וארבע מאות ושמונים פרשים. כלי המצור שננטשו הובאו לירושלים, והמורדים שבו אל העיר בשירה.',
  cite:'מלחמת היהודים ב׳ 546–555'},
 {title:'אספה בהר הבית',when:'סוף 66',site:2,r:30,
  goal:'אל הר הבית',
  brief:'בשובם הביא אלעזר בן שמעון את שלל הרומאים ואת כספם. המורדים התכנסו במקדש ובחרו מפקדים למלחמה: יוסף בן גוריון וחנן הכוהן הגדול לירושלים, ויוסף בן מתתיהו לגליל. חזרו אל הר הבית.',
  done:'המלחמה רק החלה. ארבע שנים אחר כך תעמוד ירושלים במצור. כאן מסתיים מסעו של שמעון בר גיורא בשנת 66. ארבע שנים אחר כך יהיה ממנהיגי ירושלים הנצורה, ובשנת 71 יובל ברומא בתהלוכת הניצחון של אספסיאנוס וטיטוס.',
  cite:'מלחמת היהודים ב׳ 562–568'}
];
function revoltTarget(st){return st.site!=null?[sites[st.site][1],sites[st.site][2]]:landGame(st.lat,st.lon)}
function saveRevolt(){try{localStorage.setItem(revoltSave,JSON.stringify(revolt))}catch{}}
function revoltGo(){
 const st=revoltSteps[revolt.step];if(!st)return;
 if(persona!=='fighter')chooseRole('fighter',false);
 {const dd=[[4,8],[4,14],[4,15],[5,1],[6,30],[7,8],[8,1]][revolt.step];if(dd)setDate(dd[0],dd[1])}
 sealTarget='';tracking=false;stopTour();revoltTracking=true;
 if(st.site!=null){visit(st.site===2?4:st.site===37?7:st.site===36?15:st.site===9?2:3);}
 else if(st.from)travelLand('בית חורון העליונה',st.from[0],st.from[1]);
 else visit(14);
 panel.close();updateObjective()
}
function revoltPage(msg){
 const {add,go}=sheetPage('מסע המרד · שנת 66');
 const n=revolt.step,st=revoltSteps[n];
 add('span','שמעון בר גיורא · לוחם יהודי','muted');
 const list=add('div','','steps');for(let k=0;k<revoltSteps.length;k++)list.appendChild(document.createElement('i')).className=k<n?'done':k===n?'active':'';
 if(msg){add('h3',msg.title);add('p',msg.done);add('div','יוסף בן מתתיהו, '+msg.cite,'clue')}
 if(!st){add('h2','המסע הושלם');add('p','האירועים והמקומות לפי יוסף בן מתתיהו. כל הדמויות הנזכרות כאן הן דמויות היסטוריות.','muted');
  go('התחלה מחדש',()=>{revolt={step:0};saveRevolt();revoltPage()},'secondary');go('בחזרה ליומן',adventureBook,'secondary');return}
 add('span','פרק '+(n+1)+' מתוך '+revoltSteps.length+' · '+st.when,'muted');add('h2',st.title);add('p',st.brief);
 go(st.goal,revoltGo);
 go(revoltTracking?'הסתרת היעד':'סימון היעד בעולם',()=>{revoltTracking=!revoltTracking;sealTarget='';tracking=false;panel.close();updateObjective()},'secondary');
 add('p','האירועים והמקומות לפי יוסף בן מתתיהו, מלחמת היהודים ספר ב׳. כל הדמויות הנזכרות כאן הן דמויות היסטוריות.','muted');
 go('בחזרה ליומן',adventureBook,'secondary')
}
function revoltHud(){
 const st=revoltSteps[revolt.step];
 if(!revoltTracking||!st||tour||speaking)return false;
 const [x,z]=revoltTarget(st),d=hypot(p.x-x,p.z-z);
 if(d<st.r){
  revolt.step++;saveRevolt();revoltTracking=revolt.step<revoltSteps.length;note(933,930,.42,.043,.105);
  toast(st.title+' · הושלם');revoltPage(st);return true
 }
 const label=st.goal+' · '+(d>2000?(d/1000).toFixed(1)+' ק״מ':ceil(d)+' מ׳');
 if($('goalLabel').textContent!==label)$('goalLabel').textContent=label;
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(x-p.x,p.z-z))+'rad)';
 $('goal').hidden=false;return true
}
function adventureBook(){
 const {add,go}=sheetPage('יומן המשימות');
 add('span',persona==='fighter'?'שמעון בר גיורא  ·  לוחם יהודי':'חנוך  ·  עולה רגל יהודי','muted');
 if(courier){threadPage();return}
 if(relay){go('חזרה למרוץ',()=>panel.close());go('סיום המרוץ',()=>{cancelRelay();adventureBook()},'secondary');return}
 const card=(text,meta,fn)=>{
   const b=go(text,fn,'questCard'),span=document.createElement('small');span.textContent=meta;b.append(span)
 };
 card('מסע המרד · שנת 66',revolt.step>=revoltSteps.length?'הושלם · לפי יוסף בן מתתיהו':'לוחם יהודי · פרק '+(revolt.step+1)+' מתוך '+revoltSteps.length,()=>revoltPage());
 card('מסעות',parcelState===4?'האבדה בדרך · הושלם':'עלייה לרגל, סיפורי דרך ורכיבה אוטומטית',passageMenu);
 card('חותם האורגים',seal.won?'הושלם · סיכת אשכול':'תצפית וחידת סביבה · '+((seal.bits&1)+(seal.bits>>1))+' מתוך 2 רמזים',openMystery);
 card('החוט הכחול',threadWon?'הושלם · ציצת צמר לתיק':'מעקב בסמטה · היטמעות בקהל',threadPage);
 card('איגרת להר הזיתים','מסחר, מלאכה ורכיבה · '+trip.step+' מתוך 7 תחנות',writeQuest);
 card('מרוץ השליחים',seal.won?seal.best?'שיא אישי · '+seal.best.toFixed(1)+' שניות':'אתגר ריצה מהגג אל הגשר':'ייפתח עם מציאת חותם האורגים',seal.won?relayPage:openMystery);
 add('p','בכל שלב אפשר לעזוב את הדרך ולחזור. הדמויות, המשימות והסיפורים בדיוניים. '+(sealStored&&canRemember?'ההתקדמות נשמרת בדפדפן הזה.':'אחסון הדפדפן חסום.'),'muted');
 if(tracking||sealTarget||tour)go('שיטוט ללא הכוונה',freeRoam,'secondary');
 go('התרמיל שלי · '+trip.state.coins+' פרוטות',writeQuest,'secondary')
}
// Timed foot courier route. Start on the first step, count only active game
// time, and reject map jumps and mounts instead of recording a shortcut.
const raceGates=[
 [-79,-355,'בין האריגים',2.8],[-76,-375,'ראש המדרגות',2.4],[-55,-375,'אל הרחוב',3.05],
 [-55,-349,'מול הסוחר',3.15],[-55,-322,'מעבר לדוכנים',3.16],[-55,-301,'פתח הגשר',4.8],[-55,-272,'סיום בגשר',4.8]
];
function relayPage(){
 if(!seal.won)return;
 const {go,add}=sheetPage('מרוץ השליחים');
 add('p','רדו מגג האורגים דרך המדרגות, חצו את הרחוב ועברו בין דגלי הבד עד אמצע הגשר. השעון מתחיל בצעד הראשון. נסו לרדת מ־40 שניות.');
 if(seal.best)add('div','שיא אישי · '+seal.best.toFixed(1)+' ש׳','clue');
 add('p','בשבע התחנות עוברים ברגל לפי הסדר. רכיבה ומעבר מהיר יפסיקו את המרוץ.','muted');
 go('הגעה לגג וזינוק',startRelay);go('בחזרה ליומן',adventureBook,'secondary')
}
function cancelRelay(){
 if(!relay)return;
 relay=null;stopTour();$('raceTime').hidden=true;toast('המרוץ הופסק')
}
function startRelay(){
 if(!seal.won)return;
 cancelRelay();sealTarget='';tracking=false;visit(28);changeView(false);pitch=-.12;yaw=p.heading=0;
 running=true;$('run').classList.add('on');distance=3.4;
 relay={t:null,d:p.pedometer,x:p.x,z:p.z,gate:0};
 tour={route:{nodes:raceGates},at:0,race:true};updateTour();tickSeal();toast('צאו לדרך')
}
function tickSeal(){
 runThread();
 if(lookingFromRoof)checkFocus();
 if(!relay)return;
 if(p.riding||hypot(p.x-relay.x,p.z-relay.z)>4||tour&&!tour.race)return cancelRelay();
 relay.x=p.x;relay.z=p.z;
 if(relay.t===null&&p.pedometer>relay.d+.047)relay.t=time;
 const elapsed=relay.t===null?0:time-relay.t;
 if(tour&&tour.at>=relay.gate)relay.gate=tour.at;
 $('raceTime').hidden=false;$('raceTime').textContent=(relay.gate+1)+' / 7   ·   '+elapsed.toFixed(1);
 if(!tour){
   if(relay.gate!==6||p.pedometer-relay.d<132||hypot(p.x+55,p.z+272)>5.1||elapsed<=0)return cancelRelay();
   const record=seal.best===0||elapsed<seal.best;
   if(record){seal.best=elapsed;saveSeal()}
   relay=null;$('raceTime').hidden=true;chime(true);
   const {go,add}=sheetPage(record?'שיא אישי חדש':'השליחות הושלמה');
   add('div',elapsed.toFixed(1)+' שניות','clue');
   add('p',(elapsed<40?'הגעתם לפני סגירת השער. ':'')+'שיא אישי · '+seal.best.toFixed(1)+' שניות');
   go('מרוץ נוסף',startRelay);go('להמשיך מהגשר',freeRoam,'secondary')
 }
}
function signalPosts(t,cam){
 if(!relay)return;
 const [x,z,,r]=raceGates[relay.gate];if(hypot(x-cam.x,z-cam.z)>55)return;
 for(let s of [-1,1]){
  const X=x+s*(relay.gate===2?0:r*.84),Z=z+s*(relay.gate===2?r*.72:0),y=height(X,Z);
  beam([X,y,Z],[X,y+2.93,Z],.048,0x5e341e,5,6);
  let pt=(i,k)=>[X-s*i*.069,y+2.8-k*(.72-i*.028)-.076*sin(i*.33),Z+i*.018*sin(i*.91-6*t)];
  for(let j=0;j<10;j++)for(let k of [0,.5]){
    const a=pt(j,k),b=pt(j+1,k),c=pt(j+1,k+.5),d=pt(j,k+.5),col=j===1||j===8?0xffedc0:0xca571a;
    face(a,b,c,d,col,21);face(d,c,b,a,col,21)
  }
 }
}
$('goal').onclick=()=>{if(courier)threadPage();else if(sealTarget)openMystery();else writeCaravan()};
function writeCaravan(){endChat();openPanel('quests');writeQuest()}
$('stopTour').onclick=()=>{if(relay)cancelRelay();else{sealTarget='';stopTour()}};

;
// courier.js
'use strict';
// A self-contained, optional street encounter. A friendly apprentice has
// hidden a gift. The street stays open, including other traders and crowds.
let courier=null,threadWon=false;
try{threadWon=localStorage.getItem('house.blue')==='1'}catch{}
function threadPage(){
 const {add,go}=sheetPage('החוט הכחול');
 if(courier){
  go('חזרה למעקב',()=>panel.close());
  go('הפסקת המעקב',()=>{endThread();adventureBook()},'secondary');
  return
 }
 add('span',threadWon?'הושלם · אפשר לנסות שוב':'משימת מעקב · רחוב האורגים','muted');
 add('p','שולייתו של יוסף נושא מתנה לאחותו. הוא מתערב שאיש לא יצליח לעקוב אחריו עד למקום המפגש. חפשו כתונת זהובה ופקעת צמר כחולה ביד.');
 add('p','לכו אחריו במרחק של כ־8 עד 15 מטרים. כשהוא מביט לאחור, שמרו מרחק או עמדו ליד אחד העוברים והשבים כדי להיטמע בקהל. הישארו ברגל.','muted');
 go('לרחוב האורגים ולהתחלת המעקב',startThread);
 go('חזרה ליומן',adventureBook,'secondary')
}
function startThread(){
 endChat();westStart();chooseTime(560);sealTarget='';tracking=false;
 courier={x:-55.35,z:-346.5,t:time,wait:0,look:0,stage:0,turn:PI,phase:0,gait:0,notice:0,lost:0,done:false,walking:false,begin:p.pedometer};
 distance=3.64;pitch=-.04;
 toast('חפשו את פקעת הצמר הכחולה')
}
function endThread(){courier=null;$('goal').hidden=true}
function threadFinish(ok){
 endThread();
 if(ok){threadWon=true;try{localStorage.setItem('house.blue','1')}catch{}chime(true)}
 const {add,go}=sheetPage(ok?'המתנה הגיעה':'השוליה והפקעת');
 if(ok){
  add('div','◆  חוט ארוג בכחול','clue');
  add('p','״עקבת אחריי עד הגשר!״ השוליה מחייך וקושר חוט כחול לתיק שלכם. לידו אחותו פותחת את האריג שהכין לה.');
  go('להמשיך אל הגשר',()=>panel.close())
 }else{
  add('p','הפעם השוליה ניצח בהתערבות. נסו להישאר כעשרה מטרים מאחוריו. כשהוא עוצר ומסתובב, התרחקו עוד מעט או עמדו ליד עובר אורח.');
  go('לנסות שוב',startThread)
 }
 go('חזרה לשיטוט',freeRoam,'secondary')
}
function runThread(){
 const n=courier;if(!n)return;
 if(p.riding){endThread();toast('המעקב הסתיים עם העלייה לסוס');return}
 const dt=clamp(time-n.t,0,.33);n.t=time;
 if(n.done)return;
 if(!n.walking){if(p.pedometer-n.begin<.15)return;n.walking=true}
 const route=[-337,-321,-308,-298];
 if(n.wait>0){
   n.wait=max(0,n.wait-dt);n.look=n.wait>.51?1:0;
   n.gait=max(0,n.gait-5*dt);
   if(!n.wait)n.stage++
 }else{
   const s=min(route[n.stage]-n.z,dt*(1.36+.085*cos(time)));
   n.z+=s;n.x=-55.35+.85*sin((n.z+346.5)*.21);n.phase+=s*TAU/1.43;n.gait=min(1,n.gait+5*dt);
   if(n.z>=route[n.stage]){
     if(n.stage===3){n.done=true;n.look=1;n.turn=0;n.gait=0;chime();return}
     n.wait=2.72;n.look=1;note(330,277,.3,.027)
   }
 }
 n.turn+=clamp(deltaTurn(n.turn,n.look?0:PI),-dt*4.6,dt*4.6);
 const d=hypot(p.x-n.x,p.z-n.z);
 n.cover=p.pace<.86&&crowd.some(a=>activeWalker(a)&&hypot(p.x-a.x,p.z-a.z)<2.75&&abs(a.y-p.y)<1.4);
 const front=cos(deltaTurn(n.turn,atan2(p.x-n.x,n.z-p.z)))>.43;
 const close=d<3.85||(d<9.5&&front&&n.look&&!n.cover);
 n.notice=clamp(n.notice+dt*(close?.54:-.37),0,1);
 n.lost=d>20?n.lost+dt:0;
 if(n.notice>=1||n.lost>4.8)threadFinish(false)
}
function threadHUD(){
 const n=courier,d=hypot(p.x-n.x,p.z-n.z);
 let label=n.done?'גשו אל השוליה':!n.walking?'התחילו ללכת':n.lost?'המרחק גדל':n.notice>.01?'חשיפה '+round(n.notice*100)+'%':n.cover?'נטמעתם בקהל':n.look?'השוליה מסתובב':'החוט הכחול';
 $('goalLabel').textContent=label+' · '+ceil(d)+' מ׳';
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(n.x-p.x,p.z-n.z))+'rad)';
 $('goal').hidden=!!speaking;
 if(n.done&&!speaking&&d<3.1){$('speak').textContent='מפגש עם השוליה';$('speak').hidden=false}
}
function drawThread(t){
 let n=courier;if(!n)return;
 const a={x:n.x,y:height(n.x,n.z),z:n.z,angle:n.turn,phase:n.phase,gait:n.gait,s:.98,color:0xbb823d,appearance:8,courier:true,close:true,wave:n.done?.76:0};
 const b=n.done&&{x:-53.31,y:height(-53.31,-297.52),z:-297.52,angle:-PI*.43,phase:0,gait:0,s:.96,color:0x69917e,appearance:7,close:true};
 if(window.__THREE_ACTIVE__){if(b)visibleCrowd.unshift(b);visibleCrowd.unshift(a);return} // real 3D rigs, not the old low-poly figure
 person(a.x,a.y,a.z,a.angle,a.phase,a.gait,a.s,a.color,false,t,8,a);
 if(b)person(b.x,b.y,b.z,b.angle,0,0,b.s,b.color,false,t,7,b)
}

;
// passages.js
'use strict';
// All waypoints refer to traversable ground. Only selecting a departure
// or an explicitly saved checkpoint places the player at a new start.
const parcelKey='house.journey.parcel.1';
let parcelState=0,paceChoice=false,rememberParcel=true;
try{
 const n=Number(localStorage.getItem(parcelKey));
 if(Number.isInteger(n)&&n>=0&&n<=4)parcelState=n
}catch{rememberParcel=false}
const roadMeetings=['alexandria','herald','brother'];
const roadStops=[1,routes[0].nodes.findIndex(q=>q[0]===-693),routes[0].nodes.findIndex(q=>q[0]===-312&&q[1]===-56)];
const westVoices={...routes[3],nodes:[
 [-55,-331,'לוקיוס הסופר',1.09],[-55,-315,'מלכו מפטרה',1.09],routes[3].nodes[0],
 [-55,-269,'תמר מקירנה',1.1],...routes[3].nodes.slice(1)
]};
const westernStops={0:'rome',1:'caravaner',3:'cyrene'};
const streetStories={
 rome:['לקראת החג העתקתי רשימות סחורה ביוונית. היום ביקשו ממני שלושה סוחרים לבדוק שוב את סכומי המס. כל אחד שמע שמועה אחרת.','מה אומרים על הנציב?','יש מי שחושש מפלורוס ויש מי שמבקש רק לעבור את החג בשקט. אני כותב במסמך מה ששילמו לי, את השמועות אני משאיר ברחוב.'],
 caravaner:['מפטרה הבאתי שקיקי בשמים. בדרך אני מחשב כמה מקום יישאר על הבהמות בחזרה. כאן מציעים לי בדי צמר.','איך אתם מבינים זה את זה?','בבית ואצל הקונים לא תמיד מדברים באותה לשון. כשמגיעים אל המחיר אני מניח את המטבעות על השולחן ומונה אותם לפניו.'],
 cyrene:['אצלנו בקירנה קראנו יחד על ירושלים. כעת אנחנו כאן, וכל המשפחה נעצרת בכל כמה צעדים לראות מה מסתתר בין הגגות.','איפה תלונו הלילה?','בן דודי הקדים אותנו לחפש מקום לאורחים ליד בית הכנסת. הוא אמר שאוכל לשאול ביוונית איך מגיעים לשם.'],
 alexandria:['שמי יהודית. הגענו מאלכסנדריה דרך הים. אחי אמר שנישאר יחד, אבל מאז שעצרנו ליד המידות שבשוק כבר איבדתי אותו פעמיים.','מה ראית בשוק?','אדם אחד ביקש מידה של שמן, והמוכר הראה לו את השקע באבן. טוב שיש מידה שמוכרת לכולם.'],
 herald:['כשיש המון ברחוב, מה שאבד לאחד נמצא אצל אחר. עמוד כאן רגע ותשמע כמה אנשים מחפשים זה את זה.','איך מחזירים אבדה?','המוצא מודיע מה מצא. מי שאיבד צריך למסור סימן שהמוצא השאיר בסוד.'],
 brother:['מהמדרגות האלה אנחנו עולים אל ההר. חיכיתי כאן לאחותי כדי שנעלה יחד.','מאין הגעתם?','מאלכסנדריה. אמי ביקשה שנזכור כל מדרגה כדי שנוכל לספר לה בבית.']
};
function recordParcel(step){
 if(step<=parcelState)return;
 parcelState=step;
 try{localStorage.setItem(parcelKey,String(step))}catch{rememberParcel=false}
 chime(step>=3)
}
function finishProcession(){
 if(parcelState===3){
  recordParcel(4);toast('האבדה בדרך · סיכת השושנה על התיק שלך')
 }
}
function passageMenu(){
 const {add,go}=sheetPage('מסעות');
 if(tour&&!tour.race){
   go('המשך מהנקודה הנוכחית',()=>{panel.close();running=paceChoice;$('run').classList.toggle('on',running);guideFoot(true)});
   go('סיום המסע והמשך בטיול חופשי',freeRoam,'secondary')
 }
 const row=add('div','','menurow travelPace');
 function pace(label,quick){
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(quick===paceChoice));
  b.onclick=()=>{paceChoice=quick;passageMenu()};row.append(b)
 }
 pace('הליכה',false);pace('ריצה',true);
 function option(title,summary,route,fn){
  const b=go(title,fn,'questCard roadCard'),info=document.createElement('small');
  if(route){
    let [,x,z]=sites[route.start],metres=0;
    for(let [u,v] of route.nodes){metres+=hypot(u-x,v-z);x=u;z=v}
    summary+=' · כ־'+round(metres)+' מ׳'
  }
  info.textContent=summary;b.append(info)
 }
 add('p','בוחרים מסע והדמות יוצאת לדרך. אפשר לגרור את המבט, לעצור בדרך או לקחת שליטה בתנועה. במקלדת לחצו R להמשך.','muted');
 add('h3','סיפורים בדרך');
 if(parcelState<4){
   const task=['פגישה עם יהודית בשוק','המשך מהשוק אל המכריז','המשך מהמכריז אל שערי חולדה','המשך משערי חולדה אל העזרה'][parcelState];
   option('האבדה בדרך',task+' · '+parcelState+' מתוך 4',null,()=>takePassage(0,true))
 }else add('div','האבדה בדרך הושלמה · סיכת השושנה על התיק','clue');
 option('קולות ברחוב האורגים','שלושה מפגשים בדרך לגשר ולמקדש',westVoices,()=>takePassage(3,true));
 add('h3','מסלולים רצופים');
 for(let [i,name,label] of [[0,'עלייה לרגל','מהבריכות בדרום דרך שערי חולדה למקדש'],[3,'דרך הגשר הגדול','מרחוב האורגים לעזרת ישראל'],[1,'בית בעיר העליונה','החצר, בור המים וחדר הפסיפס'],[2,'בריכות בית חסדא','על הסכר ולחצר האגנים'],[4,'הדרך למזרקה','במורד הגיא אל חצר ההסבה'],[5,'מעל גגות האורגים','מדרגות האבן ותצפית אל ההיכל']]){
  option(name,label,routes[i],()=>takePassage(i))
 }
 add('h3','על גב הסוס');
 option('רכיבה להר הזיתים','דרך הקדרון והמטעים · כ־990 מ׳',null,()=>rideFromGate(true));
 option('דרך הכרמים','מהר הזיתים דרך השומרה ומדרגות האבן עד לבאר',null,()=>startEastRide(true));
 option('מהבאר לירושלים','רכיבה ארוכה דרך המטעים, הר הזיתים ומעבר הקדרון',null,()=>startEastRide(true,true));
 option('מול חומות ירושלים','רכיבה חזרה מהר הזיתים לשער המזרחי',null,()=>{visit(14);changeView(false);toggleRide();if(p.riding)trailSwitch(-1)});
 add('p','בכתובת תאודוטוס מירושלים מתוארת ביוונית גם לינה לאורחים. סיפור הסל שואב השראה ממסורת מאוחרת על הכרזת אבדות. המיקום של נתן והמפגש עם סוחר מפטרה הם חלק מהעלילה. מקורות לכל תחנה מופיעים בלחיצה על שם המקום.','muted');
 add('p','המסעות מתחילים בנקודת היציאה המסומנת. הסיפורים מתרחשים בבוקר מדומיין של חג ב־66 לספירה. השיחות והדמויות בדיוניות.'+(rememberParcel?'':' השמירה זמינה במפגש הנוכחי בלבד.'),'muted');
 go('משימות ותרמיל',stories,'secondary')
}
function takePassage(i,story=false){
 if(story){chooseTime(532);feast=true;$('festival').checked=true}
 tracking=false;beginTour(i);
 if(!autoLook||first)setLens('follow',false,false);
 running=paceChoice;$('run').classList.toggle('on',running);
 tour.story=story?(i===3?'west':'lost'):'';
 if(tour.story==='west')tour.route=westVoices;
 if(tour.story==='lost'&&parcelState>0&&parcelState<4){
  const at=roadStops[parcelState-1],[x,z]=tour.route.nodes[at],[X,Z]=tour.route.nodes[at+1];
  Object.assign(p,{x,z,y:height(x,z),heading:atan2(X-x,z-Z)});
  yaw=p.heading;tour.at=at+1;updatePlace()
 }
 guideFoot(true);updateTour();toast('המסע התחיל · תנועה ידנית תשהה את ההליכה')
}
function meetPilgrim(at){
 if(tour.waiting)return true;
 let west=tour.story==='west',role=west?westernStops[at]:roadMeetings[roadStops.indexOf(at)];
 if(!role)return false;
 if(!west&&role!==roadMeetings[parcelState])return false;
 const n=townsfolk[role];
 if(!n||hypot(p.x-n.x,p.z-n.z)>3.14)return false;
 tour.waiting=role;guideFoot(false);p.pace=0;clearInput();
 conversationalist=n;interact();
 $('nextTurn').textContent='שיחה עם '+n.name;
 return true
}
function nextConversation(){
 const n=speaking;
 if(!tour?.waiting||tour.waiting!==n?.role)return;
 endChat();changeView(false);tour.waiting=null;tour.at++;tour.lastHUD=-1;
 guideFoot(true);updateTour()
}
function visitorTalk(n){
 const key=n.role,area=$('responses'),arr=streetStories[key];
 const stop=tour?.waiting===key;
 function line(text){
   area.replaceChildren();n.talk=180;
   $('speaker').textContent=n.name+' · '+n.job;$('words').textContent=text;
   $('purse').textContent=stop?(tour.story==='west'?'קולות ברחוב האורגים':'האבדה בדרך'):'ירושלים · 66 לספירה'
 }
 function choice(label,fn,yes=false){
   const el=document.createElement('button');el.textContent=label;
   if(yes)el.className='taskAction';
   el.onclick=()=>{if(speaking===n)fn()};area.append(el)
 }
 function onwards(){
   if(stop)choice('להמשך המסע',nextConversation,true);
   else choice('להתראות',endChat,true)
 }
 function accept(step,text){
   recordParcel(step);line(text);onwards()
 }
 if(stop&&tour.story==='lost'&&key===roadMeetings[parcelState]){
   if(key==='alexandria'){
    line('אחי אלכסנדר איבד סל בשוק. בידית קשרנו שני חוטים אדומים. אם מישהו יכריז שמצא סל, תוכל לשאול בשבילו? הוא מחכה ליד שערי חולדה.');
    choice('אעלה אל המכריז',()=>accept(1,'תודה. אל תשכח את שני החוטים האדומים. המכריז עומד בהמשך הרחוב המדורג.'),true)
   }else if(key==='herald'){
    line('נמצא סל סמוך לשולחן המידות. איזה סימן השאיר בעליו על הידית?');
    for(const [label,ok] of [['חרוז זכוכית כחול',false],['שני חוטים אדומים',true],['רצועת עור קלועה',false]]){
      choice(label,()=>{if(ok)accept(2,'זה הסל. מסור אותו לאלכסנדר. בין התאנים מצאתי גם סיכת שושנה קטנה.');else $('words').textContent='הסימן הזה אינו כאן. יהודית קשרה בידית זוג חוטים. איזה צבע הזכירה?'})
    }
   }else{
    line('יהודית שלחה אותך? קלעתי את הסל הזה לאמי. חיפשתי אותו כל הדרך מהשוק.');
    choice('להחזיר לאלכסנדר את הסל',()=>accept(3,'זה הסל שלנו! קח את סיכת השושנה. מכאן נעלה אל העזרה דרך המעבר המקורה.'),true)
   }
   choice('אחזור אחר כך',()=>{endChat();stopTour()});return
 }
 line(arr[0]);choice(arr[1],()=>{line(arr[2]);onwards()});onwards()
}
$('autoFoot').onclick=()=>guideFoot(!tour?.auto);
$('travelMenu').onclick=passageMenu;

;
// sources.js
'use strict';
const sourceNotes=[
 [
  "הרחוב המדורג בעיר דוד",
  "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=26274&previewit=TrUe"
 ],
 [
  "העיר התחתונה ועמק הטירופויון",
  "https://www.megalim.org.il/wp-content/uploads/2016/12/A-New-Look-at-the-Lower-City-of-Jerusalem-in-the-end-of-the-Second-Temple-Period.pdf#page=3"
 ],
 [
  "מלחמת היהודים, ספר ה׳",
  "https://penelope.uchicago.edu/josephus/war-5.html"
 ],
 [
  "החומה השלישית במגרש הרוסים",
  "https://publications.iaa.org.il/atiqot/vol111/iss1/6/"
 ],
 [
  "השלבים של קשת וילסון",
  "https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0233307"
 ],
 [
  "רחוב סמוך לפינה הדרום־מערבית של הר הבית",
  "https://publications.iaa.org.il/ha-esi/vol138/iss1/3/"
 ],
 [
  "תעלת הניקוז שמתחת לרחוב",
  "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=1884"
 ],
 [
  "דרך העלייה לרגל והבריכה שבדרום",
  "https://link.springer.com/article/10.1007/s12520-024-02079-1"
 ],
 [
  "שילוח או בריכת שלמה",
  "https://publications.iaa.org.il/atiqot/vol113/iss1/3/"
 ],
 [
  "החפירות החדשות בברכת אל־חמרה",
  "https://cityofdavid.org.il/hamra/"
 ],
 [
  "בריכות בית חסדא",
  "https://www.academia.edu/22894959/The_Excavations_at_the_Bethesda_Pool_in_Jerusalem_Preliminary_Report_on_a_Project_of_Stratigraphic_and_Structural_Analysis_Text"
 ],
 [
  "הפסיפסים ברובע ההרודיאני",
  "https://hadashot.iaa.org.il/Report_Detail_Eng.aspx?id=539"
 ],
 [
  "חותמת אבן ועיטור טיח ביתי",
  "https://publications.iaa.org.il/atiqot/vol121/iss1/7/"
 ],
 [
  "חפירות ליד השער המשולש",
  "https://publications.iaa.org.il/atiqot/vol85/iss1/9/"
 ],
 [
  "משנה, מידות ד׳ ז׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%9E%D7%99%D7%93%D7%95%D7%AA_%D7%93_%D7%96"
 ],
 [
  "משנה, מידות ב׳ ב׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%9E%D7%93%D7%95%D7%AA_%D7%91_%D7%91"
 ],
 [
  "משנה, ברכות ט׳ ה׳",
  "https://www.sefaria.org/Mishnah_Berakhot.9.5?lang=bi"
 ],
 [
  "משנה, כלים א׳ ט׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%9B%D7%9C%D7%99%D7%9D_%D7%90_%D7%98"
 ],
 [
  "שולחן המידות ומשקולות אבן",
  "https://cityofdavid.org.il/en/mahane/"
 ],
 [
  "שבר אבן עם רשימת שמות וסכומים",
  "https://publications.iaa.org.il/atiqot/vol110/iss1/7/"
 ],
 [
  "הבמה המדורגת שעל הרחוב",
  "https://publications.iaa.org.il/atiqot/vol120/iss1/7/"
 ],
 [
  "כתובת תאודוטוס",
  "https://image-database.nes.lsa.umich.edu/items/show/196"
 ],
 [
  "בתי היוצר ממערב לעיר",
  "https://publications.iaa.org.il/iaareports/85/"
 ],
 [
  "סירי בישול בירושלים הרומית הקדומה",
  "https://publications.iaa.org.il/atiqot/vol112/iss1/5/"
 ],
 [
  "ממצאים מתעלת הניקוז",
  "https://cityofdavid.org.il/channel-discoveries/"
 ],
 [
  "תושבי העיר התחתונה דרך שרידי בעלי חיים",
  "https://cris.tau.ac.il/en/publications/the-faunal-evidence-from-early-roman-jerusalem-the-people-behind-/"
 ],
 [
  "לבוש וחפצים אישיים בעולם היהודי הרומי",
  "https://www.posenlibrary.com/guide/early-jewish-dress-and-adornment"
 ],
 [
  "אבן בית התקיעה",
  "https://www.imj.org.il/en/node/6580950"
 ],
 [
  "משנה, ערכין ב׳ ג׳",
  "https://he.wikisource.org/wiki/%D7%9E%D7%A9%D7%A0%D7%94_%D7%A2%D7%A8%D7%9B%D7%99%D7%9F_%D7%91_%D7%92"
 ],
 [
  "אספקת המים לירושלים הקדומה",
  "https://pmc.ncbi.nlm.nih.gov/articles/PMC12271988/"
 ],
 [
  "הקדרון כנחל אכזב",
  "https://www.gov.il/BlobFolder/aboutoffice/about_water_authority/he/%D7%93%D7%95%D7%97%20%D7%A4%D7%A2%D7%99%D7%9C%D7%95%D7%AA%20%D7%94%D7%A8%D7%A9%D7%95%D7%AA%20%D7%94%D7%9E%D7%9E%D7%A9%D7%9C%D7%AA%D7%99%D7%AA%20%D7%9C%D7%9E%D7%99%D7%9D%20%D7%95%D7%9C%D7%91%D7%99%D7%95%D7%91%20%D7%9C%D7%A9%D7%A0%D7%AA%202023%20-%20%D7%A0%D7%98%D7%A2%D7%9F%20%D7%9E%D7%97%D7%93%D7%A9%20%28%D7%9E%D7%95%D7%A0%D7%92%D7%A9%29.pdf#page=50"
 ],
 [
  "בית חווה בגבעה הצרפתית",
  "https://publications.iaa.org.il/atiqot/vol54/iss1/3/"
 ],
 [
  "חוות ומתקנים מצפון לירושלים",
  "https://publications.iaa.org.il/atiqot/vol54/iss1/4/"
 ],
 [
  "מערת קבורה בהר הזיתים",
  "https://publications.iaa.org.il/cgi/viewcontent.cgi?article=2154&context=atiqot#page=4"
 ],
 [
  "דגם ירושלים במוזיאון ישראל",
  "https://www.imj.org.il/ar/node/104"
 ],
 [
  "ארמון הורדוס והקישלה",
  "https://www.tod.org.il/en/event/herods-palace-and-the-kishle-2/"
 ],
 [
  "מחצבה ומערה לייצור כלי קירטון בהר הצופים",
  "https://publications.iaa.org.il/atiqot/vol113/iss1/9/"
 ],
 [
  "השלבים השונים מצפון לעיר",
  "https://publications.iaa.org.il/atiqot/vol80/iss1/9/"
 ],
 [
  "נגד אפיון, ספר ב׳, סעיפים 103 עד 107",
  "https://www.posenlibrary.com/entry/temple-courts"
 ],
 [
  "מבנה הסעודה והמזרקה למרגלות הר הבית",
  "https://publications.iaa.org.il/atiqot/vol119/iss1/12/"
 ],
 [
  "במדבר ט״ו, ל״ח · פתיל תכלת",
  "https://www.sefaria.org/Numbers.15.38?lang=he"
 ],
 [
  "דברים כ״ב, י״ב · ארבע כנפות",
  "https://www.sefaria.org/Deuteronomy.22.12?lang=he"
 ]
];
const placeNotes=[[16, 3, 35], [15, 18, 3, 39], [5, 16, 17, 28], [3, 6, 28], [14, 16], [1, 2, 6, 7, 8], [8, 9, 10], [12, 13, 35], [36, 3], [3, 38], [15, 18, 39, 29], [2, 3, 35], [31, 34], [32, 33], [34, 3], [12, 13, 30], [19, 20, 21], [12], [11, 30], [11, 30], [11, 30], [23, 24, 26], [27, 41, 42, 22], [5, 6], [40, 5, 30], [21, 25], [1, 2, 7], [37, 38, 4], [5, 12, 27]];

function roomSources(i){
 const area=$('placeRefs');area.replaceChildren();
 for(let k of placeNotes[i]||[]){
  const [title,url]=sourceNotes[k-1],el=document.createElement('a');
  el.href=url;el.target='_blank';el.rel='noopener noreferrer';el.textContent=title+' ↖';area.append(el)
 }
 $('refDrawer').open=false
}

placeNotes.push([32,34],[32,34],[34],[3,16,35],[3,16,28],[1,2,6,7],[1,2,8],[3,15,18],[3,14],[3,16],[3,32],[32,34],[32,34],[3,16],[1,2,8],[3,38],[3,36],[3,15,18],[3,16,35],[3,16],[3,32],[3,16],[32,34]);
// Append without changing the earlier source IDs in journals or place notes.
function citePlaces(title,url,places){
 const id=sourceNotes.push([title,url]);
 for(const i of places)placeNotes[i].push(id)
}
citePlaces('משנה, שקלים ו׳ ג׳ · הפשפשים','https://www.sefaria.org/Mishnah_Shekalim.6.3?lang=he',[0,1]);
citePlaces('משנה, מידות ב׳ ו׳ · כלי השיר','https://www.sefaria.org/Mishnah_Middot.2.6?lang=he',[0]);
citePlaces('מכון המקדש · איורי עזרת הנשים','https://templeinstitute.org/illustrated-tour-the-womens-court/',[0,1]);
citePlaces('תבליט מודרני · Copernicus GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM',[11,12,13,14,29,30,31]);
citePlaces('נתוני גובה להשוואה · Terrain Tiles','https://registry.opendata.aws/terrain-tiles/',[11,12,13,14,29,30,31]);
citePlaces('מקורות לדגמי התלת־ממד ולפני השטח','credits.txt',[11,12,13,14,22]);
citePlaces('כתובת תאודוטוס · יוונית ולינת אורחים בירושלים','https://image-database.nes.lsa.umich.edu/items/show/196',[6,16,22,23]);
citePlaces('בבא מציעא כ״ח ע״ב · מסורת אבן הטוען','https://www.sefaria.org/Bava_Metzia.28b?lang=he',[5,16,25]);
citePlaces('מעשי השליחים ב׳ · עולי רגל מן התפוצות','https://bible.usccb.org/bible/acts/2',[0,4,16,23]);
citePlaces('יוסף בן מתתיהו · מלחמת היהודים ב׳, ימי פלורוס','https://penelope.uchicago.edu/Josephus/war-2.html',[7,8,22]);
citePlaces('אונסק״ו · הנבטים ודרך הבשמים בנגב','https://whc.unesco.org/en/list/1107/',[22,23]);

// =========================================================================
// AAA SYSTEMS MODULE (Stages A-D: Artifacts, Compass, Weather, Cinema,
// Mobile Inertia/Share, Auto-Save, Living Crowd Greetings, Title Screen)
// =========================================================================
// === SUPER-AAA v20 ===

const AAA_GREETINGS=[
  'שלום עליכם, עולי רגל! חזקו ואמצו בדרך אל ההר.',
  '״שִׁיר הַמַּעֲלוֹת: שָׂמַחְתִּי בְּאֹמְרִים לִי בֵּית ה׳ נֵלֵךְ.״',
  'הרוח מן המדבר מביאה ריח קטורת ועצי ארז מן המזבח.',
  'השולחניים ליד קשת רובינסון מחליפים היום לשקל צורי טהור.',
  'הזהב של חזית ההיכל מסנוור היום את כל הר הזיתים!',
  'הלוויים כבר מכוונים את הנבלים על חמש־עשרה המעלות של שער ניקנור.',
  'שמעתם מה קורה באנטוניה? חיילי פלורוס מתוחים מאוד השבוע.',
  'מים צוננים יורדים היום מעין הגיחון עד בריכת השילוח.',
  'טבלתם במקווה לפני שעליתם מעבר לסורג? הקפידו על טהרה!',
  'שיירת עולי רגל מהגליל הגיעה זה עתה דרך בית פגי והר הזיתים.'
];

const AAA_CODEX={
  timeline:[
    {era:'כ־1800 לפנה״ס',title:'מלכי־צדק מלך שלם ועקדת יצחק',text:'בספר בראשית מופיעה ירושלים לראשונה בשם "שלם" (מלכי־צדק מלך שלם, כהן לאל עליון). הר המוריה, שעליו נבנה לימים בית המקדש, מזוהה במסורת המקראית עם מקום עקדת יצחק (בראשית כ״ב; דברי הימים ב׳ ג׳).'},
    {era:'כ־1000 לפנה״ס',title:'דוד המלך כובש את מצודת ציון (עיר דוד)',text:'דוד כובש את העיר היבוסית, קובע בה את בירת ממלכת ישראל המאוחדת ומעלה אליה את ארון הברית. עיר דוד משתרעת על השלוחה הצרה מדרום להר הבית, מעל מעיין הגיחון.'},
    {era:'כ־960 לפנה״ס',title:'שלמה המלך בונה את בית המקדש הראשון',text:'על גורן ארוונה היבוסי בהר המוריה מקים שלמה את הבית הראשון מאבני גזית, עצי ארז הלבנון וציפוי זהב, עם ארון הברית, הכרובים, ים הנחושת והעמודים יכין ובועז.'},
    {era:'701 לפנה״ס',title:'חזקיהו המלך, נקבת השילוח ומצור סנחריב',text:'לקראת פלישת אשור בונה חזקיהו את "החומה הרחבה" בגבעה המערבית וחוצב את נקבת השילוח (533 מטר בסלע) להטיית מי הגיחון אל תוך העיר. כתובת השילוח מנציחה את רגע מפגש החוצבים.'},
    {era:'586–516 לפנה״ס',title:'חורבן הבית הראשון, הכרזת כורש ושיבת ציון',text:'נבוכדנאצר מלך בבל מחריב את ירושלים והמקדש. כ־50 שנה אחר כך מתיר כורש מלך פרס את שיבת ציון; זרובבל, יהושע הכהן הגדול, עזרא ונחמיה מקימים מחדש את החומות ואת בית המקדש השני.'},
    {era:'164 לפנה״ס',title:'מרד החשמונאים וטיהור המקדש',text:'יהודה המכבי משחרר את הר הבית משלטון אנטיוכוס אפיפנס, מטהר את ההיכל וקובע את חג החנוכה. בתקופת החשמונאים מתרחבת ירושלים אל העיר העליונה ומוקמת אמת המים.'},
    {era:'20 לפנה״ס',title:'מפעל הבנייה האדיר של הורדוס',text:'הורדוס מכפיל את שטח רחבת הר הבית על גבי קשתות וקירות תמך אדירים (הכותל המערבי), מקים את הסטיו המלכותי ומצפה את ההיכל בשיש לבן וזהב — עד שנאמר: "מי שלא ראה בניין הורדוס לא ראה בניין נאה מימיו".'},
    {era:'66 לספירה · השנה במשחק',title:'ירושלים בשיא תפארתה — ערב המרד הגדול',text:'זוהי השנה שבה אתם מטיילים עכשיו: ירושלים מונה עשרות אלפי תושבים ובחגים גודשים אותה מאות אלפי עולי רגל. המתח מול הנציב הרומי פלורוס מתפוצץ, המטבעות העבריים "שקל ישראל שנת א׳" נטבעים — וארבע שנים אחר כך, ב־70 לספירה, ייחרב הבית.'}
  ],
  temple:[
    {era:'מתחם הר הבית',title:'הסורג וכתובת האזהרה ביוונית',text:'סביב העזרות הפנימיות ניצבה מחיצת אבן נמוכה (1.32 מ׳) בשם הסורג. לאורכה הוצבו לוחות אבן ביוונית ובלטינית שהתריעו בפני נוכרים שלא לעבור אל החיל והעזרות. שניים מהלוחות המקוריים שרדו ונמצאו בחפירות.'},
    {era:'עזרת הנשים',title:'חמש־עשרה המעלות ושירי המעלות',text:'בין עזרת הנשים לשער ניקנור עלו 15 מדרגות חצי־עגולות — כנגד 15 פרקי "שיר המעלות" בספר תהילים. עליהן עמדו הלוויים בחג הסוכות (שמחת בית השואבה) וניגנו בכינורות, בנבלים ובחצוצרות.'},
    {era:'העזרה וההיכל',title:'מזבח העולה, גפן הזהב וקודש הקודשים',text:'בחצר הכהנים ניצב מזבח האבנים הלא־מסותתות (שלא הונף עליהן ברזל) והכבש העולה אליו מדרום. מעל פתח ההיכל השתרגה גפן זהב עצומה שעולי רגל תרמו לה אשכולות ועלי זהב; בפנים עמדו המנורה, שולחן לחם הפנים ומזבח הקטורת.'},
    {era:'משפט והנהגה',title:'לשכת הגזית — הסנהדרין הגדולה',text:'באולם אבני הגזית בצד הדרומי של העזרה התכנס בית הדין הגדול בן 71 החכמים. הסנהדרין קבעה את לוח השנה העברי, העבירה הכרזות ראש חודש במשואות אש מהר הזיתים והכריעה בסוגיות ציבוריות והלכתיות.'},
    {era:'מזרח הר הבית',title:'שער שושן וגשר הפרה האדומה',text:'מן השער המזרחי יצא גשר קשתי כפול מעל נחל קדרון אל הר הזיתים ("הר המשחה"), כדי שהכהן המוליך את הפרה האדומה לא ייטמא מקברים בעמק.'}
  ],
  daily:[
    {era:'כלכלה ומטבע',title:'מחצית השקל והשולחניים',text:'כל יהודי בוגר בארץ ובתפוצות העלה מדי שנה מחצית השקל לתרומת הלשכה במקדש. בסטיו המלכותי וליד קשת רובינסון ישבו חלפנים ("שולחניים") שהמירו מטבעות רומיים לשקל כסף צורי טהור.'},
    {era:'טהרה וארכיאולוגיה',title:'כלי אבן גיר ומקוואות טהרה',text:'בבתי ירושלים נמצאו אלפי כלי אבן גיר חרוטים ("קלל", ספלים וקערות) ומאות מקוואות מדורגים. לפי ההלכה כלי אבן אינם מקבלים טומאה — עדות מוחשית לאורח החיים בעיר המקדש.'},
    {era:'חברה ושפה',title:'עברית, ארמית ויוונית ברחוב אחד',text:'ברחובות ירושלים של שנת 66 נשמעו שלוש שפות במקביל: ארמית בשוק ובחיי היומיום, עברית בתפילה, במשפט ובמטבעות המרד, ויוונית בפי עולי רגל מאלכסנדריה, אנטיוכיה ורומא.'},
    {era:'זרמים ומחלוקות',title:'פרושים, צדוקים, איסיים וקנאים',text:'ירושלים של ערב המרד תססה בוויכוחים רוחניים ופוליטיים: הפרושים הובילו את ההלכה העממית, הצדוקים היו מזוהים עם משפחות הכהונה האמידות, והקנאים קראו למרד חמוש בשלטון הרומי.'}
  ],
  regions:[
    {site:2,era:'הר המוריה',title:'הר הבית והמקדש המאוחד (66 לספירה)',text:'לב העיר והעולם היהודי: הרחבה ההרודיאנית, הסורג, עזרת הנשים, שער ניקנור, המזבח וההיכל.'},
    {site:32,era:'הגרעין המקראי',title:'עיר דוד · המצודה הקדומה',text:'השלוחה הדרומית שמעל מעיין הגיחון — בירת דוד ושלמה, נקבת חזקיהו והירידה אל בריכת השילוח.'},
    {site:33,era:'פינת הר הבית',title:'קשת רובינסון והשוק הדרומי',text:'מדרגות הענק, כתובת "לבית התקיעה" ודוכני השולחניים בפינה הדרום־מערבית.'},
    {site:34,era:'החומה המזרחית',title:'שער שושן · שער המזרח',text:'השער המזרחי הצופה אל נחל קדרון והר הזיתים, מוצא גשר הפרה האדומה.'},
    {site:35,era:'חצרות המקדש',title:'לשכת הגזית · מושב הסנהדרין',text:'בית הדין הגדול של 71 הדיינים בלב מתחם המקדש.'},
    {site:7,era:'הגבעה המערבית',title:'העיר העליונה ובית הכהן הגדול',text:'בתי המידות של אמידי ירושלים, פסיפסים, מקוואות פרטיים והגשר הגדול אל ההר.'},
    {site:36,era:'הרובע ההרודיאני',title:'בית הכהן הגדול',text:'אחוזות משפחות הכהונה הגדולה מעל גיא הטירופיאון.'},
    {site:37,era:'החומה המערבית',title:'מגדלי פצאל והיפיקוס וארמון הורדוס',text:'שלושת מגדלי האבן הלבנה והארמון המלכותי במערב העיר.'},
    {site:18,era:'צפון ההר',title:'בריכות בית חסדא ומצודת אנטוניה',text:'בריכות האגירה והטבילה הצפוניות ומצודת חיל המצב הרומי החולשת על הר הבית.'},
    {site:38,era:'הגבול הדרומי',title:'גיא בן הינום',text:'העמק התלול המקיף את ירושלים מדרום, גבול נחלות יהודה ובנימין.'},
    {site:39,era:'העמק המזרחי',title:'מצבות נחל קדרון · יד אבשלום',text:'ערוץ הקדרון ומצבות הקבורה החצובות בסלע בגדה המזרחית.'},
    {site:40,era:'פסגת המזרח',title:'בית פגי והר הזיתים',text:'תחום השבת במזרח ותצפית העל המפורסמת אל חזית ההיכל.'},
    {site:41,era:'קצה המדבר',title:'תצפית מדבר יהודה והבקעה',text:'מבט פנורמי מזרחה אל דרך יריחו, בקעת הירדן ונקודת הדלקת משואות ראש החודש.'},
    {site:42,era:'בתוך ירושלים',title:'גיא הטירופיאון · השוק התחתון',text:'״גיא עושי הגבינה״ (יוסף בן מתתיהו) — העמק המסחרי התוסס בין העיר העליונה להר הבית.'},
    {site:43,era:'עזרות המקדש',title:'שער המים · ניסוך המים',text:'השער הדרומי בעזרה (משנה מידות א׳ ד׳) שדרכו הובאו מי השילוח לניסוך בחג הסוכות.'},
    {site:44,era:'צפון הר הבית',title:'ברכת ישראל · המאגר הצפוני',text:'מאגר המים הגדול בצמוד לחומה הצפונית של הר הבית לשירות המקדש.'},
    {site:45,era:'צפון ירושלים',title:'בית זיתא (בזיתא) · העיר החדשה',text:'הרובע החדש מצפון להר הבית שהוקף בחומה השלישית של אגריפס הראשון.'},
    {site:46,era:'העיר העליונה',title:'החומה הרחבה · מערב העיר',text:'סמוך לתוואי החומה המבוצרת של חזקיהו המלך (ישעיהו כ״ב) ובתי האמידים.'},
    {site:47,era:'מחוץ לחומות · מזרח',title:'מעיין הגיחון · נקבת חזקיהו',text:'מקום משיחת שלמה למלך ומוצא נקבת חזקיהו אל בריכת השילוח.'},
    {site:48,era:'מחוץ לחומות · דרום',title:'חקל דמא ומערות הקבורה',text:'מערות קבורה חצובות בסלע מימי הבית השני עם גלוסקמאות מעוטרות.'},
    {site:49,era:'מחוץ לחומות · הר הזיתים',title:'גת שמנים · בית הבד',text:'מטע הזיתים ובית הבד למרגלות הר הזיתים, מעבר לגשר נחל קדרון.'},
    {site:50,era:'מחוץ לחומות · מפגש הנחלים',title:'עין רוגל · גבול יהודה ובנימין',text:'המעיין המקראי במפגש נחל קדרון וגיא בן הינום מדרום לעיר דוד.'},
    {site:51,era:'מחוץ לירושלים · מזרח',title:'דרך יריחו · מעלה אדומים הקדום',text:'דרך עולי הרגל העתיקה היורדת אל בית עניה, מדבר יהודה, יריחו ובקעת הירדן.'}
  ]
};

const aaaState={
  found:new Set(),
  titleOrbit:false,
  titleDismissed:false,
  cineMode:false,
  velYaw:0,
  velPitch:0,
  joySprint:false,
  lastGreet:0,
  lastSave:0
};

// Load saved progress from localStorage
try{
  const saved=JSON.parse(localStorage.getItem('house.aaa.v1')||'null');
  if(saved&&Array.isArray(saved.found))saved.found.forEach(i=>aaaState.found.add(i));
  if(saved&&saved.weather&&['spring','summer','rain'].includes(saved.weather))weather=saved.weather;
}catch{}

function saveAaaProgress(){
  try{
    localStorage.setItem('house.aaa.v1',JSON.stringify({
      weather,
      explored:[...explored]
    }));
  }catch{}
}

let aaaUserGesture=false;
const _markGesture=()=>{aaaUserGesture=true};
addEventListener('pointerdown',_markGesture,{passive:true,capture:true});
addEventListener('touchstart',_markGesture,{passive:true,capture:true});
addEventListener('keydown',_markGesture,{passive:true,capture:true});
document.addEventListener('touchmove',e=>{if(!e.target.closest('#panel,#codexModal'))e.preventDefault();},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
function pulseHaptic(ms=16){
  try{if(aaaUserGesture&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(ms);}catch{}
  try{
    const gp=(navigator.getGamepads?.()||[]).find(Boolean);
    gp?.vibrationActuation?.playEffect?.('dual-rumble',{duration:ms*3,strongMagnitude:.35,weakMagnitude:.2});
  }catch{}
}

function triggerTravelFade(placeName){
  const el=$('travelFade');
  if(!el)return;
  if($('travelName'))$('travelName').textContent=placeName;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t=setTimeout(()=>el.classList.remove('show'),420);
}




// Lightweight AAA ticker (Touch Inertia, Artifact Discovery, Living Crowd Greetings)
setInterval(()=>{
  if(document.hidden||!$('load')?.hidden)return;
  if(!drag&&(abs(aaaState.velYaw)>.001||abs(aaaState.velPitch)>.001)){
    yaw+=aaaState.velYaw*.035;
    pitch=clamp(pitch+aaaState.velPitch*.035,-1.12,1.14);
    aaaState.velYaw*=.68;aaaState.velPitch*=.68;
    prev='';
  }else{aaaState.velYaw=0;aaaState.velPitch=0;}
  if(aaaState.cineMode){prev='';return;}
  const nowMs=performance.now();
  if(nowMs-aaaState.lastGreet>22000&&!speaking&&typeof conversationalist!=='undefined'&&conversationalist){
    const dN=hypot(conversationalist.x-p.x,conversationalist.z-p.z);
    if(dN<2.85&&p.gait>.15){
      aaaState.lastGreet=nowMs;
      toast('״'+AAA_GREETINGS[floor(Math.random()*AAA_GREETINGS.length)]+'״');
    }
  }
  if(nowMs-aaaState.lastSave>25000){aaaState.lastSave=nowMs;saveAaaProgress();}
},85);

// Unlock Web Audio cleanly on first pointer/key interaction
addEventListener('pointerdown',()=>{if(!muted)unlockAudio();},{once:true,passive:true});

// Weather Cycle Button (Spring -> Summer Sharav -> First Rain)
const weatherLabels={spring:'בהיר',summer:'שרב',rain:'גשם'};
function syncWeatherUI(){
  const btn=$('weatherBtn');
  if(btn)btn.title='מזג אוויר: '+(weatherLabels[weather]||'בהיר');
  if($('weatherTag'))$('weatherTag').textContent=weatherLabels[weather]||'בהיר';
}
syncWeatherUI();
if($('weatherBtn')){
  $('weatherBtn').onclick=()=>{
    const order=['spring','summer','rain'];
    weather=order[(order.indexOf(weather)+1)%order.length];
    syncWeatherUI();
    skyStamp=-1;shadowKey='';prev='';
    saveAaaProgress();
    pulseHaptic(14);
    toast('מזג אוויר: '+(weather==='rain'?'גשם ראשון בירושלים (נחל קדרון זורם)':weather==='summer'?'שרב ירושלמי זהוב':'יום אביבי בהיר'));
  };
}

// Cinematic Orbit Mode Button
if($('cineBtn')){
  const setCine=on=>{
    aaaState.cineMode=on;
    document.body.classList.toggle('cine-mode',on);
    $('cineBtn').classList.toggle('on',on);
    if($('cineSub'))$('cineSub').textContent=(sites[current]?.[0]||'')+' — '+(sites[current]?.[5]||'').slice(0,150)+'…';
    if($('cineOverlay'))$('cineOverlay').hidden=!on;
    prev='';
  };
  $('cineBtn').onclick=()=>setCine(!aaaState.cineMode);
  if($('cineExit'))$('cineExit').onclick=()=>setCine(false);
}

// Relics Gallery Button

// Upgraded Photo Mode (Watermark + Native Mobile Share Sheet via navigator.share)
if($('photoBtn')){
  const setPhoto=on=>{
    document.body.classList.toggle('photo-mode',on);
    if($('photoBar'))$('photoBar').hidden=!on;
    if(on)toast('מצב צילום · גרור כדי לכוון את הפריים');
  };
  $('photoBtn').onclick=()=>setPhoto(!document.body.classList.contains('photo-mode'));
  if($('photoExit'))$('photoExit').onclick=()=>setPhoto(false);
  if($('photoSnap'))$('photoSnap').onclick=async()=>{
    try{
      pulseHaptic(18);
      const [cam,show]=camera(innerWidth/innerHeight),parts=visible(cam),figs=actors(p,time,cam,show);
      render(cam,parts,figs,time);
      const out=document.createElement('canvas');
      out.width=canvas.width;out.height=canvas.height;
      const g=out.getContext('2d');
      g.drawImage(canvas,0,0);
      // Subtle gold postcard watermark
      const fs=max(16,round(out.height*.026));
      g.font=`600 ${fs}px Georgia,serif`;
      g.textAlign='right';g.fillStyle='rgba(255,244,214,0.85)';
      g.shadowColor='rgba(0,0,0,0.65)';g.shadowBlur=6;
      g.fillText('הבית האחרון · ירושלים 66 לספירה',out.width-fs,out.height-fs*.9);
      const blob=await new Promise(res=>out.toBlob(res,'image/png'));
      const file=blob?new File([blob],'jerusalem-66-ce.png',{type:'image/png'}):null;
      if(file&&navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file],title:'הבית האחרון · ירושלים 66 לספירה'});
        toast('הגלויה שותפה בהצלחה');
      }else{
        const a=document.createElement('a');
        a.download='jerusalem-66-ce.png';
        a.href=out.toDataURL('image/png');
        a.click();
        toast('הגלויה נשמרה כ־PNG עם חותמת');
      }
    }catch(e){if(e?.name!=='AbortError')toast('לא ניתן לשמור תמונה בדפדפן זה')}
  };
}



// --- SUPER-AAA v20: Biblical & Second Temple Codex + Time-of-Day Presets ---
let aaaCodexTab='timeline';
function renderCodex(tab=aaaCodexTab){
  aaaCodexTab=tab;
  const list=$('codexList');
  if(!list)return;
  document.querySelectorAll('.codex-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  const items=AAA_CODEX[tab]||[];
  list.innerHTML=items.map(it=>`
    <article class="codex-card">
      <div class="codex-meta"><span>${it.era}</span>${typeof it.site==='number'?`<button class="codex-go" data-site="${it.site}">קפוץ לאזור ←</button>`:''}</div>
      <h4>${it.title}</h4>
      <p>${it.text}</p>
    </article>`).join('');
  list.scrollTop=0;
  list.querySelectorAll('.codex-go').forEach(btn=>{
    btn.onclick=()=>{
      const idx=Number(btn.dataset.site);
      const m=$('codexModal');
      if(m&&m.open)m.close();
      if(Number.isFinite(idx)&&sites[idx])visit(idx);
    };
  });
}
function openCodex(tab='timeline'){
  const m=$('codexModal');
  if(!m)return;
  renderCodex(tab);
  if(m.showModal)m.showModal();
  else m.setAttribute('open','');
}
if($('codexBtn'))$('codexBtn').onclick=()=>{pulseHaptic(12);openCodex(aaaCodexTab)};
if($('codexClose'))$('codexClose').onclick=()=>{const m=$('codexModal');if(m.close)m.close();else m.removeAttribute('open')};
document.querySelectorAll('.codex-tab').forEach(b=>{b.onclick=()=>renderCodex(b.dataset.tab)});
document.querySelectorAll('.time-preset').forEach(b=>{
  b.onclick=()=>{
    const mins=Number(b.dataset.min);
    if(Number.isFinite(mins)&&typeof chooseTime==='function'){
      chooseTime(mins);
      pulseHaptic(10);
      toast('שעת תאורה: '+b.textContent.trim());
    }
  };
});


// QA v22: Tap dark backdrop outside dialog to close cleanly on mobile/tablet/desktop
for(const mid of ['codexModal']){
  const dlg=$(mid);
  if(dlg)dlg.addEventListener('click',e=>{if(e.target===dlg&&dlg.close)dlg.close();});
}


// --- SUPER-AAA v25: World Map Instant Search Filter ---
if($('mapSearch')){
  $('mapSearch').addEventListener('input',e=>{
    const q=e.target.value.trim().toLowerCase();
    Array.from($('places').children).forEach(btn=>{
      const txt=btn.textContent.toLowerCase();
      btn.style.display=!q||txt.includes(q)?'':'none';
    });
  });
}


// --- SUPER-AAA v26: Immersive Auto-Fade Dynamic HUD ---
let _hudLastInteract=performance.now();
const _wakeHud=()=>{
  _hudLastInteract=performance.now();
  document.body.classList.remove('immersive-hud');
};
for(const ev of ['pointerdown','keydown','mousemove']){
  addEventListener(ev,e=>{
    if(ev==='mousemove'&&!(e.target&&e.target.closest&&e.target.closest('#toolbar,#clock,#adventure,#mini')))return;
    _wakeHud();
  },{passive:true});
}
setInterval(()=>{
  if(document.hidden||!$('load')?.hidden)return;
  const moving=p.gait>.22||p.pace>.6;
  const anyOpen=panel.open||$('codexModal')?.open||!$('clockPanel')?.hidden||!!speaking;
  if(moving&&!anyOpen&&performance.now()-_hudLastInteract>2800){
    document.body.classList.add('immersive-hud');
  }else if(!moving||anyOpen){
    document.body.classList.remove('immersive-hud');
  }
},400);
