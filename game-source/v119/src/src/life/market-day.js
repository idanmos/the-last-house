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
