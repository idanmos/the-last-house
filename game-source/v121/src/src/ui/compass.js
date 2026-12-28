let radarCtx=null,compCtx=null,radarGrad=null,compGrad=null,hudNextRadar=0,hudLastYaw=NaN,hudLastX=NaN,hudLastZ=NaN;
const compDirs=['N','NE','E','SE','S','SW','W','NW'];
function paintHUD(){
 if(!atlas)return;
 const nowMs=performance.now();
 const moved=abs(p.x-hudLastX)>.25||abs(p.z-hudLastZ)>.25||abs(yaw-hudLastYaw)>.015;
 if(nowMs>=hudNextRadar&&(moved||!radarCtx||nowMs-hudNextRadar>250)){
  if(!radarCtx){
   radarCtx=$('radar').getContext('2d');
   radarGrad=radarCtx.createRadialGradient(193,193,95,193,193,198);
   radarGrad.addColorStop(0,'#633b1700');radarGrad.addColorStop(1,'#70442599')
  }
  const ctx=radarCtx;
  ctx.drawImage(atlas,(1200+p.z-96)*mapDensity,(720-p.x-96)*mapDensity,192*mapDensity,192*mapDensity,0,0,386,386);
  ctx.fillStyle=radarGrad;ctx.fillRect(0,0,386,386);
  ctx.textAlign='center';ctx.font='bold 32px Georgia';ctx.fillStyle='#302318';ctx.fillText('N',193,39);
  drawRoute(ctx,193-p.z*386/192,193+p.x*386/192,386/192);storyMarker(ctx,193-p.z*386/192,193+p.x*386/192,386/192);
  pointer(ctx,193,193,1.61);
  hudLastX=p.x;hudLastZ=p.z;hudNextRadar=nowMs+(portable?120:75)
 }
 if(!compCtx||abs(yaw-hudLastYaw)>.0025){
  if(!compCtx){
   compCtx=$('comp').getContext('2d');
   compGrad=compCtx.createLinearGradient(0,0,840,0);
   for(let [t,c] of [[0,'#fff3d200'],[.22,'#fff3d2d9'],[.5,'#fff3d2'],[.78,'#fff3d2d9'],[1,'#fff3d200']])compGrad.addColorStop(t,c)
  }
  const ctx=compCtx;
  ctx.clearRect(0,0,840,124);
  const heading=(yaw*180/PI+270)%360;
  ctx.fillStyle=compGrad;ctx.fillRect(0,66,840,2);ctx.textAlign='center';
  for(let i=floor(heading/5)-14;i<heading/5+15;i++){
   let x=420+(i*5-heading)*6.04;
   ctx.fillRect(x,66,i%9===0?3:2,i%9===0?17:i%3===0?12:6);
   if(i%9===0){ctx.font=i%18===0?'bold 34px Georgia':'23px Georgia';ctx.fillText(compDirs[((i/9)%8+8)%8],x,48)}
  }
  ctx.fillStyle='#ffda8b';ctx.beginPath();ctx.moveTo(420,59);ctx.lineTo(430,69);ctx.lineTo(420,91);ctx.lineTo(410,69);ctx.closePath();ctx.fill();routeCompass(ctx);
  hudLastYaw=yaw
 }
}
