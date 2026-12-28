// Simulate the iOS launch path and context-loss event. The software pixels,
// mesh data and controls are real. The GL command recorder checks buffer ranges.
const fs=require('fs'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync('dist/'+f,'utf8');
const html=source('index.html');
const scripts=['layout.js','scans.js','ewer.js','light-cache.js'].map(source).join('\n')+'\n'+[...html.matchAll(/<script src="([a-zA-Z-]+\.js)(?:\?v=\d+)?"/g)].map(m=>source(m[1])).join('\n');
assert(!scripts.includes('location.reload('));
let mock=fs.readFileSync('offline/passages-test.cjs','utf8').split('const mock=`')[1].split('`;')[0];
mock=mock.slice(0,mock.indexOf('const window='));
const chrome=process.argv.includes('--chrome');
const env=`
const window=globalThis,location={hash:'',search:''},navigator={userAgent:'${chrome?'iPhone OS 18_0 like Mac OS X CriOS/134.0.0 Mobile':'iPhone'}',maxTouchPoints:5};
const sessionStorage={...localStorage,removeItem(k){delete storage[k]}},innerWidth=393,innerHeight=852,devicePixelRatio=3;
const raf=[],requestAnimationFrame=fn=>raf.push(fn),setTimeout=(fn,n)=>{if(!n||n===120||n===340)fn()},clearTimeout=()=>{},setInterval=()=>{},addEventListener=()=>{};
const houseLaunch={error(s){throw Error(s)}};
let total=0,startupBytes=0,calls=0,bytes=0,largest=0,fail,output,alloc=0,oldCanvas;
const ctx=new Proxy({
 getImageData(x,y,w,h){return this.createImageData(w,h)},
 createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
 putImageData(im){output=new Uint32Array(im.data.buffer)},
 createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return this.createLinearGradient()}
},{get:(o,k)=>o[k]??(()=>{})});
const gl=new Proxy({
 NO_ERROR:0,FRAMEBUFFER_COMPLETE:1,getError(){return 0},isContextLost(){return false},
 checkFramebufferStatus(){return 1},getShaderParameter(){return true},getProgramParameter(){return true},
 getExtension(){return null},createBuffer(){return {}},bindBuffer(_,b){this.bound=b},
 bufferData(_,v){this.bound.size=typeof v==='number'?v:v.byteLength;largest=Math.max(largest,this.bound.size)},
 getBufferParameter(){return this.bound.size},
 bufferSubData(_,start,v){assert(start>=0&&start+v.byteLength<=this.bound.size);assert(v.byteLength%28===0);bytes+=v.byteLength},
 drawArrays(_,start,n){assert(n%3===0);assert(start>=0&&Number.isFinite(start));calls++;total+=n}
},{get:(o,k)=>o[k]??(()=>{})});
const orig=element;
const make=tag=>Object.assign(orig(tag),{cloneNode(){return make('replacement')},replaceWith(a){elements.game=a},
 addEventListener(k,f){if(k==='webglcontextlost')fail=f},
 getContext(type,opts){if(type==='webgl2'){if(chrome)throw Error('Unexpected WebGL request');assert(!opts.antialias);return gl}return ctx}});
document.getElementById=k=>elements[k]??=make(k);
document.createElement=make;
`;
const test=`
assert(portable);
refineSculpt=()=>{};
await start();
if(chrome){
 assert(safeView&&chromeIOS&&!gpu);assert(current===22&&framesShown);assert(!graphics&&output);assert(!fail&&calls===0);
 for(let f=1;f<=5;f++)for(let fn of raf.splice(0))fn(performance.now()+f*250);
 assert($('load').hidden&&new Set(output).size>1000);
 console.log('Chrome iOS simulation: first street, no WebGL, colours',new Set(output).size,canvas.width,canvas.height);
 const before=p.pedometer;keys.add('KeyW');
 for(let j=0;j<18;j++)move(.05);keys.clear();
 assert(p.pedometer>before);
 startEastRide(false);assert(p.riding);frame(performance.now()+2000);
 assert(new Set(output).size>500);
 const [c,show]=camera(innerWidth/innerHeight);
 assert(show&&Math.hypot(p.x-c.x,p.z-c.z)*c.fw>1.69);
 for(let key of ['all','town','mount','east']){mapArea=key;paintMap()}
 assert(!fail&&calls===0);
 console.log('Movement, horse framing and map OK. Array memory MB',process.memoryUsage().arrayBuffers/1e6);
 return
}
assert(gpu);assert.equal(current,22);assert(framesShown>0);assert(calls>0);
for(let f=0;f<5;f++){for(const fn of raf.splice(0))fn(performance.now()+f*30)}
assert($('load').hidden);assert(!storage[bootKey]);
startupBytes=bytes;console.log('First scene calls / upload MB / static buffer MB',calls,startupBytes/1e6,staticMeshBytes/1e6);
assert(startupBytes<staticMeshBytes);
for(let i of [0,2,4,11,13,14,25,27,29,30,31,22]){
 visit(i);frame(performance.now())
}
for(let key of ['all','town','mount','east']){mapArea=key;paintMap();assert($('pins').children.some(n=>!n.hidden))}
let old=canvas;fail({preventDefault(){}});assert.notEqual(canvas,old);assert(!gpu);assert.equal(current,22);
frame(performance.now());assert(output&&new Set(output).size>140);assert.equal(canvas.onpointerdown,old.onpointerdown);
console.log('Software recovery at',canvas.width,canvas.height,'colours',new Set(output).size);
startEastRide(false);assert(p.riding);frame(performance.now());assert(new Set(output).size>140);
for(let coat of ['bay','flax','ash']){
 $('livery').onchange({target:{value:coat}});assert.equal(livery,coat);
 const [cam,show]=camera(innerWidth/innerHeight);const v=actors(p,1,cam,show);assert(v.every(Number.isFinite))
}
for(let back of [false,true])for(let fast of [true,false]){
 startEastRide(true,back);assert(p.riding&&trailSign);running=fast;
 const d=p.pedometer;
 for(let steps=0;steps<26000&&trailSign;steps++){
  time+=.041;move(.041);assert(p.riding);assert(valid(p.x,p.z,p.y))
 }
 console.log('Extended ride',back,fast,p.x,p.z,Math.round(p.pedometer-d));
 assert(back?p.z<=98:p.z>=1508)
}
console.log('Maximum buffer MB',largest/1e6,'total array memory MB',process.memoryUsage().arrayBuffers/1e6);
`;
new Function('assert','chrome','return (async()=>{'+mock+env+scripts+'\n'+test+'})()')(assert,chrome).catch(e=>{console.error(e.stack);process.exitCode=1});
