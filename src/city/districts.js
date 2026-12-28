// districts.js
'use strict';
// +X north, +Z east. The choice of section placement below is illustrative.
// Area L12117 has c. 5m stepped in 27m but does not give surveyed world coordinates.
let weather='spring',feast=false,observer=false;

// Calendar of 66 CE. One game date drives the season in the landscape, the
// pilgrim festivals, the Sabbath and who holds each fortress (Josephus, War 2).
// 1 Nisan 66 = 17 March 66 (Julian), the first crescent after the mean
// conjunction of 15 March. Months alternate 30 and 29 days.
const calMonths=['ניסן','אייר','סיון','תמוז','אב','אלול','תשרי','מרחשוון','כסלו','טבת','שבט','אדר'];
const calDays=['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'];
const calSave='house.date.66',calNisan1=1745239.5;
let cal={m:1,d:16};
try{const v=JSON.parse(localStorage.getItem(calSave)||'null');if(v&&v.m>=0&&v.m<12&&v.d>=1&&v.d<=30)cal=v}catch{}
const calLen=m=>m%2?29:30,calIndex=(m,d)=>m*30+d;
function calJD(c=cal){let j=calNisan1;for(let i=0;i<c.m;i++)j+=calLen(i);return j+min(c.d,calLen(c.m))-1}
function calWeekday(c=cal){return floor(calJD(c)+1.5)%7}
function calSunDay(){const g=new Date((calJD()-2440587.5)*864e5);return Date.UTC(new Date().getUTCFullYear(),g.getUTCMonth(),g.getUTCDate())}
function calSeason(m){return m>=7&&m<=10?'rain':m===11||m<=1?'spring':'summer'}
function calFeastName(c=cal){const {m,d}=c;
 if(m===0&&d>=8&&d<=21)return d<14?'עולי רגל לפסח':d===14?'ערב פסח':'חג הפסח';
 if(m===2&&d>=1&&d<=7)return d<6?'עולי רגל לשבועות':'חג השבועות';
 if(m===6&&d>=10&&d<=22)return d<15?'עולי רגל לסוכות':'חג הסוכות';
 return ''}
