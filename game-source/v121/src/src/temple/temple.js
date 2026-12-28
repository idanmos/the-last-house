// temple.js
'use strict';
const white=0xfff1d3,stone=0xe4c99f,ivory=0xf6dfb7, ochre=0xd6a770,bronze=0x9d5727,gold=0xf0ad36,glint=0xffdb69,wood=0x765037,umber=0x492d24,blue=0x17566b, wine=0x98383a;
const court=5.7,women=2.4,base=court+2.64;
const stairEdges=[21,20,19,16,15,14,11,10,9,6,5,4].map(x=>x*.44);
function col(x,y,z,h,r,fancy=0){
 let rich=fancy>1,c=fancy?white:ivory,co=fancy?gold:stone;
 box(x,y,z,r*2.96,r*.48,r*2.96,c,4,true);
 solid(x,z,r*2.1,r*2.1,y,y+h);
 pillar(x,y+r*.48,z,r*1.41,r*.25,r*1.35,co,4,10);
 pillar(x,y+r*.73,z,r*1.28,r*.39,r,c,4,10);
 pillar(x,y+r*1.12,z,r,h-r*2.84,r*.85,c,4,rich?18:9,1,0,false);
 pillar(x,y+h-1.72*r,z,r*.99,r*.23,r*1.03,co,4,10);
 pillar(x,y+h-1.49*r,z,r*.91,r*1.05,r*1.46,fancy?gold:c,4,10);
 box(x,y+h-.44*r,z,r*3,.44*r,r*3,c,4);
 if(fancy){
  for(let j=0;j<10;j++){let a=j*TAU/10;
   pillar(x+cos(a)*r*1.07,y+h-1.36*r,z+sin(a)*r*1.07,r*.12,r*.87,r*.285,glint,0,5)}
  pillar(x,y+r*1.06,z,1.09*r,r*.13,1.08*r,glint,0,12)
 }
 if(rich){
  for(let j=0;j<18;j++){
   let a=TAU*(j+.5)/18;
   beam([x+r*cos(a),y+r*1.33,z+r*sin(a)],[x+.84*r*cos(a),y+h-r*1.88,z+.84*r*sin(a)],r*.055,0xd8bd91,0,4)
  }
 }
}
function row(x,y,z,len,alongX,h=7,gap=5,r=.46,rich=0){
 let n=round(len/gap);
 for(let i=0;i<=n;i++){
  let a=len*(i/n-.5);
  col(x+(alongX?a:0),y,z+(alongX?0:a),h,r,rich)
 }
 for(let [dy,ht,extra,mat] of [[0,.55,.57,stone],[.55,.15,.75,rich?gold:white],[.7,.62,.53,ivory],[1.32,.25,.86,white]]){
  box(x,y+h+dy,z,(alongX?len:0)+r*2+extra,ht,(alongX?0:len)+r*2+extra,mat,4)
 }
}
function hanging(x,y,z,w,h){
 const n=36;
 function p(i,v,f=0){return [x+(i/n-.5)*w,y-h*v-.055*w*sin(i*PI/n)*v,z+.019*w*cos(i*PI*.5)+f]}
 for(let i=0;i<n;i++){
  let band=min(i,n-1-i),c=band<2?0x353c6b:band===2?0xc9af8e:band<5?0x902c31:band<7?0x344876:0x592441;
  face(p(i,1),p(i+1,1),p(i+1,0),p(i,0),c,6);
  for(let [a,b,k] of [[.03,.042,ivory],[.887,.915,0x37486d],[.927,.941,0xa14230],[.957,.963,ivory]])face(p(i,b,.016),p(i+1,b,.016),p(i+1,a,.016),p(i,a,.016),k,6);
 }
 beam([x-w*.51,y,z],[x+w*.51,y,z],.065,gold)
}
function rim(x,y,z,w,d,c=ivory){
 box(x,y,z,w+.38,.28,d+.38,c,4);
 box(x,y+.28,z,w+.21,.32,d+.21,stone,4);
 box(x,y+.6,z,w+.65,.2,d+.65,c,4)
}
function frontGate(z,y,w,h,d,span,nicanor){
 const opening=4.4,side=(w-opening)/2,metal=nicanor?0xc08346:gold;
 gateDetail(z,y,d,metal);
 for(let s of [-1,1]){
   let x=s*(opening+side)/2;
   box(x,y,z,side,h,d,white,3,true);
   box(x,y,z+d*.5,side+.15,.88,.42,ivory,4);
   box(s*(w+span)/4,y,z,(span-w)/2,h*.62,2.2,ivory,3,true);
   rim(s*(w+span)/4,y+h*.62,z,(span-w)/2,2.3);
   for(let k of [-1,1]){
    box(s*(opening/2+.32),y,z+k*(d*.5+.1),.64,8.8,.44,metal,9);
    box(s*(opening/2+.73),y,z+k*(d*.5+.13),.14,9.1,.48,ivory,4);
    for(let u of [w/2-.58,3.91]){
      box(s*u,y,z+k*(d/2+.16),.7,h-1.5,.45,white,4);
      box(s*u,y+h-1.97,z+k*(d/2+.16),1.03,.48,.67,ivory,4)
    }
   }
   box(s*2.14,y,z+.61,.13,8.8,2.2,metal,9,true);
   for(let j=0;j<4;j++)box(s*2.053,y+.61+j*2.06,z+.61,.063,1.61,1.84,tone(metal,.83),9)
 }
 box(0,y+8.8,z,opening,h-8.8,d,white,3,true);
 for(let s of [-1,1]){
  box(0,y+8.8,z+s*(d*.5+.12),6.14,.55,.6,metal,9);
  box(0,y+9.35,z+s*(d*.5+.18),6.63,.22,.74,white,4);
 }
 box(0,y+h-1.48,z,w+.32,.35,d+.73,ivory,4);
 box(0,y+h-.83,z,w+.44,.16,d+.88,metal,9);
 rim(0,y+h-.44,z,w+.5,d+.48,white);
 for(let s of [-1,1])for(let i=0;i<5;i++){
  let x=s*(w/2+2.4+i*4.55);
  box(x,y,z+1.06,.96,h*.61,.48,white,4);
  box(x,y+h*.61-.39,z+1.12,1.25,.39,.61,ivory,4)
 }
}
function goldenVine(y){
 // A raised, branching vine with repoussé leaves and modeled fruit above the inner doorway.
 function p(i){return [i*.17,y+11.41+.37*sin(i*.32)+.099*cos(i*.53),-6.32+.078*cos(i*.7)]}
 function leaf(x,h,z,a,r){
   let pa=cos(a),pb=sin(a),heart=[x,h,z+.106];
   function point(i){
     let t=TAU*i/20,s=r*(.9+.14*cos(5*t)+.09*cos(10*t)),u=sin(t)*s,w=cos(t)*s;
     return [x+u*pa+w*pb,h+w*pa-u*pb,z+.025*sin(t*4)]
   }
   for(let j=0;j<20;j++){
     face(heart,point(j+1),point(j),null,j%2?0xffdc70:0xecab34,9,1.19);
     if(j%4===0)beam(heart,point(j),.012,0xffed9f,9,4,.004)
   }
 }
 function grape(x,h,z,r,c){
   const n=7;
   function pt(i,a){let k=i*TAU/n;return [x+cos(k)*r*cos(a),h+r*1.12*sin(a),z+sin(k)*r*cos(a)]}
   for(let j=0;j<4;j++){
     let a=(j-2)*PI/4,b=a+PI/4;
     for(let k=0;k<n;k++)face(pt(k+1,a),pt(k,a),pt(k,b),pt(k+1,b),c,9,1.2)
   }
 }
 for(let i=-23;i<23;i++){
   let a=p(i);beam(a,p(i+1),.063,gold,9,7);
   let [x,h,z]=a;
   if(i%3===0){
     let s=i%2?-1:1,dx=.263*cos(i*4.46);
     beam(a,[x+dx,h+.36*s,z+.11],.027,gold,9);
     leaf(x+dx,h+.39*s,z+.11,i*.6,.218+.042*sin(i*5))
   }
   if(i%7===0){
    beam(a,[x,h-.424,z+.11],.042,glint,9);
    for(let j=0;j<8;j++){
      let n=[3,4,4,3,3,2,2,1][j];
      for(let k=0;k<n;k++){
        let xx=x+.179*(k-(n-1)*.5)+.033*cos(3*i+j*.81);
        grape(xx,h-.443-j*.171+.02*cos(k*4),z+.183+.073*sin(k+j*5),.097+.008*sin(i+j+k),k%2?0xffcd51:0xffe083)
      }
    }
   }
 }
}
// Helena's gold lamp is mentioned in Yoma 3:10. The bowl and suspension are interpretive.
function hangingLamp(y,h){
 const z=-4.82,cy=y+13.09;
 beam([0,y+h,z],[0,cy+1.74,z],.031,gold,9,8);
 pillar(0,cy+1.63,z,.126,.23,.066,glint,9,10);
 for(let i=0;i<3;i++){
  let a=TAU*i/3;
  beam([0,cy+1.68,z],[.741*cos(a),cy+.15,z+.741*sin(a)],.024,glint,9,6)
 }
 pillar(0,cy-.26,z,.012,.18,.15,gold,9,12);
 pillar(0,cy-.08,z,.166,.117,.47,glint,9,16);
 pillar(0,cy+.035,z,.47,.144,.776,gold,9,20);
 pillar(0,cy+.176,z,.8,.086,.799,glint,9,20);
 pillar(0,cy+.26,z,.74,.027,.68,0xc1872f,9,20);
 for(let i=0;i<10;i++){
   let a=TAU*i/10;
   pillar(.74*cos(a),cy+.216,z+.74*sin(a),.064,.111,.133,0xffe287,9,7)
 }
}
function sanctuary(){
 // Cubit = .44 scene units. The main silhouette follows Middot 3:6-8 and 4:6-7.
 const y=base,H=40.92,whiteStone=0xfff7e1;
 box(0,court,-3.52,44,2.64,7.04,ivory,3,true);
 for(let i=0;i<12;i++){
   let z=stairEdges[i],d=z-(stairEdges[i+1]||0);
   box(0,court,z-d/2,44,.22*(i+1),d,whiteStone,4);
   for(let j=0;j<22;j++){
     let x=-21+j*2;
     relief(x,court+.22*i,z+.001,1.995,.208,.017,whiteStone,4,.025)
   }
   box(0,court+.22*(i+1)-.05,z+.012,44,.05,.048,whiteStone,4)
 }
 for(let style of [2]){
 buildStyle=style;
 const josephus=style===2, body=josephus?26.4:30.8, gate=josephus?11:8.8,high=josephus?30.8:17.6;
 const faceMat=josephus?0xf7c253:whiteStone,tex=josephus?9:3;
 box(0,court,-25.52,body,2.64,36.96,ivory,3,true);
 interior(y,body);carving(y,gate,high,josephus);
 for(let s of [-1,1]){
  // Shoulders of the porch and open first portal
  let wing=22-gate/2;
  box(s*(11+gate/4),y,-3.52,wing,H,7.04,whiteStone,3,true);
  if(josephus){
    box(s*(11+gate/4),y,.018,wing,H-1.32,.17,faceMat,9);
    box(s*4.95,y,-7.1,1.1,31,.38,0xe5a333,9,true);
    box(s*5.48,y,-4.5,.08,high,4.8,gold,9)
  }
  box(s*(gate/2+1.79),y,.07,3.58,josephus?high:25.45,.18,gold,9);
  box(s*(gate/2+.28),y,.15,.56,high,.53,glint,9);
  box(s*(gate/2+.43),y,-1.04,.97,high,2.2,gold,9);
  box(s*(gate/2+.7),y,.179,.13,high,.163,0xd18b2c,9);
  // Engaged piers and cornices are conjectural. No figurative motifs.
  for(let x of [8.92,20.02]){
    box(s*x,y,.23,2.5,31.4,.9,whiteStone,4,true);
    box(s*x,y,.29,3.17,.98,1.22,whiteStone,4);
    box(s*x,y+.98,.33,2.93,.31,1.11,ivory,4);
    for(let k=-4;k<=4;k++)pillar(s*x+k*.254,y+1.28,.655,.089,28.84,.09,whiteStone,4,7,1,0,false);
    for(let k=0;k<5;k++)box(s*x,y+30.12+k*.24,.34,2.54+.19*k,.24,.97+.13*k,k===1||k===4?glint:whiteStone,4)
  }
  box(s*14.45,y+1.38,.05,8.35,28.8,.19,faceMat,tex);
  for(let j=0;j<4;j++){
    let z=-12.2-9.25*j;
    box(s*(body/2+.015),y,z,.2,16.55,1.15,whiteStone,4);
    box(s*(body/2+.035),y+15.92,z,.34,.45,1.57,ivory,4);
    for(let k=0;k<3;k++){
      let h=y+4.15+k*5.19;
      box(s*(body/2+.015),h,z+1.85,.078,1.26,.46,0x684b35,5);
      box(s*(body/2+.1),h-.12,z+1.85,.26,.18,.74,whiteStone,4);
      box(s*(body/2+.075),h+1.26,z+1.85,.19,.145,.71,whiteStone,4)
    }
    box(s*11.059,y+24,z+j*1.16,.14,4.55,.71,0x5b3822,5);
    box(s*11.08,y+23.8,z+j*1.16,.31,.27,1.01,white,4)
  }
 }
 box(0,y+high,-1.1,gate,H-high,2.2,whiteStone,3,true);
 let vault=josephus?high:22.1;
 box(0,y+vault,-4.62,gate,H-vault,4.84,whiteStone,3,true);
 box(0,y+17.5,-6.91,gate,vault-17.5,.22,0xd69433,9);
 box(0,y+9.26,-6.905,8.55,8.24,.225,0x86511c,9);
 for(let s of [-1,1]){
   box(s*4.05,y+9.26,-6.766,.156,8.24,.243,glint,9);
   box(0,y+13.38+s*4.12,-6.766,8.24,.16,.243,glint,9)
 }
 box(0,y+high,.052,gate,josephus?H-1.32-high:7.85,.18,gold,9);
 if(josephus){
   box(0,y+high,.29,12.54,.43,.77,glint,9);
   box(0,y+high,-1.09,11,.09,2.2,gold,9)
 }else for(let j=0;j<5;j++){
  let w=(22+2*j)*.44,h=y+17.6+j*1.14;
  box(0,h,.29,w,.63,.88,0xb18243,5);
  box(0,h+.09,.74,w+.09,.107,.12,glint,9);
  box(0,h+.47,.74,w+.09,.105,.12,glint,9);
  if(j<4)box(0,h+.63,.3,w+.31,.51,.67,whiteStone,3)
 }
 if(!josephus)for(let s of [-1,1]){
   for(let h of [14.1,20.55])box(s*4.04,y+h,-4.62,.44,.44,4.88,wood,5);
   for(let i=0;i<80;i++){
    let x=s*3.68,h=y+vault-.24-i*.23,z=-3.14;
    let a=i%2?.025:.084,b=i%2?.084:.025;
    let link=j=>[x+a*cos(j*PI/3),h+.145*sin(j*PI/3),z+b*cos(j*PI/3)];
    for(let j=0;j<6;j++)beam(link(j),link(j+1),.018,glint,9,4)
   }
 }
 goldenVine(y);hangingLamp(y,vault);
 for(let [h,w,ht,d,c] of [[31.29,44.34,.43,1.94,ivory],[31.72,44.65,.27,2.22,glint],[31.99,44.4,.37,1.52,whiteStone],[32.36,44.16,2.16,1.07,gold],[34.52,44.5,.34,1.86,glint],[34.86,44.88,.64,2.19,whiteStone],[38.42,44.13,.38,1.23,ivory],[38.8,44.7,.33,1.67,gold],[39.13,44.9,.47,2.03,whiteStone],[39.6,44.1,1.32,.67,whiteStone]]){
   box(0,y+h,0,w,ht,d,c,c===gold||c===glint?9:4)
 }
 for(let i=-32;i<=32;i++){
  box(i*.67,y+34.64,.92,.365,.52,.48,whiteStone,4);
  pillar(i*.675,y+H,-.31,.082,.44,.001,glint,9,6)
 }
 for(let s of [-1,1]){
  for(let i=0;i<10;i++)pillar(s*21.75,y+H,-.93-i*.64,.082,.44,.001,glint,9,6);

 }
 for(let [h,d,w] of [[.12,.96,.51],[1.08,.23,.71],[5.27,.22,.33],[10.46,.22,.33],[16.02,.41,.48]]){
   for(let s of [-1,1])box(s*body/2,y+h,-25.52,w,d,36.96+w,whiteStone,4);
   box(0,y+h,-44,body,d,w,whiteStone,4)
 }
 rim(0,y+16.44,-25.52,body,36.96,whiteStone);
 rim(0,y+H-1,-23.1,22,32.1,whiteStone);
 finishSanctuary(y,body,josephus);
 }
 buildStyle=0;
 // Altar, corner horns and south approach
 const az=16.72;
 box(-5.5,court,az,14.08,.44,14.08,ivory,4,true);
 box(-5.5,court+.44,az,13.2,2.2,13.2,0xf3e6cb,4,true);
 box(-5.5,court+2.17,az,13.226,.063,13.226,0xa1412a,4);
 box(-5.5,court+2.64,az,12.32,1.32,12.32,white,4,true);
 for(let i of [-1,1])for(let j of [-1,1])box(-5.5+i*5.94,court+3.96,az+j*5.94,.44,.44,.44,white,4);
 let a=-25.71,b=-11.63,u=court,t=court+3.96,f=az-3.52,g=az+3.52;
 face([a,u,f],[a,u,g],[b,t,g],[b,t,f],ivory,4);
 face([a,u,g],[b,u,g],[b,t,g],null,ivory,4);face([b,u,f],[a,u,f],[b,t,f],null,ivory,4);
 solid((a+b)/2,az,b-a,7.04);
 // A bronze basin to the south of the axis. Twelve taps, as in Yoma 3:10.
 let bx=-14.37,bz=9.34,by=court;
 pillar(bx,by,bz,.72,1,.43,bronze,9);
 pillar(bx,by+1,bz,.44,.94,1.34,0xcb8746,9,24);
 pillar(bx,by+1.94,bz,1.39,.12,1.42,bronze,9,24);
 pillar(bx,by+2.05,bz,1.26,.018,1.28,0x3f6159,7,24);solid(bx,bz,2.57,2.57);
 for(let j=0;j<12;j++){
   let a=j*TAU/12;
   let p=(r,h)=>[bx+cos(a)*r,by+h,bz+sin(a)*r];
   beam(p(.62,1.25),p(1.45,1.25),.05,bronze,9,7);
   beam(p(1.45,1.3),p(1.45,1.1),.058,bronze,9,7)
 }
 // Middot 3:5 and 5:2. Ring arrangement follows the six-by-four reading.
 for(let row=0;row<6;row++)for(let col=0;col<4;col++){
   let x=5.8+row*1.76,z=az+3.25*(col-1.5);
   let p=a=>[x+cos(a)*.134,court+.043+.018*cos(a),z+.134*sin(a)];
   for(let i=0;i<10;i++)beam(p(i*TAU/10),p((i+1)*TAU/10),.022,0x78604c,0,4)
 }
 for(let j=0;j<8;j++){
  let z=az+(j-3.5)*1.74;
  pillar(20.6,court,z,.22,1.84,.197,white,4,10);
  box(20.6,court+1.84,z,.63,.49,.57,wood,5);
  solid(20.6,z,.49,.48);
  for(let s of [-1,1])box(18.22,court,z+s*.43,.76,.8,.15,white,4);
  box(18.22,court+.8,z,1.08,.16,1.42,0xfff8e5,4);solid(18.22,z,1.08,1.42)
 }

}
function temple(){
 // Courts in cubits at .44 metres per cubit.
 box(0,0,22,59.4,women,141.68,ivory,3);
 slab(0,women+.005,63.14,59.4,59.4,0xe6cba5,1);
 box(0,women,-7.7,59.4,court-women,82.28,ivory,3);
 slab(0,court+.005,-7.7,59.4,82.28,0xf5dab6,1);
 for(let s of [-1,1]){
  box(s*29.1,women,63.14,1.2,7.5,59.4,ivory,3,true);
  box(s*29.1,0,-7.7,1.2,court+8,82.28,ivory,3,true);
  row(s*25.2,court,-7.7,77,false,7.6,5.55,.56,1);
  box(s*27.3,court+7.6,-7.7,4.7,.68,78,ochre,10);
  row(s*25,women,63.14,55,false,6.32,4.55,.5,0);
  box(s*27.3,women+6.35,63.14,4.9,.61,57,ochre,10);
  for(let z of [46,81]){
   box(s*22.5,women,z,12,4.9,1,stone,3,true);
   box(s*16.5,women,z+(z===46?-5:5),.9,4.9,10,stone,3,true);
   rim(s*22.5,women+4.9,z,12,.88)
  }
  for(let i=0;i<8;i++){
    let z=38+i*7.17;
    box(s*28.2,women,z,.69,6.29,1.1,white,4)
  }
  for(let i=0;i<6;i++)box(s*27.7,0,-40+i*12.8,3.6,13.92,7.3,stone,3,true)
 }
 box(0,0,-48.09,59.4,court+8.35,1.5,ivory,3,true);
 rim(0,court+8.35,-48.09,59.4,1.5);
 frontGate(33.44,court,15.4,11.5,3.66,59.4,true);
 nicanorCraft();
 frontGate(92.84,women,15.9,10.9,3.14,59.4,false);
 for(let s of [-1,1]){
  box(s*18.7,women,33.44,22,court-women,2.4,ivory,3,true);
  box(s*18.75,0,92,21.9,2.4,2,stone,3,true);
 }
 // Fifteen semicircular stairs
 for(let i=0;i<15;i++){
  let r=10.55-i*.37,y=women+.22*i;
  for(let j=0;j<34;j++){
   function p(k,h,R){let a=PI*k/34;return [R*cos(a),h,35.24+R*sin(a)]}
   face(p(j+1,y,r),p(j,y,r),p(j,y+.22,r),p(j+1,y+.22,r),i%2?0xe2c59e:0xf3dfbe,4);
   let s=i===14?0:r-.37;face(p(j,y+.22,r),p(j,y+.22,s),p(j+1,y+.22,s),p(j+1,y+.22,r),white,4)
  }
 }
 box(0,women,33.44,15.4,court-women,3.61,white,3);
 for(let i=0;i<12;i++)box(0,i*.2,98.59-i*.5,22,.21,.51,ivory,4);
 sanctuary();soreg()
}

