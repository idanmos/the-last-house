const {chromium}=require('playwright');const [,,port,ph]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:+ph?{width:440,height:724}:{width:1000,height:640}});pg.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
await pg.goto(`http://localhost:${port}/index.html?packs=0&notitle`,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:95000});
const on=()=>pg.evaluate(()=>[...document.querySelectorAll('#jTabs .on')].map(b=>b.dataset.k).join());
await pg.evaluate(()=>openPanel('chart'));await pg.waitForTimeout(500);await pg.click('#jTabs [data-k=gear]');await pg.waitForTimeout(2500);console.log(port,ph,'from the tab:',await on());
await pg.screenshot({path:`t${port}${ph}.png`});await pg.click('.gNav [data-s=shield]');await pg.waitForTimeout(400);console.log('after a slot:',await on());await pg.click('#jTabs [data-k=quests]');await pg.waitForTimeout(400);console.log('then quests:',await on());await b.close()})();
