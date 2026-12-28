// trail.js
'use strict';
// The terrain mesh and the hoof/foot queries share the same triangle diagonal.
// Extra rows along the riverbed keep a shallow crossing without floating roads.
const valleyRows=[125,129,133,140,150,160];
for(let z=168;z<320;z+=8)valleyRows.push(z);
valleyRows.push(320,325,328,329.7,331,333,335,336.3,338,342,350);
for(let z=358;z<947;z+=8)valleyRows.push(z);
valleyRows.push(948);
for(let z=956;z<=1572;z+=8)valleyRows.push(z);
function hillVertex(x,z){
 let hill=hillFormula(x,z),a=abs(z-333);
 if(a<17)hill=mix(streamBed(x)+(a<=2?-.19+.014*a:.14+.32*(a-3.3)),hill,smooth(3.3,17,a));
 return hill
}
const hills=new Map();
function hillPoint(i,j){
 let k=i*500+j;
 if(!hills.has(k))hills.set(k,hillVertex(i*10,valleyRows[j]));
 return hills.get(k)
}
function countryside(x,z){
 let l=0,h=valleyRows.length-1;
 while(h>l+1){let m=(l+h)>>1;if(z<valleyRows[m])h=m;else l=m}
 let i=floor(x*.1),u=x*.1-i,v=clamp((z-valleyRows[l])/(valleyRows[h]-valleyRows[l]),0,1);
 let a=hillPoint(i,l),c=hillPoint(i+1,h);
 return u>v?(1-u)*a+v*c+(u-v)*hillPoint(i+1,l):(1-v)*a+u*c+(v-u)*hillPoint(i,h)
}
function wet(x,z){return isWetSeason()&&inChannel(x,z)}
function inChannel(x,z){
 if(z<330||z>336||x< -385||x>268)return false;
 return abs(z-333)<2.55+.18*sin(x*.83)
}
function roadWidth(z){
 const s=.5*(roadEast(z+1)-roadEast(z-1));
 return (2.23+.31*sin(.217*z)+.29*cos(.063*z)+.12*sin(z*.49)+.78*smooth(182,140,z))*sqrt(1+s*s)
}
function surfaceAt(x,z){
 if(wet(x,z))return 'water';
 if(z>=(x>=-270?160:125))return abs(x-roadEast(z))<roadWidth(z)?'earth':'grass';
 return 'stone'
}
function landscape(){
 detail=9;
 function road(points,z,b){
   let n=ceil((b-z)/1.71);
   for(let j=0;j<n;j++){
    let u=mix(z,b,j/n),v=mix(z,b,(j+1)/n);
    let start=roadEast(u),end=roadEast(v),l=roadWidth(u),r=roadWidth(v);
    let frac=k=>(k-u)/(v-u),center=k=>mix(start,end,frac(k)),width=k=>mix(l,r,frac(k));
    let a=points;
    for(let inside of [p=>u-p[2],p=>p[2]-v,p=>p[0]-center(p[2])-width(p[2]),p=>center(p[2])-p[0]-width(p[2])]){
      let out=[];
      for(let i=0;i<a.length;i++){
        let p=a[i],q=a[(i+1)%a.length],f=inside(p),g=inside(q);
        if(f<=0)out.push(p);
        if((f<0&&g>0)||(f>0&&g<0))out.push(p.map((h,k)=>mix(h,q[k],f/(f-g))))
      }
      a=out;if(a.length<3)break
    }
    a=a.map(([x,y,k])=>[x,y+.028,k,1,(x-center(k))/(2*width(k))+.5,k*.171+x*.024]);
    let c=tone(0xd8b489,1+.034*sin(.61*u)+.053*cos(.122*u));
    for(let i=2;i<a.length;i++)face(a[0],a[i-1],a[i],null,c,19)
   }
 }
 for(let i=-95;i<34;i++)for(let j=0;j<valleyRows.length-1;j++){
   let x=i*10,z=valleyRows[j],b=valleyRows[j+1];
   if(x>=200&&z<160)continue;
   let pt=(u,v)=>[10*u,hillPoint(u,v),valleyRows[v]];
   let A=pt(i,j),B=pt(i,j+1),C=pt(i+1,j+1),D=pt(i+1,j);
   let tan=0xc3a26e,sage=0xb9ad71,waterbank=0x857957;
   let carpet=sin(x*.079+z*.056)+.53*sin(x*.236-z*.187)+.63*cos(x*.029+z*.149);
   let pasture=z>395&&z<1542&&abs(x-roadEast(z))<83+26*carpet;
   let col=abs((z+b)*.5-333)<6?waterbank:z<361?tan:pasture?(carpet>.44?0x909650:carpet<-.71?0xb0a962:0x9da25e):z>800?tan:sage;
   for(let P of [[A,B,C],[A,C,D]]){
     face(...P,null,col,8);
     if(min(roadEast(z),roadEast(b))<=x+20&&max(roadEast(z),roadEast(b))>=x-10)road(P,z,b)
   }
   if(j===5&&i>=-27&&x<200){
    // The eastern retaining wall: ashlar courses leaning slightly back.
    const a=eastEdge(x)-.05,b=eastEdge(x+10)-.05,g=eastFoot(x),h=eastFoot(x+10),n=9,lean=.7;
    for(let k=0;k<n;k++){
     const t=k/n,T=(k+1)/n,at=(X,G,e,q)=>[X,G*(1-q),e+lean*(1-q),.72+.28*min(1,q*3)];
     face(at(x,g,a,t),at(x+10,h,b,t),at(x+10,h,b,T),at(x,g,a,T),tone(0xe3cda6,.95+.06*sin(x*1.7+k*2.3)),3)
    }
   }
 }
 // Seasonal ribbon of water. A local interpretation of the rainy-season valley.
 function edge(i,s){
   let x=i*1.25,z=333+s*(2.63+.16*sin(.78*x));
   return [x,countryside(x,333)+.178-.022*s*s,z,1-.08*abs(s),x*.2,z*.2]
 }
 buildStyle=3;
 for(let i=-308;i<214;i++){
   let strips=[-1,-.85,-.56,0,.56,.85,1];
   for(let j=1;j<strips.length;j++){
    let a=strips[j-1],b=strips[j];
    face(edge(i,a),edge(i,b),edge(i+1,b),edge(i+1,a),j===1||j===6?0x858569:j===2||j===5?0x698777:0x487d79,7)
   }
 }
 buildStyle=0;detail=0
}
function wayside(){
 const old=seed;seed=6767;
 const twig=0x79513a;
 function rock(x,z,r){
  let y=height(x,z),c=pick([0xceb48c,0xbca278,0xa18c68,0x968064]),phase=range(0,6),q=range(.69,1.07);
  let ring=Array.from({length:6},(_,i)=>{
   let a=phase+TAU*i/6;return [cos(a)*r*range(.78,1.12),sin(a)*r*q]
  });
  for(let i=0;i<6;i++){
   const pt=(k,t)=>[x+ring[k][0]*(t?.61:1),y+r*(t?.42+ring[k][0]*.1:-.35),z+ring[k][1]*(t?.61:1),t?1:.55];
   let j=(i+1)%6;
   face(pt(j,0),pt(i,0),pt(i,1),pt(j,1),c,8);
   face(pt(j,1),pt(i,1),[x+.1*r,y+.55*r,z],null,c,8)
  }
 }
 function bush(x,z,H,reed=false){
   let c=reed?pick([0x76803b,0x7b8c51,0x475830]):pick([0x979046,0xb5944c,0x949347,0xc8ab60,0x6c7739]);
   for(let k=0;k<(reed?15:9);k++){
    let a=2.4*k+x,r=H*range(.11,.72),u=x+cos(a)*r,v=z+sin(a)*r,Y=height(u,v)-.037;
    let w=H*(reed?.064:.107),h=H*range(.46,1.24),dx=w*sin(a),dz=-w*cos(a);
    let mid=[u+cos(a)*h*.21,Y+h*.6,v+sin(a)*h*.21,.91];
    let tip=[u+cos(a)*h*.59,Y+h,v+sin(a)*h*.59,1.28];
    let l=[u-dx,Y,v-dz,.39],b=[u+dx,Y,v+dz,.43],q=[mid[0]+dx,mid[1],mid[2]+dz];
    face(l,b,q,mid,c,18,1,[.32*cos(a),.86,.32*sin(a)]);face(mid,q,tip,null,c,18,1,[.36*cos(a),.79,.4*sin(a)])
   }
 }
 detail=1;
 for(let i=0;i<2510;i++){
   let z=range(143,820),s=(i&1)?1:-1,x=roadEast(z)+s*(roadWidth(z)+range(-.36,.25)+pow(rand(),2)*16.3);
   if(abs(z-333)<3)continue;
   if(i%5===0)rock(x,z,range(.14,.61));
   else bush(x,z,range(.17,.61))
 }
 for(let i=0;i<660;i++){
   let x=range(-215,100),z=333+(i%2?-1:1)*range(2.84,6.2);
   if(abs(x-roadEast(z))<4.1)continue;
   if(i%4===0)rock(x,z,range(.3,.92));
   else bush(x,z,range(.35,1.17),true)
 }
 const grassSeed=seed;
 // Bunch grasses, scattered seed heads, and darker groups on moist slopes.
 for(let i=0;i<13150;i++){
   let pasture=i>=12500,extension=i>=8950;
   let z=pasture?range(842,865):extension?range(814,1495):range(147,814),s=i%2?-1:1;
   let x=roadEast(z)+s*(roadWidth(z)+pow(rand(),1.6)*(pasture?11:25)-.18);
   if(extension&&!pasture&&(z>980&&z<1047||z>1240&&z<1318))continue;
   if(inChannel(x,z)||sin(z*.277+x*.16)+.79*cos(.479*x-z*.238)<-.87)continue;
   let color=abs(z-333)<7?0x788248:pick([0x8b944b,0x7b8840,0xabb365,0xc9b575,0xa2a05a,0xcbb46e]);
   let H=range(.22,.77),W=H*range(.75,1.3);
   if(pasture){H*=.83;W*=1.18;color=pick([0x9da654,0x7d8d33,0xb6bd63,0x618038,0x879a40])}
   for(let j=0;j<3;j++){
     let a=i*2.44+j*1.043,u=W*cos(a),v=W*sin(a);
     function corner(k,l){
       let U=x+u*k,V=z+v*k;
       return [U,height(U,V)-.057+H*l,V,l?1.31:.47,.5+.5*k,1-l]
     }
     face(corner(-1,0),corner(1,0),corner(1,1),corner(-1,1),color,25,1,[.23*cos(a),.88,.23*sin(a)])
   }
 }
 for(let i=0;i<95;i++){
   const z=range(839,870),x=roadEast(z)+(i%2?1:-1)*(roadWidth(z)+range(.3,12.7));
   if(i%4===0)rock(x,z,range(.18,.51));else bush(x,z,range(.25,.61))
 }
 seed=grassSeed;
 detail=0;
 for(let i=0;i<69;i++){
   let z=range(179,772),x=roadEast(z)+(i%2?1:-1)*(roadWidth(z)+range(6,13));
   if(abs(z-333)>13&&!(z>352&&z<397&&x< -75))olive(x,z,range(3.7,6))
 }
 for(let s of [-1,1]){
   for(let k=0;k<4;k++)tree(-335+s*(7.7+k%2*3.3),88+8*k,7.4+1.6*k,k%2);
   let Y=height(-335,122);
   for(let j=0;j<11;j++){
    let h=Y+.543*j;
    relief(-335+s*3.99,h,120.48,.92,.526,.22,ivory,4,.05)
   }
   for(let j=0;j<4;j++){
    let u=-335+s*(3.38-j*.075);
    box(u,Y,122.5,.068,5.65,3.59,wood,5);
    if(j===3){
     solid(u,122.5,.29,3.62,Y,Y+5.65);
     for(let h of [.47,1.28,4.36,5.11])box(u,Y+h,122.5,.15,.24,3.64,0x594331,9)
    }
   }
   for(let i=0;i<14;i++){
    let x=-335+s*(5.42+range(0,2.42)),z=110+range(-1.46,1.34);
    pot(x,height(x,z),z,range(.22,.52),pick([0x945735,0xc48050,0xd39867]))
   }
   solid(-335+s*6.65,110,3,3.27);
   for(let k=0;k<5;k++){
     let z=145+k*4.23,x=roadEast(z)+s*5.02,y=height(x,z);
     pillar(x,y-.04,z,.106,1.18,.08,twig,5,7);
     if(k)for(let h of [.47,.91]){
       let u=roadEast(z-4.23)+s*5.02;
       beam([x,y+h,z],[u,height(u,z-4.23)+h,z-4.23],.051,twig,5,6)
     }
     solid(x,z,.23,.23,y,y+1.13)
   }
 }
 detail=3;
 for(let i=0;i<18;i++){
   let a=PI*i/18,b=PI*(i+1)/18;
   function pt(k,r){return [-335+r*cos(k),height(-335,122)+3.18+sin(k)*r,120.38]}
   face(pt(a,3.03),pt(a,3.62),pt(b,3.62),pt(b,3.03),i%2?stone:ivory,4);
   face(pt(a,3.03),pt(b,3.03),[...pt(b,3.03).slice(0,2),124.5],[...pt(a,3.03).slice(0,2),124.5],stone,4)
 }
 detail=0;
 seed=old
}

