// Launch using the actual packed files and browser decompression protocol.
// Simulated time for throttling, actual CPU wall clock for the first render.
const fs=require('node:fs'),assert=require('node:assert/strict');
const chrome= !process.argv.includes('--gpu');
const source=f=>fs.readFileSync('dist/'+f,'utf8');
const html=source('index.html');
const scripts=[...html.matchAll(/<script src="([a-zA-Z-]+\.js)(?:\?v=\d+)?"/g)].map(m=>source(m[1])).join('\n');
let mock=fs.readFileSync('offline/passages-test.cjs','utf8').split('const mock=`')[1].split('`;')[0];
mock=mock.slice(0,mock.indexOf('const window='));
const env=fs.readFileSync('offline/mobile-test.cjs','utf8').split('const env=`')[1].split('`;')[0].replace(/\$\{chrome\?[^}]*\}/,chrome?'iPhone CriOS/131.0':'iPhone').replace('const houseLaunch={error','const houseLaunch=window.houseLaunch={stream:true,error');
const test=`
hour=9.15;flow=false;
const rescue=process.argv.includes('--interrupted');
if(rescue)sessionStorage.setItem('house.v19.pending',JSON.stringify({id:'mat0',t:Date.now()}));
let startClock=globalThis.performance.now();
await start();console.log('ms to first frame (simulated DOM, local files)',Math.round(globalThis.performance.now()-startClock));
assert(districtStream.active);assert(canStream&&portable);assert(gpu!==chrome);
assert(framesShown===1&&current===22);
assert.equal(requests.length,2);
console.log('Street',districtStream.stats(),solids.length,lamps.length,process.memoryUsage().arrayBuffers/1e6);
assert.equal(solids.length,5775);assert.equal(lamps.length,425);
if(chrome)assert(new Set(output).size>1000);
const before=p.pedometer;keys.add('KeyW');for(let j=0;j<15;j++)move(.05);keys.clear();assert(p.pedometer>before);
while(!$('load').hidden){
 for(const fn of raf.splice(0))fn(performance.now());
}
const waitForScene=async()=>{for(let j=0;j<100&&districtStream.stats().running;j++)await new Promise(r=>globalThis.setTimeout(r,3))};
async function sampleCost(ms=17,moving=false){
 t+=300;districtStream.tick(ms,moving,.017);await waitForScene();
 assert(districtStream.stats().extra<=districtStream.stats().limit)
}
if(rescue||basicOnly){
 for(let i=0;i<64;i++)await sampleCost();
 assert.equal(requests.length,2);assert.equal($('streamToggle').checked,false);
 $('streamToggle').checked=true;$('streamToggle').onchange();
 for(let i=0;i<32;i++)await sampleCost();
 assert(requests.length>2&&districtStream.stats().pages>0);
 if(rescue)assert(!requests.some(s=>s.includes('mat0')));
 console.log('Conservative startup and manual resumption passed');return
}
const stablePos=[p.x,p.z];
for(let i=0;i<48;i++)await sampleCost();
assert.deepEqual([p.x,p.z],stablePos);
console.log('After detail requests',requests.slice(0,11),districtStream.stats());
assert(districtStream.stats().pages>0);
assert(requests.some(s=>s.includes('mat')));assert(!districtStream.stats().failed);
for(let j=0;j<6;j++)await sampleCost(250,true);
assert(districtStream.stats().held);
for(let j=0;j<48;j++)await sampleCost();
assert(!districtStream.stats().held);
const toggle=$('streamToggle');toggle.checked=false;toggle.onchange();
startEastRide(false);assert(p.riding);const prevCount=requests.length;
for(let j=0;j<28;j++)await sampleCost();
assert.equal(requests.length,prevCount);
toggle.checked=true;toggle.onchange();
for(let j=0;j<30;j++)await sampleCost();
assert(requests.includes('rider.glb'));
time+=1;frame(performance.now());if(chrome)assert(new Set(output).size>1000);
for(const i of [6,11,2,17,0,25,30,31,22]){
 visit(i);for(let j=0;j<16;j++)await sampleCost();assert.equal(current,i)
}
console.log('After travel',districtStream.stats(),requests.length,'requests');
assert(peak===1);
if(!chrome){fail({preventDefault(){}});assert(!gpu&&districtStream.stats().held);assert.equal(current,22)}
visit(24);malformed=true;for(let j=0;j<42;j++)await sampleCost();
assert(districtStream.stats().locked);assert(!houseLaunch.failed);
const frozenCount=requests.length;
frame(performance.now());assert(new Set(output).size>100);assert.equal(current,24);
visit(22);frame(performance.now());assert(new Set(output).size>1000);assert.equal(current,22);
for(let j=0;j<12;j++)await sampleCost();assert.equal(requests.length,frozenCount);
malformed=false;toggle.checked=false;toggle.onchange();toggle.checked=true;toggle.onchange();
for(let j=0;j<20;j++)await sampleCost();
assert(!districtStream.stats().locked&&requests.length>frozenCount);
console.log('Throttling, resumption, limit, failure isolation and movement passed')
`;
const controls=`
let requests=[],malformed=false,peak=0,inflight=0,t=1;
const performance={now:()=>t};
const fetch=async name=>{
 requests.push(name);
 if(!name.includes('start.')&&!name.includes('first.'))peak=Math.max(peak,++inflight);
 await new Promise(resolve=>globalThis.setTimeout(resolve,0));
 inflight=Math.max(0,inflight-1);
 if(malformed&&requests.length%2)return new Response('',{status:503});
 const file=fs.readFileSync('dist/'+name.split('?')[0]);
 return new Response(malformed?file.subarray(0,90):file)
};
`;
new Function('assert','fs','chrome','return (async()=>{'+mock+(process.argv.includes('--lite')?env.replace("search:''","search:'?lite=1'"):env)+controls+scripts+'\n'+test+'})()')(assert,fs,chrome).catch(e=>{console.error(e.stack);process.exitCode=1});
