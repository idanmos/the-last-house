function openPanel(tab){
 clockOpen(false);
 clearInput();for(let s of ['options','information','chart','journal','quests'])$(s).hidden=s!==tab;
 $('panelTitle').textContent=tab==='chart'?'מפת ירושלים':tab==='options'?'תפריט':(sites[current]?sites[current][0]:__src($('here')));$('story').textContent=sites[current]?sites[current][5]:'נוף אמיתי של ארץ יהודה לפי מודל גובה לווייני. היישובים כאן עדיין לא שוחזרו.';
 $('comparison').hidden=!(tab==='options'||tab==='information'&&(current===1||current===10));
 (tab==='options'?$('facade'):$('story')).after($('comparison'));
 if(tab==='journal')drawJournal();if(tab==='quests')writeQuest();panel.className=tab;
 if(tab==='information')roomSources(current);
 if(!panel.open)panel.showModal();if(tab==='chart'){mapArea=p.z>850?'east':'all';paintMap()}panel.scrollTop=0
}
function chooseRole(role,show=true){
 persona=role;
 for(let b of document.querySelectorAll('[data-role]'))b.setAttribute('aria-pressed',String(b.dataset.role===role));
 $('identity').textContent=role==='fighter'?'שמעון בר גיורא, יליד גרשה, צעיר חזק ונועז לפי יוסף בן מתתיהו. בסתיו 66 התנפל על מאסף הצבא הרומי במעלה בית חורון. כתונת צמר, גלימה קצרה עם ציציות וחרב בנדן לצד האבנט. צבעי הבגד ומראה הנדן הם פרשנות אמנותית.':'חנוך בן נתן, עולה רגל יהודי. כתונת ומעליה כסות בהירה עם ציציות ופתיל תכלת בארבע הכנפות. הגוון, האריגה והקשרים משוערים.';
 if(show){
  try{localStorage.setItem('house.persona',role)}catch{}
  panel.close();if(first)changeView(false);toast(role==='fighter'?'שמעון בר גיורא · לוחם יהודי':'חנוך · עולה רגל יהודי')
 }
}
function setAccess(value){
 observer=value;
 $('access').setAttribute('aria-pressed',String(value));
 $('access').textContent=value?'סיור חופשי בדגם · חזרה לביקור רגיל':'מגבלות כניסה פעילות · מעבר לסיור חופשי';
}
$('access').onclick=()=>{
 setAccess(!observer);
 if(!observer&&innerBounds(p.x,p.z))visit(1);
 panel.close();toast(observer?'סיור לימודי · פתיחת אזור הכוהנים בדגם':'הביקור מסתיים בעזרת ישראל')
};
for(let b of document.querySelectorAll('[data-role]'))b.onclick=()=>chooseRole(b.dataset.role);
$('pilgrimWalk').onclick=()=>beginTour(0);
$('northWalk').onclick=()=>beginTour(2);
$('alleyWalk').onclick=()=>visit(21);
$('houseWalk').onclick=()=>beginTour(1);
$('stopTour').onclick=stopTour;
$('menu').onclick=()=>openPanel('options');$('place').onclick=$('about').onclick=()=>openPanel('information');
$('openMap').onclick=$('seeMap').onclick=$('mini').onclick=()=>openPanel('chart');
$('close').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel)panel.close()};
function chooseSeason(next){
 weather=next;$('season').value=next;skyStamp=-1;prev='';footfalls.length=particles.length=0
}
$('season').onchange=e=>chooseSeason(e.target.value);
$('festival').onchange=e=>{feast=e.target.checked;prev=''};
$('calMonth').onchange=e=>setDate(+e.target.value,cal.d);
$('calDay').oninput=e=>setDate(cal.m,+e.target.value);
$('quality').onchange=e=>{quality=e.target.value;level=1};
function changeView(yes){
 // Preserve the selected outside view across first-person inspections.
 if(first!==yes)setLens(yes?'first':lastOutside,!panel.open,false)
}
$('cameraSwitch').onclick=cycleCamera;
$('cameraSelect').onchange=e=>{panel.close();userCamera(e.target.value)};
updateCameraControl();
$('run').onclick=()=>{running=!running;$('run').classList.toggle('on',running);toast(p.riding?(running?'דהרה':'רכיבה מתונה'):running?'ריצה':'הליכה')};
function westStart(guide=false){
 visit(22);yaw=p.heading=PI-.034;pitch=.007;distance=4.23;
 if(guide){tour={route:routes[3],at:0};updateTour()}
 paintHUD()
}
// A pilgrim's start: at the Siloam Pool, facing up the stepped street toward the Temple
function siloamStart(){visit(6);yaw=p.heading=PI/2;pitch=.03;distance=4.23;updatePlace();paintHUD();parkHorse()}
// The horse waits saddled beside the player, so it is in view from the first moment (H or the whistle mounts).
function parkHorse(){for(const [dx,dz] of [[0.6,2.7],[0.6,-2.7],[2.8,0],[-2.8,0]]){const x=p.x+dx,z=p.z+dz;if(horseClear(x,z,p.heading)&&valid(x,z,height(x,z))){restingHorse={x,y:height(x,z),z,heading:p.heading,phase:0,gait:0,pace:0,idle:true,bank:0,grade:0};return}}}
function streetStart(guide=false){
 visit(5);if(first)changeView(false);
 const x=-385,z=pilgrimZ(x);
 Object.assign(p,{x,z,y:height(x,z),heading:PI/2});
 yaw=PI/2;pitch=.043;distance=4.23;updatePlace();paintHUD();
 if(guide){
   tour={route:routes[0],at:routes[0].nodes.findIndex(q=>q[0]===-350)};updateTour()
 }
}
$('home').onclick=()=>westStart();
$('westWalk').onclick=()=>westStart(true);
$('fountainWalk').onclick=()=>beginTour(4);
$('roofWalk').onclick=()=>beginTour(5);
$('toTemple').onclick=()=>streetStart(true);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('מסך מלא אינו זמין בדפדפן הזה')}};
if(!document.fullscreenEnabled)$('full').hidden=true;