// The nave is accessible for the virtual tour. The innermost chamber stays screened.
function interior(y,body){
 const deep=0x80451b,honey=0xe9a344,fire=0xffdd71,N=8.8,len=17.6,z0=-9.68,z1=z0-len;
 for(let s of [-1,1]){
   box(s*(body/4+2.2),y,-25.52,body/2-4.4,16.47,36.96,white,3,true);
   box(s*7.7,y+16.45,-23.1,6.6,2.9,32.1,white,3,true);
   box(s*3.3,y,-8.36,2.2,17.6,2.64,honey,9,true);
   box(s*2.39,y,-7,.38,8.8,.44,glint,9,true);
   // The outer pair of open doors covers the wall depth. The inner pair rests inside the nave.
   for(let k of [0,1]){
     let X=s*(k?3.28:2.12),Z=k?-9.78:-8.34;
     box(X,y,Z,k?2.14:.112,8.79,k?.11:2.22,gold,9,true);
     for(let j=0;j<4;j++){
       box(X-s*(k?0:.065),y+.24+j*2.13,Z-(k?.065:0),k?1.85:.042,1.86,k?.042:1.85,glint,9);
       box(X-s*(k?0:.095),y+.32+j*2.13,Z-(k?.095:0),k?1.69:.04,1.7,k?.04:1.69,0xdd9d3b,9)
     }
   }
   hanging(s*3.28,y+8.86,-6.54,2.04,8.67);
   for(let i=0;i<7;i++){
     let z=-10.94-i*2.51;
     box(s*4.393,y,z,.11,17.62,2.493,honey,9);
     box(s*4.319,y+.46,z,.06,16.3,2.37,0xe4a244,9);
     for(let h of [.48,4.55,8.64,12.73,16.78])box(s*4.3,y+h,z,.14,.1,2.5,glint,9)
   }
 }
 box(0,y+8.8,-8.36,4.4,8.8,2.64,honey,9,true);
 box(0,y+8.8,-7,5.37,.37,.85,glint,9);
 box(0,y,-35.64,N,17.6,16.72,white,3,true);
 box(0,y+17.6,-23.1,22,22.32,32.12,white,3,true);
 box(0,y+17.49,-18.48,N,.13,len,deep,5);
 for(let i=0;i<12;i++)box(0,y+17.33,-10.43-i*1.44,N,.17,.31,glint,9);
 slab(0,y+.009,-13.62,N,27.24,0xefe0bb,4);
 hanging(0,y+17.33,z1+.28,8.78,16.83);
 solid(0,z1+.46,N,.55);
 // Incense altar
 let z=-16.8;
 box(0,y,z,.87,1.29,.87,honey,9,true);
 for(let h of [.06,.22,1.09,1.28])box(0,y+h,z,1,.086,1,glint,9);
 for(let s of [-1,1])for(let k of [-1,1])pillar(s*.37,y+1.34,z+k*.37,.099,.19,.067,fire,9,8);
 // Table on the north side
 let x=3.13;z=-20.3;
 for(let s of [-1,1])for(let k of [-1,1])pillar(x+.35*s,y,z+k*.74,.076,.97,.093,glint,9,8);
 box(x,y+.94,z,.98,.16,1.81,glint,9,true);solid(x,z,.98,1.8);
 for(let k of [-1,1])for(let j=0;j<6;j++)box(x,y+1.12+j*.083,z+k*.46,.62,.071,.41,0xffce86,4);
 // Seven-branched lampstand to the south
 x=-3;z=-20.3;
 solid(x,z,2.1,.73);pillar(x,y,z,.46,.18,.42,gold,9,8);
 pillar(x,y+.18,z,.34,.26,.124,glint,9,8);
 pillar(x,y+.44,z,.063,1.4,.056,fire,9,10);
 for(let i=1;i<=3;i++){
  let r=i*.298;
  for(let s of [-1,1]){
   function q(j){let a=PI*.5*j/10;return [x+s*r*sin(a),y+1.79-r*cos(a),z]}
   for(let j=0;j<10;j++)beam(q(j),q(j+1),.045,fire,9,7)
  }
  pillar(x,y+1.72-r,z,.103,.14,.104,glint,9,8)
 }
 for(let i=-3;i<=3;i++){
  let a=x+i*.298;pillar(a,y+1.76,z,.047,.14,.118,gold,9,10);
  pillar(a,y+1.9,z,.123,.052,.11,fire,9,10);
  pillar(a,y+1.96,z,.051,.159,.001,0xfff2a4,14,7)
 }
}

