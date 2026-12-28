// Alley camera (after Vesper's camera): when a wall cuts the boom short, the camera first rises over the shoulder and
// looks down, and close to a wall the pivot lifts toward 1.9 m. It moves in at once when blocked and eases out slowly.
const camAuto={tilt:0,free:1,t:-1};
function camera(aspect){
 const [reach,lift,dip,scale]=first?lenses.first.shape:cameraShape();
 const cdt=camAuto.t<0?0:clamp(time-camAuto.t,0,.1);camAuto.t=time;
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
 const offFor=tl=>{let o=p.riding?max(.54,1.31+d*(.079-tl)):max(.61,1.01+d*(.161-tl));if(current===1&&!p.riding)o=d*max(.137,.458-tl);return o};
 let offH=offFor(tilt);
 let pivot=(p.riding?2.03:1.58)+(p.riding||first?0:.32*smooth(3.9,1.6,camAuto.free*d)),X=p.x,Y=p.y+pivot,Z=p.z;
 let dist=d*cos(tilt*.66),shoulder=.245*d*clamp((p.z-7)/16,0,1)*clamp((32-abs(p.x))/10,0,1)*clamp((49-p.z)/9,0,1);
 if(!first&&!p.riding&&p.x< -321&&p.x> -855&&abs(p.z-pilgrimZ(p.x))<3)shoulder=.081*d;
 // AC-style Over-the-Shoulder cinematic framing & subtle organic stride cadence weight
 if(!first&&!p.riding&&lens==='follow')shoulder=max(shoulder,(aspect>.95?.135:.065)*d);
 const camBob=p.riding?sin(p.phase*2.)*.028*smooth(1,6,p.pace):sin(p.phase*2.)*.018*p.gait+sin(time*1.35)*.006*(1-p.gait);
 let vx=-sin(yaw)*dist+cos(yaw)*shoulder,vz=cos(yaw)*dist+sin(yaw)*shoulder;
 // Lift the camera and tip it back toward the street. The collision ray
 // follows the entire diagonal from the player's shoulders, including its vertical span.
 let targetH=p.y+offH+d*lift+camBob;
 // how far along the boom the camera stays clear (0..1)
 const freeOf=(ux,uz,uh)=>{let n=ceil(hypot(ux,uz,uh-p.y-pivot)/.15),f=0;
  for(let i=1;i<=n;i++){const t=i/n,x=p.x+t*ux,z=p.z+t*uz,y=mix(p.y+pivot,uh,t);if(!valid(x,z,y-.37,.14)||y<height(x,z,p.y)+.16)break;f=t}return f};
 if(!first){
  let f=freeOf(vx,vz,targetH),want=0;
  if(f<.95&&!p.riding&&lens==='follow'){ // blocked: try the boom higher and steeper before pulling it in
   let best=f;
   for(const up of [.3,.6,.9,1.2]){
    const tl=clamp(pitch-up,-1.36,.385),dd=d*cos(tl*.66),hx=-sin(yaw)*dd+cos(yaw)*shoulder,hz=cos(yaw)*dd+sin(yaw)*shoulder,g=freeOf(hx,hz,p.y+offFor(tl)+d*lift+camBob);
    if(g>best+.04){best=g;want=up}if(g>=.95)break}
  }
  // in fast, out slow
  camAuto.tilt+=(want-camAuto.tilt)*(want>camAuto.tilt?1-Math.exp(-12*cdt):1-Math.exp(-1.6*cdt));
  camAuto.free=f<camAuto.free?f:camAuto.free+(f-camAuto.free)*(1-Math.exp(-6.8*cdt));
  const t=min(f,camAuto.free);X=p.x+t*vx;Z=p.z+t*vz;Y=mix(p.y+pivot,targetH,t)
 }
 let show=!first&&hypot(X-p.x,Z-p.z)>(p.riding?2.07:window.__room?.on?1.05:1.56)&&pitch<(p.riding?.39:.55);
 if(!show){X=p.x;Y=p.y+(p.riding?2.39:1.62)+.02*p.gait*sin(2*p.phase);Z=p.z}
 else {Y=max(p.y+.22,Y)+p.gait*.009*sin(p.phase*2-.62)}
 if(p.riding&&!show){
   X+=sin(p.heading)*.185; Z-=cos(p.heading)*.185; Y+=.035*cos(p.phase*2)*p.gait+.038*p.grade
 }
 let viewPitch=show?clamp(pitch-camAuto.tilt*.8-dip,-1.36,1.14):pitch;
 if(show&&p.riding&&lens==='follow')viewPitch-=.068*abs(sin(yaw-p.heading));
 if(show&&aspect<.84)viewPitch-=.075; // phone portrait: feet near 65% of the screen, clear of the thumbs
 return [camAt(X,Y,Z,yaw,viewPitch,fh,aspect),show]
}
