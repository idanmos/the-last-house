// node vol/st.js PHONE out  : street pictures with stones on and off
const {chromium}=require('playwright');const ph=+process.argv[2],out=process.argv[3];(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage(ph?{viewport:{width:480,height:800},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true}:{viewport:{width:1100,height:700}});
pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>(m.type()=='error'||/frameFX|Shader/.test(m.text()))&&console.log(m.text().slice(0,900)));
await pg.goto('http://localhost:8767/index.html?notitle'+(ph?'':'&packs=0'),{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
await pg.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){opacity:0!important}'});let i=0;
for(const a of (process.argv[4]||'-640,-164,1.57').split('|')){const [x,z,y,min]=a.split(',').map(Number);
for(const on of process.env.ON?[1]:[1,0]){await pg.evaluate(([x,z,y,on,min])=>{chooseTime(min||600);window.__stones=!!on;p.riding=false;p.x=x;p.z=z;p.y=height(x,z);yaw=p.heading=y;pitch=.05},[x,z,y,on,min]);await pg.waitForTimeout(on?20000:6000);
console.log(await pg.evaluate(()=>JSON.stringify({p:[p.x,p.z],n:__stoneSets()?.map(s=>[s.g.instanceCount,!!s.mat.map,s.m.visible]),d:window.__detail,k:window.__eye?.k,o:__lv.openAt?.(p.x,p.y,p.z)})));await pg.screenshot({path:`vol/${out}_${i}${on?'':'off'}.png`})}i++}await b.close()})();
