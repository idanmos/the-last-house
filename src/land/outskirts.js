// The land right outside the walls of Jerusalem: the walls themselves, the Kidron, the Mount of Olives inside the city's own square, tombs, gardens.
// The old square of the city holds this land as a coarse sheet with old plants and blocks on it. Here it becomes the same land as everywhere else (land/wild.js):
//   __outskirts.open(x, z)    open land inside the city's square; .base(x, z) its measured height; .land(x, z) with ledges and with the courts of the tombs
//   __outskirts.shape(x, z, h, nat)  what the tombs change in the ground, anywhere
//   __outskirts.cut / gone    take the old walls, trees, rocks and tombs out of the city's cells and out of its far version
//   __outskirts.hit           walls, towers, tombs and fences are solid (asked by valid())
// The parts come from the town kit (set mtj). Sources: Josephus, War 5.2.2, 5.3.2, 5.4.2-3; the surveys of the Kidron and Siloam tombs. What is guessed is said beside it.
(()=>{
const BOX=[-945,-985,335,1555],WL=7,WD=4.2,THICK=.9; // the kit's wall stands 0.9 m further out than the old one
const inBox=(x,z)=>x>BOX[0]&&x<BOX[2]&&z>BOX[1]&&z<BOX[3];
const ss=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
// ---------- the open land. The same three pieces stand in GLSL for the ground's material (wild.js)
const open=(x,z)=>inBox(x,z)&&(z>172||x<-285&&z>132||x<-572&&z<-328);
const edge=(x,z)=>max(z-172,min(-285-x,z-132),min(-572-x,-328-z)); // metres inside the open land; below 0 = outside it
const GLSL=`uniform vec4 uRing; bool inBox(vec2 p){ return p.x > ${BOX[0]}.0 && p.x < ${BOX[2]}.0 && p.y > ${BOX[1]}.0 && p.y < ${BOX[3]}.0; } bool openLand(vec2 p){ return p.y > 172.0 || (p.x < -285.0 && p.y > 132.0) || (p.x < -572.0 && p.y < -328.0); }\n`;
const base=(x,z)=>z>124?countryside(x,z):cityHeight(x,z);
const farm=new Map();let farmN=-1; // farmhouses keep their old level ground
function houseNear(x,z,m){
 if(farmN!==mapped.length){farmN=mapped.length;farm.clear();for(const q of mapped)if(q[4]==='house'&&open(q[0],q[1]))for(let i=floor(q[0]/40)-1;i<=floor(q[0]/40)+1;i++)for(let j=floor(q[1]/40)-1;j<=floor(q[1]/40)+1;j++){const k=i*1e4+j;farm.has(k)?farm.get(k).push(q):farm.set(k,[q])}}
 let d=40;for(const q of farm.get(floor(x/40)*1e4+floor(z/40))||[])d=min(d,hypot(max(0,abs(x-q[0])-q[2]/2),max(0,abs(z-q[1])-q[3]/2)));return m===undefined?d:d<m
}
function land(x,z){
 let h=base(x,z);const L=window.__wildLedges;
 const calm=ss(0,22,edge(x,z))*ss(0,30,min(x-BOX[0],BOX[2]-x,z-BOX[1],BOX[3]-z))*(z>124?ss(7,22,abs(z-333))*ss(1.5,14,abs(x-roadEast(z))-roadWidth(z)):1);
 if(L&&window.__landZero!==undefined&&calm>0){const k=calm*ss(3,16,houseNear(x,z));if(k>0){const s=hypot(base(x+6,z)-base(x-6,z),base(x,z+6)-base(x,z-6))/12;h+=k*L(x,z,h-window.__landZero,s,0)}}
 return shape(x,z,h,base)
}
const at=(x,z)=>{const W=window.__wild;return W&&W.fine.has(x,z)?W.fine.y(x,z):land(x,z)};

// ---------- the tombs: what each part does to the ground. b runs back from its front, a along it to the left of who looks at it
//             half its width, height of the rock, back end of the rock, solid blocks [b0,b1,a0,a1]
const PART={r0:[5.5,3.6,9,[[-.2,8,-5,5]]],r1:[6,4.2,10,[[2.1,9,-5.5,5.5],[-.2,2.1,1.5,5.5],[-.2,2.1,-5.5,-1.5]]],r2:[7,5.6,11,[[-.4,10,-6.5,6.5]]],
 s0:[8.5,9.6,12,[[-.3,11,-8,8]]],s1:[8.5,9.6,12,[[-.3,11,-8,8]]],s2:[8.5,6.6,14.6,[[0,5,-3,3],[6.3,13.5,-8,8],[1,13.5,4.4,8.3],[1,13.5,-8.3,-4.4]]],
 k0:[12.5,9.6,21.2,[[-.3,6.9,-3.6,3.6],[9.9,20,-12,12],[2.8,20,5.9,12.3],[2.8,20,-12.3,-7.1]]],k1:[15.5,13.5,21.4,[[.3,7.3,-11.2,-4],[9,20,-15,15],[2.6,20,10.6,15.2],[2.6,20,-15.2,-13.3]]]};
// x, z, turn, part. The three great ones by their real places; the rows of Siloam along the cliff over against the City of David; the others by the slope (see AGENTS.md)
const TOMBS=[
//@include land/outskirts-tombs.txt
];
const ROOF={r0:1.5,r1:3.1,r2:3.8,s0:2.8,s1:2.8,s2:7.3,k0:12.9,k1:16}; // behind this the chambers end and soil may lie on the rock
const tombs=TOMBS.map(([x,z,r,k])=>({x,z,r,k,c:cos(r),s:sin(r),hw:PART[k][0],h:PART[k][1],back:PART[k][2],roof:ROOF[k],y:null})),near=new Map();
for(const t of tombs){const R=t.hw+t.back+46;for(let i=floor((t.x-R)/64);i<=(t.x+R)/64;i++)for(let j=floor((t.z-R)/64);j<=(t.z+R)/64;j++){const k=i*1e4+j;near.has(k)?near.get(k).push(t):near.set(k,[t])}}
const local=(t,x,z)=>{const u=x-t.x,v=z-t.z;return [u*t.s+v*t.c,u*t.c-v*t.s]};
const spot=(t,b,a)=>[t.x+b*t.s+a*t.c,t.z+b*t.c-a*t.s];
function levelOf(t,nat){if(t.y===null){const y=nat(...spot(t,-1.5,0));if(y==null)return null;t.y=y}return t.y}
// the tomb of Helena of Adiabene (part k2) lies in a cutting: a court, a porch, an arch, and a stair of 23 steps beside it
const PIT={x:1181,z:-501,c:-1,s:0,y:null},HD=8.5; // turned to the south-north line: back = west, left = south
function pit(x,z,h,nat){
 const b=PIT.z-z,a=PIT.x-x;if(b<-30||b>62||a<-42||a>54)return h;if(PIT.y===null){const y=nat(PIT.x,PIT.z-13);if(y==null)return h;PIT.y=y-HD}
 const inn=(b0,b1,a0,a1)=>b>b0-.35&&b<b1+.35&&a>a0-.35&&a<a1+.35;
 if(inn(0,26,-13.5,13.5)||inn(26.4,32.4,-5.5,5.5)||inn(1.6,5,13.5,15.6))return PIT.y-.12;if(inn(-1.4,34,15.6,24.6))return PIT.y-.12+HD*clamp((b-6.4)/27.6,0,1);
 const out=max(-2.6-b,b-37,-15.2-a,a-26.4);return out>22?h:h+(PIT.y+HD-h)*(1-ss(0,22,out))
}
const inPit=(x,z,m)=>{const b=PIT.z-z,a=PIT.x-x;return b>-3-m&&b<37+m&&a>-15-m&&a<27+m};
function shape(x,z,h,nat){
 if(x>1100&&x<1240&&z>-580&&z<-460)return pit(x,z,h,nat);
 const L=near.get(floor(x/64)*1e4+floor(z/64));if(!L)return h;let up=0,flat=0,Y=0;
 for(const t of L){const [b,a]=local(t,x,z),A=abs(a);if(b<-9||b>t.back+42||A>t.hw+16)continue;const y=levelOf(t,nat);if(y===null)continue;
  const side=ss(t.hw-2.2,t.hw-.6,A),over=ss(t.roof,t.roof+1.3,b),top=y+t.h*(1-.3*clamp((A/t.hw-.45)/.55,0,1)**1.7)-.4+.75*over,rise=max(over,side*ss(-.2,3,b)); // soil lies on the rock behind its chambers and closes on both its ends: only the cut face looks out of the hill
  up=max(up,(top-h)*rise*(1-ss(t.back+4,t.back+42,b))*(1-ss(t.hw,t.hw+16,A)));
  const f=ss(-8,-1,b)*(1-over)*(1-ss(t.hw-1.2,t.hw+2.2,A))*(1-side*ss(-.6,.8,b));if(f>flat){flat=f;Y=y-.06}}
 h+=up;return h+(Y-h)*flat
}
const tombNear=(x,z,m)=>{if(inPit(x,z,m))return true;const L=near.get(floor(x/64)*1e4+floor(z/64));return !!L&&L.some(t=>{const [b,a]=local(t,x,z);return b>-6-m&&b<t.back+m&&abs(a)<t.hw+m})};

// ---------- what is solid
const solid=new Map();
function block(cx,cz,c,s,ha,hb,y0,y1){const q=[cx,cz,c,s,ha,hb,y0,y1],R=hypot(ha,hb)+.5;for(let i=floor((cx-R)/16);i<=(cx+R)/16;i++)for(let j=floor((cz-R)/16);j<=(cz+R)/16;j++){const k=i*1e4+j;solid.has(k)?solid.get(k).push(q):solid.set(k,[q])}}
function hit(x,z,y,m=.31,tall=1.78){const L=solid.get(floor(x/16)*1e4+floor(z/16));if(!L)return false;for(const q of L){const u=x-q[0],v=z-q[1];if(abs(u*q[2]-v*q[3])<q[4]+m&&abs(u*q[3]+v*q[2])<q[5]+m&&y+.08<q[7]&&y+tall>q[6])return true}return false}

// ---------- the city wall: runs of [from, to, the coordinate that stays, 'x' or 'z', turn], with towers and two gates
const curve=z=>wallLine(z);
const RUNS=[{a:-985,b:160,at:()=>327,r:-PI/2,along:'z',gate:-486,towers:92},{a:-939,b:-347.8,at:()=>123.6,r:PI,along:'x',towers:84},{a:-322.2,b:-270,at:()=>123.6,r:PI,along:'x',towers:0},{a:214,b:327,at:()=>158.45,r:PI,along:'x',towers:0},
 {a:-322,b:125,at:()=>-939,r:PI/2,along:'z',towers:74},{a:-939,b:-541,at:()=>-320,r:0,along:'x',towers:80},{a:-984,b:-320,at:curve,r:PI/2,along:'z',gate:-958,towers:104},{a:-540,b:327,at:()=>-983,r:0,along:'x',towers:92}];
const oldWall=(x,z,m)=>abs(x-327)<m&&z>-987&&z<162||abs(z-123.6)<m&&x>-942&&x<-268&&abs(x+335)>12||abs(z-158.45)<m&&x>212&&x<329||abs(x+939)<m&&z>-324&&z<127||abs(z+320)<m&&x>-941&&x<-538||abs(z+983)<m&&x>-556&&x<329
 ||z>-986&&z<-318&&abs(x-curve(z))<m+.7*abs(curve(z+4)-curve(z-4))
 ||z>-610&&z<-500&&x<curve(z)+1.4&&x>curve(z)-9||abs(x+335)<13.2&&abs(z-123)<6.2;
const oldTower=(x,z)=>z>-940&&z<-400&&abs(x-curve(z))<5.6&&abs(z-4-104*round((z-4)/104))<5.4;
function wallParts(){
 const out=[],corner=[];
 function tower(x,z,r){const c=cos(r),s=sin(r),y=min(...[[0,0],[-4.5,-4.5],[-4.5,4.5],[4.5,-4.5],[4.5,4.5]].map(([b,a])=>height(x+b*s+a*c,z+b*c-a*s,-1e4)))-.2;
  out.push({k:'mtj_t0',x:x-4.5*s,z:z-4.5*c,y,r});block(x,z,c,s,4.5,4.5,y-9,y+18)}
 { const x=327.5,z=-983.5;let y=1e9;for(let i=0;i<8;i++)y=min(y,height(x+9*cos(i*PI/4),z+9*sin(i*PI/4),-1e4));out.push({k:'mtj_t1',x,y:y-.2,z,r:0});corner.push([x,z]);for(let i=0;i<4;i++)block(x,z,cos(i*PI/4),sin(i*PI/4),3.48,8.4,y-9,y+34)} // Psephinus, on the north-west corner (War 5.4.3)
 for(const R of RUNS){const n=v=>R.along==='z'?[R.at(v),v]:[v,R.at(v)],spots=[];
  if(R.gate!==undefined)spots.push(R.gate-8.25,R.gate+8.25);
  if(R.towers){const k=max(1,round((R.b-R.a)/R.towers));for(let i=0;i<=k;i++){const v=R.a+(R.b-R.a)*i/k;if(R.gate===undefined||abs(v-R.gate)>26)spots.push(v)}}
  const front=(v,d=THICK+1.5)=>{const [x,z]=n(v),t=turn(v);return [x-d*sin(t),z-d*cos(t),t]};
  const turn=v=>R.at===curve?R.r+atan2(curve(v+3.5)-curve(v-3.5),7):R.r;
  for(const v of spots){const [x,z,t]=front(v,THICK+1.5);if(corner.some(q=>hypot(q[0]-x,q[1]-z)<15))continue;corner.push([x,z]);tower(x,z,t)}
  if(R.gate!==undefined){const [x,z,t]=front(R.gate),c=cos(t),s=sin(t),y=height(x+2*s,z+2*c,-1e4);out.push({k:'mtj_g0',x,z,y,r:t});for(const q of [-1,1])block(x+2.5*s+q*2.98*c,z+2.5*c-q*2.98*s,c,s,.78,2.5,y-8,y+13);block(x+2.5*s,z+2.5*c,c,s,3.7,2.5,y+5.2,y+13)}
  const ends=R.gate===undefined?[[R.a,R.b]]:[[R.a,R.gate-4],[R.gate+4,R.b]];
  for(const [a,b] of ends){const k=max(1,round((b-a)/WL)),L=(b-a)/k;for(let i=0;i<k;i++){const v=a+(i+.5)*L,[x,z,t]=front(v),c=cos(t),s=sin(t),len=L/max(.2,abs(R.along==='z'?s:c));
    const inn=height(x+5.4*s,z+5.4*c,-1e4),o=min(height(x-1.2*s,z-1.2*c,-1e4),height(x-1.2*s+3*c,z-1.2*c-3*s,-1e4),height(x-1.2*s-3*c,z-1.2*c+3*s,-1e4)),y=round((min(o,inn)+clamp(inn-o,0,3)*.5)/.45)*.45; // the walk goes down the hill by low steps
    out.push({k:i%3?'mtj_w1':'mtj_w0',x,z,y:y-.15,r:t,a:(len+.05)/WL});block(x+WD/2*s,z+WD/2*c,c,s,len/2,WD/2,y-9,y+11.3)}}}
 { const y=cityHeight(-335,123),z=123.6+1.5+THICK;out.push({k:'mtj_g0',x:-335,z,y,r:PI});for(const q of [-1,1]){tower(-335+q*8.25,z,PI);block(-335+q*2.98,z-2.5,1,0,.78,2.5,y-8,y+13)} }
 return out
}

// ---------- the old things of the city's cells
const PLANT=new Set([18,19,24,25,28,29]);
function gone(id,x,y,z){ // id: the number of the old picture; -1 = unknown, in the far version
 if(oldWall(x,z,2.15)&&id!==1&&id!==8&&y>height(x,z,-1e4)-60&&(id>=0||y>height(x,z,-1e4)+.6))return true;if(oldTower(x,z)&&id!==1&&id!==8&&y>height(x,z,-1e4)+(id<0?.6:-60))return true;
 if(!open(x,z)||id===7)return false;if(PLANT.has(id))return true;const up=y-base(x,z);if(id===8||id===1||id<0)return up>.35&&!houseNear(x,z,16);return !houseNear(x,z,16)
}
function cut(buckets,cell){
 if(cell.x!=null&&!(cell.Z>120||cell.x<-490||cell.X>322||cell.z<-978))return;
 for(const [id,b] of buckets){const P=b.pos,keep=[];for(let i=0;i<P.length;i+=9)if(!gone(id,(P[i]+P[i+3]+P[i+6])/3,(P[i+1]+P[i+4]+P[i+7])/3,(P[i+2]+P[i+5]+P[i+8])/3))keep.push(i/9);
  if(keep.length*9===P.length)continue;for(const [k,n] of [['pos',9],['norm',9],['uv',6],['col',9]]){const from=b[k],to=[];for(const t of keep)for(let j=0;j<n;j++)to.push(from[t*n+j]);b[k]=to}}
}
// ground that the finer land takes over, or that lies outside the walls and was drawn as a pavement
const soil=(id,x,z)=>open(x,z)||x>228&&z>165||z>126&&x<-268||z>160.5&&x>216||id===1&&(x>331.5||z<-988||x<-944||x<curve(z)-3&&z<-324&&x<-540);

// ---------- putting it all up: one place after another, each when the land under it is there
const K=()=>window.__townKit,squares=(id,L)=>{const m=new Map();for(const q of L){const k=round(q.x/320)+'_'+round(q.z/320);m.has(k)?m.get(k).push(q):m.set(k,[q])}for(const [k,l] of m)K().place(id+' '+k,l)};
const stateOf={};let orchard=[];
function clearOld(){ // the old walls, trees and rocks no longer stand in the way
 for(const s of solids){const x=(s[0]+s[2])/2,z=(s[1]+s[3])/2;if(oldWall(x,z,1.6)||oldTower(x,z)&&s[2]-s[0]>8||open(x,z)&&!houseNear(x,z,16)||abs(x+335)<13&&abs(z-123)<6)s[4]=s[5]=-999}
}
const natural=(x,z)=>inBox(x,z)?open(x,z)?land(x,z):height(x,z):window.__wild?window.__wild.height(x,z):null;
const kinds=[
//@include land/outskirts-gardens.txt
];
const ROCK=[.93,.87,.77]; // weathered limestone, warmer than the dressed stones of the wall
function putHelena(){natural(PIT.x,PIT.z);if(PIT.y===null)return null;const {x,z,y}=PIT,B=(b0,b1,a0,a1,y0,y1)=>block(x-(a0+a1)/2,z-(b0+b1)/2,-1,0,(a1-a0)/2,(b1-b0)/2,y+y0,y+y1);
 B(26,35.6,-13,13,HD-1,HD+12);for(const s of [-1.95,1.95])B(26.1,27,s-.45,s+.45,-1,5);
 const on=(X,Z)=>{const b=z-Z,a=x-X;return b>0&&b<32.4&&abs(a)<13.5&&(b<26||abs(a)<5.9)||b>1.6&&b<5&&a>13&&a<16||b>-1.4&&b<34&&a>=15.6&&a<24.6};
 if(window.__ground)__ground.add({id:'helena floor',x0:x-25,x1:x+14,z0:z-34,z1:z+2,covers:on,at:(X,Z)=>x-X>=15.6?y+HD*clamp(floor((z-Z-6.4)/1.2)+1,0,23)/23:y}); // the rock floor and the steps are what one stands on
 return [{k:'mtj_k2',x,y,z,r:PI,c:ROCK}]}
function putTombs(L){const out=[];for(const t of L){natural(...spot(t,4,0));if(t.y===null)return null;const [, ,back,S]=PART[t.k];out.push({k:'mtj_'+t.k,x:t.x,y:t.y,z:t.z,r:t.r,c:ROCK});for(const [b0,b1,a0,a1] of S){const c=min(b1,t.roof+1.2),add=(p,q,h)=>{const [x,z]=spot(t,(p+q)/2,(a0+a1)/2);block(x,z,t.c,t.s,(a1-a0)/2,(q-p)/2,t.y-6,t.y+h)};if(c>b0)add(b0,c,t.h+3);if(b1>c)add(max(b0,c),b1,t.h*.6)}}return out}
// a garden: a wall of field stones round it with a way in, thorns on two of its sides, trees in rows; a watchman's tower in some. [x, z, turn, half length, half depth, tree, tower]
function putGarden([x0,z0,r,A,B,kind,tower]){
 const c=cos(r),s=sin(r),P=(b,a)=>[x0+b*s+a*c,z0+b*c-a*s],H=(b,a)=>natural(...P(b,a)),out=[],trees=[];
 if([[-B,-A],[B,A],[-B,A],[B,-A]].some(q=>H(...q)==null))return null;
 const side=(b0,a0,b1,a1,turn,k,way)=>{const L=hypot(b1-b0,a1-a0),n=round(L/6);for(let i=0;i<n;i++){if(i===way)continue;const f=q=>[b0+(b1-b0)*q/n,a0+(a1-a0)*q/n],p=P(...f(i+.5)),e=H(...f(i+.04)),g=H(...f(i+.96));if(blocked(p[0],p[1],1.5))continue;const t=r+turn,l=L/n,up=(g-e)/(.92*l);out.push({k:'mtj_'+k,x:p[0],y:(e+g)/2-.05,z:p[1],r:t,a:l/6,tilt:up});block(p[0]+.31*sin(t),p[1]+.31*cos(t),cos(t),sin(t),l/2,.34,min(e,g)-3,max(e,g)+1.35)}};
 side(-B,-A,-B,A,0,'f0',1+(abs(round(x0))%3));side(B,A,B,-A,PI,'f1',-1);side(B,-A,-B,-A,PI/2,'f0',-1);side(-B,A,B,A,-PI/2,'f1',-1);
 const step=kind===7?6.4:7.4;for(let b=-B+3.6;b<B-2.5;b+=step)for(let a=-A+3.6;a<A-2.5;a+=step){const q=hash2(b*7+x0,a*5+z0);if(q<.12||tower&&hypot(b-B+5,a-A+5)<6)continue;const [x,z]=P(b+(q-.5)*1.3,a+(hash2(a+z0,b)-.5)*1.3),y=natural(x,z);if(blocked(x,z,2))continue;trees.push({x,y,z,kind:q>.9?4:kind,s:.72+.35*q,v:floor(q*977)%3})}
 if(tower){const [x,z]=P(B-5,A-5),y=min(natural(x+1.5,z),natural(x-1.5,z),natural(x,z+1.5),natural(x,z-1.5));out.push({k:'mtj_h0',x,y:y-.05,z,r:r+PI*.25});block(x,z,1,0,1.5,1.5,y-3,y+5)}
 return {out,trees}
}
const hash2=(a,b)=>{const q=sin(a*12.9898+b*78.233)*43758.5453;return q-floor(q)};
const roadAt=(x,z,m)=>z>124&&z<1575&&abs(x-roadEast(z))<roadWidth(z)+m||!!(window.__regions&&__regions.onRoad(x,z,min(9,m+2.6)));
const blocked=(x,z,m)=>roadAt(x,z,m)||tombNear(x,z,1)||abs(z-333)<6&&inBox(x,z);
// where a direct link (#at-<id>) puts the player, and what he looks at
const VIEWS={helena_tomb:[1181,-506,1181,-530],kidron_tombs:[-147,332,-125,366],akeldama:[-1184,-301,-1209,-320],psephinus:[385,-1012,327.5,-983.5]};
for(const id in VIEWS){const [x,z,u,w]=VIEWS[id];(window.__villageKit||={})[id]={arrive:[x,z],look:[u,w]}}
let started=false;
function step(){
 if(!started){if(!K()||!window.__wild||!window.__cells||!window.__cells.size||typeof mapped==='undefined'||mapped.length<200)return;started=true;clearOld();squares('jerusalem wall',wallParts())}
 for(const area of AREAS){if(stateOf[area.id]||hypot(p.x-area.x,p.z-area.z)>area.R+700)continue;const own=area.id==='north'?putHelena():[],T=own&&putTombs(area.tombs),G=area.gardens.map(putGarden);if(!T||G.some(q=>!q))continue;stateOf[area.id]=1;
  const L=own.concat(T,G.flatMap(q=>q.out));if(L.length)squares('jerusalem '+area.id,L);const trees=G.flatMap(q=>q.trees);if(trees.length){orchard=orchard.concat(trees);if(window.__way)__way.things('orchard '+area.id,trees.map(t=>({shape:__way.disc(.3*t.s),x:t.x,y:t.y,z:t.z})))}}
}
const AREAS=[{id:'kidron',x:-160,z:500,R:900,in:(x,z)=>open(x,z)&&z>100},{id:'hinnom',x:-1000,z:-600,R:700,in:(x,z)=>x<-550&&!(z>100&&inBox(x,z))},{id:'west',x:-150,z:-1150,R:600,in:(x,z)=>z<-985&&x>=-550&&x<327},{id:'north',x:700,z:-400,R:1000,in:(x,z)=>x>=327}];
for(const a of AREAS){a.tombs=tombs.filter(t=>AREAS.find(b=>b.in(t.x,t.z))===a);a.gardens=kinds.filter(g=>AREAS.find(b=>b.in(g[0],g[1]))===a)}
(window.__frameFX||=[]).push(step);
(window.__areaBusy||=[]).push((x,z,peek)=>{if(!window.__townKit)return;if(!peek)step();for(const a of AREAS)if(!stateOf[a.id]&&hypot(x-a.x,z-a.z)<a.R)return 'outskirts '+a.id});

window.__outskirts={open,edge,base,land,at,shape,cut,gone,soil,hit,inBox,houseNear,tombNear,GLSL,BOX,tombs,blocked,
 free:(x,z)=>!tombNear(x,z,3)&&!kinds.some(g=>abs((x-g[0])*cos(g[2])-(z-g[1])*sin(g[2]))<g[3]+3&&abs((x-g[0])*sin(g[2])+(z-g[1])*cos(g[2]))<g[4]+3)&&!oldWall(x,z,16),
 get orchard(){return orchard}, get started(){return started}, natural};
})();
