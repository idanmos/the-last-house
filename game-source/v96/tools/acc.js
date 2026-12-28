const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1280,height:720}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.addInitScript(()=>{localStorage.setItem('house.contrast','1');localStorage.setItem('house.captions','1');localStorage.setItem('house.easy','1');localStorage.setItem('house.runToggle','1')});
await pg.goto('http://localhost:8767/index.html?packs=0&notitle&lang=en',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:90000});
await pg.evaluate(()=>{gameClock={ms:Date.now(),h:10,day:0};flow=true;hour=10;skyStamp=-1;__caption('תקיעת שופר מן המקדש');revolt={step:0};revoltGo()});
await pg.keyboard.press('Shift');console.log('run',await pg.evaluate(()=>[running,__easy,__voice.voices.length]));
for(let i=0;i<4;i++){await pg.waitForTimeout(4000);await pg.screenshot({path:`acc_${i}.jpg`,type:'jpeg'})}
await pg.evaluate(()=>window.hudPause());await pg.waitForTimeout(500);await pg.keyboard.press('ArrowDown');console.log('focus',await pg.evaluate(()=>document.activeElement.textContent));
console.log(await pg.evaluate(()=>[...__langMiss]));await b.close()})()
