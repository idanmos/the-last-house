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
