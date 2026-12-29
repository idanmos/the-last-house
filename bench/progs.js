// progs.js '#market': the materials whose shader is asked for anew while the picture stands ready: one material on things of two kinds (single and drawn many times, with and without shadow) costs a new look-up each time
(async()=>{const B=await require('./bench.js')({hash:process.argv[2]||'#market',fake:true,phone:!process.env.PC,W:366,H:602});await B.go(12000);keys.add('KeyW');
const P=THREE.Material.prototype,L={},seen=new Set();let who=null;const R=__threeEng.renderer,rb=R.renderBufferDirect;
const wrap=(m)=>{if(!m||seen.has(m))return;seen.add(m);const f=m.customProgramCacheKey;m.customProgramCacheKey=function(){const k=(m.name||'')+' '+m.type+' #'+m.id+' | '+who;L[k]=(L[k]||0)+1;return f.apply(this,arguments)}};
R.renderBufferDirect=function(c,s,g,m,o,gr){who=(c===__threeEng.camera?'main ':'other ')+(o.name||o.parent?.name||o.type)+(o.isInstancedMesh?' inst':'')+(o.isSkinnedMesh?' skin':'')+(o.receiveShadow?' rs':'')+(m.id);wrap(m);return rb.apply(this,arguments)};
for(let i=0;i<20;i++)await B.frame();for(const k in L)delete L[k];const N=100;for(let i=0;i<N;i++){if(i%40===0)yaw+=.5;await B.frame()}
const E=Object.entries(L).sort((a,b)=>b[1]-a[1]);console.log('look-ups in a frame:',(E.reduce((s,e)=>s+e[1],0)/N).toFixed(1));console.log(E.slice(0,40).map(([k,v])=>(v/N).toFixed(2)+' '+k).join('\n'));process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});
