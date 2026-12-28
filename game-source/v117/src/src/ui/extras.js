const aaaState={
  found:new Set(),
  titleOrbit:false,
  titleDismissed:false,
  cineMode:false,
  velYaw:0,
  velPitch:0,
  joySprint:false,
  lastGreet:0,
  lastSave:0
};

// Load saved progress from localStorage
try{
  const saved=JSON.parse(localStorage.getItem('house.aaa.v1')||'null');
  if(saved&&Array.isArray(saved.found))saved.found.forEach(i=>aaaState.found.add(i));
  if(saved&&saved.weather&&['spring','summer','rain'].includes(saved.weather))weather=saved.weather;
}catch{}

function saveAaaProgress(){
  try{
    localStorage.setItem('house.aaa.v1',JSON.stringify({
      weather,
      explored:[...explored]
    }));
  }catch{}
}

let aaaUserGesture=false;
const _markGesture=()=>{aaaUserGesture=true};
addEventListener('pointerdown',_markGesture,{passive:true,capture:true});
addEventListener('touchstart',_markGesture,{passive:true,capture:true});
addEventListener('keydown',_markGesture,{passive:true,capture:true});
document.addEventListener('touchmove',e=>{if(!e.target.closest('#panel,#codexModal'))e.preventDefault();},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
function pulseHaptic(ms=16){
  try{if(aaaUserGesture&&navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(ms);}catch{}
  try{
    const gp=(navigator.getGamepads?.()||[]).find(Boolean);
    gp?.vibrationActuation?.playEffect?.('dual-rumble',{duration:ms*3,strongMagnitude:.35,weakMagnitude:.2});
  }catch{}
}

function triggerTravelFade(placeName){
  const el=$('travelFade');
  if(!el)return;
  if($('travelName'))$('travelName').textContent=placeName;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t=setTimeout(()=>el.classList.remove('show'),420);
}




// Lightweight AAA ticker (Touch Inertia, Artifact Discovery, Living Crowd Greetings)
setInterval(()=>{
  if(document.hidden||!$('load')?.hidden)return;
  if(!drag&&(abs(aaaState.velYaw)>.001||abs(aaaState.velPitch)>.001)){
    yaw+=aaaState.velYaw*.035;
    pitch=clamp(pitch+aaaState.velPitch*.035,-1.12,1.14);
    aaaState.velYaw*=.68;aaaState.velPitch*=.68;
    prev='';
  }else{aaaState.velYaw=0;aaaState.velPitch=0;}
  if(aaaState.cineMode){prev='';return;}
  const nowMs=performance.now();
  if(nowMs-aaaState.lastGreet>22000&&!speaking&&typeof conversationalist!=='undefined'&&conversationalist){
    const dN=hypot(conversationalist.x-p.x,conversationalist.z-p.z);
    if(dN<2.85&&p.gait>.15){
      aaaState.lastGreet=nowMs;
      toast('״'+AAA_GREETINGS[floor(Math.random()*AAA_GREETINGS.length)]+'״');
    }
  }
  if(nowMs-aaaState.lastSave>25000){aaaState.lastSave=nowMs;saveAaaProgress();}
},85);

// Unlock Web Audio cleanly on first pointer/key interaction
addEventListener('pointerdown',()=>{if(!muted)unlockAudio();},{once:true,passive:true});

// Weather Cycle Button (Spring -> Summer Sharav -> First Rain)
const weatherLabels={spring:'בהיר',summer:'שרב',rain:'גשם'};
function syncWeatherUI(){
  const btn=$('weatherBtn');
  if(btn)btn.title='מזג אוויר: '+(weatherLabels[weather]||'בהיר');
  if($('weatherTag'))$('weatherTag').textContent=weatherLabels[weather]||'בהיר';
}
syncWeatherUI();
if($('weatherBtn')){
  $('weatherBtn').onclick=()=>{
    const order=['spring','summer','rain'];
    weather=order[(order.indexOf(weather)+1)%order.length];
    syncWeatherUI();
    skyStamp=-1;shadowKey='';prev='';
    saveAaaProgress();
    pulseHaptic(14);
    toast('מזג אוויר: '+(weather==='rain'?'גשם ראשון בירושלים (נחל קדרון זורם)':weather==='summer'?'שרב ירושלמי זהוב':'יום אביבי בהיר'));
  };
}

// Cinematic Orbit Mode Button
if($('cineBtn')){
  const setCine=on=>{
    aaaState.cineMode=on;
    document.body.classList.toggle('cine-mode',on);
    $('cineBtn').classList.toggle('on',on);
    if($('cineSub'))$('cineSub').textContent=(sites[current]?.[0]||'')+' — '+(sites[current]?.[5]||'').slice(0,150)+'…';
    if($('cineOverlay'))$('cineOverlay').hidden=!on;
    prev='';
  };
  $('cineBtn').onclick=()=>setCine(!aaaState.cineMode);
  if($('cineExit'))$('cineExit').onclick=()=>setCine(false);
}

// Relics Gallery Button

// Upgraded Photo Mode (Watermark + Native Mobile Share Sheet via navigator.share)
if($('photoBtn')){
  const setPhoto=on=>{
    document.body.classList.toggle('photo-mode',on);
    if($('photoBar'))$('photoBar').hidden=!on;
    if(on)toast('מצב צילום · גרור כדי לכוון את הפריים');
  };
  $('photoBtn').onclick=()=>setPhoto(!document.body.classList.contains('photo-mode'));
  if($('photoExit'))$('photoExit').onclick=()=>setPhoto(false);
  if($('photoSnap'))$('photoSnap').onclick=async()=>{
    try{
      pulseHaptic(18);
      const [cam,show]=camera(innerWidth/innerHeight),parts=visible(cam),figs=actors(p,time,cam,show);
      render(cam,parts,figs,time);
      const out=document.createElement('canvas');
      out.width=canvas.width;out.height=canvas.height;
      const g=out.getContext('2d');
      g.drawImage(canvas,0,0);
      // Subtle gold postcard watermark
      const fs=max(16,round(out.height*.026));
      g.font=`600 ${fs}px Georgia,serif`;
      g.textAlign='right';g.fillStyle='rgba(255,244,214,0.85)';
      g.shadowColor='rgba(0,0,0,0.65)';g.shadowBlur=6;
      g.fillText('הבית האחרון · ירושלים 66 לספירה',out.width-fs,out.height-fs*.9);
      const blob=await new Promise(res=>out.toBlob(res,'image/png'));
      const file=blob?new File([blob],'jerusalem-66-ce.png',{type:'image/png'}):null;
      if(file&&navigator.canShare?.({files:[file]})){
        await navigator.share({files:[file],title:'הבית האחרון · ירושלים 66 לספירה'});
        toast('הגלויה שותפה בהצלחה');
      }else{
        const a=document.createElement('a');
        a.download='jerusalem-66-ce.png';
        a.href=out.toDataURL('image/png');
        a.click();
        toast('הגלויה נשמרה כ־PNG עם חותמת');
      }
    }catch(e){if(e?.name!=='AbortError')toast('לא ניתן לשמור תמונה בדפדפן זה')}
  };
}



