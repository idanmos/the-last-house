// snap.js <kind>: the game's own animal on a clear ground, for the wheel (black and white behind it, snap.py takes the difference)
(async()=>{const B=await require('./bench.js')({hash:'',phone:true,W:900,H:900});const real=performance.now.bind(performance),kind=process.argv[2];await B.go(500);
const[la,lo]=[31.60,35.10];p.x=6+(la-31.7781)*111000;p.z=25+(lo-35.2354)*94370;p.y=height(p.x,p.z);await B.go(4000);await B.go(60000,()=>!window.__arriving&&__regions.heightAt(p.x,p.z)!=null&&__caravan.on);p.y=height(p.x,p.z);
B.blind(true);let clock=real();performance.now=()=>clock;const step=async(k=1)=>{for(let i=0;i<k;i++){clock+=1000/30;await B.frame(clock)}};yaw=p.heading=0;
const E=__threeEng,S=__scene,T=window.THREE;let want=[];
if(kind!=='eagle'){__mounts.call(kind);let i=0;while(!p.riding&&i++<400)await step();await step(90);dz=1;await step(kind==='camel'?41:40);want=S.children.filter(o=>o.visible&&(/^gait/.test(o.name)&&o.count>0||/^caravan (body|hair|saddle|load)/.test(o.name)));}
else{await step(5);const b=__bird.build(T);__bird.pose(b,{x:p.x,y:p.y+3,z:p.z,h:0,pitch:.1,bank:-.18,v:14,beat:.0,ph:0,fold:0,legs:0,brake:.35,raise:.25,stand:0,walk:0,stride:0,crouch:0},1);S.add(b);b.scale.setScalar(1);want=[b];await step(1)}
B.blind(false);clock+=5;await B.frame(clock);
const keep=new Set(want);for(const o of S.children)if(!o.isLight&&!keep.has(o))o.visible=false;for(const o of want)o.visible=true;S.background=null;S.fog=null;E.renderer.shadowMap.enabled=false;
const c=new T.PerspectiveCamera(24,1,.1,200),at=kind==='eagle'?[p.x,p.y+3,p.z]:[p.x,p.y+(kind==='camel'?1.15:kind==='donkey'?.66:.88),p.z],d=kind==='eagle'?6.2:kind==='camel'?8.6:kind==='donkey'?6.2:7.9,h=kind==='eagle'?.45:1.05;
c.position.set(at[0]+Math.sin(h)*d,at[1]+(kind==='eagle'?-1.1:.55),at[2]-Math.cos(h)*d);c.lookAt(...at);c.updateMatrixWorld();
const L=new T.DirectionalLight(0xfff0d8,2.2);L.position.copy(c.position).add(new T.Vector3(3,6,0));L.target.position.set(...at);S.add(L,L.target);
B.say('meshes',want.map(o=>o.name||'bird'));
for(const [n,v] of [['b',0],['w',0xffffff]]){E.renderer.setRenderTarget(null);E.renderer.setClearColor(v,1);E.renderer.autoClear=true;E.renderer.clear();E.renderer.render(S,c);B.shot(__dirname+'/out/sn_'+kind+'_'+n+'.png')}
B.say(B.errs.slice(0,2));process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});
