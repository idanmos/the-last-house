const B=require('./env.js')({out:process.argv[2]||'/root/lh/out122',W:+(process.env.W||640),H:+(process.env.H||360),search:process.env.S||'?notitle',hash:process.env.HASH||'',phone:!!process.env.PHONE});
const zz=(n)=>new Promise(r=>setTimeout(r,n));
(async()=>{const t0=Date.now();await B.start();let last=0;
for(let i=0;;i++){const s=Date.now();await B.frame();const f=Date.now()-s;if(f<15)await zz(15);const el=B.d.getElementById('load');if(Date.now()-last>8000){last=Date.now();console.log(i,Date.now()-t0,'ms/frame',f,B.d.getElementById('loadPhase').textContent,el.hidden,'heap',process.memoryUsage().heapUsed>>20,'arr',window.__arriving)}if(el.hidden&&i>5)break;if(Date.now()-t0>+(process.env.T||240000))break;}
console.log('loaded',Date.now()-t0,'missing',[...B.missing]);const E=Date.now();let n=0,slow=0;while(Date.now()-E<+(process.env.T2||30000)){const s=Date.now();await B.frame();n++;slow=Math.max(slow,Date.now()-s);if(Date.now()-s<10)await zz(10)}console.log('frames',n,'slowest',slow);
B.shot('/root/lh/h/a.jpg');console.log(typeof p==='undefined'?'':[p.x,p.y,p.z],'drawn',window.__drawn,'errs',B.errs.length);process.exit(0)})();
