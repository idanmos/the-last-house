// neighbours.js
'use strict';
const locals={
 clothier:['יוסף','סוחר האריגים',-60.95,-349.15,PI/2,6,0x417e86,22,-58.01,-349.15,'סוחרים שלחו אליי צמר מהרי יהודה. נסה לזהות את פסי הצבע באריגים בצל, לפני שהשמש מסנוורת אותך.'],
 potter:['חנניה','הקדר',-508.45,-159,PI/2,17,0x784638,21,-506.85,-160.36,'רואה את הקווים הדקים בדופן? היד שלי נשארת כמעט במקום והכד מסתובב. לפני השרפה צריך לתת לו להתייבש.'],
 baker:['יואל','האופה',-505.25,-159,-PI/2,9,0xc78a53,21,-506.64,-160.22,'הכיכרות הראשונות כבר על המדף. את הבצק הדק אני מצמיד לדופן החמה של התנור, ומקלף אותו כשהוא מתנפח.'],
 weaver:['שלומציון','האורגת',-505.8,-155.7,0,13,0x425579,21,-506.85,-157.22,'המשקולות למטה מותחות את חוטי השתי. ביניהם אני מעבירה את חוט הערב, שורה אחר שורה.'],
 keeper:['מתתיה','שומר המים',271.5,71.56,0,26,0x337479,19,272.18,69.65,'ממני והלאה לכיוון צפון נמצאת בריכת האגירה. מצדה האחר של הסוללה יורדות המדרגות הארוכות אל המים.'],
 host:['מרים','בעלת החצר',246.8,116.35,.46,25,0x743c53,20,248,114.6,'את הטיח שעל האגנים אנחנו בודקים לפני הגשם הראשון. די בסדק אחד וכל המים נבלעים באדמה.'],
 guide:['אלעזר','מגדל הזיתים',1.9,742.35,-1.25,21,0x76723d,14,.12,743.3,'מכאן רואים את הדרך כולה. את הזיתים נוריד אל בית הבד בסלים לפני שיתרככו.']
};
const townsfolk={};
function marketOpen(){return hour>=6&&hour<18&&!sabbathNow()}
function settle(){
 for(let [role,[name,job,x,z,face,appearance,color]] of Object.entries(locals)){
  let n=addWalker(x,z,'merchant',null,face);
  if(!n)continue;
  Object.assign(n,{role,visitor:Object.hasOwn(visitors,role),name,job,face,appearance,color,s:.959+.041*sin(appearance),wait:1e7});
  townsfolk[role]=n
 }
 for(let [x,z,X,Z]of [[225,38,266,38],[258,39,313,39],[244,47,244,54],[233,98,269,98],[272,57,272,82],[237,116,257,116],[241,104,268,104],[318.3,52,318.3,84]]){
   if(sight(x,z,height(x,z),X,Z))addWalker(x,z,'local',[[X,Z],[x,z]],atan2(X-x,z-Z))
 }
}
// who is out of doors now; mind.js lets them walk out of a door and back in, in place of appearing in the street
function duty(n){return __mind.duty(n,onDuty(n))}
function onDuty(n){
 if(n.combat==='gone')return false;
 if(n.combat==='boat')return true; // the men at the oars
 if(n.changer)return changersOut(n.changer);
 if(n.room)return true; // at home, whatever the hour
 if(n.visitor||n.kind==='soldier')return true;
 if((window.__raining||0)>.45&&n.kind!=='soldier'&&!n.role&&n.gather!=='tamid'&&n.gather!=='torah'&&n.id%3)return false; // in hard rain most go indoors and under the colonnades
 if(n.gather)return gatherOn(n.gather);
 if(n.festival&&!feast)return false;
 if(n.villager&&(solar?.alt??5)<-6)return false; // after dark the village is indoors
 if(n.group==='farmer'&&(sabbathNow()||(solar?.alt??5)<-2))return false; // no work in the field on the Sabbath or after dark
 if(n.talk||n.role==="clothier"||n.western&&n.id%2===0)return true;
 if(n.role)return marketOpen();
 if(n.kind==='pilgrim'&&n.home[0]> -410&&n.home[0]< -351&&abs(n.home[1]+164)<9&&n.id%3===1)return true;
 if(n.kind==='merchant')return hour>=(6+(n.id%4)*.23)&&hour<17.84+(n.id%3)*.25&&!sabbathNow();
 if(n.kind==='traveler'&&sabbathNow()&&!n.nabatean)return false;
 if(n.kind==='traveler'&&hour>=5.65&&hour<18.5)return true;
 if((solar?.alt??5)<-6)return n.kind==='priest'?n.id%3===1:n.id%6===2;
 if(calWeekday()===5&&hour*60>times.set-150&&hour*60<times.set)return true; // erev Shabbat: everyone is out buying bread and wine
 return !(n.kind==='local'&&hour>12&&hour<14&&n.id%5===0)
}
function tradeMotion(t,cam){
 if(!marketOpen()||hypot(cam.x+506.85,cam.z+159)>22)return;
 let x=-509.826,z=-160.13,h=height(x,z)+.786;
 let a=t*3.66+.57*sin(t*3.3);
 for(let i=0;i<3;i++){
  let b=a+TAU*i/3,u=x+.475*cos(b),v=z+.475*sin(b);
  beam([u,h,v],[u,h+.018,v],.024,0xe6bf80,5,6)
 }
 x=-503.828;z=-160.09;h=height(x,z);
 for(let i=0;i<6;i++){
   let s=(t*.91+i*.317)%1,u=x+.18*sin(i*17+s*2),v=z+.12*cos(i*17+s*2),Y=h+.529+s*.51;
   beam([u,Y,v],[u+.012,Y+.038,v],.011*(1-s),0xffbd63,15,3)
 }
}
// Fictional encounters. An individual's provenance comes from the conversation,
// never from a face preset. Positions off the walking line leave room for crowds.
const visitors={
 alexandria:['יהודית','עולת רגל מאלכסנדריה',-857.36,-154.74,-PI/2,16,0x375f70,16,-859,-154.61],
 herald:['נתן','תושב ירושלים',-693,-166.33,PI,24,0x917544,5,-693,-164.5],
 brother:['אלכסנדר','אחיה של יהודית',-313.75,-56,PI/2,20,0x944b34,4,-312,-56],
 rome:['לוקיוס','סופר רומי',-57.02,-331,PI/2,14,0xe3c9a7,22,-55,-331],
 caravaner:['מלכו','סוחר נבטי מפטרה',-53.14,-315,-PI/2,27,0x6e463a,22,-55,-315],
 cyrene:['תמר','עולת רגל מקירנה',-56.86,-269,PI/2,22,0x565478,23,-55,-269]
};
Object.assign(locals,visitors);

;
