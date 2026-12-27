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
  // A lever mill of basalt (the Olynthus mill): the upper stone has a hopper with a slit, and a long pole
  // on a peg swings it from side to side. The round hand mill came with the legions (Frankel 2003).
  const m=v-.24,basalt=0x57514a,dark=0x3f3a35;
  box(u,y,m,.62,.12,.56,dark,8);
  for(let i=0;i<7;i++)box(u-.27+i*.09,y+.12,m,.03,.008,.54,basalt,8);
  for(let s of [-1,1]){box(u+s*.15,y+.128,m,.16,.17,.42,basalt,8);box(u,y+.128,m+s*.165,.14,.17,.09,basalt,8)}
  box(u,y+.128,m,.14,.1,.24,0xd9b877,8);
  pillar(u+.04,y,m-.52,.034,.42,.03,pine,5,7);
  beam([u+.04,y+.33,m-.58],[u-.05,y+.33,m+.62],.031,cedar,5,7,.024);
  for(let s of [-1,1])beam([u-.2,y+.3,m+s*.13],[u+.2,y+.3,m+s*.13],.012,hemp,27,5);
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
  // undyed goat hair and coarse linen: no source speaks of dyed awnings
  awning(X-4.325,X-2.222,-163.545,-156.987,0x9a8468,false);
  awning(X+2.305,X+4.319,-163.532,-161.041,0xcdb58a,false);
  awning(X+2.305,X+4.319,-159.081,-156.938,0xb79f78,false);
  awning(X-4.28,X+4.28,-156.466,-152.851,0xc4ad84,true);
  detail=1;potter();baker();weaver()
 }finally{seed=prior;detail=layer}
}

;
