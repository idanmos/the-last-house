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
