const clockMenu=$('clockPanel');
function clockOpen(on){
 clockMenu.hidden=!on;$('clock').setAttribute('aria-expanded',String(on));
 if(on)clearInput()
}
let displayed='';
let _cEls=null;
function clockFace(){
 const i=floor(hour*60+.000001),sec=flow?local.sec:-1;
 if(displayed===times.day*100000+i*61+(sec%60)+(flow?0:90000000))return;
 displayed=times.day*100000+i*61+(sec%60)+(flow?0:90000000);
 if(!_cEls)_cEls={val:$('clockValue'),hr:$('hour'),ph:$('phase'),st:$('sunTimes'),clk:$('clock'),fl:$('flow'),btns:Array.from(document.querySelectorAll('[data-minute]'))};
 const s=hhmm(i);
 _cEls.val.textContent=s;_cEls.hr.value=i;_cEls.hr.setAttribute('aria-valuetext',s);
 _cEls.ph.textContent=(flow?'ירושלים · ':'זמן ידני · ')+s;
 _cEls.st.textContent='זריחה '+hhmm(times.rise)+'   ·   שקיעה '+hhmm(times.set);
 _cEls.clk.classList.toggle('night',hour*60>times.set||hour*60<times.rise);
 _cEls.clk.classList.toggle('manual',!flow);
 _cEls.fl.textContent=flow?'עצירת השעון':'המשך מהלך היום';
 const ms=[times.rise,times.noon,times.set,(times.set+138)%1440];
 for(let j=0;j<_cEls.btns.length;j++){const b=_cEls.btns[j],m=round(ms[j]);b.dataset.minute=m;b.classList.toggle('chosen',!flow&&m===i)}
}
function chooseTime(minute){
 flow=false;hour=(Number(minute)+.00001)/60;prev='';clockFace()
}
$('clock').onclick=()=>clockOpen(clockMenu.hidden);
$('timeClose').onclick=()=>clockOpen(false);
$('hour').oninput=e=>chooseTime(e.target.value);
$('flow').onclick=()=>{flow=!flow;if(flow&&gameClock){gameClock={ms:Date.now(),h:hour,day:0};hour=liveTime()}else if(flow)hour=liveTime();skyStamp=-1;clockFace()};
for(let b of document.querySelectorAll('[data-minute]'))b.onclick=()=>chooseTime(b.dataset.minute);
document.addEventListener('pointerdown',e=>{if(!clockMenu.hidden&&!clockMenu.contains(e.target)&&!$('clock').contains(e.target))clockOpen(false)},true);