// Low barrier around the inner precinct. Tablet locations are illustrative.
function soreg(){
 function rail(a,b,k,along){
  let w=b-a,mid=(a+b)/2,x=along?mid:k,z=along?k:mid;
  box(x,0,z,along?w:.36,.24,along?.36:w,ivory,4,true);
  box(x,1.18,z,along?w:.31,.14,along?.31:w,white,4);
  solid(x,z,along?w:.26,along?.26:w,0,1.32);
  let n=ceil(w/2.2);
  for(let j=0;j<=n;j++){
    let u=a+j*w/n;
    box(along?u:k,.22,along?k:u,.2,.98,.2,ivory,4);
    if(j<n){
     let v=u+w/n;
     for(let [a,b] of [[.25,1.18],[1.18,.25]])beam([along?u:k,a,along?k:u],[along?v:k,b,along?k:v],.072,white,4,4)
    }
  }
 }
 for(let s of [-1,1]){
  for(let [a,b]of [[-65,-42],[-37,-10],[-5,24],[29,55],[60,85],[90,113]])rail(a,b,s*42,false);
  for(let z of [-65,113])rail(s===1?5.5:-42,s===1?42:-5.5,z,true);
  for(let u of [6.35,28.4]){
   let x=s*u,z=113.24;
   box(x,.66,z,1.18,.90,.19,white,4);
   face([x-.545,.73,z+.105,1,0,1],[x+.545,.73,z+.105,1,1,1],[x+.545,1.49,z+.105,1,1,0],[x-.545,1.49,z+.105,1,0,0],0xf8e1bf,17)
  }
 }
}

function tablet(){
 let data=new Uint8Array(65536);
 for(let i=0;i<data.length;i++)data[i]=206+((i*12931+i*i)%17);
 if(typeof document==='undefined')return data;
 const lines=['ΜΗΘΕΝΑΑΛΛΟΓΕΝΗΕΙΣΠΟ','ΡΕΥΕΣΘΑΙΕΝΤΟΣΤΟΥΠΕ','ΡΙΤΟΙΕΡΟΝΤΡΥΦΑΚΤΟΥΚΑΙ','ΠΕΡΙΒΟΛΟΥΟΣΔΑΝΛΗ','ΦΘΗΕΑΥΤΩΙΑΙΤΙΟΣΕΣ','ΤΑΙΔΙΑΤΟΕΞΑΚΟΛΟΥ','ΘΕΙΝΘΑΝΑΤΟΝ'];
 let c=document.createElement('canvas');c.width=c.height=256;
 let g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#333';g.font='bold 26px serif';g.direction='ltr';
 lines.forEach((line,i)=>g.fillText(line,8,33+i*34,min(239,line.length*13.8)));
 let pixels=g.getImageData(0,0,256,256).data;
 for(let i=0;i<data.length;i++)data[i]*=pixels[4*i]/255;
 return data
}

;
