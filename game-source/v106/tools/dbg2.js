const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:480,height:300}});pg.on('console',m=>{if(!/404|GL Driver/.test(m.text()))console.log('LOG',m.type(),m.text().slice(0,900))});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('http://localhost:8767/index.html?notitle&packs=0',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});await pg.evaluate(()=>chooseTime(570));await pg.waitForTimeout(8000);

const mean=async n=>{await pg.waitForTimeout(3500);const f='vol/d_'+n+'.png';await pg.screenshot({path:f});};
await mean('0');
console.log(await pg.evaluate(()=>{const r=__light.renderer;r.debug.checkShaderErrors=true;__lv.keep=__lv.sun;__lv.sun=()=>{};__lv.U[12]=0;return ''}));await mean('off');
console.log(await pg.evaluate(()=>{const r=__light.renderer,gl=r.getContext(),out=[];for(const p of r.info.programs){gl.useProgram(p.program);if(!gl.getProgramParameter(p.program,gl.LINK_STATUS))out.push(p.name+' '+gl.getProgramInfoLog(p.program).slice(0,200))}r.state.reset&&r.resetState();return out.length+' bad '+out.slice(0,4).join('|')+' of '+r.info.programs.length}));
// draw straight to the screen, without the post chain
console.log(await pg.evaluate(()=>{const r=__light.renderer,gl=r.getContext();r.setRenderTarget(null);const T=THREE,t=new T.WebGLRenderTarget(64,40,{type:T.FloatType});const cam=window.__cam||window.__camera||__threeEng.camera;if(!cam)return 'no cam '+Object.keys(__threeEng);r.setRenderTarget(t);const res={};const px=new Float32Array(64*40*4);
 const test=l=>{r.render(__scene,cam);r.readRenderTargetPixels(t,0,0,64,40,px);let n=0,s=0;for(let i=0;i<px.length;i++)if(!isFinite(px[i]))n++;else s+=px[i];res[l]=[n,s/px.length]};
 test('off');__lv.U[12]=1;test('on');const k=[...__lv.U];__lv.U[8]=__lv.U[9]=__lv.U[10]=0;test('nosun');__lv.U.set(k);
 const bad=[];__lv.U[12]=0;__scene.traverse(o=>{});r.setRenderTarget(null);return JSON.stringify(res)}));
await b.close()})();
