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
