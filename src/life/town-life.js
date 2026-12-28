// The Temple's day, heard across the city: silver trumpets at the morning and
// afternoon daily offering (Mishnah Tamid 3, 7; Pesachim 5:1), and on Friday
// afternoon the shofar blasts that stop work before the Sabbath (Shabbat 35b).
function horn(kind,x,z){__mind.alarm(x,z,700,"horn");
 if(!audio||muted||audio.state!=='running')return;
 const d=hypot(x-p.x,z-p.z),g=.32*clamp(1-d/1600,0,1)**1.5;if(g<.01)return;
 const shofar=kind==='shofar',f0=shofar?233:440,pat=shofar?[[0,2.2,'t'],[2.8,1.6,'s'],[4.9,2.2,'t']]:[[0,1.3,'t'],[1.5,1.2,'r'],[3,1.3,'t']];
 for(const [t0,dur,type] of pat){
  const now=audio.currentTime+.05+t0,o=audio.createOscillator(),o2=audio.createOscillator(),lp=audio.createBiquadFilter(),gn=audio.createGain(),lfo=audio.createOscillator(),lg=audio.createGain();
  o.type='sawtooth';o2.type='square';lp.type='lowpass';lp.frequency.value=shofar?950:2600;lp.Q.value=3;
  o.frequency.setValueAtTime(f0*.93,now);o.frequency.exponentialRampToValueAtTime(f0,now+.15);o2.frequency.value=f0*2.003;
  if(shofar&&type==='t'){o.frequency.setValueAtTime(f0,now+dur-.35);o.frequency.exponentialRampToValueAtTime(f0*1.49,now+dur-.2)}
  lfo.frequency.value=shofar?4.2:5.6;lg.gain.value=shofar?3:2;lfo.connect(lg);lg.connect(o.frequency);
  const mix2=audio.createGain();mix2.gain.value=.25;o2.connect(mix2).connect(lp);o.connect(lp);lp.connect(gn);gn.connect(volume);if(hall)gn.connect(hall);
  gn.gain.setValueAtTime(0,now);
  if(type==='r'||type==='s'){const n=type==='r'?9:3,step=dur/n;for(let k=0;k<n;k++){const a=now+k*step;gn.gain.setValueAtTime(0,a);gn.gain.linearRampToValueAtTime(g,a+.03);gn.gain.setValueAtTime(g,a+step*.6);gn.gain.linearRampToValueAtTime(0,a+step*.85)}}
  else{gn.gain.linearRampToValueAtTime(g,now+.1);gn.gain.setValueAtTime(g,now+dur-.15);gn.gain.linearRampToValueAtTime(0,now+dur)}
  for(const q of [o,o2,lfo]){q.start(now);q.stop(now+dur+.1)}
 }
}
const hornDone=new Set();
function templeDay(){
 const m=hour*60,day=calJD(),w=calWeekday(),ev=[['dawn',times.rise-25,'trumpet'],['tamid',times.noon+150,'trumpet']];
 if(w===5)ev.push(['erev1',times.set-45,'shofar'],['erev2',times.set-20,'shofar']);
 for(const [k,at,kind] of ev){const key=k+day;if(m>=at&&m<at+3&&!hornDone.has(key)){hornDone.add(key);horn(kind,0,30);if(k==='erev1')toast('תקיעות השופר מן המקדש: ערב שבת. השוק נסגר.');if(k==='dawn')toast('תקיעת חצוצרות מן המקדש: קרבן התמיד של שחר.')}}
}
let callClock=0;
function animalCalls(dt){
 callClock+=dt;if(callClock<1)return;callClock=0;templeDay();
 for(const b of flock){if(hypot(b.x-p.x,b.z-p.z)>40)continue;
  if(b.dog){if(rand()<(solar?.alt<0?.05:.015))animalCall('dog',b.x,b.z,.5)}
  else if(rand()<.012)animalCall('sheep',b.x,b.z,b.goat?.35:.45)}
 for(const b of beasts){if(hypot(b.x-p.x,b.z-p.z)>40)continue;
  if(rand()<(b.beast==='camel'?.008:.006))animalCall(b.beast==='camel'?'camel':'donkey',b.x,b.z,.55)}
}
// Work in the fields by month (the Gezer calendar and the Mishnah): barley and
// wheat harvest, threshing on the village floor, vintage, the olive press, ploughing.
const fieldWork=new Map(),ghosts=[];
function workOf(m){return m<=1?'barley':m===2?'wheat':m===3?'thresh':m<=5?'vintage':m<=7?'olive':m<=9?'plough':'prune'}
function circler(cx,cz,r,speed){const g={cx,cz,r,ang:0,speed,kind:'camel',id:1,home:[cx,cz],get x(){return this.cx+cos(this.ang)*this.r},get z(){return this.cz+sin(this.ang)*this.r},get y(){return height(this.x,this.z)},get angle(){return atan2(-sin(this.ang),-cos(this.ang))}};ghosts.push(g);return g}
function villageLife(){
 const W=window.__villageWork||{},job=workOf(cal.m);
 for(const s of landVillages()){
  if(!s.houses||s.people==='roman')continue;
  const [cx,cz]=landGame(s.lat,s.lon),d=hypot(cx-p.x,cz-p.z),have=fieldWork.get(s.id);
  if(have&&(d>1600||have.job!==job)){for(const n of have.people){const j=crowd.indexOf(n);if(j>=0)crowd.splice(j,1)}for(const b of have.beasts){const j=beasts.indexOf(b);if(j>=0)beasts.splice(j,1)}for(const g of have.ghosts){const j=ghosts.indexOf(g);if(j>=0)ghosts.splice(j,1)}fieldWork.delete(s.id);continue}
  if(have||d>600||!W[s.id])continue;
  const w=W[s.id],rec={job,people:[],beasts:[],ghosts:[]};fieldWork.set(s.id,rec);
  const spot=(job==='thresh'?w.thresh:job==='olive'?w.press:null)||w.thresh||w.press;if(!spot)continue;
  const [sx,sz]=spot;if(job==='thresh')rec.straw=[sx,sz];
  if(job==='thresh'||job==='olive'){ // an animal walking the floor or turning the crushing stone
   const g=circler(sx,sz,job==='thresh'?4.2:2.1,job==='thresh'?.32:.22);rec.ghosts.push(g);const b=g.beast=addBeast(g,'donkey',s.houses);b.load=-1;g.open=job==='thresh';rec.beasts.push(b);
  }
  const n=job==='olive'?3:4;
  for(let k=0;k<n*4&&rec.people.length<n;k++){const a=k*1.37,r=(job==='thresh'?8:job==='olive'?4:16)+k%3*3,x=sx+cos(a)*r,z=sz+sin(a)*r;
   const q=addWalker(x,z,'local',[[x+3,z+2],[x-3,z-2]],a);if(q){q.group='farmer';q.job=job;q.people=s.people;q.id=q.id*3;q.pace=.6;rec.people.push(q)}}
 }
}
// People of the village: they go between their gates and the middle of the village, and stay in after dark.
const villagers=new Map();
// A town is too long for one crowd: its people are the ones on the walks near the player, and they change as the player moves on.
function townFolk(s,k,night){
 const [sx,sz]=landGame(s.lat,s.lon);if(k.arrive&&hypot(p.x-sx,p.z-sz)<3){[p.x,p.z]=k.arrive;p.y=height(p.x,p.z,1e4);yaw=p.heading=atan2(k.mid[0]-p.x,p.z-k.mid[1])} // the map brings the player to the middle of the site, which may be a house: put him in the street
 const list=villagers.get(s.id)||[],cap=matchMedia('(pointer: coarse)').matches?12:26,first=!list.length;villagers.set(s.id,list);
 for(let i=list.length-1;i>=0;i--){const n=list[i];if(n===speaking||hypot(n.x-p.x,n.z-p.z)<150&&!(night&&__mind.gone(n)))continue;const j=crowd.indexOf(n);if(j>=0)crowd.splice(j,1);list.splice(i,1)}
 if(night)return;
 const near=k.walks.filter(([a,b])=>{const d=hypot((a[0]+b[0])/2-p.x,(a[1]+b[1])/2-p.z);return d<120&&(first||d>45)});
 for(let i=0;i<(first?cap:3)&&near.length&&list.length<cap;i++){const [a,b]=near.splice(rand()*near.length|0,1)[0],t=.1+.8*rand(),n=addWalker(mix(a[0],b[0],t),mix(a[1],b[1],t),rand()<.3?'merchant':'local',rand()<.5?[a,b]:[b,a]);
  if(n){n.people=s.people;n.villager=1;n.group='villager';n.pace=.7+.4*rand();list.push(n)}}
}
function villageFolk(){
 const K=window.__villageKit||{},cap=matchMedia('(pointer: coarse)').matches?6:12;
 for(const s of landVillages()){
  const k=K[s.id],have=villagers.get(s.id);if(!have&&!(k&&k.mid))continue;
  if(k?.walks){townFolk(s,k,solar&&solar.alt<-6);continue}
  const c=k?.comps,[mx,mz]=k?.mid||[0,0],d=hypot(mx-p.x,mz-p.z),night=solar&&solar.alt<-6;
  if(have){if(d>700||night){for(let i=have.length-1;i>=0;i--){const n=have[i];if(n===speaking||d<700&&!__mind.gone(n))continue;const j=crowd.indexOf(n);if(j>=0)crowd.splice(j,1);have.splice(i,1)}if(!have.length)villagers.delete(s.id)}continue}
  if(d>320||night)continue;
  const list=[];villagers.set(s.id,list);
  for(let i=0;i<c.length&&list.length<cap;i++){const g=c[i].gate,t=.25+.5*((i*.618)%1),x=mix(g[0],mx,t)+(i%3-1)*.8,z=mix(g[1],mz,t)+(i%2-.5),n=addWalker(x,z,i%4===3?'merchant':'local',[[mix(g[0],mx,.12),mix(g[1],mz,.12)],[mix(g[0],mx,.85)+(i%5-2)*1.6,mix(g[1],mz,.85)+(i%3-1)*1.8]],i);
   if(n){n.people=s.people;n.villager=1;n.group='villager';n.pace=.7+.3*((i*.37)%1);list.push(n)}}
 }
}
function ghostStep(dt){for(const g of ghosts)g.ang+=dt*__mind.tread(g,dt)*g.speed/max(g.r,1)*1.4}
__way.movers('flock',add=>{for(const b of flock)if(abs(b.x-p.x)<110&&abs(b.z-p.z)<110)add(b,.22,[-.2,.2],b.heading)});
function flockStep(dt){ // mind-beasts.js decides, this takes the steps
 for(const b of flock){
  const L=b.leader,d=hypot(b.x-p.x,b.z-p.z);
  if(hypot(L.x-b.x,L.z-b.z)>40){if(d>60){const q=__way.room(L.x+b.ox,L.z+b.oz,L.y??height(L.x,L.z),.3,12,b);if(q)[b.x,b.z,b.y]=q;b.want=0}continue}
  if(d>140)continue;
  __mind.beast(b);
  let v=b.want||0,ax=0,az=0;const ox=b.x,oz=b.z;
  if(v&&b.tx!==undefined){const u=b.tx-b.x,w=b.tz-b.z,l=hypot(u,w);if(l<.25)b.want=v=0;else{ax=u/l;az=w/l;v=min(v,l*2+.1)}}
  if(d<60)for(const o of flock){if(o===b||o.leader!==L)continue;const u=b.x-o.x,w=b.z-o.z,l=hypot(u,w);if(l<.85&&l>.001&&(v||b.id>o.id)&&b.st!=='lie'){const f=(.85-l)*1.6/l;ax+=u*f;az+=w*f;v=max(v,.35)}} // they press together but not into one another
  b.v=mix(b.v||0,v,min(1,dt*(v>(b.v||0)?5:7)));
  if(b.v>.03&&(ax||az)){
   const to=deltaTurn(b.heading,atan2(ax,-az));b.heading+=clamp(to,-dt*(2+b.v*2),dt*(2+b.v*2));
   const go=b.v*dt*clamp(1.2-abs(to)*.6,.12,1);
   if(__way.step(b,b.x+sin(b.heading)*go,b.z-cos(b.heading)*go,.24)<go*.3)b.jam=(b.jam||0)+dt;else b.jam=0;
   if(b.jam>.5){b.jam=0;b.want=0;b.until=0;b.course=undefined}
  }else if(b.st!=='lie')__way.aside(b,.24,dt*1.2);
  const m=hypot(b.x-ox,b.z-oz),ease=min(1,dt*4),stay=b.turnTo&&b.v<.1?deltaTurn(b.heading,atan2(b.turnTo[0]-b.x,b.z-b.turnTo[1])):0;
  if(abs(stay)>1.1&&b.st!=='lie')b.heading+=clamp(stay,-dt*1.6,dt*1.6);
  b.look=mix(b.look||0,clamp(stay,-1.1,1.1),ease);b.lie=mix(b.lie||0,b.st==='lie'?1:0,min(1,dt*1.6));b.low=mix(b.low||0,b.st==='graze'||b.st==='nose'?1:0,ease);
  b.phase+=m*TAU/(b.v>1.6?.95:.55);b.gait=mix(b.gait,min(1,m/max(dt,1e-3)/.7),min(1,dt*5));b.y=height(b.x,b.z,b.y)
 }
}
