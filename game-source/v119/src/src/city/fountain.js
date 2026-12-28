// fountain.js
'use strict';
// Weksler-Bdolah 2025, 'Atiqot 119, Stratum 15, pp. 271, 298–305.
// Two 7 m halls flank a 10.5 m fountain in a 24.5 x c.10 m room.
// The basin is one reading of the excavated parapet. The fittings, court,
// adjacent mosaic, roof, jets, exact position and date of operation are conjectural.
function buildTriclinium(){
 const oldSeed=seed,oldDetail=detail,Y=-4.63636,Z=-248;
 seed=251534;detail=0;
 const lime=0xf0d9ae,chalk=0xf9ecce,sand=0xcda975,red=0x973925,teal=0x24595a,
       black=0x403739,clay=0xc47746,cedar=0x624126,brass=0xc79251;
 function b(x,h,z,w,th,d,c=lime,t=4,barrier=false){box(x,Y+h,z,w,th,d,c,t,barrier)}
 function p(x,h,z,w,d,c=chalk,t=4){slab(x,Y+h,z,w,d,c,t)}
 function wall(x,z,w,d,h=4.8){
   b(x,-.04,z,w,h+.04,d,0xdbc294,2,true);
   b(x,h,z,w+.125,.14,d+.125,lime);
 }
 // Lower courses turn a steep hillside into a terrace.
 mapped.push([-143,Z,40,44,'court']);
 b(-143,-7.3,Z,39.99,7.27,43.99,0xb39570,3);
 p(-143,-.014,Z,39.99,43.99,0xe3ca9f,1);
 wall(-123.43,Z,.74,43.8,3.18);wall(-162.57,Z,.74,43.8,4.1);
 wall(-143,-226.46,39.75,.78,2.5);
 for(let s of [-1,1]){
   wall(-143+s*11.16,-269.55,17.42,.74,3.87);
   b(-143+s*2.41,0,-269.52,.59,3.5,.93,chalk,4,true);
   b(-143+s*2.41,0,-269.54,.88,.4,.9,sand);
   b(-143+s*2.41,3.12,-269.52,.91,.26,.94,chalk);
   b(-143+s*2.13,0,-268.15,.2,3.25,2.25,cedar,5,true);
   for(let k=0;k<4;k++)b(-143+s*2.13,.24+k*.89,-268.15,.24,.117,2.29,0x976244,5);
 }
 b(-143,3.38,-269.53,6.17,.49,.92,lime);
 b(-143,3.87,-269.52,6.3,.28,.94,chalk);
 // Open-fronted hall. Reservoir and service end adjoin the north wall.
 wall(-129.62,Z,.76,25.9,5.52);
 for(let s of [-1,1]){
   wall(-135,Z+s*12.61,10.09,.72,5.52);
   b(-135,5.12,Z+s*9,10.83,.46,7.95,lime,4,true);
   b(-140.28,4.73,Z+s*9,.35,.39,8.2,cedar,5);
   for(let j=0;j<8;j++)b(-135,4.88,Z+s*(5.5+j),10.83,.27,.18,0x865337,5);
   for(let k of [5.33,9.36,12.45])col(-139.88,Y,Z+s*k,4.74,.217);
   for(let k of [5.33,12.45])b(-135.1,4.44,Z+s*k,10.52,.23,.44,lime);
 }
 b(-131.25,0,Z,2.5,5.14,10.5,0xdec79e,3,true);
 b(-131.35,5.14,Z,3.2,.33,10.55,chalk);
 p(-135,0,Z,10,24.5,0x91765c);
 // Large, fine-jointed limestone flagstones, 1.0–1.7 by 0.7–1.0 m.
 detail=2;
 for(let i=0;i<12;i++){
   let z=Z-12.25;
   for(let j=0;j<18;j++){
     const end=j===17?Z+12.25:Z-12.25+(j+1)*24.5/18+range(-.14,.14);
     p(-140+(i+.5)*10/12,.009,(z+end)/2,10/12-.007,end-z-.007,tone(lime,range(.925,1.027)));z=end
   }
 }
 // A shallow drain, a paler deposit at its margins, and a raised southern lip.
 p(-136,.016,Z,.18,10.5,chalk);p(-136,.018,Z,.13,10.46,0x867c71);
 b(-136.113,.011,Z,.068,.052,10.45,lime);
 for(let k=0;k<3;k++)p(-135,.015,Z+2.73+k*.8,2,.094,0xb3a589);
 // Six piers with overlapping smooth leaves. The stone mouths carry a
 // parabolic jet. The stream narrows as the water accelerates.
 detail=0;
 b(-132.655,0,Z,.31,1.02,10.6,0xceb07c,4,true);
 for(let [h,th,w,c] of [[.06,.16,.32,lime],[.93,.13,.33,chalk],[1.06,.11,.28,sand],[1.17,.06,.38,chalk],[3.89,.12,.3,lime],[4.01,.17,.5,chalk],[4.18,.28,.26,sand],[4.46,.07,.46,lime],[4.53,.2,.67,chalk]])
   b(-132.57,h,Z,w,th,10.72,c);
 for(let i=0;i<6;i++){
   const z=Z+1.84*(i-2.5);
   b(-132.658,1.22,z,.338,1.96,.442,chalk);
   b(-132.68,1.23,z,.46,.145,.6,lime);
   b(-132.668,3.1,z,.43,.105,.57,sand);
   b(-132.722,3.18,z,.47,.62,.51,lime);
   b(-132.72,3.77,z,.682,.123,.797,chalk);
   detail=2;
   for(let row=0;row<2;row++)for(let k=-2;k<=2;k++){
     const a=k*.57+row*.12,h=3.18+.158*row,R=.252+.032*row;
     function pt(t,q){
       const f=a+.29*q*sin(t*2.74),r=R+.163*t*t-.038*q*q;
       return [-132.72-r*cos(f),Y+h+.401*t-.049*t**6,z+r*sin(f),.67+.44*t]
     }
     for(let j=0;j<3;j++)for(let s of [-1,1]){
       let t=j/3,v=(j+1)/3;
       face(pt(t,0),pt(t,s),pt(v,s),pt(v,0),s>0?chalk:lime,4,1,[-cos(a)*.916,.4,sin(a)*.916])
     }
   }
   beam([-132.86,Y+3.5,z],[-133.071,Y+3.5,z],.092,0x937143,29,10,.074);
   beam([-133.046,Y+3.5,z],[-133.087,Y+3.5,z],.089,brass,29,10);
   function jet(t){return [-133.08-.73*t,Y+3.5-2.97*t*t,z]}
   for(let k=0;k<9;k++){
     let t=k/9,v=(k+1)/9;
     const radius=t=>.049/(1+59*t*t)**.221;
     beam(jet(t),jet(v),radius(t),0xaae0df,7,5,radius(v))
   }
   detail=0
 }
 for(let i=0;i<5;i++){
   let z=Z+(i-2)*1.84;
   b(-132.53,1.36,z,.084,2.36,1.22,sand);
   b(-132.546,1.44,z,.098,2.2,1.06,lime);
   b(-132.566,1.5,z,.102,2.08,.94,0xcfc2a5)
 }
 b(-133.62,.01,Z,1.58,.453,10.5,0x698584,4,true);
 water(-133.56,Y+.53,Z,1.27,10.2);
 b(-134.31,.01,Z,.23,.601,10.64,lime,4,true);
 b(-134.325,.606,Z,.28,.088,10.71,chalk);
 for(let s of [-1,1])b(-133.52,.01,Z+s*5.198,1.61,.662,.21,lime,4,true);
 // The small projections below the cornice catch light across the facade.
 detail=2;
 for(let i=-20;i<=20;i++)b(-132.795,4.355,Z+i*.256,.208,.143,.11,chalk);
 // Painted plaster, framed panels and low socles on the dining-room walls.
 function painted(x,z,alongZ,dir,len,count,pigment){
   function rect(u,h,w,H,d,c,t=4){
     let v=d*dir;
     const point=(u,h)=>[x+(alongZ?v:u),Y+h,z+(alongZ?u:v),.83+.15*sin(h*.64)+.03*cos(u*.43)];
     face(point(u-w/2,h),point(u+w/2,h),point(u+w/2,h+H),point(u-w/2,h+H),c,t,1,alongZ?[dir,0,0]:[0,0,dir])
   }
   rect(0,.02,len,4.58,.009,chalk);
   rect(0,.025,len,.948,.014,black);
   for(let [h,th,c] of [[.11,.052,sand],[.86,.045,sand],[1.02,.087,red],[3.89,.09,red],[4.07,.18,pigment],[4.31,.071,black]])rect(0,h,len,th,.021,c);
   for(let j=0;j<count;j++){
     let w=len/count,u=w*(j-(count-1)*.5);
     rect(u,1.19,w-.11,2.61,.03,pigment);
     rect(u,1.28,w-.28,2.43,.036,0xeac083);
     rect(u,1.31,w-.34,2.37,.043,tone(pigment,.965));
     rect(u,.2,w-.22,.55,.03,tone(sand,.72));
     rect(u,.254,w-.35,.44,.04,tone(black,1.34))
   }
 }
 function couch(x,z,alongZ,width,c){
   const A=alongZ?1.16:width,B=alongZ?width:1.16;
   b(x,.012,z,A-.1,.296,B-.1,0xb89a73,4,true);
   b(x,.28,z,A,.102,B,cedar,5);
   // Soft, bulging mattress section with two differently woven bands.
   function point(t,q,h,w){
     let d=w*q,u=(width-.072*t**4)*t*.5;
     return [x+(alongZ?d:u),Y+h+.013*sin(u*6.7)-.054*t**8,z+(alongZ?u:d),1-.09*t*t]
   }
   for(let j=0;j<8;j++){
     let t=-1+j/4,v=t+.25;
     for(let s of [-1,1]){
       let lo=f=>point(f,s,.37,.52),mid=f=>point(f,s,.487,.58),hi=f=>point(f,s,.585,.494),top=f=>point(f,0,.626,0);
       face(lo(t),lo(v),mid(v),mid(t),c,21,1,alongZ?[s,0,0]:[0,0,s]);
       face(mid(t),mid(v),hi(v),hi(t),j===1||j===6?0xf3cc84:c,31,1,alongZ?[s*.707,.707,0]:[0,.707,s*.707]);
       face(hi(t),hi(v),top(v),top(t),j===1||j===6?tone(c,1.34):c,11,1,[0,1,0]);
       if(j===0||j===7){
         let f=j?v:t,normal=alongZ?[0,0,f]:[f,0,0];
         face(lo(f),mid(f),hi(f),top(f),c,21,1,normal);
         face(lo(f),top(f),point(f,0,.37,0),null,c,21,1,normal)
       }
     }
   }
   let offset=.32*width;
   let P=q=>[x+(alongZ?q:offset),Y+.774,z+(alongZ?offset:q)];
   beam(P(-.47),P(.47),.218,lime,21,10);
   for(let s of [-1,1]){
     beam(P(s*.31),P(s*.368),.221,c,31,10);
     beam(P(s*.47),P(s*.49),.218,sand,21,10,.001)
   }
 }
 function dish(x,z,h,r,c,deep){
   const u=deep?1.32:.54;
   wareWheel(x,Y+h,z,r,[[0,.44,c,.6],[.12,.48,c],[.2*u,.7,c],[.96*u,.96,c],[u,1,c],[u,.85,chalk],[.31*u,.56,tone(c,.77),.6]],11,.2,4,1)
 }
 for(let s of [-1,1]){
   let z=Z+8.75*s,pigment=s===1?teal:red;
   painted(-130,z,true,-1,7,4,pigment);
   painted(-135,Z+12.25*s,false,-s,10,5,pigment);
   for(let d of [-1,1])couch(-133.48,z+2.6*d,false,3.96,pigment);
   couch(-130.933,z,true,3.95,pigment);
   for(let d of [-1,1])for(let k of [-1,1])b(-133.56+d*.83,.012,z+k*.488,.15,.53,.15,cedar,5);
   b(-133.56,.535,z,2.14,.116,1.35,chalk,4,true);
   dish(-133.82,z,.652,.306,0xe9d8bb,false);
   dish(-132.925,z-.119,.652,.187,s===1?0xae5733:chalk,true);
   dish(-134.22,z+.353,.652,.122,chalk,true);
   dish(-133.33,z+.396,.652,.147,lime,true);
   for(let k=0;k<12;k++){
     let a=2.4*k,r=.198*sqrt(k/12);
     gardenBerry(-133.82+r*cos(a),Y+.805+.088*(1-r/.2),z+r*sin(a),.059,.047,k%2?0x996047:0x776449)
   }
   for(let k=0;k<2;k++)craftedPot(-137.9+k*.69,Y+.01,Z+s*11.61,.284+k*.064,k?0xab5137:0xd5975a);
   solid(-137.52,Z+s*11.61,1.43,.73,Y,Y+.8)
 }
 // Covered southern portico. The repaired geometric floor draws on the
 // Herodian Quarter as a comparison only (HA-ESI 119, Geva 2007).
 detail=0;
 b(-156.36,4.03,Z,12.33,.31,28.82,0xdac49b,4,true);
 b(-150.49,3.74,Z,.51,.332,28.86,cedar,5);
 for(let s of [-1,1]){
   for(let k of [2.62,6.51,10.29,14.1])col(-150.49,Y,Z+s*k,3.74,.211);
   wall(-156.68,Z+s*14.12,11.14,.57,4.02);
   wall(-158.19,Z+s*4.02,8.12,.43,4.02);
   for(let k of [3,7.46,12.13])col(-140,Y,Z+s*(k+13.65)/1.37,4.7,.189);
 }
 for(let k=-7;k<=7;k++)b(-156.42,3.89,Z+1.92*k,12.25,.178,.143,0x926745,5);
 detail=2;
 painted(-162.2,Z,true,1,7.58,4,red);
 const cx=-155.3,cy=.059,N=72;
 const point=(i,r,h=cy)=>[cx+r*cos(TAU*i/N),Y+h,Z+r*sin(TAU*i/N)];
 for(let [i,c] of [black,chalk,red,chalk,red,chalk].entries())p(cx,.021+i*.005,Z,5.7-i*.183,5.7-i*.183,c,20);
 for(let i=0;i<N;i++){
   for(let [a,r,c] of [[.43,.51,black],[1.117,1.195,black],[1.751,1.83,black],[1.912,2.123,i%2?red:black]]){
     face(point(i,a),point(i+1,a),point(i+1,r),point(i,r),c,20,1,[0,1,0]);
   }
   if(i%3===0){
     for(let [a,r] of [[.51,1.117],[1.195,1.751]])face(point(i,a),point(i+.324,a),point(i+.324,r),point(i,r),black,20,1,[0,1,0])
   }
   if(i%6===0){
     let pt=(f,r)=>[cx+cos((i+f)*TAU/N)*r,Y+cy,Z+sin((i+f)*TAU/N)*r];
     face(pt(.42,1.722),pt(1.65,1.355),pt(2.8,1.722),null,red,20,1,[0,1,0])
   }
 }
 for(let j=0;j<11;j++){
   const l=.28+.099*sin(j*1.97),x=cx-1.92+sin(j*2)*.08;
   p(x,cy+.006,Z-.56+j*.076,l*2.1,.078,j<3?0xb3aa9b:0xf6e8cd,j<3?4:20);
 }
 // Shade behind the forecourt wall and two planted beds outside the hall.
 detail=0;
 for(let s of [-1,1]){
   let z=Z+s*16.8;
   b(-132,.008,z,11,.25,4.7,0xbba07e,4,true);
   p(-132,.261,z,10.33,4.06,0x8f7651,8);
   b(-129.5,3.89,z,10.64,.21,4.97,cedar,5);
   for(let j of [-1,1])col(-134.56,Y+.256,z+j*2.1,3.637,.184)
 }
 detail=oldDetail;seed=oldSeed;
}

;
