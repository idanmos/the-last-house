// node ab.js PORT out : phone pictures at fixed places
const {chromium}=require('playwright');const [,,PORT,out]=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:440,height:724},deviceScaleFactor:2,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('http://localhost:'+PORT+'/index.html?notitle',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
const S=[[-420,NaN,-1.57,570],[-300,-320,.6,570],[-640,NaN,1.57,960],[-260,-176,1.57,350],[-930,30,-.4,600],[-700,NaN,1.57,570,1]];
for(let i=0;i<S.length;i++){await pg.evaluate(([x,z,y,h,room])=>{chooseTime(h);p.riding=false;p.x=x;p.z=z==null||isNaN(z)?pilgrimZ(x):z;p.y=height(p.x,p.z);freeSpot();p.heading=yaw=y;pitch=.03;if(room&&window.__room)try{__room.enter(__doorNear?.()||undefined)}catch(e){console.log(e)}},S[i]);
 await pg.waitForTimeout(i?22000:45000);await pg.addStyleTag({content:'#coach,.hint,.tip{display:none!important}'});await pg.screenshot({path:`vol/${out}_${i}.png`})}
await b.close()})();
