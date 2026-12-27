// const T = await require('./bench.js')({ hash, search, ... }): the game up and running, with helpers
const mk=require('./env.js'),zz=(n)=>new Promise(r=>setTimeout(r,n));
require('fs').mkdirSync(__dirname+'/out',{recursive:true});
module.exports=async(o={})=>{const B=mk({W:320,H:180,log:false,...o}),t0=Date.now(),say=(...a)=>process.stdout.write(((Date.now()-t0)/1000).toFixed(1)+'s '+a.map(x=>typeof x==='string'?x:JSON.stringify(x)).join(' ')+'\n');B.say=say;B.zz=zz;
// while blind nothing is rasterised: frames cost only the game's own work
B.blind=(v)=>{const R=window.__threeEng&&__threeEng.renderer;if(!R)return;B.R||=R.render;R.render=v?()=>{}:B.R;B.on=v};
B.go=async(ms,upto)=>{const e=Date.now()+ms;let n=0;while(Date.now()<e){const s=Date.now();await B.frame();n++;if(upto&&upto())return n;if(Date.now()-s<8)await zz(4)}return n};
await B.start();let last=0;const el=B.d.getElementById('load');
await B.go(o.wait||300000,()=>{if(window.__threeEng&&!B.on&&!o.fake)B.blind(true);if(window.__threeEng&&!B.warm&&!o.warm){B.warm=1;__threeEng.warm=async()=>{}}if(Date.now()-last>10000){last=Date.now();say('..',B.d.getElementById('loadPhase').textContent,'heap',process.memoryUsage().heapUsed>>20)}return el.hidden});
if(!window.__threeEng)B.errs.push('the 3D engine did not start: '+(window.__warns||[]).join(' | ').slice(0,600)); // the game goes on with its old renderer, and a test could pass without noticing
say('loaded',el.hidden,'errors',B.errs.length,'missing',[...B.missing].filter(x=>!/^ui\/|mp3|wav/.test(x)));return B};
