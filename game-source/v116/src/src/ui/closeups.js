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
