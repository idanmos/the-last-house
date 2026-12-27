// The game's own checks (tests/game-tests.js) on the bench. node tests.js phone|desk|link
const fs=require('fs'),mode=process.argv[2];const ok=(n,p,i='')=>console.log((p?'PASS ':'FAIL ')+n+'  '+i);
(async()=>{const mk=require('./bench.js');
if(mode==='phone'){const B=await mk({out:process.env.OUT,phone:true,fake:true,hash:''});await B.go(8000);ok('phone loads',B.d.getElementById('load').hidden);ok('right to left',B.d.documentElement.dir==='rtl'||B.d.body.dir==='rtl',B.d.documentElement.dir);ok('no errors on phone',!B.errs.length,B.errs.slice(0,3).join('|').slice(0,300));
 if(global.gc)gc();const m=process.memoryUsage();ok('game heap under 400 MB (node, with the bench itself)',(m.heapUsed+m.arrayBuffers)/1048576<400,((m.heapUsed+m.arrayBuffers)/1048576|0)+' MB')}
if(mode==='desk'){const B=await mk({hash:'',W:480,H:300});await B.go(2000);p.x=-140;p.z=-315;yaw=1.1;freeSpot();window.__play.save();await B.go(6000,()=>window.__play.saved?.pos?.x===-140);ok('the spot is saved',window.__play.saved?.pos?.x===-140,JSON.stringify(window.__play.saved?.pos));
 p.x=6;p.z=25;const b=[...B.d.querySelectorAll('button')].filter(b=>/המשך|מהמקום/.test(b.textContent)).map(b=>b.textContent.trim().slice(0,40));B.say('buttons',b);
 crowd.length=0;if(window.__throng){__throng.agents.length=0;__throng.still=true}p.x=-140;p.z=-315;p.y=height(p.x,p.z,1e4);await B.go(8000);B.blind(false);for(let i=0;i<2;i++)await B.frame();B.shot(__dirname+'/out/s1.jpg');await B.frame();B.shot(__dirname+'/out/s2.jpg');B.blind(true);
 B.say('still pose: compare out/s1.jpg and out/s2.jpg with stillcmp.py');ok('draw calls under 900',parseInt(window.__drawn)>0&&parseInt(window.__drawn)<900,String(window.__drawn));ok('no errors on desktop',!B.errs.length,B.errs.slice(0,3).join('|').slice(0,300))}
if(mode==='link'){const B=await mk({search:'?at=herodium',fake:true});await B.go(20000,()=>!window.__arriving&&window.__arriveAt!=null);await B.go(3000);const [x,z]=landGame(31.6658,35.2414);ok('?at=herodium',Math.hypot(p.x-x,p.z-z)<400,(Math.hypot(p.x-x,p.z-z)|0)+' m')}
process.exit(0)})();
