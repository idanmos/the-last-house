// the new porticoes as triangles for the light trace, and where the columns stand
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:300,height:200}});
await pg.goto('http://localhost:8767/index.html?notitle&packs=0',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:300000});const out={};
for(const n of ['stone','wood','tile'])for(let i=0;i<4;i++)out[n+i]=JSON.parse(await pg.evaluate(([n,i])=>{const K=__porticoes().stoa()[n][i];return JSON.stringify([K.p.map(v=>+v.toFixed(3)),K.c.map(v=>+v.toFixed(3))])},[n,i]));
for(const r of [1,0])out['col'+r]=JSON.parse(await pg.evaluate(r=>{const K=__porticoes().column(r,1);return JSON.stringify([K.p.map(v=>+v.toFixed(3)),K.c.map(v=>+v.toFixed(3))])},r));
out.cols=await pg.evaluate(()=>__porticoes().COLS);fs.writeFileSync('vol2/new.json',JSON.stringify(out));console.log(out.cols.length);await b.close()})()
