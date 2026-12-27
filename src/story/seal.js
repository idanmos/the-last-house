// seal.js
'use strict';
// A small persistent world mystery. Each location can be discovered on its own.
const sealKey='house.seal.1';
const decodeSeal=raw=>{
 let s;try{s=JSON.parse(raw)}catch{}
 let bits=(Number(s?.bits)||0)&3;
 return {bits,won:bits===3&&s?.won===true,started:!!bits||!!s?.started,best:typeof s?.best==='number'&&s.best>0?s.best:0}
};
let seal=decodeSeal(null),sealStored=true;
try{seal=decodeSeal(localStorage.getItem(sealKey))}catch{sealStored=false}
sealWon=seal.won;
let lookingFromRoof=false,alignedSince=null,savedLook=null,relay=null,sealTarget='',hints=true;
const sealPlaces={roof:[-79,-346,'גג האורגים'],water:[-139,-248,'המזרקה'],shop:[-58.01,-349.15,'יוסף סוחר האריגים']};
function saveSeal(){
 sealWon=seal.won;
 try{localStorage.setItem(sealKey,JSON.stringify(seal));sealStored=true}catch{sealStored=false}
}
function chime(finish=false){
 (finish?[293.66,440,587.33,659.25,880]:[329.63,440,659.25]).forEach((f,i)=>note(f,f,.55,.036,.106*i))
}
function bySeal(which){
 const [x,z]=sealPlaces[which];return !p.riding&&hypot(p.x-x,p.z-z)<(which==='water'?4.55:which==='shop'?3.35:3.1)&&abs(p.y-height(x,z))<1.3
}
function availableAction(){
 if(courier||speaking||relay||p.riding||p.pace>2.3)return '';
 if(lookingFromRoof)return 'ביטול תצפית';
 if(!seal.won&&bySeal('roof')&&!(seal.bits&1))return 'לתצפית על ההיכל';
 if(!seal.won&&bySeal('water')&&!(seal.bits&2))return 'בחינת המזרקה';
 if(bySeal('shop')&&!seal.won&&(!seal.started||seal.bits===3))return seal.bits===3?'פתיחת התיבה':'הסוד של יוסף';
 return ''
}
function sealAction(){
 if(courier?.done&&!speaking&&hypot(p.x-courier.x,p.z-courier.z)<3.1){threadFinish(true);return true}
 if(!availableAction())return false;
 if(lookingFromRoof)stopScan();
 else if(bySeal('roof'))startScan();
 else if(bySeal('water'))waterRiddle();
 else if(seal.bits===3)openCoffer();
 else openMystery();
 return true
}
function startScan(){
 if(!bySeal('roof'))return;
 stopTour();clearInput();p.pace=0;lookingFromRoof=true;alignedSince=null;
 savedLook={first,pitch,distance};
 if(!first)changeView(true);pitch=.015;$('aim').hidden=false;
 toast('כוונו את העיגול להיכל והשאירו אותו במרכז')
}
function stopScan(){
 if(!lookingFromRoof)return;
 lookingFromRoof=false;$('aim').hidden=true;
 if(first!==savedLook.first)changeView(savedLook.first);
 distance=savedLook.distance;pitch=savedLook.pitch;alignedSince=null
}
function checkFocus(){
 if(!bySeal('roof')||!first||speaking){stopScan();return}
 const off=deltaTurn(yaw,atan2(-p.x,p.z+17)),vertical=pitch-atan2(23-p.y-1.62,hypot(p.x,p.z+17));
 const target=abs(off)<.069&&abs(vertical)<.091;
 if(!target)alignedSince=null;
 else if(alignedSince===null)alignedSince=time;
 let f=target?clamp((time-alignedSince)/1.22,0,1):0;
 $('aim').style.setProperty('--sweep',360*f+'deg');
 $('gaze').textContent=target?'הישארו במרכז':abs(off)>.068?(off>0?'הביטו ימינה':'הביטו שמאלה'):(vertical>0?'הביטו למטה':'הביטו למעלה');
 if(f>=1){stopScan();earnMark(1)}
}
function earnMark(bit){
 if(seal.won||seal.bits&bit||!bySeal(bit===1?'roof':'water'))return;
 seal.bits|=bit;seal.started=true;saveSeal();chime();stopTour();
 const next=seal.bits===3?'shop':bit===1?'water':'roof';
 const page=sheetPage(bit===1?'קו הגגות':'שירת המים');
 page.add('div',bit===1?'◆  גפן':'◆  שישה זרמים','clue');
 page.add('p',bit===1?'מול ההיכל, על האבן בקצה הגג, חרוט אשכול ענבים. לידו נחקקו המילים ״הפרי ראשון, המים אחריו״.':'מבעד לששת הקילוחים אתם מבחינים בסימן מוכר על שפת האגן. על שבר חרס לצדו מופיעות שש נקודות.');
 page.add('p',seal.bits===3?'שני הסימנים בידיכם. עכשיו אפשר לפענח את חותם התיבה בדוכן האריגים.':'הרמז נרשם ביומן. אפשר להמשיך אליו גם מאוחר יותר.','muted');
 page.go('המשך אל '+sealPlaces[next][2],()=>pursue(next));
 page.go('המשך שיטוט חופשי',freeRoam,'secondary')
}
// Construct directions through the two branches, using the nearest point on
// each segment. No step of this guide advances the mystery or moves the player.
const streetAxis=[-55,-356,'רחוב האורגים',2.5];
function joinTrail(dest){
 const roads={roof:[streetAxis,...routes[5].nodes],water:[streetAxis,...routes[4].nodes],shop:[streetAxis,[-55,-349.15,'מול דוכן האריגים',2.6],[-58.01,-349.15,'דוכן האריגים',2.25]]};
 let best=Infinity,branch='',at=0;
 for(let [key,nodes] of Object.entries(roads)){
  for(let i=1;i<nodes.length;i++){
   let [a,b]=nodes[i-1],[x,z]=nodes[i],u=x-a,v=z-b,t=clamp(((p.x-a)*u+(p.z-b)*v)/(u*u+v*v),0,1);
   let d=hypot(p.x-a-u*t,p.z-b-v*t);
   if(d<best){best=d;branch=key;at=i}
  }
 }
 if(best>12)return null;
 if(dest===branch)return roads[dest].slice(at);
 const exit=roads[branch].slice(0,at).reverse().map(([x,z,,r])=>[x,z,branch==='roof'&&x<-65?'אל המדרגות':branch==='water'&&z>-302?'יציאה מהחצר':'אל הרחוב',max(1.85,r)]);
 return exit.concat(roads[dest].slice(1))
}
function freeRoam(){
 stopTour();sealTarget='';tracking=false;revoltTracking=false;panel.close();updateObjective()
}
function pursue(dest){
 stopTour();endChat();tracking=false;seal.started=true;saveSeal();sealTarget=dest;panel.close();
 const nodes=joinTrail(dest);
 if(hints&&nodes&&!bySeal(dest)){tour={route:{nodes},at:0,mystery:true};updateTour()}
 if(!hints)toast('ללא סימונים · הרמזים ביומן');
 else if(!nodes)toast('היעד מסומן בכיוון האווירי במפה');
 updateObjective()
}
function sealHud(){
 if(courier){threadHUD();return true}
 let action=availableAction();
 if(action){$('speak').hidden=false;$('speak').textContent=action}
 if(relay){
  $('goal').hidden=true;return true
 }
 if(!sealTarget||tour||speaking||!hints||lookingFromRoof)return false;
 const [x,z,label]=sealPlaces[sealTarget],d=hypot(x-p.x,z-p.z);
 $('goalLabel').textContent=bySeal(sealTarget)?'הגעתם · '+label:label+' · '+ceil(d)+' מ׳';
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(x-p.x,p.z-z))+'rad)';
 $('goal').hidden=false;return true
}
function sheetPage(title){
 endChat();if(!panel.open||panel.className!=='quests')openPanel('quests');
 const view=$('quests');view.replaceChildren();panel.scrollTop=0;$('panelTitle').textContent=title;
 function add(tag,label,cls=''){
  const el=document.createElement(tag);el.className=cls;el.textContent=label;view.append(el);return el
 }
 const go=(text,fn,cls='primary')=>{const el=add('button',text,cls);el.onclick=fn;return el};
 return {view,add,go}
}
function waterRiddle(msg=''){
 if(!bySeal('water'))return;
 let page=sheetPage('הסימן שבמים');
 page.add('p',msg||'שמועה מספרת שמספר הנקודות בחותם כמספר קילוחי המים. כמה קילוחים נשפכים אל הבריכה?');
 const row=page.add('div','','menurow');
 for(let n of [4,5,6,7])row.append(page.go(String(n),()=>n===6?earnMark(2):waterRiddle('הסימנים שעל החרס אינם מתאימים. הביטו שוב, גם בקצוות האגן.'),''));
 page.go('מבט על כל המזרקה',()=>{
  panel.close();changeView(true);yaw=atan2(-133.8-p.x,p.z+248);pitch=.044;toast('סרקו את האגן מימין לשמאל')
 },'secondary')
}
function openCoffer(){
 if(!bySeal('shop')||seal.bits!==3||seal.won)return;
 const {add,go}=sheetPage('תיבת האורגים');
 add('p','שתי טבעות מסתובבות על מכסה עץ הזית. לחצו על כל אחת כדי לשנות את הסימן, ואז הטביעו את החותם.');
 let fruit=0,count=3;
 let holder=add('div','','coffer');
 const glyph=['תמר','רימון','גפן','זית'];
 const dial=(label,fn)=>{
   const b=document.createElement('button');b.setAttribute('aria-label',label);b.onclick=()=>{fn();paint();note(204,130,.084,.04)};holder.append(b);return b
 };
 let a=dial('שינוי הפרי',()=>fruit=(fruit+1)%4),b=dial('שינוי מספר הנקודות',()=>count=count%8+1);
 const err=add('div','','wallet');err.setAttribute('aria-live','polite');
 function paint(){a.textContent=glyph[fruit];b.textContent='•'.repeat(count)+'\n'+count;a.title=glyph[fruit];b.title=String(count);err.textContent='״הפרי ראשון, המים אחריו״'}
 paint();
 go('הטבעת החותם',()=>{
   if(fruit!==2||count!==6){err.textContent='הטבעות נעצרו. '+(fruit!==2?'זכרו את החריטה בגג.':'זכרו את מספר הזרמים בחצר.');note(164,98,.3,.035);return}
   if(!bySeal('shop')||seal.won)return;
   seal.won=true;saveSeal();chime(true);sealTarget='';stopTour();
   const win=sheetPage('חותם האורגים');
   win.add('div','◆   התיבה נפתחה','clue');
   win.add('p','מתחת לאריג מקופל נמצא חותם המשפחה. יוסף מצמיד לגלימתכם סיכת אשכול ומפקיד בידיכם את מסלול השליחים מן הגג אל הגשר.');
   win.go('למסלול השליחים',relayPage);win.go('בחזרה לרחוב',()=>{panel.close();if(first)changeView(false)},'secondary')
 });
 go('עיון ברמזים',openMystery,'secondary')
}
function openMystery(){
 const {go,add}=sheetPage('חותם האורגים');
 add('span',seal.won?'הושלם  ◆  סיכת אשכול':(seal.bits&1)+(seal.bits>>1)+' מתוך 2 רמזים  ·  בכל סדר','muted');
 add('p',seal.won?'חותם המשפחה שוב בידי יוסף. הסיכה מחוברת לגלימתכם בשתי הדמויות.':persona==='fighter'?'שמעון, גלה מי יכול לפתוח את התיבה שהופקדה אצלנו לפני סגירת השערים. רק בני הבית הכירו את שני הסימנים.':'חנוך, הגיעה אליי תיבה חתומה של משפחת אורגים. הם השאירו סימן בגג מול ההיכל וסימן בחצר שבה המים שרים. עזור לי לפתוח אותה.');
 if(!seal.won&&hypot(p.x+55,p.z+356)>15&&!joinTrail('roof'))go('מעבר לרחוב האורגים',()=>{chooseTime(552);westStart();openMystery()},'secondary');
 if(seal.bits&1)add('div','◆  גפן · הפרי ראשון','clue');
 else go('לגג האורגים',()=>pursue('roof'));
 if(seal.bits&2)add('div','◆  שישה זרמים · המים אחריו','clue');
 else go('אל חצר המזרקה',()=>pursue('water'));
 if(!seal.won&&seal.bits===3)go(bySeal('shop')?'פתיחת התיבה':'לחזור אל יוסף',()=>bySeal('shop')?openCoffer():pursue('shop'));
 if(!seal.won){
  add('p','המדרגות לגג נמצאות בקצה המערבי של הרחוב. לחצר פנו דרומה לפני הגשר, ואז מזרחה במורד. אפשר לגלות את הסימנים גם ללא מעקב.','muted');
  go(hints?'כיבוי רמזי הדרך':'הפעלת רמזי הדרך',()=>{hints=!hints;if(tour?.mystery)stopTour();openMystery()},'secondary')
 }else go('מרוץ השליחים',relayPage);
 go('שיטוט חופשי',freeRoam,'secondary');go('לכל המשימות',adventureBook,'secondary')
}

