// node view.js name w h phone step 'expr run each 300ms until true' waitAfter
const {chromium}=require('playwright');const [,,name,w,h,phone,js,after]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:+w,height:+h},...(+phone?{hasTouch:true,isMobile:true}:{})});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('http://localhost:8767/index.html?notitle&packs=0&battle=1');await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000});
const r=await pg.evaluate(js);await pg.waitForTimeout(+after||4000);await pg.screenshot({path:__dirname+'/v_'+name+'.jpg',type:'jpeg',quality:82,timeout:90000});console.log(name,JSON.stringify(r),errs.slice(0,3).join('|'));await b.close()})();
