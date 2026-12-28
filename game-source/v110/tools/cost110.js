// frame time v109 live copy against the working copy: node cost110.js "<x,z,yaw>|..."
const {chromium}=require('playwright');const med=a=>a.sort((x,y)=>x-y)[a.length>>1];(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
for(const port of [8768,8767,8768,8767]){const pg=await b.newPage({viewport:{width:440,height:840},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true});
pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:${port}/index.html?notitle`,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});let o='';
for(const v of process.argv[2].split('|')){const [x,z,y]=v.split(',').map(Number);await pg.evaluate(([x,z,y])=>{chooseTime(600);p.x=x;p.z=z;p.y=height(x,z);yaw=p.heading=y},[x,z,y]);await pg.waitForTimeout(12000);
o+=` ${x},${z}: `+await pg.evaluate(async()=>{const f=[];let l=performance.now();const S=window.__threeEng?.renderer?.info;await new Promise(r=>{let n=0;(function t(){const c=performance.now();f.push(c-l);l=c;++n<16?requestAnimationFrame(t):r()})()});f.shift();f.sort((a,b)=>a-b);return f[f.length>>1].toFixed(0)+' ms '+(S?S.render.calls+' calls '+(S.render.triangles/1e3|0)+'k tri':'')})}
console.log(port==8768?'v109':'new ',o);await pg.close()}await b.close()})();
