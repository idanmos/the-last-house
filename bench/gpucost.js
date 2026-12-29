// gpucost.js '#market': where the time of a picture goes on a phone's settings, measured with the software chip: every pass, then every shader over what is really seen (the depth is there already, as on a phone's chip). Not a phone's speed: only what is dear next to what.
(async()=>{const B=await require('./bench.js')({hash:process.argv[2]||'#market',phone:!process.env.PC,W:+process.env.W||366,H:+process.env.H||602});
if(process.env.SET)(0,eval)(process.env.SET);
await B.go(3000);const R=__threeEng.renderer,gl=R.getContext(),px=new Uint8Array(4),fin=()=>{gl.finish()};
B.blind(false);for(let i=0;i<3;i++)await B.frame();
const ren=R.render,T={};let on=false,main=null;const {scene,camera}=__threeEng;
R.render=function(s,c){if(!on)return ren.call(this,s,c);fin();const t=this.getRenderTarget(),sh=this.shadowMap.needsUpdate&&s===scene&&c===camera,t0=performance.now();ren.call(this,s,c);fin();const k=(s===scene?(c===camera?'main'+(sh?' + shadow':''):'from the sun or above'):'pass '+(s.children[0].material.fragmentShader||'').match(/vec4\(([^;]{0,28})/)?.[1])+' '+(t?t.width+'x'+t.height:'screen');(T[k]||=[]).push(performance.now()-t0);if(s===scene&&c===camera)main=t};
on=true;for(let i=0;i<11;i++)await B.frame();on=false;
B.say('canvas',__threeEng.domElement?.width||0);for(const[k,v]of Object.entries(T))B.say(k.padEnd(48),'x',v.length,'ms',(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1));
// by shader: fill the depth, then draw one group at a time on top of it
const G={};scene.traverseVisible(o=>{if(!(o.isMesh||o.isPoints))return;for(const m of [].concat(o.material)){const pr=R.properties.get(m).currentProgram;const k=(o.name&&!/\d/.test(o.name)?o.name+' ':'')+(m.name||m.type)+' #'+(pr?pr.id:'-');(G[k]||={m:new Set(),o:new Set()}).m.add(m);G[k].o.add(o)}});
R.shadowMap.needsUpdate=false;R.shadowMap.autoUpdate=false;const all=[];scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isLine)all.push([o,o.visible,o.layers.mask])});
const draw=()=>{fin();const t0=performance.now();ren.call(R,scene,camera);fin();return performance.now()-t0};
R.setRenderTarget(main);const whole=Math.min(draw(),draw(),draw());const ac=R.autoClear;R.autoClear=false;const again=Math.min(draw(),draw());for(const[o]of all)o.layers.mask=0;const none=Math.min(draw(),draw());
const out=[];for(const[k,g]of Object.entries(G)){for(const o of g.o)o.layers.mask=all.find(q=>q[0]===o)[2];out.push([Math.min(draw(),draw(),draw())-none,k,g.o.size]);for(const o of g.o)o.layers.mask=0}
R.autoClear=ac;B.say('main whole',whole.toFixed(1),'depth ready',again.toFixed(1),'empty',none.toFixed(1),'groups',out.length);
for(const[t,k,n]of out.sort((a,b)=>b[0]-a[0]).slice(0,16))B.say('  ',t.toFixed(1),'ms',n,k);
for(const[o,,l]of all)o.layers.mask=l;R.setRenderTarget(null);B.shot(__dirname+'/out/gpucost.jpg');B.say(B.errs.slice(0,3));process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});
