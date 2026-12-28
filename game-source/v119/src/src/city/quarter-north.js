// quarterNorth.js
'use strict';
// Bethesda, a reconstruction informed by S. Gibson, The Excavations at the
// Bethesda Pool in Jerusalem (2011), pp. 23-28. The two basins and 6.5 m
// divider retain the reported dimensions. Street grades, water levels,
// portico elevations and the neighbouring house are interpretive.
const bethesdaTreads=Array.from({length:27},(_,i)=>42+.404*i+.96*floor(i/5));
function northHeight(x,z){
 if(z< -47)return x>282?0:(x-214)*.25;
 if(z<15)return x>282?0:(15-z)*(x-214)/248;
 if(z>125)return min(17,(x-214)*.25)*(z-125)/35;
 if(x>222&&x<269&&z>=42&&z<94){
   let n=0;while(n<26&&z>=bethesdaTreads[n])n++;
   return -.165*n
 }
 return 0
}
// Preserve the draws of the original procedural houses so a change to the
// north quarter has no effect on distant streets, shops or crowds.
function northSkipLot(){
 function consume(n){for(let i=0;i<n;i++)rand()}
 if(rand()<.046){consume(rand()<.5?45:21);return}
 let n=rand()<.7?2:1;
 for(let j=0;j<n;j++){
   consume(n===2?4:3);
   if(rand()<.14){consume(2);if(rand()<.55)rand();if(rand()<.4)rand()}
   else consume(5)
 }
}
function northDistrict(){
 const old=seed,prev=detail;
 seed=621935;detail=0;
 const pale=0xf1d9b0,warm=0xd2b28a,dark=0x65452e,red=0x934231;
 function floorPatch(x,X,z,Z,c=0xe2c79f){
   slab((x+X)/2,-.012,(z+Z)/2,X-x,Z-z,c,1)
 }
 // Replace the ramp behind the north gate. Its two edges meet the existing
 // Antonia terrace to the west and the Kidron hillside to the east.
 function slope(a,b,z,Z,n,m){
   let p=(i,j)=>{
     const x=mix(a,b,i/n),w=mix(z,Z,j/m);
     return [x,northHeight(x,w)-.012,w]
   };
   for(let i=0;i<n;i++)for(let j=0;j<m;j++)
     face(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),stone,1)
 }
 slope(214,282,-155,-47,1,1);slope(214,282,-47,15,17,16);
 floorPatch(282,340,-129.5,15);
 slope(214,282,125,160,17,10);slope(282,340,125,160,2,10);
 for(let i=0;i<16;i++){
   let a=-47+i*3.875,b=a+3.875;
   const top=z=>[282,northHeight(282,z),z];
   face([282,-.04,b],[282,-.04,a],top(a),top(b),stone,3);
   let h=top(a)[1];
   if(i<15)box(281.78,h-1.16,(a+b)/2,.43,1.74,b-a,stone,3,true)
 }
 floorPatch(214,340,15,42);floorPatch(214,340,95,125);
 floorPatch(214,222,42,95);floorPatch(222,269,94,95);
 floorPatch(269,275.5,42,95);floorPatch(315.5,340,42,95);
 function walk(x,X,z,Z){
   let n=ceil((X-x)/2.26),m=ceil((Z-z)/1.19);
   for(let j=0;j<m;j++){
     let a=x;
     for(let i=0;i<n+(j%2);i++){
       let b=min(X,x+(i+1-.5*(j%2))*(X-x)/n);
       slab((a+b)/2,.008,z+(j+.5)*(Z-z)/m,b-a-.011,(Z-z)/m-.011,tone(pale,range(.882,1.027)),4);
       a=b
     }
   }
 }
 walk(206.5,216.5,36,42);walk(207,214,42,101);
 walk(216.5,321,36,42);walk(216.5,321,95,101);
 walk(216.5,222,42,95);walk(269,275.5,42,95);walk(315.5,321,42,95);walk(222,269,94,95);
 // Plastered stone sides with a mineral tide line and a darker wet course.
 function revet(x,z,X,Z,level){
   let n=ceil(hypot(X-x,Z-z)/2.64);
   for(let i=0;i<n;i++){
     function P(j,b){return [mix(x,X,j/n),b,mix(z,Z,j/n)]}
     for(let [a,b,c,t] of [[level-.59,level+.21,0x7a8068,4],[level+.21,level+.46,0xafaa87,4],[level+.46,-.87,0xcebf9f,4],[-.87,-.15,stone,3],[-.15,0,ivory,4]])
       face(P(i,a),P(i+1,a),P(i+1,b),P(i,b),tone(c,range(.947,1.018)),t);
     for(let k=0;k<2;k++){
       let a=range(i,i+.87),b=a+range(.009,.12),t=range(.046,.24);
       const q=(j,h)=>{let p=P(j,h);p[0]-=.009*Math.sign(Z-z);p[2]+=.009*Math.sign(X-x);return p};
       face(q(a,level+.17),q(b,level+.17),q(a,level+.23+t),null,0x99987d,4)
     }
   }
 }
 const end=bethesdaTreads[26],low=-4.382,high=-2.531;
 revet(222,94,222,42,low);revet(269,42,269,94,low);revet(269,94,222,94,low);
 revet(275.5,95,275.5,42,high);revet(315.5,42,315.5,95,high);
 revet(275.5,42,315.5,42,high);revet(315.5,95,275.5,95,high);
 // The western flight uses broad intermittent landings. Shared tread edges
 // keep feet on the same stones as the rendered mesh at every step.
 for(let i=0;i<26;i++){
   let a=bethesdaTreads[i],b=bethesdaTreads[i+1],y=-.165*(i+1),n=22;
   for(let j=0;j<n;j++){
     let left=k=>222+47*k/n+(k===0||k===n?0:.263*sin(k*5.21+i*31.6));
     let l=left(j),r=left(j+1),c=tone(i>=24?0xc4b48e:pale,range(.875,1.041));
     slab((l+r)/2,y,(a+b)/2,r-l,b-a,c,4);
     face([l,y-.165,b,.66],[r,y-.165,b,.66],[r,y-.021,b],[l,y-.021,b],tone(c,.92),4);
     face([l,y-.021,b],[r,y-.021,b],[r,y,b-.015],[l,y,b-.015],tone(c,1.06),4)
   }
 }
 face([222,-.165,42],[269,-.165,42],[269,0,42],[222,0,42],ivory,4);
 water(245.5,low,(end+94)/2,47,94-end);solid(245.5,(end+94)/2,47,94-end);
 water(295.5,high,68.5,40,53);solid(295.5,68.5,40,53);
 mapped.push([245.5,68,47,52,'pool'],[295.5,68.5,40,53,'pool']);
 function parapet(x,z,X,Z){
   let n=ceil(hypot(X-x,Z-z)/2.11),dx=abs(X-x),dz=abs(Z-z);
   box((x+X)/2,-.014,(z+Z)/2,dx||.332,.491,dz||.332,warm,2,true);
   for(let j=0;j<n;j++){
     let f=(j+.5)/n;
     box(mix(x,X,f),.476,mix(z,Z,f),dx?dx/n-.011:.413,.128,dz?dz/n-.011:.413,tone(ivory,range(.924,1)),4)
   }
 }
 for(let [a,b,u] of [[221.84,269.16,94.16],[275.34,315.66,95.16]]){
   parapet(a,42,a,u);parapet(b,42,b,u);parapet(a,u,b,u)
 }
 parapet(275.34,41.84,315.66,41.84);
 // Four timber-roofed galleries and an open fifth one over the dividing dam.
 // Simple tapered shafts, projecting abaci, coloured bands and exposed joists.
 function gallery(x,z,len,along,n,open=false){
   function pos(u,v,y){return [x+(along?u:v),y,z+(along?v:u)]}
   function bar(u,v,y,w,h,d,c,t=4,wall=false){
     box(...pos(u,v,y),along?w:d,h,along?d:w,c,t,wall)
   }
   let H=open?5.27:4.75;
   for(let sign of [-1,1]){
     const a=sign*2.103;
     for(let j=0;j<=n;j++){
       let u=(j/n-.5)*(len-1.74);
       if(along&&(j===12||j===13))u=272.25-x+(j===12?-2.103:2.103);
       const [X,,Z]=pos(u,a,0);
       const shade=tone(ivory,range(.94,1.006));
       bar(u,a,0,.974,.172,.974,shade,4,true);
       solid(X,Z,.704,.704,0,H);
       pillar(X,.172,Z,.466,.119,.439,stone,4,10);
       pillar(X,.291,Z,.421,.095,.328,shade,4,10);
       pillar(X,.386,Z,.328,H-.831,.271,shade,4,12,1,0,false);
       pillar(X,H-.445,Z,.312,.096,.318,stone,4,10);
       pillar(X,H-.349,Z,.303,.185,.455,shade,4,12);
       bar(u,a,H-.164,.974,.164,.974,shade);
       detail=2;
       for(let [b,r,t] of [[.341,.385,.054],[H-.405,.334,.039],[H-.331,.326,.024]])
         pillar(X,b,Z,r,t,r,red,4,10,1,0,false);
       bar(u,a,H+.278,1.151,.079,1.091,stone);
       detail=0
     }
     bar(0,a,H,len,.288,.673,dark,5);
     bar(0,a,H+.3,len,.183,.799,stone);
     bar(0,sign*2.923,H+.718,len,.247,.231,ivory);
     bar(0,sign*3.029,H+.781,len,.081,.039,red)
   }
   bar(0,0,H+.485,len,.233,6.068,0xbfa481,4,true);
   detail=3;
   for(let i=0;i<n*5;i++)bar(len*((i+.5)/(5*n)-.5),0,H+.281,.155,.221,6.177,tone(wood,range(.83,1.245)),5);
   detail=0
 }
 gallery(268.75,39,104.5,true,24);gallery(268.75,98,104.5,true,24);
 gallery(219.1,68.5,52.94,false,12);gallery(318.33,68.5,52.94,false,12);
 gallery(272.25,68.5,52.94,false,12,true);
 // Perimeter walls permit approaches from the west. Passage to the dwelling
 // is around the south end, independent of the reservoirs.
 for(let [x,z,w,d] of [[216.49,68.5,.488,53],[321,68.5,.49,65],[268.75,100.94,104.5,.53]]){
   box(x,-.17,z,w,4.94,d,0xe5c69b,2,true);
   box(x,.19,z,w+.096,.74,d+.096,0xb58664,4);
   box(x,.99,z,w+.129,.089,d+.129,red,4)
 }
 for(let x of [226,239,256,283,298,312]){
   box(x,.012,99.33,3.1,.356,.698,warm,2,true);
   box(x,.368,99.33,3.218,.143,.766,ivory,4)
 }
 // A stone-lined shaft and an interpretive lifting frame above the sluice.
 const U=273.57,V=70.54;
 solid(U,V,1.49,1.87);
 for(let s of [-1,1]){
   box(U+s*.613,0,V,.245,.71,1.726,stone,3);box(U,0,V+s*.745,.99,.712,.241,stone,3);
   box(U+s*.61,.71,V,.333,.13,1.831,ivory,4);box(U,.71,V+s*.75,.89,.13,.332,ivory,4);
   box(U,.839,V+s*.746,.165,1.466,.18,wood,5);
   beam([U-.437,.834,V+s*.746],[U,1.82,V+s*.746],.054,dark,5,5)
 }
 slab(U,.021,V,1.015,1.277,0x302317,0);
 beam([U,2.149,V-1.03],[U,2.149,V+1.03],.109,wood,5,11);
 for(let i=-5;i<=5;i++)beam([U,2.149,V+i*.038],[U,2.149,V+(i+1)*.038],.141,ochre,27,10);
 beam([U-.123,.02,V],[U-.123,2.15,V],.024,ochre,27,6);
 beam([U-.4,1.847,V-.94],[U+.4,2.451,V-.94],.041,wood,5,7);
 // Resting places in the shade of the columns.
 detail=2;
 for(let [x,z] of [[225,39],[256,39],[286,39],[310,39],[219,76],[318,59],[272,83]]){
   let l=x===219||x===318?.95:1.91,d=l>.99?.964:1.91;
   slab(x,.027,z,l,d,0xc79f63,27);
   for(let j of [-1,1])slab(x,.034,z+j*d*.426,l,.084,red,31);
   pot(x+.54*l,.013,z+.097,.231,0xc5794f)
 }
 detail=0;
 // A separate courtyard building east of the southern pool. Its plan is
 // illustrative. Plastered basins, troughs and a cistern are reported here.
 function wallAt(x,z,w,d,H=4.11){
   box(x,-.04,z,w,H+.04,d,stone,2,true);
   box(x,H,z,w+.18,.184,d+.18,pale,4);
   box(x,.05,z,w+.08,.671,d+.08,0xa48263,4);
   box(x,.791,z,w+.108,.08,d+.108,red,4)
 }
 walk(232,264,105,124);
 mapped.push([248,114.5,31,18,'court']);
 for(let s of [-1,1]){
   const X=248+15.2*s;
   wallAt(X,114.63,.575,18.29);wallAt(248+s*8.411,105.71,13.96,.542);
   wallAt(248+s*8.5,111.2,12.78,.44);
   for(let j of [-1,1])wallAt(248+s*8.36,117.43+j*4.161,.531,4.251);
   box(248+s*11.76,4.19,114.56,7.38,.34,18.66,ivory,4,true);
   for(let j=0;j<4;j++){
     let v=113.297+j*2.94;
     box(X-s*.32,1.875,v,.152,1.27,.899,umber,5);
     for(let h of [1.739,3.14])box(X-s*.35,h,v,.527,.156,1.181,ivory,4);
     for(let a of [-.226,0,.226])box(X-s*.403,1.9,v+a,.085,1.24,.047,wood,5)
   }
   const jamb=248+s*1.46;
   box(jamb,0,105.69,.431,3.123,.921,ivory,4,true);
   box(jamb,0,105.694,.602,.444,1.066,pale,4,true);
   box(248+1.208*s,.027,106.896,.129,2.903,2.172,wood,5,true);
   for(let k=0;k<3;k++)box(248+1.208*s,.393+k*1.093,106.896,.188,.141,2.21,dark,5);
   for(let j=0;j<5;j++){
     const x=248+s*(1.92+j*1.53);
     box(x,3.93,108.51,.177,.287,6.03,dark,5)
   }
 }
 box(248,3.054,105.71,3.386,1.056,.783,pale,4,true);
 box(248,2.936,105.72,3.666,.297,1.061,ivory,4,true);
 box(248,4.18,108.49,16.35,.316,6.22,warm,4,true);
 wallAt(248,123.58,30.46,.596);
 for(let j=-2;j<=2;j++)col(248+j*3.41,0,120.35,3.97,.219);
 box(248,3.921,120.35,16.59,.267,.352,dark,5);
 box(248,4.18,121.92,16.376,.286,4.109,stone,4,true);
 // Rounded plastered mouth of the courtyard cistern.
 const u=251.12,v=115.56;
 solid(u,v,1.91,1.91);
 for(let i=0;i<18;i++){
   let a=i*TAU/18,b=(i+1)*TAU/18;
   const p=(t,r,h)=>[u+cos(t)*r,h,v+sin(t)*r];
   for(let [r,h,R,H] of [[.94,0,.91,.571],[.91,.571,.991,.636],[.991,.636,.991,.773],[.991,.773,.701,.773],[.701,.773,.689,0]])
     face(p(b,r,h),p(a,r,h),p(a,R,H),p(b,R,H),i%3?ivory:stone,4);
   face(p(a,.694,.066),p(b,.694,.066),[u,.066,v],null,0x242726,0)
 }
 // Long gray plaster troughs and a basin beneath a timber drying rack.
 function basin(x,z,w,d,h){
   const plaster=0xb5ac97;
   solid(x,z,w,d);
   for(let j of [-1,1]){
     box(x+j*(w/2-.076),0,z,.152,h,d,plaster,4);
     box(x,0,z+j*(d/2-.077),w-.301,h,.154,plaster,4)
   }
   box(x,.01,z,w-.26,.159,d-.261,0x807669,4);
   water(x,h-.162,z,w-.29,d-.298)
 }
 for(let i=0;i<4;i++)basin(234.142,113.066+i*2.756,1.181,2.273,.676);
 basin(260.968,115.45,2.61,4.91,.913);
 basin(260.968,120.49,2.61,2.416,.71);
 for(let i=0;i<6;i++){
   let x=241.353+i*2.497;
   box(x,1.161,123.236,2.37,2.17,.107,red,4);
   box(x,1.288,123.163,2.196,1.931,.077,ochre,4);
   box(x,1.364,123.103,2.057,1.783,.054,red,4)
 }
 box(244.02,0,122.16,5.81,.733,.846,wood,5,true);
 for(let i=0;i<7;i++)pot(241.632+i*.765,.734,122.11,range(.195,.344),pick([0xa65936,0xebad78,0xcd7c4c]));
 for(let s of [-1,1])for(let i=0;i<4;i++){
   let x=248+s*(6+i*.71);
   pot(x,0,106.917,.316,i%2?0xb2693c:0xe3ad77)
 }
 // Trees frame the public approach and the open lane behind the baths.
 for(let [x,z,h,t] of [[220,27,8,0],[231,29,8,2],[265,29,11,0],[287,24,9,2],[311,28,8,0],[226,112,8,0],[271,110,7,2],[284,118,8,0],[311,112,10,2]])tree(x,z,h,t);
 detail=prev;seed=old
}

;
