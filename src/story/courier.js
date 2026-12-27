// courier.js
'use strict';
// A self-contained, optional street encounter. A friendly apprentice has
// hidden a gift. The street stays open, including other traders and crowds.
let courier=null,threadWon=false;
try{threadWon=localStorage.getItem('house.blue')==='1'}catch{}
function threadPage(){
 const {add,go}=sheetPage('החוט הכחול');
 if(courier){
  go('חזרה למעקב',()=>panel.close());
  go('הפסקת המעקב',()=>{endThread();adventureBook()},'secondary');
  return
 }
 add('span',threadWon?'הושלם · אפשר לנסות שוב':'משימת מעקב · רחוב האורגים','muted');
 add('p','שולייתו של יוסף נושא מתנה לאחותו. הוא מתערב שאיש לא יצליח לעקוב אחריו עד למקום המפגש. חפשו כתונת זהובה ופקעת צמר כחולה ביד.');
 add('p','לכו אחריו במרחק של כ־8 עד 15 מטרים. כשהוא מביט לאחור, שמרו מרחק או עמדו ליד אחד העוברים והשבים כדי להיטמע בקהל. הישארו ברגל.','muted');
 go('לרחוב האורגים ולהתחלת המעקב',startThread);
 go('חזרה ליומן',adventureBook,'secondary')
}
function startThread(){
 endChat();westStart();chooseTime(560);sealTarget='';tracking=false;
 courier={x:-55.35,z:-346.5,t:time,wait:0,look:0,stage:0,turn:PI,phase:0,gait:0,notice:0,lost:0,done:false,walking:false,begin:p.pedometer};
 distance=3.64;pitch=-.04;
 toast('חפשו את פקעת הצמר הכחולה')
}
function endThread(){courier=null;$('goal').hidden=true}
function threadFinish(ok){
 endThread();
 if(ok){threadWon=true;try{localStorage.setItem('house.blue','1')}catch{}chime(true)}
 const {add,go}=sheetPage(ok?'המתנה הגיעה':'השוליה והפקעת');
 if(ok){
  add('div','◆  חוט ארוג בכחול','clue');
  add('p','״עקבת אחריי עד הגשר!״ השוליה מחייך וקושר חוט כחול לתיק שלכם. לידו אחותו פותחת את האריג שהכין לה.');
  go('להמשיך אל הגשר',()=>panel.close())
 }else{
  add('p','הפעם השוליה ניצח בהתערבות. נסו להישאר כעשרה מטרים מאחוריו. כשהוא עוצר ומסתובב, התרחקו עוד מעט או עמדו ליד עובר אורח.');
  go('לנסות שוב',startThread)
 }
 go('חזרה לשיטוט',freeRoam,'secondary')
}
function runThread(){
 const n=courier;if(!n)return;
 if(p.riding){endThread();toast('המעקב הסתיים עם העלייה לסוס');return}
 const dt=clamp(time-n.t,0,.33);n.t=time;
 if(n.done)return;
 if(!n.walking){if(p.pedometer-n.begin<.15)return;n.walking=true}
 const route=[-337,-321,-308,-298];
 if(n.wait>0){
   n.wait=max(0,n.wait-dt);n.look=n.wait>.51?1:0;
   n.gait=max(0,n.gait-5*dt);
   if(!n.wait)n.stage++
 }else{
   const s=min(route[n.stage]-n.z,dt*(1.36+.085*cos(time)));
   n.z+=s;n.x=-55.35+.85*sin((n.z+346.5)*.21);n.phase+=s*TAU/1.43;n.gait=min(1,n.gait+5*dt);
   if(n.z>=route[n.stage]){
     if(n.stage===3){n.done=true;n.look=1;n.turn=0;n.gait=0;chime();return}
     n.wait=2.72;n.look=1;note(330,277,.3,.027)
   }
 }
 n.turn+=clamp(deltaTurn(n.turn,n.look?0:PI),-dt*4.6,dt*4.6);
 const d=hypot(p.x-n.x,p.z-n.z);
 n.cover=p.pace<.86&&crowd.some(a=>activeWalker(a)&&hypot(p.x-a.x,p.z-a.z)<2.75&&abs(a.y-p.y)<1.4);
 const front=cos(deltaTurn(n.turn,atan2(p.x-n.x,n.z-p.z)))>.43;
 const close=d<3.85||(d<9.5&&front&&n.look&&!n.cover);
 n.notice=clamp(n.notice+dt*(close?.54:-.37),0,1);
 n.lost=d>20?n.lost+dt:0;
 if(n.notice>=1||n.lost>4.8)threadFinish(false)
}
function threadHUD(){
 const n=courier,d=hypot(p.x-n.x,p.z-n.z);
 let label=n.done?'גשו אל השוליה':!n.walking?'התחילו ללכת':n.lost?'המרחק גדל':n.notice>.01?'חשיפה '+round(n.notice*100)+'%':n.cover?'נטמעתם בקהל':n.look?'השוליה מסתובב':'החוט הכחול';
 $('goalLabel').textContent=label+' · '+ceil(d)+' מ׳';
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(n.x-p.x,p.z-n.z))+'rad)';
 $('goal').hidden=!!speaking;
 if(n.done&&!speaking&&d<3.1){$('speak').textContent='מפגש עם השוליה';$('speak').hidden=false}
}
function drawThread(t){
 let n=courier;if(!n)return;
 const a={x:n.x,y:height(n.x,n.z),z:n.z,angle:n.turn,phase:n.phase,gait:n.gait,s:.98,color:0xbb823d,appearance:8,courier:true,close:true,wave:n.done?.76:0};
 const b=n.done&&{x:-53.31,y:height(-53.31,-297.52),z:-297.52,angle:-PI*.43,phase:0,gait:0,s:.96,color:0x69917e,appearance:7,close:true};
 if(window.__THREE_ACTIVE__){if(b)visibleCrowd.unshift(b);visibleCrowd.unshift(a);return} // real 3D rigs, not the old low-poly figure
 person(a.x,a.y,a.z,a.angle,a.phase,a.gait,a.s,a.color,false,t,8,a);
 if(b)person(b.x,b.y,b.z,b.angle,0,0,b.s,b.color,false,t,7,b)
}

;
