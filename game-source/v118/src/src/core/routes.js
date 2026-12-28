// routes.js
'use strict';
// Each bend is a traversable point, in order. No position changes after starting.
const routes=[
 {start:6,angle:PI/2,label:'מהבריכות בדרום אל המקדש',nodes:[
 [-859,roadZ,'פנייה לכיכר השוק',2.2],[-859,-154.61,'שולחן המידות',1.54],[-859,roadZ,'חזרה לרחוב המדורג',2.1],
 ...[-815,-782,-727,-693,-652,-586,-547,-498,-432,-390,-350].map(x=>[x,pilgrimZ(x),x===-693?'דרך עולי הרגל':'הרחוב המדורג',2.67]),[-312,roadZ,'סוף השוק',3.1],[-312,-56,'מדרגות שערי חולדה',3.1],
 [-278,-56,'השער הכפול',2.13],[-179,-56,'המעבר המקורה',2.11],
 [-179,116,'מזרח הר הבית',3.19],[0,116,'פתח הסורג',3.25],[0,91,'עזרת הנשים',2.1],
 [0,48,'מדרגות שער ניקנור',3],[0,31,'עזרת ישראל',2],
 [5,27,'תצפית על המקדש',2.3]]},
 {start:7,angle:0,label:'ביקור בבית בעיר העליונה',nodes:[
 [-55,-472,'פנייה לסמטה',1.8],[-45,-472,'דלתות הבית',1.06],
 [-35,-472,'החצר ובור המים',1.25],[-35,-478.51,'רצפת הפסיפס',1.04]]},
 {start:18,angle:PI,label:'הבריכות ובית החצר',nodes:[
 [245.5,54.8,'המדרגות אל המים',1.14],[245.5,39,'עלייה מן הבריכה',1.2],[272.25,39,'הכניסה לסכר',1.35],
 [272.25,48,'הסכר',1.48],[272.25,69,'פיר המים',1.4],[272.25,98,'הגדה המזרחית',1.3],
 [211,98,'היציאה הדרומית',1.54],[211,103,'מסביב לחומה',1.32],[248,103,'חצר האגנים',1.1],[248,114.5,'החצר הפנימית',1.2]]},
 {start:22,angle:PI,label:'דרך הגשר',nodes:[[-55,-301,'הכניסה לגשר',3.5],[-55,-155,'שער ההר',2.8],[-55,-117,'הסטיו המערבי',3.5],[-55,116,'המזרח',3.55],[0,116,'פונים אל ההיכל',2.6],[0,91,'עזרת הנשים',2.3],[0,48,'שער ניקנור',2.2],[0,31,'ראש המעלות',2],[5,27,'תצפית על המקדש',2.4]]},
 {start:22,angle:PI,label:'בית המזרקה',nodes:[[-55,-303,'לפני הגשר',2],[-71,-303,'פנייה דרומה',2],[-143,-303,'במורד הגיא',2],[-143,-276,'הכניסה לחצר',1.45],[-143,-266,'פתח החצר',1.8],[-143,-248,'החצר',1.8],[-139,-248,'המזרקה',1.6]]},
 {start:22,angle:0,label:'גג האורגים',nodes:[[-55,-375,'פנייה במדרגות',1.5],[-76,-375,'ראש המדרגות',1.1],[-79,-355,'חוצים את הגג',1.4],[-79,-346,'תצפית מעל הגגות',1.8]]}
];
let tour=null;
function beginTour(i){
 let route=routes[i];visit(route.start);endChat();
 yaw=route.angle;p.heading=yaw;pitch=-.08;changeView(true);
 tour={route,at:0};updateTour();toast('עקוב אחרי הסימון הזהוב במצפן')
}
function stopTour(){
 if(tour?.auto&&typeof p!=='undefined')p.pace=0;
 tour=null;$('waypoint').hidden=true
}
function guideFoot(on){
 if(!tour||tour.race)return;
 if(on&&tour.waiting){const n=townsfolk[tour.waiting];if(hypot(n.x-p.x,n.z-p.z)<3.15){if(!speaking){conversationalist=n;interact()}return}tour.waiting=null}
 if(on&&p.riding){toast('יש לרדת מהסוס כדי לצאת להליכה');return}
 if(on&&typeof speaking!=='undefined'&&speaking)endChat();
 if(tour.auto&&!on)p.pace=0;
 tour.auto=!!on;tour.idle=0;
 if(on){stickBasis=null;p.turn=0}
 syncGuide()
}
function syncGuide(){
 const b=$('autoFoot');b.hidden=!tour||!!tour.race;
 if(b.hidden)return;
 b.textContent=tour.auto?'עצירה':'הליכה';
 b.setAttribute('aria-pressed',String(!!tour.auto));
 b.title=tour.auto?'השהיית הליכה אוטומטית':'הליכה אוטומטית ליעד'
}
function updateTour(){
 if(!tour)return;
 let {nodes}=tour.route;
 let [x,z,label,r]=nodes[tour.at],d=hypot(p.x-x,p.z-z);
 if(tour.lastHUD!==tour.at){syncGuide();tour.lastHUD=tour.at}
 if(d<=(tour.auto ? .052 : r)){
  if(tour.story&&meetPilgrim(tour.at))return;
  if(tour.auto){p.pace=0;p.turn=0}
  tour.at++;note(587,698,.19,.036);
  if(tour.at>=nodes.length){
    const finished=tour;
    stopTour();toast('הגעת ליעד · '+label);
    if(finished.story==='lost')finishProcession();
    if(finished.route===routes[0]||finished.route===routes[3]||finished.story==='west'){yaw=p.heading=-.18;pitch=.28;manualLook=1.6}
    if(label==='רצפת הפסיפס')pitch=-.91;
    return
  }
  return updateTour()
 }
 let text=label+' · '+ceil(d)+' מ׳';
 if($('nextTurn').textContent!==text)$('nextTurn').textContent=text;
 $('waypoint').hidden=false;
 let a=deltaTurn(yaw,atan2(x-p.x,p.z-z));
 $('bearing').style.transform='rotate('+a+'rad)';tour.bearing=a;
}
function drawRoute(ctx,X,Z,s){
 if(!tour)return;
 let {nodes}=tour.route;
 ctx.save();ctx.translate(X,Z);ctx.scale(s,s);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(let [w,c] of [[5,'#55320d'],[3,'#ffda70']]){
   ctx.beginPath();ctx.moveTo(p.z,-p.x);
   for(let j=tour.at;j<nodes.length;j++)ctx.lineTo(nodes[j][1],-nodes[j][0]);
   ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()
 }
 let [u,v]=nodes[tour.at];ctx.beginPath();ctx.arc(v,-u,4.2,0,TAU);ctx.strokeStyle='#653712';ctx.fillStyle='#ffdc78';ctx.lineWidth=1.41;ctx.fill();ctx.stroke();ctx.restore()
}
function routeCompass(ctx){
 if(!tour)return;
 let x=420+clamp(tour.bearing*346.07,-367,367);
 ctx.save();ctx.translate(x,69);ctx.rotate(PI/4);ctx.fillStyle='#ffce62';ctx.strokeStyle='#6b370e';ctx.lineWidth=2;ctx.fillRect(-9,-9,18,18);ctx.strokeRect(-9,-9,18,18);ctx.restore()
}

;
