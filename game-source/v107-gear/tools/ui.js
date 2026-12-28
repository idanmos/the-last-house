// ui.js phone lang : gear page pictures + leftover Hebrew + canvas restored + shop
const {chromium}=require('playwright');const [,,ph,lang]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage(+ph?{viewport:{width:440,height:724},deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true}:{viewport:{width:1280,height:760}});
pg.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));pg.on('console',m=>/shader|WebGL/i.test(m.text())&&m.type()=='error'&&console.log(m.text().slice(0,500)));
await pg.addInitScript(()=>{localStorage.setItem('house.revolt.66','{"step":6}');localStorage.setItem('house.gear','{"melee":"gladius","shield":"scutum","body":"scale","head":"helmet"}')});
await pg.goto('http://localhost:8767/index.html?packs=0&notitle&lang='+lang,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000});
const n='u'+ph+lang,ev=(f,a)=>pg.evaluate(f,a),W=s=>pg.waitForTimeout(s*1000);const c0=await ev(()=>{const c=__threeEng.renderer.domElement;return[c.width,c.height]});
await ev(()=>__gear.page(true));await W(3);await pg.screenshot({path:n+'0.png'});
for(const s of ['melee','range','shield','body','head','legs','feet','dress','look']){await ev(s=>document.querySelector('.gNav [data-s='+s+']').click(),s);await W(.6);if(s==='range')await ev(()=>document.querySelector('[data-id=bow]').click());if(s==='range'||s==='look'){await W(s=='look'?2:.7);await pg.screenshot({path:n+(s==='look'?2:1)+'.png'})}}
await ev(()=>__prog.page(true));await W(.5);const m=await ev(()=>window.__langMiss?[...__langMiss].filter(x=>!/\u200f/.test(x)).slice(0,20):0);
await ev(()=>panel.close());await W(3);console.log(n,JSON.stringify([c0,await ev(()=>{const c=__threeEng.renderer.domElement;return[c.width,c.height,__threeEng.heroRig.root.parent.type,__threeEng.heroRig.root.visible]}),m]));await pg.screenshot({path:n+'3.png'});await b.close()})();
