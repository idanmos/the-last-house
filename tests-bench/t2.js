(async()=>{const B=await require('./bench.js')({hash:process.argv[2]||'',W:+(process.env.W||800),H:+(process.env.H||450)});
await B.go(3000);B.say('at',[p.x,p.y,p.z,yaw,pitch],B.d.getElementById('here').textContent,'drawn',window.__drawn);
B.blind(false);await B.go(1);B.say('drawn1');window.__threeEng.renderer.shadowMap.needsUpdate=true;await B.go(1);await B.go(1);B.shot('/root/lh/h/'+(process.argv[3]||'a')+'.jpg');B.say('shot');console.log(B.errs.slice(0,6).join('\n').slice(0,2000));process.exit(0)})();