function gem(n){if(n===15)return 'ט״ו';if(n===16)return 'ט״ז';const s=['','י','כ','ל'][floor(n/10)]+['','א','ב','ג','ד','ה','ו','ז','ח','ט'][n%10];return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳'}
function sabbathNow(){const w=calWeekday(),m=hour*60;return w===6&&m<times.set||w===5&&m>=times.set}
function calShort(){return gem(min(cal.d,calLen(cal.m)))+' ב'+calMonths[cal.m]}
function calLabel(){const w=calWeekday(),f=calFeastName();return (w===6?'שבת':'יום '+calDays[w])+', '+calShort()+' '+(window.__year||66)+(sabbathNow()&&w===5?' · ערב שבת':'')+(f?' · '+f:'')}

// Who holds what, by date. Masada fell to the sicarii before the sacrifice for
// the emperor stopped (2.408); the Antonia fell on 15 Av (2.430); the palace
// towers surrendered on 6 Elul (2.440); Cypros and Machaerus followed (2.484-486).
// Cestius camped at Gibeon in Sukkot and on Mount Scopus until 8 Marheshvan (2.515-555).
const siteControl={
 masada:[[0,'roman','חיל מצב רומי'],[calIndex(3,20),'judean','המורדים (הסיקריים)']],
 cypros:[[0,'roman','חיל מצב רומי'],[calIndex(5,10),'judean','המורדים']],
 machaerus:[[0,'roman','חיל מצב רומי'],[calIndex(5,12),'judean','המורדים']],
 antonia:[[0,'roman','חיל מצב רומי'],[calIndex(4,15),'judean','המורדים']],
 towers:[[0,'roman','חיל מצב רומי ואנשי אגריפס'],[calIndex(5,6),'judean','המורדים']]
};
const campDates={gabao_camp:[calIndex(6,18),calIndex(7,8)],scopus:[calIndex(6,26),calIndex(7,8)]};
function siteHolder(id){const t=siteControl[id];if(!t)return null;const i=calIndex(cal.m,cal.d);let r=t[0];for(const e of t)if(i>=e[0])r=e;return {people:r[1],people_he:r[2]}}
window.__siteHolder=siteHolder;
window.__siteActive=s=>{const c=campDates[s.id];if(!c)return true;const i=calIndex(cal.m,cal.d);return i>=c[0]&&i<=c[1]};
function setDate(m,d){
 cal={m:clamp(m|0,0,11),d:clamp(d|0,1,30)};try{localStorage.setItem(calSave,JSON.stringify(cal))}catch{}
 chooseSeason(calSeason(cal.m));feast=!!calFeastName();const fe=$('festival');if(fe)fe.checked=feast;
 times=almanac(calSunDay());skyStamp=-1;prev='';
 const cm=$('calMonth'),cd=$('calDay');if(cm)cm.value=cal.m;if(cd){cd.max=calLen(cal.m);cd.value=min(cal.d,calLen(cal.m))}
 const cl=$('calLabel');if(cl)cl.textContent=calLabel();
 garrison()
}
// Garrisons: auxiliaries at the posts that Rome holds on the current date.
const garrisonPosts=[{id:'antonia',x:136,z:-78,n:6,r:18},{id:'towers',x:-120,z:-830,n:6,r:18},{id:'masada',n:6},{id:'caesarea',always:true},{id:'cypros',n:4},{id:'machaerus',n:5},{id:'gabao_camp',n:10,r:60},{id:'scopus',n:10,r:60}];
let soldierId=5000;
const landSite=id=>(window.__landSites||[]).find(s=>s.id===id);
let _landV=null;const landVillages=()=>_landV||(window.__hamlets&&window.__landSites?_landV=window.__landSites.concat(window.__hamlets):window.__landSites||[]);
function postActive(q){if(q.always)return !!window.__posts?.[q.id];if(campDates[q.id]){const s=landSite(q.id);return !!s&&window.__siteActive(s)}const h=siteHolder(q.id);return !!h&&h.people==='roman'}
function postXZ(q){if(q.x!=null)return [q.x,q.z];const s=landSite(q.id);return s?landGame(s.lat,s.lon):null}
function dropPost(q){for(let i=crowd.length-1;i>=0;i--)if(crowd[i].post===q)crowd.splice(i,1);q.done=false;q.tries=0}
function garrison(){for(const q of garrisonPosts)if(q.done&&!postActive(q))dropPost(q)}
function garrisonTick(){
 for(const q of garrisonPosts){
  const c=postXZ(q);if(!c)continue;const d=hypot(c[0]-p.x,c[1]-p.z);
  if((q.done||q.tries)&&(d>1800||q.always&&!postActive(q))){dropPost(q);continue}if(q.done)continue;
  if(d>600||!postActive(q))continue;
  const posts=window.__posts&&window.__posts[q.id];                          // a site that says where its guard stands
  if(q.x==null&&!posts&&!(window.__builtSites&&window.__builtSites.has(q.id)))continue;
  let k=0;
  if(posts){for(const at of posts){if(crowd.some(n=>n.post===q&&n.at===at))continue;let [x,z,y,f]=at;const r=y!=null&&__way.room(x,z,y,.45,3);if(r)[x,z]=r;const n=addWalker(x,z,'soldier',null,f??rand()*TAU,y);if(n){n.post=q;n.at=at;n.spot={x,z,face:f};n.id=soldierId++;n.color=0x9c5038;n.s=range(.97,1.04);n.pace=range(.85,1.05);k++}}q.tries=(q.tries||0)+1;q.done=posts.every(at=>crowd.some(n=>n.post===q&&n.at===at));continue} // the floor under some of them may still be loading
  for(let t=0;t<90&&k<q.n;t++){
   const a=rand()*TAU,r=4+rand()*(q.r||28),x=c[0]+cos(a)*r,z=c[1]+sin(a)*r;
   const n=addWalker(x,z,'soldier',null,a+PI/2);
   if(n){n.post=q;n.spot={x,z};n.id=soldierId++;n.color=0x9c5038;n.s=range(.97,1.04);n.pace=range(.85,1.05);k++}
  }
  q.done=k>0
 }
}
function calNext(){let {m,d}=cal;d++;if(d>calLen(m)){d=1;m=(m+1)%12}setDate(m,d)}
const isWetSeason=()=>weather==='rain';
function layerActive(style){
 if(!style)return true;
 return style<3?style===variant:style===3?isWetSeason():style===4?weather==='spring':style===5?weather==='summer':style===6?feast:false
}
const sectionStreet=[];
function buildGrades(){
 // Grade and material come from one list, preserving the two endpoint levels
 // of the previous game. Each landing or flight catches up to its endpoint.
 let s=0,order=0;
 const slope=.144;
 function add(len,delta,step){
   let x=-870+s,y=-96.2+s*slope;
   sectionStreet.push([x,x+len,y+(step?delta:0),step?0:delta/len]);s+=len
 }
 function flight(n,length){
   const start=s;
   for(let j=0;j<n;j++){
     const run=length/n, u=run*(.23+.025*sin(5.4*j+.71*s));
     let y=-96.2+(start+(j+.5)*run)*slope;
     sectionStreet.push([s-870,s+u-870,y,0],[s+u-870,s+run-870,y+run*slope/2,0]);s+=run
   }
 }
 function ramp(len){
   let count=ceil(len/1.825);
   for(let j=0;j<count;j++)add(len/count,len/count*slope,false)
 }
 // The model assigns these open runs to junctions and to shop thresholds.
 for(const [start,len] of [[0,7],[52,6],[104,12],[163,22],[223,8],[275,14],[353,13],[391,6],[447,17],[497,11],[540,10]]){
   let gap=start-s;
   if(gap>.01){
    let n=round(gap/(1.81+.21*sin(++order)));
    if(start===223){flight(3,5);gap-=5;n=round(gap/1.95)}
    flight(n,gap)
   }
   ramp(len)
 }
}
buildGrades();
function pathLevel(x){
 let a=0,b=sectionStreet.length;
 while(a+1<b){let m=(a+b)>>1;if(sectionStreet[m][0]<=x)a=m;else b=m}
 let [u,v,y,r]=sectionStreet[a];return y+clamp(x-u,0,v-u)*r
}
const banquetLevel=-17+80*17/110;
function banquetArea(x,z){return x>=-163&&x<=-123&&z>=-270&&z<=-226}
function banquetApron(x,z){return x>=-147&&x<=-139&&z>=-276&&z<-270}
function terrace(x,z){
 // Natural variation on the upper ridge, soft transition to the main spine.
 const upland=smooth(428,540,-z)*smooth(36,110,abs(x+55))*smooth(850,780,-z);
 return upland*(2.6*sin(x*.023+z*.008)+1.7*cos(z*.037+x*.012))
}
const wallLine=z=>-540-15*sin((z+320)*.00948)+12*sin((z+320)*.01896);
function precinct(){
 let old=seed;seed=913738;
 upperLane();lookout();sidePassage();royalDetails();quarry();
 westShops();buildTriclinium();
 for(let a=-276;a< -270;a+=.6){
  let b=min(-270,a+.6);
  let c=t=>mix(cityHeight(-143,-276),banquetLevel,(t+276)/6)+.014;
  face([-147,c(a),a],[-147,c(b),b],[-139,c(b),b],[-139,c(a),a],ivory,4)
 }
 detail=0;seed=old
}
function upperLane(){
 // Joints follow the gradient. The sides have narrow drainage channels.
 let h=z=>cityHeight(-55,z);
 for(let k=-463;k< -300;){
   let l=min(-300,k+range(1.05,2.43));
   for(let i=-5;i<5;i++){
    let a=-55+i*1.18,b=a+1.18;
    function vert(x,z,t=0){return [x,h(z)+.007+t,z]}
    let t=(i===-5||i===4)?.048:0;
    face(vert(a+.008,k+.008,t),vert(a+.008,l-.008,t),vert(b-.008,l-.008,t),vert(b-.008,k+.008,t),tone(0xe0c8a8,range(.93,1.055)),4);
    if(t){
      let d=i<0?b:a;
      face(vert(d,k,t),vert(d,l,t),vert(d,l,-.046),vert(d,k,-.046),0xb69672,4,.82);
      face(vert(d-.102,k+.02),vert(d-.102,l-.02),vert(d+.102,l-.02),vert(d+.102,k+.02),0x92806c,4,.7)
    }
   } k=l
 }
 // Northern side of the lane, recessed stone portals around the threshold.
 for(let [a,b,H,c]of [[-372,-361,7.44,0xe5c9a2],[-361,-351,5.7,0xece1c7],[-351,-343,8.25,0xd7b486],[-343,-333,6.16,0xe8cda4],[-333,-325,5.4,0xe5c59f]]){
   const z=(a+b)/2,y=h(z),d=b-a,x=-50.02+range(-.39,.83),Y=y+H;
   box(x+5.6,y-3,z,11.2,H+3,d,c,2,true);
   mapped.push([x+5.6,z,11.2,d,'house']);
   box(x+5.6,Y,z,11.58,.28,d+.14,ivory,4);
   if(H<7)box(x+7,Y+.28,z+1.2,5,2.2,d*.52,stone,3,true);
   detail=3;
   for(let s of [-1,1]){
    box(x-.14,y-.48,z+s*.92,.31,3.13,.35,stone,3);
    for(let j=0;j<3;j++)box(x-.152,y+j*.82,z+s*.92,.347,.078,.37,ivory,4);
    box(x-.16,y+3.7,z+s*2.44,.18,1.31,.93,umber,5);
    box(x-.22,y+3.55,z+s*2.44,.34,.15,1.19,white,4);
    for(let u=-2;u<=2;u++)box(x-.27,y+3.7,z+s*2.44+.18*u,.06,1.32,.043,0x855832,5)
   }
   box(x-.13,y+2.61,z,.37,.34,2.43,ivory,3);
   box(x-.13,y+2.95,z,.46,.106,2.55,white,4);
   for(let j=-3;j<=3;j++)box(x-.048,y-.19,z+j*.218,.1,2.80,.207,j%2?0x74472e:0x64351f,28);
   for(let j of [.38,1.25,2.21])box(x-.115,y+j,z,.062,.138,1.49,0x573722,5);
   for(let j of [-1,1])pillar(x-.81,y-.43,z+2.37*j,.25,.82,.31,0xc5976f,4,9);
   box(x-.33,y+.02,z,.65,.153,2.08,ivory,4);
   // A pergola, suspended shade and a line of supporting timbers.
   if(H<7){
     for(let t of [-3,3]){
      let u=x-2.02;
      pillar(u,h(z+t)-.23,z+t,.069,3.65+y-h(z+t),.054,wood,5,7);
      beam([u,y+3.35,z+t],[x,y+3.58,z+t],.066,wood,5,6);
      solid(u,z+t,.14,.14,h(z+t),y+3.35)
     }
     beam([x-2.02,y+3.34,z-3],[x-2.02,y+3.34,z+3],.061,wood,5,6);
     for(let i=0;i<24;i++){
      let pt=(j,t)=>[x-.05-t*2.03,y+3.61-t*.25-.113*sin(PI*j/24)-.13*sin(t*PI),z-3+j/4];
      for(let j=0;j<4;j++)face(pt(i,j/4),pt(i+1,j/4),pt(i+1,(j+1)/4),pt(i,(j+1)/4),i%9<2?0x864332:0xe4c8a0,6,1,[0,1,0])
     }
   }
   detail=0
 }
 // A pair of narrow walled gardens near the bridge entrance.
 for(let [x,z] of [[-44,-317],[-65,-324]]){
   let y=h(z);
   box(x,y-2.15,z,5.6,2.71,6.7,stone,2,true);
   slab(x,y+.592,z,5.24,6.4,0x815b40,8);
   tree(x,y>0?z-.6:z-1.2,7.9,1);
   for(let s of [-1,1])box(x+s*2.7,y+.5,z,.2,.25,6.76,ivory,4);
   for(let j=0;j<9;j++)pillar(x+range(-2.5,2.5),y+.55,z+range(-2.8,2.8),.22,.58,.048,0x778048,25,5)
 }
}
function sidePassage(){
 // A conjectural western branch, inspired by the 3 m wide, 24 m long excavated street.
 const X=-691,Z=pilgrimZ(X)-4.05;
 for(let i=0;i<15;i++){
   let z=Z-i*1.6,y=cityHeight(X,z);
   for(let s of [-1,1]){
     let u=X+s*1.75;
     box(u,y-1.39,z-.8,.41,2.53+.32*sin(i*.91+s),1.6,tone(stone,range(.89,1)),2,true);
     box(u,y+1.14+.32*sin(i*.91+s),z-.8,.46,.11,1.62,ivory,4);
     for(let j=0;j<2;j++){
      let x=X+.75*s,z0=z-.8*j;
      let point=(a,b)=>[a,cityHeight(a,b)+.012,b];
      face(point(x-.74,z0-.79),point(x-.74,z0-.01),point(x+.74,z0-.01),point(x+.74,z0-.79),j?ivory:stone,4,1,[0,1,0])
     }
   }
 }
 for(let s of [-1,1]){
   let x=X+5.51*s,z=Z-14;
   house(x,z,7.4,16,s===1?5.42:7.8);
   tree(X+4*s,Z-28.9,6,0)
 }
 const ap=pilgrimZ(-675)+3.31;
 for(let i=0;i<5;i++)box(-675,cityHeight(-675,ap)+.235*i-.33,ap,3.61-i*.46,.56,2.28-i*.32,ivory,3,true);
}
function royalDetails(){
 for(let z of [-861,-841])for(let x of [-270,-98])for(let side of [-1,1]){
  let u=x+side*37;
  for(let i=-3;i<=3;i++){
    let a=u+side*.7*sin(i),b=z+i*1.22,h=height(a,b);
    pillar(a,h-.35,b,.44,.8,.51,0xca9065,4,8);
    pillar(a,h+.45,b,.55,1+cos(i)*.25,.28,0x658040,25,7)
  }
 }
 // Arched shadowed stair supports beneath the southern landings.
 for(let x of [-299,-294,-289,-284,-279]){
  let h=steps(x),z=-92.11;
  box(x,-17.3,z,4.96,h+17.28,.93,stone,3,true);
  if(h< -14)continue;
  for(let i=0;i<15;i++){
    let a=PI*i/15,b=a+PI/15;
    let pt=(t,r,d)=>[x+r*cos(t),h-1.86+r*sin(t),z-d];
    face(pt(a,1.32,.48),pt(b,1.32,.48),pt(b,1.58,.48),pt(a,1.58,.48),ivory,3);
    face(pt(a,1.32,.475),pt(b,1.32,.475),[x,h-1.86,z-.475],null,0x48372b,4)
  }
  box(x,-17.15,z-.475,2.64,h+15.3,.018,0x48372b,4)
 }
}
function quarry(){
 // North-west rock faces, partly cut bedrock and unused masonry.
 for(let j=0;j<6;j++){
   let x=274+j*6;
   for(let i=0;i<5;i++){
     let z=-311+i*6,y=height(x,z);
     let h=max(.3,2.45-j*.49+.36*cos(i));
     if(i===2&&j>1)continue;
     box(x,y-.48,z,5.94,h+.48,5.92,tone(0xddbd94,range(.84,1.04)),3,true);
     for(let k=-1;k<=1;k++)box(x+1.87*k,y+h,z+.05,1.84,.3+rand()*.45,4.84,0xe4caa2,4)
   }
 }
}
// The roof is open to walkers. Heights include each individual stair.
const roofY=15.02;
function roofLevel(x,z){
 if(x>=-86&&x<=-73&&z>=-377&&z<=-344)return roofY;
 if(z>=-377&&z<=-373&&x< -59&&x> -73)return cityHeight(x,-375)+(roofY-cityHeight(x,-375))*ceil((-59-x)*2)/28;
 return null
}
function lookout(){
 const y=cityHeight(-59,-375);
 for(let j=0;j<28;j++){
  let h=mix(y,roofY,(j+1)/28),x=-59.25-j*.5;
  box(x,y-1,-375,.5,h-y+1,4,ivory,3);
  for(let z of [-376.94,-373.06]){box(x,y-1,z,.51,h-y+1.71,.31,stone,2,true);box(x,h+.71,z,.51,.12,.36,ivory,4)}
 }
 box(-79.5,-1,-360.5,13,roofY+1,33,stone,2);
 slab(-79.5,roofY+.007,-360.5,13,33,0xe3c396,4);
 mapped.push([-79.5,-360.5,13,33,'house']);
 for(let [x,z,w,d]of [[-79.5,-344,13,.32],[-79.5,-377,13,.32],[-86,-360.5,.32,33],[-73,-358.5,.32,29]]){
  box(x,roofY,z,w,.82,d,0xe5cba1,2,true);
  box(x,roofY+.82,z,w+.06,.09,d+.06,white,4);
  solid(x,z,w,d,-100,roofY+.9)
 }
 for(let x of [-82,-76])for(let z of [-365,-361,-357]){
   slab(x,roofY+.017,z,4.6,3.4,(x+z)%3?0x994732:0x966536,6);
   for(let s of [-1,1])for(let u of [1.41,1.59])slab(x,roofY+.021,z+s*u,4.6,.065,0xf4d39e,4)
 }
 for(let x of [-76,-83]){
  pillar(x,roofY,-349,.25,2.58,.2,ivory,4,12);solid(x,-349,.5,.5,roofY,roofY+2.6)
 }
 for(let i=0;i<20;i++){
   let p=(j,k)=>[-83+j*.35,roofY+2.59-.4*sin(PI*j/20)-.2*k,-349-3*k];
   face(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%4===0?blue:ivory,6)
 }
 beam([-83,roofY+2.41,-352],[-83,roofY+1.19,-349],.052,wood,5);
 beam([-76,roofY+2.41,-352],[-76,roofY+1.19,-349],.052,wood,5)
}
function splashCourt(t,cam){
 if(hypot(cam.x+134,cam.z+248)>23)return;
 const h=banquetLevel+.549;
 for(let j=0;j<6;j++){
  let x=-133.81,z=-248+(j-2.5)*1.84;
  for(let i=0;i<12;i++){
    let f=(t*2.55+i*.393+j*.777)%1,a=i*3.481+j*.55,u=x+f*.185*sin(a),v=z+f*.185*cos(a),b=h+.5*f*(1-f);
    beam([u,b,v],[u-.004,b+.02,v+.005],.0083,0xb4e1d8,7,3)
  }
 }
}

;
