// Moves of the finger or mouse come at their own rhythm, not once a frame. They are gathered here and handed out evenly by turnLook.
const look={x:0,y:0,vx:0,vy:0,at:0,touch:false};
function turnLook(dt){
 if(!look.x&&!look.y)return;
 const k=abs(look.x)+abs(look.y)<1e-4?1:1-Math.exp(-dt*(drag||!look.touch?38:7));
 yaw+=look.x*k;pitch=clamp(pitch+look.y*k,-1.12,1.14);look.x*=1-k;look.y*=1-k
}
let pinch=null,drag=null,joy=null,dx=0,dz=0;
function clearInput(){keyboardSide=keyHeld=0;stickBasis=null;followTail=0;keys.clear();pinch=drag=joy=null;dx=dz=0;$('stick').style.translate='';$('knob').style.transform=''}
addEventListener('blur',clearInput);
addEventListener('keydown',e=>{
 if(!$('load').hidden||window.__arriving||stable.open||e.metaKey||e.ctrlKey||e.altKey)return;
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
 if(k==='KeyH'&&!e.repeat)window.__mounts.key(true);if(k==='KeyF')interact();if(k==='KeyJ')openPanel('journal');if(k==='KeyB')stories();
 if(k==='KeyM')openPanel('chart');if(k==='KeyV')cycleCamera();if(k==='KeyI')openPanel('information');
 if(k==='Escape'){if(speaking)endChat();else if(window.hudPause)hudPause();else openPanel('options')}
 }
 keys.add(k)
});
addEventListener('keyup',e=>{if(keys.has(e.code))advanceSimulation();keys.delete(e.code)});
function zoom(newDistance){distance=clamp(newDistance,p.riding?2.82:2.12,window.__sail?.aboard?__sail.aboard.k.zoom:8)}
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
 const dYaw=(drag.x-e.clientX)*speed,dPitch=(e.clientY-drag.y)*speed;
 look.x+=dYaw;look.y+=dPitch;drag.x=e.clientX;drag.y=e.clientY;
 look.touch=e.pointerType==='touch';look.vx=dYaw;look.vy=dPitch;look.at=e.timeStamp
};
canvas.onlostpointercapture=e=>{
 if(drag?.id===e.pointerId&&!pinch&&look.touch&&e.timeStamp-look.at<60){look.x+=look.vx*2.4;look.y+=look.vy*2.4} // a flick glides on a little
 if(drag?.id===e.pointerId){drag=pinch;pinch=null}
 else if(pinch?.id===e.pointerId)pinch=null
};
canvas.onwheel=e=>{e.preventDefault();zoom(distance+e.deltaY*.008)};
canvas.oncontextmenu=e=>e.preventDefault();
let stickRect=null;
function joystick(e){
 if(joy!==e.pointerId)return;
 const r=stickRect||(stickRect=$('stick').getBoundingClientRect());
 let x=e.clientX-r.left-.5*r.width,z=e.clientY-r.top-.5*r.height,mag=hypot(x,z),k=max(mag,r.width*.335);
 dx=x/k;dz=-z/k;$('knob').style.transform='translate3d('+dx*r.width*.29+'px,'+(-dz*r.width*.29)+'px,0)';
 const autoSprint=mag>r.width*.44;
 if(autoSprint!==aaaState.joySprint){
   aaaState.joySprint=autoSprint;
   if(autoSprint&&!running){running=true;$('run').classList.add('on');$('stick').classList.add('sprinting');}
   else if(!autoSprint&&running){running=false;$('run').classList.remove('on');$('stick').classList.remove('sprinting');}
 }
}
$('zone').onpointerdown=e=>{if(joy!==null)return;joy=e.pointerId;const r=$('stick').getBoundingClientRect(),u=e.clientX-r.left-r.width/2,v=e.clientY-r.top-r.height/2;
 $('stick').style.translate=u+'px '+v+'px';stickRect={left:r.left+u,top:r.top+v,width:r.width,height:r.height}; // the stick comes to the thumb
 $('zone').setPointerCapture(joy);joystick(e)};
$('zone').onpointermove=joystick;
$('zone').onlostpointercapture=()=>{joy=null;stickBasis=null;stickRect=null;$('stick').style.translate='';dx=dz=0;$('knob').style.transform='';if(aaaState.joySprint){aaaState.joySprint=false;running=false;$('run').classList.remove('on');$('stick').classList.remove('sprinting');}};
const down=(a,b)=>keys.has(a)||keys.has(b)?1:0;
