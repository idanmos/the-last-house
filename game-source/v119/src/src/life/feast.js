// Festival camps: pilgrims' goat-hair tents on the slopes round the city at
// Passover and Sukkot (War 6.423-425 counts the Passover crowds), and leafy
// booths beside the houses at Sukkot.
const feastSpots=[];
function placeFeastSpots(){
 for(let z=300;z<1300;z+=17)for(const off of [-46,-28,24,40,62]){const x=roadEast(z)+off+((z*7)%9),zz=z+((x*3)%5);
  if(valid(x,zz,height(x,zz),2.2))feastSpots.push({x,z:zz,y:height(x,zz),a:(z*.37+off)%TAU,tent:true})}
 for(const n of crowd){if(n.kind!=='local'||n.id%3)continue;const x=n.home[0]+2.6,z=n.home[1]+1.4;if(valid(x,z,height(x,z),1.4))feastSpots.push({x,z,y:height(x,z),a:n.id%4*PI/2,tent:false})}
}
function feastKind(){const f=calFeastName();return f.includes('פסח')?'pesach':f.includes('סוכות')?'sukkot':''}
function tent(q){
 const si=sin(q.a),co=cos(q.a),T=(u,v,w)=>[q.x+co*u-si*w,q.y+v,q.z+si*u+co*w];
 const W=1.9,L=2.3,H=1.7,lo=.35,c=[0x2a231d,0x352b23,0x221c17][(q.x|0)&1?0:1];
 for(const s of [-1,1]){face(T(0,H,-L),T(0,H,L),T(s*W,lo,L),T(s*W,lo,-L),c,21);beam(T(s*W,lo,-L),T(s*W*1.5,0,-L-.4),.012,0x8a7a5a,0,3)}
 face(T(-W,lo,L),T(W,lo,L),T(0,H,L),T(0,H,L),c,21);
 for(const w of [-L,0,L])beam(T(0,0,w),T(0,H,w),.03,0x5a4330,0,4);
 for(let k=-2;k<=2;k++)beam(T(-W*.98,lo+.05,k*.9),T(W*.98,lo+.05,k*.9),.008,0x6a5a48,0,3)
}
function booth(q){
 const si=sin(q.a),co=cos(q.a),T=(u,v,w)=>[q.x+co*u-si*w,q.y+v,q.z+si*u+co*w],H=2.1;
 for(const [u,w] of [[-1,-1],[1,-1],[-1,1],[1,1]])beam(T(u,0,w),T(u,H,w),.05,0x7a5a3a,0,5);
 for(const w of [-1,1])beam(T(-1.05,H,w),T(1.05,H,w),.04,0x6a4a2e,0,4);
 for(let k=0;k<7;k++){const u=-1+k/3;beam(T(u,H+.04,-1.1),T(u,H+.04,1.1),.03,0x5a6a2e,0,4);
  face(T(u-.18,H+.08,-1.1),T(u+.18,H+.08,-1.1),T(u+.18,H+.1,1.1),T(u-.18,H+.1,1.1),[0x5e7430,0x6c7a34,0x4e6428][k%3],21)}
 for(let k=0;k<9;k++){const w=-1+k/4;beam(T(-1,0,w),T(-1,1.4+.1*sin(k*3),w),.02,0x9a8a5a,0,3)}
}
