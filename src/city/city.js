// city.js
'use strict';
// Units throughout are metres in a local frame with X north and Z east.
const roadZ=-164.5,gateZ=[-59,11],northEdge=z=>214-(z+155)*16/315,eastEdge=x=>125+(x+270)*35/468;
function onMount(x,z,r=0){return x>=-270-r&&x<=northEdge(z)+r&&z>=-155-r&&z<=eastEdge(x)+r}
function footOnly(x,z){return roofLevel(x,z)!=null|| banquetArea(x,z)||banquetApron(x,z)||abs(x+691)<2.1&&z<-168&&z> -194|| (x>215&&x<323&&z>34&&z<125)||(abs(x+506.85)<4.9&&z>-165.3&&z< -151.9)||onMount(x,z,2.4)||(x>=-306&&x< -270&&(abs(z+59)<35||abs(z-11)<11.4))||
 (x>=-279&&x< -270&&z>=-157.4&&z<=127.4)||(abs(x+55)<9.4&&z>=-302.4&&z< -155)||
 (x>=-310&&x< -249&&z>=-185&&z< -155&&(z< -170||x> -268))||(x<217&&x>190&&abs(z-97)<10)||(x> -46.7&&x< -24&&abs(z+472)<10.4)||(abs(x+904)<26&&abs(z-roadZ)<35.6)}
