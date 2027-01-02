(() => {
 const sheet=document.getElementById('load'),link=document.getElementById('safeLaunch');
 link.href=(location.search.includes('safe=1')||location.search.includes('lite=1')?'?lite=1':'?safe=1')+location.hash;
 if(location.search.includes('safe=1'))link.textContent='פתיחה ללא שיפור ברקע';
 if(location.search.includes('lite=1'))link.textContent='ניסיון נוסף';
 let dead=false;
 function error(message){
   dead=true;sheet.hidden=false;sheet.classList.remove('done');
   document.getElementById('loadPhase').textContent=message;
   document.getElementById('loadProgress').hidden=true;link.hidden=false;
 }
 // Share the existing resolution probe. Software WebGL can block the main
 // thread for minutes compiling the full city's shaders before the first step.
 const options=new URLSearchParams(location.search);
 const manual=options.get('safe')==='1'||options.get('lite')==='1';
 let renderer='';
 if(!manual)try{
   const canvas=document.createElement('canvas');
   const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');
   const info=gl?.getExtension('WEBGL_debug_renderer_info');
   if(info)renderer=String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
   gl?.getExtension('WEBGL_lose_context')?.loseContext();
 }catch{}
 const compatibility=manual||(options.get('gpu')!=='1'&&/SwiftShader|llvmpipe|softpipe|Microsoft Basic Render Driver/i.test(renderer));
 const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>1;
 const stream=(mobile||compatibility||options.get('packs')==='1')&&typeof DecompressionStream==='function'&&typeof Response==='function'&&typeof AbortController==='function';
 window.houseLaunch={error,stream,renderer,compatibility,get failed(){return dead}};
 addEventListener('error',e=>{
   if(sheet.hidden)return;
   if(e.target?.tagName==='SCRIPT'&&!e.target.dataset.optional)error('קובץ משחק לא נטען. אפשר לנסות שוב.');
   else if(e.error)error('הפעלת המשחק נקטעה')
 },true);
 setTimeout(()=>{if(!sheet.hidden)link.hidden=false},8000)
 // after 30 s still loading: say so plainly and offer a fresh try (the progress bar only moves on real work)
 setTimeout(()=>{
   if(sheet.hidden||dead)return;
   const box=document.createElement('div');box.id='slowNet';
   box.innerHTML='<span>החיבור איטי. העיר עדיין נטענת.</span><button type="button">נסה שוב</button>';
   box.querySelector('button').onclick=()=>location.reload();
   document.querySelector('#load .splashStatus')?.append(box);
 },30000);
})();

// The host serves only web file types, so binary packs ship as base64 text.
// This shim turns a request for a .bin pack or rider.glb back into the raw bytes.
(()=>{
// Decode directly into bytes. Older phones only need a small temporary
// binary string, even for the multi-megabyte landscape pack.
function packBytes(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const data = text.replace(/[\t\n\f\r ]+/g, '');
  const size = 65536; // whole groups of four base64 characters
  const out = new Uint8Array(Math.floor(data.replace(/=+$/, '').length * 3 / 4));
  let offset = 0;
  for (let start = 0; start < data.length; start += size) {
    const part = data.slice(start, start + size);
    if (start + size < data.length && part.includes('=')) throw Error('Invalid pack padding');
    const bytes = atob(part);
    for (let i = 0; i < bytes.length; i++) out[offset++] = bytes.charCodeAt(i);
  }
  return out;
}
 const raw=window.fetch.bind(window),early={};
 const packed=u=>{const m=/(?:^|\/)((?:regions\/[\w-]+\.bin)|rider\.glb)(?:\?|$)/.exec(String(u&&u.url||u));return m&&m[1]};
 const PV='?pv=110'; // bump with every pack re-bake so phones drop cached packs
 const bytes=(p,signal)=>raw(p+'.txt'+PV,{signal}).then(r=>{if(!r.ok)throw Error(p+' '+r.status);return r.text()}).then(packBytes);
 // A prefetched pack has no caller signal until the game consumes it.
 // A bundle can have several callers, so abort its fetch only when the last
 // one leaves. Delete a stale entry only if it still owns the cache slot.
 function request(start){
  const ctl=new AbortController();
  const task={ctl,users:0,done:false};
  task.result=start(ctl.signal).finally(()=>{task.done=true});
  return task;
 }
 const cancelled=()=>new DOMException('aborted','AbortError');
 function consume(task,signal){
  task.users++;
  return new Promise((resolve,reject)=>{
   const abort=()=>{
    if(--task.users===0&&!task.done)task.ctl.abort();
    reject(cancelled());
   };
   if(signal?.aborted){abort();return}
   signal?.addEventListener('abort',abort,{once:true});
   const finish=fn=>value=>{
    if(signal?.aborted)return;
    task.users--;
    signal?.removeEventListener('abort',abort);
    fn(value);
   };
   task.result.then(finish(resolve),finish(reject));
  });
 }
 if(window.houseLaunch.stream) for(const p of ['regions/start.bin','regions/first.bin']){
  early[p]=request(signal=>bytes(p,signal).catch(()=>null));
 }
 const bundles=new Map();
 function fromBundle(id,signal){
  const [t,gx,gz]=id.split('_').map(Number),name=`regions/b${t}_${Math.floor(gx/3)}_${Math.floor(gz/3)}.txt`;
  let got=bundles.get(name);
  if(!got||got.ctl.signal.aborted){
   got=request(async signal=>{
    const r=await raw(name+PV,{signal});
    if(!r.ok)throw Error(name+' '+r.status);
    const m=new Map();
    for(const line of (await r.text()).split('\n')){
     const k=line.indexOf('\t');
     if(k>0)m.set(line.slice(0,k),line.slice(k+1));
    }
    return m;
   });
   got.result.catch(()=>{if(bundles.get(name)===got)bundles.delete(name)});
   bundles.set(name,got);
   if(bundles.size>8)bundles.delete(bundles.keys().next().value);
  }
  return consume(got,signal).then(m=>{
   const t=m.get(id);
   if(!t)throw Error(id);
   return packBytes(t);
  });
 }
 // Response copies a BufferSource. Hand the freshly decoded, single-use
 // bytes to the decompressor through a stream instead.
 function packResponse(bytes){
  if(typeof ReadableStream!=='function')return new Response(bytes);
  return new Response(new ReadableStream({
   start(controller){controller.enqueue(bytes);controller.close()}
  }))
 }
 window.fetch=(u,init={})=>{
  const p=packed(u);if(!p)return raw(u,init);
  if(init.signal?.aborted)return Promise.reject(cancelled());
  const got=early[p];delete early[p];
  const id=/^regions\/([12]_-?\d+_-?\d+_\d+)\.bin$/.exec(p);
  if(id)return fromBundle(id[1],init.signal).then(packResponse,e=>{if(e&&e.name==='AbortError')throw e;return new Response(null,{status:404})});
  return (got?consume(got,init.signal):bytes(p,init.signal)).then(b=>b?b:bytes(p,init.signal))
   .then(packResponse,e=>{if(e&&e.name==='AbortError')throw e;return new Response(null,{status:404})});
 };
})();
