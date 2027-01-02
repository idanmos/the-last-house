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
const safeView=!!globalThis.houseLaunch?.compatibility||basicOnly||launchOptions.get('safe')==='1'||interrupted;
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
 const a=_visCells,E=window.__threeEng;
 // The 3D engine only asks which cells are about: after some steps, or every eighth picture, and not anew each time.
 if(E&&a.n++<7&&a.of===E&&a.low===low&&hypot(cam.x-a.x,cam.z-a.z)<4){a.old=true;return a}
 a.of=E;a.low=low;a.n=0;a.x=cam.x;a.z=cam.z;a.old=false;a.length=0;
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