// The revolt of 66 CE, for Shimon the fighter. The events and places follow
// Josephus, Jewish War book 2. Shimon is Simon bar Giora (War 2.521, 4.503).
const revoltSave='house.revolt.66';
let revolt={step:0},revoltTracking=false;
try{const v=JSON.parse(localStorage.getItem(revoltSave)||'null');if(v&&Number.isInteger(v.step))revolt=v}catch{}
const revoltSteps=[
 {title:'הפסקת קרבן הקיסר',when:'קיץ 66, חודש אב',site:1,r:22,
  goal:'אל עזרת ישראל',
  brief:'אלעזר בן חנניה, סגן הכוהנים, שכנע את הכוהנים העובדים בעבודה שלא לקבל עוד קרבן מנוכרי. בכך הופסק הקרבן שהוקרב לשלום הקיסר, ומעשה זה היה ליסוד המלחמה. לכו אל עזרת ישראל, מול המזבח.',
  done:'בעזרה הצטופפו כוהנים ואנשי העיר. ראשי העם והכוהנים הגדולים ניסו לשכנע את המורדים לחזור בהם, אך אלה לא שעו להם. העיר נחלקה: אנשי השלום ישבו בעיר העליונה, והמורדים החזיקו במקדש ובעיר התחתונה.',
  cite:'מלחמת היהודים ב׳ 409–424'},
 {title:'שריפת הארכיון',when:'אב 66',site:36,r:26,
  goal:'אל בית הכוהן הגדול',
  brief:'המורדים, ועמם הסיקריים, פרצו אל העיר העליונה. הם הציתו את בית חנניה הכוהן הגדול ואת ארמונות אגריפס וברניקי, ושרפו את ארכיון העיר כדי להשמיד את שטרי החוב. לכו אל בית הכוהן הגדול ברובע ההרודיאני.',
  done:'האש אחזה בבתי העשירים. שטרי החוב עלו בעשן, ואנשי השלום נמלטו אל הארמון ואל המחילות.',
  cite:'מלחמת היהודים ב׳ 425–429'},
 {title:'כיבוש אנטוניה',when:'למחרת, ט״ו באב',site:9,r:28,
  goal:'אל מצודת אנטוניה',
  brief:'למחרת תקפו המורדים את מצודת אנטוניה שבפינת הר הבית. אחרי מצור של יומיים כבשו אותה, הרגו את חיל המצב הרומי והעלו אותה באש. לכו אל המצודה.',
  done:'אנטוניה בוערת. הדרך מן המקדש אל הארמון המלכותי פתוחה.',
  cite:'מלחמת היהודים ב׳ 430'},
 {title:'המצור על המגדלים',when:'אב–אלול 66',site:37,r:30,
  goal:'אל מגדלי פצאל והיפיקוס',
  brief:'מנחם בן יהודה הגלילי הגיע ממצדה עם נשק מבית הנשק של הורדוס, ועמד בראש המצור על ארמון הורדוס. חיילי המלך יצאו בהסכם, והרומאים נסוגו אל שלושת המגדלים: היפיקוס, פצאל ומרים. לכו אל המגדלים שבפינה הצפונית־מערבית של העיר העליונה.',
  done:'הרומאים, בפיקודו של מטיליוס, ביקשו להיכנע. יוסף בן מתתיהו מספר שהמורדים הפרו את הבטחתם וטבחו בהם, יום שחור שהביא אבל על העיר.',
  cite:'מלחמת היהודים ב׳ 431–456'},
 {title:'קסטיוס גאלוס בהר הצופים',when:'סתיו 66',lat:31.7925,lon:35.244,r:70,
  goal:'אל הר הצופים',
  brief:'קסטיוס גאלוס, נציב סוריה, עלה על ירושלים עם הלגיון השנים עשר. ליד גבעון יצאו נגדו היהודים, ובראשם הגיבורים שיוסף מונה בשמם: מונבז וקנדי, קרובי מלך חדייב, ניגר הפרואי ושילא הבבלי. שמעון בר גיורא התנפל על מאסף הצבא במעלה בית חורון ושלל בהמות משא רבות. אחר כך חנה קסטיוס על הר הצופים, מצפון לעיר. הוא תקף את החומה הצפונית של המקדש, ואז נסוג לפתע. צאו מן העיר אל הר הצופים.',
  done:'מן ההר נראה המחנה הרומי מתקפל. הצבא נסוג בדרך גבעון ובית חורון, והמורדים יוצאים בעקבותיו.',
  cite:'מלחמת היהודים ב׳ 517–545'},
 {title:'המארב במעלה בית חורון',when:'ח׳ במרחשוון',lat:31.8875,lon:35.087,from:[31.8855,35.112],r:90,
  goal:'אל בית חורון התחתונה',
  brief:'במורד בית חורון הצר הותקף הצבא הרומי מכל עבר. הרומאים נטשו את כלי המצור ואת המשא. רדו במעלה מבית חורון העליונה אל בית חורון התחתונה.',
  done:'לפי יוסף נפלו כחמשת אלפים ושלוש מאות רגלים וארבע מאות ושמונים פרשים. כלי המצור שננטשו הובאו לירושלים, והמורדים שבו אל העיר בשירה.',
  cite:'מלחמת היהודים ב׳ 546–555'},
 {title:'אספה בהר הבית',when:'סוף 66',site:2,r:30,
  goal:'אל הר הבית',
  brief:'בשובם הביא אלעזר בן שמעון את שלל הרומאים ואת כספם. המורדים התכנסו במקדש ובחרו מפקדים למלחמה: יוסף בן גוריון וחנן הכוהן הגדול לירושלים, ויוסף בן מתתיהו לגליל. חזרו אל הר הבית.',
  done:'המלחמה רק החלה. ארבע שנים אחר כך תעמוד ירושלים במצור. כאן מסתיים מסעו של שמעון בר גיורא בשנת 66. ארבע שנים אחר כך יהיה ממנהיגי ירושלים הנצורה, ובשנת 71 יובל ברומא בתהלוכת הניצחון של אספסיאנוס וטיטוס.',
  cite:'מלחמת היהודים ב׳ 562–568'}
];
function revoltTarget(st){return st.site!=null?[sites[st.site][1],sites[st.site][2]]:landGame(st.lat,st.lon)}
function saveRevolt(){try{localStorage.setItem(revoltSave,JSON.stringify(revolt))}catch{}}
function revoltGo(){
 const st=revoltSteps[revolt.step];if(!st)return;
 if(persona!=='fighter')chooseRole('fighter',false);
 {const dd=[[4,8],[4,14],[4,15],[5,1],[6,30],[7,8],[8,1]][revolt.step];if(dd)setDate(dd[0],dd[1])}
 sealTarget='';tracking=false;stopTour();revoltTracking=true;
 if(st.site!=null){visit(st.site===2?4:st.site===37?7:st.site===36?15:st.site===9?2:3);}
 else if(st.from)travelLand('בית חורון העליונה',st.from[0],st.from[1]);
 else visit(14);
 panel.close();updateObjective()
}
function revoltPage(msg){
 const {add,go}=sheetPage('מסע המרד · שנת 66');
 const n=revolt.step,st=revoltSteps[n];
 add('span','שמעון בר גיורא · לוחם יהודי','muted');
 const list=add('div','','steps');for(let k=0;k<revoltSteps.length;k++)list.appendChild(document.createElement('i')).className=k<n?'done':k===n?'active':'';
 if(msg){add('h3',msg.title);add('p',msg.done);add('div','יוסף בן מתתיהו, '+msg.cite,'clue')}
 if(!st){add('h2','המסע הושלם');add('p','האירועים והמקומות לפי יוסף בן מתתיהו. כל הדמויות הנזכרות כאן הן דמויות היסטוריות.','muted');
  go('התחלה מחדש',()=>{revolt={step:0};saveRevolt();revoltPage()},'secondary');go('בחזרה ליומן',adventureBook,'secondary');return}
 add('span','פרק '+(n+1)+' מתוך '+revoltSteps.length+' · '+st.when,'muted');add('h2',st.title);add('p',st.brief);
 go(st.goal,revoltGo);
 go(revoltTracking?'הסתרת היעד':'סימון היעד בעולם',()=>{revoltTracking=!revoltTracking;sealTarget='';tracking=false;panel.close();updateObjective()},'secondary');
 add('p','האירועים והמקומות לפי יוסף בן מתתיהו, מלחמת היהודים ספר ב׳. כל הדמויות הנזכרות כאן הן דמויות היסטוריות.','muted');
 go('בחזרה ליומן',adventureBook,'secondary')
}
function revoltHud(){
 const st=revoltSteps[revolt.step];
 if(!revoltTracking||!st||tour||speaking)return false;
 const [x,z]=revoltTarget(st),d=hypot(p.x-x,p.z-z);
 if(d<st.r){
  revolt.step++;saveRevolt();revoltTracking=revolt.step<revoltSteps.length;note(933,930,.42,.043,.105);
  toast(st.title+' · הושלם');revoltPage(st);return true
 }
 const label=st.goal+' · '+(d>2000?(d/1000).toFixed(1)+' ק״מ':ceil(d)+' מ׳');
 if($('goalLabel').textContent!==label)$('goalLabel').textContent=label;
 $('goalArrow').style.transform='rotate('+deltaTurn(yaw,atan2(x-p.x,p.z-z))+'rad)';
 $('goal').hidden=false;return true
}
function adventureBook(){
 const {add,go}=sheetPage('יומן המשימות');
 add('span',persona==='fighter'?'שמעון בר גיורא  ·  לוחם יהודי':'חנוך  ·  עולה רגל יהודי','muted');
 if(courier){threadPage();return}
 if(relay){go('חזרה למרוץ',()=>panel.close());go('סיום המרוץ',()=>{cancelRelay();adventureBook()},'secondary');return}
 const card=(text,meta,fn)=>{
   const b=go(text,fn,'questCard'),span=document.createElement('small');span.textContent=meta;b.append(span)
 };
 card('מסע המרד · שנת 66',revolt.step>=revoltSteps.length?'הושלם · לפי יוסף בן מתתיהו':'לוחם יהודי · פרק '+(revolt.step+1)+' מתוך '+revoltSteps.length,()=>revoltPage());
 card('מסעות',parcelState===4?'האבדה בדרך · הושלם':'עלייה לרגל, סיפורי דרך ורכיבה אוטומטית',passageMenu);
 card('חותם האורגים',seal.won?'הושלם · סיכת אשכול':'תצפית וחידת סביבה · '+((seal.bits&1)+(seal.bits>>1))+' מתוך 2 רמזים',openMystery);
 card('החוט הכחול',threadWon?'הושלם · ציצת צמר לתיק':'מעקב בסמטה · היטמעות בקהל',threadPage);
 card('איגרת להר הזיתים','מסחר, מלאכה ורכיבה · '+trip.step+' מתוך 7 תחנות',writeQuest);
 card('מרוץ השליחים',seal.won?seal.best?'שיא אישי · '+seal.best.toFixed(1)+' שניות':'אתגר ריצה מהגג אל הגשר':'ייפתח עם מציאת חותם האורגים',seal.won?relayPage:openMystery);
 add('p','בכל שלב אפשר לעזוב את הדרך ולחזור. הדמויות, המשימות והסיפורים בדיוניים. '+(sealStored&&canRemember?'ההתקדמות נשמרת בדפדפן הזה.':'אחסון הדפדפן חסום.'),'muted');
 if(tracking||sealTarget||tour)go('שיטוט ללא הכוונה',freeRoam,'secondary');
 go('התרמיל שלי · '+trip.state.coins+' איסרים',writeQuest,'secondary')
}
// Timed foot courier route. Start on the first step, count only active game
// time, and reject map jumps and mounts instead of recording a shortcut.
const raceGates=[
 [-79,-355,'בין האריגים',2.8],[-76,-375,'ראש המדרגות',2.4],[-55,-375,'אל הרחוב',3.05],
 [-55,-349,'מול הסוחר',3.15],[-55,-322,'מעבר לדוכנים',3.16],[-55,-301,'פתח הגשר',4.8],[-55,-272,'סיום בגשר',4.8]
];
function relayPage(){
 if(!seal.won)return;
 const {go,add}=sheetPage('מרוץ השליחים');
 add('p','רדו מגג האורגים דרך המדרגות, חצו את הרחוב ועברו בין דגלי הבד עד אמצע הגשר. השעון מתחיל בצעד הראשון. נסו לרדת מ־40 שניות.');
 if(seal.best)add('div','שיא אישי · '+seal.best.toFixed(1)+' ש׳','clue');
 add('p','בשבע התחנות עוברים ברגל לפי הסדר. רכיבה ומעבר מהיר יפסיקו את המרוץ.','muted');
 go('הגעה לגג וזינוק',startRelay);go('בחזרה ליומן',adventureBook,'secondary')
}
function cancelRelay(){
 if(!relay)return;
 relay=null;stopTour();$('raceTime').hidden=true;toast('המרוץ הופסק')
}
function startRelay(){
 if(!seal.won)return;
 cancelRelay();sealTarget='';tracking=false;visit(28);changeView(false);pitch=-.12;yaw=p.heading=0;
 running=true;$('run').classList.add('on');distance=3.4;
 relay={t:null,d:p.pedometer,x:p.x,z:p.z,gate:0};
 tour={route:{nodes:raceGates},at:0,race:true};updateTour();tickSeal();toast('צאו לדרך')
}
function tickSeal(){
 runThread();
 if(lookingFromRoof)checkFocus();
 if(!relay)return;
 if(p.riding||hypot(p.x-relay.x,p.z-relay.z)>4||tour&&!tour.race)return cancelRelay();
 relay.x=p.x;relay.z=p.z;
 if(relay.t===null&&p.pedometer>relay.d+.047)relay.t=time;
 const elapsed=relay.t===null?0:time-relay.t;
 if(tour&&tour.at>=relay.gate)relay.gate=tour.at;
 $('raceTime').hidden=false;$('raceTime').textContent=(relay.gate+1)+' / 7   ·   '+elapsed.toFixed(1);
 if(!tour){
   if(relay.gate!==6||p.pedometer-relay.d<132||hypot(p.x+55,p.z+272)>5.1||elapsed<=0)return cancelRelay();
   const record=seal.best===0||elapsed<seal.best;
   if(record){seal.best=elapsed;saveSeal()}
   relay=null;$('raceTime').hidden=true;chime(true);
   const {go,add}=sheetPage(record?'שיא אישי חדש':'השליחות הושלמה');
   add('div',elapsed.toFixed(1)+' שניות','clue');
   add('p',(elapsed<40?'הגעתם לפני סגירת השער. ':'')+'שיא אישי · '+seal.best.toFixed(1)+' שניות');
   go('מרוץ נוסף',startRelay);go('להמשיך מהגשר',freeRoam,'secondary')
 }
}
function signalPosts(t,cam){
 if(!relay)return;
 const [x,z,,r]=raceGates[relay.gate];if(hypot(x-cam.x,z-cam.z)>55)return;
 for(let s of [-1,1]){
  const X=x+s*(relay.gate===2?0:r*.84),Z=z+s*(relay.gate===2?r*.72:0),y=height(X,Z);
  beam([X,y,Z],[X,y+2.93,Z],.048,0x5e341e,5,6);
  let pt=(i,k)=>[X-s*i*.069,y+2.8-k*(.72-i*.028)-.076*sin(i*.33),Z+i*.018*sin(i*.91-6*t)];
  for(let j=0;j<10;j++)for(let k of [0,.5]){
    const a=pt(j,k),b=pt(j+1,k),c=pt(j+1,k+.5),d=pt(j,k+.5),col=j===1||j===8?0xffedc0:0xca571a;
    face(a,b,c,d,col,21);face(d,c,b,a,col,21)
  }
 }
}
$('goal').onclick=()=>{if(courier)threadPage();else if(sealTarget)openMystery();else writeCaravan()};
function writeCaravan(){endChat();openPanel('quests');writeQuest()}
$('stopTour').onclick=()=>{if(relay)cancelRelay();else{sealTarget='';stopTour()}};

;
