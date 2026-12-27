// nature.js
'use strict';
const rad=PI/180,lat=31.778*rad,lon=35.235;
const clockIL=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jerusalem',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'});
function localIL(ms){
 let p={};for(let i of clockIL.formatToParts(ms))if(i.type!=='literal')p[i.type]=+i.value;
 let day=Date.UTC(p.year,p.month-1,p.day),sec=p.hour*3600+p.minute*60+p.second;
 return {day,sec,zone:round((day+sec*1000-ms)/60000)}
}
function coordinates(ms){
 let t=(ms/86400000-10957.5)/36525,l=(280.46646+36000.76983*t+.0003032*t*t)*rad,m=(357.52911+35999.05029*t-.0001537*t*t)*rad;
 let e=.016708634-t*(.000042037+.0000001267*t);
 let c=sin(m)*(1.914602-t*(.004817+.000014*t))+sin(2*m)*(.019993-.000101*t)+.000289*sin(3*m);
 let w=(125.04-1934.136*t)*rad,L=l+rad*(c-.00569-.00478*sin(w));
 let obl=(23+26/60+(21.448-t*(46.815+t*(.00059-.001813*t)))/3600+.00256*cos(w))*rad;
 let y=Math.tan(obl/2)**2;
 let eq=(y*sin(2*l)-2*e*sin(m)+4*e*y*sin(m)*cos(2*l)-.5*y*y*sin(4*l)-1.25*e*e*sin(2*m))*4/rad;
 return {dec:Math.asin(sin(obl)*sin(L)),eq}
}
function almanac(day){
 function cross(s){
  let min=720-4*lon;
  for(let i=0;i<3;i++){
   let {dec,eq}=coordinates(day+min*60000);
   min=720-4*lon-eq+s*4/rad*Math.acos((cos(90.833*rad)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))
  }
  return min+localIL(day+min*60000).zone
 }
 return {day,rise:cross(-1),noon:cross(0),set:cross(1)}
}
let local=localIL(Date.now()),times=almanac(local.day),tick=-1,solar;
// Game time: a whole day and night lasts 48 real minutes (30× real time), starting from the real Jerusalem hour.
const DAY_MIN=48;let gameClock=null;
function liveTime(){
 let ms=Date.now();
 if(tick!==floor(ms/1000)){tick=floor(ms/1000);local=localIL(ms)}
 if(!gameClock)gameClock={ms,h:local.sec/3600,day:0};
 const t=gameClock.h+(ms-gameClock.ms)/(DAY_MIN*60000)*24,day=floor(t/24);
 if(day!==gameClock.day){gameClock.day=day;if(typeof calNext==='function')calNext()} // midnight: the calendar moves to the next day
 return t-day*24
}
function sunlight(h,real){
 let m=h*60,zone=real?local.zone:localIL(times.day+(m-150)*60000).zone,ms=times.day+(m-zone)*60000;
 let {dec,eq}=coordinates(ms),A=((m-zone+eq+4*lon)/4-180)*rad;
 function dir(d,a){return [cos(lat)*sin(d)-sin(lat)*cos(d)*cos(a),sin(lat)*sin(d)+cos(lat)*cos(d)*cos(a),-cos(d)*sin(a)]}
 let [x,y,z]=dir(dec,A),alt=Math.asin(y)/rad;
 let n=ms/86400000-10957.5,L=(218.316+13.176396*n+6.289*sin((134.963+13.064993*n)*rad))*rad,B=5.128*rad*sin((93.272+13.22935*n)*rad),e=23.439*rad;
 let moon=dir(Math.asin(sin(B)*cos(e)+cos(B)*sin(e)*sin(L)),(280.460618+360.985647366*n+lon)*rad-atan2(sin(L)*cos(e)-Math.tan(B)*sin(e),cos(L)));
 let am=m<times.noon,f=(alt+.833)/12,phase=am?6+f:18-f;
 if(f>=1)phase=7+10*clamp((m-times.rise-54)/(times.set-times.rise-108),0,1);
 if(f<=-1)phase=am?clamp(h-times.rise/60+6,0,5):clamp(h-times.set/60+18,19,24);
 return {x,y,z,alt,moon,phase}
}
function hhmm(m){return String(floor(round(m)/60)).padStart(2,'0')+':'+String(round(m)%60).padStart(2,'0')}
function breeze(t){return .52+.26*sin(t*.48)+.16*sin(t*1.21+.61)+.06*cos(t*3.1)}
function wave(x,z,t){return .021*sin(2.2*x+1.3*z-2.84*t)+.012*sin(3.7*z-1.37*x-3.71*t)+.007*sin(5.21*x-4.23*t+sin(z))}

;
