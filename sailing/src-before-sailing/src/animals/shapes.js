function blobber(T,id){
 return function blob(cu,cv,cw,ru,rv,rw,col,m=7,n=9,lump=0){
  let last;
  for(let i=0;i<=m;i++){
   const f=PI*i/m,rr=sin(f),w=cw-rw*cos(f),row=[];
   for(let j=0;j<n;j++){const a=TAU*j/n,l=1+lump*sin(a*3+i*2.1+id);row.push(T(cu+cos(a)*ru*rr*l,cv+sin(a)*rv*rr*l,w))}
   if(last)for(let j=0;j<n;j++){const jj=(j+1)%n;face(last[j],last[jj],row[jj],row[j],tone(col,.9+.12*sin(j*2.3+i)))}
   last=row
  }
 }
}
// Canaan-type dog: sandy coat, pricked ears, tail curled over the back.
function dog(b,t){
 const {x,y,z}=b,si=sin(b.heading),co=cos(b.heading),k=b.s,q=b.gait;
 const lie=b.lie||0,ls=(b.look||0)*.7,T=(u,v,w)=>{if(w<-.3)u+=(-.3-w)*ls;return [x+(co*u-si*w)*k,y+(v-.3*lie*min(1,v/.4))*k,z+(si*u+co*w)*k]},blob=blobber(T,b.id);
 const coat=[0xb08a5a,0x9c7448,0xc9a878,0x5a4636][b.id%4],bob=.01*q*sin(b.phase*2),sniff=(1-q)*(b.low?.28*b.low:.04+.1*lie)*smooth(-.6,.8,sin(t*.7+b.id));
 blob(0,.46+bob,0,.1,.12,.3,coat,8,10);
 beam(T(0,.5+bob,-.24),T(0,.6+bob-sniff,-.38),.06,coat,0,6,.05);
 blob(0,.6+bob-sniff,-.45,.06,.065,.1,coat,5,8);beam(T(0,.58-sniff,-.52),T(0,.57-sniff,-.6),.03,tone(coat,.7),0,5,.02);
 for(const s of [-1,1])beam(T(s*.035,.64-sniff,-.42),T(s*.045,.73-sniff,-.41),.022,coat,0,4,.003);
 beam(T(0,.52+bob,.27),T(0,.66+bob,.33),.03,coat,0,5,.025);beam(T(0,.66+bob,.33),T(.04,.68,.22),.025,tone(coat,1.1),0,5,.01);
 for(const [s,fw] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const ph=b.phase+(s*fw>0?0:PI),sw=.1*q*sin(ph),lift=.05*q*max(0,cos(ph));
  beam(T(s*.06,.4+bob,fw*.21),T(s*.06,lift,fw*.21+sw),.022,tone(coat,.9),0,5,.016)}
}
// Dromedary of a Nabatean caravan: hump, long curved neck, pacing gait, pack saddle.
function camel(b,t){
 const {x,y,z}=b,si=sin(b.heading),co=cos(b.heading),q=b.gait;
 const K=1.12,T=(u,v,w)=>[x+(co*u-si*w)*K,y+v*K,z+(si*u+co*w)*K],blob=blobber(T,7);
 const hide=b.coat||0xa88456,dark=tone(hide,.75),bob=.03*q*sin(b.phase*2),sway=.04*q*sin(b.phase);
 blob(sway,1.55+bob,0,.42,.46,.92,hide,16,22,.015);
 blob(sway,1.98+bob,.05,.3,.36,.44,hide,10,18);
 const n0=T(sway,1.62+bob,-.72),n1=T(0,1.42+bob,-1.12),n2=T(0,1.72+bob,-1.42),hd=1.9+bob+.04*sin(t*.9);
 beam(n0,n1,.24,hide,0,8,.15);beam(n1,n2,.15,hide,0,8,.11);beam(n2,T(0,hd,-1.55),.1,hide,0,8,.09);
 blob(0,hd,-1.68,.1,.11,.24,hide,6,9);blob(0,hd-.04,-1.9,.075,.07,.08,dark,4,8);
 for(const s of [-1,1]){beam(T(s*.06,hd+.08,-1.55),T(s*.09,hd+.13,-1.52),.02,hide,0,4,.008);blob(s*.085,hd+.03,-1.72,.012,.016,.022,0x1a120c,3,6)}
 blob(sway,2.12+bob,.05,.3,.1,.42,0x7a2a20,5,12);
 for(const s of [-1,1]){blob(s*.5+sway,1.6+bob,.05,.16,.3,.36,[0xcbb38a,0x8a6a48][(s+1)/2],9,14,.04);beam(T(s*.25,2.08+bob,-.2),T(s*.5,1.85+bob,-.2),.015,0x5a4330,0,4,.015)}
 beam(T(0,1.6+bob,.82),T(0,.95+bob,.95),.035,dark,0,5,.02);
 for(const [s,fw] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  const ph=b.phase+(s>0?0:PI),sw=.35*q*sin(ph),lift=.12*q*max(0,cos(ph));
  const hip=T(s*.22+sway,1.3+bob,fw*.6),knee=T(s*.2,.62+lift*.6,fw*.62+sw*.6+(fw<0?-.04:.06)),foot=T(s*.19,lift,fw*.6+sw);
  beam(hip,knee,.13,hide,0,7,.065);beam(knee,foot,.06,hide,0,6,.045);blob(s*.2,.04+lift,fw*.6+sw-.04,.09,.04,.11,dark,3,8)
 }
}
function sheep(b,t){
 if(b.dog)return dog(b,t);
 const {x,y,z,goat}=b,si=sin(b.heading),co=cos(b.heading),k=b.s,q=b.gait;
 const lie=b.lie||0,look=(b.look||0)*.9,ls=sin(look),lc=cos(look),T=(u,v,w)=>{if(w<-.34){const f=min(1,(-.34-w)*6),r=-.3-w;const U=u*lc+r*ls,V=w+.3;w=mix(w,-.3+V*lc+u*ls*.6,f);u=mix(u,U,f)}return [x+(co*u-si*w)*k,y+(v-.27*lie*min(1,v/.4))*k,z+(si*u+co*w)*k]}; // the head turns at the neck; lying down the legs fold under
 const graze=(1-q)*(b.low??0)*(.8+.2*sin(t*1.7+b.id*1.7))*(1-lie);
 function blob(cu,cv,cw,ru,rv,rw,col,m=7,n=9,lump=0){
  let last;
  for(let i=0;i<=m;i++){
   const f=PI*i/m,rr=sin(f),w=cw-rw*cos(f),row=[];
   for(let j=0;j<n;j++){const a=TAU*j/n,l=1+lump*sin(a*3+i*2.1+b.id);row.push(T(cu+cos(a)*ru*rr*l,cv+sin(a)*rv*rr*l,w))}
   if(last)for(let j=0;j<n;j++){const jj=(j+1)%n;face(last[j],last[jj],row[jj],row[j],tone(col,.9+.12*sin(j*2.3+i)))}
   last=row
  }
 }
 const wool=goat?0x26201c:[0xa89a80,0x9c8d74,0xb3a58b][b.id%3],face0=goat?0x2b2420:0x6e4a32,leg=goat?0x221c18:0x5a4230;
 const bob=.012*q*sin(b.phase*2);
 blob(0,.56+bob,0,goat?.15:.21,goat?.17:.22,goat?.36:.4,wool,10,14,goat?.04:.07);
 if(!goat)blob(0,.47+bob,.42,.13,.15,.11,tone(wool,.95),5,8,.05); // the fat tail
 else beam(T(0,.66,.33),T(0,.78,.4),.02,wool,0,4,.008);
 const hv=.74+bob-.34*graze,hw=-.47-.05*graze;
 beam(T(0,.62+bob,-.3),T(0,hv,hw),goat?.06:.08,goat?wool:tone(wool,.9),0,6,.055);
 blob(0,hv-.02,hw-.09,goat?.055:.065,goat?.065:.075,.12,face0,5,7);
 for(const s of [-1,1]){
  beam(T(s*.05,hv+.02,hw-.03),T(s*(goat?.12:.13),hv-(goat?.04:.07),hw+.0),.016,face0,0,4,.008); // ears
  if(goat)beam(T(s*.025,hv+.05,hw-.06),T(s*.05,hv+.17,hw+.06),.014,0x5a4a3a,0,4,.004); // horns
 }
 if(goat)beam(T(0,hv-.08,hw-.15),T(0,hv-.16,hw-.13),.014,wool,0,4,.004); // beard
 for(const [s,fw] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
  const ph=b.phase+(s*fw>0?0:PI),sw=.12*q*sin(ph),lift=.05*q*max(0,cos(ph));
  const hip=T(s*(goat?.08:.11),.44+bob,fw*(goat?.24:.27)),foot=T(s*(goat?.08:.1),lift,fw*(goat?.24:.27)+sw);
  beam(hip,foot,goat?.024:.028,leg,0,5,.016)
 }
}
