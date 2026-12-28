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
