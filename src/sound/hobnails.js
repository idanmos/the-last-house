// The soldiers' sandals. Their soles were studded with iron nails (hobnails and their prints were found at Gamla, Masada and on the
// siege roads), and on paving they rang: Josephus tells of the centurion Julianus who slipped on the Temple pavement because of them (War 6.85).
// Four steps are made once, in code; the nearest three walkers are heard, softly, up to 15 m away.
const hobnails={bank:null,seen:new WeakMap(),now:0};
hobnails.make=rate=>{ // a heel, then the ball of the foot: a handful of small nails that touch the stone a few milliseconds apart
 const n=Math.floor(rate*.2),all=new Float32Array(n*4);let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let s=0;s<4;s++){
  const out=all.subarray(s*n,(s+1)*n),nail=(t0,g)=>{const f=2100+r()*2600,h=f*(1.52+r()*.2),a=.0035+r()*.004;for(let i=Math.floor(t0*rate);i<n;i++){const t=i/rate-t0;if(t<0)continue;if(t>.05)break;out[i]+=g*(Math.sin(TAU*f*t)*.6*Math.exp(-t/a)+Math.sin(TAU*h*t)*.28*Math.exp(-t/a*1.7)+(r()*2-1)*.5*Math.exp(-t/.0011))}};
  for(let k=0;k<6;k++)nail(.002+r()*.013,.5+r()*.4);
  for(let k=0;k<9;k++)nail(.062+s*.006+k*.0035+r()*.004,.22+r()*.24);
  for(let i=0;i<n;i++){const t=i/rate;out[i]+=.75*Math.sin(TAU*(92*t-60*t*t))*Math.exp(-t/.02);if(t>.085)out[i]+=(r()*2-1)*.05*Math.exp(-(t-.085)/.03)} // the weight of the man, and the sole that leaves the stone
  let top=0;for(const v of out)top=max(top,abs(v));for(let i=0;i<n;i++)out[i]*=.8/top*min(1,(n-i)/(.01*rate))
 }
 return all};
hobnails.step=(n,d)=>{
 const H=hobnails,len=.2;if(!H.bank){const v=H.make(audio.sampleRate);H.bank=audio.createBuffer(1,v.length,audio.sampleRate);H.bank.getChannelData(0).set(v)}
 const s=audio.createBufferSource(),g=audio.createGain();s.buffer=H.bank;s.playbackRate.value=.92+(n.id%5)*.03+Math.random()*.05;
 g.gain.value=.2*(1-d/15)**1.6*(n.speed>2?1.3:1)*(.85+.3*Math.random());s.connect(g);
 if(audio.createStereoPanner){const q=audio.createStereoPanner();q.pan.value=clamp(((n.x-p.x)*cos(yaw)+(n.z-p.z)*sin(yaw))/max(1,d),-.8,.8);g.connect(q).connect(volume)}else g.connect(volume);
 s.start(0,floor(Math.random()*4)*len,len)};
(window.__frameFX||=[]).push(()=>{
 if(muted||!audio||audio.state!=='running'||window.__arriving)return;
 const near=[];for(const n of crowd)if(n.kind==='soldier'&&n.gait>.3&&!n.rider){const d=hypot(n.x-p.x,n.z-p.z);if(d<15&&abs(n.y-p.y)<5)near.push([d,n])}
 near.sort((a,b)=>a[0]-b[0]);
 for(const [d,n] of near.slice(0,3)){const k=floor(n.phase/PI),was=hobnails.seen.get(n);hobnails.seen.set(n,k);if(was!==undefined&&k!==was&&surfaceAt(n.x,n.z)==='stone')hobnails.step(n,d)}
});
