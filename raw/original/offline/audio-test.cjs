// Decode the exact shipped files, including the very beginning of the score.
// This check complements the live Web Audio meter. Requires FFmpeg.
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const rate=32000;
function samples(name,seconds){
 const out=execFileSync('ffmpeg',['-v','error','-i','dist/'+name,'-af',name.endsWith('.wav')?'anull':'pan=mono|c0=0.5*c0+0.5*c1','-ar',String(rate),'-f','f32le','-'],{maxBuffer:18000000});
 const arr=new Float32Array(out.buffer,out.byteOffset,out.byteLength/4);
 assert(Math.abs(arr.length/rate-seconds)<.07);
 assert(arr.every(v=>Number.isFinite(v)&&Math.abs(v)<1.05));
 return arr
}
function db(a,start,length){
 const slice=a.subarray(Math.round(start*rate),Math.round((start+length)*rate));
 return 10*Math.log10(slice.reduce((n,v)=>n+v*v,0)/slice.length)
}
const track=samples('ascent.mp3',96),pulse=samples('pulse.mp3',8),fx=samples('steps.wav',20);
assert(db(track,0,.1)>-45);
assert(db(pulse,0,8)>-45);
for(let i=0;i<40;i++)assert(db(fx,i*.5,.45)>-55,'Contact '+i);
console.log('Opening 100ms mean level (mono)',db(track,0,.1).toFixed(1),'dBFS. 96s score, 8s pulse, 40 movement cues verified.');
