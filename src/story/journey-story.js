// journeyStory.js
'use strict';
const questSave='last-house.caravan.10';
let savedBag,canRemember=true;
try{savedBag=localStorage.getItem(questSave)}catch{canRemember=false}
let trip=new Caravan(savedBag),tracking=trip.step>0&&trip.step<7;
const tasks=[
 ['potter','פגשו את חנניה הקדר בסמטת בעלי המלאכה. הוא זקוק למישהו שייקח כד אל חצר האגנים.','אל הקדר'],
 ['baker','קנו כיכר מיואל בדוכן שמול הקדר, או עזרו לו תמורת לחם.','אל האופה'],
 ['weaver','בסוף הסמטה מחכה שלומציון. בקשו ממנה רצועה לקשירת הכד.','אל האורגת'],
 ['keeper','לכו אל פיר המים באמצע הסכר בין בריכות בית חסדא. מתתיה יעזור לכם לשאוב מים.','אל פיר המים'],
 ['host','הביאו את המים והלחם למרים בחצר האגנים. מהסכר פנו דרומה בסוף הסטיו והקיפו את החומה.','אל מרים'],
 ['ford','רכבו מגדה לגדה בערוץ הקדרון בדרך להר הזיתים. תוכלו לצאת מהשער ברכיבה מודרכת ולכוון את הסוס בכל רגע.','לרכיבה בנחל'],
 ['guide','מסרו את האיגרת לאלעזר ליד התצפית בהר הזיתים. אם אתם עדיין רוכבים, המשיכו במעלה השביל.','אל התצפית'],
 ['end','אלעזר קיבל את האיגרת. חותם הזית נשאר בתרמילכם, מזכרת מהמסע מירושלים אל ההר.','חזרה אל הרחוב']
];
const speeches={
 potter:'הכד הזה נועד למרים. תוכל לקחת אותו אליה? הנה שני איסרים עבור כיכר אצל יואל, מולי. אחר כך תצטרך רצועה כדי להוריד את הכד למים.',
 baker:'כיכר אחת בשביל מרים? היא יצאה מהתנור ממש עכשיו. אפשר לשלם, ואפשר לעזור לי להכין את הכיכר הבאה.',
 weaver:'אם תגיד לי מה מותח את חוטי השתי בנול שמאחוריי, אתן לך רצועה בשביל הכד.',
 keeper:'הגעתם בזמן. העבירו את הרצועה דרך הידיות וקשרו אותה לחבל. כעת נוכל להוריד את הכד אל הפיר.',
 host:'חנניה שלח אותך? הנח כאן את הכד ואת הכיכר. אחי אלעזר במטע שעל ההר. יש לי איגרת בשבילו, תוכל להעביר לו אותה?',
 guide:'זה כתב ידה של אחותי! היא מזמינה את המשפחה כולה לארוחה בירושלים. קח את חותם הזית שלי בשכר טרחתך.'
};
function saveBag(){
 try{localStorage.setItem(questSave,JSON.stringify(trip.state));canRemember=true}catch{canRemember=false}
}
function tradeName(){return tasks[trip.step][0]}
function setActor(role){
 const n=townsfolk[role];if(!n)return false;
 if(!marketOpen())chooseTime(556);
 const [,,,,,,,i,x,z]=locals[role];
 visit(i);if(!first)changeView(true);
 Object.assign(p,{x,z,y:height(x,z),pace:0,heading:atan2(n.x-x,z-n.z)});
 yaw=p.heading;pitch=clamp(atan2(n.y+1.4*n.s-p.y-1.62,hypot(n.x-x,n.z-z)),-.48,.22);
 n.angle=atan2(x-n.x,n.z-z);n.look=0;
 updatePlace();conversationalist=n;interact();return true
}
function startObjective(){
 endThread();
 sealTarget="";cancelRelay();stopScan();
 const role=tradeName();
 if(role==='end'){streetStart();return}
 tracking=true;endChat();stopTour();
 if(role==='ford'){
  if(!marketOpen())chooseTime(582);
  rideFromGate(true);if(p.riding){running=true;$('run').classList.add('on')}
 }else setActor(role)
}
function packText(){
 return Caravan.goods.filter(g=>trip.count(g)>0).map(g=>Caravan.names[g]+(trip.count(g)>1?' × '+trip.count(g):'')).join(' · ')||'התרמיל ריק'
}
function writeQuest(){
 const s=trip.state,n=s.stage;
 $('panelTitle').textContent='איגרת להר הזיתים';
 const view=$('quests');view.replaceChildren();
 const item=(tag,txt,cls)=>{let el=document.createElement(tag);el.textContent=txt;el.className=cls||'';view.append(el);return el};
 item('span',n===7?'המסע הושלם':'משימה '+(n+1)+' מתוך 7','muted');
 const list=item('div','','steps');
 for(let k=0;k<7;k++)list.appendChild(document.createElement('i')).className=k<n?'done':k===n?'active':'';
 item('h2',trip.title);item('p',tasks[n][1]);
 const option=(title,fn,cls='primary')=>{let b=item('button',title,cls);b.onclick=fn;return b};
 option('לכל המשימות',adventureBook,'secondary');
 option(tasks[n][2]+(n<7&&!marketOpen()?' · בבוקר':''),startObjective);
 if(n<7)option(tracking?'הסתרת היעד מהמסך':'סימון היעד בעולם',()=>{sealTarget="";tracking=!tracking;stopTour();panel.close();updateObjective()},'secondary');
 item('h3','התרמיל שלי');item('div',s.coins+' איסרים','wallet');item('p',packText());
 item('p','שעות המסחר במשחק הן 06:00 עד 18:00. המחירים והדמויות נועדו לסיפור. '+(canRemember?'ההתקדמות נשמרת בדפדפן הזה.':'אין אפשרות לשמור כשהאחסון חסום.'),'muted');
 if(n>0)option('התחלה מחדש',()=>{
   view.replaceChildren();item('p','לאפס את המשימות, התרמיל והמטבעות? המקומות שגילית יישמרו.');
   option('איפוס המסע',()=>{trip=new Caravan();saveBag();tracking=false;writeQuest()});
   option('ביטול',writeQuest,'secondary')
 },'resetTask')
}
function stories(){
 if(speaking)endChat();
 openPanel('quests');adventureBook()
}
function roleTalk(n,msg='',quiz=''){
 let role=n.role,focus=role===tradeName(),g=Caravan.offers[role],area=$('responses');
 if(speaking!==n)return;
 n.talk=180;area.replaceChildren();$('speaker').textContent=n.name+' · '+n.job;
 $('words').textContent=msg||(focus?speeches[role]:locals[role][10]);
 $('purse').textContent=trip.state.coins+' איסרים · '+packText();
 function opt(label,fn,cls=''){
  const b=document.createElement('button');b.textContent=label;b.className=cls;
  b.onclick=()=>{if(speaking!==n)return;n.talk=180;fn()};area.appendChild(b)
 }
 function committed(text,old){
   saveBag();note(620,622,.2,.036);if(old!==trip.step){
     tracking=trip.step<7;note(933,930,.42,.043,.105);stopTour()
   }
   roleTalk(n,text);updateObjective()
 }
 function action(a,text){
  const old=trip.step;
  if(trip.move(a,role))committed(text,old)
 }
 function sale(sign){
  let old=trip.step;
  if(!trip.trade(role,sign))return roleTalk(n,'אין די מטבעות או מקום בתרמיל. אפשר לעזור לי בעבודה או למכור לי סחורה פנויה.');
  committed(sign>0?'קיבלת '+Caravan.names[g]+'. דרך צלחה!':'תודה, אוסיף את זה למדף.',old)
 }
 if(quiz){
  if(quiz==='bake'){
   opt('על הדופן החמה',()=>action('bake','יפה, דופן התנור אופה את הלחם במהירות. הנה הכיכר למרים.'));
   opt('בתוך הגחלים',()=>roleTalk(n,'כך הבצק ייחרך. הבט בתנור וחשוב היכן כדאי להצמיד את הכיכר.','bake'))
  }else{
   opt('משקולות החרס',()=>action('weave','בדיוק. המשקולות מושכות את החוטים מטה. הנה רצועה חזקה בשביל הכד.'));
   opt('מקל הערב',()=>roleTalk(n,'המקל מעביר את חוט הערב מצד לצד. חפש את מה שתלוי בתחתית הנול.','loom'))
  }
  return
 }
 if(role==='clothier')opt(seal.won?'מרוץ השליחים':'חותם האורגים',seal.won?relayPage:openMystery,'taskAction');
 if(focus){
  if(role==='potter')opt('אקח את הכד',()=>action('accept','תודה. שמור היטב על שתי הידיות. הזדקקנו לשלושה ניסיונות עד שהן יצאו שלמות.'),'taskAction');
  if(role==='baker'){
    opt('קניית לחם · 2 איסרים',()=>sale(1),'taskAction');
    opt('עזרה באפייה',()=>roleTalk(n,'על איזה חלק של התנור תצמיד את הבצק?','bake'))
  }
  if(role==='weaver')opt('אנסה לענות',()=>roleTalk(n,speeches[role],'loom'),'taskAction');
  if(role==='keeper')opt('לשאוב מים',()=>action('draw','הכד מלא. השאר את הרצועה קשורה לחבל. מרים מחכה בחצר שממזרח לבריכה הדרומית.'),'taskAction');
  if(role==='host')opt('למסור את המים והלחם',()=>action('give','קח ארבעה איסרים ואת האיגרת החתומה. צא ברכיבה מן השער המזרחי וחצה את הקדרון.'),'taskAction');
  if(role==='guide')opt('מסירת האיגרת',()=>action('finish','תודה לך! הנה שישה איסרים וחותם זית. הישאר כאן עוד רגע. בשקיעה האור צובע את ירושלים בזהב.'),'taskAction')
 }else if(tracking&&trip.step<7)opt(tasks[trip.step][2],startObjective,'taskAction');
 if(g){
  if(!(role==='baker'&&focus))opt('קנייה · '+Caravan.names[g]+' ב־'+Caravan.prices[g],()=>sale(1));
  if(trip.count(g)>trip.keep(g))opt('מכירה · '+(Caravan.prices[g]-1)+' מטבעות',()=>sale(-1))
 }
 if(role==='guide'&&trip.step===7)opt('לראות את השקיעה',()=>{endChat();chooseTime(times.set-28);visit(14);changeView(true)});
 opt('על המלאכה',()=>roleTalk(n,(window.cityEcon&&cityEcon.reason(role))||locals[role][10]));
 opt(trip.step===7?'המסע הושלם':'המשימות שלי',stories)
}
function updateObjective(){
 if(sealHud())return;
 if(revoltHud())return;
 const n=trip.step,r=tradeName();
 if(!tracking||speaking||tour||n===7){$('goal').hidden=true;return}
 const a=r==='ford'?[roadEast(333),333]:locals[r].slice(2,4);
 const d=hypot(p.x-a[0],p.z-a[1]);
 let label=(!marketOpen()?'סגור · ': '')+tasks[n][2]+' · '+ceil(d)+' מ׳';
 if($('goalLabel').textContent!==label)$('goalLabel').textContent=label;
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(a[0]-p.x,p.z-a[1]))+'rad)';
 $('goal').hidden=false
}
let crossedFrom=0,sawChannel=false;
function fordCheck(){
 if(trip.step!==5||!p.riding||p.x< -385||p.x>268){
  crossedFrom=0;sawChannel=false;return
 }
 if(p.pace<.2)return;
 if(inChannel(p.x,p.z)){sawChannel=!!crossedFrom;return}
 const side=Math.sign(p.z-333);
 const complete=sawChannel&&side===-crossedFrom;
 sawChannel=false;crossedFrom=side;
 if(complete&&trip.move('cross','ford')){
   saveBag();note(526,701,.32,.05);toast('חצית את הקדרון · האיגרת בדרך להר')
 }
}
function storyMarker(ctx,x,z,s){
 if(tour)return;
 if(sealTarget&&hints){
   let [X,Z]=sealPlaces[sealTarget];
   ctx.save();ctx.translate(x+Z*s,z-X*s);ctx.rotate(PI/4);ctx.fillStyle='#ffcf6b';ctx.strokeStyle='#3f2515';ctx.lineWidth=2;ctx.fillRect(-6,-6,12,12);ctx.strokeRect(-6,-6,12,12);ctx.restore();return
 }
 if(!tracking||trip.step===7)return;
 const r=tradeName(),[X,Z]=r==='ford'?[roadEast(333),333]:locals[r].slice(2,4);
 ctx.save();ctx.translate(x+Z*s,z-X*s);ctx.rotate(PI/4);ctx.fillStyle='#ffcc64';ctx.strokeStyle='#5a300f';ctx.lineWidth=2;
 const h=s===1?16:8;ctx.fillRect(-h,-h,h*2,h*2);ctx.strokeRect(-h,-h,h*2,h*2);ctx.restore()
}
$('goal').onclick=$('questMenu').onclick=$('adventure').onclick=stories;

;
