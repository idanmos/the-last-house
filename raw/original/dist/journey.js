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
function horseClear(x,z,angle){
 if(footOnly(x,z))return false;
 for(let v of [-1.18,-.56,0,.62,1.46]){
  let a=x+sin(angle)*v,b=z-cos(angle)*v,h=height(a,b);
  if(onMount(a,b)||!valid(a,b,h,.436,2.52)||abs(h-height(x,z))>.86)return false
 }return true
}
function leaveMount(required){
 let a=p.heading;
 for(let [right,front] of [[1.18,0],[-1.18,0],[1.4,.4],[-1.4,.4],[0,1.87],[0,-1.8]]){
   let x=p.x+right*cos(a)+front*sin(a),z=p.z+right*sin(a)-front*cos(a),y=height(x,z,p.y);
   if(!valid(x,z,y)||!sight(p.x,p.z,p.y,x,z))continue;
   restingHorse={x:p.x,y:height(p.x,p.z,p.y),z:p.z,heading:a,phase:0,gait:0,pace:0,idle:true,bank:0,grade:p.grade||0};
   p.x=x;p.z=z;p.y=y;return true
 }
 return required
}
function dismount(warn=false){
 if(warn&&p.riding)leaveMount(true);
 trailSign=0;p.turn=0;p.vy=0;p.grade=0;p.bank=0;p.accel=0;
 p.riding=false;p.pace=0;p.gait=0;p.phase=0;
 $('ride').classList.remove('on');$('ride').setAttribute('aria-label','רכיבה על סוס');$('ride').title='רכיבה (H)';
 if(warn){distance=4.45;running=false;$('run').classList.remove('on');toast('מכאן ממשיכים ברגל')}
}
function toggleRide(){
 if(tour?.auto)guideFoot(false);
 if(p.riding){
   if(!leaveMount(false)){toast('צריך מקום פנוי לצד הסוס');return}
   dismount();running=false;$('run').classList.remove('on');distance=4.45;toast('הסוס מחכה כאן');return
 }
 if(footOnly(p.x,p.z)){toast('הכניסה לאזור הזה ברגל בלבד');return}
 if(restingHorse&&hypot(restingHorse.x-p.x,restingHorse.z-p.z)<3.1&&sight(p.x,p.z,p.y,restingHorse.x,restingHorse.z)&&horseClear(restingHorse.x,restingHorse.z,restingHorse.heading)){
  let {x,y,z,heading}=restingHorse;Object.assign(p,{x,y,z,heading});yaw=heading
 }
 if(!horseClear(p.x,p.z,p.heading)){toast('צריך מקום פנוי לסוס');return}
 endChat();note(987,1568,.28,.067);note(1397,1109,.27,.055,.21);
 restingHorse=null;resetMotion();p.riding=true;p.phase=0;p.pace=0;distance=5.47;pitch=clamp(pitch,-.22,-.043);
 $('ride').classList.add('on');$('ride').setAttribute('aria-label','ירידה מהסוס');$('ride').title='ירידה מהסוס (H)';toast('רכיבה · לחיצה נוספת לירידה')
}
$('ride').onclick=toggleRide;
$('riderStart').onclick=()=>rideFromGate(false);
$('guidedRide').onclick=()=>rideFromGate(true);
$('follow').onclick=()=>trailSwitch();
$('diary').onclick=()=>openPanel('journal');
function drawJournal(){
 $('panelTitle').textContent='יומן מסע';
 $('journal').innerHTML='<div class="sub">הבית האחרון · ירושלים</div><p>גילית '+explored.size+' מתוך '+sites.length+' מקומות. עברת '+round(p.pedometer)+' מטרים במסע הנוכחי.</p><p class="muted">המרחקים בקו אווירי. תוכל להיעזר בשיחות עם אנשי העיר כדי למצוא את הדרך.</p>'+sites.map(([name,x,z],i)=>'<div class="entry"><span>'+(explored.has(i)?'◆ ':'◇ ')+name+'</span><span>'+round(hypot(x-p.x,z-p.z))+' מ׳</span></div>').join('')+'<button class="primary" id="diaryMap">מפת העיר</button>';
 $('diaryMap').onclick=()=>openPanel('chart');
 const b=document.createElement('button');b.className='secondary';b.textContent='איגרת להר הזיתים · '+trip.step+' מתוך 7';b.onclick=writeCaravan;$('journal').prepend(b)
}
function endChat(){
 if(speaking)speaking.talk=0;speaking=null;$('chat').hidden=true;$('responses').replaceChildren()
}
function interact(){
 if(!speaking&&sealAction())return;
 if(speaking){endChat();return}
 let n=conversationalist;if(!n)return;
 if(tour?.auto)guideFoot(false);
 clearInput();p.pace=0;speaking=n;n.talk=36;n.chat=0;
 let a=atan2(n.x-p.x,p.z-n.z);
 yaw=a;if(!p.riding)p.heading=a;pitch=clamp(atan2(n.y+1.41*n.s-p.y-(p.riding?2.39:1.62),hypot(n.x-p.x,n.z-p.z)),-.58,.21);
 if(!p.riding&&!first)changeView(true);
 $('asks').hidden=$('asks2').hidden=!!n.role;
 $('purse').hidden=$('responses').hidden=!n.role;
 if(n.role){
   $('chat').hidden=false;$('speak').hidden=true;
   if(n.visitor)visitorTalk(n);else roleTalk(n);updateObjective();return
 }
 $('speaker').textContent={priest:'כהן',pilgrim:'עולת רגל',merchant:'סוחר',local:'תושב העיר',traveler:'נוסע'}[n.kind];
 if(n.kind!=='priest'){
  let male={pilgrim:'עולה רגל',merchant:'סוחר',local:'תושב העיר',traveler:'נוסע'};
  let female={pilgrim:'עולת רגל',merchant:'סוחרת',local:'תושבת העיר',traveler:'נוסעת'};
  $('speaker').textContent=(n.id%3===1?female:male)[n.kind]
 }
 $('words').textContent=p.riding?'שלום לך. בבקשה, האט את הסוס כשאתה עובר בין האנשים.':solar.alt<0?'שלום לך. כבר ירדה החשכה. כדאי להישאר קרוב לאור.':n.kind==='priest'?'שלום לך. הרם את עיניך מעל לפתח ההיכל. אתה רואה את האשכולות?':n.kind==='merchant'?'שלום, עובר אורח. השוק כבר פתוח. הגעת מבריכת השילוח?':'שלום עליך. מאין באת לירושלים?';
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
 $('ride').hidden=footOnly(p.x,p.z);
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
 if(speaking&&(speaking.talk<=0||p.pace>.25||hypot(p.x-speaking.x,p.z-speaking.z)>4.1))endChat();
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
