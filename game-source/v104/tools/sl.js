// node s.js phone(0/1) port 'out|js;;out|js' : opens the game, runs each js (async body), then takes a picture
const {chromium}=require('playwright');const [,,ph,PORT,list,q='']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const DS=+process.env.DS||1;const o=+ph?{viewport:{width:440,height:724},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true}:{viewport:{width:1100,height:660},deviceScaleFactor:DS};
const pg=await b.newPage(o);pg.on('pageerror',e=>console.log('ERR',e.message.slice(0,400)));pg.on('console',m=>{if(/error|warn/.test(m.type())&&!/404|Failed to load|GPU stall/.test(m.text()))console.log('LOG',m.text().slice(0,900))});
await pg.goto(`http://localhost:${PORT}/index.html${q}`,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
await pg.addStyleTag({content:'#jhud,.hud,#jHint,#toast,#jReveal{opacity:0!important}'});
await pg.evaluate(require('fs').readFileSync('/home/user/t/h.js','utf8'));for(const it of list.split(';;')){const i=it.indexOf('|'),out=it.slice(0,i),js=it.slice(i+1);const r=await pg.evaluate(js=>globalThis.eval('(async()=>{const W=s=>new Promise(r=>setTimeout(r,s*1000));if(window.__gait)__gait.rate=24;'+js+'})()'),js).catch(e=>'EVAL '+e.message.slice(0,500));console.log(out,JSON.stringify(r));if(out!=='-')await pg.screenshot({path:out+'.png'})}
await b.close()})();
