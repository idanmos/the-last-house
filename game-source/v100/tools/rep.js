const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cx=await b.newContext({...devices['iPhone 14'],deviceScaleFactor:1});const pg=await cx.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('http://localhost:8767/index.html?notitle',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000});await pg.waitForTimeout(16000);
await pg.evaluate(()=>{setTimeout(()=>{throw Error('test fault')},0)});await pg.waitForTimeout(800);
await pg.evaluate(()=>{document.getElementById('jPause').hidden=true;openPanel('options');const d=document.getElementById('jReport');d.open=true;d.scrollIntoView({block:'center'})});await pg.waitForTimeout(1500);
console.log(await pg.evaluate(()=>[document.querySelector('#jReport pre').textContent,document.getElementById('jReport').getBoundingClientRect().toJSON()]));await pg.screenshot({path:__dirname+'/rep.jpg',type:'jpeg'});await b.close()})();
