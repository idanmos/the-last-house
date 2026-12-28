'use strict';
const $=id=>document.getElementById(id);
let canvas=$('game'),panel=$('panel'),time=0,yaw=0,pitch=.1,distance=4.4,first=false,running=false,quality="auto",level=1,muted=false,render,gpu=false;
const p={x:0,y:0,z:0,heading:0,phase:0,gait:0,riding:false,pace:0,pedometer:0},keys=new Set();
const sites=[
 ['עזרת הנשים',4.3,65,-.121,.19,'ארבע לשכות שכנו בארבע פינות החצר. ממערב, חמש עשרה מדרגות מעוגלות עלו אל שער ניקנור. לפי המשנה, הלויים היו עומדים עליהן ושרים. משני צדי שער ניקנור נראים פתחים קטנים המכונים פשפשים. למרגלות המדרגות שחזרנו את פתחי הלשכות לאחסון כלי הנגינה של הלויים, בהשראת איורי מכון המקדש. מיקום הפתחים המדויק ועיטורי הנחושת משוערים.'],
 ['עזרת ישראל',6.64,27.14,-.213,.438,'מעבר לשער ניקנור ניצבת חזית האולם, ולפניה המזבח והכבש שהוביל אליו מדרום. בפתח הפנימי נראים גפן הזהב והנברשת שתרמה המלכה הלני. בתיאורו של יוסף בן מתתיהו, לובן האבן וזהב החזית בלטו למרחוק.'],
 ['הר הבית',-48,104,.53,.12,'הורדוס הרחיב את רחבת הר הבית ובנה סביבה קירות תמך וסטווים. מן הרחבה המזרחית אפשר להתקרב לעזרות דרך השער שמול חזית ההיכל. על הסורג הנמוך ניצבו לוחות אבן ובהם אזהרה לנוכרים שלא לעבור את המחיצה.'],
 ['הסטיו המלכותי',-251,76,0,.08,'בצדה הדרומי של הרחבה עמד אולם עמודים מפואר. ארבע שורות עמודים חילקו אותו לשלושה אגפים, והאגף האמצעי היה גבוה מהאחרים.'],
 ['שערי חולדה',-312,-56,PI/2,.16,'המדרגות בדרום הובילו אל שני מערכי שערים. עולי הרגל עברו במעברים מקורים מתחת לרחבה ועלו אל הר הבית. המרחק בדגם בין השער הכפול לשער המשולש הוא כ־70 מטר.'],
 ['דרך עולי הרגל',-693,roadZ,PI/2,.06,'רחוב מרוצף ומדורג עלה מבריכת השילוח לעבר הר הבית. לאורך הרחוב נחשפו עדויות לפעילות מסחרית. כדי להגיע לשערי חולדה המשיכו צפונה ופנו ימינה בסוף השוק. גישה נוספת אל ההר עוברת במדרגות שעל קשת רובינסון, סמוך לפינה הדרום־מערבית.'],
 ['הבריכות בדרום העיר',-876,roadZ,-PI/2,-.181,'מצפון לברכת אל־חמרה נחשפו מדרגות רחבות. בחפירות החדשות התברר שאינן נמשכות עד מרכז השקע. יש המזהים כאן את בריכת השילוח ואחרים מציעים את ברכת סילואן הסמוכה. היקף הבריכה ועומק המים בדגם משוערים.'],
 ['העיר העליונה',-55,-418,PI,-.022,'על הגבעה המערבית שכנו בתי אמידים וחצרות מרוצפות. מעבר לגיא שבין הגבעה להר הבית נמתח גשר שהוביל אל מתחם המקדש.'],
 ['ארמון הורדוס',-181,-869,0,.1,'ארמונו של הורדוס ניצב סמוך לחומה המערבית של העיר. תיאורי התקופה מזכירים אולמות, גנים ובריכות. סידור המבנים המדויק אינו ידוע.'],
 ['מצודת אנטוניה',136,-78,PI/2-.46,.235,'המצודה חלשה על הפינה הצפון־מערבית של הר הבית. לפי יוסף בן מתתיהו, המגדל הדרום־מזרחי היה הגבוה מבין ארבעת מגדליה.'],
 ['ההיכל',0,-10.8,0,.07,'בדרום משמאל נראית מנורת שבעת הקנים ובצפון מימין שולחן לחם הפנים. מזבח הקטורת ניצב לפניהם. מעבר לפרוכת היה קודש הקודשים. הכניסה להיכל הייתה שמורה לכוהנים במסגרת עבודתם.'],
 ['שער העיר המזרחי',-335,96,PI,.04,'הדרך היוצאת מן העיר מזרחה יורדת אל נחל קדרון. מיקומו של פתח זה ושמו במשחק משוערים. המשיכו לאורך השביל הבהיר עד לתחתית העמק.'],
 ['נחל קדרון',-44,333,-2.06,.098,'בין חומות ירושלים להר הזיתים עובר ערוץ הקדרון. הערוץ עונתי. בחרו ״לאחר הגשם״ בתפריט כדי לראות את המעבר כשהמים זורמים. בגדה המזרחית נראים מבני קבורה חצובים בסלע.'],
 ['מטעי הזיתים',-44,526,PI,.18,'מהנחל מטפסים למדרון המזרחי. עצי הזית פזורים בין טרסות האבן. חלקות המטעים והשבילים במודל משוערות.'],
 ['הר הזיתים',0,744,0,-.043,'מעברו השני של הקדרון נשקף המקדש ממזרח. מכאן אפשר לרדת ברגל או ברכיבה, לחצות את הנחל ולחזור אל העיר.'],
 ['בית בעיר העליונה',-47.8,-472,PI/2,.018,'מעבר לדלתות העץ נכנסים לחצר מרוצפת. מימין נמצא פתח בור המים ומשמאל חדר עם פסיפס שושנה. בחפירות הרובע ההרודיאני נמצאו בתי אמידים ובהם חצרות, בורות, פסיפסים וכלי אבן. הבית במשחק משלב פרטים מכמה ממצאים. מיקומו ותכנית החדרים משוערים.'],
 ['כיכר השוק',-859,-155.7,PI,-.15,'חפשו מתחת לסככה את שולחן האבן. בשריד שנמצא סמוך לרחוב המדורג נותרו שני שקעים חרוטיים עם חור בתחתית. ייתכן שהשתמשו בהם לבדיקת נפח הנוזלים שנמכרו בשוק. הכיכר והדוכנים במשחק הם הצעת שחזור.'],
 ['חדר הפסיפס',-34.91,-477.08,0,-.57,'שושנה רבת עלים במרכז ורימונים בארבע הפינות. דגם כזה עיטר את רצפת המבואה של בית המידות שנחשף בעיר העליונה. כאן אפשר להקיף את הפסיפס ולבחון את הצבעים והאבנים. העיצוב המדויק במשחק הוא פרשנות.'],
 ['בריכות בית חסדא',245.5,43.7,PI-.27,-.14,'מצפון להר הבית נחשפו שתי בריכות שהפריד ביניהן סכר. גרם מדרגות רחב ירד אל הבריכה הדרומית ממערב. ייתכן ששימשה לטבילה. חמשת הסטווים מוכרים מתיאור עתיק, ומראם בדגם משוער.'],
 ['הסכר בין הבריכות',272.25,48,PI-.13,-.06,'סכר ברוחב של כשישה מטרים וחצי הפריד בין הבריכה הצפונית שאגרה מי גשמים לבין הדרומית. בסכר נמצא פיר שהוביל למנהרת מים. מתקן ההרמה ומפלסי המים בדגם משוערים.'],
 ['חצר האגנים',248,111,PI-.36,-.176,'ממזרח לבריכה הדרומית נחשפו חדרים חצובים, בריכות, אגנים מטויחים ובור מים. נמצאו גם שקתות אבן, אולי עדות לאורווה. סידור החצר והחדרים בדגם משוער.'],
 ['סמטת בעלי המלאכה',-506.85,-161.38,PI,-.115,'דוכני כלי חרס, לחם ובדים פונים זה לזה בסמטה שלצד הרחוב המדורג. מיקומם כאן הוא בחירה במשחק. בתי יוצר לכלי חרס מסוף ימי הבית השני נחפרו ממערב לעיר, באזור בנייני האומה של ימינו.'],
 ['רחוב האורגים',-55.35,-356,PI-.034,.007,'מעבר לגגות נראה גבו של ההיכל. הרחוב יורד מזרחה אל הגשר שעל הגיא. מיקומו של דוכן האריגים, שם הרחוב והבתים הם חלק מהסיפור. במערב הרחוב מדרגות עולות לגג.'],
 ['הגשר הגדול',-55,-272,PI-.14,.066,'קשת וילסון נשאה גישה מערבית אל ההר. בדיקות פחמן 14 תיארכו את הרחבת הקשת לשנים 30 עד 60 לספירה. רוחב המדרך בדגם 14.8 מטרים. שאר הקשתות משוחזרות בקירוב.'],
 ['חצר המזרקה',-139,-248,PI/2,.065,'במערב הר הבית נמצאו שני אולמות הסבה וביניהם מזרקה. לקראת סוף ימי הבית הוכנסו במבנה שינויים ובהם מקווה. כאן מוצג השלב המוקדם. ייתכן שבשנת 66 המזרקה כבר לא פעלה. מיקום החצר, מפלסה וזרמי המים משוערים.'],
 ['הבמה המדורגת',-675,pilgrimZ(-675)-.15,PI,-.37,'מבנה מדורג קטן נחשף בצד המזרחי של הרחוב. ייתכן ששימש להכרזות על אבדות או לדיון משפטי. תפקידו אינו ודאי.'],
 ['סמטת המעלה',-691,-176,0,.066,'מרחוב ראשי בירושלים הסתעף רחוב ברוחב כשלושה מטרים. תועדו כ־24 מטרים ממנו. כאן משוחזרת הסתעפות דומה במיקום ובמפלס משוערים.'],
 ['המחצבה הצפונית',261,-294,PI/2,-.12,'בחלק מצפון העיר שימשה מחצבה בימי הבית השני. המיקום המקומי משוער. החומה השלישית מסומנת בחלקים בגובה שונה בשל אי הוודאות לגבי מצב הבנייה בשנת 66.'],
 ['גג האורגים',-79,-346,PI-.224,.016,'ממזרח נשקף ההיכל. ממערב לגיא שכנה העיר העליונה. הגג הזה שייך למשפחה בדיונית. המדרגות בצדו המערבי יורדות לרחוב.'],
 ['שומרת הכרם',roadEast(1004),1004,-1.57,.06,'אחרי העלייה להר הזיתים נפתח שביל בין חלקות אבן. לצד הדרך עומדת שומרה, מבנה קטן לתצפית על הכרם. מיקומה וצורתה כאן הם פרשנות לצורכי המשחק.'],
 ['מדרגות הזיתים',roadEast(1278),1278,1.57,-.08,'חלקות מדורגות מחלקות את המדרון. רדו מהסוס וחפשו את המרווחים בין קירות האבן. הסידור כאן דמיוני ומסתמך על תבליט הגבעות המודרני.'],
 ['חצר הבאר',roadEast(1510),1510,1.57,-.09,'בקצה הדרך נפגשים עוברי אורח סביב באר ושוקת. החצר היא מקום בדיוני. אפשר לחזור מכאן לאורך הרכס עד לשער העיר.']
];
let current=0,notice;
function toast(s){$('toast').innerText=s;$('toast').style.opacity=1;clearTimeout(notice);notice=setTimeout(()=>$('toast').style.opacity=0,1800)}
function locationAt(x,z){
 if(z>895)return z<1146?29:z<1395?30:31;
 if(roofLevel(x,z)!=null)return 28;
 if(banquetArea(x,z))return 24;
 if(abs(x+55)<7.45&&z>=-300&&z< -155)return 23;
 if(abs(x+55)<16&&z>=-392&&z< -300)return 22;
 if(x>249&&z< -272&&z> -322)return 27;
 if(abs(x+691)<2&&z< -169&&z>=-194)return 26;
 if(abs(x+675)<4&&abs(z-pilgrimZ(x))<5.4)return 25;
 if(x>229&&x<266&&z>102&&z<125)return 20;
 if(x>268&&x<324&&z>34&&z<102)return 19;
 if(x>214&&x<325&&z>30&&z<130)return 18;
 if(abs(x+506.85)<4.9&&z>-165.3&&z< -151.9)return 21;
 if(x> -40&&x< -30&&z< -476.4&&z> -481.7)return 17;
 if(x> -50&&x< -24&&abs(z+472)<10.4)return 15;
 if(x> -870&&x< -849&&z> -160.3&&z< -138)return 16;
 if(abs(x)<5&&z<-.1&&z>-26)return 10;
 if(z>(x>=-270?160:125))return z>682?14:z>412?13:z>235?12:11;
 if(onMount(x,z)){
   if(abs(x)<29.7&&z<93.5&&z> -49)return z<35.24?1:0;
   if(x>125&&z< -57)return 9;
   if(x< -184&&p.y< -1.8)return 4;
   return x< -235?3:2
 }
 if(x< -867)return 6;
 if(x< -321&&z>54)return 11;
 if(x< -320&&z> -300)return 5;
 if(x< -269&&z> -156)return 4;
 if(z< -814&&x<45&&x> -385)return 8;
 if(z< -155)return 7;
 return 11
}
function updatePlace(){
 let i=locationAt(p.x,p.z);if(i!==current){if(i===10)toast('סיור בהיכל · הכניסה הותרה לכוהנים');current=i;$('here').textContent=sites[i][0]}
}
function visit(i){
 endThread();cancelRelay();stopScan();sealTarget="";
 stopTour();
 let [name,x,z,a,b]=sites[i];
 resetMotion();dismount(false);running=false;$('run').classList.remove('on');p.pace=0;endChat();
 yaw=a;pitch=b;p.x=x;p.z=z;p.y=height(x,z);p.heading=a;p.phase=0;p.gait=0;distance=4.45;
 if(i===10){setAccess(true);toast('סיור חופשי בדגם · ההיכל')}
 if(i===14)distance=5.7;
 if(i===22){if(first)changeView(false);distance=4.23}
 if(i===15||i===16||i===17||i>=18&&i<29&&i!==22)changeView(true);
 if(restingHorse&&hypot(p.x-restingHorse.x,p.z-restingHorse.z)<2)restingHorse=null;
 if(panel.open)panel.close();updatePlace();paintHUD()
}
function mapGround(ctx){
 ctx.fillStyle='#d3b98d';ctx.fillRect(-1200,-720,3000,2080);
 drawElevations(ctx);
 ctx.fillStyle='#efdcaf';ctx.beginPath();for(let [u,v] of [[-983,-327],[160,-327],[125,939],[-320,939],[-320,540],[-983,540]])ctx.lineTo(u,v);ctx.fill();
 ctx.fillStyle='#fae7be';ctx.fillRect(-155,-214,280,484);
 ctx.lineWidth=12;ctx.strokeStyle='#76613988';ctx.beginPath();ctx.moveTo(333,-327);ctx.lineTo(333,939);ctx.stroke();
 for(let [width,c] of [[12,'#94663f'],[7,'#fff0bf']]){
  ctx.lineWidth=width;ctx.strokeStyle=c;ctx.beginPath();
  for(let j=125;j<=1550;j+=2)ctx.lineTo(j,-roadEast(j));ctx.stroke()
 }
 for(let z=440;z<1535;z+=13){
   let x=roadEast(z)+(21+19*cos(.7*z))*(z%2?1:-1);
   ctx.fillStyle='#76824783';ctx.beginPath();ctx.arc(z,-x,7,0,TAU);ctx.fill()
 }
 for(let [x,z,w,d,type]of mapped){
  ctx.fillStyle={house:'#be9b70',tower:'#755332',keep:'#aa7745',wall:'#87633d',pool:'#468083',court:'#dab486',altar:'#b48348'}[type];
  ctx.fillRect(z-d*.5,-x-w*.5,d,w);
  if(type==='court'){ctx.fillStyle='#f5dfb6';ctx.fillRect(z-d*.5+3,-x-w*.5+3,d-6,w-6)}
  ctx.lineWidth=.74;ctx.strokeStyle='#754f3044';ctx.strokeRect(z-d*.5,-x-w*.5,d,w)
 }
 ctx.fillStyle='#a77138';ctx.beginPath();ctx.lineWidth=8.1;ctx.strokeStyle='#a77138';for(let x=-876;x<=-270;x+=2)ctx.lineTo(pilgrimZ(x),-x);ctx.stroke();ctx.fillRect(-40,-17,43,34);
 ctx.fillStyle='#edc18a';ctx.fillRect(-30,-6,30,12)
}
let atlas,mapArea='all';
const mapDensity=safeView?.34:portable?.5:1;
const mapAreas={all:[300,310,2700],town:[-396,313,1970],mount:[82,49,700],east:[952,140,1530]};
for(const name of Object.keys(mapAreas)){
 $('area-'+name).onclick=()=>{mapArea=name;paintMap()}
}
function charts(){
 atlas=document.createElement('canvas');atlas.width=3000*mapDensity;atlas.height=2080*mapDensity;let g=atlas.getContext('2d');
 g.scale(mapDensity,mapDensity);g.translate(1200,720);mapGround(g);
 sites.forEach(([name,x,z],i)=>{
  let b=document.createElement('button');b.setAttribute('aria-label','מעבר אל '+name);b.innerHTML='<b>'+(i+1)+'</b>'+name;
  if(i===10)b.append(' · סיור חופשי');b.onclick=()=>visit(i);$('places').appendChild(b);
  let pin=document.createElement('button');pin.setAttribute('aria-label','סמן '+name);pin.title=name;pin.textContent=i+1;

  pin.onclick=()=>visit(i);$('pins').appendChild(pin)
 })
}
function pointer(ctx,x,y,scale){
 ctx.save();ctx.translate(x,y);ctx.rotate(yaw-PI/2);ctx.scale(scale,scale);ctx.strokeStyle='#fff4c9';ctx.lineWidth=2.7;ctx.fillStyle='#0b5968';ctx.shadowColor='#16212e';ctx.shadowBlur=4;
 ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,13);ctx.lineTo(0,7);ctx.lineTo(-13,13);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
