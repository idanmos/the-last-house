// passages.js
'use strict';
// All waypoints refer to traversable ground. Only selecting a departure
// or an explicitly saved checkpoint places the player at a new start.
const parcelKey='house.journey.parcel.1';
let parcelState=0,paceChoice=false,rememberParcel=true;
try{
 const n=Number(localStorage.getItem(parcelKey));
 if(Number.isInteger(n)&&n>=0&&n<=4)parcelState=n
}catch{rememberParcel=false}
const roadMeetings=['alexandria','herald','brother'];
const roadStops=[1,routes[0].nodes.findIndex(q=>q[0]===-693),routes[0].nodes.findIndex(q=>q[0]===-312&&q[1]===-56)];
const westVoices={...routes[3],nodes:[
 [-55,-331,'לוקיוס הסופר',1.09],[-55,-315,'מלכו מפטרה',1.09],routes[3].nodes[0],
 [-55,-269,'תמר מקירנה',1.1],...routes[3].nodes.slice(1)
]};
const westernStops={0:'rome',1:'caravaner',3:'cyrene'};
const streetStories={
 rome:['לקראת החג העתקתי רשימות סחורה ביוונית. היום ביקשו ממני שלושה סוחרים לבדוק שוב את סכומי המס. כל אחד שמע שמועה אחרת.','מה אומרים על הנציב?','יש מי שחושש מפלורוס ויש מי שמבקש רק לעבור את החג בשקט. אני כותב במסמך מה ששילמו לי, את השמועות אני משאיר ברחוב.'],
 caravaner:['מפטרה הבאתי שקיקי בשמים. בדרך אני מחשב כמה מקום יישאר על הבהמות בחזרה. כאן מציעים לי בדי צמר.','איך אתם מבינים זה את זה?','בבית ואצל הקונים לא תמיד מדברים באותה לשון. כשמגיעים אל המחיר אני מניח את המטבעות על השולחן ומונה אותם לפניו.'],
 cyrene:['אצלנו בקירנה קראנו יחד על ירושלים. כעת אנחנו כאן, וכל המשפחה נעצרת בכל כמה צעדים לראות מה מסתתר בין הגגות.','איפה תלונו הלילה?','בן דודי הקדים אותנו לחפש מקום לאורחים ליד בית הכנסת. הוא אמר שאוכל לשאול ביוונית איך מגיעים לשם.'],
 alexandria:['שמי יהודית. הגענו מאלכסנדריה דרך הים. אחי אמר שנישאר יחד, אבל מאז שעצרנו ליד המידות שבשוק כבר איבדתי אותו פעמיים.','מה ראית בשוק?','אדם אחד ביקש מידה של שמן, והמוכר הראה לו את השקע באבן. טוב שיש מידה שמוכרת לכולם.'],
 herald:['כשיש המון ברחוב, מה שאבד לאחד נמצא אצל אחר. עמוד כאן רגע ותשמע כמה אנשים מחפשים זה את זה.','איך מחזירים אבדה?','המוצא מודיע מה מצא. מי שאיבד צריך למסור סימן שהמוצא השאיר בסוד.'],
 brother:['מהמדרגות האלה אנחנו עולים אל ההר. חיכיתי כאן לאחותי כדי שנעלה יחד.','מאין הגעתם?','מאלכסנדריה. אמי ביקשה שנזכור כל מדרגה כדי שנוכל לספר לה בבית.']
};
function recordParcel(step){
 if(step<=parcelState)return;
 parcelState=step;
 try{localStorage.setItem(parcelKey,String(step))}catch{rememberParcel=false}
 chime(step>=3)
}
function finishProcession(){
 if(parcelState===3){
  recordParcel(4);toast('האבדה בדרך · סיכת השושנה על התיק שלך')
 }
}
function passageMenu(){
 const {add,go}=sheetPage('מסעות');
 if(tour&&!tour.race){
   go('המשך מהנקודה הנוכחית',()=>{panel.close();running=paceChoice;$('run').classList.toggle('on',running);guideFoot(true)});
   go('סיום המסע והמשך בטיול חופשי',freeRoam,'secondary')
 }
 const row=add('div','','menurow travelPace');
 function pace(label,quick){
  const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-pressed',String(quick===paceChoice));
  b.onclick=()=>{paceChoice=quick;passageMenu()};row.append(b)
 }
 pace('הליכה',false);pace('ריצה',true);
 function option(title,summary,route,fn){
  const b=go(title,fn,'questCard roadCard'),info=document.createElement('small');
  if(route){
    let [,x,z]=sites[route.start],metres=0;
    for(let [u,v] of route.nodes){metres+=hypot(u-x,v-z);x=u;z=v}
    summary+=' · כ־'+round(metres)+' מ׳'
  }
  info.textContent=summary;b.append(info)
 }
 add('p','בוחרים מסע והדמות יוצאת לדרך. אפשר לגרור את המבט, לעצור בדרך או לקחת שליטה בתנועה. במקלדת לחצו R להמשך.','muted');
 add('h3','סיפורים בדרך');
 if(parcelState<4){
   const task=['פגישה עם יהודית בשוק','המשך מהשוק אל המכריז','המשך מהמכריז אל שערי חולדה','המשך משערי חולדה אל העזרה'][parcelState];
   option('האבדה בדרך',task+' · '+parcelState+' מתוך 4',null,()=>takePassage(0,true))
 }else add('div','האבדה בדרך הושלמה · סיכת השושנה על התיק','clue');
 option('קולות ברחוב האורגים','שלושה מפגשים בדרך לגשר ולמקדש',westVoices,()=>takePassage(3,true));
 add('h3','מסלולים רצופים');
 for(let [i,name,label] of [[0,'עלייה לרגל','מהבריכות בדרום דרך שערי חולדה למקדש'],[3,'דרך הגשר הגדול','מרחוב האורגים לעזרת ישראל'],[1,'בית בעיר העליונה','החצר, בור המים וחדר הפסיפס'],[2,'בריכות בית חסדא','על הסכר ולחצר האגנים'],[4,'הדרך למזרקה','במורד הגיא אל חצר ההסבה'],[5,'מעל גגות האורגים','מדרגות האבן ותצפית אל ההיכל']]){
  option(name,label,routes[i],()=>takePassage(i))
 }
 add('h3','מהאוויר');
 option('מעוף הנשר','מתרוממים מהמקום שבו עומדים, דואים מעל הארץ ונוחתים היכן שרוצים',null,()=>window.__flight?.toggle());
 add('h3','על גב הסוס');
 option('רכיבה להר הזיתים','דרך הקדרון והמטעים · כ־990 מ׳',null,()=>rideFromGate(true));
 option('דרך הכרמים','מהר הזיתים דרך השומרה ומדרגות האבן עד לבאר',null,()=>startEastRide(true));
 option('מהבאר לירושלים','רכיבה ארוכה דרך המטעים, הר הזיתים ומעבר הקדרון',null,()=>startEastRide(true,true));
 option('מול חומות ירושלים','רכיבה חזרה מהר הזיתים לשער המזרחי',null,()=>{visit(14);changeView(false);toggleRide();if(p.riding)trailSwitch(-1)});
 add('p','בכתובת תאודוטוס מירושלים מתוארת ביוונית גם לינה לאורחים. סיפור הסל שואב השראה ממסורת מאוחרת על הכרזת אבדות. המיקום של נתן והמפגש עם סוחר מפטרה הם חלק מהעלילה. מקורות לכל תחנה מופיעים בלחיצה על שם המקום.','muted');
 add('p','המסעות מתחילים בנקודת היציאה המסומנת. הסיפורים מתרחשים בבוקר מדומיין של חג ב־66 לספירה. השיחות והדמויות בדיוניות.'+(rememberParcel?'':' השמירה זמינה במפגש הנוכחי בלבד.'),'muted');
 go('משימות ותרמיל',stories,'secondary')
}
function takePassage(i,story=false){
 if(story){chooseTime(532);feast=true;$('festival').checked=true}
 tracking=false;beginTour(i);
 if(!autoLook||first)setLens('follow',false,false);
 running=paceChoice;$('run').classList.toggle('on',running);
 tour.story=story?(i===3?'west':'lost'):'';
 if(tour.story==='west')tour.route=westVoices;
 if(tour.story==='lost'&&parcelState>0&&parcelState<4){
  const at=roadStops[parcelState-1],[x,z]=tour.route.nodes[at],[X,Z]=tour.route.nodes[at+1];
  Object.assign(p,{x,z,y:height(x,z),heading:atan2(X-x,z-Z)});
  yaw=p.heading;tour.at=at+1;updatePlace()
 }
 guideFoot(true);updateTour();toast('המסע התחיל · תנועה ידנית תשהה את ההליכה')
}
function meetPilgrim(at){
 if(tour.waiting)return true;
 let west=tour.story==='west',role=west?westernStops[at]:roadMeetings[roadStops.indexOf(at)];
 if(!role)return false;
 if(!west&&role!==roadMeetings[parcelState])return false;
 const n=townsfolk[role];
 if(!n||hypot(p.x-n.x,p.z-n.z)>3.14)return false;
 tour.waiting=role;guideFoot(false);p.pace=0;clearInput();
 conversationalist=n;interact();
 $('nextTurn').textContent='שיחה עם '+n.name;
 return true
}
function nextConversation(){
 const n=speaking;
 if(!tour?.waiting||tour.waiting!==n?.role)return;
 endChat();changeView(false);tour.waiting=null;tour.at++;tour.lastHUD=-1;
 guideFoot(true);updateTour()
}
function visitorTalk(n){
 const key=n.role,area=$('responses'),arr=streetStories[key];
 const stop=tour?.waiting===key;
 function line(text){
   area.replaceChildren();n.talk=180;
   $('speaker').textContent=n.name+' · '+n.job;$('words').textContent=text;
   $('purse').textContent=stop?(tour.story==='west'?'קולות ברחוב האורגים':'האבדה בדרך'):'ירושלים · 66 לספירה'
 }
 function choice(label,fn,yes=false){
   const el=document.createElement('button');el.textContent=label;
   if(yes)el.className='taskAction';
   el.onclick=()=>{if(speaking===n)fn()};area.append(el)
 }
 function onwards(){
   if(stop)choice('להמשך המסע',nextConversation,true);
   else choice('להתראות',endChat,true)
 }
 function accept(step,text){
   recordParcel(step);line(text);onwards()
 }
 if(stop&&tour.story==='lost'&&key===roadMeetings[parcelState]){
   if(key==='alexandria'){
    line('אחי אלכסנדר איבד סל בשוק. בידית קשרנו שני חוטים אדומים. אם מישהו יכריז שמצא סל, תוכל לשאול בשבילו? הוא מחכה ליד שערי חולדה.');
    choice('אעלה אל המכריז',()=>accept(1,'תודה. אל תשכח את שני החוטים האדומים. המכריז עומד בהמשך הרחוב המדורג.'),true)
   }else if(key==='herald'){
    line('נמצא סל סמוך לשולחן המידות. איזה סימן השאיר בעליו על הידית?');
    for(const [label,ok] of [['חרוז זכוכית כחול',false],['שני חוטים אדומים',true],['רצועת עור קלועה',false]]){
      choice(label,()=>{if(ok)accept(2,'זה הסל. מסור אותו לאלכסנדר. בין התאנים מצאתי גם סיכת שושנה קטנה.');else $('words').textContent='הסימן הזה אינו כאן. יהודית קשרה בידית זוג חוטים. איזה צבע הזכירה?'})
    }
   }else{
    line('יהודית שלחה אותך? קלעתי את הסל הזה לאמי. חיפשתי אותו כל הדרך מהשוק.');
    choice('להחזיר לאלכסנדר את הסל',()=>accept(3,'זה הסל שלנו! קח את סיכת השושנה. מכאן נעלה אל העזרה דרך המעבר המקורה.'),true)
   }
   choice('אחזור אחר כך',()=>{endChat();stopTour()});return
 }
 line(arr[0]);choice(arr[1],()=>{line(arr[2]);onwards()});onwards()
}
$('autoFoot').onclick=()=>guideFoot(!tour?.auto);
$('travelMenu').onclick=passageMenu;

;
