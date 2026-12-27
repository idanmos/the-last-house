// horse.js
'use strict';
// Articulated four-beat walk and diagonal trot. The horse faces local -Z.
function emitSculpt(shape){
 let {temp,ix}=shape,out=dynamic.v,k=dynamic.used;
 if(k+10*ix.length>out.length){let buf=new Float32Array(max(out.length*2,k+10*ix.length));buf.set(out);dynamic.v=out=buf}
 for(let index=0;index<ix.length;index++){
  let s=ix[index]*10;
  out[k]=temp[s];out[k+1]=temp[s+1];out[k+2]=temp[s+2];out[k+3]=temp[s+3];out[k+4]=temp[s+4];
  out[k+5]=temp[s+5];out[k+6]=temp[s+6];out[k+7]=temp[s+7];out[k+8]=temp[s+8];out[k+9]=temp[s+9];
  k+=10;
 }
 dynamic.used=k
}
// Shared with the audio onsets and contact marks. Indices 0-1 are
// hind hooves, 2-3 front. Blend continuously through diagonal trot.
function hoofCycle(speed,index){
 let fast=smooth(4.8,7.2,speed),trot=smooth(1.8,3.23,speed)*(1-fast);
 let delay=(index%2?.5:0)+(index>1?.25+.25*trot:0);
 return mix(delay,(index>1?.377:0)+(index%2?.185:0),fast)
}
function strideLength(speed){return mix(1.71,2.65,smooth(.7,4.4,speed))+2.27*smooth(4,10.9,speed)}
function reachAt(speed){
 let g=smooth(4.8,7.2,speed),tr=smooth(1.8,3.23,speed)*(1-g);
 return .5*(.59-.19*tr-.336*g)*strideLength(speed)
}
// Local-space coat, muscle relief and facial markings are sampled only when
// the mesh or livery changes. Keep the original Blender asset immutable.
let livery='bay';
function dressHorse(surface){
 if(surface.source===surface.b&&surface.tint===livery)return surface.hide;
 const b=surface.hide=surface.b.slice();
 surface.source=surface.b;surface.tint=livery;
 for(let i=0;i<b.length;i+=9){
   const x=b[i],u=abs(x),y=b[i+1],z=b[i+2],nx=b[i+3],ny=b[i+4],nz=b[i+5];
   const bump=(a,d)=>Math.exp(-a*a-d*d);
   let shoulder=bump((z+.61-.23*(y-1.26))/.144,(y-1.21)/.274);
   let fore=bump((z+.506+.46*(y-1.2))/.057,(y-1.175)/.206);
   let thigh=bump((z-.59+.33*(y-1.2))/.176,(y-1.21)/.24);
   let haunch=bump((z-.74-.27*(y-1.2))/.12,(y-1.27)/.263);
   let crest=bump((z+.84)/.255,(y-1.75)/.275);
   let muscle=.023*shoulder-.008*fore+.024*thigh+.02*haunch+.022*crest;
   b[i]+=nx*muscle;b[i+1]+=ny*muscle;b[i+2]+=nz*muscle;
   const eye=bump((z+1.228)/.057,(y-1.871)/.045);
   const blaze=(.019+.035*bump((y-1.94)/.053,0)+.005*cos(85*y));
   const white=smooth(blaze+.019,blaze-.009,abs(x+.006*cos(45*y)))*smooth(-1.16,-1.24,z)*smooth(1.649,1.75,y)*smooth(.13,-.66,nz);
   const dapple=.04*sin(z*31+y*41)*cos(x*58+y*9)+.016*sin(z*100+x*15+y*107);
   const light=1.035+dapple+.095*ny+.145*shoulder-.155*fore+.093*thigh-.074*haunch+.16*crest-.35*eye;
   for(let k=0;k<3;k++){
     let base=b[i+6+k]*light;
     if(livery==='flax')base=base*[1.132,1.039,1.057][k];
     if(livery==='ash')base=[194,190,177][k]*light*(.83+.09*ny+.054*cos(11*y+x*4))*mix(.324,1,smooth(.11,.83,y))*mix(1,.35,smooth(-1.362,-1.51,z));
     b[i+6+k]=mix(base,[243,224,190][k],white)
   }
 }
 return b
}
// The lead rope from the halter's left ring to the handler's right hand.
function leadRope(p,hy,hz,look,slope,sc){
 const {x,y,z}=p,si=sin(p.heading),co=cos(p.heading);
  let lu=-.133,lh=hy-.239,lw=hz-.379;
  lh-=.16*smooth(.22,1.05,lh);lu*=1+.13*smooth(.75,1.1,lh);
  if(lw<-.5&&lh>1.29){const bend=look*smooth(-.5,-1.17,lw)*smooth(1.29,1.59,lh);lu+=(-lw-.54)*bend;lw+=lu*bend}
  lh-=lw*slope*smooth(.36,1.19,lh);lu*=sc;lw*=sc;lh*=sc;
  const H=[x+co*lu-si*lw,y+lh,z+si*lu+co*lw];
  const L=p.leader,ls=L.s||1,la=L.angle,g=min(1,L.gait||0),arm=.8*.42*g*sin(L.phase||0);
  const fw=.1+.5*sin(arm),K=[L.x+cos(la)*.25*ls+sin(la)*fw*ls,(L.visualY??L.y)+(.84+.06*g)*ls,L.z+sin(la)*.25*ls-cos(la)*fw*ls];
  const len=hypot(K[0]-H[0],K[1]-H[1],K[2]-H[2]);
  if(len<2.5){const sag=max(0,1.15-len)*.35+.03;let prev=H;
   for(let j=1;j<=8;j++){const u=j/8,P=[mix(H[0],K[0],u),mix(H[1],K[1],u)-sag*sin(PI*u),mix(H[2],K[2],u)];beam(prev,P,.008,0x8a7452,30,5);prev=P}}
}
function halter(b,t){ // the rope of an animal that gait.js draws
 if(!b.lead||!b.leader||b.beast==='camel')return;
 const q=b.gait,a=b.phase;
 leadRope(b,1.86+.036*q*cos(a),-1.042+.027*q*sin(a),clamp((b.turn||0)*.135,-.21,.21),clamp(b.grade||0,-.52,.52),b.beast==='donkey'?.74:.9)
}
// The rider's own hands on the reins, seen in first person.
function reinHands(p,bob,slope){
 const {x,y,z}=p,si=sin(p.heading),co=cos(p.heading);
   for(let s of [-1,1]){
     let at=(u,h,w)=>[x+co*u-si*w,y+h-w*slope,z+si*u+co*w];
     beam(at(.249*s,1.73+bob,-.204),at(.116*s,1.834+bob,-.413),.056,0xb87b4f,0,9,.04);
     beam(at(.116*s,1.82+bob,-.402),at(.109*s,1.848+bob,-.484),.053,0xc38b5b,0,9,.041)
   }
}
function ridden(p,t,eyes,gait){const e=gait.extras(p,t);if(eyes)reinHands(p,e.bob,e.slope);else if(!p.idle)window.__THREE_RIDER__=e.rider}
function horse(p,t,eyes=false){
 let {x,y,z,heading:ang,phase:a,gait:q}=p,fast=p.pace>5.7;
 let slope=clamp(p.grade||0,-.52,.52),bank=p.bank||0;
 const gallop=smooth(4.8,7.2,p.pace),trot=smooth(1.8,3.23,p.pace)*(1-gallop);
 let si=sin(ang),co=cos(ang),start=dynamic.used,bob=q*((.023+.029*trot)*cos(a*2)+gallop*.064*sin(a-1.13))+.007*sin(t*2.14);
 // p.beast: a pack donkey or mule on the same skeleton, smaller, long-eared, with a pack saddle.
 const beast=p.beast,sc=beast==='donkey'?.74:beast==='mule'?.9:1;
 const flax=!beast&&livery==='flax',coat=beast==='donkey'?(p.coat||0x6a6158):beast==='mule'?0x553a2a:livery==='ash'?0xb6ae9e:flax?0x6b3d26:0x5c3524,deep=beast==='donkey'?0x564e46:beast?0x3e2a20:livery==='ash'?0x716862:0x622f1e;
 const hair=beast==='donkey'?0x3b342e:beast?0x2a1d17:flax?0xdbc49b:livery==='ash'?0x4a4039:0x281c19,hide=0x492722,brass=beast?0x7a5a3a:0xc99856;
 const fine=p.lite?false:!economy()||p.study;
 const look=clamp((p.turn||0)*.135,-.21,.21)+.024*sin(.86*t)*(1-q)+.011*q*sin(a);
 const pause=sin(t*.83+.4)*(1-q);
 function shape(rows,col,n=12){
   let last;
   for(let [Z,Y,Xr,Yr,xx=0] of rows){
    let b=[];
    for(let i=0;i<n;i++){
     let k=TAU*i/n;b.push([xx+cos(k)*Xr,Y+sin(k)*Yr,Z,1+sin(k)*.143+.026*cos(4*k)])
    }
    if(last)for(let i=0;i<n;i++){let j=(i+1)%n;face(last[i],last[j],b[j],b[i],col)}
    last=b
   }
 }
 function oval(x,y,z,r,h,d,c,n=9){shape([[-1,.001],[-.66,.77],[0,1],[.66,.77],[1,.001]].map(([a,b])=>[z+a*d,y,r*b,h*b,x]),c,n)}
 function rod(a,b,w,c,r=w,n=7){beam(a,b,w,c,c===brass?29:c===hide?30:32,n,r)}
 function ground(u,v){if(p.study)return 0;return clamp(height(x+co*u-si*v,z+si*u+co*v,y)-y,-.45,.45)}
 let h=1.21+bob;
 const ribs=.0038*sin(2.28*t)+.0047*gallop*sin(a+.44);
 const lean=-.061-.247*smooth(3,10,p.pace)-.007*clamp(p.accel||0,-5,5)-.119*slope+.052*q*cos(a-.38);
 const rise=.05*gallop*sin(a-.24)+trot*q*.042*cos(2*a-.68);
 const roll=-bank*.51+.019*q*cos(a)+.012*pause;
 const saddleShift=-.073*gallop+.029*q*sin(a-.59);
 const reach=reachAt(p.pace);
 const nod=.016*sin(t*1.5)+q*(.036*cos(a)+.077*gallop*sin(a-.86))-(p.idle?.42*smooth(.11,.94,sin(.61*t)):0)-.063*gallop;
 const push=.027*q*sin(a)+min(nod,0)*.36-.104*gallop;
 let hy=h+.65+nod,hz=-1.042+push;
 // Blend each point of the continuous hide between the limb's moving joints.
 const legs=[];
 for(let s of [-1,1])for(let fore of [false,true]){
   let delay=TAU*hoofCycle(p.pace,(s===1?1:0)+(fore?2:0));
   let phase=((a-delay)/TAU+100)%1,plant=.59-trot*.19-gallop*.336;
   let swing=q*(phase<plant?2*phase/plant-1:cos(PI*(phase-plant)/(1-plant)));
   let lift=phase<plant?0:q*sin(PI*(phase-plant)/(1-plant));
   let xx=s*.171, dz=swing*reach+(1-q)*s*(fore?.105:-.124);
   // Tilt the hoof on a slope and curl the toe during the swing phase.
   let toe=(fore?-.684:.627)+dz,Y=ground(xx,toe)+lift*(.134+.084*trot+.153*gallop);
   const groundTilt=clamp((ground(xx,toe+.082)-ground(xx,toe-.082))/.164,-.36,.36);
   const hoofTilt=.54*lift+groundTilt*(1-lift);
   legs.push({dz,lift,Y,fore,hoofTilt});
   let prev;
   for(let [dy,rx,rz,shift,col] of [[.003,.069,.09,-.024,0x221e19],[.019,.071,.089,-.026,0x39332e],[.076,.064,.062,-.009,0x51453c],[.097,.051,.054,.003,deep]]){
     let ring=[];
     for(let i=0;i<15;i++){
       let b=i*TAU/15,dr=sin(b)*rz;
       ring.push([xx+rx*cos(b),Y+dy+hoofTilt*(dr+shift),toe+shift+dr,.94+.079*cos(i*2.2)])
     }
     if(prev)for(let i=0;i<15;i++){
       let j=(i+1)%15;face(prev[j],prev[i],ring[i],ring[j],col)
     }prev=ring
   }
   // Fine wisps around the pastern shade the seam at the hoof wall.
   let count=fine?25:13;
   for(let n=0;n<count;n++){
     let k=TAU*n/count,C=cos(k),S=sin(k),r=.07+.009*cos(4.33*n);
     const sock=flax||s===(fore?1:-1);
     const root=[xx+.045*C,Y+.162+.009*cos(k),toe+.053+.047*S];
     const tip=[xx+r*C,Y+.049+.022*sin(n*2.474)+hoofTilt*.09*S,toe+.004+r*S];
     const mid=[xx+.062*C,Y+.096,toe+.029+.062*S];
     let L=[mid[0]-.011*S,mid[1],mid[2]+.011*C],R=[mid[0]+.011*S,mid[1],mid[2]-.011*C];
     face(root,L,tip,R,tone(sock?0xdac5a5:0x3e2722,.85+.18*cos(n*4.11)),22,1,[.91*C,.29,.91*S])
   }
 }
 const surface=typeof smallBay!=='undefined'&&(p.lite||economy()&&!p.study)?smallBay:bayHorse;
 const {temp}=surface,b=dressHorse(surface);
 for(let i=0,j=0;i<b.length;i+=9,j+=10){
   let X=b[i],H=b[i+1],Z=b[i+2],u=X,v=H+bob,w=Z;
   let side=X>0?2:0;
   if(H<1.24&&abs(Z)>.206){
     let {fore,dz,Y,lift,hoofTilt}=legs[side+(Z<0?1:0)];
     let wt=smooth(.22,.42,abs(Z))*smooth(1.24,.84,H)*smooth(.018,.112,abs(X));
     let flex=(fore?-.207:.126)*lift;
     let knee=dz*.548+flex,elbow=dz*.147+(fore?.068:-.085)*lift;
     let dzB=mix(dz,knee,clamp((H-.169)/.356,0,1));
     let dzT=mix(knee,elbow,clamp((H-.524)/.352,0,1));
     let shift=mix(dzB,dzT,smooth(.451,.578,H));
     let dy=(Y-bob)*clamp((1.03-H)/.86,0,1);
     let liftB=hoofTilt*smooth(.263,.12,H)*(Z-(fore?-.684:.627));
     v+=wt*(dy+.047*lift*smooth(.16,.51,H)+liftB);
     w+=wt*shift;u+=Math.sign(X)*.03*lift*wt
   }
   let neck=smooth(1.366,1.862,H)*smooth(-.43,-.93,Z);
   if(Z< -1.05)neck=max(neck,smooth(-1.05,-1.226,Z));
   w+=push*neck;v+=nod*neck;
   let barrel=smooth(.84,1.15,H)*smooth(1.53,1.34,H)*smooth(.67,.21,abs(Z));
   u+=ribs*barrel*X*3.14;
   v+=gallop*.042*sin(a+.26)*clamp(Z/.68,-1,1)*smooth(.48,1.23,H)*smooth(1.82,1.37,H);
   let sock=!beast&&(flax||Z<0&&X>0||Z>0&&X<0);
   let marking=sock?smooth((Z<0?.292:.348)+.024*sin(77*X+38*Z)+.037*(X>0),.172,H)*.951:0;
   let shade=(.982+.014*sin(23*H+11*X+7*Z)+.009*cos(74*X-13*H))*(1-.25*barrel*smooth(.49,.39,abs(Z)));
   const flexion=smooth(.93,1.3,H)*smooth(.29,.61,abs(Z))*smooth(1.62,1.32,H);
   u+=X*.054*flexion*q*sin(a+(Z<0?.2:2.5)+(X<0?PI:0));
   temp[j]=u;temp[j+1]=v;temp[j+2]=w;
   temp[j+3]=(X*.63+Z)*3.4;temp[j+4]=H*4.76+Z*1.81;
   temp[j+5]=mix(b[i+6]*shade,215,marking);
   temp[j+6]=mix(b[i+7]*shade,192,marking);
   temp[j+7]=mix(b[i+8]*shade,157,marking);temp[j+8]=22;
   if(beast){ // repaint the bay hide in the animal's own coat, keeping its shading; pale belly and muzzle
     const l=clamp((b[i+6]+b[i+7]+b[i+8])/285,.55,1.35)*shade,pale=max(smooth(-.3,-.75,b[i+4])*smooth(1.25,.95,H)*smooth(.75,.2,abs(Z)),smooth(-1.2,-1.32,Z)*smooth(1.8,1.6,H))*(beast==='donkey'?.8:.4);
     temp[j+8]=0;     temp[j+5]=mix((coat>>16)*l,170,pale);temp[j+6]=mix((coat>>8&255)*l,160,pale);temp[j+7]=mix((coat&255)*l,146,pale)
   }
   temp[j+9]=normalKey(b[i+3],b[i+4],b[i+5])
 }
 emitSculpt(surface);
 const hideEnd=dynamic.used;
 // Locks follow the arc of the crest. Taper them individually.
 const locks=fine?87:47;
 for(let i=0;i<=locks;i++){
   let u=i/locks,cy=mix(h+.383,hy+.16,u)+.067*sin(u*PI),cz=mix(-.36,hz+.02,u);
   let wind=.009*sin(t*2+i*.49)+.031*gallop*sin(a+i*.12);
   let side=i%4===1?-1:1,prev=[0,cy+.007,cz],shade=tone(hair,.91+.2*cos(i*7.1)+.084*sin(.51*i));
   for(let k=1;k<=5;k++){
    let d=k*.2;
    let next=[side*(.153+.082*(1-u))*sin(d*1.69)+wind*d,cy+.094*sin(d*PI)+.031-(.202+.032*cos(17*u))*d*d-.034*d*sin(1.71*i)+.058*gallop*d*sin(a-.62-u*5.1),cz+.066*d+(.104+.104*gallop)*q*d*d+.022*sin(i*9)];
    rod(prev,next,.023-.015*d,shade,k===5?.001:.021-.012*d,4);prev=next
   }
 }
 // A short forelock is attached to the brow rather than the bridle.
 for(let i=-12;i<=12;i++){
   const v=i/12;let last=[.054*v,hy+.155,hz-.086];
   for(let j=1;j<=6;j++){
     const u=j/6;
     let next=[v*(.055+.018*u)+.028*u+.012*u*sin(t*2+i),hy+.156+.085*sin(u*PI)-u*u*(.066+.017*cos(i*1.76)),hz-.086-.16*u+.02*v*v];
     rod(last,next,.012-.006*u,tone(hair,.96+.22*cos(i*1.12)),j===6?.001:.012-.006*u,4);last=next
   }
 }
 for(let s of [-1,1]){
   let flick=smooth(.82,.997,sin(2.67*t+2*s))*(1-.62*q);
   let ear=s*(.112+.011*sin(t*2+s)+.061*flick);
   let prev;
   for(let j=0;j<=6;j++){
    let u=j/6,r=(beast?1.4:1)*(.008+.042*pow(max(0,sin(PI*pow(u,.74))),.68)),ring=[];
    for(let i=0;i<10;i++){
     let a=i*TAU/10;
     ring.push([mix(s*.069,ear*(beast?1.25:1),u)+r*cos(a),hy+.137+(beast==='donkey'?.42:beast?.33:.214)*u,hz-.055-.081*u+.021*u*cos(t+s)+.084*flick*u+r*.65*sin(a),sin(a)<-.4?.67:1])
    }
    if(prev)for(let i=0;i<10;i++){let n=(i+1)%10;face(prev[n],prev[i],ring[i],ring[n],j===6?hair:i>5?deep:coat)}
    prev=ring
   }
   let blink=1-smooth(.976,.998,sin(t*1.83+.45));
   const ey=hy+.017,ez=hz-.193;
   oval(s*.125,ey,ez,.017,.025*blink+.001,.036,0x49261b,13);
   if(blink>.1){
    oval(s*.134,ey,ez,.01,.0155*blink,.023,0x231b13,12);
    oval(s*.141,ey,ez-.003,.005,.009*blink,.016,0x100d0b,10);
    oval(s*.146,ey+.006*blink,ez-.01,.0038,.0037,.0055,0xffefd8,6)
   }
   for(let k=0;k<10;k++){
    const edge=i=>[s*(.131+.008*sin(i*PI/10)),ey+.019*blink*sin(i*PI/10)-.003,ez+.03*cos(i*PI/10)];
    rod(edge(k),edge(k+1),.0039,hair,.0033,5)
   }
   let flare=1+gallop*.17+.087*sin(t*2.3);
   oval(s*.091,hy-.27,hz-.476,.013,.02*flare,.023*flare,0x211715,11);
   for(let k=0;k<10;k++){
     let rim=a=>[s*(.097+.005*cos(a)),hy-.27+sin(a)*.024*flare,hz-.476+.024*cos(a)*flare];
     rod(rim(k*.374-.45),rim(k*.374-.076),.0033,0x694430,.0027,4)
   }
   rod([s*.081,hy-.32,hz-.438],[s*.063,hy-.327,hz-.512],.005,0x392421,.003);
   // Curve the cheekpiece behind the orbit, then beneath the cheekbone.
   let path=[[.083,.163,-.062],[.118,.092,-.082],[.142,.04,-.099],
      [.149,-.01,-.109],[.157,-.061,-.128],[.148,-.107,-.16],
      [.114,-.144,-.21],[.101,-.173,-.264],[.098,-.203,-.331],[.123,-.239,-.382]];
   let cheek=i=>[s*path[i][0],hy+path[i][1],hz+path[i][2]];
   for(let k=1;k<path.length;k++){
    rod(cheek(k-1),cheek(k),.013,hide,.013,8);
    if(k%2===1)oval(s*(path[k][0]+.012),hy+path[k][1],hz+path[k][2],.004,.007,.007,brass,6)
   }
   oval(s*.1,hy-.239,hz-.382,.029,.029,.029,brass,6);
   let ring=i=>[s*.133,hy-.239+.052*cos(i*PI/6),hz-.382+.052*sin(i*PI/6)];
   for(let i=0;i<12;i++)rod(ring(i),ring(i+1),.008,brass,.008,5);

   let last=[s*.133,hy-.239,hz-.379];
   if(!beast)for(let j=1;j<=16;j++){
    let u=j/16,slack=(.107+.042*(1-gallop)+.029*q*sin(a+u*2))*sin(PI*u);
    let next=[s*(.133+.135*sin(PI*u)-.023*u)+roll*u,
      mix(hy-.239,(p.idle?1.519:1.828+rise-.025*q*cos(a))+bob,u)-slack,
      mix(hz-.379,-.415+lean*.38+saddleShift,u)];
    rod(last,next,.009,hide);last=next
   }
 }
 for(let [y0,z0,w]of [[-.21,-.346,.103],[.104,-.089,.115]]){
   function bridle(i){
     let u=PI*i/18;
     return [w*cos(u),hy+y0-.003*sin(u),hz+z0-(y0>0?.139:.142)*sin(u)]
   }
   for(let i=0;i<18;i++){
     rod(bridle(i),bridle(i+1),.014,hide);
     if(i%3===1){let [u,v,w]=bridle(i);oval(u,v,w-.014,.005,.006,.005,brass,5)}
   }
 }
 if(!beast){
 // Swept breast collar, contrasting piping and inset metal studs.
 for(let s of [-1,1]){
   const control=[[0,1.146,-.921],[.135,1.17,-.898],[.251,1.214,-.844],[.316,1.26,-.748],[.372,1.307,-.626],[.384,1.339,-.509],[.394,1.37,-.362]];
   function strap(j,edge,lift=0){
     const [x0,y0,z0]=control[j],u=PI*.5*j/6;
     return [s*(x0+lift*sin(u)),y0+bob+edge,z0-lift*cos(u),1,j*.62,edge*4]
   }
   for(let j=1;j<=6;j++){
     face(strap(j-1,-.045),strap(j,-.045),strap(j,.045),strap(j-1,.045),0x8a472a,30,1,[s*sin(j*.247),.17,-cos(j*.247)]);
     for(let side of [-1,1])rod(strap(j-1,.037*side,.004),strap(j,.037*side,.004),.0048,0xd3a062,.0048,5);
     const B=strap(j,0,.005);
     oval(B[0],B[1],B[2],.013,.013,.013,brass,5)
   }
 }
 oval(0,1.145+bob,-.937,.062,.064,.016,brass,13);
 oval(0,1.145+bob,-.954,.043,.044,.009,0x804924,10);
 oval(0,1.145+bob,-.965,.02,.021,.009,brass,7);
 // Woven blanket, contrasting border and separate swinging tassels.
 function blanket(i,d){
   let u=PI*(i/32*1.317-.1585),drop=1-smooth(-.2,.37,sin(u));
   return [(.389-.036*d+.005*cos(d*47)+.01*drop)*cos(u),
      h-.013+(.381+.033*d*d)*sin(u)-.035*d+.007*drop*sin(21*d+2*t),
      d+.016*drop*q*sin(a+d*11),.93+.06*sin(u)+.038*cos(i*1.6),i*.354,d*6]
 }
 let borders=[-.414,-.399,-.378,-.323,-.306,-.216,-.102,0,.101,.227,.323,.371,.388,.436,.449,.483,.504];
 for(let i=0;i<32;i++)for(let j=1;j<borders.length;j++){
   let lo=borders[j-1],hi=borders[j],k=min(i,31-i);
   let border=j===2||j===4||j===12||j===14||k===1||k===3,pattern=(j===3||j===13||k===2)&&!border;
   let c=border?0xd5ac70:pattern?0x9b4232:k===0||j===1||j>=15?0x6c2b23:0x30404a;
   face(blanket(i,lo),blanket(i+1,lo),blanket(i+1,hi),blanket(i,hi),c,pattern?31:21)
 }
 for(let s of [-1,1]){
   let edge=s>0?0:32;
   for(let j=0;j<26;j++){
     let d=-.414+.918*j/26;
     let P=blanket(edge,d),A=[P[0]+s*.003,P[1]-.027,P[2]+q*.013];
     beam(P,blanket(edge,d+.918/26),.009,hide,30,5);
     if(j%2)continue;
     let tip=[A[0]+s*.01*sin(t*3+j),A[1]-.061-.013*sin(a+j),A[2]+.044*q+.012*sin(a*2+j)];
     rod(P,A,.006,brass,.009,5);beam(A,tip,.006,j%4===1?0x933431:ivory,21,5,.013)
   }
   let ring=i=>[s*(.384+.012*sin(i*.27))*cos(i*PI/24),h-.012-.389*sin(i*PI/24),-.222+.014*sin(i*.29)];
   for(let j=0;j<12;j++)rod(ring(j),ring(j+1),.034,hide,.034,7);
   oval(s*.364,h-.104,-.214,.012,.051,.042,brass,8);
   oval(s*.242,h+.293,.402,.146,.094,.113,hide,11);
   for(let r of [.181,.29]){
     let band=i=>[s*r,h+.287+.104*sin(PI*i/12),.404+.122*cos(PI*i/12)];
     for(let j=0;j<12;j++)rod(band(j),band(j+1),.014,0x9b5d34,.014,5)
   }
 }
 }else{
  // Pack saddle (a felt pad on a wooden frame), girth, and two loads hanging on the flanks.
  const cloth=p.load==='ride';
  if(cloth){ // the donkey's cloth (Mishnah Shabbat 5:2), folded and tied with a girth: this is what one sat on
   const lay=(i,d,up)=>{const u=PI*(i/20*1.24-.12),drop=1-smooth(-.2,.37,sin(u));return [(.395+up-.03*d+.01*drop)*cos(u),h-.013+(.387+up)*sin(u)-.03*d,d+.012*drop*q*sin(a+d*9),.94+.05*sin(u),i*.4,d*6]};
   for(const [up,z0,z1,c] of [[0,-.42,.4,0x6d4a33],[.022,-.3,.3,0xb09a72]])for(let i=0;i<20;i++)for(let j=0;j<6;j++){const lo=mix(z0,z1,j/6),hi=mix(z0,z1,(j+1)/6),k=min(i,19-i);face(lay(i,lo,up),lay(i+1,lo,up),lay(i+1,hi,up),lay(i,hi,up),j===0||j===5||k===1?tone(c,.62):c,21)}
  }else{
  oval(0,h+.36,-.06,.31,.07,.37,0x4d3c2f,12);
  for(const zz of [-.3,.18])rod([-.22,h+.42,zz],[.22,h+.42,zz],.022,0x6a4a2e,.022,6);
  }
  for(let s of [-1,1]){
   const girth=i=>[s*(.384+.012*sin(i*.27))*cos(i*PI/24),h-.012-.389*sin(i*PI/24),-.2];
   for(let j=0;j<12;j++)rod(girth(j),girth(j+1),.02,0x5a4330,.02,5);
   const L=p.load||0;if(L<0||cloth)continue;
   if(L===0){oval(s*.45,h+.06,-.06,.15,.25,.27,0x9a7646,12);for(let k=0;k<5;k++)rod([s*.6,h-.15+k*.1,-.3],[s*.6,h-.15+k*.1,.18],.006,0x6f5232,.006,4)} // wicker basket
   else if(L===1){oval(s*.43,h+.1,-.06,.13,.2,.3,0x7a6a55,10);oval(s*.43,h+.3,-.06,.09,.05,.22,0x6a5a46,8)} // goat-hair sack
   else{for(const zz of [-.22,.12]){oval(s*.42,h+.05,zz,.13,.22,.13,0xa7643c,12);oval(s*.42,h+.29,zz,.05,.05,.05,0x8e5332,7)}} // two jars
   rod([s*.2,h+.42,-.26],[s*.43,h+.3,-.26],.01,0x6b5236,.01,4);rod([s*.2,h+.42,.14],[s*.43,h+.3,.14],.01,0x6b5236,.01,4)
  }
 }
 if(!beast&&typeof waterSling==='function')waterSling(p,t,bob,oval,rod);
 // Continuous tapered tail with separate locks and delayed lateral sway.
 const tailBase=dynamic.used;
 function hairPoint(u,f,r){
   const pull=.33*q+.069*gallop;
   let swat=pow(max(0,cos(.96*t-.79*u)),14)*.26*sin(5.7*t-1.85*u);
   let side=(.12*sin(t*1.42-2.11*u)+swat)*u+.062*q*sin(a-u*3.26)*u*u+bank*.43*u;
   return [side+r*cos(f),h+.236-u*(1.142-.126*q+.023*cos(f)),.887+.179*(1-Math.exp(-u*8))+pull*u+.03*sin(4*u+t*2)*u+r*sin(f)]
 }
 let tailRing;
 for(let i=0;i<=16;i++){
   let u=i/16,ring=[];
   for(let j=0;j<11;j++){
     let f=TAU*j/11;ring.push(hairPoint(u,f,.079+.04*sin(PI*u)-.061*u**3))
   }
   if(tailRing)for(let j=0;j<11;j++){
    let k=(j+1)%11;face(tailRing[j],tailRing[k],ring[k],ring[j],tone(hair,.92+.19*cos(j*4.63)))
   }
   tailRing=ring
 }
 for(let j=0;j<(fine?52:24);j++){
   let f=j*2.4,prev=hairPoint(0,f,.038);
   for(let i=1;i<=9;i++){
     let u=i/9,r=.065+.055*sin(PI*u)+.027*sin(u*7+j)*u;
     let next=hairPoint(u,f+.21*sin(u*5+j),r);next[1]-=u*u*(.023+.094*cos(f*.64));
     rod(prev,next,.016-.006*u,tone(j%5?hair:flax?0xa98963:0x46322a,.97+.17*cos(f)),i===9?.001:.016-.006*u,4);prev=next
   }
 }
 let v=dynamic.v,end=dynamic.used;
 for(let i=start;i<end;i+=10){
   if(beast){const hh=v[i+1];v[i+1]=hh-.16*smooth(.22,1.05,hh);v[i]*=1+.13*smooth(.75,1.1,hh)} // shorter legs, deeper barrel
   let w=v[i+2],h0=v[i+1],u=v[i]-bank*max(0,h0-.24)*.6;
   if(w<-.5&&h0>1.29){
     const bend=look*smooth(-.5,-1.17,w)*smooth(1.29,1.59,h0);
     u+=(-w-.54)*bend;w+=u*bend
   }
   v[i+1]-=w*slope*smooth(.36,1.19,h0);
   let n=v[i+9],nx=((n>>16)-127)/126,nz=((n&255)-127)/126;
   v[i+9]=normalKey(co*nx-si*nz,((n>>8&255)-127)/126,si*nx+co*nz);
   if(sc!==1){u*=sc;w*=sc;v[i+1]*=sc}
   v[i]=x+co*u-si*w;v[i+1]+=y;v[i+2]=z+si*u+co*w
 }
 if(p.lead&&p.leader)leadRope(p,hy,hz,look,slope,sc);
 if(!liveShadows&&!eyes&&field&&field[round((z-y*SZ+SHZ)*SCALE)*SM+round((x-y*SX+SHX)*SCALE)]<(y+.45+128)*256)for(let i=start;i<end;i+=10){
   if(i>=tailBase+6600)break;
   if(i>=hideEnd+45000&&i<tailBase){i=tailBase-10;continue}
   let dh=v[i+1]-y;
   if(z>125)dh/=clamp(1-(si*SX-co*SZ)*slope,.45,2.8);
   let u=v[i]-SX*dh,w=v[i+2]-SZ*dh;
   streamVertex(u,height(u,w,y)+(surfaceAt(u,w)==='earth'?.046:.016),w,0,0,139,112,95,12,0)
 }
 if(!p.idle&&!eyes&&!beast){
  if(window.__THREE_ACTIVE__){window.__THREE_RIDER__={x:x+co*roll-si*saddleShift,y:y+.678+bob+rise,z:z+si*roll+co*saddleShift,heading:ang,bank,cycle:a,power:q,idle:!!p.idle,lean:typeof lean==='number'?lean:0,pace:p.pace,accel:p.accel||0,grade:slope,t};}else
  person(x+co*roll-si*saddleShift,y+.678+bob+rise,z+si*roll+co*saddleShift,ang,0,0,1,white,true,t,0,{rider:true,bank,cycle:a,power:q,pace:p.pace,accel:p.accel||0,grade:slope})
 }
 if(eyes)reinHands(p,bob,slope);
}

;
