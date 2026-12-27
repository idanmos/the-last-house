// every way to Caesarea ends on the stage. node caes.js map|link|save|hash
process.on('unhandledRejection',e=>{console.log('REJ',e.stack);process.exit(1)});(async()=>{const g=process.argv[2],B=await require('./bench.js')({hash:g==='link'?'#at-caesarea':'',fake:true,phone:true});await B.go(1500);const say=(...a)=>B.say(...a),K=()=>__villageKit.theatre;
const done=async(name,want)=>{await B.go(1000);await B.go(90000,()=>!window.__arriving&&!window.__linkWait);await B.go(1500);const w=want||K().arrive,d=Math.hypot(p.x-w[0],p.z-w[1]);say(d<1.5?'PASS':'FAIL',name,'off by',d.toFixed(2),'m, height over floor',(p.y-__regions.heightAt(p.x,p.z)).toFixed(2),'view',yaw.toFixed(2),'pending',window.__arriveAt,!!window.__keepSpot,'errors',B.errs.length)};
if(g==='link')await done('#at-caesarea');
if(g==='map'){const L=landPlaces.find(q=>q[0]==='קיסריה');const q=jPlace(L[0],L[1],L[2]);q.go();await done('from the map');const s=__landSites.find(s=>s.id==='caesarea');p.x+=40;travelLand(s.he,s.lat,s.lon);await done('chosen again when already there');
 p.x=__villageKit.caesarea.market[0];p.z=__villageKit.caesarea.market[1];p.y=height(p.x,p.z);await B.go(60000,()=>!window.__arriving);await B.go(1000);travelLand(s.he,s.lat,s.lon);await done('from the market of the city');
 dz=1;for(let i=0;i<60;i++)move(1/30);dz=0;const at=[p.x,p.z];await B.go(500);const pos=[p.x,p.z,1.23];visit(16);await B.go(1000);await B.go(90000,()=>!window.__arriving);travelLand('קיסריה',31.7781+(pos[0]-6)/111000,35.2354+(pos[1]-25)/94370,pos);await done('a saved game in the theatre',pos)
 travelLand('קיסריה',31.7781+(80648-6)/111000,35.2354+(-32404-25)/94370,[80648,-32404,.5]);await done('a saved game in the street',[80648,-32404])}
if(g==='hash'){location.hash='#theatre';dispatchEvent(new (window.HashChangeEvent||Event)('hashchange'));await done('link while open')}
process.exit(0)})();
