// The money changers. Every man owed the Temple half a shekel a year, in silver of Tyre only. By the Mishnah (Shekalim 1:3) their tables
// stood in the city from 15 Adar and in the Temple from 25 Adar; at Passover they were still there (John 2:14). For the rest of the year
// a few change foreign coin at the market below the south-western corner of the Mount: that part is inferred. Closed on the Sabbath and at night.
const changers=[];
function changersOut(q){
 const {m,d}=cal,temple=m===11&&d>=25||m===0&&d<=21;
 return marketOpen()&&(q.temple?temple:!temple&&(q.k<2||m===11&&d>=15))
}
function placeChangers(){
 const names=['מנחם','זכאי','יוחנן','אלעזר','חזקיה','שמעון','יצחק','טוביה'];
 for(const [temple,x0,z0,x1,z1,face,most] of [[false,-306,-172,-278,-140,PI,6],[true,-262,36,-238,112,PI/2,8]]){
  const L=[],mx=(x0+x1)/2,mz=(z0+z1)/2;
  for(let x=x0;x<=x1;x+=1.5)for(let z=z0;z<=z1;z+=1.5)L.push([x,z]);
  L.sort((a,b)=>hypot(a[0]-mx,a[1]-mz)-hypot(b[0]-mx,b[1]-mz));let k=0;
  for(const [x,z] of L){
   if(k>=most)break;const y=height(x,z),s=sin(face),c=-cos(face),tx=x+s*.62,tz=z+c*.62;
   if(!valid(x,z,y,.5)||!valid(tx,tz,y,1.1)||abs(height(tx,tz)-y)>.04||changers.some(q=>hypot(q.x-x,q.z-z)<4.2))continue;
   const n=addWalker(x,z,'merchant',null,face);if(!n)continue;
   const q={x:tx,y,z:tz,a:face,temple,k:k++,n};
   Object.assign(n,{group:'changer',changer:q,job:'שולחני',name:names[(k+(temple?3:0))%8],face,color:[0x7d6a4c,0x5a6472,0x8a5f48][k%3],appearance:3*(40+changers.length)+2,wait:1e9,house:{sit:.42,act:'write',far:.36,up:.6}});
   changers.push(q)
  }
 }
}
// a low table: a linen cloth, columns of silver and bronze, a small balance, a box with a slit, and the stool behind it
function changerTable(q){
 const si=sin(q.a),co=cos(q.a),T=(u,v,w)=>[q.x+co*u+si*w,q.y+v,q.z+si*u-co*w],wood=0x6b4a2e,H=.6; // u to the right of the one who sits, w away from him
 const slab=(u0,u1,w0,w1,v0,v1,c,t)=>{const P=[[u0,w0],[u1,w0],[u1,w1],[u0,w1]];for(let i=0;i<4;i++){const [a,b]=P[i],[e,f]=P[(i+1)%4];face(T(a,v0,b),T(e,v0,f),T(e,v1,f),T(a,v1,b),c,t)}face(...P.map(([a,b])=>T(a,v1,b)),c,t)};
 for(const u of [-.44,.44])for(const w of [-.2,.2])beam(T(u,0,w),T(u*.96,H-.04,w*.94),.026,wood,5,5);
 slab(-.52,.52,-.27,.27,H-.045,H,wood,5);slab(-.3,.34,-.275,.275,H,H+.006,0xe9dcc0,21);
 for(const u of [-.13,.13])for(const w of [-.56,-.84])beam(T(u,0,w),T(u*.9,.4,w),.02,wood,5,4);slab(-.19,.19,-.88,-.52,.38,.42,wood,5);
 for(let i=0;i<9;i++){const u=-.24+(i%5)*.115,w=i<5?.02:.13,h=.018+.05*((i*7+q.k*3)%5)/4,c=i%3===1?0xa06a3a:0xbdb8ab;pillar(...T(u,H+.006,w),.0145,h,.0145,c,0,9)}
 for(let i=0;i<6;i++)pillar(...T(.1+.045*i,H+.006,-.12+.03*(i%2)),.013,.004,.013,i%2?0xbdb8ab:0xb07a44,0,8);
 slab(.38,.5,-.16,.04,H,H+.1,0x4e3522,5);slab(.42,.46,-.09,-.03,H+.1,H+.101,0x17100a);
 const b=T(-.42,H,.05),t=T(-.42,H+.27,.05),br=0xa8813f;beam(b,t,.007,br,5,5);beam(T(-.42,H+.265,-.09),T(-.42,H+.265,.19),.004,br,5,4);
 for(const w of [-.09,.19]){beam(T(-.42,H+.265,w),T(-.42,H+.11,w),.0016,0x3a2c1c,0,3);pillar(...T(-.42,H+.1,w),.036,.008,.042,br,5,9)}
}
let changersKey='';
(window.__frameFX||=[]).push(()=>{ // nobody walks through a table that stands there
 if(!changers.length||!window.__way)return;const L=changers.filter(changersOut),key=L.map(q=>changers.indexOf(q)).join();if(key===changersKey)return;changersKey=key;
 __way.things('changers',L.map(q=>({shape:__way.disc(.5,.7),x:q.x,y:q.y,z:q.z,m:[1,0,0,1]})))
});
