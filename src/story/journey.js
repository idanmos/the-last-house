// journey.js
'use strict';
let speaking=null;
const explored=new Set();
try{for(let n of JSON.parse(localStorage.getItem('house.discovery.1')||'[]'))if(sites[n])explored.add(n)}catch{}
function note(from,to,duration,strength=.07,delay=0){
 if(muted||!audio)return;
 let at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+duration);
 g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(strength,at+.016);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
 o.connect(g).connect(volume);o.start(at);o.stop(at+duration)
}
function horseClear(x,z,angle,M=mountOf()){
 if(footOnly(x,z))return false;
 for(let v of [-1.18,-.56,0,.62,1.46]){v*=M.size;
  let a=x+sin(angle)*v,b=z-cos(angle)*v,h=height(a,b);
  if(onMount(a,b)||!valid(a,b,h,.436*M.size,M.tall)||abs(h-height(x,z))>.86)return false
 }return true
}
function leaveMount(required){
 let a=p.heading;
 const M=mountOf(),wide=max(1,M.size*1.08);
 for(let [right,front] of [[-.76,0],[.76,0],[-1.18,0],[1.18,0],[1.4,.4],[-1.4,.4],[0,1.87],[0,-1.8]]){
   right*=wide;front*=wide;let x=p.x+right*cos(a)+front*sin(a),z=p.z+right*sin(a)-front*cos(a),y=height(x,z,p.y);
   if(!valid(x,z,y)||!sight(p.x,p.z,p.y,x,z))continue;
   restingHorse={mount:p.mount||'horse',x:p.x,y:height(p.x,p.z,p.y),z:p.z,heading:a,phase:0,gait:0,pace:0,idle:true,bank:0,grade:p.grade||0};
   p.x=x;p.z=z;p.y=y;p.heading=atan2(restingHorse.x-x,z-restingHorse.z);window.__mounts?.land();return true // down beside it, facing it
 }
 return required
}
function dismount(warn=false){
 if(warn&&p.riding)leaveMount(true);
 trailSign=0;p.turn=0;p.vy=0;p.grade=0;p.bank=0;p.accel=0;
 p.riding=false;p.mount='';p.pace=0;p.gait=0;p.phase=0;
 $('ride').classList.remove('on');$('ride').setAttribute('aria-label','רכיבה על סוס');$('ride').title='רכיבה (H)';
 if(warn){distance=4.45;running=false;$('run').classList.remove('on');toast('מכאן ממשיכים ברגל')}
}
function toggleRide(){
 if(tour?.auto)guideFoot(false);
 if(p.riding){
   const M0=mountOf();if(!leaveMount(false)){toast('צריך מקום פנוי לצד הסוס');return}
   dismount();running=false;$('run').classList.remove('on');distance=4.45;toast(M0.he+' מחכה כאן');return
 }
 if(footOnly(p.x,p.z)){toast('הכניסה לאזור הזה ברגל בלבד');return}
 if(sabbathNow()){toast('שבת היום. בשבת לא רוכבים, ממשיכים ברגל.');return}
 if(restingHorse&&(restingHorse.mount||'horse')==='horse'&&hypot(restingHorse.x-p.x,restingHorse.z-p.z)<3.1&&sight(p.x,p.z,p.y,restingHorse.x,restingHorse.z)&&horseClear(restingHorse.x,restingHorse.z,restingHorse.heading)){
  let {x,y,z,heading}=restingHorse;Object.assign(p,{x,y,z,heading});yaw=heading
 }
 if(!horseClear(p.x,p.z,p.heading)){toast('צריך מקום פנוי לסוס');return}
 endChat();note(987,1568,.28,.067);note(1397,1109,.27,.055,.21);
 restingHorse=null;resetMotion();p.riding=true;p.mount='horse';p.phase=0;p.pace=0;distance=5.47;pitch=clamp(pitch,-.22,-.043);
 $('ride').classList.add('on');$('ride').setAttribute('aria-label','ירידה מהסוס');$('ride').title='ירידה מהסוס (H)';toast('רכיבה · לחיצה נוספת לירידה')
}
$('ride').onclick=toggleRide;
$('riderStart').onclick=()=>rideFromGate(false);
$('guidedRide').onclick=()=>rideFromGate(true);
$('follow').onclick=()=>trailSwitch();
$('diary').onclick=()=>openPanel('journal');
// Only independent stories can be offered out of order. Do not reveal
// locked northern chapters or interrupt an active mission.
function nearbyStories(book,x,z){
 if(!book||window.__mission?.on||!window.__landSites)return [];
 const done=book.done(),choices=[];
 for(const story of book.list){
  if(story.group||done[story.id])continue;
  const site=window.__landSites.find(s=>s.id===story.site);
  if(!site||!landReachable(site.lat,site.lon))continue;
  const [north,east]=landGame(site.lat,site.lon);
  const meters=Math.hypot(north-x,east-z);
  if(!Number.isFinite(meters))continue;
  const direction=journalBearing(north-x,east-z);
  choices.push({story,meters,direction});
 }
 return choices.sort((a,b)=>a.meters-b.meters).slice(0,3)
}
function journalBearing(north,east){
  const sector=Math.round(Math.atan2(east,north)*4/Math.PI);
  return ['צפון','צפון־מזרח','מזרח','דרום־מזרח','דרום','דרום־מערב','מערב','צפון־מערב'][(sector+8)%8];
}
function journalRoutes(){
 const book=window.__stories, routes=nearbyStories(book,p.x,p.z);
 if(!routes.length)return;
 const section=document.createElement('section');
 section.className='journalRoutes';
 const heading=document.createElement('h3');
 heading.textContent='סיפורים בסביבה';
 section.append(heading);
 for(const {story,meters,direction} of routes){
  const button=document.createElement('button'),title=document.createElement('b'),meta=document.createElement('small');
  title.textContent=story.title;
  const range=meters<80?'כאן':(meters<1000?Math.round(meters)+' מ׳':(meters/1000).toFixed(1)+' ק״מ')+' · '+direction;
  meta.textContent=story.where+' · '+range;
  button.append(title,meta);
  button.onclick=()=>book.one(story);
  section.append(button);
 }
 $('journal').prepend(section)
}
function drawJournal(){
 $('panelTitle').textContent='יומן מסע';
 $('journal').innerHTML='<div class="sub">הבית האחרון · ירושלים</div><p>גילית '+explored.size+' מתוך '+sites.length+' מקומות. עברת '+round(p.pedometer)+' מטרים במסע הנוכחי.</p><p class="muted">המרחקים בקו אווירי. תוכל להיעזר בשיחות עם אנשי העיר כדי למצוא את הדרך.</p>'+sites.map(([name,x,z],i)=>({name,i,meters:round(hypot(x-p.x,z-p.z)),direction:journalBearing(x-p.x,z-p.z)}))
 .sort((a,b)=>a.meters-b.meters)
 .map(({name,i,meters,direction})=>'<div class="entry"><span>'+(explored.has(i)?'◆ ':'◇ ')+name+'</span><span>'+(meters<5?'כאן':meters+' מ׳ · '+direction)+'</span></div>').join('')+'<button class="primary" id="diaryMap">מפת העיר</button>';
 journalRoutes();
 $('diaryMap').onclick=()=>openPanel('chart');
 const b=document.createElement('button');b.className='secondary';b.textContent='איגרת להר הזיתים · '+trip.step+' מתוך 7';b.onclick=writeCaravan;$('journal').prepend(b)
}
// Cinematic conversation: the HUD steps aside, letterbox bars come in, and the camera frames the speaker over the player's shoulder.
let cineSaved=null;
(()=>{const c=document.createElement('div');c.id='choices';for(const id of ['asks','asks2','responses'])c.appendChild($(id));$('chat').appendChild(c);
 const bars=document.createElement('div');bars.id='cineBars';bars.innerHTML='<i></i><i></i>';$('world').appendChild(bars)})();
