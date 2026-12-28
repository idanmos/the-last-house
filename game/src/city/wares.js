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
