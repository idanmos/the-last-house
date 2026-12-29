// motion.js
'use strict';
// The trail is optional. A single steering input cancels the reins assist.
// Steering follows a point ahead of the horse, never snapping it to a spline.
// The mounts. walk, fast: metres a second; turn: radians a second standing, round: how wide it turns at speed; push, grip: how it gathers and loses speed;
// size: against the horse; tall: room it needs with its rider; pivot, eye: the camera's and the rider's own height; far: the camera's distance; stride, cycle: steps; feet: side, hind, fore; tone, loud: hooves
const MOUNTS={
 horse:{he:'הסוס',walk:4.12,fast:10.84,turn:2.2,round:6.8,push:4.94,grip:8.65,size:1,tall:2.52,pivot:2.03,eye:2.39,far:5.47,stride:v=>strideLength(v),cycle:(v,i)=>hoofCycle(v,i),reach:v=>reachAt(v),feet:[.171,-.627,.684],tone:1,loud:1,came:5.6},
 donkey:{he:'החמור',walk:2.35,fast:4.7,turn:2.7,round:5.4,push:3.4,grip:7,size:.74,tall:2.15,pivot:1.68,eye:1.98,far:4.6,stride:v=>.74*strideLength(v/.74),cycle:(v,i)=>hoofCycle(v/.74,i),reach:v=>.74*reachAt(v/.74),feet:[.127,-.464,.506],tone:1.34,loud:.62,came:3.4},
 camel:{he:'הגמל',walk:3.05,fast:7.4,turn:1.25,round:4.3,push:2.6,grip:4.4,size:1.22,tall:3.25,pivot:2.72,eye:3.02,far:6.7,stride:v=>window.__caravan.stride(v),cycle:(v,i)=>window.__caravan.step(v,i),reach:()=>.4,feet:[.12,-.6,.53],tone:.7,loud:.42,came:4.2},
};
const mountOf=q=>MOUNTS[(q||p).mount]||MOUNTS.horse;
let trailEnd=744,trailSign=0,freeLook=0,waitOnTrail=0,restingHorse=null,rideReady=0;
const pad={x:0,y:0,dash:false,buttons:[],lookX:0,lookY:0};
const footfalls=[],particles=[];
let autoLook=true,stickBasis=null,followTail=0,manualLook=0,lastStick=0;
// The preset describes the camera boom, relative lift, downward angle, field scale, and how far it stands to the side of the player.
// still: the camera keeps its direction and the player runs about in front of it, as in a broadcast of a match.
// Short easing keeps a second tap continuous in the middle of a move.
const lenses={
 follow:{name:'מעקב מוגבה',shape:[1,.127,.093,1,1]},
 close:{name:'מעל הכתף',shape:[.6,.04,.03,.96,2.4]},
 wide:{name:'מבט רחב',shape:[1.51,.268,.254,1.13,0]},
 field:{name:'מבט שידור',still:true,shape:[2.4,.42,.47,.74,0]},
 low:{name:'מבט נמוך',shape:[1.05,-.27,-.2,1.06,.8]},
 high:{name:'מבט מלמעלה',shape:[1.46,1.30,.828,1.025,0]},
 first:{name:'גוף ראשון',shape:[1,0,0,1,0]},
 manual:{name:'מבט ידני',still:true,shape:[1,.127,.093,1,0]}
};
const cameraOrder=Object.keys(lenses).filter(k=>k!=='manual'); // what the button goes through: every press looks different
let lens='follow',lastOutside='follow',lastAuto='follow',blendFrom=null,blendAt=0;
function cameraShape(){
 const dst=lenses[lens].shape;
 if(!blendFrom)return dst;
 const t=smooth(0,.29,time-blendAt);
 if(t>=1){blendFrom=null;return dst}
 return dst.map((v,i)=>mix(blendFrom[i],v,t))
}
function updateCameraControl(){
 const title='מצלמה · '+lenses[lens].name+' · הבא בתור '+lenses[nextLens()].name;
 const button=$('cameraSwitch');
 button.classList.toggle('on',autoLook);button.title=title+' (V)';button.setAttribute('aria-label',title);
 $('cameraIcon').setAttribute('href','#cam-'+lens);$('cameraSelect').value=lens
}
function nextLens(){const next=cameraOrder[(cameraOrder.indexOf(lens)+1)%cameraOrder.length];return next==='first'&&window.__flight?.on?cameraOrder[0]:next} // the bird is always seen from outside
function setLens(mode,announce=true,animate=true){
 if(!Object.hasOwn(lenses,mode))return;
 const switchingEyes=first||mode==='first';
 blendFrom=animate&&!switchingEyes?cameraShape():null;blendAt=time;
 if(mode!=='first')lastOutside=mode;
 if(!lenses[mode].still)lastAuto=mode;
 const prevFollow=autoLook;
 lens=mode;first=mode==='first';autoLook=!lenses[mode].still;
 if(prevFollow!==autoLook)stickBasis=null;
 manualLook=followTail=0;
 updateCameraControl();
 if(announce)toast(lenses[mode].name+(autoLook?'':' · גררו כדי להביט סביב'))
}
function userCamera(mode){
 // Finish the temporary quest view before applying the player's explicit choice.
 if(typeof lookingFromRoof!=='undefined'&&lookingFromRoof)stopScan();
 if(mode!=='manual'&&!window.__flight?.on)pitch=mode==='first'?-.009:p.riding?-.088:-.049;
 setLens(mode)
}
function cycleCamera(){userCamera(nextLens())}
function toggleLook(){userCamera(autoLook?'manual':lastAuto)}
// The movement pad has its own analog response. Ease only keyboard steering.
let keyboardSide=0,keyHeld=0;
function keyTurnGain(side,dt){
 if(side!==keyboardSide){keyHeld=0;keyboardSide=side}
 if(!side)return 1;
 const gain=.79+.15*smooth(0,.15,keyHeld+.5*dt);
 keyHeld+=dt;return gain
}
// Capture one reference frame per stick stroke. The following camera must
// not feed its own rotation back into the movement vector.
function aimFromStick(a,b,walking){
 let angle=atan2(a,b);
 if(abs(angle)<PI/2)angle*=.6+.4*abs(angle)/(PI/2); // a little to the side turns only a little; straight to the side is still a quarter turn
 if(!autoLook||!walking){stickBasis=null;return yaw+angle}
 if(stickBasis===null)stickBasis=yaw;
 // Returning a turned stick to the forward sector takes over the heading.
 // The stick can then command a new turn without ever lifting a finger.
 if(abs(angle)<.125&&abs(lastStick)>=.125&&abs(deltaTurn(stickBasis,yaw))>.23)stickBasis=yaw;
 lastStick=angle;
 return stickBasis+angle
}
function followMovement(dt,walking,looking){
 if(!autoLook)return;
 if(walking)followTail=.83;
 if(looking){manualLook=1.05;if(!walking)followTail=0;return}
 manualLook=max(0,manualLook-dt);
 if(manualLook>0)return;
 followTail=max(0,followTail-dt);
 if(!walking&&followTail<=0)return;
 let t=smooth(0,.48,1.05-manualLook);
 let d=deltaTurn(yaw,p.heading),rate=first?5.6:p.riding?3.4:3.6; // the view follows the body calmly
 yaw+=clamp(d*(1-Math.exp(-dt*rate*t)),-2.5*dt,2.5*dt);
 let slope=Math.atan(p.grade||0),home=first?-.009:window.__sail?.aboard?-.13:p.riding?-.088:-.049;
 pitch=mix(pitch,home+clamp(slope*.48,-.155,.175),1-Math.exp(-dt*3.68*t))
}
function resetMotion(){
 keyboardSide=keyHeld=0;
 stickBasis=null;followTail=manualLook=0;
 Object.assign(p,{grade:0,bank:0,turn:0,air:0,vy:0,shock:0,accel:0,rolling:0,foot:0});
 trailEnd=744;trailSign=0;waitOnTrail=0;rideReady=0;freeLook=0;footfalls.length=0;particles.length=0
}
function trailLocation(){
 return p.z>=85&&p.z<=1540&&abs(p.x-roadEast(p.z))<(p.z<=128?3.48:8)
}
function trailSwitch(dir){
 if(trailSign){trailSign=0;toast('שליטה חופשית');return}
 if(!trailLocation())return;
 if(p.z>751||!dir&&p.z>=728&&cos(p.heading)<0)trailEnd=1510;
 trailSign=dir||(p.z>=trailEnd-12?-1:p.z<137?1:cos(p.heading)>0?-1:1);
 waitOnTrail=0;freeLook=0;
 toast(trailSign===1?(trailEnd>744?'דרך הכרמים · תנועה ידנית תחזיר את השליטה':'הר הזיתים · תנועה ידנית תחזיר את השליטה'):'חזרה לשער · תנועה ידנית תחזיר את השליטה')
}
function rideFromGate(auto=false){
 visit(11);changeView(false);toggleRide();
 if(p.riding){pitch=-.083;if(auto)trailSwitch(1);else{yaw=p.heading-1.26;distance=3.87;pitch=-.105}}
}
function readPad(){
 let gp;
 try{gp=Array.from(navigator.getGamepads?.()||[]).find(g=>g&&g.mapping==='standard')}catch{}
 gp||=window.__remote?.(); // the phone as a remote control (ui/remote.js)
 let dz=a=>abs(a||0)<.16?0:Math.sign(a)*(abs(a)-.16)/.84;
 pad.x=dz(gp?.axes[0]);pad.y=-dz(gp?.axes[1]);pad.lookX=dz(gp?.axes[2]);pad.lookY=dz(gp?.axes[3]);pad.dash=!!gp?.buttons[7]?.pressed;
 if(!gp){pad.buttons=[];return}
 let press=i=>gp.buttons[i]?.pressed&&!pad.buttons[i];
 const wheel=window.__mounts.stick(pad); // the wheel of the animals is open: the stick chooses on it
 if(pad.buttons[3]&&!gp.buttons[3]?.pressed)window.__mounts.key(false);
 if(panel.open){
   if(press(1)||press(9)||press(8))panel.close()
 }else if(wheel&&press(0))window.__mounts.pick();
 else if(wheel&&(press(1)||press(3)))window.__mounts.shut();
 else if(press(9))openPanel('options');
 else if(window.__battle?.on&&(press(0)||press(1)||press(3)))__battle.pad(press(0)?'KeyE':press(1)?'KeyQ':'KeyX');
 else if(press(8))openPanel('chart');
 else if(press(0))interact();
 else if(press(3))window.__mounts.key(true);
 else if(press(2))cycleCamera();
 else if(press(1)&&p.riding)trailSwitch();
 else if(press(1)&&speaking)endChat();
 pad.buttons=gp.buttons.map(b=>b.pressed)
}
function stepImpact(index,delay=0){
 const side=index%2?1:-1,s=sin(p.heading),c=cos(p.heading);
 const M=mountOf();let offset=side*(p.riding?M.feet[0]:.099);
 let fore=p.riding?(index<2?M.feet[1]:M.feet[2])+M.reach(p.pace):.5*mix(.565,.333,smooth(2,4.6,p.pace))*mix(1.48,2.47,smooth(1.4,4.5,p.pace));
 let x=p.x+offset*c+s*fore,z=p.z+offset*s-c*fore,y=height(x,z,p.y),ground=surfaceAt(x,z);
 if(typeof hoofSound==='function')hoofSound(side,ground,delay,index>=2);
 if(ground==='stone')return;
 let water=ground==='water';
 if(water||ground==='earth'){
  footfalls.push({x,z,y:y+(water?.198:.045),water,angle:p.heading,ride:p.riding,life:0});
  if(footfalls.length>52)footfalls.shift()
 }
 for(let i=0;i<(water?15:p.riding?6:2);i++){
  let a=range(0,TAU),speed=range(.15,water?1.81:.74);
  particles.push({x,y:y+(water?.17:.046),z,vx:cos(a)*speed-s*.16*p.pace,vy:range(.33,water?2.77:1.22),vz:sin(a)*speed+c*.16*p.pace,r:range(.009,.027),water,life:0})
 }
}
function integrateEffects(dt){
 for(let i=footfalls.length-1;i>=0;i--){
  let mark=footfalls[i];mark.life+=dt;if(mark.life>(mark.water?.92:9))footfalls.splice(i,1)
 }
 for(let i=particles.length-1;i>=0;i--){
  let a=particles[i];a.life+=dt;a.vy-=(a.water?9.81:3.6)*dt;
  a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;
  if(a.life>.9||a.y<height(a.x,a.z,p.y))particles.splice(i,1)
 }
}
const _trCos=new Float32Array(15),_trSin=new Float32Array(15);
for(let i=0;i<=14;i++){_trCos[i]=cos(TAU*i/14);_trSin[i]=sin(TAU*i/14)}
const _trN=[0,1,0];
function tracks(cam){
 for(let fi=0;fi<footfalls.length;fi++){
  const mark=footfalls[fi],{x,y,z,angle,life,water,ride}=mark;
  if(abs(x-cam.x)>25||abs(z-cam.z)>25)continue;
  const s=sin(angle),c=cos(angle),r=water?.092+life*.93:ride?.078:.051;
  const baseY=water?countryside(x,333)+.19:(mark._y??(mark._y=height(x,z,y)+.037));
  const vyScale=water?1:ride?1.2:2.05;
  const m=water?.931+.066*life:ride?.67:.21;
  const col=water?0xc0dcd4:0x997749;
  for(let i=0;i<14;i++){
    if(water&&!wet(x+_trCos[i]*r,z+_trSin[i]*r))continue;
    if(!water&&ride&&i>2&&i<5)continue;
    const u0=r*_trCos[i],v0=r*_trSin[i]*vyScale,u1=r*_trCos[i+1],v1=r*_trSin[i+1]*vyScale;
    const X0=x+u0*c-v0*s,Z0=z+u0*s+v0*c,X1=x+u1*c-v1*s,Z1=z+u1*s+v1*c;
    const X2=x+(u1*c-v1*s)*m,Z2=z+(u1*s+v1*c)*m,X3=x+(u0*c-v0*s)*m,Z3=z+(u0*s+v0*c)*m;
    const Y0=water?baseY+wave(X0,Z0,time):baseY,Y1=water?baseY+wave(X1,Z1,time):baseY;
    const Y2=water?baseY+wave(X2,Z2,time):baseY,Y3=water?baseY+wave(X3,Z3,time):baseY;
    face([X0,Y0,Z0],[X1,Y1,Z1],[X2,Y2,Z2],[X3,Y3,Z3],col,0,1,_trN)
  }
 }
 for(let a of particles){
   let {x,y,z,r,water}=a;
   let u=r*cam.co,v=r*cam.si;
   face([x-u,y,z-v],[x+u,y,z+v],[x,y+r*(water?2.19:1.18),z],null,water?0xc3e3ee:0xd9b78d,0,1,[0,1,0])
 }
}
// A game boundary, not a reconstructed plan for ritual access.
function innerBounds(x,z){return abs(x)<29&&z<22&&z> -54}
let gateNote=-10,pressed=0;
// Nobody walks through a person or an animal. Whoever is hemmed in for two seconds may squeeze past people.
function canPass(x,z){
 const r=p.riding?.42:.24,z1=.75*mountOf().size;let ok=true;
 for(const f of p.riding?[-z1,0,z1]:[0]){const u=sin(p.heading)*f,v=-cos(p.heading)*f;
  __way.near(x+u,z+v,p.y,r,p,(b,d)=>{if(b.o===p||pressed>2&&!b.o.beast&&!b.o.goal)return;const was=hypot(p.x+u-b.o.x-b.dx,p.z+v-b.o.z-b.dz)-b.r-r;if(d<was-1e-4)ok=false})}
 return ok
}
function canWalk(x,z){
 if(!canPass(x,z))return false
 if(!observer&&innerBounds(x,z)&&!innerBounds(p.x,p.z)){
  if(typeof time!=='undefined'&&time-gateNote>4){toast('גבול עזרת ישראל · סיור חופשי בתפריט');gateNote=time}
  return false
 }
 let h=height(x,z,p.y);
 if(abs(h-height(p.x,p.z,p.y))>.54||!valid(x,z,h))return false;
 if(p.riding){
   if(footOnly(x,z)){dismount(true);return false}
   if(!horseClear(x,z,p.heading))return false
 }else if(restingHorse){
   const u=x-restingHorse.x,v=z-restingHorse.z,a=restingHorse.heading;
   if(abs(u*cos(a)+v*sin(a))<.58&&abs(u*sin(a)-v*cos(a))<1.34&&abs(h-restingHorse.y)<1.7)return false
 }
 return true
}
// The player walks by themselves to a spot, with the same steps and sounds as under the stick: to a door, to the side of an animal. Gives the distance that is left.
function strollTo(x,z,dt,speed=1.35){
 const u=x-p.x,v=z-p.z,d=hypot(u,v),q=d>.03?deltaTurn(p.heading,atan2(u,-v)):0,old=p.pace;
 if(d>.03)p.heading+=clamp(q*7,-6,6)*dt;
 const want=d>.03?min(speed,d*3.2+.12)*clamp(cos(q),d<.4?.35:.12,1):0;p.pace+=clamp(want-p.pace,-9*dt,4.5*dt);if(!want&&p.pace<.05)p.pace=0;
 const s=min(d,p.pace*dt),was=p.phase/TAU;if(d>1e-4){p.x+=u/d*s;p.z+=v/d*s}
 p.phase+=TAU*s/(window.__stride?__stride(p.id,max(.4,p.pace)):1.5);p.gait=mix(p.gait,min(1,s/dt/1.55),1-Math.exp(-dt*12));p.turn=p.bank=p.accel=0;
 for(let i=0;i<2;i++)if(s>0&&floor(p.phase/TAU-.25-i*.5)>floor(was-.25-i*.5))stepImpact(i);
 return d-s
}
function move(dt){
 if(p.fall)return; // knocked down in a fight
 if(window.__flight?.on&&__flight.move(dt)){sounds(false,false,dt);return} // game/flight.js
 if(window.__sail?.aboard&&__sail.move(dt)){sounds(false,false,dt);return} // shared/sail.js
 if(p.grade===undefined)resetMotion();
 const mount=mountOf(),held=p.riding&&window.__mounts?.hold();
 const side=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),steer=keyTurnGain(side,dt);
 let a=side+dx+pad.x,b=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+dz+pad.y;
 let turnLook=(down('KeyE')-down('KeyQ'))*.91+pad.lookX*1.32;
 yaw+=turnLook*dt*1.91;pitch=clamp(pitch-dt*pad.lookY*1.64,-1.12,1.14);
 freeLook=drag||turnLook||pad.lookY?3:max(0,freeLook-dt);
 let k=hypot(a,b),fast=(running||down('ShiftLeft','ShiftRight')||pad.dash)&&!(window.hudTired&&!p.riding),walking=k>.12&&!held;window.hudSprint=fast&&walking&&!p.riding;
 if(trailSign&&(walking||!p.riding||!trailLocation()))trailSign=0;
 let target=aimFromStick(a,b,walking),bend=0;
 if(trailSign){
   let z=p.z+trailSign*clamp(2.2+p.pace*.61,2,6.5),u=roadEast(z);
   target=atan2(u-p.x,p.z-z);
   bend=abs(deltaTurn(target,atan2(roadEast(z+trailSign*9)-u,-trailSign*9)));
   walking=true;k=1;
   if(trailSign>0?p.z>=trailEnd-2:p.z<=98){
    trailSign=0;walking=false;toast(p.z>1490?'הגעת לחצר הבאר':p.z>700?'הגעת לתצפית · ירושלים ממערב':'הגעת לשער העיר')
   }
 }
 const onFoot=typeof tour!=='undefined'&&tour&&!tour.race;
 if(onFoot&&tour.auto&&(p.riding||walking||typeof speaking!=='undefined'&&speaking)){
   guideFoot(false)
 }
 const guided=onFoot&&tour.auto&&!p.riding;
 if(guided){
   const [X,Z]=tour.route.nodes[tour.at];
   const gap=hypot(X-p.x,Z-p.z);
   target=atan2(X-p.x,p.z-Z);
   walking=true;
   k=clamp(gap/(fast?1.53:.63),.11,1);
   if(gap<.05)k=0
 }
 let footTraffic=false;
 if(p.riding&&p.z<125){
   const sn=sin(p.heading),cs=cos(p.heading);
   footTraffic=crowd.some(n=>{
    const x=n.x-p.x,z=n.z-p.z,d=x*sn-z*cs;
    return d>0&&d<5.7&&abs(x*cs+z*sn)<1.26&&abs(n.y-p.y)<1.55&&activeWalker(n)
   })
 }
 let before=p.pace,oldX=p.x,oldZ=p.z,dist=0;
 const count=max(1,ceil(dt*90)),step=dt/count;
 for(let j=0;j<count;j++){
  let diff=deltaTurn(p.heading,target);
  let rate=p.riding?min(mount.turn,mount.round*mount.turn/2.2/max(1,p.pace)):6.4;
  let w=walking?clamp(diff*6,-rate,rate)*steer:0;
  p.turn=mix(p.turn,w,1-Math.exp(-step*(p.riding?8:16)));
  let da=clamp(p.turn*step,-abs(diff),abs(diff));
  if(!p.riding||horseClear(p.x,p.z,p.heading+da))p.heading+=da;
  let s=sin(p.heading),c=cos(p.heading),Y=height(p.x,p.z,p.y);
  // the horse reads the ground under its fore and hind hooves (±1.1 m) and a little ahead at speed (after Vesper)
  const hs=p.riding?1.1*mount.size:.78,ah=p.riding?min(1.2,p.pace*.12):0;
  let rise=height(p.x+s*(hs+ah),p.z-c*(hs+ah),p.y)-height(p.x-s*(hs-ah),p.z+c*(hs-ah),p.y);
  let grade=clamp(rise/(2*hs),-.67,.67);
  p.grade=mix(p.grade,grade,1-Math.exp(-step*10));
  let speed=p.riding?(fast?mount.fast:mount.walk):(fast?4.62:1.61);
  let terrain=surfaceAt(p.x,p.z),inWater=terrain==='water';
  speed*=walking?min(k,1)*max(0,cos(diff)*(p.riding?1:.75)+(p.riding?0:.25)):0;
  if(guided)speed*=abs(diff)>.18?0:cos(diff)**3;
  speed*=inWater?.53:terrain==='grass'?.91:1;
  speed*=clamp((1-.83*max(0,p.grade)-.27*abs(p.grade))/sqrt(1+p.grade*p.grade),.45,1);
  if(p.riding){
    speed*=1-.52*min(1,bend);if(footTraffic)speed=min(speed,2.35);
    if(abs(diff)>.55)speed*=.64
  }
  let drive=clamp((speed-p.pace)*5,-(p.riding?mount.grip:11),p.riding?mount.push:7.5);
  let gravity=-9.81*p.grade/sqrt(1+p.grade*p.grade);
  const previousSpeed=p.pace;
  p.pace=max(0,p.pace+(drive+gravity*clamp(p.pace*.29,0,.51))*step);
  if(!walking&&p.pace<.042)p.pace=0;
  let d=p.pace*step,u=s*d,v=-c*d,X=p.x,Z=p.z;
  if(d>.00001){
   if(canWalk(p.x+u,p.z+v)){p.x+=u;p.z+=v}
   else if(p.pace>0){
    if(canWalk(p.x+u,p.z))p.x+=u;
    if(canWalk(p.x,p.z+v))p.z+=v;
    // round a jar, a trunk or a person: a little to the side of the way
    if(hypot(p.x-X,p.z-Z)<d*.3)for(const a of [.6,-.6,1.1,-1.1]){const c=cos(a)*.8,k=sin(a)*.8,U=u*c-v*k,V=u*k+v*c;if(canWalk(p.x+U,p.z+V)){p.x+=U;p.z+=V;break}}
   }
  }
  let travel=hypot(p.x-X,p.z-Z);
  if(d>.0001)pressed=travel<d*.11?pressed+step*(walking?1:0):max(0,pressed-step*2);
  if(d>.0001&&travel<d*.11)p.pace=0;
  let h=height(p.x,p.z,Y);
  // Short steps are absorbed by a spring. Large drops use ballistic descent.
  if(p.y-h>.34&&p.vy<=0)p.vy-=9.81*step;
  else {
   let f=p.riding?24:34;
   p.vy+=(f*f*(h-p.y)-1.78*f*p.vy)*step
  }
  p.y+=p.vy*step;
  if(p.y<h-.05){p.y=h-.05;p.vy=max(0,p.vy)}
  if(abs(p.y-h)<.0003&&abs(p.vy)<.02){p.y=h;p.vy=0}
  let use=hypot(travel,min(travel*.65,abs(h-Y)));
  dist+=use;
  let stride=p.riding?mount.stride(p.pace):window.__stride?__stride(p.id,p.pace):mix(1.48,2.47,smooth(1.4,4.5,p.pace));
  let oldPhase=p.phase;
  p.phase+=TAU*use/stride;
  for(let i=0;i<(p.riding?4:2);i++){
    const now=p.riding?mount.cycle(p.pace,i):.25+i*.5;
    const prior=p.riding?mount.cycle(previousSpeed,i):now;
    const last=oldPhase/TAU-prior,next=p.phase/TAU-now;
    if(travel>0&&floor(next)>floor(last)){
      let delay=step*(j+(floor(next)-last)/max(.00001,next-last));
      stepImpact(i,delay+(p.riding&&i>=2?.009:0))
    }
  }
  p.bank=mix(p.bank,clamp(-Math.atan(p.pace*p.turn/9.81)*.47,-.29,.29),1-Math.exp(-step*6));
 }
 p.accel=mix(p.accel,(p.pace-before)/max(.001,dt),1-Math.exp(-dt*5));
 p.pedometer+=dist;p.gait=mix(p.gait,min(1,dist/max(.0001,dt)/(p.riding?1.77:1.55)),1-Math.exp(-dt*16));
 if(guided){
   tour.idle=hypot(p.x-oldX,p.z-oldZ)<.04*dt?(tour.idle||0)+dt:0;
   if(tour.idle>2){guideFoot(false);toast('המעבר חסום · עקפו את המכשול ולחצו להמשך')}
 }
 if(trailSign){
   waitOnTrail=hypot(p.x-oldX,p.z-oldZ)<.03*dt?waitOnTrail+dt:0;
   if(waitOnTrail>1.78){trailSign=0;toast('הדרך חסומה · שליטה חופשית')}
 }
 if(p.riding&&footOnly(p.x,p.z))dismount(true);
 followMovement(dt,walking,drag||turnLook||pad.lookY);
 integrateEffects(dt);sounds(false,fast,dt);updatePlace()
}

;