// An imagined series of farms on the eastern extension of the measured relief.
// Keep a clear right of way on curves and preserve the seed of the old city.
function eastFarms(){
 const before=seed,level=detail;seed=32179;detail=0;
 const track=roadEast;
 for(let z=830;z<1549;z+=14+floor(rand()*13)){
   const side=rand()<.5?1:-1;
   const x=track(z)+side*range(8,25);
   if(z>977&&z<1035||z>1240&&z<1316||z>1470)continue;
   if(z%3)olive(x,z,range(3.8,5.5));else tree(x,z,range(5,9),1)
 }
 for(let s of [-1,1]){
   for(let i=0;i<104;i++){
     const z=832+rand()*712,x=track(z)+s*range(18,183),h=height(x,z);
     if((z<1032&&z>968||z>1230&&z<1324||z>1460)&&abs(x-track(z))<42)continue;
     const r=range(.43,3.4);
     const colour=pick([0xb3a37a,0xd5bc95,0xcbaf7d]);
     const ring=(k,t)=>{
       let a=(k%7)*TAU/7+x,L=r*(.86+.14*cos(a*3+x))*(t?.73:1);
       return [x+cos(a)*L+t*r*.16,h+r*(t?.36+.14*cos(a*2)+.11*sin(a):-.72),z+sin(a)*L*.91,t?.98:.5]
     };
     for(let k=0;k<7;k++){
       face(ring(k+1,0),ring(k,0),ring(k,1),ring(k+1,1),colour,2);
       face(ring(k+1,1),ring(k,1),[x+.16*r,h+.56*r,z],null,colour,2)
     }
     if(r>1.25)solid(x,z,1.3*r,1.3*r)
   }
 }
 // Individually coursed, tapered field shelter with a low doorway.
 const tx=track(1004)-10,tz=1004,ty=height(tx,tz);
 solid(tx,tz,4.4,4.4);
 for(let l=-4;l<14;l++){
   const n=22,r=2.3-.037*l;
   for(let i=0;i<n;i++){
     let u=TAU*(i+.5*(l&1))/n;
     if(cos(u)>.95&&l<6)continue;
     function q(j,top,inside){
       let a=u+(j?1:-1)*(PI/n-.002),d=r-.45*inside-.035*top;
       return [tx+cos(a)*d,ty+(l+top)*.31,tz+sin(a)*d,.84+.16*top]
     }
     let c=tone(0xc4af88,range(.88,1.11));
     face(q(0,0,0),q(0,1,0),q(1,1,0),q(1,0,0),c,2);
     for(let j=0;j<2;j++)face(q(j,0,0),q(j,0,1),q(j,1,1),q(j,1,0),c,2);
     if(l===13)face(q(0,1,0),q(0,1,1),q(1,1,1),q(1,1,0),c,2)
   }
 }
 pillar(tx,ty-1,tz,1.75,4.35,1.62,0x564337,5,20);
 box(tx+2.13,ty+1.75,tz,.65,.28,1.96,ivory,2);
 for(let j of [-1,1])tree(tx-1,tz+j*5.7,7.8,1);
 for(let side of [-1,1])for(let row=0;row<4;row++){
   for(let i=0;i<15;i++){
     let z=1260+i*2.66,x=track(z)+side*(8+row*6.4);
     if(i===6+row||i===7+row)continue;
     let y=height(x,z);
     box(x,y-1.17,z,.74,1.89,2.72,0xb9a27e,2,true);
     box(x,y+.72,z,.91,.14,2.69,0xdbc199,2);
     if(i%3===1&&row%2)olive(x+3*side,z,4.74)
   }
 }
 // A trellised strip and coloured fruit to the east of the shelter.
 for(let j=0;j<4;j++)for(let i=0;i<14;i++){
   let z=1014+2*i,x=track(z)+10+j*4,y=height(x,z);
   beam([x,y-.2,z],[x+.12,y+1.37,z],.058,wood,5,6);
   if(i<13)beam([x,y+1.16,z],[track(z+2)+10+j*4,height(track(z+2)+10+j*4,z+2)+1.16,z+2],.041,wood,5,5);
   detail=3;
   for(let k=0;k<8;k++){
     let a=k*2.39,w=range(.26,.62),u=x+cos(a)*.28,h=y+range(.74,1.4),v=z+sin(a)*.87;
     face([u-w,h-.2,v,.62,0,1],[u+w,h-.2,v,.62,1,1],[u+w,h+.64,v+.38,1.2,1,0],[u-w,h+.64,v+.38,1.2,0,0],pick([0x668339,0x718948,0x8d9b50]),24,1,[.3,.9,.3])
   }
   detail=0
 }
 let w=track(1510)+7.65,z=1510,h=height(w,z);
 for(let [x,d] of [[17,-13],[21,1],[17,15],[-16,14],[-19,-8],[-18,-20]])house(track(z+d)+x,z+d,9,8,4.45);
 stall(w,z-8,1,0x865035);tree(w+1,z+6,8);tree(w-13,z+2,6.3);
 pillar(w,h-.9,z,1.12,1.54,1.04,stone,2,18);pillar(w,h+.64,z,.86,.036,.86,0x342b23,0,20);
 for(let s of [-1,1])box(w+s*.94,h+.56,z,.14,2.13,.15,wood,5);
 box(w,h+2.68,z,2.52,.21,.21,wood,5);beam([w,h+.65,z],[w,h+2.68,z],.018,0x9c723d,5);
 solid(w,z,2.13,2.13);pot(w-1.61,height(w-1.61,z),z,.53,0xab6035);
 let b=height(w,z-3);box(w,b-.7,z-3,3.68,1.27,1.48,stone,2,true);
 water(w,b+.61,z-3,3.33,1.16);
 for(let s of [-1,1])box(w,b+.56,z-3+s*.66,3.69,.16,.18,ivory,2);
 seed=before;detail=level
}

;