function cityHeight(x,z){return terrace(x,z)-17+clamp((-z-190)*17/110,0,37)+clamp((x-214)*.25,0,17)-clamp((-x-320)*.144,0,79.2)}
function steps(x){let k=clamp(x+303.6,0,27);return -17+.2*min(30,2*floor(k/1.8)+(k%1.8<.48?1:2))}
function tunnel(x){return -11+clamp(ceil((x+246)/1.12),0,55)*.2}
// Shape-preserving cubic centre lines. Distances along the contours are
// illustrative. The measured stepped paving is kept separate from the path.
function gradeCurve(nodes){
 const slopes=nodes.slice(1).map(([x,y],i)=>(y-nodes[i][1])/(x-nodes[i][0]));
 const m=nodes.map((n,i)=>i===0||i===nodes.length-1||slopes[i-1]*slopes[i]<=0?0:2*slopes[i-1]*slopes[i]/(slopes[i-1]+slopes[i]));
 return u=>{
   if(u<=nodes[0][0])return nodes[0][1];
   if(u>=nodes.at(-1)[0])return nodes.at(-1)[1];
   let i=0,j=nodes.length-1;
   while(j>i+1){let a=(i+j)>>1;if(nodes[a][0]>u)j=a;else i=a}
   let span=nodes[j][0]-nodes[i][0],t=(u-nodes[i][0])/span;
   return mix(nodes[i][1],nodes[j][1],t*t*(3-2*t))+span*t*(1-t)*(m[i]*(1-t)-m[j]*t)
 }
}
const roadEast=gradeCurve([[125,-335],[137,-334.4],[159,-307],[177,-275],[196,-265],[229,-204],[248,-189],[267,-151],[288,-101],[313,-82],[330,-45],[338,-43],[355,-54],[379,-49],[408,-78],[431,-119],[455,-128],[480,-114],[501,-78],[526,-44],[543,-46],[559,-34],[589,31],[619,46],[641,41],[684,-5],[706,-12],[744,0],[798,17],[941,-64],[997,-74],[1038,-59],[1095,-6],[1141,9],[1183,-5],[1234,-65],[1293,-78],[1346,-42],[1408,11],[1476,26],[1534,13],[1572,8]]);
const pilgrimShift=gradeCurve([[-870,0],[-837,0],[-782,-5.96],[-728,-3.1],[-693,0],[-652,2.73],[-586,-1.52],[-547,-5.73],[-498,-5.24],[-432,1.92],[-390,3.67],[-350,0],[-320,0]]);
const pilgrimZ=x=>roadZ+pilgrimShift(x);
const eastFoot=x=>countryside(x,eastEdge(x))-.3;
// height(x,z): the land and its floors, for what is built there. height(x,z,y): where a body at height y stands, on whatever is drawn there (shared/ground.js)
function height(x,z,level){
 let h;if(window.__avenue&&__avenue.on)h=__avenue.height(x,z,level);
 if(h===undefined)h=level===undefined?bareHeight(x,z):bareHeight(x,z,level);
 return level===undefined||h==null||!window.__ground?h:__ground.at(x,z,level,h)
}
function bareHeight(x,z,level=0){
 if((x>325||x< -937||z>1550||z< -980)&&window.__regions){let h=window.__regions.heightAt(x,z);if(h!=null){const f=window.__siteFloor&&window.__siteFloor(x,z);return f!=null&&f>h?f:h}
  if(arguments.length>2&&level<1e3&&Math.hypot(x,z)>2500)return level} // far land still loading: whoever stands there keeps their height
 if(x< -58&&x>=-86&&z<=-344&&z>=-377){let Y=roofLevel(x,z);if(Y!=null)return Y}
 if(banquetArea(x,z))return banquetLevel;
 if(banquetApron(x,z))return mix(cityHeight(-143,-276),banquetLevel,(z+276)/6);
 if(x>=214&&x<=340&&z>=-155&&z<160)return northHeight(x,z);
 if(z>=(x>=-270?160:125))return window.__outskirts&&__outskirts.open(x,z)?__outskirts.at(x,z):countryside(x,z);
 if(onMount(x,z)){
  if(x< -184.4&&(abs(z+59)<6.42||abs(z-11)<8.52)&&(level< -2||x>=-211))return tunnel(x);
  if(abs(x)<=29.7&&z>=-48.84&&z<=92.84){
   if(z<=35.24){
    if(z<=0&&z>=-44&&abs(x)<=(z>=-7.04?22:variant===2?13.2:15.4))return base;
    if(abs(x)<22&&z>0&&z<stairEdges[0])return court+stairEdges.filter(a=>z<a).length*.22;
    return court
   }
   let r=hypot(x,z-35.24);
   return r<10.55?women+min(15,ceil((10.55-r)/.37))*.22:women
  }
  if(z>92.84&&z<=98.84&&abs(x)<11)return ceil((98.84-z)*2)*.2;
  return 0
 }
 if(x>=-270&&x<214&&z<160&&z>=eastEdge(x))return countryside(x,z);
 if(x< -875&&abs(z-roadZ)<36&&abs(x+904)<27)return poolFloor(x,z);
 if(x>=-870&&x< -320&&abs(z-pilgrimZ(x))<4.051)return pathLevel(x);
 if(x< -270&&x>=-276.6&&z>=-155&&z<125)return -11;
 if(x< -276.6&&x>=-303.6&&(abs(z+59)<32.5||abs(z-11)<9))return steps(x);
 if(x>=195&&x<=282&&z>=-155)return clamp((x-214)*.25,0,17);
 if(abs(x+55)<7.4&&z< -155&&z>=-300)return 0;
 if(x>=-267&&x<=-252&&z< -155&&z>=-182)return 0;
 if(x>=-307&&x< -267&&abs(z+178)<4)return -17+ceil((x+307)*2)*.2125;
 return window.__outskirts&&__outskirts.open(x,z)?__outskirts.at(x,z):cityHeight(x,z)
}
function terrain(){
 let X=[-960,-929.5,-878.5,-870,-540,-320,-270,195,214,282,340],Z=[-1000,-429.412,-300,-199.5,-190,-155,-129.5,160];
 for(let i=-510;i<320;i+=18)X.push(i);
 for(let j=-976;j<-429.412;j+=19)Z.push(j);
 X.sort((a,b)=>a-b);Z.sort((a,b)=>a-b);
 function p(x,z){return [x,cityHeight(x,z)-.018,z]}
 for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){
   let x=X[i],a=X[i+1],z=Z[j],b=Z[j+1];
   if(x>=-270&&z>=-155&&a<=282)continue;
   if(x< -270&&z===-129.5)b=125;
   if(x===-929.5&&z>=-199.5&&z< -129.5)continue;
   if(x===282&&z===-129.5)continue;
   face(p(x,z),p(x,b),p(a,b),p(a,z),0xd7b98e,1)
 }
 let e=x=>eastEdge(x),top=(x,z)=>[x,0,z];
 for(let [x,b]of [[-270,-211],[-211,-184.4],[-184.4,198]]){
  if(x===-211){
   for(let [z,t] of [[-155,-65.42],[-52.58,2.48],[19.52,e(x)]])slab((x+b)/2,0,(z+t)/2,b-x,t-z,0xe9ca9e,1);
   face(top(x,e(x)),top(b,e(b)),top(b,e(x)),null,0xe9ca9e,1)
  }else face(top(x,-155),top(x,e(x)),top(b,e(b)),top(b,-155),0xe9ca9e,1)
 }
 slab(206,0,2.5,16,315,ivory,1);


 for(const [a,b,y,slope] of sectionStreet){
   const roadPoint=(x,t,z)=>[x,y+t+slope*(x-a),pilgrimZ(x)+z];   for(let side of [-1,1]){
    const d=side*4.05;
    face(roadPoint(a,0,d),roadPoint(b,0,d),roadPoint(b,-.39,d),roadPoint(a,-.39,d),ivory,2);
    let A=roadPoint(a,.095,d),B=roadPoint(b,.095,d),C=roadPoint(b,.095,d+side*.24),D=roadPoint(a,.095,d+side*.24);
    face(A,B,C,D,stone,4,1,[0,1,0]);face(A,B,roadPoint(b,0,d),roadPoint(a,0,d),ivory,4,1,[0,0,-side])
   }
   face(roadPoint(a,0,-4.05),roadPoint(a,-.37,-4.05),roadPoint(a,-.37,4.05),roadPoint(a,0,4.05),0xc6a886,4,.89,[-1,0,0]);
   // Individual slabs and weathered joints in the alternating deep and short treads.
   face(roadPoint(a,-.014,-4.05),roadPoint(a,-.014,4.05),roadPoint(b,-.014,4.05),roadPoint(b,-.014,-4.05),0x997f64,4);
   let count=4+floor(1.5+1.46*sin(5.1*a));
   for(let j=0;j<count;j++){
    let f=t=>-4.05+t*8.1/count+(t===0||t===count?0:.24*sin(14.31*t+31.9*a));
    let c=tone(0xe6cda8,.967+.064*cos(5.8*a+1.2*j)),r=f(j)+.008,d=f(j+1)-.008;
    face(roadPoint(a+.009,0,r),roadPoint(a+.009,0,d),roadPoint(b-.009,0,d),roadPoint(b-.009,0,r),c,4)
   }
 }
 slab(-295,-16.99,roadZ,50,8.1,ivory,1);slab(-873,-96.19,roadZ,6,30,ivory,1);
 box(-273.3,-17,-15,6.6,6,280,ivory,3);
 for(let z of gateZ)for(let k=0;k<15;k++){
   let x=-303.6+1.8*k;
   for(let [a,b] of [[x,x+.48],[x+.48,x+1.8]])box((a+b)/2,-17,z,b-a,steps((a+b)/2)+17,z<0?65:18,white,4)
 }
 let pts=[];
 for(let j=0;j<6;j++){
   let ring=[];for(let i=0;i<100;i++){
     let a=i*TAU/100,r=1+.13*j+range(0,.081);
     ring.push([-300+1210*r*cos(a),-110+j*32+30*sin(7*a+j*.26)+15*sin(13*a)+range(-6,6),-60+1460*r*sin(a)])
   }pts.push(ring)
 }
 for(let j=0;j<5;j++)for(let i=0;i<100;i++){
   let a=pts[j],b=pts[j+1],k=(i+1)%100;
   face(a[i],a[k],b[k],b[i],pick([0xb79468,0xcaac7b,0xb8986d,0xc5a067,0xa7a16c]),8)
 }
 slab(-300,-136,0,3250,3500,0xc69a62,8)
}
function tower(x,z,s,h,y,c=stone){
 box(x,y-16,z,s,h+16,s,c,3,true);
 box(x,y+h*.63,z,s+.5,.7,s+.5,ivory,3);
 box(x,y+h-1,z,s+.9,1.1,s+.9,c,4);
 for(let i=-2;i<=2;i++)for(let d of [-1,1]){
  box(x+i*s*.202,y+h,z+d*s*.46,s*.116,s*.16,s*.115,ivory,3);
  if(abs(i)<2)box(x+d*s*.46,y+h,z+i*s*.202,s*.115,s*.16,s*.116,ivory,3);
  if(abs(i)<2){
   box(x+i*s*.235,y+h*.74,z+d*(s*.5+.02),s*.056,s*.16,.1,umber);
   box(x+d*(s*.5+.02),y+h*.74,z+i*s*.235,.1,s*.16,s*.056,umber)
  }
 }
 mapped.push([x,z,s,s,'tower'])
}
function wall(x,z,w,d,h,y){
 box(x,y-36,z,w,h+36,d,stone,3,true);
 box(x,y+h-.45,z,w+.35,.54,d+.35,ivory,4);
 mapped.push([x,z,w,d,'wall'])
}
function mount(){
 function sections(a,b,breaks,fn){let t=a;for(let [k,w]of breaks){fn(t,k-w);t=k+w}fn(t,b)}
 sections(-155,125,[[-59,6.42],[11,8.52]],(a,b)=>wall(-269,(a+b)*.5,2,b-a,5,0));
 for(let [z,n,r] of [[-59,2,6.42],[11,3,8.52]]){
  // Above the Huldah gates the wall runs on in the same ashlar up to its coping, over a plain proud lintel.
  box(-269,-3.8,z,2,8.8,2*r+.5,stone,3,true);
  box(-269,5-.45,z,2.35,.54,2*r+.85,ivory,4);
  box(-269,-3.8,z,2.3,.95,2*r+.9,ivory,3,true);
  for(let i=1;i<n;i++)box(-269,-11,z-r+2*r*i/n,3,7.4,.84,stone,3,true);
  box(-240.5,-2.61,z,59,2.58,2*r,ivory,3,true);
  for(let s of [-1,1]){
   box(-227.2,-11.3,z+s*r,85.6,11.29,.5,stone,3,true);
   box(-197.7,0,z+s*r,26.6,1.1,.47,ivory,3,true)
  }
  box(-258,-11.35,z,24,.35,2*r,stone,1);
  for(let k=0;k<55;k++)box(-245.44+k*1.12,-11.6,z,1.12,.8+k*.2,2*r,ivory,4);
  for(let i=0;i<7;i++){
    let x=-265+8*i,y=tunnel(x);
    col(x,y,z,-2.58-y,.52);
    box(x,-3,z,.66,.43,r*2,ivory,3)
  }
 }
 sections(-270,214,[[-259.5,7.5],[-55,7]],(a,b)=>wall((a+b)*.5,-154,b-a,2,5,0));
 for(let x of [-259.5,-55])box(x,6,-154,16,3,3,ivory,3,true);
 for(let i=0;i<117;i++)wall(-268+i*4,eastEdge(-268+i*4)-.87,4.04,1.85,1.76,0);
 for(let j=0;j<105;j++){
   let z=-153.5+3*j;
   if(abs(z-97)<7)continue;
   wall(northEdge(z)-.95,z,2,3.01,4.53,0)
 }
 box(northEdge(97)-1,6,97,3.8,3.4,16,ivory,3,true);
 for(let i=0;i<4;i++)row(-266+i*8.25,0,-15,268,false,i===1||i===2?15:10.8,6.7,.73);
 box(-253.63,11.6,-15,27.8,.85,272,0xbd784e,10);
 box(-253.63,12.38,-15,9.54,3.69,271,ivory,3);
 box(-253.63,16,-15,11,.85,273,0xb26848,10);
 for(let z of [-144,-138])row(-24,0,z,418,true,8,6.45,.54);
 box(-24,8.71,-145.4,422,1,15.9,0xbf8256,10);
 for(let i=0;i<7;i++){
  let x=-210+62*i,z=eastEdge(x)-12;
  row(x,0,z,62,true,8.8,6.2,.57);
  box(x,9.87,z+7,62,1,15.2,0xbf8256,10)
 }
 row(182,0,27,236,false,8,6.6,.55);
 box(190,9.1,27,17.8,1,238,0xbf8256,10);
 box(197,-15,-120,55,34,55,stone,3,true);mapped.push([197,-120,55,55,'keep']);
 for(let x of [171,222])for(let z of [-145,-95])tower(x,z,12,x===171&&z===-95?32:24,0);
 for(let [x,z,w,d] of [[0,-7.7,59.4,82.28],[0,63.14,59.4,59.4],[0,-22,30.8,44],[-5.5,16.72,14,14],[-254,-15,27,272]])mapped.push([x,z,w,d,d===44?'keep':d===14?'altar':'court']);
 box(-55,-1.14,-227.5,14.8,1.14,145,ivory,3);
 for(let s of [-1,1])box(-55+s*7.06,0,-227.5,.68,1.21,145,ivory,3,true);
 for(let k=0;k<9;k++){
  let z=-163-16*k;
  arch(-55,z,13.48,7,-1.12);
  box(-55,-17,z-8,13.6,15.9,2,stone,3,true)
 }
 box(-259.5,-1,-168.5,15,1,27,ivory,3);
 arch(-259.5,-164.5,14.8,7.5,-.95);box(-259.5,-17,-178,15,16,8,stone,3,true);
 for(let i=0;i<80;i++){
  let x=-306.75+.5*i,y=-17+(i+1)*.2125;
  box(x,-17,-178,.5,y+17,8,ivory,3);
  for(let s of [-1,1])box(x,y,-178+3.8*s,.5,1,.44,stone,4,true)
 }
 box(-252.28,0,-168.5,.56,1,27,stone,4,true);box(-266.72,0,-164.5,.56,1,19,stone,4,true);box(-259.5,0,-181.73,15,1,.54,stone,4,true);
 mapped.push([-55,-227.5,14.8,145,'court'],[-287,-178,40,8,'court'],[-259.5,-168.5,15,27,'court'])
}
function tree(x,z,H=8,type=0){
 cityTree(x,z,H,type);
 // New trees have private seeds. Preserve the established city layout.
 for(let i=0,count=type===0?45:type===1?0:21;i<count;i++)rand()
}
function pot(x,y,z,r,c){craftedPot(x,y,z,r,c)}
function house(x,z,w,d,h){
 let y=height(x,z),a=pick([0xd2ac81,0xe9cca4,0xf1ddb8,0xedd5b0,0xe2c69b]),s=pick([-1,1]);
 let k=y+h;
 box(x,y-4,z,w,h+4,d,a,2,true);mapped.push([x,z,w,d,'house']);
 box(x,k,z,w+.44,.34,d+.39,ivory,4);
 if(rand()<.55)box(x+w*.1,k+.34,z,d*.53,range(1.25,3.45),d*.63,a,2);
 detail=2;
 for(let i of [-1,1]){
  let v=z+i*(d*.5+.04);
  box(x,y-.7,v,1.48,3.18,.17,wood,5);
  {const hh=sin(x*12.9898+v*78.233)*43758.5453;if(hh-Math.floor(hh)<.36)(window.__doorways||(window.__doorways=[])).push([x,y,v+i*.11,1,0,0,i,1.46,2.4])} // an open door: the 3D view shows its room
  box(x,y+2.41,v,2,.39,.34,stone,4);
  for(let j of [-1,1]){
   box(x+j*w*.31,y+2.21,v,.86,1.48,.14,0x433128,(floor(abs(x+z+j*4))%3===0?16:5));
   box(x+j*w*.31,y+2.13,v,1.18,.14,.4,ivory);
   box(x+i*w*.5,y+h*.63,z+j*d*.23,.13,.92,.55,umber,(floor(abs(x+z+j))%4===1?16:0))
  }
 }
 if(rand()<.4){
  let c=pick([wine,blue,ochre,0x606f52]);
  face([x-2.3,y+2.75,z+s*d*.5],[x-2.3,y+2.23,z+s*(d*.5+2.2)],[x+2.3,y+2.23,z+s*(d*.5+2.2)],[x+2.3,y+2.75,z+s*d*.5],c,6,1,[0,1,0]);
  pot(x-1.55,y,z+s*(d*.5+.42),.43)
 }
 detail=0;finishHouse(x,z,w,d,h)
}
function stall(x,z,s,c){
 let y=height(x,z);
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*2.94,y-1,z+j*1.6,.12,j===s?3.714:4.306,.12,wood,5);
 for(let i=0;i<9;i++){
  let l=x-3.33+i*.74,k=(i%3===0?ivory:c);
  function p(x,a){return [x,y+3.38-a*.74,z+s*(a*4-2)]}
  face(p(l,0),p(l,1),p(l+.74,1),p(l+.74,0),k,6,1,[0,1,0]);
  box(l+.37,y+2.32,z+s*2,.74,.34,.05,k,6)
 }
 box(x,y-.61,z,5.91,1.45,1.6,wood,5,true);
 detail=2;
 for(let j=-2;j<=2;j++){
  let a=x+j*1.12;
  if(rand()>.39)pot(a,y+.85,z,range(.26,.54),pick([0xd08655,0xb25734,0xe6a360]));
  else{
   box(a,y+.84,z,1.08,.19,1.16,ochre,5);
   for(let i=0;i<24;i++)rand();
   marketBasket(a,y+1.03,z)
  }
 }
 detail=0;marketWares(x,y,z,s,c)
}
function city(){for(const _ of citySteps()){}}
function* citySteps(){
 terrain();mount();yield [51,'עמק הקדרון'];
 if(iosLiteWorld){landscape();ridgeHorizon();}else valley();yield [55,'בוני החומות'];
 for(let x of [-939,327]){
  let a=x<0?-322:-985,b=x<0?125:160;
  for(let z=a;z<b;z+=14)wall(x,(z+min(z+14,b))*.5,3,min(z+14,b)-z,6,height(x,z))
 }
 for(let x=-939;x<327;x+=17){
   let a=min(x+17,327),u=(x+a)/2;
   if(u>=214)wall(u,158.45,a-x,2.8,6,height(u,158));
   let z=u< -540?-320:-983;
   wall(u,z,a-x,3,6,height(u,z));
 }
 for(let x=-939;x< -270;x+=8)if(abs(x+339)>8)wall(x+4,123.6,8,2.8,6,cityHeight(x+4,123));
 for(let z=-984;z< -320;z+=8){
  let a=wallLine(z),b=wallLine(z+8),u=(a+b)/2;
  wall(u,z+4,3+abs(a-b),8.1,6,height(u,z+4));
  if(z%104===0)tower(u,z+4,9,9.5,height(u,z+4),stone)
 }
 for(let s of [-1,1])tower(-335+s*8.25,123,9,12,cityHeight(-335+s*8.25,123));
 box(-335,cityHeight(-335,123)+5.9,123,10,2.6,4,stone,3,true);
 function block(x,z,w,d,h){
   if(rand()<.14){house(x,z,w,d,h);return}
   let y=height(x,z),k=pick([ivory,0xe7cea6,0xd8b993,0xcbb08a]);
   box(x,y-4,z,w,h+4,d,k,2,true);
   if(sin(z*15+x*3)>.01){
    box(x+.14*w,y+h,z+.2*d,.55*w,2.35,.39*d,k,2);
    box(x+.14*w,y+h+2.35,z+.2*d,.55*w+.21,.29,.39*d+.23,ivory,4)
   }mapped.push([x,z,w,d,'house']);
   detail=2;
   box(x,y+h,z,w+.28,.36,d+.28,white,4);
   for(let s of [-1,1]){
    box(x,y-1.4,z+s*(d*.5+.04),1.28,3.81,.12,wood,5);
    for(let j of [-1,1])box(x+s*(w*.5+.02),y+2.26,z+j*.254*d,.09,1.18,.82,umber,rand()>.6?16:5)
   }
   detail=0
 }
 for(let x=-919;x<310;x+=32)for(let z=x< -520?-296:-959;z<147;z+=32){
   if(iosLiteWorld&&(x<-280||x>220||z<-440))continue;
   if(x< -538&&z< -298||z< -320&&x<wallLine(z)+15||z> -196&&x>=-303&&x<=246||z> -199&&x>=-361&&x<=-297)continue;
   if(x< -830&&z>=-225&&z< -100||x< -270&&abs(z-roadZ)<25)continue;
   if(abs(x+55)<22||abs(z+472)<18||x< -280&&abs(x+335)<21||x> -386&&x<40&&z< -817||abs(x+259)<24&&z> -196)continue;
   if(x< -270&&x> -310&&z> -222||z>=106&&x< -270||z>=135&&x>=-270)continue;
   if(abs(z+303)<17&&x>=-162&&x<=-56||x>246&&z>=-31||abs(x+143)<38&&abs(z+249)<44||abs(x+691)<27&&abs(z+184)<22||x>249&&abs(z+298)<36||abs(x+80)<17&&z< -304&&z> -405||abs(x+30)<12&&z< -304&&z> -405){northSkipLot();continue}
   let U=x+2.57*sin(.046*z+.02*x),V=z+2.61*cos(.051*x-.01*z);
   if(z< -214&&x> -464&&x< -72&&abs(z+280)<12)continue;
   if(rand()<.046){tree(x,z,9,rand()<.5?0:2);continue}
   if(rand()<.7){
    for(let s of [-1,1])block(U+s*7.31,V+range(-1.5,1.5),range(10.9,13.85),range(19.2,26.4),range(4.3,10.6))
   }else block(U,V,range(19,27.6),range(17,27.7),range(5.6,12))
 }
 yield [61,'בתי העיר והשוק'];
 if(!iosLiteWorld)for(let i=0;i<54;i++){
   let x=-853+i*9.89+.42*sin(i*1.31);
   if(abs(x+335)<6.8)continue;
   for(let s of [-1,1]){
     if(s<0&&abs(x+691)<8.2||s>0&&abs(x+675)<5.9)continue;
     if(i%7!==0&&i%13!==3)house(x,pilgrimZ(x)+s*12.76,range(8.4,9.43),9,range(4.21,8.84));
     if(i%5!==0&&rand()<.7)stall(x,pilgrimZ(x)+s*6.58,-s,pick([wine,blue,ochre,0x82704a,0x65735a,0x944526]));
     else if(i%5)tree(x,pilgrimZ(x)+s*6.4,7,i%3?0:1)
   }
 }
 for(let i=0;i<27;i++){
   let z=-782+i*17;if(abs(z+472)<23)continue;
   for(let s of [-1,1])if(z< -393||z> -308)house(-55+s*13.4,z,13.4,range(12,16.1),range(6,12))
 }
 if(!iosLiteWorld){siloam();district();}
 for(let x of [-931,-875])for(let z of [roadZ-38,roadZ+38])tree(x,z,10);
 row(-932,-96.2,roadZ,70,false,5.4,5,.42);
 if(!iosLiteWorld)for(let x of [-284,-94]){
  box(x,19,-926,109,18,64,ivory,3,true);rim(x,37,-926,109,64);
  row(x,20,-890,106,true,11,5.6,.65,1);
  mapped.push([x,-926,109,64,'keep']);
  for(let u=-46;u<=46;u+=11)box(x+u,26,-893.9,2,4.2,.42,wood,5)
 }
 for(let x of [-348,-188,-26])for(let z of [-901,-868,-844])tree(x,z,11,1);
 for(let i=0;i<3;i++)tower(-11,-949+i*42,18,24+3*i,20);
 for(let x of [-270,-98])for(let z of [-861,-841]){
  box(x,20,z,72,.57,9,white,4,true);water(x,20.61,z,71,8);
  for(let s of [-1,1])tree(x+s*39,z,8,2)
 }
 yield [65,'הגנים והבוסתנים'];
 if(!iosLiteWorld){wayside();gateFittings();wildGarden();vineRows();valleyLife();rockGarden();}
 yield [69,'סמטאות בעלי המלאכה'];
 northDistrict();artisanLane();precinct();
 yield [73,'דרך הכרמים'];if(!iosLiteWorld)eastFarms();
 for(let j=0;j<11;j++)stall(-234+j*14,-159,1,[wine,ochre,blue,ochre,wine][j%5])
}
function water(x,y,z,w,d){
 for(let i=0;i<ceil(w);i++)for(let j=0;j<ceil(d);j++){
   function pt(u,v){return [x-w*.5+w*u/ceil(w),y,z-d*.5+d*v/ceil(d)]}
   face(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),0x438087,7)
 }
}
function valid(x,z,y,margin=.31,tall=1.78){
 if(window.__outskirts&&__outskirts.hit(x,z,y,margin,tall))return false; // the walls round the city, tombs, garden walls (land/outskirts.js)
 if(margin!==.14&&window.__way&&__way.thing(x,z,y,margin))return false; // jars, stalls, trees, people who stand (shared/way.js); the camera asks with .14
 if(window.__avenue&&__avenue.on){const q=__avenue.valid(x,z,y,margin);if(q!==undefined)return q}
 if(x< -937||x>325||z>1550||z< -980){const h=window.__regions?window.__regions.heightAt(x,z):null;if(h==null||h<window.__seaAt(x,z)-.8&&!((window.__siteFloor&&window.__siteFloor(x,z)||-1e9)>window.__seaAt(x,z)-.8))return false}
  if(x< -937||x>325||z>1550||z< -980)return !(window.__siteHit&&window.__siteHit(x,z,margin));
 if(x< -270&&z>=125&&z<129&&abs(x+335)>6.3)return false;
 if(x>=-270&&x<194&&z>eastEdge(x)-1.3&&z<161)return false;
 if(window.__siteHit&&window.__siteHit(x,z,margin))return false;
 let a=collisionGrid.get(floor(x/8)*200+floor(z/8));
 if(a)for(let s of a)if(layerActive(s[6])&&x>s[0]-margin&&x<s[2]+margin&&z>s[1]-margin&&z<s[3]+margin&&y+.08<s[5]&&y+tall>s[4])return false;
 return true
}
// Vaulted spans across the Tyropoeon valley and the south-west corner stair
function arch(x,z,width,r,top){
 let base=top-r-.25;
 for(let i=0;i<16;i++){
  function pt(s,k,t){let a=PI*k/16;return [x+s*width/2,t?top:base+r*sin(a),z+r*cos(a)]}
  for(let s of [-1,1]){
   face(pt(s,i,false),pt(s,i+1,false),pt(s,i+1,true),pt(s,i,true),i%2?ivory:stone,3,1,[s,0,0])
  }
  face(pt(1,i,false),pt(-1,i,false),pt(-1,i+1,false),pt(1,i+1,false),stone,2,.75)
 }
}
function valley(){
 landscape();ridgeHorizon();
 for(let k=0;k<750;k++){
   let x=range(-905,320),z=range(180,918);
   if(abs(x-roadEast(z))<13||abs(z-333)<12||abs(x)<20&&z>600||x> -182&&x< -70&&z>352&&z<406)continue;
   if(k%4===0||z>=420&&z<752&&k%3===0)olive(x,z,range(3.4,6.4));
   else {
    detail=4;let r=range(.51,2.6);
    pillar(x,height(x,z)-r*.68,z,r,1.22*r,r*.59,pick([0xb6a17e,stone,0xcab292]),2,6,.77);
    if(r>1.15)solid(x,z,r*1.38,r*1.14);detail=0
   }
 }
 for(let i=0;i<6;i++)for(let j=0;j<15;j++){
   let z=516+i*11,x=83+j*6,y=countryside(x,z);
   box(x,y-.92,z,6,1.67,.66,stone,2,true);if(i%2===0&&j%2)olive(x,z+4,4.3)
 }
 for(let [x,z]of [[188,478],[-295,536],[-512,683],[123,857],[-225,799]]){
   house(x,z,12,9,5);house(x+14,z+7,10,9,4);
   for(let s of [-1,1])tree(x+s*13,z-8,9,1);
   for(let j=0;j<7;j++)olive(x-22+j*6,z-15+rand()*3,4)
 }
 for(let [x,z,kind]of [[-95,374,1],[-126,381,0],[-160,365,2]]){
   let y=height(x,z);
   box(x,y-3,z,9,7,8,stone,3,true);
   for(let j=0;j<4;j++)col(x-3+j*2,y+3.95,z-3.83,3.5,.31);
   box(x,y+4,z,8,3.5,6.6,ivory,2,true);rim(x,y+7.5,z,9,8);
   if(kind===2)pillar(x,y+8.3,z,5.58,5.9,.07,stone,3,4,1,PI/4);
   if(kind===1){
    pillar(x,y+8.3,z,3.75,3.2,3.58,ivory,3,14);
    pillar(x,y+11.5,z,3.92,.67,3.89,stone,3,14);
    pillar(x,y+12.17,z,3.67,3.3,1.25,ivory,3,14);
    pillar(x,y+15.47,z,1.25,2.63,.34,ivory,3,14)
   }
   mapped.push([x,z,9,8,'keep'])
 }
}
// Local wind stirs sprays of narrow, silver-backed leaves. The junctions and
// shape of the old wood vary per tree. Preserve the surrounding layout seed.
function olive(x,z,h){heritageOlive(x,z,h)}

;