function audioDuck(on){if(!audio||!audio._amb)return;const t=audio.currentTime;for(const g of [audio._amb,audio._duckM])g.gain.setTargetAtTime(on?.5:1,t,on?.12:.6)}
function cineOn(n){audioDuck(true);
 if(!cineSaved)cineSaved={distance,pitch,first};
 document.documentElement.classList.add('cine');
 if(first)changeView(false);
 const a=atan2(n.x-p.x,p.z-n.z),d=hypot(n.x-p.x,n.z-p.z);
 yaw=a+(d<2.2?.6:.45);distance=p.riding?4.2:2.3;pitch=p.riding?.02:.1
}
function cineOff(){audioDuck(false);
 document.documentElement.classList.remove('cine');
 if(cineSaved){distance=cineSaved.distance;pitch=cineSaved.pitch;if(cineSaved.first)changeView(true);cineSaved=null}
}
addEventListener('keydown',e=>{
 if($('chat').hidden||e.repeat||!/^Digit[1-6]$/.test(e.code))return;
 const opts=[...$('choices').querySelectorAll('button')].filter(b=>!b.hidden&&b.offsetParent);
 const b=opts[+e.code.slice(5)-1];if(b){e.preventDefault();b.click()}
});
function endChat(){
 if(speaking)speaking.talk=0;speaking=null;$('chat').hidden=true;$('responses').replaceChildren();cineOff()
}
// people say what they are really doing just now (mind-people.js)
function tellPlan(n){const s=__mind.say(n);if(s){for(const t of [].concat(s)){const e=document.createElement('span');e.textContent=t;$('words').append(' ',e)}}}
function interact(){openTalk();if(speaking&&!speaking.role&&window.__npc)__npc.meet(speaking);else if($('asks3'))$('asks3').hidden=true} // everybody has a name (npc.js)
function openTalk(){
 if(!speaking&&sealAction())return;
 if(speaking){endChat();return}
 let n=conversationalist;if(!n)return;
 if(tour?.auto)guideFoot(false);
 clearInput();p.pace=0;speaking=n;n.talk=36;n.chat=0;
 let a=atan2(n.x-p.x,p.z-n.z);
 if(!p.riding)p.heading=a;
 cineOn(n);
 $('asks').hidden=$('asks2').hidden=!!n.role;
 $('purse').hidden=$('responses').hidden=!n.role;
 if(n.role){
   $('chat').hidden=false;$('speak').hidden=true;
   if(n.visitor)visitorTalk(n);else roleTalk(n);updateObjective();return
 }
 if(n.says){ // whoever has words of his own (audience.js, pantomime.js)
  $('asks').hidden=$('asks2').hidden=true;$('speaker').textContent=n.says.who;$('words').textContent=n.says.text;$('chat').hidden=false;$('speak').hidden=true;return
 }
 if(n.group&&n.kind!=='soldier'||n.shepherd){
  $('asks').hidden=$('asks2').hidden=true;
  const P=n.people||'judean',G=n.shepherd?'shepherd':n.group;
  $('speaker').textContent={farmer:'איכר'+({samaritan:' שומרוני',idumean:' אדומי'}[P]||''),publican:'מוכס',changer:'שולחני',villager:'בן הכפר',kid:n.appearance%2?'ילדה':'ילד',bandit:'שודד מן המדבר',pharisee:'פרוש',essene:'איסיי',greek:'יווני מקיסריה',nabatean:'סוחר נבטי',beggar:'עני בשער',shepherd:'רועה'+({samaritan:' שומרוני',idumean:' אדומי'}[P]||'')}[G];
  const L={
   pharisee:['שלום עליך. עליתי להתפלל במקדש. את "שמע ישראל" כבר קראתי עם עלות השחר.','שלום עליך. אנחנו מקפידים על טהרת הפירות. מי שקונה ממני יודע שהם מעושרים.'],
   essene:['שלום. אנחנו מבני האחווה. אצלנו לא נשבעים, ואת הבגד הלבן לובשים עד שיבלה.','שלום. לפני הזריחה לא מדברים אצלנו על חולין. עכשיו כבר מותר, עבור בשלום.'],
   greek:['Χαῖρε! באתי מקיסריה למכור שמן. מעט מדברים כאן יוונית טובה.','Χαῖρε. אצלנו בקיסריה המתח גדול מאוד בין היהודים ליוונים. כאן לפחות השוק שקט.'],
   nabatean:['שְׁלָם. באנו מפטרה עם לבונה ומור. העלייה מיריחו קשה לגמלים.','שְׁלָם. את הבשמים קונים כאן בשביל המקדש. לנו נשאר רק להוריד את המשא.'],
   farmer:{barley:['קוצרים את השעורה. את העומר כבר הביאו למקדש, אז מותר לאכול מהתבואה החדשה.','החום עולה. עד הצהריים צריך לגמור את השורה הזאת.'],wheat:['קציר חיטים. אחרי השבועות נביא את הביכורים לירושלים.','את הפאה בקצה השדה משאירים לעניים, ככתוב.'],thresh:['החמור דש את השיבולים בגורן. בערב, כשהרוח מן הים, נזרה את התבן.','את התבואה סופרים בגורן. המוכסים כבר שואלים כמה יצא.'],vintage:['בוצרים. את הענבים דורכים בגת, והתירוש יורד לבור.','השנה הענבים מתוקים. רק שהמלחמה לא תגיע לכרמים.'],olive:['מוסקים זיתים. האבן כותשת אותם בבית הבד, ואחר כך סוחטים בקורה.','השמן הראשון, הכתית, הולך למנורה במקדש.'],plough:['היורה ירד, אפשר לחרוש ולזרוע.','האדמה רכה אחרי הגשם הראשון. מחר נזרע את החיטה.'],prune:['גוזמים את הגפנים לפני האביב.','זה זמן שקט בשדה. מתקנים את הגדרות ואת הטרסות.']}[n.job||'barley'],
   changer:['מחצית השקל נותנים רק בכסף של צור. תן לי דינרים, ואחזיר לך חצי שקל טהור. וקולבון קטן, על הטרחה.','דרכמות, דינרים, איסרים, הכול אני מחליף. אבל כל מטבע אני שוקל קודם במאזניים.'],
   publican:['עצור. מכס על הסחורה. מה יש לך בשקים? אחד מכל עשרים, לפי החוזה של בית המלך.','אתה בלי משא? אז עבור. אבל אל תחשוב שלא אזכור אותך כשתחזור עם שקים.'],
   bandit:['הדרך הזאת שלנו. שים את הצרור על האבן והמשך ללכת, ואל תסתכל אחורה.','אנחנו לא שודדים, אנחנו אלה שהרומאים גירשו מהשדות. אבל את המעיל שלך בכל זאת תשאיר.'],
   kid:P==='samaritan'?['אבא אמר שמההר רואים את הים. אתה ראית פעם את הים?','הבאר עמוקה עמוקה. זרקתי אבן וספרתי עד שלוש.']:['שמעת את הלויים שרים? אחי הגדול לומד לשיר איתם.','אמא שלחה אותי להביא מים, ואני כבר הולך.','יש לי חמישה אגוזים. רוצה לשחק?','הרבי בבית הספר לימד אותנו היום את האות למ״ד.','ראית את החיילים? אבא אמר לא להתקרב אליהם.'],
   villager:P==='samaritan'?['שלום. מים יש בבאר, ולחם יש אצל השכן. מאיפה אתה בא?','אצלנו עולים להר גריזים. אבל אורח הוא אורח, שב בצל.']:P==='idumean'?['שלום. אבותינו קיבלו את התורה בימי הורקנוס. עכשיו גם אנחנו שומעים על המהומות בעיר.','היונים בשובך השמינו השנה. אם תרצה, אמכור לך זוג.']:['שלום עליך. הבן שלי ירד לירושלים ולא חזר עדיין. ראית שם מהומות?','ברוך הבא. התנור עוד חם, תיקח פת לדרך.','השנה הגשם איחר. בור המים שלנו חצי ריק, אז חוסכים.','אומרים שהמוכסים לא יעלו השנה לכפר. נראה מי יבוא במקומם.','שמור על הדרך. ליד המעלה ראו אנשים עם פגיונות.'],
   beggar:['צדקה, אדוני. אין לי שדה ואין לי מי שיעזור לי.','ברוך אתה. גם איסר אחד יביא לחם הערב.'],
   shepherd:P==='samaritan'?['שלום. אנחנו מבני שומרון, ואנחנו עולים להר גריזים, לא לירושלים.','שלום. היהודים העוברים כאן לא תמיד אוהבים אותנו. אבל הדרך פתוחה לכולם.']:P==='idumean'?['שלום. אנחנו אדומים, ומימי הורקנוס אנחנו נימולים ועולים לירושלים כמוכם.','שלום. העדר יורד אל הבאר לפני החום.']:['שלום לך. העדר יורד אל הבאר לפני הצהריים.','שלום. הכלב שומר על הכבשים יותר טוב ממני.']
  }[G];
  $('words').textContent=solar.alt<0?'שלום לך. כבר חשוך, אני ממהר הביתה.':L[n.id%L.length];tellPlan(n);
  $('chat').hidden=false;$('speak').hidden=true;return
 }
 if(n.kind==='soldier'){
  $('asks').hidden=$('asks2').hidden=true;$('speaker').textContent='חייל עזר מחיל המצב';
  const night=solar.alt<0,lines=persona==='fighter'||window.__gear?.armed()?['עצור. תראה את הידיים. אנחנו מכירים את הפנים שלכם מהשוק. לך מכאן.','שמעת מה שאמרתי? אין התקהלות ליד המצודה. זוז.']:['Χαῖρε. אני מבין קצת ארמית. המשך בדרכך ואל תעמוד ליד השער.','אנחנו מקיסריה. כאן אנחנו רק שומרים על הסדר. עבור.','אל תיגע בחנית, חבר. יש לך עניין כאן?'];
  $('words').textContent=night?'עצור. מי הולך בחושך? ...טוב, עבור, ומהר.':lines[n.id%lines.length];tellPlan(n);
  $('chat').hidden=false;$('speak').hidden=true;return
 }
 $('speaker').textContent={priest:'כהן',pilgrim:'עולת רגל',merchant:'סוחר',local:'תושב העיר',traveler:'נוסע'}[n.kind];
 if(n.kind!=='priest'){
  let male={pilgrim:'עולה רגל',merchant:'סוחר',local:'תושב העיר',traveler:'נוסע'};
  let female={pilgrim:'עולת רגל',merchant:'סוחרת',local:'תושבת העיר',traveler:'נוסעת'};
  $('speaker').textContent=((window.__npc?__npc.she(n):n.id%3===1)?female:male)[n.kind]
 }
 $('words').textContent=sabbathNow()&&!p.riding?(calWeekday()===5?'שבת שלום. כבר תקעו בשופר, ממהרים הביתה להדליק את הנר.':'שבת שלום. היום נחים. השוק סגור עד צאת השבת.'):p.riding?'שלום לך. בבקשה, האט את הסוס כשאתה עובר בין האנשים.':solar.alt<0?'שלום לך. כבר ירדה החשכה. כדאי להישאר קרוב לאור.':n.kind==='priest'?'שלום לך. הרם את עיניך מעל לפתח ההיכל. אתה רואה את האשכולות?':(window.cityEcon&&cityEcon.reason(n.kind))||(n.kind==='merchant'?'שלום, עובר אורח. השוק כבר פתוח. הגעת מבריכת השילוח?':'שלום עליך. מאין באת לירושלים?');tellPlan(n);
 $('chat').hidden=false;$('speak').hidden=true
}
$('speak').onclick=interact;$('endChat').onclick=endChat;
$('asks').onclick=()=>{
 let s=current===16?'עלה בחזרה לרחוב המרוצף ופנה צפונה. אחרי דוכני השוק תראה את הפינה הגבוהה של ההר.':current===15?'בצד המערבי של החצר יש חדר עם שושנה בפסיפס. ממולו נמצא פתח הבור.':onMount(p.x,p.z)?'חזור לשער ניקנור ורד במדרגות המעוגלות. מעבר לעזרת הנשים תמצא לוח אבן ועליו כתובת ביוונית.':p.z>330?'טפס בשביל שעולה מזרחה בין הזיתים. מן הרכס אפשר לראות את המקדש כולו.':p.z>70?'צא בשער שבין שני המגדלים. השביל הבהיר יורד אל הקדרון ומשם מטפס להר הזיתים.':p.z< -225?'לך מזרחה דרך בתי העיר העליונה. הגשר שמעל לגיא מוביל להר הבית.':'לך צפונה ברחוב המדורג עד שתראה את קירות ההר. פנה ימינה אל המדרגות הרחבות.';
 $('words').textContent=s;if(speaking)speaking.talk=36
};
$('asks2').onclick=()=>{
 if(!speaking)return;
 speaking.talk=36;
 $('words').textContent=current===16?'אני בודק את מידות השמן. רואה את שני השקעים באבן? לכל אחד נפח משלו.':current===15||current===17?'את מי הגשמים אוספים מהגגות אל הבור בחצר. היום אני מסדר את כלי האבן.':{priest:'היום תורי לעבוד בעזרה. את הידיים והרגליים רוחצים בכיור שבין המזבח לאולם.',merchant:'הגיעו היום תמרים מיריחו. את הכדים שעל הדוכן הביאו אתמול מן ההר.',local:'דרך הסמטאות אפשר להגיע לשוק לפני שיתמלא בעולים מן השילוח.',pilgrim:'יצאנו לדרך לפני כמה ימים. את המקדש ראינו לראשונה מראש ההר.',traveler:'עצרנו בצל הזיתים. נרד חזרה לקדרון כשיתקרר האוויר.'}[speaking.kind]
};
function updateJourney(){
 if(p.riding&&footOnly(p.x,p.z))dismount(true);
 $('ride').hidden=footOnly(p.x,p.z)||!!window.__sail?.aboard||!!window.__flight?.on;
 $('ridePanel').hidden=!p.riding;
 if(p.riding){
   const n=round(p.pace*3.6),k=p.pace<.15?'עמידה':p.pace<2.45?'הליכה':p.pace<5.7?'טרוט':'דהרה';
   const info=k+'  ·  '+n+' קמ״ש';
   if($('gait').textContent!==info)$('gait').textContent=info;
   $('follow').hidden=!trailLocation();$('follow').classList.toggle('active',!!trailSign);
   const title=trailSign?'עצירת הרכיבה':'מעקב אחרי השביל';
   if($('follow').textContent!==title)$('follow').textContent=title
 }
 const runAction=p.riding?'דהרה':'ריצה';
 if($('run').title!==runAction){$('run').title=runAction;$('run').setAttribute('aria-label',runAction)}
 if(speaking&&(p.pace>.25||hypot(p.x-speaking.x,p.z-speaking.z)>4.1))endChat();
 if(!speaking&&tracking){
   const target=townsfolk[tradeName()];
   if(target&&activeWalker(target)&&hypot(p.x-target.x,p.z-target.z)<3.13&&sight(p.x,p.z,p.y,target.x,target.z))conversationalist=target
 }
 $('speak').hidden=!!speaking||!conversationalist||p.pace>2;
 const link=conversationalist?.role?'שיחה עם '+conversationalist.name:'שיחה';
 if($('speak').textContent!==link)$('speak').textContent=link;
 updateObjective();
 for(let i=0;i<sites.length;i++){
   if(explored.has(i))continue;
   let [name,x,z]=sites[i];
   if(hypot(x-p.x,z-p.z)<(i>=18?5:i===17?2.25:i===16?4:i===15?5:i===10?3:i===1?7:14)){
    explored.add(i);try{localStorage.setItem('house.discovery.1',JSON.stringify([...explored]))}catch{}
    if(time>2&&!speaking&&!trailSign){toast('◆  '+name+' · נוסף ליומן');[392,493.88,587.33].forEach((v,j)=>note(v,v,.58,.045,.109*j))}
   }
 }
}
addEventListener('resize',()=>{clearInput();prev='';if(panel.open&&panel.className==='chart')paintMap()});
addEventListener('orientationchange',clearInput)

function startEastRide(guided,back=false){
 visit(back?31:14);
 if(!autoLook||first)setLens('follow',false,false);
 const z=back?1510:guided?744:855,x=roadEast(z);
 yaw=p.heading=atan2(roadEast(z+(back?-3:3))-x,back?3:-3);
 Object.assign(p,{x,z,y:height(x,z)});
 toggleRide();if(!p.riding)return;
 trailEnd=1510;distance=guided?4.45:3.24;pitch=-.065;
 if(guided)trailSwitch(back?-1:1);
 else{yaw=p.heading+1.31;freeLook=4}
 updatePlace();paintHUD()
}
$('vineRide').onclick=()=>startEastRide(true);
$('meetHorse').onclick=()=>startEastRide(false);
$('ridgeBeyond').onclick=()=>startEastRide(true);

try{
 const coat=localStorage.getItem('house.livery');
 if(['flax','bay','ash'].includes(coat))livery=coat
}catch{}
$('livery').value=livery;
$('livery').onchange=e=>{
 livery=e.target.value;
 try{localStorage.setItem('house.livery',livery)}catch{}
 prev=''
};

;
