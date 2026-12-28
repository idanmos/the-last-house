// node shot.js out hour phone(1/0) low x,z,yaw[,pitch] ... : each place with the traced light off and on
const {chromium}=require('playwright');const [,,out,HOUR,PH,low,...S]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage(PH==='1'?{viewport:{width:440,height:724},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true}:{viewport:{width:960,height:600}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(/error|warn/i.test(m.type())&&!/404|GL Driver/.test(m.text()))console.log('LOG',m.text().slice(0,600))});
await pg.goto('http://localhost:8767/index.html?notitle'+(PH==='1'?'':'&packs=0'),{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
if(low==='1')await pg.evaluate(()=>{__lowFx=true});
for(let i=0;i<S.length;i++){const [x,z,y,pi]=S[i].split(',').map(Number);await pg.evaluate(([x,z,y,pi,h])=>{chooseTime(h);p.riding=false;p.x=x;p.z=isNaN(z)?pilgrimZ(x):z;p.y=height(x,p.z);freeSpot();p.heading=y;yaw=y;pitch=pi||.03},[x,z,y,pi,+HOUR]);
 await pg.waitForTimeout(i?14000:30000);for(const on of(process.env.ONLY?[1]:[0,1])){await pg.evaluate(on=>{const L=__lv;L.keep=L.keep||L.sun;L.sun=on?L.keep:()=>{};L.U[12]=on;},on);await pg.waitForTimeout(5000);await pg.screenshot({path:`${out}_${i}_${on}.png`})}}
await b.close()})();
