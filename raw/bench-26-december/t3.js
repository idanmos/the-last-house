(async()=>{const B=await require('./bench.js')({hash:process.argv[2]||'',fake:true,phone:!!process.env.PHONE});
__drawn3.calls=__drawn3.tris=0;const n=await B.go(4000);B.say('frames',n,'at',[p.x,p.y,p.z,yaw,pitch],B.d.getElementById('here').textContent,'calls',__drawn3.calls/n|0,'tris',__drawn3.tris/n|0,window.__arrivals);
console.log(B.errs.slice(0,6).join('\n').slice(0,2000),(window.__warns||[]).slice(0,5).join('\n').slice(0,1500));process.exit(0)})();
