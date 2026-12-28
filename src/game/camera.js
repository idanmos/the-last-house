// Alley camera (after Vesper's camera): when a wall cuts the boom short, the camera first rises over the shoulder and
// looks down, and close to a wall the pivot lifts toward 1.9 m.
// It must never jump. Feelers to both sides see a wall before the turn brings the camera to it, so it draws in early and evenly;
// the need to rise is judged on the camera's own plain height, not on the raised one, or the two would chase each other;
// and the passage between the shoulder and the eyes (eye: 0..1) is a short glide with a margin, not a switch.
const camAuto={tilt:0,free:1,t:-1,up:0,rise:0,eye:0,hid:false,yaw:0,spin:0,roof:0};
// Does the way from the player up to the camera go through a roof? (window.__cover: the highest thing at a spot, engine/post.js)
function underRoof(shape,tl=pitch){
 const over=window.__cover,d=distance*shape[0],y0=p.y+1.6,y1=p.y+1.01+d*(.161-tl+shape[1]);if(!over)return false;
 for(let r=0,under=false;r<=d;r+=.35){const top=over(p.x-sin(yaw)*r,p.z+cos(yaw)*r),below=top>p.y+2.3&&mix(y0,y1,r/d)<top-.2;if(under&&!below&&top>p.y+2.3)return true;under=below}
 return false
}
function camera(aspect){return window.__flight?__flight.view(aspect,walkerCamera):walkerCamera(aspect)} // the eagle's own view, and the way to it and back (game/flight.js)
function walkerCamera(aspect){
 const M=mountOf(),sunk=p.riding?window.__mounts?.lift()||0:0; // sunk: a camel that kneels takes the rider down with it
 let shape=first?lenses.first.shape:cameraShape();
 const fresh=camAuto.t<0,cdt=fresh?0:clamp(time-camAuto.t,0,.1);camAuto.t=time; // fresh: placed anew, so nothing to glide from. No time passed (cdt 0) is not a reason to jump
 const roof=!first&&underRoof(shape)?1:0;camAuto.roof=fresh?roof:mix(camAuto.roof,roof,1-Math.exp(-4*cdt)); // under a roof the high views come down to the plain one
 if(!first&&camAuto.roof>.001)shape=shape.map((v,i)=>mix(v,lenses.follow.shape[i],camAuto.roof));
 const [reach,lift,dip,scale,aside]=shape;
 let fh=aspect<.8?.906:aspect<1.2?.76:.62;
 if(first&&current===1&&aspect<.82)fh=max(fh,min(1.51,.616/aspect));
 if(current===1){
  const spread=clamp((p.z-10)/16,0,1);
  fh=mix(fh,max(fh,first?.845:.809,min(1.83,.791/aspect)),spread)
 }
 if(p.riding)fh*=1+smooth(3,11,p.pace)*.093;
 else if(running&&p.gait>.3)fh*=1+p.gait*.045;
 fh*=scale;
 if(aaaState.cineMode){
   const a=time*.26;
   const rad=14,cx=p.x+sin(a)*rad,cz=p.z+cos(a)*rad,cy=max(p.y+5.5,height(cx,cz)+3.2);
   return [camAt(cx,cy,cz,atan2(p.x-cx,-(p.z-cz)),-.22,fh*.92,aspect),true];
 }
 let tilt=clamp(pitch-camAuto.tilt,-1.36,.385),d=first?0:(distance+(p.riding?.25:0))*reach;
 if(!first&&aspect<.78&&current!==1)d*=mix(.827,1,smooth(.5,.78,aspect));
 if(!first&&p.riding&&aspect<.84&&lens==='follow'){
   const breadth=abs(sin(yaw-p.heading));
   d=max(d,(.82+1.04*breadth)/(fh*aspect))
 }
 const offFor=tl=>{let o=p.riding?max(.54,M.pivot-.72+sunk+d*(.079-tl)):max(.61,1.01+d*(.161-tl));if(current===1&&!p.riding)o=d*max(.137,.458-tl);return o};
 let offH=offFor(tilt);
 let pivot=(p.riding?M.pivot+sunk:1.58)+(p.riding||first?0:.32*smooth(3.9,1.6,camAuto.free*d)),X=p.x,Y=p.y+pivot,Z=p.z;
 let dist=d*cos(tilt*.66),shoulder=.245*d*clamp((p.z-7)/16,0,1)*clamp((32-abs(p.x))/10,0,1)*clamp((49-p.z)/9,0,1);
 if(!first&&!p.riding&&p.x< -321&&p.x> -855&&abs(p.z-pilgrimZ(p.x))<3)shoulder=.081*d;
 // AC-style Over-the-Shoulder cinematic framing & subtle organic stride cadence weight
 if(!first&&!p.riding)shoulder=max(shoulder,(aspect>.95?.135:.065)*aside*d);
 const camBob=p.riding?sin(p.phase*2.)*.028*smooth(1,6,p.pace):sin(p.phase*2.)*.018*p.gait+sin(time*1.35)*.006*(1-p.gait);
 let vx=-sin(yaw)*dist+cos(yaw)*shoulder,vz=cos(yaw)*dist+sin(yaw)*shoulder;
 // Lift the camera and tip it back toward the street. The collision ray
 // follows the entire diagonal from the player's shoulders, including its vertical span.
 let targetH=p.y+offH+d*lift+camBob;
 // how far along the boom the camera stays clear (0..1), to the centimetre
 const clear=(ux,uz,uh,t)=>{const x=p.x+t*ux,z=p.z+t*uz,y=mix(p.y+pivot,uh,t);return window.__sail?.boats.size?__sail.open(x,z,y):valid(x,z,y-.37,.14)&&y>=height(x,z,p.y)+.16};
 const freeOf=(ux,uz,uh)=>{const n=ceil(hypot(ux,uz,uh-p.y-pivot)/.15);
  for(let i=1;i<=n;i++)if(!clear(ux,uz,uh,i/n)){let a=(i-1)/n,b=i/n;for(let k=0;k<4;k++){const m=(a+b)/2;if(clear(ux,uz,uh,m))a=m;else b=m}return a}return 1};
 if(!first){
  const boom=tl=>{const dd=d*cos(tl*.66);return [-sin(yaw)*dd+cos(yaw)*shoulder,cos(yaw)*dd+sin(yaw)*shoulder,p.y+offFor(tl)+d*lift+camBob]};
  let want=0;
  if(!p.riding&&lens==='follow'){ // blocked: try the boom higher and steeper before pulling it in
   const plain=freeOf(...boom(clamp(pitch,-1.36,.385)));
   if(plain<(camAuto.up?.97:.88)){
    let best=plain;
    if(camAuto.up){best=freeOf(...boom(clamp(pitch-camAuto.up,-1.36,.385)))+.1;if(best>plain+.04)want=camAuto.up} // stays with its choice unless another is clearly better
    if(best<.95)for(const up of [.3,.6,.9,1.2]){if(underRoof(shape,pitch-up))break;const g=freeOf(...boom(clamp(pitch-up,-1.36,.385)));if(g>best+.04){best=g;want=up}if(g>=.95)break}
   }
  }
  camAuto.up=want;const pull=want>camAuto.tilt?8:2.6,ds=min(cdt,.04);if(fresh)camAuto.rise=0;camAuto.rise+=(pull*pull*(want-camAuto.tilt)-2*pull*camAuto.rise)*ds;camAuto.tilt+=camAuto.rise*ds; // a damped spring: it sets off and settles softly
  // feelers: a little to both sides, and to where the turn will have brought the camera in a moment. [angle, how much of a wall there is forgiven]
  if(fresh)camAuto.spin=0;else if(cdt)camAuto.spin+=(clamp(deltaTurn(camAuto.yaw,yaw)/cdt,-4,4)-camAuto.spin)*(1-Math.exp(-10*cdt));if(fresh||cdt)camAuto.yaw=yaw;
  const f=freeOf(vx,vz,targetH),w=camAuto.spin,side=w<0?-1:1;let aim=f;
  for(const [a,ease] of [[-side*.12,.4],[side*(.08+abs(w)*.06),.04],[side*(.16+abs(w)*.13),.16],[side*(.26+abs(w)*.2),.4],[side*(.4+abs(w)*.27),.7]]){const c=cos(a),s=sin(a),g=freeOf(vx*c-vz*s,vx*s+vz*c,targetH);aim=min(aim,g+(1-g)*ease)}
  const old=camAuto.free;camAuto.free=fresh?aim:old+(aim-old)*(1-Math.exp(-(aim<old?f<old?13:7:2)*cdt));
  if(!fresh&&camAuto.free>old&&!clear(vx,vz,targetH,camAuto.free)&&clear(vx,vz,targetH,old))camAuto.free=old; // it does not back into a wall only to be thrown out of it again
  // a post or a corner that passes between the eyes and the player is no reason to leap; only a camera that stands inside a wall moves at once
  if(f<camAuto.free&&!clear(vx,vz,targetH,camAuto.free)){let t=camAuto.free;const step=.06/max(.5,d);while(t>f&&!clear(vx,vz,targetH,t))t-=step;camAuto.free=max(f,t)}
  const t=camAuto.free;X=p.x+t*vx;Z=p.z+t*vz;Y=mix(p.y+pivot,targetH,t)
 }
 const reachNow=hypot(X-p.x,Z-p.z),least=p.riding?2.07:window.__room?.on?1.05:1.56,steep=p.riding?.39:.55;
 camAuto.hid=first||(camAuto.hid?reachNow<least*1.12||pitch>=steep-.05:reachNow<least*.86||pitch>=steep);
 camAuto.eye=first||fresh?+camAuto.hid:clamp(camAuto.eye+(camAuto.hid?1:-1)*cdt*3.4,0,1);
 let show=!camAuto.hid;const eye=smooth(0,1,camAuto.eye);
 Y=max(p.y+.22,Y)+p.gait*.009*sin(p.phase*2-.62);
 X=mix(X,p.x,eye);Z=mix(Z,p.z,eye);Y=mix(Y,p.y+(p.riding?M.eye+sunk:1.62)+.02*p.gait*sin(2*p.phase),eye);
 if(p.riding&&eye){
   X+=sin(p.heading)*.185*eye;Z-=cos(p.heading)*.185*eye;Y+=(.035*cos(p.phase*2)*p.gait+.038*p.grade)*eye
 }
 let over=clamp(pitch-camAuto.tilt*.8-dip,-1.36,1.14);
 if(p.riding&&lens==='follow')over-=.068*abs(sin(yaw-p.heading));
 if(aspect<.84)over-=.075; // phone portrait: feet near 65% of the screen, clear of the thumbs
 const viewPitch=mix(over,pitch,eye);
 return [camAt(X,Y,Z,yaw,viewPitch,fh,aspect),show]
}
