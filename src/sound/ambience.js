// sound.js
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
 const quiet=muted||document.hidden;
 blendBus(master,quiet?0:.89,quiet?.023:audio.currentTime<9?2.6:.25); // the first sound of all comes up from nothing, slowly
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
let ascentEl=null,ascentNode=null;
function syncAscentPlay(){
 if(!ascentEl)return;
 if(muted||document.hidden){try{ascentEl.pause()}catch{}}
 else if(audio?.state==='running'){ascentEl.play().catch(()=>{})}
}
document.addEventListener('visibilitychange',syncAscentPlay);
function joinParts(){
 contacts=decoded.steps;
 if(decoded.ascent&&scoreEpoch===null){
   scoreEpoch=audio.currentTime+.045;
   if(decoded.ascent===ascentEl){syncAscentPlay()}
   else{playTrack('ascent',audio._theme,96)}
   if(outputProbe&&!probeTimer)probeTimer=setInterval(verifySignal,110)
 }
 if(decoded.pulse&&scoreEpoch!==null&&!pulseOn){
   pulseOn=true;playTrack('pulse',rhythmMix,8)
 }
 audioStatus()
}
function loadPart(name){
 if(window.__STANDALONE_LIVE__)return;
 if(loading[name]||decoded[name])return;
 loading[name]=true;
 if(name==='ascent'&&typeof Audio==='function'&&audio?.createMediaElementSource){
   try{
     ascentEl=new Audio('ascent.mp3');ascentEl.loop=true;ascentEl.preload='auto';ascentEl.crossOrigin='anonymous';
     ascentNode=audio.createMediaElementSource(ascentEl);ascentNode.connect(audio._theme);
     const ready=()=>{if(decoded.ascent)return;decoded.ascent=ascentEl;joinParts()};
     ascentEl.addEventListener('canplay',ready,{once:true});
     ascentEl.addEventListener('error',()=>{ascentEl=null;ascentNode=null;loading.ascent=false;attempt++;audioStatus()},{once:true});
     ascentEl.load();
     if(ascentEl.readyState>=2)ready();
     return;
   }catch{ascentEl=null;ascentNode=null}
 }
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
  if(!window.__STANDALONE_LIVE__&&audio.createAnalyser){
   outputProbe=audio.createAnalyser();outputProbe.fftSize=2048;
   probeData=new Float32Array(outputProbe.fftSize);guard.connect(outputProbe).connect(audio.destination)
  }else guard.connect(audio.destination);
  function bus(dest,v=0){let b=audio.createGain();b.gain.value=v;b.connect(dest);return b}
  volume=bus(master);
  // mix buses (after Sandline): ambience and music each pass a ducker that drops them to half while someone speaks
  audio._duckM=bus(master,1);audio._amb=bus(volume,1);
  musicMix=bus(audio._duckM);rhythmMix=bus(musicMix);audio._theme=bus(musicMix); // the recorded theme: score.js alone opens it
  hall=bus(volume);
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
  // Spatial zone ambience (filtered pink-ish noise adapting to rooftop/market/temple/water)
  try{
    const abuf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),ad=abuf.getChannelData(0);
    let b0=0,b1=0,b2=0;
    for(let i=0;i<ad.length;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029;b1=.985*b1+w*.032;b2=.95*b2+w*.048;ad[i]=(b0+b1+b2+w*.018)*.45;}
    const asrc=audio.createBufferSource();asrc.buffer=abuf;asrc.loop=true;
    audio._ambFilter=audio.createBiquadFilter();audio._ambFilter.type='bandpass';audio._ambFilter.frequency.value=420;audio._ambFilter.Q.value=.9;
    audio._ambGain=audio.createGain();audio._ambGain.gain.value=0;
    asrc.connect(audio._ambFilter).connect(audio._ambGain).connect(audio._amb);
    asrc.start();
  }catch{}
  // Recorded-style ambience beds (wind, birds, night insects, cicadas, water), mixed by place and hour.
  audio._beds={};
  for(const name of window.__ambientBeds??['wind','birds','night','cicadas','water']){
    const g=audio.createGain();g.gain.value=0;g.connect(audio._amb);audio._beds[name]=g;
    fetch('amb_'+name+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>audio.decodeAudioData(b)).then(buf=>{
      // grains (after Magic Carpet Wizard): 9 to 13 s from a random place in the recording, cross-faded, so no loop is heard
      const grain=()=>{
        if(audio.state!=='running')return setTimeout(grain,1000);
        const len=9+Math.random()*4,t=audio.currentTime,src=audio.createBufferSource(),e=audio.createGain();
        src.buffer=buf;src.loop=buf.duration<len;src.connect(e);e.connect(g);
        e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(1,t+1.5);e.gain.setValueAtTime(1,t+len-1.5);e.gain.linearRampToValueAtTime(0,t+len);
        src.start(t,Math.random()*Math.max(0,buf.duration-len));src.stop(t+len+.1);
        setTimeout(grain,(len-1.5)*1000)
      };
      grain()
    }).catch(()=>{})
  }
  // Animal calls (CC0 recordings, see credits.txt), placed and panned by distance.
  audio._sfx={};
  for(const name of ['sheep','donkey','dog','camel'])fetch('sfx_'+name+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>audio.decodeAudioData(b)).then(buf=>{audio._sfx[name]=buf}).catch(()=>{});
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
 if(muted){applyMix();syncAscentPlay();audioStatus()}else{unlockAudio();syncAscentPlay()}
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
// === SUPER-AAA v21 ===
function sounds(){
 if(muted||!audio||audio.currentTime-acousticStamp<.124)return;
 acousticStamp=audio.currentTime;nearbySounds();
 let enclosed=current===24||current===10||current===17||current===35||current===36||current===48||(current===4&&p.x>-270&&p.y< -1);
 let onTemple=onMount(p.x,p.z);
 blendBus(hall,enclosed?.52:onTemple?.26:p.z<125?.18:.042,.32);
 blendBus(rhythmMix,p.riding?smooth(1.5,9,p.pace)*.12:smooth(1.85,4.6,p.pace)*.05,.6);
 if(audio._ambGain&&audio._ambFilter){
   if(!_elFoley)_elFoley=$('foley');
   const foleyVol=Number(_elFoley?.value??.8);
   const onRidge=p.z>120||p.y>11||current===40||current===41||current===51;
   const inMarket=(p.z<-120&&p.y<9)||current===16||current===21||current===33||current===42;
   const nearWater=!!window.__sail?.aboard||current===24||current===18||current===19||current===12||current===6||current===44||current===47||current===50;
   const isRain=weather==='rain';
   const freq=isRain?1650:nearWater?1280:onRidge?620:inMarket?310:onTemple?440:380;
   const gain=foleyVol*(isRain?.115:nearWater?.088:onRidge?.076:inMarket?.054:onTemple?.042:.034);
   audio._ambFilter.frequency.setTargetAtTime(freq,audio.currentTime,.45);
   // The synthetic hiss is now only a faint room tone under the real beds.
   audio._ambGain.gain.setTargetAtTime(isRain?gain:0,audio.currentTime,.45); // no hiss: only rain uses the noise
   if(audio._beds){
     const sun=light.direct[0]+light.direct[1]+light.direct[2],day=clamp((sun-.5)/1.1,0,1),out=!enclosed;
     const open=onRidge||p.z>60||current===13||current===14||current===29||current===30;
     const mix={
       wind:(out?(open?.15:.06):.015)*(isRain?1.6:1)+(window.__flight?.wind||0)*.5,
       birds:out&&!isRain?day*(open?.14:inMarket?.03:.07):0,
       cicadas:out&&!isRain&&open?day*day*.12:0,
       night:out?(1-day)*(open?.3:.16):0,
       water:nearWater?.3:0};
     for(const k in audio._beds)audio._beds[k].gain.setTargetAtTime(mix[k]*(window.__ambVol??1),audio.currentTime,1.2);
   }
 }
}
function hoofSound(side,ground,delay=0,fore=false,subject=p){
 if(muted||!audio||!contacts||audio.state!=='running')return;
 let ride=subject.study||subject.riding,bare=!ride&&onMount(p.x,p.z),hard=ground==='stone';
 const M=ride&&subject===p?mountOf():MOUNTS.horse;
 let type=ground==='water'?3:ground==='grass'?2:ground==='earth'?1:bare?4:0;
 let idx=(ride?20:0)+type*4+((beatSerial++ + (side<0?2:0))%4);
 let snd=audio.createBufferSource(),g=audio.createGain();snd.buffer=contacts;
 snd.playbackRate.value=(side<0?.971:1.039)*(fore?1.08:.97)*(.954+Math.random()*.092)*(ride?M.tone:1+.1*smooth(2,4,subject.pace));
 g.gain.value=(ride?.49*M.loud:.36)*(hard&&bare?.77:1)*clamp(.38+subject.pace*(ride?.076:.137),.39,1.03)*(.86+.14*Math.random());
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
 // Gihon Spring & En-Rogel bubbling water
 const gihonD=hypot(p.x+690,p.z-95),rogelD=hypot(p.x+915,p.z-165);
 if(gihonD<45||rogelD<45){
  const sx=gihonD<rogelD?-690:-915,sz=gihonD<rogelD?95:165,sd=min(gihonD,rogelD);
  for(let i=0;i<3;i++){
   let f=440+Math.random()*980,gn=.014*smooth(45,2,sd);
   if(gn>.0002)event(sx,sz,f,f*1.28,.06+.04*Math.random(),gn,i*.03);
  }
 }
 // Olive groves & Gethsemane birdsong
 if(acousticStamp>nextCall&&p.z>340&&p.z<1250&&solar.alt>0){
  nextCall=acousticStamp+4+Math.random()*7;
  const x=p.x+14*cos(time),z=p.z+14*sin(time);
  for(let j=0;j<3;j++)event(x,z,1800+j*85,j===2?1300:2850,.14,.004,.16*j)
 }
 // 3D Directional Levite harp harmonics & distant silver trumpet near Temple Mount
 if(typeof window._nextTempleSound==='undefined')window._nextTempleSound=0;
 const dTemple=hypot(p.x-4,p.z-55);
 if(acousticStamp>window._nextTempleSound&&dTemple<220&&solar.alt>-.05){
  window._nextTempleSound=acousticStamp+9+Math.random()*11;
  const volT=smooth(220,18,dTemple)*.016;
  if(volT>.0006){
   // Soft modal Levite lyre arpeggio (D Phrygian / ancient Judean scale)
   const notes=[293.66,311.13,349.23,392.0,440.0,523.25];
   for(let k=0;k<4;k++){
    const f=notes[(floor(acousticStamp)+k)%notes.length];
    event(4,65,f,f*.996,.42,volT*(1-k*.14),k*.19);
   }
  }
 }
 // 3D Artisan chisel & market percussion in Craftsmen's Alley, Robinson's Arch & Tyropoeon
 if(typeof window._nextCraftSound==='undefined')window._nextCraftSound=0;
 const dCraft=min(hypot(p.x+506,p.z+161),hypot(p.x+292,p.z+158),hypot(p.x+440,p.z+235));
 if(acousticStamp>window._nextCraftSound&&dCraft<90&&solar.alt>0){
  window._nextCraftSound=acousticStamp+3.5+Math.random()*5;
  const volC=smooth(90,6,dCraft)*.014;
  if(volC>.0004){
   const cx=p.x+8*cos(time*1.3),cz=p.z+8*sin(time*1.3);
   event(cx,cz,1280+Math.random()*320,620,.055,volC,0);
   event(cx,cz,1340+Math.random()*280,680,.05,volC*.8,.21);
  }
 }
}

;
