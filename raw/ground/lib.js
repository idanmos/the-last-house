const {chromium}=require('playwright'),fs=require('fs');
exports.open=async(at,{port=8790,extra=''}={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:320,height:200}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>m.type()==='error'&&console.log('CON',m.text().slice(0,300)));
await pg.goto(`http://localhost:${port}/index.html?notitle&at=${at}&packs=0${extra}`);await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});await pg.waitForTimeout(1500);await pg.waitForFunction(()=>!window.__arriving,null,{timeout:280000});
await pg.addScriptTag({content:fs.readFileSync(__dirname+'/probe.js','utf8')});return{b,pg}};
