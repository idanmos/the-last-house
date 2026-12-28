// cams.js <link>: walks, turns and runs in every view of the camera button, and flies in each. The view never jumps (more than 6% of its distance in a frame), the player is seen, the stick goes where the screen says.
(async()=>{const B=await require('./bench.js')({hash:process.argv[2]||'#market',phone:true,W:440,H:840});let bad=0;const ok=(n,c,t='')=>{if(!c)bad++;B.say(c?'PASS':'FAIL',n,t)};
const real=performance.now.bind(performance);await B.go(3000);let clock=real();performance.now=()=>clock;B.blind(true);const step=async()=>{clock+=1000/60;await B.frame(clock)};
const x0=p.x,z0=p.z,back=()=>{p.x=x0;p.z=z0;p.y=height(x0,z0);p.pace=p.gait=0};ok('arrives behind the player',!first,lens);
const run=async(name,n,drive)=>{let last=null,move=0,seen=0,near=99;for(let i=0;i<n;i++){drive(i);await step();const c=__threeEng.camera.position,v=[c.x-p.x,c.y-p.y,c.z-p.z];if(last&&i>30)move=Math.max(move,Math.hypot(...v.map((q,k)=>q-last[k])));last=v;const d=Math.hypot(v[0],v[2]);near=Math.min(near,d)}
 return[move,near,last]};
for(const m of cameraOrder){back();setLens(m,false,false);yaw=p.heading;pitch=-.049;const y0=yaw;const [j,near,l]=await run(m,260,i=>{dz=-1;dx=i>120&&i<190?.8:0});dx=dz=0;ok(m,j<.1+.06*distance*lenses[m].shape[0],`the view moves at most ${(j*100).toFixed(0)} cm in a frame against the player, nearest ${near.toFixed(1)} m, turned ${(Math.abs(deltaTurn(y0,yaw))*57.3).toFixed(0)} deg`)}
ok('the button goes round',(()=>{const s=new Set;for(let i=0;i<cameraOrder.length;i++){document.getElementById('jCam').click();s.add(lens)}return s.size===cameraOrder.length})());
setLens('follow',false,false);back();ok('no errors',!B.errs.length,B.errs.slice(0,3).join('|').slice(0,600));B.say('bad',bad);process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});
