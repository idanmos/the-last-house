// node north1.js lane ...: each northern mission played by the autopilot in the built game
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const id of process.argv.slice(2)){const g=await b.newPage({viewport:{width:400,height:300}});const er=[];g.on('pageerror',e=>er.push(e.message));
await g.goto('http://localhost:8767/index.html?notitle&packs=0#story-'+id,{waitUntil:'commit'});await g.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:300000});await g.waitForTimeout(5000);
await g.evaluate(fs.readFileSync('/mnt/project-files/north/tools/auto.js','utf8'));await g.evaluate(i=>{window.__arun=i;__mission.rate=12},id);
for(let i=0;i<200;i++){await g.waitForTimeout(2000);if(i>4&&await g.evaluate(()=>!window.__arun))break}
console.log(JSON.stringify(await g.evaluate(()=>[__mission.on,p.x|0,p.z|0])));console.log('== '+id+'\n'+(await g.evaluate(()=>__alog.slice(-25).join('\n')))+'\nERR '+er.slice(0,3).join(' | '));await g.close()}await b.close()})()
