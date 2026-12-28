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
