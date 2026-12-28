// --- SUPER-AAA v20: Biblical & Second Temple Codex + Time-of-Day Presets ---
let aaaCodexTab='timeline';
function renderCodex(tab=aaaCodexTab){
  aaaCodexTab=tab;
  const list=$('codexList');
  if(!list)return;
  document.querySelectorAll('.codex-tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  const items=AAA_CODEX[tab]||[];
  list.innerHTML=items.map(it=>`
    <article class="codex-card">
      <div class="codex-meta"><span>${it.era}</span>${typeof it.site==='number'?`<button class="codex-go" data-site="${it.site}">קפוץ לאזור ←</button>`:''}</div>
      <h4>${it.title}</h4>
      <p>${it.text}</p>
    </article>`).join('');
  list.scrollTop=0;
  list.querySelectorAll('.codex-go').forEach(btn=>{
    btn.onclick=()=>{
      const idx=Number(btn.dataset.site);
      const m=$('codexModal');
      if(m&&m.open)m.close();
      if(Number.isFinite(idx)&&sites[idx])visit(idx);
    };
  });
}
function openCodex(tab='timeline'){
  const m=$('codexModal');
  if(!m)return;
  renderCodex(tab);
  if(m.showModal)m.showModal();
  else m.setAttribute('open','');
}
if($('codexBtn'))$('codexBtn').onclick=()=>{pulseHaptic(12);openCodex(aaaCodexTab)};
if($('codexClose'))$('codexClose').onclick=()=>{const m=$('codexModal');if(m.close)m.close();else m.removeAttribute('open')};
document.querySelectorAll('.codex-tab').forEach(b=>{b.onclick=()=>renderCodex(b.dataset.tab)});
document.querySelectorAll('.time-preset').forEach(b=>{
  b.onclick=()=>{
    const mins=Number(b.dataset.min);
    if(Number.isFinite(mins)&&typeof chooseTime==='function'){
      chooseTime(mins);
      pulseHaptic(10);
      toast('שעת תאורה: '+b.textContent.trim());
    }
  };
});


// QA v22: Tap dark backdrop outside dialog to close cleanly on mobile/tablet/desktop
for(const mid of ['codexModal']){
  const dlg=$(mid);
  if(dlg)dlg.addEventListener('click',e=>{if(e.target===dlg&&dlg.close)dlg.close();});
}


// --- SUPER-AAA v25: World Map Instant Search Filter ---
if($('mapSearch')){
  $('mapSearch').addEventListener('input',e=>{
    const q=e.target.value.trim().toLowerCase();
    Array.from($('places').children).forEach(btn=>{
      const txt=btn.textContent.toLowerCase();
      btn.style.display=!q||txt.includes(q)?'':'none';
    });
  });
}


// --- SUPER-AAA v26: Immersive Auto-Fade Dynamic HUD ---
let _hudLastInteract=performance.now();
const _wakeHud=()=>{
  _hudLastInteract=performance.now();
  document.body.classList.remove('immersive-hud');
};
for(const ev of ['pointerdown','keydown','mousemove']){
  addEventListener(ev,e=>{
    if(ev==='mousemove'&&!(e.target&&e.target.closest&&e.target.closest('#toolbar,#clock,#adventure,#mini')))return;
    _wakeHud();
  },{passive:true});
}
setInterval(()=>{
  if(document.hidden||!$('load')?.hidden)return;
  const moving=p.gait>.22||p.pace>.6;
  const anyOpen=panel.open||$('codexModal')?.open||!$('clockPanel')?.hidden||!!speaking;
  if(moving&&!anyOpen&&performance.now()-_hudLastInteract>2800){
    document.body.classList.add('immersive-hud');
  }else if(!moving||anyOpen){
    document.body.classList.remove('immersive-hud');
  }
},400);

