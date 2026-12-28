// frame time of the main draw with the traced light off/on, alternating, phone build
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:440,height:724},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true});
await pg.goto('http://localhost:'+process.argv[2]+'/index.html?notitle',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
await pg.evaluate(()=>{chooseTime(570);p.riding=false;p.x=-420;p.z=pilgrimZ(-420);p.y=height(p.x,p.z);freeSpot();p.heading=yaw=1.57;pitch=.03});await pg.waitForTimeout(40000);
console.log(await pg.evaluate(async()=>{const r=__light.renderer,gl=r.getContext(),T=THREE,t=new T.WebGLRenderTarget(660,1086,{type:T.HalfFloatType,samples:0}),cam=window.__cam||__threeEng.camera,px=new Uint16Array(4);const out={off:[],on:[]};__lv.sun=()=>{};
 for(let i=0;i<16;i++){const on=i&1;__lv.U[12]=on;const a=performance.now();r.setRenderTarget(t);r.render(__scene,cam);r.readRenderTargetPixels(t,0,0,1,1,px);out[on?'on':'off'].push(performance.now()-a|0);r.setRenderTarget(null);await new Promise(f=>setTimeout(f,0))}
 for(const k in out)out[k].sort((a,b)=>a-b);return JSON.stringify(out)}));await b.close()})();