function paintMap(){
 paintSection();
 for(let id of ['pins','places'])Array.from($(id).children).forEach((el,i)=>el.classList.toggle('current',i===current));
 const mapCanvas=$('cityMap');
 if(portable&&mapCanvas.width!==1015){mapCanvas.width=1015;mapCanvas.height=688}
 let ctx=mapCanvas.getContext('2d');
 if(portable)ctx.setTransform(.5,0,0,.5,0,0);
 let [cx,cy,w]=mapAreas[mapArea],h=w*1375/2030,scale=2030/w;
 let left=cx-w/2,top=cy-h/2,x0=-left*scale,y0=-top*scale;
 for(const name of Object.keys(mapAreas))$('area-'+name).setAttribute('aria-pressed',String(name===mapArea));
 ctx.drawImage(atlas,(1200+left)*mapDensity,(720+top)*mapDensity,w*mapDensity,h*mapDensity,0,0,2030,1375);
 drawRoute(ctx,x0,y0,scale);storyMarker(ctx,x0,y0,scale);
 const pins=$('pins').children,places=$('places').children,marked=[];
 const size=max(224,$('mapFrame').clientWidth||350);
 // Give the current place and guide destinations priority in dense quarters.
 const order=[...new Set([current,1,11,14,22,31,29,30,6,8,18,12,13, ...sites.keys()])];
 for(let i of order){
   const [,x,z]=sites[i],U=(z-left)/w,V=(-x-top)/h;
   const out=U<0||U>1||V<0||V>1;
   const pin=pins[i];places[i].hidden=out;
   pin.hidden=out||U<.046||U>.954||V<.068||V>.932||marked.some(([a,b])=>hypot(a-U,(b-V)*1375/2030)*size<33);
   if(!pin.hidden){
     pin.style.left=U*100+'%';pin.style.top=V*100+'%';marked.push([U,V])
   }
 }
 const m=w<900?80:200;
 ctx.fillStyle='#342816';ctx.fillRect(67,1296,m*scale,10);ctx.font='bold 55px Arial';ctx.textAlign='center';ctx.fillText(m+' m',67+m*scale/2,1268);
 ctx.fillText('N ↑',1910,100);
 pointer(ctx,x0+p.z*scale,y0-p.x*scale,3.35)

}
function paintHUD(){
 let ctx=$('radar').getContext('2d');
 if(!atlas)return;
 ctx.drawImage(atlas,(1200+p.z-96)*mapDensity,(720-p.x-96)*mapDensity,192*mapDensity,192*mapDensity,0,0,386,386);
 let g=ctx.createRadialGradient(193,193,95,193,193,198);
 g.addColorStop(0,'#633b1700');g.addColorStop(1,'#70442599');ctx.fillStyle=g;ctx.fillRect(0,0,386,386);
 ctx.textAlign='center';ctx.font='bold 32px Georgia';ctx.fillStyle='#302318';ctx.fillText('N',193,39);
 drawRoute(ctx,193-p.z*386/192,193+p.x*386/192,386/192);storyMarker(ctx,193-p.z*386/192,193+p.x*386/192,386/192);
 pointer(ctx,193,193,1.61);
 ctx=$('comp').getContext('2d');ctx.clearRect(0,0,840,124);
 let heading=(yaw*180/PI+270)%360;g=ctx.createLinearGradient(0,0,840,0);
 for(let [t,c] of [[0,'#fff3d200'],[.22,'#fff3d2d9'],[.5,'#fff3d2'],[.78,'#fff3d2d9'],[1,'#fff3d200']])g.addColorStop(t,c);
 ctx.fillStyle=g;ctx.fillRect(0,66,840,2);ctx.textAlign='center';
 let dir=['N','NE','E','SE','S','SW','W','NW'];
 for(let i=floor(heading/5)-14;i<heading/5+15;i++){
  let x=420+(i*5-heading)*6.04;
  ctx.fillRect(x,66,i%9===0?3:2,i%9===0?17:i%3===0?12:6);
  if(i%9===0){ctx.font=i%18===0?'bold 34px Georgia':'23px Georgia';ctx.fillText(dir[((i/9)%8+8)%8],x,48)}
 }
 ctx.fillStyle='#ffda8b';ctx.beginPath();ctx.moveTo(420,59);ctx.lineTo(430,69);ctx.lineTo(420,91);ctx.lineTo(410,69);ctx.closePath();ctx.fill();routeCompass(ctx)
}
function openPanel(tab){
 clockOpen(false);
 clearInput();for(let s of ['options','information','chart','journal','quests'])$(s).hidden=s!==tab;
 $('panelTitle').textContent=tab==='chart'?'מפת ירושלים':tab==='options'?'תפריט':sites[current][0];$('story').textContent=sites[current][5];
 $('comparison').hidden=!(tab==='options'||tab==='information'&&(current===1||current===10));
 (tab==='options'?$('facade'):$('story')).after($('comparison'));
 if(tab==='journal')drawJournal();if(tab==='quests')writeQuest();panel.className=tab;
 if(tab==='information')roomSources(current);
 if(!panel.open)panel.showModal();if(tab==='chart'){mapArea=p.z>850?'east':'all';paintMap()}panel.scrollTop=0
}
function chooseRole(role,show=true){
 persona=role;
 for(let b of document.querySelectorAll('[data-role]'))b.setAttribute('aria-pressed',String(b.dataset.role===role));
 $('identity').textContent=role==='fighter'?'שמעון בן יהודה, לוחם ירושלמי בראשית המרד. כתונת צמר, גלימה קצרה עם ציציות וחרב בנדן לצד האבנט. צבעי הבגד ומראה הנדן הם פרשנות אמנותית.':'חנוך בן נתן, עולה רגל יהודי. כתונת ומעליה כסות בהירה עם ציציות ופתיל תכלת בארבע הכנפות. הגוון, האריגה והקשרים משוערים.';
 if(show){
  try{localStorage.setItem('house.persona',role)}catch{}
  panel.close();if(first)changeView(false);toast(role==='fighter'?'שמעון · לוחם יהודי':'חנוך · עולה רגל יהודי')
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
let pinch=null,drag=null,joy=null,dx=0,dz=0;
function clearInput(){keyboardSide=keyHeld=0;stickBasis=null;followTail=0;keys.clear();pinch=drag=joy=null;dx=dz=0;$('knob').style.transform=''}
addEventListener('blur',clearInput);
addEventListener('keydown',e=>{
 if(!$('load').hidden||stable.open||e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.code;
 if(!panel.open&&k==='KeyT'&&!e.repeat){clockOpen(clockMenu.hidden);return}
 if(!clockMenu.hidden&&k==='Escape'){clockOpen(false);return}
 if(!clockMenu.hidden&&e.target===$('hour'))return;
 if(panel.open){if(k==='KeyM'&&!e.repeat){e.preventDefault();panel.close()}return}
 if(k.startsWith('Arrow')||k==='Space')e.preventDefault();
 if(!e.repeat){
 if(k==='KeyC')toggleLook();
 if(k==='KeyR'){if(p.riding)trailSwitch();else if(tour)guideFoot(!tour.auto)}
 if(k==='KeyG')passageMenu();
 if(k==='KeyH')toggleRide();if(k==='KeyF')interact();if(k==='KeyJ')openPanel('journal');if(k==='KeyB')stories();
 if(k==='KeyM')openPanel('chart');if(k==='KeyV')cycleCamera();if(k==='KeyI')openPanel('information');
 if(k==='Escape'){if(speaking)endChat();else openPanel('options')}
 }
 keys.add(k)
});
addEventListener('keyup',e=>{if(keys.has(e.code))advanceSimulation();keys.delete(e.code)});
function zoom(newDistance){distance=clamp(newDistance,p.riding?2.82:2.12,8)}
canvas.onpointerdown=e=>{
 if(pinch)return;
 canvas.setPointerCapture(e.pointerId);
 let finger={id:e.pointerId,x:e.clientX,y:e.clientY};
 if(!drag){drag=finger;return}
 pinch={...finger,span:max(8,hypot(finger.x-drag.x,finger.y-drag.y)),start:distance}
};
canvas.onpointermove=e=>{
 if(!drag)return;
 if(pinch){
  let a=e.pointerId===pinch.id?pinch:e.pointerId===drag.id?drag:null;
  if(!a)return;a.x=e.clientX;a.y=e.clientY;
  if(!first)zoom(pinch.start*pinch.span/max(8,hypot(pinch.x-drag.x,pinch.y-drag.y)));
  return
 }
 if(drag.id!==e.pointerId)return;
 let speed=Number($('sensitivity').value)*(e.pointerType==='touch'?.006:.0043);
 yaw+=(drag.x-e.clientX)*speed;pitch=clamp(pitch+(e.clientY-drag.y)*speed,-1.12,1.14);drag.x=e.clientX;drag.y=e.clientY
};
canvas.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId){drag=pinch;pinch=null}
 else if(pinch?.id===e.pointerId)pinch=null
};
canvas.onwheel=e=>{e.preventDefault();zoom(distance+e.deltaY*.008)};
canvas.oncontextmenu=e=>e.preventDefault();
function joystick(e){
 if(joy!==e.pointerId)return;
 let r=$('stick').getBoundingClientRect(),x=e.clientX-r.left-.5*r.width,z=e.clientY-r.top-.5*r.height,k=max(hypot(x,z),r.width*.335);
 dx=x/k;dz=-z/k;$('knob').style.transform='translate('+dx*r.width*.29+'px,'+(-dz*r.width*.29)+'px)'
}
$('zone').onpointerdown=e=>{if(joy!==null)return;joy=e.pointerId;$('zone').setPointerCapture(joy);joystick(e)};
$('zone').onpointermove=joystick;
$('zone').onlostpointercapture=()=>{joy=null;stickBasis=null;dx=dz=0;$('knob').style.transform=''};
const down=(a,b)=>keys.has(a)||keys.has(b)?1:0;
function camera(aspect){
 const [reach,lift,dip,scale]=first?lenses.first.shape:cameraShape();
 let fh=aspect<.8?.906:aspect<1.2?.76:.62;
 if(first&&current===1&&aspect<.82)fh=max(fh,min(1.51,.616/aspect));
 if(current===1){
  const spread=clamp((p.z-10)/16,0,1);
  fh=mix(fh,max(fh,first?.845:.809,min(1.83,.791/aspect)),spread)
 }
 if(p.riding)fh*=1+smooth(3,11,p.pace)*.093;
 fh*=scale;
 let tilt=clamp(pitch,-.86,.385),d=first?0:(distance+(p.riding?.25:0))*reach;
 if(!first&&aspect<.78&&current!==1)d*=mix(.827,1,smooth(.5,.78,aspect));
 if(!first&&p.riding&&aspect<.84&&lens==='follow'){
   const breadth=abs(sin(yaw-p.heading));
   d=max(d,(.82+1.04*breadth)/(fh*aspect))
 }
 let offH=p.riding?max(.54,1.31+d*(.079-tilt)):max(.61,1.01+d*(.161-tilt));
 if(current===1&&!p.riding)offH=d*max(.137,.458-tilt);
 let pivot=p.riding?2.03:1.58,X=p.x,Y=p.y+pivot,Z=p.z;
 let dist=d*cos(tilt*.66),shoulder=.245*d*clamp((p.z-7)/16,0,1)*clamp((32-abs(p.x))/10,0,1)*clamp((49-p.z)/9,0,1);
 if(!first&&!p.riding&&p.x< -321&&p.x> -855&&abs(p.z-pilgrimZ(p.x))<3)shoulder=.081*d;
 let vx=-sin(yaw)*dist+cos(yaw)*shoulder,vz=cos(yaw)*dist+sin(yaw)*shoulder;
 // Lift the camera and tip it back toward the street. The collision ray
 // follows the entire diagonal from the player's shoulders, including its vertical span.
 let targetH=p.y+offH+d*lift;
 if(!first){
  let n=ceil(hypot(vx,vz,targetH-p.y-pivot)/.15);
  for(let i=1;i<=n;i++){
   let t=i/n,x=p.x+t*vx,z=p.z+t*vz,y=mix(p.y+pivot,targetH,t);
   if(!valid(x,z,y-.37,.14)||y<height(x,z,p.y)+.16)break;X=x;Z=z;Y=y
  }
 }
 let show=!first&&hypot(X-p.x,Z-p.z)>(p.riding?2.07:1.56)&&pitch<(p.riding?.39:.55);
 if(!show){X=p.x;Y=p.y+(p.riding?2.39:1.62)+.02*p.gait*sin(2*p.phase);Z=p.z}
 else {Y=max(p.y+.22,Y)+p.gait*.009*sin(p.phase*2-.62)}
 if(p.riding&&!show){
   X+=sin(p.heading)*.185; Z-=cos(p.heading)*.185; Y+=.035*cos(p.phase*2)*p.gait+.038*p.grade
 }
 let viewPitch=show?clamp(pitch-dip,-1.36,1.14):pitch;
 if(show&&p.riding&&lens==='follow')viewPitch-=.068*abs(sin(yaw-p.heading));
 return [camAt(X,Y,Z,yaw,viewPitch,fh,aspect),show]
}
const clockMenu=$('clockPanel');
function clockOpen(on){
 clockMenu.hidden=!on;$('clock').setAttribute('aria-expanded',String(on));
 if(on)clearInput()
}
let displayed='';
function clockFace(){
 let i=floor(hour*60+.000001),s=hhmm(i),stamp=times.day+'_'+i+'_'+flow+(flow?local.sec:'');
 if(displayed===stamp)return;displayed=stamp;
 $('clockValue').textContent=s;$('hour').value=i;$('hour').setAttribute('aria-valuetext',s);
 $('phase').textContent=(flow?'ירושלים · ':'זמן ידני · ')+s+(flow?':'+String(local.sec%60).padStart(2,'0'):'');
 $('sunTimes').textContent='זריחה '+hhmm(times.rise)+'   ·   שקיעה '+hhmm(times.set);
 $('clock').classList.toggle('night',hour*60>times.set||hour*60<times.rise);
 $('clock').classList.toggle('manual',!flow);
 $('flow').textContent=flow?'עצירת השעון':'חזרה לזמן אמת בירושלים';
 Array.from(document.querySelectorAll('[data-minute]')).forEach((b,j)=>{
   let m=round([times.rise,times.noon,times.set,(times.set+138)%1440][j]);b.dataset.minute=m;b.classList.toggle('chosen',!flow&&m===i)
 })
}
function chooseTime(minute){
 flow=false;hour=(Number(minute)+.00001)/60;prev='';clockFace()
}
$('clock').onclick=()=>clockOpen(clockMenu.hidden);
$('timeClose').onclick=()=>clockOpen(false);
$('hour').oninput=e=>chooseTime(e.target.value);
$('flow').onclick=()=>{flow=!flow;if(flow)hour=liveTime();skyStamp=-1;clockFace()};
for(let b of document.querySelectorAll('[data-minute]'))b.onclick=()=>chooseTime(b.dataset.minute);
document.addEventListener('pointerdown',e=>{if(!clockMenu.hidden&&!clockMenu.contains(e.target)&&!$('clock').contains(e.target))clockOpen(false)},true);
function chooseModel(which){
 variant=which;
 for(let b of document.querySelectorAll('[data-variant]'))b.setAttribute('aria-pressed',String(Number(b.dataset.variant)===which));
 $('reading').textContent=which===1?'פתח האולם ברוחב 20 אמה ובגובה 40. מעליו חמש קורות עץ ונדבכי אבן. רוחב גוף הבית 70 אמה.':'פתח האולם ברוחב 25 אמה ובגובה 70. לוחות זהב מכסים את רוב החזית. רוחב גוף הבית 60 אמה.';
}
$('facade').onclick=()=>{changeView(true);visit(1)};
const closeups={
 produce:[-58.946,-355.06,-1.628,-.56],
 nikanor:[.7,53.4,-.035,.264],
 vine:[0,2.22,0,.844],
 basin:[-12.3,6.47,-2.516,-.363],
 north:[23.35,-46.22,-2.42,.607],
 plaque:[6.35,115.07,0,-.346]
};
$('ridgeRide').onclick=()=>rideFromGate(true);
$('ridgeGate').onclick=()=>visit(11);
$('ridgeFord').onclick=()=>visit(12);
$('ridgeOlives').onclick=()=>visit(13);
$('ridgeSummit').onclick=$('olivet').onclick=ridgeView;
for(let b of document.querySelectorAll('[data-spot]'))b.onclick=()=>inspectPlace(b.dataset.spot);
function inspectPlace(id){
 endThread();cancelRelay();stopScan();sealTarget="";let [x,z,a,beta]=closeups[id];if(innerBounds(x,z))setAccess(true);
 stopTour();resetMotion();dismount(false);p.pace=0;endChat();changeView(true);yaw=a;pitch=beta;p.x=x;p.z=z;p.heading=a;p.gait=0;p.y=height(x,z);distance=4.45;
 if(panel.open)panel.close();updatePlace();paintHUD();if(innerBounds(x,z))toast('סיור חופשי בדגם')
};
for(let b of document.querySelectorAll('[data-variant]'))b.onclick=()=>{
 chooseModel(Number(b.dataset.variant));
 if(current===1||current===10){
  if(!valid(p.x,p.z,height(p.x,p.z)))visit(1);
  else panel.close()
 }else {changeView(true);visit(1)}
 prev='';skyStamp=-1;
 toast(variant===1?'חזית המקדש לפי מסכת מידות':'חזית המקדש לפי יוסף בן מתתיהו')
};
let meterCount=0,meterStart=0,meterActors=0,meterRender=0;
let lastClock=0,last=0,simMark=0,prev='',sleep=0,frameCost=0;
// Clock the physical simulation independently from the rasterizer. Never repay
// background time as motion. Use short substeps for low refresh rate devices.
function advanceSimulation(){
 const now=performance.now();
 if(!simMark||document.hidden||panel.open){simMark=now;return}
 let dt=clamp(.001*(now-simMark),0,.32);
 if(dt<.004)return;
 simMark=now;
 let n=ceil(dt/.068);
 for(let j=0;j<n;j++){
  time+=dt/n;move(dt/n);fordCheck();walkers(p,dt/n,time);updateTour()
 }
 tickSeal();updateJourney()
}
document.addEventListener('visibilitychange',()=>simMark=performance.now());
panel.addEventListener('close',()=>{simMark=meterStart=performance.now();meterCount=meterActors=meterRender=0});
$('showFPS').onchange=()=>{$('fps').hidden=!$('showFPS').checked;meterStart=performance.now();meterCount=meterActors=meterRender=0};
let graphics=null,framesShown=0;

function rememberBoot(active){
 try{if(active)sessionStorage.setItem(bootKey,String(Date.now()));else sessionStorage.removeItem(bootKey)}catch{}
}
function changeRenderer(){
 // On mobile the compact source stays resident. The simulation, clock,
 // quests and input survive GPU failure without reloading the document.
 const old=canvas;
 if(!cells.values().next().value?.v){
   houseLaunch.error('התצוגה נעצרה. אפשר להמשיך במצב תאימות.');return false
 }
 const copy=old.cloneNode();copy.width=1;copy.height=1;
 for(let key of ['onpointerdown','onpointermove','onlostpointercapture','onwheel','oncontextmenu'])copy[key]=old[key];
 old.replaceWith(copy);canvas=copy;old.width=old.height=1;
 const gl=graphics;graphics=null;gpu=false;uploadMaterials=null;districtStream.recover();splitBatches=true;liveShadows=false;
 try{if(gl&&!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 clearInput();prev='';sleep=0;
 render=software(canvas);return true
}
function setupView(){
 if(!safeView){
   try{
     graphics=canvas.getContext('webgl2',{alpha:false,antialias:!portable,powerPreference:portable?'default':'high-performance'});
     if(graphics){
       const target=canvas;
       target.addEventListener('webglcontextlost',event=>{
         event.preventDefault();
         if(target===canvas&&gpu&&changeRenderer())toast('מצב תאימות פעיל')
       });
       render=hardware(graphics);gpu=true;
       if(graphics.isContextLost())throw Error('Lost during init');
       return
     }
   }catch(err){console.warn('Graphics recovery',err);if(!changeRenderer())throw err;return}
 }
 render=software(canvas)
}
function revealWorld(){
 if(houseLaunch.failed)return;
 if(typeof performance.mark==='function')performance.mark('house-playable');
 const splash=$('load');
 splash.classList.add('done');
 if(districtStream.active)districtStream.begin();
 if(!portable&&!explicitSilence&&!document.hidden)unlockAudio();
 setTimeout(()=>{if(!houseLaunch.failed)splash.hidden=true},340);
}
function loop(now){
 if(houseLaunch.failed)return;
 try{frame(now)}catch(err){
   console.error(err);
   if(districtStream.undo()){requestAnimationFrame(loop);return}
   if(gpu&&changeRenderer()){requestAnimationFrame(loop);return}
   houseLaunch.error('הצגת העיר נקטעה. אפשר לנסות שוב.')
 }
}
function frame(now){
 let dt=clamp((now-last)*.001,.001,.23);last=now;
 if(stable.open&&framesShown){studioFrame(now);requestAnimationFrame(loop);return}
 if(!document.hidden)readPad();
 if(!document.hidden&&(!panel.open||!framesShown)){
  illuminate(flow?liveTime():hour);clockFace();
  advanceSimulation();
  let moving=drag||keys.size||joy!==null||p.gait>.025;
  let key=[innerWidth,innerHeight,quality,lens,first,distance,yaw,pitch,p.x,p.z,blendFrom?time:0].join('_');
  if(key!==prev||moving||now>=sleep){
   prev=key;sleep=now+(gpu?0:120);
   let w=innerWidth,h=innerHeight;
   let maxpx=gpu?(quality==='low'?720000:quality==='high'?3800000:2100000*level):(quality==='low'?225000:quality==='high'?1450000:moving?414000:1130000);
   if(portable)maxpx=gpu?(quality==='high'?1440000:quality==='low'?440000:960000*level):min(maxpx,moving?168000:370000);
   if(safeView)maxpx=min(maxpx,moving?123000:268000);
   let scale=min(devicePixelRatio,sqrt(maxpx/(w*h))),W=round(w*scale),H=round(h*scale);
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   const started=performance.now();
   const [cam,show]=camera(w/h),parts=visible(cam),a=performance.now(),figures=actors(p,time,cam,show),b=performance.now();
   render(cam,parts,figures,time);
   if(gpu&&framesShown<3){
     graphics.flush();
     if(graphics.isContextLost()||graphics.getError()!==graphics.NO_ERROR)throw Error('No first frame')
   }
   if(++framesShown===1){
     $('loadProgress').style.setProperty('--amount',1);$('loadProgress').setAttribute('aria-valuenow','100');
     $('loadPhase').textContent='ברוכים הבאים לירושלים';
     requestAnimationFrame(()=>requestAnimationFrame(revealWorld))
   }
   if(framesShown===4)rememberBoot(false);
   if($('showFPS').checked){
    meterCount++;meterActors+=b-a;meterRender+=performance.now()-b;
    if(now-meterStart>=1000){
      $('fps').textContent=(gpu?'WebGL 2':'CPU')+' · '+round(meterCount*1000/(now-meterStart))+' FPS · '+W+'×'+H+'\nActors '+(meterActors/meterCount).toFixed(1)+' ms · Draw JS '+(meterRender/meterCount).toFixed(1)+' ms';
      if(gpu){
        const triangles=parts.reduce((sum,o)=>sum+o.count,0)/3;
        $('fps').textContent+='\nCity '+(staticMeshBytes/1e6).toFixed(1)+' MB · '+round(triangles/1000)+'k tris'
      }
      meterStart=now;meterCount=meterActors=meterRender=0
    }
   }
   paintHUD();
   if(districtStream.active)districtStream.tick(performance.now()-started,moving,dt);
   if(gpu&&quality==='auto'&&moving){
     frameCost=mix(frameCost,dt*1000,.075);
     if(frameCost>44&&level>.4){level=level===1?.72:level>.7?.49:.34;frameCost=26}
     else if(frameCost>74&&level>.18){level=.178;frameCost=48}
     else if(frameCost<21&&level<1){level=level<.3?.34:level<.47?.49:level<.7?.72:1;frameCost=36}
   }
  }
 }
 lastClock=now;requestAnimationFrame(loop)
}
async function start(){
 function phase(step,label){
   const amount=step<10?[2,14,32,48,76,89][step]:step;
   $('loadProgress').style.setProperty('--amount',amount/100);$('loadProgress').setAttribute('aria-valuenow',amount);
   $('loadPhase').textContent=label;
   return new Promise(resolve=>{
     const backup=setTimeout(resolve,120);
     requestAnimationFrame(()=>{clearTimeout(backup);setTimeout(resolve,0)})
   })
 }
 if(houseLaunch.failed)return;
 if(portable){
   rememberBoot(true);
   addEventListener('pagehide',()=>rememberBoot(false))
 }
 if(safeView){
   const info=$('compatInfo');info.hidden=false;
   $('fullLaunch').href='?gpu=1'+location.hash;
 }
 let quick=false;
 if(canStream){
   try{
     await phase(1,'מכינים את הדרך');
     await districtStream.open(phase);quick=true
   }catch(err){
     console.warn('Returning to procedural scenery',err);
     districtStream.reset()
   }
 }
 if(!quick){
 await districtStream.classic();
 refineSculpt();
 await phase(1,'אבן, אריגים וצמחייה');
 surfaces();sky=atmosphere();
 await phase(2,'הר הבית והחצרות');
 temple();
 await phase(3,'רחובות העיר והרי ירושלים');
 for(const [pct,title] of citySteps())if(portable)await phase(pct,title);
 placeLamps();finalize();
 }
 await phase(4,'אור, צל ותושבים');
 illuminate(hour,true);populate();charts();chooseModel(1);westStart();
 await phase(5,safeView?'הכנת תצוגה במצב תאימות':'הכנת התצוגה');
 setupView();if(gpu)rememberBoot(true);
 let savedRole;
 try{savedRole=localStorage.getItem('house.persona')}catch{}
 chooseRole(savedRole==='fighter'?'fighter':'pilgrim',false);setAccess(false);
 function enterLocation(){
 if(location.hash==='#fighter'||location.hash==='#pilgrim'){
  westStart();chooseTime(545);chooseRole(location.hash.slice(1));distance=3.22;pitch=-.074
 }
 if(stable.open)stable.close();
 if(location.hash==='#pasture'){chooseTime(549);startEastRide(false)}
 if(location.hash==='#vineyards'){chooseTime(555);startEastRide(true)}
 if(location.hash==='#well'){chooseTime(555);visit(31)}
 if(location.hash==='#produce'){chooseTime(828);inspectPlace('produce')}
 if(location.hash==='#nikanor'){chooseTime(519);inspectPlace('nikanor')}
 if(location.hash==='#ridge'){chooseTime(477);ridgeView()}
 if(location.hash==='#contours'){chooseTime(532);visit(12);requestAnimationFrame(()=>openPanel('chart'))}
 if(location.hash==='#passages')requestAnimationFrame(passageMenu);
 if(location.hash==='#voices')takePassage(3,true);
 if(location.hash==='#pilgrims')takePassage(0,true);
 if(location.hash==='#ascent')takePassage(0);
 if(location.hash==='#west'){chooseTime(545);westStart(true)}
 if(location.hash==='#roof'){chooseTime(538);beginTour(5)}
 if(location.hash==='#fountain'){chooseTime(573);visit(24)}
 if(location.hash==='#street'){chooseTime(522);streetStart()}
 if(location.hash==='#temple'){chooseTime(554);streetStart(true)}
 if(location.hash==='#quests'){chooseTime(542);requestAnimationFrame(stories)}
 if(location.hash==='#courier')startThread();
 if(location.hash==='#letter'){chooseTime(542);startObjective()}
 if(location.hash==='#mystery'){chooseTime(548);westStart();requestAnimationFrame(openMystery)}
 if(location.hash==='#sanctuary'){chooseTime(538);changeView(false);visit(1)}
 if(location.hash==='#studio'){chooseTime(561);inspectRider()}
 if(location.hash==='#ford'||location.hash==='#canter')chooseSeason('rain');
 if(location.hash==='#summer'){chooseSeason('summer');chooseTime(541);visit(13);p.x=roadEast(526);p.y=height(p.x,p.z);yaw=p.heading=PI/2+.17;pitch=-.29;changeView(true)}
 if(location.hash==='#festival'){feast=$('festival').checked=true;chooseTime(543);westStart()}
 if(location.hash==='#ford'){
   chooseTime(563);visit(12);changeView(false);p.z=327.3;p.x=roadEast(p.z);p.y=height(p.x,p.z);
   yaw=p.heading=atan2(roadEast(336)-p.x,-8.7);pitch=-.18;distance=3.76
 }
 if(location.hash==='#pools'){chooseTime(534);visit(18)}
 if(location.hash==='#dam'){chooseTime(641);visit(19)}
 if(location.hash==='#court'){chooseTime(613);visit(20)}
 if(location.hash==='#artisans'){chooseTime(588);visit(21)}
 if(location.hash==='#north'){chooseTime(564);beginTour(2)}
 if(location.hash==='#market'){chooseTime(565);visit(16);pitch=-.184}
 if(location.hash==='#jug'){
   chooseTime(565);visit(16);p.x=-858.16;p.z=-153.77;p.y=height(p.x,p.z);
   yaw=p.heading=PI+.035;pitch=-.392
 }
 if(location.hash==='#road'){chooseTime(551);visit(5);changeView(false);pitch=-.13;distance=3.19}
 if(location.hash==='#saddle'){chooseTime(588);rideFromGate(false)}
 if(location.hash==='#canter'){
   chooseTime(547);rideFromGate(true);running=true;$('run').classList.add('on')
 }
 if(location.hash==='#walk')beginTour(0);
 if(location.hash==='#house')beginTour(1);
 if(location.hash==='#grove'){visit(13);changeView(false);toggleRide();if(p.riding)trailSwitch(1)}
 if(location.hash==='#ride'||location.hash==='#trail')rideFromGate(location.hash==='#trail');
 }
 enterLocation();addEventListener('hashchange',enterLocation);
 lastClock=performance.now();simMark=lastClock;loop(lastClock);
 setInterval(()=>{if(!document.hidden&&!panel.open&&!stable.open&&performance.now()-simMark>24)advanceSimulation()},20)
}
addEventListener('DOMContentLoaded',()=>start().catch(err=>{
 console.error(err);houseLaunch.error('טעינת העיר נקטעה. אפשר לנסות שוב.')
}),{once:true});
