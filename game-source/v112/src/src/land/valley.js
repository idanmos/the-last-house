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
