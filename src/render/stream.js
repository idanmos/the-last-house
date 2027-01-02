// stream.js
'use strict';
// All coordinates, collision volumes, clocks and actors stay in the original
// simulation. Only the draw list and texture levels may change under the player.
const districtStream=(()=>{
 const MiB=1048576, mark='house.v19.pending';
 let active=false,started=false,busy=false,enabled=!basicOnly,held=false,reduced=false;
 let pages=[],span=104,baseBytes=0,extra=0,pending=null,clock=0,wait=0;
 let mean=0,hot=0,cool=0,delay=0,shadowDue=0,lastShadow=0,stableFrames=0;
 let generation=0,controller=null,failed=0,previous='',running='',runningSince=0,locked=false,lockedUntil=0;
 const known=new Map(),now=()=>performance.now();
 function check(ok){if(!ok)throw Error('Invalid scenery data')}
 function stamp(id){
   try{
     if(id)sessionStorage.setItem(mark,JSON.stringify({id,t:Date.now()}));
     else sessionStorage.removeItem(mark)
   }catch{}
 }
 function budget(){return (safeView||reduced?14:portable?10+26*window.__detail:79)*MiB}
 function classic(){
   if(typeof recoveredModels!=='undefined')return;
   return Promise.all(['layout','scans','ewer'].map(name=>new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.dataset.optional='true';script.src=name+'.js?v=19';
     const timer=setTimeout(()=>reject(Error(name+' timed out')),30000);
     script.onload=()=>{clearTimeout(timer);resolve()};script.onerror=()=>{clearTimeout(timer);reject(Error(name))};document.head.appendChild(script)
   })))
 }
 async function read(id,ctl,limit,urgent=false,still=urgent?12500:9000){ // still: gives up only after so long without a single byte, so a slow line is no failure; but a trickle is not progress either, so there is a whole-read limit too, and a warning at 30 s naming the pack
   const t0=now();let timer,size0=0;const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>ctl.abort(),still)};arm();
   const warn=setTimeout(()=>{console.warn('city pack still coming',id,Math.round((now()-t0)/1000)+'s',size0+' bytes');window.__faults?.note('city pack slow: '+id+' '+(size0>>10)+' KB in 30 s')},30000);
   const whole=setTimeout(()=>{console.warn('city pack given up',id,Math.round((now()-t0)/1000)+'s',size0+' bytes');window.__faults?.note('city pack timed out: '+id);ctl.abort()},urgent?180000:120000);
   try{
     const res=await fetch('regions/'+id+'.bin?v=30',{signal:ctl.signal,priority:urgent?'high':'low'});
     check(res.ok&&res.body);
     const reader=res.body.pipeThrough(new DecompressionStream('gzip')).getReader();
     // Grow the large start pack in place instead of retaining all the
     // decompressed chunks alongside their concatenated copy.
     const direct=id==='start'&&typeof ArrayBuffer.prototype.transferToFixedLength==='function'
       ?new Uint8Array(new ArrayBuffer(0,{maxByteLength:limit})):null;
     let parts=[],size=0;
     while(true){
       const {done,value}=await reader.read();if(done)break;arm();
       size+=value.length;size0=size;
       if(size>limit){await reader.cancel();throw Error('Scenery over budget')}
       if(direct){
         if(size>direct.length)direct.buffer.resize(min(limit,Math.ceil(size/MiB)*MiB));
         direct.set(value,size-value.length)
       }else parts.push(value)
     }
     if(direct)return new Uint8Array(direct.buffer.transferToFixedLength(size));
     const data=new Uint8Array(size);let i=0;
     for(const part of parts){data.set(part,i);i+=part.length}
     return data
   }finally{clearTimeout(timer);clearTimeout(warn);clearTimeout(whole)}
 }
 function decode(data,id,expected){
   const header=new DataView(data.buffer,data.byteOffset,4).getUint32(0,true);
   check(header>0&&header<=1200000&&header+4<data.length);
   const meta=JSON.parse(new TextDecoder().decode(data.subarray(4,4+header)));
   check(meta.id===id&&meta.v===19&&Array.isArray(meta.rows));
   const n=(data.length-4-header)/27;
   check(n>0&&n%3===0&&(!expected||expected===n*28));
   // The start pack's parsed header leaves room to expand 27 bytes per
   // vertex to 28. At block i the gap is header+4-i. Even the final block
   // must finish writing before its first unread channel. Keep the separate
   // allocation for smaller headers, non-owned views and all other packs.
   const reuse=id==='start'&&data.byteOffset===0&&data.byteLength===data.buffer.byteLength
     &&header+4>=n+27*1024;
   const b=reuse?data.subarray(0,n*28):new Uint8Array(n*28);
   let src=4+header;
   for(let i=0;i<n;i+=1024){
     const count=min(1024,n-i);
     for(let ch=0;ch<28;ch++){
       let j=i*28+ch,prev=0;
       if(ch===23){for(let r=0;r<count;r++,j+=28)b[j]=255;continue}
       for(let r=0;r<count;r++,j+=28){prev+=data[src++];b[j]=prev}
     }
   }
   let parts=[],offset=0;
   for(const [count,detail,style]of meta.rows){
     check(count>0&&count%3===0&&offset+count<=n&&detail>=0&&detail<=9&&style>=0&&style<=6);
     const v=new Float32Array(b.buffer,offset*28,count*7),bytes=b.subarray(offset*28,(offset+count)*28);
     let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity;
     for(let i=0;i<v.length;i+=7){
       x=min(x,v[i]);y=min(y,v[i+1]);z=min(z,v[i+2]);X=max(X,v[i]);Y=max(Y,v[i+1]);Z=max(Z,v[i+2]);
       check(bytes[i*4+24]<39&&Number.isFinite(v[i+3]+v[i+4]))
     }
     check(Number.isFinite(x+y+z+X+Y+Z));
     const c={v,bytes,x,y,z,X,Y,Z,count,used:v.length,style,detail,
       cx:(x+X)*.5,cy:(y+Y)*.5,cz:(z+Z)*.5,rad:hypot(X-x,Y-y,Z-z)*.5};
     spatialRuns(c);parts.push(c);offset+=count
   }
   check(offset===n);
   return {meta,parts,size:b.buffer.byteLength}
 }
 function mips(data,step=1,force=false){
   const chain=[data];
   if(!force&&!safeView&&(gpu||!started))return chain;
   for(let w=128;w>=1;w>>=1){
     const next=new Uint8Array(w*w*step);
     for(let y=0;y<w;y++)for(let x=0;x<w;x++){
       const j=(4*y*w+2*x)*step,l=w*step*2;
       for(let q=0;q<step;q++){
         const k=j+q;
         next[(y*w+x)*step+q]=(data[k]+data[k+step]+data[k+l]+data[k+l+step]+2)>>2
       }
     }
     chain.push(next);data=next
   }
   return chain
 }
 function ensureCpuMips(){
   for(let id=0;id<textures.length;id++)if(textures[id]?.length===1)textures[id]=mips(textures[id][0],1,true);
   for(let id=33;id<waresRGB.length;id++)if(waresRGB[id]?.length===1)waresRGB[id]=mips(waresRGB[id][0],3,true);
 }
 function initialTextures(data){
   check(data.length===4096*(39+18));
   let off=0;
   function upsample(step){
     let out=new Uint8Array(65536*step);
     for(let j=0;j<65536;j++){
       const k=off+(((j>>10)<<6)+((j>>2)&63))*step;
       for(let ch=0;ch<step;ch++)out[j*step+ch]=data[k+ch]
     }
     off+=4096*step;return mips(out,step)
   }
   for(let id=0;id<39;id++){
     textures[id]=upsample(1);
     if(id>=33){waresRGB[id]=upsample(3);Tsize[id]=[.22,.19,.69,.56,1.5,.77][id-33]}
   }
   textures[17]=mips(tablet())
 }
 function decodeMaterial(data){
   let i=0,items=[];
   function take(n){check(i+n<=data.length);i+=n;return data.subarray(i-n,i)}
   while(i<data.length){
     const [v,id,norm,color]=take(4);
     check(v===19&&id<39&&id!==17&&color===+(id>=33)&&norm<=1);
     const tex=mips(take(65536)),normal=norm?take(196608):null,rgb=color?mips(take(196608),3):null;
     items.push({id,tex,normal,rgb})
   }
   check(items.length&&items.length<=5);return items
 }
 function applyMaterial(items){
   for(const a of items){
     textures[a.id]=a.tex;studyNormals[a.id]=a.normal;waresRGB[a.id]=a.rgb
   }
   if(gpu&&uploadMaterials){uploadMaterials(items.map(a=>a.id));if(!safeView)for(const a of items)studyNormals[a.id]=null}
 }
 function attach(key,parts){for(let i=0;i<parts.length;i++){parts[i].page=key;cells.set(key+':'+i,parts[i])}}
 function reset(){
   active=started=false;generation++;controller?.abort();controller=null;dropAhead();
   busy=false;pending=null;running='';extra=0;baseBytes=0;failed=0;locked=false;lockedUntil=0;held=false;wait=0;
   pages=[];known.clear();cells.clear();terrainSizes=null;
   solids.length=mapped.length=lamps.length=0;collisionGrid.clear();if(lampMap)lampMap.fill(0);
   seed=1981;detail=buildStyle=0;skyStamp=-1
 }
 async function open(phase){
   const ctl=new AbortController();
   const [entry,first]=await Promise.all([read('start',ctl,16*MiB,true),read('first',ctl,300000,true)])
     .catch(err=>{ctl.abort();throw err});
   await phase(32,'רחוב האורגים');
   const {meta,parts,size}=decode(entry,'start');
   check(meta.span===104&&meta.pages.length>0&&meta.solids.length>0);
   span=meta.span;
   pages=meta.pages.map(([id,tier,x,z,raw,transfer])=>{
     check(/^[12]_-?\d+_-?\d+_\d+$/.test(id)&&raw>0&&raw<=4*MiB&&Number.isFinite(x+z));
     return {id,tier,x,z,raw,transfer,until:0,tries:0}
   });
   // Materials and the high-resolution rider use the same single request slot.
   for(let i of [0,1,6,4,5,3,7,2])pages.push({id:'mat'+i,tier:3,until:0,tries:0});
   // Only request packs that this build actually ships.
   if(window.__PACKS__)pages=pages.filter(q=>q.id.startsWith('mat')||window.__PACKS__.includes(q.id));
   try{
     const last=JSON.parse(sessionStorage.getItem(mark)||'null');
     if(last&&Date.now()-last.t<45000){previous=last.id;reduced=true}
   }catch{}
   if(interrupted){reduced=true}
   stamp('');
   initialTextures(first);sky=atmosphere();
   await phase(48,'דרכים וגבולות התנועה');
   terrainSizes=meta.terrainSizes;
   landscape();ridgeHorizon();finalize();terrainSizes=null;
   baseBytes=size;for(const o of cells.values())baseBytes+=o.bytes.length;
   attach('start',parts);
   for(const bounds of meta.solids){
     const [x,z,X,Z,y,Y,style]=bounds;if(greatHouse.holds((x+X)/2,(z+Z)/2,clamp((y+Y)/2,20,25)))continue; // the packs still hold the old house
     buildStyle=style;
     solid((x+X)/2,(z+Z)/2,X-x,Z-z,y,Y)
   }
   buildStyle=0;greatHouse.solids();seed=meta.seed;
   for(const item of meta.mapped)mapped.push(item);
   for(const l of meta.lamps){lamps.push(l);bakeLamp(l.x,l.z,l.y,l.size,l.phase,l.kind)}
   active=true
 }
 function begin(){
   if(started)return;
   started=true;wait=now()+40;
   const wrap=$('streamInfo'),toggle=$('streamToggle');
   wrap.hidden=false;toggle.checked=enabled;
   toggle.onchange=()=>{
     enabled=toggle.checked;
     if(!enabled){generation++;controller?.abort();dropAhead();locked=false;lockedUntil=0;failed=0}
     else{wait=now();failed=0;locked=false;lockedUntil=0;for(const page of pages)if(page.tries>=2){page.until=0;page.tries=0}}
     display()
   };
   // Ordinary navigation is not a crash. Keep the marker only when the
   // renderer disappears without a page lifecycle notification.
   addEventListener('pagehide',()=>{generation++;controller?.abort();dropAhead();stamp('')});
   document.addEventListener('visibilitychange',()=>{
     if(document.hidden){generation++;controller?.abort();dropAhead()}
     else{wait=now()+450;stableFrames=0}
   });
   display()
 }
 function unlock(){if(locked&&now()>=lockedUntil){locked=false;failed=0;for(const page of pages)if(page.tries>=2){page.until=0;page.tries=0}}return locked}
 function display(){
   unlock();
   const box=$('streamInfo');
   if(!started||!box)return;
   const status=!enabled?'פרטים נוספים מושהים':locked?'טעינת הפרטים נעצרה':
     held||delay>now()?'האטה לשמירת ביצועים':busy?'משפר את הסביבה':
     failed?'חלק מהפרטים לא נטענו':next(now())?'מוסיף פרטים בהדרגה':'הסביבה מוכנה';
   box.dataset.state=locked||held||failed?'slow':busy?'active':'idle';
   $('streamState').textContent=status;
   $('streamMeter').textContent=((baseBytes+extra)/1e6).toFixed(1)+' MB'
 }
 function distance(page,x,z){
   return hypot(max(0,page.x-x,x-page.x-span),max(0,page.z-z,z-page.z-span))
 }
 function remove(page){
   if(!known.has(page.id))return;
   for(let j=0;j<page.n;j++)cells.delete(page.id+':'+j);
   known.delete(page.id);extra-=page.raw;
   if(pending?.page===page){pending=null;stamp('')}
 }
 function room(page){
   if(extra+page.raw<=budget())return true;
   const far=[...known.values()].sort((a,b)=>distance(b,p.x,p.z)-distance(a,p.x,p.z)+(b.tier-a.tier)*48);
   const priority=distance(page,p.x,p.z)+page.tier*48;
   for(let old of far){
     if(distance(old,p.x,p.z)+old.tier*48<priority+21)break;
     remove(old);
     if(extra+page.raw<=budget())return true
   }
   return false
 }
 // the same question without taking anything away; more: what is already on its way
 function fits(page,more=0){
   if(!page.raw)return true;
   let free=budget()-extra-more-page.raw;if(free>=0)return true;
   const limit=distance(page,p.x,p.z)+page.tier*48+21;
   for(const old of known.values())if(distance(old,p.x,p.z)+old.tier*48>=limit&&(free+=old.raw)>=0)return true;
   return false
 }
 // Behind the curtain everything that belongs to the place is fetched without pauses (game/arrival.js).
 (window.__areaBusy||=[]).push((x,z,peek)=>{if(!active)return;if(!peek)begin();if(!enabled||unlock())return;
   if(busy)return 'city '+running; // a pack is really on its way, in play as behind the curtain
   for(const [id,q] of early)if(!q.done)return 'city '+id; // fetched ahead and not in yet (a finished one waiting to be unpacked is not loading)
   if(!window.__arriving)return; // in play the rest is only wanted, not loading: the report must not call it still loading, nor start it
   fetchAhead();if(pending)return 'city '+pending.page.id;wait=0;const page=next(now());return page&&'city '+page.id});
 // While the curtain is down the next few packs travel together, and each is unpacked as soon as the one before it is in place.
 const early=new Map();
 function fetchAhead(){
   const skip=new Set(early.keys());if(running)skip.add(running);let more=0;for(const q of pages)if(skip.has(q.id))more+=q.raw||0;
   while(early.size<6){const page=next(now(),skip);if(!page)break;skip.add(page.id);if(!fits(page,more))continue;more+=page.raw||0; // what finds no room is not fetched
     const ctl=new AbortController(),job=read(page.id,ctl,2*MiB,true,20000);const q={ctl,job,since:now(),done:false};job.then(()=>{q.done=true},()=>{q.done=true});early.set(page.id,q)}
 }
 function dropAhead(){for(const q of early.values())q.ctl.abort();early.clear()}
 function next(t,skip){
   let best,score=Infinity;
   const reach=clamp(12+p.pace*2,12,38);
   const x=p.x+sin(p.heading)*reach,z=p.z-cos(p.heading)*reach;
   const light=!window.__arriving&&(held||delay>t)||!enabled||unlock();
   for(const page of pages){
     if(page.until>t||page.id===previous||page.done||known.has(page.id)||skip?.has(page.id))continue;
     let value;
     if(page.tier>2){
       if(light)continue;
       value=page.tier===4?(p.riding||stable.open?-100:45):[9,19,140,105,68,79,29,120][+page.id.slice(3)];
     }else{
       const d=distance(page,p.x,p.z),ahead=distance(page,x,z);
       if(page.tier===2&&(light||quality==='low'||d>(safeView||reduced?49:99)))continue;
       if(page.tier===1&&d>(light?75:safeView||reduced?206:portable?297:445))continue;
       value=min(d,ahead+3)+(page.tier===1?0:36)+page.transfer/50000;
       if(page.tier===1&&d<5)value-=16
     }
     if(value<score&&fits(page)){score=value;best=page}
   }
   return best
 }
 function cooling(ms){
   held=true;delay=now()+ms;cool=0;hot=0;
   display()
 }
 function recover(){
   if(!active)return;
   generation++;controller?.abort();dropAhead();reduced=true;
   for(let page of known.values())if(page.tier===2||distance(page,p.x,p.z)>115)remove(page);
   for(const page of [...known.values()].sort((a,b)=>distance(b,p.x,p.z)-distance(a,p.x,p.z))){
     if(extra<=budget())break;
     remove(page)
   }
   pending=null;stamp('');cooling(4500)
 }
 function undo(){
   if(!active||!pending)return false;
   const a=pending;pending=null;
   previous=a.page.id;
   if(a.rollback)try{a.rollback()}catch{}
   else remove(a.page);
   stamp('');generation++;controller?.abort();dropAhead();prev='';sleep=0;
   cooling(5500);return true
 }
 function swap(page,rollback){
   pending={page,rollback,frames:0,spikes:0,skip:true,baseline:mean||16};
   stamp(page.id);prev='';sleep=0
 }
 function stale(page,epoch){
   return generation!==epoch||document.hidden||page.tier<=2&&distance(page,p.x,p.z)>470||
     page.tier>1&&(!enabled||unlock()||!window.__arriving&&(held||now()<delay))
 }
 function start(page,epoch){if(!busy&&!pending&&epoch===generation&&!page.done&&!known.has(page.id)&&!stale(page,epoch)&&!panel.open)load(page)} // two may ask for the same pack
 async function load(page){
   busy=true;running=page.id;runningSince=now();stamp(page.id);
   const epoch=generation,ctl=controller=new AbortController();
   display();
   try{
     if(page.tier===4){
       const timer=setTimeout(()=>ctl.abort(),9000);
       let buffer;
       try{
         const response=await fetch('rider.glb',{priority:'low',signal:ctl.signal});
         check(response.ok);buffer=await response.arrayBuffer();check(buffer.byteLength<=2*MiB)
       }finally{clearTimeout(timer)}
       if(stale(page,epoch))return;
       const [bay,head]=readBronze(buffer),old={...bayHorse},face={...faceSculpt};
       swap(page,()=>{Object.assign(bayHorse,old);Object.assign(faceSculpt,face)});
       Object.assign(bayHorse,bay);Object.assign(faceSculpt,head);page.done=true
     }else{
       const q=early.get(page.id);early.delete(page.id);
       const data=await(q?q.job:read(page.id,ctl,2*MiB));
       if(stale(page,epoch))return;
       if(page.tier===3){
         const items=decodeMaterial(data);
         const before=items.map(({id})=>({id,tex:textures[id],normal:studyNormals[id],rgb:waresRGB[id]}));
         swap(page,()=>applyMaterial(before));
         applyMaterial(items);page.done=true
       }else{
         const staged=decode(data,page.id,page.raw);
         if(stale(page,epoch)||!room(page)){page.until=now()+3500;return}
         page.n=staged.parts.length;
         swap(page,null);attach(page.id,staged.parts);if(!known.has(page.id))extra+=page.raw;known.set(page.id,page);
         if(!shadowDue)shadowDue=now()+1000
       }
     }
     page.tries=0;failed=0
   }catch(err){
     if(generation!==epoch)return;
     if(pending?.page===page)undo();
     page.tries++;page.until=now()+(page.tries>=2?60000:8500); // two failures used to ban a pack for the whole run
     if(++failed>=3){locked=true;lockedUntil=now()+60000}
     console.warn('Optional detail deferred',page.id,err.message);window.__faults?.note('city pack failed: '+page.id+' '+(err&&err.message||err))
   }finally{
     // A load from before a generation change (hidden page, toggle, recover, undo) must not clear the state of a newer
     // load: that let two packs load at once and counted the same pack's bytes twice, so fits() then refused packs.
     if(controller===ctl){if(!pending)stamp('');
       busy=false;running='';controller=null;wait=window.__arriving?0:now()+(held?1020:portable?105:55);display();
       if(!window.__arriving)dropAhead();
       else if(generation===epoch&&enabled&&!unlock()){pending=null;stamp('');const page=next(now());if(page&&(!page.raw||room(page)))setTimeout(()=>{start(page,epoch)},0)}}
   }
 }
 // Use measured draw cost and motion cadence. CPU mode intentionally skips idle
 // frames, so the idle timer is never counted as slow drawing.
 function tick(cost,moving,dt){
   if(!started||(!enabled&&!pending))return;
   const t=now();clock++;
   const sample=max(cost,moving?min(250,dt*1000):0);
   const limit=gpu?49:155;
   mean=mean?.83*mean+.17*sample:sample;
   if(pending){
     if(window.__arriving){pending=null;stamp('')}else{
     if(pending.skip){pending.skip=false;return}
     pending.frames++;
     pending.spikes=cost>max(limit*1.9,pending.baseline*1.85)?pending.spikes+1:0;
     if(pending.spikes>=(gpu?5:3)&&pending.page.tier>1){undo();return}
     if(pending.frames>=(gpu?6:3)){pending=null;stamp('')}
    }
   }
   if(window.__arriving){hot=0;held=false;wait=0}
   else if(sample>limit){cool=0;hot++;stableFrames=0}
   else {hot=0;stableFrames++;if(mean<limit*.92)cool++}
   if(!window.__arriving&&!held&&(hot>=4||sample>limit*3.5))cooling(2500);
   if(held&&t>=delay&&cool>=(gpu?14:4)){held=false;display()}
   if(busy||pending||t<wait||document.hidden||stable.open||panel.open||unlock()||!enabled)return;
   if(shadowDue&&t>shadowDue&&!nextField&&!held&&t-lastShadow>3500){
     shadowDue=0;lastShadow=t;shadowKey='';skyStamp=-1
   }
   // A sustained slow ride can still fetch the nearest structural cells once
   // per second. Pausing all geometry indefinitely would leave bare streets.
   if(moving&&!held&&stableFrames<2&&hot>0)return;
   const page=next(t);
   if(!page){wait=t+460;display();return}
   if(page.raw&&!room(page)){page.until=t+3500;return}
   // Leave the current frame before starting network work.
   wait=window.__arriving?0:t+80;const epoch=generation;
   setTimeout(()=>{
     start(page,epoch)
   },0)
 }
 return {open,begin,tick,reset,recover,undo,classic,ensureCpuMips,get active(){return active},
   stats:()=>{unlock();const t=now(),want=active&&enabled&&!locked?next(t):null;
     return {baseBytes,extra,limit:budget(),running,runningFor:busy?Math.round((t-runningSince)/1000):0,pending:pending?pending.page.id:'',early:[...early].map(([id,q])=>id+' '+Math.round((t-q.since)/1000)+'s'+(q.done?' in':'')),want:want?want.id:'',held,failed,locked,lockedFor:locked?Math.ceil((lockedUntil-t)/1000):0,previous,pages:known.size,frames:clock}}}
})();

;
