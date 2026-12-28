'use strict';
// The sample clock owns both parts of the score. The movement phase owns impacts.
// Keep audio randomness independent of the seeded geometry and the crowd.
let audio,volume,musicMix,rhythmMix,master,hall,contacts,scoreEpoch=null,pulseOn=false;
let explicitSilence=false,beatSerial=0,acousticStamp=-1,attempt=0;
let outputProbe,probeData,signalReady=false,probeTimer;
function verifySignal(){
 if(!outputProbe||muted||document.hidden||audio.state!=='running'||scoreEpoch===null||audio.currentTime<scoreEpoch)return;
 outputProbe.getFloatTimeDomainData(probeData);
 if(probeData.some(v=>Math.abs(v)>.0005)){
  signalReady=true;clearInterval(probeTimer);probeTimer=null;audioStatus()
 }
}
const decoded={},loading={};
function blendBus(bus,value,fade=.068){
 if(!audio||!bus)return;
 let t=audio.currentTime;
 bus.gain.cancelScheduledValues(t);
 bus.gain.setTargetAtTime(value,t,fade)
}
function applyMix(){
 if(!audio)return;
 blendBus(master,muted||document.hidden?0:.89,.023);
 blendBus(volume,Number($('foley').value)*.01);
 blendBus(musicMix,Number($('score').value)*.01);
 $('sound').querySelector('use').setAttribute('href',muted?'#soundOff':'#soundOn');
 const title=muted?'הפעלת מוזיקה וצלילים':'השתקת מוזיקה וצלילים';
 $('volume').textContent=title;$('sound').title=title;$('sound').setAttribute('aria-label',title);
 $('sound').setAttribute('aria-pressed',String(!muted))
}
function audioStatus(){
 const pending=!muted&&audio?.state!=='running';
 $('sound').classList.toggle('pending',pending);
 const title=pending?'נגיעה להפעלת השמע':muted?'הפעלת מוזיקה וצלילים':'השתקת מוזיקה וצלילים';
 $('sound').setAttribute('aria-label',title);$('sound').title=$('volume').textContent=title;
 let state=muted?'מושתק':pending?'נגיעה במסך תפעיל את הקול':scoreEpoch===null||!contacts||!pulseOn?'טוען מוזיקה…':signalReady?'הקול פועל · במעלה ההר · פסקול מקורי':'במעלה ההר · פסקול מקורי';
 if(!muted&&!pending&&!Number($('score').value)&&!Number($('foley').value))state='עוצמת הקול באפס';
 if(!muted&&(!contacts||scoreEpoch===null||!pulseOn)&&attempt>=3)state='טעינת הצליל נקטעה. גע במסך כדי לנסות שוב';
 $('musicStatus').textContent=state;
 if(!muted)$('sound').title=state+' · '+title
}
function playTrack(name,destination,period){
 const s=audio.createBufferSource();s.buffer=decoded[name];s.loop=true;
 s.loopStart=0;s.loopEnd=min(period,s.buffer.duration);s.connect(destination);
 const at=max(audio.currentTime+.018,scoreEpoch);
 s.start(at,(at-scoreEpoch)%period)
}
function joinParts(){
 contacts=decoded.steps;
 if(decoded.ascent&&scoreEpoch===null){
   scoreEpoch=audio.currentTime+.045;playTrack('ascent',musicMix,96);
   if(outputProbe&&!probeTimer)probeTimer=setInterval(verifySignal,110)
 }
 if(decoded.pulse&&scoreEpoch!==null&&!pulseOn){
   pulseOn=true;playTrack('pulse',rhythmMix,8)
 }
 audioStatus()
}
function loadPart(name){
 if(loading[name]||decoded[name])return;
 loading[name]=true;
 fetch(name+(name==='steps'?'.wav':'.mp3')).then(r=>{
   if(!r.ok)throw Error('audio '+name+' '+r.status);return r.arrayBuffer()
 }).then(b=>audio.decodeAudioData(b)).then(buf=>{
   decoded[name]=buf;joinParts()
 }).catch(()=>{
   loading[name]=false;attempt++;audioStatus();
   if(attempt<=3)setTimeout(()=>loadPart(name),900*attempt)
 })
}
function unlockAudio(){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC){$('musicStatus').textContent='צליל אינו זמין בדפדפן';return}
 if(!audio){
  try{audio=new AC({latencyHint:'interactive'})}catch{try{audio=new AC()}catch{return}}
  master=audio.createGain();master.gain.value=0;
  let guard=audio.createDynamicsCompressor();
  guard.threshold.value=-8;guard.knee.value=5;guard.ratio.value=5;guard.attack.value=.005;guard.release.value=.14;
  master.connect(guard);
  // Meter the real samples delivered by the master bus, independently of decode status.
  if(audio.createAnalyser){
   outputProbe=audio.createAnalyser();outputProbe.fftSize=2048;
   probeData=new Float32Array(outputProbe.fftSize);guard.connect(outputProbe).connect(audio.destination)
  }else guard.connect(audio.destination);
  function bus(dest,v=0){let b=audio.createGain();b.gain.value=v;b.connect(dest);return b}
  volume=bus(master);musicMix=bus(master);rhythmMix=bus(musicMix);hall=bus(volume);
  for(let [lag,gain,side] of [[.046,.52,-.49],[.085,.33,.55],[.124,.27,.17],[.181,.15,-.39]]){
   let echo=audio.createDelay(.3);echo.delayTime.value=lag;
   let low=audio.createBiquadFilter();low.frequency.value=1830;
   let send=audio.createGain();send.gain.value=gain;
   if(audio.createStereoPanner){
    let pan=audio.createStereoPanner();pan.pan.value=side;send.connect(pan).connect(hall)
   }else send.connect(hall);
   echo.connect(low).connect(send);
   (hall.taps??=[]).push(echo)
  }
  audio.onstatechange=audioStatus
 }
 if(audio.state!=='running'&&!document.hidden)audio.resume().then(audioStatus,audioStatus);
 if(!explicitSilence)muted=false;
 applyMix();audioStatus();
 for(let name of ['ascent','steps','pulse'])loadPart(name)
}
function sound(){
 if(!muted&&audio?.state!=='running'){explicitSilence=false;unlockAudio();return}
 explicitSilence=!muted;muted=explicitSilence;
 if(muted){applyMix();audioStatus()}else unlockAudio()
}
$('sound').onclick=$('volume').onclick=sound;
for(let id of ['score','foley']){
 let input=$(id);
 try{let value=localStorage.getItem('lastHouse.'+id);if(value!==null)input.value=value}catch{}
 input.oninput=()=>{
  explicitSilence=false;unlockAudio();
  try{localStorage.setItem('lastHouse.'+id,input.value)}catch{}
 }
}
function gesture(e){
 if(explicitSilence||e.target.closest?.('#sound,#volume'))return;
 if(!audio||audio.state!=='running'||attempt>0&&(!contacts||scoreEpoch===null||!pulseOn))unlockAudio()
}
for(let evt of ['pointerdown','pointerup','touchend','keydown','click'])addEventListener(evt,gesture,{capture:true,passive:true});
// Leave the connection free for the opening scene. Gestures can always unlock audio.
addEventListener('pageshow',()=>{if(!explicitSilence&&!document.hidden&&(audio||!portable&&framesShown))unlockAudio()});
if(portable)audioStatus();
document.addEventListener('visibilitychange',()=>{
 clearInput();if(!audio)return;
 if(document.hidden){applyMix();audio.suspend().catch(()=>{})}
 else if(!muted)unlockAudio()
});
function sounds(){
 if(muted||!audio||audio.currentTime-acousticStamp<.124)return;
 acousticStamp=audio.currentTime;nearbySounds();
 let enclosed=current===24||current===10||current===17||current===4&&p.x>-270&&p.y< -1;
 blendBus(hall,enclosed?.49:p.z<125?.19:.039,.32);
 blendBus(rhythmMix,p.riding?smooth(1.5,9,p.pace)*.244:smooth(1.85,4.6,p.pace)*.126,.29)
}
function hoofSound(side,ground,delay=0,fore=false,subject=p){
 if(muted||!audio||!contacts||audio.state!=='running')return;
 let ride=subject.study||subject.riding,bare=!ride&&onMount(p.x,p.z),hard=ground==='stone';
 let type=ground==='water'?3:ground==='grass'?2:ground==='earth'?1:bare?4:0;
 let idx=(ride?20:0)+type*4+((beatSerial++ + (side<0?2:0))%4);
 let snd=audio.createBufferSource(),g=audio.createGain();snd.buffer=contacts;
 snd.playbackRate.value=(side<0?.971:1.039)*(fore?1.08:.97)*(.954+Math.random()*.092)*(ride?1:1+.1*smooth(2,4,subject.pace));
 g.gain.value=(ride?.49:.36)*(hard&&bare?.77:1)*clamp(.38+subject.pace*(ride?.076:.137),.39,1.03)*(.86+.14*Math.random());
 snd.connect(g);
 if(audio.createStereoPanner){
  let pan=audio.createStereoPanner();pan.pan.value=side*(first?.235:.129);g.connect(pan).connect(volume)
 }else g.connect(volume);
 for(let tap of hall.taps)g.connect(tap);
 snd.start(audio.currentTime+delay,idx*.5,.5)
}
// Small resonant events at the nearest water source and bird calls in the grove.
// Web Audio's listener-relative pan follows the camera during free look.
let nextCall=0;
function nearbySounds(){
 if(audio.state!=='running')return;
 function event(x,z,from,to,ms,gain,delay){
  const d=hypot(x-p.x,z-p.z),at=audio.currentTime+delay;
  const v=audio.createGain(),osc=audio.createOscillator();
  osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+ms);
  v.gain.setValueAtTime(.00002,at);v.gain.linearRampToValueAtTime(gain,at+.008);v.gain.exponentialRampToValueAtTime(.00002,at+ms);
  osc.connect(v);
  if(audio.createStereoPanner){
    const pan=audio.createStereoPanner();
    pan.pan.value=clamp(((x-p.x)*cos(yaw)+(z-p.z)*sin(yaw))/max(.4,d),-.91,.91);
    v.connect(pan).connect(volume)
  }else v.connect(volume);
  osc.start(at);osc.stop(at+ms+.005)
 }
 const court=hypot(p.x+133.81,p.z+248)<16,stream=isWetSeason()&&abs(p.z-333)<12&&p.x>=-385&&p.x<268;
 if(court||stream){
   for(let i=0;i<5;i++){
    let x=court?-133.81:p.x+Math.random()*7-3.5,z=court?-248+(floor(Math.random()*6)-2.5)*1.84:333;
    let f=380+Math.random()**2*1390,gain=.012*smooth(14,1,hypot(p.x-x,p.z-z));
    if(gain>.0001)event(x,z,f,f*1.31,.053+.042*Math.random(),gain,i*.024+Math.random()*.02)
   }
 }
 if(acousticStamp>nextCall&&p.z>350&&p.z<750&&solar.alt>0){
  nextCall=acousticStamp+4+Math.random()*8;
  const x=p.x+14*cos(time),z=p.z+14*sin(time);
  for(let j=0;j<3;j++)event(x,z,1800+j*85,j===2?1300:2850,.14,.009,.16*j)
 }
}
