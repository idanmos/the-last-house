// up and down again in many places. node fly.js <group>
(async()=>{const g=process.argv[2],B=await require('./bench.js')({hash:'',fake:true,phone:true});await B.go(1500);const say=(...a)=>B.say(...a);
const LL={sea:[32.5005,34.85],shore:[32.5005,34.884],kinneret:[32.82,35.59],kinneretEdge:[32.87,35.50],deadsea:[31.50,35.48],masada:[31.3156,35.3536],hebronHills:[31.60,35.10],negevEdge:[31.25,34.80]};
const xz=(la,lo)=>[6+(la-31.7781)*111000,25+(lo-35.2354)*94370];
const run=async(name,prep)=>{const was=[p.x,p.y,p.z];if(prep)await prep();await B.go(500);await B.go(60000,()=>!window.__arriving);p.y=height(p.x,p.z);await B.go(300);const up=[p.x|0,p.y|0,p.z|0];say(name,'from',up);const T=performance.now();__mounts.call('eagle');await B.go(3000,()=>__flight.on);if(!__flight.on){say('FAIL no take-off',name,document.getElementById('toast')?.textContent);return}
 for(let i=0;i<900;i++){dz=1;dx=i>300&&i<420?.5:0;move(1/30)}dz=dx=0;const top=p.y-Math.max(height(p.x,p.z,1e4),-1e3);const label=document.querySelector('#jEagle span').textContent;const t=performance.now();const at=[p.x|0,p.y|0,p.z|0];__mounts.call('eagle');const ms=performance.now()-t,d=__flight.down;let n=0;while(__flight.on&&n<4000){move(1/30);n++;if(!d){break}}
 const ok=!__flight.on&&valid(p.x,p.z,p.y)&&Math.abs(p.y-height(p.x,p.z))<1.2&&p.y>__seaAt(p.x,p.z)-.3;const x=p.x,z=p.z;let walked=0;if(ok){for(const h of[0,1,2,3]){p.x=x;p.z=z;p.y=height(x,z);yaw=h*Math.PI/2;clearInput();dz=1;for(let i=0;i<150;i++)move(1/30);dz=0;walked=Math.max(walked,Math.hypot(p.x-x,p.z-z))}}
 say(ok&&walked>2?'PASS':'FAIL',name,'flew to',at,'high',top|0,'search ms',ms|0,'far',d?Math.hypot(d[0]-at[0],d[2]-at[2])|0:'none','took s',(n/30).toFixed(1),'landed',[p.x|0,p.y|0,p.z|0],'walked',walked.toFixed(1),B.d.getElementById('here').textContent,B.errs.length);if(__flight.on){__flight.on=false}};
const put=(la,lo)=>async()=>{const[x,z]=xz(la,lo);p.x=x;p.z=z;p.y=height(x,z);await B.go(6000,()=>!window.__arriving&&heightReady());};const heightReady=()=>__regions.heightAt(p.x,p.z)!=null;
if(g==='temple'){await run('temple',async()=>visit(1));await run('upper city',async()=>visit(15))}
if(g==='house'){await run('riding',async()=>{visit(12);await B.go(500);await B.go(60000,()=>!window.__arriving);toggleRide();say('riding',p.riding)});
 await run('in a house',async()=>{visit(16);await B.go(500);await B.go(60000,()=>!window.__arriving);const D=__room.doors();if(D.length){await __room.enter(D[0]);await B.go(3000,()=>__room.on);say('inside',__room.on)}})}
if(g==='city'){await run('market',async()=>visit(16));if(0)await run('market',async()=>visit(16));await run('temple',async()=>visit(1));await run('upper city',async()=>visit(15));await run('riding',async()=>{visit(12);toggleRide()});
 await run('in a house',async()=>{visit(16);await B.go(4000);const D=__room.doors();say('doors',D.length);if(D.length){await __room.enter(D[0]);await B.go(3000,()=>__room.on);say('inside',__room.on)}})}
if(g==='land')for(const k of['hebronHills','masada','negevEdge'])await run(k,put(...LL[k]));
if(g==='water')for(const k of['shore','kinneretEdge','kinneret','deadsea','sea'])await run(k,put(...LL[k]));
if(g==='boat'){await run('boat',async()=>{const b=__sail.berths[0];say('berth',b);__sail.go(b[0]);await B.go(30000,()=>__sail.aboard);if(!__sail.aboard){const e=__room.extra();say('action',e&&e.label);e&&e.run()}await B.go(4000);say('aboard',!!__sail.aboard)})}
say('errors',B.errs.length,B.errs.slice(0,3).join('|').slice(0,400));process.exit(0)})();
