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
 // Prebuilt packs carry no house code, so the open doors come from a list baked from the full city.
 if(canStream)fetch('doorways.json?v=73').then(r=>r.json()).then(d=>{if(!window.__doorways)window.__doorways=d}).catch(()=>{});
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
 illuminate(hour,true);populate();charts();chooseModel(2);siloamStart();
 await phase(5,safeView?'הכנת תצוגה במצב תאימות':'הכנת התצוגה');
 setupView();if(gpu)rememberBoot(true);
 let savedRole;
 try{savedRole=localStorage.getItem('house.persona')}catch{}
 chooseRole('pilgrim',false);setAccess(false);
 function enterLocation(){
 if(location.hash==='#fighter'||location.hash==='#pilgrim'){
  westStart();chooseTime(545);chooseRole(location.hash.slice(1));distance=3.22;pitch=-.074
 }
 if(stable.open)stable.close();
 const byLink=(at)=>{
  const place={huldah:4,pools:6,market:16,glass:59}[at];
  if(place!==undefined){chooseTime(600);visit(place)}
  else if(at==='caravan'){chooseTime(600);visit(12);window.__toCaravan=true;if(window.__caravan?.on)__caravan.go()} // caravan.js takes the player to the camels
  else if(/^sail-/.test(at))window.__sail?.go(at.slice(5));
  else if(at){let n=0;const go=()=>{const s=(window.__landSites||[]).find(s=>s.id===(/^theatre/.test(at)?'caesarea':at));if(s&&!s.outside_terrain&&window.travelLand){chooseTime(600);travelLand(s.he,s.lat,s.lon);window.__linkWait=false;window.__arriveAt=at}else if(n++<240)setTimeout(go,250);else window.__linkWait=false};window.__linkWait=true;go()}};
 byLink(__at());if(!enterLocation.on){enterLocation.on=true;addEventListener('hashchange',()=>{if(__at()&&!window.__arriving&&!window.__battle?.on)byLink(__at())})} // a link opened while the game is already open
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
 setDate(cal.m,cal.d);assignGroups();stockBeasts();placeFlocks();placeStrays();placeBeggars();placeTolls();placeFeastSpots();placeChangers();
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
 if(location.hash==='#mansion'){chooseTime(565);visit(15)}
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
 setInterval(()=>{if(!document.hidden&&!panel.open&&!stable.open&&performance.now()-simMark>48)advanceSimulation()},40)
}
addEventListener('DOMContentLoaded',()=>start().catch(err=>{
 console.error(err);houseLaunch.error('טעינת העיר נקטעה. אפשר לנסות שוב.')
}),{once:true});

;
